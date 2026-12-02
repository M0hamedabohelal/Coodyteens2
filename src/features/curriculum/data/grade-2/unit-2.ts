import type { Unit } from "@/shared/types";

export const grade2Unit2: Unit = {
    id: 'unit-2',
    gradeId: 'grade-2',
    semesterId: 'all',
    unitNumber: 2,
    title: 'التفكير الحاسوبي والخوارزميات (Computational Thinking)',
    description: 'تحليل المشكلات المعقدة، التجريد، رسم خرائط التدفق القياسية، وبناء خوارزميات برمجية دقيقة وفعالة.',
    order: 2,
    lessons: [
      {
        id: 'u2-l1',
        unitId: 'unit-2',
        lessonNumber: 1,
        title: 'مبادئ التفكير الحوسبي وتفكيك المشكلات (Decomposition)',
        description: 'ركائز التفكير الحوسبي الأربعة: التفكيك، التعرف على الأنماط، التجريد، وبناء الخوارزميات.',
        durationMinutes: 26,
        videoUrl: '',
        videoDuration: '',
        pdfUrl: '',
        pdfTitle: '',
        pdfPages: 0,
        pdfSize: '',
        order: 1,
        questions: [
          {
            id: 'q-u2-l1-1',
            text: 'ماذا يُقصد بعملية التجريد (Abstraction) في التفكير الحوسبي؟',
            options: [
              'كتابة كود البرنامج بلغة الآلة الثنائية فقط',
              'التركيز على التفاصيل الأساسية والمهمة وتجاهل التفاصيل الجانبية غير المؤثرة',
              'تقسيم المشكلة الكبيرة إلى أجزاء صغيرة متعددة',
              'تكرار تنفيذ أمر معين لعدد محدد من المرات'
            ],
          }
        ]
      },
      {
        id: 'u2-l2',
        unitId: 'unit-2',
        lessonNumber: 2,
        title: 'خرائط التدفق (Flowcharts) والرموز القياسية',
        description: 'رسم المخططات الانسيابية لتمثيل مسار تنفيذ العمليات الرياضية والشروط التفرعية والتكرار.',
        durationMinutes: 32,
        videoUrl: '',
        videoDuration: '',
        pdfUrl: '',
        pdfTitle: '',
        pdfPages: 0,
        pdfSize: '',
        order: 2,
        questions: [
          {
            id: 'q-u2-l2-1',
            text: 'في خرائط التدفق، ما هو الشكل الهندسي المستخدم للتعبير عن اتخاذ القرار (Decision / Condition)؟',
            options: [
              'المستطيل',
              'المعين (Diamond)',
              'متوازي الأضلاع',
              'الشكل البيضاوي'
            ],
          },
          {
            id: 'q-u2-l2-2',
            text: 'أي من الأشكال التالية يُستخدم لتمثيل عمليات الإدخال والإخراج (Input / Output)؟',
            options: [
              'متوازي الأضلاع (Parallelogram)',
              'المستطيل',
              'الدائرة الصغيرة',
              'المثلث القائم'
            ],
          }
        ]
      },
      {
        id: 'u2-l3',
        unitId: 'unit-2',
        lessonNumber: 3,
        title: 'بناء الخوارزميات والكود الزائف (Pseudocode)',
        description: 'صياغة خطوات الحل بترتيب منطقي دقيق ومستقل عن أي لغة برمجة بعينها.',
        durationMinutes: 29,
        videoUrl: '',
        videoDuration: '',
        pdfUrl: '',
        pdfTitle: '',
        pdfPages: 0,
        pdfSize: '',
        order: 3,
        questions: [
          {
            id: 'q-u2-l3-1',
            text: 'ما هي الخاصية الأساسية التي يجب أن تتمتع بها أي خوارزمية صحيحة؟',
            options: [
              'أن تكون طويلة جداً وتتجاوز مائة سطر',
              'أن تنتهي بعد عدد محدد ومعلوم من الخطوات (Finiteness) وأن تكون كل خطوة محددة دون غموض',
              'أن تعمل فقط على نظام تشغيل واحد فقط',
              'أن لا تحتوي على أي عمليات حسابية'
            ],
          }
        ]
      },
      {
        id: 'u2-l4',
        unitId: 'unit-2',
        lessonNumber: 4,
        title: 'تتبع الخوارزميات واكتشاف الأخطاء المنطقية والتركيبية',
        description: 'استخدام جداول التتبع (Trace Tables)، التمييز بين خطأ النحو (Syntax Error) والخطأ المنطقي (Logic Error).',
        durationMinutes: 34,
        videoUrl: '',
        videoDuration: '',
        pdfUrl: '',
        pdfTitle: '',
        pdfPages: 0,
        pdfSize: '',
        order: 4,
        questions: [
          {
            id: 'q-u2-l4-1',
            text: 'عندما يعمل البرنامج بالكامل دون توقف لكنه يطبع ناتج جمع غير صحيح، فهذا يُعد خطأ:',
            options: [
              'خطأ تركيبي ونحوي (Syntax Error)',
              'خطأ منطقي (Logic Error)',
              'خطأ أثناء التشغيل بسبب نقص الذاكرة (Runtime Error)',
              'عطل مادي في الشاشة'
            ],
          }
        ]
      }
    ],
    examQuestions: [
      {
        id: 'exam-u2-q1',
        text: 'أي من الرموز التالية يُستخدم لبداية ونهاية خريطة التدفق؟',
        options: [
          'المستطيل ذو الحواف الحادة',
          'الشكل البيضاوي أو المستطيل مستدير الحواف (Oval / Terminator)',
          'المعين ذو الأركان الأربعة',
          'متوازي الأضلاع'
        ],
      },
      {
        id: 'exam-u2-q2',
        text: 'ما هي فائدة استخدام جدول التتبع (Trace Table) في دراسة البرامج؟',
        options: [
          'تصميم واجهات المستخدم الرسومية بالألوان',
          'تتبع قيم المتغيرات خطوة بخطوة أثناء المحاكاة لاكتشاف الأخطاء الحسابية والمنطقية بدقة',
          'تشفير كلمات المرور في قواعد البيانات',
          'زيادة سعة بطاقة الذاكرة المتاحة'
        ],
      },
      {
        id: 'exam-u2-q3',
        text: 'إذا كانت قيمة المتغير X = 5 وقيمة Y = 10، فما ناتج التعبير الشرطي: (X > 3) AND (Y < 8)؟',
        options: [
          'صواب (True)',
          'خطأ (False)',
          'قيمة لا نهائية',
          'غير معرف'
        ],
      },
      {
        id: 'exam-u2-q4',
        text: 'تُعرف عملية تقسيم المشكلة الكبيرة المعقدة إلى مشكلات فرعية أصغر قابلة للحل باسم:',
        options: [
          'التفكيك (Decomposition)',
          'التشفير (Encryption)',
          'التعرف على الترددات (Frequency Matching)',
          'التكرار الأعمى'
        ],
      },
      {
        id: 'exam-u2-q5',
        text: 'ما هو الشكل القياسي المستخدم للتعبير عن العمليات الحسابية مثل: C = A + B؟',
        options: [
          'المستطيل (Process Rectangle)',
          'المعين',
          'الشكل البيضاوي',
          'الدائرة'
        ],
      }
    ]
  };
