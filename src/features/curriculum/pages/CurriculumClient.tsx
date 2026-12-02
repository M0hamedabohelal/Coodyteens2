'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { TheoreticalCurriculumPage } from '@/features/curriculum/pages/TheoreticalCurriculumPage';

export function CurriculumClient() {
  const router = useRouter();

  // Stable callbacks: TheoreticalCurriculumPage passes them down to memoized
  // AccordionUnit/LessonRow rows — inline arrows would defeat the memo.
  const onNavigate = useCallback(
    (path: string, param?: string) => router.push(param ? `${path}/${param}` : path),
    [router],
  );
  const onSelectLesson = useCallback(
    (lessonId: string) => router.push(`/curriculum/lesson/${lessonId}`),
    [router],
  );
  const onSelectLessonQuiz = useCallback(
    (lessonId: string) => router.push(`/curriculum/quiz/${lessonId}`),
    [router],
  );
  const onSelectLessonPdf = useCallback(
    (lessonId: string) => router.push(`/curriculum/lesson/${lessonId}?section=pdf`),
    [router],
  );
  const onSelectUnitExam = useCallback(
    (unitId: string) => router.push(`/curriculum/exam/${unitId}`),
    [router],
  );
  const onSelectCumulativeExam = useCallback(
    (examId: string) => router.push(`/curriculum/cumulative/${examId}`),
    [router],
  );

  return (
    <TheoreticalCurriculumPage
      onNavigate={onNavigate}
      onSelectLesson={onSelectLesson}
      onSelectLessonQuiz={onSelectLessonQuiz}
      onSelectLessonPdf={onSelectLessonPdf}
      onSelectUnitExam={onSelectUnitExam}
      onSelectCumulativeExam={onSelectCumulativeExam}
    />
  );
}
