'use client';

import { useRouter } from 'next/navigation';
import { ProgrammingTopicPage } from '@/features/programming/pages/ProgrammingTopicPage';

export function TopicClient({ topicId }: { topicId: string }) {
  const router = useRouter();

  return (
    <ProgrammingTopicPage
      topicId={topicId}
      onNavigate={(path, param) => router.push(param ? `${path}/${param}` : path)}
      onStartCumulative={(tId) => router.push(`/programming/cumulative/${tId}`)}
    />
  );
}
