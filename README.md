# منصة المتفوق | CodyTeens 2.0 للتعليم الثانوي والبرمجة

منصة تعليمية حديثة ومتكاملة (Arabic-first & RTL) مخصصة لطلاب المرحلة الثانوية المصرية:
- **الصف الأول الثانوي** (`grade-1`)
- **الصف الثاني الثانوي** (`grade-2`)
- *(ملاحظة: الصف الثالث الثانوي `grade-3` غير مفعّل ومرفوض صراحةً في الإصدار الحالي)*

تجمع المنصة بين شرح نواتج التعلم الوزارية، التدريب العملي المباشر عبر محرر أكواد ذكي متعدد اللغات (Python, JavaScript, HTML, C++, SQL)، ومحاكاة دقيقة لنظام امتحانات التابلت والتصحيح الفوري.

---

## 🚀 كيفية التشغيل (Local Development)

```bash
# تثبيت الاعتماديات
npm install

# تشغيل خادم التطوير (Next.js)
npm run dev

# فحص الأنواع الصارم (TypeScript)
npm run typecheck

# فحص جودة الكود والأسلوب (ESLint)
npm run lint

# تشغيل اختبارات الوحدة والمنطق (Vitest)
npm run test

# بناء النسخة الإنتاجية
npm run build

# تشغيل خادم الإنتاج
npm run start
```

يعمل خادم التطوير افتراضياً على:
**http://localhost:3000**

---

## 🛡️ الأمان والتحكم بالصلاحيات (Security & Access Control)

1. **المصادقة الآمنة وجلسات الخادم:**
   - جلسات مشفرة وموقعة بخوارزمية HMAC-SHA256 عبر ملف تعريف ارتباط محمي (`httpOnly`, `SameSite=Lax`, `Secure`).
   - تعتمد المنصة التحقق الصارم من كلمات المرور على الخادم عبر `/api/auth/session` وتمنع إصدار الجلسات دون كلمة مرور صالحة.
   - تحديد صلاحية المشرف (Admin) يتم حصرياً من الخادم عبر قائمة `ADMIN_EMAILS` الصريحة وكلمة مرور المشرف السرية (`ADMIN_PASSWORD`).

2. **حماية مسارات التعلم والاشتراكات:**
   - مسارات الدروس والاختبارات ولوحات المتابعة محمية عبر [src/proxy.ts](src/proxy.ts) على الخادم.
   - التحقق من الاستحقاق والاشتراكات يتم من الخادم عبر `/api/subscription`.
   - حماية كاملة من ثغرات التوجيه المفتوح (`Open Redirect`) عبر فحص `getSafeRedirectPath`.
   - ترويسات أمان معززة تشمل `Strict-Transport-Security` (HSTS) و `Content-Security-Policy` (CSP) و `X-Content-Type-Options: nosniff` و `X-Frame-Options: DENY`.
   - للتفاصيل المعمارية وتدفق المدفوعات والقرارات التصميمية راجع [معمارية النظام](docs/ARCHITECTURE.md) و[سجل القرارات](docs/DECISIONS.md).

---

## 🗺️ خريطة المسارات الرئيسية (Application Routes)

| المسار | الصفحة / المكون | الوصف |
| :--- | :--- | :--- |
| `/` | **الصفحة الرئيسية** | صفحة هبوط تفاعلية تعرّف بالمنهج، محرر الكود، وباقات الاشتراك. |
| `/login` | **تسجيل الدخول** | نموذج دخول مؤمن ومحمي ضد التوجيه المفتوح. |
| `/signup` | **إنشاء حساب جديد** | تسجيل طالب جديد مع اختيار الصف ورقم ولي الأمر. |
| `/pricing` | **باقات الاشتراك** | عرض باقة الترم الكامل والوحدات المنفصلة مع نافذة الشحن. |
| `/dashboard` | **لوحة الطالب** | متابعة التعلم ("آخر درس وصلت له") والنتائج والتقارير. |
| `/curriculum` | **المنهج النظري** | وحدات دراسية تفاعلية مع نظام القفل التسلسلي واختبارات الوحدات. |
| `/curriculum/lesson/:id` | **صفحة الدرس** | شروحات تفاعلية، مستعرض الملخصات، واختبار "اختبر فهمك". |
| `/programming` | **المسار العملي** | مسارات البرمجة وقواعد البيانات مع بطاقات الموضوعات. |
| `/programming/topic/:id` | **الموضوع البرمجي** | محرر أكواد تفاعلي متعدد اللغات واختبار المهارات العملية. |
| `/progress` | **سجل الإنجاز والدرجات** | إحصائيات دقيقة، متوسط الدرجات، وسجل الاختبارات. |
| `/admin` | **لوحة تحكم الإدارة** | إدارة المناهج والأسئلة والطلاب (تتطلب حساب مشرف معتمد). |

---

## 🧪 الاختبارات و CI Quality Gate

تتضمن المنصة خط عمل مستمر (GitHub Actions CI) في `.github/workflows/ci.yml` ينفذ على كل دمج:
- `npm run typecheck`: فحص TypeScript بنسبة 0 أخطاء.
- `npm run lint`: فحص ESLint بنسبة 0 أخطاء و 0 تحذيرات.
- `npm run test`: تشغيل 36+ اختبار وحدة لمنطق التقدم والاشتراكات والمصادقة.
- `npm run build`: بناء كامل للإنتاج والتحقق من سلامة كافة المسارات الثابتة والديناميكية.

---

## 🚀 متطلبات واستراتيجية النشر (Production Deployment & Storage Strategy)

1. **متطلبات بيئة التشغيل (Node.js Runtime):**
   - يتطلب المشروع **Node.js الإصدار 22.13.0 أو أحدث** (محدد في `engines` داخل `package.json`) لتوفير الدعم المدمج لمحرك `node:sqlite` عالي الأداء مع وضع `WAL` والمفاتيح الأجنبية.

2. **التخزين الدائم (Persistent Storage & Volumes):**
   - تحفظ قاعدة بيانات المنصة في المسار المحلي `./data/codyteens.db`.
   - في بيئات الاستضافة السحابية عديمة الخوادم (Serverless) مثل Vercel المجردة، نظام الملفات مؤقت (ephemeral) وتفقد البيانات عند إعادة تشغيل الحاوية.
   - **الاستضافة الموصى بها للإنتاج:**
     - خادم افتراضي خاص (VPS) مثل Hetzner أو DigitalOcean أو AWS EC2.
     - أو خدمة حاويات مثل Railway أو Fly.io مع **Persistent Volume** مربوط بالمجلد `/app/data`.
     - في بيئة Docker (باستخدام `Dockerfile` المرفق):
       ```bash
       docker build -t codyteens:latest .
       docker run -d --name codyteens -p 3000:3000 \
         --env-file .env.production \
         -v /var/codyteens/data:/app/data \
         codyteens:latest
       ```

3. **توليد أيقونات PWA من المصدر (`public/logo-mascot-badge.png`):**
   ```bash
   node scripts/make-icons.mjs
   ```
   يُعيد توليد `public/icon-192.png` و `public/icon-512.png` بشكل حتمي.

4. **خطة النسخ الاحتياطي الدوري (Database Backups):**
   - يدعم `node:sqlite` النسخ الآمن أثناء التشغيل (Online Backup API / CLI).
   - أمر النسخ الاحتياطي عبر Cron Job يومياً:
     ```bash
     sqlite3 /app/data/codyteens.db ".backup '/app/backups/codyteens-$(date +%Y%m%d_%H%M%S).db'"
     ```

5. **متغيرات البيئة الإنتاجية المطلوبة (.env.production):**
   - `SESSION_SECRET`: مفتاح سري لتوقيع HMAC (32 حرفاً على الأقل).
   - `ADMIN_EMAILS`: قائمة البريد الإلكتروني للمشرفين المعتمدين مفصولة بفواصل.
   - `ADMIN_PASSWORD` أو `ADMIN_PASSWORD_HASH`: كلمة مرور المشرف السرية أو تجزئتها بصيغة `salt:hash`.
   - `NEXT_PUBLIC_SITE_URL`: الرابط الرسمي للإنتاج (`https://codyteens.edu.eg`).
   - `CODYTEENS_DATA_DIR` *(اختياري)*: مسار بديل لمجلد قاعدة البيانات SQLite (الافتراضي `./data`).
   - `PAYMOB_API_KEY` و`PAYMOB_HMAC_SECRET` / `FAWRY_MERCHANT_CODE` و`FAWRY_SECURITY_KEY` *(اختياري)*: لتفعيل بوابات الدفع الإلكتروني وWebhooks الموقّعة.
   - فحص الجاهزية والصحة: `GET /api/health` يتحقق من اتصال قاعدة البيانات (`HEALTHCHECK` مدمج في `Dockerfile` مع `output: 'standalone'`).

