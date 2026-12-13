interface ProgressBarProps {
  value: number;
  max: number;
  color?: string;
}

export default function ProgressBar({
  value,
  max,
  color = "#0f172a",
}: ProgressBarProps) {
  const percent = max > 0 ? (value / max) * 100 : 0;
  const over = percent > 100;

  return (
    <div
      className="h-2 bg-slate-100 rounded"
      role="progressbar"
      aria-valuenow={Math.round(percent)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-2 rounded transition-all"
        style={{
          width: `${Math.min(percent, 100)}%`,
          backgroundColor: over ? "#dc2626" : color,
        }}
      />
    </div>
  );
}
