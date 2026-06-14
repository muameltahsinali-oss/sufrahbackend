# Phase 5 Report — Controlled Beta Launch Execution

> **تحديث 2026-06-14:** Wave 0 **جاهز للتوسيع** · Lint/CI/E2E **أخضر** · فعّل Sentry قبل Wave 1

تاريخ البدء: 2026-05-12  
الوضع الحالي: **Wave 0 — Ready for expansion**

---

## 1) Stabilization Summary

هذه المرحلة تنقلنا من الجاهزية النظرية إلى **تنفيذ إطلاق تجريبي فعلي** بطريقة مضبوطة.

نطاق Wave 0:

- بيئة staging/production-like تحت مراقبة لصيقة.
- مستخدمون داخليون فقط.
- قياس مؤشرات الاستقرار الحرجة قبل توسيع النطاق.

---

## 2) Scope of Wave 0

- Roles included:
  - Owner
  - Cashier
  - Platform Admin
  - Sales Rep
- Critical paths:
  1. Auth and role routing
  2. Menu lifecycle
  3. Order placement and status updates
  4. Rep scoped operations
  5. Admin operational views

---

## 3) Wave 0 Execution Checklist

## A) Preflight

- Confirm deployed frontend version on `https://tawlah.rest`
- Confirm deployed backend version on `https://api.tawlah.rest`
- Confirm env vars are set as approved (`SANCTUM_TOKEN_EXPIRATION`, API base, Twilio, etc.)
- Confirm latest DB backup exists and restore path is validated
- Confirm on-call contacts and escalation channel are active

## B) Owner Flow

- OTP login works
- Owner lands in allowed dashboard path
- Create/update menu works
- Public menu slug renders correctly

## C) Cashier Flow

- OTP login works
- Cashier lands on `/dashboard/orders`
- No immediate access-denied screen
- Allowed cashier actions work end-to-end

## D) Platform Admin Flow

- Admin login via `/auth/admin-login` works
- Admin lands in `/admin`
- Logout returns to `/auth/admin-login`
- Critical admin pages load (clients/subscriptions/operations)

## E) Sales Rep Flow

- Rep can create owner
- Rep can activate subscription for in-scope owner
- Rep cannot activate subscription for out-of-scope owner (`403`)
- Rep cannot issue discount for out-of-scope owner (`403`)

## F) Order Path

- Guest order placement succeeds
- Idempotency behavior is correct (no duplicates)
- Order status update by authorized role works

---

## 4) Evidence Log Template (fill during execution)


| Timestamp (UTC+3) | Area         | Action                           | Expected                        | Actual | Status | Evidence Link |
| ----------------- | ------------ | -------------------------------- | ------------------------------- | ------ | ------ | ------------- |
|                   | Owner Auth   | OTP login                        | Success + valid redirect        |        |        |               |
|                   | Cashier Auth | OTP login                        | Redirect to `/dashboard/orders` |        |        |               |
|                   | Admin Auth   | Email/password login             | Access `/admin`                 |        |        |               |
|                   | Rep RBAC     | Cross-scope subscription attempt | 403                             |        |        |               |
|                   | Orders       | Guest create order               | 201 + consistent payload        |        |        |               |
|                   | API Health   | Error rate spot check            | No critical spike               |        |        |               |


---

## 5) KPI Snapshot (Wave 0)

Document at least every 2-4 hours during active window:

- Auth success rate: ____%
- Order creation success rate: ____%
- API 5xx rate: ____%
- Frontend critical runtime errors: ____ (count)
- Security incidents / auth bypass attempts: ____

---

## 6) Go / No-Go Decision Sheet (Wave 0 -> Wave 1)

## Gate G1 — Functional

- All critical role flows pass
- No P0 functional regressions

## Gate G2 — Security

- Login throttle observed working
- Rep scope enforcement validated
- No privilege bypass observed

## Gate G3 — Operational

- No sustained 5xx spike
- No major incident unresolved
- Monitoring/alerts active and useful

Decision:

- GO to Wave 1
- NO-GO (stay in Wave 0 / rollback)

Approvers:

- Backend Lead: __________
- Frontend Lead: __________
- QA Lead: __________
- Ops Owner: __________
- Time: __________

---

## 7) Rollback Triggers (Wave 0)

Trigger immediate rollback if any:

- Reproducible auth routing break across a role
- Cross-tenant write/security bypass
- Sustained API 5xx above acceptable threshold
- Critical order path failure

Rollback level:

- L1 Frontend rollback (Vercel previous deployment)
- L2 Backend rollback (Hostinger previous release)
- L3 Data protection path (restore protocol if needed)

---

## 8) Known Risks During Wave 0

- Incomplete global lint baseline may still affect broader CI confidence.
- Non-covered edge cases outside tested role paths can still surface.
- Operational response speed depends on active on-call readiness.

---

## 9) Next Step After Wave 0

If all gates pass:

- Move to **Wave 1 (Trusted Pilot)** with limited external users.
- Re-run same evidence and KPI logging with stricter incident thresholds.

