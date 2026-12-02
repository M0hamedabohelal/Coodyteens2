import React from 'react';
import { useCurriculum } from '@/features/curriculum';
import { useProgress } from '@/features/progress';
import { useAuth } from '@/features/auth';
import { TopicCard } from '@/features/programming/components/topic/TopicCard';
import { Card } from '@/shared/ui/layout/Card';
import { Button } from '@/shared/ui/forms/Button';
import { Badge } from '@/shared/ui/display/Badge';
import { Breadcrumb } from '@/shared/ui/layout/Breadcrumb';
import { ProgressBar } from '@/shared/ui/display/ProgressBar';
import { LockedNotice } from '@/shared/ui/feedback/LockedNotice';
import { resolveAdminLockReason } from '@/lib/accessControlPolicy';
import { Terminal, Lock, Sparkles } from 'lucide-react';

export interface ProgrammingLanguagePageProps {
  languageId: string;
  onNavigate: (path: string, param?: string) => void;
  onSelectTopic: (topicId: string) => void;
  onSelectCumulative: (topicId: string) => void;
  onSelectTopicQuiz?: (topicId: string) => void;
  onOpenTopicPdf?: (topicId: string) => void;
}

export const ProgrammingLanguagePage: React.FC<ProgrammingLanguagePageProps> = ({
  languageId,
  onNavigate,
  onSelectTopic,
  onSelectCumulative,
  onSelectTopicQuiz,
  onOpenTopicPdf,
}) => {
  const { programmingLanguages } = useCurriculum();
  const {
    isTrackTermLocked,
    isTrackAdminLocked = () => false,
    isTrackFreePreview = () => false,
    getTrackOverride = () => ({ mode: 'default' as const }),
    isTopicLocked,
    isTopicCompleted,
    isTopicCumulativeLocked,
    isTopicCumulativeCompleted,
  } = useProgress();
  const { isAuthenticated } = useAuth();

  const language = programmingLanguages.find((l) => l.id === languageId);

  if (!language) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-xl font-bold text-ink">لغة البرمجة غير موجودة</h2>
        <Button variant="primary" onClick={() => onNavigate('/programming')}>
          العودة للمسار العملي
        </Button>
      </div>
    );
  }

  const trackAdminLocked = isTrackAdminLocked(language.id);
  const trackTermLocked = isTrackTermLocked(language.id);
  const trackFreePreview = isTrackFreePreview(language.id);
  const trackOverride = getTrackOverride(language.id);

  if (trackAdminLocked || trackTermLocked) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <LockedNotice
          variant="term"
          title={
            trackAdminLocked
              ? `مسار ${language.nameAr} مغلق من الإدارة`
              : `مسار ${language.nameAr} مغلق حالياً`
          }
          reason={
            trackAdminLocked
              ? resolveAdminLockReason(trackOverride)
              : 'هذا المسار ضمن محتوى الفصل الدراسي الثاني للصف الأول الثانوي، وهو مغلق بالكامل حالياً أثناء الترم الأول.'
          }
          recommendedAction="العودة للمسار العملي"
          onAction={() => onNavigate('/programming')}
        />
      </div>
    );
  }

  const completedCount = language.topics.filter((t) => isTopicCompleted(t.id)).length;
  const progressPercent =
    language.topics.length > 0 ? (completedCount / language.topics.length) * 100 : 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8 animate-fade-in">
      {/* Breadcrumb */}
      <div className="space-y-4">
        <Breadcrumb
          items={[
            { label: 'المسار العملي', onClick: () => onNavigate('/programming') },
            { label: language.nameAr, active: true },
          ]}
          onHomeClick={() => onNavigate(isAuthenticated ? '/dashboard' : '/')}
        />
      </div>

      {/* Language Header */}
      <div className="p-5 sm:p-8 rounded-card bg-[var(--surface)] border border-[var(--line)] shadow-nile-1">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--ink)]">
                موضوعات مسار: {language.nameAr}
              </h1>
              {trackFreePreview && (
                <Badge variant="success" size="sm">
                  متاح مجاناً للجميع
                </Badge>
              )}
            </div>
            <p className="text-xs sm:text-sm text-[var(--ink-muted)]">
              {language.topics.length} موضوعات متسلسلة • أكمل كل موضوع واجتز أسئلته لفتح التالي
            </p>
          </div>

          <div className="w-full md:w-96 shrink-0">
            <ProgressBar
              value={progressPercent}
              size="md"
              showLabel
              label={`${completedCount}/${language.topics.length} موضوع مكتمل`}
              color={language.id === 'python' ? 'primary' : 'yellow'}
            />
          </div>
        </div>
      </div>

      {/* Topics List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-[var(--ink)] flex items-center gap-2">
            <Terminal className="w-5 h-5 text-[var(--accent)]" />
            <span>خطة التعلم المتسلسلة</span>
          </h2>
        </div>

        <div className="space-y-6">
          {language.topics.map((topic) => {
            const completed = isTopicCompleted(topic.id);
            const locked = isTopicLocked(topic.id, language.id);
            const cumCompleted = isTopicCumulativeCompleted(topic.id);
            const cumLocked = isTopicCumulativeLocked(topic.id, language.id);

            return (
              <div key={topic.id} className="space-y-3">
                {/* Lesson (Topic) Card — same design as the theoretical curriculum lesson card */}
                <TopicCard
                  topic={topic}
                  language={language}
                  isCompleted={completed}
                  isLocked={locked}
                  onSelectTopic={(t) => onSelectTopic(t.id)}
                  onQuiz={(t) => onSelectTopicQuiz?.(t.id)}
                  onOpenPdf={(t) => onOpenTopicPdf?.(t.id)}
                />

                {/* Cumulative Questions Card (separate from the lesson) */}
                {topic.cumulativeQuestions && topic.cumulativeQuestions.length > 0 && (
                  <Card
                    padding="md"
                    className={`border-s-4 transition-all duration-300 ${
                      cumCompleted
                        ? 'border-s-[var(--success)] border-y border-e border-[var(--line)] bg-[var(--surface)]'
                        : cumLocked
                          ? 'border-s-[var(--line)] border-y border-e border-[var(--line)] bg-[var(--bg-alt)]/75'
                          : 'border-s-[var(--accent)] border-y border-e border-[var(--accent)]/30 bg-[var(--surface)] hover:border-[var(--accent)]/60 hover:shadow-md cursor-pointer'
                    }`}
                    onClick={!cumLocked ? () => onSelectCumulative(topic.id) : undefined}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                            cumCompleted
                              ? 'bg-[var(--success)]/12 text-[var(--success)]'
                              : cumLocked
                                ? 'bg-[var(--bg-alt)] text-[var(--ink-muted)] border border-[var(--line)]'
                                : 'bg-[var(--accent-soft)] text-[var(--accent)]'
                          }`}
                        >
                          {cumLocked ? (
                            <Lock className="w-[18px] h-[18px]" />
                          ) : (
                            <Sparkles className="w-5 h-5" />
                          )}
                        </div>

                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="text-sm font-bold text-[var(--ink)]">
                              الأسئلة التراكمية للمواضيع (1–{topic.topicNumber})
                            </h3>
                            {!cumCompleted && !cumLocked && (
                              <Badge variant="primary" size="sm">
                                متاح الآن
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>

                      <Button
                        variant={cumCompleted ? 'secondary' : 'primary'}
                        size="sm"
                        disabled={cumLocked}
                        icon={cumLocked ? <Lock className="w-3.5 h-3.5" /> : undefined}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!cumLocked) onSelectCumulative(topic.id);
                        }}
                        className="shrink-0 w-full sm:w-auto"
                      >
                        {cumCompleted
                          ? 'مراجعة الأسئلة'
                          : cumLocked
                            ? 'أكمل الموضوع أولاً'
                            : 'ابدأ الأسئلة'}
                      </Button>
                    </div>
                  </Card>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
