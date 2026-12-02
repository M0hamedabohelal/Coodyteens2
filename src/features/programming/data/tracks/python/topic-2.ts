import type { Topic } from "@/shared/types";

export const pythonTopic2: Topic = {
        id: 'py-top-2',
        languageId: 'python',
        topicNumber: 2,
        title: 'الجمل الشرطية والتحكم في مسار البرنامج (Conditions)',
        titleAr: 'الجمل الشرطية والقرارات البرمجية',
        description: 'اتخاذ القرارات باستخدام if, elif, else، المعاملات المنطقية (and, or, not)، ومعاملات المقارنة والشروط المتداخلة.',
        durationMinutes: 50,
        videoUrl: '',
        videoDuration: '',
        pdfUrl: '',
        pdfTitle: '',
        pdfPages: 0,
        order: 2,
        codeSnippet: `score = 85

# تقييم التقدير الدراسي للطالب
if score >= 90:
    grade = "ممتاز مرتفع (A+)"
elif score >= 80:
    grade = "جيد جداً (B+)"
elif score >= 65:
    grade = "جيد (C)"
elif score >= 50:
    grade = "مقبول (D)"
else:
    grade = "راسب (F)"

print(f"درجة الطالب: {score} | التقدير: {grade}")`,
        codeLanguage: 'python',
        contentSections: [
          {
            id: 'sec-2-1',
            title: '1. بنية الجملة الشرطية if في Python',
            body: 'تعتمد لغة Python على المسافات البادئة (Indentation) بدلاً من الأقواس المعقوفة لتحديد كتلة الكود التابعة للشرط.',
            tip: 'المسافة البادئة القياسية في Python هي 4 مسافات، ويؤدي خلط المسافات مع علامات Tab لحدوث IndentationError.'
          },
          {
            id: 'sec-2-2',
            title: '2. المعاملات المنطقية (Logical Operators)',
            body: 'تستخدم and عندما يجب تحقق كافة الشروط، و or عند كفاية تحقق شرط واحد على الأقل، و not لعكس القيمة المنطقية.',
            codeSnippet: `age = 16
has_id = True

if age >= 16 and has_id:
    print("يحق للطالب استخراج استمارة الثانوية العامة")
else:
    print("يرجى استيفاء الشروط أولاً")`
          },
          {
            id: 'sec-2-3',
            title: '3. استخدام التعبير الشرطي المختصر (Ternary Operator)',
            body: 'يمكن كتابة شرط بسيط في سطر واحد لتحديد قيمة متغير.',
            codeSnippet: `status = "ناجح" if score >= 50 else "راسب"`
          }
        ],
        questions: [
          {
            id: 'q-py-2-1',
            text: 'ما هي الكلمة المحجوزة المستخدمة لفحص شروط بديلة متعددة بعد جملة if الأولى؟',
            options: [
              'else if',
              'elif',
              'then',
              'switch'
            ],
          },
          {
            id: 'q-py-2-2',
            text: 'ما ناتج تنفيذ: (5 > 2) and not (3 == 4)؟',
            options: [
              'True',
              'False',
              'None',
              'SyntaxError'
            ],
          }
        ],
        cumulativeQuestions: [
          {
            id: 'cum-py-2-1',
            text: 'أسئلة تراكمية (الموضوعات 1–2): إذا كانت x = "100" و y = 50، فما ناتج الكود: if int(x) > y: print("أكبر")؟',
            options: [
              'أكبر',
              'لا يطبع شيئاً',
              'TypeError',
              'أصغر'
            ],
          },
          {
            id: 'cum-py-2-2',
            text: 'أسئلة تراكمية (الموضوعات 1–2): ما هو الخطأ في السطر: if score = 100:؟',
            options: [
              'استخدام معامل الإسناد = بدلاً من معامل المقارنة ==',
              'عدم كتابة علامة الدولار قبل score',
              'غياب كلمة then',
              'لا يوجد خطأ'
            ],
          }
        ]
};
