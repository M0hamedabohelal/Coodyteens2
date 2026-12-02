import React from 'react';
import { ChevronLeft, Home } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  onClick?: () => void;
  active?: boolean;
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
  onHomeClick?: () => void;
}

export const Breadcrumb: React.FC<BreadcrumbProps> = ({ items, className = '', onHomeClick }) => {
  return (
    <nav
      aria-label="مسار التنقل"
      className={`flex items-center text-xs sm:text-sm text-[var(--ink-muted)] py-2 overflow-x-auto ${className}`}
    >
      {onHomeClick && (
        <button
          type="button"
          onClick={onHomeClick}
          className="flex items-center gap-1.5 text-[var(--ink-2)] hover:text-[var(--primary)] transition-colors shrink-0 cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/40 rounded"
        >
          <Home className="w-4 h-4" aria-hidden="true" />
          <span>الرئيسية</span>
        </button>
      )}

      {items.map((item, index) => (
        <div key={index} className="flex items-center shrink-0">
          {(onHomeClick || index > 0) && (
            <ChevronLeft
              className="w-3.5 h-3.5 mx-2 text-[var(--ink-muted)] ltr:rotate-180"
              aria-hidden="true"
            />
          )}
          {item.active || !item.onClick ? (
            <span
              aria-current={item.active ? 'page' : undefined}
              className="font-semibold text-[var(--ink)] truncate max-w-[200px] sm:max-w-none"
            >
              {item.label}
            </span>
          ) : (
            <button
              type="button"
              onClick={item.onClick}
              className="text-[var(--ink-2)] hover:text-[var(--primary)] hover:underline transition-colors truncate max-w-[160px] sm:max-w-none cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/40 rounded"
            >
              {item.label}
            </button>
          )}
        </div>
      ))}
    </nav>
  );
};
