import type { Unit } from "@/shared/types";

export const grade1Unit3: Unit = {
    id: 'g1-unit-3',
    gradeId: 'grade-1',
    semesterId: 'sem-2',
    unitNumber: 3,
    title: 'الوحدة الثالثة: تصميم وتطوير صفحات الويب التفاعلية بلغة HTML',
    description: 'إنشاء صفحات الويب، البنية الهيكلية لكود HTML، تنسيق النصوص، إدراج الصور والوسائط، ونماذج البيانات.',
    order: 3,
    lessons: [
      {
        id: 'g1-u3-l1',
        unitId: 'g1-unit-3',
        lessonNumber: 1,
        title: 'المفاهيم الأساسية لشبكة الويب ومكونات صفحة الويب',
        description: 'الفرق بين صفحة الويب الساكنة والتفاعلية، دور المتصفح وخادم الويب ومفهوم الوسوم (Tags).',
        durationMinutes: 20,
        videoUrl: '',
        videoDuration: '',
        pdfUrl: '',
        pdfTitle: '',
        pdfPages: 0,
        pdfSize: '',
        order: 1,
        questions: [
          {
            id: 'g1-q3-1',
            text: 'ما هي اللغة الأساسية المستخدمة في إنشاء وتحديد هيكل صفحات الويب؟',
            options: ['لغة HTML', 'لغة Assembly', 'لغة C++', 'نظام التشغيل BIOS'],
          }
        ]
      },
      {
        id: 'g1-u3-l2',
        unitId: 'g1-unit-3',
        lessonNumber: 2,
        title: 'الهيكل البنائي لصفحة HTML وتنسيق النصوص والقوائم',
        description: 'وسوم html و head و body، العناوين h1-h6، والفقرات والقوائم المرتبة وغير المرتبة.',
        durationMinutes: 23,
        videoUrl: '',
        videoDuration: '',
        pdfUrl: '',
        pdfTitle: '',
        pdfPages: 0,
        pdfSize: '',
        order: 2,
        questions: [
          {
            id: 'g1-q3-2',
            text: 'أين يتم وضع المحتوى المرئي لصفحة الويب (مثل النصوص والصور والجداول) داخل كود HTML؟',
            options: ['داخل وسم <body> ... </body>', 'داخل وسم <head> ... </head>', 'خارج وسم <html>', 'في شريط العنوان فقط'],
          }
        ]
      },
      {
        id: 'g1-u3-l3',
        unitId: 'g1-unit-3',
        lessonNumber: 3,
        title: 'إدراج الصور والملفات الصوتية والروابط التشعبية',
        description: 'وسم <img> وسم <a> للروابط، وسم <audio> و <video> لدمج الوسائط في الموقع.',
        durationMinutes: 25,
        videoUrl: '',
        videoDuration: '',
        pdfUrl: '',
        pdfTitle: '',
        pdfPages: 0,
        pdfSize: '',
        order: 3,
        questions: [
          {
            id: 'g1-q3-3',
            text: 'ما هي الخاصية (Attribute) المستخدمة مع وسم <img> لتحديد مسار ملف الصورة؟',
            options: ['خاصية src', 'خاصية href', 'خاصية link', 'خاصية type'],
          }
        ]
      },
      {
        id: 'g1-u3-l4',
        unitId: 'g1-unit-3',
        lessonNumber: 4,
        title: 'تصميم نماذج الإدخال واستمارات تسجيل البيانات (Forms)',
        description: 'وسم <form>، عناصر <input> لنصوص وكلمات المرور وخيارات الاختيار وأزرار الإرسال.',
        durationMinutes: 27,
        videoUrl: '',
        videoDuration: '',
        pdfUrl: '',
        pdfTitle: '',
        pdfPages: 0,
        pdfSize: '',
        order: 4,
        questions: [
          {
            id: 'g1-q3-4',
            text: 'أي نوع من أنواع عناصر الإدخال يُستخدم لإخفاء الحروف أثناء إدخال كلمة المرور؟',
            options: ['input type="password"', 'input type="text"', 'input type="radio"', 'input type="checkbox"'],
          }
        ]
      }
    ],
    examQuestions: [
      {
        id: 'g1-u3-ex-1',
        text: 'ما هو الوسم المستخدم لإنشاء ارتباط تشعبي (Hyperlink) ينقل المستخدم لصفحة أخرى؟',
        options: ['الوسم <a href="...">', 'الوسم <link src="...">', 'الوسم <p>', 'الوسم <h1>'],
      }
    ]
  };
