# Runbook النشر — Railway (Backend) + Vercel (Frontend)

تاريخ الإنشاء: 2026-05-12  
المشروع: Safrah / Tawlah  
Frontend: `https://tawlah.rest`  
Backend API: `https://api.tawlah.rest`

---

## 1) الهدف

هذا الدليل يشرح تنفيذ نشر الإنتاج خطوة بخطوة بشكل آمن ومتحكم:
- رفع وتشغيل Laravel API على Railway
- تشغيل Next.js Frontend على Vercel (auto-deploy)
- التحقق التشغيلي بعد النشر
- التعامل مع rollback عند الحاجة

---

## 2) المتطلبات قبل البدء

- [ ] صلاحية Owner على:
  - GitHub repos
  - Railway project
  - Vercel project
  - DNS provider
- [ ] نسخة Backup حديثة لقاعدة البيانات
- [ ] قائمة متغيرات البيئة جاهزة (Backend + Frontend)
- [ ] قناة incident/team communication جاهزة وقت الإطلاق

---

## 3) Git Repos (النسخ المعتمدة)

## Backend
- Repo: [muameltahsinali-oss/sufrahlogic](https://github.com/muameltahsinali-oss/sufrahlogic)
- Branch: `main`

## Frontend
- Repo: [muameltahsinali-oss/sufrahFrontend](https://github.com/muameltahsinali-oss/sufrahFrontend)
- Branch: `main`

---

## 4) نشر Backend على Railway

## 4.1 إنشاء/ربط المشروع
1. Railway -> `New Project`
2. اختر `Deploy from GitHub Repo`
3. اختر repo: `muameltahsinali-oss/sufrahlogic`
4. Root Directory: `/`

## 4.2 إعداد أوامر البناء والتشغيل

### Build Command
```bash
composer install --no-dev --optimize-autoloader --no-interaction
```

### Start Command
```bash
php artisan serve --host=0.0.0.0 --port=${PORT}
```

## 4.3 إضافة قاعدة البيانات
1. Railway Project -> `New` -> `Database` (MySQL أو PostgreSQL)
2. اربطها بنفس المشروع
3. انسخ قيم الاتصال لاستخدامها كـ env vars

## 4.4 Variables المطلوبة (Backend)

### App
- `APP_ENV=production`
- `APP_DEBUG=false`
- `APP_URL=https://api.tawlah.rest`
- `FRONTEND_URL=https://tawlah.rest`
- `CORS_ALLOWED_ORIGINS=https://tawlah.rest`
- `LOG_CHANNEL=stack`
- `LOG_LEVEL=info`

### APP_KEY
أنشئها مرة واحدة محليًا:
```bash
php artisan key:generate --show
```
ثم أضف الناتج:
- `APP_KEY=base64:...`

### Database (مثال MySQL)
- `DB_CONNECTION=mysql`
- `DB_HOST=...`
- `DB_PORT=...`
- `DB_DATABASE=...`
- `DB_USERNAME=...`
- `DB_PASSWORD=...`

### Sanctum / Auth
- `SANCTUM_STATEFUL_DOMAINS=tawlah.rest`
- `SANCTUM_TOKEN_EXPIRATION=10080`

### OTP / Twilio
- `TWILIO_SID=...`
- `TWILIO_ACCOUNT_SID=...`
- `TWILIO_AUTH_TOKEN=...`
- `TWILIO_VERIFY_SERVICE_SID=VA8e53e8f10512dc4780cc0f0cab1d3771`
- `TWILIO_VERIFY_CHANNEL=whatsapp` (أو `sms` إذا قوالب واتساب مرفوضة)
- `TWILIO_VERIFY_EMAIL_FALLBACK=muameltahsinali@gmail.com` (اختبار: إرسال OTP على الإيميل عند فشل واتساب — فعّل Email في Verify)
- `TWILIO_VERIFY_LOCALE=ar` (اختياري)
- `TWILIO_WHATSAPP_FROM=...`
- `TWILIO_VERIFY_SSL=true`

### AI (إذا مفعل)
- `GEMINI_API_KEY=...`
- `GEMINI_MODEL=gemini-2.0-flash`
- `GEMINI_BASE_URL=https://generativelanguage.googleapis.com/v1beta`

## 4.5 أوامر ما بعد النشر (مهمة)

نفذ من Railway shell/command:
```bash
php artisan migrate --force
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

إذا تستخدم queue:
```bash
php artisan queue:work --tries=3 --timeout=90
```

## 4.6 ربط دومين API
1. Railway Service -> `Domains`
2. Add domain: `api.tawlah.rest`
3. أضف DNS record حسب Railway target
4. انتظر SSL provisioning

تحقق:
```http
GET https://api.tawlah.rest/api/health
```

---

## 5) نشر Frontend على Vercel

بما أن auto-deploy مفعل:
- push على `main` في `sufrahFrontend` ينشر تلقائيًا.

## 5.1 متغيرات البيئة (Vercel)
- `NEXT_PUBLIC_API_BASE_URL=https://api.tawlah.rest/api`
- **استخراج المنيو من الصور (مسار Next `/api/ai/menu-photo`):**
  - `GEMINI_API_KEY=...` (مطلوب)
  - `GEMINI_MODEL=gemini-2.0-flash` (اختياري)
  - `GEMINI_BASE_URL=https://generativelanguage.googleapis.com/v1beta` (اختياري)

> مفاتيح `GEMINI_*` على Railway (Laravel) لا تكفي لمسار الصور؛ يجب ضبطها على مشروع Vercel أيضًا.

## 5.2 التحقق
- افتح: `https://tawlah.rest`
- تأكد عدم وجود runtime errors بالكونسول
- تأكد أن كل requests API تذهب إلى:
  - `https://api.tawlah.rest/api/...`

---

## 6) Smoke Test بعد النشر

- [ ] `GET /api/health` = 200
- [ ] OTP send/verify يعمل
- [ ] Owner login + dashboard access
- [ ] Cashier login -> `/dashboard/orders`
- [ ] Admin login -> `/admin`
- [ ] Rep scope enforcement (خارج النطاق = 403)
- [ ] Guest order placement يعمل
- [ ] **AI من صورة:** من لوحة المنيو رفع 1–3 صور → مراجعة النتائج → تأكيد → الأصناف تظهر في التحرير وتُحفظ عبر API
- [ ] **الخطط:** `/pricing` و`/dashboard/billing` تعرض Free/Pro بسعر **IQD** متسق
- [ ] لا يوجد 5xx spike في logs

---

## 7) Rollback Plan

## Trigger conditions
- Auth flow معطل لدور أساسي
- Cross-tenant write/security bypass
- فشل checkout/order path
- 5xx مرتفع بشكل مستمر

## Rollback levels
### L1 — Frontend rollback
- في Vercel: Promote previous stable deployment

### L2 — Backend rollback
- في Railway: رجوع لآخر deployment مستقر (أو إعادة deploy commit سابق)

### L3 — Data rollback
- إذا ظهر فساد بيانات: فعّل restore procedure من backup

## Post-rollback checks
- [ ] health endpoint
- [ ] auth flows
- [ ] order path
- [ ] admin visibility

---

## 8) ملاحظات تشغيلية مهمة

1. **Filesystem على Railway غير دائم**  
   لا تعتمد على local disk لتخزين ملفات مهمة. الأفضل object storage (S3/R2/Cloudinary).

2. **مراقبة مستمرة بعد الإطلاق**  
   أول 24 ساعة لازم يكون هناك متابعة لصيقة للـ logs/errors.

3. **قرار Go/No-Go**  
   يعتمد على evidence فعلي من smoke tests وليس فقط نجاح deployment.

