# Phase 2 Report — Auth Security Hardening

تاريخ التنفيذ: 2026-05-12  
الوضع: **Phase 2 (Auth Security First) مكتمل**

---

## 1) Stabilization Summary

تم تنفيذ حزمة hardening خفيفة ومحافظة على معمارية النظام، وركزت على:

1. **تقوية مسار login** بإضافة rate limiting server-side.
2. **تطبيق token expiration policy** واضحة عبر إعدادات Sanctum المعتمدة على ENV.
3. **توحيد logout behavior حسب الدور** (admin مقابل بقية الأدوار) لتقليل الالتباس التشغيلي.

التنفيذ كان incremental وبدون تغييرات جذرية في نظام المصادقة.

---

## 2) Completed Tasks Checklist

- [x] إضافة `throttle` لمسار `POST /auth/login`.
- [x] إضافة `RateLimiter::for('login')` بمفتاح مركب (`ip + email`) مع استجابة 429 واضحة.
- [x] تفعيل سياسة انتهاء التوكن في `sanctum.php` عبر:
  - `SANCTUM_TOKEN_EXPIRATION`
  - default آمن = `10080` دقيقة (7 أيام).
- [x] تحديث `backend/.env.example` لتوثيق المتغير الجديد.
- [x] تحسين logout consistency:
  - `platform_admin` بعد logout -> `/auth/admin-login`
  - غير ذلك -> `/auth/login`
  - زر Cancel يرجع admin إلى `/admin`، والباقي إلى `/dashboard`.

---

## 3) Changed Files List

### Frontend
- `app/auth/logout/page.jsx`

### Backend
- `backend/app/Providers/AppServiceProvider.php`
- `backend/routes/api.php`
- `backend/config/sanctum.php`
- `backend/.env.example`

### Documentation
- `docs/PHASE2_AUTH_SECURITY_HARDENING_REPORT_AR.md`

---

## 4) Risk Assessment

## المخاطر التي انخفضت

- تقليل هجمات brute-force على login endpoint بفضل throttle.
- إزالة غموض عمر التوكنات في الإنتاج عبر سياسة expiration واضحة.
- تحسين وضوح تجربة الخروج بحسب الدور، خصوصاً لمسار الإدارة.

## المخاطر المتبقية

1. **Frontend lint baseline** ما يزال فيه أخطاء قديمة خارج نطاق هذه المرحلة.
2. **Token expiration impact**:
   - لو بيئات الإنتاج لم تضبط `SANCTUM_TOKEN_EXPIRATION` بشكل مقصود، سيُطبق default (7 أيام).
3. **اختبارات auth security الأوسع**:
   - لا تزال الحاجة قائمة لإضافة tests مخصصة لـ login throttling policy نفسها.

---

## 5) Manual QA Checklist

## Login throttle
- [ ] نفّذ محاولات دخول متكررة خاطئة لنفس `email/ip` خلال دقيقة.
- [ ] تأكد من استلام `429` ورسالة `Too many login attempts...`.
- [ ] بعد انقضاء window، تأكد رجوع السلوك الطبيعي.

## Token policy
- [ ] تحقق من قيمة `SANCTUM_TOKEN_EXPIRATION` في بيئة staging/production.
- [ ] تأكد أن جلسات API تتصرف حسب السياسة (لا تبقى forever).

## Logout consistency
- [ ] سجل دخول كـ `platform_admin` ثم logout:
  - يجب التوجيه إلى `/auth/admin-login`.
- [ ] سجل دخول كـ owner/cashier ثم logout:
  - يجب التوجيه إلى `/auth/login`.
- [ ] تحقق زر Cancel في صفحة logout:
  - admin -> `/admin`
  - غير admin -> `/dashboard`

---

## 6) Rollback Concerns

التغييرات منخفضة المخاطر ويمكن rollback بسهولة عبر revert للملفات الأربعة الأساسية.

نقاط الانتباه عند rollback:
- إذا تمت إزالة `SANCTUM_TOKEN_EXPIRATION` من config والاعتماد على `null`، سترجع التوكنات لحالة non-expiring.
- إزالة login throttle ستعيد سطح الهجوم السابق.

---

## 7) Recommended Next Phase

**Phase 3 — Rep RBAC Hardening + Staging Verification**

الأولوية:
1. تضييق صلاحيات `sales_rep` على نطاق عمل واضح (owner scope enforcement).
2. إضافة اختبارات backend لسيناريوهات الرفض/القبول لمسارات rep/admin.
3. تشغيل smoke + role-based manual QA على staging الحقيقي.

---

## 8) Remaining Known Risks

- Baseline lint failures القديمة خارج نطاق المرحلة ما تزال تعيق green pipeline الكامل.
- لم يتم بعد تنفيذ full end-to-end auth validation على بيئة staging الحقيقية بجميع الأدوار.
