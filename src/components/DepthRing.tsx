"use client";

import { useEffect, useId, useState } from "react";

type DepthRingProps = {
  percent: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  accent?: boolean;
  animate?: boolean;
  /** アニメーション中に中央の数字もカウントアップ */
  animateNumber?: boolean;
};

function easeOutCubic(t: number): number {
  return 1 - (1 - t) ** 3;
}

export function DepthRing({
  percent,
  size = 120,
  strokeWidth = 8,
  label,
  accent = false,
  animate = false,
  animateNumber = true,
}: DepthRingProps) {
  const gradId = useId();
  const [displayPercent, setDisplayPercent] = useState(animate ? 0 : percent);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!animate || !mounted) {
      setDisplayPercent(percent);
      return;
    }

    const from = 0;
    const to = percent;
    const duration = 1400;
    const start = performance.now();
    let frame: number;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = easeOutCubic(t);
      setDisplayPercent(Math.round(from + (to - from) * eased));
      if (t < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [percent, animate, mounted]);

  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (displayPercent / 100) * circumference;
  const trackColor = "rgba(110, 184, 196, 0.15)";
  const fillColor = accent ? "#e07a5c" : "#6eb8c4";
  const fillSoft = accent ? "rgba(224, 122, 92, 0.35)" : "rgba(110, 184, 196, 0.35)";

  return (
    <div className="relative inline-flex flex-col items-center">
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={fillColor} stopOpacity={0.85} />
            <stop offset="100%" stopColor={fillColor} stopOpacity={1} />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        {/* 柔らかい外側の光 */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={fillSoft}
          strokeWidth={strokeWidth + 4}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="depth-ring-glow"
          style={{ opacity: displayPercent > 0 ? 0.6 : 0 }}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="depth-ring-fill"
        />
      </svg>
      <div
        className="absolute inset-0 flex flex-col items-center justify-center"
        style={{ color: fillColor }}
      >
        <span className="text-3xl font-light tabular-nums">
          {animateNumber ? displayPercent : percent}%
        </span>
        {label && (
          <span className="mt-0.5 text-xs tracking-wide text-cyan/70">{label}</span>
        )}
      </div>
    </div>
  );
}
