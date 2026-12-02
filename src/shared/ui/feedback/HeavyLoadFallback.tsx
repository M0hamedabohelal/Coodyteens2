import React from 'react';

/**
 * Loading placeholder shown while a heavy client-only chunk
 * (code editor, PDF viewer, quiz engine) is fetched via next/dynamic.
 * Uses design tokens only — no hardcoded palette classes.
 */
export interface HeavyLoadFallbackProps {
  /** Accessible label shown under the spinner. */
  label: string;
  /** Fixed height of the placeholder box (defaults to a quiz-sized panel). */
  height?: string;
}

export const HeavyLoadFallback: React.FC<HeavyLoadFallbackProps> = ({
  label,
  height = '420px',
}) => (
  <div
    role="status"
    aria-label={label}
    style={{ height }}
    className="w-full rounded-card bg-[var(--surface)] border border-[var(--line)] flex flex-col items-center justify-center gap-3 text-[var(--ink-muted)]"
  >
    <div className="w-8 h-8 rounded-full border-2 border-[var(--primary)] border-t-transparent animate-spin" />
    <span className="text-xs font-heading">{label}</span>
  </div>
);
