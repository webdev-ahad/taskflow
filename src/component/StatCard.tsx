import type { StatCardProps } from '../types';

export default function StatCard({
  icon,
  value,
  label,
  sublabel,
  onClick,
  className = '',
}: StatCardProps) {
  return (
    <div
      onClick={onClick}
      className={`
        bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-5
        hover:shadow-[0_6px_20px_rgba(11,18,32,0.05)] transition-all duration-200 ease-out
        ${onClick ? 'cursor-pointer' : ''}
        ${className}
      `}
    >
      <div className="flex items-center justify-between">
        <div className="w-8 h-8 rounded-full bg-[var(--color-input-bg)] flex items-center justify-center text-[var(--color-text-secondary)]">
          {icon}
        </div>
        {sublabel && (
          <span className="text-[11px] font-medium text-[var(--color-text-tertiary)]">
            {sublabel}
          </span>
        )}
      </div>
      <div className="mt-4">
        <p className="text-[26px] font-bold text-[var(--color-text-primary)] tracking-tight leading-none">
          {value}
        </p>
        <p className="text-[12.5px] text-[var(--color-text-secondary)] mt-1.5">
          {label}
        </p>
      </div>
    </div>
  );
}
