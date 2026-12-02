import React from 'react';
import { useAuth } from '@/features/auth';
import { useProgress } from '@/features/progress';
import { useCurriculum } from '@/features/curriculum';
import { mockGrades } from '@/features/curriculum/data/grades';
import { Card } from '@/shared/ui/layout/Card';
import { Button } from '@/shared/ui/forms/Button';
import { Badge } from '@/shared/ui/display/Badge';
import { ProgressBar } from '@/shared/ui/display/ProgressBar';
import { ProgressRing } from '@/shared/ui/display/ProgressRing';
import { Play, BookOpen, Code2, ArrowLeft, ChevronLeft, Crown } from 'lucide-react';

export interface StudentDashboardPageProps {
  onNavigate: (path: string, param?: string) => void;
}

export const StudentDashboardPage: React.FC<StudentDashboardPageProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const {
    progress,
    activeSemester,
    getTheoreticalProgress,
    getPracticalProgress,
    getOverallProgress,
    recentResults,
  } = useProgress();
  const { units, programmingLanguages } = useCurriculum();

  const theoPercent = getTheoreticalProgress();
  const pracPercent = getPracticalProgress();
  const overallPercent = getOverallProgress();

  const activeGradeId = user?.gradeId || progress.selectedGradeId || 'grade-2';
  const isGrade1 = activeGradeId === 'grade-1';
  const gradeObj = mockGrades.find((g) => g.id === activeGradeId) || mockGrades[0];
  const gradeName = gradeObj.name;

  const gradeUnits = units.filter((u) => u.gradeId === activeGradeId);
  const gradeLessonsCount = gradeUnits.reduce((acc, u) => acc + u.lessons.length, 0);
  const gradeLanguages = programmingLanguages.filter((l) => l.gradeId === activeGradeId);
  const readyTrackNames = gradeLanguages.filter((l) => l.topics.length > 0).map((l) => l.nameAr);
  const subType = user?.subscriptionType || progress.subscriptionType || 'none';
  const subCount = (user?.subscribedUnitIds || progress.subscribedUnitIds || []).length;

  const handleContinueLearning = () => {
    if (progress.lastActiveItem?.link) {
      onNavigate(progress.lastActiveItem.link);
    } else {
      const firstLessonId = gradeUnits[0]?.lessons[0]?.id || 'u1-l1';
      onNavigate(`/curriculum/lesson/${firstLessonId}`);
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8 animate-fade-in">
      {/* 1. Welcome & Greeting Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 sm:p-8 rounded-card bg-[var(--surface)] border border-[var(--line)] shadow-nile-1">
        <div className="space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold text-[var(--primary)]">
              {isGrade1
                ? `${activeSemester === 'sem-1' ? 'الفصل الدراسي الأول' : 'الفصل الدراسي الثاني'} • العام الحالي`
                : 'منهج العام كاملاً • العام الحالي'}
            </span>
            <Badge variant="purple" size="sm">
              {gradeName}
            </Badge>
            {subType === 'term' ? (
              <Badge variant="success" size="sm" icon={<Crown className="w-3 h-3" />}>
                اشتراك شامل مُفعّل
              </Badge>
            ) : subType === 'unit' && subCount > 0 ? (
              <Badge variant="primary" size="sm">
                {subCount} وحدات مفعّلة
              </Badge>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('/pricing')}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[var(--gold)]/10 text-[var(--gold-ink)] border border-[var(--gold)]/25 hover:bg-[var(--gold)]/20 transition-colors cursor-pointer"
              >
                <Crown className="w-3 h-3" />
                <span>حساب مجاني • ترقية الباقة</span>
              </button>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--ink)]">
            أهلاً، {user?.name || 'بك'}
          </h1>
        </div>

        {/* Overall Progress Ring */}
        <div className="flex items-center gap-4 bg-[var(--bg-alt)] p-4 rounded-xl border border-[var(--line)] shrink-0">
          <ProgressRing value={overallPercent} size={64} label="المستوى العام" />
          <div>
            <span className="text-xs font-bold text-[var(--ink)] block">المستوى العام</span>
          </div>
        </div>
      </div>

      {/* 2. Continue Learning Hero Card */}
      <Card
        padding="lg"
        className="border-2 border-[var(--primary)]/30 bg-gradient-to-r from-[var(--primary)]/5 via-[var(--surface)] to-[var(--accent)]/5 shadow-soft"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-[var(--primary)] text-white dark:text-[var(--bg)] flex items-center justify-center shadow-lg shadow-[var(--primary)]/25 shrink-0">
              <Play className="w-7 h-7 fill-current ms-0.5" aria-hidden="true" />
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[var(--primary)]">
                  {progress.lastActiveItem ? 'آخر درس وصلت له' : 'نقطة الانطلاق'}
                </span>
                <span className="text-xs bg-[var(--primary-soft)] text-[var(--primary)] px-2 py-0.5 rounded-md font-bold">
                  {progress.lastActiveItem ? 'جاهز للمتابعة' : 'ابدأ الآن'}
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-[var(--ink)]">
                {progress.lastActiveItem?.title || 'ابدأ مسارك التعليمي'}
              </h2>
              <p className="text-xs text-[var(--ink-muted)]">
                {progress.lastActiveItem?.subtitle ||
                  `${gradeUnits[0]?.title || 'الوحدة الأولى'} • الدرس الأول`}
              </p>
            </div>
          </div>

          <Button
            variant="primary"
            size="lg"
            icon={<ArrowLeft className="w-5 h-5 rtl:rotate-0" />}
            iconPosition="end"
            onClick={handleContinueLearning}
            className="shrink-0 self-stretch sm:self-center"
          >
            {progress.lastActiveItem ? 'متابعة الدرس' : 'ابدأ أول درس'}
          </Button>
        </div>
      </Card>

      {/* 3. Main Learning Paths (Dual Paths) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-[var(--ink)]">المسارات التعليمية الرئيسية</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Path 1: Theoretical Curriculum */}
          <Card
            padding="lg"
            hoverable
            onClick={() => onNavigate('/curriculum')}
            className="border border-[var(--line)] cursor-pointer bg-[var(--surface)] group"
          >
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center group-hover:scale-105 transition-transform">
                    <BookOpen className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-[var(--ink)] group-hover:text-[var(--primary)] transition-colors">
                      المنهج النظري
                    </h3>
                    <p className="text-xs text-[var(--ink-muted)]">
                      {gradeUnits.length} وحدات • {gradeLessonsCount} درساً واختباراً
                    </p>
                  </div>
                </div>
                <Badge variant="primary" size="sm">
                  المنهج الوزاري
                </Badge>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-[var(--ink-muted)]">التقدم في المنهج النظري</span>
                  <span className="text-[var(--primary)] text-sm">{theoPercent}%</span>
                </div>
                <ProgressBar value={theoPercent} color="primary" size="md" />
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[var(--line)] text-xs text-[var(--ink-muted)]">
                <span>تم إنجاز {progress.completedLessons.length} دروس واختبارات</span>
                <span className="text-[var(--primary)] font-bold flex items-center gap-1 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform">
                  <span>فتح المنهج</span>
                  <ChevronLeft className="w-4 h-4 rtl:rotate-0" />
                </span>
              </div>
            </div>
          </Card>

          {/* Path 2: Practical Programming */}
          <Card
            padding="lg"
            hoverable
            onClick={() => onNavigate('/programming')}
            className="border border-[var(--line)] cursor-pointer bg-[var(--surface)] group"
          >
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Code2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors">
                      المسار العملي البرمجي
                    </h3>
                    <p className="text-xs text-[var(--ink-muted)]">
                      {readyTrackNames.length > 0
                        ? `${readyTrackNames.join(' و ')} • تشغيل كود فوري`
                        : 'Scratch و HTML • قريباً مع تطبيق عملي متدرج'}
                    </p>
                  </div>
                </div>
                <Badge variant="purple" size="sm">
                  تطبيق عملي
                </Badge>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-[var(--ink-muted)]">التقدم في المسار العملي</span>
                  <span className="text-[var(--accent)] text-sm">{pracPercent}%</span>
                </div>
                <ProgressBar value={pracPercent} color="purple" size="md" />
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[var(--line)] text-xs text-[var(--ink-muted)]">
                <span>تم إنجاز {progress.completedTopics.length} موضوعات برمجية</span>
                <span className="text-[var(--accent)] font-bold flex items-center gap-1 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform">
                  <span>فتح المسار</span>
                  <ChevronLeft className="w-4 h-4 rtl:rotate-0" />
                </span>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* 4. Recent Exam Results & Achievements */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-[var(--ink)]">آخر نتائج الاختبارات والتقييمات</h2>
          <button
            onClick={() => onNavigate('/progress')}
            className="text-xs font-bold text-[var(--primary)] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>عرض التقرير الشامل</span>
            <ChevronLeft className="w-3.5 h-3.5 rtl:rotate-0" />
          </button>
        </div>

        {recentResults.length === 0 ? (
          <Card
            padding="md"
            className="border border-[var(--line)] bg-[var(--surface)] text-center text-xs text-[var(--ink-muted)] py-8"
          >
            لم تسجل نتائج اختبارات بعد. ابدأ حل أسئلة نهاية الدروس لتظهر هنا!
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentResults.slice(0, 3).map((res, idx) => (
              <Card
                key={idx}
                padding="md"
                className="border border-[var(--line)] bg-[var(--surface)] space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-bold text-[var(--ink)] line-clamp-1">
                    {res.title}
                  </span>
                  <Badge variant={res.passed ? 'success' : 'danger'} size="sm">
                    {res.percentage}%
                  </Badge>
                </div>

                <div className="flex items-center justify-end text-xs text-[var(--ink-muted)] pt-2 border-t border-[var(--line)]/60">
                  <span className="font-mono text-xs">{res.date.split(' ')[0]}</span>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
