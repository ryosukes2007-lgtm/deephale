export const LAST_TIMER_STORAGE_KEY = "deephale_last_minutes";

export type LastTimer =
  | { kind: "minutes"; value: number }
  | { kind: "unlimited" }
  | null;

export function getLastTimer(): LastTimer {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(LAST_TIMER_STORAGE_KEY);
  if (!raw) return null;
  if (raw === "unlimited") return { kind: "unlimited" };
  const n = Number(raw);
  if (Number.isFinite(n)) return { kind: "minutes", value: n };
  return null;
}

/** @deprecated use getLastTimer */
export function getLastTimerMinutes(): number | null {
  const t = getLastTimer();
  return t?.kind === "minutes" ? t.value : null;
}

export function setLastTimerMinutes(minutes: number | null): void {
  localStorage.setItem(
    LAST_TIMER_STORAGE_KEY,
    minutes === null ? "unlimited" : String(minutes)
  );
}
