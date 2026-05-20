import type { DayStripItem } from "@/lib/chart-data";

type DayStripBadgeProps = {
  days: DayStripItem[];
  title?: string;
};

export function DayStripBadge({
  days,
  title = "直近5日",
}: DayStripBadgeProps) {
  return (
    <div className="rounded-2xl border border-cyan/15 bg-navy-light/30 px-4 py-4">
      <p className="mb-4 text-xs font-medium tracking-wide text-cyan/50">{title}</p>
      <div className="flex justify-between gap-2">
        {days.map((d) => (
          <div
            key={d.dateKey}
            className="flex flex-1 flex-col items-center gap-2"
          >
            <div className="relative pt-1 pl-1">
              {/* 左上バッジ（曜日） */}
              <span
                className={`absolute left-0 top-0 z-10 flex h-5 min-w-[1.25rem] items-center justify-center rounded-md px-1 text-[10px] font-medium leading-none ${
                  d.isToday
                    ? "bg-coral text-navy"
                    : d.hasSession
                      ? "bg-cyan/25 text-cyan"
                      : "bg-navy-light/80 text-cyan/40"
                }`}
              >
                {d.weekday.replace("曜日", "")}
              </span>

              {/* 丸＋大きめ日付 */}
              <div
                className={`relative flex h-[3.25rem] w-[3.25rem] items-center justify-center rounded-full border-2 ${
                  d.isToday
                    ? "border-coral bg-coral/10"
                    : d.hasSession
                      ? "border-cyan/55 bg-cyan/15"
                      : "border-cyan/15 bg-navy/40"
                }`}
                title={
                  d.hasSession && d.overallPercent != null
                    ? `${d.dayNum}日 · 質 ${d.overallPercent}%`
                    : `${d.dayNum}日 · 未記録`
                }
              >
                <span
                  className={`text-2xl font-light tabular-nums leading-none ${
                    d.hasSession ? "text-cyan" : "text-cyan/25"
                  }`}
                >
                  {d.dayNum}
                </span>
              </div>
            </div>

            {/* 日付の下：その日の瞑想の質 */}
            {d.hasSession && d.overallPercent != null ? (
              <p className="text-center text-xs font-medium tabular-nums text-coral">
                {d.overallPercent}%
              </p>
            ) : (
              <p className="text-center text-xs text-cyan/25">—</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
