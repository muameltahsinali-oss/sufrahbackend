# Phase 4 Report — Staging Readiness Execution (Ops + QA)

> **تحديث 2026-06-14:** Smoke script **4/5** على `api.tawlah.rest` · يتطلب `STAGING_*` credentials للـ QA الكامل

تاريخ التنفيذ: 2026-05-12  
الوضع: **Phase 4 مكتمل (Execution Pack جاهز)**

---

## 1) Stabilization Summary

تم تجهيز حزمة تشغيل كاملة لمرحلة ما قبل الإطلاق التجريبي (Controlled Beta) تشمل:

1. مصفوفة QA متعددة الأدوار (Owner / Cashier / Platform Admin / Sales Rep).
2. بوابات Go / No-Go قابلة للقياس.
3. خطة rollout تدريجية آمنة.
4. خطة rollback واضحة مع triggers دقيقة.
5. قائمة تحقق تشغيلية لبيئة staging قبل قرار الإطلاق.

هذه المرحلة تركز على **الجاهزية التشغيلية والتنفيذ المنضبط** وليس إضافة Features.

---

## 2) Completed Tasks Checklist

- [x] إعداد مصفوفة QA تشغيلية شاملة للمسارات الحرجة.
- [x] صياغة Go/No-Go gates بمعايير قبول واضحة.
- [x] إعداد خطة Rollout تدريجية (Beta Cohorts).
- [x] إعداد خطة Rollback عملية مع شروط تفعيل.
- [x] توثيق متطلبات الأدلة (Evidence) قبل قرار Go النهائي.

---

## 3) Changed Files List

### Documentation
- `docs/PHASE4_STAGING_READINESS_EXECUTION_REPORT_AR.md`

---

## 4) Risk Assessment

## مخاطر تم تقليلها

1. **قرار إطلاق غير مبني على أدلة**
   - أصبح قرار Go/No-Go معتمدًا على معايير كمية واضحة.

2. **فوضى التشغيل أثناء الإطلاق**
   - تم تعريف تسلسل تشغيل واضح من Preflight -> QA -> Rollout -> Observe.

3. **تأخر الاستجابة للحوادث**
   - تم تحديد rollback triggers مسبقاً بدل القرارات العشوائية وقت الأزمة.

## مخاطر متبقية

1. **عدم تنفيذ الـ checklist فعليًا على staging**
   - التقرير يجهز التنفيذ، لكن نجاح المرحلة يعتمد على الالتزام العملي به.

2. **عدم اكتمال baseline lint عالميًا**
   - قد يبقى عائقًا لإشارات CI الخضراء الكاملة حتى تُغلق عناصره.

3. **محدودية الرصد الحالي**
   - في حال عدم اكتمال monitoring/alerts، زمن اكتشاف الأعطال قد يبقى أعلى من المطلوب.

---

## 5) Manual QA Checklist (Staging Execution)

## A) Preflight (قبل QA)
- [ ] تأكيد `https://tawlah.rest` يشير إلى build المتوقع.
- [ ] تأكيد `https://api.tawlah.rest` يعمل ويعيد health/check مناسب.
- [ ] تأكيد env vars الإنتاجية/المرحلية الحساسة (API base, Sanctum token expiration, Twilio, Gemini, Pusher).
- [ ] تأكيد migrations مطبقة ومطابقة للنسخة الحالية.
- [ ] تأكيد وجود backup حديث قبل أي تغييرات قاعدة بيانات إضافية.

## B) Auth & Role Flows
- [ ] Owner OTP login -> `/dashboard` (أو next صالح) بدون أخطاء.
- [ ] Cashier OTP login -> `/dashboard/orders` مباشرة.
- [ ] Platform admin login -> `/auth/admin-login` -> `/admin`.
- [ ] Logout consistency:
  - [ ] admin -> `/auth/admin-login`
  - [ ] non-admin -> `/auth/login`

## C) Sales Rep RBAC
- [ ] Rep A يستطيع تنفيذ العمليات على Owners التابعين له.
- [ ] Rep A يُرفض (`403`) عند استهداف Owner تابع لـ Rep B.
- [ ] لا تُنشأ records جانبية في حالات الرفض (DB integrity check).
- [ ] `/api/rep/activity` يعكس الأحداث المتوقعة فقط.

## D) Core Product Journeys
- [ ] Owner create/update menu.
- [ ] Public menu by slug يعمل.
- [ ] Guest order placement يعمل مع idempotency.
- [ ] Staff management (create cashier + menu assignment) يعمل.
- [ ] Admin critical pages/loaders تعمل بدون forbidden غير متوقع.

## E) Security & Operational Signals
- [ ] Login throttling يعمل (429 عند الإسراف).
- [ ] OTP throttles تعمل كما هو متوقع.
- [ ] لا 5xx متكررة في API logs أثناء smoke run.
- [ ] لا JS runtime crashes حرجة في frontend.

---

## 6) Go / No-Go Gates (Release Decision)

## Gate G1 — Functional Integrity
- Pass criteria:
  - 100% من مسارات الأدوار الحرجة (B + C + D أعلاه) = Pass.
- No-Go triggers:
  - أي فشل في auth role routing.
  - أي regression في create order / menu publish.

## Gate G2 — Security Baseline
- Pass criteria:
  - login throttle مثبت عمليًا.
  - rep scope enforcement مثبت عمليًا.
  - لا bypass ظاهر في role protections.
- No-Go triggers:
  - أي escalation path أو cross-tenant write.

## Gate G3 — Operational Health
- Pass criteria:
  - لا spike 5xx مستمر.
  - لا memory/latency degradation شديد أثناء smoke run.
- No-Go triggers:
  - error rate عالي أو instability متكرر.

## Gate G4 — Deployment Safety
- Pass criteria:
  - rollback path validated ومجرب.
  - backup حديث متوفر.
- No-Go triggers:
  - rollback غير مجرب أو backup غير متاح.

---

## 7) Controlled Beta Rollout Plan

## Wave 0 (Internal)
- نطاق محدود: فريق داخلي + حسابات اختبار.
- مدة: 24 ساعة.
- الهدف: تأكيد health + auth + critical flows.

## Wave 1 (Trusted Pilot)
- نطاق: 3-5 عملاء موثوقين.
- مدة: 48 ساعة.
- مراقبة لصيقة على auth/order/admin events.

## Wave 2 (Controlled Beta)
- نطاق: نسبة صغيرة من المستخدمين الفعليين.
- شرط الدخول: اجتياز G1..G4 بدون blockers.

## Rollout Rule
- التوسع من Wave إلى التالي يتم فقط بعد توقيع Go من QA + Backend + Frontend + Ops.

---

## 8) Rollback Concerns and Triggers

## Rollback Triggers (فوري)
- زيادة متواصلة في 5xx أو failures في auth.
- اكتشاف bypass بصلاحيات الأدوار.
- فشل حرج في checkout/orders.
- تعطل admin operational visibility.

## Rollback Levels
- **L1 (Frontend rollback):** الرجوع لآخر deployment مستقر على Vercel.
- **L2 (Backend rollback):** الرجوع لآخر إصدار API مستقر على Hostinger.
- **L3 (Data protection):** تفعيل خطة استرجاع backup إذا ظهر خلل بيانات.

## Rollback Checklist
- [ ] تحديد trigger ونطاق التأثير.
- [ ] إيقاف التوسع في rollout فوراً.
- [ ] تنفيذ rollback للمكون المتأثر (frontend/backend).
- [ ] smoke test سريع بعد rollback.
- [ ] توثيق incident + RCA مختصر.

---

## 9) Recommended Next Phase

**Phase 5 — Controlled Beta Launch Execution**

التركيز:
1. تنفيذ فعلي لـ Wave 0 ثم Wave 1 وفق gates.
2. قياس KPIs الاستقرار (Auth success rate, Order success rate, API error rate).
3. تثبيت Runbook incident response بالزمن الحقيقي.

---

## 10) Remaining Known Risks

- نجاح هذه المرحلة مرتبط بالالتزام التشغيلي الفعلي، وليس التوثيق فقط.
- ما زال مطلوب إغلاق lint baseline العام للوصول CI green شامل.
- يلزم توثيق أدلة تنفيذ staging (screenshots/logs/results) قبل إعلان Go النهائي.
