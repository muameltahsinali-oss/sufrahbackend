# Sufrah — Current Flow (Menus SaaS) — Apr 8, 2026

هذا الملف يلخّص الـ **flow الحالي** بالمشروع بعد التحويل من **restaurants** إلى **menus** وربط الـ frontend مع الـ backend.

---

## 1) المفاهيم الأساسية (Data Model)

- **User**: صاحب الحساب.
- **Menu**: يمثل موقع/منيو لمطعم. المستخدم يقدر يملك أكثر من Menu.
- **Category**: تتبع Menu مباشرة (`categories.menu_id`).
- **Item**: يتبع Category (وبالتالي يتبع Menu بشكل غير مباشر).
- **Order**: يتبع Menu مباشرة (`orders.menu_id`).

العلاقات:
- **User (1) → (N) Menus**
- **Menu (1) → (N) Categories**
- **Category (1) → (N) Items**
- **Menu (1) → (N) Orders**

---

## 2) Authentication (Dashboard)

- الـ Dashboard يستخدم **Laravel Sanctum**.
- الـ token ينخزن بالمتصفح:
  - `localStorage["safrah_api_token_v1"]`

صفحة الدخول:
- `app/dashboard/login/page.jsx` → يستدعي `POST /api/auth/login` (ومتاح أيضاً عبر `POST /api/v2/auth/login`)

---

## 3) Menus (SaaS) — إدارة المنيوهات

صفحة home بالداشبورد:
- `app/dashboard/page.jsx`
- تجيب المنيوهات من:
  - `GET /api/menus`
- تعرض كروت + أزرار:
  - **Open dashboard**: يحدد المنيو الفعال
  - **Edit**: `PUT /api/menus/{id}`
  - **Delete**: `DELETE /api/menus/{id}`
  - **Create New Menu**: `POST /api/menus`

Wizard إنشاء منيو:
- `app/dashboard/create/page.jsx`
- Multi-step + state محفوظ بـ:
  - `localStorage["safrah_create_menu_wizard_v1"]`
- بالنهاية يسوي:
  - `POST /api/menus`
  - ويرجع إلى `/dashboard`

---

## 4) Active Menu Context (مهم جداً)

الفكرة: كل عمليات الـ dashboard لازم تكون scoped على **menu_id**.

تخزين المنيو الفعال:
- `localStorage["safrah_active_menu_id_v1"]`
- Zustand store:
  - `store/activeMenuStore.js`
- Hook:
  - `hooks/useActiveMenu.js` → يرجع `activeMenuId` + setters

شلون يتم اختيار المنيو:
- من `app/dashboard/page.jsx` (Open dashboard)
  - يخزن `activeMenuId`
  - يحول المستخدم إلى `/dashboard/menu`

---

## 5) Menu Builder (Categories + Items) — بدون تغيير UI

الـ UI بقي مثل ما هو (نفس صفحات الداشبورد)، بس الـ data صار menu-scoped.

### Categories
Frontend:
- Zustand: `store/menuStore.js`
- جلب:
  - `GET /api/menus/{menu}/categories`
- CRUD:
  - `POST /api/menus/{menu}/categories`
  - `PUT /api/menus/{menu}/categories/{id}`
  - `DELETE /api/menus/{menu}/categories/{id}`

Backend:
- `CategoryController` صار يحل `menu_id` عن طريق:
  - `$request->user()->menus()->whereKey(menu_id)`
  - حتى يمنع أي cross-data leaks

### Items
Frontend:
- جلب:
  - `GET /api/menus/{menu}/items`
- CRUD:
  - `POST /api/menus/{menu}/items`
  - `PUT /api/menus/{menu}/items/{id}`
  - `DELETE /api/menus/{menu}/items/{id}`

Backend:
- `ItemController` يتحقق أن الـ item مربوط بمنيو المستخدم عبر:
  - `whereHas('category', fn($q) => $q->where('menu_id', $menu->id))`

Pages:
- Preview: `app/dashboard/menu/page.jsx`
- Categories: `app/dashboard/menu/categories/page.jsx`
- Items: `app/dashboard/menu/items/page.jsx`

---

## 6) Appearance Settings (menus.settings JSON)

Route:
- `app/dashboard/menu/appearance/page.jsx`

Reads:
- `GET /api/menus/{activeMenuId}`

Writes:
- `PUT /api/menus/{activeMenuId}`

Settings structure المستخدمة:
```json
{
  "primaryColor": "#FF7A00",
  "logo": "...",
  "cover": "..."
}
```

ملاحظة:
- الـ logo/cover حاليا **mock** (Data URL بالمتصفح) لحد ما يصير upload system.

---

## 7) Public Menu (No Auth)

Route:
- `GET /api/menu/{slug}` (public)

Frontend page:
- `app/(public)/[slug]/page.jsx` يسوي fetch إلى `/api/menu/{slug}`
- `components/menu/PublicMenuClient.jsx` يرندر UI

Payload مهم:
- `data.menu` يحتوي:
  - `id, name, slug, phone, whatsapp, template, mode, settings`
- `data.categories[]` وكل Category يحتوي:
  - `items[]` (items grouped جاهز للعرض)

### Template (simple switch)
في `PublicMenuClient`:
- إذا `template === "minimal"` → Layout A
- غيره → Layout B
(مو template engine، مجرد if بسيط)

### Mode logic (ordering enable/disable)
`menu.mode`:
- `online` أو `both`: تفعيل الطلبات
- `internal`: إخفاء checkout وتعطيل add-to-cart

---

## 8) Orders (menu_id فقط)

### Public ordering (customer)
Endpoint:
- `POST /api/orders` (public)
- `POST /api/v2/orders` (versioned public contract)

Frontend:
- `PublicMenuClient` يرسل:
  - `menu_id: data.menu.id`
  - `items[]`
  - `customer_name, phone, address`
  - `Idempotency-Key` header (مطلوب) لمنع double-submit

Backend:
- `OrderController@store`
  - يتحقق items belong لنفس menu (عبر category.menu_id)
  - يخزن `orders.menu_id`
  - يطبق idempotency لمدة 24 ساعة:
    - نفس key + نفس payload => replay لنفس response
    - نفس key + payload مختلف => `409`

### Dashboard orders (staff)
الداشبورد يستخدم endpoint menu-scoped:
- `GET /api/menus/{menu}/orders` (auth + ownership)
- `PUT /api/menus/{menu}/orders/{id}/status`

UI:
- `app/dashboard/orders/page.jsx`
- يعتمد على:
  - `localStorage["safrah_active_menu_id_v1"]`

### Realtime (Pusher)
Backend event:
- `backend/app/Events/OrderCreated.php` يبث على:
  - `orders.{menu_id}`

Frontend:
- `app/dashboard/orders/page.jsx` مشترك على:
  - `orders.{activeMenuId}`

ملاحظة:
- القناة public حاليا للبساطة.

---

## 9) Dashboard Navigation (ربط الصفحات)

تم تحديث sidebar في:
- `app/dashboard/layout.jsx`

حتى يحتوي روابط سريعة:
- `/dashboard` (Menus)
- `/dashboard/create` (Create Menu wizard)
- `/dashboard/menu` (preview)
- `/dashboard/menu/categories`
- `/dashboard/menu/items`
- `/dashboard/menu/appearance`
- `/dashboard/orders`
- `/dashboard/login`

---

## 10) شنو بعد؟

إذا تريد تنظيف نهائي:
- إزالة routes/Controllers الخاصة بالـ `restaurants` (legacy)
- تحويل أي بقايا بالـ frontend مازالت تستخدم restaurant_id
- إضافة Menu picker داخل topbar بدل الاعتماد على صفحة `/dashboard` فقط

