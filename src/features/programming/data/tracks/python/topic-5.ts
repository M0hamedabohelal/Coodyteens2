import type { Topic } from "@/shared/types";

export const pythonTopic5: Topic = {
        id: 'py-top-5',
        languageId: 'python',
        topicNumber: 5,
        title: 'هياكل البيانات: القوائم والمصفوفات والقواميس (Lists & Dictionaries)',
        titleAr: 'هياكل البيانات (Lists & Dicts)',
        description: 'التعامل مع القوائم (Lists)، الإضافة والحذف والفهرسة، والقواميس (Dictionaries) لتمثيل بيانات الطلاب المتكاملة.',
        durationMinutes: 65,
        videoUrl: '',
        videoDuration: '',
        pdfUrl: '',
        pdfTitle: '',
        pdfPages: 0,
        order: 5,
        codeSnippet: `# إنشاء قائمة بالدرجات وحساب المتوسط
grades = [88, 92, 79, 95, 84]

# إضافة درجة جديدة
grades.append(90)

# حساب المجموع والمتوسط
total = sum(grades)
average = total / len(grades)

print("الدرجات المسجلة:", grades)
print(f"المجموع: {total} | المتوسط الحسابي: {average:.1f}")

# قاموس لمعلومات الطالب
student = {
    "name": "أحمد مصطفى",
    "grade_level": "الصف الثاني الثانوي",
    "average": average,
    "passed": average >= 50
}
print("ملف الطالب الرقمي:", student["name"], "–", student["average"])`,
        codeLanguage: 'python',
        contentSections: [
          {
            id: 'sec-5-1',
            title: '1. القوائم في Python (Lists)',
            body: 'القائمة هي تسلسل مرتب وقابل للتعديل (Mutable) من العناصر التي توضع بين قوسين مربعين []. تبدأ الفهرسة دائماً من الصفر (Zero-indexed).',
            tip: 'يمكن الوصول للعنصر الأخير في القائمة مباشرة باستخدام الفهرس السالب -1.'
          },
          {
            id: 'sec-5-2',
            title: '2. أشهر دوال القوائم: append, remove, sort',
            body: 'توفر القوائم دوالاً جاهزة لإضافة عناصر في النهاية عبر append()، أو حذف عنصر بقيمته عبر remove()، أو الترتيب عبر sort().',
            codeSnippet: `fruits = ["تفاح", "موز", "برتقال"]
fruits.append("عنب")
fruits.sort()
print(fruits)`
          },
          {
            id: 'sec-5-3',
            title: '3. القواميس (Dictionaries) لتمثيل السجلات',
            body: 'تُخزن البيانات في القواميس على هيئة أزواج من (مفتاح: قيمة Key-Value Pairs)، مما يتيح استرجاع البيانات بسرعة فائقة.',
            codeSnippet: `capitals = {"مصر": "القاهرة", "السعودية": "الرياض"}
print(capitals["مصر"])  # يطبع: القاهرة`
          }
        ],
        questions: [
          {
            id: 'q-py-5-1',
            text: 'إذا كانت القائمة: numbers = [10, 20, 30, 40]، فما هي قيمة numbers[1]؟',
            options: [
              '10',
              '20',
              '30',
              '40'
            ],
          },
          {
            id: 'q-py-5-2',
            text: 'ما هي الطريقة الصحيحة لإضافة عنصر جديد إلى نهاية قائمة في Python؟',
            options: [
              'list.push("عنصر")',
              'list.append("عنصر")',
              'list.add("عنصر")',
              'list.insert_end("عنصر")'
            ],
          }
        ],
        cumulativeQuestions: [
          {
            id: 'cum-py-5-1',
            text: 'أسئلة تراكمية شاملة (الموضوعات 1–5): ما ناتج تنفيذ الكود التالي:\ndef get_top(scores):\n    top = 0\n    for s in scores:\n        if s > top:\n            top = s\n    return top\nprint(get_top([70, 95, 82]))',
            options: [
              '70',
              '82',
              '95',
              '247'
            ],
          },
          {
            id: 'cum-py-5-2',
            text: 'أسئلة تراكمية شاملة (الموضوعات 1–5): كيف نعدل قيمة هاتف الطالب في القاموس: student = {"name": "علي", "phone": "0100"}؟',
            options: [
              'student["phone"] = "0111"',
              'student.phone.change("0111")',
              'edit student where key="phone"',
              'student(phone) = "0111"'
            ],
          }
        ]
};
