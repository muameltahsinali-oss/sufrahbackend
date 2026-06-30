# دليل تفعيل Cloudflare R2 — طاولة (Tawlah)

دليل عملي خطوة بخطوة لتفعيل R2 وربطه بالـ API (Railway) والواجهة (Vercel) حتى **لا تختفي الصور بعد أي نشر**.

| العنصر | القيمة |
|--------|--------|
| CDN | `https://cdn.tawlah.rest` |
| Bucket | `tawlah-assets` |
| API | `https://api.tawlah.rest` |
| الواجهة | `https://tawlah.rest` |
| Backend repo | `sufrahlogic` |
| Frontend repo | `Safrah` / `sufrahFrontend` |

---

## لماذا R2؟

Railway يستخدم **قرصاً مؤقتاً** داخل الحاوية. كل `redeploy` يمسح الملفات في `storage/app/public` بينما قاعدة البيانات تحتفظ بالمسارات → روابط مثل:

`https://api.tawlah.rest/storage/safrah/menus/92/items/xxx.jpg` → **404**

R2 يخزّن الصور **خارج** الحاوية على Cloudflare، والروابط الجديدة تكون:

`https://cdn.tawlah.rest/restaurants/92/items/uuid.webp` → **تبقى بعد أي نشر**

> **تنبيه:** الصور التي رُفعت قبل تفعيل R2 **لا تُسترجَع** بدون نسخة احتياطية. يجب إعادة رفعها يدوياً من الداشبورد.

---

## نظرة عامة (5 مراحل)

```
1. Cloudflare  → إنشاء Bucket + Token + cdn.tawlah.rest + CORS
2. Railway     → متغيرات R2 + redeploy API
3. Vercel      → NEXT_PUBLIC_CDN_URL + redeploy Frontend
4. تحقق        → رفع تجريبي + redeploy + CDN 200
5. محتوى قديم  → إعادة رفع اللوغو والأصناف يدوياً
```

**الكود جاهز** في المشروع (`ImageStorageService`، `UploadsController`، `assetUrl.js`). ما تحتاجه هو الإعداد على Cloudflare + المتغيرات + النشر.

---

## المرحلة 1 — Cloudflare R2

### 1.1 حساب Cloudflare ونطاق tawlah.rest

1. ادخل [dash.cloudflare.com](https://dash.cloudflare.com)
2. تأكد أن النطاق `tawlah.rest` مضاف وDNS يُدار من Cloudflare (Nameservers صحيحة)

### 1.2 إنشاء Bucket

1. من القائمة: **R2 Object Storage** → **Create bucket**
2. الاسم: `tawlah-assets`
3. Location: **Automatic** (أو الأقرب لمستخدميك)
4. Storage class: **Standard**
5. **Create bucket**

### 1.3 إنشاء API Token

1. R2 → **Manage R2 API Tokens** → **Create API Token**
2. الاسم: مثلاً `tawlah-production`
3. الصلاحيات: **Object Read & Write** على bucket `tawlah-assets`
4. **Create API Token**
5. **احفظ فوراً** (Secret لا يظهر مرة ثانية):
   - **Access Key ID** → `R2_ACCESS_KEY_ID`
   - **Secret Access Key** → `R2_SECRET_ACCESS_KEY`

### 1.4 Account ID و Endpoint

1. من صفحة **R2 Overview** انسخ **Account ID** → `R2_ACCOUNT_ID`
2. Endpoint:

```text
https://<ACCOUNT_ID>.r2.cloudflarestorage.com
```

→ هذا هو `R2_ENDPOINT` (استبدل `<ACCOUNT_ID>` بالقيمة الفعلية)

### 1.5 ربط النطاق cdn.tawlah.rest

1. افتح bucket `tawlah-assets` → **Settings** → **Custom Domains**
2. **Connect Domain** → أدخل: `cdn.tawlah.rest`
3. إذا كان `tawlah.rest` على Cloudflare، يُضاف سجل DNS تلقائياً
4. انتظر حتى يصبح SSL **Active** (دقائق عادةً)

**إن احتجت إضافة DNS يدوياً:**

| النوع | الاسم | الهدف |
|-------|-------|--------|
| CNAME | `cdn` | الهدف الظاهر في واجهة R2 عند ربط Custom Domain |

بعد التفعيل:

```text
R2_PUBLIC_URL=https://cdn.tawlah.rest
```

**تحقق سريع:**

```bash
curl -I https://cdn.tawlah.rest
```

المطلوب: **لا** خطأ SSL. 404 على مسار فارغ طبيعي.

### 1.6 تفعيل الوصول العام (Public Access) — **مهم جداً**

بدون هذه الخطوة، الرفع قد ينجح لكن `cdn.tawlah.rest` يُرجع **404 Object not found**.

1. افتح bucket `tawlah-assets` → **Settings**
2. ابحث عن **Public access** أو **Custom Domains**
3. تأكد أن `cdn.tawlah.rest` **Connected** وحالة الوصول **Enabled / Allow Access**
4. إن ظهر خيار **R2.dev subdomain** للاختبار فقط — لا تستخدمه في الإنتاج؛ استخدم `cdn.tawlah.rest`

**تحقق بعد رفع صورة:**

1. من Cloudflare → R2 → bucket → **Objects**
2. ابحث عن الملف، مثلاً: `restaurants/3/logo/b480fe56-....jpg`
3. إن **غير موجود** → المشكلة في Railway (الرفع لم يصل لـ R2) — راجع `UPLOAD_DISK=r2`
4. إن **موجود** لكن CDN 404 → فعّل Public Access على النطاق المخصص

### 1.7 سياسة CORS

من bucket → **Settings** → **CORS policy** → الصق:

```json
[
  {
    "AllowedOrigins": [
      "https://tawlah.rest",
      "https://www.tawlah.rest",
      "http://localhost:3000",
      "http://127.0.0.1:3000"
    ],
    "AllowedMethods": ["GET", "HEAD"],
    "AllowedHeaders": ["*"],
    "ExposeHeaders": ["ETag"],
    "MaxAgeSeconds": 3600
  }
]
```

> CORS مطلوب لعرض الصور من المتصفح على `tawlah.rest`. الرفع يتم عبر الـ API وليس مباشرة من المتصفح إلى R2.

---

## المرحلة 2 — Railway (Backend / sufrahlogic)

### 2.1 متغيرات البيئة

في مشروع **sufrahlogic** على Railway → **Variables**:

```env
FILESYSTEM_DISK=r2
UPLOAD_DISK=r2
R2_ACCOUNT_ID=<Account ID من Cloudflare>
R2_ACCESS_KEY_ID=<من API Token>
R2_SECRET_ACCESS_KEY=<من API Token>
R2_BUCKET=tawlah-assets
R2_ENDPOINT=https://<ACCOUNT_ID>.r2.cloudflarestorage.com
R2_PUBLIC_URL=https://cdn.tawlah.rest
STORAGE_LEGACY_FALLBACK=true
```

| المتغير | الغرض |
|---------|--------|
| `UPLOAD_DISK=r2` | كل رفع جديد يذهب إلى R2 |
| `FILESYSTEM_DISK=r2` | القرص الافتراضي للملفات |
| `R2_PUBLIC_URL` | بناء روابط CDN في الاستجابة |
| `STORAGE_LEGACY_FALLBACK` | محاولة عرض روابط قديمة `api.../storage/...` إن وُجد الملف |

### 2.2 نشر آخر كود Backend

1. تأكد أن آخر commit يتضمن:
   - `league/flysystem-aws-s3-v3` في `composer.json`
   - `UploadsController` ورفع المول عبر `ImageStorageService`
2. **Deploy** / **Redeploy** على Railway
3. راقب اللوج: `composer install` ينجح بدون أخطاء

### 2.3 (اختياري) تخزين مؤقت للإعدادات

بعد أول deploy ناجح مع المتغيرات:

```bash
php artisan config:cache
```

Railway قد يشغّل هذا تلقائياً حسب `railway.toml`.

---

## المرحلة 3 — Vercel (Frontend)

في مشروع **sufrahFrontend** على Vercel → **Settings** → **Environment Variables**:

```env
NEXT_PUBLIC_CDN_URL=https://cdn.tawlah.rest
STORAGE_LEGACY_FALLBACK=true
```

| المتغير | الغرض |
|---------|--------|
| `NEXT_PUBLIC_CDN_URL` | الواجهة تعرض الصور من CDN بدل `api.../storage/...` |
| `STORAGE_LEGACY_FALLBACK` | دعم مسارات قديمة أثناء إعادة الرفع |

1. طبّق على **Production** (و Preview إن أردت)
2. **Redeploy** الواجهة

---

## المرحلة 4 — التحقق (Smoke Test)

### 4.1 رفع من الداشبورد

1. سجّل دخول كصاحب مطعم → **الداشبورد** → **التصميم** أو **الأصناف**
2. ارفع صورة (لوغو أو صنف)
3. من Network tab أو استجابة API، تأكد:

```json
{
  "path": "restaurants/92/logo/uuid.webp",
  "url": "https://cdn.tawlah.rest/restaurants/92/logo/uuid.webp",
  "disk": "r2"
}
```

### 4.2 فتح رابط CDN

افتح `url` في المتصفح → يجب **200** والصورة تظهر.

### 4.3 اختبار البقاء بعد النشر (الأهم)

1. احفظ رابط CDN للصورة التجريبية
2. من Railway: **Redeploy** الـ API
3. افتح نفس الرابط → يجب **ما زال 200**
4. من الداشبورد/القائمة العامة → الصورة **ما زالت تظهر**

إذا نجحت هذه الخطوة، R2 مفعّل بشكل صحيح.

### 4.4 قائمة تحقق سريعة

- [ ] رابط جديد يبدأ بـ `https://cdn.tawlah.rest/`
- [ ] redeploy API لا يمسح الصورة
- [ ] القائمة العامة (QR) تعرض الصور المُعاد رفعها
- [ ] رفع لوغو/غلاف المول يعمل
- [ ] لا أخطاء mixed-content في Console

---

## المرحلة 5 — المحتوى القديم

| الوضع | الإجراء |
|-------|---------|
| مسارات `safrah/menus/...` + 404 | **إعادة رفع** من الداشبورد |
| لا backup لـ `storage/app/public` | **لا استرجاع** برمجي |
| `storage:migrate-to-r2` | **لا ينفع** إذا القرص على Railway فارغ أصلاً |

لا حاجة لتعديل قاعدة البيانات يدوياً — الرفع الجديد يحدّث المسار تلقائياً.

---

## استكشاف الأخطاء

### الصورة تُرفع لكن الرابط `api.tawlah.rest/storage/...`

| السبب المحتمل | الحل |
|---------------|------|
| `UPLOAD_DISK` غير مضبوط على Railway | اضبط `UPLOAD_DISK=r2` وأعد deploy |
| `R2_PUBLIC_URL` فارغ | اضبط `https://cdn.tawlah.rest` |
| Frontend بدون CDN | اضبط `NEXT_PUBLIC_CDN_URL` على Vercel وأعد deploy |

### 403 / Access Denied عند الرفع

| السبب | الحل |
|-------|------|
| Token بدون صلاحية Write | أنشئ token جديد بـ Object Read & Write |
| `R2_BUCKET` أو `R2_ENDPOINT` خاطئ | راجع Account ID والـ endpoint |

### CDN 404 بعد رفع ناجح

| السبب | الحل |
|-------|------|
| **Public Access غير مفعّل** على `cdn.tawlah.rest` | bucket → Settings → فعّل Allow Access للنطاق |
| الملف **غير موجود** في bucket (Objects) | `UPLOAD_DISK=r2` + credentials صحيحة + redeploy |
| `R2_PUBLIC_URL` مضبوط لكن الرفع على قرص `public` | اضبط `UPLOAD_DISK=r2` — بدونه الملف يبقى على Railway المؤقت |
| Custom Domain غير مفعّل | أكمل ربط `cdn.tawlah.rest` في R2 |

### الصورة تختفي بعد redeploy

| السبب | الحل |
|-------|------|
| ما زال الرفع على قرص `public` | `UPLOAD_DISK=r2` + redeploy |
| URL يشير لـ API وليس CDN | فعّل `NEXT_PUBLIC_CDN_URL` |

### خطأ composer: flysystem-aws-s3-v3

```bash
composer require league/flysystem-aws-s3-v3 "^3.0"
```

ثم commit + deploy.

---

## التكلفة التقريبية (R2)

| البند | السعر |
|-------|-------|
| التخزين | ~$0.015/GB/شهر |
| Egress من R2 | **$0** |
| Free tier | 10 GB + 10M reads/شهر |

لمئات المطاعms: غالباً **أقل من $5/شهر** مقارنة بـ egress Railway.

---

## ملفات مرجعية في المشروع

| الملف | المحتوى |
|-------|---------|
| [R2_DEPLOYMENT_CHECKLIST.md](../R2_DEPLOYMENT_CHECKLIST.md) | Checklist إنجليزي للنشر |
| [RAILWAY_R2_PRODUCTION_ENV.md](./RAILWAY_R2_PRODUCTION_ENV.md) | نسخ ولصق متغيرات Railway/Vercel |
| [CLOUDFLARE_R2_SETUP_GUIDE.md](../CLOUDFLARE_R2_SETUP_GUIDE.md) | تفاصيل Cloudflare (إنجليزي) |
| [R2_MIGRATION_AUDIT.md](../R2_MIGRATION_AUDIT.md) | مراجعة تقنية للمسارات |

---

## ترتيب التنفيذ الموصى به (ملخص)

1. **Cloudflare:** Bucket → Token → `cdn.tawlah.rest` → CORS  
2. **Railway:** كل متغيرات R2 → redeploy API  
3. **Vercel:** `NEXT_PUBLIC_CDN_URL` → redeploy Frontend  
4. **اختبار:** رفع → CDN 200 → redeploy API → CDN ما زال 200  
5. **يدوياً:** إعادة رفع الصور القديمة لكل مطعم متأثر  

> **لا تنشر backend للإنتاج بدون R2** — أي redeploy بدون R2 يعرّض الصور للفقدان مرة أخرى.

---

*آخر تحديث: يونيو 2026 — متوافق مع `ImageStorageService` و `UPLOAD_DISK=r2`*
