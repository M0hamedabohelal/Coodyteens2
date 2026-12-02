'use client';

import { useRouter } from 'next/navigation';
import { ProgrammingLanguagePage } from '@/features/programming/pages/ProgrammingLanguagePage';

export function LanguageClient({ languageId }: { languageId: string }) {
  const router = useRouter();

  return (
    <ProgrammingLanguagePage
      languageId={languageId}
      onNavigate={(path, param) => router.push(param ? `${path}/${param}` : path)}
      onSelectTopic={(topicId) => router.push(`/programming/topic/${topicId}`)}
      onSelectCumulative={(topicId) => router.push(`/programming/cumulative/${topicId}`)}
      onSelectTopicQuiz={(topicId) => router.push(`/programming/quiz/${topicId}`)}
      onOpenTopicPdf={(topicId) => router.push(`/programming/topic/${topicId}#pdf-section`)}
    />
  );
}
