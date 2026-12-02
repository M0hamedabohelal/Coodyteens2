export interface PricingItem {
  id: string;
  gradeId?: string;
  category: 'theoretical' | 'practical';
  name: string;
  shortName: string;
  description: string;
  price: number;
  badge?: string;
  lessonsCount?: number;
  semesterId?: 'sem-1' | 'sem-2';
}

export interface FullTermPlan {
  id: string;
  name: string;
  price: number;
  originalPrice: number;
  discountPercentage: string;
  badge: string;
  description: string;
  unitIds?: string[];
}

export interface GradePricing {
  gradeId: string;
  gradeName: string;
  badge: string;
  hasTerms: boolean;
  perUnitPrice: number;
  fullTermPlan: FullTermPlan;
  term1Plan?: FullTermPlan;
  term2Plan?: FullTermPlan;
  individualItems: PricingItem[];
}

export interface LanguageTrackPricing {
  id: string;
  languageId: string;
  name: string;
  shortName: string;
  description: string;
  price: number;
  badge: string;
  topicsCount: number;
}

export interface ProgrammingBundlePlan {
  id: string;
  name: string;
  price: number;
  originalPrice: number;
  discountPercentage: string;
  badge: string;
  description: string;
  trackIds: string[];
}

export interface ProgrammingPricing {
  bundlePlan: ProgrammingBundlePlan;
  tracks: LanguageTrackPricing[];
}

/**
 * 1. اشتراكات المنهج الدراسي الثانوي (مفصولة تماماً عن اللغات)
 * - الصف الأول الثانوي: له ترمين ولكل ترم وحداته المحددة.
 * - الصف الثاني الثانوي: على بعضه وبالوحدات المباشرة فقط.
 */
export const GRADE_PRICING: Record<string, GradePricing> = {
  'grade-1': {
    gradeId: 'grade-1',
    gradeName: 'الصف الأول الثانوي',
    badge: 'أولى ثانوي',
    hasTerms: true,
    perUnitPrice: 65,
    // باقة الترم الأول (الوحدتان 1 و 2)
    term1Plan: {
      id: 'g1-term-1',
      name: 'باقة الترم الأول (الوحدتان 1 و 2)',
      price: 110,
      originalPrice: 130, // 65 * 2 = 130
      discountPercentage: '15%',
      badge: 'الترم الأول • وفر 15%',
      description: 'وصول كامل لشروحات وملخصات واختبارات وحدات الفصل الدراسي الأول (الوحدة 1 و 2) والامتحانات التراكمية بعد كل وحدة.',
      unitIds: ['g1-unit-1', 'g1-unit-2'],
    },
    // باقة الترم الثاني (الوحدتان 3 و 4)
    term2Plan: {
      id: 'g1-term-2',
      name: 'باقة الترم الثاني (الوحدتان 3 و 4)',
      price: 110,
      originalPrice: 130, // 65 * 2 = 130
      discountPercentage: '15%',
      badge: 'الترم الثاني • وفر 15%',
      description: 'وصول كامل لشروحات وملخصات واختبارات وحدات الفصل الدراسي الثاني (الوحدة 3 و 4) والامتحانات التراكمية بعد كل وحدة.',
      unitIds: ['g1-unit-3', 'g1-unit-4'],
    },
    // باقة العام كاملاً (الترمين معاً)
    fullTermPlan: {
      id: 'term-full-grade-1',
      name: 'باقة العام كاملاً (الترمين معاً)',
      price: 200,
      originalPrice: 260, // 65 * 4 = 260 (النظري فقط)
      discountPercentage: '23%',
      badge: 'الأكثر توفيراً للعام كاملاً • وفر 23%',
      description: 'وصول شامل وغير محدود لكافة وحدات الصف الأول الثانوي الأربع (الترم الأول والترم الثاني) وبنك الأسئلة والامتحانات التراكمية للمنهج النظري.',
      unitIds: ['g1-unit-1', 'g1-unit-2', 'g1-unit-3', 'g1-unit-4'],
    },
    individualItems: [
      {
        id: 'g1-unit-1',
        gradeId: 'grade-1',
        category: 'theoretical',
        semesterId: 'sem-1',
        name: 'الوحدة الأولى: مدخل لتكنولوجيا المعلومات ونظم التشغيل والبرمجيات الحرة',
        shortName: 'الوحدة 1: نظم التشغيل والبرمجيات الحرة (ترم 1)',
        description: 'شروحات نظم التشغيل، البرمجيات مفتوحة المصدر، الحوسبة السحابية، وكتيب المفاهيم وكويزات الدروس.',
        price: 65,
        badge: 'منهج نظري • ترم أول',
        lessonsCount: 4,
      },
      {
        id: 'g1-unit-2',
        gradeId: 'grade-1',
        category: 'theoretical',
        semesterId: 'sem-1',
        name: 'الوحدة الثانية: التفكير الخوارزمي وأساسيات حل المشكلات البرمجية',
        shortName: 'الوحدة 2: الخوارزميات وخرائط التدفق (ترم 1)',
        description: 'مراحل حل المشكلات، رسم وتتبع خرائط التدفق البسيطة والمتفرعة والتكرارية، واختبار شامل.',
        price: 65,
        badge: 'منهج نظري • ترم أول',
        lessonsCount: 4,
      },
      {
        id: 'g1-unit-3',
        gradeId: 'grade-1',
        category: 'theoretical',
        semesterId: 'sem-2',
        name: 'الوحدة الثالثة: تصميم وتطوير صفحات الويب التفاعلية بلغة HTML',
        shortName: 'الوحدة 3: تصميم صفحات الويب HTML (ترم 2)',
        description: 'وسوم HTML، تنسيق النصوص، إدراج الصور والوسائط والروابط، وتصميم استمارات ونماذج البيانات Forms.',
        price: 65,
        badge: 'منهج نظري • ترم ثانٍ',
        lessonsCount: 4,
      },
      {
        id: 'g1-unit-4',
        gradeId: 'grade-1',
        category: 'theoretical',
        semesterId: 'sem-2',
        name: 'الوحدة الرابعة: الأمن الرقمي والأخلاقيات السيبرانية ومستقبل التكنولوجيا',
        shortName: 'الوحدة 4: الأمن الرقمي والأخلاقيات (ترم 2)',
        description: 'مفاهيم الأمان السيبراني، مكافحة التصيد، الملكية الفكرية، وأدوات الذكاء الاصطناعي في التعليم.',
        price: 65,
        badge: 'منهج نظري • ترم ثانٍ',
        lessonsCount: 4,
      },
    ],
  },

  'grade-2': {
    gradeId: 'grade-2',
    gradeName: 'الصف الثاني الثانوي',
    badge: 'تانية ثانوي',
    hasTerms: false, // "علي بعضه وبالوحدات فقط"
    perUnitPrice: 75,
    fullTermPlan: {
      id: 'term-full',
      name: 'باقة منهج الصف الثاني كاملاً',
      price: 240,
      originalPrice: 300, // 75 * 4 = 300 (النظري فقط)
      discountPercentage: '20%',
      badge: 'المنهج كاملاً بالوحدات • وفر 20%',
      description: 'وصول شامل لكافة وحدات الصف الثاني الثانوي الأربع ونماذج الامتحانات التراكمية، للمنهج النظري كاملاً على بعضه.',
      unitIds: ['unit-1', 'unit-2', 'unit-3', 'unit-4'],
    },
    individualItems: [
      {
        id: 'unit-1',
        gradeId: 'grade-2',
        category: 'theoretical',
        name: 'الوحدة الأولى: أساسيات نظم المعلومات وتكنولوجيا الاتصالات',
        shortName: 'الوحدة 1: نظم المعلومات',
        description: 'شروحات نواتج التعلم الوزارية، ملخص كتيب المفاهيم PDF، وكويزات الدروس واختبار شامل.',
        price: 75,
        badge: 'منهج نظري',
        lessonsCount: 4,
      },
      {
        id: 'unit-2',
        gradeId: 'grade-2',
        category: 'theoretical',
        name: 'الوحدة الثانية: التفكير الحاسوبي والخوارزميات (Flowcharts & Pseudocode)',
        shortName: 'الوحدة 2: الخوارزميات والتدفق',
        description: 'خرائط التدفق والرموز القياسية، بناء الكود الزائف، تتبع الأخطاء المنطقية، واختبار شامل.',
        price: 75,
        badge: 'منهج نظري',
        lessonsCount: 4,
      },
      {
        id: 'unit-3',
        gradeId: 'grade-2',
        category: 'theoretical',
        name: 'الوحدة الثالثة: تصميم وإدارة قواعد البيانات العلائقية (Databases)',
        shortName: 'الوحدة 3: قواعد البيانات',
        description: 'الجداول والسجلات، المفاتيح الأساسية والروابط العلائقية، استعلامات SQL، ونزاهة البيانات.',
        price: 75,
        badge: 'منهج نظري',
        lessonsCount: 4,
      },
      {
        id: 'unit-4',
        gradeId: 'grade-2',
        category: 'theoretical',
        name: 'الوحدة الرابعة: شبكات الحاسب وتطبيقات الإنترنت والذكاء الاصطناعي',
        shortName: 'الوحدة 4: الشبكات والـ AI',
        description: 'تصنيف الشبكات وبروتوكول TCP/IP، الحوسبة السحابية، وتطبيقات الذكاء الاصطناعي والمسؤولية الأخلاقية.',
        price: 75,
        badge: 'منهج نظري',
        lessonsCount: 4,
      },
    ],
  },
};

/**
 * 2. اشتراكات تعليم اللغات البرمجية المستقلة (منفصلة تماماً عن اشتراكات المنهج الثانوي)
 */
export const PROGRAMMING_PRICING: ProgrammingPricing = {
  bundlePlan: {
    id: 'prog-bundle-all',
    name: 'الباقة البرمجية الشاملة (كافة لغات البرمجة)',
    price: 220,
    originalPrice: 395, // 120 + 100 + 95 + 80 = 395
    discountPercentage: '44%',
    badge: 'الباقة البرمجية الشاملة • وفر 44%',
    description: 'اشتراك شامل مستقل يتيح الوصول غير المحدود لكافة مسارات تعليم البرمجة (Python, JavaScript, HTML, Scratch) والمعامل البرمجية التفاعلية ومحررات الأكواد.',
    trackIds: ['track-python', 'track-javascript', 'track-html', 'track-scratch'],
  },
  tracks: [
    {
      id: 'track-python',
      languageId: 'python',
      name: 'المسار العملي: لغة Python التفاعلية (مع محرر الأكواد الحي)',
      shortName: 'مسار لغة Python العملي',
      description: '5 موضوعات برمجية تفاعلية، محرر كود Python متكامل في المتصفح، وتمارين تطبيقية فورية التصحيح.',
      price: 120,
      badge: 'برمجة عملية + محرر كود',
      topicsCount: 5,
    },
    {
      id: 'track-javascript',
      languageId: 'javascript',
      name: 'المسار العملي: لغة JavaScript وتطوير الويب التفاعلي',
      shortName: 'مسار لغة JavaScript للويب',
      description: 'أساسيات JavaScript الحديثة (ES6)، الدوال السهمية، التعامل مع عناصر صفحة الويب ومحرر الأكواد.',
      price: 100,
      badge: 'برمجة عملية + ويب',
      topicsCount: 3,
    },
    {
      id: 'track-html',
      languageId: 'html',
      name: 'المسار العملي: بناء وتطوير صفحات الويب التفاعلية HTML',
      shortName: 'مسار تطوير الويب HTML',
      description: 'محرر ويب مدمج داخل المتصفح، كتابة الأكواد ومعاينة الصفحة فورياً مع تصحيح ذكي للأخطاء.',
      price: 95,
      badge: 'برمجة عملية + محرر ويب',
      topicsCount: 4,
    },
    {
      id: 'track-scratch',
      languageId: 'scratch',
      name: 'المسار العملي: الخوارزميات والبرمجة التفاعلية بالبلوكات',
      shortName: 'مسار البرمجة التفاعلية Scratch',
      description: 'تمارين عملية مرئية، بناء المنطق البرمجي، التحكم في الشخصيات والحركات بدون أخطاء كتابية.',
      price: 80,
      badge: 'برمجة عملية + محاكاة',
      topicsCount: 4,
    },
  ],
};

// Convert programming tracks into PricingItem format for unified item catalog
export const PROGRAMMING_PRICING_ITEMS: PricingItem[] = PROGRAMMING_PRICING.tracks.map(t => ({
  id: t.id,
  category: 'practical',
  name: t.name,
  shortName: t.shortName,
  description: t.description,
  price: t.price,
  badge: t.badge,
  lessonsCount: t.topicsCount,
}));

export const getPricingForGrade = (gradeId: string = 'grade-2'): GradePricing => {
  return GRADE_PRICING[gradeId] || GRADE_PRICING['grade-2'];
};

// Flattened list across all grades + programming tracks for global lookups
export const ALL_PRICING_ITEMS: PricingItem[] = [
  ...Object.values(GRADE_PRICING).flatMap(g => g.individualItems),
  ...PROGRAMMING_PRICING_ITEMS,
];

// Backward compatibility defaults
export const INDIVIDUAL_ITEMS: PricingItem[] = GRADE_PRICING['grade-2'].individualItems;

export const getItemById = (id: string, gradeId?: string): PricingItem => {
  if (gradeId && GRADE_PRICING[gradeId]) {
    const item = GRADE_PRICING[gradeId].individualItems.find(i => i.id === id);
    if (item) return item;
  }
  const match = ALL_PRICING_ITEMS.find(item => item.id === id);
  return match || INDIVIDUAL_ITEMS[0];
};
