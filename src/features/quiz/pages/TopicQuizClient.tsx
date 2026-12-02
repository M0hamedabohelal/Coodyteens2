'use client';

import { useRouter } from 'next/navigation';
import { RequireAuth } from '@/shell/guards';
import { ProgrammingTopicQuizPage } from '@/features/quiz/pages/ProgrammingTopicQuizPage';

export function TopicQuizClient({ topicId }: { topicId: string }) {
  const router = useRouter();

  return (
    <RequireAuth>
      <ProgrammingTopicQuizPage
        topicId={topicId}
        onNavigate={(path, param) => router.push(param ? `${path}/${param}` : path)}
      />
    </RequireAuth>
  );
}
