import { Metadata } from 'next';
import { PlaygroundClient } from '@/features/programming/pages/PlaygroundClient';

export const metadata: Metadata = {
  title: 'محرر الأكواد أونلاين (Online IDE) | منصة CodyTeens التعليمية',
  description:
    'محرر أكواد سحابي تفاعلي لطلاب المرحلة الثانوية لتشغيل Python وJavaScript والويب وC++ وقواعد البيانات SQL مباشرة في المتصفح والتابلت المدرسي.',
};

export default function PlaygroundPage() {
  return <PlaygroundClient />;
}
