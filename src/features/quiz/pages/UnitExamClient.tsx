'use client';

import { useRouter } from 'next/navigation';
import { RequireAuth } from '@/shell/guards';
import { UnitExamPage } from '@/features/quiz/pages/UnitExamPage';

export function UnitExamClient({ unitId }: { unitId: string }) {
  const router = useRouter();

  return (
    <RequireAuth>
      <UnitExamPage
        unitId={unitId}
        onNavigate={(path, param) => router.push(param ? `${path}/${param}` : path)}
      />
    </RequireAuth>
  );
}
