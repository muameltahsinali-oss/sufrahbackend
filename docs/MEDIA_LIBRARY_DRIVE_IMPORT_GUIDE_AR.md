# دليل مكتبة صور القائمة — Google Drive + البذرة الأولية

دليل عملي خطوة بخطوة لإعداد **استيراد الصور من Google Drive** وتشغيل **بذرة STOCK_IMAGES** في منصة طاولة.


| العنصر      | القيمة                                                         |
| ----------- | -------------------------------------------------------------- |
| صفحة الأدمن | `https://tawlah.rest/admin/media-library`                      |
| API         | `https://api.tawlah.rest/api`                                  |
| قالب CSV    | `https://tawlah.rest/templates/media-library-drive-import.csv` |


---

## ماذا ستحصل عليه؟

بعد إكمال الخطوات:

1. **بذرة أولية** — حتى ~60 صورة أطباق + 8 أقسام + 8 أيقونات من مكتبة Unsplash الموثّقة في المشروع (تُرفع إلى R2).
2. **استيراد من Drive** — من لوحة الأدمن: ربط حساب Google → اختيار مجلد → (اختياري) CSV للأسماء والوسوم → استيراد دفعة واحدة.

> استيراد Drive **لأدمن المنصة فقط** (`platform_admin`). مالكو المطاعم يختارون الصور من المكتبة عبر «اختر من المكتبة» في محرر القائمة.

---

## نظرة عامة (3 مراحل)

```
1. Google Cloud  → تفعيل Drive API + Picker API + Scope + API Key
2. Vercel        → NEXT_PUBLIC_GOOGLE_API_KEY (+ APP_ID اختياري) + Redeploy
3. تشغيل         → بذرة STOCK_IMAGES + استيراد مجلد Drive من /admin/media-library
```

**ملاحظة:** إذا كان **Google Login** مفعّلاً مسبقاً (`[GOOGLE_LOGIN_ACTIVATION_GUIDE_AR.md](./GOOGLE_LOGIN_ACTIVATION_GUIDE_AR.md)`)، ستُكمّل على **نفس مشروع Google Cloud** — لا تحتاج OAuth Client جديد.

---

## المرحلة 1 — Google Cloud Console

### 1.1 اختيار المشروع

1. ادخل [console.cloud.google.com](https://console.cloud.google.com)
2. اختر مشروع طاولة الحالي (نفس مشروع تسجيل الدخول بـ Google إن وُجد)

### 1.2 تفعيل الـ APIs

1. **APIs & Services** → **Library**
2. ابحث وفعّل:
  - **Google Drive API** → **Enable**
  - **Google Picker API** → **Enable**

### 1.3 إضافة Scope لشاشة الموافقة (OAuth consent screen)

1. **APIs & Services** → **OAuth consent screen**
2. **Edit app** → قسم **Scopes** → **Add or remove scopes**
3. أضف:

```text
https://www.googleapis.com/auth/drive.readonly
```

(أو من القائمة: **Google Drive API** → `.../auth/drive.readonly`)

1. احفظ التغييرات

> هذا النطاق **منفصل** عن تسجيل الدخول (`email` / `profile`). زر «ربط Google Drive» في الأدمن يطلب صلاحية قراءة Drive فقط.

**أثناء وضع Testing:** تأكد أن **حساب Google الذي ستربطه من الأدمن** مضاف في **Test users** على شاشة الموافقة، وإلا سيُرفض الربط.

**للإنتاج العام:** بعد الاختبار، اضغط **Publish app** على شاشة الموافقة.

### 1.4 التأكد من OAuth Client ID (موجود مسبقاً)

1. **APIs & Services** → **Credentials**
2. افتح OAuth Client من نوع **Web application** (نفس `Tawlah Web` أو ما يعادله)
3. تحقق أن **Authorized JavaScript origins** تتضمن:

```text
https://tawlah.rest
https://www.tawlah.rest
http://localhost:3000
```

لا تحتاج Redirect URI إضافي لمسار الاستيراد الحالي — التوكن يُؤخذ في المتصفح ويُرسل للـ API.

### 1.5 إنشاء API Key (لـ Google Picker)

1. **Credentials** → **Create Credentials** → **API key**
2. انسخ المفتاح
3. **Restrict key** (مهم للأمان):
  - **Application restrictions** → **HTTP referrers**
  - أضف:

```text
https://tawlah.rest/*
https://www.tawlah.rest/*
http://localhost:3000/*
```

- **API restrictions** → **Restrict key** → اختر:
  - Google Picker API
  - (اختياري) Google Drive API

1. احفظ

### 1.6 رقم المشروع (APP_ID) — اختياري لكن مُوصى به

1. من **Dashboard** للمشروع أو **IAM & Admin** → **Settings**
2. انسخ **Project number** (أرقام فقط، مثل `123456789012`)
3. سيُستخدم كـ `NEXT_PUBLIC_GOOGLE_APP_ID` في Picker

---

## المرحلة 2 — متغيرات البيئة والنشر

### 2.1 Vercel (Frontend)

من **Project Settings** → **Environment Variables**:


| المتغير                        | القيمة                  | ملاحظة                                   |
| ------------------------------ | ----------------------- | ---------------------------------------- |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | نفس Client ID من Google | يجب أن يكون مضبوطاً مسبقاً لتسجيل الدخول |
| `NEXT_PUBLIC_GOOGLE_API_KEY`   | API Key من الخطوة 1.5   | **جديد** — ضروري لـ Picker               |
| `NEXT_PUBLIC_GOOGLE_APP_ID`    | Project number          | اختياري — يحسّن توافق Picker             |


طبّق على: **Production** + **Preview** + **Development** حسب حاجتك.

ثم **Redeploy** الواجهة (Deployments → ⋮ → Redeploy).

### 2.2 Railway (Backend)

لا تحتاج متغيرات Drive جديدة على الـ Backend — الاستيراد يستخدم `access_token` الذي يرسله المتصفح.

تأكد فقط أن:

- Migration `menu_image_library` مُشغّلة: `php artisan migrate`
- R2/CDN مضبوط (الصور تُخزَّن تحت `platform/library/...`)

### 2.3 التحقق السريع من الإعداد

1. افتح `https://tawlah.rest/admin/media-library` بحساب **platform_admin**
2. إذا ظهرت رسالة «اضبط NEXT_PUBLIC_GOOGLE_CLIENT_ID و NEXT_PUBLIC_GOOGLE_API_KEY» — المتغيرات ناقصة أو لم يُعاد البناء بعد إضافتها
3. إذا ظهرت بطاقة **«استيراد من Google Drive»** مع أزرار الربط — الإعداد الأمامي صحيح

---

## المرحلة 3 — البذرة الأولية (STOCK_IMAGES)

### 3.1 الحصول على ADMIN_TOKEN

تحتاج **Bearer token** لحساب أدمن المنصة:

**الطريقة العملية (من المتصفح):**

1. سجّل دخولاً كـ `platform_admin` على `tawlah.rest`
2. افتح DevTools → **Application** → **Local Storage** (أو Network على طلب `/api/admin/me`)
3. انسخ قيمة توكن Sanctum (غالباً مفتاح مثل `token` أو `safrah_token` حسب إعداد المشروع)

أو من **Network**: أي طلب ناجح لـ `/api/admin/...` → Header `Authorization: Bearer ...`

> التوكن حساس — لا تشاركه ولا ترفعه إلى Git.

### 3.2 تشغيل السكربت (من جهازك)

من مجلد المشروع `Safrah`:

```bash
API_URL=https://api.tawlah.rest/api ADMIN_TOKEN=eyJ... node scripts/seed-media-library.mjs
```

**معاينة بدون رفع (dry run):**

```bash
API_URL=https://api.tawlah.rest/api SEED_DRY_RUN=1 node scripts/seed-media-library.mjs
```

**خيارات إضافية:**


| المتغير                | الافتراضي | الوصف                          |
| ---------------------- | --------- | ------------------------------ |
| `SEED_LIMIT`           | `60`      | أقصى عدد صور أطباق             |
| `SEED_CATEGORY_LIMIT`  | `8`       | صور أقسام                      |
| `SEED_ICON_LIMIT`      | `8`       | أيقونات                        |
| `SEED_SKIP_EXISTING=0` | `1`       | ارفع حتى لو الاسم موجود مسبقاً |


**مخرجات متوقعة:**

```text
ok [item]: burger (#12)
ok [category]: pizza (#45)
...
Done. uploaded=76 skipped=0 failed=0
```

### 3.3 التحقق

1. افتح `/admin/media-library`
2. تبويب **أطباق** — يجب أن ترى شبكة صور
3. جرّب تبويبي **أقسام** و **أيقونات**

---

## المرحلة 4 — استيراد صور من Google Drive

### 4.1 تجهيز مجلد Drive

1. في Google Drive أنشئ مجلداً (مثلاً `Tawlah Menu Library`)
2. ضع داخله **ملفات صور فقط** (JPG, PNG, WebP, …)
3. الصور يجب أن تكون في **المجلد مباشرة** (لا يستورد من مجلدات فرعية في الإصدار الحالي)
4. حد أقصى **100 صورة** لكل عملية استيراد

**تسمية الملفات:** إن لم تستخدم CSV، سيُستخدم اسم الملف (بدون الامتداد) كـ `label_en`، مثلاً `shawarma.jpg` → `shawarma`.

### 4.2 (اختياري) ملف CSV للبيانات الوصفية

حمّل القالب:

`https://tawlah.rest/templates/media-library-drive-import.csv`

أو من المشروع: `public/templates/media-library-drive-import.csv`

**أعمدة الملف:**

```csv
filename,label_ar,label_en,tags,group_key,type
shawarma.jpg,شاورما,Shawarma,"shawarma,grill",main_dishes,item
drinks-cover.png,مشروبات,Beverages,drinks,beverages,category
```


| العمود      | مطلوب | ملاحظة                                                                |
| ----------- | ----- | --------------------------------------------------------------------- |
| `filename`  | نعم   | **يطابق اسم الملف في Drive** (حساس لحالة الأحرف)                      |
| `label_ar`  | لا    | الاسم العربي                                                          |
| `label_en`  | لا    | إن تُرك فارغاً يُؤخذ من اسم الملف                                     |
| `tags`      | لا    | مفصولة بفاصلة                                                         |
| `group_key` | لا    | تجميع اختياري                                                         |
| `type`      | لا    | `item` أو `category` أو `icon` — وإلا يُستخدم التبويب النشط في الصفحة |


احفظ الملف بترميز **UTF-8** (مهم للأسماء العربية).

### 4.3 خطوات الاستيراد من الواجهة

1. ادخل `/admin/media-library`
2. اختر التبويب المناسب (**أطباق** / **أقسام** / **أيقونات**) — يحدد `default_type` للصور بدون عمود `type` في CSV
3. في بطاقة **«استيراد من Google Drive»**:
  - اضغط **«ربط Google Drive»**
  - وافق على الصلاحيات (قراءة Drive فقط)
  - اضغط **«اختر مجلداً»** وحدد المجلد
  - (اختياري) ارفع ملف CSV
  - اضغط **«استيراد الصور»**
4. انتظر التقرير:
  - **تم الاستيراد** — عدد الصور المرفوعة إلى R2
  - **تم التخطي** — غالباً تكرار (نفس `label_en` + `type` موجود مسبقاً)
  - **أخطاء** — تفاصيل لكل ملف فاشل

### 4.4 ماذا يحدث تقنياً؟

```text
المتصفح (أدمن)  →  Drive API (قائمة + تنزيل الصور) بالمتصفح
                 →  POST /api/admin/media-library لكل صورة
الـ Backend       →  يحوّل WebP ويرفعها إلى R2: platform/library/{type}/...
                 →  يسجّل صفاً في جدول menu_image_library

ملاحظة: الاستيراد يتم من المتصفح مباشرة لتفادي انتهاء مهلة Cloudflare على الطلب الطويل عبر السيرفر.
```

مالك المطعم عند «اختر من المكتبة» تُنسخ الصورة إلى مجلد مطعمه — لا يبقى رابط Drive.

---

## المرحلة 5 — تجربة من طرف المالك

1. ادخل لوحة تحكم مطعم → محرر القائمة → أصناف
2. عند إضافة/تعديل صنف: **«اختر من المكتبة»**
3. اختر صورة → تُحفظ في مجلد المطعم على R2
4. تحقق من ظهورها في القائمة العامة

---

## استكشاف الأخطاء


| المشكلة                           | السبب المحتمل                                    | الحل                                                         |
| --------------------------------- | ------------------------------------------------ | ------------------------------------------------------------ |
| بطاقة Drive لا تظهر / رسالة إعداد | `NEXT_PUBLIC_GOOGLE_API_KEY` أو `CLIENT_ID` فارغ | اضبط على Vercel + Redeploy                                   |
| «access_denied» عند الربط         | الحساب ليس Test user والتطبيق في وضع Testing     | أضف البريد في Test users أو انشر التطبيق                     |
| «No items in this folder» رغم وجود صور | كان الـ Picker على وضع المجلدات فقط (`ViewId.FOLDERS`) | بعد الإصلاح يظهر عرض الصور + المجلدات؛ افتح المجلد للتأكد ثم اختر **المجلد** واضغط Select ثم استيراد |
| Picker لا يفتح                    | API Key مقيّد بشكل خاطئ                          | راجع HTTP referrers وقيود Picker API                         |
| «واجهة الإدارة غير متاحة» عند الاستيراد | طلب الاستيراد الطويل عبر السيرفر ينقطع (Cloudflare/المهلة) | الإصدار الحالي يستورد من المتصفح صورةً بصورة؛ أعد المحاولة بعد Redeploy |
| «لا صلاحية للمجلد»                | المجلد بحساب Google آخر                          | استخدم نفس الحساب الذي ربطته                                 |
| صورة في CSV لا تُطابق             | اسم `filename` مختلف عن Drive                    | طابق الاسم حرفياً بما فيه `.jpg` / `.JPG`                    |
| «duplicate» في التقرير            | نفس الاسم الإنجليزي موجود                        | طبيعي — غيّر `label_en` أو احذف القديمة                      |
| السكربت: `Set API_URL`            | لم تُمرّر عنوان API                              | `API_URL=https://api.tawlah.rest/api`                        |
| السكربت: 401                      | `ADMIN_TOKEN` منتهي أو ليس أدمن                  | جدّد التوكن من حساب platform_admin                           |
| صور Unsplash تفشل في البذرة       | رابط قديم 404                                    | راجع `lib/ai/placeholderImages.shared.js` أو استورد من Drive |


---

## قائمة تحقق سريعة

- Drive API + Picker API مفعّلان
- Scope `drive.readonly` مضاف لشاشة الموافقة
- API Key مُنشأ ومقيّد بـ referrers طاولة
- `NEXT_PUBLIC_GOOGLE_API_KEY` على Vercel + Redeploy
- `php artisan migrate` على Railway (جدول `menu_image_library`)
- تشغيل `seed-media-library.mjs` بنجاح
- استيراد مجلد تجريبي من `/admin/media-library`
- مالك مطعم جرّب «اختر من المكتبة»

---

## مراجع في المشروع


| الملف                                                                                                   | الغرض                          |
| ------------------------------------------------------------------------------------------------------- | ------------------------------ |
| `[app/admin/media-library/page.jsx](../app/admin/media-library/page.jsx)`                               | صفحة الأدمن                    |
| `[components/admin/AdminDriveImportPanel.jsx](../components/admin/AdminDriveImportPanel.jsx)`           | واجهة Drive                    |
| `[scripts/seed-media-library.mjs](../scripts/seed-media-library.mjs)`                                   | بذرة STOCK_IMAGES              |
| `[public/templates/media-library-drive-import.csv](../public/templates/media-library-drive-import.csv)` | قالب CSV                       |
| `[docs/GOOGLE_LOGIN_ACTIVATION_GUIDE_AR.md](./GOOGLE_LOGIN_ACTIVATION_GUIDE_AR.md)`                     | تسجيل الدخول بـ Google (مكمّل) |


---

*آخر تحديث: يونيو 2026 — يتوافق مع ميزة مكتبة صور القائمة + استيراد Drive.*