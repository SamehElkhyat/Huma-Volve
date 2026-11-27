import { cn } from "@/shared/lib/cn";

interface ProgressProps {
  value: number;
  /** Track height in px (Figma uses 4, 6 and 8). */
  height?: number;
  className?: string;
  barClassName?: string;
  label?: string;
}

export function ProgressBar({ value, height = 6, className, barClassName, label }: ProgressProps) {
  const pct = Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0));
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pct)}
      aria-label={label}
      className={cn("bg-secondary-50 w-full overflow-hidden rounded-full", className)}
      style={{ height }}
    >
      <div className={cn("bg-primary h-full rounded-full transition-[width] duration-500", barClassName)} style={{ width: `${pct}%` }} />
    </div>
  );
}
