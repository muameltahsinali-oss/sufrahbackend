# Reseller Platform — Phase 1.5 Implementation Report

**Project:** Tawlah / Sufrah Partner Platform  
**Date:** 2026-07-05  
**Scope:** Upgrade Reseller MVP → production-ready Partner Platform (backward-compatible extension)  
**Reference baseline:** `docs/RESELLER_PROGRAM_IMPLEMENTATION_AR.md` (MVP Phase 1)

---

## Executive Summary

Phase 1.5 extends the existing Reseller MVP without replacing it. The platform now treats **restaurant/menu ownership** as the source of truth for commissions, supports **pending ownership transfers** with owner acceptance, adds a **wallet + settlement lifecycle**, **referral tracking**, **mini CRM**, **portfolio**, **analytics**, **notifications**, and **audit logging**.

Backend changes live in **`sufrahlogic`**; frontend in **`Safrah`**. All existing reseller routes remain; new endpoints are additive except for one **intentional behavioral change** on menu transfer (see Breaking Changes).

**Production Readiness Score: 79 / 100**

| Area | Score | Notes |
|------|-------|-------|
| Backend architecture | 85 | Services layered; migration backfills legacy data |
| API completeness | 82 | 20+ new routes; collaborator + settlement covered |
| Frontend UX | 76 | Core pages done; wizard is basics-only |
| Security | 78 | IDOR checks on menus; formal policy pass pending |
| Operations | 72 | Cron scheduled; refund hook stub only |
| Tests | 70 | 3 feature tests pass (with .env warnings locally) |

---

## Feature Checklist

| # | Feature | Status |
|---|---------|--------|
| 1 | Restaurant ownership via `menus.reseller_id` | ✅ Done |
| 2 | Pending ownership transfer + `transfer_status` | ✅ Done |
| 3 | Collaborator permissions (owner-controlled) | ⚠️ Backend + API; owner dashboard UI pending |
| 4 | Referral `/r/{code}` + cookies/UTM | ✅ Done |
| 5 | Mini CRM pipeline | ✅ Done |
| 6 | Wallet + ledger | ✅ Done |
| 7 | Commission settlement lifecycle | ✅ Done (+ daily cron) |
| 8 | Portfolio page | ✅ Done |
| 9 | Restaurant builder wizard | ⚠️ Basics/branding/template; no category/item steps yet |
| 10 | Reseller analytics dashboard | ✅ Done (KPIs on main dashboard) |
| 11 | Notification center | ✅ Done |
| 12 | Audit log | ✅ API + reseller UI |
| 13 | Admin improvements | ⚠️ Dashboard KPI endpoint + cards; full portfolio/referral admin views pending |
| 14 | Security review | ⚠️ Partial — see Security Review section |

---

## Database Changes

### Migration

`database/migrations/2026_07_05_150000_reseller_platform_phase_15.php`

**Altered tables**

| Table | New columns |
|-------|-------------|
| `menus` | `transfer_status`, `restaurant_category`, `restaurant_city`, `portfolio_public` |
| `reseller_profiles` | `referral_code`, `referral_slug` |
| `reseller_commissions` | `settlement_status`, `settled_at`, `available_at`, `cancelled_at`, `cancel_reason` |

**New tables**

| Table | Purpose |
|-------|---------|
| `menu_transfer_invitations` | Pending transfer tokens, expiry, resend count |
| `menu_collaborators` | Post-transfer reseller permissions per menu |
| `reseller_leads` | Mini CRM pipeline |
| `reseller_wallets` | Aggregated balances per reseller |
| `reseller_wallet_entries` | Ledger entries |
| `reseller_referrals` | Referral click/conversion tracking |
| `reseller_notifications` | In-app notification center |
| `reseller_audit_logs` | Immutable activity log |

**Backfill logic**

- Menus already transferred → `transfer_status = accepted`
- Legacy commission `status` mapped → `settlement_status`

**Deploy:** `php artisan migrate` on production after Phase 1 reseller migration.

---

## Models (Backend)

| Model | File |
|-------|------|
| `MenuTransferInvitation` | `app/Models/MenuTransferInvitation.php` |
| `MenuCollaborator` | `app/Models/MenuCollaborator.php` |
| `ResellerLead` | `app/Models/ResellerLead.php` |
| `ResellerWallet` | `app/Models/ResellerWallet.php` |
| `ResellerWalletEntry` | `app/Models/ResellerWalletEntry.php` |
| `ResellerReferral` | `app/Models/ResellerReferral.php` |
| `ResellerNotification` | `app/Models/ResellerNotification.php` |
| `ResellerAuditLog` | `app/Models/ResellerAuditLog.php` |

**Updated:** `ResellerProfile`, `ResellerCommission`, `Menu` (fillable/casts as needed)

---

## Services (Backend)

| Service | Responsibility |
|---------|----------------|
| `ResellerRestaurantResolver` | Resolve reseller from `menus.reseller_id` (primary), fallback `users.created_by_reseller_id` |
| `ResellerTransferService` | Pending invitations, accept/cancel/resend |
| `ResellerCommissionService` | Commission creation via resolver + wallet credit + notifications + audit |
| `ResellerWalletService` | Balance mutations + ledger entries |
| `ResellerSettlementService` | pending → settled → available → paid; refund cancel stub |
| `ResellerCollaboratorService` | Default collaborator grant on transfer accept |
| `ResellerReferralService` | Code generation, cookie tracking, attribution |
| `ResellerAnalyticsService` | KPI aggregation for dashboard |
| `ResellerAuditService` | Structured event logging |
| `ResellerNotificationService` | In-app notifications |

---

## Controllers & APIs

### New / extended controllers

| Controller | Changes |
|------------|---------|
| `ResellerPhase15Controller` | Wallet, analytics, portfolio, referral, notifications, audit, CRM, wizard, transfer accept/resend/cancel, public portfolio/referral |
| `MenuCollaboratorController` | Owner GET/PUT collaborator permissions |
| `AdminResellerController` | `dashboard()` KPI endpoint |
| `ResellerMenuController` | Transfer returns invitation; menu payload includes transfer fields |
| `ResellerController` | Clients via `menus.reseller_id`; commissions include `settlement_status` |
| `MenusController` | Reseller collaborator check for non-draft edits |

### New API routes (summary)

**Public**

- `GET /reseller/referral/{code}/track`
- `GET /reseller/portfolio/{code}`

**Owner (auth:sanctum + role:owner)**

- `POST /reseller/transfers/accept`
- `GET/PUT /menus/{menuId}/collaborators/reseller`

**Reseller (auth:sanctum + role:reseller + approved)**

- `GET /reseller/wallet`
- `GET /reseller/analytics`
- `GET /reseller/portfolio`
- `GET /reseller/referral`
- `GET /reseller/notifications`
- `POST /reseller/notifications/{id}/read`
- `POST /reseller/notifications/read-all`
- `GET /reseller/audit-logs`
- `GET|POST|PATCH|DELETE /reseller/leads`
- `POST /reseller/menus/wizard`
- `POST /reseller/menus/{id}/transfer/resend`
- `POST /reseller/menus/{id}/transfer/cancel`

**Admin**

- `GET /admin/resellers/dashboard`

**Unchanged MVP routes** (register, status, menus CRUD, transfer, clients, commissions, admin approve/reject/suspend, mark-paid) remain active.

### Artisan

- `php artisan reseller:settle-commissions` — moves eligible commissions through settlement
- **Scheduled:** daily at 02:15 in `routes/console.php`

---

## Frontend Pages & Components

### New pages

| Route | File |
|-------|------|
| `/reseller/wallet` | `app/reseller/wallet/page.jsx` |
| `/reseller/portfolio` | `app/reseller/portfolio/page.jsx` |
| `/reseller/leads` | `app/reseller/leads/page.jsx` |
| `/reseller/notifications` | `app/reseller/notifications/page.jsx` |
| `/reseller/audit` | `app/reseller/audit/page.jsx` |
| `/reseller/menus/wizard` | `app/reseller/menus/wizard/page.jsx` |
| `/r/[code]` | `app/r/[code]/page.jsx` |

### Updated pages

| Route | Changes |
|-------|---------|
| `/reseller` | Analytics KPIs + wizard CTA |
| `/reseller/layout.jsx` | Nav: leads, portfolio, wallet, notifications, audit |
| `/reseller/menus/[id]/transfer` | Pending invitation UI (resend/cancel) |
| `/auth/login` | Accept transfer via `?transfer=token` after OTP/Google login |
| `/admin/resellers` | KPI cards from dashboard API |

### API client

- `features/reseller/reseller.api.js` — wallet, analytics, portfolio, referral, notifications, audit, leads, wizard, transfer actions, acceptTransfer
- `features/admin/admin.api.js` — `getResellersDashboard()`
- `lib/auth/transferAccept.js` — owner transfer acceptance helper
- `lib/auth/postLogin.js` — invokes transfer accept on login

### i18n

- Phase 1.5 keys in `lib/i18n/dictionaries.js` (nav, wallet, portfolio, leads, notifications, audit, wizard, analytics, transfer pending, admin KPIs)

---

## Architecture Review

```
Reseller creates draft menu (menus.reseller_id = reseller)
        │
        ▼
Transfer → menu_transfer_invitations (pending)
        │   menus.transfer_status = pending
        ▼
Owner logs in /auth/login?transfer=TOKEN → acceptTransfer API
        │
        ▼
Owner created/linked, menu published, collaborator row for reseller
        │
        ▼
Subscription payment → ResellerCommissionService
        │   (uses menus.reseller_id via ResellerRestaurantResolver)
        ▼
Commission: settlement_status pending → (cron) settled → available
        │
        ▼
Admin mark-paid → wallet paid_total updated + audit + notification
```

**Design principles followed**

- Extend MVP services rather than rewrite
- Shared menu-edit components for reseller (Phase 1 SubNav)
- Additive migrations with backfill
- Ledger-style wallet separate from commission rows for auditability

---

## Security Review

| Control | Status |
|---------|--------|
| Reseller menu ownership check (`resolveOwnedMenu`) | ✅ |
| Commission/wallet scoped to authenticated reseller | ✅ |
| Transfer accept requires owner auth + valid token | ✅ |
| Collaborator permissions enforced on non-draft menu edits | ✅ |
| Admin routes behind platform_admin | ✅ |
| Reseller gate: approved profile middleware | ✅ |
| IDOR on lead/notification IDs | ✅ (scoped queries) |
| Rate limiting on public referral track | ⚠️ Recommend throttle middleware |
| Formal Laravel Policy classes | ⚠️ Not yet extracted |
| Penetration / IDOR automated tests | ⚠️ Minimal coverage |

**Recommendation before high-traffic launch:** add `ResellerMenuPolicy`, throttle public referral endpoints, and expand feature tests for cross-tenant access attempts.

---

## UX Improvements

- Unified reseller nav with wallet replacing standalone commissions link (commissions visible inside wallet)
- Transfer page explains pending state and offers resend/cancel
- Owner acceptance flow via familiar OTP login link (`accept_path` from API)
- Portfolio shareable publicly with opt-in per menu
- CRM kanban-style status filters on leads page
- Admin at-a-glance KPI cards for partner program health

---

## Test Results

### Backend

```text
php artisan test --filter=ResellerPhase15Test
Tests: 3 passed (6 assertions) — warnings: missing local .env (non-blocking)
```

Coverage:

1. Commission resolver uses `menus.reseller_id`
2. Pending transfer keeps menu in draft
3. Settlement status defaults on commission model

### Frontend

```text
npm run build — SUCCESS (117 routes including /reseller/audit, /r/[code])
```

---

## Breaking Changes

| Change | Impact | Mitigation |
|--------|--------|------------|
| `POST /reseller/menus/{id}/transfer` now creates **pending invitation** instead of instant owner | Clients expecting immediate `owner_id` in response | Response includes `invitation` + `accept_path`; frontend updated |
| Draft menus with pending transfer excluded from "live" until accepted | Correct by design | Document in partner onboarding |

**No removed endpoints.** Existing commission amounts ($30 first / 10% renewal) unchanged.

---

## Deployment Checklist

1. Deploy **sufrahlogic** with migration
2. Run `php artisan migrate`
3. Confirm scheduler runs `reseller:settle-commissions` daily
4. Deploy **Safrah** frontend
5. Smoke test: reseller wizard → transfer → owner login with `?transfer=` → wallet credit on test payment

---

## Remaining Work (Phase 2)

### High priority

1. **Owner collaborator UI** — settings panel in restaurant dashboard to toggle reseller permissions
2. **Full restaurant wizard** — reuse category/item editor components for first dish step
3. **Refund/chargeback hook** — wire `ResellerSettlementService::cancelForPayment` to payment webhooks
4. **Payout requests** — partner-initiated withdrawal workflow (manual bank for now)
5. **Expanded admin** — top resellers, referral funnel, portfolio moderation

### Medium priority

6. Email/SMS for transfer invitations and commission events
7. Multi-currency wallet display
8. Partner tiers (bronze/silver/gold) with variable commission rates
9. White-label portfolio pages (`/p/{slug}`)
10. Automated expired invitation cleanup job

### Phase 2 vision — best-in-class restaurant SaaS partner program

- **Co-branded onboarding:** owner sees reseller branding until first payment
- **Revenue forecasting:** ML-lite renewal prediction from subscription history
- **Partner academy:** in-app training + certification badges on public portfolio
- **Marketplace templates:** resellers sell premium menu packs with revenue share
- **Territory management:** optional geo exclusivity for enterprise partners
- **API for agencies:** headless partner integrations (Zapier, HubSpot sync from CRM leads)

---

## Files Modified / Created

### Backend (`sufrahlogic`)

**Migrations**

- `database/migrations/2026_07_05_150000_reseller_platform_phase_15.php`

**Models**

- `app/Models/MenuTransferInvitation.php`
- `app/Models/MenuCollaborator.php`
- `app/Models/ResellerLead.php`
- `app/Models/ResellerWallet.php`
- `app/Models/ResellerWalletEntry.php`
- `app/Models/ResellerReferral.php`
- `app/Models/ResellerNotification.php`
- `app/Models/ResellerAuditLog.php`

**Services**

- `app/Services/Reseller/ResellerRestaurantResolver.php`
- `app/Services/Reseller/ResellerTransferService.php` (updated)
- `app/Services/Reseller/ResellerCommissionService.php` (updated)
- `app/Services/Reseller/ResellerWalletService.php`
- `app/Services/Reseller/ResellerSettlementService.php`
- `app/Services/Reseller/ResellerCollaboratorService.php`
- `app/Services/Reseller/ResellerReferralService.php`
- `app/Services/Reseller/ResellerAnalyticsService.php`
- `app/Services/Reseller/ResellerAuditService.php`
- `app/Services/Reseller/ResellerNotificationService.php`

**Controllers**

- `app/Http/Controllers/Api/Reseller/ResellerPhase15Controller.php`
- `app/Http/Controllers/Api/MenuCollaboratorController.php`
- `app/Http/Controllers/Api/Admin/AdminResellerController.php` (updated)
- `app/Http/Controllers/Api/Reseller/ResellerMenuController.php` (updated)
- `app/Http/Controllers/Api/Reseller/ResellerController.php` (updated)
- `app/Http/Controllers/Api/MenusController.php` (updated)

**Other**

- `app/Console/Commands/ResellerSettleCommissions.php`
- `routes/api.php` (patched)
- `routes/console.php` (schedule)
- `tests/Feature/ResellerPhase15Test.php`
- `tools/patch-api-phase15.cjs`

### Frontend (`Safrah`)

- `features/reseller/reseller.api.js`
- `features/admin/admin.api.js`
- `app/reseller/wallet/page.jsx`
- `app/reseller/portfolio/page.jsx`
- `app/reseller/leads/page.jsx`
- `app/reseller/notifications/page.jsx`
- `app/reseller/audit/page.jsx`
- `app/reseller/menus/wizard/page.jsx`
- `app/r/[code]/page.jsx`
- `app/reseller/page.jsx` (updated)
- `app/reseller/layout.jsx` (updated)
- `app/reseller/menus/[id]/transfer/page.jsx` (updated)
- `app/admin/resellers/page.jsx` (updated)
- `lib/auth/transferAccept.js`
- `lib/auth/postLogin.js` (updated)
- `components/auth/PhoneOtpAuthCard.jsx` (updated)
- `components/auth/GoogleAuthButton.jsx` (updated)
- `lib/i18n/dictionaries.js` (updated)

---

## Honest Assessment

Phase 1.5 successfully elevates the reseller program from a **functional MVP** to a **credible partner platform skeleton**. The hardest production problems—ownership attribution, pending transfers, wallet/settlement, and auditability—are addressed in backend architecture.

What still feels "MVP+" rather than "enterprise-ready":

- Wizard stops before first menu item (partners still jump into full editor)
- Owner-side collaborator management is API-only
- No automated payout or tax documentation
- Security relies on query scoping, not formal policies

With Phase 2 items (collaborator UI, refund hooks, payout flow, partner tiers), this can compete with partner programs from Toast, Square, and regional POS SaaS players.

---

*Report generated as part of Phase 1.5 delivery. For MVP baseline see `docs/RESELLER_PROGRAM_IMPLEMENTATION_AR.md`.*
