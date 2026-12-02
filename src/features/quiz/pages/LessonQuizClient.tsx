'use client';

import { useRouter } from 'next/navigation';
import { RequireAuth } from '@/shell/guards';
import { LessonQuizPage } from '@/features/quiz/pages/LessonQuizPage';

export function LessonQuizClient({ lessonId }: { lessonId: string }) {
  const router = useRouter();

  return (
    <RequireAuth>
      <LessonQuizPage
        lessonId={lessonId}
        onNavigate={(path, param) => router.push(param ? `${path}/${param}` : path)}
      />
    </RequireAuth>
  );
}
