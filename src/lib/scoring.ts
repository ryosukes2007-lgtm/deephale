export function computeOverallPercent(
  depthPercent: number,
  relaxationLevel: number,
  stressReduction: number
): number {
  const relaxationScore = (relaxationLevel / 5) * 100;
  const stressScore = (stressReduction / 5) * 100;
  const raw = (depthPercent + relaxationScore + stressScore) / 3;
  return Math.round(Math.min(100, Math.max(0, raw)));
}

/** 瞑想前後の bpm 差から 0–100（低下ほど高得点） */
export function bpmDeltaToPulseScore(baselineBpm: number, afterBpm: number): number {
  const delta = afterBpm - baselineBpm;
  const raw = 60 - delta * 2;
  return Math.round(Math.min(100, Math.max(0, raw)));
}

export function computeOverallPercentWithPulse(
  depthPercent: number,
  relaxationLevel: number,
  stressReduction: number,
  baselineBpm: number | null,
  afterBpm: number | null
): { overall: number; pulseScore: number | null; usesPulse: boolean } {
  const relaxationScore = (relaxationLevel / 5) * 100;
  const stressScore = (stressReduction / 5) * 100;

  if (
    baselineBpm != null &&
    afterBpm != null &&
    baselineBpm > 0 &&
    afterBpm > 0
  ) {
    const pulseScore = bpmDeltaToPulseScore(baselineBpm, afterBpm);
    const raw =
      depthPercent * 0.35 +
      relaxationScore * 0.25 +
      stressScore * 0.2 +
      pulseScore * 0.2;
    return {
      overall: Math.round(Math.min(100, Math.max(0, raw))),
      pulseScore,
      usesPulse: true,
    };
  }

  return {
    overall: computeOverallPercent(depthPercent, relaxationLevel, stressReduction),
    pulseScore: null,
    usesPulse: false,
  };
}

export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export function computeStreak(completedDates: Date[]): number {
  if (completedDates.length === 0) return 0;

  const days = new Set(
    completedDates.map((d) => startOfDay(d).toISOString().slice(0, 10))
  );
  let streak = 0;
  let cursor = startOfDay(new Date());

  const todayKey = cursor.toISOString().slice(0, 10);
  const yesterday = new Date(cursor);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = yesterday.toISOString().slice(0, 10);

  if (!days.has(todayKey) && !days.has(yesterdayKey)) return 0;

  if (!days.has(todayKey)) {
    cursor = yesterday;
  }

  while (days.has(cursor.toISOString().slice(0, 10))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

export const TIMER_OPTIONS = [5, 10, 15, 20] as const;

export const DEPTH_TAP_OPTIONS = [
  { label: "浅い", percent: 25 },
  { label: "ふつう", percent: 50 },
  { label: "深い", percent: 75 },
  { label: "とても深い", percent: 90 },
] as const;
