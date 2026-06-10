# Payment Gateway Readiness Report

**Product:** Tawlah / Safrah (Sufrah)  
**Scope:** Mall & Restaurant SaaS billing — architecture audit only  
**Date:** 2026-06-10  
**Status:** Manual-activation MVP — **not ready** for AlQaseh or any automated gateway integration

---

## Executive Summary

Tawlah/Safrah billing today is a **manual subscription management system** backed by an external **Laravel API**. The Next.js frontend in this repository provides rich admin, sales, and rep activation UIs, plus owner-facing plan gating — but **no payment gateway, webhooks, checkout session, or invoice pipeline exists**.

The OpenAPI contract already anticipates gateway-sourced payments (`Payment.source: manual | gateway`), which is a useful foundation. However, critical backend services (payment intents, webhook ingestion, idempotency, gateway reconciliation) are absent from this repo and are not evidenced in the API contract.

**Verdict:** The domain model (plans → subscriptions → payments) is **partially reusable**. The system is **not production-ready** for AlQaseh integration without backend refactors, new database tables/columns, webhook handlers, and owner checkout flows.

---

## 1. Current Architecture

### 1.1 System Topology

```
┌─────────────────────────────────────────────────────────────────────┐
│  Next.js Frontend (this repository)                                 │
│                                                                     │
│  Owner dashboard          Admin / Sales / Rep consoles              │
│  ├─ /dashboard/billing    ├─ /admin/subscriptions/*                │
│  ├─ /pricing (marketing)  ├─ /admin/clients/*                      │
│  └─ lib/permissions.js    ├─ /rep/clients, /sales/clients          │
│     (feature gating)      └─ /admin/malls/create                    │
│                                                                     │
│  API clients: features/admin/admin.api.js                           │
│               features/sales/sales.api.js                           │
│               features/menu/menu.api.js (rep routes)                │
└───────────────────────────────┬─────────────────────────────────────┘
                                │ HTTPS + Bearer (Sanctum)
                                ▼
┌─────────────────────────────────────────────────────────────────────┐
│  Laravel API (external — not in this repository)                    │
│                                                                     │
│  Tables (inferred from OpenAPI): plans, subscriptions, payments     │
│  Activation: POST /admin/subscriptions, /sales/subscriptions/...    │
│  Payments: POST /admin/payments (manual only in current UI)         │
└─────────────────────────────────────────────────────────────────────┘
```

**Key constraint:** This repository is the **frontend only**. Database migrations, gateway SDKs, and webhook endpoints must be implemented in the Laravel API project described in `docs/admin/BACKEND_IMPLEMENTATION.md`.

### 1.2 Subscription Architecture

| Layer | Implementation | Notes |
|-------|----------------|-------|
| **Contract** | `docs/admin/openapi-admin.yaml` | `Subscription` entity with `status`, period dates, `cancel_at_period_end` |
| **Admin API** | `POST /admin/subscriptions`, `PATCH /admin/subscriptions/{id}` | Assign/replace subscription per `user_id` |
| **Sales API** | `POST /sales/subscriptions/activate` | Manager activation for restaurant owners |
| **Rep API** | `POST /rep/subscriptions/activate` | RBAC-gated; 403 fallback chain in UI |
| **Owner state** | `store/userPlanStore.js` | LocalStorage + hydration from `GET /auth/me` |
| **Entitlements** | `lib/permissions.js`, `lib/saas/planTiers.js` | Frontend-only gating; comment says *"mirror in API later"* |

**Subscription lifecycle states (contract):** `active`, `past_due`, `canceled`, `trialing`

**Activation model:** Subscriptions are created or replaced by **staff action**, not by payment confirmation. There is no linkage between a successful gateway payment and subscription activation in code.

### 1.3 Payment Architecture

| Capability | Status |
|------------|--------|
| Manual payment recording | ✅ Admin UI at `/admin/subscriptions/payments` |
| `Payment.source` enum (`manual` \| `gateway`) | ✅ In OpenAPI schema only |
| Gateway SDK / API client | ❌ Not present |
| Payment intents / checkout sessions | ❌ Not present |
| Webhooks | ❌ Not present |
| Invoices / receipts | ❌ Not present |
| Owner self-checkout | ❌ Explicitly disabled in billing UI |
| Idempotency keys (SaaS billing) | ❌ Not present |

**Currency:** IQD stored in minor units (`price_cents`, `amount_cents`). Display via `lib/currencyFormat.js` (`formatAdminMinorUnits`).

**Important separation:** `lib/orderWorkflow.js` defines `payment_pending` → `paid` for **restaurant guest orders**. That is operational order checkout, not SaaS subscription billing. Do not conflate the two domains.

### 1.4 Plan Architecture

**Database plans (backend, dynamic):**

```yaml
# docs/admin/openapi-admin.yaml — Plan schema
id, name, slug, price_cents, currency, interval (monthly|yearly),
is_active, metadata
```

**Canonical product tiers (frontend, static):**

| Tier | Limits | Marketing price |
|------|--------|-----------------|
| `free` | 1 menu, 40 items, starter templates | 0 IQD |
| `pro` | 999 menus, 50k items, all templates + analytics | 25,000 IQD/month |

Defined in `lib/permissions.js` and `lib/saas/planCatalog.js`. DB slugs are normalized via `lib/saas/planTiers.js` (`free`, `starter`, `pro`, `premium`, etc. → canonical `free` \| `pro`).

**Assignable plan picker:** `filterAssignablePlans()` collapses active DB rows to one Free + one Pro option for restaurant flows.

### 1.5 Mall Plans vs Restaurant Plans

| Dimension | Restaurant | Mall |
|-----------|------------|------|
| **Plan discrimination** | `filterAssignablePlans()` — Free/Pro slugs | Slug contains `"mall"` (e.g. `mall-pro`) |
| **Subscription holder** | Restaurant `owner` user | `mall_owner` user |
| **Admin provisioning** | `POST /admin/clients` + optional `plan_id` | `POST /admin/malls` + optional `plan_id` |
| **Sales conversion** | Lead convert → client only (no plan in convert) | `ConvertMallModal` → `plan_id` + `activate_subscription` |
| **Entitlement gating** | `lib/permissions.js` (free/pro) | Mall dashboard uses separate `subscription_ends_at` per restaurant pivot — **operational**, not SaaS plan |
| **Detail view** | `/admin/clients/[id]` — `subscription.current_period_end` | `/admin/malls/[id]` — `owner.subscription.expires_at` |

**Risk:** Mall vs restaurant plan separation relies on a **string heuristic** (`slug.includes("mall")`), not a typed `product_type` field. This will not scale for gateway catalog sync or multi-product pricing.

### 1.6 Sales Activation Flow

```mermaid
sequenceDiagram
    participant Rep as Sales Rep / Manager
    participant UI as ClientsWorkspace
    participant API as Laravel API

  Rep->>UI: Create owner OR activate existing
  UI->>API: POST /rep/owners (activate_subscription + plan_id)
  alt Rep lacks permission
    UI->>API: POST /sales/subscriptions/activate
    alt Sales route unavailable
      UI->>API: POST /admin/subscriptions
    end
  end
  API-->>UI: Subscription created (status: active)
```

**Entry points:**

| Surface | File | Behavior |
|---------|------|----------|
| Rep clients | `app/rep/clients/ClientsWorkspace.jsx` | Create + activate; RBAC via `GET /rep/policy` |
| Sales manager | Same component, `mode="manager"` | Always allowed; uses `salesApi` |
| Mall lead convert | `components/sales/ConvertMallModal.jsx` | `plan_id` + `activate_subscription` on convert |
| Restaurant lead convert | `app/rep/leads/page.jsx` | Creates client **without** plan activation |
| Sales KPIs | `app/sales/targets/page.jsx` | Metric: `subscriptions_activated` |

**Activation payload:**

```json
{
  "owner_user_id": 123,
  "plan_id": 2,
  "status": "active"
}
```

### 1.7 Admin Activation Flow

```mermaid
flowchart LR
    A[Platform Admin] --> B[Create client]
    A --> C[Quick Pro on row]
    A --> D[Subscriptions page assign]
    A --> E[Client detail tab]
    A --> F[Create mall + plan]
    A --> G[Record manual payment]
    B & C & D & E --> H[POST /admin/subscriptions]
    F --> I[POST /admin/malls]
    G --> J[POST /admin/payments]
```

**Admin surfaces:**

| Page | API |
|------|-----|
| `/admin/clients` | `createClient`, `assignSubscription`, quick Pro |
| `/admin/clients/[id]` | `getClient` bundle, `assignSubscription`, payment warnings |
| `/admin/subscriptions` | `listSubscriptions`, `assignSubscription` |
| `/admin/subscriptions/plans` | `listPlans`, `createPlan` (no edit UI) |
| `/admin/subscriptions/payments` | `listPayments`, `createPayment` |
| `/admin/malls/create` | `createMall` + mall-filtered `plan_id` |

**Unused API surface:**

- `adminApi.patchSubscription` — defined, never called (no renew/cancel/extend UI)
- `adminApi.updatePlan` — defined, no edit UI on plans page

### 1.8 Existing Billing Services (Inventory)

There is **no** `lib/billing/` module. Logic is distributed:

| Category | Files |
|----------|-------|
| API clients | `features/admin/admin.api.js`, `features/sales/sales.api.js`, `features/menu/menu.api.js` |
| Entitlements | `lib/permissions.js`, `lib/saas/planTiers.js`, `lib/saas/entitlements.js`, `lib/saas/planCatalog.js` |
| Admin helpers | `lib/admin/planPicker.js`, `subscriptionFilters.js`, `clientSignals.js`, `priorityFeed.js`, `clientListFilters.js` |
| Owner UI | `app/dashboard/billing/page.jsx`, `components/saas/UpgradeModal.jsx`, `app/pricing/page.jsx` |
| State | `store/userPlanStore.js` |
| Contract | `docs/admin/openapi-admin.yaml` |

**Operational signals (reusable for gateway rollout):**

- `buildClientWarningFlags()` — expired/expiring subs, failed payments
- `subscriptionAtRisk()` — past_due, expiring within 14 days
- `buildFallbackPriorityFeed()` — admin alerts for billing issues

### 1.9 Owner-Facing Billing Today

`app/dashboard/billing/page.jsx` is **read-only**:

- Shows current plan from `useUserPlanStore`
- Displays static catalog from `getPlanCatalog()`
- Payment section is a placeholder: *"Electronic payment is currently disabled"*
- Upgrades require rep/admin coordination (also stated on `/pricing` FAQ — Zain Cash, AsiaHawala, cash)

Plan hydration occurs once on dashboard mount via `GET /auth/me` in `app/dashboard/layout.jsx`, with flexible field extraction (`plan.slug`, `subscription.status`, etc.).

---

## 2. What Is Already Reusable

| Asset | Reuse for gateway integration |
|-------|-------------------------------|
| **OpenAPI billing schemas** | `Plan`, `Subscription`, `Payment` — extend, don't replace |
| **`Payment.source: gateway`** | Enum slot already reserved |
| **IQD minor-unit convention** | Align AlQaseh amounts to `amount_cents` |
| **Activation endpoints** | Post-payment hook can call same `assignSubscription` logic |
| **Plan slug → tier mapping** | `lib/saas/planTiers.js` for owner gating until backend entitlements ship |
| **Admin payment list + manual record** | Reconciliation UI for failed gateway syncs |
| **Client warning / priority feed** | Extend for `past_due` after failed renewal |
| **Sales rep RBAC** | Keep manual override path during hybrid rollout |
| **Mall vs restaurant activation UIs** | Reuse flows; add checkout step before activation |
| **`/auth/me` plan extraction** | Owner entitlement refresh after webhook processing |

---

## 3. What Should Become Centralized

All items below belong in the **Laravel API** as a single billing domain module. The frontend should call thin REST endpoints, not orchestrate payments.

| Concern | Current state | Target |
|---------|---------------|--------|
| **Subscription lifecycle** | Scattered across admin/sales/rep routes with UI fallbacks | `BillingService::activateSubscription()`, `renew()`, `cancel()`, `markPastDue()` |
| **Payment recording** | Admin manual POST only | `PaymentService::recordManual()`, `recordGateway()`, `reconcile()` |
| **Entitlements** | Frontend `lib/permissions.js` | Server-side enforcement on menu create, template access, analytics |
| **Plan catalog** | Static `planCatalog.js` + dynamic DB | Single source: DB plans with `product_type` + optional `metadata.gateway_price_id` |
| **Mall vs restaurant plans** | `slug.includes("mall")` heuristic | `plans.product_type` enum: `restaurant` \| `mall` |
| **Activation authority** | 3-tier fallback in `ClientsWorkspace.jsx` | One internal service; routes are thin controllers |
| **Webhook processing** | N/A | `WebhookIngestService` with idempotency store |
| **Owner checkout** | Disabled placeholder | `CheckoutService::createIntent()`, `confirm()`, redirect/callback URLs |

---

## 4. Required Payment Events

Internal domain events (emit after webhook verification or synchronous gateway response):

| Event | Trigger | Downstream actions |
|-------|---------|-------------------|
| `payment.intent.created` | Owner initiates checkout | Store pending intent; return redirect URL |
| `payment.pending` | Gateway reports in-progress | Update intent status; show waiting UI |
| `payment.succeeded` | Gateway confirms funds | Create `Payment` (`source=gateway`); activate or extend subscription |
| `payment.failed` | Gateway decline / timeout | Mark intent failed; notify owner; optional admin feed entry |
| `payment.refunded` | Refund webhook | Reverse or shorten subscription; audit log |
| `payment.partially_refunded` | Partial refund | Adjust entitlement or credit balance |
| `subscription.activated` | First successful payment or manual assign | Set `current_period_start/end`; emit sales KPI |
| `subscription.renewed` | Recurring charge success | Extend `current_period_end` |
| `subscription.past_due` | Renewal failed | Set status; downgrade entitlements after grace |
| `subscription.canceled` | Owner cancel or admin action | Set `cancel_at_period_end` or immediate cancel |
| `subscription.expired` | Period end without renewal | Downgrade to free; revoke pro features |

**Not in scope today:** Any of the above. Subscriptions jump directly to `active` via staff POST with no payment correlation.

---

## 5. Required Webhook Handlers

Implement on the **Laravel API** (not Next.js `app/api/` — that directory only contains AI routes).

### 5.1 Recommended endpoints

| Endpoint | Purpose |
|----------|---------|
| `POST /webhooks/payments/alqaseh` | Primary AlQaseh callback |
| `POST /webhooks/payments/alqaseh/verify` | Optional signature challenge (if required by provider) |

### 5.2 Handler responsibilities

1. **Verify authenticity** — HMAC signature, IP allowlist, or provider SDK verification (per AlQaseh docs).
2. **Idempotency** — Upsert by `gateway_event_id`; ignore duplicates with `200 OK`.
3. **Normalize payload** — Map provider status → internal `payment.succeeded` / `payment.failed` / etc.
4. **Transactional write** — Update `payment_intents`, insert `payments`, update `subscriptions` in one DB transaction.
5. **Async side effects** — Queue: email receipt, admin priority feed, sales activity log.
6. **Dead-letter** — Persist unparseable events for manual replay.

### 5.3 Frontend webhook involvement

**None.** The Next.js app should not receive payment webhooks. Optional: internal admin page to replay failed webhook events via admin API.

---

## 6. Required Database Changes

Assuming Laravel backend. Extend existing tables; add new gateway-specific tables.

### 6.1 Extend `payments`

```sql
ALTER TABLE payments ADD COLUMN gateway VARCHAR(32) NULL;           -- 'alqaseh'
ALTER TABLE payments ADD COLUMN gateway_payment_id VARCHAR(128) NULL;
ALTER TABLE payments ADD COLUMN gateway_event_id VARCHAR(128) NULL;
ALTER TABLE payments ADD COLUMN payment_intent_id BIGINT UNSIGNED NULL;
ALTER TABLE payments ADD COLUMN failure_code VARCHAR(64) NULL;
ALTER TABLE payments ADD COLUMN failure_message TEXT NULL;
ALTER TABLE payments ADD COLUMN idempotency_key VARCHAR(64) NULL;
CREATE UNIQUE INDEX payments_gateway_payment_id ON payments(gateway, gateway_payment_id);
CREATE UNIQUE INDEX payments_idempotency_key ON payments(idempotency_key);
```

### 6.2 New `payment_intents`

```sql
CREATE TABLE payment_intents (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  plan_id BIGINT UNSIGNED NOT NULL,
  subscription_id BIGINT UNSIGNED NULL,
  amount_cents INT NOT NULL,
  currency CHAR(3) NOT NULL DEFAULT 'IQD',
  status ENUM('created','pending','succeeded','failed','canceled') NOT NULL,
  gateway VARCHAR(32) NOT NULL,
  gateway_intent_id VARCHAR(128) NULL,
  checkout_url TEXT NULL,
  metadata JSON NULL,
  expires_at TIMESTAMP NULL,
  idempotency_key VARCHAR(64) NOT NULL,
  created_at TIMESTAMP, updated_at TIMESTAMP,
  UNIQUE(idempotency_key)
);
```

### 6.3 New `webhook_events` (idempotency + audit)

```sql
CREATE TABLE webhook_events (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  gateway VARCHAR(32) NOT NULL,
  gateway_event_id VARCHAR(128) NOT NULL,
  event_type VARCHAR(64) NOT NULL,
  payload JSON NOT NULL,
  processed_at TIMESTAMP NULL,
  processing_error TEXT NULL,
  created_at TIMESTAMP,
  UNIQUE(gateway, gateway_event_id)
);
```

### 6.4 Extend `plans`

```sql
ALTER TABLE plans ADD COLUMN product_type ENUM('restaurant','mall') NOT NULL DEFAULT 'restaurant';
ALTER TABLE plans ADD COLUMN gateway_price_id VARCHAR(128) NULL;
ALTER TABLE plans ADD COLUMN trial_days INT UNSIGNED DEFAULT 0;
```

Replace frontend `slug.includes("mall")` filter with `product_type = 'mall'`.

### 6.5 Extend `subscriptions`

```sql
ALTER TABLE subscriptions ADD COLUMN gateway_subscription_id VARCHAR(128) NULL;
ALTER TABLE subscriptions ADD COLUMN last_payment_id BIGINT UNSIGNED NULL;
ALTER TABLE subscriptions ADD COLUMN grace_period_ends_at TIMESTAMP NULL;
```

### 6.6 Optional: `invoices`

For owner receipts and admin accounting:

```sql
CREATE TABLE invoices (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  subscription_id BIGINT UNSIGNED NULL,
  payment_id BIGINT UNSIGNED NULL,
  invoice_number VARCHAR(32) NOT NULL UNIQUE,
  amount_cents INT NOT NULL,
  currency CHAR(3) NOT NULL,
  status ENUM('draft','issued','paid','void') NOT NULL,
  issued_at TIMESTAMP NULL,
  paid_at TIMESTAMP NULL,
  pdf_url TEXT NULL,
  created_at TIMESTAMP, updated_at TIMESTAMP
);
```

### 6.7 OpenAPI updates

Extend `docs/admin/openapi-admin.yaml` with:

- Owner checkout routes (`POST /billing/checkout`, `GET /billing/intents/{id}`)
- Webhook schemas (internal documentation)
- Gateway fields on `Payment`
- `product_type` on `Plan`

---

## 7. AlQaseh Integration Readiness

### 7.1 Current readiness: **NOT READY**

| Prerequisite | Status |
|--------------|--------|
| Gateway credentials / env config | ❌ No `ALQASEH_*` vars in `.env.example` |
| Server-side payment client | ❌ |
| Checkout / redirect flow for owners | ❌ Disabled in UI |
| Webhook endpoint + signature verification | ❌ |
| Payment intent persistence | ❌ |
| Idempotent event processing | ❌ |
| Link payment → subscription activation | ❌ Manual only |
| Recurring billing support | ❌ No renewal automation |
| Refund handling | ❌ |
| Backend entitlement enforcement | ❌ Frontend-only |
| AlQaseh references in codebase | ❌ Zero matches |

### 7.2 What AlQaseh integration likely requires (provider-agnostic)

> **Note:** AlQaseh API specifics were not found in this repository. Validate against official AlQaseh merchant documentation before implementation.

Typical Iraqi payment gateway integration pattern:

1. **Merchant onboarding** — API keys, merchant ID, sandbox vs production base URL.
2. **Payment initiation** — Server creates payment request; returns redirect URL or QR for mobile wallet.
3. **Return URL** — Owner lands back on `/dashboard/billing?intent={id}`; frontend polls intent status.
4. **Webhook** — Authoritative confirmation; never trust return URL alone.
5. **Currency** — Confirm IQD handling matches `amount_cents` convention (fils vs whole dinar).
6. **Recurring** — If AlQaseh does not support native subscriptions, implement **manual renewal reminders** + new payment intent each period (common in regional gateways).

### 7.3 Hybrid rollout recommendation

Keep manual activation paths operational while gateway matures:

- **Phase A:** Gateway for new Pro upgrades only; staff can still `POST /admin/subscriptions`.
- **Phase B:** Auto-activate on `payment.succeeded`; manual path for comps and enterprise deals.
- **Phase C:** Deprecate rep-activated paid plans except for offline cash (recorded as `source=manual`).

---

## 8. Risks

| Risk | Severity | Description |
|------|----------|-------------|
| **Frontend-only entitlements** | High | Owners can bypass limits if API does not enforce plan on mutations |
| **localStorage plan cache** | High | `userPlanStore` can drift from server; stale Pro access after cancel |
| **No payment ↔ subscription link** | High | Cannot audit why a subscription is active |
| **Mall plan slug heuristic** | Medium | Wrong plan type assignment; gateway catalog mismatch |
| **Inconsistent date fields** | Medium | `current_period_end` vs `expires_at` across mall/restaurant |
| **Triple activation fallback** | Medium | Rep → sales → admin bypass obscures audit trail |
| **Unused `patchSubscription`** | Medium | No renew/cancel/grace automation path in UI or service |
| **Static marketing prices** | Low | `planCatalog.js` (25,000 IQD) may drift from DB `price_cents` |
| **Order vs SaaS payment confusion** | Medium | Shared "checkout" terminology; separate domains required |
| **No idempotency** | High | Webhook retries will duplicate payments/subscriptions without guards |
| **Backend not in repo** | High | Cannot verify actual Laravel implementation matches OpenAPI |

---

## 9. Required Refactors

### 9.1 Backend (Laravel — blocking)

1. **`BillingService`** — single entry for activate, renew, cancel, past_due, expire.
2. **`PaymentGatewayInterface`** — `AlQasehGateway` implementation; mock for tests.
3. **`WebhookController`** — verify, idempotent process, queue dispatch.
4. **Entitlement middleware** — enforce plan limits on menu/item/template mutations.
5. **`/auth/me` enrichment** — always return canonical `plan` slug + `subscription_status` + `current_period_end`.
6. **`plans.product_type`** — migrate mall plans off slug heuristic.

### 9.2 Frontend (this repo — after backend)

1. **Owner checkout on `/dashboard/billing`** — create intent, redirect, poll status.
2. **Remove localStorage plan repair hack** in `userPlanStore.js` once server is authoritative.
3. **Sync `planCatalog.js` prices** from API or remove hardcoded `PLAN_PRICE_IQD`.
4. **Wire `patchSubscription` UI** — admin renew/cancel/grace extension.
5. **Plan edit UI** — use existing `adminApi.updatePlan`.
6. **Mall billing page** — mall owners lack equivalent of `/dashboard/billing`.
7. **Consolidate activation fallbacks** — UI calls one endpoint; backend handles authorization.
8. **Restaurant lead convert** — optional `plan_id` parity with mall convert.

### 9.3 Contract / documentation

1. Extend OpenAPI with checkout and gateway fields.
2. Document AlQaseh env vars in `.env.example` (API repo + frontend public URLs only).
3. Add sequence diagrams for checkout + webhook flows.

---

## 10. Recommended Integration Design

### 10.1 Target architecture

```mermaid
flowchart TB
    subgraph Frontend
        OB[Owner Billing Page]
        AD[Admin Console]
    end

    subgraph LaravelAPI
        BC[BillingController]
        BS[BillingService]
        PG[AlQasehGateway]
        WH[WebhookController]
        WHS[WebhookIngestService]
    end

    subgraph Data
        PI[payment_intents]
        PM[payments]
        SUB[subscriptions]
        WE[webhook_events]
    end

    subgraph External
        AQ[AlQaseh API]
    end

    OB -->|POST /billing/checkout| BC
    BC --> BS
    BS --> PG
    PG -->|create payment| AQ
    AQ -->|redirect URL| OB
    AQ -->|webhook| WH
    WH --> WHS
    WHS --> PI
    WHS --> PM
    WHS --> SUB
    WHS --> WE
    AD -->|manual payment / override| BS
```

### 10.2 Owner checkout sequence

```mermaid
sequenceDiagram
    participant Owner
    participant FE as Next.js
    participant API as Laravel
    participant AQ as AlQaseh

    Owner->>FE: Click Upgrade to Pro
    FE->>API: POST /billing/checkout { plan_id }
    API->>API: Create payment_intent (idempotency key)
    API->>AQ: Create payment request
    AQ-->>API: checkout_url
    API-->>FE: { intent_id, checkout_url }
    FE->>AQ: Redirect owner
    AQ-->>Owner: Payment UI
    AQ->>API: Webhook payment.succeeded
    API->>API: Activate/extend subscription
    Owner->>FE: Return to /dashboard/billing
    FE->>API: GET /billing/intents/{id}
    API-->>FE: status succeeded + updated plan
    FE->>API: GET /auth/me
```

### 10.3 API surface (proposed additions)

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| `POST` | `/billing/checkout` | Owner | Create payment intent |
| `GET` | `/billing/intents/{id}` | Owner | Poll checkout status |
| `GET` | `/billing/history` | Owner | Payment history |
| `POST` | `/webhooks/payments/alqaseh` | None (signed) | Gateway events |
| `POST` | `/admin/payments/{id}/refund` | Admin | Manual refund trigger |

Existing `POST /admin/subscriptions` remains for manual/comp activation.

### 10.4 Configuration

**Laravel `.env` (API project):**

```env
ALQASEH_ENV=sandbox
ALQASEH_MERCHANT_ID=
ALQASEH_API_KEY=
ALQASEH_API_SECRET=
ALQASEH_WEBHOOK_SECRET=
ALQASEH_BASE_URL=
BILLING_RETURN_URL=https://tawlah.rest/dashboard/billing
BILLING_CANCEL_URL=https://tawlah.rest/dashboard/billing
```

**Next.js `.env`:** No secret keys. Only `NEXT_PUBLIC_API_BASE_URL` (already present).

---

## 11. Production Rollout Strategy

### Phase 0 — Preconditions (2–3 weeks)

- [ ] Confirm Laravel billing tables match OpenAPI; audit live DB schema
- [ ] Obtain AlQaseh sandbox credentials and documentation
- [ ] Implement `payment_intents`, `webhook_events`, gateway columns (migrations)
- [ ] Build `BillingService` with unit tests
- [ ] Add backend entitlement enforcement on critical mutations

### Phase 1 — Sandbox integration (2 weeks)

- [ ] Implement `AlQasehGateway` + webhook handler in staging
- [ ] End-to-end test: checkout → webhook → subscription active
- [ ] Verify idempotency with simulated webhook retries
- [ ] Admin visibility: gateway payments appear in `/admin/subscriptions/payments`

### Phase 2 — Limited beta (2–4 weeks)

- [ ] Enable owner checkout for **restaurant Pro only** (feature flag)
- [ ] Keep manual activation for sales reps and admin
- [ ] Monitor: failed webhooks, intent expiration, `past_due` counts
- [ ] Reconcile daily: gateway settlement vs `payments` table

### Phase 3 — Mall plans (2 weeks)

- [ ] Add `product_type` migration; seed mall plans
- [ ] Mall owner billing page + checkout
- [ ] Mall convert flow: optional pay-before-activate

### Phase 4 — Production hardening

- [ ] Switch `ALQASEH_ENV=production`
- [ ] Alerting on webhook failures (Pager/email)
- [ ] Runbook for manual subscription repair
- [ ] Disable frontend localStorage plan overrides
- [ ] Invoice PDF generation (optional)
- [ ] Renewal cron: create intents or mark `past_due` after grace

### Phase 5 — Optimization

- [ ] Auto-renewal if AlQaseh supports recurring
- [ ] Sales commission linkage to `payment.succeeded` events
- [ ] Self-serve cancel/downgrade with `patchSubscription`

### Rollback plan

- Feature flag off → owners see current read-only billing page
- Manual activation continues unaffected
- Webhook handler can be disabled without stopping manual `POST /admin/payments`

---

## 12. Readiness Checklist Summary

| Area | Ready? |
|------|--------|
| Domain model (plans/subscriptions/payments) | ⚠️ Partial — schema exists, gateway fields missing |
| Manual activation (admin/sales/rep) | ✅ Operational |
| Owner self-serve payment | ❌ |
| Webhook infrastructure | ❌ |
| Idempotency | ❌ |
| Backend entitlements | ❌ |
| Mall billing | ⚠️ Manual only; weak plan typing |
| AlQaseh integration | ❌ |
| Production rollout | ❌ Blocked on backend Phase 0–1 |

---

## 13. Key File Reference

| Path | Role |
|------|------|
| `docs/admin/openapi-admin.yaml` | Billing API contract |
| `features/admin/admin.api.js` | Admin billing client |
| `features/sales/sales.api.js` | Sales manager activation |
| `features/menu/menu.api.js` | Rep activation routes |
| `app/rep/clients/ClientsWorkspace.jsx` | Sales activation UI + fallbacks |
| `app/admin/subscriptions/*` | Admin plans/subscriptions/payments |
| `app/admin/malls/create/page.jsx` | Mall provisioning + plan |
| `components/sales/ConvertMallModal.jsx` | Mall lead conversion + plan |
| `lib/permissions.js` | Feature gating |
| `lib/saas/planTiers.js` | Slug normalization |
| `store/userPlanStore.js` | Owner plan cache |
| `app/dashboard/billing/page.jsx` | Owner billing (read-only) |
| `lib/admin/clientSignals.js` | Payment/subscription warnings |

---

## 14. Conclusion

Tawlah/Safrah has invested in a **solid manual billing operations layer** — admin consoles, sales activation, plan gating, and an OpenAPI contract that anticipates gateway payments. That work is **reusable as the control plane** around automated collections.

The system is **not ready for AlQaseh integration** today because the **payment execution plane** does not exist: no intents, no webhooks, no gateway adapter, no payment-to-subscription correlation, and no server-side entitlement enforcement.

**Recommended next step:** Implement Phase 0 backend foundations in the Laravel API repository before any frontend checkout UI or AlQaseh SDK work. This frontend repository can remain unchanged until `POST /billing/checkout` and webhook processing are available in staging.

---

*This document is an audit-only deliverable. No code or functionality was modified.*
