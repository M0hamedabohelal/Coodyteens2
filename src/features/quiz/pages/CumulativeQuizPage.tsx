'use client';

import dynamic from 'next/dynamic';
import { useAuth } from '@/features/auth';
import { useCurriculum } from '@/features/curriculum';
import { useProgress } from '@/features/progress';
import { HeavyLoadFallback } from '@/shared/ui/feedback/HeavyLoadFallback';
import { ResultCard } from '@/features/quiz/components/results/ResultCard';
import { resolveAdminLockReason } from '@/lib/accessControlPolicy';
import { ExamResult, StudentProgress } from '@/shared/types';
import { Badge } from '@/shared/ui/display/Badge';
import { Breadcrumb } from '@/shared/ui/layout/Breadcrumb';
import { Button } from '@/shared/ui/forms/Button';
import { LockedNotice } from '@/shared/ui/feedback/LockedNotice';
import { Sparkles } from 'lucide-react';
import React, { useState } from 'react';

// Heavy client-only chunk: split out of the quiz page bundle, fetched on demand.
const QuizEngine = dynamic(
  () => import('@/features/quiz/components/session/QuizEngine').then((m) => m.QuizEngine),
  {
    ssr: false,
    loading: () => <HeavyLoadFallback label="جاري تحميل الاختبار..." height="420px" />,
  },
);

export interface CumulativeQuizPageProps {
  topicId: string;
  onNavigate: (path: string, param?: string) => void;
}

export const CumulativeQuizPage: React.FC<CumulativeQuizPageProps> = ({ topicId, onNavigate }) => {
  const { getTopicById } = useCurriculum();
  const {
    isTrackTermLocked,
    isTrackAdminLocked = () => false,
    getTrackOverride = () => ({ mode: 'default' as const }),
    isTopicCumulativeLocked,
    applyServerProgress,
  } = useProgress();
  const { isAuthenticated } = useAuth();

  const [result, setResult] = useState<ExamResult | null>(null);

  const topicData = getTopicById(topicId);

  if (!topicData) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-xl font-bold text-ink">الموضوع البرمجي غير موجود</h2>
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
  const locked = isTopicCumulativeLocked(topic.id, language.id);
  const questions = topic.cumulativeQuestions || [];

  const title = `أسئلة تراكمية: مسار ${language.nameAr} (الموضوعات 1–${topic.topicNumber})`;

  const handleComplete = (res: ExamResult & { progress?: StudentProgress }) => {
    setResult(res);
    applyServerProgress(res.progress);
  };

  if (locked) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <LockedNotice
          variant={adminLocked || termLocked ? 'term' : 'sequence'}
          title={adminLocked ? `مسار ${language.nameAr} مغلق من الإدارة` : `${title} مغلقة حالياً`}
          reason={
            adminLocked
              ? resolveAdminLockReason(trackOverride)
              : termLocked
                ? 'هذه الأسئلة التراكمية ضمن مسار الفصل الدراسي الثاني للصف الأول الثانوي، وهي مقفولة بالكامل حالياً أثناء الترم الأول.'
                : `يجب أولاً استكمال ودراسة موضوع "${topic.titleAr}" وحل أسئلة الفهم الخاصة به لفتح الأسئلة التراكمية.`
          }
          recommendedAction={
            adminLocked || termLocked ? 'العودة للمسار العملي' : `الانتقال لموضوع ${topic.titleAr}`
          }
          onAction={() =>
            onNavigate(
              adminLocked || termLocked ? '/programming' : `/programming/topic/${topic.id}`,
            )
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
          {
            label: `${topic.titleAr}`,
            onClick: () => onNavigate(`/programming/topic/${topic.id}`),
          },
          { label: 'الأسئلة التراكمية', active: true },
        ]}
        onHomeClick={() => onNavigate(isAuthenticated ? '/dashboard' : '/')}
      />

      {result ? (
        <ResultCard
          result={result}
          questions={result.displayQuestions || questions}
          onRetry={() => setResult(null)}
          onContinue={() => onNavigate('/programming')}
          onReviewLesson={() => onNavigate(`/programming/topic/${topic.id}`)}
          continueLabel="العودة لصفحة المسار العملي ومتابعة التعلم"
        />
      ) : (
        <div className="space-y-6">
          <div className="text-center space-y-2">
            <Badge variant="purple" size="md" icon={<Sparkles className="w-3.5 h-3.5" />}>
              تقييم تراكمي برمجي
            </Badge>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-ink">{title}</h1>
          </div>

          <QuizEngine
            title={title}
            questions={questions}
            quizId={`cum-${topic.id}`}
            quizType="topic_cumulative"
            onComplete={handleComplete}
          />
        </div>
      )}
    </div>
  );
};
