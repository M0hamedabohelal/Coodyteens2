import type { Unit } from "@/shared/types";

export const grade2Unit3: Unit = {
    id: 'unit-3',
    gradeId: 'grade-2',
    semesterId: 'all',
    unitNumber: 3,
    title: 'تصميم وإدارة قواعد البيانات العلائقية (Relational Databases)',
    description: 'الجداول، المفاتيح الأساسية والخارجية، العلاقات، واستعلامات استرجاع البيانات SQL.',
    order: 3,
    lessons: [
      {
        id: 'u3-l1',
        unitId: 'unit-3',
        lessonNumber: 1,
        title: 'مفاهيم قواعد البيانات والجداول والحقول والسجلات',
        description: 'الفارق بين جداول البيانات العادية ونظم إدارة قواعد البيانات العلائقية RDBMS.',
        durationMinutes: 27,
        videoUrl: '',
        videoDuration: '',
        pdfUrl: '',
        pdfTitle: '',
        pdfPages: 0,
        pdfSize: '',
        order: 1,
        questions: [
          {
            id: 'q-u3-l1-1',
            text: 'في جدول قاعدة بيانات الطلاب، ماذا يمثل الصف (Row / Record)؟',
            options: [
              'خاصية واحدة مشتركة لجميع الطلاب مثل الاسم',
              'سجل كامل يضم جميع بيانات طالب واحد محدد',
              'نوع البيانات المسموح إدخالها',
              'اسم البرنامج المولد للجدول'
            ],
          }
        ]
      },
      {
        id: 'u3-l2',
        unitId: 'unit-3',
        lessonNumber: 2,
        title: 'المفاتيح الأساسية (Primary Keys) والروابط العلائقية',
        description: 'شروط المفتاح الأساسي، والمفتاح الأجنبي (Foreign Key)، وعلاقة واحد لمتعدد (1:M).',
        durationMinutes: 31,
        videoUrl: '',
        videoDuration: '',
        pdfUrl: '',
        pdfTitle: '',
        pdfPages: 0,
        pdfSize: '',
        order: 2,
        questions: [
          {
            id: 'q-u3-l2-1',
            text: 'ما هي الخاصية الإلزامية للمفتاح الأساسي (Primary Key) في أي جدول علائقي؟',
            options: [
              'أن تكون قيمته قابلة للتكرار في أكثر من سجل',
              'أن تكون قيمته فريدة تماماً ولا يمكن أن تكون فارغة (Unique & Not Null)',
              'أن يحتوي على حروف وأرقام معاً دائماً',
              'أن يتم حذفه بعد كل عملية إدخال'
            ],
          }
        ]
      },
      {
        id: 'u3-l3',
        unitId: 'unit-3',
        lessonNumber: 3,
        title: 'الاستعلامات الأساسية واسترجاع البيانات (SELECT & WHERE)',
        description: 'بناء استعلامات استخراج البيانات والشروط والترتيب والتصفية المتقدمة.',
        durationMinutes: 30,
        videoUrl: '',
        videoDuration: '',
        pdfUrl: '',
        pdfTitle: '',
        pdfPages: 0,
        pdfSize: '',
        order: 3,
        questions: [
          {
            id: 'q-u3-l3-1',
            text: 'أي أمر SQL يُستخدم لتحديد شرط تصفية السجلات المراد استعادتها؟',
            options: [
              'ORDER BY',
              'WHERE',
              'GROUP BY',
              'INSERT INTO'
            ],
          }
        ]
      },
      {
        id: 'u3-l4',
        unitId: 'unit-3',
        lessonNumber: 4,
        title: 'تكامل ونزاهة البيانات (Data Integrity) والتقارير',
        description: 'قواعد النزاهة المرجعية، تجنب التكرار الزائد، وتوليد التقارير المدرسية المطبوعة.',
        durationMinutes: 28,
        videoUrl: '',
        videoDuration: '',
        pdfUrl: '',
        pdfTitle: '',
        pdfPages: 0,
        pdfSize: '',
        order: 4,
        questions: [
          {
            id: 'q-u3-l4-1',
            text: 'ماذا تعني النزاهة المرجعية (Referential Integrity)؟',
            options: [
              'عدم وجود مفتاح أجنبي يشير إلى سجل غير موجود في الجدول الأساسي',
              'تشفير جميع نصوص قاعدة البيانات بكلمة سر واحدة',
              'إلزام المستخدم بإعادة تشغيل الجهاز يومياً',
              'طباعة التقارير بالألوان فقط'
            ],
          }
        ]
      }
    ],
    examQuestions: [
      {
        id: 'exam-u3-q1',
        text: 'في نظام إدارة المدرسة، أي من الحقول التالية يعتبر الأنسب ليكون مفتاحاً أساسياً في جدول الطلاب؟',
        options: [
          'اسم الطالب الكامل',
          'الرقم القومي أو كود الطالب الفريد (Student_ID)',
          'تاريخ الميلاد',
          'المحافظة أو العنوان السكني'
        ],
      },
      {
        id: 'exam-u3-q2',
        text: 'ما نوع العلاقة بين المعلم والطلاب في مدرسة حيث يقوم المعلم بتدريس فصول عدة؟',
        options: [
          'واحد لواحد (1:1)',
          'واحد لمتعدد (1:M)',
          'متعدد لمتعدد (M:N)',
          'لا توجد علاقة بينهما'
        ],
      },
      {
        id: 'exam-u3-q3',
        text: 'ما هو ناتج الاستعلام التالي: SELECT Name FROM Students WHERE Grade = 10 AND City = "Cairo"؟',
        options: [
          'أسماء جميع الطلاب في المدرسة بأكملها',
          'أسماء طلاب الصف العاشر المقيمين في محافظة القاهرة فقط',
          'أعمار الطلاب الذين لم يسجلوا في القاهرة',
          'حذف سجلات الطلاب في القاهرة'
        ],
      },
      {
        id: 'exam-u3-q4',
        text: 'يُطلق على العمود في جدول قاعدة البيانات مصطلح:',
        options: [
          'حقل (Field / Attribute)',
          'سجل (Record)',
          'مخطط انسيابي',
          'مفتاح أجنبي مؤقت'
        ],
      },
      {
        id: 'exam-u3-q5',
        text: 'لحذف جدول بالكامل من قاعدة البيانات بما يحويه من بيانات وبنية نستخدم الأمر:',
        options: [
          'DELETE TABLE',
          'DROP TABLE',
          'REMOVE FROM',
          'CLEAR DATA'
        ],
      }
    ]
  };
