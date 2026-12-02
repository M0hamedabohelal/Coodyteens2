# خطة الترحيل إلى Next.js وإعادة التصميم الجذري
## منصة CodeWay / منصة المتفوق

> **نوع الملف:** خطة تنفيذ شاملة (Framework Migration + Visual Rebuild)  
> **الإصدار:** 1.0  
> **التاريخ:** 18 نوفمبر 2026  
> **المراجع:** `PLAN.md` + `FIX-PLAN.md` + `REACT19-STRUCTURE-PLAN.md` + فحص الكود الحالي  
> **الهدف:** الانتقال إلى Next.js 16 مع هوية بصرية جديدة بالكامل، وصفحة بداية تفاعلية 3D تشرح المنصة من النظرة الأولى، وإعادة تصميم كل الصفحات.

---

## 0. الملخص التنفيذي

### 0.1 القرارات الحاسمة

| البند | القرار |
|---|---|
| الإطار | **Next.js 16.4.6** — App Router |
| React | **19.3.1** (يبقى كما هو) |
| النشر | **Node runtime** (Vercel أو Docker) — وليس `output: 'export'` |
| التصميم | هوية جديدة: **«نيل مودرن»** — رملي دافئ + أخضر نيلي + طيني |
| صفحة البداية | Hero بمشهد 3D **«مسار التعلّم»** + نسخة ثابتة للطوارئ |
| 3D | `three@0.187.0` + `@react-three/fiber@9.8.2` + `@react-three/drei@10.7.9` |
| الخطوط | Alexandria (عناوين) + IBM Plex Sans Arabic (نصوص) + JetBrains Mono (كود) |
| Tailwind | **3.4.17** يبقى (لا ترقية إلى 4 أثناء المشروع) |
| المصادقة | تبقى وهمية الآن خلف `AuthPort`، وتُستبدل بـ Supabase في `FIX-PLAN` T1 |
| المدة | **8–9 أسابيع** لمطور واحد، أو **5–6 أسابيع** لمطورين |
| شرط الإطلاق | لا إطلاق للطلاب قبل إغلاق P0 في `FIX-PLAN` (المصادقة والدفع والمحتوى) |

### 0.2 لماذا هذا الترتيب؟

1. **Next أولًا، ثم التصميم فوقه:** إعادة التصميم أثناء بناء المسارات تمنع إعادة العمل مرتين.
2. **نظام تصميم قبل الصفحات:** 15 مكوّنًا أساسيًا يكفي لبناء كل الصفحات بلا تضارب.
3. **3D مبكرًا:** أخطر بند أداءً وتجربةً؛ يُختبر في الأسبوع الثاني لا في النهاية.
4. **لا خلط مع Supabase:** الترحيل يحافظ على سلوك المصادقة الحالي خلف واجهة `AuthPort`، ثم يستبدلها `FIX-PLAN` T1 دون لمس الواجهات.

### 0.3 ما لا تفعله هذه الخطة

- لا تصلح المصادقة الوهمية ولا الدفع الوهمي — هذا عمل `FIX-PLAN`.
- لا تضيف محتوى تعليميًا حقيقيًا — هذا عمل `T4`.
- لا تطلق المنصة للطلاب. النتيجة بعد هذه الخطة: **منتج مكتمل التصميم والتقنية، لكنه غير آمن للإطلاق** حتى تُغلق مراحل `FIX-PLAN` الحرجة.

---

## 1. تقييم الوضع الحالي (Baseline)

### 1.1 ما تم إنجازه بالفعل

| البند | الحالة |
|---|---|
| React | ✅ 19.3.1 |
| React DOM | ✅ 19.3.1 |
| `@types/react` | ✅ 19.3.0 |
| الهيكلة | ✅ `app / features / shared` مطبقة فعليًا |
| Alias `@/` | ✅ يعمل |
| `vite-env.d.ts` | ✅ موجود |
| اختبارات | ✅ 17 اختبارًا تمر |
| البناء | ✅ ناجح (2181 module في 14.12s) |

### 1.2 أرقام خط الأساس

| المؤشر | القيمة |
|---|---|
| ملفات `src` | 100 ملف |
| إجمالي JS | 625.77 kB / **155.75 kB gzip** |
| CSS | 87.07 kB / **13.63 kB gzip** |
| `onNavigate` | 177 مرجعًا |
| `localStorage` | 55 مرجعًا |
| `sessionStorage` | 18 مرجعًا |
| `window.*` | 28 مرجعًا |
| `useEffect` | 42 مرجعًا |
| `'use client'` | 0 |
| Router | Hash routing يدوي — 18 مسارًا |
| خطوط | Cairo + JetBrains Mono من Google CDN |

### 1.3 ما يمنع الانتقال المباشر

| العائق | الأثر | الحل |
|---|---|---|
| `src/app` هو مجلد التطبيق الحالي | يتعارض مع App Router | إعادة تسميته إلى `src/shell` |
| Hash routing | لا SSR ولا SEO ولا metadata | تحويل إلى مسارات فعلية |
| `localStorage` في تهيئة الحالة | Hydration mismatch | `useEffect` + بوابة تحميل |
| 177 `onNavigate` | كل تنقل يجب أن يتحول | `<Link>` + `useRouter` |
| 625 kB في chunk واحد | تحميل أولي ثقيل | تقسيم تلقائي عبر Next |
| لا `'use client'` | كل المكونات ستُعامل كخادم | تحديد الحدود بدقة |

> **ملاحظة:** ترقية React 19 والهيكلة لم تضِع؛ كل `features` و`shared` ستنتقل كما هي تقريبًا.

---

## 2. القرارات المعمارية (ADR)

| # | القرار | البديل المرفوض | السبب |
|---|---|---|---|
| A1 | **App Router + Node runtime** | `output: 'export'` | نحتاج Metadata وSSR وحماية خادم لاحقًا؛ التصدير الثابت يلغيها |
| A2 | **Tailwind 3.4.17** | Tailwind 4 | تقليل المتغيرات أثناء الترحيل؛ الترقية لاحقًا منفصلة |
| A3 | **نظام تصميم مخصص** | shadcn/ui | هوية مختلفة فعليًا، وحزمة أصغر، وتحكم كامل |
| A4 | **3D بالأشكال الأولية** | نماذج GLB / HDR | لا أصول خارجية، حجم أصغر، ألوان متناسقة، تحميل أسرع |
| A5 | **Vitest يبقى + Playwright يُضاف** | إزالة Vitest | اختبارات المنطق الحالية تعمل؛ Playwright للرحلات واللقطات |
| A6 | **لا Framer Motion** | مكتبة حركة كاملة | حركات CSS كافية؛ 3D هو العنصر الحركي الوحيد |
| A7 | **`src/app` → `src/shell`** | إبقاء الاسم | Next يحجز `src/app` للمسارات |
| A8 | **`AuthPort` واجهة مجردة** | ربط Supabase مباشرة الآن | يمنع إعادة كتابة الواجهات مرتين |
| A9 | **صفحات عامة Server + تطبيق Client** | كل شيء Client | SEO وسرعة للزوار، ومرونة للتطبيق المحمي |
| A10 | **PR لكل مرحلة** | PR واحد ضخم | مراجعة وتراجع ممكنان |

---

## 3. الهوية البصرية الجديدة — «نيل مودرن»

### 3.1 الفكرة

> **ورق دافئ، حبر داكن، أخضر النيل، ولمسة طينية.**  
> هدوء أكاديمي، مساحة بيضاء واسعة، وتايبوغرافي عربي كبير — بلا توهجات نيون ولا تدرجات صاخبة.

الكلمات المفتاحية: **هدوء، وضوح، دفء، ثقة، تركيز.**

هوية مستوحاة من مصر دون رموز مباشرة (لا أهرامات ولا فراعنة)؛ فقط ألوان الأرض والنيل والطين.

### 3.2 لماذا هي «مختلفة جذريًا»؟

| الحالي | الجديد |
|---|---|
| Indigo `#4F46E5` + Cyan `#06B6D4` | أخضر نيلي `#0E5E4E` + طيني `#C96442` |
| خلفية `#F8FAFC` باردة | خلفية رملية `#FAF6EF` دافئة |
| توهجات Blur + Gradient Text | أسطح مسطحة، حدود رقيقة، ظلال ناعمة |
| Grid تقني + Glassmorphism | ورق نظيف + مساحات تنفّس |
| 5 أزرار CTA متنافسة | CTA أساسي واحد + ثانوي واحد |
| Terminal وBento مزدحمان | مشهد 3D واحد + محتوى هادئ |
| Cairo | Alexandria + IBM Plex Sans Arabic |

### 3.3 لوحة الألوان

#### الوضع النهاري

| Token | Hex | الاستخدام |
|---|---|---|
| `bg` | `#FAF6EF` | خلفية الصفحة |
| `bg-alt` | `#F3ECE0` | أقسام متبادلة |
| `surface` | `#FFFFFF` | البطاقات |
| `ink` | `#17211D` | النص الأساسي |
| `ink-muted` | `#5F6B64` | النص الثانوي |
| `line` | `#E5DED2` | الحدود والفواصل |
| `primary` | `#0E5E4E` | الأخضر النيلي — الأزرار والروابط |
| `primary-hover` | `#0B4C3F` | Hover |
| `primary-soft` | `#DDECE5` | خلفيات خفيفة |
| `accent` | `#C96442` | الطيني — لمسات وتنبيهات |
| `accent-soft` | `#F7E3D9` | خلفيات الطيني |
| `gold` | `#C98F2B` | النجاح والتميّز |
| `danger` | `#B4443A` | الأخطاء |
| `success` | `#2F7D5C` | التأكيد |

#### الوضع الليلي

| Token | Hex |
|---|---|
| `bg` | `#0B1411` |
| `bg-alt` | `#101C17` |
| `surface` | `#14211C` |
| `ink` | `#F2ECE1` |
| `ink-muted` | `#A7B3AC` |
| `line` | `#24352D` |
| `primary` | `#5BB9A0` |
| `primary-soft` | `#12352B` |
| `accent` | `#E08A6A` |

#### قواعد التباين

- `ink` على `bg` → أكثر من 12:1 ✅
- أبيض على `primary` → أكثر من 7:1 ✅
- `accent` على `bg` → ≈ 3.4:1 ⚠️ **للنصوص الكبيرة والأيقونات فقط**
- أزرار الطيني تستخدم نصًا داكنًا `ink`، أو `accent-700 #9A4A31` للأبيض
- ممنوع نص رمادي فاتح على خلفية رملية

### 3.4 التايبوغرافي

| الاستخدام | الخط | الأوزان | المقاس |
|---|---|---|---|
| العناوين | **Alexandria** | 600 / 700 | `clamp(2.25rem, 4.5vw, 3.75rem)` |
| النصوص | **IBM Plex Sans Arabic** | 400 / 500 / 600 | 16–18px / line-height 1.8 |
| الأكواد | **JetBrains Mono** | 400 / 500 | 13–14px / line-height 1.7 |
| الأرقام والبيانات | Alexandria | 600 | 24–40px |

**مقاييس:**
- `display`: 56–60px / 1.15
- `h1`: 40–48px / 1.2
- `h2`: 32–36px / 1.25
- `h3`: 22–24px / 1.35
- `body`: 16–17px / 1.8
- `small`: 14px / 1.6
- `caption`: 12px / 1.5

**قواعد:**
- لا يزيد عرض فقرة القراءة عن **68ch**.
- الأرقام لاتينية (`1,240`) والنصوص عربية.
- لا استخدام `font-black` (900) — أقصى وزن 700.
- لا `uppercase` (لا معنى له في العربية)؛ نستخدم تسميات صغيرة بوزن 600.

### 3.5 المسافات والشكل

| البند | القيمة |
|---|---|
| حاوية المحتوى | 1200px |
| حاوية القراءة | 720px |
| حاوية عريضة | 1360px |
| مسافة القسم | 96px مكتبي / 64px موبايل |
| شبكة | 12 عمودًا، Gap 24px |
| نصف قطر الحقل | 10px |
| نصف قطر الزر | 14px |
| نصف قطر البطاقة | 24px |
| الحدود | 1px `line` |
| الظل 1 | `0 1px 2px rgba(23,33,29,.04), 0 8px 24px -12px rgba(23,33,29,.12)` |
| الظل 2 | `0 2px 4px rgba(23,33,29,.05), 0 24px 48px -24px rgba(23,33,29,.18)` |

**ممنوع:** ظلال ملوّنة، حدود سميكة، زوايا 40px+، Blur خلف كل شيء.

### 3.6 الحركة

| النوع | المدة | المنحنى |
|---|---|---|
| Hover / Focus | 180ms | `cubic-bezier(.2,.7,.3,1)` |
| دخول عنصر | 260ms | نفسه |
| فتح نافذة | 220ms | نفسه |
| 3D | مستمر ببطء | `delta`-based |

- لا حركة لا نهائية إلا مشهد 3D.
- `prefers-reduced-motion` يوقف كل الحركة ويعرض صورة ثابتة.
- لا حركات على `width/height` — فقط `transform/opacity`.

### 3.7 لغة المكونات

| المكوّن | الشكل | الحالات |
|---|---|---|
| **Button** | 44–52px، radius 14، وزن 600 | primary / secondary / ghost / danger / loading / disabled |
| **Input** | 48–52px، radius 10، label فوقه | default / focus / error / disabled |
| **Select** | مثل Input مع سهم | default / open / error |
| **Card** | سطح أبيض، حد 1px، radius 24، padding 24 | static / interactive / selected |
| **Badge** | Pill، 12px، خلفية soft | neutral / primary / accent / success / danger |
| **Tabs** | خط سفلي 2px، لا صناديق | active / hover / disabled |
| **Modal** | Desktop مركز، Mobile Bottom Sheet | open / closing |
| **Table** | رأس ثابت، صفوف 56px، Hover رملي | empty / loading / error |
| **Progress** | شريط 8px أو حلقة | 0–100 |
| **Skeleton** | رملي متدرج، لا وميض حاد | — |
| **EmptyState** | أيقونة خطية + عنوان + إجراء | — |
| **Toast** | أسفل الوسط، 4 ثوانٍ | success / error / info |
| **Tooltip** | داكن، 12px | — |
| **Avatar** | دائري 40px، حدود | image / initials |
| **Switch** | 44×24 | on / off / disabled |
| **Accordion** | حد سفلي، سهم | open / closed |

### 3.8 الوضع الليلي

- خلفية **فحمية دافئة** لا سوداء.
- نفس الترتيب البصري، لا ألوان جديدة.
- زر ثلاثي: `فاتح / داكن / النظام`.
- سكربت قبل الرسم يمنع الوميض، مع `suppressHydrationWarning` على `<html>`.

### 3.9 العنصر المميز: «خيط المسار»

خط رفيع **2px** بلون طيني يمر بين أقسام صفحة البداية، مربوط بأرقام صغيرة `01 / 02 / 03`.  
- يرمز لمسار التعلّم.
- يُنفذ بـ SVG بسيط، لا صور.
- يختفي على الموبايل لتقليل الفوضى.

### 3.10 ما نحذفه نهائيًا

- `bg-tech-grid` وكل التوهجات.
- `bg-gradient-to-r ... bg-clip-text`.
- `animate-glow-pulse` و`animate-float` العشوائية.
- الألوان `indigo-*` و`cyan-*` و`purple-*` و`brand-*` القديمة.
- الشريط العلوي المزدحم والشارات العائمة.
- عبارات التسويق غير المثبتة («+15,000 طالب»).

**فحص الإغلاق:**
```powershell
Get-ChildItem .\src -Recurse -Include *.tsx,*.ts |
  Select-String -Pattern 'indigo-|cyan-|purple-|brand-|from-.*to-'
```
يجب أن تكون النتيجة **0** في ملفات الواجهة.

---

## 4. صفحة البداية ومشهد 3D

### 4.1 الهدف

أن يفهم الزائر **خلال 5 ثوانٍ**:
1. هذه منصة تعليمية للثانوية.
2. فيها شرح + تطبيق عملي + متابعة تقدم.
3. يستطيع البدء فورًا.

### 4.2 تسلسل الصفحة

| # | القسم | المحتوى | ملاحظة |
|---|---|---|---|
| 1 | Navbar | شعار، المنهج، المسار العملي، الأسعار، دخول | يتحول لخلفية صلبة عند التمرير |
| 2 | Hero | عنوان + وصف + زرّان + مشهد 3D | أهم شاشة في الموقع |
| 3 | الخطوات | 01 افهم — 02 طبّق — 03 تقدّم | مرتبطة بخيط المسار |
| 4 | المساران | نظري / عملي | بطاقتان كبيرتان |
| 5 | المزايا | 4 عناصر بأيقونات خطية | بلا تدرجات |
| 6 | الأسعار | بطاقتان مختصرتان | رابط للصفحة الكاملة |
| 7 | الأسئلة | 6 أسئلة Accordion | يقلل القلق |
| 8 | CTA نهائي | خلفية نيلية + زر واحد | بلا 3D |
| 9 | Footer | 4 أعمدة | بسيط |

### 4.3 Hero

**الشبكة:** 12 عمودًا — النص 5، المشهد 7.  
**الارتفاع:** `min-height: 640px` مكتبي / 520 موبايل.  
**المحاذاة:** يمين (RTL)، والمشهد يسار البصري.

**النص:**
- Eyebrow: `منصة الثانوية العامة — شرح، تدريب، متابعة`
- H1: **«من الفهم إلى التفوق… خطوة واحدة كل يوم.»**
- الوصف: «منهج منظّم، شرح مبسّط، تدريب عملي بالكود، واختبارات تقيس تقدمك بصدق — في مكان واحد.»
- CTA أساسي: **ابدأ التعلم مجانًا**
- CTA ثانوي: **استعرض المنهج**
- سطر ثقة: `منهج الثانوية` • `متابعة تقدم حقيقية` • `محرر كود داخل المتصفح`

**قواعد:**
- زر أساسي واحد فقط باللون النيلي.
- لا شارات عائمة فوق المشهد.
- لا فيديو خلفية.
- لا إحصائيات وهمية.

### 4.4 مفهوم المشهد: «مسار التعلّم»

ثلاث **جزر عائمة** تصعد في قوس واحد، تروي رحلة الطالب:

| الجزيرة | الرمز | اللون | التسمية |
|---|---|---|---|
| 1 | كتاب مفتوح | رملي + طيني | **افهم** |
| 2 | قوسان `< >` | أخضر نيلي | **طبّق** |
| 3 | علم / نجمة | ذهبي | **تقدّم** |

- مسار مضيء يربط الجزر، ونقاط صغيرة تتحرك عليه.
- علامة صغيرة عند البداية: **«أنت هنا»**.
- الجزر تطفو ببطء (Float خفيف).
- عند Hover: ترتفع الجزيرة 0.1 وحدة وتضيء تسميتها.
- عند النقر: تمرير إلى القسم المناسب:
  - افهم → قسم الخطوات.
  - طبّق → قسم المسار العملي.
  - تقدّم → قسم المزايا/الأسعار.

**لماذا هذا التصميم؟** لا يحتاج شرحًا: كتاب → كود → إنجاز. يفهمه الطالب من النظرة الأولى.

### 4.5 المواصفات التقنية

#### الاعتماديات

```powershell
npm.cmd install three@0.187.0 @react-three/fiber@9.8.2 @react-three/drei@10.7.9
npm.cmd install -D @types/three@0.187.0
```

#### شجرة الملفات

```text
src/features/marketing/components/hero/
├─ HeroSection.tsx          ← Server Component: النص + الحاوية
├─ HeroScene.tsx            ← Client: تحميل ديناميكي + Poster
├─ LearningPathScene.tsx    ← Client: Canvas والمشهد
├─ islands/
│  ├─ BookIsland.tsx
│  ├─ CodeIsland.tsx
│  └─ ProgressIsland.tsx
├─ PathCurve.tsx
├─ SceneLabels.tsx
└─ scene.config.ts          ← الألوان والمواضع
```

#### إعداد Canvas

```tsx
<Canvas
  dpr={[1, 1.75]}
  gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
  camera={{ position: [6, 4.5, 8], fov: 38 }}
  frameloop="always"
>
  <ambientLight intensity={0.65} />
  <directionalLight position={[4, 6, 3]} intensity={1.2} />
  <directionalLight position={[-4, 2, -3]} intensity={0.35} color="#F3D9C8" />
  <LearningPath />
</Canvas>
```

#### الأشكال

- الجزر: `RoundedBox` أو أسطوانة مسطحة — 3 مجسمات فقط.
- الكتاب: صندوقان + كعب.
- الكود: قوسان مصنوعان من `BoxGeometry` أو `Shape` بسيط.
- العلم: عمود + مثلث/مستطيل.
- المسار: `CatmullRomCurve3` + `TubeGeometry`.
- الظلال: دوائر داكنة شفافة أسفل الجزر (Blob Shadows) — لا `ContactShadows` متجدد.
- لا `Environment` HDR، لا `Text3D` عربي، لا GLB.

#### الحركة والتفاعل

- دوران المجموعة: `sin(t) * 0.06` + parallax من المؤشر `±0.04`.
- النقاط على المسار: `curve.getPointAt((t + offset) % 1)`.
- إيقاف الرسم عند خروج المشهد من الشاشة (`IntersectionObserver` + `frameloop="demand"`).
- إيقاف عند `document.hidden`.
- لا `OrbitControls` — نمنع المستخدم من إفساد الزاوية.

#### الأداء

| البند | الحد |
|---|---|
| حزمة 3D (gzip) | ≤ 230 kB |
| إطارات مكتبي | 60fps |
| إطارات موبايل متوسط | ≥ 30fps |
| مهام طويلة | لا مهمة > 50ms |
| ظلال | دوائر ثابتة، لا Shadow Maps |
| DPR | 1.75 كحد أقصى |

#### التحميل والطوارئ

1. **Poster فوري:** صورة WebP للمشهد (1200×900، ≤ 100 kB) تظهر مع HTML — هي عنصر LCP.
2. **تحميل مؤجل:** Canvas يُحمَّل عند `IntersectionObserver` + `requestIdleCallback` (بحد أقصى 1.5s).
3. **Crossfade:** الصورة تختفي خلال 300ms بعد جهوز المشهد.
4. **بدائل:**
   - لا WebGL → الصورة تبقى.
   - `prefers-reduced-motion` → الصورة تبقى.
   - شاشة أقل من 768px → مشهد مبسط أو الصورة.
   - فشل تحميل الحزمة → الصورة تبقى.

```tsx
'use client';
import dynamic from 'next/dynamic';
import Image from 'next/image';

const Scene = dynamic(() => import('./LearningPathScene'), { ssr: false });

export function HeroScene() {
  const [show3D, setShow3D] = useState(false);
  // useEffect: WebGL + reduced-motion + IntersectionObserver + idle
  return (
    <div className="relative aspect-[4/3]">
      <Image src="/images/learning-path.webp" alt="مسار التعلم: افهم، طبّق، تقدّم" fill priority />
      {show3D && <Scene />}
    </div>
  );
}
```

#### الوصولية

- `Canvas` بـ `aria-hidden="true"`.
- التسميات الثلاث أزرار DOM حقيقية داخل `Html` من Drei، قابلة للتركيز وEnter.
- نص بديل مخفي بصريًا: «مسار التعلم يبدأ بالفهم، ثم التطبيق، ثم التقدم».
- لا معلومات وحيدة داخل WebGL.

### 4.6 ميزانية الـ LCP

| العنصر | الحجم المستهدف |
|---|---|
| HTML + CSS + خطوط | ≤ 90 kB gzip |
| JS الصفحة العامة | ≤ 130 kB gzip |
| Poster | ≤ 100 kB |
| 3D | لا يؤثر على LCP — يُحمَّل بعد الرسم |

---

## 5. الترحيل إلى Next.js

### 5.1 مصفوفة الإصدارات

| الحزمة | الإصدار | الإجراء |
|---|---|---|
| `next` | 16.4.6 | يُضاف |
| `react` / `react-dom` | 19.3.1 | يبقى |
| `@types/react` | 19.3.0 | يبقى |
| `@types/react-dom` | 19.3.0 | يبقى |
| `typescript` | 5.6.3 | يبقى |
| `tailwindcss` | 3.4.17 | يبقى |
| `three` | 0.187.0 | يُضاف |
| `@react-three/fiber` | 9.8.2 | يُضاف |
| `@react-three/drei` | 10.7.9 | يُضاف |
| `@types/three` | 0.187.0 | يُضاف |
| `eslint` + `eslint-config-next` | 9 / 16.4.6 | يُضاف |
| `@playwright/test` | الأحدث | يُضاف |
| `@axe-core/playwright` | الأحدث | يُضاف |
| `vite` + `@vitejs/plugin-react` | — | يُحذفان بعد القبول |

> **Next 16:** يستخدم Turbopack افتراضيًا، و`params` أصبحت `Promise`، و`next lint` أُزيل — نستخدم `eslint .`.

### 5.2 الشجرة المستهدفة

```text
src/
├─ app/                          ← App Router (جديد)
│  ├─ layout.tsx                 ← Server: html/lang/dir/fonts/theme script
│  ├─ globals.css
│  ├─ not-found.tsx
│  ├─ error.tsx
│  ├─ (public)/
│  │  ├─ page.tsx                ← /
│  │  ├─ pricing/page.tsx
│  │  └─ login/page.tsx
│  └─ (app)/
│     ├─ layout.tsx              ← Server: noindex + <AppShell> (Client)
│     ├─ grades/page.tsx
│     ├─ dashboard/page.tsx
│     ├─ progress/page.tsx
│     ├─ settings/page.tsx
│     ├─ curriculum/
│     │  ├─ page.tsx
│     │  ├─ lesson/[lessonId]/page.tsx
│     │  ├─ quiz/[lessonId]/page.tsx
│     │  ├─ exam/[unitId]/page.tsx
│     │  └─ cumulative/[examId]/page.tsx
│     ├─ programming/
│     │  ├─ page.tsx
│     │  ├─ lang/[languageId]/page.tsx
│     │  ├─ topic/[topicId]/page.tsx
│     │  ├─ quiz/[topicId]/page.tsx
│     │  └─ cumulative/[topicId]/page.tsx
│     └─ admin/
│        ├─ layout.tsx
│        ├─ page.tsx
│        ├─ theoretical/page.tsx
│        ├─ practical/page.tsx
│        ├─ exams/page.tsx
│        └─ students/page.tsx
│
├─ shell/                        ← كان src/app
│  ├─ RootProviders.tsx         ← Theme + Auth (غير حاجب) في root
│  ├─ AppProviders.tsx          ← Curriculum + Progress + Notification داخل (app)
│  ├─ AppShell.tsx
│  ├─ guards.tsx
│  ├─ layouts/{Navbar,Footer,ThemeToggle,NotificationPopover}.tsx
│  └─ hooks/useHydrated.ts
│
├─ features/
│  ├─ auth/                      ← + model/authPort.ts, model/mockAuth.ts
│  ├─ onboarding/
│  ├─ dashboard/
│  ├─ curriculum/
│  ├─ quiz/
│  ├─ programming/
│  ├─ progress/
│  ├─ billing/
│  ├─ admin/
│  ├─ settings/
│  └─ marketing/                 ← جديد: Landing + Hero + Sections
│
├─ shared/
│  ├─ ui/                        ← + Input, Select, Tabs, Table, Sheet, Skeleton…
│  ├─ media/
│  ├─ icons/
│  ├─ context/
│  ├─ hooks/
│  ├─ lib/
│  ├─ config/
│  └─ types/
│
├─ assets/
└─ main.tsx                      ← يُحذف بعد القبول
```

### 5.3 خريطة المسارات

| المسار الحالي (Hash) | مسار Next | نوع العرض |
|---|---|---|
| `#/` | `/` | Server + 3D Client |
| `#/pricing` | `/pricing` | Server |
| `#/login` | `/login` | Server + Client Form |
| `#/grades` | `/grades` | Client |
| `#/dashboard` | `/dashboard` | Client |
| `#/curriculum` | `/curriculum` | Client |
| `#/curriculum/lesson/:id` | `/curriculum/lesson/[lessonId]` | Client |
| `#/curriculum/quiz/:id` | `/curriculum/quiz/[lessonId]` | Client |
| `#/curriculum/exam/:id` | `/curriculum/exam/[unitId]` | Client |
| `#/curriculum/cumulative/:id` | `/curriculum/cumulative/[examId]` | Client |
| `#/programming` | `/programming` | Client |
| `#/programming/lang/:id` | `/programming/lang/[languageId]` | Client |
| `#/programming/topic/:id` | `/programming/topic/[topicId]` | Client |
| `#/programming/quiz/:id` | `/programming/quiz/[topicId]` | Client |
| `#/programming/cumulative/:id` | `/programming/cumulative/[topicId]` | Client |
| `#/progress` | `/progress` | Client |
| `#/settings` | `/settings` | Client |
| `#/admin/*` | `/admin`, `/admin/theoretical`, `/admin/practical`, `/admin/exams`, `/admin/students` | Client |
| أي مسار غير معروف | `not-found.tsx` | Server |

### 5.4 استراتيجية العرض

| النطاق | النوع | السبب |
|---|---|---|
| `/` و`/pricing` و`/login` | Server + جزر Client | SEO وسرعة أولى |
| التطبيق كله (`(app)`) | Client | يعتمد على localStorage وسياق المستخدم |
| 3D وPyodide وConfetti | Client فقط عبر `dynamic` | لا تعمل على الخادم |
| Admin | Client + `noindex` | لا فائدة SEO |

- `(app)/layout.tsx` يصدّر `metadata = { robots: { index: false } }`.
- كل صفحات التطبيق تحت `(app)` — لا حاجة لتكرار `noindex`.

#### حدود الـ Providers

| الطبقة | Providers | لماذا |
|---|---|---|
| `app/layout.tsx` | `ThemeProvider` + `AuthProvider` **(غير حاجب)** | الصفحة العامة تُرسم فورًا؛ الجلسة تُقرأ بعد التركيب |
| `app/(app)/layout.tsx` | `CurriculumProvider` + `ProgressProvider` + `NotificationProvider` | كلها تعتمد على جلسة المستخدم |
| `app/(public)/*` | لا Providers إضافية | لا شيء ينتظر `localStorage` |
| `LoginForm` | `useAuth()` | يستخدم نفس العقد |

> **قاعدة:** `AuthProvider` لا يعيد Skeleton أبدًا. هو يعرض `isReady` فقط، والحراسة هي التي تنتظر. الصفحة العامة يجب أن تُرسم من الخادم فورًا.

### 5.5 قواعد Hydration

هذه أهم نقطة تقنية. أي خطأ هنا يعني تحذيرات وميض وشاشات مكسورة.

1. **ممنوع** قراءة `localStorage` أو `window` أثناء `useState` الأولي.
2. ابدأ الحالة بقيمة آمنة (`null` / `false`)، واقرأ داخل `useEffect`.
3. **الحمايات وحدها** تعرض Skeleton حتى `hydrated === true`؛ لا تُحجب الصفحات العامة.
4. كل Context تفاعلي يبدأ بـ `'use client'`.
5. `ThemeProvider` يقرأ `document.documentElement.classList` بعد التركيب فقط.
6. لا تستخدم `Date.now()` أو `new Date()` في render مباشر — استخدم قيمة ثابتة أو بعد التركيب.
7. `suppressHydrationWarning` على `<html>` فقط (بسبب الـ theme class).

```tsx
'use client';
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('egypt_edu_auth_user');
      setUser(raw ? JSON.parse(raw) : null);
    } finally {
      setHydrated(true);
    }
  }, []);

  const value = { user, isReady: hydrated, login, logout, ... };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
```

```tsx
'use client';
export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, isReady } = useAuth();
  const pathname = usePathname();

  if (!isReady) return <FullPageSkeleton />;
  if (!user) {
    return <RedirectToLogin next={pathname} />;
  }
  return <>{children}</>;
}
```

> **قاعدة:** أي مكوّن يحتاج `window` يُوضع خلف `useEffect` أو `dynamic(..., { ssr: false })`.

### 5.6 Params وSearch Params

**Next 16:** `params` و`searchParams` أصبحتا `Promise`.

```tsx
// Server wrapper
export default async function Page({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const { lessonId } = await params;
  return <LessonDetailPage lessonId={lessonId} />;
}
```

```tsx
// Client component
'use client';
import { useSearchParams } from 'next/navigation';

function LessonTabs() {
  const section = useSearchParams().get('section'); // pdf
  // ...
}
```

`useSearchParams` يجب أن يكون داخل `<Suspense>` وإلا يفشل البناء.

### 5.7 الإعدادات

#### `next.config.ts`

```ts
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
};

export default nextConfig;
```

#### `package.json` scripts

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint .",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "test:e2e": "playwright test"
  }
}
```

#### Tailwind

- `content: ['./src/**/*.{ts,tsx}']`
- إضافة الألوان الجديدة والخطوط عبر `var(--font-*)`.
- الإبقاء على `darkMode: 'class'`.
- حذف ألوان `brand` القديمة في نهاية N7.

#### المتغيرات

| الحالي | الجديد |
|---|---|
| `import.meta.env.DEV` | `process.env.NODE_ENV === 'development'` |
| `VITE_*` | `NEXT_PUBLIC_*` |
| — | `.env.local` + `.env.example` |

### 5.8 توافق الروابط القديمة

الـ hash لا يصل إلى الخادم، لذا نضيف سكربتًا صغيرًا في `layout.tsx`:

```js
if (location.hash.startsWith('#/')) {
  history.replaceState(null, '', location.hash.slice(1));
}
```

- يعمل قبل Hydration.
- يحافظ على `?section=pdf`.
- يمنع كسر الروابط المحفوظة.

### 5.9 ما يُحذف بعد القبول

- `vite.config.ts`
- `index.html`
- `src/main.tsx`
- `src/app/router/*` (بعد نقل الحمايات)
- `src/app/App.tsx`
- اعتماديات Vite من `package.json`

### 5.10 القبول والتراجع

- فرع: `feat/next-rebuild`
- وسم قبل البدء: `pre-next`
- لا حذف لـ Vite قبل نجاح G-N3.
- التراجع: `git checkout pre-next && npm.cmd ci`.
- النشر التجريبي على Preview URL قبل الدمج.

---

## 6. تصميم كل صفحات الموقع

### 6.1 القاعدة

> **لا صفحة تُترك بتصميمها القديم.** كل صفحة أدناه لها مواصفات، وحالات، ومكوّنات.

### 6.2 السجل الرئيسي

| # | الصفحة | المسار الجديد | نوع العمل |
|---|---|---|---|
| 1 | Landing | `/` | إعادة بناء + 3D |
| 2 | Pricing | `/pricing` | إعادة تصميم كاملة |
| 3 | Login | `/login` | إعادة تصميم + نموذج |
| 4 | 404 | `not-found.tsx` | تصميم جديد |
| 5 | اختيار الصف | `/grades` | إعادة تصميم |
| 6 | لوحة الطالب | `/dashboard` | إعادة تصميم |
| 7 | المنهج النظري | `/curriculum` | إعادة تصميم |
| 8 | تفاصيل الدرس | `/curriculum/lesson/[lessonId]` | إعادة تصميم |
| 9 | اختبار الدرس | `/curriculum/quiz/[lessonId]` | إعادة تصميم + إصلاح Hooks |
| 10 | امتحان الوحدة | `/curriculum/exam/[unitId]` | إعادة تصميم |
| 11 | الامتحان التراكمي | `/curriculum/cumulative/[examId]` | إعادة تصميم |
| 12 | المسار العملي | `/programming` | إعادة تصميم |
| 13 | صفحة اللغة | `/programming/lang/[languageId]` | إعادة تصميم |
| 14 | موضوع برمجي | `/programming/topic/[topicId]` | إعادة تصميم + عرض المحتوى |
| 15 | اختبار الموضوع | `/programming/quiz/[topicId]` | إعادة تصميم |
| 16 | تراكمي الموضوع | `/programming/cumulative/[topicId]` | إعادة تصميم |
| 17 | تقرير التقدم | `/progress` | إعادة تصميم |
| 18 | الإعدادات | `/settings` | إعادة تصميم |
| 19 | Checkout | Modal عالمي | إعادة تصميم |
| 20 | Admin Layout | `/admin` | إعادة تصميم |
| 21 | Admin Overview | `/admin` | إعادة تصميم |
| 22 | Admin Theoretical | `/admin/theoretical` | إعادة تصميم |
| 23 | Admin Practical | `/admin/practical` | إعادة تصميم |
| 24 | Admin Exams | `/admin/exams` | إعادة تصميم |
| 25 | Admin Students | `/admin/students` | إعادة تصميم |
| 26 | Navbar / Footer | كل الصفحات | إعادة بناء |
| 27 | Shared UI | — | نظام جديد |
| 28 | Video / PDF | داخل الدروس | تصميم + حالات صادقة |
| 29 | Code Playground | داخل الموضوعات | إعادة بناء |
| 30 | Quiz Engine / Result | داخل الاختبارات | إعادة بناء |

### 6.3 الصفحات العامة

#### `/` — صفحة البداية

- **التخطيط:** Hero 12 عمودًا، ثم أقسام بعرض 1200.
- **المحتوى:** كما في القسم 4.
- **الحالات:** لا حالة تحميل للصفحة (SSG/Server)؛ الـ 3D له Skeleton/Poster.
- **ملاحظة:** CTA يشير دائمًا إلى `/dashboard`؛ الحارس يعيد الزائر إلى `/login?next=/dashboard`. لا حاجة لقراءة الجلسة في صفحة البداية.

#### `/pricing` — الأسعار

- **البنية:** عنوان + مبدّل (وحدة / ترم) + بطاقتان + جدول مقارنة (8 صفوف) + FAQ + CTA.
- **البطاقات:** الوحدة، الترم الكامل (مميزة بحد نيلي لا توهج).
- **الجدول:** 3 أعمدة فقط: الميزة، الوحدة، الترم.
- **الدفع:** زر يفتح Checkout Modal.
- **الحالات:** خطة غير متاحة، مستخدم مشترك، فشل كوبون.
- **ممنوع:** «وفّر 50%» بلا رقم حقيقي، أو عدّاد وهمي.

#### `/login` — الدخول

- **التخطيط:** 5/7 — نموذج على اليمين، لوحة نيلية على اليسار.
- **النموذج:** بريد، كلمة مرور، إظهار/إخفاء، «نسيت كلمة المرور»، زر دخول، رابط إنشاء حساب.
- **اللوحة الجانبية:** جملة قصيرة + شكل هندسي بسيط (CSS/SVG)، لا 3D.
- **الأخطاء:** رسالة عامة أسفل الحقل، لا كشف بيانات.
- **الحالات:** تحميل، خطأ شبكة، بريد غير مؤكد.
- **بعد الدخول:** `next` param آمن (يبدأ بـ `/` فقط).

#### `not-found.tsx` — 404

- **المحتوى:** «404» بخط العرض، سطر «الصفحة غير موجودة»، زر «الرئيسية»، زر «المنهج».
- **التصميم:** خلفية رملية، شكل خطي بسيط، بلا Navbar ثقيل.
- **الوصول:** متاح للزائر — لا حاجز دخول.

### 6.4 اختيار الصف

#### `/grades`

- **التخطيط:** عنوان + بطاقتان كبيرتان (أولى/ثانية ثانوي).
- **كل بطاقة:** الصف، عدد الوحدات، وصف سطر واحد، حالة «متاح» أو «قريبًا».
- **التفاعل:** اختيار → حفظ في `AuthPort` → `/dashboard`.
- **الحالات:** صف بلا محتوى يظهر «قريبًا» وغير قابل للاختيار.
- **ملاحظة:** يعالج D-05 بصريًا حتى إضافة المحتوى.

### 6.5 رحلة الطالب الأساسية

#### `/dashboard` — لوحة الطالب

- **الصف الأول:** تحية + تاريخ + زر «تابع التعلم».
- **بطاقة المتابعة:** آخر درس، شريط تقدم، زر واحد.
- **3 بطاقات إحصاء:** تقدم المنهج، متوسط الدرجات، الأيام المتتالية.
- **«خطتك اليوم»:** 3 مهام (درس، اختبار، تمرين).
- **«آخر النتائج»:** 3 صفوف فقط + رابط للتقارير.
- **«المسار العملي»:** بطاقة مصغرة.
- **ممنوع:** أكثر من 6 وحدات بصرية في الشاشة الأولى.

#### `/curriculum` — المنهج النظري

- **الرأس:** عنوان + حلقة تقدم عامة + عدد الدروس المكتملة.
- **الوحدات:** Accordion — كل وحدة بطاقة، بداخلها صفوف الدروس.
- **صف الدرس:** أيقونة حالة، العنوان، المدة، شارة «اختبار»، سهم.
- **المقفل:** رمادي، `LockedNotice` عند المحاولة، لا إخفاء كامل.
- **نهاية الوحدة:** زر «امتحان الوحدة» + حالة القفل.
- **الامتحان التراكمي:** بطاقة مميزة بعد الوحدة المحددة من البيانات (D-12).
- **الحالات:** تحميل، فارغ، خطأ، مقفل.

#### `/curriculum/lesson/[lessonId]` — الدرس

- **الرأس:** Breadcrumb + عنوان + المدة + حالة الإكمال.
- **تبويبات لاصقة:** الشرح / الملخص / PDF / الاختبار.
- **المحتوى:** عمود قراءة 68ch، عناوين واضحة، فيديو 16:9، ملاحظات.
- **PDF:** عارض حقيقي أو حالة «غير متاح» صادقة — لا محاكاة.
- **التنقل:** السابق / التالي + «أكملت الدرس».
- **URL:** `?section=pdf` يفتح تبويب PDF (مع Suspense).

#### `/progress` — تقرير التقدم

- **الرأس:** حلقة تقدم كبيرة + ملخص نصي.
- **التفصيل:** أشرطة لكل مادة/لغة.
- **سجل الاختبارات:** آخر 10 نتائج، الحالة، التاريخ.
- **النشاط الأسبوعي:** 7 أعمدة CSS بسيطة.
- **نقاط القوة/الضعف:** قائمتان قصيرتان.
- **الحالات:** لا بيانات → EmptyState مع CTA.

#### `/settings` — الإعدادات

- **3 أقسام:** الملف الشخصي، المظهر، الحساب.
- **الملف:** صورة، اسم، بريد (قراءة فقط)، الصف.
- **المظهر:** فاتح / داكن / النظام.
- **الحساب:** تسجيل الخروج، حذف الحساب (لاحقًا).
- **الحالات:** حفظ، خطأ، نجاح Toast.

### 6.6 الاختبارات

#### القشرة الموحدة (Lesson / Unit / Cumulative / Programming)

- **وضع التركيز:** `QuizShell` يغطي الشاشة (`fixed inset-0`) ويخفي Navbar.
- **الرأس:** زر خروج، اسم الاختبار، مؤقت، عدّاد الأسئلة.
- **التقدم:** شريط أفقي + «3 / 20».
- **السؤال:** بطاقة واحدة كبيرة، خيارات 52px، حالات Hover/Selected/Correct/Wrong.
- **لوحة الأسئلة:** Desktop جانبية، Mobile Sheet.
- **التسليم:** Dialog تأكيد + ملخص الإجابات.
- **النتيجة:** حلقة درجة، نجاح/رسوب، مراجعة الأسئلة، CTA التالي.
- **المؤقت:** `aria-live="polite"` كل دقيقة، لا كل ثانية.
- **الإصلاحات المدمجة:** D-06 (Hooks)، D-07 (مفتاح النتيجة)، D-12 (ربط التراكمي).

#### `/curriculum/quiz/[lessonId]`

- 10–15 سؤالًا، مؤقت اختياري، محاولة واحدة أو إعادة حسب الإعداد.
- بعد النجاح: فتح الدرس التالي + تحديث التقدم.

#### `/curriculum/exam/[unitId]`

- كل أسئلة الوحدة، مؤقت، لا رجوع بعد التسليم.
- بطاقة النتيجة تعرض الدرجة والمهارات الضعيفة.

#### `/curriculum/cumulative/[examId]`

- يشمل وحدات محددة، وقت أطول، مراجعة شاملة.
- معرّف مستقل `cum-${topicId}` لمنع محو نتيجة الموضوع.

### 6.7 المسار العملي

#### `/programming`

- **بطاقتان:** Python، JavaScript — لكل لغة عدد الموضوعات والمستوى.
- **بطاقة تقدم** لكل لغة.
- **ملاحظة:** لا شعارات لغات كبيرة؛ أيقونات خطية.

#### `/programming/lang/[languageId]`

- **Timeline عمودي** للموضوعات.
- كل موضوع: رقم، عنوان، حالة، مدة، «ابدأ».
- **التراكمي:** بطاقة في النهاية.

#### `/programming/topic/[topicId]`

- **المحتوى:** أقسام (عنوان، شرح، كود، ملاحظات) — D-13.
- **كود البداية:** `codeSnippet` يمرر إلى Playground.
- **CTA:** «جرّب الكود» + «اختبر نفسك».
- **الحالات:** موضوع مقفل، محتوى ناقص.

#### `/programming/topic/[topicId]` + Playground

- **المحرر:** عمودان — كود / مخرجات.
- **الشريط:** تشغيل، إعادة، تحميل مثال، حالة Python.
- **Pyodide:** Web Worker + حد زمني 10s + إلغاء (D-14).
- **الحالات:** تحميل أولي، خطأ CDN، خطأ كود، مهلة.
- **الموبايل:** تبويبات كود/مخرجات بدل عمودين.

#### `/programming/quiz/[topicId]` و`/programming/cumulative/[topicId]`

- نفس قشرة الاختبار، مع كود في السؤال عند الحاجة.

### 6.8 الدفع

#### Checkout Modal

- **الخطوات:** 1 المراجعة → 2 الدفع → 3 التأكيد.
- **المراجعة:** الخطة، السعر، الكوبون.
- **الدفع:** طريقة دفع (تجريبية الآن) + ملاحظة واضحة.
- **التأكيد:** «تم استلام الطلب — بانتظار التأكيد» **وليس** «تم التفعيل».
- **الحالات:** كوبون غير صالح، مستخدم مشترك، فشل شبكة.
- **الموبايل:** Bottom Sheet.
- **ممنوع:** أي `onSuccess` قبل تأكيد الخادم.

### 6.9 الأدمن

#### `/admin` — القشرة

- **Sidebar:** 240px، 5 عناصر، أيقونات، حالة نشطة نيلي.
- **Topbar:** بحث، شارة «مشرف»، خروج.
- **Mobile:** Drawer.
- **محتوى:** 1200px، كثافة أعلى من الطالب لكن نفس الهوية.
- **ممنوع:** ألوان مختلفة أو خطوط مختلفة.

#### `/admin` — Overview

- 4 KPIs: الطلاب، الاشتراكات، الاختبارات، متوسط الدرجات.
- «آخر النشاطات» + «إجراءات سريعة».
- **الحالات:** بيانات تجريبية موسومة بوضوح حتى T4.

#### `/admin/theoretical` و`/admin/practical`

- جدول وحدات/دروس/موضوعات.
- إضافة/تعديل عبر Modal.
- حذف مع تأكيد.
- **ملاحظة:** الحفظ الحقيقي في T4؛ حتى ذلك الحين لافتة «تغييرات تجريبية — لا تُحفظ».

#### `/admin/exams`

- قائمة الاختبارات + بنك الأسئلة.
- إضافة سؤال: خيارات + إجابة صحيحة + شرح.
- تحقق فوري من صحة السؤال.
- **D-10:** لا حفظ وهمي؛ إما حفظ فعلي أو تعطيل الزر مع رسالة.

#### `/admin/students`

- جدول: الاسم، البريد، الصف، التقدم، الحالة.
- بحث + تصفية.
- صفحة/Sheet تفاصيل.
- **D-11:** بيانات الذاكرة موسومة كتجريبية.

### 6.10 المكونات المشتركة

| المكوّن | التغيير |
|---|---|
| `Navbar` | 64px، شفاف فوق الـ Hero، صلب عند التمرير، قائمة موبايل |
| `Footer` | 4 أعمدة، بلا نشرة بريدية |
| `ThemeToggle` | 3 حالات + حفظ |
| `NotificationPopover` | ينتقل داخل قائمة الحساب |
| `Button` | 5 أنواع، حالات، أيقونات |
| `Card` | سطح + حد + ظل ناعم |
| `Modal` | Sheet على الموبايل |
| `Badge` | خلفيات soft |
| `ProgressBar` | 8px + حلقة |
| `EmptyState` | أيقونة + نص + CTA |
| `ErrorBoundary` | صفحة خطأ ودّية + إعادة محاولة |
| `LockedNotice` | بطاقة قفل مع سبب واضح |
| `VideoPlayer` | مشغل حقيقي + حالات خطأ |
| `PdfViewer` | عارض حقيقي أو حالة صادقة |
| `QuizEngine` | إعادة بناء + إصلاح Hooks |
| `ResultCard` | حلقة درجة + مراجعة |
| `CodePlayground` | Worker + مخرجات |
| `AdminTable` | رأس ثابت + فلاتر + Pagination |

**مكوّنات جديدة مطلوبة:** `Input`, `Textarea`, `Select`, `Checkbox`, `Radio`, `Tabs`, `Sheet`, `Skeleton`, `Toast`, `Tooltip`, `Avatar`, `Switch`, `Accordion`, `Pagination`, `Container`, `SectionHeading`.

---

## 7. مراحل التنفيذ

### 7.1 الترتيب

| المرحلة | المدة | المخرجات | البوابة |
|---|---:|---|---|
| **N0 — الأساس** | 2 أيام | Git + Next + نقل `src/app` → `src/shell` + أول مسار | G-N0 |
| **N1 — نظام التصميم** | 4 أيام | Tokens + 15 مكوّنًا + صفحة `/design` | G-N1 |
| **N2 — الصفحات العامة + 3D** | 6 أيام | Landing + Pricing + Login + 404 + المشهد | G-N2 |
| **N3 — قشرة التطبيق والمسارات** | 3 أيام | `(app)` + AppShell + الحمايات + Hydration | G-N3 |
| **N4 — رحلة الطالب** | 7 أيام | Grades + Dashboard + Curriculum + Lesson + Progress + Settings | G-N4 |
| **N5 — الاختبارات والبرمجة** | 7 أيام | QuizShell + 5 اختبارات + Programming + Playground | G-N5 |
| **N6 — الدفع والأدمن** | 6 أيام | Checkout + Admin Layout + 5 صفحات | G-N6 |
| **N7 — الجودة والإطلاق** | 4 أيام | E2E + Visual + A11y + Perf + Deploy | G-N7 |
| **الإجمالي** | **39 يومًا** | ≈ 8 أسابيع + احتياط | — |

### 7.2 تفاصيل المراحل

#### N0 — الأساس (2 أيام)

- [ ] `git init` + Commit + وسم `pre-next`.
- [ ] فرع `feat/next-rebuild`.
- [ ] تثبيت `next@16.4.6` والحزم.
- [ ] إنشاء `next.config.ts` و`src/app/layout.tsx` و`globals.css`.
- [ ] نقل `src/app` → `src/shell` وتحديث الاستيرادات.
- [ ] تشغيل `next dev` والتأكد من أول صفحة.
- [ ] الإبقاء على Vite حتى G-N3.

**G-N0:** `npm.cmd run build` مع Next ينجح، و`/` تعمل.

#### N1 — نظام التصميم (4 أيام)

- [ ] Tokens في Tailwind + CSS variables.
- [ ] الخطوط عبر `next/font`.
- [ ] `Button`, `Input`, `Select`, `Card`, `Badge`, `Tabs`, `Modal`, `Table`, `Progress`, `Skeleton`, `EmptyState`, `Toast`, `Tooltip`, `Avatar`, `Switch`.
- [ ] صفحة داخلية `/design` تعرض كل شيء فاتح/داكن.
- [ ] فحص تباين.

**G-N1:** `/design` مكتملة، لا ألوان قديمة، لا `any`.

#### N2 — الصفحات العامة + 3D (6 أيام)

- [ ] Navbar + Footer الجديدان.
- [ ] Landing كاملة (9 أقسام).
- [ ] 3D Scene + Poster + Fallback + تقليل الحركة.
- [ ] Pricing.
- [ ] Login (نموذج فقط).
- [ ] 404.
- [ ] Metadata + OG + Sitemap + Robots.

**G-N2:** Lighthouse موبايل ≥ 90 أداء و≥ 95 وصولية، والمشهد يعمل ويسقط بأمان.

#### N3 — القشرة والمسارات (3 أيام)

- [ ] `(app)/layout.tsx` + `AppShell` + Bottom Nav موبايل.
- [ ] `AuthPort` + `MockAuthAdapter`.
- [ ] Hydration gate داخل الحمايات، لا في الصفحات العامة.
- [ ] الحمايات: `RequireAuth` و`RequireAdmin`.
- [ ] `next` param + العودة للرابط.
- [ ] تحويل روابط الـ hash القديمة.
- [ ] 18 مسارًا تعمل.

**G-N3:** لا تحذيرات Hydration، الجلسة تبقى بعد التحديث، 404 عام.

#### N4 — رحلة الطالب (7 أيام)

- [ ] Grades.
- [ ] Dashboard.
- [ ] Curriculum.
- [ ] Lesson Detail + PDF state.
- [ ] Progress.
- [ ] Settings.
- [ ] إصلاح D-07, D-08, D-12, D-15.

**G-N4:** رحلة «دخول → صف → درس → إكمال» تعمل، والتقدم صحيح.

#### N5 — الاختبارات والبرمجة (7 أيام)

- [ ] `QuizShell` + `useCountdown` + `submittedRef`.
- [ ] Lesson Quiz.
- [ ] Unit Exam.
- [ ] Cumulative.
- [ ] Programming pages.
- [ ] Playground + Worker + Timeout.
- [ ] إصلاح D-06, D-13, D-14.

**G-N5:** لا مخالفة Hooks، المؤقت يعمل، `while True` لا يجمّد.

#### N6 — الدفع والأدمن (6 أيام)

- [ ] Checkout الجديد + رسائل صادقة.
- [ ] Admin Layout.
- [ ] Overview.
- [ ] Theoretical / Practical.
- [ ] Exams.
- [ ] Students.
- [ ] لافتات «تجريبي» حيث لا حفظ.

**G-N6:** لا «تم التفعيل» وهمي، وكل صفحة أدمن متسقة.

#### N7 — الجودة والإطلاق (4 أيام)

- [ ] Playwright: 6 رحلات.
- [ ] Visual: 12 صفحة × 2 وضع × 3 عروض.
- [ ] axe: 10 صفحات.
- [ ] Lighthouse.
- [ ] إزالة Vite.
- [ ] README + CHANGELOG + خريطة المشروع.
- [ ] نشر Preview + Rollback.

**G-N7:** كل الفحوص خضراء، لا P0/P1 جديد.

### 7.3 قواعد الـ PR

- PR لكل مرحلة N0–N7.
- لا أكثر من feature واحدة في PR.
- أي إصلاح منطقي داخل ملف يُعاد كتابته: **Commit منفصل** داخل نفس الـ PR + اختبار.
- كل PR يحتوي: وصفًا، لقطات قبل/بعد، نتائج build/typecheck/test.

---

## 8. الاختبار والجودة

### 8.1 اختبارات الوحدة

| النطاق | الأداة | الحد |
|---|---|---|
| قفل الدروس/الوحدات | Vitest | ≥ 8 |
| حساب النسب | Vitest | ≥ 4 |
| مفاتيح النتائج | Vitest | ≥ 3 |
| Hydration helpers | Vitest | ≥ 2 |
| **الإجمالي** | — | **≥ 17 (الحالي) + 10** |

### 8.2 رحلات E2E

1. زائر → Landing → Pricing → Login → Dashboard.
2. طالب → درس → اختبار → نجاح → الدرس التالي.
3. طالب → رسوب → لا يفتح التالي → إعادة.
4. طالب → مسار عملي → Playground → تشغيل.
5. مستخدم → Checkout → «بانتظار التأكيد».
6. أدمن → إضافة سؤال → تحقق من الحالة.
7. رابط قديم `#/dashboard` → `/dashboard`.
8. رابط عميق → Login → عودة لنفس الدرس.
9. 404 عام.
10. 3D مع WebGL معطّل → Poster.

### 8.3 اللقطات البصرية

- 12 صفحة أساسية.
- 2 وضع (فاتح/داكن).
- 3 عروض (390 / 768 / 1440).
- **72 لقطة** كحد أدنى.

### 8.4 الوصولية

- `axe` على 10 صفحات: 0 أخطاء حرجة.
- تنقل كامل بلوحة المفاتيح.
- Quiz: `radio` حقيقية.
- Modal: حبس التركيز + Esc + إعادة التركيز.
- المؤقت: `aria-live="polite"` كل دقيقة.
- 3D: نص بديل + أزرار DOM.
- تباين AA.

### 8.5 منع الانحدار

- أي تحذير Hydration في Console = فشل E2E.
- أي `console.error` = فشل.
- أي صورة بلا `alt` = فشل lint.
- أي لون قديم (`indigo-`, `cyan-`) = فشل مراجعة.

---

## 9. ميزانيات الأداء

| المقياس | الهدف |
|---|---|
| LCP (موبايل 4G) | ≤ 2.5s |
| CLS | ≤ 0.05 |
| INP | ≤ 200ms |
| JS أولي للصفحة العامة | ≤ 130 kB gzip |
| JS التطبيق بعد الدخول | ≤ 220 kB gzip |
| حزمة 3D | ≤ 230 kB gzip |
| CSS | ≤ 40 kB gzip |
| الخطوط | ≤ 140 kB |
| Poster | ≤ 100 kB |
| Lighthouse أداء | ≥ 90 موبايل |
| Lighthouse وصولية | ≥ 95 |

**آليات:**
- `next/image` + AVIF/WebP.
- `next/font` local subset.
- `dynamic` للـ 3D وPyodide وConfetti.
- `optimizePackageImports` لـ lucide.
- لا مكتبة رسوم بيانية — CSS/SVG.
- حذف `canvas-confetti` من المسار الأولي.

---

## 10. الوصولية وRTL

### 10.1 RTL

- `dir="rtl"` على `<html>`.
- استخدام خصائص منطقية: `ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`.
- الأيقونات الاتجاهية تنعكس (`ArrowLeft` في RTL).
- أكواد البرمجة `dir="ltr"` و`text-align: left`.
- الأرقام والتواريخ: `ar-EG` مع أرقام لاتينية.

### 10.2 الوصولية

- تركيز مرئي 3px `primary/30`.
- أهداف لمس ≥ 44px.
- نماذج مرتبطة بـ `label` و`aria-describedby`.
- أخطاء النماذج مرتبطة بالحقل.
- `skip to content`.
- `prefers-reduced-motion`.
- لا اعتماد على اللون وحده (أيقونة + نص).

---

## 11. المخاطر والتخفيف

| الخطر | الاحتمال | الأثر | التخفيف |
|---|---|---|---|
| 3D يستهلك البطارية/الأداء | متوسط | مرتفع | Poster + lazy + إيقاف خارج الشاشة + بديل ثابت |
| Hydration mismatch | مرتفع | مرتفع | قواعد القسم 5.5 + فحص Console في E2E |
| تضخم نطاق التصميم | مرتفع | متوسط | `/design` أولًا + تجميد الإضافات |
| كسر مسار قديم | متوسط | مرتفع | جدول 18 مسارًا + سكربت hash + E2E |
| صفحات الأدمن كبيرة | مرتفع | متوسط | مكونات جدول/نموذج موحدة + Timebox |
| Tailwind 3 مع Next 16 | منخفض | منخفض | يبقى 3.4.17 ومتوافق |
| خطوط عربية ثقيلة | متوسط | متوسط | وزن محدود + subset + `display: swap` |
| غياب محتوى حقيقي | مؤكد | مرتفع | حالات صادقة + عدم اختلاق أرقام |
| تأخر Supabase | متوسط | مرتفع | `AuthPort` + تشغيل وهمي واضح |
| تضخم الحزمة | متوسط | متوسط | ميزانيات + `dynamic` + مراجعة كل PR |
| فقدان التاريخ عند النقل | منخفض | منخفض | `git mv` + مراجعة diff |

---

## 12. العلاقة بـ `FIX-PLAN.md`

### 12.1 أعطال تُغلق بهذه الخطة

| العطل | كيف |
|---|---|
| D-16 — فقدان وجهة الرابط | `?next=` آمن |
| D-18 — التقسيم لا يقلل التحميل | تقسيم Next + RSC + 3D مؤجل |
| D-20 — وصولية الاختبارات والنوافذ | نظام تصميم + QuizShell |
| D-23 — 404 داخل الحاجز | `not-found.tsx` عام |
| D-22 جزئيًا | إزالة الألوان/الأنماط القديمة |

### 12.2 أعطال تُصلح أثناء المراحل

| العطل | المرحلة |
|---|---|
| D-06 — Hooks والمؤقت | N5 |
| D-07 — مفتاح النتيجة | N5 |
| D-08 — مقام التقدم | N4 |
| D-12 — ربط التراكمي | N4 |
| D-13 — محتوى الموضوع | N5 |
| D-14 — Pyodide | N5 |
| D-15 — ميزات ميتة | N4 |
| D-10 / D-11 — الأدمن | N6 (واجهة) ثم T4 (حفظ) |

### 12.3 أعطال تبقى بعد هذه الخطة

| العطل | المرحلة اللاحقة |
|---|---|
| D-01 / D-02 — مصادقة وصلاحيات | T1 |
| D-03 — دفع واستحقاق | T3 |
| D-04 / D-05 — محتوى | T4 |
| D-19 — سباق التقدم | T1/T2 |
| D-21 — CI كامل | N7 جزئيًا ثم T5 |
| D-24 — مراقبة ونسخ احتياطي | T6 |

### 12.4 بوابة الإطلاق

> **لا إطلاق للطلاب بعد N7.**  
> الإطلاق يتطلب: T1 (مصادقة) + T3 (استحقاق ودفع) + T4 (محتوى) + T6 (تشغيل).

---

## 13. الجدول الزمني

### 13.1 مطور واحد

| الأسبوع | العمل | البوابة |
|---|---|---|
| 1 | N0 + N1 | G-N0, G-N1 |
| 2 | N2 (Landing + 3D) | G-N2 |
| 3 | N3 + بداية N4 | G-N3 |
| 4 | N4 | G-N4 |
| 5 | N5 | G-N5 |
| 6 | N6 | G-N6 |
| 7 | N7 + إصلاحات | G-N7 |
| 8 | احتياط ومراجعة تصميم | — |

**الواقعي:** 8–9 أسابيع مع جولات مراجعة.

### 13.2 مطوران

| المسار | العمل |
|---|---|
| A | N0–N2 (Next + Design + 3D) |
| B | تجهيز بيانات/حالات + اختبارات |
| مشترك | N4–N6 بالتوازي (طالب / أدمن) |
| النهاية | N7 مشترك |

**التقدير:** 5–6 أسابيع.

### 13.3 المسار الحرج

`N0 → N1 → N2 → N3 → N5 → N7`

> N5 هو الأخطر لأنه يجمع الاختبارات + البرمجة + Pyodide. لا تؤجله.

---

## 14. تعريف الإنجاز (DoD)

- [ ] Next 16 يعمل، وVite محذوف.
- [ ] كل المسارات الـ18 تعمل بروابط حقيقية.
- [ ] لا تحذيرات Hydration.
- [ ] كل صفحة مصممة بالهوية الجديدة.
- [ ] لا ألوان `indigo/cyan/brand` متبقية.
- [ ] `/design` تعرض كل المكونات فاتح/داكن.
- [ ] 3D يعمل + Poster + Fallback + Reduced Motion.
- [ ] LCP ≤ 2.5s وLighthouse ≥ 90.
- [ ] axe بلا أخطاء حرجة.
- [ ] Playwright: 10/10.
- [ ] لقطات بصرية معتمدة.
- [ ] لا `console.error`.
- [ ] README + CHANGELOG محدثان.
- [ ] Rollback مجرّب.
- [ ] `FIX-PLAN` P0 لا يزال معلنًا قبل الإطلاق.

---

## 15. أول 48 ساعة

```powershell
# 1) Git
git init
git add .
git commit -m "baseline: pre-next redesign"
git tag pre-next
git checkout -b feat/next-rebuild

# 2) Next
npm.cmd install next@16.4.6
npm.cmd install three@0.187.0 @react-three/fiber@9.8.2 @react-three/drei@10.7.9
npm.cmd install -D @types/three@0.187.0 eslint eslint-config-next @playwright/test @axe-core/playwright

# 3) نقل الهيكل
# src/app → src/shell  (git mv)
# إنشاء src/app/layout.tsx و src/app/(public)/page.tsx

# 4) تشغيل
npm.cmd run dev
```

**ترتيب الملفات أول 48 ساعة:**

1. `next.config.ts`
2. `src/app/layout.tsx`
3. `src/app/globals.css`
4. `src/app/(public)/page.tsx`
5. `src/shell/RootProviders.tsx` + `src/shell/AppProviders.tsx` (فصل Theme/Auth عن Curriculum/Progress/Notification)
6. `src/features/marketing/components/hero/HeroSection.tsx`
7. `src/features/marketing/components/hero/HeroScene.tsx`
8. `src/features/marketing/components/hero/LearningPathScene.tsx`
9. `tailwind.config.js` (tokens جديدة)
10. `src/app/design/page.tsx` (معرض المكونات)

**لا تبدأ أي صفحة داخلية قبل G-N2.** صفحة البداية والمشهد يحددان الهوية، وباقي الصفحات تتبعها.

---

## 16. المصادر الرسمية

- Next.js App Router: `https://nextjs.org/docs/app`
- Next.js Upgrade: `https://nextjs.org/docs/app/guides/upgrading`
- Next.js Fonts: `https://nextjs.org/docs/app/building-your-application/optimizing/fonts`
- Next.js Images: `https://nextjs.org/docs/app/building-your-application/optimizing/images`
- React Three Fiber: `https://docs.pmnd.rs/react-three-fiber`
- Drei: `https://github.com/pmndrs/drei`
- Three.js: `https://threejs.org/docs`
- Tailwind CSS 3: `https://v3.tailwindcss.com/docs`
- Playwright: `https://playwright.dev`
- axe-core: `https://github.com/dequelabs/axe-core-npm`
- WCAG 2.2: `https://www.w3.org/TR/WCAG22/`

---

## 17. الخلاصة

- **Next 16 ممكن ومفيد** لأنه يمنحك SEO للصفحات العامة، وتقسيمًا تلقائيًا، وحماية خادم لاحقًا.
- **التصميم الجديد ليس تجميلًا:** هو تبسيط جذري — رمل + نيل + طين، مساحة بيضاء، وCTA واحد.
- **3D ليس زينة:** ثلاث جزر تشرح «افهم → طبّق → تقدّم» في ثانية.
- **كل صفحة لها مواصفات**، وحالات، ونظام مكونات موحد.
- **الأمان ليس ضمن هذه الخطة:** المصادقة والدفع والمحتوى تبقى مسؤولية `FIX-PLAN` قبل الإطلاق.
- **الترتيب:** N0 → N1 → N2 → N3 → N4 → N5 → N6 → N7، ثم T1–T4.

> **القاعدة الذهبية:** لا تبدأ N4 قبل أن تعتمد شكل `/` و`/design`. كل صفحة بعد ذلك تتبع نفس اللغة.
