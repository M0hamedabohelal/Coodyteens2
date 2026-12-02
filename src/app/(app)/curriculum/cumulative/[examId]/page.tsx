import { notFound } from 'next/navigation';
import { mockCumulativeExams } from '@/features/curriculum/data/mockCurriculum';
import { CumulativeClient } from '@/features/quiz/pages/CumulativeClient';

export default async function CumulativeExamPage({
  params,
}: {
  params: Promise<{ examId: string }>;
}) {
  const { examId } = await params;

  const examExists = mockCumulativeExams.some((e) => e.id === examId);

  if (!examExists) {
    notFound();
  }

  return <CumulativeClient examId={examId} />;
}
