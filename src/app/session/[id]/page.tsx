"use client";

import { FingerPulseMeasure } from "@/components/FingerPulseMeasure";
import { FlowerIcon } from "@/components/FlowerIcon";
import {
  DEFAULT_PULSE_DURATION,
  getPulseMeasureDuration,
  type PulseDurationSec,
} from "@/lib/pulse-settings";
import { formatDuration } from "@/lib/scoring";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

type SessionPayload = {
  plannedMinutes: number | null;
  actualSeconds: number;
  baselineBpm: number | null;
  baselineSkipped: boolean;
  afterBpm: number | null;
  afterSkipped: boolean;
  completedAt: string | null;
};

type Phase = "loading" | "baseline" | "timer" | "after";

const sessionShell =
  "mx-auto flex min-h-[100dvh] w-full max-w-lg flex-col bg-[#0a1820]";

export default function SessionPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("loading");
  const [session, setSession] = useState<SessionPayload | null>(null);
  const [plannedMinutes, setPlannedMinutes] = useState<number | null>(5);
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [pulseSec, setPulseSec] = useState<PulseDurationSec>(DEFAULT_PULSE_DURATION);

  useEffect(() => {
    setPulseSec(getPulseMeasureDuration());
  }, []);

  const loadSession = useCallback(async () => {
    if (!id) return;
    const r = await fetch(`/api/sessions/${id}`);
    if (!r.ok) return;
    const { session: s } = (await r.json()) as { session: SessionPayload };
    setSession(s);
    setPlannedMinutes(s.plannedMinutes);

    if (!s.baselineSkipped && s.baselineBpm == null) {
      setPhase("baseline");
      setRunning(false);
      return;
    }

    if (
      !s.afterSkipped &&
      s.afterBpm == null &&
      s.actualSeconds > 0 &&
      !s.completedAt
    ) {
      setPhase("after");
      setRunning(false);
      return;
    }

    setPhase("timer");
    setRunning(true);
  }, [id]);

  useEffect(() => {
    void loadSession();
  }, [loadSession]);

  const totalSeconds =
    plannedMinutes !== null && plannedMinutes > 0 ? plannedMinutes * 60 : null;
  const remaining =
    totalSeconds !== null ? Math.max(0, totalSeconds - elapsed) : null;

  useEffect(() => {
    if (phase !== "timer" || !running) return;
    const t = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(t);
  }, [phase, running]);

  useEffect(() => {
    if (remaining === 0 && totalSeconds !== null && totalSeconds > 0) {
      setRunning(false);
    }
  }, [remaining, totalSeconds]);

  const patchSession = useCallback(
    async (data: Record<string, unknown>) => {
      await fetch(`/api/sessions/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      await loadSession();
    },
    [id, loadSession]
  );

  const handleBaselineComplete = async (bpm: number) => {
    await patchSession({ baselineBpm: bpm });
    setElapsed(0);
    setPhase("timer");
    setRunning(true);
  };

  const handleBaselineSkip = async () => {
    await patchSession({ baselineSkipped: true });
    setElapsed(0);
    setPhase("timer");
    setRunning(true);
  };

  const endSession = useCallback(async () => {
    setRunning(false);
    await patchSession({ actualSeconds: elapsed });
  }, [elapsed, patchSession]);

  const handleAfterComplete = async (bpm: number) => {
    await patchSession({ afterBpm: bpm });
    router.push(`/reflect/${id}`);
  };

  const handleAfterSkip = async () => {
    await patchSession({ afterSkipped: true });
    router.push(`/reflect/${id}`);
  };

  const display =
    totalSeconds !== null && remaining !== null
      ? formatDuration(remaining)
      : formatDuration(elapsed);

  if (phase === "loading" || !session) {
    return (
      <section
        className={`${sessionShell} items-center justify-center px-5 text-cyan/40`}
      >
        読み込み中…
      </section>
    );
  }

  if (phase === "baseline") {
    return (
      <section
        className={`${sessionShell} items-center justify-start gap-6 px-4 py-8`}
      >
        <FlowerIcon size={48} className="text-cyan/50" />
        <FingerPulseMeasure
          title="瞑想前の心拍"
          description="いまの状態を、指とカメラだけで短く記録します。暗めの場所の方が安定しやすいです。"
          durationSec={pulseSec}
          onComplete={handleBaselineComplete}
          onSkip={handleBaselineSkip}
        />
      </section>
    );
  }

  if (phase === "after") {
    return (
      <section
        className={`${sessionShell} items-center justify-start gap-6 px-4 py-8`}
      >
        <FlowerIcon size={48} className="text-cyan/50" />
        <FingerPulseMeasure
          title="瞑想直後の心拍"
          description="さきほどと同じように指を当ててください。前後の差が振り返りに表示されます。"
          durationSec={pulseSec}
          onComplete={handleAfterComplete}
          onSkip={handleAfterSkip}
        />
      </section>
    );
  }

  return (
    <section
      className={`${sessionShell} items-center justify-center gap-12 px-5 pb-8`}
    >
      <FlowerIcon size={72} className="text-cyan/40" />
      <p className="font-mono text-7xl font-extralight tabular-nums tracking-tight text-cyan/95">
        {display}
      </p>
      <p className="text-xs uppercase tracking-widest text-cyan/35">
        {plannedMinutes === null ? "無制限" : `${plannedMinutes} 分`}
      </p>
      <div className="flex gap-4">
        <button
          type="button"
          onClick={() => setRunning((r) => !r)}
          className="rounded-xl border border-cyan/20 px-8 py-3 text-sm text-cyan/70"
        >
          {running ? "一時停止" : "再開"}
        </button>
        <button
          type="button"
          onClick={endSession}
          className="rounded-xl bg-coral/80 px-8 py-3 text-sm font-medium text-navy"
        >
          終了
        </button>
      </div>
    </section>
  );
}
