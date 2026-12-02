'use client';

import { useRouter } from 'next/navigation';
import { RequireAuth } from '@/shell/guards';
import { ProgressReportPage } from '@/features/progress/pages/ProgressReportPage';

export function ProgressClient() {
  const router = useRouter();
  return (
    <RequireAuth>
      <ProgressReportPage
        onNavigate={(path, param) => router.push(param ? `${path}/${param}` : path)}
      />
    </RequireAuth>
  );
}
