import { FlowerIcon } from "./FlowerIcon";

type AppIconProps = {
  size?: number;
  className?: string;
};

export function AppIcon({ size = 64, className = "" }: AppIconProps) {
  const radius = size * 0.22;
  return (
    <div
      className={`inline-flex items-center justify-center text-cyan ${className}`}
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        backgroundColor: "#1a3340",
      }}
    >
      <FlowerIcon size={size * 0.72} />
    </div>
  );
}
