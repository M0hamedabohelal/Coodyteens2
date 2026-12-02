import React from 'react';
import { Calendar, GraduationCap, Lock, Search, X } from 'lucide-react';
import { Badge } from '@/shared/ui/display/Badge';
import { ProgressBar } from '@/shared/ui/display/ProgressBar';
import { mockGrades } from '@/features/curriculum/data/mockCurriculum';
import { Grade } from '@/shared/types';

interface CurriculumFiltersBarProps {
  activeGradeId: string;
  userGradeId?: string;
  currentGrade: Grade;
  isGrade1: boolean;
  isTerm2Locked: boolean;
  effectiveSemester: 'sem-1' | 'sem-2' | 'all';
  theoProgress: number;
  searchQuery: string;
  statusFilter: 'all' | 'pending' | 'completed';
  onGradeChange: (gradeId: string) => void;
  onSelectSemester: (semester: 'sem-1' | 'sem-2' | 'all') => void;
  onChangeSearch: (q: string) => void;
  onChangeStatusFilter: (status: 'all' | 'pending' | 'completed') => void;
}

export const CurriculumFiltersBar: React.FC<CurriculumFiltersBarProps> = ({
  activeGradeId,
  userGradeId,
  currentGrade,
  isGrade1,
  isTerm2Locked,
  effectiveSemester,
  theoProgress,
  searchQuery,
  statusFilter,
  onGradeChange,
  onSelectSemester,
  onChangeSearch,
  onChangeStatusFilter,
}) => (
  <>
    <div className="flex items-center gap-2 p-1.5 bg-[var(--bg-alt)] rounded-2xl w-fit overflow-x-auto border border-[var(--line)]">
      {mockGrades.map((g) => {
        const isSelected = g.id === activeGradeId;
        const isEnrolled = userGradeId === g.id;
        return (
          <button
            key={g.id}
            type="button"
            onClick={() => onGradeChange(g.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer select-none ${
              isSelected
                ? 'bg-[var(--surface)] text-[var(--primary)] shadow-xs'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>{g.name}</span>
            {isEnrolled && (
              <span className="text-xs px-1.5 py-0.5 rounded-full bg-success/10 dark:bg-success/15 text-success font-semibold">
                صفك المسجل
              </span>
            )}
          </button>
        );
      })}
    </div>

    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-card bg-[var(--surface)] border border-[var(--line)] shadow-nile-1">
      <div className="space-y-1.5">
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant="primary" size="sm">
            {currentGrade.name}
          </Badge>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--ink)]">
          منهج تكنولوجيا المعلومات والاتصالات — {currentGrade.badge}
        </h1>
      </div>

      <div className="w-full md:w-56 shrink-0 bg-[var(--bg-alt)]/70 p-4 rounded-2xl border border-[var(--line)]">
        <ProgressBar
          value={theoProgress}
          size="md"
          showLabel
          label="مستوى التقدم"
          color="primary"
        />
      </div>
    </div>

    {isGrade1 && (
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-[var(--bg-alt)]/75 border border-[var(--line)]">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[var(--primary)]" />
            <span className="text-xs font-bold text-[var(--ink)]">اختر الفصل الدراسي (الترم):</span>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => onSelectSemester('sem-1')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                effectiveSemester === 'sem-1'
                  ? 'bg-[var(--primary)] text-white dark:text-[var(--bg)] shadow-xs'
                  : 'bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)] border border-[var(--line)]'
              }`}
            >
              الترم الأول (الوحدتان 1 و 2)
            </button>
            <button
              type="button"
              onClick={() => onSelectSemester('sem-2')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                effectiveSemester === 'sem-2'
                  ? isTerm2Locked
                    ? 'bg-[var(--ink)] text-[var(--surface)] shadow-xs'
                    : 'bg-[var(--primary)] text-white dark:text-[var(--bg)] shadow-xs'
                  : 'bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)] border border-[var(--line)]'
              }`}
            >
              {isTerm2Locked && <Lock className="w-3.5 h-3.5" />}
              <span>الترم الثاني (الوحدتان 3 و 4)</span>
              {isTerm2Locked && (
                <span className="text-xs px-1.5 py-0.5 rounded-full bg-[var(--gold)]/20 text-[var(--gold-ink)] font-bold">
                  مغلق
                </span>
              )}
            </button>
            {!isTerm2Locked && (
              <button
                type="button"
                onClick={() => onSelectSemester('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  effectiveSemester === 'all'
                    ? 'bg-[var(--ink)] text-[var(--surface)] shadow-xs'
                    : 'bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)] border border-[var(--line)]'
                }`}
              >
                الترمين معاً
              </button>
            )}
          </div>
        </div>
      </div>
    )}

    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--line)] shadow-xs">
      <div className="relative flex-1">
        <Search
          className="w-4 h-4 text-[var(--ink-muted)] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => onChangeSearch(e.target.value)}
          placeholder="ابحث عن درس، مفهوم، أو وحدة..."
          aria-label="البحث في المنهج النظري"
          className="w-full h-10 ps-10 pe-9 rounded-xl bg-[var(--bg-alt)]/70 border border-[var(--line)] text-xs sm:text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/30 focus:border-[var(--primary)] transition-colors"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onChangeSearch('')}
            aria-label="مسح البحث"
            className="p-1 rounded-md text-[var(--ink-muted)] hover:text-[var(--ink)] absolute end-2.5 top-1/2 -translate-y-1/2 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[var(--bg-alt)] border border-[var(--line)] shrink-0">
        {[
          { id: 'all' as const, label: 'الكل' },
          { id: 'pending' as const, label: 'غير مكتمل' },
          { id: 'completed' as const, label: 'مكتمل' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChangeStatusFilter(tab.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              statusFilter === tab.id
                ? 'bg-[var(--surface)] text-[var(--primary)] shadow-2xs'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  </>
);
