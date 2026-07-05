# وثيقة تنفيذ برنامج الموزّعين (Reseller Program)

**التاريخ:** 5 يوليو 2026  
**الحالة:** MVP منشور (Frontend + Backend)  
**اللغة:** عربي — مع مصطلحات تقنية إنجليزية حيث يلزم

---

## جدول المحتويات

1. [مقدمة وتعريف](#1-مقدمة-وتعريف)
2. [نموذج العمل والقواعد](#2-نموذج-العمل-والقواعد)
3. [المخطط المعماري](#3-المخطط-المعماري)
4. [Backend — تفصيل تقني](#4-backend--تفصيل-تقني)
5. [Frontend — تفصيل تقني](#5-frontend--تفصيل-تقني)
6. [تدفقات المستخدم](#6-تدفقات-المستخدم)
7. [إصلاحات الأخطاء](#7-إصلاحات-الأخطاء)
8. [النشر والـ Commits](#8-النشر-والـ-commits)
9. [خارج النطاق (Phase 2)](#9-خارج-النطاق-phase-2)
10. [فهرس الملفات](#10-فهرس-الملفات)

---

## 1. مقدمة وتعريف

### ما هو برنامج الموزّع؟

**الموزّع (Reseller)** هو شريك خارجي مستقل يعمل خارج فريق المبيعات الداخلي. يقوم بـ:

1. **التسجيل** وانتظار موافقة الإدارة
2. **بناء منيوهات رقمية** كمسودات (`draft`) قبل بيعها
3. **تسليم المنيو** لمطعم حقيقي (إنشاء حساب `owner` للمالك)
4. **كسب عمولة** عند أول دفعة اشتراك ($30) و10% على التجديدات

المنيو المسودة **غير منشورة** على الإنترنت. يصبح الرابط العام فعّالاً فقط بعد التسليم (`transfer`) عندما يُولَّد slug عام للمطعم.

### الفرق عن `sales_rep` / فريق المبيعات

| الجانب | الموزّع (Reseller) | مندوب المبيعات (Sales Rep) |
|--------|-------------------|---------------------------|
| التسجيل | ذاتي عبر `/auth/reseller-register` | يُنشأ من مدير المبيعات |
| الموافقة | مطلوبة من Admin (`reseller_profiles.status`) | ضمن فريق CRM |
| ملكية المنيو | يملك المسودة ثم يسلّمها | يعمل نيابة عن المالك (`sales_acting`) |
| العمولة | $30 أول دفعة + 10% تجديد | لا ينطبق نفس النموذج |
| الوصول بعد التسليم | حالة اشتراك فقط (بدون طلبات/تحليلات) | وصول CRM كامل |

### مستودعات الكود

| الطبقة | المجلد المحلي | Remote GitHub |
|--------|--------------|---------------|
| **Frontend** | `Safrah/` | `frontend` → [sufrahFrontend](https://github.com/muameltahsinali-oss/sufrahFrontend) |
| **Backend** | `sufrahlogic/` | `backend` → [sufrahlogic](https://github.com/muameltahsinali-oss/sufrahlogic) |

> ملاحظة: مجلد `backend/` داخل monorepo `Safrah` قد يكون `.gitignore` — المصدر الرسمي للـ API هو repo `sufrahlogic`.

---

## 2. نموذج العمل والقواعد

### إعدادات العمولة (Config)

من `sufrahlogic/config/reseller.php`:

| المتغير | Env | القيمة الافتراضية | المعنى |
|---------|-----|-------------------|--------|
| `first_sale_amount_cents` | `RESELLER_FIRST_SALE_CENTS` | `3000` | $30 عند أول دفعة ناجحة |
| `renewal_percent` | `RESELLER_RENEWAL_PERCENT` | `10` | 10% من مبلغ الدفع |
| `max_draft_menus` | `RESELLER_MAX_DRAFT_MENUS` | `10` | حد أقصى للمسودات |
| `commission_currency` | `RESELLER_COMMISSION_CURRENCY` | `USD` | عملة العمولة |

### قواعد المسودات

- كل مسودة لها `status = draft` و `slug` يبدأ بـ `draft-{resellerId}-...`
- المسودة **لا تظهر** للجمهور على `/menu/{slug}` — محجوبة في `MenuController`
- الموزّع يعدّل المسودة عبر نفس API الكatalog (`PUT /menus/{id}`) بفضل middleware `EnsureOwnerOrSalesActing`
- حد الإنشاء: 10 مسودات (قابل للتعديل عبر env)

### قواعد التسليم (Transfer)

من `ResellerTransferService`:

1. المسودة يجب أن تكون `status = draft` و `user_id = reseller.id`
2. يُنشأ حساب `owner` جديد برقم هاتف E.164 (OTP login)
3. لا يُسمح إذا كان الرقم مسجّلاً مسبقاً كـ owner (`code: owner_exists`)
4. يُفعَّل **Trial 14 يوم** للمالك (`provisionTrialIfEligible`)
5. يُولَّد **slug عام** جديد (ليس draft)
6. المنيو يصبح `status = active`، `reseller_id` يُثبت، `transferred_at` يُسجَّل
7. `users.created_by_reseller_id` يربط المالك بالموزّع (للعمولات)

### إرجاع التسليم (Revert Transfer)

- مسموح فقط إذا **لم يدفع** المطعم بعد
- يعيد المنيو كمسودة للموزّع ويحذف حساب المالك

### حصص AI للموزّع

- الموزّع يحصل على **Growth-tier AI quotas** لأدوات بناء المنيو (استيراد صور، ترجمة، إلخ)
- التنفيذ: `SubscriptionService::effectivePlanSlug` في Backend (commit `8befae1`)

---

## 3. المخطط المعماري

```mermaid
flowchart TB
  subgraph frontend [Frontend Safrah]
    Auth["/auth/reseller-register|login"]
    Portal["/reseller/*"]
    Admin["/admin/resellers"]
    MenuEdit["/reseller/menus/id/*"]
  end

  subgraph backend [Backend sufrahlogic]
    API["/api/reseller/*"]
    Services["ResellerMenuService / Transfer / Commission"]
    DB["users / menus / reseller_profiles / reseller_commissions"]
  end

  Auth --> API
  Portal --> API
  MenuEdit --> API
  Admin --> API
  Services --> DB
  BillingHook["BillingService::applyPaidPeriod"] --> Services
```

### تدفق البيانات الأساسي

```
موزّع → ينشئ مسودة → يعدّل (محتوى/مظهر/إعدادات) → يسلّم للمطعم
       → مالك يسجّل OTP → يدفع اشتراك → ResellerCommissionService يسجّل عمولة
```

---

## 4. Backend — تفصيل تقني

### 4.1 Migration

**الملف:** `sufrahlogic/database/migrations/2026_07_05_120000_add_reseller_features.php`

#### تعديلات على `users`

| العمود | النوع | الغرض |
|--------|------|--------|
| `created_by_reseller_id` | FK → users | ربط المالك بالموزّع الذي سلّمه |

#### تعديلات على `menus`

| العمود | النوع | الغرض |
|--------|------|--------|
| `status` | string(16) | `draft` / `active` / ... |
| `reseller_id` | FK → users | الموزّع الذي أنشأ/سلّم المنيو |
| `transferred_at` | timestamp | وقت التسليم |

فهرس: `(reseller_id, status)`

#### جدول `reseller_profiles`

| العمود | الغرض |
|--------|--------|
| `user_id` | الموزّع (unique) |
| `status` | `pending` / `approved` / `rejected` / `suspended` |
| `approved_at`, `approved_by_user_id` | بيانات الموافقة |
| `rejected_at`, `rejection_reason` | بيانات الرفض |
| `payout_method`, `payout_details` | بيانات الدفع (مستقبلي) |
| `application_notes` | ملاحظات التقديم |

#### جدول `reseller_commissions`

| العمود | الغرض |
|--------|--------|
| `reseller_id`, `owner_id` | الأطراف |
| `payment_id` | unique — ربط بالدفعة |
| `menu_id` | المنيو المُسلّم (nullable) |
| `type` | `first_sale` / `renewal` |
| `amount_cents`, `currency` | المبلغ |
| `status` | `pending` / `paid` |
| `paid_at`, `paid_by_user_id` | تسجيل الدفع من Admin |

---

### 4.2 Models

| Model | المسار | الوظيفة |
|-------|--------|---------|
| `ResellerProfile` | `app/Models/ResellerProfile.php` | ملف الموزّع + `isApproved()` |
| `ResellerCommission` | `app/Models/ResellerCommission.php` | سجل عمولة |
| `User` | محدّث | `isReseller()`, علاقة `resellerProfile` |
| `Menu` | محدّث | `STATUS_DRAFT`, `STATUS_ACTIVE`, حقول reseller |

---

### 4.3 Services

#### `ResellerMenuService`

**المسار:** `app/Services/Reseller/ResellerMenuService.php`

- `assertCanCreateDraft()` — يتحقق من حد 10 مسودات
- `createDraft()` — ينشئ منيو `draft` مع slug مؤقت
- `generateDraftSlug()` — `draft-{resellerId}-{slugified-name}`
- التحقق من التمبلت عبر `MenuTemplatePolicy` + `effectivePlan()` (Growth)

#### `ResellerTransferService`

**المسار:** `app/Services/Reseller/ResellerTransferService.php`

- `transfer()` — transaction: owner + menu activation + slug عام
- `revertTransfer()` — إرجاع إذا لم يدفع المالك
- `ownerHasPaid()` — يمنع revert بعد الدفع

#### `ResellerCommissionService`

**المسار:** `app/Services/Reseller/ResellerCommissionService.php`

- `recordForPayment(Payment $payment)` — يُستدعى من `BillingService::applyPaidPeriod`
- أول دفعة ناجحة → `TYPE_FIRST_SALE` = $30
- دفعات لاحقة → `TYPE_RENEWAL` = 10% من `amount_cents`
- يتطلب: `owner.created_by_reseller_id` موجود

```mermaid
sequenceDiagram
  participant Owner as Owner_Malak
  participant Billing as BillingService
  participant CommissionSvc as ResellerCommissionService
  participant DB as Database

  Owner->>Billing: دفع اشتراك ناجح
  Billing->>CommissionSvc: recordForPayment
  alt اول دفعة
    CommissionSvc->>DB: first_sale 3000 cents USD
  else تجديد
    CommissionSvc->>DB: renewal 10% من amount_cents
  end
```

---

### 4.4 Controllers

| Controller | المسار | الوظيفة |
|------------|--------|---------|
| `ResellerAuthController` | `app/Http/Controllers/Api/Reseller/ResellerAuthController.php` | register, status |
| `ResellerController` | `app/Http/Controllers/Api/Reseller/ResellerController.php` | dashboard, clients, commissions |
| `ResellerMenuController` | `app/Http/Controllers/Api/Reseller/ResellerMenuController.php` | CRUD مسودات + transfer + revert |
| `AdminResellerController` | `app/Http/Controllers/Api/Admin/AdminResellerController.php` | approve/reject/suspend + commissions |

---

### 4.5 API Routes

**المصدر:** `sufrahlogic/routes/api.php`

#### عام (بدون auth)

```
POST /api/reseller/auth/register
```

#### موزّع — حالة فقط (قبل الموافقة)

```
GET /api/reseller/auth/status     [auth:sanctum, role:reseller]
```

#### موزّع — بعد الموافقة

```
GET  /api/reseller/dashboard
GET  /api/reseller/clients
GET  /api/reseller/commissions

GET    /api/reseller/menus
POST   /api/reseller/menus
GET    /api/reseller/menus/{id}
PUT    /api/reseller/menus/{id}
DELETE /api/reseller/menus/{id}
POST   /api/reseller/menus/{id}/transfer
POST   /api/reseller/menus/{id}/revert-transfer
```

Middleware: `auth:sanctum`, `role:reseller`, `reseller.approved`

#### Admin

```
GET  /api/admin/resellers
POST /api/admin/resellers/{id}/approve
POST /api/admin/resellers/{id}/reject
POST /api/admin/resellers/{id}/suspend
GET  /api/admin/reseller-commissions
POST /api/admin/reseller-commissions/{id}/mark-paid
```

---

### 4.6 Middleware & صلاحيات

| Middleware | الغرض |
|------------|--------|
| `EnsureResellerApproved` | 403 + `reseller_not_approved` إذا pending/rejected |
| `EnsureOwnerOrSalesActing` | يسمح للموزّع بتعديل catalog مسودته |
| `role:reseller` | Spatie/custom role guard |

**EnsureResellerApproved** يتحقق من:
- المستخدم موجود و role = reseller
- غير suspended
- `resellerProfile.isApproved() === true`
- platform_admin يمرّ دائماً

---

## 5. Frontend — تفصيل تقني

### 5.1 المصادقة والتوجيه

#### Middleware

**الملف:** `middleware.js`

```javascript
{ prefix: "/reseller", login: "/auth/reseller-login", roles: ["reseller", "platform_admin"] }
```

- بعد login ناجح: `role === "reseller"` → redirect `/reseller`
- حماية كل مسارات `/reseller/*`

#### صفحات Auth

| المسار | الملف |
|--------|-------|
| `/auth/reseller-register` | `app/auth/reseller-register/page.jsx` |
| `/auth/reseller-login` | `app/auth/reseller-login/page.jsx` |

#### Reseller Layout Gate

**الملف:** `app/reseller/layout.jsx`

- يتحقق من الجلسة عبر `resellerApi.getStatus()`
- حالات: `loading` / `pending` / `rejected` / `forbidden` / `ready`
- Top nav: لوحة | منيوهات | مطاعم | عمولات

---

### 5.2 صفحات الموزّع

| المسار | الملف | الغرض |
|--------|-------|--------|
| `/reseller` | `app/reseller/page.jsx` | KPI: مسودات، مُسلّمة، مطاعم، عمولات معلّقة |
| `/reseller/menus` | `app/reseller/menus/page.jsx` | قائمة + إنشاء مسودة جديدة |
| `/reseller/menus/[id]/workspace` | `app/reseller/menus/[id]/workspace/page.jsx` | محتوى / أسعار / معاينة |
| `/reseller/menus/[id]/appearance` | `app/reseller/menus/[id]/appearance/page.jsx` | ألوان، شعار، غلاف |
| `/reseller/menus/[id]/settings` | `app/reseller/menus/[id]/settings/page.jsx` | اسم، تمبلت، هاتف، وضع |
| `/reseller/menus/[id]/transfer` | `app/reseller/menus/[id]/transfer/page.jsx` | تسليم للمطعم |
| `/reseller/clients` | `app/reseller/clients/page.jsx` | مطاعم مُسلّمة + حالة اشتراك |
| `/reseller/commissions` | `app/reseller/commissions/page.jsx` | عمولات pending/paid |

---

### 5.3 API Client

**الملف:** `features/reseller/reseller.api.js`

```javascript
export const resellerApi = {
  register, getStatus, getDashboard,
  listMenus, createMenu, getMenu, updateMenu, deleteMenu,
  transferMenu, revertTransfer,
  listClients, listCommissions,
};
```

---

### 5.4 إصلاح تعديل المنيو (SubNav + Settings + Appearance)

#### المشكلة الأصلية

MVP الأول wired فقط `/reseller/menus/[id]/workspace` (محتوى/أسعار/مشاركة). صفحة `/appearance` موجودة **بدون رابط**. لا صفحة `/settings`. المالك يرى sidebar في `DashboardTaskNav` — الموزّع لا يملك equivalent.

#### الحل المعماري

```mermaid
flowchart LR
  Layout["app/reseller/menus/id/layout.jsx"] --> SubNav["ResellerMenuSubNav"]
  SubNav --> Workspace["workspace?tab=content|prices|share"]
  SubNav --> Appearance["appearance"]
  SubNav --> Settings["settings"]
  SubNav --> TransferBtn["transfer"]
```

#### `ResellerMenuSubNav.jsx`

**المسار:** `components/reseller/ResellerMenuSubNav.jsx`

| التبويب | الرابط | الغرض |
|---------|--------|--------|
| المحتوى | `.../workspace?tab=content` | الأصناف والفئات |
| الأسعار | `.../workspace?tab=prices` | تعديل الأسعار |
| المظهر | `.../appearance` | DesignTab |
| الإعدادات | `.../settings` | تمبلت + إعدادات أساسية |
| معاينة | `.../workspace?tab=share` | LivePreviewPane للمسودة |

- يعرض اسم المنيو + رابط "العودة للمنيوهات"
- زر "بيع / تسليم" → `/transfer`

#### `layout.jsx` — Shell مشترك

**المسار:** `app/reseller/menus/[id]/layout.jsx`

- يحمّل المنيو مرة واحدة عبر `menuApi.getMenu(menuId)`
- يضبط `useMenuContext().setActiveMenu(menu)`
- يرفض تحرير منيو غير مسودة (ما عدا صفحة transfer)
- يخفي SubNav على `/transfer`

#### `MenuSettingsWorkspace.jsx` — مكوّن مشترك

**المسار:** `components/dashboard/menu-edit/MenuSettingsWorkspace.jsx`

استُخرج من `app/dashboard/menu/settings/page.jsx` مع props:

| Prop | Owner | Reseller |
|------|-------|----------|
| `fallbackHref` | `/dashboard` | `/reseller/menus` |
| `templatesHref` | `/dashboard/templates` | `null` (dropdown فقط) |
| `variant` | `"owner"` | `"reseller"` |

**سلوك `variant="reseller"`:**

| متاح | مخفي |
|------|------|
| اسم المنيو | slug + رابط عام |
| اختيار تمبلت (Growth) | delivery zones |
| هاتف / واتساب | fulfillment methods |
| وضع الطلب (online/internal/both) | لغات المنيو |
| معاينة حيّة للتمبلت | order payment timing |
| تنبيه: المسودة غير منشورة | google map link |

#### `DesignTab.jsx` — مسارات ديناميكية

**المسار:** `components/dashboard/menu-edit/DesignTab.jsx`

Props جديدة:
- `fallbackHref` (default: `/dashboard`)
- `backHref` (optional)

استبدال `router.replace("/dashboard")` بـ `fallbackHref` — ضروري للموزّع.

#### `MenuWorkspace.jsx`

**المسار:** `components/dashboard/menu-edit/MenuWorkspace.jsx`

- يكتشف مسار reseller عبر regex `/^\/reseller\/menus\/(\d+)/`
- **تبويبات داخلية** تُعرض للمالك/tenant فقط
- الموزّع يعتمد `ResellerMenuSubNav` (بدون تكرار)

#### صفحة الإعدادات للموزّع

**المسار:** `app/reseller/menus/[id]/settings/page.jsx`

```jsx
<MenuSettingsWorkspace fallbackHref="/reseller/menus" variant="reseller" />
```

#### i18n — مفاتيح جديدة

في `lib/i18n/dictionaries.js`:

```
reseller.menuNav.content / prices / appearance / settings / share
reseller.settings.subtitle / draftHint
reseller.menus.notDraft
```

---

### 5.5 Admin UI

| المسار | الملف | الغرض |
|--------|-------|--------|
| `/admin/resellers` | `app/admin/resellers/page.jsx` | قائمة طلبات + approve/reject/suspend |
| `/admin/reseller-commissions` | `app/admin/reseller-commissions/page.jsx` | عمولات + mark-paid |

---

### 5.6 Post-Login Routing

**الملف:** `lib/auth/postLogin.js`

- role `reseller` → redirect `/reseller`

---

## 6. تدفقات المستخدم

### 6.1 تسجيل موزّع جديد

```mermaid
sequenceDiagram
  participant R as Reseller
  participant FE as Frontend
  participant API as Backend
  participant Admin as PlatformAdmin

  R->>FE: /auth/reseller-register
  FE->>API: POST /reseller/auth/register
  API->>API: user role=reseller, profile status=pending
  R->>FE: /auth/reseller-login
  FE->>FE: gate pending — "طلبك قيد المراجعة"
  Admin->>API: POST /admin/resellers/{id}/approve
  R->>FE: login → /reseller dashboard
```

### 6.2 بناء وتسليم منيو

```mermaid
sequenceDiagram
  participant R as Reseller
  participant FE as Frontend
  participant API as Backend
  participant O as Owner

  R->>FE: /reseller/menus?new=1
  FE->>API: POST /reseller/menus
  API-->>FE: draft menu id
  R->>FE: workspace → appearance → settings
  R->>FE: /transfer — owner phone + name
  FE->>API: POST /menus/{id}/transfer
  API->>API: create owner, trial 14d, slug public
  O->>O: OTP login → /dashboard
```

### 6.3 عمولة

1. المالك (`created_by_reseller_id`) يدفع اشتراك
2. `BillingService::applyPaidPeriod` → `ResellerCommissionService::recordForPayment`
3. أول دفعة → $30 pending
4. تجديد → 10% pending
5. Admin → `mark-paid` من `/admin/reseller-commissions`

### 6.4 إرجاع تسليم

- الموزّع → `/reseller/menus/[id]/transfer` (منيو مُسلّم)
- زر "إرجاع كمسودة" → `POST /revert-transfer`
- **مرفوض** إذا دفع المالك

---

## 7. إصلاحات الأخطاء

| # | المشكلة | السبب | الإصلاح | Commit |
|---|---------|-------|---------|--------|
| 1 | Vercel build fail | import paths خاطئة في `app/reseller/menus/page.jsx` (`../../` بدل `../../../`) | تصحيح عمق الاستيراد | `8e92e1e` |
| 2 | AI photo import 403 | `MENU_PHOTO_ROLES` في `lib/api/serverAuth.js` بدون `reseller` | إضافة role `reseller` | `6b9dcbb` |
| 3 | لا إعدادات/مظهر/تمبلت | MVP wired workspace فقط | SubNav + layout + settings + refactor | `da61130` |

---

## 8. النشر والـ Commits

### Frontend (sufrahFrontend)

| Commit | الوصف |
|--------|--------|
| `6f2c22c` | MVP UI: تسجيل، لوحة، منيوهات، transfer، commissions |
| `8e92e1e` | Fix import paths — Vercel build |
| `6b9dcbb` | AI photo import permission للموزّع |
| `da61130` | SubNav + settings + appearance + MenuSettingsWorkspace |

**Remote:** `git push frontend main`

### Backend (sufrahlogic)

| Commit | الوصف |
|--------|--------|
| `edf95f3` | Reseller role: migration, services, routes, commissions |
| `8befae1` | Growth-tier AI quotas للموزّع |

**Remote:** `git push backend main` (أو `origin`)

### Production Checklist

- [ ] `php artisan migrate` على Railway (جدول `reseller_profiles`, `reseller_commissions`, أعمدة menus)
- [ ] التحقق من env vars:
  ```
  RESELLER_FIRST_SALE_CENTS=3000
  RESELLER_RENEWAL_PERCENT=10
  RESELLER_MAX_DRAFT_MENUS=10
  RESELLER_COMMISSION_CURRENCY=USD
  ```
- [ ] Vercel deploy من sufrahFrontend `main`
- [ ] اختبار E2E:
  - [ ] تسجيل موزّع → pending gate
  - [ ] Admin approve
  - [ ] إنشاء مسودة → SubNav يظهر
  - [ ] settings: اختيار تمبلت Growth
  - [ ] appearance: حفظ ألوان/شعار
  - [ ] transfer → owner trial
  - [ ] دفع → عمولة $30

---

## 9. خارج النطاق (Phase 2)

| الميزة | السبب |
|--------|--------|
| `/reseller/menus/[id]/editor` | محرّر بصري 800+ سطر — تعقيد عالٍ |
| QR / رابط عام قبل Transfer | المسودة محجوبة عن الجمهور by design |
| معرض `/dashboard/templates` | dropdown في settings كافٍ للموزّع |
| payout automation | Admin mark-paid يدوي في MVP |
| analytics للموزّع بعد التسليم | business rule: لا وصول للطلبات |

---

## 10. فهرس الملفات

### Backend (sufrahlogic)

| الملف | النوع |
|-------|-------|
| `config/reseller.php` | Config |
| `database/migrations/2026_07_05_120000_add_reseller_features.php` | Migration |
| `app/Models/ResellerProfile.php` | Model |
| `app/Models/ResellerCommission.php` | Model |
| `app/Services/Reseller/ResellerMenuService.php` | Service |
| `app/Services/Reseller/ResellerTransferService.php` | Service |
| `app/Services/Reseller/ResellerCommissionService.php` | Service |
| `app/Http/Controllers/Api/Reseller/ResellerAuthController.php` | Controller |
| `app/Http/Controllers/Api/Reseller/ResellerController.php` | Controller |
| `app/Http/Controllers/Api/Reseller/ResellerMenuController.php` | Controller |
| `app/Http/Controllers/Api/Admin/AdminResellerController.php` | Controller |
| `app/Http/Middleware/EnsureResellerApproved.php` | Middleware |
| `app/Http/Middleware/EnsureOwnerOrSalesActing.php` | Middleware (updated) |
| `routes/api.php` | Routes |

### Frontend (Safrah)

| الملف | النوع |
|-------|-------|
| `middleware.js` | Auth routing |
| `lib/auth/postLogin.js` | Post-login redirect |
| `lib/api/serverAuth.js` | AI photo roles |
| `features/reseller/reseller.api.js` | API client |
| `lib/i18n/dictionaries.js` | ترجمات `reseller.*` |
| `app/auth/reseller-register/page.jsx` | Page |
| `app/auth/reseller-login/page.jsx` | Page |
| `app/reseller/layout.jsx` | Layout + gate |
| `app/reseller/page.jsx` | Dashboard |
| `app/reseller/menus/page.jsx` | Menus list |
| `app/reseller/menus/[id]/layout.jsx` | Menu edit shell |
| `app/reseller/menus/[id]/workspace/page.jsx` | Workspace |
| `app/reseller/menus/[id]/appearance/page.jsx` | Appearance |
| `app/reseller/menus/[id]/settings/page.jsx` | Settings |
| `app/reseller/menus/[id]/transfer/page.jsx` | Transfer |
| `app/reseller/clients/page.jsx` | Clients |
| `app/reseller/commissions/page.jsx` | Commissions |
| `app/admin/resellers/page.jsx` | Admin |
| `app/admin/reseller-commissions/page.jsx` | Admin |
| `components/reseller/ResellerMenuSubNav.jsx` | SubNav |
| `components/dashboard/menu-edit/MenuSettingsWorkspace.jsx` | Shared settings |
| `components/dashboard/menu-edit/MenuWorkspace.jsx` | Workspace |
| `components/dashboard/menu-edit/DesignTab.jsx` | Appearance editor |
| `app/dashboard/menu/settings/page.jsx` | Owner settings (thin wrapper) |

---

## ملحق: مقارنة Owner vs Reseller في تعديل المنيو

| القدرة | Owner (`/dashboard/menu/*`) | Reseller (`/reseller/menus/[id]/*`) |
|--------|----------------------------|-------------------------------------|
| محتوى / أسعار | ✅ | ✅ |
| مظهر (ألوان/شعار) | ✅ | ✅ |
| إعدادات + تمبلت | ✅ كامل | ✅ MVP (محدود) |
| slug / رابط عام | ✅ | ❌ (بعد transfer فقط) |
| delivery / fulfillment | ✅ | ❌ |
| لغات متعددة | ✅ | ❌ |
| محرّر بصري `/editor` | ✅ | ❌ Phase 2 |
| QR | ✅ | ❌ Phase 2 |
| التنقل | Sidebar `DashboardTaskNav` | `ResellerMenuSubNav` |

---

*آخر تحديث: 5 يوليو 2026 — commit Frontend `da61130`, Backend `8befae1`*
