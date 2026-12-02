'use client';

import React from 'react';
import { Calendar } from 'lucide-react';
import { Button } from '@/shared/ui/forms/Button';
import { type AcademicSemesterId } from '@/lib/academicTermPolicy';

interface AccessSemesterCardProps {
  activeSemester: AcademicSemesterId;
  termSaving: boolean;
  onSwitchSemester: (nextSemester: AcademicSemesterId) => void;
  onApplyPreset: (preset: 'lock_g1_sem2' | 'open_term1_free' | 'open_python_free') => void;
}

export const AccessSemesterCard: React.FC<AccessSemesterCardProps> = ({
  activeSemester,
  termSaving,
  onSwitchSemester,
  onApplyPreset,
}) => (
  <div className="p-5 rounded-2xl bg-[var(--surface)] border border-[var(--line)] space-y-4">
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div className="space-y-1">
        <div className="flex items-center gap-2 text-sm font-bold text-[var(--ink)]">
          <Calendar className="w-4 h-4 text-[var(--primary)]" />
          <span>الفصل الدراسي المفعل (للصف الأول الثانوي)</span>
        </div>
        <p className="text-xs text-[var(--ink-muted)]">
          عند اختيار «الترم الأول»، يتم قفل وحدات ومسارات الترم الثاني تلقائياً (إلا إذا فتحت وحدة
          معينة يدوياً أدناه بوضع «فتح مجاناً»).
        </p>
      </div>

      <div className="flex items-center gap-2 shrink-0 flex-wrap">
        <Button
          variant={activeSemester === 'sem-1' ? 'primary' : 'outline'}
          size="sm"
          disabled={termSaving}
          onClick={() => onSwitchSemester('sem-1')}
        >
          الترم الأول (غلق الترم 2)
        </Button>
        <Button
          variant={activeSemester === 'sem-2' ? 'primary' : 'outline'}
          size="sm"
          disabled={termSaving}
          onClick={() => onSwitchSemester('sem-2')}
        >
          الترم الثاني (فتح الترمين)
        </Button>
      </div>
    </div>

    <div className="pt-3 border-t border-[var(--line)] flex flex-wrap items-center gap-2">
      <span className="text-xs font-bold text-[var(--ink-muted)] me-1">إجراءات سريعة:</span>
      <button
        type="button"
        onClick={() => onApplyPreset('open_term1_free')}
        className="px-3 py-1.5 rounded-xl bg-[var(--bg-alt)] hover:bg-[var(--primary-soft)] text-xs font-bold text-[var(--ink)] border border-[var(--line)] transition-colors cursor-pointer"
      >
        فتح وحدات الترم الأول مجاناً (أولى)
      </button>
      <button
        type="button"
        onClick={() => onApplyPreset('lock_g1_sem2')}
        className="px-3 py-1.5 rounded-xl bg-[var(--bg-alt)] hover:bg-[var(--gold)]/15 text-xs font-bold text-[var(--ink)] border border-[var(--line)] transition-colors cursor-pointer"
      >
        قفل يدوي لوحدات الترم الثاني (أولى)
      </button>
      <button
        type="button"
        onClick={() => onApplyPreset('open_python_free')}
        className="px-3 py-1.5 rounded-xl bg-[var(--bg-alt)] hover:bg-success/10 text-xs font-bold text-[var(--ink)] border border-[var(--line)] transition-colors cursor-pointer"
      >
        فتح مسار Python مجاناً
      </button>
    </div>
  </div>
);
