# دليل تفعيل تسجيل الدخول عبر Google — طاولة (Tawlah)

دليل عملي خطوة بخطوة لتفعيل **Google Login** كطريقة التسجيل الرئيسية، مع الإبقاء على **OTP بالهاتف** كخيار ثانوي.

| العنصر | القيمة |
|--------|--------|
| الواجهة | `https://tawlah.rest` |
| API | `https://api.tawlah.rest` |
| Frontend repo | `Safrah` (Vercel) |
| Backend repo | `backend/` (Railway) |

---

## ماذا تم تنفيذه في الكود؟

الكود **جاهز** — ما تحتاجه الآن هو الإعداد على Google Cloud + المتغيرات + Migration + النشر.

| الطبقة | ما تم |
|--------|--------|
| **Backend** | `POST /api/auth/google` — التحقق من `id_token` وإرجاع Sanctum token |
| **قاعدة البيانات** | أعمدة `google_id` و `avatar_url` على جدول `users` |
| **Frontend** | زر «المتابعة مع Google» أعلى صفحات `/auth/login` و `/auth/register` |
| **OTP** | يبقى تحت زر Google كخيار ثانوي |

---

## نظرة عامة (4 مراحل)

```
1. Google Cloud  → OAuth Client + Consent Screen
2. Railway       → GOOGLE_CLIENT_ID + GOOGLE_CLIENT_SECRET + migrate + redeploy
3. Vercel        → NEXT_PUBLIC_GOOGLE_CLIENT_ID + redeploy
4. تحقق          → تسجيل جديد + دخول + OTP لا يزال يعمل
```

---

## المرحلة 1 — Google Cloud Console

### 1.1 إنشاء أو اختيار مشروع

1. ادخل [console.cloud.google.com](https://console.cloud.google.com)
2. من أعلى الصفحة: **Select a project** → أنشئ مشروعاً جديداً (مثلاً `Tawlah Production`) أو اختر مشروعاً موجوداً

### 1.2 OAuth consent screen (شاشة الموافقة)

1. **APIs & Services** → **OAuth consent screen**
2. User Type: **External** (إلا إذا كان Workspace داخلياً فقط)
3. املأ:
   - **App name:** `طاولة` أو `Tawlah`
   - **User support email:** بريدك
   - **Developer contact email:** بريدك
4. **Scopes:** أضف على الأقل:
   - `openid`
   - `.../auth/userinfo.email`
   - `.../auth/userinfo.profile`
5. **Test users** (أثناء وضع Testing): أضف بريدك وبريد الفريق للاختبار قبل النشر العام
6. احفظ

> **للإنتاج:** بعد الاختبار، اطلب **Publish app** من Google حتى يستطيع أي مستخدم تسجيل الدخول (وليس Test users فقط).

### 1.3 إنشاء OAuth 2.0 Client ID

1. **APIs & Services** → **Credentials** → **Create Credentials** → **OAuth client ID**
2. Application type: **Web application**
3. الاسم: مثلاً `Tawlah Web`
4. **Authorized JavaScript origins** — أضف **بالضبط** (بدون `/` في النهاية):

```text
https://tawlah.rest
https://www.tawlah.rest
http://localhost:3000
```

5. **Authorized redirect URIs:** **لا تحتاجها** لمسار GIS الحالي (الزر يرسل `id_token` مباشرة للـ API). اتركها فارغة أو أضف redirect لاحقاً إن غيّرت التدفق.
6. **Create**
7. انسخ:
   - **Client ID** → للـ Frontend **و** Backend
   - **Client secret** → للـ Backend فقط

---

## المرحلة 2 — Railway (Backend API)

### 2.1 متغيرات البيئة

في مشروع API على Railway → **Variables**:

| المتغير | القيمة | ملاحظة |
|---------|--------|--------|
| `GOOGLE_CLIENT_ID` | نفس Client ID من Google | يجب أن يطابق Frontend |
| `GOOGLE_CLIENT_SECRET` | Client secret من Google | **سري — Backend فقط** |

> لا تضع `GOOGLE_CLIENT_SECRET` على Vercel.

### 2.2 Migration قاعدة البيانات

بعد النشر، شغّل migration (مرة واحدة):

**من Railway Shell أو deploy hook:**

```bash
php artisan migrate --force
```

Migration المتوقع:

`2026_06_30_100000_add_google_auth_to_users_table.php`

يضيف: `google_id` (unique, nullable) و `avatar_url` (nullable).

### 2.3 مسح route cache (إن وُجد)

```bash
php artisan route:clear
```

### 2.4 Redeploy

- احفظ المتغيرات → **Redeploy** خدمة API
- تأكد أن `composer install` يشمل `laravel/socialite` (موجود في `composer.json`)

### 2.5 تحقق سريع من الـ API

```bash
curl -X POST https://api.tawlah.rest/api/auth/google \
  -H "Content-Type: application/json" \
  -d "{\"id_token\":\"invalid\"}"
```

**متوقع:** `401` مع رسالة `Invalid Google token` — يعني المسار شغّال.

**إذا `404`:** شغّل `php artisan route:clear` على Railway.

**إذا `503`:** `GOOGLE_CLIENT_ID` غير مضبوط على Railway.

---

## المرحلة 3 — Vercel (Frontend)

### 3.1 متغير البيئة

في مشروع Frontend على Vercel → **Settings** → **Environment Variables**:

| المتغير | القيمة | البيئات |
|---------|--------|---------|
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Client ID من Google | Production + Preview + Development |

> يجب أن يكون **نفس** `GOOGLE_CLIENT_ID` على Railway.

### 3.2 Redeploy

- **Redeploy** بدون cache (أو push جديد) حتى يُبنى Frontend بالمتغير

### 3.3 تحقق من الواجهة

1. افتح `https://tawlah.rest/auth/login`
2. يجب أن يظهر زر **«المتابعة مع Google»** فوق فاصل **«أو»**
3. تحتها نموذج OTP كما كان

**إذا الزر غير ظاهر:** `NEXT_PUBLIC_GOOGLE_CLIENT_ID` فارغ أو لم يُعاد البناء بعد إضافته.

---

## المرحلة 4 — اختبار يدوي (Checklist)

### تسجيل جديد بـ Google

- [ ] افتح `/auth/register` → **Continue with Google**
- [ ] اختر حساب Google
- [ ] يُوجَّه إلى `/auth/onboarding` إذا لا يوجد منيو
- [ ] في قاعدة البيانات: صف `users` جديد بـ `role=owner` و `google_id` و `email`
- [ ] صف `subscriptions` بحالة `trialing`

### دخول حساب Google موجود

- [ ] `/auth/login` → Google → يدخل مباشرة للـ dashboard

### ربط بريد موجود

- [ ] مالك أضاف `email` في الإعدادات يطابق Google
- [ ] أول دخول Google يربط `google_id` على نفس الحساب (لا حساب مزدوج)

### OTP لا يزال يعمل

- [ ] `/auth/login` → أدخل رقم الهاتف → OTP → دخول ناجح

### Logout وإعادة الدخول

- [ ] `/auth/logout` → Google أو OTP → يعمل

---

## سلوك الحسابات (مهم)

| السيناريو | ماذا يحدث |
|-----------|-----------|
| مالك سجّل بالهاتف فقط (`email=null`) | Google ينشئ **حساباً جديداً** — لا دمج تلقائي |
| مالك أضاف email في الإعدادات = Google | **ربط تلقائي** عند أول دخول Google |
| كاشير/موظف بنفس البريد | دخول بحسابه الحالي (بدون trial جديد) |
| `platform_admin` | يبقى على `/auth/admin-login` (email/password) |

---

## استكشاف الأخطاء

### «Google sign-in failed» أو 401 من API

| السبب | الحل |
|-------|------|
| Client ID مختلف بين Frontend و Backend | طابق `NEXT_PUBLIC_GOOGLE_CLIENT_ID` = `GOOGLE_CLIENT_ID` |
| Origin غير مسجّل في Google | أضف `https://tawlah.rest` في Authorized JavaScript origins |
| التطبيق في وضع Testing | أضف بريدك في Test users أو Publish app |
| Token منتهي | أعد المحاولة (تسجيل دخول جديد) |

### «Google sign-in is not configured» (503)

- `GOOGLE_CLIENT_ID` فارغ على Railway → اضبطه وأعد النشر

### الزر لا يظهر

- `NEXT_PUBLIC_GOOGLE_CLIENT_ID` فارغ على Vercel → اضبطه + Redeploy

### خطأ `redirect_uri_mismatch`

- مسار GIS الحالي **لا يستخدم redirect**. إذا ظهر هذا الخطأ، راجع أنك تستخدم **Web application** client وليس نوعاً آخر، وأن Origins صحيحة.

### `This account has been suspended`

- الحساب موقوف في لوحة الإدارة — فك الإيقاف من Admin

---

## تطوير محلي

### Frontend `.env.local`

```env
NEXT_PUBLIC_GOOGLE_CLIENT_ID=xxxx.apps.googleusercontent.com
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000/api
```

### Backend `.env`

```env
GOOGLE_CLIENT_ID=xxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-...
```

### Google Console للتطوير

أضف في **Authorized JavaScript origins:**

```text
http://localhost:3000
```

### تشغيل

```bash
# Backend
cd backend && php artisan serve

# Frontend
npm run dev
```

ثم افتح `http://localhost:3000/auth/login`.

---

## ملخص المتغيرات

| المتغير | أين | مطلوب |
|---------|-----|--------|
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Vercel / `.env.local` | نعم |
| `GOOGLE_CLIENT_ID` | Railway / `backend/.env` | نعم |
| `GOOGLE_CLIENT_SECRET` | Railway / `backend/.env` | نعم |
| `GOOGLE_REDIRECT_URI` | — | **لا** (اختياري — غير مستخدم حالياً) |

---

## الملفات المرجعية في المشروع

| الملف | الغرض |
|-------|--------|
| `backend/app/Http/Controllers/Api/AuthController.php` | endpoint `google()` |
| `backend/app/Services/Auth/GoogleAuthService.php` | إنشاء/ربط المستخدم |
| `backend/database/migrations/2026_06_30_100000_add_google_auth_to_users_table.php` | Migration |
| `components/auth/GoogleAuthButton.jsx` | زر Google |
| `components/auth/PhoneOtpAuthCard.jsx` | Google + OTP |
| `lib/auth/postLogin.js` | توجيه بعد الدخول |
| `backend/tests/Feature/Auth/GoogleAuthTest.php` | اختبارات PHPUnit |

---

## ترتيب التنفيذ الموصى به (الآن)

1. **Google Cloud** — OAuth Client + Consent Screen (15–20 دقيقة)
2. **Railway** — المتغيرات + `php artisan migrate --force` + redeploy
3. **Vercel** — `NEXT_PUBLIC_GOOGLE_CLIENT_ID` + redeploy
4. **اختبار** — Checklist المرحلة 4 على `tawlah.rest`
5. **Publish app** على Google عند جاهزية الإطلاق العام

---

*آخر تحديث: يونيو 2026 — يطابق تنفيذ Google Login (GIS + Sanctum)*
