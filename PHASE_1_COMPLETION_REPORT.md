# Phase 1 Completion Report — Database Extensions

**Product:** Tawlah / Sufrah  
**Date:** 2026-06-10  
**Phase:** 1 of 6 — Database & Models only  
**Status:** ✅ Complete

---

## Scope Delivered

Phase 1 extended the existing billing schema per:

- [ALQASEH_DATABASE_MINIMIZATION_AUDIT.md](./ALQASEH_DATABASE_MINIMIZATION_AUDIT.md)
- [BILLING_IMPLEMENTATION_IMPACT_AUDIT.md](./BILLING_IMPLEMENTATION_IMPACT_AUDIT.md)

**In scope:** migrations, model updates, schema validation test  
**Out of scope (deferred):** checkout, gateway calls, webhooks, frontend, `BILLING_GATEWAY_ENABLED`

---

## Migrations Created

### 1. `2026_06_10_100000_extend_payments_for_gateway_billing.php`

**Table:** `payments`

| Column | Type | Nullable | Purpose |
|--------|------|----------|---------|
| `plan_id` | FK → `plans` | Yes | Plan being purchased at checkout |
| `gateway` | string(32) | Yes | Provider identifier (e.g. `alqaseh`) |
| `gateway_payment_id` | string(128) | Yes | AlQaseh `payment_id` |
| `gateway_order_id` | string(250) | Yes | Merchant `order_id` |
| `gateway_token` | text | Yes | Hosted pay page token |
| `gateway_status` | string(32) | Yes | AlQaseh native status mirror |
| `gateway_metadata` | json | Yes | RRN, approval, webhook audit log |
| `billing_applied_at` | timestamp | Yes | Subscription idempotency guard |
| `expires_at` | timestamp | Yes | Checkout token expiry |

**Indexes added:**

| Index | Columns | Purpose |
|-------|---------|---------|
| UNIQUE | `gateway_payment_id` | Webhook idempotency |
| UNIQUE | `gateway_order_id` | Checkout lookup |
| INDEX | `user_id`, `status`, `source` | Admin filters / owner history |
| INDEX | `gateway_status` | Reconciliation queries |

### 2. `2026_06_10_100100_extend_subscriptions_for_gateway_billing.php`

**Table:** `subscriptions`

| Column | Type | Nullable | Purpose |
|--------|------|----------|---------|
| `activation_source` | string(24) | Yes | `manual` \| `gateway` \| `mixed` |
| `last_payment_id` | FK → `payments` | Yes | Latest paid period link |

**Not added (per architecture):**

- `gateway_subscription_id` — AlQaseh has no recurring subscription object
- `payment_contexts`, `payment_intents`, `checkout_sessions`, `webhook_events` — eliminated per minimization audit

---

## Models Updated

### `App\Models\Payment`

**Fillable added:**

- `plan_id`, `gateway`, `gateway_payment_id`, `gateway_order_id`, `gateway_token`, `gateway_status`, `gateway_metadata`, `billing_applied_at`, `expires_at`

**Casts added:**

- `billing_applied_at` → `datetime`
- `expires_at` → `datetime`
- `gateway_metadata` → `array`

**Relationship added:**

- `plan()` → `BelongsTo<Plan>`

Existing relationships unchanged: `user()`, `subscription()`, `recordedBy()`.

### `App\Models\Subscription`

**Fillable added:**

- `activation_source`, `last_payment_id`

**Relationship added:**

- `lastPayment()` → `BelongsTo<Payment>`

Existing relationships unchanged: `user()`, `plan()`, `payments()`.

### `App\Models\Plan`

No changes — `metadata` json already supports `product_type` per minimization audit.

---

## Tables Not Modified

| Table | Reason |
|-------|--------|
| `plans` | Use existing `metadata` for gateway config |
| `users` | Entitlements via `subscriptions` unchanged |
| `sales_rep_audits` | CRM audit separate from billing |
| `mall_menu` | Restaurant-in-mall listing control separate from mall SaaS |

---

## Validation Results

### Migration

```
php artisan migrate --force
```

| Migration | Result |
|-----------|--------|
| `2026_06_10_100000_extend_payments_for_gateway_billing` | ✅ DONE |
| `2026_06_10_100100_extend_subscriptions_for_gateway_billing` | ✅ DONE |

### Test Suite

```
php artisan test
```

| Result | Count |
|--------|-------|
| **PASS** | 72 tests, 261 assertions |
| **FAIL** | 0 |

### New Schema Test

`tests/Unit/GatewayBillingSchemaTest.php`

- ✅ `payments` has all 9 gateway columns
- ✅ `subscriptions` has `activation_source` and `last_payment_id`

### Regression (manual activation paths)

| Test | Result |
|------|--------|
| `ClientCreationFlowTest` — admin + rep activation | ✅ |
| `SalesRepScopeTest` — rep activate subscription | ✅ |
| `SalesManagerWorkspaceTest` — manager activation | ✅ |
| `AuthMePlanPayloadTest` — `/auth/me` plan payload | ✅ |
| `MallPlatformTest` — mall dashboard | ✅ |

No behavioral change — nullable columns only; existing rows unaffected.

---

## Backward Compatibility

| Concern | Status |
|---------|--------|
| Manual admin payments (`source=manual`, `status=succeeded`) | ✅ Unchanged |
| Admin/Sales/Rep subscription activation | ✅ Unchanged |
| Existing `payments` rows | ✅ All new columns NULL |
| Existing `subscriptions` rows | ✅ `activation_source` NULL until first gateway payment |
| Mall vs restaurant subscription isolation | ✅ No schema coupling introduced |

---

## Phase 2 Readiness

Schema is ready for:

1. `BillingService` — `applyPaidPeriod()`, reuse `Subscription::updateOrCreate`
2. `PaymentGatewayService` — create `payments` row with `status=pending`, `source=gateway`
3. `AlQasehClient` — populate `gateway_*` columns
4. `BillingCheckoutController` — `POST /billing/checkout`, `GET /billing/checkout/{id}`

**Prerequisite before Phase 2:** team approval to proceed (per master prompt gate).

---

## Files Changed

```
backend/database/migrations/2026_06_10_100000_extend_payments_for_gateway_billing.php  (new)
backend/database/migrations/2026_06_10_100100_extend_subscriptions_for_gateway_billing.php  (new)
backend/app/Models/Payment.php  (updated)
backend/app/Models/Subscription.php  (updated)
backend/tests/Unit/GatewayBillingSchemaTest.php  (new)
```

---

*Phase 1 complete. Do not proceed to Phase 2 without explicit approval.*
