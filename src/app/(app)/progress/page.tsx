import type { Metadata } from 'next';
import { ProgressClient } from '@/features/progress/pages/ProgressClient';

export const metadata: Metadata = {
  title: 'تقرير التقدم والاختبارات | منصة CodyTeens',
  description: 'إحصائيات الإنجاز ودرجات اختبارات الدروس والوحدات والامتحانات التراكمية.',
};

export default function ProgressPage() {
  return <ProgressClient />;
}
