import { cx } from '@/utils/cx';

export default function ProgressBar({
  value,
  label,
  className
}: {
  value: number;
  label: string;
  className?: string;
}) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      className={cx('h-1.5 overflow-hidden rounded-full bg-surface-soft', className)}
    >
      <div
        className="h-full rounded-full bg-success-fg transition-[width] duration-200"
        style={{ width: `${value}%` }}
      />
    </div>
  );
}
