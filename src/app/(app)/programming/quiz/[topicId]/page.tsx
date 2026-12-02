import { notFound } from 'next/navigation';
import { mockProgrammingLanguages } from '@/features/programming/data/mockProgramming';
import { TopicQuizClient } from '@/features/quiz/pages/TopicQuizClient';

export default async function TopicQuizPage({ params }: { params: Promise<{ topicId: string }> }) {
  const { topicId } = await params;

  const topic = mockProgrammingLanguages.flatMap((l) => l.topics).find((t) => t.id === topicId);

  if (!topic || !topic.questions || topic.questions.length === 0) {
    notFound();
  }

  return <TopicQuizClient topicId={topicId} />;
}
