import { notFound } from 'next/navigation';
import { mockProgrammingLanguages } from '@/features/programming/data/mockProgramming';
import { CumulativeQuizClient } from '@/features/quiz/pages/CumulativeQuizClient';

export default async function CumulativeTopicPage({
  params,
}: {
  params: Promise<{ topicId: string }>;
}) {
  const { topicId } = await params;

  const topic = mockProgrammingLanguages.flatMap((l) => l.topics).find((t) => t.id === topicId);

  if (!topic || !topic.cumulativeQuestions || topic.cumulativeQuestions.length === 0) {
    notFound();
  }

  return <CumulativeQuizClient topicId={topicId} />;
}
