"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { FlowerIcon } from "@/components/FlowerIcon";
import {
  getZoneAdvice,
  type AdviceStats,
} from "@/lib/ai-advice";
import { getLastTimer, setLastTimerMinutes } from "@/lib/timer-settings";
import {
  addCustomTimer,
  allTimersForZone,
  classifyMinutes,
  getCustomTimers,
  getZoneMeta,
  removeCustomTimer,
  TIMER_ZONES,
  type CustomTimersMap,
  type TimerZone,
} from "@/lib/timer-zones";

function ZoneAdvice({ zone, stats }: { zone: TimerZone; stats: AdviceStats | null }) {
  return (
    <p className="mb-3 rounded-lg border border-cyan/10 bg-cyan/5 px-3 py-2 text-xs leading-relaxed text-cyan/75">
      <span className="mr-1 rounded bg-cyan/15 px-1.5 py-0.5 text-[10px] font-medium text-cyan">
        AI
      </span>
      {getZoneAdvice(zone, stats)}
    </p>
  );
}

function TimerZoneSection({
  zone,
  custom,
  stats,
  lastMinutes,
  loading,
  onStart,
  onRemoveCustom,
}: {
  zone: TimerZone;
  custom: CustomTimersMap;
  stats: AdviceStats | null;
  lastMinutes: number | null;
  loading: boolean;
  onStart: (m: number) => void;
  onRemoveCustom: (zone: TimerZone, m: number) => void;
}) {
  const meta = getZoneMeta(zone);
  const timers = allTimersForZone(zone, custom);
  const customSet = new Set(custom[zone]);

  return (
    <section className="rounded-2xl border border-cyan/15 bg-navy-light/30 p-4">
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <h2 className="text-base font-medium text-cyan">{meta.label}</h2>
        <span className="text-xs text-cyan/45">{meta.rangeLabel}</span>
      </div>
      <ZoneAdvice zone={zone} stats={stats} />
      <div className="flex flex-wrap gap-2">
        {timers.map((min) => {
          const isCustom = customSet.has(min);
          const isLast = lastMinutes === min;
          return (
            <div key={min} className="relative">
              <button
                type="button"
                disabled={loading}
                onClick={() => onStart(min)}
                className={`min-w-[4.5rem] rounded-xl border px-4 py-3 text-lg tabular-nums transition disabled:opacity-50 ${
                  isLast
                    ? "border-coral bg-coral/15 text-coral font-medium"
                    : "border-cyan/25 text-cyan hover:border-cyan hover:bg-cyan/10"
                }`}
              >
                {min}分
              </button>
              {isCustom && (
                <button
                  type="button"
                  aria-label={`${min}分を削除`}
                  onClick={() => onRemoveCustom(zone, min)}
                  className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-navy-light text-[10px] text-cyan/60 ring-1 ring-cyan/20 hover:text-coral"
                >
                  ×
                </button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function TimerPicker() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [lastTimer, setLastTimer] = useState(getLastTimer());
  const [custom, setCustom] = useState<CustomTimersMap>({
    short: [],
    medium: [],
    long: [],
  });
  const [stats, setStats] = useState<AdviceStats | null>(null);
  const [addMin, setAddMin] = useState("");
  const [addError, setAddError] = useState<string | null>(null);
  const [addHint, setAddHint] = useState<string | null>(null);

  const refreshCustom = useCallback(() => {
    setCustom(getCustomTimers());
  }, []);

  useEffect(() => {
    setLastTimer(getLastTimer());
    refreshCustom();
    fetch("/api/stats")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setStats(d))
      .catch(() => null);
  }, [refreshCustom]);

  async function start(plannedMinutes: number | null) {
    setLoading(true);
    setAddError(null);
    setLastTimerMinutes(plannedMinutes);
    try {
      const res = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plannedMinutes }),
      });
      if (!res.ok) throw new Error("failed");
      const { session } = await res.json();
      router.push(`/session/${session.id}`);
    } catch {
      setLoading(false);
    }
  }

  function handleAdd() {
    const n = parseInt(addMin, 10);
    const result = addCustomTimer(n);
    if (!result.ok) {
      setAddError(result.error);
      setAddHint(null);
      return;
    }
    refreshCustom();
    setAddMin("");
    setAddError(null);
    const meta = getZoneMeta(result.zone);
    setAddHint(`${n}分を「${meta.label}」（${meta.rangeLabel}）に追加しました`);
  }

  function handleRemoveCustom(zone: TimerZone, minutes: number) {
    removeCustomTimer(zone, minutes);
    refreshCustom();
  }

  const lastMinutes =
    lastTimer?.kind === "minutes" ? lastTimer.value : null;
  const lastLabel =
    lastTimer?.kind === "minutes"
      ? `${lastTimer.value}分`
      : lastTimer?.kind === "unlimited"
        ? "無制限"
        : null;

  const previewZone =
    addMin && Number.isFinite(parseInt(addMin, 10))
      ? classifyMinutes(parseInt(addMin, 10))
      : null;

  return (
    <div className="flex flex-col gap-5">
      {lastLabel && (
        <p className="text-center text-sm text-cyan/50">前回: {lastLabel}</p>
      )}

      {/* 自由に追加ゾーン */}
      <section className="rounded-2xl border border-coral/25 bg-coral/5 p-4">
        <h2 className="text-sm font-medium text-coral/90">自由に追加</h2>
        <p className="mt-1 text-xs text-cyan/50">
          好きな分数を登録。自動で短期・中期・長期に振り分けます。
        </p>
        <div className="mt-3 flex gap-2">
          <input
            type="number"
            min={1}
            max={180}
            inputMode="numeric"
            placeholder="例: 12"
            value={addMin}
            onChange={(e) => {
              setAddMin(e.target.value);
              setAddError(null);
              setAddHint(null);
            }}
            className="flex-1 rounded-xl border border-cyan/25 bg-navy/50 px-4 py-3 text-lg tabular-nums text-cyan outline-none focus:border-cyan"
          />
          <span className="flex items-center text-sm text-cyan/50">分</span>
        </div>
        {previewZone && parseInt(addMin, 10) >= 1 && (
          <p className="mt-2 text-xs text-cyan/55">
            → {getZoneMeta(previewZone).label}（
            {getZoneMeta(previewZone).rangeLabel}）に入ります
          </p>
        )}
        {addError && <p className="mt-2 text-xs text-coral">{addError}</p>}
        {addHint && <p className="mt-2 text-xs text-cyan/70">{addHint}</p>}
        <button
          type="button"
          disabled={!addMin}
          onClick={handleAdd}
          className="mt-3 w-full rounded-xl border border-coral/40 py-2.5 text-sm text-coral transition hover:bg-coral/10 disabled:opacity-40"
        >
          リストに追加
        </button>
      </section>

      {TIMER_ZONES.map((z) => (
        <TimerZoneSection
          key={z.id}
          zone={z.id}
          custom={custom}
          stats={stats}
          lastMinutes={lastMinutes}
          loading={loading}
          onStart={(m) => void start(m)}
          onRemoveCustom={handleRemoveCustom}
        />
      ))}

      <button
        type="button"
        disabled={loading}
        onClick={() => start(null)}
        className={`rounded-2xl border py-4 transition disabled:opacity-50 ${
          lastTimer?.kind === "unlimited"
            ? "border-coral bg-coral/15 text-coral"
            : "border-cyan/30 text-cyan/80 hover:bg-cyan/10"
        }`}
      >
        無制限
      </button>
    </div>
  );
}

export function TimerPickerHeader() {
  return (
    <header className="text-center">
      <FlowerIcon size={52} className="mx-auto text-cyan/80" />
      <h1 className="mt-4 text-xl font-light text-cyan">タイマー</h1>
      <p className="mt-1 text-sm text-cyan/50">短期 · 中期 · 長期</p>
    </header>
  );
}
