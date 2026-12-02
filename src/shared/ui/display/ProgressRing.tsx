import React from 'react';

export interface ProgressRingProps {
  value: number; // 0 to 100
  size?: number; // outer diameter in px
  strokeWidth?: number;
  color?: 'primary' | 'purple' | 'gold';
  label?: string; // accessible label, e.g. "الإنجاز الإجمالي"
  showValue?: boolean;
  className?: string;
}

const colorVars = {
  primary: 'var(--primary)',
  purple: 'var(--accent)',
  gold: 'var(--gold)',
} as const;

/**
 * Animated SVG circular progress ring. Uses design tokens so it follows
 * light/dark mode. The numeric value stays visible in the centre and is
 * exposed to assistive tech via role="progressbar".
 */
export const ProgressRing: React.FC<ProgressRingProps> = ({
  value,
  size = 64,
  strokeWidth = 6,
  color = 'primary',
  label,
  showValue = true,
  className = '',
}) => {
  const clampedValue = Math.min(100, Math.max(0, Math.round(value)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clampedValue / 100) * circumference;

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
      role="progressbar"
      aria-valuenow={clampedValue}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label || 'التقدم المُحرز'}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--line)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={colorVars[color]}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-700 ease-out"
        />
      </svg>
      {showValue && (
        <span
          className="absolute inset-0 flex items-center justify-center font-bold text-[var(--ink)]"
          style={{ fontSize: Math.max(11, size * 0.24) }}
        >
          {clampedValue}%
        </span>
      )}
    </div>
  );
};
