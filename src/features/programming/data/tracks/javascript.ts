import type { ProgrammingLanguage } from "@/shared/types";

export const javascriptTrack: ProgrammingLanguage = {
    id: 'javascript',
    name: 'JavaScript',
    nameAr: 'JavaScript',
    description: 'لغة تفاعلية حديثة، تدير سلوك صفحات الويب، تبني واجهات المستخدم المعاصرة، وتعمل على جميع المتصفحات والأجهزة.',
    gradeId: 'grade-2',
    termId: 'all',
    topics: [
      {
        id: 'js-top-1',
        languageId: 'javascript',
        topicNumber: 1,
        title: 'المتغيرات والإعلانات الحديثة (let, const) والطباعة',
        titleAr: 'أساسيات JavaScript والمتغيرات',
        description: 'الفارق بين var و let و const، أنواع البيانات الأولية، واستخدام console.log والـ Template Literals.',
        durationMinutes: 40,
        videoUrl: '',
        videoDuration: '',
        pdfUrl: '',
        pdfTitle: '',
        pdfPages: 0,
        order: 1,
        codeSnippet: `// إعلان المتغيرات الحديثة
const studentName = "سلمى محمود"; // ثابت لا يتغير
let semesterScore = 88;          // متغير قابل للتعديل
const isGraduated = false;

// استخدام Template Literals لدمج النصوص
console.log(\`أهلاً بك يا \${studentName}\`);
console.log(\`الدرجة الحالية: \${semesterScore} من 100\`);

// تحديث الدرجة بعد الاختبار العملي
semesterScore += 7;
console.log(\`الدرجة بعد الاختبار الإضافي: \${semesterScore}\`);`,
        codeLanguage: 'javascript',
        contentSections: [
          {
            id: 'sec-js-1-1',
            title: '1. الفارق بين let و const و var',
            body: 'يُفضل استخدام const للقيم الثابتة التي لن يُعاد إسنادها، و let للمتغيرات التي ستتغير قيمتها. ويُنصح بتجنب var لتفادي مشاكل النطاق (Hoisting & Function Scope).',
            tip: 'استخدام const يساعد في جعل البرنامج أكثر قابلية للتوقع وأقل عرضة للأخطاء غير المقصودة.'
          },
          {
            id: 'sec-js-1-2',
            title: '2. دمج النصوص باستخدام Template Literals',
            body: 'استخدام علامة الـ Backtick (`) مع ${variable} يتيح دمج المتغيرات والتعبيرات الحسابية في النصوص بسهولة فائقة دون الحاجة لعلامات الزائد +.',
            codeSnippet: `const price = 50;
const tax = 0.14;
console.log(\`الإجمالي بالضريبة: \${price * (1 + tax)} جنيه\`);`
          }
        ],
        questions: [
          {
            id: 'q-js-1-1',
            text: 'أي من الكلمات المفتاحية التالية يُستخدم لتعريف متغير لا تتغير قيمته بعد إسناده لأول مرة؟',
            options: [
              'let',
              'const',
              'var',
              'static'
            ],
          }
        ],
        cumulativeQuestions: [
          {
            id: 'cum-js-1-1',
            text: 'أسئلة تراكمية (الموضوع 1): ما ناتج: typeof "100" في JavaScript؟',
            options: [
              '"string"',
              '"number"',
              '"undefined"',
              '"boolean"'
            ],
          }
        ]
      },
      {
        id: 'js-top-2',
        languageId: 'javascript',
        topicNumber: 2,
        title: 'التحكم بالشروط وعوامل المقارنة الصارمة (===)',
        titleAr: 'الشروط والمقارنات المنطقية',
        description: 'المقارنة الصارمة (===) مقابل المقارنة الفضفاضة (==)، جمل if-else المتداخلة، ومعامل الاختيار Ternary.',
        durationMinutes: 45,
        videoUrl: '',
        videoDuration: '',
        pdfUrl: '',
        pdfTitle: '',
        pdfPages: 0,
        order: 2,
        codeSnippet: `const userAge = 17;
const hasNationalId = true;

if (userAge >= 16 && hasNationalId) {
    console.log("مؤهل لأداء الامتحانات الرسمية إلكترونياً");
} else {
    console.log("يرجى مراجعة إدارة شؤون الطلاب");
}

// المقارنة الصارمة
const a = 10;
const b = "10";
console.log(a === b); // false لأن النوع مختلف (number vs string)
console.log(a == b);  // true بسبب التحويل التلقائي للأنواع`,
        codeLanguage: 'javascript',
        contentSections: [
          {
            id: 'sec-js-2-1',
            title: '1. لماذا يجب دائماً استخدام === بدلاً من ==؟',
            body: 'المعامل === يتحقق من تساوي القيمة ونوع البيانات معاً (Strict Equality)، بينما == يقوم بتحويل الأنواع قسرياً مما يسبب أخطاء خفية.',
            tip: 'المقارنة الصارمة === هي الممارسة القياسية المعاصرة في جميع مشاريع الويب الاحترافية.'
          }
        ],
        questions: [
          {
            id: 'q-js-2-1',
            text: 'ما ناتج التعبير: (5 === "5") في لغة JavaScript؟',
            options: [
              'true',
              'false',
              'undefined',
              'NaN'
            ],
          }
        ],
        cumulativeQuestions: [
          {
            id: 'cum-js-2-1',
            text: 'أسئلة تراكمية (الموضوعات 1–2): ما هي نتيجة: let x = 5; if(x > 2 && x < 10) console.log("نعم");؟',
            options: [
              'نعم',
              'لا شيء',
              'خطأ نحوي',
              'false'
            ],
          }
        ]
      },
      {
        id: 'js-top-3',
        languageId: 'javascript',
        topicNumber: 3,
        title: 'الدوال السهمية ودوال رد النداء (Arrow Functions)',
        titleAr: 'الدوال السهمية (Arrow Functions)',
        description: 'بناء الدوال بالصيغة السهمية الحديثة () => {}، المعاملات، الإرجاع الضمني، واستخدام الدوال كوسائط.',
        durationMinutes: 50,
        videoUrl: '',
        videoDuration: '',
        pdfUrl: '',
        pdfTitle: '',
        pdfPages: 0,
        order: 3,
        codeSnippet: `// دالة عادية
function multiplyOld(x, y) {
    return x * y;
}

// دالة سهمية حديثة مع إرجاع ضمني
const multiply = (x, y) => x * y;

const calculateDiscount = (total, discountPercent = 10) => {
    const discountAmount = total * (discountPercent / 100);
    return total - discountAmount;
};

console.log("حاصل الضرب:", multiply(6, 7));
console.log("السعر بعد الخصم:", calculateDiscount(200, 15));`,
        codeLanguage: 'javascript',
        contentSections: [
          {
            id: 'sec-js-3-1',
            title: '1. ميزة الدوال السهمية (Arrow Functions)',
            body: 'تمنح الدوال السهمية صياغة موجزة ونظيفة لكتابة الدوال، وتُستخدم بكثرة مع دوال معالجة المصفوفات مثل map و filter.',
            tip: 'إذا كانت الدالة السهمية تتكون من تعبير واحد فقط في سسطر، يمكنك حذف الأقواس المعقوفة وكلمة return ليتم الإرجاع ضمنياً.'
          }
        ],
        questions: [
          {
            id: 'q-js-3-1',
            text: 'أي من الصيغ التالية تمثل دالة سهمية صحيحة تستقبل رقماً وتُرجع مربعه؟',
            options: [
              'const sq = (x) => x * x;',
              'const sq = function(x) => x * x;',
              'const sq = x -> x * x;',
              'function sq(x) => x * x;'
            ],
          }
        ],
        cumulativeQuestions: [
          {
            id: 'cum-js-3-1',
            text: 'أسئلة تراكمية (الموضوعات 1–3): دالة سهمية تفحص هل الطالب ناجح: const isPass = score => score >= 50;. ما ناتج isPass(45)؟',
            options: [
              'false',
              'true',
              'null',
              'undefined'
            ],
          }
        ]
      }
    ]
  };
