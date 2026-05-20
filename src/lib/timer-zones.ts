export type TimerZone = "short" | "medium" | "long";

export const CUSTOM_TIMERS_STORAGE_KEY = "deephale_custom_timers";

export type ZoneMeta = {
  id: TimerZone;
  label: string;
  rangeLabel: string;
  min: number;
  max: number;
  defaultPresets: number[];
  baseAdvice: string;
};

export const TIMER_ZONES: ZoneMeta[] = [
  {
    id: "short",
    label: "短期",
    rangeLabel: "〜10分",
    min: 1,
    max: 10,
    defaultPresets: [3, 5, 10],
    baseAdvice:
      "短時間で心を整える入口。忙しい日・はじめて・ストリーク維持に向いています。",
  },
  {
    id: "medium",
    label: "中期",
    rangeLabel: "11〜25分",
    min: 11,
    max: 25,
    defaultPresets: [15, 20],
    baseAdvice:
      "意識が落ち着きやすい定番ゾーン。深さとリラックスのバランスが取りやすい時間です。",
  },
  {
    id: "long",
    label: "長期",
    rangeLabel: "26分〜",
    min: 26,
    max: 180,
    defaultPresets: [30, 45],
    baseAdvice:
      "深い静けさへ。慣れてから。体と呼吸がゆっくり沈む、じっくり向き合う時間です。",
  },
];

export type CustomTimersMap = Record<TimerZone, number[]>;

const EMPTY: CustomTimersMap = { short: [], medium: [], long: [] };

export function classifyMinutes(minutes: number): TimerZone {
  if (minutes <= 10) return "short";
  if (minutes <= 25) return "medium";
  return "long";
}

export function getZoneMeta(zone: TimerZone): ZoneMeta {
  return TIMER_ZONES.find((z) => z.id === zone)!;
}

export function getCustomTimers(): CustomTimersMap {
  if (typeof window === "undefined") return { ...EMPTY };
  try {
    const raw = localStorage.getItem(CUSTOM_TIMERS_STORAGE_KEY);
    if (!raw) return { ...EMPTY };
    const parsed = JSON.parse(raw) as Partial<CustomTimersMap>;
    return {
      short: Array.isArray(parsed.short) ? parsed.short : [],
      medium: Array.isArray(parsed.medium) ? parsed.medium : [],
      long: Array.isArray(parsed.long) ? parsed.long : [],
    };
  } catch {
    return { ...EMPTY };
  }
}

export function saveCustomTimers(map: CustomTimersMap): void {
  localStorage.setItem(CUSTOM_TIMERS_STORAGE_KEY, JSON.stringify(map));
}

export function addCustomTimer(minutes: number): {
  ok: true;
  zone: TimerZone;
} | { ok: false; error: string } {
  if (!Number.isFinite(minutes) || minutes < 1 || minutes > 180) {
    return { ok: false, error: "1〜180分で入力してください" };
  }
  const zone = classifyMinutes(minutes);
  const map = getCustomTimers();
  const list = map[zone];
  if (list.includes(minutes)) {
    return { ok: false, error: "この時間はすでに追加されています" };
  }
  map[zone] = [...list, minutes].sort((a, b) => a - b);
  saveCustomTimers(map);
  return { ok: true, zone };
}

export function removeCustomTimer(zone: TimerZone, minutes: number): void {
  const map = getCustomTimers();
  map[zone] = map[zone].filter((m) => m !== minutes);
  saveCustomTimers(map);
}

export function allTimersForZone(
  zone: TimerZone,
  custom: CustomTimersMap
): number[] {
  const meta = getZoneMeta(zone);
  const merged = new Set([...meta.defaultPresets, ...custom[zone]]);
  return [...merged].sort((a, b) => a - b);
}
