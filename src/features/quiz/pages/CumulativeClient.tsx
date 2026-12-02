'use client';

import { useRouter } from 'next/navigation';
import { RequireAuth } from '@/shell/guards';
import { UnitExamPage } from '@/features/quiz/pages/UnitExamPage';

export function CumulativeClient({ examId }: { examId: string }) {
  const router = useRouter();

  return (
    <RequireAuth>
      <UnitExamPage
        cumulativeExamId={examId}
        onNavigate={(path, param) => router.push(param ? `${path}/${param}` : path)}
      />
    </RequireAuth>
  );
}
