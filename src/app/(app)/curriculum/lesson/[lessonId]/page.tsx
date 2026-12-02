import { notFound } from 'next/navigation';
import { mockUnits } from '@/features/curriculum/data/mockCurriculum';
import { LessonDetailClient } from '@/features/curriculum/pages/LessonDetailClient';

export default async function LessonPage({
  params,
  searchParams,
}: {
  params: Promise<{ lessonId: string }>;
  searchParams: Promise<{ section?: string }>;
}) {
  const { lessonId } = await params;
  const { section } = await searchParams;

  const lessonExists = mockUnits.some((unit) =>
    unit.lessons.some((lesson) => lesson.id === lessonId),
  );

  if (!lessonExists) {
    notFound();
  }

  return (
    <LessonDetailClient lessonId={lessonId} initialSection={section === 'pdf' ? 'pdf' : 'video'} />
  );
}
