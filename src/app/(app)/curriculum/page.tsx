import type { Metadata } from 'next';
import { CurriculumClient } from '@/features/curriculum/pages/CurriculumClient';

export const metadata: Metadata = {
  title: 'المنهج النظري والامتحانات | منصة CodyTeens',
  description:
    'وحدات ودروس الحاسب الآلي وتكنولوجيا المعلومات للصفين الأول والثاني الثانوي مع اختبارات التابلت.',
};

export default function CurriculumPage() {
  return <CurriculumClient />;
}
