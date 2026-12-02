import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  border?: boolean;
  selected?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  hoverable = false,
  padding = 'md',
  border = true,
  selected = false,
  className = '',
  ...props
}) => {
  const paddingClasses = {
    none: 'p-0',
    sm: 'p-4',
    md: 'p-5 sm:p-6',
    lg: 'p-5 sm:p-8',
  };

  const borderClass = border
    ? selected
      ? 'border-2 border-[var(--primary)]'
      : 'border border-[var(--line)]'
    : '';

  const { onClick, onKeyDown, role, tabIndex, ...divProps } = props;
  const isInteractive = hoverable && typeof onClick === 'function';
  const hoverClass = hoverable
    ? 'group transition-all duration-200 hover:shadow-nile-2 hover:border-[var(--primary)]/40 hover:-translate-y-0.5 [&_svg]:transition-transform [&_svg]:duration-200 hover:[&_svg]:-translate-y-0.5'
    : 'shadow-xs';

  const handleKeyDown: React.KeyboardEventHandler<HTMLDivElement> = (event) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || !isInteractive || event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      event.currentTarget.click();
    }
  };

  return (
    <div
      className={`bg-[var(--surface)] text-[var(--ink)] rounded-card ${borderClass} ${paddingClasses[padding]} ${hoverClass} ${isInteractive ? 'cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]' : ''} ${className}`}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      role={isInteractive ? role || 'button' : role}
      tabIndex={isInteractive ? (tabIndex ?? 0) : tabIndex}
      {...divProps}
    >
      {children}
    </div>
  );
};

export default Card;
