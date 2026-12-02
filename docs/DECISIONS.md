# القرارات المعمارية وقرارات المنتج — CodyTeens

وثيقة مرجعية توضح القرارات المعتمدة أثناء خطة الإصلاح الشاملة (`codyteens-fix-plan.md`).

## 1. الصف الثالث الثانوي (`grade-3`) — قرار المرحلة 0.4

- **القرار:** رفض وتعطيل `grade-3` صراحةً في الإصدار الحالي.
- **النطاق:** الصفوف المدعومة رسمياً هي فقط `grade-1` (الصف الأول الثانوي) و `grade-2` (الصف الثاني الثانوي).
- **التطبيق:**
  - واجهات التسجيل واختيار الصف تعرض `grade-1` و `grade-2` فقط.
  - مسارات الخادم (`/api/auth/session`، `/api/admin/students`، `/api/payments/orders`، `/api/progress`) ترفض أي `gradeId` غير `grade-1` أو `grade-2` (بما فيها `grade-3`) برمز `400 invalid_grade_id` عند التمرير الصريح.
  - `README.md` يوضح اقتصار المنصة الحالية على الصفين الأول والثاني الثانوي.

## 2. الدرس الأول في المسار البرمجي (`topic.order === 1`) — قرار المرحلة 1.6

- **القرار:** الموضوع الأول (`topic.order === 1`) في كل مسار برمجي يُعد **معاينة مجانية مقصودة**، بشرط ألا يكون المسار مقفلاً بالترم (مثل مسارات الترم الثاني في الصف الأول أثناء الترم الأول) أو مقفلاً إدارياً عبر `accessControl`.
- **التطبيق:**
  - في العميل (`isTopicLocked`): تسبق فحوصات القفل الإداري، والاستثناء الإداري (`free_preview`)، وقفل الترم فحص `if (topic.order === 1) return false;`.
  - على الخادم (`quizCatalog.ts`): يأخذ اختبار الموضوع الأول (`kind === 'topic'` والموضوع ترتيبه `order === 1`) `isFreePreview: true`، بينما تخضع الموضوعات التالية (`order > 1`) وجميع الاختبارات التراكمية (`topic_cumulative`) لفحص الاشتراك والتسلسل الكامل.
  - استثناءات الأدمن (`locked` و `term_locked`) تبقى ذات أولوية أعلى من المعاينة المجانية.

## 3. ملفات barrel للميزات — قرار المرحلة 3.4.3

- **القرار:** الاحتفاظ بملفات `src/features/*/index.ts`؛ فهي مستخدمة كنقاط دخول عامة للميزات، وليست ملفات غير مستخدمة تستدعي الحذف.

## 4. خط الأساس قبل بدء التنفيذ — المرحلة 0.2

- التاريخ: 2026-12-01 (على الالتزام `bbf2957`، الفرع الأساسي `main`).
- `npm run typecheck`: نجح (`exit 0`).
- `npm run lint`: نجح (`exit 0`).
- `npm test`: نجح (`19` ملف اختبار، `107` اختباراً).
- نسخة احتياطية لقاعدة البيانات: محفوظة خارج المستودع في `e:/codyteens-backups/2026-12-01/codyteens-backup.db`.
- **تحديث 2026-12-02 (الفرع `fix/phase-5-tooling`، الالتزام `062f655`):** عدد ملفات الاختبار الحالي `26` ملفاً في `src/__tests__/` (عدا `helpers/loadSeedDb.ts`، وهو ملف مساعد لا اختبار)، وعدد حالات الاختبار `135` حالة (`134` من `it()` وواحدة من `test()`) بعدّها من نصوص الملفات مباشرةً، من غير تشغيل الاختبارات. نتيجة تشغيل الاختبارات (نجاح/فشل) لم تُتحقق في هذه المهمة وتحتاج إلى تشغيل تحقق مستقل.

## 5. سقف `max-lines` الثاني وبنك الأسئلة — قرار المرحلة 5 (هيكلة)

- **القرار:** لا يُقسَّم `src/lib/server/masterQuizBank.ts` (543 سطراً)؛ فريق آخر يملك دالة التقييم فيه. بدلاً من ذلك أُزيل استثناؤه من قاعدة `max-lines` في `eslint.config.mjs`، وأُضيف سقف ثانٍ أعلى (`600` سطر، مع تخطي السطور الفارغة والتعليقات) يطبَّق على `src/**/data/**` و`src/**/__tests__/**` و`masterQuizBank.ts`، فلا يبقى أي مسار بلا سقف لنموّه.
- **التحقق:** أكبر عدد فعّال حالياً تحت السقف الثاني هو `575` سطراً (اختبار `phase1-security-hardening.test.ts`)، و`masterQuizBank.ts` نفسه `537` سطراً فعّالاً — أي أن السقف `600` يحدّ النمو مع إبقاء الملفات الحالية ناجحة.
- **في المقابل:** قُسِّم `src/features/programming/data/tracks/python.ts` (524 سطراً) إلى ملف لكل موضوع تحت `tracks/python/` (`topic-1.ts` … `topic-5.ts`) مع `index.ts` مجمّع، على غرار `curriculum/data/grade-1/`، وبقي شكل التصدير العام كما هو (`mockProgramming.ts` يعمل دون تغيير، والتحقق من المخطط عند التحميل كما هو).

## 6. شجرتا المزوّدين في `src/shell/providers.tsx` — قرار المرحلة 5 (هيكلة)

- **القرار:** تبقى الشجرتان منفصلتين ولا تُدمجان في شجرة واحدة.
- `RootProviders` في التخطيط الجذري (`src/app/layout.tsx`) لكل المسارات بما فيها التسويق: حدود الأخطاء، والثيم، والمصادقة، والإشعارات، والأسعار — وبلا حالة منهج أو تقدّم عمداً.
- `AuthenticatedAppProviders` (الاسم السابق `AppProviders`، وأعيدت تسميته ليوضح النطاق) في تخطيط `(app)` فقط: يحمل `CurriculumProvider` و`ProgressProvider` اللذين يحمّلان المنهج كاملاً والتقدّم الموثّق من الخادم.
- **لماذا لا يُدمجان:** الدمج كان سيفرض تحميل حالة المنهج والتقدّم على كل زائر لصفحات التسويق والأسعار، وسيكسر الاختبار الذي يؤكد أن `RootProviders` يعمل دون `CurriculumProvider` (`src/__tests__/design-improvements.test.tsx`).

## 7. استثناء تخطيط الميزات أحادية الصفحة — قرار المرحلة 5 (هيكلة)

- **القرار:** الميزات أحادية الصفحة تبقى مسطّحة، ولا تُفرض عليها بنية `pages/components/lib/model` كاملة: `dashboard` و`onboarding` صفحات فقط، و`settings` صفحات ومكوّنات بلا `lib/`/`model/`، و`marketing` مكوّنات فقط، و`design` ملف واحد (`DesignSystemSections.tsx`).
- تُضاف `lib/` أو `model/` إلى أيٍّ منها عند ظهور صفحة ثانية أو حالة مشتركة تستدعيها؛ التوحيد الكامل الآن كان سيحرّك ملفات دون فائدة سلوكية.

## 8. مجلد `.agents/` في الجذر — قرار المرحلة 5 (هيكلة)

- **القرار:** `.agents/` إعداد أدوات مقصود ومتعقَّب في git (مهارة `llm-council` لـ Claude Code، مع `.gitignore` خاص بها لمخرجات التقارير المولّدة)، وليس ملفات مؤقتة (scratch)؛ لا يُضاف إلى `.gitignore` ولا يُحذف.

## 9. إعادة تسمية ملفات السياسة — قرار المرحلة 5 (هيكلة)

- **القرار:** أُعيدت تسمية ملفي السياسة النقية للعميل `src/lib/accessControl.ts` ← `src/lib/accessControlPolicy.ts` و`src/lib/academicTerm.ts` ← `src/lib/academicTermPolicy.ts` لإنهاء تشابه الاسم الأساسي مع مخزني الخادم `src/lib/server/accessControlStore.ts` و`src/lib/server/academicTermStore.ts`، وحُدِّث كل استيراد في الريبو إلى المسارين الجديدين. ملفا `*Store.ts` بقيا كما هما.

## 10. قاعدة عرضي الحاوية — قرار المرحلة 5 (تصميم)

- **القرار:** عرضان فقط للحاوية، ولا يُعاد تدفق (reflow) أي تخطيط قائم لتوحيدهما:
  - **`max-w-[1200px]` — الهيكل والتسويق:** الشريط العلوي والتذييل (`Navbar.tsx`، `Footer.tsx`)، وأقسام التسويق (`HeroSection`، `BenefitsSection`، `StepsSection`، `TracksSection`، `PricingSection`، `FinalCtaSection`)، و`PricingPage`، و`StudentDashboardPage`، و`PlaygroundClient`، وصفحة التصميم (`src/app/design/page.tsx`).
  - **`max-w-5xl` — صفحات القراءة:** صفحات المنهج والتقدّم والإعدادات ذات المحتوى النصي الطويل (`TheoreticalCurriculumPage`، `LessonDetailPage`، `PracticalCurriculumPage`، `ProgrammingLanguagePage`، `ProgrammingTopicPage`، `ProgressReportPage`، `ProgrammingTopicQuizPage`، `SettingsPage`)، وبطاقات خطط الصف الأول (`PricingGrade1Plans.tsx`).
- **الاستثناء الوحيد:** `PricingProgrammingSection.tsx` يستخدم `max-w-6xl` للبطاقة الداكنة العريضة للباقة الشاملة؛ يُترك كما هو ولا يُعمَّم.
- لا يوجد `max-w-7xl` في الريبو؛ أي عرض جديد يختار أحد العرضين أعلاه ويُوثَّق هنا إن خرج عنهما.
- **تحديث المرحلة B2:** وُحّدت حاويات صفحات الاختبار الثلاث (`LessonQuizPage.tsx`، `CumulativeQuizPage.tsx`، `UnitExamPage.tsx`) من `max-w-4xl` إلى `max-w-5xl` لتطابق `ProgrammingTopicQuizPage.tsx` ضمن صفحات القراءة؛ وحالات «غير موجود/مغلق» فيها تبقى `max-w-3xl` كنمط رسائل ممركزة (كما في `LessonDetailPage.tsx`) وليست حاويات صفحات.
- **عروض ليست حاويات صفحات (تبقى كما هي):** عروض التدفق الممركزة (`LoginPage.tsx` بـ `max-w-md`، `SignUpPage.tsx` بـ `max-w-lg`، `GradeSelectionPage.tsx` بـ `max-w-4xl`)، وعروض المحتوى الداخلي في التسويق (`720px` لعناوين الأقسام، `800px` للأسئلة الشائعة، `640px` للدعوة الأخيرة، `880px` لشبكة الأسعار، `48ch` لنص البطل)، وعروض النوافذ والنماذج (`max-w-md/lg/xl`)، وعروض النصوص (`max-w-lg` للفقرات، `max-w-2xl` لورقة PDF).
- **بطاقات `Card` — الرموز الوحيدة للبطاقات:** `sm: p-4` و`md: p-5 sm:p-6` و`lg: p-5 sm:p-8` (33 استعمالاً لـ `lg`)؛ وُحّدت البطاقات/الترويسات المصنوعة يدوياً التي كانت `p-6 sm:p-8` (11 موضعاً) و`p-6 sm:p-7` (موضع واحد في `PracticalCurriculumPage.tsx`) إلى `p-5 sm:p-8` أي رمز `lg`. تبقى حشوات غير البطاقات كما هي: تخطيط الدخول (`SignUpPage.tsx`)، وورقة المستند (`PdfDocumentSheet.tsx` بـ `p-8 sm:p-12`)، وسطح الفيديو، وحالات الفراغ (`EmptyState.tsx`)، وعناوين الأكورديون وأشرطة الأدوات الكثيفة (`p-4 sm:p-5/6`).

## 11. اكتمال مسح الألوان خارج الرموز (`slate`/`rose`/`amber`) — المرحلة B1

- **القرار:** استُبدل كل استعمال لـ `slate`/`rose`/`amber` يوجد له مكافئ حقيقي في الرموز، وبقيت البقية مقصودة وموثّقة هنا لكل ملف؛ لا يُستبدل لون ثابت على سطح داكن ثابت برمزٍ يقلب مع الثيم.
- **ما استُبدل:**
  - نصوص/حدود باهتة `slate-400/300/200/100/600` على أسطح فاتحة ← `text-[var(--ink-muted)]` و`border-[var(--line)]` (`LoginPage.tsx`، `SignUpPage.tsx`، `PricingGrade1Term2Card.tsx`، `PricingComparisonFaq.tsx` — والأخير بـ `text-[var(--ink-muted)]/50` ليبقى رمز ✗ باهتاً).
  - تدرّجات/تحذيرات ذهبية `amber-500/*` و`text-amber-700/800/600` ← `bg-[var(--gold)]/*` و`text-[var(--gold-ink)]` (`Badge.tsx`، `LockedNotice.tsx`، `QuizEngine.tsx`، `QuizHeaderCard.tsx`، `QuizConfirmModal.tsx`، `PdfViewer.tsx`، `PdfDocumentSheet.tsx`، `AccordionUnit.tsx`، `CurriculumFiltersBar.tsx`، `StudentDashboardPage.tsx`، `DesignSystemSections.tsx`، `NotificationPopover.tsx`، `HeroSection.tsx`، `OnlinePaymentPanel.tsx`، `PlanSelector.tsx`، `PricingGrade1Term2Card.tsx`، `PricingGrade2Plans.tsx`، `PricingPage.tsx`، `navConfig.ts`، `Navbar.tsx` للغسيل الذهبي الخافت فقط).
  - صناديق الخطأ الوردية `rose-50/300/600/700` ← `bg-[var(--danger)]/10` و`border-[var(--danger)]/30` و`text-[var(--danger)]` (`QuizEngine.tsx`، `QuizHeaderCard.tsx`، `QuizConfirmModal.tsx`).
  - أيقونة الشمس في مبدّل الثيم وصفحة التصميم `text-amber-400/500` ← `text-[var(--gold)]` (`ThemeToggle.tsx`، `src/app/design/page.tsx`).
- **ما بقي مقصوداً (لا مكافئ رمزي حقيقي):**
  - `dark:text-slate-950` (ونظيره `dark:bg-slate-950/15` في `PricingHeroTabs.tsx`) على الأزرار الملوّنة (`Button.tsx`، `LoginPage.tsx`، `SignUpPage.tsx`، `LessonRow.tsx`، `UnitExamCard.tsx`، `CumulativeExamCard.tsx`، `AdminAccessPage.tsx`، `CurriculumFiltersBar.tsx`، `PricingHeroTabs.tsx`، `PricingGrade1Plans.tsx`، `PricingGrade2Plans.tsx`، `OnlinePaymentPanel.tsx`، `StudentDashboardPage.tsx`، `HeroSection.tsx`، `NavbarDesktopNav.tsx`، `NavbarUserControls.tsx`، `NavMobileDrawer.tsx`، `NotificationPopover.tsx`): النص أبيض في الفاتح وأسود قريب في الداكن لأن `--primary`/`--accent` تفتحان في الداكن؛ لا يوجد رمز «نص على لون» في النظام.
  - أسطح محرر الأكواد الداكنة الثابتة (`CodePlayground.tsx`، `EditorPane.tsx`، `EditorToolbar.tsx`، `ConsolePane.tsx`، `UniversalCodeEditor.tsx`، `languages.ts`): `bg-slate-950/900/800/700` و`text-slate-500/400/300/200` ونقاط نوافذ `rose-500`/`amber-500` بأسلوب macOS؛ المحرر داكن دائماً في الثيمين فلا يصح رمز يقلب مع الثيم، والتعليق في `globals.css` يوثّق ذلك.
  - أسطح الفيديو الداكنة الثابتة (`VideoPlayer.tsx`، `VideoFallbackView.tsx`) وحالات تحميل المحرر الداكنة (`PlaygroundClient.tsx`، `TopicPracticeMedia.tsx`) وكتلة الكود الداكنة (`TopicConceptSections.tsx`) ونافذة الكود في `TopicModal.tsx` (`bg-slate-900`): السبب نفسه — سطح داكن ثابت.
  - توهّجات ذهبية على أسطح داكنة ثابتة (`LoginBrandPanel.tsx`، `SignUpBrandPanel.tsx`، `Footer.tsx`، `Navbar.tsx` لحلقة الشعار، `PricingGrade1Plans.tsx` لتاج `text-amber-300` على شارة بنفسجية، `AnimatedBackground.tsx`): ذهبي فاتح ثابت على أخضر/بنفسجي داكن ثابت؛ رمز `--gold` في الفاتح بنّي داكن فيفسد التباين.
  - زر/شارة كهرمانية صلبة في `PricingProgrammingSection.tsx` (`bg-amber-400` و`hover:bg-amber-300` و`text-slate-950`) والبطاقة الداكنة المتدرجة `from-purple-900 via-indigo-900 to-slate-900`: لون العلامة الصلب مقصود كما في المسح السابق.
  - زر الوضع النشط `bg-amber-600` في `AccessModeButtons.tsx`: الكهرماني الداكن مقصود لحالة التفعيل؛ `--gold` بنّي مختلف الدرجة وليس مكافئاً.
- **التحقق:** `npm run typecheck` و`npm run lint` ناجحان، و`npm test` ‏`166/166` (مع فشل متقطع معروف مسبقاً في `practical-badges-contrast.test.tsx` يزول بإعادة التشغيل).

## 10. إلغاء الـ jti في الـ proxy — قرار الخطة الموحّدة 2.4

- **القرار:** لا يفحص `src/proxy.ts` إلغاء الـ `jti`؛ يُوثَّق القيد بدلاً من فحصه.
- **السبب:** `verifySession` يجب أن يعمل دون الوصول لقاعدة البيانات (ملف SQLite مملوك لخادم Node وليس للـ proxy)، وفتح الملف نفسه من عمليتين يعرّض القفل والاتساق للخطر — فالفحص في الـ proxy ليس رخيصاً ولا آمناً.
- **التغطية البديلة:** كل مسارات `/api/admin/*` تمر عبر `requireAdmin` وكل مسارات API الأخرى عبر `resolveAuthenticatedSession`، وكلاهما يرفض الـ `jti` الملغى (`isSessionJtiRevoked`). رمز مشرف ملغى قد يعرض هيكل صفحة الأدمن فقط، دون أي بيانات — كل بيانات الأدمن تأتي من مسارات API تفحص الإلغاء.
- **سياسة تغيير الصف (2.1):** يُسمح بتغيير الصف قبل أي اشتراك وقبل أي طلب دفع معلّق؛ بعد تفعيل اشتراك (وحدة أو ترم، مدفوع أو بفاوتشر) يُرفَض التغيير (`403 grade_change_blocked`)، وبوجود طلب دفع معلّق ساري يُرفَض (`409 pending_order`) لأن الطلب مُسعَّر للصف القديم والوفاء يمنح صف الطلب المخزّن — ولا يغيّره إلا المشرف عبر لوحة الطلاب، لأن الاستحقاقات مرتبطة بالصف. يُفرَض الفحصان داخل معاملة `updateStudentGrade` نفسها لا في المسار، فلا يتسابقا مع الكتابة.

## 11. تقدّم Grade-1 الإجمالي — قرار الخطة الموحّدة 0.1

- **المشكلة:** مسارا Grade-1 البرمجيان (Scratch وHTML) بلا مواضيع (`topics: []`)، فكان `getPracticalProgress` يعيد `0` وكان المتوسط الإجمالي `(نظري + 0) / 2` يسقف تقدّم طالب Grade-1 عند 50% حتى بعد إكمال كل المنهج النظري.
- **القرار:** يُحسب المتوسط الإجمالي على المكوّنات التي لها عناصر فقط: إن لم يكن للمكوّن العملي عناصر يُعاد المكوّن النظري وحده (والعكس)، وإن لم يكن لأي مكوّن عناصر يُعاد `0`. لا تُضاف مواضيع وهمية لمساري Scratch/HTML — ذلك محتوى جديد خارج نطاق الإصلاح.
- **التطبيق:** `src/features/progress/lib/progressCalculations.ts` (`getOverallProgress`) و`src/features/progress/model/useProgressDerived.ts`.

## 12. رسائل خطأ التسجيل — قرار الخطة الموحّدة 0.3

- **القرار:** يعرض نموذج التسجيل رسالة الخادم المحددة (بريد مكرر `409 email_exists`، تجاوز الحد `429`) بدل الرسالة العامة.
- **التطبيق:** `AuthContext.signup` يرمي `Error` برسالة الخادم عند `!res.ok`، و`useSignUpForm` يعرضها؛ فشل الشبكة يبقى رسالة عامة.

## 13. قرارات الخطة الموحّدة — المراحل 4–5

- **إيراد لوحة الأدمن (4.6):** يُحسب الإيراد من الطلبات المدفوعة فعلاً (`SUM(amount_piasters)` على `payment_orders WHERE status='paid'`) لا من الاشتراكات الحالية × الأسعار الحالية؛ منح الفاوتشر لا تُحسب إيراداً، والاستردادات لا تُحسب، وتغيير الأدمن للأسعار لا يحرّك الإيراد التاريخي. عدد الطلاب الدافعين = `user_id` مميزة لها طلبات مدفوعة. عدّادات الاشتراكات (ترم/وحدة/مجاني) تبقى من جدول الطلاب لأنها عدّادات لا إيراد.
- **التحقق من Paymob يفشل مغلقاً (4.1):** في الإنتاج، إن كان `PAYMOB_VERIFY_VIA_API` مفعّلاً (الافتراضي) و`PAYMOB_API_KEY` غائباً يرفض الـ webhook بـ `503 paymob_api_key_missing` قبل أي قبول بـ HMAC وحده. التعطيل الصريح يكون فقط بـ `PAYMOB_VERIFY_VIA_API=false`؛ بيئة التطوير/الاختبار لا تتغير.
- **تنظيف البيانات (4.2، 4.4، 5.5):** تُعلَّم الطلبات المعلّقة المنتهية `status='expired'` عند إنشاء أي طلب جديد (`purgeExpiredPendingOrders`) — لا تُحذف فيزيائياً، لكي يجد الدفع المتأخر الطلب ويأخذ `409 order_expired` قابلاً للاسترداد بدل `404 order_not_found` بمال غير محسوم؛ ولا يُحذف الصف إلا بعد 90 يوماً من انتهائه عبر سكربت `npm run cleanup`. وتُقصّ صفوف `session_revoked_jtis` الأقدم من عمر التوكن (7 أيام) عند كل إلغاء (`pruneExpiredRevokedJtis`). سكربت `npm run cleanup` (`scripts/cleanup-expired.mjs`) ينفّذ التنظيفين على قاعدة البيانات الحقيقية ويحترم `CODYTEENS_DATA_DIR`؛ ويرفض العمل تحت `VITEST` ولا ينشئ قاعدة بيانات إن لم توجد.
- **كلمة مرور E2E (5.1):** لا توجد كلمة مرور مشرف مكتوبة في `playwright.config.ts` أو ملفات `e2e/`؛ كلمة المرور الوهمية للخادم المعزول تأتي من `E2E_ADMIN_PASSWORD` فقط، والتشغيل بدونها يفشل برسالة واضحة: `E2E_ADMIN_PASSWORD='<random-password>' npm run test:e2e`.
- **شريط تنقّل الأدمن (5.3):** `AppShell` يخفي `Navbar` على `/admin/*` لأن تخطيط الأدمن له شريط جانبي ورأس خاصان به؛ إظهار الشريطين معاً كان ازدواجاً.
- **الإشعارات (5.3):** قائمة الإشعارات تبدأ فارغة؛ لا توجد إشعارات عيّنة مكتوبة. تظهر فقط الأحداث الحقيقية المضافة عبر `addNotification`، وما حُفظ سابقاً في `localStorage` يبقى كما هو.
- **الوصولية (5.2):** ممر `aria-*` على مكونات `src/shared/ui` التسعة التي كانت بلا سمات: `Avatar` (بديل الأحرف الأولى `role="img"`)، و`Badge` (أيقونة زخرفية `aria-hidden`)، و`Skeleton` (`aria-hidden`)، و`ErrorBoundary` (احتياطي الخطأ `role="alert"`)، و`LockedNotice` (`role="status"`)، و`Button` (`aria-busy` أثناء التحميل)، و`Input`/`Select` (`aria-invalid` و`aria-describedby` لرسائل الخطأ/الإرشاد)، و`Table` (`scope="col"` و`aria-busy` أثناء التحميل). `Card` التفاعلية كانت مهيأة أصلاً (`role="button"` و`tabIndex` ودعم لوحة المفاتيح) فلم تُغيَّر.
- **تقسيم الملفات الطويلة (5.4):** الحد 300 سطر خام (باستثناء ملفات البيانات و`__tests__` و`masterQuizBank`): `orders.ts` صار barrel يُعيد تصدير `orderCreation.ts` (إنشاء/تسعير) و`orderFulfillment.ts` (تنفيذ الـ webhook) و`orderRevocation.ts` (إلغاء الاسترداد)؛ و`route.ts` للطلبات سلّم التسليم للبوابة إلى `gatewayHandoff.ts`؛ و`vouchers.ts` سلّم الاستبدال إلى `voucherRedemption.ts`؛ و`AuthContext.tsx` سلّم تخزين الصف إلى `authGradeStorage.ts`. كل مسارات الاستيراد القديمة تبقى صالحة.
- **اختبارات Vitest (5.5):** `isolate: true` في `vitest.config.ts` — كل ملف اختبار يعمل في سجل وحدات خاص به؛ كل الملفات تعيد ضبط قاعدة الاختبار في `beforeEach` فلا تعتمد على حالة مشتركة بين الملفات.

## 14. قرارات جولة الدمج النهائية (تقارير Hermes + Integrify + DeepAI + OpenCode)

- **قاعدة تغيير الصف والطلب المعلّق (F5):** اختير المنع عند التغيير لا الرفض عند الوفاء: `PATCH /api/auth/grade` يرفض `409 pending_order` ما دام للمستخدم طلب دفع معلّق ساري، لأن الطلب مُسعَّر للصف القديم. الوفاء يمنح دائماً صف الطلب المخزّن ومبلغه المخزّن، فلا ينشأ تعارض أصلاً. تغيير المشرف للصف عبر لوحة الطلاب متعمَّد ولا يخضع للمنع؛ وفاء طلب قديم بعد تغيير إداري يمنح صف الطلب المخزّن.
- **الانتهاء الناعم للطلبات (F1):** `purgeExpiredPendingOrders` يعلّم `status='expired'` بدل `DELETE`؛ و`fulfillPaymentWebhook` يعيد `409 order_expired` للطلبات منتهية الصلاحية (قبل `order_not_pending`). الحذف الفيزيائي يقتصر على الصفوف المنتهية منذ أكثر من 90 يوماً في سكربت التنظيف.
- **إعادة استخدام الطلب المعلّق (E2):** `findFreshPendingOrder` يطابق `grade_id` و`amount_piasters` أيضاً، لا المستخدم والبوابة والخطة والوحدات فقط؛ فلا يُعاد استخدام طلب ترم grade-1 (200 ج.م) بعد التحويل إلى grade-2 (240 ج.م).
- **إعادة فتح Paymob (E3):** تُحفَظ `gateway_payment_url` على الطلب (هجرة 006) وتُعاد عند إعادة فتح الدفع بدل إنشاء دفعة Paymob ثانية لنفس الطلب المحلي؛ كما تُعاد مرجعية Fawry المخزّنة أصلاً.
- **استحقاقات الترم + الباقة (F7):** `resolveSubscriptionEntitlements` يدمج `grantedUnitIds` الممنوحة في وحدات الترم النهائية؛ فمشترك الترم الذي يدفع الباقة البرمجية أو يستبدل فاوتشرها يحتفظ بمساراتها الأربعة. ويُفكّ `prog-bundle-all` إلى مساراته الأربعة عند المنح والاستبدال.
- **أصل رسائل الـ sandbox (F3a/E6 — غير حقيقي):** `sandboxRunner.ts` يخزّن `e.origin` من رسالة `ready` ويرد عليه؛ والـ iframe المعزول (`sandbox="allow-scripts"` بلا `allow-same-origin`) أصله المعتم `'null'`، واستهداف `'null'` في `postMessage` هو الطريقة الصحيحة حسب المواصفة للوصول لأصل معتم، وصفحة `runner.html` تلتقط أصل الأب من أول رسالة `run` وترد عليه. لم يُغيَّر السلوك؛ وأُصلح اختبار `sandbox-runner.test.ts` ليلتقط الوسيط الثاني لـ `postMessage` ويؤكد أن الهدف `'null'`.
- **إلغاء الـ jti في الـ proxy (A7 — غير حقيقي كثغرة):** بالتصميم الموثّق في القسم 10: الـ proxy لا يصل لقاعدة البيانات، وفحص الإلغاء يُفرَض في `requireAdmin` و`resolveAuthenticatedSession`.
- **مفاتيح Fawry في نطاق الوحدة (C6 — غير حقيقي):** تُقرأ داخل `handOffToGateway` في `gatewayHandoff.ts` لا في نطاق الوحدة؛ وكذلك مفاتيح Paymob.
