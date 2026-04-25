# Sufrah — Status Report (Apr 8, 2026)

هذا التقرير يلخّص شنو موجود بالمشروع حالياً وشنو تم إنجازه بالـ **Frontend (Next.js)** وبالـ **Backend (Laravel API)**، ويا شلون تشغّله وتجرّبه.

---

## 1) Overview

- **Project**: Sufrah (SaaS Food Ordering Platform)
- **Frontend**: Next.js (App Router) + Tailwind CSS + Zustand
- **Backend**: Laravel (API-only) + Sanctum + SQLite (local)
- **Realtime**: Pusher (Order created broadcast) + `pusher-js` في الداشبورد

> ملاحظة: الداشبورد حالياً يسحب بيانات المنيو من الـ API، لذلك لازم تسوي Login وتخزن الـ token.

---

## 2) Frontend (Next.js) — الموجود حالياً

### Dashboard Layout

- **File**: `app/dashboard/layout.jsx`
- **Features**:
  - Sidebar: Menu, Categories, Items, Orders, Login
  - Topbar: Restaurant Name placeholder
  - Responsive (Mobile sidebar + Desktop sidebar)
  - UI minimal/clean

### Dashboard Pages

- **Menu preview (Live)**: `app/dashboard/menu/page.jsx`
  - يعرض المنيو (Categories + Items grouped)
  - Publish Menu (snapshot محلي)
  - يظهر loading/error من الـ store
- **Categories CRUD**: `app/dashboard/menu/categories/page.jsx`
  - List/Add/Edit/Delete
  - مربوط بـ API عبر `store/menuStore.js`
- **Items CRUD**: `app/dashboard/menu/items/page.jsx`
  - Add/Edit/Delete + availability toggle
  - items grouped by categories + empty states
  - مربوط بـ API عبر `store/menuStore.js`
- **Orders dashboard**: `app/dashboard/orders/page.jsx`
  - Fetch: `GET /api/orders`
  - Update status: `PUT /api/orders/{id}/status`
  - Optimistic UI (updates instantly + rollback on error)
  - Realtime: listens to Pusher event `order.created`
- **Login page**: `app/dashboard/login/page.jsx`
  - Calls `POST /api/auth/login`
  - Stores token into `localStorage["safrah_api_token_v1"]`

### Public Customer Menu + Checkout

- **Route**: `app/(public)/[slug]/page.jsx`
  - Fetches menu via `GET /api/menu/{slug}`
- **Client UI**: `components/menu/PublicMenuClient.jsx`
  - Customer menu view
  - Cart + Checkout modal
  - **Place order** → `POST /api/orders`
  - Success UI + clear cart
  - Optional WhatsApp button after success:
    - `https://wa.me/{restaurant_phone}?text={encoded}`

---

## 3) Frontend State / Data Layer

### Zustand store (Menu)

- **File**: `store/menuStore.js`
- **State**:
  - `categories`, `items`
  - `loading`, `error`, `hydrated`
  - `lastPublishedAt`
- **API-backed Actions**:
  - `fetchMenu()` → `GET /api/categories` + `GET /api/items`
  - categories: `addCategory`, `editCategory`, `deleteCategory`
  - items: `addItem`, `editItem`, `deleteItem`, `toggleItemAvailability` (optimistic)
- **Auth token**:
  - stored at `localStorage["safrah_api_token_v1"]`
- **API base**:
  - `NEXT_PUBLIC_API_BASE_URL` (default `http://127.0.0.1:8000/api`)

---

## 4) Backend (Laravel) — الموجود حالياً

### Auth (Sanctum)

- **Package**: `laravel/sanctum`
- **Routes**:
  - `POST /api/auth/register`
  - `POST /api/auth/login`
  - `POST /api/auth/logout` (auth required)
- **Controller**: `backend/app/Http/Controllers/Api/AuthController.php`

### Database Migrations (Menu Builder + Orders)

Tables:

- `restaurants` (belongs to user)
- `categories` (belongs to restaurant)
- `items` (belongs to category)
- `orders` (belongs to restaurant) + `total`
- `order_items` (pivot: order_id + item_id + quantity)

### Categories API (Protected)

- `GET /api/categories`
- `POST /api/categories`
- `PUT /api/categories/{id}`
- `DELETE /api/categories/{id}`

**Security**: كل شي scoped على مطعم المستخدم (اول restaurant تابع للمستخدم).

### Items API (Protected)

- `GET /api/items`
- `POST /api/items`
- `PUT /api/items/{id}`
- `DELETE /api/items/{id}`

**Security**:

- create: category لازم تابع لنفس restaurant
- update/delete: item لازم تابع لنفس restaurant (via category.restaurant_id)

### Public Menu by Slug (Public)

> ملاحظة: موجود تحت `/api` حالياً.

- `GET /api/menu/{slug}`
- Response: restaurant + categories + items grouped under category

### Orders API

Public:

- `POST /api/orders`
  - Creates order + order_items
  - Validates items belong to restaurant_id
  - Calculates `total`

Protected (auth:sanctum):

- `GET /api/orders`
  - Returns orders for authenticated restaurant (includes items)
- `PUT /api/orders/{id}/status`
  - Allowed statuses: `pending`, `accepted`, `preparing`, `done`

---

## 5) Realtime Orders (Pusher)

### Backend

- **Event**: `backend/app/Events/OrderCreated.php`
  - Channel: `orders` (public channel)
  - Event name: `order.created`
  - Payload: `{ order: { ... } }`
- Triggered in: `backend/app/Http/Controllers/Api/OrderController.php` (after order created)

Backend `.env` (needs your Pusher credentials):

- `BROADCAST_CONNECTION=pusher`
- `PUSHER_APP_ID=...`
- `PUSHER_APP_KEY=...`
- `PUSHER_APP_SECRET=...`
- `PUSHER_APP_CLUSTER=mt1` (or your cluster)

### Frontend

- **File**: `app/dashboard/orders/page.jsx`
- Listens using `pusher-js`:
  - subscribes to `orders`
  - listens to `order.created`
  - prepends new orders instantly

Frontend env:

- `NEXT_PUBLIC_PUSHER_KEY=...`
- `NEXT_PUBLIC_PUSHER_CLUSTER=...`

> ملاحظة: القناة حالياً public للبساطة. إذا تريدها private per-restaurant، نحتاج auth للـ channel.

---

## 6) How to Run (Local)

### Backend (Laravel)

From `backend/`:

- Run migrations:
  - `php artisan migrate`
- Start server:
  - `php artisan serve --host=127.0.0.1 --port=8000`

### Frontend (Next.js)

From project root:

- `npm run dev`
- Open:
  - `http://localhost:3000`

---

## 7) Important Notes / Current Limitations

- **Restaurant selection**:
  - APIs (categories/items/orders GET+status) تعتمد على *أول مطعم* للمستخدم.
  - إذا المستخدم ما عنده restaurant، رح تحصل 404 “No restaurant found for this user.”
- **Token requirement**:
  - الداشبورد يحتاج token (Sanctum) حتى يقرأ/يكتب بيانات المنيو/الطلبات.
  - Login page: `/dashboard/login` يخزن token في localStorage.
- **Customer order endpoint**:
  - `POST /api/orders` public حالياً (بدون auth) لاستخدام صفحة الزبون.
- **Currency**:
  - UI يعرض USD format في الداشبورد (UI فقط)، وWhatsApp message يعرض IQD format حسب الطلب.
- **Publish Menu**:
  - مجرد snapshot محلي (localStorage) حالياً، مو backend.

---

## 8) Quick Checklist: What’s Done

- Dashboard layout + responsive
- Categories CRUD UI + API
- Items CRUD UI + API + availability toggle
- Live menu preview + publish snapshot
- Public menu page by slug + cart/checkout + POST order
- Orders dashboard (GET + status update) + optimistic updates
- Realtime order created via Pusher (simple public channel)

