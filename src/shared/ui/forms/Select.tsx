import React, { forwardRef } from 'react';
import { ChevronDown } from 'lucide-react';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: SelectOption[];
  error?: string;
  helperText?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, options, error, helperText, className = '', id, ...props }, ref) => {
    const selectId =
      id || (label ? `select-${label.replace(/\s+/g, '-').toLowerCase()}` : undefined);
    const errorId = error && selectId ? `${selectId}-error` : undefined;
    const helperId = !error && helperText && selectId ? `${selectId}-hint` : undefined;

    return (
      <div className="w-full text-start font-body">
        {label && (
          <label
            htmlFor={selectId}
            className="block text-xs font-semibold text-[var(--ink)] mb-1.5"
          >
            {label}
          </label>
        )}
        <div className="relative">
          <select
            ref={ref}
            id={selectId}
            aria-invalid={error ? true : undefined}
            aria-describedby={errorId || helperId}
            className={`w-full h-12 px-4 pe-10 rounded-field bg-[var(--surface)] border text-sm text-[var(--ink)] focus:outline-none focus-visible:ring-2 appearance-none transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
              error
                ? 'border-[var(--danger)] focus:border-[var(--danger)] focus:ring-1 focus:ring-[var(--danger)]'
                : 'border-[var(--line)] focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)]'
            } ${className}`}
            {...props}
          >
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <div className="absolute end-3.5 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] pointer-events-none">
            <ChevronDown className="w-4 h-4" aria-hidden="true" />
          </div>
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

Select.displayName = 'Select';
export default Select;
