# معمارية النظام وتدفق البيانات — CodyTeens

توثيق معماري يشرح طبقات النظام، قواعد الفصل بين الخادم والعميل، مكان المحتوى والبيانات، وتدفق الدفع والاشتراك والتصحيح.

## 1. الطبقات الرئيسية وحدود الاستيراد (`architecture`)

1. **طبقة التوجيه والحماية (`src/proxy.ts` + `src/app/`)**:
   - تعمل `src/proxy.ts` (Next.js 16 Node proxy) على مسارات `/admin/*` ومسارات التعلم الخاصة، وتتحقق من توقيع الجلسة (`SESSION_SECRET`) وصلاحية المشرف (`ADMIN_EMAILS`).
   - مسارات الصفحات داخل `src/app/` نحيلة وتفوّض العرض والمنطق إلى صفحات الميزات (`src/features/*/pages/`).
   - واجهات API داخل `src/app/api/*` تطبق فحص المصدر (`validateOrigin`) وتستعمل `resolveAuthenticatedSession` للتحقق من `session_version` و`password_changed_at` وإعادة التحقق من `ADMIN_EMAILS`.
2. **طبقة الأعمال والخادم (`src/lib/server/`)**:
   - محظور استيراد أي ملف من `@/lib/server/*` داخل `src/features/`, `src/shell/`, `src/shared/` عبر قاعدة ESLint `no-restricted-imports`.
   - `db/`: حزمة مقسمة إلى وحدات صغيرة (`connection.ts`, `schema.ts`, `migrations/index.ts`, `users.ts`, `vouchers.ts`, `voucherRedemption.ts`, `students.ts`, `progress.ts`, `rateLimit.ts`, `entitlements.ts`, `settings.ts`, `sessionRevocations.ts`).
   - `accessControlStore.ts` و`academicTermStore.ts`: قراءة وكتابة إعدادات القفل/الفتح والفصل الدراسي في SQLite (مفصولة بالاسم عن دوال السياسة النقية للعميل في `src/lib/accessControlPolicy.ts` و`src/lib/academicTermPolicy.ts`).
   - `quizCatalog.ts`, `quizAuthorization.ts`, `masterQuizBank.ts`: فهرس الاختبارات، فحص الصلاحيات والتسلسل على الخادم، والتصحيح الحصري.
   - `payments/`: إنشاء الطلبات وتسعيرها في `orderCreation.ts`، والتنفيذ عند الـ webhook في `orderFulfillment.ts`، والإلغاء عند الاسترداد في `orderRevocation.ts` — والثلاثة يُعاد تصديرها من barrel ‏`orders.ts` فتبقى كل مسارات الاستيراد القديمة صالحة. محوّلات البوابات في `gatewayClient.ts` والتحقق من التوقيع في `providers.ts`، وتسليم الطلب للبوابة في `src/app/api/payments/orders/gatewayHandoff.ts`.
3. **طبقة الهيكل والتشغيل (`src/shell/`)**:
   - `providers.tsx`: نقطة توحيد المزودات (`RootProviders` للجذر، و`AppProviders` داخل `(app)/layout.tsx` لتحميل `CurriculumProvider` و`ProgressProvider` عند الحاجة فقط).
   - `guards.tsx` و`layouts/` لإدارة التنقل والقوائم.
4. **طبقة الميزات والمشتركات (`src/features/` + `src/shared/`)**:
   - كل ميزة (`auth`, `admin`, `billing`, `curriculum`, `dashboard`, `marketing`, `onboarding`, `programming`, `progress`, `quiz`, `settings`) تحتوي على `components/`, `model/`, `pages/`, و`data/` أو `lib/`.
   - الخدمات الخاصة بالميزة تعيش داخلها (مثل `src/features/admin/lib/adminControlService.ts`).

## 2. تدفق الدفع والاشتراك وربط `merchant_order_id`

### أ) الشحن عبر كود السنتر (`/api/subscription`)
1. يرسل الطالب المسجل `POST /api/subscription` مع `{ action: 'redeem', code, unitId? }`.
2. يتحقق الخادم من `resolveAuthenticatedSession(request)` ويرفض الجلسات اليتيمة أو المبطلة فوراً (`401`/`404`).
3. داخل معاملة SQLite فورية (`BEGIN IMMEDIATE TRANSACTION` في `redeemVoucherTransaction`):
   - يتأكد من وجود المستخدم والكود ونشاطه ومطابقة الصف الدراسي وعدم تكرار الاستخدام لنفس الطالب.
   - ينفذ تحديثاً شرطياً ذرياً:
     `UPDATE vouchers SET used_count = used_count + 1 WHERE code = ? AND used_count < max_uses AND is_active = 1`.
   - يسجل الاستبدال في `voucher_redemptions` ويحدث جدولي `users` و`progress`.
4. يُصدر الخادم كوكي جلسة محدثاً بالاستحقاقات الجديدة.

### ب) الدفع الإلكتروني عبر Paymob / Fawry (`merchant_order_id`)
1. **إنشاء الطلب (`POST /api/payments/orders`)**:
   - يتحقق من الطالب من قاعدة البيانات (`auth.user.id` و`auth.user.grade_id`) ويرفض أي محاولة من العميل لتمرير `merchant_order_id` أو `orderId` أو `userId` أو `amountPiasters`.
   - يحسب الخادم السعر بالقرش (`amount_piasters`) من `getMergedPricing()`: الخطة `term-1` تسعّر `term1Plan.price` (110 جنيه لـ Grade-1) و`term-2` تسعّر `term2Plan.price`، و`term` تسعّر الترم الكامل، والحزمة البرمجية (`bundle`) تسعّر 220 جنيهاً — لا تُحاسَب أبداً بسعر الترم الكامل. ويولد معرف طلب عشوائياً حصرياً على الخادم بصيغة `ord_<UUID>` (`payment_orders.id`) بحالة ابتدائية `pending` و`expires_at` بعد 24 ساعة.
   - إذا وُجد طلب `pending` ساري لنفس المستخدم والبوابة والخطة والوحدات يُعاد استخدامه بدلاً من إنشاء طلب مكرر (`findFreshPendingOrder`).
   - الطلبات المعلّقة المنتهية لا تُنفَّذ (`order_expired`) وتُحذف عند إنشاء أي طلب جديد (`purgeExpiredPendingOrders`)، كما يمكن حذفها دورياً عبر `npm run cleanup` (`scripts/cleanup-expired.mjs`) الذي يحذف أيضاً صفوف `session_revoked_jtis` المنتهية.
2. **تسليم البوابة (server-side hand-off)** — يتم في نفس طلب الإنشاء، ولا يُعرض إنشاء الطلب كنجاح بدونه:
   - **Paymob**: `auth token` ← `POST /api/auth/tokens` بـ `PAYMOB_API_KEY`، ثم تسجيل الطلب لدى Paymob عبر `POST /api/ecommerce/orders` (`merchant_order_id` = `ord_…` المحلي) وتُحفظ قيمة `paymob_order_id` المُعادة على الطلب المحلي، ثم intention عبر `POST /api/acceptance/payment_keys` (`amount_cents` بالقرش، `currency: EGP`، `order_id` = رقم طلب Paymob، و`integration_id` من `PAYMOB_INTEGRATION_ID`)، ثم رابط الدفع المستضاف `https://accept.paymob.com/api/acceptance/iframes/{PAYMOB_IFRAME_ID}?payment_token=…` ويُرجع كـ `paymentUrl`. استدعاءات البوابة تمر عبر `gatewayClient.ts` بدالة `fetch` قابلة للحقن لتسهيل اختبارها.
   - **Fawry**: إنشاء charge عبر `POST /ECommerceWeb/Fawry/payments/charge` (`merchantRefNumber` = `ord_…`، و`merchantCode` من `FAWRY_MERCHANT_CODE`، وتوقيع SHA-256 بمفتاح `FAWRY_SECURITY_KEY`) ويُرجع `fawryRefNumber` كـ `paymentReference` يدفع به الطالب من منافذ فوري (لا يوجد رابط استضافه لهذه الطريقة)؛ تُحفظ قيمة `gateway_charge_ref` على الطلب، فعند إعادة فتح الدفع لنفس الطلب المعلّق يُعاد نفس المرجع دون إنشاء charge مكرر بنفس `merchantRefNumber`.
   - عند غياب متغيرات البوابة يرجع `501 gateway_not_configured`، وعند فشل الاتصال بالبوابة يرجع `502 gateway_error` والطلب يبقى `pending` قابلاً لإعادة المحاولة. لا توجد بيانات اعتماد حية للبوابات في الريبو، والتدفق منفَّذ كودياً فقط دون تحقق حي.
3. **معالجة الـ Webhook (`POST /api/webhooks/payments/[provider]`)**:
   - يحد معدل محاولات التوقيع الفاشلة (`webhook:sig-fail:*`) دون التأثير على الطلبات الموقعة الصحيحة. مفتاح الحد يعتمد على IP العميل من `getClientIp`، لذا يجب ضبط `TRUST_PROXY` حسب بيئة النشر الحقيقية (Cloudflare/Nginx/Vercel) وإلا انهار المفتاح على `127.0.0.1` — انظر `docs/ops.md`.
   - يتحقق من توقيع HMAC-SHA512 (Paymob) أو SHA-256 (Fawry).
   - يرفض المعاملات المستردة أو الملغاة أو الخاطئة (`is_refunded`, `is_voided`, `error_occured`) ويتحقق من `currency === 'EGP'` (فحص عملة Fawry غير مشروط: غياب العملة مرفوض).
   - يشترط `is_capture` الحقيقي في Paymob: معاملة `is_auth` دون capture لا تمنح اشتراكاً، سواء في فحص الـ Webhook أو في التأكيد عبر API.
   - تأكيد حالة المعاملة عبر Paymob API مفعّل افتراضياً في الإنتاج، ويُعطَّل صراحة فقط بـ `PAYMOB_VERIFY_VIA_API=false`.
   - المعاملة المستردة/الملغاة الموثقة (Paymob `is_refunded`/`is_voided` أو Fawry `REFUNDED`/`CHARGEBACK`) تستدعي `revokePaymentOrder`: الطلب يتحول إلى `refunded` وتُلغى الوحدات الممنوحة، ويُسجَّل الحدث بدلاً من إسقاطه.
   - يشترط وجود `merchant_order_id` بصيغة `ord_*`.
   - داخل معاملة ذرية (`fulfillPaymentWebhook`): يتحقق من عدم تكرار `event_id` في `payment_webhook_events`، ويشترط `status = 'pending'` عبر `UPDATE payment_orders SET status = 'paid' ... WHERE id = ? AND status = 'pending'` (صفوف متأثرة صفراً تعني `409 order_not_pending`، وليست نجاحاً صامتاً)، وتسليم `paid` مكرر يُسجَّل كصف تدقيق ثم يُرجع `idempotent: true` دون إعادة منح، ثم يحدث جدولي `users` و`progress` معاً (صف `progress` يُنشأ عند غيابه عبر `INSERT ... ON CONFLICT DO UPDATE`).

## 3. أين يعيش المحتوى والتقييم؟

- **المحتوى النظري**: مقسم حسب الصف والوحدة في `src/features/curriculum/data/grade-1/` و`src/features/curriculum/data/grade-2/` وتُجمع عبر `src/features/curriculum/data/mockCurriculum.ts`.
- **المسارات البرمجية**: مقسمة حسب المسار في `src/features/programming/data/tracks/` (`scratch`, `html`, `python`, `javascript`) وتُجمع عبر `src/features/programming/data/mockProgramming.ts`.
- **مفاتيح الإجابات والتفسيرات والتصحيح**: حصراً على الخادم في `src/lib/server/masterQuizBank.ts` و`src/lib/server/quizCatalog.ts`.
- **تقدم الطالب ومحاولات الاختبارات**: في SQLite (`progress` و`quiz_attempts`).
