# Sufrah Deploy Checklist

تاريخ: 2026-04-14  
آخر تحديث: 2026-05-14 (Gemini صور + خطط IQD)

هذا الملف Checklist عملي قبل النشر على Production.

---

## 1) Environment

- ضبط `NEXT_PUBLIC_API_BASE_URL` بصيغة صريحة:
  - legacy: `https://api.example.com/api`
  - versioned: `https://api.example.com/api/v2`
  - مهم: لا تستخدم صيغة تنتهي بـ `/api/v2/api`.
- التأكد أن CORS في Laravel يسمح دومين الواجهة.
- التأكد من إعداد Sanctum للدومين/الكوكيز حسب بيئة الإنتاج.
- تفعيل مفاتيح Pusher (إن كنت تريد realtime).
- التأكد من `APP_URL` و`ASSET_URL` في backend.
- ربط storage public (`php artisan storage:link`) على السيرفر — بدون Shell: استخدم `backend/railway.toml` (build) أو Railway CLI `railway run php artisan storage:link --force` أو أضف الأمر في **Settings → Deploy → Start Command** قبل أمر التشغيل الحالي.

### 1.1) Gemini — استخراج المنيو من الصور (Next.js فقط)

مسار `POST /api/ai/menu-photo` يعمل على **سيرفر الفرونت** (Vercel / أي host لـ Next). بدون المتغيرات التالية سيرجع المسار خطأ واضح (مثلاً مفتاح ناقص).

على **Vercel (Frontend project)** أضف:

- `GEMINI_API_KEY` — مطلوب
- `GEMINI_MODEL` — اختياري (افتراضي: `gemini-2.0-flash`)
- `GEMINI_BASE_URL` — اختياري (افتراضي: `https://generativelanguage.googleapis.com/v1beta`)

ملاحظة: مفاتيح `GEMINI_`* في **Laravel** تخص مسار النص `POST /ai/menu/parse` إن كان مفعّلاً هناك؛ **لا** تغني عن إعداد المفتاح على Vercel لمسار الصور.

- المسار يتطلب **Bearer** (مالك أو مسؤول منصة) ويطبّق **rate limit** افتراضياً (12/مستخدم/ساعة، 30/IP/ساعة — قابلة للتعديل عبر `MENU_PHOTO_RATE_*` في `.env.example`).
- **Middleware** يحمي `/dashboard` و`/sales` و`/rep` و`/admin` عبر cookie `safrah_session_v1` (يُضبط عند تسجيل الدخول مع التوكن في `localStorage`).

### 1.2) الخطط Free / Pro (عرض موحّد)

- التحقق أن `/pricing` والصفحة الرئيسية تعرضان **IQD** وليس USD.
- التحقق أن `/dashboard/billing` يعرض نفس سعر Pro (مصدر واحد: `lib/saas/planCatalog.js`).

---

## 2) Build & Quality Gates

- تشغيل Frontend lint: `npm run lint`.
- تشغيل Frontend build: `npm run build`.
- تشغيل E2E (mock API + طلب عام + لوحة الطلبات): `npx playwright test tests/e2e/order-flow.spec.js`.
- تشغيل Backend tests: `php artisan test`.
- فحص Staging (OTP / orders / uploads):  
  `STAGING_API_URL=https://... STAGING_TEST_PHONE=+964... STAGING_OWNER_TOKEN=... STAGING_MENU_ID=... node scripts/staging-smoke.mjs`
- **ملاحظة:** `POST /orders` قد يعيد `403` (حماية bot) على الإنتاج — يُعتبر نجاحاً في smoke إذا كان `/health` يعمل.
- التأكد من عدم وجود أخطاء في console/runtime للصفحات الأساسية.

### 2.1) Sentry (Vercel — مشروع Frontend)

على **Vercel → Settings → Environment Variables**:

| المتغير | القيمة |
|---------|--------|
| `NEXT_PUBLIC_SENTRY_DSN` | DSN من مشروع Sentry |
| `NEXT_PUBLIC_APP_ENV` | `production` أو `staging` |
| `SENTRY_TRACES_SAMPLE_RATE` | `0.1` (اختياري) |

**التحقق بعد النشر:**

1. افتح أي صفحة عامة ثم من DevTools نفّذ: `throw new Error("Sentry smoke test")` داخل معالج حدث (أو استخدم زر يطلق خطأ في staging).
2. تأكد من ظهور الحدث في Sentry خلال دقائق.
3. الكود جاهز في `instrumentation-client.js` و`lib/observability/sentryOptions.js` — لا يُفعَّل بدون DSN.

### 2.2) vercel.json

لا يوجد `vercel.json` في الريبو — الـ API على Railway منفصل. لا تُضف `experimentalServices.backend` إلا إذا نُشر backend داخل نفس مشروع Vercel.

---

## 3) Database & Migrations

- أخذ backup قبل migration.
- تشغيل migration: `php artisan migrate --force`.
- التأكد من سلامة الجداول المرتبطة بـ:
  - users / menus / categories / items / orders / order_items
  - pivot لعلاقة الكاشير مع المنيوهات

---

## 4) Security

- تفعيل HTTPS فقط.
- مراجعة سياسات CORS وAllowed Origins.
- التحقق من صحة Role middleware (`owner` / `cashier`).
- منع أي endpoint من الوصول عبر menu غير مملوك.
- إضافة rate limiting على `POST /api/orders`.
- تفعيل middleware idempotency على `POST /api/orders` والتأكد من إلزام `Idempotency-Key`.
- مراجعة سياسة replay:
  - نفس `Idempotency-Key` + نفس payload خلال 24 ساعة => نفس الاستجابة.
  - نفس المفتاح مع payload مختلف => رفض `409`.
- إخفاء مفاتيح حساسة من logs.

---

## 5) Storage & Uploads

- اختبار رفع `logo`, `cover`, `item` في الإنتاج.
- التأكد من حجم الرفع وسياسات الملفات.
- التأكد من صلاحيات مجلدات التخزين.
- التأكد أن روابط الصور العامة تعمل من الـCDN/السيرفر.

---

## 6) Functional Smoke Tests

- Register/Login/Logout.
- إنشاء Menu جديد + تعديل slug/template/settings.
- CRUD كامل للفئات.
- CRUD كامل للأصناف + تغيير التوافر.
- استيراد CSV للأصناف.
- **استيراد من صور المنيو الورقي (AI):** رفع صورة واحدة أو أكثر من لوحة الأصناف → مراجعة النتائج → تأكيد الإنشاء أو الاستيراد للمنيو الحالي → ظهور التصنيفات/الأصناف في الـ API.
- زيارة `/{slug}` وعرض المنيو.
- إتمام طلب حقيقي من الواجهة العامة.
- إعادة إرسال نفس الطلب بنفس `Idempotency-Key` والتأكد من replay بدون إنشاء Order ثاني.
- إعادة إرسال نفس المفتاح مع payload مختلف والتأكد من `409`.
- ظهور الطلب في `/dashboard/orders`.
- تحديث حالة الطلب.
- عرض analytics وQR.
- اختبار Staff Management (create cashier + assign menus).

---

## 7) Performance

- التحقق من Core Web Vitals للصفحة الرئيسية و`/{slug}`.
- ضغط الصور الكبيرة.
- التأكد من عدم تحميل مكتبات ثقيلة في مسارات غير لازمة.
- مراقبة زمن استجابة endpoints الأكثر استخدامًا.

---

## 8) Monitoring & Ops

- إعداد logging مركزي للأخطاء (frontend + backend).
- إعداد alerting لأخطاء 5xx وارتفاع latency.
- إعداد health check endpoint على backend.
- توثيق rollback plan واضح.

---

## 9) Go/No-Go

- كل البنود High priority مكتملة.
- QA sign-off.
- Product sign-off.
- backup + rollback verified.
- إعلان وقت النشر وفترة مراقبة ما بعد الإطلاق.

