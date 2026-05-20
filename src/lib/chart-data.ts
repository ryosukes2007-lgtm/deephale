import { startOfDay } from "./scoring";

export type ChartPoint = {
  dateKey: string;
  label: string;
  value: number | null;
};

export type DayStripItem = {
  dateKey: string;
  weekday: string;
  dayNum: number;
  isToday: boolean;
  hasSession: boolean;
  overallPercent: number | null;
};

export type PulsePoint = {
  dateKey: string;
  label: string;
  baseline: number;
  after: number;
  delta: number;
};

type SessionLike = {
  completedAt: Date | null;
  overallPercent: number | null;
  depthPercent: number | null;
  baselineBpm: number | null;
  afterBpm: number | null;
  baselineSkipped: boolean;
  afterSkipped: boolean;
};

function weekdayShort(d: Date): string {
  return d.toLocaleDateString("ja-JP", { weekday: "short" });
}

function monthDayShort(d: Date): string {
  return d.toLocaleDateString("ja-JP", { month: "numeric", day: "numeric" });
}

/** 日付キーごとにセッションを集約（同日は平均） */
function sessionsByDay(sessions: SessionLike[]): Map<string, SessionLike[]> {
  const map = new Map<string, SessionLike[]>();
  for (const s of sessions) {
    if (!s.completedAt) continue;
    const key = startOfDay(s.completedAt).toISOString().slice(0, 10);
    const list = map.get(key) ?? [];
    list.push(s);
    map.set(key, list);
  }
  return map;
}

function avgOverall(list: SessionLike[]): number | null {
  const vals = list
    .map((s) => s.overallPercent)
    .filter((v): v is number => v != null);
  if (vals.length === 0) return null;
  return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
}

export function buildDayStrip(
  sessions: SessionLike[],
  days: number
): DayStripItem[] {
  const byDay = sessionsByDay(sessions);
  const today = startOfDay(new Date());
  const items: DayStripItem[] = [];

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const daySessions = byDay.get(key) ?? [];
    items.push({
      dateKey: key,
      weekday: weekdayShort(d),
      dayNum: d.getDate(),
      isToday: i === 0,
      hasSession: daySessions.length > 0,
      overallPercent: avgOverall(daySessions),
    });
  }
  return items;
}

export function buildDailyChart(
  sessions: SessionLike[],
  days: number,
  field: "overall" | "depth" = "overall"
): ChartPoint[] {
  const byDay = sessionsByDay(sessions);
  const today = startOfDay(new Date());
  const points: ChartPoint[] = [];

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const daySessions = byDay.get(key) ?? [];
    let value: number | null = null;
    if (daySessions.length > 0) {
      if (field === "overall") {
        value = avgOverall(daySessions);
      } else {
        const depths = daySessions
          .map((s) => s.depthPercent)
          .filter((v): v is number => v != null);
        value =
          depths.length > 0
            ? Math.round(depths.reduce((a, b) => a + b, 0) / depths.length)
            : null;
      }
    }
    points.push({
      dateKey: key,
      label: days <= 7 ? weekdayShort(d) : monthDayShort(d),
      value,
    });
  }
  return points;
}

export function buildPulseHistory(
  sessions: SessionLike[],
  limit = 14
): PulsePoint[] {
  return sessions
    .filter(
      (s) =>
        s.completedAt &&
        !s.baselineSkipped &&
        !s.afterSkipped &&
        s.baselineBpm != null &&
        s.afterBpm != null
    )
    .slice(0, limit)
    .reverse()
    .map((s) => {
      const d = s.completedAt!;
      return {
        dateKey: startOfDay(d).toISOString().slice(0, 10),
        label: monthDayShort(d),
        baseline: s.baselineBpm!,
        after: s.afterBpm!,
        delta: s.afterBpm! - s.baselineBpm!,
      };
    });
}

/** 今日まだ未記録で、昨日は記録あり → ストリークが途切れそう */
export function isStreakAtRisk(
  streak: number,
  dayStrip: DayStripItem[]
): boolean {
  if (streak <= 0) return false;
  const today = dayStrip[dayStrip.length - 1];
  const yesterday = dayStrip[dayStrip.length - 2];
  return Boolean(
    today && yesterday && !today.hasSession && yesterday.hasSession
  );
}
