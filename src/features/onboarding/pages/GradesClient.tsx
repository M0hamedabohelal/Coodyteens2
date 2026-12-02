'use client';

import { useRouter } from 'next/navigation';
import { GradeSelectionPage } from '@/features/onboarding/pages/GradeSelectionPage';

export function GradesClient() {
  const router = useRouter();
  return <GradeSelectionPage onNavigate={(path) => router.push(path)} />;
}
