import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { useCurriculum } from '@/features/curriculum';
import { useProgress } from '@/features/progress';
import { useAuth } from '@/features/auth';
import { LockedNotice } from '@/shared/ui/feedback/LockedNotice';
import { Breadcrumb } from '@/shared/ui/layout/Breadcrumb';
import { Button } from '@/shared/ui/forms/Button';
import { Badge } from '@/shared/ui/display/Badge';
import { QuizIcon } from '@/shared/icons/QuizIcon';
import { resolveAdminLockReason } from '@/lib/accessControlPolicy';
import { TopicConceptSections } from '@/features/programming/components/topic/TopicConceptSections';
import { TopicPracticeMedia } from '@/features/programming/components/topic/TopicPracticeMedia';

export interface ProgrammingTopicPageProps {
  topicId: string;
  onNavigate: (path: string, param?: string) => void;
  onStartCumulative: (topicId: string) => void;
}

export const ProgrammingTopicPage: React.FC<ProgrammingTopicPageProps> = ({
  topicId,
  onNavigate,
  onStartCumulative,
}) => {
  const { getTopicById } = useCurriculum();
  const {
    isTrackTermLocked,
    isTrackAdminLocked = () => false,
    getTrackOverride = () => ({ mode: 'default' as const }),
    isTopicLocked,
    isTopicCompleted,
    setLastActive,
    progress,
  } = useProgress();
  const { isAuthenticated } = useAuth();

  const topicData = getTopicById(topicId);
  const [ideOpen, setIdeOpen] = useState(false);
  const [hasOpenedIde, setHasOpenedIde] = useState(false);

  const handleIdeOpenChange = (open: boolean) => {
    if (open) setHasOpenedIde(true);
    setIdeOpen(open);
  };

  useEffect(() => {
    if (topicData && !isTopicLocked(topicData.topic.id, topicData.language.id)) {
      setLastActive({
        type: 'topic',
        id: topicData.topic.id,
        title: topicData.topic.titleAr,
        subtitle: `${topicData.language.nameAr} • الموضوع ${topicData.topic.topicNumber}`,
        link: `/programming/topic/${topicData.topic.id}`,
      });
    }
  }, [topicId]);

  if (!topicData) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-xl font-bold text-[var(--ink)]">الموضوع البرمجي غير موجود</h1>
        <Button variant="primary" onClick={() => onNavigate('/programming')}>
          العودة للمسار العملي
        </Button>
      </div>
    );
  }

  const { topic, language } = topicData;
  const termLocked = isTrackTermLocked(language.id);
  const adminLocked = isTrackAdminLocked(language.id);
  const trackOverride = getTrackOverride(language.id);
  const locked = isTopicLocked(topic.id, language.id);
  const completed = isTopicCompleted(topic.id);
  const quizResult = progress.examResults[topic.id];
  const sortedTopics = [...language.topics].sort((a, b) => a.order - b.order);
  const currentTopicIdx = sortedTopics.findIndex((t) => t.id === topic.id);
  const prevTopic = currentTopicIdx > 0 ? sortedTopics[currentTopicIdx - 1] : null;
  const nextTopic =
    currentTopicIdx !== -1 && currentTopicIdx < sortedTopics.length - 1
      ? sortedTopics[currentTopicIdx + 1]
      : null;
  const nextTopicLocked = nextTopic ? isTopicLocked(nextTopic.id, language.id) : true;

  if (locked) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <LockedNotice
          variant={adminLocked || termLocked ? 'term' : 'sequence'}
          title={
            adminLocked
              ? `مسار ${language.nameAr} مغلق مؤقتاً من الإدارة`
              : `الموضوع ${topic.topicNumber}: ${topic.titleAr} مغلق`
          }
          reason={
            adminLocked
              ? resolveAdminLockReason(trackOverride)
              : termLocked
                ? 'هذا الموضوع ضمن مسار الفصل الدراسي الثاني للصف الأول الثانوي، وهو مغلق بالكامل حالياً أثناء الترم الأول.'
                : 'يجب استكمال الموضوع البرمجي السابق وحل أسئلة الفهم الخاصة به أولاً لفتح هذا الموضوع.'
          }
          recommendedAction={
            adminLocked
              ? 'العودة للمسار العملي'
              : prevTopic
                ? `الانتقال للموضوع ${prevTopic.topicNumber}`
                : 'العودة لمسار البرمجة'
          }
          onAction={() =>
            onNavigate(
              !adminLocked && prevTopic ? `/programming/topic/${prevTopic.id}` : '/programming',
            )
          }
          secondaryActionLabel={!adminLocked && prevTopic ? 'العودة لمسار البرمجة' : undefined}
          onSecondaryAction={
            !adminLocked && prevTopic
              ? () => onNavigate(`/programming/lang/${language.id}`)
              : undefined
          }
        />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8 animate-fade-in">
      <Breadcrumb
        items={[
          { label: 'المسار العملي', onClick: () => onNavigate('/programming') },
          { label: language.nameAr, onClick: () => onNavigate('/programming') },
          { label: `${topic.titleAr} (${topic.title})`, active: true },
        ]}
        onHomeClick={() => onNavigate(isAuthenticated ? '/dashboard' : '/')}
      />

      <div className="p-5 sm:p-8 rounded-card bg-[var(--surface)] border border-[var(--line)] shadow-nile-1 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="purple" size="sm">
              {language.nameAr}
            </Badge>
            <span className="text-xs text-[var(--ink-muted)]">• الموضوع {topic.topicNumber}</span>
            {completed && (
              <Badge variant="success" size="sm" icon={<CheckCircle2 className="w-3 h-3" />}>
                تم اجتياز الموضوع {quizResult ? `(${quizResult.percentage}%)` : '✓'}
              </Badge>
            )}
          </div>
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-[var(--ink)]">
            {topic.titleAr}
          </h1>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
          {completed && topic.cumulativeQuestions && topic.cumulativeQuestions.length > 0 && (
            <Button
              variant="secondary"
              size="md"
              icon={<Sparkles className="w-4 h-4 text-accent" />}
              onClick={() => onStartCumulative(topic.id)}
              className="border border-accent/20 bg-accent-soft dark:bg-accent-soft text-accent dark:text-accent hover:bg-accent-soft dark:hover:bg-accent/15"
            >
              الأسئلة التراكمية (1–{topic.topicNumber})
            </Button>
          )}
        </div>
      </div>

      <div className="space-y-10">
        <TopicConceptSections
          description={topic.description}
          contentSections={topic.contentSections}
        />

        <TopicPracticeMedia
          topic={topic}
          language={language}
          ideOpen={ideOpen}
          hasOpenedIde={hasOpenedIde}
          onIdeOpenChange={handleIdeOpenChange}
        />

        <div className="rounded-card bg-[var(--surface)] border border-[var(--line)] p-5 sm:p-8 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-6 transition-all hover:border-[var(--primary)]/50">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[var(--primary)] text-white flex items-center justify-center shadow-lg shadow-[var(--primary)]/20 shrink-0">
              <QuizIcon className="w-7 h-7" />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-heading font-semibold bg-[var(--primary-soft)] text-[var(--primary)]">
                  الخطوة التالية
                </span>
                {completed && (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-heading font-semibold bg-[var(--success)]/12 text-[var(--success)] border border-[var(--success)]/25">
                    تم الاجتياز سابقاً ({quizResult?.percentage || 100}%) ✓
                  </span>
                )}
              </div>
              <h2 className="text-lg sm:text-xl font-heading font-bold text-[var(--ink)]">
                اختبار الموضوع: {topic.titleAr}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0 self-stretch sm:self-center">
            <Button
              variant="primary"
              size="md"
              icon={<ArrowLeft className="w-4 h-4 rtl:rotate-0" />}
              iconPosition="end"
              onClick={() => onNavigate(`/programming/quiz/${topic.id}`)}
              className="w-full sm:w-auto text-xs"
            >
              {completed ? 'إعادة اختبار الموضوع' : 'ابدأ اختبار الموضوع الآن'}
            </Button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 pt-2 border-t border-[var(--line)]/70">
          {prevTopic ? (
            <Button
              variant="outline"
              size="sm"
              icon={<ArrowRight className="w-4 h-4 rtl:rotate-0" />}
              onClick={() => onNavigate(`/programming/topic/${prevTopic.id}`)}
            >
              الموضوع السابق: {prevTopic.topicNumber}
            </Button>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              icon={<ArrowRight className="w-4 h-4 rtl:rotate-0" />}
              onClick={() => onNavigate(`/programming/lang/${language.id}`)}
            >
              العودة لموضوعات {language.nameAr}
            </Button>
          )}

          {nextTopic && !nextTopicLocked && (
            <Button
              variant="secondary"
              size="sm"
              icon={<ArrowLeft className="w-4 h-4 rtl:rotate-0" />}
              iconPosition="end"
              onClick={() => onNavigate(`/programming/topic/${nextTopic.id}`)}
            >
              الموضوع التالي: {nextTopic.topicNumber}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
