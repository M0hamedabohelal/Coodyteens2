import { Grade, Semester } from '@/shared/types';

export const mockGrades: Grade[] = [
  {
    id: 'grade-1',
    name: 'الصف الأول الثانوي',
    code: '1-sec',
    description:
      'تأسيس متكامل في علوم الحاسب، التفكير الخوارزمي، وتصميم صفحات الويب وتأمين البيانات.',
    badge: 'أولى ثانوي',
  },
  {
    id: 'grade-2',
    name: 'الصف الثاني الثانوي',
    code: '2-sec',
    description: 'تعمق في هياكل البيانات، قواعد البيانات، وبناء البرمجيات والتطبيقات التفاعلية.',
    badge: 'تانية ثانوي',
  },
];

export const mockSemesters: Semester[] = [
  {
    id: 'sem-1',
    name: 'الفصل الدراسي الأول',
    code: 'term-1',
    isCurrent: true,
  },
  {
    id: 'sem-2',
    name: 'الفصل الدراسي الثاني',
    code: 'term-2',
    isCurrent: false,
  },
];
