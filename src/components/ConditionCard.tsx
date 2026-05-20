import type { ConditionReport } from "@/lib/insights";

type ConditionCardProps = {
  report: ConditionReport;
};

const toneStyles = {
  neutral: "border-cyan/20 bg-cyan/5",
  watch: "border-coral/25 bg-coral/5",
  positive: "border-cyan/30 bg-cyan/10",
};

const toneDot = {
  neutral: "bg-cyan/60",
  watch: "bg-coral",
  positive: "bg-cyan",
};

export function ConditionCard({ report }: ConditionCardProps) {
  return (
    <section className="rounded-2xl border border-cyan/20 bg-navy-light/35 px-4 py-4">
      <div className="mb-3 flex items-start justify-between gap-2">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-wider text-cyan/45">
            記録から（推定）
          </p>
          <h2 className="mt-1 text-base font-medium text-cyan">{report.summary}</h2>
        </div>
        <span className="shrink-0 rounded-md bg-cyan/15 px-2 py-0.5 text-[10px] text-cyan/70">
          コンディション
        </span>
      </div>

      <ul className="flex flex-col gap-3">
        {report.insights.map((item) => (
          <li
            key={item.id}
            className={`rounded-xl border px-3 py-3 ${toneStyles[item.tone]}`}
          >
            <div className="flex items-center gap-2">
              <span
                className={`h-1.5 w-1.5 shrink-0 rounded-full ${toneDot[item.tone]}`}
              />
              <p className="text-sm font-medium text-cyan/90">{item.title}</p>
            </div>
            <p className="mt-1.5 pl-3.5 text-xs leading-relaxed text-cyan/65">
              {item.body}
            </p>
          </li>
        ))}
      </ul>

      <p className="mt-3 text-[10px] leading-snug text-cyan/35">
        医療診断ではありません。あなたの記録から読み取った傾向の参考です。
      </p>
    </section>
  );
}
