'use client';

import React from 'react';
import { RequireAdmin } from '@/shell/guards';
import { AdminLayout } from '@/features/admin/components/AdminLayout';

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAdmin>
      <AdminLayout>{children}</AdminLayout>
    </RequireAdmin>
  );
}
