import React from 'react';

export interface BadgeProps {
  children: React.ReactNode;
  variant?:
    | 'neutral'
    | 'primary'
    | 'accent'
    | 'gold'
    | 'success'
    | 'danger'
    | 'purple'
    | 'cyan'
    | 'warning'
    | 'muted';
  size?: 'sm' | 'md';
  icon?: React.ReactNode;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'neutral',
  size = 'md',
  icon,
  className = '',
}) => {
  const sizeClasses = {
    sm: 'text-[11px] px-2.5 py-0.5 gap-1',
    md: 'text-xs px-3 py-1 gap-1.5',
  };

  const variantClasses: Record<string, string> = {
    neutral: 'bg-[var(--bg-alt)] text-[var(--ink-muted)] border border-[var(--line)]',
    muted: 'bg-[var(--bg-alt)] text-[var(--ink-muted)] border border-[var(--line)]',
    primary: 'bg-[var(--primary-soft)] text-[var(--primary)] border border-[var(--primary)]/20',
    cyan: 'bg-[var(--primary-soft)] text-[var(--primary)] border border-[var(--primary)]/20',
    accent: 'bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]/20',
    purple: 'bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]/20',
    gold: 'bg-[var(--gold)]/10 text-[var(--gold-ink)] border border-[var(--gold)]/20',
    warning: 'bg-[var(--gold)]/10 text-[var(--gold-ink)] border border-[var(--gold)]/20',
    success: 'bg-[var(--success)]/10 text-[var(--success)] border border-[var(--success)]/20',
    danger: 'bg-[var(--danger)]/10 text-[var(--danger)] border border-[var(--danger)]/20',
  };

  const badgeClass = variantClasses[variant] || variantClasses.neutral;

  return (
    <span
      className={`inline-flex items-center rounded-full font-semibold select-none ${sizeClasses[size]} ${badgeClass} ${className}`}
    >
      {icon && (
        <span className="shrink-0" aria-hidden="true">
          {icon}
        </span>
      )}
      {children}
    </span>
  );
};

export default Badge;
