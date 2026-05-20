"use client";

import { DepthRing } from "@/components/DepthRing";
import { MiniLineChart } from "@/components/MiniLineChart";
import type { ChartPoint } from "@/lib/chart-data";

export function HomeHeroRing({
  displayPercent,
  label,
}: {
  displayPercent: number | null;
  label: string;
}) {
  if (displayPercent === null) {
    return <DepthRing percent={0} size={120} label="まだ記録なし" animate />;
  }
  return (
    <DepthRing percent={displayPercent} size={120} label={label} accent animate />
  );
}

export function HomeChartSection({ chart7 }: { chart7: ChartPoint[] }) {
  if (!chart7.some((p) => p.value != null)) return null;
  return (
    <section className="rounded-2xl border border-cyan/15 bg-navy-light/25 px-4 py-4">
      <p className="mb-2 text-xs text-cyan/50">直近7日（タップで詳細）</p>
      <MiniLineChart points={chart7} color="#e07a5c" interactive valueUnit="%" />
    </section>
  );
}
