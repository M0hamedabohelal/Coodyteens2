import React, { forwardRef } from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, startIcon, endIcon, className = '', id, ...props }, ref) => {
    const inputId = id || (label ? `input-${label.replace(/\s+/g, '-').toLowerCase()}` : undefined);
    const errorId = error && inputId ? `${inputId}-error` : undefined;
    const helperId = !error && helperText && inputId ? `${inputId}-hint` : undefined;

    return (
      <div className="w-full text-start font-body">
        {label && (
          <label htmlFor={inputId} className="block text-xs font-semibold text-[var(--ink)] mb-1.5">
            {label}
          </label>
        )}
        <div className="relative">
          {startIcon && (
            <div
              aria-hidden="true"
              className="absolute start-3.5 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] pointer-events-none"
            >
              {startIcon}
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            aria-invalid={error ? true : undefined}
            aria-describedby={errorId || helperId}
            className={`w-full h-12 px-4 rounded-field bg-[var(--surface)] border text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]/60 focus:outline-none focus-visible:ring-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
              error
                ? 'border-[var(--danger)] focus:border-[var(--danger)] focus:ring-1 focus:ring-[var(--danger)]'
                : 'border-[var(--line)] focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)]'
            } ${startIcon ? 'ps-10' : ''} ${endIcon ? 'pe-10' : ''} ${className}`}
            {...props}
          />
          {endIcon && (
            <div
              aria-hidden="true"
              className="absolute end-3.5 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] pointer-events-none"
            >
              {endIcon}
            </div>
          )}
        </div>
        {error ? (
          <p id={errorId} className="mt-1.5 text-xs text-[var(--danger)] font-medium">
            {error}
          </p>
        ) : helperText ? (
          <p id={helperId} className="mt-1.5 text-xs text-[var(--ink-muted)]">
            {helperText}
          </p>
        ) : null}
      </div>
    );
  },
);

Input.displayName = 'Input';
export default Input;
