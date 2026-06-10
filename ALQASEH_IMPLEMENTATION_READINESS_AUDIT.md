# AlQaseh Implementation Readiness Audit

**Product:** Tawlah / Safrah  
**Date:** 2026-06-10  
**Audit type:** Go / no-go for **implementation phase** (post-architecture, pre-coding)  
**Inputs:** `PAYMENT_GATEWAY_READINESS_REPORT.md`, `ALQASEH_INTEGRATION_ARCHITECTURE.md`, `ALQASEH_SANDBOX_TEST_PLAN.md`, codebase scan

---

## Verdict

| Question | Answer |
|----------|--------|
| **Ready to write production integration code?** | **No — conditional go** |
| **Ready to start Laravel sandbox spike?** | **Yes — with documented gaps** |
| **Ready for owner-facing checkout in production?** | **No** |

**Summary:** Architecture and provider validation are **sufficient to begin backend sandbox implementation**. Production rollout remains **blocked** on webhook MAC confirmation, sandbox E2E completion, server-side entitlements, and database migrations in the Laravel API (not in this repo).

---

## Readiness Scorecard

| Area | Score | Status |
|------|-------|--------|
| Business / product clarity | 95% | ✅ Manual + gateway coexistence defined |
| AlQaseh provider understanding | 85% | ⚠️ `p_sign` v2 algorithm unconfirmed |
| Tawlah billing domain model | 70% | ⚠️ Contract exists; gateway fields missing |
| Frontend readiness | 40% | ⚠️ Read-only billing; no checkout UI |
| Backend readiness (Laravel) | 15% | ❌ Not in repo; no gateway code |
| Database readiness | 10% | ❌ Migrations not created |
| Webhook infrastructure | 5% | ❌ No endpoint, no idempotency store |
| Sandbox validation executed | 25% | ⚠️ API probe only; E2E plan not run |
| CRM / Sales compatibility | 80% | ✅ Manual paths preserved in design |
| Mall safety model | 90% | ✅ Isolation rules documented |
| Security / compliance | 50% | ⚠️ PCI scope avoided (hosted page); MAC TBD |
| Operations / runbooks | 60% | ⚠️ Test plan exists; no prod runbook |

**Overall implementation readiness: 52% — architecture complete, execution not started**

---

## What Is Complete (Do Not Re-Audit)

### Documentation trilogy

| Document | Purpose | Status |
|----------|---------|--------|
| `PAYMENT_GATEWAY_READINESS_REPORT.md` | Generic billing gap analysis | ✅ Done |
| `ALQASEH_INTEGRATION_ARCHITECTURE.md` | Provider-specific design | ✅ Done |
| `ALQASEH_SANDBOX_TEST_PLAN.md` | Pre-prod validation checklist | ✅ Done |

### AlQaseh facts established (from official docs + OpenAPI + sandbox probe)

- Integration model: **Payment Context** → hosted pay page → webhook + redirect
- **No native recurring billing** — Tawlah owns subscription periods
- **IQD:** whole units as float (`25000` for 25,000 IQD) — not Tawlah `price_cents` fils model
- Authority: **webhook + GET payment** authoritative; **redirect UX-only**
- API: `POST /egw/payments/create`, `GET /egw/payments/{id}`, retry, revoke, reversal
- Sandbox: `api-test.alqaseh.com`, `pay-test.alqaseh.com`, test card documented
- Auth: HTTP Basic (Client id + secret)

### Tawlah platform assets reusable at implementation

| Asset | Location | Reuse |
|-------|----------|-------|
| Manual activation (admin/sales/rep) | `ClientsWorkspace.jsx`, admin clients | Keep unchanged |
| OpenAPI billing contract | `docs/admin/openapi-admin.yaml` | Extend |
| Plan tier normalization | `lib/saas/planTiers.js` | Until server entitlements |
| IQD display | `lib/currencyFormat.js` | Admin + owner UI |
| Owner billing shell | `app/dashboard/billing/page.jsx` | Add checkout CTA |
| Mall plan slugs | `mall_basic`, `mall_pro`, `mall_enterprise` | Add `product_type` in DB |
| Payment `source: gateway` enum | OpenAPI | Already reserved |

---

## What Is Not Implemented (Codebase Scan 2026-06-10)

| Expected artifact | Found? |
|-------------------|--------|
| `AlQasehClient` / gateway adapter | ❌ |
| `BillingService` / `PaymentService` | ❌ |
| `payment_contexts` table / model | ❌ |
| `webhook_events` table / model | ❌ |
| `POST /webhooks/alqaseh` | ❌ |
| `POST /billing/checkout` | ❌ |
| `ALQASEH_*` env vars | ❌ |
| Frontend checkout redirect | ❌ |
| Any `alqaseh` string in source | ❌ |

**This repository:** Next.js frontend only. **All payment execution code belongs in Laravel API.**

---

## Implementation Gates (Go / No-Go)

### Gate 0 — Start sandbox spike ✅ GO

**Allowed work:**

- Laravel `AlQasehClient` wrapping documented endpoints
- `payment_contexts` migration in API repo
- `POST /billing/checkout` returning `pay_url`
- Manual curl / Postman sandbox tests (A1, B1, E1 from test plan)

**Not required yet:** Frontend changes, production credentials, webhook MAC in prod

---

### Gate 1 — Webhook handler ⚠️ CONDITIONAL GO

**Blockers to resolve first:**

| Blocker | Owner | Action |
|---------|-------|--------|
| `p_sign` verification algorithm for v2 JSON webhooks | AlQaseh | Email `dev@alqaseh.com` |
| Public staging webhook URL | DevOps | ngrok or staging API HTTPS |
| Idempotency schema | Backend | `webhook_events` migration |

**Do not activate real subscriptions in staging until C1 + C6 pass.**

---

### Gate 2 — Staging E2E ❌ NO-GO (not executed)

**Required tests from `ALQASEH_SANDBOX_TEST_PLAN.md`:**

- [ ] B1 — Successful card payment
- [ ] C6 — Duplicate webhook
- [ ] C3 — Invalid signature rejected
- [ ] D3 — Redirect without webhook → GET reconcile
- [ ] G1/G2 — Retry and revoke
- [ ] K3 — Mall expiry does not affect restaurant owners
- [ ] L1–L4 — Manual path regression

**Current state:** Only automated probe — `POST /egw/payments/create` + `GET /egw/payments/{id}` with 25,000 IQD succeeded.

---

### Gate 3 — Owner beta ❌ NO-GO

**Requires Gate 2 plus:**

- [ ] Server-side entitlement enforcement on menu/item mutations
- [ ] `/auth/me` always returns canonical plan + subscription status
- [ ] Owner checkout on `/dashboard/billing` (restaurant Pro)
- [ ] Mall owner billing page (missing today)
- [ ] IQD amount converter tested for all plan prices
- [ ] Feature flag `billing.gateway_enabled`

---

### Gate 4 — Production ❌ NO-GO

**Requires Gate 3 plus:**

- [ ] Production AlQaseh credentials
- [ ] Production `api` / `pay` host URLs from merchant onboarding
- [ ] Webhook monitoring + alerting
- [ ] Reconciliation cron for missed webhooks
- [ ] Admin runbook for manual repair
- [ ] Legal/commercial sign-off with AlQaseh

---

## Implementation Sequence (Recommended)

```mermaid
gantt
    title AlQaseh Implementation Phases
    dateFormat  YYYY-MM-DD
    section Backend
    AlQasehClient + payment_contexts     :a1, 2026-06-10, 5d
    Webhook handler + idempotency        :a2, after a1, 5d
    BillingService.applyPaidPeriod       :a3, after a2, 4d
    Server entitlements                    :a4, after a3, 7d
    section Validation
    Sandbox E2E test plan                :b1, after a2, 5d
    p_sign confirmation from AlQaseh       :b2, 2026-06-10, 14d
    section Frontend
    Owner checkout UI                      :c1, after b1, 4d
    Mall billing page                      :c2, after c1, 3d
    section Rollout
    Staging beta flag                      :d1, after c1, 7d
    Production                             :d2, after d1, 14d
```

### Phase 1 — Backend core (Laravel API repo)

1. `payment_contexts` + `webhook_events` migrations
2. Extend `payments`, `subscriptions`, `plans` per architecture doc
3. `AlQasehClient` — create, get, retry, revoke
4. `PaymentService::createContext()`
5. `POST /billing/checkout` + `GET /billing/checkout/{payment_id}`
6. IQD `BillingAmount` converter (`plan.price_cents` → AlQaseh float)

### Phase 2 — Webhook + billing activation

1. `POST /webhooks/alqaseh` with `p_sign` verification
2. `BillingService::applyPaidPeriod()` on `succeeded`
3. Idempotency via `billing_applied_at` + `webhook_events`
4. Reconciliation command: poll `prepared` contexts via GET

### Phase 3 — Preserve manual path

1. No changes to rep/sales/admin activation routes
2. Add `activation_source` on subscriptions
3. Conflict rule: gateway payment extends manual period

### Phase 4 — Frontend (this repo)

1. `/dashboard/billing` — "Pay with card" → redirect to `pay_url`
2. Return handler — poll `GET /billing/checkout/{id}`, refresh `/auth/me`
3. Mall owner billing page (parity)
4. Remove reliance on `userPlanStore` localStorage repair once API authoritative

### Phase 5 — Sandbox E2E + staging beta

Execute full `ALQASEH_SANDBOX_TEST_PLAN.md` exit criteria.

---

## Risk Register (Implementation-Specific)

| ID | Risk | Likelihood | Impact | Mitigation |
|----|------|------------|--------|------------|
| R1 | `p_sign` algorithm differs from legacy MAC docs | High | High | Confirm with AlQaseh before Gate 1 prod |
| R2 | IQD cents vs float billing errors | Medium | High | Converter + J1/J2 tests per plan |
| R3 | Webhook delivery failures | Medium | High | GET reconciliation cron |
| R4 | Double subscription on retry | Low | Critical | `billing_applied_at` + idempotency |
| R5 | Mall expiry cascades to restaurants | Low | Critical | `BillingService` product_type guards |
| R6 | Frontend entitlements bypass | High | High | Phase 1 parallel: API enforcement |
| R7 | Wallet methods expected but unavailable | Medium | Medium | Don't market wallets until AlQaseh confirms |
| R8 | Laravel API repo out of sync with OpenAPI | Medium | Medium | Schema audit before migrations |

---

## Open Questions (Must Close Before Production)

| # | Question | Status | Owner |
|---|----------|--------|-------|
| 1 | v2 webhook `p_sign` verification steps | **Open** | AlQaseh support |
| 2 | `order_id` numeric-only (legacy) vs alphanumeric (v2) | **Open** | AlQaseh support |
| 3 | Production API / pay host URLs | **Open** | Merchant onboarding |
| 4 | Webhook retry count and interval | **Open** | AlQaseh support |
| 5 | Payment methods on hosted page (cards vs wallets) | **Open** | Sandbox visual + AlQaseh |
| 6 | `token_expiry_in_hour` default and max | **Open** | AlQaseh support |
| 7 | Laravel API repo location and deployment pipeline | **Open** | Tawlah team |
| 8 | IQD: store `price_cents` as whole dinars or true minor units | **Open** | Tawlah team — document in migration |

---

## Repository Ownership Matrix

| Work item | Repo | This Safrah repo? |
|-----------|------|-------------------|
| AlQasehClient, webhooks, migrations | Laravel API | No |
| `POST /billing/checkout` | Laravel API | No |
| Server entitlements | Laravel API | No |
| Owner checkout UI | Next.js | **Yes** |
| Manual activation UI | Next.js | **Yes** (no change) |
| OpenAPI extension | Docs in either | Extend `docs/admin/openapi-admin.yaml` |
| Env `ALQASEH_*` secrets | Laravel API | Never in Next.js |

---

## Minimum Viable Implementation (MVI) Definition

**MVI = Restaurant owner can pay for Pro online in staging, with manual path intact.**

| Component | Required for MVI? |
|-----------|-------------------|
| `payment_contexts` | Yes |
| `webhook_events` | Yes |
| `AlQasehClient` | Yes |
| Webhook handler | Yes |
| `BillingService.applyPaidPeriod` | Yes |
| Reversal/refund admin UI | No (post-MVI) |
| Mall owner checkout | No (post-MVI) |
| Auto-renewal cron | No (manual renewal reminder post-MVI) |
| Invoices PDF | No |
| Rep attribution in `custom_data` | No (post-MVI) |
| Server entitlements | **Strongly recommended** — ship in MVI or immediately after |

---

## Checklist: Ready to Open First Implementation PR?

Use this before the first billing PR in Laravel API:

### Prerequisites

- [x] Provider architecture documented
- [x] Sandbox credentials known
- [x] API endpoints mapped from OpenAPI
- [x] Manual activation coexistence designed
- [ ] Laravel API repo checked out and deployable to staging
- [ ] `p_sign` verification spike completed OR stubbed with fail-closed in non-prod
- [ ] Team agrees IQD amount mapping (`25000` IQD = `amount: 25000`)

### First PR scope (suggested)

- [ ] Migration: `payment_contexts`
- [ ] `AlQasehClient::createContext()` + `getPayment()`
- [ ] `POST /billing/checkout` (feature-flagged)
- [ ] Unit tests with mocked HTTP
- [ ] No webhook handler yet (PR 2)

### Explicitly out of scope for first PR

- Frontend checkout button
- Production credentials
- Subscription auto-renewal
- Disabling manual activation

---

## Conclusion

| Phase | Status |
|-------|--------|
| **Discovery & architecture** | ✅ Complete |
| **Provider validation (docs)** | ✅ Complete |
| **Sandbox E2E execution** | ❌ Not started |
| **Implementation** | ❌ Not started |
| **Production** | ❌ Blocked |

**Recommendation:** Proceed with **Gate 0** — Laravel sandbox spike (`AlQasehClient` + `payment_contexts` + checkout endpoint) in parallel with contacting AlQaseh for `p_sign` v2 confirmation and executing **B1/C6** from the sandbox test plan.

Do **not** enable owner-facing production checkout until Gate 2 exit criteria are met and server-side entitlements enforce plan limits.

---

## Related Documents

- [PAYMENT_GATEWAY_READINESS_REPORT.md](./PAYMENT_GATEWAY_READINESS_REPORT.md)
- [ALQASEH_INTEGRATION_ARCHITECTURE.md](./ALQASEH_INTEGRATION_ARCHITECTURE.md)
- [ALQASEH_SANDBOX_TEST_PLAN.md](./ALQASEH_SANDBOX_TEST_PLAN.md)
- [AlQaseh Docs](https://docs.alqaseh.com/)

---

*Audit only. No code, database, or configuration changes were made.*
