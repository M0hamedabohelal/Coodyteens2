import React, { useRef } from 'react';

export interface TabItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  count?: number;
  disabled?: boolean;
}

export interface TabsProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (tabId: string) => void;
  className?: string;
}

export const Tabs: React.FC<TabsProps> = ({ tabs, activeTab, onChange, className = '' }) => {
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const enabledIndices = tabs
    .map((tab, idx) => (!tab.disabled ? idx : -1))
    .filter((idx) => idx !== -1);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    if (enabledIndices.length === 0) return;
    const isRtl = typeof document !== 'undefined' && document.documentElement.dir === 'rtl';
    const nextKey = isRtl ? 'ArrowLeft' : 'ArrowRight';
    const prevKey = isRtl ? 'ArrowRight' : 'ArrowLeft';

    let targetIndex: number | null = null;
    if (e.key === nextKey) {
      const pos = enabledIndices.indexOf(currentIndex);
      targetIndex = enabledIndices[(pos + 1) % enabledIndices.length];
    } else if (e.key === prevKey) {
      const pos = enabledIndices.indexOf(currentIndex);
      targetIndex = enabledIndices[(pos - 1 + enabledIndices.length) % enabledIndices.length];
    } else if (e.key === 'Home') {
      targetIndex = enabledIndices[0];
    } else if (e.key === 'End') {
      targetIndex = enabledIndices[enabledIndices.length - 1];
    }

    if (targetIndex !== null) {
      e.preventDefault();
      onChange(tabs[targetIndex].id);
      tabRefs.current[targetIndex]?.focus();
    }
  };

  return (
    <div
      role="tablist"
      className={`border-b border-[var(--line)] flex gap-6 sm:gap-8 overflow-x-auto no-scrollbar ${className}`}
    >
      {tabs.map((tab, index) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            ref={(el) => {
              tabRefs.current[index] = el;
            }}
            type="button"
            role="tab"
            aria-selected={isActive}
            tabIndex={isActive ? 0 : -1}
            disabled={tab.disabled}
            onClick={() => onChange(tab.id)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            className={`flex items-center gap-2 pb-3.5 pt-1 text-sm font-semibold transition-colors relative whitespace-nowrap cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/40 rounded-t-md ${
              isActive ? 'text-[var(--primary)]' : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            {tab.icon && <span className="shrink-0">{tab.icon}</span>}
            <span>{tab.label}</span>
            {typeof tab.count === 'number' && (
              <span
                className={`text-xs px-2 py-0.5 rounded-full font-mono ${
                  isActive
                    ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                    : 'bg-[var(--bg-alt)] text-[var(--ink-muted)]'
                }`}
              >
                {tab.count}
              </span>
            )}
            {/* 2px bottom line */}
            {isActive && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--primary)] rounded-full" />
            )}
          </button>
        );
      })}
    </div>
  );
};

export default Tabs;
