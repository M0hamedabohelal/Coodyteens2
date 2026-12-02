# خطة الترقية إلى React 19 وإعادة هيكلة الملفات
## منصة CodeWay / منصة المتفوق

> **نوع الملف:** خطة تنفيذية معمارية (Upgrade + Restructure)  
> **الإصدار:** 1.0  
> **التاريخ:** 18 نوفمبر 2026  
> **المرجع:** `FIX-PLAN.md` + فحص الكود الحالي  
> **الهدف:** الانتقال إلى أحدث إصدار React بأقل مخاطرة، ثم الوصول إلى هيكلة ملفات نظيفة وقابلة للتوسع.

---

## 0. ملخص تنفيذي

| البند | القرار |
|---|---|
| إصدار React المستهدف | **19.3.1** (أحدث إصدار على npm بتاريخ 18/11/2026) |
| نوع الترقية | React + React DOM + Types فقط |
| Vite / TypeScript | **تثبيتهما مؤقتًا** (Vite 6.4.6 وTS 5.6.3) |
| الهيكلة | Feature-based مبسّطة، وليست FSD كاملة |
| ترتيب التنفيذ | **React 19 أولًا، ثم الهيكلة** |
| المدة | React 19: **4–6 أيام عمل**. الهيكلة: **2–3 أسابيع تدريجيًا** |
| القاعدة الذهبية | **لا تُدمج ترقية React مع إعادة الهيكلة في نفس الفرع أو الـ PR** |

### لماذا هذا الترتيب؟
- ترقية React على البنية الحالية تجعل مصدر أي خطأ واضحًا (ترقية أم نقل ملفات؟).
- إعادة الهيكلة بعد الاستقرار تعني أنك تنقل كودًا يعمل بالفعل.
- خلط الاثنين يجعل الـ diff ضخمًا ويصعب الـ rollback.

### حالة المشروع الحالية
| البند | الحالي | المستهدف |
|---|---|---|
| React | 18.3.1 | 19.3.1 |
| React DOM | 18.3.1 | 19.3.1 |
| @types/react | 18.3.31 | 19.3.0 |
| @types/react-dom | 18.3.7 | 19.3.0 |
| Vite | 6.4.6 | يبقى 6.4.6 |
| @vitejs/plugin-react | 4.7.0 | يبقى 4.7.0 |
| TypeScript | 5.6.3 | يبقى 5.6.3 |
| lucide-react | 1.73.0 | يبقى (يدعم React 19) |
| Node / npm | 26.13.1 / 11.20.0 | يبقى |
| Git | ❌ لا يوجد | مطلوب قبل البدء |
| اختبارات | ❌ لا توجد | اختبارات دخان قبل الهيكلة |

---

## 1. تدقيق الجاهزية لـ React 19 (نتائج فعلية)

تم فحص الكود الحالي بحثًا عن واجهات React المحذوفة أو المتغيرة. النتيجة: **الكود شبه جاهز**.

| النمط | الحالة في المشروع | الإجراء |
|---|---|---|
| `ReactDOM.render` / `hydrate` | غير مستخدم | لا شيء |
| `createRoot` | مستخدم في `src/main.tsx:6` | جاهز |
| `React.StrictMode` | مستخدم | جاهز |
| `unmountComponentAtNode` | غير مستخدم | لا شيء |
| `findDOMNode` | غير مستخدم | لا شيء |
| String refs | غير مستخدمة | لا شيء |
| `defaultProps` على مكونات دالة | غير مستخدم | لا شيء |
| `propTypes` | غير مستخدم | لا شيء |
| `react-dom/test-utils` | غير مستخدم | لا شيء |
| `forwardRef` | غير مستخدم | لا شيء |
| `JSX.Element` العام | غير مستخدم | لا شيء |
| `useRef()` بدون وسيط | غير مستخدم | لا شيء |
| `createPortal` / `cloneElement` | غير مستخدم | لا شيء |
| Callback refs | غير مستخدمة (`ref` كائن فقط) | لا شيء |
| Class lifecycle قديم | غير مستخدم (`ErrorBoundary` فقط) | جاهز |
| `lucide-react` | 1.73.0، peer يدعم React 19 | جاهز |
| `canvas-confetti` | لا يعتمد على React | جاهز |
| `clsx` / `tailwind-merge` | لا يعتمدان على React | جاهز |

**الخلاصة:** لا توجد إصلاحات كبيرة متوقعة. العمل الأكبر سيكون في أنواع TypeScript والتحقق التشغيلي.

---

## 2. المبادئ الحاكمة للخطة

1. **Git أولًا:** لا تبدأ أي خطوة قبل `git init` وCommit أساس.
2. **تغيير واحد في كل مرة:** React فقط، ثم Vite، ثم TypeScript، ثم الهيكلة.
3. **النقل لا يعيد الكتابة:** أي ملف يُنقل كما هو، وأي تعديل منطقي يكون في PR منفصل.
4. **PR لكل Feature:** لا تنقل أكثر من Feature واحدة في نفس الـ PR.
5. **بوابة بعد كل مرحلة:** بناء + فحص أنواع + اختبار دخان + مراجعة diff.
6. **التراجع ممكن دائمًا:** tag قبل كل مرحلة، و`npm ci` للعودة.
7. **لا حلول ترقيع:** ممنوع `--force` أو `--legacy-peer-deps` لتجاوز تعارضات peer.
8. **عليّات المسار:** `@/` بدل `../../` قبل بدء النقل.
9. **لا ميزات جديدة أثناء الهيكلة:** تجميد الميزات حتى إغلاق البنية الأساسية.
10. **التوثيق مع كل خطوة:** تحديث `README` وسجل التغييرات.

---

# المسار A — الترقية إلى React 19

## A0. التحضير والنسخة الاحتياطية (0.5 يوم)

### الخطوات
1. تهيئة Git إن لم يكن موجودًا:
   ```powershell
   git init
   git add .
   git commit -m "baseline: pre React 19"
   git tag pre-react19
   ```
2. التأكد من نظافة الحالة:
   ```powershell
   git status
   npm.cmd ls react react-dom @types/react @types/react-dom --depth=0
   ```
3. تسجيل أحجام البناء الحالية في `PERF.md` أو في وصف الـ PR.
4. تجميد العمل على أي ميزات جديدة حتى إغلاق G-R5.

### معيار القبول
- [ ] مستودع Git موجود وCommit أساس.
- [ ] وسم `pre-react19` موجود.
- [ ] نسخة من `package-lock.json` محفوظة داخل الـ Commit.

---

## A1. تدقيق التوافق قبل التثبيت (0.5 يوم)

### الخطوات
1. تشغيل فحص سريع للأنماط المحذوفة:
   ```powershell
   Select-String -Path .\src\**\*.tsx,.\src\**\*.ts -Pattern `
     'ReactDOM\.render|ReactDOM\.hydrate|unmountComponentAtNode|findDOMNode|defaultProps|propTypes|react-dom/test-utils|createFactory|JSX\.Element|useRef\(\s*\)'
   ```
2. فحص تعارضات الاعتماديات:
   ```powershell
   npm.cmd ls --all
   ```
3. مراجعة peer dependencies لكل حزمة تلمس React:
   ```powershell
   npm.cmd view lucide-react peerDependencies
   npm.cmd view @vitejs/plugin-react@4.7.0 peerDependencies
   ```
4. تسجيل أي حزمة تحتاج ترقية منفصلة.

### النتيجة المتوقعة
- لا نتائج من فحص الأنماط.
- `lucide-react` يدعم React 19.
- plugin-react 4.7 يعمل مع Vite 6.

### معيار القبول
- [ ] تقرير تدقيق مكتوب في وصف الـ PR.
- [ ] قائمة اعتماديات متوافقة/غير متوافقة.
- [ ] لا حزمة تمنع الترقية.

---

## A2. تثبيت React 19 (1 يوم)

### الأوامر
```powershell
git checkout -b chore/react-19

npm.cmd install react@19.3.1 react-dom@19.3.1
npm.cmd install -D @types/react@19.3.0 @types/react-dom@19.3.0
```

### التحقق
```powershell
npm.cmd ls react react-dom @types/react @types/react-dom --depth=0
```
يجب أن يظهر إصدار واحد فقط لكل حزمة.

### تعديلات `package.json` المتوقعة
```json
{
  "dependencies": {
    "react": "19.3.1",
    "react-dom": "19.3.1",
    "lucide-react": "^1.73.0"
  },
  "devDependencies": {
    "@types/react": "19.3.0",
    "@types/react-dom": "19.3.0",
    "@vitejs/plugin-react": "^4.7.0",
    "vite": "^6.4.6",
    "typescript": "~5.6.3"
  }
}
```

> **ملاحظة:** تثبيت الإصدارات بدقة (`19.3.1` بدل `^19`) مقصود لثبات مرحلة الترقية. بعد نجاحها يمكن العودة إلى `^19.3.1`.

### معيار القبول
- [ ] لا تحذيرات peer غير محلولة.
- [ ] `package-lock.json` محدّث ومُلتزم.
- [ ] `npm.cmd run build` يبدأ ويظهر الأخطاء المتوقعة فقط (إن وجدت).

---

## A3. إصلاح الأنواع والـ API (1–2 يوم)

### 3.1 فحص الأنواع
```powershell
npx tsc --noEmit
```
أو:
```powershell
npm.cmd run build
```

### 3.2 أدوات الترحيل الرسمية (اختيارية)
لا تشغّلها بشكل أعمى؛ شغّلها على فرع منفصل وراجع كل تغيير:
```powershell
npx types-react-codemod@latest preset-19 ./src
```
وإن ظهرت أنماط قديمة:
```powershell
npx codemod@latest react/19/migration-recipe
```

### 3.3 الأخطاء المتوقعة وحلولها

| الخطأ | السبب | الحل |
|---|---|---|
| `Expected 1 arguments, but got 0` في `useRef` | أنواع React 19 تطلب قيمة ابتدائية | `useRef<T>(null)` |
| `RefObject<T>` لا يقبل `null` | أصبح `RefObject<T \| null>` | تعديل نوع المتغير أو إزالة النوع الصريح |
| `JSX` غير معروف | نقل namespace إلى `React.JSX` | استخدم `React.JSX.Element` |
| خصائص `ReactElement` من نوع `unknown` | تشديد الأنواع | تحديد Props صريحة |
| `{}` لا يصلح كـ `ReactNode` | توسيع/تضييق ReactNode | استخدم `null` أو نوعًا صريحًا |
| `ref` callback يعيد قيمة | React 19 يفسرها كـ cleanup | استخدم جسم دالة `{ ... }` |

### 3.4 ما لا يجب تغييره في هذه المرحلة
- لا ترفع Vite.
- لا ترفع TypeScript.
- لا تضف React Router.
- لا تعِد هيكلة الملفات.
- لا تفعّل React Compiler.

### معيار القبول
- [ ] `npx tsc --noEmit` بلا أخطاء.
- [ ] `npm.cmd run build` ناجح.
- [ ] لا تعديلات سلوكية في الـ diff (مراجعة يدوية).

---

## A4. التحقق التشغيلي (1–2 يوم)

### 4.1 تشغيل التطوير
```powershell
npm.cmd run dev
```

### 4.2 مصفوفة الدخان (Smoke Matrix)

| # | السيناريو | المتوقع |
|---|---|---|
| 1 | صفحة الهبوط | تظهر بدون أخطاء Console |
| 2 | تسجيل دخول طالب | ينتقل للوحة |
| 3 | تسجيل دخول أدمن | يفتح `/admin` |
| 4 | اختيار الصف | يعمل ويُحفظ |
| 5 | لوحة الطالب | الإحصاءات والتقدم يظهران |
| 6 | المنهج النظري | الأكورديون والوحدات يعملان |
| 7 | تفاصيل درس | الفيديو/PDF/الأقسام |
| 8 | اختبار درس | الأسئلة، المؤقت، التسليم |
| 9 | رسوب | لا يفتح الدرس التالي |
| 10 | نجاح | يفتح التالي ويُسجَّل التقدم |
| 11 | امتحان وحدة | القفل والحل والنتيجة |
| 12 | امتحان تراكمي | يعمل |
| 13 | المسار العملي | اللغات والموضوعات |
| 14 | اختبار موضوع | يعمل |
| 15 | Playground | Python/JS يعملان |
| 16 | تقرير التقدم | النسب تظهر |
| 17 | الإعدادات | الاسم/الصورة/الوضع الليلي |
| 18 | تبويبات الأدمن | تُحفظ في الرابط |
| 19 | 404 | تظهر |
| 20 | تحديث الصفحة | الجلسة والتقدم يبقيان |

### 4.3 فحوص خاصة بـ React 19
- [ ] **StrictMode:** لا إرسال مزدوج للاختبار، لا مؤقتات مكررة، لا إشعارات مكررة.
- [ ] **Refs:** لا تحذيرات ref.
- [ ] **Hash routing:** كل الروابط العميقة تعمل.
- [ ] **ErrorBoundary:** يلتقط الأخطاء كما قبل.
- [ ] **الوضع الليلي:** لا وميض عند التحميل.
- [ ] **Pyodide:** لا تحميل مزدوج.
- [ ] **Console:** لا أخطاء أو تحذيرات جديدة.

### 4.4 بناء الإنتاج
```powershell
npm.cmd run build
npm.cmd run preview
```
- [ ] اختبار المصفوفة على `preview` وليس التطوير فقط.
- [ ] مقارنة الأحجام: لا زيادة تتجاوز 5%.

### معيار القبول
- [ ] 20/20 سيناريو ناجح.
- [ ] لا أخطاء Console.
- [ ] حجم الحزمة داخل الحدود.
- [ ] لا سلوك مختلف عن React 18.

---

## A5. اختبارات الدخان والـ CI (1 يوم)

### التثبيت
```powershell
npm.cmd install -D vitest @testing-library/react @testing-library/dom @testing-library/user-event @testing-library/jest-dom jsdom
```

### اختبارات دنيا مقترحة
1. `App` يُرسم دون انهيار.
2. `QuizEngine` يعرض حالة "لا أسئلة".
3. `QuizEngine` يحسب النجاح/الرسوب.
4. `ResultCard` يخفي زر المتابعة عند الرسوب.
5. `RequireAuth` يعيد التوجيه.

### السكربتات
```json
{
  "scripts": {
    "test": "vitest run",
    "test:watch": "vitest",
    "typecheck": "tsc --noEmit"
  }
}
```

### معيار القبول
- [ ] `npm.cmd test` أخضر.
- [ ] `npm.cmd run typecheck` أخضر.
- [ ] CI (GitHub Actions) يشغّل: install → typecheck → test → build.
- [ ] فشل أي خطوة يمنع الدمج.

---

## A6. الإغلاق (0.5 يوم)

1. دمج الفرع بعد المراجعة.
2. وسم الإصدار:
   ```powershell
   git tag react19-ok
   ```
3. تحديث `README` و`CHANGELOG`.
4. توثيق أي أخطاء واجهتها وحلولها.
5. إغلاق G-R.

### بوابة G-R — قبول ترقية React
- [ ] React وReact DOM بإصدار 19.3.1 فقط.
- [ ] `@types` متوافقة.
- [ ] لا واجهات React محذوفة.
- [ ] `typecheck` + `build` + `test` خضراء.
- [ ] مصفوفة الدخان 20/20.
- [ ] لا أخطاء Console.
- [ ] الحزمة +5% كحد أقصى.
- [ ] Rollback مجرّب.

### خطة التراجع
```powershell
git checkout main
git revert <merge-commit>
npm.cmd ci
npm.cmd run build
```
لأن التطبيق SPA بلا تغييرات قاعدة بيانات، فالتراجع بسيط.

### ما بعد الترقية (اختياري ومؤجل)
| البند | القرار |
|---|---|
| React Three Fiber 9 / Drei 10 | ممكن الآن بعد React 19، لكن ليس ضمن هذه الخطة |
| React Compiler | تقييم منفصل بعد استقرار الترقية |
| Vite 8 | ترقية منفصلة (يكسر plugin-react 4) |
| TypeScript 7 | ترقية منفصلة بعد ثبات الأدوات |
| React Router | قرار منفصل؛ لا تخلطه بالهيكلة |

---

# المسار B — الهيكلة المثالية للملفات

## B0. القرار المعماري

### الاختيار: Feature-Based Structure مبسّطة
```
app → features → shared
```
- **app:** التجميع، الراوتر، المزودات، التخطيطات، الصفحات العامة.
- **features:** وحدات العمل (Auth, Curriculum, Quiz, Programming, Progress, Billing, Admin…).
- **shared:** مكونات وأدوات عامة لا تعرف شيئًا عن مجال العمل.

### لماذا ليست FSD كاملة؟
- المشروع 67 ملفًا فقط.
- طبقات FSD (`pages/widgets/features/entities/shared`) ستضيف تعقيدًا بلا عائد الآن.
- يمكن الترقية إلى FSD لاحقًا إذا تجاوز الفريق 5 مطورين.

### قاعدة الاتجاه
```
app ──────────► features ──────────► shared
   (يستهلك)        (يستهلك)            (لا يعرف أحدًا)
```
- `shared` ممنوع أن يستورد من `features` أو `app`.
- `features` ممنوع أن يستورد من `app`.
- `app` يستورد من الجميع.

---

## B1. الشجرة المستهدفة

```text
src/
├─ app/
│  ├─ App.tsx
│  ├─ router/
│  │  ├─ routes.tsx
│  │  ├─ guards.tsx
│  │  └─ routeUtils.ts
│  ├─ providers/
│  │  └─ AppProviders.tsx
│  ├─ layouts/
│  │  ├─ AppShell.tsx
│  │  ├─ Navbar.tsx
│  │  ├─ Footer.tsx
│  │  ├─ ThemeToggle.tsx
│  │  └─ NotificationPopover.tsx
│  ├─ pages/
│  │  ├─ LandingPage.tsx
│  │  └─ NotFoundPage.tsx
│  └─ styles/
│     └─ index.css
│
├─ features/
│  ├─ auth/
│  │  ├─ model/AuthContext.tsx
│  │  ├─ pages/LoginPage.tsx
│  │  ├─ components/LoginForm.tsx
│  │  └─ index.ts
│  ├─ onboarding/
│  │  └─ pages/GradeSelectionPage.tsx
│  ├─ dashboard/
│  │  └─ pages/StudentDashboardPage.tsx
│  ├─ curriculum/
│  │  ├─ model/CurriculumContext.tsx
│  │  ├─ data/mockCurriculum.ts
│  │  ├─ components/{AccordionUnit,LessonCard,LessonQuizCard}.tsx
│  │  ├─ pages/{TheoreticalCurriculumPage,LessonDetailPage}.tsx
│  │  └─ index.ts
│  ├─ quiz/
│  │  ├─ components/{QuizEngine,ResultCard}.tsx
│  │  ├─ hooks/useQuizTimer.ts
│  │  ├─ pages/{LessonQuizPage,UnitExamPage,CumulativeQuizPage,ProgrammingTopicQuizPage}.tsx
│  │  └─ index.ts
│  ├─ programming/
│  │  ├─ data/mockProgramming.ts
│  │  ├─ components/{CodePlayground,TopicCard}.tsx
│  │  ├─ pages/{PracticalCurriculumPage,ProgrammingLanguagePage,ProgrammingTopicPage}.tsx
│  │  └─ index.ts
│  ├─ progress/
│  │  ├─ model/ProgressContext.tsx
│  │  ├─ lib/progress.ts
│  │  ├─ pages/ProgressReportPage.tsx
│  │  └─ index.ts
│  ├─ billing/
│  │  ├─ components/CheckoutModal.tsx
│  │  ├─ data/pricingPlans.ts
│  │  ├─ pages/PricingPage.tsx
│  │  └─ index.ts
│  ├─ admin/
│  │  ├─ components/{AdminLayout,AdminTable,LessonModal,QuestionModal,TopicModal,UnitModal}.tsx
│  │  ├─ data/mockStudents.ts
│  │  ├─ pages/{AdminOverviewPage,AdminTheoreticalPage,AdminPracticalPage,AdminExamsPage,AdminStudentsPage}.tsx
│  │  └─ index.ts
│  └─ settings/
│     └─ pages/SettingsPage.tsx
│
├─ shared/
│  ├─ ui/
│  │  ├─ {Badge,Breadcrumb,Button,Card,ConfirmationDialog,EmptyState,ErrorBoundary,LockedNotice,Modal,ProgressBar}.tsx
│  │  └─ index.ts
│  ├─ media/
│  │  ├─ {VideoPlayer,PdfViewer}.tsx
│  │  └─ index.ts
│  ├─ icons/
│  │  └─ {LessonIcon,QuizIcon,UnitsIcon}.tsx
│  ├─ context/
│  │  ├─ ThemeContext.tsx
│  │  └─ NotificationContext.tsx
│  ├─ hooks/
│  ├─ lib/
│  │  ├─ cn.ts
│  │  ├─ storage.ts
│  │  ├─ logger.ts
│  │  └─ date.ts
│  ├─ config/
│  │  └─ env.ts
│  └─ types/
│     └─ index.ts
│
├─ assets/
│  └─ images/
├─ main.tsx
└─ vite-env.d.ts
```

> `vite-env.d.ts` غير موجود حاليًا. أضفه ضمن B0:
> ```ts
> /// <reference types="vite/client" />
> ```

---

## B2. قواعد الاستيراد والاعتماد

### 2.1 القواعد
1. استخدم المسار `@/` دائمًا داخل `src`.
2. ممنوع الاستيراد العميق بين الـ features:
   ```ts
   // ❌ ممنوع
   import { QuizEngine } from '@/features/quiz/components/QuizEngine';
   // ✅ مسموح
   import { QuizEngine } from '@/features/quiz';
   ```
3. كل feature تصدّر واجهتها العامة من `index.ts` فقط.
4. لا ملف `index.ts` داخل `components` (لتجنب الدورات).
5. لا استيراد من `app` داخل `features`.
6. لا استيراد من `features` داخل `shared`.

### 2.2 الاعتمادات المسموحة بين الـ Features
| Feature | يسمح له بالاستيراد من |
|---|---|
| auth | shared |
| onboarding | auth, shared |
| curriculum | shared |
| programming | curriculum, progress, shared |
| quiz | curriculum, programming, progress, shared |
| progress | auth, curriculum, shared |
| billing | auth, shared |
| admin | auth, curriculum, progress, quiz, shared |
| dashboard | auth, curriculum, progress, shared |
| settings | auth, shared |

أي اعتماد جديد بين features يُوثَّق هنا قبل إضافته.

### 2.3 إعداد المسار `@/`

**tsconfig.json**
```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  }
}
```

**vite.config.ts**
```ts
import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  }
});
```

> لا تغيّر إعدادات `manualChunks` في نفس PR الخاص بالهيكلة. ذلك ضمن خطة الأداء لاحقًا.

---

## B3. خريطة نقل الملفات الحالية

| المسار الحالي | المسار المستهدف |
|---|---|
| `src/App.tsx` | يُفكك إلى `app/App.tsx` + `router/` + `providers/` + `layouts/` |
| `src/main.tsx` | يبقى نقطة دخول رقيقة، ويستورد `app/App` |
| `src/index.css` | `src/app/styles/index.css` |
| `components/common/{Badge,Breadcrumb,Button,Card,ConfirmationDialog,EmptyState,ErrorBoundary,Modal,ProgressBar}` | `shared/ui/` |
| `components/common/LockedNotice` | `shared/ui/LockedNotice` |
| `components/common/{Navbar,Footer,ThemeToggle,NotificationPopover}` | `app/layouts/` |
| `components/common/{LessonIcon,QuizIcon,UnitsIcon}` | `shared/icons/` |
| `components/curriculum/{AccordionUnit,LessonCard,LessonQuizCard}` | `features/curriculum/components/` |
| `components/curriculum/TopicCard` | `features/programming/components/` |
| `components/quiz/*` | `features/quiz/components/` |
| `components/media/{VideoPlayer,PdfViewer}` | `shared/media/` |
| `components/media/CodePlayground` | `features/programming/components/` |
| `components/pricing/CheckoutModal` | `features/billing/components/` |
| `components/admin/*` | `features/admin/components/` |
| `context/AuthContext` | `features/auth/model/` |
| `context/CurriculumContext` | `features/curriculum/model/` |
| `context/ProgressContext` | `features/progress/model/` |
| `context/ThemeContext` | `shared/context/` |
| `context/NotificationContext` | `shared/context/` |
| `data/mockCurriculum` | `features/curriculum/data/` |
| `data/mockProgramming` | `features/programming/data/` |
| `data/pricingPlans` | `features/billing/data/` |
| `data/mockStudents` | `features/admin/data/` |
| `types/index.ts` | `shared/types/index.ts` مؤقتًا، ثم تقسيم لاحق |
| `pages/LandingPage`, `pages/NotFoundPage` | `app/pages/` |
| `pages/LoginPage` | `features/auth/pages/` |
| `pages/GradeSelectionPage` | `features/onboarding/pages/` |
| `pages/StudentDashboardPage` | `features/dashboard/pages/` |
| `pages/ProgressReportPage` | `features/progress/pages/` |
| `pages/SettingsPage` | `features/settings/pages/` |
| `pages/TheoreticalCurriculumPage`, `pages/LessonDetailPage` | `features/curriculum/pages/` |
| `pages/PracticalCurriculumPage`, `ProgrammingLanguagePage`, `ProgrammingTopicPage` | `features/programming/pages/` |
| `pages/{LessonQuizPage,UnitExamPage,CumulativeQuizPage,ProgrammingTopicQuizPage}` | `features/quiz/pages/` |
| `pages/PricingPage` | `features/billing/pages/` |
| `pages/admin/*` | `features/admin/pages/` |

> **ملاحظة:** `LoginPage` تستورد `pricingPlans`، لذا إما تنتقل الخطط إلى `shared/config/plans.ts` أو يُسمح لـ auth بالاستيراد من billing عبر واجهتها العامة.

---

## B4. مراحل الهيكلة

### S0 — الأساس (0.5–1 يوم)
- [ ] Git tag `pre-structure`.
- [ ] إضافة `@/` في `tsconfig` و`vite.config`.
- [ ] إضافة `src/vite-env.d.ts`.
- [ ] إنشاء `shared/lib/cn.ts` (clsx + tailwind-merge).
- [ ] إنشاء `shared/config/env.ts`.
- [ ] أداة فحص الدورات:
  ```powershell
  npm.cmd install -D madge dependency-cruiser knip
  npx madge --circular --extensions ts,tsx src
  ```
- [ ] حفظ صور/لقطات مرجعية للصفحات العشر الأساسية.

**البوابة G-S0:** البناء ناجح، لا دورات، والاستيرادات تعمل عبر `@/`.

---

### S1 — نقل `shared` (2 أيام)
- [ ] نقل مكونات `common` العامة إلى `shared/ui`.
- [ ] نقل الأيقونات إلى `shared/icons`.
- [ ] نقل `VideoPlayer` و`PdfViewer` إلى `shared/media`.
- [ ] نقل `ThemeContext` و`NotificationContext` إلى `shared/context`.
- [ ] إنشاء `index.ts` لكل مجلد عام.
- [ ] تحديث الاستيرادات تدريجيًا.
- [ ] عدم تغيير أي منطق.

**البوابة G-S1:** `build` ناجح، لا تغيير بصري، ولا استيرادات مكسورة.

---

### S2 — تفكيك `App.tsx` (2–3 أيام)
هذا أهم تحسين بنيوي في المشروع.

| الجزء الحالي | الهدف |
|---|---|
| `normalizeRoute` و`getAdminTabFromRoute` | `app/router/routeUtils.ts` |
| شجرة الـ providers | `app/providers/AppProviders.tsx` |
| `renderCurrentPage` وحالات الحماية | `app/router/routes.tsx` + `guards.tsx` |
| Navbar/Footer/hash listener | `app/layouts/AppShell.tsx` |
| الصفحات العامة | `app/pages/` |

**معيار القبول:**
- [ ] `App.tsx` ≤ 50 سطرًا.
- [ ] كل المسارات الحالية تعمل.
- [ ] حماية الأدمن والطالب كما هي.
- [ ] 404 كما هو.
- [ ] تبويبات الأدمن تُحفظ في الرابط.
- [ ] لا تغيير في السلوك.

---

### S3 — نقل الـ Features (5–7 أيام)
الترتيب من الأقل اعتمادًا إلى الأكثر:

1. **auth** + **onboarding**
2. **curriculum**
3. **progress**
4. **quiz**
5. **programming**
6. **billing**
7. **admin**
8. **dashboard** + **settings**

لكل Feature:
- [ ] `git mv` للملفات (حفاظًا على التاريخ).
- [ ] إنشاء `index.ts` بالواجهة العامة فقط.
- [ ] تحديث الاستيرادات إلى `@/features/...`.
- [ ] `npm.cmd run build`.
- [ ] فحص السيناريوهات المرتبطة.
- [ ] PR منفصل.

**البوابة G-S3:** لا استيرادات من المسارات القديمة، وكل feature لها واجهة عامة.

---

### S4 — البيانات والأنواع وطبقة الخدمات (2–3 أيام)
- [ ] نقل `data` إلى features.
- [ ] تقسيم `types/index.ts`:
  - `shared/types/common.ts` (User, Notification…)
  - `features/curriculum/types.ts`
  - `features/programming/types.ts`
  - `features/quiz/types.ts`
  - `features/progress/types.ts`
- [ ] إنشاء `features/*/api` أو `services` عند بدء Supabase.
- [ ] منع أي `localStorage` مباشر داخل المكونات؛ استخدم `shared/lib/storage.ts`.

**البوابة G-S4:** لا استيراد مباشر لـ `localStorage` من المكونات، ولا أنواع مكررة.

---

### S5 — الحدود والاختبارات (2 أيام)
- [ ] إضافة ESLint + `eslint-plugin-react-hooks` + `eslint-plugin-boundaries`.
- [ ] تفعيل `noUnusedLocals` و`noUnusedParameters`.
- [ ] إضافة قواعد `dependency-cruiser`:
  - shared لا يستورد features/app.
  - features لا تستورد app.
  - لا استيراد عميق بين features.
  - لا دورات.
- [ ] `knip` لكشف الملفات والتصديرات غير المستخدمة.
- [ ] إضافة اختبارات للحدود والمسارات.

**البوابة G-S5:** `lint` + `typecheck` + `test` + `build` خضراء.

---

### S6 — التنظيف والإغلاق (1 يوم)
- [ ] حذف المجلدات القديمة الفارغة.
- [ ] تحديث `README` بخريطة المشروع.
- [ ] تحديث `FIX-PLAN.md` بمسارات الملفات الجديدة.
- [ ] توثيق قواعد الاستيراد في `CONTRIBUTING.md`.
- [ ] وسم `structure-ok`.

---

## B5. تفكيك الملفات الضخمة

| الملف | الحجم الحالي | التفكيك المقترح |
|---|---|---|
| `App.tsx` | 354 سطرًا | router + providers + layouts |
| `CheckoutModal.tsx` | ~32 KB | `CheckoutStepper` + `PaymentStep` + `VoucherStep` + `useCheckout` |
| `PricingPage.tsx` | ~634 سطرًا | `PricingHero` + `PlanCard` + `ComparisonTable` + `FAQSection` |
| `LoginPage.tsx` | ~451 سطرًا | `LoginForm` + `PendingPlanNotice` + `DemoNotice` |
| `ProgressContext.tsx` | ~366 سطرًا | `progressSelectors.ts` + `progressMutations.ts` + `useProgressStorage.ts` |
| `QuizEngine.tsx` | ~351 سطرًا | `QuizTimer` + `QuestionCard` + `QuizNavigation` + `SubmitDialog` |

**الهدف:** الصفحة ≤ 150 سطرًا، المكوّن ≤ 200، الـ Context ≤ 250.

---

## B6. معايير الجودة النهائية

- [ ] `src` يحتوي فقط: `app`, `features`, `shared`, `assets`, `main.tsx`, `vite-env.d.ts`.
- [ ] لا مجلدات `components`, `pages`, `context`, `data` في الجذر.
- [ ] كل feature لها `index.ts`.
- [ ] لا استيراد عميق بين features.
- [ ] `madge` بلا دورات.
- [ ] `knip` بلا ملفات/تصديرات ميتة.
- [ ] `@/` مستخدم في كل الاستيرادات الداخلية.
- [ ] لا `any` ولا `console.*` في الإنتاج.
- [ ] `noUnusedLocals` و`noUnusedParameters` مفعّلان.
- [ ] اختبارات الدخان والوحدات خضراء.
- [ ] البناء ±5% من الحجم السابق.
- [ ] لا تغيير بصري أو سلوكي بسبب النقل.

---

## B7. مخاطر الهيكلة والتخفيف

| الخطر | الأثر | التخفيف |
|---|---|---|
| تضخم الـ diff | صعوبة المراجعة | PR لكل feature + `git mv` |
| كسر الاستيرادات | توقف البناء | مسار `@/` + بناء بعد كل خطوة |
| دورات بين الملفات | أخطاء غامضة | `madge` + `dependency-cruiser` |
| تعارض مع عمل آخر | فقدان تغييرات | تجميد قصير + فروع قصيرة العمر |
| نقل منطق بالخطأ | تغيير سلوك | منع تعديل المنطق في PR النقل |
| تعقيد زائد | إبطاء الفريق | feature-based مبسطة، لا FSD |
| نسيان ملف | شاشة مكسورة | `knip` + مصفوفة الدخان |

---

## 3. التسلسل الزمني الموصى به

| الأسبوع | العمل | البوابة |
|---|---|---|
| 1 | Git + React 19 + اختبارات دخان | G-R |
| 2 | `@/` + shared + تفكيك App | G-S0/G-S1/G-S2 |
| 3 | نقل auth + curriculum + progress | G-S3 (جزئي) |
| 4 | نقل quiz + programming + billing | G-S3 (جزئي) |
| 5 | نقل admin + dashboard + settings + الحدود | G-S5 |
| 6+ | بدء `FIX-PLAN` (المصادقة والاستحقاق) على البنية الجديدة | G1 |

### العلاقة بـ `FIX-PLAN.md`
- **T0-00 (Git)** شرط مسبق لهذه الخطة.
- **T0-01 وT0-06** يمكن تنفيذهما قبل ترقية React أو بعدها مباشرة.
- **المرحلة 1 (المصادقة)** تُنفذ بعد G-S2 على الأقل، لتجنب نقل كود المصادقة مرتين.
- **المرحلة 2 (منطق التقدم)** تُنفذ بعد نقل auth/curriculum/progress.
- **T5-01 (الأداء)** تُنفذ بعد استقرار الهيكلة، وليس أثناءها.

### مسار سريع (موصى به)
إذا كان الوقت ضاغطًا:
1. React 19 (أسبوع).
2. `@/` + shared + تفكيك App (أسبوع).
3. نقل auth/curriculum/progress فقط (أسبوع).
4. ابدأ `FIX-PLAN` فورًا.
5. انقل باقي الـ features عند لمسها في مهام لاحقة.

هذا يمنحك 80% من الفائدة في 3 أسابيع دون تجميد طويل.

---

## 4. بوابة القبول النهائية

### React 19
- [x] `npm.cmd ls react` → 19.3.1 فقط.
- [x] لا واجهات محذوفة.
- [x] `typecheck` + `build` + `test` خضراء.
- [x] 20/20 سيناريو.
- [x] لا أخطاء Console.
- [x] Rollback موثّق.

### الهيكلة
- [x] الشجرة المستهدفة مكتملة (`src/app`, `src/features`, `src/shared`).
- [x] كل feature لها `index.ts`.
- [x] لا دورات ولا استيرادات عميقة.
- [x] `@/` في كل مكان.
- [x] `App.tsx` ≤ 50 سطرًا (الآن 14 سطرًا في `src/app/App.tsx`).
- [x] تفكيك شجرة المسارات والمزودات (`routeUtils.ts`, `guards.tsx`, `AppProviders.tsx`, `AppShell.tsx`, `routes.tsx`).
- [x] حذف المسارات القديمة بالكامل دون أي مسار كسر.
- [x] `test` (17/17) + `build` خضراء 100%.
- [x] لا تغيير بصري أو منطقي غير مقصود.

---

## 5. أول 48 ساعة

```powershell
# 1) Git baseline
git init
git add .
git commit -m "baseline: pre React 19"
git tag pre-react19

# 2) فرع الترقية
git checkout -b chore/react-19

# 3) الترقية
npm.cmd install react@19.3.1 react-dom@19.3.1
npm.cmd install -D @types/react@19.3.0 @types/react-dom@19.3.0

# 4) فحص
npm.cmd ls react react-dom @types/react @types/react-dom --depth=0
npx tsc --noEmit
npm.cmd run build

# 5) تشغيل واختبار الدخان
npm.cmd run dev
```

**لا تبدأ الهيكلة قبل نجاح G-R.**

---

## 6. قرارات مؤجلة (خارج النطاق)

| القرار | السبب |
|---|---|
| Vite 8 | تغيير كبير في الأدوات؛ يُنفذ منفصلًا بعد React 19 |
| TypeScript 7 | قفزة كبيرة في المترجم؛ تحتاج تقييمًا مستقلًا |
| React Router | سيتغير سلوك التوجيه بالكامل؛ ليس جزءًا من الهيكلة |
| React Compiler | تحسين أداء اختياري بعد الاستقرار |
| FSD كاملة | تعقيد غير مبرر لحجم المشروع الحالي |
| Monorepo | لا حاجة الآن |
| React Three Fiber | ممكن بعد React 19، لكنه مسار منتج مستقل |

---

## 7. المصادر الرسمية

- React 19 Upgrade Guide: `https://react.dev/blog/2024/04/25/react-19-upgrade-guide`
- React 19 Release: `https://react.dev/blog/2024/12/05/react-19`
- React 19.2: `https://react.dev/blog/2025/10/01/react-19-2`
- TypeScript Codemods: `https://github.com/DefinitelyTyped/DefinitelyTyped/tree/master/types/react`
- React Codemods: `https://github.com/reactjs/react-codemod`
- React Testing Library: `https://testing-library.com/docs/react-testing-library/intro/`
- dependency-cruiser: `https://github.com/sverweij/dependency-cruiser`
- Madge: `https://github.com/pahen/madge`
- Knip: `https://github.com/webpro/knip`

---

## 8. الخلاصة

- **React 19.3.1 آمن لمشروعك:** لا توجد واجهات محذوفة، والاعتماديات تدعمه.
- **لا تخلط الترقية بالهيكلة:** أسبوع لـ React، ثم 2–3 أسابيع هيكلة تدريجية.
- **ابدأ بالأساس:** Git → React 19 → `@/` → shared → تفكيك `App` → نقل الـ features.
- **لا تنقل كل شيء دفعة واحدة:** PR لكل feature، وبناء بعد كل خطوة.
- **النتيجة:** React حديث، حدود واضحة، ملفات أصغر، وقابلية توسع حقيقية قبل بدء المصادقة والدفع.
