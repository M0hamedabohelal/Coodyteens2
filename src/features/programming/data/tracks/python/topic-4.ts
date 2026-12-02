import type { Topic } from "@/shared/types";

export const pythonTopic4: Topic = {
        id: 'py-top-4',
        languageId: 'python',
        topicNumber: 4,
        title: 'الدوال البرمجية وإعادة استخدام الكود (Functions)',
        titleAr: 'الدوال البرمجية (Functions)',
        description: 'بناء الدوال باستخدام def، المعاملات والوسائط (Parameters & Arguments)، القيم المعادة return، والنطاق المحلي والعام Scope.',
        durationMinutes: 60,
        videoUrl: '',
        videoDuration: '',
        pdfUrl: '',
        pdfTitle: '',
        pdfPages: 0,
        order: 4,
        codeSnippet: `def calculate_final_grade(exam_score, homework_score, attendance=10):
    """
    دالة لحساب المجموع النهائي مع تقييم الحضور
    """
    total = (exam_score * 0.7) + (homework_score * 0.2) + attendance
    return round(total, 2)

# استدعاء الدالة لطالبين مختلفين
student_1 = calculate_final_grade(85, 90)
student_2 = calculate_final_grade(95, 100, attendance=10)

print("مجموع الطالب الأول:", student_1)
print("مجموع الطالب الثاني:", student_2)`,
        codeLanguage: 'python',
        contentSections: [
          {
            id: 'sec-4-1',
            title: '1. مقدمة إلى الدوال (Introduction to Functions)',
            body: 'الدالة هي كتلة برمجية مستقلة ومنظمة تؤدي وظيفة واحدة محددة، تتيح إعادة استخدام الكود دون تكرار (DRY - Don’t Repeat Yourself).',
            tip: 'تبدأ كتابة الدالة بكلمة def متبوعة باسم الدالة وقوسين ونقطتين رأسيتين.'
          },
          {
            id: 'sec-4-2',
            title: '2. المعاملات والوسائط والقيم الافتراضية',
            body: 'المعاملات (Parameters) هي المتغيرات المعرفة في رأس الدالة، بينما الوسائط (Arguments) هي القيم الفعلية التي تُمرر عند استدعائها.',
            codeSnippet: `def greet(name, title="طالب"):
    print(f"أهلاً بك يا {title} {name}")

greet("أحمد")             # يستخدم القيمة الافتراضية
greet("سامي", "المهندس")  # يستبدل القيمة الافتراضية`
          },
          {
            id: 'sec-4-3',
            title: '3. العبارة return والنطاق (Scope)',
            body: 'تُرجع دالة return نتيجة المعالجة إلى المكان الذي استُدعيت منه، وتوقف تنفيذ الدالة فوراً.',
            codeSnippet: `def is_passed(grade):
    return grade >= 50

result = is_passed(72)
print("حالة النجاح:", result)  # يطبع True`
          }
        ],
        questions: [
          {
            id: 'q-py-4-1',
            text: 'ما هي الكلمة المحجوزة المستخدمة لتعريف دالة جديدة في لغة Python؟',
            options: [
              'function',
              'def',
              'func',
              'define'
            ],
          },
          {
            id: 'q-py-4-2',
            text: 'ماذا تُرجع دالة في Python إذا لم تحتوي على أي عبارة return؟',
            options: [
              '0',
              'False',
              'None',
              'خطأ نحوي'
            ],
          }
        ],
        cumulativeQuestions: [
          {
            id: 'cum-py-4-1',
            text: 'أسئلة تراكمية (الموضوعات 1–4): ما مخرجات الكود التالي:\ndef check_num(n):\n    if n % 2 == 0:\n        return "زوجي"\n    return "فردي"\nprint(check_num(7))',
            options: [
              'زوجي',
              'فردي',
              '7',
              'True'
            ],
          },
          {
            id: 'cum-py-4-2',
            text: 'أسئلة تراكمية (الموضوعات 1–4): دالة تجمع أرقاماً في حلقة for: أي سطر هو الصحيح داخل الدالة؟',
            options: [
              'total += i',
              'total = total * 0',
              'break loop',
              'return outside def'
            ],
          }
        ]
};
