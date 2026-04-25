# Sufrah Deploy Checklist

تاريخ: 2026-04-14

هذا الملف Checklist عملي قبل النشر على Production.

---

## 1) Environment

- ضبط `NEXT_PUBLIC_API_BASE_URL` بصيغة صريحة:
  - legacy: `https://api.example.com/api`
  - versioned: `https://api.example.com/api/v2`
  - مهم: لا تستخدم صيغة تنتهي بـ `/api/v2/api`.
- التأكد أن CORS في Laravel يسمح دومين الواجهة.
- التأكد من إعداد Sanctum للدومين/الكوكيز حسب بيئة الإنتاج.
- تفعيل مفاتيح Pusher (إن كنت تريد realtime).
- التأكد من `APP_URL` و`ASSET_URL` في backend.
- ربط storage public (`php artisan storage:link`) على السيرفر.

---

## 2) Build & Quality Gates

- تشغيل Frontend lint: `npm run lint`.
- تشغيل Frontend build: `npm run build`.
- تشغيل Backend tests: `php artisan test`.
- التأكد من عدم وجود أخطاء في console/runtime للصفحات الأساسية.

---

## 3) Database & Migrations

- أخذ backup قبل migration.
- تشغيل migration: `php artisan migrate --force`.
- التأكد من سلامة الجداول المرتبطة بـ:
  - users / menus / categories / items / orders / order_items
  - pivot لعلاقة الكاشير مع المنيوهات

---

## 4) Security

- تفعيل HTTPS فقط.
- مراجعة سياسات CORS وAllowed Origins.
- التحقق من صحة Role middleware (`owner` / `cashier`).
- منع أي endpoint من الوصول عبر menu غير مملوك.
- إضافة rate limiting على `POST /api/orders`.
- تفعيل middleware idempotency على `POST /api/orders` والتأكد من إلزام `Idempotency-Key`.
- مراجعة سياسة replay:
  - نفس `Idempotency-Key` + نفس payload خلال 24 ساعة => نفس الاستجابة.
  - نفس المفتاح مع payload مختلف => رفض `409`.
- إخفاء مفاتيح حساسة من logs.

---

## 5) Storage & Uploads

- اختبار رفع `logo`, `cover`, `item` في الإنتاج.
- التأكد من حجم الرفع وسياسات الملفات.
- التأكد من صلاحيات مجلدات التخزين.
- التأكد أن روابط الصور العامة تعمل من الـCDN/السيرفر.

---

## 6) Functional Smoke Tests

- Register/Login/Logout.
- إنشاء Menu جديد + تعديل slug/template/settings.
- CRUD كامل للفئات.
- CRUD كامل للأصناف + تغيير التوافر.
- استيراد CSV للأصناف.
- زيارة `/{slug}` وعرض المنيو.
- إتمام طلب حقيقي من الواجهة العامة.
- إعادة إرسال نفس الطلب بنفس `Idempotency-Key` والتأكد من replay بدون إنشاء Order ثاني.
- إعادة إرسال نفس المفتاح مع payload مختلف والتأكد من `409`.
- ظهور الطلب في `/dashboard/orders`.
- تحديث حالة الطلب.
- عرض analytics وQR.
- اختبار Staff Management (create cashier + assign menus).

---

## 7) Performance

- التحقق من Core Web Vitals للصفحة الرئيسية و`/{slug}`.
- ضغط الصور الكبيرة.
- التأكد من عدم تحميل مكتبات ثقيلة في مسارات غير لازمة.
- مراقبة زمن استجابة endpoints الأكثر استخدامًا.

---

## 8) Monitoring & Ops

- إعداد logging مركزي للأخطاء (frontend + backend).
- إعداد alerting لأخطاء 5xx وارتفاع latency.
- إعداد health check endpoint على backend.
- توثيق rollback plan واضح.

---

## 9) Go/No-Go

- كل البنود High priority مكتملة.
- QA sign-off.
- Product sign-off.
- backup + rollback verified.
- إعلان وقت النشر وفترة مراقبة ما بعد الإطلاق.

