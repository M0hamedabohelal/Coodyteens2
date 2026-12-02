import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export interface AccordionItemData {
  id: string;
  title: string;
  content: React.ReactNode;
  subtitle?: string;
  badge?: React.ReactNode;
}

export interface AccordionProps {
  items: AccordionItemData[];
  defaultOpenId?: string;
  className?: string;
}

export const Accordion: React.FC<AccordionProps> = ({ items, defaultOpenId, className = '' }) => {
  const [openId, setOpenId] = useState<string | null>(defaultOpenId || null);

  const toggle = (id: string) => {
    setOpenId(openId === id ? null : id);
  };

  return (
    <div className={`space-y-3 font-body ${className}`}>
      {items.map((item) => {
        const isOpen = openId === item.id;
        const triggerId = `accordion-trigger-${item.id}`;
        const panelId = `accordion-panel-${item.id}`;
        return (
          <div
            key={item.id}
            className="rounded-2xl bg-[var(--surface)] border border-[var(--line)] overflow-hidden transition-all duration-200"
          >
            <button
              id={triggerId}
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => toggle(item.id)}
              className="w-full py-4 px-6 text-start flex items-center justify-between gap-4 font-semibold text-[var(--ink)] text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--primary)]/40 cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <span>{item.title}</span>
                {item.subtitle && (
                  <span className="text-xs text-[var(--ink-muted)] font-normal">
                    {item.subtitle}
                  </span>
                )}
                {item.badge}
              </div>
              <ChevronDown
                aria-hidden="true"
                className={`w-4 h-4 text-[var(--ink-muted)] transition-transform duration-200 shrink-0 ${
                  isOpen ? 'rotate-180 text-[var(--primary)]' : ''
                }`}
              />
            </button>
            {isOpen && (
              <div
                id={panelId}
                role="region"
                aria-labelledby={triggerId}
                className="px-6 pb-5 pt-1 text-sm text-[var(--ink-muted)] leading-relaxed border-t border-[var(--line)]/50"
              >
                {item.content}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default Accordion;
