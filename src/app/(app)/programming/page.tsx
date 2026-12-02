import type { Metadata } from 'next';
import { ProgrammingClient } from '@/features/programming/pages/ProgrammingClient';

export const metadata: Metadata = {
  title: 'المسار العملي والبرمجة | منصة CodyTeens',
  description:
    'تعلّم Python وJavaScript وHTML وتطبيقات البرمجة العملية خطوة بخطوة مع محرر أكواد تفاعلي.',
};

export default function ProgrammingPage() {
  return <ProgrammingClient />;
}
