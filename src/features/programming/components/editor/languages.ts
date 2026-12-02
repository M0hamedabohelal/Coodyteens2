export type SupportedLanguage = 'python' | 'javascript' | 'html' | 'cpp' | 'sql';

export interface LanguageMeta {
  id: SupportedLanguage;
  nameAr: string;
  nameEn: string;
  fileName: string;
  extension: string;
  badgeColor: string;
  defaultCode: string;
  templates: { title: string; code: string }[];
}

export const LANGUAGES: Record<SupportedLanguage, LanguageMeta> = {
  python: {
    id: 'python',
    nameAr: 'Python',
    nameEn: 'Python 3',
    fileName: 'main.py',
    extension: '.py',
    badgeColor: 'text-sky-400 bg-sky-500/15 border-sky-500/30',
    defaultCode: '',
    templates: [
      {
        title: 'حساب الدرجات والتقدير (مبسط)',
        code: `scores = [90, 85, 95, 80]\ntotal = sum(scores)\navg = total / len(scores)\nprint("المجموع:", total)\nprint(f"المتوسط: {avg:.1f}%")\nif avg >= 85:\n    print("ناجح بتفوق!")`,
      },
      {
        title: 'حلقات التكرار (for & while)',
        code: `print("--- جدول الضرب للعدد 5 ---")\nfor i in range(1, 6):\n    print(f"5 × {i} = {5 * i}")\n\nprint("\\n--- العد التنازلي ---")\ncount = 3\nwhile count > 0:\n    print(f"المتبقي: {count}")\n    count -= 1\nprint("انطلاق! ")`,
      },
      {
        title: 'القوائم والدوال (Lists & Functions)',
        code: `students = ["أحمد", "سارة", "يوسف", "مريم"]\nstudents.append("عمر")\n\nprint(f"عدد الطلاب: {len(students)}")\nfor i in range(len(students)):\n    print(f"{i + 1}. الطالب: {students[i]}")`,
      },
    ],
  },
  javascript: {
    id: 'javascript',
    nameAr: 'JavaScript',
    nameEn: 'JavaScript',
    fileName: 'script.js',
    extension: '.js',
    badgeColor: 'text-amber-400 bg-amber-500/15 border-amber-500/30',
    defaultCode: '',
    templates: [
      {
        title: 'مصفوفات وكائنات (Objects & Arrays)',
        code: `const user = { name: "عمر", points: 150 };\nconsole.log("اسم الطالب:", user.name);\nconsole.log("النقاط:", user.points);`,
      },
      {
        title: 'تصفية وحساب المجموع (Filter & Reduce)',
        code: `const numbers = [10, 25, 30, 45, 50];\nconst sum = numbers.reduce((a, b) => a + b, 0);\nconsole.log("المجموع:", sum);\nconsole.log("الأعداد أكبر من 25:", numbers.filter(n => n > 25));`,
      },
    ],
  },
  html: {
    id: 'html',
    nameAr: 'HTML',
    nameEn: 'HTML / CSS / JS',
    fileName: 'index.html',
    extension: '.html',
    badgeColor: 'text-orange-400 bg-orange-500/15 border-orange-500/30',
    defaultCode: '',
    templates: [
      {
        title: 'بطاقة تعريفية لطالب ثانوي',
        code: `<!DOCTYPE html>\n<html lang="ar" dir="rtl">\n<body style="font-family:sans-serif;padding:20px;background:#111;color:#fff;">\n  <h1 style="color:#5BB9A0;">مرحباً بكم في منصة CodyTeens </h1>\n  <p>هذه صفحة تجريبية تم إنشاؤها عبر محرر الويب التفاعلي.</p>\n</body>\n</html>`,
      },
    ],
  },
  cpp: {
    id: 'cpp',
    nameAr: 'C++',
    nameEn: 'C++',
    fileName: 'main.cpp',
    extension: '.cpp',
    badgeColor: 'text-indigo-400 bg-indigo-500/15 border-indigo-500/30',
    defaultCode: '',
    templates: [
      {
        title: 'طباعة نص ترحيبي وحسابات بسيطة',
        code: `#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "مرحباً بكم في لغة C++!" << endl;\n    int a = 15, b = 25;\n    cout << "حاصل الجمع: " << (a + b) << endl;\n    return 0;\n}`,
      },
      {
        title: 'تكرار باستخدام For Loop',
        code: `#include <iostream>\nusing namespace std;\n\nint main() {\n    for (int i = 1; i <= 5; i++) {\n        cout << "الخطوة رقم: " << i << endl;\n    }\n    return 0;\n}`,
      },
    ],
  },
  sql: {
    id: 'sql',
    nameAr: 'SQL',
    nameEn: 'SQL',
    fileName: 'query.sql',
    extension: '.sql',
    badgeColor: 'text-purple-400 bg-purple-500/15 border-purple-500/30',
    defaultCode: '',
    templates: [
      {
        title: 'عرض جميع الطلاب',
        code: `SELECT * FROM students;`,
      },
      {
        title: 'إنشاء جدول جديد وإضافة بيانات',
        code: `CREATE TABLE courses (id INTEGER, name TEXT, hours INTEGER);\nINSERT INTO courses VALUES (1, 'برمجة Python', 30);\nINSERT INTO courses VALUES (2, 'تصميم الويب', 25);\nSELECT * FROM courses;`,
      },
      {
        title: 'تصفية الطلاب حسب المدينة',
        code: `SELECT name, score FROM students WHERE city = 'القاهرة' ORDER BY score DESC;`,
      },
    ],
  },
};
