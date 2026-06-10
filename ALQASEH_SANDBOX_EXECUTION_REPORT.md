# AlQaseh Sandbox E2E Execution Report

**Product:** Tawlah / Sufrah  
**Date:** 2026-06-10  
**Environment:** AlQaseh Sandbox (`api-test.alqaseh.com`)  
**Executor:** Automated local validation + real AlQaseh API calls  
**Companion:** [ALQASEH_SANDBOX_TEST_PLAN.md](./ALQASEH_SANDBOX_TEST_PLAN.md)

---

## Executive Summary

| Step | Result | Notes |
|------|--------|-------|
| AlQaseh API connectivity | ✅ PASS | Direct `POST /egw/payments/create` |
| Laravel checkout creation | ✅ PASS | `POST /api/billing/checkout` |
| Hosted pay redirect URL | ✅ PASS | Valid `pay-test.alqaseh.com/pay/{token}` |
| Browser card payment (automated) | ⚠️ PARTIAL | Pay page loads; card automation did not complete in headless run |
| Inbound webhook from AlQaseh | ⚠️ N/A (local) | `127.0.0.1` not reachable by AlQaseh servers |
| Webhook handler + activation | ✅ PASS | Signed local POST → subscription activated |
| `/auth/me` plan update | ✅ PASS | `plan: pro`, `subscription_status: active` |
| Admin payments visibility | ✅ PASS | Gateway row visible with `source=gateway` |

**Overall sandbox E2E:** **CONDITIONAL PASS** — integration path validated end-to-end on Laravel + AlQaseh sandbox. Full unattended card capture requires staging with public HTTPS webhook URL.

---

## Environment

| Setting | Value |
|---------|-------|
| API base | `https://api-test.alqaseh.com/v1` |
| Pay base | `https://pay-test.alqaseh.com` |
| Client ID | `public_test` (AlQaseh docs) |
| Laravel API | `http://127.0.0.1:8000/api` |
| Feature flag | `BILLING_GATEWAY_ENABLED=true` |
| Test owner | `+9647709990001` (id: 26) |
| Test plan | `pro` (id: 4, 25,000 IQD) |

**Fixes applied during execution:**

1. `ALQASEH_VERIFY_SSL=false` — Windows PHP curl CA bundle issue
2. Shorter `gateway_order_id` format — AlQaseh rejected UUID-length `order_id` (HTTP 400 value too long)

---

## Test A — Direct AlQaseh Payment Context

**Request:** `POST /egw/payments/create`

```json
{
  "amount": 25000,
  "currency": "IQD",
  "description": "Tawlah Pro Sandbox E2E",
  "order_id": "TWL-SBX-E2E-001",
  "transaction_type": "Retail"
}
```

**Response:**

| Field | Value |
|-------|-------|
| HTTP | 201 |
| `payment_id` | `29547000072874891957` |
| `token` | returned (hosted pay URL constructible) |
| `GET` status | `prepared` |
| `amount` | `25000` IQD |

✅ **PASS**

---

## Test B — Laravel Checkout Creation

**Request:** `POST /api/billing/checkout`

```json
{ "plan_id": 4 }
```

**Authorization:** Bearer token (owner `sandbox-e2e`)

**Response (201):**

| Field | Value |
|-------|-------|
| `payment_id` (internal) | `2` |
| `status` | `pending` |
| `gateway_status` | `prepared` |
| `pay_url` | `https://pay-test.alqaseh.com/pay/{token}` |
| `gateway_payment_id` | `295470000728744244236` |
| `gateway_order_id` | `TWL-20260610100036-6115` |
| `amount_cents` | `2_500_000` (25,000 IQD) |

**DB row:** `payments.source=gateway`, `status=pending` before webhook.

✅ **PASS**

---

## Test C — Redirect / Hosted Pay Page

**Action:** Open `pay_url` in headless Chromium (`scripts/alqaseh-sandbox-e2e.mjs`)

| Check | Result |
|-------|--------|
| Pay page loads | ✅ HTTP 200 |
| Final browser URL | Remained on pay page (card form not auto-submitted) |
| AlQaseh `GET` after attempt | `payment_status: prepared` (no card charge) |

⚠️ **PARTIAL** — Redirect target is valid; **real card payment** requires manual completion on hosted UI or improved E2E selectors on staging.

**Test card (documented):** PAN `5341432900077803`, CVV `971`, EXP `01/2027`

---

## Test D — Webhook Receipt

### D1 — Inbound from AlQaseh (production-like)

| Check | Result |
|-------|--------|
| `webhook_url` configured | `http://127.0.0.1:8000/api/webhooks/alqaseh` |
| AlQaseh delivery | ❌ Not possible to localhost |

### D2 — Handler validation (signed local POST)

Simulated succeeded webhook with HMAC `p_sign` matching `ALQASEH_WEBHOOK_SECRET`:

| Field | Value |
|-------|-------|
| HTTP response | `200` |
| Body | `{"ok":true,"message":"Subscription activated."}` |
| Duplicate replay | Returns `Already processed` (idempotent) |

✅ **PASS** (handler logic; not AlQaseh-origin delivery)

**Staging requirement:** Public HTTPS URL (e.g. `https://api-staging.tawlah.rest/api/webhooks/alqaseh`) for true C1 webhook test.

---

## Test E — Subscription Activation

After webhook handler:

| Entity | Before | After |
|--------|--------|-------|
| `subscriptions.status` | none | `active` |
| `subscriptions.plan_id` | — | `4` (pro) |
| `activation_source` | — | `gateway` |
| `current_period_end` | — | `2026-07-10` |
| `payments.status` | `pending` | `succeeded` |
| `billing_applied_at` | null | set |
| `payments.subscription_id` | null | `4` |

**`GET /api/auth/me`:**

```json
{
  "plan": "pro",
  "subscription_status": "active"
}
```

✅ **PASS**

---

## Test F — Admin Visibility

**Request:** `GET /api/admin/payments?status=succeeded`

Gateway payment row returned:

| Column | Value |
|--------|-------|
| `source` | `gateway` |
| `gateway` | `alqaseh` |
| `gateway_payment_id` | `295470000728744244236` |
| `gateway_order_id` | `TWL-20260610100036-6115` |
| `status` | `succeeded` |
| `billing_applied_at` | set |
| `plan.slug` | `pro` |

Default admin list (no filter) hides `pending` gateway rows — succeeded gateway payment appears when filtered or after settlement.

✅ **PASS**

---

## Test G — Checkout Poll Endpoint

**Request:** `GET /api/billing/checkout/2`

| Field | Value |
|-------|-------|
| `billing_applied` | `true` |
| `is_terminal` | `true` |
| `status` | `succeeded` |

✅ **PASS** — suitable for frontend post-redirect polling.

---

## Issues Discovered

| # | Issue | Severity | Resolution |
|---|-------|----------|------------|
| 1 | PHP curl SSL CA on Windows | High (local) | `ALQASEH_VERIFY_SSL=false` for sandbox dev |
| 2 | UUID `order_id` rejected by AlQaseh | High | Use `TWL-{YmdHis}-{seq}` format |
| 3 | Local webhook unreachable | Expected | Use staging + HTTPS for real delivery |
| 4 | Headless pay page automation | Medium | Manual card entry or staging Playwright |
| 5 | `backend/` gitignored | Process | Backend billing code lives in `backend/` — not in main git remote |

---

## Artifacts

| Script | Purpose |
|--------|---------|
| `scripts/alqaseh-sandbox-bootstrap.php` | Create owner/admin tokens |
| `scripts/alqaseh-sandbox-verify.php` | Dump payment + subscription state |
| `scripts/alqaseh-sandbox-e2e.mjs` | Pay page + signed webhook simulation |

---

## Recommendations Before Production

1. Deploy API to staging with **public HTTPS** webhook URL
2. Run **manual card payment** on hosted page (test card above)
3. Confirm **real AlQaseh `p_sign`** algorithm with `dev@alqaseh.com` (may differ from local HMAC test secret)
4. Set `ALQASEH_VERIFY_SSL=true` on Linux production hosts with proper CA bundle
5. Un-ignore or split `backend/` into deployable repo if billing API should ship with frontend

---

## Sign-Off

| Gate | Status |
|------|--------|
| Sandbox API create | ✅ |
| Tawlah checkout API | ✅ |
| Webhook handler | ✅ |
| Subscription engine | ✅ |
| Admin ledger | ✅ |
| Real card + AlQaseh-origin webhook | ⏳ Staging HTTPS required |

**Verdict:** Ready for **staging deployment E2E** with public webhook URL. Local sandbox validates integration wiring with high confidence.

---

*Executed 2026-06-10 against AlQaseh sandbox and local Laravel API.*
