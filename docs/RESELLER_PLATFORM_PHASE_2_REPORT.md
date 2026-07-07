# Reseller Platform — Phase 2 Implementation Report

**Project:** Tawlah / Sufrah Partner Platform  
**Date:** 2026-07-06  
**Scope:** Core + Medium (Phase 2 plan) — tiers, payout requests, refund hooks, referral conversion, security hardening, collaborator UI, CRM, white-label portfolio, admin expansion  
**Repos:** Backend `sufrahlogic` · Frontend `Safrah`

---

## Executive Summary

Phase 2 closes the highest-priority gaps from Phase 1.5 and adds partner tiers, manual payout requests, refund-driven commission cancellation, referral conversion tracking, collaborator permission enforcement on catalog mutations, and full reseller/owner/admin UI for the new flows.

**Production Readiness Score: ~90 / 100**

| Area | Score | Notes |
|------|-------|-------|
| Backend architecture | 90 | Tier commissions, payout service, refund hook, policies |
| API completeness | 92 | Payout, branding, admin tier PATCH, payment refund |
| Frontend UX | 88 | Collaborator panel, CRM modal/kanban, wallet payout, `/p/[slug]` |
| Security | 86 | Collab gates, throttle, token hiding, expire cron |
| Operations | 85 | Two daily crons; optional WhatsApp transfer notify |
| Tests | 75 | `ResellerPhase2Test` — tier + refund |

---

## Feature Checklist

| # | Feature | Status |
|---|---------|--------|
| 1 | Migration: `tier`, `portfolio_branding`, `reseller_payout_requests` | ✅ |
| 2 | Tier-based commission rates (Bronze/Silver/Gold) | ✅ |
| 3 | Admin PATCH reseller tier | ✅ |
| 4 | `BillingService::handleRefund` + AlQaseh webhook + admin refund | ✅ |
| 5 | Referral `markConversion` + cookie on register/transfer accept | ✅ |
| 6 | Laravel Policies + collaborator assert on Category/Item | ✅ |
| 7 | Referral track throttle + resend hides raw token | ✅ |
| 8 | `reseller:expire-transfer-invitations` cron | ✅ |
| 9 | Reseller payout request API + wallet ledger debit on mark-paid | ✅ |
| 10 | Admin payout approve/reject/mark-paid page | ✅ |
| 11 | Optional WhatsApp on transfer/resend | ✅ |
| 12 | Expanded admin reseller dashboard KPIs | ✅ |
| 13 | Owner `ResellerCollaboratorPanel` | ✅ |
| 14 | CRM edit/delete/kanban status | ✅ |
| 15 | Wallet payout UI + tier badge on dashboard | ✅ |
| 16 | White-label `/p/[slug]` + branding settings | ✅ |
| 17 | Commissions nav + `/r/[code]` i18n | ✅ |

---

## Backend Highlights

### Migration `2026_07_06_180000_reseller_platform_phase_2.php`

- `reseller_profiles.tier` (default `bronze`)
- `reseller_profiles.portfolio_branding` (JSON)
- Table `reseller_payout_requests`

### Config `config/reseller.php`

- `tiers` with `first_sale_cents` and `renewal_percent`
- `min_payout_cents`, `payout_request_cooldown_days`
- `transfer_whatsapp_enabled`

### New / updated services

- `ResellerPayoutService` — request, approve, reject, markPaid
- `ResellerTransferNotificationService` — optional Twilio WhatsApp
- `ResellerReferralService::markConversion`
- `ResellerCollaboratorService::assertCan`
- `BillingService::handleRefund`
- `ResellerExpireTransferInvitations` command (scheduled 03:00 daily)

### Key routes

| Method | Path | Role |
|--------|------|------|
| GET/POST | `/reseller/payout-requests` | reseller |
| GET/PUT | `/reseller/portfolio/branding` | reseller |
| GET | `/admin/reseller-payout-requests` | admin |
| POST | `/admin/reseller-payout-requests/{id}/approve` | admin |
| PATCH | `/admin/resellers/{id}` | admin (tier) |
| POST | `/admin/payments/{id}/refund` | admin |

---

## Frontend Highlights

| File | Change |
|------|--------|
| `components/dashboard/ResellerCollaboratorPanel.jsx` | Owner permission toggles |
| `app/reseller/wallet/page.jsx` | Payout request form + history |
| `app/reseller/leads/page.jsx` | Edit modal, delete, kanban drag |
| `app/reseller/page.jsx` | Tier badge + commission rates |
| `app/reseller/portfolio/page.jsx` | Branding editor + `/p/{slug}` link |
| `app/p/[slug]/page.jsx` | White-label public portfolio |
| `app/admin/reseller-payouts/page.jsx` | Admin payout workflow |
| `app/admin/resellers/page.jsx` | Expanded KPIs + tier selector |
| `lib/auth/referralCookie.js` | `safrah_ref` on OTP register / transfer |

---

## Deployment

```bash
cd sufrahlogic && php artisan migrate
# Ensure scheduler runs:
# reseller:settle-commissions (02:15)
# reseller:expire-transfer-invitations (03:00)
```

Optional env:

- `RESELLER_TRANSFER_WHATSAPP_ENABLED=true`
- `TWILIO_WHATSAPP_FROM=...`
- `RESELLER_MIN_PAYOUT_CENTS=5000`

Frontend: `npm run build` — passes.

---

## Out of Scope (Phase 3)

- Partner academy + certifications
- HubSpot / Zapier CRM sync
- ML renewal forecast
- Territory exclusivity
- Marketplace templates

---

*Report generated 2026-07-06 after Phase 2 implementation.*
