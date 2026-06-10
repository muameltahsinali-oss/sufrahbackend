# AlQaseh Implementation — Final Report

**Product:** Tawlah / Sufrah  
**Date:** 2026-06-10  
**Scope:** Phases 1–6 complete (database → billing engine → webhook → admin → owner UI → mall UI)

---

## 1. Executive Summary

AlQaseh online billing has been integrated as an **additional channel** on top of the existing `plans` / `subscriptions` / `payments` system. No parallel billing tables were created.

**Implemented:**

- Extended `payments` + `subscriptions` (Phase 1)
- `PaymentStatus` enum — single source of truth for payment states
- `BillingService`, `PaymentGatewayService`, `AlQasehClient`
- Checkout API + webhook handler with idempotency
- Admin payment filters + revenue compatibility
- Owner `/dashboard/billing` checkout + polling
- Mall `/mall-dashboard/billing` (shared `BillingWorkspace` component)
- Feature flag `BILLING_GATEWAY_ENABLED` (default `false`)

**Preserved unchanged:**

- Admin / Sales Manager / Sales Rep manual activation
- CRM flows, mall platform, restaurant isolation

**Test result:** 90 tests, 301 assertions, 0 failures.

---

## 2. Files Changed

### Database (Phase 1 — prior commit)

| File | Change |
|------|--------|
| `backend/database/migrations/2026_06_10_100000_extend_payments_for_gateway_billing.php` | Gateway columns on `payments` |
| `backend/database/migrations/2026_06_10_100100_extend_subscriptions_for_gateway_billing.php` | `activation_source`, `last_payment_id` |
| `backend/app/Models/Payment.php` | Fillable, casts, `plan()` |
| `backend/app/Models/Subscription.php` | Fillable, `lastPayment()` |
| `backend/tests/Unit/GatewayBillingSchemaTest.php` | Schema validation |

### Backend (Phases 2–4)

| File | Change |
|------|--------|
| `backend/app/Support/PaymentStatus.php` | **New** — centralized status enum |
| `backend/app/Support/ActivationSource.php` | **New** |
| `backend/app/Support/GatewayPaymentStatus.php` | **New** — AlQaseh mirror statuses |
| `backend/app/Support/BillingAmount.php` | **New** — IQD conversion |
| `backend/config/billing.php` | **New** — feature flag + AlQaseh config |
| `backend/app/Services/Billing/BillingService.php` | **New** |
| `backend/app/Services/Billing/PaymentGatewayService.php` | **New** |
| `backend/app/Services/Billing/AlQasehClient.php` | **New** |
| `backend/app/Services/Billing/AlQasehWebhookVerifier.php` | **New** |
| `backend/app/Http/Controllers/Api/Billing/BillingCheckoutController.php` | **New** |
| `backend/app/Http/Controllers/Api/Billing/AlQasehWebhookController.php` | **New** |
| `backend/app/Http/Middleware/EnsureBillingGatewayEnabled.php` | **New** |
| `backend/routes/api.php` | Billing + webhook routes |
| `backend/bootstrap/app.php` | `billing.gateway` middleware alias |
| `backend/app/Http/Controllers/Api/Admin/AdminPaymentController.php` | Filters, gateway payload, manual guard |
| `backend/app/Http/Controllers/Api/Admin/AdminStatsController.php` | `PaymentStatus` enum usage |
| `backend/.env.example` | Billing env vars |
| `backend/phpunit.xml` | Test billing env defaults |

### Frontend (Phases 5–6)

| File | Change |
|------|--------|
| `features/billing/billing.api.js` | **New** |
| `components/billing/BillingWorkspace.jsx` | **New** — shared owner/mall billing |
| `app/dashboard/billing/page.jsx` | Checkout + poll flow |
| `app/mall-dashboard/billing/page.jsx` | **New** |
| `app/mall-dashboard/layout.jsx` | Billing nav link |
| `app/admin/subscriptions/payments/page.jsx` | Pending/refunded filters, gateway columns |
| `lib/i18n/dictionaries.js` | Billing + admin i18n keys |

### Tests

| File | Coverage |
|------|----------|
| `backend/tests/Concerns/InteractsWithAlQasehWebhook.php` | Webhook signing helper |
| `backend/tests/Feature/Billing/BillingCheckoutTest.php` | Checkout scenarios |
| `backend/tests/Feature/Billing/AlQasehWebhookTest.php` | Webhook security + idempotency |
| `backend/tests/Feature/Billing/BillingSubscriptionTest.php` | Manual + mixed activation |
| `backend/tests/Feature/Billing/MallBillingTest.php` | Mall + restaurant isolation |

---

## 3. APIs Added

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| `GET` | `/billing/plans` | `auth:sanctum` | List purchasable plans for role |
| `POST` | `/billing/checkout` | `auth:sanctum` + `billing.gateway` | Create pending payment + AlQaseh context |
| `GET` | `/billing/checkout/{paymentId}` | `auth:sanctum` + `billing.gateway` | Poll payment status (no activation) |
| `POST` | `/webhooks/alqaseh` | `p_sign` MAC | Authoritative payment confirmation |

### POST `/billing/checkout`

**Request:**

```json
{ "plan_id": 2 }
```

**Response (201):**

```json
{
  "ok": true,
  "data": {
    "payment_id": 42,
    "pay_url": "https://pay-test.alqaseh.com/pay/{token}",
    "status": "pending",
    "gateway_status": "prepared"
  }
}
```

### GET `/billing/checkout/{paymentId}`

**Response:**

```json
{
  "ok": true,
  "data": {
    "id": 42,
    "status": "succeeded",
    "gateway_status": "succeeded",
    "billing_applied": true,
    "is_terminal": true,
    "subscription_id": 7
  }
}
```

### POST `/webhooks/alqaseh`

AlQaseh server-to-server payload with `p_sign`, `payment_status`, `order_id`, `amount`, `currency`.

---

## 4. Billing Lifecycle

```mermaid
sequenceDiagram
    participant User as Owner / Mall Owner
    participant FE as Next.js Billing UI
    participant API as Laravel Billing API
    participant AQ as AlQaseh
    participant WH as Webhook Handler

    User->>FE: Select plan → Pay now
    FE->>API: POST /billing/checkout
    API->>API: payments row status=pending source=gateway
    API->>AQ: POST /egw/payments/create
    AQ-->>API: payment_id + token
    API-->>FE: pay_url
    FE->>AQ: Redirect to hosted pay page
    User->>AQ: Complete payment
    AQ->>WH: POST /webhooks/alqaseh (p_sign)
    WH->>WH: Verify signature + amount
    WH->>API: BillingService.applyPaidPeriod()
    API->>API: subscriptions.updateOrCreate + billing_applied_at
    AQ->>FE: Redirect ?payment_id=
    FE->>API: GET /billing/checkout/{id} (poll)
    FE->>API: GET /auth/me
    FE->>User: Plan updated (server truth)
```

**Rule enforced:** Redirect never activates. Only webhook (or idempotent re-processing) calls `BillingService`.

---

## 5. Security Review

| Control | Implementation |
|---------|----------------|
| Signature validation | `AlQasehWebhookVerifier` — HMAC-SHA256 on canonical fields via `p_sign` |
| Replay protection | `billing_applied_at` + early return HTTP 200 on duplicate success |
| Idempotency | `gateway_payment_id` unique; `billing_applied_at` guard in `BillingService` |
| Amount validation | `PaymentGatewayService::validateAmount()` on succeeded webhooks |
| Unknown orders | 404, no side effects |
| Manual payment forgery | Admin `store` rejects gateway fields |
| Feature flag | `BILLING_GATEWAY_ENABLED=false` → checkout 503, webhook 503 |
| Role gating | `owner` / `mall_owner` only; `cashier` blocked |

**Production note:** Confirm exact `p_sign` algorithm with AlQaseh support before live credentials. Current implementation uses documented canonical field order; update `AlQasehWebhookVerifier` if vendor specifies a different v2 algorithm.

---

## 6. CRM Compatibility

| Flow | Status |
|------|--------|
| Admin `POST /admin/subscriptions` | ✅ Unchanged |
| Sales Manager `POST /sales/subscriptions/activate` | ✅ Unchanged |
| Sales Rep `POST /rep/subscriptions/activate` | ✅ Unchanged — `BillingSubscriptionTest` |
| Lead convert + mall creation | ✅ Unchanged |
| `sales_rep_audits` | ✅ Unchanged |

Gateway activations set `activation_source=gateway`; manual remains `manual`; both → `mixed`.

---

## 7. Mall Compatibility

| Requirement | Status |
|-------------|--------|
| Mall plans checkout (`mall_basic`, `mall_pro`, `mall_enterprise`) | ✅ |
| Mall owner subscription via webhook | ✅ `MallBillingTest` |
| Mall dashboard gated by subscription | ✅ `EnsureMallAccess` |
| Restaurant owner unaffected by mall expiry | ✅ `MallBillingTest::test_mall_owner_expiry_does_not_disable_restaurant_owner` |

---

## 8. Backward Compatibility

| Legacy flow | Tested |
|-------------|--------|
| Admin client create + activate | ✅ `ClientCreationFlowTest` |
| Rep subscription activate | ✅ `SalesRepScopeTest` |
| Sales manager activate | ✅ `SalesManagerWorkspaceTest` |
| Auth `/me` plan payload | ✅ `AuthMePlanPayloadTest` |
| Mall platform (non-billing) | ✅ `MallPlatformTest` |
| Gateway disabled = today behavior | ✅ `BillingCheckoutTest::test_checkout_disabled_when_feature_flag_off` |

With `BILLING_GATEWAY_ENABLED=false` (default), checkout returns 503; manual paths unchanged.

---

## 9. Test Results

```
php artisan test
Tests:    90 passed (301 assertions)
Duration: ~4.5s
Failures: 0
```

**New billing tests:** 18 cases across checkout, webhook, subscription, mall.

---

## 10. Production Readiness Score

| Area | Score | Notes |
|------|-------|-------|
| Architecture | 9/10 | Single billing domain; no duplicate tables |
| Security | 7/10 | Strong idempotency; `p_sign` v2 algorithm needs vendor confirmation |
| Billing | 8/10 | Full lifecycle; IQD converter in place |
| CRM | 10/10 | Zero regression on manual paths |
| Mall Platform | 9/10 | Shared engine; isolation tested |
| UX | 8/10 | Poll after redirect; no optimistic entitlements |
| Reliability | 8/10 | Webhook idempotency; reconcile helper available |

**Overall: 8.4 / 10**

### Go / No-Go

| Environment | Recommendation |
|-------------|----------------|
| **Sandbox** | ✅ **GO** — enable `BILLING_GATEWAY_ENABLED=true`, run `ALQASEH_SANDBOX_TEST_PLAN.md` E2E |
| **Production** | ⚠️ **CONDITIONAL GO** — after sandbox E2E, confirmed `p_sign` algorithm, and production credentials |

---

## Configuration

```env
BILLING_GATEWAY_ENABLED=false   # set true to enable online billing
ALQASEH_API_BASE_URL=https://api-test.alqaseh.com/v1
ALQASEH_PAY_BASE_URL=https://pay-test.alqaseh.com
ALQASEH_CLIENT_ID=
ALQASEH_CLIENT_SECRET=
ALQASEH_WEBHOOK_SECRET=
BILLING_REDIRECT_URL=https://tawlah.rest/dashboard/billing
BILLING_REDIRECT_URL_MALL=https://tawlah.rest/mall-dashboard/billing
```

---

## References

- [PHASE_1_COMPLETION_REPORT.md](./PHASE_1_COMPLETION_REPORT.md)
- [ALQASEH_INTEGRATION_ARCHITECTURE.md](./ALQASEH_INTEGRATION_ARCHITECTURE.md)
- [BILLING_IMPLEMENTATION_IMPACT_AUDIT.md](./BILLING_IMPLEMENTATION_IMPACT_AUDIT.md)

---

*Implementation complete. Enable feature flag and execute sandbox test plan before production rollout.*
