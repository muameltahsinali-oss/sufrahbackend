# AlQaseh Sandbox Test Plan

**Product:** Tawlah / Safrah  
**Gateway:** Al Qaseh Payment Gateway v2.0 (Sandbox)  
**Date:** 2026-06-10  
**Companion:** `ALQASEH_INTEGRATION_ARCHITECTURE.md`  
**Phase:** Pre-implementation validation — no production code required

---

## Purpose

Validate AlQaseh sandbox behavior **before** implementing Tawlah billing integration. Tests confirm documented flows, authority rules (webhook vs redirect vs API), and coexistence with manual activation.

**Sandbox endpoints:**

| Resource | URL |
|----------|-----|
| API | `https://api-test.alqaseh.com/v1` |
| Hosted pay page | `https://pay-test.alqaseh.com/pay/{token}` |
| Auth | HTTP Basic — credentials in [Payment API docs](https://docs.alqaseh.com/payment-api) |
| Test card | PAN `5341432900077803`, CVV `971`, EXP `01-2027` |

**Support contact:** dev@alqaseh.com

---

## Prerequisites

### Environment

- [ ] Sandbox merchant credentials obtained (not only public test creds if merchant-specific keys required for `p_sign`)
- [ ] HTTPS webhook receiver available (ngrok / staging API with public URL)
- [ ] `webhook_url` reachable from AlQaseh servers
- [ ] `redirect_url` points to Tawlah staging billing page
- [ ] Clock sync on server (legacy docs: timestamp skew ≤ 1 hour)

### Tools

- [ ] HTTP client (curl, Postman, or Insomnia) with Basic Auth
- [ ] DB access to staging `payment_contexts`, `webhook_events`, `subscriptions`, `payments`
- [ ] Log viewer for webhook payloads (redact secrets)
- [ ] Optional: webhook capture tool (e.g. webhook.site) for isolated payload inspection

### Test data

| Entity | Suggested value |
|--------|-----------------|
| Restaurant owner | Staging user with `role: owner`, plan `free` |
| Mall owner | Staging user with `role: mall_owner` |
| Restaurant plan | `pro` — 25,000 IQD |
| Mall plan | `mall_pro` (or lowest paid mall tier) |
| `order_id` prefix | `TWL-SBX-{timestamp}-{seq}` |

---

## Test Matrix Overview

| # | Category | Tests |
|---|----------|-------|
| A | Payment Context creation | A1–A5 |
| B | Hosted checkout | B1–B4 |
| C | Webhook processing | C1–C6 |
| D | Redirect handling | D1–D3 |
| E | API verification | E1–E3 |
| F | Failure paths | F1–F5 |
| G | Retry / revoke | G1–G3 |
| H | Reversal (refund) | H1–H2 |
| I | Idempotency & concurrency | I1–I3 |
| J | IQD & amount | J1–J3 |
| K | Mall vs restaurant | K1–K3 |
| L | Manual activation coexistence | L1–L4 |
| L | CRM / attribution | M1–M3 |

---

## A. Payment Context Creation

### A1 — Create Retail payment context (restaurant Pro)

**Steps:**

1. `POST /egw/payments/create` with:
   ```json
   {
     "amount": 25000,
     "currency": "IQD",
     "description": "Tawlah Pro Monthly",
     "order_id": "TWL-SBX-A1-001",
     "redirect_url": "https://staging.tawlah.rest/dashboard/billing",
     "webhook_url": "https://{staging}/api/webhooks/alqaseh",
     "transaction_type": "Retail"
   }
   ```
2. Basic Auth with sandbox credentials

**Expected:**

- [ ] HTTP `201`
- [ ] Body contains `payment_id` (string) and `token` (string)
- [ ] `GET /egw/payments/{payment_id}` returns `payment_status: prepared`
- [ ] `amount: 25000`, `currency: IQD`
- [ ] `order_id` echoed correctly

**Pass criteria:** Context created; pay URL constructible as `https://pay-test.alqaseh.com/pay/{token}`

---

### A2 — Create mall plan payment context

Same as A1 with mall plan amount and `custom_data: { "product_type": "mall", "plan_slug": "mall_pro" }` if supported.

**Expected:**

- [ ] `201` with `payment_id` + `token`
- [ ] Amount matches `mall_pro` DB price after IQD conversion

---

### A3 — Reject missing required fields

Omit `redirect_url` or `transaction_type`.

**Expected:**

- [ ] HTTP `400`
- [ ] Error body with `err` / `error_code` per `coerr.StringError` schema

---

### A4 — Reject invalid auth

Use wrong Client Secret.

**Expected:**

- [ ] HTTP `401`

---

### A5 — Duplicate order_id behavior

Create two contexts with same `order_id` (if allowed by sandbox).

**Expected (document):**

- [ ] Record whether second create succeeds or returns `duplicated` status on payment
- [ ] Tawlah must enforce unique `order_id` at application layer regardless

---

## B. Hosted Checkout

### B1 — Successful card payment (happy path)

**Steps:**

1. Complete A1
2. Open `https://pay-test.alqaseh.com/pay/{token}` in browser
3. Enter test card PAN `5341432900077803`, CVV `971`, EXP `01-2027`
4. Submit payment

**Expected:**

- [ ] Redirect to `redirect_url` with query params `payment_id`, `order_id`, `status`
- [ ] `status` = `Success` (document exact casing)
- [ ] Webhook POST received at `webhook_url` (see C1)
- [ ] `GET /egw/payments/{payment_id}` shows `payment_status: succeeded`

---

### B2 — Declined card (if test PAN available)

Use invalid card or document sandbox decline trigger with AlQaseh support.

**Expected:**

- [ ] Redirect `status` = `Failed` (or equivalent)
- [ ] Webhook with non-success `payment_status`
- [ ] `GET /egw/payments/{id}` reflects `declined` or `failed`
- [ ] **No subscription activation** in Tawlah (once integrated)

---

### B3 — Customer abandons checkout

Create context, open pay page, close browser without paying.

**Expected:**

- [ ] Context remains `prepared` until expiry
- [ ] No webhook
- [ ] After `token_expiry_in_hour` (if set), status becomes `expired` — verify via GET

---

### B4 — Pay page with expired/revoked token

Revoke context (G2), then open pay URL.

**Expected:**

- [ ] Pay page shows error or refuses payment
- [ ] No successful charge

---

## C. Webhook Processing

### C1 — Webhook on success

**Steps:** Complete B1; capture raw webhook POST body.

**Expected payload fields (documented):**

- [ ] `payment_status` present
- [ ] `amount`, `currency`, `order_id`
- [ ] `p_sign`, `nonce`, `timestamp`
- [ ] `rrn`, `approval`, `rc` (may be empty on pending)
- [ ] `terminal_id`, `trtype`

**Tawlah handler (when built):**

- [ ] Verify `p_sign` before any activation
- [ ] Persist `webhook_events` row
- [ ] Update `payment_contexts.status`
- [ ] Apply subscription **once**

---

### C2 — Webhook on failure

Complete B2 or F1.

**Expected:**

- [ ] Webhook received with failed/declined status
- [ ] No subscription activation
- [ ] `payments` row not created with `succeeded` (or created as failed audit only — team decision)

---

### C3 — Invalid signature

Replay C1 payload with corrupted `p_sign`.

**Expected:**

- [ ] Handler rejects (401/403)
- [ ] No subscription activation
- [ ] Alert logged

---

### C4 — Unknown order_id

POST fabricated webhook with random `order_id`.

**Expected:**

- [ ] Handler rejects or quarantines
- [ ] No subscription side effects

---

### C5 — Amount mismatch

If handler enforced: webhook `amount` differs from stored context.

**Expected:**

- [ ] Reject activation; flag for admin review

---

### C6 — Webhook retry (duplicate delivery)

Replay identical C1 webhook body twice.

**Expected:**

- [ ] First: subscription activated
- [ ] Second: HTTP 200, no duplicate `payments`, no period double-extension
- [ ] `webhook_events` shows duplicate with `already_processed`

---

## D. Redirect Handling

### D1 — Success redirect params

After B1, inspect browser URL.

**Expected:**

- [ ] Contains `payment_id`, `order_id`, `status`
- [ ] Frontend shows "processing" until internal API confirms (not instant Pro access from URL alone)

---

### D2 — Failed redirect params

After B2.

**Expected:**

- [ ] `status` indicates failure
- [ ] UI shows retry option (links to new checkout or `POST /egw/payments/retry`)

---

### D3 — Redirect without webhook (simulated)

Block webhook URL temporarily; complete B1; rely on redirect + polling.

**Expected:**

- [ ] `GET /egw/payments/{payment_id}` returns `succeeded`
- [ ] Reconciliation job or poll endpoint activates subscription
- [ ] Confirms redirect alone is insufficient but API GET is valid fallback

---

## E. API Verification

### E1 — GET payment by payment_id

`GET /egw/payments/{payment_id}` after create, during checkout, after success.

**Expected:**

- [ ] Status transitions observable: `prepared` → `succeeded`
- [ ] Fields match webhook payload

---

### E2 — GET payment info by token

`GET /egw/payments/info/{token}`

**Expected:**

- [ ] Returns limited info: `amount`, `currency`, `description`, `payment_status`
- [ ] Suitable for pre-checkout display validation

---

### E3 — Payment history

`GET /egw/payments/history?order_id={order_id}`

**Expected:**

- [ ] Lists created payment
- [ ] Filterable by `payment_status`

---

## F. Failure Paths

### F1 — Failed payment

See B2.

**Checklist:**

- [ ] Context status `failed` or `declined`
- [ ] No billing side effects
- [ ] Owner can retry (G1)

---

### F2 — Cancelled payment

Customer explicitly cancels on pay page (if UI offers cancel).

**Expected:**

- [ ] Document `status` on redirect
- [ ] No subscription activation

---

### F3 — Expired payment context

Create with short `token_expiry_in_hour: 1` (if supported); wait without paying.

**Expected:**

- [ ] `GET` shows `expired`
- [ ] Retry available via G1

---

### F4 — Timeout / unknown

Simulate by closing connection mid-checkout or document `unknown` status handling.

**Expected:**

- [ ] Reconciliation via GET before giving up
- [ ] No duplicate create with same `order_id` if retry used

---

### F5 — Network timeout on create

Simulate timeout calling `POST /egw/payments/create`.

**Expected (per best practices):**

- [ ] Client retries with exponential backoff
- [ ] No orphan duplicate if same `order_id` rejected

---

## G. Retry and Revoke

### G1 — Retry failed/expired payment

`POST /egw/payments/retry` with `{ "payment_id": "..." }`

**Expected:**

- [ ] New `token` and `payment_id` returned (per docs)
- [ ] Status `retried`
- [ ] New pay URL works for B1 flow

---

### G2 — Revoke prepared payment

`POST /egw/payments/revoke` with `{ "payment_id": "..." }` before customer pays.

**Expected:**

- [ ] Status `revoked`
- [ ] Pay page unusable (B4)
- [ ] No webhook on revoke alone

---

### G3 — Retry after success (negative)

Attempt retry on `succeeded` payment.

**Expected:**

- [ ] API returns error — cannot retry succeeded

---

## H. Reversal (Refund Path)

### H1 — Reversal after successful Retail payment

**Steps:**

1. Complete B1
2. `POST /egw/payments/process-reversal/{token}` with token from succeeded context

**Expected:**

- [ ] Document response and resulting `payment_status`
- [ ] Tawlah admin workflow: shorten subscription or mark refunded
- [ ] Confirm with AlQaseh whether token is original or post-success token

---

### H2 — Reversal on unprepared payment (negative)

Call reversal on `prepared` context.

**Expected:**

- [ ] Error — reversal only for completed/capturable states

---

## I. Idempotency and Concurrency

### I1 — Duplicate webhook

See C6.

### I2 — Concurrent webhooks

Fire two identical webhooks in parallel.

**Expected:**

- [ ] Exactly one subscription extension
- [ ] DB unique constraint on `webhook_events.gateway_event_id` prevents races

### I3 — Concurrent checkout creates

Same user double-clicks "Upgrade" — two create calls with different `order_id`s.

**Expected:**

- [ ] Two `prepared` contexts allowed
- [ ] Only paid context activates; orphan contexts revoked or expired

---

## J. IQD and Amount Validation

### J1 — Pro plan amount 25,000 IQD

Create with `amount: 25000`.

**Expected:**

- [ ] Accepted (validated 2026-06-10)
- [ ] Webhook `amount` matches
- [ ] Tawlah `payments.amount_cents` stores consistent value (document mapping)

---

### J2 — Mall enterprise price

Create with mall enterprise DB price.

**Expected:**

- [ ] AlQaseh accepts amount
- [ ] No decimal fils unless plan price has decimals

---

### J3 — Wrong currency (negative)

Create with `currency: "USD"` if merchant not configured for USD.

**Expected:**

- [ ] Document sandbox behavior (reject or accept)

---

## K. Mall vs Restaurant

### K1 — Restaurant owner checkout

Owner `role: owner` purchases `pro`.

**Expected:**

- [ ] Subscription on restaurant owner `user_id`
- [ ] `product_type: restaurant` in context
- [ ] Entitlements: `lib/permissions.js` Pro limits

---

### K2 — Mall owner checkout

Mall owner purchases `mall_pro`.

**Expected:**

- [ ] Subscription on `mall_owner` user
- [ ] Mall dashboard features enabled
- [ ] **No change** to independent restaurant owner subscriptions

---

### K3 — Mall expiry isolation

Manually expire mall_owner subscription in staging DB.

**Expected:**

- [ ] Mall dashboard gated
- [ ] Independent restaurant Pro menus still operational
- [ ] Pivot `subscription_ends_at` unchanged unless mall admin acts

---

## L. Manual Activation Coexistence

### L1 — Manual activate without payment

Admin `POST /admin/subscriptions` for free → Pro.

**Expected:**

- [ ] Works unchanged
- [ ] `activation_source: manual`
- [ ] No `payment_contexts` row required

---

### L2 — Manual payment + manual activate

Sales rep activates; admin records `POST /admin/payments` manual.

**Expected:**

- [ ] Unchanged from current MVP
- [ ] `payments.source: manual`

---

### L3 — Gateway pay after manual Pro

User already has manual Pro; completes B1.

**Expected:**

- [ ] Subscription period **extended**, not duplicated
- [ ] `activation_source` → `mixed` or remains manual with gateway payment linked

---

### L4 — Admin override during pending checkout

User has `prepared` context; admin assigns Pro manually.

**Expected:**

- [ ] Document policy: allow comp + revoke AlQaseh context (G2)
- [ ] If user later pays, idempotency prevents double extension

---

## M. CRM and Attribution

### M1 — Self-serve (no rep)

Checkout without `rep_id` in `custom_data`.

**Expected:**

- [ ] `activation_source: gateway`
- [ ] No rep commission event

---

### M2 — Rep-attributed checkout

Create context with `custom_data: { "rep_id": 42, "lead_id": 100 }`.

**Expected:**

- [ ] On success, attribution recorded
- [ ] Lead status updated if `lead_id` present
- [ ] Sales KPI `subscriptions_paid_online` incremented

---

### M3 — Mall lead convert + later payment

Convert mall lead with manual activation deferred; mall owner pays via gateway.

**Expected:**

- [ ] Mall created
- [ ] Payment activates mall plan subscription
- [ ] Convert flow and payment flow reconciled in admin UI

---

## End-to-End Scenarios (Smoke Tests)

### E2E-1 — Restaurant owner self-upgrade

```mermaid
sequenceDiagram
    participant O as Owner
    participant T as Tawlah Staging
    participant A as AlQaseh Sandbox

    O->>T: Start checkout Pro
    T->>A: Create context
    O->>A: Pay test card
    A->>T: Webhook succeeded
    A->>O: Redirect Success
    O->>T: Poll billing status
    T-->>O: Plan Pro active
```

**Pass:**

- [ ] Full flow < 5 minutes
- [ ] `/auth/me` returns Pro
- [ ] Analytics unlocked

---

### E2E-2 — Failed pay → retry → success

- [ ] Decline or fail first attempt
- [ ] Retry via API
- [ ] Second attempt succeeds
- [ ] Single subscription period added

---

### E2E-3 — Webhook down → reconcile

- [ ] Webhook blocked
- [ ] Payment succeeds
- [ ] Cron/poll `GET /egw/payments/{id}` activates
- [ ] Webhook unblocked — duplicate ignored

---

### E2E-4 — Manual path regression

- [ ] Rep creates owner + activates Pro without AlQaseh
- [ ] Admin records cash payment
- [ ] No regression from current MVP

---

## Test Execution Log Template

| Test ID | Date | Tester | Environment | Result | Notes | Evidence |
|---------|------|--------|-------------|--------|-------|----------|
| A1 | | | sandbox | PASS/FAIL | | payment_id: |
| B1 | | | sandbox | | | screenshot |
| C6 | | | staging | | | webhook log |
| ... | | | | | | |

---

## Exit Criteria (Ready for Implementation)

Sandbox validation is **complete** when:

- [ ] B1 successful payment confirmed end-to-end (webhook + GET + redirect documented)
- [ ] C6 duplicate webhook handled safely
- [ ] C3 invalid `p_sign` rejection confirmed
- [ ] D3 redirect-without-webhook fallback via GET verified
- [ ] G1 retry and G2 revoke behave per docs
- [ ] J1 IQD 25,000 amount confirmed
- [ ] K3 mall/restaurant isolation verified on staging
- [ ] L1–L4 manual paths regression-free
- [ ] `p_sign` verification algorithm documented by AlQaseh support
- [ ] Production credentials and URLs scheduled

---

## Rollback During Sandbox Testing

| Issue | Action |
|-------|--------|
| Bad webhook deploy | Disable route; manual activate users |
| Wrong amounts charged in test | Use revoke before pay; reversal after pay |
| Duplicate activations found | Fix idempotency; manually patch subscriptions in staging |

---

## References

- [Payment API](https://docs.alqaseh.com/payment-api)
- [Webhook and Redirection](https://docs.alqaseh.com/webhook-and-redirection)
- [Support and Best Practices](https://docs.alqaseh.com/support-and-best-practices)
- [OpenAPI (Scalar)](https://docs.alqaseh.com/api)
- `ALQASEH_INTEGRATION_ARCHITECTURE.md`
- `PAYMENT_GATEWAY_READINESS_REPORT.md`

---

*Test plan only. No code or database changes were made.*
