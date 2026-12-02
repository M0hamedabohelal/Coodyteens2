import type { Topic } from "@/shared/types";

export const pythonTopic3: Topic = {
        id: 'py-top-3',
        languageId: 'python',
        topicNumber: 3,
        title: 'الحلقات والتكرار المنطقي (Loops and Iteration)',
        titleAr: 'حلقات التكرار (for و while)',
        description: 'التكرار بعداد محدد باستخدام for ودالة range()، والتكرار المشروط باستخدام while، والتحكم بالتدفق عبر break و continue.',
        durationMinutes: 55,
        videoUrl: '',
        videoDuration: '',
        pdfUrl: '',
        pdfTitle: '',
        pdfPages: 0,
        order: 3,
        codeSnippet: `# حساب مجموع الأعداد الزوجية من 2 إلى 20
total_even = 0
for num in range(2, 21, 2):
    total_even += num
    print(f"إضافة {num} -> المجموع التراكمي: {total_even}")

print(f"المجموع النهائي للأعداد الزوجية = {total_even}")`,
        codeLanguage: 'python',
        contentSections: [
          {
            id: 'sec-3-1',
            title: '1. حلقة التكرار for ودالة range()',
            body: 'تُستخدم دالة range(start, stop, step) لتوليد متتالية أرقام، حيث لا يدخل الرقم stop ضمن المتتالية.',
            tip: 'إذا استدعيت range(5) فقط، فإنها تولد الأرقام: 0، 1، 2، 3، 4.'
          },
          {
            id: 'sec-3-2',
            title: '2. حلقة التكرار المشروط while',
            body: 'تستمر حلقة while في التنفيذ طالما أن الشرط المعطى صواب (True)، وتتوقف فور أن يصبح خطأ.',
            codeSnippet: `attempts = 3
while attempts > 0:
    print(f"المحاولات المتبقية للاختبار: {attempts}")
    attempts -= 1`
          },
          {
            id: 'sec-3-3',
            title: '3. استخدام break و continue',
            body: 'أمر break ينهي التكرار ويخرج فوراً من الحلقة، بينما continue يتخطى الدورة الحالية وينتقل مباشرة للدورة التالية.',
            codeSnippet: `for i in range(1, 6):
    if i == 3:
        continue  # تخطي الرقم 3
    print("الرقم:", i)`
          }
        ],
        questions: [
          {
            id: 'q-py-3-1',
            text: 'كم مرة ستطبع عبارة "مرحباً" في الكود: for i in range(1, 6): print("مرحباً")؟',
            options: [
              '6 مرات',
              '5 مرات',
              '4 مرات',
              'مرة واحدة'
            ],
          },
          {
            id: 'q-py-3-2',
            text: 'ماذا يحدث إذا نسيت تحديث المتغير الشرطي في حلقة while؟',
            options: [
              'يتوقف البرنامج مع خطأ نحوي فوراً',
              'يدخل البرنامج في حلقة تكرار لا نهائية (Infinite Loop)',
              'يقوم بحذف الملفات تلقائياً',
              'يتحول المتغير إلى نص'
            ],
          }
        ],
        cumulativeQuestions: [
          {
            id: 'cum-py-3-1',
            text: 'أسئلة تراكمية (الموضوعات 1–3): ما قيمة count بعد تنفيذ الكود:\ncount = 0\nfor x in [10, 20, 30]:\n    if x > 15:\n        count += 1',
            options: [
              '1',
              '2',
              '3',
              '0'
            ],
          },
          {
            id: 'cum-py-3-2',
            text: 'أسئلة تراكمية (الموضوعات 1–3): أي من الأوامر التالية يوقف الحلقة فور العثور على اسم الطالب المطلوب؟',
            options: [
              'exit()',
              'break',
              'continue',
              'pass'
            ],
          }
        ]
};
