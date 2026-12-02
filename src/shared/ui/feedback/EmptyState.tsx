import React from 'react';
import { Button } from '../forms/Button';
import { Inbox } from 'lucide-react';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  headingLevel?: 'h2' | 'h3' | 'h4';
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  headingLevel = 'h2',
  className = '',
}) => {
  const Heading = headingLevel;

  return (
    <div
      className={`flex flex-col items-center justify-center p-8 sm:p-12 text-center rounded-2xl border-2 border-dashed border-[var(--line)] bg-[var(--surface)]/70 ${className}`}
    >
      <div className="w-14 h-14 rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center mb-4">
        {icon || <Inbox className="w-7 h-7" aria-hidden="true" />}
      </div>
      <Heading className="text-base font-bold text-[var(--ink)] font-title mb-1">{title}</Heading>
      <p className="text-sm text-[var(--ink-muted)] max-w-sm mb-6 leading-relaxed">{description}</p>
      {actionLabel && onAction && (
        <Button variant="primary" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
};
