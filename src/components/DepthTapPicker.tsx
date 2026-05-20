import { DEPTH_TAP_OPTIONS } from "@/lib/scoring";

type DepthTapPickerProps = {
  value: number;
  onChange: (percent: number) => void;
};

export function DepthTapPicker({ value, onChange }: DepthTapPickerProps) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {DEPTH_TAP_OPTIONS.map(({ label, percent }) => {
        const selected = value === percent;
        return (
          <button
            key={percent}
            type="button"
            onClick={() => onChange(percent)}
            className={`rounded-xl border px-3 py-4 text-left transition ${
              selected
                ? "border-cyan bg-cyan/20 text-cyan"
                : "border-cyan/20 text-cyan/55 hover:border-cyan/45"
            }`}
          >
            <span className="block text-base">{label}</span>
            <span className="mt-0.5 block text-xs tabular-nums opacity-70">
              {percent}%
            </span>
          </button>
        );
      })}
    </div>
  );
}
