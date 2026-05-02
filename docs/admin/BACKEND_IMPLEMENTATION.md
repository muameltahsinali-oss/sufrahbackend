# دليل تنفيذ الـ Backend (Laravel) — MVP لوحة المسؤول

> هذا المستودع لا يحتوي كود Laravel. نفّذ التالي في مشروع الـ API.

## 1) Middleware وصلاحية

- مسجّل مستخدم: `auth:sanctum` (أو ما يعادله).
- مسار إضافي: `EnsurePlatformAdmin` يتحقق من `auth()->user()->role === 'platform_admin'` (أو جدول أدوار).
- تطبيق الميدلوير على مجموعة مسارات `Route::prefix('admin')->middleware(['auth:sanctum', 'platform.admin'])`.

## 2) سياسات

- `UserPolicy`: المسؤول فقط يستطيع `viewAny`, `update` لحقول التعليق على المستخدمين العاديين؛ منع تعديل/حذف مسؤولين آخرين إلا بسياسة أعلى (اختياري).

## 3) مسارات MVP (تطابق [openapi-admin.yaml](./openapi-admin.yaml))

| Method | Path | وصف |
|--------|------|-----|
| GET | `/admin/me` | نفس بيانات المستخدم مع التأكيد؛ أو 403 إن لم يكن مسؤولاً |
| GET | `/admin/users` | ترقيم + بحث بسيط |
| PATCH | `/admin/users/{id}` | `suspended_at`, `suspension_reason` |
| GET | `/admin/stats/overview` | أعداد من جداول `users`, `menus`, `orders` حسب النطاق الزمني |
| GET | `/admin/health` | `DB::connection()->getPdo()`, اختبار `Redis::ping()` إن وُجد، `Queue::size()` اختياري، `Storage::disk('public')` |
| GET | `/admin/platform/status` | قراءة `platform_settings` |
| PATCH | `/admin/platform/status` | تحديث صيانة / رسالة |
| GET | `/admin/reports/scheduled` | قائمة التقارير المجدولة (اختياري — المرحلة 3) |

## 4) Rate limiting

- مجموعة `admin` حد أشدّ من المسارات العامة (مثلاً 60/دقيقة لكل مستخدم).

## 5) تدقيق

- عند `PATCH /admin/users/{id}` سجّل صفاً في `admin_audit_logs`.

## 6) بذور

- مستخدم تجريبي `platform_admin` في `DatabaseSeeder` لبيئة التطوير فقط (لا يُدفع لإنتاج).
