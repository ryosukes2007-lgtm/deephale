"use client";

import type { ChartPoint, PulsePoint } from "@/lib/chart-data";
import { MiniLineChart } from "@/components/MiniLineChart";
import { useState } from "react";

type HistoryChartsProps = {
  chart7: ChartPoint[];
  chart7Depth: ChartPoint[];
  chart30: ChartPoint[];
  pulseHistory: PulsePoint[];
};

type Tab = "7" | "30" | "pulse";

export function HistoryCharts({
  chart7,
  chart7Depth,
  chart30,
  pulseHistory,
}: HistoryChartsProps) {
  const [tab, setTab] = useState<Tab>("7");

  const tabs: { id: Tab; label: string }[] = [
    { id: "7", label: "7日" },
    { id: "30", label: "30日" },
    ...(pulseHistory.length > 0 ? [{ id: "pulse" as Tab, label: "指bpm" }] : []),
  ];

  return (
    <div className="rounded-2xl border border-cyan/15 bg-navy-light/30 p-4">
      <div className="mb-3 flex gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-lg px-3 py-1.5 text-xs transition ${
              tab === t.id
                ? "bg-cyan/20 text-cyan"
                : "text-cyan/45 hover:text-cyan/70"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "7" && (
        <div className="space-y-4">
          <div>
            <p className="mb-1 text-xs text-cyan/50">総合%</p>
            <MiniLineChart
              points={chart7}
              color="#e07a5c"
              interactive
              valueUnit="%"
            />
          </div>
          <div>
            <p className="mb-1 text-xs text-cyan/50">深さ%</p>
            <MiniLineChart points={chart7Depth} interactive valueUnit="%" />
          </div>
        </div>
      )}

      {tab === "30" && (
        <div>
          <p className="mb-1 text-xs text-cyan/50">総合%（30日）</p>
          <MiniLineChart
            points={chart30}
            color="#e07a5c"
            height={100}
            interactive
            valueUnit="%"
          />
        </div>
      )}

      {tab === "pulse" && pulseHistory.length > 0 && (
        <PulseDeltaChart points={pulseHistory} />
      )}
    </div>
  );
}

function PulseDeltaChart({ points }: { points: PulsePoint[] }) {
  const [selected, setSelected] = useState<number | null>(null);
  const height = 108;
  const width = 280;
  const padX = 12;
  const padY = 16;
  const labelH = 14;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2 - labelH;
  const maxAbs = Math.max(10, ...points.map((p) => Math.abs(p.delta)));
  const step = points.length > 1 ? innerW / (points.length - 1) : 0;
  const midY = padY + innerH / 2;
  const active = selected != null ? points[selected] : null;

  return (
    <div>
      <p className="mb-1 text-xs text-cyan/50">
        瞑想前後の bpm 差（タップで詳細）
      </p>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full">
        <line
          x1={padX}
          x2={width - padX}
          y1={midY}
          y2={midY}
          stroke="rgba(110,184,196,0.2)"
          strokeWidth={1}
        />
        {points.map((p, i) => {
          const x = padX + i * step;
          const barH = (Math.abs(p.delta) / maxAbs) * (innerH / 2 - 4);
          const y = p.delta <= 0 ? midY - barH : midY;
          const h = barH || 2;
          const isSel = selected === i;
          return (
            <g key={p.dateKey}>
              <rect
                x={x - 12}
                y={padY}
                width={24}
                height={innerH}
                fill="transparent"
                className="cursor-pointer"
                onClick={() => setSelected(isSel ? null : i)}
              />
              <rect
                x={x - 6}
                y={y}
                width={12}
                height={h}
                rx={2}
                fill={p.delta <= 0 ? "#6eb8c4" : "#e07a5c"}
                opacity={isSel ? 1 : 0.75}
              />
              <text
                x={x}
                y={height - 2}
                textAnchor="middle"
                fill={
                  isSel ? "rgba(224,122,92,0.9)" : "rgba(110,184,196,0.45)"
                }
                fontSize={8}
              >
                {p.label}
              </text>
            </g>
          );
        })}
      </svg>
      {active && (
        <div className="mt-2 rounded-xl border border-cyan/20 bg-navy-light/40 px-3 py-2.5 text-sm">
          <p className="text-xs text-cyan/55">{active.label}</p>
          <p className="mt-1 font-mono tabular-nums text-cyan">
            {active.baseline} → {active.after} bpm
          </p>
          <p className="mt-0.5 text-coral">
            差 {active.delta > 0 ? "+" : ""}
            {active.delta}
          </p>
        </div>
      )}
    </div>
  );
}
