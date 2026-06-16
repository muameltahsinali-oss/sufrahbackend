# تقرير شامل — لوحة مندوب المبيعات ولوحة مدير المبيعات

**المنتج:** Sufrah / Safrah  
**التاريخ:** 16 يونيو 2026  
**الإصدار:** بعد توحيد Leads مع العملاء (يونيو 2026)  
**المستودعات:**
- الفرونت إند: [muameltahsinali-oss/sufrahFrontend](https://github.com/muameltahsinali-oss/sufrahFrontend)
- الباك إند: [muameltahsinali-oss/sufrahlogic](https://github.com/muameltahsinali-oss/sufrahlogic)

---

## 1. الملخص التنفيذي

نظام CRM للمبيعات مكوّن من مساحتين منفصلتين في الواجهة:

| المساحة | المسار | الدور | الغرض |
|---------|--------|-------|--------|
| **مندوب المبيعات** | `/rep` | `sales_rep` | تنفيذ الميدان: leads، مهام، تحويل عملاء، تفعيل اشتراكات |
| **مدير المبيعات** | `/sales` | `sales_manager` | إدارة الفريق: مندوبون، مناطق، leads، مهام، أهداف، نشاط |

**القرار التشغيلي الأساسي (يونيو 2026):** إضافة عميل جديد لا تتم من صفحة «عملائي» مباشرة، بل عبر **pipeline الـ Leads**:

```
إضافة Lead → تغيير الحالة → won → تحويل (+ اشتراك اختياري) → عميل في /clients
```

**استثناء متفق عليه:** البحث عن مالك موجود على المنصة وتفعيل اشتراكه من صفحة العملاء (بدون lead).

---

## 2. البنية المعمارية

```mermaid
flowchart TB
  subgraph frontend [الفرونت إند Next.js]
    RepUI["/rep/*"]
    SalesUI["/sales/*"]
    DashUI["/dashboard/* + actingOwner"]
  end

  subgraph api [Laravel API sufrahlogic]
    RepAPI["/api/rep/*"]
    SalesAPI["/api/sales/*"]
  end

  subgraph data [البيانات]
    Leads[(sales_leads)]
    Users[(users)]
    Subs[(subscriptions)]
    Tasks[(sales_tasks)]
    Zones[(sales_zones)]
    Audits[(sales_rep_audits)]
  end

  RepUI --> RepAPI
  SalesUI --> SalesAPI
  DashUI -->|"X-Safrah-Owner-Id"| RepAPI
  RepAPI --> Leads
  RepAPI --> Users
  SalesAPI --> Leads
  SalesAPI --> Users
  Leads -->|"convert"| Users
  Users --> Subs
```

| الطبقة | التقنية | الموقع |
|--------|---------|--------|
| واجهة | Next.js App Router | `app/rep/*`, `app/sales/*` |
| عميل API | `menu.api.js`, `sales.api.js` | `features/menu/`, `features/sales/` |
| حماية المسارات | Middleware + Layout gate | `middleware.js`, `app/rep/layout.jsx`, `app/sales/layout.jsx` |
| API | Laravel + Sanctum | `sufrahlogic` → `SalesRepController`, `SalesManagerController` |
| ترجمة | `dictionaries.js` | `lib/i18n/dictionaries.js` |

---

## 3. الأدوار والصلاحيات

### 3.1 الأدوار

| الدور | الوصول للواجات | ملاحظات |
|-------|----------------|---------|
| `sales_rep` | `/rep`, `/dashboard` (مع acting owner) | لا يصل `/sales` |
| `sales_manager` | `/sales`, `/dashboard` (مع acting owner) | لا يصل `/rep` |
| `platform_admin` | `/admin` + middleware يسمح `/rep` و `/sales` | Layout يسمح بالدخول كـ impersonation |

### 3.2 Middleware (`middleware.js`)

```js
/dashboard  → owner, cashier, platform_admin, sales_rep, sales_manager
/sales      → sales_manager, platform_admin
/rep        → sales_rep, platform_admin
```

عند محاولة دور خاطئ: إعادة توجيه تلقائية (`sales_rep` → `/rep`, `sales_manager` → `/sales`).

### 3.3 Layout gate (طبقة إضافية)

- `app/rep/layout.jsx`: يسمح فقط `sales_rep` و `platform_admin`
- `app/sales/layout.jsx`: يسمح فقط `sales_manager` و `platform_admin`

### 3.4 نطاق البيانات (RBAC)

| العملية | نطاق المندوب |
|---------|--------------|
| Leads | `assigned_rep_id = المندوب الحالي` |
| عملائي | `users.created_by_rep_id = المندوب` |
| تفعيل اشتراك | مالك ضمن نطاق المندوب (403 خارج النطاق) |
| أكواد خصم | مالك ضمن النطاق + حد `discount_limit_percent` |

المدير يرى كل leads وعملاء الفريق عبر `manager_id` على المندوبين.

---

## 4. لوحة مندوب المبيعات (`/rep`)

### 4.1 التنقل

| الترتيب | المسار | الوظيفة |
|---------|--------|---------|
| 1 | `/rep` | لوحة يومية + KPIs |
| 2 | `/rep/leads` | العملاء المحتملون (إضافة + متابعة + تحويل) |
| 3 | `/rep/tasks` | المهام المسندة |
| 4 | `/rep/clients` | العملاء المحوّلون + بحث مالك موجود |
| 5 | `/rep/activity` | سجل النشاط |

### 4.2 الصفحات والملفات

| المسار | الملف | الوصف |
|--------|-------|--------|
| `/rep` | `app/rep/page.jsx` | KPIs، ملخص leads، مهام معلقة، زر «إضافة lead» |
| `/rep/leads` | `app/rep/leads/page.jsx` | قائمة leads، فلتر حالة، نموذج إضافة، تحويل |
| `/rep/tasks` | `app/rep/tasks/page.jsx` | مهام + «إنهاء» |
| `/rep/clients` | `app/rep/clients/page.jsx` → `ClientsWorkspace.jsx` | جدول عملاء محوّلين |
| `/rep/clients/[id]` | `ClientDetailWorkspace.jsx` | تفاصيل، معاينة منيو، خصم |
| `/rep/activity` | `app/rep/activity/page.jsx` | Audit feed |

**Layout:** `app/rep/layout.jsx`

### 4.3 لوحة يومية `/rep`

**API:** `GET /rep/dashboard`

**KPIs المعروضة:**

| KPI | المصدر | الرابط |
|-----|--------|--------|
| عدد العملاء | `clients_count` | `/rep/clients` |
| مهام اليوم | `tasks_today` | `/rep/tasks` |
| مهام معلقة | `tasks_pending` | `/rep/tasks` |
| إجمالي leads | مجموع `leads_by_status` | `/rep/leads` |

يعرض أيضاً شبكة حالات الـ lead وقائمة مختصرة لآخر 5 مهام/leads.

### 4.4 Leads — التدفق التشغيلي

#### حالات الـ Lead (pipeline)

```
new → contacted → visit_scheduled → demo_done → won | lost
```

| الحالة | المعنى التشغيلي |
|--------|------------------|
| `new` | عميل محتمل جديد |
| `contacted` | تم التواصل |
| `visit_scheduled` | زيارة مجدولة |
| `demo_done` | تم عرض المنتج |
| `won` | رابح — يفتح modal التحويل |
| `lost` | خسارة |

#### إضافة Lead (المندوب)

- **الواجهة:** نموذج في `/rep/leads` أو `?new=1` من صفحة العملاء
- **API:** `POST /rep/leads`
- **الحقول:** `restaurant_name`, `contact_name`, `phone`, `lead_type` (`restaurant` | `mall`)
- **السلوك:** يُسند تلقائياً للمندوب (`assigned_rep_id = auth user`)

#### تحديث الحالة

- **API:** `PATCH /rep/leads/{id}` — `{ status }`
- عند الانتقال إلى `won` → يفتح `ConvertLeadModal`

#### التحويل إلى عميل

- **المكوّن:** `components/sales/ConvertLeadModal.jsx`
- **API:** `POST /rep/leads/{id}/convert`
- **Payload:**

```json
{
  "name": "اسم المطعم",
  "phone": "+9647xxxxxxxxx",
  "plan_id": 2,
  "activate_subscription": true
}
```

- **مطعم:** ينشئ `user` بدور `owner`
- **مول:** ينشئ `mall_owner` + سجل `malls` + خطة مول إن وُجدت
- بعد النجاح: توجيه إلى `/rep/clients`

#### ربط Lead ↔ عميل

- في قائمة leads: رابط «عرض العميل» عند `converted_owner_id`
- في جدول العملاء وتفاصيل العميل: «من lead رقم {id}» عند `source_lead_id`

### 4.5 صفحة العملاء `/rep/clients`

**لم يعد يوجد:** زر «إضافة عميل من الصفر».

**يوجد:**

1. زر **«إضافة lead»** → `/rep/leads?new=1`
2. جدول العملاء المحوّلين (اسم، هاتف، خطة، حالة اشتراك، انتهاء)
3. إجراءات الصف: عرض، إدارة القائمة، تفعيل/تحديث خطة
4. **بحث مالك موجود على المنصة** + تفعيل اشتراك (استثناء)

**API:** `GET /rep/clients` — مفلتر بـ `created_by_rep_id`

**سياسة الصلاحيات:** `GET /rep/policy` — تفعيل اشتراك، خصومات، حد النسبة

### 4.6 تفاصيل العميل `/rep/clients/[id]`

- معاينة المنيو العامة (`preview_url`)
- **إدارة القائمة:** `/dashboard/menu?ownerId={id}` مع `setActingOwnerId` في sessionStorage
- إصدار كود خصم (إن `can_issue_discounts`)

### 4.7 المهام `/rep/tasks`

- **API:** `GET /rep/tasks`, `PATCH /rep/tasks/{id}` — `{ status: "done" }`
- المندوب **لا ينشئ** مهاماً (المدير فقط)

### 4.8 النشاط `/rep/activity`

- **API:** `GET /rep/activity`
- أحداث: `lead_created`, `lead_status_changed`, `lead_converted`, `owner_created`, `subscription_activated`, `discount_issued`, `task_completed`

### 4.9 الوصول لداشبورد المالك (acting owner)

```mermaid
sequenceDiagram
  participant Rep as المندوب
  participant Clients as /rep/clients
  participant Storage as sessionStorage
  participant Dash as /dashboard/menu

  Rep->>Clients: يضغط إدارة القائمة
  Clients->>Storage: setActingOwnerId(ownerId)
  Clients->>Dash: navigate ?ownerId=X
  Dash->>API: Header X-Safrah-Owner-Id
```

- **Middleware:** يسمح `sales_rep` و `sales_manager` على `/dashboard`
- **بدون ownerId:** شاشة توجيه «اختر عميلاً من قائمة عملائك»
- **التنفيذ:** `lib/actingOwner.js`, `lib/api/apiClient.js`, `app/dashboard/layout.jsx`

---

## 5. لوحة مدير المبيعات (`/sales`)

### 5.1 التنقل

| الترتيب | المسار | الوظيفة |
|---------|--------|---------|
| 1 | `/sales` | لوحة الفريق |
| 2 | `/sales/reps` | إدارة المندوبين |
| 3 | `/sales/leads` | Kanban + إضافة leads |
| 4 | `/sales/clients` | عملاء الفريق |
| 5 | `/sales/zones` | المناطق |
| 6 | `/sales/tasks` | مهام الفريق |
| 7 | `/sales/targets` | أهداف شهرية |
| 8 | `/sales/activity` | نشاط الفريق |

### 5.2 الصفحات والملفات

| المسار | الملف |
|--------|-------|
| `/sales` | `app/sales/page.jsx` |
| `/sales/reps` | `app/sales/reps/page.jsx` |
| `/sales/leads` | `app/sales/leads/page.jsx` + `LeadsKanban.jsx` |
| `/sales/clients` | `app/sales/clients/page.jsx` → `ClientsWorkspace` (mode=manager) |
| `/sales/clients/[id]` | `ClientDetailWorkspace` (mode=manager) |
| `/sales/zones` | `app/sales/zones/page.jsx` |
| `/sales/tasks` | `app/sales/tasks/page.jsx` |
| `/sales/targets` | `app/sales/targets/page.jsx` |
| `/sales/activity` | `app/sales/activity/page.jsx` |

### 5.3 لوحة الفريق `/sales`

**API:** `GET /sales/dashboard`

| KPI | الوصف |
|-----|--------|
| `team_reps_count` | عدد المندوبين |
| `tasks_today` / `tasks_done_today` | مهام اليوم |
| `leads_by_status` | توزيع الـ leads |
| `targets_period` | فترة الأهداف الحالية |

عند فريق فارغ: onboarding (مندوب → منطقة → lead).

### 5.4 المندوبون `/sales/reps`

- إنشاء مندوب (اسم + هاتف E.164)
- إيقاف / إعادة تفعيل
- **API:** `GET/POST /sales/reps`, `PATCH /sales/reps/{id}`

### 5.5 Leads — Kanban `/sales/leads`

**ميزات:**

- نموذج إضافة lead مع تعيين مندوب ومنطقة ونوع (مطعم/مول)
- Kanban drag-and-drop (`@dnd-kit`)
- فلاتر: نوع، حالة، مندوب، منطقة
- Bulk assign لعدة leads
- عند السحب إلى `won` → `ConvertLeadModal`

**API:**

| Method | Endpoint |
|--------|----------|
| GET | `/sales/leads?status&assigned_rep_id&zone_id&lead_type` |
| POST | `/sales/leads` |
| PATCH | `/sales/leads/{id}` |
| POST | `/sales/leads/bulk-assign` |
| POST | `/sales/leads/{id}/convert` |

### 5.6 العملاء `/sales/clients`

نفس `ClientsWorkspace` مع `mode="manager"`:

- عناوين `sales.clients.*`
- زر إضافة lead → `/sales/leads?new=1`
- **API:** `GET /sales/owners`, بحث، تفعيل اشتراك
- المدير: صلاحيات تفعيل كاملة (لا يصدر خصومات من تفاصيل العميل حالياً)

### 5.7 المناطق `/sales/zones`

- إنشاء منطقة، إسناد مندوب، `leads_count`
- **API:** zones CRUD + `POST /sales/zones/{id}/assign`
- **ملاحظة:** تعديل/حذف المنطقة موجود في API لكن غير معرّض في الواجهة

### 5.8 المهام `/sales/tasks`

- إنشاء مهمة لمندوب (عنوان، تاريخ استحقاق)
- **API:** `GET/POST /sales/tasks`, `PATCH /sales/tasks/{id}`

### 5.9 الأهداف `/sales/targets`

- أهداف شهرية لكل مندوب
- مقاييس: `leads_contacted`, `owners_created`, `subscriptions_activated`, `visits_done`
- **API:** `GET/POST /sales/targets`, `DELETE /sales/targets/{id}` (الحذف غير معرّض في UI)

### 5.10 النشاط `/sales/activity`

- سجل نشاط الفريق (قراءة فقط)
- **ليس** تقريراً تحليلياً أو تصدير CSV — ذلك في `/admin/reports` لـ `platform_admin`

---

## 6. نموذج البيانات

### 6.1 Lead (`sales_leads`)

| الحقل | الوصف |
|-------|--------|
| `id` | المعرف |
| `lead_type` | `restaurant` \| `mall` |
| `restaurant_name` | اسم المطعم/المول |
| `contact_name` | جهة الاتصال |
| `phone` | الهاتف |
| `status` | حالة الـ pipeline |
| `assigned_rep_id` | المندوب المسند |
| `zone_id` | المنطقة (اختياري) |
| `converted_owner_id` | العميل بعد التحويل |
| `converted_at` | وقت التحويل |

### 6.2 العميل (`users`)

| الحقل | الوصف |
|-------|--------|
| `role` | `owner` أو `mall_owner` |
| `created_by_rep_id` | مفتاح نطاق المندوب |
| `name`, `phone` | بيانات الحساب |

**في الاستجابة:** `source_lead_id` (استعلام عكسي من `sales_leads.converted_owner_id`)

### 6.3 جداول CRM مساعدة

- `sales_zones` — مناطق جغرافية
- `sales_tasks` — مهام
- `sales_targets` — أهداف شهرية
- `sales_rep_audits` — سجل تدقيق
- `sales_rep_profiles` — صلاحيات المندوب (تفعيل، خصم، حد النسبة)

---

## 7. واجهات API كاملة

### 7.1 مندوب — `/api/rep/*`

| Method | Endpoint | الغرض |
|--------|----------|--------|
| GET | `/dashboard` | KPIs |
| GET | `/policy` | صلاحيات المندوب |
| GET | `/plans` | خطط قابلة للتعيين |
| GET | `/clients` | عملاء المندوب |
| GET | `/leads` | leads المسندة (`?status`) |
| POST | `/leads` | **إنشاء lead** |
| PATCH | `/leads/{id}` | تحديث حالة |
| POST | `/leads/{id}/convert` | تحويل إلى عميل |
| GET | `/tasks` | مهام |
| PATCH | `/tasks/{id}` | إنهاء مهمة |
| GET | `/owners/{id}/menu-preview` | رابط معاينة المنيو |
| GET | `/owners/search` | بحث مالكين |
| GET | `/activity` | سجل النشاط |
| POST | `/owners` | إنشاء مالك مباشر (legacy — غير مستخدم من UI) |
| POST | `/subscriptions/activate` | تفعيل اشتراك |
| POST | `/discount-codes` | إصدار خصم |

### 7.2 مدير — `/api/sales/*`

| Method | Endpoint | الغرض |
|--------|----------|--------|
| GET | `/dashboard` | لوحة الفريق |
| GET/POST | `/reps` | مندوبون |
| PATCH | `/reps/{id}` | تحديث مندوب |
| GET/POST/PATCH/DELETE | `/zones` | مناطق |
| POST | `/zones/{id}/assign` | إسناد مندوب لمنطقة |
| GET/POST/PATCH | `/leads` | leads |
| POST | `/leads/bulk-assign` | توزيع جماعي |
| POST | `/leads/{id}/convert` | تحويل lead |
| GET/POST/PATCH | `/tasks` | مهام |
| GET/POST/DELETE | `/targets` | أهداف |
| GET | `/owners` | عملاء الفريق |
| GET | `/owners/search` | بحث |
| GET | `/owners/{id}/menu-preview` | معاينة منيو |
| POST | `/owners` | إنشاء مالك (legacy UI) |
| POST | `/subscriptions/activate` | تفعيل اشتراك |
| GET | `/activity` | نشاط الفريق |
| GET | `/plans` | الخطط |

---

## 8. المكوّنات المشتركة الرئيسية

| المكوّن | المسار | الاستخدام |
|---------|--------|-----------|
| `ClientsWorkspace` | `app/rep/clients/ClientsWorkspace.jsx` | عملاء rep + manager |
| `ClientDetailWorkspace` | `app/rep/clients/ClientDetailWorkspace.jsx` | تفاصيل rep + manager |
| `ConvertLeadModal` | `components/sales/ConvertLeadModal.jsx` | تحويل lead (مطعم/مول) |
| `ConvertMallModal` | `components/sales/ConvertMallModal.jsx` | wrapper لـ ConvertLeadModal |
| `LeadsKanban` | `components/sales/LeadsKanban.jsx` | Kanban المدير |
| `LeadKanbanCard` | `components/sales/LeadKanbanCard.jsx` | بطاقة lead في Kanban |

---

## 9. التدفقات التشغيلية (SOP)

### 9.1 المندوب — عميل جديد (المسار المعتمد)

1. `/rep/leads` → «إضافة lead»
2. إدخال اسم المطعم، جهة الاتصال، الهاتف، النوع
3. تحديث الحالة مع كل خطوة ميدانية
4. عند `won` → modal التحويل: اسم، هاتف، خطة (اختياري)
5. التحقق من `/rep/clients`
6. (اختياري) «إدارة القائمة» لمساعدة العميل على إعداد المنيو

### 9.2 المندوب — مالك موجود على المنصة

1. `/rep/clients` → بحث بالاسم/الهاتف
2. اختيار المالك → اختيار خطة → تفعيل
3. **لا يمر عبر lead** — للحالات الاستثنائية فقط

### 9.3 المدير — إعداد فريق جديد

1. `/admin/settings` (مسؤول المنصة): إنشاء `sales_manager` + `sales_rep` مع `manager_id`
2. `/sales/reps`: إنشاء/إدارة مندوبي الفريق
3. `/sales/zones`: مناطق + إسناد
4. `/sales/leads`: إضافة leads وتوزيعها
5. `/sales/tasks`: مهام أسبوعية
6. `/sales/targets`: أهداف شهرية
7. `/sales/activity`: متابعة التنفيذ

### 9.4 المدير — تحويل lead من Kanban

1. سحب البطاقة إلى عمود `won`
2. modal التحويل (نفس المندوب)
3. التحقق في `/sales/clients`

---

## 10. الإصلاحات الأخيرة (يونيو 2026)

| المشكلة | الحل |
|---------|------|
| `/dashboard/menu` محظور على المندوب/المدير | إضافة الأدوار في `middleware.js` + acting owner |
| `/sales/clients/[id]` → 404 | `ClientDetailWorkspace` + صفحة manager |
| `ConvertMallModal` يستخدم `/sales/plans` للمندوب | `loadPlans` prop → `/rep/plans` |
| إضافة عميل يتجاوز CRM | إزالة النموذج من `ClientsWorkspace` |
| مدير لا يحوّل restaurant عند won | `leadsConvert` + modal |
| `Undefined variable $rep` في عملائي | إصلاح `myClients()` في الباك إند |
| لا يوجد `POST /rep/leads` | `createLead()` في `SalesRepController` |
| لا يوجد `POST /sales/leads/{id}/convert` | `leadsConvert()` في `SalesManagerController` |

---

## 11. قيود وملاحظات معروفة

| البند | الوصف |
|-------|--------|
| `POST /rep/owners` و `POST /sales/owners` | ما زالا في API لكن **غير مستخدمين** من الواجهة بعد التوحيد |
| حذف أهداف / تعديل مناطق | API موجود، UI غير معرّض |
| تقارير المدير | نشاط فقط — لا تصدير ولا تحليلات متقدمة |
| خصومات المدير | غير متاحة من تفاصيل العميل |
| تحويل بدون هاتف | الباك إند يتطلب `owner_phone` — يجب إدخاله في modal |
| `platform_admin` | يمر middleware لكن Layout يقيّد حسب الدور |

---

## 12. قائمة فحص QA

### مندوب (`/rep`)

- [ ] تسجيل دخول `sales_rep` → `/rep`
- [ ] إضافة lead من `/rep/leads`
- [ ] تغيير حالات lead حتى `won`
- [ ] تحويل lead مطعم مع/بدون خطة
- [ ] تحويل lead مول مع خطة مول
- [ ] ظهور العميل في `/rep/clients` مع `source_lead_id`
- [ ] بحث مالك موجود + تفعيل اشتراك
- [ ] «إدارة القائمة» يفتح `/dashboard/menu?ownerId=X`
- [ ] إنهاء مهمة من `/rep/tasks`
- [ ] لا يوجد زر «إضافة عميل» في `/rep/clients`
- [ ] إصدار كود خصم ضمن الحد المسموح

### مدير (`/sales`)

- [ ] تسجيل دخول `sales_manager` → `/sales`
- [ ] إنشاء/إيقاف مندوب
- [ ] إنشاء منطقة وإسناد مندوب
- [ ] إضافة lead + Kanban + bulk assign
- [ ] سحب lead إلى `won` وتحويل مطعم ومول
- [ ] `/sales/clients/[id]` يعمل
- [ ] إنشاء مهمة وأهداف شهرية
- [ ] نشاط الفريق يعكس إجراءات المندوب

### RBAC

- [ ] مندوب خارج `created_by_rep_id` → 403 على تفعيل/خصم
- [ ] `owner` يحاول `/sales` → منع
- [ ] `sales_rep` يحاول `/sales` → إعادة توجيه `/rep`

---

## 13. النشر والاعتماديات

| الخدمة | المستودع | ملاحظة |
|--------|----------|--------|
| الفرونت (Vercel) | sufrahFrontend | push على `main` ينشر تلقائياً |
| API (Railway/Hostinger) | sufrahlogic | يتطلب `php artisan migrate` للجداول CRM |
| متغيرات البيئة | `NEXT_PUBLIC_API_BASE_URL` | يشير إلى API Laravel |

**إعداد الحسابات:** `/admin/settings` — إنشاء `sales_manager` و `sales_rep` وربط `manager_id`.

---

## 14. مراجع داخل المشروع

| الوثيقة | المحتوى |
|---------|---------|
| `docs/SALES_CRM_MVP_AR.md` | دليل QA مختصر |
| `docs/PLATFORM_FEATURES_REPORT_AR.md` | تقرير ميزات المنصة |
| `lib/i18n/dictionaries.js` | مفاتيح `rep.*` و `sales.*` |

---

*آخر تحديث للتقرير: يونيو 2026 — يعكس حالة الكود بعد commit الفرونت `e26d3b2` والباك `a24a057`.*
