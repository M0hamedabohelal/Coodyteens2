'use client';

import { useRouter } from 'next/navigation';
import { PracticalCurriculumPage } from '@/features/programming/pages/PracticalCurriculumPage';

export function ProgrammingClient() {
  const router = useRouter();

  return (
    <PracticalCurriculumPage
      onNavigate={(path, param) => router.push(param ? `${path}/${param}` : path)}
      onSelectLanguage={(languageId) => router.push(`/programming/lang/${languageId}`)}
    />
  );
}
