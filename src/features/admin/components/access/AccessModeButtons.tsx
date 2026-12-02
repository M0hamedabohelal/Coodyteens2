'use client';

import React from 'react';
import { type AccessOverrideMode } from '@/lib/accessControlPolicy';

const MODE_OPTIONS: Array<{
  mode: AccessOverrideMode;
  label: string;
  activeClass: string;
}> = [
  {
    mode: 'default',
    label: 'افتراضي',
    activeClass: 'bg-[var(--ink)] text-[var(--surface)] shadow-xs border-transparent',
  },
  {
    mode: 'free_preview',
    label: 'فتح مجاناً',
    activeClass: 'bg-[var(--success)] text-white shadow-xs border-transparent',
  },
  {
    mode: 'locked',
    label: 'قفل يدوي',
    activeClass: 'bg-amber-600 text-white shadow-xs border-transparent',
  },
];

interface AccessModeButtonsProps {
  section: 'units' | 'tracks' | 'exams';
  id: string;
  currentMode: AccessOverrideMode;
  onChangeMode: (
    section: 'units' | 'tracks' | 'exams',
    id: string,
    mode: AccessOverrideMode,
  ) => void;
}

export const AccessModeButtons: React.FC<AccessModeButtonsProps> = ({
  section,
  id,
  currentMode,
  onChangeMode,
}) => (
  <div
    className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-alt)] border border-[var(--line)] shrink-0"
    role="group"
    aria-label={`حالة الوصول ${id}`}
  >
    {MODE_OPTIONS.map((opt) => {
      const active = currentMode === opt.mode;
      return (
        <button
          key={opt.mode}
          type="button"
          onClick={() => onChangeMode(section, id, opt.mode)}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer border ${
            active
              ? opt.activeClass
              : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface)]/70'
          }`}
        >
          {opt.label}
        </button>
      );
    })}
  </div>
);
