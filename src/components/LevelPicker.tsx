type LevelPickerProps = {
  value: number;
  onChange: (v: number) => void;
  max?: number;
  labels?: string[];
};

export function LevelPicker({
  value,
  onChange,
  max = 5,
  labels,
}: LevelPickerProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-between gap-2">
        {Array.from({ length: max }, (_, i) => {
          const level = i + 1;
          const selected = value === level;
          return (
            <button
              key={level}
              type="button"
              onClick={() => onChange(level)}
              className={`h-12 flex-1 rounded-xl border text-lg transition-all ${
                selected
                  ? "border-cyan bg-cyan/20 text-cyan"
                  : "border-cyan/25 text-cyan/50 hover:border-cyan/50"
              }`}
              aria-label={`レベル ${level}`}
              aria-pressed={selected}
            >
              {level}
            </button>
          );
        })}
      </div>
      {labels && labels[value - 1] && (
        <p className="text-center text-sm text-cyan/70">{labels[value - 1]}</p>
      )}
    </div>
  );
}
