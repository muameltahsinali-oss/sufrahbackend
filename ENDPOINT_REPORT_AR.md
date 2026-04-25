# تقرير نقاط التكامل (Endpoint Report) - Safrah

تاريخ التقرير: 2026-04-25

## 1) نظرة عامة

يعرض هذا التقرير أهم الـ API Endpoints المستخدمة في Safrah، مصنفة حسب المجال الوظيفي، مع توضيح الغرض والحماية بشكل مختصر.

## 2) Public Endpoints (بدون توكن)

### `GET /api/menu/{slug}`
- **الغرض:** جلب المنيو المنشور للعميل.
- **النتيجة:** بيانات المنيو + الفئات + الأصناف المرتبطة.

### `POST /api/orders`
- **الغرض:** إنشاء طلب جديد من واجهة العميل.
- **حقول أساسية:** `menu_id`, `customer_name`, `phone`, `address`, `items[]`.
- **حماية إضافية:** rate limit + honeypot + time check + validation صارم.

## 3) Auth Endpoints

### `POST /api/auth/register`
- إنشاء حساب مالك جديد وإرجاع token.

### `POST /api/auth/login`
- تسجيل الدخول وإرجاع token.

### `POST /api/auth/logout` (auth:sanctum)
- تسجيل خروج وإبطال التوكن الحالي.

### `GET /api/auth/me` (auth:sanctum)
- جلب بيانات المستخدم الحالي.

## 4) Menus Endpoints (auth:sanctum)

### `GET /api/menus`
- جلب منيوهات المستخدم (Owner أو المنيوهات المعينة للكاشير).

### `POST /api/menus` (owner)
- إنشاء منيو جديد.

### `GET /api/menus/{id}`
- جلب تفاصيل منيو.

### `PUT /api/menus/{id}` (owner)
- تحديث بيانات المنيو وإعداداته.

### `DELETE /api/menus/{id}` (owner)
- حذف المنيو.

## 5) Menu-Scoped Endpoints

Prefix: `/api/menus/{menu}`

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
- `PUT /orders/{id}/status`

### Analytics
- `GET /analytics?days=14` (owner)

### Uploads
- `POST /uploads` (owner)  
  Multipart: `kind=logo|cover|item`, `file` image max 4MB.

## 6) Legacy-Compatible Endpoints (انتقالي)

لا تزال بعض المسارات تعمل مع `menu_id` query للحفاظ على التوافق المؤقت:

- `/api/categories?menu_id=...`
- `/api/items?menu_id=...`
- `/api/orders?menu_id=...`

> ملاحظة: يوصى بالاعتماد الكامل على menu-scoped endpoints لإغلاق أي ازدواجية.

## 7) مصفوفة الأمان المختصرة

- **Public order creation:** محدود ومراقب.
- **Auth-required management:** محمي بـ Sanctum.
- **Menu ownership/access checks:** مفروضة على مستوى middleware/controller.
- **Role-sensitive actions:** محكومة بصلاحيات owner/cashier.

## 8) توصيات API

1. إنهاء migration من legacy إلى menu-scoped بشكل كامل.
2. إضافة versioning صريح لعقد الـ API (مثل `/api/v2`).
3. إضافة idempotency key لمسار `POST /api/orders`.
4. إصدار توثيق OpenAPI/Swagger رسمي للمطورين الخارجيين.
