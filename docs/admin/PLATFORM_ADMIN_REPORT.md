# تقرير لوحة مسؤول المنصة (Platform Admin)

> مستخرج من الكود في المستودع: `app/admin`، `components/admin`، `features/admin/admin.api.js`.

---

## 1. الغرض والجمهور

لوحة `/admin` مخصّصة لـ **مسؤول المنصة** وليس لمالك مطعم واحد. الهدف هو إدارة **عملاء المنصة** (المستخدمون الذين يملكون قوائم/فروع)، **الاشتراكات والخطط والمدفوعات**، **المؤشرات والتحليلات**، وتشغيل **عمليات المنصة** (صيانة، صحة، إعلانات، تقارير، أخطاء، تدقيق).

---

## 2. الدخول والصلاحيات

| الشرط | السلوك |
|--------|--------|
| غير مسجّل الدخول | إعادة توجيه إلى `/auth/login?next=/admin…` (`AdminShell`). |
| بعد التحميل | استدعاء `menuApi.getMe()` لتحديث الجلسة، ثم فحص `isPlatformAdmin(user)` في `lib/admin/platformAdmin.js`. |
| الصلاحية | `user.role === "platform_admin"` (بدون حساسية لحالة الأحرف). |
| رفض الوصول | صفحة «محظور» مع رابط العودة إلى `/dashboard` (لوحة مالك القائمة). |

---

## 3. الهيكل التقني

| العنصر | الملف / الوصف |
|--------|----------------|
| إطار الصفحات | `app/admin/layout.jsx` → يلف المحتوى بـ `AdminShell`. |
| الغلاف | `components/admin/AdminShell.jsx`: شريط علوي، عمود جانبي (LG)، محتوى رئيسي، شريط تنقل سفلي للجوال. |
| الاتجاه | `dir` من `useI18n()` لدعم RTL للعربية. |
| الترجمة | `lib/i18n/dictionaries.js` — مفاتيح `admin.*`. |
| طلبات API | `features/admin/admin.api.js` عبر عميل `api` (مسارات تحت `/api/…`). |
| مواصفات الخلفية | `docs/admin/openapi-admin.yaml` |

---

## 4. هيكل التنقل (ثلاث مجموعات)

### 4.1 المنصة

| المسار | الوظيفة |
|--------|---------|
| `/admin` | نظرة عامة: KPIs، تنبيهات، إجراءات سريعة. |
| `/admin/clients` | قائمة العملاء، بحث، تعليق/تفعيل. |
| `/admin/analytics` | ملخص تحليلات مع نطاق زمني (من–إلى). |

### 4.2 الفوترة

| المسار | الوظيفة |
|--------|---------|
| `/admin/subscriptions/plans` | إنشاء خطط وعرضها (سعر مخزّن كهللات، عرض بالدينار العراقي IQD). |
| `/admin/subscriptions` | قائمة الاشتراكات وربط عميل (`user_id`) بخطة. |
| `/admin/subscriptions/payments` | تسجيل دفعة يدوية وقائمة المدفوعات. |

### 4.3 العمليات

| المسار | الوظيفة |
|--------|---------|
| `/admin/reports` | طلب تصدير تقرير (مثل `users_summary` بصيغة CSV) وعرض التقارير المجدولة. |
| `/admin/announcements` | إنشاء وحذف إعلانات المنصة. |
| `/admin/errors` | عرض أخطاء مجمّعة من المصدر الذي يوفّره الـ API. |
| `/admin/platform` | حالة المنصة ووضع الصيانة (تشغيل/إيقاف + رسالة). |
| `/admin/health` | صحة الخدمة (قاعدة بيانات، سائق DB، طابور، إلخ). |
| `/admin/audit` | سجل تدقيق في جدول. |
| `/admin/settings` | صفحة إرشادية + روابط لصحة المنصة ومرجع OpenAPI. |

### 4.4 إعادة توجيه

| المسار القديم | التوجيه إلى |
|-----------------|---------------|
| `/admin/users` | `/admin/clients` |
| `/admin/stats` | `/admin/analytics` |

### 4.5 شريط الجوال

يعرض روابط مختصرة: نظرة عامة، عملاء، تحليلات، خطط، اشتراكات، مدفوعات.

---

## 5. وصف الصفحات

### 5.1 الصفحة الرئيسية `/admin`

- **API:** `GET /admin/stats/overview` (`adminApi.getStatsOverview`).
- **محتوى:**
  - **إجراءات سريعة** (`QuickActions`): عملاء، تسجيل دفعة، تفعيل اشتراك.
  - **KPIs** (`KpiCard`): من `data.kpis`. المفتاح `monthly_revenue` يُنسَّق كعملة **IQD**؛ `growth_percent` كنسبة مئوية؛ بقية المؤشرات كأرقام.
  - **تنبيهات** (`AlertsList`): من `data.alerts`.
- عند الفشل: تنبيه يشير إلى عدم توفر الـ API أو الخطأ.

### 5.2 العملاء `/admin/clients`

- **API:** `GET /admin/clients` مع `search` اختياري.
- **جدول:** اسم، حالة، خطة، انتهاء، عدد فروع، إجراءات.
- **تعليق:** `PATCH /admin/clients/:id` مع `suspended_at` و `suspension_reason`.
- **رابط:** صفحة تفاصيل `/admin/clients/[id]`.

### 5.3 تفاصيل عميل `/admin/clients/[id]`

- **API:** `GET /admin/clients/:id` (عميل، اشتراك، فروع، مدفوعات حسب الاستجابة).
- **تبويبات** (`AdminTabs`): معلومات، اشتراك (تعيين خطة عبر `POST /admin/subscriptions`)، فروع، مدفوعات، نشاط (placeholder).
- **مبالغ:** تنسيق من هللات إلى دينار (IQD) عبر `formatAdminMinorUnits`.

### 5.4 التحليلات `/admin/analytics`

- **API:** `GET /admin/analytics/summary?from=&to=`.
- **محتوى:** ملخص منصة (زيارات، مسح QR، …) وجدول `per_client`؛ قد يظهر `meta.data_source`.

### 5.5 الخطط `/admin/subscriptions/plans`

- **API:** `GET /admin/plans`، `POST /admin/plans` (اسم، slug، سعر → `price_cents`، `currency: "IQD"`، فترة).

### 5.6 الاشتراكات `/admin/subscriptions`

- **API:** `GET /admin/subscriptions`، `GET /admin/plans`، `POST /admin/subscriptions` (user_id + plan_id، حالة active).
- **نموذج:** معرّف المستخدم الرقمي + اختيار خطة.

### 5.7 المدفوعات `/admin/subscriptions/payments`

- **API:** `GET /admin/payments`، `POST /admin/payments` (user_id، مبلغ، `currency: "IQD"`، ملاحظة).
- **عرض:** من `amount_cents` كدينار.

### 5.8 التقارير `/admin/reports`

- **API:** `POST /admin/reports/export` (مثلاً `type: users_summary`، `format: csv`)، `GET /admin/reports/scheduled`.
- **عرض تفصيلي:** `AdminTechnicalDetails` عند الحاجة.

### 5.9 الإعلانات `/admin/announcements`

- **API:** `GET /admin/announcements`، `POST /admin/announcements`، `DELETE /admin/announcements/:id`.

### 5.10 الأخطاء `/admin/errors`

- **API:** `GET /admin/errors`؛ قائمة عناصر + مصدر اختياري.

### 5.11 المنصة `/admin/platform`

- **API:** `GET /admin/platform/status`، `PATCH /admin/platform/status` (`maintenance_mode`، `maintenance_message`).

### 5.12 الصحة `/admin/health`

- **API:** `GET /admin/health`؛ بطاقات DB / driver / queue + `AdminTechnicalDetails`.

### 5.13 التدقيق `/admin/audit`

- **API:** `GET /admin/audit-logs`؛ أعمدة: وقت، إجراء، موضوع، بيانات وصفية.

### 5.14 الإعدادات `/admin/settings`

- روابط داخلية ومرجع `docs/admin/openapi-admin.yaml`؛ لا نماذج إعدادات معقّدة في الواجهة.

---

## 6. مكوّنات واجهة الإدارة

| المكوّن | الاستخدام |
|---------|-----------|
| `AdminShell` | التخطيط، الحماية، التنقل. |
| `AdminTopBar` | لغة، لوحة المطعم، تسجيل خروج. |
| `KpiCard` | مؤشرات الصفحة الرئيسية. |
| `AlertsList` | التنبيهات. |
| `QuickActions` | إجراءات سريعة. |
| `DataTable` | جداول متعددة. |
| `StatusBadge` | حالات الحساب/الاشتراك/الدفع. |
| `AdminTabs` | صفحة تفاصيل العميل. |
| `AdminTechnicalDetails` | عرض JSON للتشخيص. |

---

## 7. الشريط العلوي

- **LanguageToggle:** تبديل العربية/الإنجليزية.
- **لوحة المطعم:** `/dashboard`.
- **تسجيل الخروج:** `/auth/logout`.

---

## 8. جدول مرجعي لـ API الإدارة

| الوظيفة | المسار (نسبي لقاعدة API) |
|---------|---------------------------|
| الملف الشخصي (إن وُجد) | `GET /admin/me` |
| مستخدمون | `GET /admin/users`، `PATCH /admin/users/:id` |
| عملاء | `GET /admin/clients`، `GET/PATCH /admin/clients/:id` |
| خطط | `GET/POST/PATCH /admin/plans`، `PATCH /admin/plans/:id` |
| اشتراكات | `GET/POST/PATCH /admin/subscriptions` |
| مدفوعات | `GET/POST /admin/payments` |
| تحليلات | `GET /admin/analytics/summary` |
| إحصاءات عامة | `GET /admin/stats/overview` |
| صحة | `GET /admin/health` |
| منصة | `GET/PATCH /admin/platform/status` |
| إعلانات | CRUD تحت `/admin/announcements` |
| تدقيق | `GET /admin/audit-logs` |
| تقارير | `POST /admin/reports/export`، `GET /admin/reports/scheduled` |
| أخطاء | `GET /admin/errors` |

التفاصيل الكاملة للمخططات والاستجابات: **`docs/admin/openapi-admin.yaml`**.

---

## 9. ملاحظات تشغيلية

1. **الاعتماد على الخلفية:** الصفحات تفترض استجابات من Laravel (أو ما يعادلها)؛ الأخطاء تظهر إذا كانت النقاط غير مطبّقة أو الشكل مختلفاً (مثل `data.data` للترقيم).
2. **العملة:** الواجهة تعرض مبالغ الإدارة والفوترة بـ **IQD**؛ يجب أن تتفق وحدات التخزين (`*_cents`) مع سياسة المنتج.
3. **`/admin/users`:** لا واجهة مستقلة؛ إعادة توجيه فقط إلى العملاء.

---

## 10. الملفات المرجعية في المشروع

| الملف | الغرض |
|-------|--------|
| `app/admin/**` | صفحات المسارات |
| `components/admin/**` | غلاف ومكوّنات |
| `features/admin/admin.api.js` | طلبات HTTP |
| `lib/admin/platformAdmin.js` | شرط دور `platform_admin` |
| `docs/admin/openapi-admin.yaml` | عقد API الإدارة |

---

*آخر تحديث للمحتوى التوثيقي يتبع حالة المستودع الحالية.*
