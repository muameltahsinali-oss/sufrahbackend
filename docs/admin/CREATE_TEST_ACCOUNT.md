# إنشاء حساب لاختبار لوحة `/admin`

> **مهم:** الحسابات تُنشأ وتُخزَّن في **خادم الـ API (Laravel)**، وليس في مشروع Next.js هذا. لا يمكن إنشاء مستخدم حقيقي من الواجهة فقط دون تشغيل الـ API وقاعدة البيانات.

## الخطوة 1 — تسجيل مستخدم عادي (اختياري)

1. شغّل الواجهة والـ API محلياً (`NEXT_PUBLIC_API_BASE_URL` يشير إلى `http://127.0.0.1:8000/api` أو عنوان الـ staging).
2. افتح `/auth/register` وأنشئ حساباً بالبريد وكلمة المرور التي تريدها.
3. سجّل الدخول من `/auth/login` وتأكد أن `/dashboard` تعمل.

بهذا يكون لديك صف في جدول `users` بـ `role` افتراضي (غالباً `owner`).

## الخطوة 2 — ترقية الدور إلى `platform_admin` (في مشروع Laravel)

نفّذ **واحداً** من الخيارات التالية على **نفس قاعدة البيانات** التي يستخدمها الـ API.

### أ) عبر Tinker (سريع للتطوير)

```bash
php artisan tinker
```

```php
$user = \App\Models\User::where('email', 'YOUR_EMAIL@example.com')->first();
$user->role = 'platform_admin'; // أو الحقل الذي يخزن الدور عندكم
$user->save();
```

> استبدل `YOUR_EMAIL@example.com` بالبريد الذي سجّلت به. إذا كان الدور في جدول منفصل، عدّل الاستعلام ليطابق نموذجكم.

### ب) عبر Seeder (مناسب للفريق)

أنشئ seeder يضيف مستخدماً بريد وكلمة مرور معروفة **للبيئة المحلية فقط**، ولا تدفع نفس البيانات إلى الإنتاج.

```php
// مثال مبدئي — يطابق هيكل مشروعكم
User::query()->updateOrCreate(
    ['email' => 'admin@local.test'],
    [
        'name' => 'Platform Admin',
        'password' => Hash::make('ChangeMe_Strong!123'),
        'role' => 'platform_admin',
    ]
);
```

ثم:

```bash
php artisan db:seed --class=PlatformAdminSeeder
```

## الخطوة 3 — التحقق من الواجهة

1. سجّل الخروج إن لزم، ثم سجّل الدخول بنفس الحساب بعد الترقية.
2. افتح **`/admin`** — يجب أن تظهر لوحة الإدارة وليس صفحة «الوصول مرفوض».

## إذا ظهر «الوصول مرفوض»

- تأكد أن **`GET /auth/me`** يعيد `user.role` بقيمة **`platform_admin`** حرفياً (أو عدّل [`lib/admin/platformAdmin.js`](../../lib/admin/platformAdmin.js) ليطابق اسم الدور في الـ API إن اختلف).
- تأكد أن الطلبات تصل للـ API الصحيح (متغير البيئة `NEXT_PUBLIC_API_BASE_URL`).

## الأمان

- لا تستخدم كلمات مرور ضعيفة على Staging/Production.
- لا ترفع seed يحتوي بيانات دخول حقيقية إلى Git.
