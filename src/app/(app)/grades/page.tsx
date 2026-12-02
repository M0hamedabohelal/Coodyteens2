import type { Metadata } from 'next';
import { GradesClient } from '@/features/onboarding/pages/GradesClient';

export const metadata: Metadata = {
  title: 'اختيار الصف الدراسي | منصة CodyTeens',
  description: 'اختر الصف الأول أو الثاني الثانوي لتخصيص المنهج الدراسي والاختبارات.',
};

export default function GradesPage() {
  return <GradesClient />;
}
