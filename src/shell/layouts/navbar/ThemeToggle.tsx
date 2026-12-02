import React from 'react';
import { useTheme } from '@/shared/context';
import { Sun, Moon } from 'lucide-react';

export const ThemeToggle: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { toggleTheme, isDark } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`relative p-2 sm:p-2.5 rounded-xl bg-[var(--surface)] hover:bg-[var(--bg-alt)] text-[var(--ink-muted)] hover:text-[var(--ink)] border border-[var(--line)] shadow-xs transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] group ${className}`}
      title={isDark ? 'التبديل إلى الوضع النهاري' : 'التبديل إلى الوضع الليلي'}
      aria-label="تبديل الوضع الليلي والنهاري"
    >
      {isDark ? (
        <Sun className="w-4 h-4 text-[var(--gold)] rotate-0 transition-transform duration-300 group-hover:rotate-45" />
      ) : (
        <Moon className="w-4 h-4 text-[var(--ink-muted)] group-hover:text-[var(--ink)] transition-transform duration-300 group-hover:-rotate-12" />
      )}
    </button>
  );
};
