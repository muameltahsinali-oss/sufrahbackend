# Tawlah / Sufrah — دليل شامل لمنصة الموزّعين (Reseller Partner Platform)

**الإصدار:** Phase 1 + Phase 1.5  
**التاريخ:** 2026-07-06  
**المستودعات:** Frontend `Safrah` → `sufrahFrontend` | Backend `sufrahlogic`  
**وثائق مرتبطة:** `RESELLER_PROGRAM_IMPLEMENTATION_AR.md` (MVP) · `RESSELLER_PLATFORM_PHASE_1_5_REPORT.md` (تقرير التسليم)

---

## جدول المحتويات

1. [نظرة عامة](#1-نظرة-عامة)
2. [الفرق عن فريق المبيعات الداخلي](#2-الفرق-عن-فريق-المبيعات-الداخلي)
3. [البنية المعمارية](#3-البنية-المعمارية)
4. [قاعدة البيانات](#4-قاعدة-البيانات)
5. [المنطق التجاري (Business Logic)](#5-المنطق-التجاري-business-logic)
6. [التدفقات التشغيلية (Flows)](#6-التدفقات-التشغيلية-flows)
7. [واجهات الـ API](#7-واجهات-ال-api)
8. [الواجهة الأمامية (Frontend)](#8-الواجهة-الأمامية-frontend)
9. [لوحة الإدارة (Admin)](#9-لوحة-الإدارة-admin)
10. [الأمان والصلاحيات](#10-الأمان-والصلاحيات)
11. [الإعدادات والتشغيل (Ops)](#11-الإعدادات-والتشغيل-ops)
12. [فهرس الملفات](#12-فهرس-الملفات)
13. [فجوات معروفة وخارطة Phase 2](#13-فجوات-معروفة-وخارطة-phase-2)

---

## 1. نظرة عامة

### ما هي ميزة Reseller؟

برنامج **شركاء خارجيين** يبنون منيوهات رقمية لمطاعم، يسلّمونها لأصحاب المطاعم، ويكسبون عمولات عند اشتراك المطعم:

| نوع العمولة | القيمة الافتراضية | الشرط |
|-------------|-------------------|--------|
| **أول دفعة** (`first_sale`) | **$30** (3000 سنت) | أول دفعة ناجحة للمالك |
| **تجديد** (`renewal`) | **10%** من قيمة الدفعة | كل دفعة لاحقة |

### ماذا يستطيع الموزّع؟

- التسجيل كشريك خارجي (يتطلب موافقة Admin)
- إنشاء حتى **10 مسودات منيو** (`max_draft_menus`)
- تعديل المنيو (محتوى، أسعار، مظهر، إعدادات) قبل وبعد النقل
- **تسليم الملكية** للمطعم عبر دعوة pending (OTP)
- متابعة العملاء والعمولات والمحفظة
- CRM بسيط (Leads pipeline)
- Portfolio عام + رابط إحالة `/r/{code}`
- إشعارات وسجل نشاط

### ما لا يفعله الموزّع

- لا يدير اشتراكات المطعم أو الفوترة
- لا يرى طلبات المطعم أو التحليلات (إلا إذا أُعطي صلاحية collaborator — حالياً محدودة)
- لا يسحب أموال إلكترونياً (Ledger فقط؛ الدفع يدوي من Admin)
- **منفصل تماماً** عن `sales_rep` / `sales_manager` (فريق مبيعات داخلي)

---

## 2. الفرق عن فريق المبيعات الداخلي

| البُعد | Reseller (شريك خارجي) | Sales Rep (داخلي) |
|--------|----------------------|-------------------|
| الدور | `reseller` | `sales_rep` / `sales_manager` |
| الموافقة | `reseller_profiles.status` = pending → approved | حساب موظف |
| المنيو | يبني مسودات وينقلها | يعمل نيابة عن المالك (`X-Safrah-Owner-Id`) |
| العمولة | $30 + 10% تجديد | نظام CRM/أهداف منفصل |
| المسارات | `/reseller/*` | `/rep/*`, `/sales/*` |
| CRM | `reseller_leads` (خاص بالموزّع) | `sales_leads` (فريق المبيعات) |

---

## 3. البنية المعمارية

```mermaid
flowchart TB
    subgraph Frontend["Safrah (Next.js)"]
        RL["/reseller/*"]
        REF["/r/{code}"]
        AUTH["/auth/reseller-*"]
        ADMIN["/admin/resellers"]
        API_CLIENT["features/reseller/reseller.api.js"]
        MENU_EDIT["menuApi + MenuWorkspace"]
    end

    subgraph Backend["sufrahlogic (Laravel)"]
        MW["Middleware: role:reseller + reseller.approved"]
        CTRL["Controllers"]
        SVC["Services/Reseller/*"]
        DB[(MySQL)]
        CRON["reseller:settle-commissions"]
    end

  subgraph Billing
        PAY["Payment succeeded"]
        BILL["BillingService"]
    end

    RL --> API_CLIENT --> CTRL
    MENU_EDIT --> CTRL
    AUTH --> CTRL
    REF --> CTRL
    ADMIN --> CTRL
    CTRL --> SVC --> DB
    PAY --> BILL --> SVC
    CRON --> SVC
```

### طبقات Backend

```
HTTP Request
    → auth:sanctum (Sanctum token)
    → role:reseller | role:owner | platform.admin
    → reseller.approved (للعمليات التشغيلية)
    → Controller
    → Service (منطق الأعمال)
    → Model + DB
    → Wallet / Notification / Audit (جانبي)
```

---

## 4. قاعدة البيانات

### Migration Phase 1
`database/migrations/2026_07_05_120000_add_reseller_features.php`

### Migration Phase 1.5
`database/migrations/2026_07_05_150000_reseller_platform_phase_15.php`

### الجداول الأساسية

#### `users` (حقول إضافية)
| العمود | الغرض |
|--------|--------|
| `created_by_reseller_id` | المالك أُنشئ عبر تسليم الموزّع (legacy + fallback للعمولات) |

#### `menus` (حقول إضافية)
| العمود | الغرض |
|--------|--------|
| `status` | `draft` أو `active` |
| `reseller_id` | **مصدر الحقيقة** لربط المطعم بالموزّع |
| `transferred_at` | وقت إتمام النقل |
| `transfer_status` | `pending` / `accepted` / `cancelled` / `expired` |
| `restaurant_category` | فئة المطعم (Portfolio) |
| `restaurant_city` | المدينة |
| `portfolio_public` | إظهار في Portfolio العام |

#### `reseller_profiles`
| العمود | الغرض |
|--------|--------|
| `status` | `pending` / `approved` / `rejected` / `suspended` |
| `referral_code` | كود إحالة (8 أحرف) |
| `referral_slug` | slug للرابط العام |
| `payout_method`, `payout_details` | بيانات الدفع (مستقبلي) |

#### `reseller_commissions`
| العمود | الغرض |
|--------|--------|
| `type` | `first_sale` / `renewal` |
| `amount_cents` | المبلغ |
| `payment_id` | **unique** — منع التكرار |
| `status` | `pending` / `approved` / `paid` (legacy) |
| `settlement_status` | `pending` → `available` → `paid` / `cancelled` |

#### `reseller_wallets` + `reseller_wallet_entries`
محفظة مجمّعة + دفتر أستاذ (ledger) لكل حركة.

#### `menu_transfer_invitations`
دعوات نقل الملكية: `token`, `expires_at`, `owner_phone`, `status`, `resent_count`.

#### `menu_collaborators`
صلاحيات الموزّع بعد النقل: `permissions` JSON.

#### `reseller_leads`
CRM: `status` = lead → contacted → negotiation → waiting → won / lost.

#### `reseller_referrals`
تتبع زيارات رابط الإحالة (cookie, UTM).

#### `reseller_notifications`
إشعارات داخل التطبيق.

#### `reseller_audit_logs`
سجل أحداث غير قابل للتعديل.

### مخطط العلاقات (مبسّط)

```mermaid
erDiagram
    users ||--o| reseller_profiles : has
    users ||--o{ menus : "reseller_id"
    users ||--o{ reseller_commissions : earns
    users ||--|| reseller_wallets : has
    menus ||--o| menu_transfer_invitations : pending
    menus ||--o| menu_collaborators : grants
    reseller_wallets ||--o{ reseller_wallet_entries : ledger
    payments ||--o| reseller_commissions : triggers
```

---

## 5. المنطق التجاري (Business Logic)

### 5.1 إنشاء مسودة منيو

**Service:** `ResellerMenuService::createDraft()`

```
1. التحقق: الموزّع معتمد + عدد المسودات < max_draft_menus (10)
2. إنشاء menu: status=draft, user_id=reseller, reseller_id=reseller
3. slug مؤقت (غير عام)
4. قالب وإعدادات افتراضية
```

**API:** `POST /reseller/menus` — body: `{ name }`

**Frontend:** `/reseller/menus?new=1` → اسم فقط → `/reseller/menus/{id}/workspace`

---

### 5.2 ملكية المطعم وربط العمولات

**Service:** `ResellerRestaurantResolver`

أولوية تحديد الموزّع لعمولة دفعة:

```
1. menu بحالة transfer_status=accepted و reseller_id موجود  ← الأفضلية
2. menu مع transferred_at (legacy)
3. users.created_by_reseller_id  ← fallback للبيانات القديمة
```

> **لماذا `menus.reseller_id`؟** حتى لو تغيّر المالك أو رقم الهاتف، يبقى المطعم مربوطاً بالموزّع الأصلي.

---

### 5.3 تسليم الملكية (Pending Transfer)

**Service:** `ResellerTransferService`

```mermaid
sequenceDiagram
    participant R as Reseller
    participant API as Backend
    participant O as Owner
    participant M as Menu

    R->>API: POST /menus/{id}/transfer
    API->>API: تحقق: مسودة + ملكية + هاتف غير مسجّل
    API->>M: transfer_status=pending (يبقى draft)
    API->>API: MenuTransferInvitation + token
    API-->>R: accept_path=/auth/login?transfer=TOKEN

    O->>API: تسجيل دخول OTP/Google + ?transfer=TOKEN
    API->>API: acceptInvitation(token)
    API->>O: إنشاء/ربط user (created_by_reseller_id)
    API->>M: status=active, user_id=owner, transfer_status=accepted
    API->>API: MenuCollaborator للموزّع
    API->>API: trial subscription للمالك
```

**قواعد مهمة:**
- المنيو **لا يُنشر** للعامة حتى يقبل المالك
- الدعوة تنتهي بعد **14 يوماً** (قابل للتعديل)
- يمكن **إعادة الإرسال** (token جديد) أو **إلغاء** الدعوة
- **revert-transfer:** إذا قبل المالك لكن لم يدفع أبداً — يُعاد المنيو مسودة

**كود القبول (Frontend):** `lib/auth/transferAccept.js` → `resellerApi.acceptTransfer(token)` بعد OTP

---

### 5.4 صلاحيات Collaborator

**Service:** `ResellerCollaboratorService`

بعد قبول النقل، يُمنح الموزّع صلاحيات افتراضية:

```json
["edit_menu", "edit_prices", "edit_photos", "edit_items"]
```

المالك يعدّل عبر:
- `GET/PUT /menus/{menuId}/collaborators/reseller`

**التحقق:** `canResellerAccessMenu()` — مسودة = ملكية كاملة؛ منقول = `reseller_id` + collaborator نشط.

**تنفيذ حالياً:** `MenusController@update` فقط. تصنيفات/أصناف **قد لا تُفحص** بنفس الصرامة.

---

### 5.5 العمولات

**Service:** `ResellerCommissionService::recordForPayment(Payment)`

**يُستدعى من:** `BillingService` بعد نجاح الدفع وتطبيق الفوترة.

```
شروط إنشاء عمولة:
  ✓ payment.status = succeeded
  ✓ payment.billing_applied_at != null
  ✓ payment_id غير موجود مسبقاً (idempotent)
  ✓ user.role = owner
  ✓ resolveForOwner() يعيد reseller_id

حساب المبلغ:
  أول دفعة ناجحة للمالك → first_sale_amount_cents ($30)
  غير ذلك → round(amount_cents × renewal_percent / 100)

بعد الإنشاء:
  → wallet.creditPending()
  → إشعار commission_created
  → audit commission_generated
```

**Config:** `config/reseller.php`

```php
'first_sale_amount_cents' => 3000,   // RESELLER_FIRST_SALE_CENTS
'renewal_percent' => 10,             // RESELLER_RENEWAL_PERCENT
'settlement_days' => 7,              // RESELLER_SETTLEMENT_DAYS
```

---

### 5.6 المحفظة والتسوية (Wallet & Settlement)

```mermaid
stateDiagram-v2
    [*] --> Pending: دفعة ناجحة
    Pending --> Available: بعد settlement_days (cron)
    Available --> Paid: Admin mark-paid
    Pending --> Cancelled: refund (stub)
    Available --> Cancelled: refund (stub)
```

| المرحلة | `settlement_status` | المحفظة |
|---------|---------------------|---------|
| فور الدفع | `pending` | `pending_cents += amount` |
| بعد 7 أيام (cron) | `available` | `pending` → `available` |
| تحويل بنكي يدوي | `paid` | `available` → `paid_total` |
| استرجاع | `cancelled` | عكس الحركة (غير موصول بـ webhook بعد) |

**Cron:** `php artisan reseller:settle-commissions` — يومياً **02:15**

**Command:** `app/Console/Commands/ResellerSettleCommissions.php`

---

### 5.7 نظام الإحالة (Referral)

1. `GET /reseller/referral` — يولّد `referral_code` + `referral_slug` إن لم يوجدا
2. الرابط العام: `https://tawlah.rest/r/{code}`
3. `GET /reseller/referral/{code}/track` — يسجّل زيارة + cookie `safrah_ref` (30 يوم)
4. `GET /reseller/portfolio/{code}` — معرض أعمال عام (`portfolio_public=true`)

**Frontend:** `app/r/[code]/page.jsx`

> **فجوة:** `converted_at` على الإحالات لا يُحدَّث تلقائياً عند التسجيل — معدل التحويل قد يظهر 0%.

---

### 5.8 CRM (Leads)

Pipeline: `lead` → `contacted` → `negotiation` → `waiting` → `won` / `lost`

- CRUD كامل في API
- **Frontend:** إنشاء + عرض kanban فقط (تحديث/حذف من API غير موصول بالواجهة بعد)

---

## 6. التدفقات التشغيلية (Flows)

### Flow A — تسجيل شريك جديد

```
1. /auth/reseller-register
   → POST /reseller/auth/register { name, email, phone, password, notes? }
   → user.role=reseller, profile.status=pending

2. الموزّع يسجّل دخول → /auth/reseller-login
   → layout يفحص getStatus()
   → إن pending: شاشة "بانتظار الموافقة"
   → إن rejected: رسالة رفض

3. Admin /admin/resellers
   → approve | reject | suspend
   → إشعار للموزّع
```

### Flow B — بناء وبيع منيو

```
1. منيو جديد (اسم فقط) → workspace
2. تعديل: محتوى | أسعار | مظهر | إعدادات
3. /transfer → بيانات المالك (اسم، هاتف +964، email?)
4. دعوة pending → المالك يفتح الرابط
5. المالك OTP → قبول تلقائي → /dashboard/menu
6. المطعم يدفع اشتراك → عمولة للموزّع
7. بعد 7 أيام → available في المحفظة
8. Admin يحوّل بنكياً → mark-paid
```

### Flow C — متابعة الأداء

```
/reseller          → KPIs + analytics
/reseller/wallet   → أرصدة + ledger
/reseller/clients  → مطاعم منقولة
/reseller/portfolio→ مشاركة الأعمال
/reseller/leads    → CRM
/reseller/notifications
/reseller/audit    → سجل النشاط
```

### Flow D — دورة حياة المنيو

```mermaid
stateDiagram-v2
    [*] --> Draft: createMenu
    Draft --> Draft: edit
    Draft --> TransferPending: transfer()
    TransferPending --> Draft: cancel
    TransferPending --> TransferPending: resend
    TransferPending --> Active: owner accepts
    Active --> Draft: revert (no payment)
    Draft --> [*]: delete (draft only)
```

---

## 7. واجهات الـ API

**Base:** `/api/...` و `/api/v2/...` (نفس المسارات)

### عامة (بدون auth)

| Method | Path | الوظيفة |
|--------|------|---------|
| POST | `/reseller/auth/register` | تسجيل شريك |
| GET | `/reseller/referral/{code}/track` | تتبع إحالة |
| GET | `/reseller/portfolio/{code}` | portfolio عام |

### موزّع — auth فقط

| Method | Path | الوظيفة |
|--------|------|---------|
| GET | `/reseller/auth/status` | حالة الملف الشخصي |

### موزّع — معتمد (`auth:sanctum` + `role:reseller` + `reseller.approved`)

| Method | Path | الوظيفة |
|--------|------|---------|
| GET | `/reseller/dashboard` | KPIs |
| GET | `/reseller/analytics` | تحليلات موسّعة |
| GET | `/reseller/wallet` | محفظة + ledger |
| GET | `/reseller/portfolio` | معرض الأعمال |
| GET | `/reseller/referral` | كود الإحالة |
| GET | `/reseller/notifications` | إشعارات |
| POST | `/reseller/notifications/{id}/read` | تعليم مقروء |
| POST | `/reseller/notifications/read-all` | الكل مقروء |
| GET | `/reseller/audit-logs` | سجل نشاط |
| GET/POST/PATCH/DELETE | `/reseller/leads` | CRM |
| GET/POST/GET/PUT/DELETE | `/reseller/menus` | CRUD مسودات |
| POST | `/reseller/menus/{id}/transfer` | بدء تسليم |
| POST | `/reseller/menus/{id}/transfer/resend` | إعادة دعوة |
| POST | `/reseller/menus/{id}/transfer/cancel` | إلغاء |
| POST | `/reseller/menus/{id}/revert-transfer` | استرجاع |
| GET | `/reseller/clients` | مطاعم منقولة |
| GET | `/reseller/commissions` | قائمة عمولات |

### مالك

| Method | Path | الوظيفة |
|--------|------|---------|
| POST | `/reseller/transfers/accept` | `{ token }` قبول دعوة |
| GET/PUT | `/menus/{menuId}/collaborators/reseller` | صلاحيات الموزّع |

### Admin (`platform.admin`)

| Method | Path | الوظيفة |
|--------|------|---------|
| GET | `/admin/resellers` | قائمة الشركاء |
| GET | `/admin/resellers/dashboard` | KPIs |
| POST | `/admin/resellers/{id}/approve` | موافقة |
| POST | `/admin/resellers/{id}/reject` | رفض |
| POST | `/admin/resellers/{id}/suspend` | إيقاف |
| GET | `/admin/reseller-commissions` | عمولات |
| POST | `/admin/reseller-commissions/{id}/mark-paid` | تم الدفع |

---

## 8. الواجهة الأمامية (Frontend)

### 8.1 الحماية والبوابات

**Middleware** (`middleware.js`):
- `/reseller/*` → يتطلب session + role `reseller` أو `platform_admin`
- غير مسجّل → `/auth/reseller-login?next=...`

**Layout** (`app/reseller/layout.jsx`):
- طبقة 2: `getStatus()` → `approved` أو شاشة pending/rejected

### 8.2 الصفحات

| المسار | الملف | الوظيفة |
|--------|-------|---------|
| `/reseller` | `app/reseller/page.jsx` | لوحة + KPIs |
| `/reseller/menus` | `app/reseller/menus/page.jsx` | قائمة + إنشاء |
| `/reseller/menus/[id]/workspace` | `workspace/page.jsx` | محتوى/أسعار/معاينة |
| `/reseller/menus/[id]/appearance` | `appearance/page.jsx` | DesignTab |
| `/reseller/menus/[id]/settings` | `settings/page.jsx` | MenuSettingsWorkspace |
| `/reseller/menus/[id]/transfer` | `transfer/page.jsx` | تسليم |
| `/reseller/wallet` | `wallet/page.jsx` | محفظة |
| `/reseller/portfolio` | `portfolio/page.jsx` | معرض |
| `/reseller/leads` | `leads/page.jsx` | CRM |
| `/reseller/clients` | `clients/page.jsx` | مطاعم |
| `/reseller/notifications` | `notifications/page.jsx` | إشعارات |
| `/reseller/audit` | `audit/page.jsx` | سجل |
| `/reseller/commissions` | `commissions/page.jsx` | عمولات (غير في nav) |
| `/r/[code]` | `app/r/[code]/page.jsx` | إحالة عامة |
| `/auth/reseller-login` | `auth/reseller-login/page.jsx` | دخول |
| `/auth/reseller-register` | `auth/reseller-register/page.jsx` | تسجيل |

### 8.3 تحرير المنيو — إعادة استخدام مكونات Dashboard

```
app/reseller/menus/[id]/layout.jsx
  └── ResellerMenuSubNav.jsx
        ├── workspace → MenuWorkspace (ItemsTab, PricesTab, ShareTab)
        ├── appearance → DesignTab
        └── settings → MenuSettingsWorkspace (variant="reseller")
```

**SubNav tabs:** محتوى | أسعار | مظهر | إعدادات | معاينة | تسليم

**ملاحظة:** التحرير يستخدم `menuApi` (نفس API المالك) وليس `resellerApi` — مع فحص صلاحيات على Backend.

### 8.4 API Client

`features/reseller/reseller.api.js` — جميع دوال الموزّع.

### 8.5 قبول التسليم عند تسجيل المالك

```
lib/auth/transferAccept.js
lib/auth/postLogin.js → completeAuthLogin({ transferToken })
PhoneOtpAuthCard.jsx + GoogleAuthButton.jsx → ?transfer=TOKEN
```

### 8.6 AI Menu Photo

`lib/api/serverAuth.js` — `reseller` ضمن `MENU_PHOTO_ROLES` لاستيراد صور المنيو بالذكاء الاصطناعي.

### 8.7 i18n

مفاتيح `reseller.*` و `admin.resellers.*` في `lib/i18n/dictionaries.js` (~4600–4770).

---

## 9. لوحة الإدارة (Admin)

| الصفحة | المسار | العمليات |
|--------|--------|----------|
| طلبات الشركاء | `/admin/resellers` | approve / reject / suspend + KPI cards |
| العمولات | `/admin/reseller-commissions` | قائمة pending + mark-paid |

**تدفق mark-paid:**
```
Admin يضغط "تم الدفع"
  → POST /admin/reseller-commissions/{id}/mark-paid
  → ResellerSettlementService::markPaid()
  → commission settlement_status=paid
  → wallet: available -= amount, paid_total +=
  → إشعار + audit
```

---

## 10. الأمان والصلاحيات

### Middleware Backend

| Alias | الملف | الوظيفة |
|-------|-------|---------|
| `reseller.approved` | `EnsureResellerApproved.php` | 403 إن لم يكن approved |
| `role:reseller` | `EnsureRole` | دور مطابق |
| `platform.admin` | `EnsurePlatformAdmin` | مسارات Admin |

### منع IDOR (أمثلة)

| المورد | الحماية |
|--------|---------|
| منيو | `resolveOwnedMenu()` — `user_id` + draft أو `reseller_id` |
| Leads | `where('reseller_id', $id)` |
| إشعارات | فلترة بـ `reseller_id` |
| عمولات | `where('reseller_id', $id)` |
| قبول نقل | token + تطابق هاتف المالك |
| collaborator | المالك يملك `menu.user_id` |

### مخاطر / فجوات

- `resendTransfer` قد يُرجع `token` في الاستجابة (رابط حساس)
- صلاحيات collaborator غير مفروضة على categories/items
- `cancelForPayment` غير موصول بـ refund webhooks
- Referral conversion غير مكتمل

---

## 11. الإعدادات والتشغيل (Ops)

### متغيرات البيئة

| المتغير | الافتراضي | الوصف |
|---------|-----------|--------|
| `RESELLER_FIRST_SALE_CENTS` | 3000 | عمولة أول بيع ($30) |
| `RESELLER_RENEWAL_PERCENT` | 10 | نسبة التجديد |
| `RESELLER_MAX_DRAFT_MENUS` | 10 | حد المسودات |
| `RESELLER_COMMISSION_CURRENCY` | USD | عملة العمولة |
| `RESELLER_SETTLEMENT_DAYS` | 7 | أيام قبل available |
| `RESELLER_REFERRAL_COOKIE_DAYS` | 30 | مدة cookie الإحالة |
| `RESELLER_TRANSFER_INVITATION_DAYS` | 14 | صلاحية دعوة النقل |

### نشر Production

```bash
# Backend
cd sufrahlogic
php artisan migrate
# تأكد أن scheduler يعمل:
php artisan schedule:work   # dev
# أو cron: * * * * * php artisan schedule:run

# Frontend — Vercel auto-deploy من sufrahFrontend
```

### Checklist بعد النشر

- [ ] Migration Phase 1 + 1.5
- [ ] Scheduler يشغّل `reseller:settle-commissions`
- [ ] Smoke: تسجيل → موافقة → مسودة → transfer → قبول مالك → دفع تجريبي → عمولة
- [ ] Admin mark-paid يعمل

### اختبارات

```bash
cd sufrahlogic
php artisan test --filter=ResellerPhase15Test
```

```bash
cd Safrah
npm run build
```

---

## 12. فهرس الملفات

### Backend (`sufrahlogic`)

```
config/reseller.php

database/migrations/
  2026_07_05_120000_add_reseller_features.php
  2026_07_05_150000_reseller_platform_phase_15.php

app/Models/
  ResellerProfile.php, ResellerCommission.php, ResellerWallet.php
  ResellerWalletEntry.php, ResellerLead.php, ResellerReferral.php
  ResellerNotification.php, ResellerAuditLog.php
  MenuTransferInvitation.php, MenuCollaborator.php

app/Services/Reseller/
  ResellerMenuService.php
  ResellerTransferService.php
  ResellerCommissionService.php
  ResellerRestaurantResolver.php
  ResellerWalletService.php
  ResellerSettlementService.php
  ResellerCollaboratorService.php
  ResellerReferralService.php
  ResellerAnalyticsService.php
  ResellerNotificationService.php
  ResellerAuditService.php

app/Http/Controllers/Api/Reseller/
  ResellerAuthController.php
  ResellerController.php
  ResellerMenuController.php
  ResellerPhase15Controller.php

app/Http/Controllers/Api/
  MenuCollaboratorController.php
  Admin/AdminResellerController.php

app/Http/Middleware/EnsureResellerApproved.php
app/Console/Commands/ResellerSettleCommissions.php
app/Support/SalesOwnerAccess.php
routes/api.php, routes/console.php
tests/Feature/ResellerPhase15Test.php
```

### Frontend (`Safrah`)

```
middleware.js
app/reseller/**          # 14+ صفحة
app/r/[code]/page.jsx
app/auth/reseller-login/page.jsx
app/auth/reseller-register/page.jsx
app/admin/resellers/page.jsx
app/admin/reseller-commissions/page.jsx

components/reseller/ResellerMenuSubNav.jsx
components/dashboard/menu-edit/*   # مشترك

features/reseller/reseller.api.js
features/admin/admin.api.js
lib/auth/transferAccept.js
lib/auth/postLogin.js
lib/api/serverAuth.js
lib/i18n/dictionaries.js
```

---

## 13. Phase 2 — ما تم تنفيذه (Core + Medium)

**تاريخ التسليم:** 2026-07-06 · **جاهزية:** ~90/100

### ميزات مُنجزة

| المجال | التنفيذ |
|--------|---------|
| مستويات الشركاء | bronze / silver / gold — عمولات مختلفة |
| طلبات السحب | API + محفظة + `/admin/reseller-payouts` |
| Refund | `handleRefund` + webhook + admin refund |
| إحالات | `markConversion` + cookie `safrah_ref` |
| أمان | Policies، collab gate، throttle، expire cron |
| UX | collaborator panel، CRM كامل، `/p/{slug}`، tier badge |

### فجوات Phase 3

- أكاديمية شركاء · HubSpot/Zapier · ML forecast · territory exclusivity

### أوامر النشر

```bash
cd sufrahlogic && php artisan migrate
# reseller:settle-commissions (02:15) + reseller:expire-transfer-invitations (03:00)
```

---

## ملخص تنفيذي

منصة Reseller في Tawlah/Sufrah هي **نظام شراكة خارجي كامل** يغطي:

1. **Onboarding** مع موافقة Admin  
2. **بناء منيو** بإعادة استخدام محرر Dashboard  
3. **تسليم ملكية آمن** عبر دعوة pending + OTP  
4. **عمولات تلقائية** حسب tier الموزّع مربوطة بـ `menus.reseller_id`  
5. **محفظة وتسوية** مع cron يومي + طلبات سحب  
6. **CRM + Portfolio + Referral + إشعارات + audit**  
7. **Admin** للموافقات وصرف العمولات وطلبات السحب  

**جاهزية الإنتاج:** ~90/100 — Phase 2 (Core + Medium) مكتمل.

---

*آخر تحديث: 2026-07-06 — Phase 2 مكتمل. تقرير: `docs/RESELLER_PLATFORM_PHASE_2_REPORT.md`.*
