'use client';

import React from 'react';
import { BookOpen, Lock, Unlock } from 'lucide-react';
import { mockGrades } from '@/features/curriculum/data/grades';
import { Badge } from '@/shared/ui/display/Badge';
import { type AcademicSemesterId, isTermLockedForGrade } from '@/lib/academicTermPolicy';
import { type AccessControlPolicy, type AccessOverrideMode } from '@/lib/accessControlPolicy';
import { Unit } from '@/shared/types';
import { AccessModeButtons } from './AccessModeButtons';

interface AccessUnitsSectionProps {
  units: Unit[];
  policy: AccessControlPolicy;
  activeSemester: AcademicSemesterId;
  onChangeMode: (
    section: 'units' | 'tracks' | 'exams',
    id: string,
    mode: AccessOverrideMode,
  ) => void;
  onChangeReason: (section: 'units' | 'tracks' | 'exams', id: string, reason: string) => void;
}

export const AccessUnitsSection: React.FC<AccessUnitsSectionProps> = ({
  units,
  policy,
  activeSemester,
  onChangeMode,
  onChangeReason,
}) => (
  <section className="space-y-3">
    <div className="flex items-center justify-between">
      <h2 className="text-base sm:text-lg font-extrabold text-[var(--ink)] flex items-center gap-2">
        <BookOpen className="w-5 h-5 text-[var(--primary)]" />
        <span>الوحدات الدراسية (المنهج النظري)</span>
        <Badge variant="muted" size="sm">
          {units.length}
        </Badge>
      </h2>
    </div>

    <div className="space-y-3">
      {units.map((unit) => {
        const entry = policy.units[unit.id];
        const mode: AccessOverrideMode = entry?.mode || 'default';
        const autoTermLocked = isTermLockedForGrade(unit.gradeId, unit.semesterId, activeSemester);
        const gradeLabel = mockGrades.find((g) => g.id === unit.gradeId)?.badge || unit.gradeId;

        return (
          <div
            key={unit.id}
            className="p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--line)] space-y-3 transition-all"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant="primary" size="sm">
                    الوحدة {unit.unitNumber}
                  </Badge>
                  <Badge variant="purple" size="sm">
                    {gradeLabel}
                  </Badge>
                  {unit.gradeId === 'grade-1' && (
                    <Badge variant="muted" size="sm">
                      {unit.semesterId === 'sem-2' ? 'الترم الثاني' : 'الترم الأول'}
                    </Badge>
                  )}
                  {mode === 'locked' ? (
                    <Badge variant="warning" size="sm" icon={<Lock className="w-3 h-3" />}>
                      مغلقة يدوياً من الإدارة
                    </Badge>
                  ) : mode === 'free_preview' ? (
                    <Badge variant="success" size="sm" icon={<Unlock className="w-3 h-3" />}>
                      مفتوحة مجاناً للجميع
                    </Badge>
                  ) : autoTermLocked ? (
                    <Badge variant="muted" size="sm" icon={<Lock className="w-3 h-3" />}>
                      مغلقة تلقائياً (الترم الثاني)
                    </Badge>
                  ) : (
                    <Badge variant="muted" size="sm">
                      حسب اشتراك الطالب
                    </Badge>
                  )}
                </div>
                <h3 className="text-sm sm:text-base font-bold text-[var(--ink)]">{unit.title}</h3>
                <p className="text-xs text-[var(--ink-muted)]">
                  {unit.lessons.length} دروس + اختبار وحدة • المعرف:{' '}
                  <code dir="ltr" className="font-mono">
                    {unit.id}
                  </code>
                </p>
              </div>

              <AccessModeButtons
                section="units"
                id={unit.id}
                currentMode={mode}
                onChangeMode={onChangeMode}
              />
            </div>

            {mode === 'locked' && (
              <div className="pt-2 border-t border-[var(--line)]/60">
                <label className="block text-xs font-bold text-[var(--ink-muted)] mb-1">
                  رسالة الإغلاق التي تظهر للطالب (اختياري):
                </label>
                <input
                  type="text"
                  value={entry?.reason || ''}
                  onChange={(e) => onChangeReason('units', unit.id, e.target.value)}
                  maxLength={240}
                  placeholder="مثال: هذه الوحدة مغلقة مؤقتاً لحين مراجعة الدروس الأسبوع القادم."
                  className="w-full px-3 py-2 rounded-xl bg-[var(--bg-alt)] border border-[var(--line)] text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--primary)] focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  </section>
);
