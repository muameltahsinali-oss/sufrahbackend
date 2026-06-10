# AlQaseh Database Minimization Audit

**Product:** Tawlah / Safrah  
**Date:** 2026-06-10  
**Scope:** Minimize migrations before AlQaseh implementation  
**Method:** Scan of `backend/database/migrations/`, Eloquent models, and billing controllers

**Rules applied:** No code written. No migrations created. Reuse existing Tawlah billing tables wherever safe.

---

## Executive Summary

Tawlah **already has** a complete manual billing schema: `plans`, `subscriptions`, and `payments`. AlQaseh integration should **extend these tables**, not introduce a parallel billing system.

| Prior architecture proposal | Minimized recommendation |
|----------------------------|--------------------------|
| New `payment_contexts` table | **Eliminated** — extend `payments` |
| New `webhook_events` table | **Eliminated for MVI** — idempotency on `payments` + JSON audit; optional receipts table only if compliance requires |
| New `plans.product_type` column | **Eliminated** — use existing `plans.metadata` + `PlanTiers::isMallPlan()` |
| New `gateway_subscription_id` | **Eliminated** — AlQaseh has no recurring API |

**Net new tables required for MVI: 0**  
**Recommended migrations: 2** (extend `payments`, extend `subscriptions`)

---

## 1. Existing Schema Inventory

### 1.1 Billing core (implemented)

**Migration:** `2026_05_02_100100_create_plans_subscriptions_payments_tables.php`

#### `plans`

| Column | Type | Notes |
|--------|------|-------|
| `id` | PK | |
| `name`, `slug` | string | `slug` unique; mall slugs `mall_basic`, `mall_pro`, `mall_enterprise` seeded |
| `price_cents` | unsigned int | Pro seeded as `2_500_000`; mall tiers higher — **not** AlQaseh float IQD (see §6) |
| `currency` | string(8) | Default was `SAR`; mall seeds use `IQD` |
| `interval` | string(16) | `monthly` / `yearly` |
| `is_active` | boolean | |
| `metadata` | json nullable | **Reusable for gateway config** |
| `timestamps` | | |

**Model:** `App\Models\Plan`  
**Controller:** `AdminPlanController`  
**Mall discrimination:** `App\Support\PlanTiers::isMallPlan()` (slug contains `mall`) — already used in `AdminSubscriptionController` and rep activation.

#### `subscriptions`

| Column | Type | Notes |
|--------|------|-------|
| `id` | PK | |
| `user_id` | FK unique | **One subscription per user** (owner or mall_owner) |
| `plan_id` | FK | |
| `status` | string(24) | `active`, `past_due`, `canceled`, `trialing` |
| `current_period_start`, `current_period_end` | timestamp nullable | Period management already here |
| `cancel_at_period_end` | boolean | |
| `timestamps` | | |

**Model:** `App\Models\Subscription`  
**Controllers:** `AdminSubscriptionController`, `SalesRepController::activateSubscription`, `SalesManagerController::activateSubscription`  
**Activation:** `updateOrCreate(['user_id' => ...])` — same path manual and (future) gateway should use.

#### `payments`

| Column | Type | Notes |
|--------|------|-------|
| `id` | PK | |
| `user_id` | FK | |
| `subscription_id` | FK nullable | Set after activation |
| `amount_cents` | unsigned int | |
| `currency` | string(8) | |
| `status` | string(24) | Default `succeeded`; admin allows `pending` |
| `source` | string(24) | Default `manual`; **`gateway` already in schema** |
| `recorded_by_user_id` | FK nullable | Manual admin recordings |
| `note` | text nullable | |
| `paid_at` | timestamp nullable | |
| `timestamps` | | |

**Model:** `App\Models\Payment`  
**Controller:** `AdminPaymentController` — today always creates `source: manual`.

**Key insight:** `payments` already supports `source: gateway` and `status: pending`. It can represent **in-flight checkout** and **settled ledger rows** in one table with added gateway columns and query scopes.

---

### 1.2 Billing-related models (no separate gateway layer)

| Model | Role |
|-------|------|
| `Plan` | Dynamic plan catalog |
| `Subscription` | Per-user SaaS entitlement period |
| `Payment` | Payment records (manual today) |
| `User::subscription()` | HasOne — billing attaches to user |
| `User::effectivePlan()` | Server-side tier gating (`free` / `pro`) |
| `PlanTiers` | Slug normalization, mall vs restaurant validation |

**No** `BillingService`, `PaymentService`, or `AlQasehClient` exists yet.

---

### 1.3 Audit / event tables (existing)

| Table | Purpose | Reusable for AlQaseh webhooks? |
|-------|---------|-------------------------------|
| `sales_rep_audits` | Rep actions (`subscription_activated`, etc.) | **No** — CRM actor/target semantics, no idempotency key |
| `menu_events` | Menu analytics (views, cart) | **No** — product analytics |
| `mall_events` | Mall activity | **No** |
| `order_idempotency_keys` | Guest order POST idempotency per `menu_id` | **No** — wrong domain; useful **pattern reference only** |
| `admin_audit_logs` | Documented in `docs/admin/ERD.md` | **Not migrated** — does not exist in DB |

**Conclusion:** There is **no** existing inbound webhook or platform audit table to reuse for AlQaseh. Minimization means **avoiding a new table** by anchoring idempotency on `payments`, not repurposing `sales_rep_audits`.

---

### 1.4 Adjacent but separate billing concepts

| Table / column | Domain | Do not merge with AlQaseh SaaS billing |
|----------------|--------|----------------------------------------|
| `orders` + `order_idempotency_keys` | Guest menu checkout | Separate payment flow |
| `mall_menu.subscription_ends_at` | Mall directory listing control | Not mall_owner SaaS subscription |
| `sales_rep_discount_codes` | Promotional discounts | Apply to `amount` before AlQaseh create, not a payment table |

---

## 2. Can `payment_contexts` Be Replaced?

### 2.1 What `payment_contexts` was meant to do

Track AlQaseh **pre-settlement** state:

- `order_id`, `alqaseh_payment_id`, `token` (pay URL)
- Status `prepared` → `succeeded` / `failed` / `expired`
- `plan_id` being purchased
- `billing_applied_at` idempotency guard

### 2.2 Mapping onto existing `payments`

| Payment Context field | `payments` extension |
|----------------------|---------------------|
| `user_id` | ✅ already exists |
| `plan_id` (purchase target) | ➕ **add column** `plan_id` FK nullable |
| `order_id` | ➕ `gateway_order_id` string unique |
| `alqaseh_payment_id` | ➕ `gateway_payment_id` string |
| `alqaseh_token` | ➕ `gateway_token` text nullable |
| AlQaseh `payment_status` | ➕ `gateway_status` string (prepared, succeeded, …) |
| Internal settlement status | ✅ use existing `status` (`pending` → `succeeded` / `failed`) |
| `source` | ✅ set `gateway` at checkout create |
| `amount_cents`, `currency` | ✅ already exist |
| `billing_applied_at` | ➕ timestamp nullable |
| RRN, approval, rc, webhook payload | ➕ `gateway_metadata` json nullable |
| `expires_at` | ➕ timestamp nullable |

### 2.3 Lifecycle on unified `payments` row

```mermaid
stateDiagram-v2
    [*] --> pending: Checkout created source=gateway gateway_status=prepared
    pending --> succeeded: Webhook succeeded billing_applied_at set
    pending --> failed: Webhook failed declined expired
    succeeded --> [*]: Ledger row complete
    failed --> [*]: No subscription change

    note right of pending
        Manual payments skip pending
        created directly as succeeded source=manual
    end note
```

### 2.4 Verdict: `payment_contexts`

| Verdict | **REDUNDANT — do not create** |
|---------|-------------------------------|
| Replace with | Extended `payments` table |
| Rationale | Schema already has `source`, `status: pending`; one payment domain avoids parallel systems |
| Admin UX | Default `GET /admin/payments` to `status=succeeded` OR `source=manual`; add filter for pending gateway checkouts |

---

## 3. Can `webhook_events` Be Replaced?

### 3.1 Requirements

- Idempotency on webhook retries
- Audit trail for debugging / compliance
- Link to billing record

### 3.2 Options evaluated

| Option | New tables | Pros | Cons |
|--------|------------|------|------|
| **A. `webhook_events` (original proposal)** | 1 | Clean audit, easy replay | Parallel system |
| **B. Extend `payments` only (MVI)** | 0 | Minimal | Audit lives in JSON; harder admin queries |
| **C. `sales_rep_audits`** | 0 | Exists | Wrong semantics; no gateway idempotency |
| **D. `admin_audit_logs` (planned)** | 1 new platform table | General purpose | Not built; scope creep for billing-only |
| **E. `gateway_webhook_receipts` (optional)** | 1 thin | Immutable log | Only if compliance needs append-only |

### 3.3 Recommended approach (minimized)

**MVI — no new webhook table:**

1. Unique partial index: `(gateway_payment_id)` WHERE `gateway_payment_id IS NOT NULL`
2. Idempotency guard: `payments.billing_applied_at IS NOT NULL` → skip subscription side effects
3. Secondary lookup: `gateway_order_id` unique index
4. Audit: append to `payments.gateway_metadata`:
   ```json
   {
     "webhooks": [
       { "received_at": "...", "payment_status": "...", "payload_hash": "...", "rrn": "..." }
     ],
     "last_webhook_at": "..."
   }
   ```
5. Invalid / orphan webhooks: log to Laravel channel; do not insert rows

**Production-hardening (optional, post-MVI):**

- Add `gateway_webhook_receipts` **only if** finance/compliance requires immutable webhook history independent of mutable `payments` rows.

### 3.4 Verdict: `webhook_events`

| Verdict | **REDUNDANT for MVI** |
|---------|----------------------|
| Replace with | `payments.gateway_metadata` + unique `gateway_payment_id` + `billing_applied_at` |
| Optional later | Thin `gateway_webhook_receipts` if audit requirements escalate |

---

## 4. Final Schema Recommendation

### 4.1 REQUIRED NEW TABLES

**None** for minimum viable AlQaseh integration.

---

### 4.2 EXTEND EXISTING TABLES

#### `payments` — single migration (AlQaseh checkout + ledger)

| Column | Type | Required | Purpose |
|--------|------|----------|---------|
| `plan_id` | FK `plans` nullable | **Yes** | Plan being purchased (before `subscription_id` exists) |
| `gateway` | string(32) nullable | **Yes** | e.g. `alqaseh` |
| `gateway_payment_id` | string(128) nullable | **Yes** | AlQaseh `payment_id`; **unique** when not null |
| `gateway_order_id` | string(250) nullable | **Yes** | Merchant `order_id` sent to AlQaseh; **unique** when not null |
| `gateway_token` | text nullable | **Yes** | Hosted pay page token (nullable after expiry) |
| `gateway_status` | string(32) nullable | **Yes** | AlQaseh native status: prepared, succeeded, failed, … |
| `gateway_metadata` | json nullable | **Yes** | rrn, approval, rc, p_sign audit, webhook append log |
| `billing_applied_at` | timestamp nullable | **Yes** | Subscription activation idempotency |
| `expires_at` | timestamp nullable | Recommended | Maps to `token_expiry_in_hour` |

**Indexes:**

```sql
UNIQUE (gateway_payment_id)  -- where not null
UNIQUE (gateway_order_id)    -- where not null
INDEX (user_id, status, source)
INDEX (gateway_status)       -- reconciliation cron
```

**Expand `status` usage (no schema change):**

| `payments.status` | Meaning |
|-------------------|---------|
| `pending` | Gateway checkout in flight |
| `succeeded` | Money captured + ledger complete |
| `failed` | Terminal failure |
| `canceled` | Revoked by merchant or user abandoned (optional) |

**Expand `source` (no schema change):**

| `payments.source` | Meaning |
|-------------------|---------|
| `manual` | Admin/sales recorded (unchanged) |
| `gateway` | AlQaseh (new usage) |

#### `subscriptions` — single migration

| Column | Type | Required | Purpose |
|--------|------|----------|---------|
| `activation_source` | string(24) nullable | **Yes** | `manual` \| `gateway` \| `mixed` |
| `last_payment_id` | FK `payments` nullable | Recommended | Link to latest paid period |

**Do not add:** `gateway_subscription_id` (AlQaseh has no recurring object).

#### `plans` — no migration required (use metadata)

Store in existing `metadata` json:

```json
{
  "product_type": "restaurant",
  "alqaseh_description": "Tawlah Pro Monthly",
  "display_amount_iqd": 25000
}
```

Mall plans: `"product_type": "mall"`.

**Optional** later: add `display_amount_iqd` only if `price_cents` ambiguity cannot be resolved in application code (see §6).

---

### 4.3 REDUNDANT TABLES (do not create)

| Proposed table | Verdict | Use instead |
|----------------|---------|-------------|
| `payment_contexts` | **Redundant** | Extended `payments` with `status=pending`, gateway columns |
| `payment_intents` | **Redundant** | Same as above (Stripe naming) |
| `webhook_events` | **Redundant (MVI)** | `payments.gateway_metadata` + `billing_applied_at` |
| `checkout_sessions` | **Redundant** | `payments.gateway_token` + `expires_at` |
| `invoices` | **Unnecessary** | Optional business feature; not AlQaseh-required |
| `gateway_customers` | **Unnecessary** | AlQaseh does not expose saved customer objects in v2 API |
| `billing_subscriptions` (parallel) | **Harmful** | Would duplicate `subscriptions` |
| Duplicate `plans` per gateway | **Harmful** | Same `plans` rows; amount conversion at API boundary |

---

## 5. How Tables Cooperate (Minimized Model)

```mermaid
erDiagram
    users ||--o| subscriptions : has
    users ||--o{ payments : has
    plans ||--o{ subscriptions : assigned
    plans ||--o{ payments : "checkout target"
    subscriptions ||--o{ payments : "settled against"

    payments {
        bigint id PK
        bigint user_id FK
        bigint plan_id FK "NEW checkout target"
        bigint subscription_id FK "set after success"
        string source "manual or gateway"
        string status "pending succeeded failed"
        string gateway_payment_id "NEW unique"
        string gateway_order_id "NEW unique"
        string gateway_status "NEW AlQaseh mirror"
        json gateway_metadata "NEW"
        timestamp billing_applied_at "NEW"
    }

    subscriptions {
        bigint id PK
        bigint user_id FK UK
        bigint plan_id FK
        string activation_source "NEW"
        bigint last_payment_id FK "NEW optional"
    }

    plans {
        bigint id PK
        string slug
        json metadata "product_type etc"
    }
```

### Gateway success flow (one write path)

1. `POST /billing/checkout` → insert `payments` (`pending`, `source=gateway`, `plan_id`, gateway fields)
2. Webhook `succeeded` → update same `payments` row → set `billing_applied_at`
3. `Subscription::updateOrCreate` (reuse existing controller logic)
4. Update `payments.subscription_id`, `status=succeeded`, `paid_at=now()`
5. Set `subscriptions.activation_source=gateway`, `last_payment_id`

**Manual activation unchanged:** writes `subscriptions` directly; optional `payments` row with `source=manual` (as today).

---

## 6. Amount Storage Warning (Not a New Table)

Observed inconsistency:

| Source | Pro amount |
|--------|------------|
| `PlanTiers::ensureCanonicalPlansExist` | `price_cents = 2_500_000` |
| Frontend `planCatalog.js` | 25,000 IQD |
| AlQaseh sandbox | `amount: 25000` (float IQD) |

**Before implementation:** document single conversion in application config, not a new table:

- Either treat `price_cents` as **fils** (÷100 for AlQaseh), or
- Store `metadata.display_amount_iqd` per plan for gateway calls

This is a **data convention fix**, not a schema expansion.

---

## 7. Query & Admin Impact

| Surface | Change |
|---------|--------|
| `AdminPaymentController::index` | Default filter: `where('status', 'succeeded')` or exclude `pending` gateway |
| New admin view | Optional "Pending checkouts" filter: `source=gateway AND status=pending` |
| `AdminClientController` bundle | Already returns payments — gateway rows appear with new fields |
| Reconciliation cron | `Payment::where('source','gateway')->where('status','pending')->where('created_at','<', now()->subHours(2))` |

---

## 8. Migration Count Summary

| Migration | Action |
|-----------|--------|
| **#1** `add_gateway_fields_to_payments_table` | ~10 columns + 2 unique indexes |
| **#2** `add_activation_tracking_to_subscriptions_table` | 1–2 columns |
| ~~#3 payment_contexts~~ | **Canceled** |
| ~~#4 webhook_events~~ | **Canceled** |
| ~~#5 plans.product_type~~ | **Canceled** — use `metadata` |

**Total: 2 migrations** (MVI)

**Optional third migration** (post-MVI only):

- `create_gateway_webhook_receipts_table` — if immutable webhook audit required

---

## 9. Comparison to Prior Architecture Docs

| Prior doc recommendation | This audit |
|--------------------------|-----------|
| `payment_intents` table | → **`payments` extension** |
| `webhook_events` table | → **`payments` idempotency + JSON** |
| `plans.product_type` column | → **`plans.metadata`** |
| `gateway_subscription_id` | → **Dropped** |
| `invoices` table | → **Deferred** |
| `BillingService` (code) | → **Still required** (not a table) |

Service-layer centralization remains valid; only **table count** is minimized.

---

## 10. Decision Checklist Before First Migration PR

- [ ] Team agrees `payments` represents both checkout sessions and settled ledger
- [ ] Admin payment list filtering spec written (hide pending by default)
- [ ] IQD amount conversion rule documented (`price_cents` vs AlQaseh float)
- [ ] `gateway_order_id` generation strategy defined (unique, URL-safe)
- [ ] Confirm `payments.status` values: add `canceled` if revoke flow needs it
- [ ] Decide post-MVI: `gateway_webhook_receipts` yes/no for compliance
- [ ] Confirm no engineer creates `payment_contexts` in parallel branch

---

## 11. Conclusion

Tawlah's existing `plans` → `subscriptions` → `payments` model is the correct foundation. AlQaseh adds **gateway checkout state** and **webhook idempotency** — both fit on **`payments`** without a second payment table.

**Minimized schema:**

- **0 new tables** (MVI)
- **2 table extensions** (`payments`, `subscriptions`)
- **0 redundant parallel billing systems**

Proceed to implementation with this schema unless compliance explicitly requires `gateway_webhook_receipts`.

---

## Appendix: Source Files Reviewed

| Path | Relevance |
|------|-----------|
| `backend/database/migrations/2026_05_02_100100_create_plans_subscriptions_payments_tables.php` | Core billing DDL |
| `backend/database/migrations/2026_06_04_133730_seed_mall_plans.php` | Mall plan seeds |
| `backend/database/migrations/2026_05_12_140500_add_sales_rep_features.php` | `sales_rep_audits` |
| `backend/database/migrations/2026_04_25_130000_create_order_idempotency_keys_table.php` | Idempotency pattern |
| `backend/app/Models/Payment.php` | Payment model |
| `backend/app/Models/Subscription.php` | Subscription model |
| `backend/app/Models/Plan.php` | Plan model |
| `backend/app/Support/PlanTiers.php` | Mall vs restaurant |
| `backend/app/Http/Controllers/Api/Admin/AdminPaymentController.php` | Manual payments |
| `backend/app/Http/Controllers/Api/Admin/AdminSubscriptionController.php` | Manual activation |
| `docs/admin/ERD.md` | Planned `admin_audit_logs` (not migrated) |

---

*Audit only. No code or migrations were created.*
