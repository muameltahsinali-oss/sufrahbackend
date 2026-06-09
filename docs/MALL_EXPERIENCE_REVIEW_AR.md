# تقرير مراجعة شاملة — تجربة المول

**التاريخ:** 9 يونيو 2026  
**النطاق:** تكامل تجربة المول مع المنصة، لوحات التحكم، التمبلتات، الـ Flow، والـ Endpoints

---

## 1. ملخص تنفيذي

تجربة المول في صفرة تغطي ثلاث لوحات تحكم (مالك المول، مالك المطعم داخل المول، مدير المنصة) بالإضافة إلى واجهة عامة للزوار ومسار تحويل من فريق المبيعات. البنية الأساسية **مكتملة وقابلة للاستخدام**، لكن كانت هناك فجوات بين ما يُدار في لوحة المول وما يظهر للزائر، إضافة إلى أخطاء في الروابط والتمبلتات.

تم في هذه المراجعة إصلاح المشاكل الحرجة في الفرونت إند وتوثيق المشاكل المتبقية واقتراحات المرحلة القادمة.

---

## 2. ما تم تنفيذه

### 2.1 الجلسة الأولى — إعدادات المطعم داخل المول

| الملف | التغيير |
|-------|---------|
| `app/tenant-dashboard/menu/settings/page.jsx` | إزالة خيار تغيير التمبلت واللون لمطاعم المول |
| نفس الصفحة | إيقاف إرسال `template` عند الحفظ (يمنع خطأ API: *لا يمكن تعديل القالب لمطعم تابع لمول*) |
| نفس الصفحة | إصلاح المعاينة الحية لعرض قالب المول بدل قالب المطعم المستقل |
| `components/menu/MenuRenderer.jsx` | دعم `previewMallSlug` وقراءة قالب المول من `menu.mall.settings` |
| `templates/mall-browse/Template.jsx` | استخدام `menu.mall.slug` كبديل عند غياب `?mall=` في الرابط |

### 2.2 هذه المراجعة — إصلاحات إضافية

| المشكلة | الإصلاح | الملف |
|---------|---------|-------|
| رابط المطاعم في صفحة التصنيف خاطئ (`/menu/...`) | تصحيح إلى `/{slug}?mall=...` | `app/(public)/mall/[slug]/category/[categorySlug]/page.jsx` |
| صفحة التصنيف تعرض كل المطاعم بغض النظر عن القسم | فلترة حسب `categorySlug` | نفس الملف |
| رابط "Manage Menu" في لوحة مالك المول يعيد التوجيه دائرياً | استبداله بـ "إدارة المطاعم" → `/mall-dashboard/restaurants` | `app/mall-dashboard/layout.jsx` |
| توجيه 401 في tenant إلى `/login` | تصحيح إلى `/auth/login` | `app/tenant-dashboard/layout.jsx` |
| `mall-list` غير موجود في الـ registry | إضافة alias يوجّه إلى `mall-browse` | `templates/registry.js` |
| `ConvertMallModal` يعرض كل الخطط | فلترة خطط المول أولاً | `components/sales/ConvertMallModal.jsx` |
| `MallExperience` بدون إعلانات/عروض/تتبع | بانر مميز، إعلانات، شارات ممول/حالة التشغيل، تتبع النقرات | `components/mall/MallExperience.jsx` |
| نص مضلل في `/dashboard` لمطاعم المول | توضيح أن الوجهة هي لوحة المطعم وليس لوحة المول | `app/dashboard/layout.jsx` |

---

## 3. هيكل النظام والتكامل

```mermaid
flowchart TD
    Admin["مدير المنصة /admin/malls"] -->|إنشاء مول + مالك| MallOwner
    Sales["مدير المبيعات /sales/leads"] -->|تحويل lead نوع mall| MallOwner
    MallOwner["mall_owner /mall-dashboard"] -->|createMallRestaurant| Tenant
    Tenant["owner + is_mall_restaurant /tenant-dashboard"] --> PublicMenu["/{slug}?mall={mall}"]
    MallOwner --> PublicMall["/mall/{slug}"]
    PublicMall --> PublicMenu
```

### 3.1 الأدوار ومسارات الدخول

| الدور | نقطة الدخول | آلية الحماية |
|-------|-------------|--------------|
| `mall_owner` | `/mall-dashboard` | `mall-dashboard/layout.jsx` — يتحقق من `getMe().role` |
| مالك مطعم داخل مول | `/tenant-dashboard` | يعتمد على `is_mall_restaurant` في بيانات المنيو |
| `platform_admin` | `/admin/malls/*` | `AdminShell.jsx` — `isPlatformAdmin` |
| `sales_manager` | `/sales/leads` | دعم `lead_type: "mall"` + `ConvertMallModal` |
| `sales_rep` | `/rep/leads` | **لا يدعم تحويل مول حالياً** |

**ملاحظة:** `middleware.js` يفحص الجلسة فقط (`cookie = "1"`) — فرض الأدوار يتم client-side بعد تحميل الصفحة.

---

## 4. مراجعة اللوحات

### 4.1 لوحة مدير المنصة (`/admin/malls`)

**الملفات:**
- `app/admin/malls/page.jsx` — قائمة، بحث، تعليق/تفعيل
- `app/admin/malls/create/page.jsx` — معالج 4 خطوات (مول + مالك + خطة)
- `app/admin/malls/[id]/page.jsx` — تفاصيل، مطاعم، نقل ملكية
- `features/admin/admin.api.js` — `listMalls`, `createMall`, `getMall`, `suspendMall`, `reactivateMall`, `transferMallOwnership`

| الميزة | الحالة |
|--------|--------|
| إنشاء مول مع مالك وخطة | ✅ يعمل |
| تعليق / تفعيل | ✅ يعمل |
| نقل الملكية | ⚠️ يعمل جزئياً — لا يقبل ID يدوياً إذا لم يكن في القائمة |
| تعديل بيانات المول بعد الإنشاء | ❌ غير متوفر |

### 4.2 لوحة المبيعات

**مسار مدير المبيعات (`/sales/leads`):**
1. إنشاء lead بـ `lead_type: "mall"`
2. عند السحب إلى **won** → `ConvertMallModal`
3. `POST /sales/leads/{id}/convert` مع `plan_id`

| الميزة | الحالة |
|--------|--------|
| تحويل lead مول (sales manager) | ✅ يعمل |
| فلترة خطط المول في Modal | ✅ تم الإصلاح |
| تحويل lead مول (sales rep) | ❌ غير مدعوم — يُعامل كمطعم عادي |

### 4.3 لوحة مالك المول (`/mall-dashboard`)

| الصفحة | المسار | API | الحالة |
|--------|--------|-----|--------|
| نظرة عامة + QR | `/mall-dashboard` | `getMallOverview` | ✅ |
| إدارة المطاعم | `/mall-dashboard/restaurants` | `getMallRestaurants`, `createMallRestaurant` | ✅ |
| التصنيفات | `/mall-dashboard/categories` | CRUD categories | ⚠️ CRUD يعمل — لا UI لربط المطعم بالتصنيف |
| الإعلانات | `/mall-dashboard/announcements` | CRUD announcements | ✅ يظهر في الواجهة العامة |
| العروض | `/mall-dashboard/promotions` | CRUD promotions | ✅ يظهر في الواجهة العامة |
| التحليلات | `/mall-dashboard/analytics` | `getMallAnalytics` | ✅ QR + زيارات + اتجاهات أسبوعية |
| الإعدادات | `/mall-dashboard/settings` | `getMallSettings`, `updateMallSettings` | ✅ لون + قالب + شعار |
| QR | `/mall-dashboard/qr` | — | ✅ |

### 4.4 لوحة مالك المطعم داخل المول (`/tenant-dashboard`)

| الصفحة | المسار | الحالة |
|--------|--------|--------|
| نظرة عامة | `/tenant-dashboard` | ✅ زيارات، QR، أصناف شائعة — **بدون ملخص أسبوعي AI** |
| الطلبات | `/tenant-dashboard/orders` | ✅ |
| إدارة الأصناف | `/tenant-dashboard/menu` | ✅ |
| إعدادات المطعم | `/tenant-dashboard/menu/settings` | ✅ تمبلت/لون مقفولين، معاينة المول صحيحة |
| الكاشيرية | `/tenant-dashboard/settings/staff` | ✅ |

---

## 5. التمبلتات وإدارتها

| القالب | الاستخدام | الحالة |
|--------|-----------|--------|
| `mall-browse` | قائمة المطعم داخل المول (`?mall=`) | ✅ القالب الفعلي |
| `mall-list` | خيار في إعدادات المول | ✅ alias لـ `mall-browse` (تم الإصلاح) |
| `MallExperience` | الصفحة العامة `/mall/{slug}` | ✅ محدّث |
| تمبلتات المطاعم العادية | `fast-food-modern` وغيرها | 🔒 مقفولة لمطاعم المول |

### قواعد الإدارة

- **مالك المول:** يتحكم باللون الرئيسي، قالب المول، الشعار، الغلاف
- **مالك المطعم:** يتحكم بالشعار، الغلاف، الوصف، أوقات العمل، بيانات التواصل
- **مقفول على المطعم:** تغيير التمبلت، تغيير اللون الرئيسي، العروض والترويج

### مسار اختيار التمبلت

```
صفحة المول العامة → MallRenderer → MallExperience (دائماً)
قائمة المطعم (?mall=) → MenuRenderer → mall-browse (من menu.mall.settings.template)
معاينة tenant-dashboard → MenuRenderer + previewMallSlug
```

---

## 6. الـ Flow والـ Endpoints

### 6.1 Public (بدون مصادقة)

```
GET  /public/malls/{slug}              → بيانات المول + المطاعم + التصنيفات + الإعلانات + العروض
GET  /menu/{slug}?mall={mallSlug}      → قائمة المطعم في سياق المول
POST /public/malls/{slug}/events       → تتبع النقرات (مربوط من MallExperience)
```

**أحداث التتبع المدعومة:**
- `featured_restaurant_click`
- `sponsored_restaurant_click`
- `restaurant_discovery_source`

### 6.2 Mall Dashboard (`/v2/mall-dashboard/*`)

```
GET    /v2/mall-dashboard/overview
GET    /v2/mall-dashboard/settings
PUT    /v2/mall-dashboard/settings
POST   /v2/mall-dashboard/uploads
GET    /v2/mall-dashboard/analytics
GET    /v2/mall-dashboard/restaurants
POST   /v2/mall-dashboard/restaurants/create
PUT    /v2/mall-dashboard/restaurants/{menuId}/status
GET    /v2/mall-dashboard/categories
POST   /v2/mall-dashboard/categories
PUT    /v2/mall-dashboard/categories/{id}
DELETE /v2/mall-dashboard/categories/{id}
GET    /v2/mall-dashboard/announcements
POST   /v2/mall-dashboard/announcements
PUT    /v2/mall-dashboard/announcements/{id}
DELETE /v2/mall-dashboard/announcements/{id}
GET    /v2/mall-dashboard/promotions
POST   /v2/mall-dashboard/promotions
PUT    /v2/mall-dashboard/promotions/{id}
DELETE /v2/mall-dashboard/promotions/{id}
```

### 6.3 Admin

```
GET  /admin/malls
POST /admin/malls
GET  /admin/malls/{id}
POST /admin/malls/{id}/suspend
POST /admin/malls/{id}/reactivate
POST /admin/malls/{id}/transfer
```

### 6.4 Sales

```
POST /sales/leads/{id}/convert   (مع plan_id للمول)
```

### 6.5 مسار إنشاء مول كامل

```
1. Admin: POST /admin/malls  ──────────────────→ mall_owner + mall record
   أو
   Sales: POST /sales/leads/{id}/convert ────────→ mall_owner + mall record

2. Mall owner: POST /v2/mall-dashboard/restaurants/create → menu + owner + pivot

3. Restaurant owner: login → /tenant-dashboard → إدارة القائمة والطلبات

4. Public: /mall/{slug} → اختيار مطعم → /{menu.slug}?mall={slug}
```

---

## 7. التحليلات والملخص الأسبوعي

| اللوحة | الميزات المتوفرة | الملخص الأسبوعي AI |
|--------|------------------|---------------------|
| `/dashboard/analytics` (مطعم عادي) | تحليلات كاملة + AI | ✅ موجود |
| `/mall-dashboard/analytics` | QR، زيارات، اتجاهات أسبوعية | ❌ |
| `/tenant-dashboard` | زيارات، QR، أصناف شائعة | ❌ |

**ملاحظة:** ظهور قيم صفر لـ QR scans و product views في لوحة المطعم داخل المول يشير إلى مشكلة محتملة في **تتبع الأحداث في الباك إند** وليس في الواجهة فقط. يحتاج تدقيق:
- هل مسارات analytics تُسجّل لطلبات المول؟
- هل QR للمطاعم داخل المول يمر عبر `?mall=`؟

---

## 8. المشاكل التي تم حلها (تحديث يونيو 2026)

| المشكلة | الحل |
|---------|------|
| لا UI لربط المطاعم بتصنيفات المول | واجهة Assign Categories في `/mall-dashboard/restaurants` + `PUT /v2/mall-dashboard/restaurants/{menu}/categories` |
| مندوب المبيعات لا يحوّل leads مول | `/rep/leads` يستخدم `ConvertMallModal` مع `convertSalesRepLead` |
| تتبع analytics ضعيف للمول | `useAnalyticsTracker` يسجل `source=mall:{slug}` و `qr_scan` بسياق المول |
| الملخص الأسبوعي AI غير موجود في tenant | قسم AI Insights في `/tenant-dashboard` |
| `mall-list` بدون تمبلت فعلي | `MallListExperience` + `MallRenderer` يختار حسب `settings.template` |
| Middleware يفحص الجلسة فقط | cookie للدور `safrah_role_v1` + تحقق أدوار في `middleware.js` |
| أزرار طلباتي/حسابي غير فعّالة | طلباتي → آخر tracking من localStorage؛ الإعلانات من الشريط السفلي |
| Admin لا يعدّل المول | `PATCH /admin/malls/{id}` + نموذج Edit Mall |
| مسار تحويل sales manager للمول | `POST /sales/leads/{id}/convert` |
| نقل ملكية Admin بالـ ID فقط | يقبل user ID رقمي حتى لو لم يكن في القائمة |
| Onboarding مالك المول | توجيه تلقائي لـ settings عند نقص الشعار/الوصف |
| تقارير العروض | `promotion_performance` في analytics المول |
| معاينة settings تستخدم grid دائماً | `MallRenderer` في معاينة إعدادات المول |

---

## 9. المرحلة القادمة — ما بدأنا به وما يبقى

### ✅ منجز الآن (مرحلة 1 + جزء من 2 و 3)

- ربط المطاعم بالتصنيفات (UI + API + public payload)
- الملخص الأسبوعي AI لمالك المطعم داخل المول
- تحسين تتبع analytics بسياق المول
- دعم mall leads للمندوب والمدير
- تمبلت `mall-list` بصري مختلف
- تقارير CTR للعروض
- Onboarding مالك المول
- Role enforcement في middleware
- تعديل المول من Admin

### ✅ المرحلة القادمة — منجز (يونيو 2026)

#### أولوية عالية
1. ✅ **لوحة تحليلات مجمّعة** — جدول `restaurants_performance` في analytics + صفحة المقارنة
2. ✅ **QR بسياق المول** — `?source=qr` للمول والمطاعم من `/mall-dashboard/qr` ولوحة المطعم
3. ✅ **بحث حقيقي** — `useMallDiscovery` (مطعم + طبق) في Grid و List
4. ✅ **E2E** — `tests/e2e/mall-flow.spec.js` (عرض عام، QR، بحث ضيف)

#### أولوية متوسطة
5. ✅ **تقارير عروض لكل مطعم** — أعمدة featured/sponsored clicks + وزن المزاد في الجدول
6. ✅ **إشعارات المتصفح** — `useMallAnnouncementsPush` عند تفعيل الإذن
7. ✅ **مزاد Sponsored** — `position_weight` كوزن مزاد بسيط في صفحة العروض
8. ✅ **تصدير analytics** — زر تصدير CSV من لوحة التحليلات

#### أولوية منخفضة
9. ✅ **حساب ضيف** — `MallGuestOrdersSheet` + `GET /public/malls/{slug}/orders?phone=`
10. ✅ **Geo-sorting** — إحداثيات المول في الإعدادات + ترتيب حسب القرب
11. ✅ **OpenAPI** — مسارات المول في `docs/admin/openapi-admin.yaml`

### 🔜 مقترحات لاحقة (اختياري)
- تصدير PDF للتحليلات
- إشعارات push عبر FCM/APNs (خادم)
- مزاد Sponsored متعدد المطاعم مع مزايدة من لوحة المطعم
- E2E كامل مع backend حقيقي (إنشاء مول → طلب)

---

## 10. فهرس الملفات ذات الصلة

```
app/mall-dashboard/
app/tenant-dashboard/
app/(public)/mall/
app/admin/malls/
app/sales/leads/
components/mall/
components/menu/MenuRenderer.jsx
components/sales/ConvertMallModal.jsx
templates/mall-browse/
templates/registry.js
features/menu/menu.api.js
features/admin/admin.api.js
features/sales/sales.api.js
MALL_PLATFORM_DISCOVERY_PROMOTION_REPORT.md
```

---

## 11. الخلاصة

تجربة المول **جاهزة للتشغيل التجريبي (Beta)** مع:
- لوحات إدارة كاملة (مالك المول، مالك المطعم، Admin، Sales/Rep)
- واجهة عامة متكاملة (عروض، إعلانات، تصنيفات، تتبع نقرات)
- تمبلتين للمول (`mall-browse` شبكة، `mall-list` قائمة)
- تحليلات وملخص AI لأصحاب المطاعم داخل المول

الخطوة التالية الأهم: **لوحة تحليلات مجمّعة للمول** و**اختبارات E2E** على المسار الكامل قبل الإطلاق العام.
