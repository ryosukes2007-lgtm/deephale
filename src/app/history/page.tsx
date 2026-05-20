import { DayStripBadge } from "@/components/DayStripBadge";
import { DepthRing } from "@/components/DepthRing";
import { HistoryCharts } from "@/components/HistoryCharts";
import { getCurrentUser } from "@/lib/session";
import { getHistoryData } from "@/lib/stats";

export default async function HistoryPage() {
  const user = await getCurrentUser();
  const data = user ? await getHistoryData(user.id) : null;
  const sessions = data?.sessions ?? [];

  return (
    <section className="flex flex-col gap-6 px-5 pt-10 pb-4">
      <header>
        <h1 className="text-xl font-light text-cyan">履歴</h1>
        <p className="text-sm text-cyan/50">推移と記録</p>
      </header>

      {data && sessions.length > 0 && (
        <>
          <DayStripBadge days={data.dayStrip} title="5日バッジ" />
          <HistoryCharts
            chart7={data.chart7}
            chart7Depth={data.chart7Depth}
            chart30={data.chart30}
            pulseHistory={data.pulseHistory}
          />
        </>
      )}

      {sessions.length === 0 ? (
        <p className="py-12 text-center text-cyan/40">まだ記録がありません</p>
      ) : (
        <ul className="flex flex-col gap-4">
          {sessions.map((s) => {
            const date = s.completedAt
              ? new Date(s.completedAt).toLocaleDateString("ja-JP", {
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : "";
            return (
              <li
                key={s.id}
                className="flex items-center gap-4 rounded-2xl border border-cyan/15 bg-navy-light/30 p-4"
              >
                <DepthRing
                  percent={s.overallPercent ?? 0}
                  size={72}
                  strokeWidth={5}
                />
                <div className="flex-1 text-sm">
                  <p className="text-cyan">{date}</p>
                  <p className="mt-1 text-cyan/60">
                    深さ {s.depthPercent}% · リラックス {s.relaxationLevel}/5 ·
                    ストレス {s.stressReduction}/5
                  </p>
                  {(s.baselineBpm != null ||
                    s.afterBpm != null ||
                    s.baselineSkipped ||
                    s.afterSkipped) && (
                    <p className="mt-1 font-mono text-xs text-cyan/50">
                      指{" "}
                      {s.baselineSkipped
                        ? "前スキップ"
                        : s.baselineBpm != null
                          ? `${s.baselineBpm}`
                          : "—"}
                      {" → "}
                      {s.afterSkipped
                        ? "後スキップ"
                        : s.afterBpm != null
                          ? `${s.afterBpm}`
                          : "—"}
                    </p>
                  )}
                  <p className="mt-1 text-coral">総合 {s.overallPercent}%</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
