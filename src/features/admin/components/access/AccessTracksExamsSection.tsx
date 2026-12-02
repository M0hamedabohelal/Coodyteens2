'use client';

import React from 'react';
import { Code2, FileCheck2 } from 'lucide-react';
import { mockGrades } from '@/features/curriculum/data/grades';
import { Badge } from '@/shared/ui/display/Badge';
import { type AcademicSemesterId, isTermLockedForGrade } from '@/lib/academicTermPolicy';
import { type AccessControlPolicy, type AccessOverrideMode } from '@/lib/accessControlPolicy';
import { CumulativeExam, ProgrammingLanguage } from '@/shared/types';
import { AccessModeButtons } from './AccessModeButtons';

interface AccessTracksExamsSectionProps {
  tracks: ProgrammingLanguage[];
  exams: CumulativeExam[];
  policy: AccessControlPolicy;
  activeSemester: AcademicSemesterId;
  trackPriceMap: Record<string, number>;
  onChangeMode: (
    section: 'units' | 'tracks' | 'exams',
    id: string,
    mode: AccessOverrideMode,
  ) => void;
  onChangeReason: (section: 'units' | 'tracks' | 'exams', id: string, reason: string) => void;
}

export const AccessTracksExamsSection: React.FC<AccessTracksExamsSectionProps> = ({
  tracks,
  exams,
  policy,
  activeSemester,
  trackPriceMap,
  onChangeMode,
  onChangeReason,
}) => (
  <>
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-base sm:text-lg font-extrabold text-[var(--ink)] flex items-center gap-2">
          <Code2 className="w-5 h-5 text-[var(--accent)]" />
          <span>المسارات العملية ولغات البرمجة</span>
          <Badge variant="muted" size="sm">
            {tracks.length}
          </Badge>
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {tracks.map((lang) => {
          const entry = policy.tracks[lang.id];
          const mode: AccessOverrideMode = entry?.mode || 'default';
          const autoTermLocked = isTermLockedForGrade(lang.gradeId, lang.termId, activeSemester);
          const gradeLabel = mockGrades.find((g) => g.id === lang.gradeId)?.badge || lang.gradeId;

          return (
            <div
              key={lang.id}
              className="p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--line)] space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="purple" size="sm">
                      {gradeLabel}
                    </Badge>
                    {lang.gradeId === 'grade-1' && (
                      <Badge variant="muted" size="sm">
                        {lang.termId === 'term-2' ? 'الترم الثاني' : 'الترم الأول'}
                      </Badge>
                    )}
                    {mode === 'locked' ? (
                      <Badge variant="warning" size="sm">
                        مغلق من الإدارة
                      </Badge>
                    ) : mode === 'free_preview' ? (
                      <Badge variant="success" size="sm">
                        مجاني للجميع
                      </Badge>
                    ) : autoTermLocked ? (
                      <Badge variant="muted" size="sm">
                        مغلق للترم الثاني
                      </Badge>
                    ) : null}
                  </div>
                  {trackPriceMap[lang.id] && (
                    <span className="text-xs font-bold text-[var(--primary)]">
                      {trackPriceMap[lang.id]} ج.م
                    </span>
                  )}
                </div>

                <h3 className="text-base font-extrabold text-[var(--ink)]" dir="ltr">
                  {lang.name}{' '}
                  <span className="text-xs font-normal text-[var(--ink-muted)]">
                    ({lang.topics.length} موضوعات)
                  </span>
                </h3>

                <div className="pt-1">
                  <AccessModeButtons
                    section="tracks"
                    id={lang.id}
                    currentMode={mode}
                    onChangeMode={onChangeMode}
                  />
                </div>
              </div>

              {mode === 'locked' && (
                <div className="pt-2 border-t border-[var(--line)]/60">
                  <input
                    type="text"
                    value={entry?.reason || ''}
                    onChange={(e) => onChangeReason('tracks', lang.id, e.target.value)}
                    maxLength={240}
                    placeholder="سبب إغلاق المسار (اختياري)..."
                    className="w-full px-3 py-2 rounded-xl bg-[var(--bg-alt)] border border-[var(--line)] text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--primary)] focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>

    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-base sm:text-lg font-extrabold text-[var(--ink)] flex items-center gap-2">
          <FileCheck2 className="w-5 h-5 text-[var(--primary)]" />
          <span>الامتحانات التراكمية</span>
          <Badge variant="muted" size="sm">
            {exams.length}
          </Badge>
        </h2>
      </div>

      <div className="space-y-3">
        {exams.map((exam) => {
          const entry = policy.exams[exam.id];
          const mode: AccessOverrideMode = entry?.mode || 'default';
          const autoTermLocked = isTermLockedForGrade(
            exam.gradeId,
            exam.semesterId,
            activeSemester,
          );
          const gradeLabel = mockGrades.find((g) => g.id === exam.gradeId)?.badge || exam.gradeId;

          return (
            <div
              key={exam.id}
              className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--line)] space-y-3"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="purple" size="sm">
                      {gradeLabel}
                    </Badge>
                    {exam.gradeId === 'grade-1' && (
                      <Badge variant="muted" size="sm">
                        {exam.semesterId === 'sem-2' ? 'الترم الثاني' : 'الترم الأول'}
                      </Badge>
                    )}
                    {mode === 'locked' ? (
                      <Badge variant="warning" size="sm">
                        مغلق من الإدارة
                      </Badge>
                    ) : mode === 'free_preview' ? (
                      <Badge variant="success" size="sm">
                        مفتوح مجاناً للجميع
                      </Badge>
                    ) : autoTermLocked ? (
                      <Badge variant="muted" size="sm">
                        مغلق للترم الثاني
                      </Badge>
                    ) : (
                      <Badge variant="muted" size="sm">
                        حسب تسلسل الوحدات
                      </Badge>
                    )}
                  </div>
                  <h3 className="text-sm font-bold text-[var(--ink)]">{exam.title}</h3>
                  <p className="text-xs text-[var(--ink-muted)]">
                    يتطلب الوحدات: {exam.requiredUnitIds.join('، ')} • المعرف:{' '}
                    <code dir="ltr" className="font-mono">
                      {exam.id}
                    </code>
                  </p>
                </div>

                <AccessModeButtons
                  section="exams"
                  id={exam.id}
                  currentMode={mode}
                  onChangeMode={onChangeMode}
                />
              </div>

              {mode === 'locked' && (
                <div className="pt-2 border-t border-[var(--line)]/60">
                  <input
                    type="text"
                    value={entry?.reason || ''}
                    onChange={(e) => onChangeReason('exams', exam.id, e.target.value)}
                    maxLength={240}
                    placeholder="سبب إغلاق الاختبار التراكمي (اختياري)..."
                    className="w-full px-3 py-2 rounded-xl bg-[var(--bg-alt)] border border-[var(--line)] text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--primary)] focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  </>
);
