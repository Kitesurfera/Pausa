import { cx } from "@/lib/cx";

interface ProgressBarProps {
  value: number;
  max: number;
  label: string;
  className?: string;
  trackClassName?: string;
  barClassName?: string;
}

export function ProgressBar({
  value,
  max,
  label,
  className,
  trackClassName = "bg-beige-100",
  barClassName = "bg-teal-500",
}: ProgressBarProps) {
  const percent = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className={cx("h-2 w-full overflow-hidden rounded-full", trackClassName, className)}
    >
      <div
        className={cx("h-full rounded-full transition-[width] duration-700 ease-out", barClassName)}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
