'use client';

import { useRouter } from 'next/navigation';
import { AdminOverviewPage } from '@/features/admin/pages/AdminOverviewPage';
import { ADMIN_TAB_ROUTES, AdminTab } from '@/features/admin/components/AdminLayout';

export default function OverviewPage() {
  const router = useRouter();

  const handleTabChange = (tab: AdminTab) => {
    router.push(ADMIN_TAB_ROUTES[tab]);
  };

  return <AdminOverviewPage onTabChange={handleTabChange} />;
}
