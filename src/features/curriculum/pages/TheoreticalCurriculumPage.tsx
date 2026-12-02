import React, { useCallback, useState } from 'react';
import { useCurriculum } from '@/features/curriculum';
import { useProgress } from '@/features/progress';
import { useAuth } from '@/features/auth';
import { AccordionUnit } from '@/features/curriculum/components/AccordionUnit';
import { CurriculumFiltersBar } from '@/features/curriculum/components/CurriculumFiltersBar';
import { CumulativeExamCard } from '@/features/curriculum/components/exam/CumulativeExamCard';
import { Button } from '@/shared/ui/forms/Button';
import { Breadcrumb } from '@/shared/ui/layout/Breadcrumb';
import { mockGrades } from '@/features/curriculum/data/mockCurriculum';
import { resolveAdminLockReason } from '@/lib/accessControlPolicy';

export interface TheoreticalCurriculumPageProps {
  onNavigate: (path: string, param?: string) => void;
  onSelectLesson: (lessonId: string) => void;
  onSelectLessonQuiz?: (lessonId: string) => void;
  onSelectLessonPdf?: (lessonId: string) => void;
  onSelectUnitExam: (unitId: string) => void;
  onSelectCumulativeExam: (examId: string) => void;
}

export const TheoreticalCurriculumPage: React.FC<TheoreticalCurriculumPageProps> = ({
  onNavigate,
  onSelectLesson,
  onSelectLessonQuiz,
  onSelectLessonPdf,
  onSelectUnitExam,
  onSelectCumulativeExam,
}) => {
  const { units, cumulativeExams } = useCurriculum();
  const {
    isUnitTermLocked,
    isExamTermLocked,
    isTerm2Locked,
    getUnitOverride = () => ({ mode: 'default' as const }),
    isUnitAdminLocked = () => false,
    isUnitFreePreview = () => false,
    isExamAdminLocked = () => false,
    isExamFreePreview = () => false,
    isLessonLocked,
    isLessonCompleted,
    isUnitExamLocked,
    isUnitExamCompleted,
    isCumulativeExamLocked,
    isCumulativeExamCompleted,
    getTheoreticalProgress,
    progress,
    setSelectedGradeId,
  } = useProgress();
  const { isAuthenticated, user, setGrade } = useAuth();

  const activeGradeId = user?.gradeId || progress.selectedGradeId || 'grade-2';
  const isGrade1 = activeGradeId === 'grade-1';
  const [selectedSemester, setSelectedSemester] = useState<'sem-1' | 'sem-2' | 'all'>('sem-1');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed'>('all');

  const gradeUnits = units.filter((u) => u.gradeId === activeGradeId);
  const gradeExams = cumulativeExams.filter((e) => e.gradeId === activeGradeId);
  const currentGrade = mockGrades.find((g) => g.id === activeGradeId) || mockGrades[0];

  const handleGradeChange = useCallback(
    async (newGradeId: string) => {
      // Server first: only switch the local progress grade after the
      // server accepts the grade change (blocked after a subscription).
      const ok = await setGrade(newGradeId);
      if (!ok) return;
      setSelectedGradeId(newGradeId);
      setSelectedSemester('sem-1');
    },
    [setSelectedGradeId, setGrade],
  );

  // Stable row callbacks: AccordionUnit/LessonRow are memoized, so these must
  // keep their identity across renders (search typing, semester switches).
  const handleSelectLesson = useCallback(
    (lesson: { id: string }) => onSelectLesson(lesson.id),
    [onSelectLesson],
  );
  const handleSelectLessonQuiz = useCallback(
    (lesson: { id: string }) =>
      onSelectLessonQuiz
        ? onSelectLessonQuiz(lesson.id)
        : onNavigate(`/curriculum/quiz/${lesson.id}`),
    [onSelectLessonQuiz, onNavigate],
  );
  const handleSelectLessonPdf = useCallback(
    (lesson: { id: string }) =>
      onSelectLessonPdf
        ? onSelectLessonPdf(lesson.id)
        : onNavigate(`/curriculum/lesson/${lesson.id}?section=pdf`),
    [onSelectLessonPdf, onNavigate],
  );
  const handleStartUnitExam = useCallback(
    (u: { id: string }) => onSelectUnitExam(u.id),
    [onSelectUnitExam],
  );

  const effectiveSemester =
    isGrade1 && isTerm2Locked && selectedSemester === 'all' ? 'sem-1' : selectedSemester;

  const semesterUnits =
    isGrade1 && effectiveSemester !== 'all'
      ? gradeUnits.filter((u) => u.semesterId === effectiveSemester)
      : gradeUnits;

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const hasActiveFilter = normalizedQuery.length > 0 || statusFilter !== 'all';

  const displayedUnits = hasActiveFilter
    ? semesterUnits
        .map((unit) => {
          const unitMatches = unit.title.toLowerCase().includes(normalizedQuery);
          const filteredLessons = unit.lessons.filter((lesson) => {
            const done = isLessonCompleted(lesson.id);
            if (statusFilter === 'completed' && !done) return false;
            if (statusFilter === 'pending' && done) return false;
            if (!normalizedQuery) return true;
            return (
              unitMatches ||
              lesson.title.toLowerCase().includes(normalizedQuery) ||
              (lesson.description || '').toLowerCase().includes(normalizedQuery)
            );
          });
          return { ...unit, lessons: filteredLessons };
        })
        .filter((unit) => unit.lessons.length > 0)
    : semesterUnits;

  const displayedExams =
    isGrade1 && effectiveSemester !== 'all'
      ? gradeExams.filter((e) => e.semesterId === effectiveSemester)
      : gradeExams;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8 animate-fade-in">
      <div className="space-y-4">
        <Breadcrumb
          items={[{ label: 'المنهج النظري', active: true }]}
          onHomeClick={() => onNavigate(isAuthenticated ? '/dashboard' : '/')}
        />

        <CurriculumFiltersBar
          activeGradeId={activeGradeId}
          userGradeId={user?.gradeId}
          currentGrade={currentGrade}
          isGrade1={isGrade1}
          isTerm2Locked={isTerm2Locked}
          effectiveSemester={effectiveSemester}
          theoProgress={getTheoreticalProgress()}
          searchQuery={searchQuery}
          statusFilter={statusFilter}
          onGradeChange={handleGradeChange}
          onSelectSemester={setSelectedSemester}
          onChangeSearch={setSearchQuery}
          onChangeStatusFilter={setStatusFilter}
        />
      </div>

      <div className="space-y-6">
        {displayedUnits.length === 0 ? (
          <div className="p-8 text-center bg-[var(--surface)] rounded-panel border border-[var(--line)] text-sm text-[var(--ink-muted)] space-y-3">
            <p>
              {hasActiveFilter
                ? 'لا توجد دروس مطابقة لبحثك أو الفلتر المحدد.'
                : 'لا توجد وحدات مسجلة لهذا الفصل الدراسي حالياً.'}
            </p>
            {hasActiveFilter && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                }}
              >
                عرض جميع الدروس
              </Button>
            )}
          </div>
        ) : (
          displayedUnits.map((unit, index) => {
            const associatedCumulativeExam = !hasActiveFilter
              ? displayedExams.find((e) =>
                  e.afterUnitId
                    ? e.afterUnitId === unit.id
                    : e.requiredUnitIds &&
                      e.requiredUnitIds[e.requiredUnitIds.length - 1] === unit.id,
                )
              : undefined;

            const unitTermLocked = isUnitTermLocked(unit.id);
            const unitAdminLocked = isUnitAdminLocked(unit.id);
            const unitFreePreview = isUnitFreePreview(unit.id);
            const unitOverride = getUnitOverride(unit.id);
            const examTermLocked = associatedCumulativeExam
              ? isExamTermLocked(associatedCumulativeExam.id)
              : false;
            const examAdminLocked = associatedCumulativeExam
              ? isExamAdminLocked(associatedCumulativeExam.id)
              : false;
            const examFreePreview = associatedCumulativeExam
              ? isExamFreePreview(associatedCumulativeExam.id)
              : false;

            return (
              <React.Fragment key={unit.id}>
                <AccordionUnit
                  unit={unit}
                  termLocked={unitTermLocked}
                  adminLocked={unitAdminLocked}
                  adminLockReason={
                    unitAdminLocked ? resolveAdminLockReason(unitOverride) : undefined
                  }
                  freePreview={unitFreePreview}
                  defaultExpanded={index === 0 && !unitTermLocked && !unitAdminLocked}
                  forceExpanded={hasActiveFilter}
                  isLessonLocked={isLessonLocked}
                  isLessonCompleted={isLessonCompleted}
                  isUnitExamLocked={isUnitExamLocked}
                  isUnitExamCompleted={isUnitExamCompleted}
                  examResults={progress.examResults}
                  onSelectLesson={handleSelectLesson}
                  onSelectLessonQuiz={handleSelectLessonQuiz}
                  onSelectLessonPdf={handleSelectLessonPdf}
                  onStartUnitExam={handleStartUnitExam}
                />

                {associatedCumulativeExam && (
                  <CumulativeExamCard
                    exam={associatedCumulativeExam}
                    isGrade1={isGrade1}
                    completed={isCumulativeExamCompleted(associatedCumulativeExam.id)}
                    locked={isCumulativeExamLocked(associatedCumulativeExam.id)}
                    examAdminLocked={examAdminLocked}
                    examFreePreview={examFreePreview}
                    examTermLocked={examTermLocked}
                    onSelectCumulativeExam={onSelectCumulativeExam}
                  />
                )}
              </React.Fragment>
            );
          })
        )}
      </div>
    </div>
  );
};
