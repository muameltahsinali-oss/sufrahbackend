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

## 8. المشاكل المتبقية

| الأولوية | المشكلة | التأثير |
|----------|---------|---------|
| 🔴 عالية | لا UI لربط المطاعم بتصنيفات المول | فلترة التصنيفات غير فعّالة |
| 🔴 عالية | مندوب المبيعات لا يحوّل leads مول | فجوة في مسار المبيعات |
| 🔴 عالية | تتبع QR والمشاهدات يظهر صفراً | قرارات خاطئة في التحليلات |
| 🟡 متوسطة | الملخص الأسبوعي AI غير موجود في tenant-dashboard | تجربة ناقصة لمالك المطعم |
| 🟡 متوسطة | `mall-list` اسم فقط — لا تمبلت بصري مختلف | خيار مضلل في الإعدادات |
| 🟡 متوسطة | Middleware يفحص الجلسة فقط | أمان أضعف على مستوى الحافة |
| 🟢 منخفضة | أزرار "طلباتي" و"حسابي" في الواجهة العامة غير فعّالة | UX ناقص |
| 🟢 منخفضة | Admin لا يعدّل بيانات المول بعد الإنشاء | مرونة تشغيلية محدودة |

---

## 9. اقتراحات المرحلة القادمة

### أولوية 1 — إكمال التجربة الأساسية

1. **UI ربط المطعم بتصنيف المول** في `/mall-dashboard/restaurants`
2. **نقل الملخص الأسبوعي AI** إلى `tenant-dashboard` (مع سياق المول)
3. **إصلاح تتبع analytics** للمول (QR scans, product views, funnel)
4. **دعم mall leads في `/rep/leads`** بنفس منطق sales manager

### أولوية 2 — اكتشاف وترويج

5. **تقارير أداء العروض** (CTR للمميز/الممول) في analytics المول
6. **حالة التشغيل** (مفتوح/مغلق) من أوقات عمل المطعم — الواجهة جاهزة، يحتاج backend
7. **ترتيب ذكي** للمطاعم حسب خوارزمية Visibility Score (موثّقة في `MALL_PLATFORM_DISCOVERY_PROMOTION_REPORT.md`)

### أولوية 3 — نضج المنصة

8. **Onboarding مالك المول** بعد أول دخول (slug، شعار، لون)
9. **لوحة تحليلات مجمّعة للمول** (كل المطاعم + مقارنة)
10. **تمبلت `mall-list` بصري مختلف** فعلياً
11. **Role enforcement في middleware** بدل الاعتماد على client فقط
12. **تعديل بيانات المول من Admin** بعد الإنشاء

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

تجربة المول **جاهزة للتجربة التشغيلية** مع لوحات إدارة كاملة لمالك المول ومالك المطعم ومسار إنشاء من Admin/Sales. أهم الإصلاحات في هذه المراجعة ركّزت على **سد الفجوة بين لوحة الإدارة والواجهة العامة** و**تصحيح الروابط والتمبلتات**. الخطوة التالية الأهم هي **ربط المطاعم بالتصنيفات** و**إصلاح تتبع التحليلات** لضمان بيانات موثوقة لاتخاذ القرار.
