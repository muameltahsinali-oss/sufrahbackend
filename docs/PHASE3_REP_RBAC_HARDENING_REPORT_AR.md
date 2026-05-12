# Phase 3 Report — Rep RBAC Hardening + Staging Verification Plan

تاريخ التنفيذ: 2026-05-12  
الوضع: **Phase 3 مكتمل**

---

## 1) Stabilization Summary

تم تنفيذ تشديد صلاحيات المندوب (`sales_rep`) بشكل محافظ وبدون تغيير معماري كبير.

التحسين الرئيسي:
- منع المندوب من تفعيل اشتراك أو إصدار خصم لمالك خارج نطاقه.
- نطاق المندوب صار يعتمد على `users.created_by_rep_id`.

الهدف المحقق:
- تقليل مخاطر privilege abuse عبر `owner_user_id` عشوائي.
- إبقاء API contract الحالي قدر الإمكان مع رسائل رفض واضحة.

---

## 2) Completed Tasks Checklist

- [x] فرض scope check في `activateSubscription`.
- [x] فرض scope check في `issueDiscountCode`.
- [x] إضافة اختبارات Feature جديدة لمسارات النطاق (داخل/خارج scope).
- [x] تشغيل تحقق syntax + اختبارات Regression مستهدفة.
- [x] إصدار تقرير المرحلة.

---

## 3) Changed Files List

### Backend
- `backend/app/Http/Controllers/Api/Rep/SalesRepController.php`
- `backend/tests/Feature/SalesRepScopeTest.php`

### Documentation
- `docs/PHASE3_REP_RBAC_HARDENING_REPORT_AR.md`

---

## 4) Risk Assessment

## مخاطر تم تخفيفها

1. **Cross-tenant sales actions**
   - قبل التعديل: المندوب كان يقدر يستهدف أي `owner_user_id` (إذا role=owner).
   - بعد التعديل: فقط Owners المرتبطين بنفس `created_by_rep_id`.

2. **Privilege drift**
   - تم تثبيت policy على مستوى controller في المسارات الحساسة:
     - `POST /api/rep/subscriptions/activate`
     - `POST /api/rep/discount-codes`

## مخاطر متبقية

1. **Legacy owners بدون `created_by_rep_id`**
   - سيتم رفض عمليات rep عليهم حسب السياسة الجديدة.
   - هذا مقصود أمنيًا لكنه يحتاج alignment تشغيلي مع فريق المبيعات.

2. **Scope model محدود**
   - الاعتماد الحالي على `created_by_rep_id` فقط.
   - إذا بالمستقبل مطلوب territory/transfer بين reps، يحتاج نموذج صلاحيات أوسع.

---

## 5) Manual QA Checklist (Staging)

## Setup
- [ ] أنشئ `sales_rep` A و`sales_rep` B.
- [ ] أنشئ `owner` مربوط بـ A (`created_by_rep_id = A`).
- [ ] أنشئ `owner` مربوط بـ B (`created_by_rep_id = B`).
- [ ] أنشئ plan فعال.

## Positive path
- [ ] سجّل دخول rep A.
- [ ] نفّذ `POST /api/rep/subscriptions/activate` على owner A -> يجب `200`.
- [ ] نفّذ `POST /api/rep/discount-codes` على owner A -> يجب `201`.

## Negative path
- [ ] بنفس توكن rep A، نفّذ endpointين أعلاه على owner B -> يجب `403`.
- [ ] تأكد عدم إنشاء/تعديل records بالـ DB للحالات المرفوضة.

## Audit checks
- [ ] تأكد أن `sales_rep_audits` يسجل العمليات الناجحة فقط.
- [ ] راجع `/api/rep/activity` لعرض الأحداث الخاصة بنفس rep.

---

## 6) Rollback Concerns

- rollback سهل نسبيًا لأنه محصور في:
  - شرطي scope داخل `SalesRepController`
  - ملف اختبار جديد

في حال rollback:
- سيعود سلوك السماح باستهداف أي owner (وهو أقل أمانًا).
- يفضّل عدم rollback إلا مع بديل policy واضح.

---

## 7) Recommended Next Phase

**Phase 4 — Staging Readiness Execution (Ops + QA)**

الخطوات المقترحة:
1. تشغيل سيناريو QA الكامل متعدد الأدوار على staging الحقيقي (`tawlah.rest` + `api.tawlah.rest`).
2. ربط نتائج QA بـ Go/No-Go checklist.
3. معالجة lint baseline المتبقي للوصول إلى CI green شامل.
4. توثيق runbook للإطلاق التجريبي المسيطر عليه (beta cohorts + rollback trigger).

---

## 8) Remaining Known Risks

- لا يزال مطلوب full staging run يدوي/شبه آلي عبر جميع الأدوار.
- baseline lint العالمي خارج نطاق هذه المرحلة ما يزال غير نظيف.
- policy الحالية لا تغطي حالات إعادة إسناد owner لمندوب مختلف (future requirement).
