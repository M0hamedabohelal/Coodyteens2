'use client';

import { useRouter } from 'next/navigation';
import { LessonDetailPage } from '@/features/curriculum/pages/LessonDetailPage';

export function LessonDetailClient({
  lessonId,
  initialSection,
}: {
  lessonId: string;
  initialSection?: 'video' | 'pdf';
}) {
  const router = useRouter();

  return (
    <LessonDetailPage
      lessonId={lessonId}
      initialSection={initialSection}
      onNavigate={(path, param) => router.push(param ? `${path}/${param}` : path)}
    />
  );
}
