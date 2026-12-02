import type { Topic } from "@/shared/types";

export const pythonTopic1: Topic = {
        id: 'py-top-1',
        languageId: 'python',
        topicNumber: 1,
        title: 'المتغيرات وأنواع البيانات والعمليات الأساسية',
        titleAr: 'المتغيرات وأنواع البيانات الأساسية',
        description: 'فهم مفهوم المتغير، قواعد التسمية، الأنواع الأساسية (نصوص، أعداد صحيحة، أعداد عشرية، بوليان)، والمدخلات والمخرجات.',
        durationMinutes: 45,
        videoUrl: '',
        videoDuration: '',
        pdfUrl: '',
        pdfTitle: '',
        pdfPages: 0,
        order: 1,
        codeSnippet: `# تعريف المتغيرات بأنواع بيانات مختلفة
student_name = "أحمد مصطفى"       # نص (String)
student_grade = 2                # عدد صحيح (Integer)
exam_score = 94.5                # عدد عشري (Float)
is_enrolled = True               # قيمة منطقية (Boolean)

# طباعة مخرجات منسقة
print("مرحباً بك يا:", student_name)
print(f"الصف الدراسي: {student_grade} الثانوي | النتيجة: {exam_score}%")

# حساب المجموع مع درجة إضافية
final_score = exam_score + 3.0
print("النتيجة بعد النشاط الإضافي:", final_score)`,
        codeLanguage: 'python',
        contentSections: [
          {
            id: 'sec-1-1',
            title: '1. ما هو المتغير في لغة Python؟',
            body: 'المتغير هو مساحة محجوزة في ذاكرة الحاسوب (RAM) لتخزين قيمة معينة تحت اسم محدد، ليتمكن البرنامج من قراءتها وتعديلها أثناء التشغيل.',
            tip: 'في Python، لا تحتاج لتحديد نوع المتغير مسبقاً (Dynamic Typing)، فالمفسر يكتشف نوع البيانات تلقائياً.'
          },
          {
            id: 'sec-1-2',
            title: '2. قواعد تسمية المتغيرات في Python',
            body: 'يجب أن يبدأ اسم المتغير بحرف أو شرطة سفلية (_) ولا يجوز أن يبدأ برقم. كما لا يُسمح باستخدام الكلمات المحجوزة مثل if, while, for.',
            codeSnippet: `# أسماء صحيحة:
total_score = 100
_counter = 0
student1 = "علي"

# أسماء غير صحيحة (تسبب SyntaxError):
# 1student = "علي"
# class = "مدرسة"`
          },
          {
            id: 'sec-1-3',
            title: '3. قراءة المدخلات من المستخدم (input)',
            body: 'تُرجع دالة input() قيمة نصية (string) دائماً، لذا يلزم تحويلها إلى int() أو float() عند إجراء عمليات حسابية.',
            codeSnippet: `user_age = int(input("أدخل عمرك: "))
next_year_age = user_age + 1
print("عمرك في العام القادم سيكون:", next_year_age)`
          }
        ],
        questions: [
          {
            id: 'q-py-1-1',
            text: 'ما هو نوع البيانات الناتج من التعبير البرمجي: type(15.5) في Python؟',
            options: [
              '<class "int">',
              '<class "float">',
              '<class "str">',
              '<class "bool">'
            ],
          },
          {
            id: 'q-py-1-2',
            text: 'ما ناتج تنفيذ الكود التالي: print("10" + "20")؟',
            options: [
              '30',
              '1020',
              'خطأ (TypeError)',
              '10 20'
            ],
          },
          {
            id: 'q-py-1-3',
            text: 'أي من الأسماء التالية يُعد اسماً غير صالح لمتغير في Python؟',
            options: [
              'student_age',
              '_total',
              '2nd_exam',
              'maxScore'
            ],
          }
        ],
        cumulativeQuestions: [
          {
            id: 'cum-py-1-1',
            text: 'أسئلة تراكمية (الموضوع 1): إذا كان x = 7 و y = 2، فما ناتج القسمة الصحيحة x // y في Python؟',
            options: [
              '3.5',
              '3',
              '1',
              '14'
            ],
          },
          {
            id: 'cum-py-1-2',
            text: 'ما هو ناتج التعبير: str(50) * 3 في Python؟',
            options: [
              '150',
              '"505050"',
              'خطأ في نوع البيانات',
              '"150"'
            ],
          }
        ]
};
