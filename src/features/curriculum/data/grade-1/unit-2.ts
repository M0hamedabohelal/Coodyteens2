import type { Unit } from "@/shared/types";

export const grade1Unit2: Unit = {
    id: 'g1-unit-2',
    gradeId: 'grade-1',
    semesterId: 'sem-1',
    unitNumber: 2,
    title: 'الوحدة الثانية: التفكير الخوارزمي وأساسيات حل المشكلات البرمجية',
    description: 'مراحل حل المشكلات، رسم وتتبع خرائط التدفق البسيطة والمتفرعة والتكرارية، ومبادئ لغات البرمجة.',
    order: 2,
    lessons: [
      {
        id: 'g1-u2-l1',
        unitId: 'g1-unit-2',
        lessonNumber: 1,
        title: 'مفهوم المشكلة ومراحل التفكير الخوارزمي وحل المشكلات',
        description: 'التعريف الدقيق للمشكلة (Problem)، والخطوات الخمس المنهجية لحلها برمجياً.',
        durationMinutes: 24,
        videoUrl: '',
        videoDuration: '',
        pdfUrl: '',
        pdfTitle: '',
        pdfPages: 0,
        pdfSize: '',
        order: 1,
        questions: [
          {
            id: 'g1-q2-1',
            text: 'ما هي أولى خطوات حل أي مشكلة برمجياً بشكل علمي؟',
            options: [
              'تحديد المشكلة ومخرجاتها ومدخلاتها المطلوبة',
              'كتابة البرنامج فوراً بدون تفكير',
              'شراء جهاز حاسوب جديد',
              'إجراء اختبار نهائي للبرنامج'
            ],
          }
        ]
      },
      {
        id: 'g1-u2-l2',
        unitId: 'g1-unit-2',
        lessonNumber: 2,
        title: 'خرائط التدفق البسيطة والمتسلسلة (Simple Flowcharts)',
        description: 'الرموز القياسية لخرائط التدفق (البداية/النهاية، الإدخال/الإخراج، المستطيل للمعالجة).',
        durationMinutes: 26,
        videoUrl: '',
        videoDuration: '',
        pdfUrl: '',
        pdfTitle: '',
        pdfPages: 0,
        pdfSize: '',
        order: 2,
        questions: [
          {
            id: 'g1-q2-2',
            text: 'ما هو الشكل الهندسي المستخدم لتمثيل عمليات الإدخال والإخراج في خريطة التدفق؟',
            options: ['متوازي الأضلاع (Parallelogram)', 'المستطيل', 'المعين', 'الشكل البيضاوي'],
          }
        ]
      },
      {
        id: 'g1-u2-l3',
        unitId: 'g1-unit-2',
        lessonNumber: 3,
        title: 'خرائط التدفق ذات التفرع واتخاذ القرار (Branching Flowcharts)',
        description: 'استخدام رمز المعين لاتخاذ القرارات والشروط المنطقية (If ... Then ... Else).',
        durationMinutes: 28,
        videoUrl: '',
        videoDuration: '',
        pdfUrl: '',
        pdfTitle: '',
        pdfPages: 0,
        pdfSize: '',
        order: 3,
        questions: [
          {
            id: 'g1-q2-3',
            text: 'ما هو الرمز الهندسي المستخدم لاتخاذ القرار أو التفرع الشرطي؟',
            options: ['المعين (Diamond)', 'المستطيل', 'الدائرة', 'متوازي الأضلاع'],
          }
        ]
      },
      {
        id: 'g1-u2-l4',
        unitId: 'g1-unit-2',
        lessonNumber: 4,
        title: 'خرائط التدفق ذات التكرار والحلقات (Looping Flowcharts)',
        description: 'بناء العدادات (Counters)، وتكرار العمليات لطباعة سلاسل الأرقام وتجميع القيم.',
        durationMinutes: 25,
        videoUrl: '',
        videoDuration: '',
        pdfUrl: '',
        pdfTitle: '',
        pdfPages: 0,
        pdfSize: '',
        order: 4,
        questions: [
          {
            id: 'g1-q2-4',
            text: 'ما هو الغرض من المتغير المستخدم كـ "عداد" (Counter) في حلقة التكرار؟',
            options: [
              'تتبع عدد مرات تنفيذ الحلقة والتحكم في شرط التوقف',
              'تغيير لون خريطة التدفق',
              'تسجيل اسم المستخدم',
              'حساب حجم الشاشة'
            ],
          }
        ]
      }
    ],
    examQuestions: [
      {
        id: 'g1-u2-ex-1',
        text: 'في خريطة تدفق لطباعة الأعداد من 1 إلى 3، كم مرة يتم فحص شرط التكرار؟',
        options: ['4 مرات (1، 2، 3 ثم القيمة 4 للخروج)', 'مرة واحدة فقط', '100 مرة', 'لا يتم فحصه مطلقاً'],
      }
    ]
  };
