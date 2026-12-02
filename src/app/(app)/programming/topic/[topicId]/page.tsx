import { notFound } from 'next/navigation';
import { mockProgrammingLanguages } from '@/features/programming/data/mockProgramming';
import { TopicClient } from '@/features/programming/pages/TopicClient';

export default async function TopicPage({ params }: { params: Promise<{ topicId: string }> }) {
  const { topicId } = await params;

  const topicExists = mockProgrammingLanguages.some((l) => l.topics.some((t) => t.id === topicId));

  if (!topicExists) {
    notFound();
  }

  return <TopicClient topicId={topicId} />;
}
