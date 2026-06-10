# AlQaseh Integration Architecture

**Product:** Tawlah / Safrah  
**Gateway:** Al Qaseh Payment Gateway v2.0  
**Date:** 2026-06-10  
**Phase:** Architecture validation only — no implementation

**Sources (strictly used for this document):**

- [Al Qaseh Payment Gateway](https://docs.alqaseh.com/)
- [Payment Integration Overview](https://docs.alqaseh.com/payment-integration-overview)
- [Payment API](https://docs.alqaseh.com/payment-api)
- [Webhook and Redirection](https://docs.alqaseh.com/webhook-and-redirection)
- [Support and Best Practices](https://docs.alqaseh.com/support-and-best-practices)
- Embedded OpenAPI 3.0.1 at [docs.alqaseh.com/api](https://docs.alqaseh.com/api) (Scalar reference)
- Live sandbox validation against `https://api-test.alqaseh.com/v1` (create + retrieve payment context)

---

## Executive Summary

AlQaseh is a **payment-context, one-time retail payment gateway** — not a subscription billing platform. Tawlah must treat each Pro or Mall plan purchase as a **discrete Retail payment** and manage subscription periods internally after `payment_status = succeeded`.

**Recommended integration path for Tawlah:** PCI-DSS **Non-Certified** flow:

1. Server creates a **Payment Context** (`POST /egw/payments/create`)
2. Owner is redirected to `https://pay-test.alqaseh.com/pay/{token}` (production: `pay.alqaseh.com`)
3. AlQaseh hosts card entry
4. **Webhook** (authoritative) activates subscription
5. **Redirect URL** (UX only) shows result and polls internal status
6. **GET /egw/payments/{payment_id}** used for reconciliation and delayed confirmation

Manual Admin / Sales / Rep activation **must remain** as a parallel path with `payments.source = manual` and `subscriptions.activation_source = manual`.

---

## 1. AlQaseh Payment Flow (Task 1)

### 1.1 Core concepts (AlQaseh terminology)

| AlQaseh term | Meaning |
|--------------|---------|
| **Payment Context** | Merchant-initiated payment session with amount, currency, `order_id`, redirect + webhook URLs |
| **token** | Opaque value returned on create; used in hosted payment page URL |
| **payment_id** | AlQaseh identifier for the payment context (string) |
| **order_id** | Merchant-supplied unique order reference (max 250 chars in v2 API) |
| **payment_status** | Lifecycle state on the gateway |

**Documented payment statuses:** `prepared`, `revoked`, `failed`, `retried`, `succeeded`, `expired`, `duplicated`, `declined`, `unknown`

### 1.2 Tawlah integration flow (Non-Certified — recommended)

```mermaid
sequenceDiagram
    participant Owner as Restaurant/Mall Owner
    participant FE as Tawlah Frontend
    participant API as Laravel Billing API
    participant AQ as AlQaseh API
    participant PayPage as AlQaseh Hosted Pay Page

    Owner->>FE: Upgrade / Pay for plan
    FE->>API: POST /billing/checkout { plan_id }
    API->>API: Insert payment_context (prepared)
    API->>AQ: POST /egw/payments/create
    Note over API,AQ: Basic Auth, Retail, IQD amount
    AQ-->>API: 201 { payment_id, token }
    API-->>FE: { payment_id, pay_url }
    FE->>PayPage: Redirect GET /pay/{token}
    Owner->>PayPage: Enter card on AlQaseh page
    PayPage->>API: POST webhook_url (server-to-server)
    Note over API: Verify p_sign, idempotent activate
  API->>API: payment succeeded → extend subscription
    PayPage->>FE: Redirect redirect_url ?payment_id&order_id&status
    FE->>API: GET /billing/checkout/{payment_id}
    API->>AQ: GET /egw/payments/{payment_id} (reconcile if needed)
    API-->>FE: Final status + updated plan
```

### 1.3 PCI-DSS Certified flow (not recommended for Tawlah v1)

Certified merchants call `POST /egw/payments/process/{token}` with card data (`CardNumber`, `Cvv`, `EXPMon`, `EXPYear`). This places PCI scope on Tawlah. **Do not use for initial rollout.**

### 1.4 Authority model: redirect vs webhook vs API

| Channel | Role | Authoritative for billing? |
|---------|------|---------------------------|
| **Webhook POST** | Server-to-server notification with full transaction payload (`amount`, `currency`, `order_id`, `payment_status`, `p_sign`, `rrn`, `approval`, etc.) | **Yes — primary** |
| **Redirect URL** | Browser redirect with `?payment_id=&order_id=&status=` (`Success`, `Failed`, `Pending`) | **No — UX only** |
| **GET /egw/payments/{payment_id}** | Authenticated status retrieval | **Yes — reconciliation / fallback** |

**AlQaseh documentation explicitly states:**

- Webhooks are for *"automatically update your backend"*
- Redirects are for *"enhance the user experience"*

**Tawlah rule:** Never activate or extend a paid subscription based solely on redirect query parameters. Always require webhook processing **or** verified `GET /egw/payments/{id}` showing `payment_status: succeeded` before committing entitlements.

**Recommended redirect handling:**

1. Show optimistic UI ("Payment processing…")
2. Poll `GET /billing/checkout/{payment_id}` until internal state is terminal
3. Internal state becomes terminal when webhook processed **or** API reconciliation confirms status

### 1.5 Payment lifecycle (AlQaseh-native)

```mermaid
stateDiagram-v2
    [*] --> prepared: POST /egw/payments/create
    prepared --> succeeded: Customer pays on hosted page
    prepared --> revoked: POST /egw/payments/revoke
    prepared --> expired: token_expiry_in_hour elapsed
    failed --> retried: POST /egw/payments/retry
    expired --> retried: POST /egw/payments/retry
    declined --> retried: POST /egw/payments/retry
    unknown --> retried: POST /egw/payments/retry
    retried --> succeeded: Retry checkout succeeds
    retried --> failed: Retry fails
    succeeded --> reversed: POST /egw/payments/process-reversal/{token}
    prepared --> duplicated: Duplicate detection
```

### 1.6 Sandbox endpoints (documented + validated)

| Item | Sandbox value |
|------|---------------|
| API base | `https://api-test.alqaseh.com/v1` |
| Auth | HTTP Basic — Client id `public_test`, Client Secret (see docs) |
| Hosted pay page | `GET https://pay-test.alqaseh.com/pay/{token}` |
| Test card PAN | `5341432900077803`, CVV `971`, EXP `01-2027` |

**Live sandbox probe (2026-06-10):** `POST /egw/payments/create` with `amount: 25000`, `currency: "IQD"` returned `payment_id` + `token`, status `prepared`. `GET /egw/payments/{payment_id}` returned matching context.

---

## 2. Capability Matrix (Task 2)

### 2.1 One-time payments

| | |
|--|--|
| **Supported?** | **Yes** — primary model |
| **How?** | `POST /egw/payments/create` with `transaction_type: "Retail"` → redirect to hosted pay page → webhook on completion |
| **Tawlah use** | Monthly/yearly plan purchase = one Retail charge per billing period |

### 2.2 Recurring subscriptions

| | |
|--|--|
| **Supported?** | **No** — not in v2 OpenAPI or narrative docs |
| **Native or manual?** | **Manual renewal required** — Tawlah must issue a new Payment Context each period |
| **Tawlah use** | Cron/job sends renewal reminders; owner pays again via new checkout; optional staff manual renewal for cash/offline |

**Implication:** Do not build Stripe-style `gateway_subscription_id` or automatic card-on-file rebilling against AlQaseh.

### 2.3 Payment verification

| | |
|--|--|
| **Supported?** | **Yes** |
| **How?** | (1) Webhook `p_sign` MAC verification (2) `GET /egw/payments/{payment_id}` (3) `GET /egw/payments/history` with filters |
| **Tawlah use** | Webhook handler + reconciliation job for missed webhooks |

### 2.4 Refunds

| | |
|--|--|
| **Supported?** | **Partial — via Reversal, not a simple refund API** |
| **How?** | v2: `POST /egw/payments/process-reversal/{token}` — "Process Reversal tokenized payment" |
| **Legacy docs** | TRTYPE `24` Reversal advice with `RRN`, `INT_REF` from original transaction |
| **Tawlah use** | Admin-initiated reversal for gateway payments only; shorten subscription or mark `refunded`; not self-serve in v1 |

**Not documented:** Partial refund amounts, automatic proration, or instant refund webhooks separate from reversal flow.

### 2.5 Sandbox environment

| | |
|--|--|
| **Supported?** | **Yes** |
| **How?** | `api-test.alqaseh.com`, `pay-test.alqaseh.com`, published test credentials and test card in [Payment API](https://docs.alqaseh.com/payment-api) |

### 2.6 Mobile wallet support

| | |
|--|--|
| **Supported?** | **Not documented in v2 API** |
| **Which methods?** | v2 docs describe **card entry on AlQaseh hosted payment page** and PCI certified direct card API. No explicit Zain Cash, AsiaHawala, or wallet enum in OpenAPI |
| **Tawlah note** | Marketing copy mentions Zain Cash / AsiaHawala for **manual** sales coordination — separate from AlQaseh API. Wallets may appear on hosted UI but **must not be assumed** until confirmed with AlQaseh (`dev@alqaseh.com`) |

### 2.7 IQD handling

| Topic | AlQaseh specification | Tawlah mapping |
|-------|----------------------|----------------|
| **Currency code** | 3-letter `IQD` for Iraqi dinars (legacy docs) | Pass `currency: "IQD"` on create |
| **Amount format** | `float32` / `number` — *"float format with decimal point separator"* (legacy); webhook field `amount` is float | **Full IQD units, not fils** |
| **Minor units** | **Not used by AlQaseh** | Tawlah `price_cents` is internal; convert at gateway boundary: `amount = price_cents / 100` only if you store fils — **for IQD Pro 25,000 IQD send `amount: 25000`** |
| **Validated** | Sandbox accepted `25000` IQD and returned `"amount":25000` | Align `plans.price_cents` display logic: for IQD treat stored cents as whole dinars OR migrate to `price_minor` with explicit `currency_exponent` |

**Critical:** AlQaseh and Tawlah amount conventions differ. Introduce a single `BillingAmount` converter in Laravel:

```text
toAlQasehAmount(plan) → float IQD whole units
fromAlQasehWebhook(amount) → integer stored in payments.amount_cents (document exponent=0 for IQD)
```

---

## 3. Architecture Fit Analysis (Task 3)

Review of `PAYMENT_GATEWAY_READINESS_REPORT.md` against AlQaseh realities:

### 3.1 Still valid

| Prior recommendation | AlQaseh-adjusted form |
|---------------------|----------------------|
| **Centralized BillingService** | Yes — `activateFromGateway()`, `activateManual()`, `renewPeriod()`, `markPastDue()` |
| **Centralized PaymentService** | Yes — wraps AlQaseh client |
| **Webhook ingest + idempotency** | Yes — keyed on `payment_id` + terminal `payment_status` |
| **Gateway columns on `payments`** | Yes — `gateway_payment_id`, `rrn`, `approval_code`, `p_sign` audit |
| **Manual activation preserved** | Yes — non-negotiable business requirement |
| **`plans.product_type`** | Yes — `restaurant` \| `mall` replaces slug heuristic |
| **Owner checkout endpoint** | Yes — returns AlQaseh `pay_url` not Stripe session |
| **Server-side entitlements** | Yes — independent of gateway |
| **IQD handling layer** | Yes — **mandatory** due to float vs cents mismatch |

### 3.2 Rename / refocus (Stripe-inspired → AlQaseh-native)

| Prior term | AlQaseh-native term |
|------------|---------------------|
| `payment_intents` | **`payment_contexts`** (maps 1:1 to AlQaseh Payment Context) |
| `checkout_url` | **`pay_url`** = `{PAY_HOST}/pay/{token}` |
| `gateway_intent_id` | **`alqaseh_payment_id`** + **`alqaseh_token`** |
| Webhook route `/webhooks/payments/alqaseh` | Unchanged — still correct |

### 3.3 Unnecessary for AlQaseh

| Prior recommendation | Why unnecessary |
|---------------------|-----------------|
| **`gateway_subscription_id`** | No recurring billing API |
| **Recurring webhook events** (`invoice.paid`, etc.) | Not applicable |
| **Card-on-file / saved payment methods** | Not in v2 docs |
| **Stripe-style PaymentIntent client secret** | AlQaseh uses redirect token |
| **Separate `/webhooks/.../verify` challenge endpoint** | Not documented; use `p_sign` on inbound webhook |
| **Complex multi-intent checkout** | One Payment Context per plan purchase |
| **Native invoice PDF pipeline** | Optional; not gateway-driven |

### 3.4 Simplified vs prior report

AlQaseh is **simpler** than Stripe for subscriptions (because it does not do them) but **more nuanced** for:

- MAC verification (`p_sign`)
- Reversal-based refunds
- Retry/revoke lifecycle
- Float IQD amounts

---

## 4. Correct Billing Architecture for AlQaseh (Task 4)

### 4.1 Layered model

```mermaid
flowchart TB
    subgraph Presentation
        OwnerUI[Owner Billing UI]
        AdminUI[Admin / Sales / Rep UI]
    end

    subgraph Application
        BC[BillingController]
        BS[BillingService]
        PS[PaymentService]
        AS[ActivationService]
    end

    subgraph Gateway
        AQC[AlQasehClient]
        WH[WebhookController]
    end

    subgraph Data
        PC[payment_contexts]
        SUB[subscriptions]
        PAY[payments]
        WE[webhook_events]
        PL[plans]
    end

    OwnerUI --> BC
    AdminUI --> AS
    BC --> BS
    BS --> PS
    PS --> AQC
    WH --> BS
    AQC -->|create/retrieve/retry/revoke/reversal| AQAPI[AlQaseh API]
    BS --> SUB
    PS --> PC
    PS --> PAY
    WH --> WE
    AS --> SUB
```

### 4.2 Payment layer

**Responsibility:** Create and track AlQaseh Payment Contexts; never activate subscriptions directly.

| Step | Action |
|------|--------|
| 1 | Owner selects `plan_id` (restaurant Pro or mall plan) |
| 2 | `PaymentService::createContext(user, plan)` generates unique `order_id` (e.g. `TWL-{uuid}` or numeric per AlQaseh merchant rules) |
| 3 | Call `POST /egw/payments/create` with: `amount`, `currency: IQD`, `description`, `order_id`, `redirect_url`, `webhook_url`, `transaction_type: Retail`, `custom_data: { user_id, plan_id, product_type }`, optional `token_expiry_in_hour` |
| 4 | Persist `payment_contexts` row: `alqaseh_payment_id`, `alqaseh_token`, `order_id`, `status: prepared`, `plan_id`, `user_id` |
| 5 | Return `pay_url` to frontend |

**AlQaseh API surface used:**

```
POST   /egw/payments/create
GET    /egw/payments/{payment_id}
POST   /egw/payments/retry      (owner "try again")
POST   /egw/payments/revoke     (abandon checkout server-side)
POST   /egw/payments/process-reversal/{token}  (admin refund path)
GET    /egw/payments/history    (admin reconciliation)
```

### 4.3 Billing layer

**Responsibility:** Subscription period logic — entirely **owned by Tawlah**.

On **confirmed** `payment_status = succeeded` (webhook or reconciled GET):

1. Idempotency check — if `payment_contexts.billing_applied_at` set, skip
2. Create `payments` row: `source: gateway`, link `subscription_id`, store `alqaseh_payment_id`, `rrn`, `approval_code`
3. `BillingService::applyPaidPeriod(user, plan)`:
   - If no subscription → create `active` with `current_period_start = now`, `current_period_end = now + plan.interval`
   - If existing → extend `current_period_end` by interval (renewal)
4. Set `activation_source: gateway` on subscription
5. Emit internal event `subscription.activated` or `subscription.renewed`
6. Mark `payment_contexts.billing_applied_at`

On `failed`, `declined`, `expired`, `revoked` — update context only; **no subscription change**.

On `past_due` (internal cron, not AlQaseh) — downgrade entitlements after grace; send new Payment Context for renewal.

### 4.4 Manual activation layer (coexistence)

```mermaid
flowchart LR
    subgraph ActivationSources
        M[Manual Admin/Sales/Rep]
        G[AlQaseh Gateway]
    end

    M -->|POST /admin/subscriptions etc.| AS[ActivationService]
    G -->|Webhook succeeded| AS
    AS --> SUB[(subscriptions)]
    M -->|POST /admin/payments| PAY[(payments source=manual)]
    G --> PAY2[(payments source=gateway)]
```

**Rules:**

| Rule | Detail |
|------|--------|
| **Parallel paths** | Manual activation never disabled |
| **Conflict** | If user has `active` manual Pro and pays via gateway, **extend period** rather than replace |
| **Audit** | `subscriptions.activation_source` = `manual` \| `gateway` \| `mixed` |
| **Staff comps** | Continue `POST /admin/subscriptions` without payment |
| **Cash / hawala** | Sales records `POST /admin/payments` manual; rep activates as today |
| **Gateway override** | Admin can still `patchSubscription` for corrections |

**No change required** to `ClientsWorkspace.jsx` activation fallbacks for manual path. Gateway is additive via owner billing page.

### 4.5 Mall plans in the same architecture

| Plan slug (given) | Product | Subscription holder |
|-------------------|---------|---------------------|
| `mall_basic` | Mall SaaS | `mall_owner` user |
| `mall_pro` | Mall SaaS | `mall_owner` user |
| `mall_enterprise` | Mall SaaS | `mall_owner` user |
| `free` / `pro` | Restaurant SaaS | restaurant `owner` user |

**Checkout:** Same `PaymentService::createContext` — `plans.product_type = mall` routes to mall owner auth and mall entitlement checks.

**Activation:** Same `BillingService::applyPaidPeriod` — subscription row on `mall_owner.user_id`.

**Distinct from mall restaurant pivot:** `subscription_ends_at` on mall↔restaurant pivot is **mall-operational listing control**, not AlQaseh billing. Do not wire AlQaseh webhooks to pivot dates.

```mermaid
flowchart TB
    subgraph MallSaaS["Mall SaaS (AlQaseh eligible)"]
        MO[mall_owner subscription]
        MP[mall_basic / pro / enterprise]
    end

    subgraph MallOps["Mall operations (not AlQaseh)"]
        Pivot[restaurant pivot subscription_ends_at]
        Listing[Mall directory visibility]
    end

    MP -->|gateway or manual| MO
    MO -->|entitlements| MallDashboard[Mall dashboard features]
    Pivot --> Listing
```

---

## 5. Webhook Strategy (Task 5)

### 5.1 Endpoint

| Environment | URL |
|-------------|-----|
| Production | `POST https://api.tawlah.rest/api/webhooks/alqaseh` |
| Staging | `POST https://api-staging.tawlah.rest/api/webhooks/alqaseh` |

Configure as `webhook_url` on each Payment Context create. Use a **stable merchant-level URL**; correlate via `order_id` / `payment_id`, not per-checkout URLs.

### 5.2 Inbound payload (documented fields)

| Field | Use |
|-------|-----|
| `payment_status` | Drive state machine |
| `payment_id` | Idempotency key |
| `order_id` | Lookup `payment_contexts` |
| `amount`, `currency` | Validate against plan price |
| `p_sign` | **MAC verification** |
| `nonce`, `timestamp` | Replay window checks |
| `rrn`, `approval`, `rc` | Store on `payments` for support |
| `trtype` | Expect `Retail` for standard purchases |

### 5.3 Verification

1. **Verify `p_sign`** using merchant MAC algorithm and keys provided by AlQaseh (legacy docs describe RSA-PSS / length-prefixed field concatenation; **confirm exact v2 webhook algorithm with AlQaseh support before production**)
2. Reject if `amount`/`currency` mismatch plan
3. Reject if `order_id` unknown
4. Optional: reject stale `timestamp` (> 1 hour skew per legacy docs)

### 5.4 Idempotency

```text
UNIQUE (gateway, gateway_event_id)
  where gateway_event_id = payment_id + ':' + payment_status + ':' + (rrn OR '')
```

For terminal success, also guard with `payment_contexts.billing_applied_at`.

Return **HTTP 200** on duplicate webhook (already processed).

### 5.5 Replay protection

| Mechanism | Implementation |
|-----------|----------------|
| Idempotency store | `webhook_events` table |
| MAC validation | `p_sign` |
| Nonce tracking | Optional `webhook_events.nonce` unique index |
| No outbound replay API documented | Inbound only |

### 5.6 Audit logging

Log to `webhook_events`: raw payload (redacted), `processed_at`, `processing_error`, linked `payment_context_id`, `subscription_id`.

Admin visibility: link from `/admin/subscriptions/payments` to gateway payment detail.

### 5.7 Failure handling

| Scenario | Action |
|----------|--------|
| Invalid `p_sign` | 401/403, alert, do not activate |
| Processing exception | 500 (trigger AlQaseh retry), log error |
| Success after retry | Idempotency prevents double activation |
| Webhook never arrives | Reconciliation cron: `GET /egw/payments/{id}` for `prepared` contexts older than N minutes |

---

## 6. Database Impact (Task 6)

### 6.1 Required

**`payment_contexts`** (AlQaseh Payment Context mirror)

| Column | Purpose |
|--------|---------|
| `id` | PK |
| `user_id`, `plan_id` | Who is buying what |
| `order_id` | Merchant order id sent to AlQaseh (unique) |
| `alqaseh_payment_id` | Gateway payment_id |
| `alqaseh_token` | Hosted page token |
| `amount` | Decimal IQD sent to gateway |
| `currency` | `IQD` |
| `status` | Mirror AlQaseh `payment_status` |
| `transaction_type` | `Retail` |
| `billing_applied_at` | Idempotency guard for subscription side effects |
| `created_at`, `updated_at` | |

**`webhook_events`**

| Column | Purpose |
|--------|---------|
| `gateway` | `alqaseh` |
| `gateway_event_id` | Unique composite |
| `payment_context_id` | FK |
| `payload` | JSON audit |
| `processed_at`, `processing_error` | |

**Extend `payments`**

| Column | Purpose |
|--------|---------|
| `gateway` | `alqaseh` |
| `gateway_payment_id` | |
| `payment_context_id` | FK |
| `rrn`, `approval_code`, `rc` | Support / reversal |
| `source` | `manual` \| `gateway` (already in contract) |

**Extend `subscriptions`**

| Column | Purpose |
|--------|---------|
| `activation_source` | `manual` \| `gateway` \| `mixed` |
| `last_payment_id` | FK |

**Extend `plans`**

| Column | Purpose |
|--------|---------|
| `product_type` | `restaurant` \| `mall` |

### 6.2 Recommended

| Item | Purpose |
|------|---------|
| `subscriptions.grace_period_ends_at` | Soft dunning before downgrade (AlQaseh has no dunning) |
| `payment_contexts.custom_data` JSON | Attribution (`lead_id`, `rep_id`) |
| `plans.token_expiry_hours` | Map to `token_expiry_in_hour` |
| Admin replay UI | Reprocess failed `webhook_events` |

### 6.3 Unnecessary (for AlQaseh)

| Item | Reason |
|------|--------|
| `gateway_subscription_id` | No recurring API |
| `payment_methods` table | No saved cards in docs |
| `invoices` table | Optional business feature, not gateway-required |
| `checkout_sessions` Stripe model | Use `payment_contexts` |
| Separate `idempotency_keys` table | `order_id` + `webhook_events` sufficient |
| Next.js webhook route | Webhooks belong on Laravel API only |

---

## 7. CRM & Sales Compatibility (Task 7)

### 7.1 Current flows (unchanged for manual)

| Actor | Flow | After AlQaseh |
|-------|------|---------------|
| Sales Rep | Create owner + optional activate | Unchanged |
| Sales Manager | `activateOwnerSubscription` | Unchanged |
| Admin | `assignSubscription`, manual payment | Unchanged |
| Mall convert | `ConvertMallModal` + plan | Unchanged; optional "send payment link" later |

### 7.2 Online payment attribution

| Scenario | Strategy |
|----------|----------|
| **Owner self-serve checkout** | `activation_source: gateway`; no automatic rep commission |
| **Rep-assisted digital sale** | Rep creates owner, sends checkout link; store `rep_id` in `custom_data` on Payment Context; commission rules applied on `payment.succeeded` internal event |
| **Lead conversion** | Store `lead_id` in `custom_data`; on success, mark lead `won` + `converted_via: payment` |
| **Sales KPI `subscriptions_activated`** | Count manual activations as today; add separate KPI `subscriptions_paid_online` to avoid double-counting when both occur |

### 7.3 Activation ownership

```text
if gateway webhook succeeds:
    activation_owner = 'system'
    attribution_rep_id = custom_data.rep_id (nullable)
else if manual activate:
    activation_owner = acting_staff_user_id
```

**Clean rule:** First successful **paid** gateway activation wins for attribution; manual comps exempt from attribution.

### 7.4 Discount codes

Rep `discount-codes` remain separate. If discount affects price, compute `amount` before `POST /egw/payments/create`. AlQaseh charges the final amount only.

---

## 8. Mall Compatibility (Task 8)

### 8.1 When Mall SaaS subscription expires

| Layer | Behavior |
|-------|----------|
| **Mall owner entitlements** | Mall dashboard features gated (restaurant management limits per plan tier) |
| **Mall public directory** | Configurable: hide mall or show "inactive" banner |
| **Attached restaurants (pivot)** | **Do not auto-disable** independent restaurant SaaS accounts |
| **Pivot `subscription_ends_at`** | Mall-internal listing expiry — orthogonal to mall_owner AlQaseh payment |

### 8.2 Restaurant independence (critical safety rule)

```text
Mall subscription expiry MUST NOT:
  - Cancel restaurant owner subscriptions
  - Downgrade restaurant Pro plans
  - Suspend restaurant menus owned outside mall context

Mall subscription expiry MAY:
  - Remove restaurants from mall directory (pivot status)
  - Block mall-dashboard management actions
  - Show upgrade prompt to mall_owner
```

### 8.3 Grace period model (recommended)

| Phase | Duration | Mall owner experience |
|-------|----------|----------------------|
| Active | — | Full access |
| Grace | 7–14 days after `current_period_end` | Read-only mall dashboard + payment prompt |
| Expired | After grace | Mall hidden; pivot listings frozen; data retained |

AlQaseh does not manage grace — Tawlah cron sets `subscription.status = past_due` then `canceled`.

### 8.4 Migration strategy

1. Existing manual mall subscriptions → `activation_source: manual`, no `payment_contexts`
2. Enable gateway for **new** mall upgrades only (feature flag)
3. Mall owners with manual enterprise deals → permanent manual path
4. Document that `mall_basic` / `mall_pro` / `mall_enterprise` prices in DB must match AlQaseh `amount` after IQD conversion

---

## 9. Risk Analysis

| Risk | Severity | Mitigation |
|------|----------|------------|
| Treating redirect as authoritative | **Critical** | Webhook + GET reconcile only |
| IQD cents vs float mismatch | **High** | Dedicated amount converter; sandbox price tests |
| Double subscription on webhook retry | **High** | `billing_applied_at` + webhook idempotency |
| Assuming recurring billing | **High** | Manual renewal UX + cron reminders |
| Mall expiry cascades to restaurants | **Critical** | Strict domain separation in `BillingService` |
| `p_sign` algorithm unclear in v2 | **High** | Confirm with `dev@alqaseh.com` before prod |
| Wallet methods not in API docs | **Medium** | Validate hosted page in sandbox; don't market until confirmed |
| `order_id` uniqueness constraints | **Medium** | Use UUID/numeric strategy per merchant terminal rules |
| Frontend-only entitlements | **High** | Server enforcement (pre-existing gap) |
| Reversal complexity for refunds | **Medium** | Admin-only reversal workflow; no owner self-refund v1 |

---

## 10. Proposed Tawlah API Additions

| Method | Path | Purpose |
|--------|------|---------|
| `POST` | `/billing/checkout` | Create Payment Context, return `pay_url` |
| `GET` | `/billing/checkout/{payment_id}` | Owner poll internal status |
| `POST` | `/webhooks/alqaseh` | Inbound gateway webhooks (Laravel, no auth — MAC only) |

Existing manual routes unchanged.

---

## 11. Configuration

**Laravel API (.env):**

```env
ALQASEH_ENV=sandbox
ALQASEH_API_BASE_URL=https://api-test.alqaseh.com/v1
ALQASEH_PAY_BASE_URL=https://pay-test.alqaseh.com
ALQASEH_CLIENT_ID=
ALQASEH_CLIENT_SECRET=
ALQASEH_MAC_KEY=           # Confirm format with AlQaseh
ALQASEH_WEBHOOK_PATH=/api/webhooks/alqaseh
BILLING_REDIRECT_URL=https://tawlah.rest/dashboard/billing
BILLING_REDIRECT_URL_MALL=https://tawlah.rest/mall-dashboard/billing
```

Production: replace `api-test` / `pay-test` with production hosts from merchant onboarding.

---

## 12. Open Questions for AlQaseh Support

Confirm with [dev@alqaseh.com](mailto:dev@alqaseh.com) before implementation:

1. Exact `p_sign` verification algorithm for v2 webhook JSON payloads
2. Whether `order_id` must be numeric (legacy) or alphanumeric (v2 schema allows string)
3. Available payment methods on hosted pay page (cards only vs wallets)
4. Production base URLs and credential issuance process
5. Webhook retry policy (intervals, max attempts)
6. Whether `token_expiry_in_hour` default and maximum values

---

## 13. Conclusion

AlQaseh fits Tawlah as a **one-time IQD payment provider** with hosted checkout and server webhooks. It does **not** replace Tawlah's subscription engine — it replaces **cash/hawala collection** for owners who self-pay.

Build around **Payment Contexts**, not Stripe subscriptions. Keep manual activation as a first-class path. Separate Mall SaaS billing from mall restaurant pivot lifecycle.

**Next step:** Execute `ALQASEH_SANDBOX_TEST_PLAN.md`, then implement Laravel `AlQasehClient` + `WebhookController` behind feature flags.

---

*Architecture validation only. No code or database changes were made.*
