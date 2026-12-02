'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { useCurriculum } from '@/features/curriculum';
import { useProgress } from '@/features/progress';
import { useAuth } from '@/features/auth';
import { HeavyLoadFallback } from '@/shared/ui/feedback/HeavyLoadFallback';
import { ResultCard } from '@/features/quiz/components/results/ResultCard';
import { LockedNotice } from '@/shared/ui/feedback/LockedNotice';
import { Breadcrumb } from '@/shared/ui/layout/Breadcrumb';
import { ExamResult, StudentProgress } from '@/shared/types';
import { resolveAdminLockReason } from '@/lib/accessControlPolicy';

// Heavy client-only chunk: split out of the quiz page bundle, fetched on demand.
const QuizEngine = dynamic(
  () => import('@/features/quiz/components/session/QuizEngine').then((m) => m.QuizEngine),
  {
    ssr: false,
    loading: () => <HeavyLoadFallback label="جاري تحميل الاختبار..." height="420px" />,
  },
);

export interface ProgrammingTopicQuizPageProps {
  topicId: string;
  onNavigate: (path: string, param?: string) => void;
}

export const ProgrammingTopicQuizPage: React.FC<ProgrammingTopicQuizPageProps> = ({
  topicId,
  onNavigate,
}) => {
  const { getTopicById } = useCurriculum();
  const {
    isTrackTermLocked,
    isTrackAdminLocked = () => false,
    getTrackOverride = () => ({ mode: 'default' as const }),
    isTopicLocked,
    applyServerProgress,
  } = useProgress();
  const { isAuthenticated } = useAuth();

  const [quizSubmittedResult, setQuizSubmittedResult] = useState<ExamResult | null>(null);

  const topicData = getTopicById(topicId);

  if (!topicData) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-xl font-bold text-ink">اختبار الموضوع البرمجي غير موجود</h2>
        <button
          onClick={() => onNavigate('/programming')}
          className="text-primary font-bold hover:underline"
        >
          العودة للمسار العملي
        </button>
      </div>
    );
  }

  const { topic, language } = topicData;
  const termLocked = isTrackTermLocked(language.id);
  const adminLocked = isTrackAdminLocked(language.id);
  const trackOverride = getTrackOverride(language.id);
  const locked = isTopicLocked(topic.id, language.id);

  // Next topic in the same language (for the continue action after passing)
  const currentTopics = language.topics;
  const currentIndex = currentTopics.findIndex((t) => t.id === topic.id);
  const nextTopic =
    currentIndex !== -1 && currentIndex < currentTopics.length - 1
      ? currentTopics[currentIndex + 1]
      : null;

  const handleQuizComplete = (result: ExamResult & { progress?: StudentProgress }) => {
    setQuizSubmittedResult(result);
    applyServerProgress(result.progress);
  };

  const handleNextAction = () => {
    if (nextTopic) {
      setQuizSubmittedResult(null);
      onNavigate(`/programming/topic/${nextTopic.id}`);
    } else {
      onNavigate(`/programming/lang/${language.id}`);
    }
  };

  if (locked) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <LockedNotice
          variant={adminLocked || termLocked ? 'term' : 'sequence'}
          title={
            adminLocked
              ? `مسار ${language.nameAr} مغلق مؤقتاً من الإدارة`
              : `اختبار الموضوع ${topic.topicNumber}: ${topic.titleAr} مغلق`
          }
          reason={
            adminLocked
              ? resolveAdminLockReason(trackOverride)
              : termLocked
                ? 'هذا الاختبار ضمن مسار الفصل الدراسي الثاني للصف الأول الثانوي، وهو مغلق بالكامل حالياً أثناء الترم الأول.'
                : 'يجب استكمال الموضوع البرمجي السابق واجتياز اختبار فهمه أولاً لفتح هذا الاختبار.'
          }
          recommendedAction={adminLocked ? 'العودة للمسار العملي' : 'العودة إلى قائمة الموضوعات'}
          onAction={() =>
            onNavigate(
              adminLocked || termLocked ? '/programming' : `/programming/lang/${language.id}`,
            )
          }
        />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8 animate-fade-in">
      {/* Breadcrumb Navigation */}
      <Breadcrumb
        items={[
          { label: 'المسار العملي', onClick: () => onNavigate('/programming') },
          { label: language.nameAr, onClick: () => onNavigate(`/programming/lang/${language.id}`) },
          { label: `اختبار فهم: ${topic.titleAr}`, active: true },
        ]}
        onHomeClick={() => onNavigate(isAuthenticated ? '/dashboard' : '/')}
      />

      {quizSubmittedResult ? (
        <ResultCard
          result={quizSubmittedResult}
          questions={quizSubmittedResult.displayQuestions || topic.questions}
          onRetry={() => setQuizSubmittedResult(null)}
          onContinue={handleNextAction}
          onReviewLesson={() => onNavigate(`/programming/topic/${topic.id}`)}
          continueLabel={
            nextTopic
              ? `الانتقال إلى الموضوع التالي (${nextTopic.titleAr})`
              : 'العودة إلى قائمة الموضوعات'
          }
        />
      ) : (
        <QuizEngine
          title={`اختبار تقييم: ${topic.titleAr}`}
          subtitle={`لغة ${language.nameAr} • ${topic.questions.length} أسئلة`}
          questions={topic.questions}
          quizId={topic.id}
          quizType="topic"
          onComplete={handleQuizComplete}
        />
      )}
    </div>
  );
};
