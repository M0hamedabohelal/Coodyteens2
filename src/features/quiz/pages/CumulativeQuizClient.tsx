'use client';

import { useRouter } from 'next/navigation';
import { RequireAuth } from '@/shell/guards';
import { CumulativeQuizPage } from '@/features/quiz/pages/CumulativeQuizPage';

export function CumulativeQuizClient({ topicId }: { topicId: string }) {
  const router = useRouter();

  return (
    <RequireAuth>
      <CumulativeQuizPage
        topicId={topicId}
        onNavigate={(path, param) => router.push(param ? `${path}/${param}` : path)}
      />
    </RequireAuth>
  );
}
