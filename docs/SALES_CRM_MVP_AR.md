# دليل QA — Sales CRM MVP

تاريخ التحديث: 2026-05-18

## الهدف

التحقق من جاهزية مساحة مدير المبيعات (`/sales`) ومساحة المندوب المطورة (`/rep`) بعد إضافة:
- مناطق مخصصة
- Leads
- مهام
- Targets
- تتبع نشاط الفريق

## المتطلبات المسبقة

1. تنفيذ migrations على backend:
   - `php artisan migrate`
2. وجود حساب `platform_admin` لتجهيز الحسابات.
3. إنشاء حساب `sales_manager` واحد على الأقل.
4. إنشاء مندوبين (`sales_rep`) وربطهم بنفس `manager_id`.

## سيناريو إعداد الحسابات

1. سجّل دخول مسؤول المنصة (`/admin/settings`).
2. أنشئ حسابًا جديدًا:
   - `role = sales_manager`
3. أنشئ مندوبين:
   - `role = sales_rep`
   - `manager_id = <id of sales_manager>`
4. تأكد أن المندوب يظهر في `/sales/reps` عند تسجيل الدخول كمدير مبيعات.

## QA لمساحة `/sales`

### 1) Dashboard
- افتح `/sales`.
- تحقق من ظهور:
  - عدد المندوبين
  - مهام اليوم
  - حالات leads
- إذا كان الفريق فارغًا، تحقق من ظهور onboarding (إضافة مندوب → منطقة → lead).
- اضغط بطاقات KPIs وتأكد من الانتقال للصفحة المناسبة (`/sales/reps`, `/sales/tasks`, `/sales/leads`).

### 2) Reps
- أنشئ مندوبًا من `/sales/reps`.
- علّق حساب مندوب ثم أعد تفعيله.
- تحقق أن الحالة تتحدث في الواجهة.

### 3) Zones
- أنشئ منطقة جديدة.
- اربط مندوبًا بها.
- تحقق من تحديث قائمة المنطقة والمندوب.

### 4) Leads
- أنشئ lead جديدًا وحدد مندوبًا.
- جرّب سحب lead بين أعمدة Kanban (`new`, `contacted`, `visit_scheduled`, `demo_done`, `won`, `lost`).
- فعّل فلتر الحالة/المندوب/المنطقة وتأكد من انعكاس النتائج.
- حدّد أكثر من lead عبر checkbox ثم نفّذ bulk assign من شريط التحديد.
- تحقق من انتقال leads للمندوب الجديد.

### 5) Tasks
- أنشئ مهمة لمندوب.
- غيّر حالتها إلى `done`.
- تحقق من انعكاس الحالة في `/sales/tasks` و`/rep/tasks`.

### 6) Targets
- أنشئ هدفًا شهريًا لمندوب.
- عدّل نفس الهدف (نفس period + metric) وتأكد أنه update وليس duplicate.

### 7) Activity
- نفّذ إجراءات من حساب مندوب (تحديث lead، إكمال task).
- تأكد أنها تظهر في `/sales/activity`.

## QA لمساحة `/rep`

### 1) Navigation
- تحقق من وجود التبويبات:
  - لوحة
  - Leads
  - مهام
  - عملاء
  - نشاط
- تحقق أن `/rep` أصبحت Dashboard يومية، و`/rep/clients` هي شاشة العملاء والإضافة/التفعيل.

### 2) Leads
- افتح `/rep/leads`.
- غيّر حالة lead وتأكد من حفظها.
- جرّب `Mark lost`.
- عند تغيير الحالة إلى `won`، تحقق من ظهور تحويل lead إلى عميل (`Convert to client`) وإتمام العملية.

### 3) Tasks
- افتح `/rep/tasks`.
- اضغط `Mark done` وتأكد من تحديث الحالة.

### 4) Clients & Menu preview
- افتح عميل من `/rep/clients` عبر رابط `View`.
- في `/rep/clients/{id}`:
  - تحقق من ظهور رابط المنيو عند توفره.
  - جرّب إصدار Discount code (إذا الصلاحية مفعلة).
  - جرّب نسبة أعلى من `discount_limit_percent` وتأكد من ظهور التحذير ومنع الإرسال.

## اختبارات صلاحيات (RBAC)

1. مندوب يحاول التعامل مع owner خارج `created_by_rep_id`:
   - يجب `403` في `/rep/subscriptions/activate` و`/rep/discount-codes`.
2. مدير مبيعات يحاول إسناد lead لمندوب خارج فريقه:
   - يجب `403`.
3. حساب owner/cashier يحاول دخول `/sales`:
   - يجب شاشة منع وصول.

## ملاحظات تشغيلية

- البحث عبر `/rep/owners/search` ما يزال متاحًا كما في السلوك السابق، لكن التفعيل والخصومات الفعلية محكومة بالـ scope.
- لتجربة كاملة، شغّل اختبارات:
  - `php artisan test --filter=SalesManagerWorkspaceTest`
  - `php artisan test --filter=SalesRepScopeTest`
