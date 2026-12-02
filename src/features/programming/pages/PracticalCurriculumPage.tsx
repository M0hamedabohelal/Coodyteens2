import React from 'react';
import { useCurriculum } from '@/features/curriculum';
import { mockGrades } from '@/features/curriculum/data/grades';
import { useProgress } from '@/features/progress';
import { useAuth } from '@/features/auth';
import { Card } from '@/shared/ui/layout/Card';
import { Button } from '@/shared/ui/forms/Button';
import { Badge } from '@/shared/ui/display/Badge';
import { Breadcrumb } from '@/shared/ui/layout/Breadcrumb';
import { ProgressBar } from '@/shared/ui/display/ProgressBar';
import { resolveAdminLockReason } from '@/lib/accessControlPolicy';
import { Sparkles, Terminal, GraduationCap, Lock, Layers, Calendar } from 'lucide-react';

export interface PracticalCurriculumPageProps {
  onNavigate: (path: string, param?: string) => void;
  onSelectLanguage: (languageId: string) => void;
}

const LANGUAGE_BADGES: Record<string, { code: string; className: string; isHtml?: boolean }> = {
  python: {
    code: 'Py',
    className:
      'bg-[#3776AB]/15 text-[#2B5F8A] border border-[#3776AB]/30 dark:bg-[#3776AB]/25 dark:text-[#64B5F6] dark:border-[#3776AB]/50',
  },
  scratch: {
    code: 'Sc',
    className:
      'bg-orange-100 text-orange-700 border border-orange-200 dark:bg-orange-950/40 dark:text-orange-300 dark:border-orange-800/60',
  },
  html: {
    code: 'HTML',
    isHtml: true,
    className:
      'bg-[var(--danger)]/10 text-[var(--danger)] border border-[var(--danger)]/25',
  },
};

const DEFAULT_LANGUAGE_BADGE = {
  code: 'JS',
  isHtml: false,
  className:
    'bg-[#F7DF1E]/20 text-[#856404] border border-[#F7DF1E]/40 dark:bg-[#F7DF1E]/20 dark:text-[#FFD54F] dark:border-[#F7DF1E]/30',
};

export const PracticalCurriculumPage: React.FC<PracticalCurriculumPageProps> = ({
  onNavigate,
  onSelectLanguage,
}) => {
  const { programmingLanguages } = useCurriculum();
  const {
    isTopicCompleted,
    isTrackTermLocked,
    isTrackAdminLocked = () => false,
    isTrackFreePreview = () => false,
    getTrackOverride = () => ({ mode: 'default' as const }),
    isTerm2Locked,
    progress,
    setSelectedGradeId,
  } = useProgress();
  const { isAuthenticated, user, setGrade } = useAuth();

  const activeGradeId = user?.gradeId || progress.selectedGradeId || 'grade-2';
  const isGrade1 = activeGradeId === 'grade-1';
  const visibleLanguages = programmingLanguages.filter((l) => l.gradeId === activeGradeId);

  const handleGradeChange = async (newGradeId: string) => {
    // Server first: only switch the local progress grade after the
    // server accepts the grade change (blocked after a subscription).
    const ok = await setGrade(newGradeId);
    if (!ok) return;
    setSelectedGradeId(newGradeId);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8 animate-fade-in">
      {/* Breadcrumb & Grade Switcher */}
      <div className="space-y-4">
        <Breadcrumb
          items={[{ label: 'المسار العملي البرمجي', active: true }]}
          onHomeClick={() => onNavigate(isAuthenticated ? '/dashboard' : '/')}
        />

        <div className="flex items-center gap-2 p-1.5 bg-[var(--bg-alt)] rounded-2xl w-fit overflow-x-auto border border-line/60">
          {mockGrades.map((g) => {
            const isSelected = g.id === activeGradeId;
            const isEnrolled = user?.gradeId === g.id;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => handleGradeChange(g.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer select-none ${
                  isSelected
                    ? 'bg-[var(--surface)] text-primary shadow-xs'
                    : 'text-[var(--ink-muted)] hover:text-ink'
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
      </div>

      {/* Playground Quick Launch Hero Card */}
      <div className="p-5 sm:p-8 rounded-card bg-[var(--surface)] border border-[var(--line)] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-5 transition-all">
        <div className="space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-heading font-bold text-[var(--primary)] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              المعمل البرمجي التفاعلي 2.0
            </span>
          </div>
          <h1 className="text-base sm:text-lg font-heading font-bold text-[var(--ink)] leading-snug">
            تريد تجربة وكتابة كود حر دون التقيد بدرس معين؟
          </h1>
          <p className="text-xs sm:text-sm text-[var(--ink-muted)] max-w-2xl leading-relaxed">
            افتح محرر الأكواد الشامل واكتب وشغّل أشهر لغات البرمجة مباشرة داخل المتصفح مع كونسول
            ومخرجات فورية.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          icon={<Terminal className="w-4 h-4" />}
          onClick={() => onNavigate('/playground')}
          className="shrink-0 text-xs sm:text-sm font-bold whitespace-nowrap px-6 py-3 rounded-xl shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all"
        >
          فتح محرر الأكواد
        </Button>
      </div>

      {/* Structure Banner */}
      {isGrade1 ? (
        isTerm2Locked && (
          <div className="flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-[var(--gold)]/10 border border-[var(--gold)]/25 text-xs text-[var(--gold-ink)] font-bold">
            <Calendar className="w-4 h-4 text-[var(--gold-ink)] shrink-0" />
            <span>
              الصف الأول الثانوي مقسم لترمين: مسار الترم الأول متاح الآن، بينما مسار الترم الثاني
              مغلق بالكامل حتى بداية الترم الثاني.
            </span>
          </div>
        )
      ) : (
        <div className="flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-accent-soft dark:bg-accent-soft border border-accent/25 dark:border-accent/30 text-xs text-accent dark:text-accent font-bold">
          <Layers className="w-4 h-4 text-accent dark:text-accent shrink-0" />
          <span>
            المسار العملي للصف الثاني الثانوي متصل على بعضه طوال العام (Python و JavaScript).
          </span>
        </div>
      )}

      {/* Language Selection Cards */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[var(--ink)]">لغات البرمجة المتاحة</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visibleLanguages.map((lang) => {
            const termLocked = isTrackTermLocked(lang.id);
            const adminLocked = isTrackAdminLocked(lang.id);
            const freePreview = isTrackFreePreview(lang.id);
            const trackOverride = getTrackOverride(lang.id);
            const cardLocked = termLocked || adminLocked;
            const badge = LANGUAGE_BADGES[lang.id] ?? DEFAULT_LANGUAGE_BADGE;
            const totalTopics = lang.topics.length;
            const completedTopics = lang.topics.filter((t) => isTopicCompleted(t.id)).length;
            const progressPercent = totalTopics > 0 ? (completedTopics / totalTopics) * 100 : 0;

            return (
              <Card
                key={lang.id}
                padding="md"
                hoverable={!cardLocked}
                onClick={cardLocked ? undefined : () => onSelectLanguage(lang.id)}
                className={`transition-all duration-300 border bg-[var(--surface)] group ${
                  cardLocked
                    ? 'border-dashed border-[var(--line)] bg-[var(--bg-alt)]/75 cursor-not-allowed'
                    : 'cursor-pointer border-[var(--line)] hover:border-[var(--primary)]/60'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center font-mono font-bold ${
                        badge.isHtml ? 'text-xs' : 'text-lg'
                      } shrink-0 transition-transform ${cardLocked ? '' : 'group-hover:scale-105'} shadow-xs ${
                        cardLocked
                          ? 'bg-[var(--bg-alt)] text-[var(--ink-muted)] border border-[var(--line)] dark:bg-[var(--bg-alt)] dark:text-[var(--ink-muted)] dark:border-[var(--line)]'
                          : badge.className
                      }`}
                    >
                      {cardLocked ? <Lock className="w-5 h-5" /> : badge.code}
                    </div>

                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3
                          className={`text-base sm:text-lg font-bold text-[var(--ink)] ${cardLocked ? '' : 'group-hover:text-[var(--primary)]'} transition-colors`}
                        >
                          <span dir="ltr" className="inline-block">
                            {lang.name}
                          </span>
                        </h3>
                        {isGrade1 && (
                          <Badge variant={lang.termId === 'term-1' ? 'primary' : 'muted'} size="sm">
                            {lang.termId === 'term-1' ? 'الترم الأول' : 'الترم الثاني'}
                          </Badge>
                        )}
                        {!cardLocked && freePreview && (
                          <Badge variant="success" size="sm">
                            متاح مجاناً
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>

                  {cardLocked ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg bg-[var(--bg-alt)] text-[var(--ink-muted)] border border-[var(--line)] shrink-0">
                      <Lock className="w-3 h-3" />
                      {adminLocked ? 'مغلق من الإدارة' : 'مغلق حالياً'}
                    </span>
                  ) : (
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-[var(--bg-alt)] text-[var(--ink)] border border-[var(--line)] shrink-0">
                      {totalTopics} موضوعات
                    </span>
                  )}
                </div>

                {/* Per-language progress bar or locked notice */}
                <div className="mt-5 pt-3.5 border-t border-[var(--line)]/60">
                  {adminLocked ? (
                    <p className="text-xs font-semibold text-[var(--gold-ink)]">
                      {resolveAdminLockReason(trackOverride)}
                    </p>
                  ) : termLocked ? (
                    <p className="text-xs font-semibold text-[var(--ink-muted)]">
                      مسار الترم الثاني مغلق حالياً أثناء الفصل الدراسي الأول — يفتح مع بداية الترم
                      الثاني.
                    </p>
                  ) : (
                    <ProgressBar
                      value={progressPercent}
                      size="md"
                      showLabel
                      label={
                        totalTopics > 0
                          ? `${completedTopics}/${totalTopics} موضوع مكتمل`
                          : 'قريباً — جاري تجهيز الدروس التطبيقية'
                      }
                      color={lang.id === 'python' ? 'primary' : 'yellow'}
                    />
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
};
