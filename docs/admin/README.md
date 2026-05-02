# وثائق لوحة مسؤولي المنصة

| الملف | الغرض |
|--------|--------|
| [CREATE_TEST_ACCOUNT.md](./CREATE_TEST_ACCOUNT.md) | **كيف تنشئ حساباً وتجعله `platform_admin` للاختبار** |
| [ERD.md](./ERD.md) | مخطط كيانات مقترح للـ backend |
| [openapi-admin.yaml](./openapi-admin.yaml) | عقد REST أولي |
| [BACKEND_IMPLEMENTATION.md](./BACKEND_IMPLEMENTATION.md) | خطوات تنفيذ Laravel (خارج هذا المستودع) |

**الواجهة:** مسارات Next.js تحت `/admin`، عميل [`features/admin/admin.api.js`](../../features/admin/admin.api.js).

**شرط الدخول:** المستخدم يجب أن يعيد `GET /auth/me` كائناً بـ `role: platform_admin` (أو ما يعادله في الـ API).
