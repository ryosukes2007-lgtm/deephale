"use client";

import type { ChartPoint } from "@/lib/chart-data";
import { useMemo, useState } from "react";

type MiniLineChartProps = {
  points: ChartPoint[];
  height?: number;
  color?: string;
  emptyLabel?: string;
  interactive?: boolean;
  valueUnit?: string;
};

export function MiniLineChart({
  points,
  height = 96,
  color = "#6eb8c4",
  emptyLabel = "データなし",
  interactive = false,
  valueUnit = "%",
}: MiniLineChartProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const width = 280;
  const padX = 10;
  const padY = 14;
  const labelH = 14;
  const values = points.map((p) => p.value).filter((v): v is number => v != null);

  const coords = useMemo(() => {
    const innerW = width - padX * 2;
    const innerH = height - padY * 2 - labelH;
    const step = points.length > 1 ? innerW / (points.length - 1) : 0;
    return points.map((p, i) => {
      const x = padX + i * step;
      const v = p.value ?? 0;
      const y = padY + innerH - (v / 100) * innerH;
      return { x, y, hasValue: p.value != null, i };
    });
  }, [points, height]);

  if (values.length === 0) {
    return (
      <div
        className="flex items-center justify-center rounded-xl border border-cyan/10 bg-navy/40 text-xs text-cyan/40"
        style={{ height }}
      >
        {emptyLabel}
      </div>
    );
  }

  const innerH = height - padY * 2 - labelH;
  const step = points.length > 1 ? (width - padX * 2) / (points.length - 1) : 0;

  const linePath = coords
    .filter((c) => c.hasValue)
    .map((c, idx) => `${idx === 0 ? "M" : "L"} ${c.x} ${c.y}`)
    .join(" ");

  const active = selected != null ? points[selected] : null;
  const activeCoord = selected != null ? coords[selected] : null;

  return (
    <div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full touch-none"
        role="img"
        aria-label="推移グラフ"
      >
        {[0, 50, 100].map((v) => {
          const y = padY + innerH - (v / 100) * innerH;
          return (
            <line
              key={v}
              x1={padX}
              x2={width - padX}
              y1={y}
              y2={y}
              stroke="rgba(110,184,196,0.08)"
              strokeWidth={1}
            />
          );
        })}
        {linePath && (
          <path
            d={linePath}
            fill="none"
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.85}
          />
        )}
        {coords.map((c, i) => {
          if (!c.hasValue) return null;
          const isSel = selected === i;
          return (
            <g key={points[i].dateKey}>
              {interactive && (
                <circle
                  cx={c.x}
                  cy={c.y}
                  r={14}
                  fill="transparent"
                  className="cursor-pointer"
                  onClick={() => setSelected(isSel ? null : i)}
                />
              )}
              <circle
                cx={c.x}
                cy={c.y}
                r={isSel ? 6 : 4}
                fill={isSel ? "#fff" : color}
                stroke={isSel ? color : "none"}
                strokeWidth={2}
                className={interactive ? "pointer-events-none" : undefined}
              />
            </g>
          );
        })}
        {activeCoord && (
          <line
            x1={activeCoord.x}
            x2={activeCoord.x}
            y1={padY}
            y2={padY + innerH}
            stroke="rgba(224,122,92,0.35)"
            strokeWidth={1}
            strokeDasharray="3 3"
          />
        )}
        {points.map((p, i) => (
          <text
            key={`lbl-${p.dateKey}`}
            x={padX + i * step}
            y={height - 2}
            textAnchor="middle"
            fill={
              selected === i
                ? "rgba(224,122,92,0.9)"
                : "rgba(110,184,196,0.45)"
            }
            fontSize={9}
          >
            {p.label}
          </text>
        ))}
      </svg>

      {interactive && active && active.value != null && (
        <div className="mt-2 rounded-xl border border-coral/25 bg-coral/10 px-3 py-2.5 text-sm">
          <p className="text-xs text-coral/70">{active.label} · {active.dateKey}</p>
          <p className="mt-0.5 text-lg font-light tabular-nums text-coral">
            {active.value}
            {valueUnit}
          </p>
        </div>
      )}

      {interactive && !active && (
        <p className="mt-2 text-center text-[10px] text-cyan/35">
          点をタップしてデータを表示
        </p>
      )}
    </div>
  );
}
