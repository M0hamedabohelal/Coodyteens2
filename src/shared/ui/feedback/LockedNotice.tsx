import React from 'react';
import { Lock, ArrowRight, Crown, CalendarClock } from 'lucide-react';
import { Button } from '../forms/Button';

export interface LockedNoticeProps {
  title?: string;
  reason: string;
  variant?: 'sequence' | 'subscription' | 'term';
  recommendedAction?: string;
  onAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
  className?: string;
}

export const LockedNotice: React.FC<LockedNoticeProps> = ({
  title = 'المحتوى غير متاح حالياً',
  reason,
  variant = 'sequence',
  recommendedAction,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
  className = '',
}) => {
  const isSubscription = variant === 'subscription';
  const isTerm = variant === 'term';

  return (
    <div
      role="status"
      className={`rounded-card border p-5 sm:p-8 text-center flex flex-col items-center shadow-xs ${
        isSubscription
          ? 'border-[var(--primary)]/35 bg-[var(--surface)]'
          : isTerm
            ? 'border-[var(--gold)]/35 bg-[var(--surface)]'
            : 'border-[var(--line)] bg-[var(--surface)]'
      } ${className}`}
    >
      <div
        aria-hidden="true"
        className={`w-[52px] h-[52px] rounded-2xl flex items-center justify-center mb-4 border ${
          isSubscription
            ? 'bg-[var(--primary-soft)] text-[var(--primary)] border-[var(--primary)]/20'
            : isTerm
              ? 'bg-[var(--gold)]/10 text-[var(--gold-ink)] border-[var(--gold)]/20'
              : 'bg-[var(--bg-alt)] text-[var(--ink-muted)] border-[var(--line)]'
        }`}
      >
        {isSubscription ? (
          <Crown className="w-6 h-6" />
        ) : isTerm ? (
          <CalendarClock className="w-6 h-6" />
        ) : (
          <Lock className="w-6 h-6" />
        )}
      </div>

      <h2 className="text-base sm:text-lg font-bold font-heading text-[var(--ink)] mb-2">
        {title}
      </h2>
      <p className="text-sm text-[var(--ink-muted)] max-w-md mb-6 leading-relaxed">{reason}</p>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 w-full sm:w-auto">
        {recommendedAction && onAction && (
          <Button
            variant="primary"
            size="sm"
            icon={<ArrowRight className="w-4 h-4 rtl:rotate-180" />}
            iconPosition="end"
            onClick={onAction}
            className="w-full sm:w-auto"
          >
            {recommendedAction}
          </Button>
        )}
        {secondaryActionLabel && onSecondaryAction && (
          <Button
            variant="outline"
            size="sm"
            onClick={onSecondaryAction}
            className="w-full sm:w-auto"
          >
            {secondaryActionLabel}
          </Button>
        )}
      </div>
    </div>
  );
};
