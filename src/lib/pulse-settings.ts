export const PULSE_DURATION_OPTIONS = [15, 22, 30] as const;
export type PulseDurationSec = (typeof PULSE_DURATION_OPTIONS)[number];

export const PULSE_DURATION_STORAGE_KEY = "deephale_pulse_sec";
export const DEFAULT_PULSE_DURATION: PulseDurationSec = 22;

export function isPulseDurationSec(n: number): n is PulseDurationSec {
  return (PULSE_DURATION_OPTIONS as readonly number[]).includes(n);
}

export function getPulseMeasureDuration(): PulseDurationSec {
  if (typeof window === "undefined") return DEFAULT_PULSE_DURATION;
  const raw = localStorage.getItem(PULSE_DURATION_STORAGE_KEY);
  const n = raw ? Number(raw) : NaN;
  return isPulseDurationSec(n) ? n : DEFAULT_PULSE_DURATION;
}

export function setPulseMeasureDuration(sec: PulseDurationSec): void {
  localStorage.setItem(PULSE_DURATION_STORAGE_KEY, String(sec));
}
