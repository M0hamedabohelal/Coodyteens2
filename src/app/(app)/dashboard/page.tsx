import type { Metadata } from 'next';
import { DashboardClient } from '@/features/dashboard/pages/DashboardClient';

export const metadata: Metadata = {
  title: 'لوحة الطالب | منصة CodyTeens',
  description:
    'متابعة التقدم الدراسي، آخر الدروس المفتوحة، والنتائج في المنهج النظري والمسار العملي.',
};

export default function DashboardPage() {
  return <DashboardClient />;
}
