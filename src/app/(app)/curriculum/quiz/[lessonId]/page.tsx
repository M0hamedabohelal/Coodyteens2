import { notFound } from 'next/navigation';
import { mockUnits } from '@/features/curriculum/data/mockCurriculum';
import { LessonQuizClient } from '@/features/quiz/pages/LessonQuizClient';

export default async function QuizPage({ params }: { params: Promise<{ lessonId: string }> }) {
  const { lessonId } = await params;

  const lesson = mockUnits.flatMap((unit) => unit.lessons).find((l) => l.id === lessonId);

  if (!lesson || !lesson.questions || lesson.questions.length === 0) {
    notFound();
  }

  return <LessonQuizClient lessonId={lessonId} />;
}
