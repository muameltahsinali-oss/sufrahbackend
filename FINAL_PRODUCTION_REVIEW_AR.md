# Sufrah - المراجعة النهائية الشاملة

تاريخ المراجعة: 2026-04-14  
نطاق المراجعة: Frontend (Next.js) + Backend (Laravel API) داخل نفس المشروع

---

## 1) الملخص التنفيذي

`Sufrah` منصة SaaS لإدارة قوائم الطعام الرقمية متعددة المنيوهات (Multi-menu) مع:

- لوحة تحكم متقدمة لإدارة المنيو، الفئات، الأصناف، المظهر، الطلبات، التحليلات، وQR.
- صفحة عامة ديناميكية لكل منيو عبر `/{slug}`.
- محرر قوالب حي (Basic/Advanced) مع preview مباشر.
- نظام أدوار (Owner / Cashier) وصلاحيات على مستوى المنيو.
- API واضح نسبيا ومتماسك مع دعم Realtime عبر Pusher.

المنصة وظيفيا قوية وجاهزة للتشغيل، لكن ما زالت تحتاج تحسينات DevOps/Quality قبل Production الكامل.

---

## 2) البنية التقنية

## Frontend

- **Framework:** Next.js `16.2.2` (App Router)
- **UI:** React `19.2.4` + Tailwind CSS `4.2.2`
- **State:** Zustand
- **Animation/Interaction:** GSAP + dnd-kit
- **Realtime client:** pusher-js
- **QR:** qrcode

## Backend

- **Framework:** Laravel `13`
- **Auth:** Sanctum (Bearer token)
- **DB access:** Eloquent + Query Builder
- **Realtime server:** pusher/pusher-php-server

---

## 3) الميزات المنفذة

## A) إدارة الحسابات والصلاحيات

- تسجيل/دخول/خروج عبر API.
- أدوار:
  - `owner`: وصول كامل.
  - `cashier`: وصول محدود (أوامر/عناصر/فئات حسب الواجهة).
- endpoint للمستخدم الحالي: `GET /auth/me`.

## B) إدارة المنيوهات (SaaS Core)

- إنشاء/تعديل/حذف/عرض منيوهات متعددة لكل مستخدم.
- slug فريد تلقائي عند الإنشاء إن لم يُرسل.
- حفظ إعدادات المنيو (settings JSON) مثل الألوان/الشعار/الغلاف/خيارات القالب.

## C) إدارة المحتوى (Categories / Items)

- CRUD للفئات.
- CRUD للأصناف.
- استيراد أصناف CSV على مستوى منيو.
- تحكم توافر الصنف `available`.

## D) الطلبات (Ordering)

- إنشاء طلب من الصفحة العامة (Guest checkout).
- جلب الطلبات على مستوى منيو.
- تحديث حالة الطلب من الداشبورد.
- تحقق صارم أن العناصر تنتمي للمنيو وتكون متاحة.

## E) التحليلات

- إجماليات الطلبات والإيراد.
- يوميّات آخر `days`.
- أصناف الأكثر مبيعا (Top items).

## F) رفع الملفات

- رفع صور حقيقية (logo/cover/item) مع تخزين في `public` disk.

## G) الواجهة العامة `/{slug}`

- جلب منيو منشور بدون Auth.
- Renderer موحد عبر `MenuRenderer`.
- cart + checkout مرتبطين بإعدادات المنيو ووضع الطلب.

## H) محرر القوالب

- وضعان: `Basic` و`Advanced`.
- تبويبات متقدمة (Design / Sections / Motion / Inspector).
- Preview مباشر مع desktop/mobile + zoom.
- Undo/Redo + status (saved/unsaved) + اختصارات لوحة المفاتيح.

---

## 4) تدفقات الاستخدام (Flow)

## 4.1 Owner Flow

1. المستخدم يسجل/يدخل.
2. يتم تحميل المنيوهات واختيار Active Menu.
3. إدارة الفئات والأصناف والمظهر.
4. تعديل القالب عبر الـEditor وحفظ settings/template.
5. مشاركة رابط `/{slug}` أو QR.
6. استقبال الطلبات ومتابعة الحالة.
7. متابعة analytics.

## 4.2 Cashier Flow

1. تسجيل دخول بكاشير.
2. الوصول المسموح للمنيوهات المربوطة به فقط.
3. متابعة الطلبات وتحديث الحالة.
4. إدارة عناصر/فئات حسب السياسات المعروضة بالواجهة.

## 4.3 Customer Flow

1. دخول رابط عام `/{slug}`.
2. تصفح الفئات والأصناف.
3. إضافة للسلة.
4. إرسال الطلب إلى `POST /orders`.
5. يظهر الطلب في لوحة المطعم (مع realtime عند تفعيل Pusher).

---

## 5) الإمكانيات الحالية بالتفصيل

- **Multi-menu ownership**: كل Owner يمتلك عدة منيوهات.
- **Menu-scoped security**: معظم العمليات مربوطة بـ `menu.access` middleware.
- **Role-based UX**: عناصر واجهة مختلفة حسب role.
- **Realtime-ready architecture**: event `OrderCreated`.
- **Template abstraction**: نفس renderer يخدم public + editor.
- **Localization support**: بنية i18n موجودة ومستخدمة على نطاق واسع.
- **Progressive editing UX**: Basic/Advanced mode + gate.

---

## 6) توثيق الـ Endpoints (Backend API)

المسارات أدناه من `backend/routes/api.php` + الـControllers.

## 6.1 Public Endpoints

### `GET /menu/{slug}`

- **الوصف:** جلب المنيو المنشور للزبون.
- **الاستجابة:** `menu` + `categories[]` وكل فئة تحتوي `items[]`.

### `POST /orders`

- **الوصف:** إنشاء طلب زبون (بدون توكن).
- **Body required:**
  - `menu_id` (int)
  - `customer_name` (string)
  - `phone` (string)
  - `address` (string)
  - `items[]` (array) وكل عنصر:
    - `item_id` (int)
    - `quantity` (1..100)
- **Body optional:**
  - `customer_note`
  - `fulfillment_type` (`delivery` | `pickup`)
  - `requested_time`
- **ملاحظات تحقق:**
  - العناصر لازم تنتمي لنفس المنيو.
  - العناصر غير المتاحة تُرفض (422).

## 6.2 Auth Endpoints

### `POST /auth/register`

- name, email, password, password_confirmation.
- ينشئ user role=`owner` ويرجع token.

### `POST /auth/login`

- email, password.
- يرجع user + token.

### `POST /auth/logout` (auth:sanctum)

### `GET /auth/me` (auth:sanctum)

## 6.3 Menus Endpoints (auth:sanctum)

### `GET /menus`

- قائمة منيوهات المستخدم (owner أو assignedMenus للكاشير).

### `POST /menus` (role:owner)

- حقول: `name` (required) + `slug/phone/whatsapp/template/mode/settings`.

### `GET /menus/{id}`

### `PUT /menus/{id}` (role:owner)

### `DELETE /menus/{id}` (role:owner)

## 6.4 Staff Endpoints (owner only)

### `GET /staff/cashiers`

### `POST /staff/cashiers`

- `name`, `email`, `password`, `menu_ids[]`.

### `PUT /staff/cashiers/{cashierId}/menus`

- `menu_ids[]`.

### `DELETE /staff/cashiers/{cashierId}`

## 6.5 Menu-scoped Endpoints (auth + menu.access)

Prefix: `/menus/{menu}`

### Categories

- `GET /categories`
- `POST /categories`
- `PUT /categories/{id}`
- `DELETE /categories/{id}`

### Items

- `GET /items`
- `POST /items`
- `POST /items/import-csv`
- `PUT /items/{id}`
- `DELETE /items/{id}`

### Orders

- `GET /orders`
- `PUT /orders/{id}/status` with status in:
  - `pending`, `accepted`, `preparing`, `done`, `cancelled`

### Analytics

- `GET /analytics?days=14` (role:owner)

### Uploads

- `POST /uploads` (role:owner)
- multipart:
  - `kind`: `logo|cover|item`
  - `file`: image max 4MB

## 6.6 Legacy-compatible Endpoints (auth + menu_id query)

- `GET/POST /categories?menu_id=...`
- `PUT/DELETE /categories/{id}?menu_id=...`
- `GET/POST /items?menu_id=...`
- `PUT/DELETE /items/{id}?menu_id=...`
- `GET /orders?menu_id=...`
- `PUT /orders/{id}/status?menu_id=...`

---

## 7) الحالة التشغيلية الفعلية

## 7.1 Build / Lint

- `npm run build`: **ناجح** (Compiled + prerendered routes).
- `npm run lint`: **فاشل** بسبب سكربت غير متوافق مع Next 16 (`next lint` يفسر `lint` كمسار).

## 7.2 Routes front-end المبنية

أهم الصفحات المنتجة:

- `/`
- `/auth/login`, `/auth/register`, `/auth/logout`
- `/dashboard`
- `/dashboard/menu`, `/dashboard/menu/editor`, `/dashboard/menu/items`, `/dashboard/menu/categories`, `/dashboard/menu/appearance`, `/dashboard/menu/qr`, `/dashboard/menu/settings`
- `/dashboard/orders`, `/dashboard/analytics`, `/dashboard/settings/staff`, `/dashboard/templates`, `/dashboard/billing`, `/dashboard/create`
- `/{slug}` (dynamic SSR)

---

## 8) نقاط المراجعة (Findings) حسب الأهمية

## High

1. **جودة CI غير مكتملة في الواجهة**
  - `npm run lint` مكسور حاليا، وهذا يعني أن pipeline quality gate غير فعالة.
  - التأثير: احتمال تسرب مشاكل style/quality للإنتاج.

## Medium

1. **ازدواجية API contracts (Menu-scoped + Legacy query)**
  - الواجهة تستخدم legacy query للـcategories/items، بينما يوجد endpoints أحدث menu-scoped.
  - التأثير: تعقيد صيانة أعلى واحتمال تباين سلوكي مستقبلا.
2. **اختبارات Frontend غير موجودة**
  - `test` في `package.json` placeholder فقط.
  - التأثير: صعوبة التقاط regressions خاصة مع كثافة تغييرات UX.
3. **تعليقات كود تشير إلى middleware قديم**
  - بعض controllers تذكر `menu.owner` بينما routes الفعلية تستخدم `menu.access` + `role:owner`.
  - التأثير: التباس للمطورين الجدد (توثيقي أكثر من كونه وظيفي).

## Low

1. **بعض النصوص في الداشبورد ما زالت hardcoded بالإنجليزية**
  - مثال: رسائل Access restricted.
  - التأثير: عدم اتساق تجربة i18n.

---

## 9) تقييم جاهزية النشر

**الدرجة النهائية: 8.2 / 10**

## لماذا ليست 10/10؟

- جودة الواجهة (lint/test) ليست مكتملة كمعيار Production.
- ازدواجية مسارات API ترفع كلفة الصيانة.
- نقص اختبارات E2E/Integration الموثقة.

## لماذا الدرجة عالية رغم ذلك؟

- الـbuild ناجح.
- الهيكل المعماري جيد وواضح.
- التدفقات الأساسية كاملة (Auth -> Menu management -> Public ordering -> Orders -> Analytics).
- فصل جيد للصلاحيات والـmenu scoping.
- المنتج فعليا قابل للإطلاق المبكر (Beta / controlled rollout).

---

## 10) خطة جاهزية سريعة قبل الإطلاق الرسمي

1. إصلاح سكربت lint ليتوافق مع Next 16.
2. إضافة حد أدنى من الاختبارات:
  - smoke tests للroutes الأساسية
  - integration tests لأوامر الطلب وتحديث الحالة
3. توحيد frontend على menu-scoped endpoints الجديدة وإيقاف legacy تدريجيا.
4. توثيق env production بشكل صريح:
  - `NEXT_PUBLIC_API_BASE_URL`
  - Sanctum/CORS
  - Pusher keys
  - storage public URL
5. إجراء checklist أمني قبل الإطلاق:
  - rate limit `POST /orders`
  - مراجعة CORS/cookies/token storage policy
  - مراقبة logs + alerting

---

## 11) الخلاصة

المشروع في حالة قوية من ناحية الـProduct والـUX والـcore business flow.  
مع معالجة سريعة لعناصر الجودة (lint/tests) وتوحيد عقد الـAPI، المنصة جاهزة جدا للإطلاق الإنتاجي بثقة أعلى.