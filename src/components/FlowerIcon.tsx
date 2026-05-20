type FlowerIconProps = {
  size?: number;
  className?: string;
};

/** 6枚しずく形・アウトラインのみ・中心ドット */
export function FlowerIcon({ size = 48, className = "" }: FlowerIconProps) {
  const s = size;
  const cx = s / 2;
  const cy = s / 2;
  const ringR = s * 0.36;
  const strokeOuter = Math.max(0.75, s * 0.016);
  const strokePetal = Math.max(0.55, s * 0.011);

  const petals = Array.from({ length: 6 }, (_, i) => {
    const deg = i * 60 - 90;
    const rad = (deg * Math.PI) / 180;
    const innerR = ringR * 0.22;
    const outerR = ringR * 0.78;
    const tipX = cx + Math.cos(rad) * outerR;
    const tipY = cy + Math.sin(rad) * outerR;
    const baseL = {
      x: cx + Math.cos(rad - 0.35) * innerR,
      y: cy + Math.sin(rad - 0.35) * innerR,
    };
    const baseR = {
      x: cx + Math.cos(rad + 0.35) * innerR,
      y: cy + Math.sin(rad + 0.35) * innerR,
    };
    const cp = {
      x: cx + Math.cos(rad) * (outerR * 0.72),
      y: cy + Math.sin(rad) * (outerR * 0.72),
    };
    return `M ${baseL.x} ${baseL.y} Q ${cp.x} ${cp.y} ${tipX} ${tipY} Q ${cp.x} ${cp.y} ${baseR.x} ${baseR.y}`;
  });

  return (
    <svg
      width={s}
      height={s}
      viewBox={`0 0 ${s} ${s}`}
      className={className}
      aria-hidden
    >
      <circle
        cx={cx}
        cy={cy}
        r={ringR}
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeOuter}
      />
      {petals.map((d, i) => (
        <path
          key={i}
          d={d}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokePetal}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
      <circle cx={cx} cy={cy} r={s * 0.028} fill="currentColor" />
    </svg>
  );
}
