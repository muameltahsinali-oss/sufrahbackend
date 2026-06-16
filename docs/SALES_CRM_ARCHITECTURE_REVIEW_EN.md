# Sufrah Sales CRM — Principal Architecture Review

**Document type:** Production architecture & implementation blueprint  
**Audience:** Engineering, DevOps, Product  
**Baseline:** June 2026 (`sufrahFrontend` + `sufrahlogic`)  
**Scope:** `/rep`, `/sales`, CRM domain, acting owner, scalability to 100+ reps

---

# Executive Summary

Sufrah’s sales CRM is **functionally viable** for early production but **architecturally immature** for multi-year growth. The official Lead → Customer pipeline is now enforced in the UI, yet legacy owner-creation APIs, duplicated authorization, client-side impersonation (`sessionStorage`), weak conversion guarantees, and absent audit/history/analytics foundations create **rewrite risk** within 12–18 months at 50k+ leads.

**Recommendation:** Adopt a **modular monolith** in Laravel with domain services, Laravel Policies as the single authorization source of truth, server-issued impersonation sessions, atomic idempotent conversion, and an **event-sourced-lite** activity layer (`domain_events` + `sales_lead_status_history`). Frontend moves to **TanStack Query + server components for reads**, optimistic Kanban with cursor pagination, and **Phase 3** offline via IndexedDB sync.

**Phasing:**

| Phase | Horizon | Outcome |
|-------|---------|---------|
| **Phase 1** | 4–6 weeks | Safe conversion, RBAC unification, API deprecation, history, lost reasons, duplicate guards |
| **Phase 2** | 8–12 weeks | 100+ reps: paginated Kanban, Redis caches, analytics MVP, task lifecycle |
| **Phase 3** | 6+ months | Enterprise: zones/GIS, notifications, offline-first, forecasting |

---

# Architecture Review

## Current state (as-is)

```mermaid
flowchart TB
  subgraph fe [Next.js]
    MW[middleware.js roles]
    Layout[rep/sales layout gates]
    Pages[/rep /sales pages]
    SS[sessionStorage actingOwnerId]
    APIClient[apiClient X-Safrah-Owner-Id]
  end

  subgraph be [Laravel]
    Routes[routes/api.php]
    RepCtrl[SalesRepController fat]
    MgrCtrl[SalesManagerController fat]
    Audits[sales_rep_audits JSON]
    Resolve[ResolveActingOwner middleware]
  end

  subgraph db [MySQL]
    Leads[sales_leads]
    Users[users multi-role]
  end

  Pages --> APIClient --> Routes
  SS --> APIClient
  MW --> Pages
  Layout --> Pages
  Routes --> RepCtrl
  Routes --> MgrCtrl
  RepCtrl --> Leads
  MgrCtrl --> Leads
  Resolve --> Users
```

### Strengths

- Clear product split: rep field vs manager oversight
- Lead pipeline concept is understood by users and code
- `converted_owner_id` + `created_by_rep_id` exist
- Backend already has `SalesOwnerAccess`, `ResolveActingOwner`, feature tests
- Official UI flow deprecated direct customer creation

### Structural weaknesses

| Area | Issue | Severity |
|------|-------|----------|
| Authorization | 3 layers (middleware, layout, controller `if`) | **Critical** |
| Conversion | No idempotency key, row lock, or unique constraint strategy | **Critical** |
| Impersonation | Client-controlled owner ID in sessionStorage | **Critical** |
| Legacy APIs | `POST /rep/owners`, `POST /sales/owners` still live | **High** |
| Audit | `sales_rep_audits` is unstructured JSON, not queryable | **High** |
| History | No `sales_lead_status_history` | **High** |
| Duplicates | Phone indexed but not unique; no cross-rep dedup | **High** |
| Kanban | Loads up to 300 leads in memory | **Medium** (becomes Critical at scale) |
| Policies | No Laravel Policy classes for CRM | **High** |
| Users model | Single `users` table — correct for now, needs profile discipline | **Low** |

---

# Critical Issues

## 1. Legacy owner creation APIs

### Problem

`POST /rep/owners` and `POST /sales/owners` bypass the Lead pipeline.

### Why dangerous

- Data inconsistency: customers without `source_lead_id` / funnel metrics break
- RBAC bypass paths for reps creating unscoped owners
- Reporting and commissions become untrustworthy

### Solution

**Deprecation → soft block → hard remove** over 2 releases.

### Tradeoffs

| Approach | Pro | Con |
|----------|-----|-----|
| Immediate 410 | Clean | Breaks integrations |
| Feature flag + 422 | Safe rollout | Temporary complexity |
| Admin-only escape hatch | Ops flexibility | Must be audited |

### Migration strategy

1. **Release N:** Log + metric on both endpoints; return `Deprecation` header
2. **Release N+1:** 422 unless `X-Sufrah-Legacy-Owner: allow` + `platform_admin`
3. **Release N+2:** Remove routes; keep internal `OwnerProvisioningService` used only by `LeadConversionService`

### Implementation steps

```php
// app/Http/Middleware/DeprecateLegacyOwnerCreate.php
public function handle($request, Closure $next) {
    if (config('crm.block_legacy_owner_create')) {
        return response()->json([
            'ok' => false,
            'code' => 'LEGACY_OWNER_CREATE_DISABLED',
            'message' => 'Create a lead and convert when won.',
        ], 422);
    }
    return $next($request);
}
```

### Rollback

Toggle `CRM_BLOCK_LEGACY_OWNER_CREATE=false` in env.

### Security

Removes unmonitored account creation surface.

### Scalability

Forces all customers through indexed lead conversion path.

---

## 2. Duplicated RBAC

### Problem

Authorization in `middleware.js`, React layouts, and controller conditionals (`teamRepIds`, `created_by_rep_id`).

### Why dangerous

- Drift: frontend allows navigation backend rejects (or vice versa)
- Impossible to audit “who can do what”
- Every new endpoint duplicates checks

### Solution

**Single source of truth: Laravel Policies + Gates**, mirrored read-only on frontend for UX only.

```mermaid
flowchart LR
  Request --> Sanctum
  Sanctum --> Policy[Laravel Policy]
  Policy --> Service[Domain Service]
  Service --> DB[(MySQL)]
  FE[Next.js] -->|display only| PolicyMap[policy manifest API]
```

### Tradeoffs

| Option A: Policies only | Option B: Spatie Permission | Option C: Custom RBAC tables |
|-------------------------|----------------------------|------------------------------|
| Native Laravel | Flexible roles | Over-engineered now |
| **Recommended** | Good for Phase 3 | Avoid |

### Migration strategy

1. Add `GET /api/me/abilities` returning computed permissions
2. Implement policies; controllers call `$this->authorize()`
3. Remove controller `if (!in_array(...))` over 2 sprints
4. Frontend: replace layout role checks with abilities manifest (keep middleware for route prefixes only)

### Implementation — Policy example

```php
// app/Policies/SalesLeadPolicy.php
class SalesLeadPolicy
{
    public function view(User $user, SalesLead $lead): bool
    {
        return match (true) {
            $user->isPlatformAdmin() => true,
            $user->isSalesManager() => $this->managerOwnsRep($user, $lead->assigned_rep_id),
            $user->isSalesRep() => (int) $lead->assigned_rep_id === (int) $user->id,
            default => false,
        };
    }

    public function convert(User $user, SalesLead $lead): bool
    {
        return $this->view($user, $lead)
            && $lead->converted_owner_id === null
            && in_array($lead->status, ['demo_done', 'won'], true);
    }
}
```

### Rollback

Policies are additive; controllers can temporarily dual-check.

### Security

Centralized, testable, logged denials.

### Scalability

`GET /me/abilities` cacheable in Redis per user (60s TTL).

---

## 3. Acting owner / impersonation

### Problem

`sessionStorage.setActingOwnerId` + header `X-Safrah-Owner-Id` chosen by client.

### Why dangerous

- Rep could tamper owner ID (mitigated partially by backend scope checks)
- No session expiry, audit trail, or revoke
- No manager vs rep distinction in impersonation grants
- Tab/session loss = confusing UX

### Solution

**Server-issued impersonation tokens** (short-lived, scoped, audited).

### Architecture Decision

Use table `sales_impersonation_sessions` + signed token returned to frontend; store token in **httpOnly cookie** `sufrah_acting_owner` OR memory + Authorization sub-header.

### Database

```sql
CREATE TABLE sales_impersonation_sessions (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  actor_user_id BIGINT UNSIGNED NOT NULL,
  owner_user_id BIGINT UNSIGNED NOT NULL,
  token_hash CHAR(64) NOT NULL UNIQUE,
  scopes JSON NOT NULL, -- ["menu:read","menu:write","subscription:activate"]
  expires_at TIMESTAMP NOT NULL,
  revoked_at TIMESTAMP NULL,
  created_at TIMESTAMP NULL,
  INDEX idx_actor_active (actor_user_id, expires_at),
  FOREIGN KEY (actor_user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (owner_user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### API

```http
POST /api/rep/impersonation/start
{ "owner_user_id": 123, "scopes": ["menu:read","menu:write"] }

→ 201
{
  "ok": true,
  "data": {
    "session_id": 45,
    "expires_at": "2026-06-16T15:30:00Z",
    "owner": { "id": 123, "name": "Restaurant X" }
  }
}
```

Cookie: `HttpOnly; Secure; SameSite=Strict; Max-Age=1800`

### Middleware change

`ResolveActingOwner` reads **validated session** from DB/cache, not raw header alone.

### Tradeoffs

| sessionStorage (current) | Server session (proposed) |
|------------------------|---------------------------|
| Simple | Auditable, revocable |
| Insecure | Slightly more latency |

### Rollback

Feature flag `CRM_IMPERSONATION_V2=false` falls back to header + existing scope checks.

### Security

- Validate rep `created_by_rep_id` or manager team membership **on start**
- Log `impersonation_started` / `impersonation_ended` to `domain_events`
- Rate limit: 30 starts/hour/rep

### Scalability

Redis cache session by token_hash; DB for audit.

### Frontend

```typescript
// features/crm/impersonation/useActingOwner.ts
export function useActingOwner() {
  const start = async (ownerId: number) => {
    await crmApi.startImpersonation(ownerId);
    router.push(`/dashboard/menu?ownerId=${ownerId}`);
  };
  const stop = async () => {
    await crmApi.stopImpersonation();
    router.push('/rep/clients');
  };
  return { start, stop };
}
```

Remove `lib/actingOwner.js` sessionStorage after migration.

---

## 4. Safe lead conversion

### Problem

`convertLeadToOwner` uses DB transaction but no idempotency, no `lockForUpdate`, double-submit creates duplicate owners.

### Why dangerous

- Race on two devices clicking “Convert”
- Partial failures before fix left inconsistent state
- Payment webhooks + convert = duplicate accounts

### Solution

**Idempotent conversion service** with pessimistic lock + unique business keys.

### Architecture Decision

Extract `App\Domain\Sales\LeadConversionService`.

```php
final class LeadConversionService
{
    public function convert(ConvertLeadCommand $cmd): ConvertLeadResult
    {
        return DB::transaction(function () use ($cmd) {
            $lead = SalesLead::query()->lockForUpdate()->findOrFail($cmd->leadId);

            if ($lead->converted_owner_id) {
                return ConvertLeadResult::alreadyConverted($lead);
            }

            if ($cmd->idempotencyKey) {
                $existing = ConversionIdempotency::where('key', $cmd->idempotencyKey)->first();
                if ($existing) return $existing->result();
            }

            // normalize phone E.164
            $phone = PhoneNormalizer::toE164($cmd->phone ?? $lead->phone);
            $this->duplicateGuard->assertCanConvert($lead, $phone);

            $owner = $this->ownerFactory->fromLead($lead, $cmd);
            $lead->update([
                'converted_owner_id' => $owner->id,
                'converted_at' => now(),
                'status' => 'won',
            ]);

            event(new LeadConverted($lead, $owner, $cmd->actor));

            return ConvertLeadResult::success($lead, $owner);
        });
    }
}
```

### Database

```sql
CREATE TABLE sales_conversion_idempotency (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  idempotency_key VARCHAR(64) NOT NULL UNIQUE,
  lead_id BIGINT UNSIGNED NOT NULL,
  owner_user_id BIGINT UNSIGNED NULL,
  response_json JSON NOT NULL,
  created_at TIMESTAMP NULL,
  INDEX idx_lead (lead_id)
);

-- Prevent two active leads with same normalized phone in same org
ALTER TABLE sales_leads
  ADD COLUMN phone_normalized VARCHAR(20) NULL,
  ADD INDEX idx_phone_norm (phone_normalized),
  ADD INDEX idx_status_rep (assigned_rep_id, status);
```

### API contract

```http
POST /api/rep/leads/42/convert
Idempotency-Key: 7f3c2a1b-...
Content-Type: application/json

{
  "name": "Al Rafidain Restaurant",
  "phone": "+9647812345678",
  "activate_subscription": true,
  "plan_id": 2
}

→ 200 (repeat with same key returns same body)
{
  "ok": true,
  "data": {
    "lead": { "id": 42, "status": "won", "converted_owner_id": 991 },
    "owner": { "id": 991, "name": "...", "source_lead_id": 42 },
    "subscription": { "id": 55, "status": "active" }
  }
}
```

### Rollback

Keep old controller method behind feature flag for 1 release.

### Security

Policy `convert` + idempotency per authenticated user.

### Scalability

Conversion is write-heavy but low QPS; lock per lead row is fine.

---

## 5. Lead status history & professional pipeline

### Problem

Statuses are free-form strings; any transition allowed; no `lost_reason`.

### Why dangerous

- Funnel analytics meaningless
- Reps skip stages → bad forecasting
- Lost leads carry no learning

### Solution

**State machine** + `sales_lead_status_history` + configurable stage graph per `lead_type`.

### Professional pipeline (recommended)

| Stage | Code | Allowed next |
|-------|------|--------------|
| New | `new` | `contacted`, `lost` |
| Contacted | `contacted` | `qualified`, `lost` |
| Qualified | `qualified` | `visit_scheduled`, `lost` |
| Visit scheduled | `visit_scheduled` | `demo_done`, `lost` |
| Demo done | `demo_done` | `won`, `lost` |
| Won | `won` | terminal (convert) |
| Lost | `lost` | `new` (reopen, manager only) |

Map legacy `contacted` → keep; add `qualified` as optional insert in Phase 2.

### Migration

```sql
CREATE TABLE sales_lead_status_history (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  lead_id BIGINT UNSIGNED NOT NULL,
  from_status VARCHAR(32) NULL,
  to_status VARCHAR(32) NOT NULL,
  changed_by BIGINT UNSIGNED NOT NULL,
  reason_code VARCHAR(64) NULL,
  note TEXT NULL,
  metadata JSON NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_lead_created (lead_id, created_at),
  FOREIGN KEY (lead_id) REFERENCES sales_leads(id) ON DELETE CASCADE
);

ALTER TABLE sales_leads
  ADD COLUMN lost_reason_code VARCHAR(64) NULL AFTER status,
  ADD COLUMN lost_note TEXT NULL AFTER lost_reason_code;
```

### Lost reason enum (seed table)

```sql
CREATE TABLE sales_lost_reasons (
  code VARCHAR(64) PRIMARY KEY,
  label_en VARCHAR(120) NOT NULL,
  label_ar VARCHAR(120) NOT NULL,
  is_active BOOLEAN DEFAULT TRUE
);
-- price, competitor, no_answer, wrong_number, not_ready, duplicate, other
```

### Backend

```php
// app/Domain/Sales/LeadStatusTransitionService.php
public function transition(SalesLead $lead, string $to, User $actor, ?TransitionContext $ctx): void
{
    $this->stateMachine->assertAllowed($lead->status, $to);
    DB::transaction(function () use ($lead, $to, $actor, $ctx) {
        $from = $lead->status;
        $lead->fill([
            'status' => $to,
            'lost_reason_code' => $to === 'lost' ? $ctx->reasonCode : null,
            'lost_note' => $to === 'lost' ? $ctx->note : null,
        ])->save();

        SalesLeadStatusHistory::create([...]);
        event(new LeadStatusChanged($lead, $from, $to, $actor));
    });
}
```

### Frontend

- Dropdown only shows **legal next states** from `GET /rep/leads/{id}/transitions`
- Lost modal requires reason + optional note

### Acceptance criteria

- [ ] Illegal transition returns 422 `INVALID_TRANSITION`
- [ ] Every status change has history row
- [ ] Lost without reason blocked

---

## 6. Duplicate detection

### Problem

Same restaurant/phone can exist across reps and as multiple leads.

### Solution

**Normalized identity layer** + soft warnings vs hard blocks.

### Database

```sql
CREATE TABLE sales_lead_identities (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  phone_normalized VARCHAR(20) NOT NULL,
  name_normalized VARCHAR(150) NOT NULL,
  lead_type VARCHAR(20) NOT NULL,
  primary_lead_id BIGINT UNSIGNED NOT NULL,
  UNIQUE KEY uniq_identity (phone_normalized, lead_type),
  FOREIGN KEY (primary_lead_id) REFERENCES sales_leads(id)
);
```

### Service rules

1. On **create lead**: if phone matches open lead → 409 `DUPLICATE_LEAD` with `{ existing_lead_id, owner_name }`
2. On **convert**: if phone exists as `users.phone` → 409 `OWNER_EXISTS` with link to owner
3. Manager can **force** with `?force=true` + audit event

### Tradeoffs

| Hard block | Soft warning |
|------------|--------------|
| Data clean | Slower field ops |
| Use hard for convert, soft for create | **Recommended** |

---

## 7. Enterprise activity / audit

### Problem

`sales_rep_audits` is a flat JSON log — not queryable, not correlated, no event types versioning.

### Solution

**Dual write (transition period):** keep `sales_rep_audits` + new `domain_events`.

```sql
CREATE TABLE domain_events (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  aggregate_type VARCHAR(64) NOT NULL, -- sales_lead, user, subscription
  aggregate_id BIGINT UNSIGNED NOT NULL,
  event_type VARCHAR(64) NOT NULL,
  actor_user_id BIGINT UNSIGNED NULL,
  payload JSON NOT NULL,
  occurred_at TIMESTAMP NOT NULL,
  INDEX idx_aggregate (aggregate_type, aggregate_id, occurred_at),
  INDEX idx_type_time (event_type, occurred_at),
  INDEX idx_actor (actor_user_id, occurred_at)
);
```

### Event examples

| event_type | payload |
|------------|---------|
| `lead.created` | `{ lead_id, rep_id }` |
| `lead.status_changed` | `{ from, to, reason }` |
| `lead.converted` | `{ owner_id, plan_id }` |
| `impersonation.started` | `{ owner_id, scopes }` |
| `subscription.activated` | `{ subscription_id }` |

### Jobs

`RecordDomainEventJob` → async insert + optional webhook fanout (Phase 3).

---

# Recommended Architecture

## Backend folder structure (Laravel 12)

```text
app/
  Domain/
    Sales/
      LeadConversionService.php
      LeadStatusTransitionService.php
      DuplicateDetectionService.php
      DTOs/
      Events/
      Exceptions/
  Policies/
    SalesLeadPolicy.php
    SalesTaskPolicy.php
    SalesCustomerPolicy.php
  Http/
    Controllers/Api/
      Rep/
        LeadController.php      # thin
        CustomerController.php
        ImpersonationController.php
      Sales/
        LeadController.php
        AnalyticsController.php
    Requests/
      ConvertLeadRequest.php
      TransitionLeadRequest.php
    Resources/
      LeadResource.php
  Jobs/
    Analytics/
      RefreshRepDailyMetricsJob.php
    Notifications/
      SendLeadAssignedNotification.php
  Models/
  Support/
    SalesOwnerAccess.php      # keep, enhance
```

**Principle:** Controllers < 80 lines; business logic in Domain services; authorization in Policies.

## Frontend folder structure (Next.js)

```text
features/
  crm/
    api/
      rep.api.ts
      sales.api.ts
      contracts.ts              # Zod schemas
    hooks/
      useLeads.ts
      useLeadTransitions.ts
      useConvertLead.ts
      useActingOwner.ts
    components/
      LeadKanban/
      ConvertLeadModal/
      LostReasonModal/
    stores/
      offlineQueue.ts         # Phase 3
    providers/
      CrmQueryProvider.tsx
app/
  rep/...
  sales/...
lib/
  auth/
    abilities.ts              # from GET /me/abilities
  policy/
    routeGuard.ts             # thin wrapper only
```

**State:** TanStack Query for server state; URL state for filters; minimal client global state.

---

# Database Design

## ER diagram (target)

```mermaid
erDiagram
  users ||--o{ sales_leads : "assigned_rep_id"
  users ||--o{ sales_leads : "converted_owner_id"
  users ||--o{ sales_tasks : "assigned_rep_id"
  users ||--o| sales_rep_profiles : "user_id"
  sales_leads ||--o{ sales_lead_status_history : "lead_id"
  sales_leads ||--o{ sales_lead_notes : "lead_id"
  sales_leads }o--|| sales_zones : "zone_id"
  sales_zones ||--o{ sales_zone_assignments : "zone_id"
  users ||--o{ sales_impersonation_sessions : "actor_user_id"
  users ||--o{ domain_events : "actor_user_id"
  sales_leads ||--o| sales_lead_identities : "primary_lead_id"

  users {
    bigint id PK
    string role
    bigint manager_id FK
    bigint created_by_rep_id FK
    string phone UK
  }

  sales_leads {
    bigint id PK
    string lead_type
    string status
    string phone_normalized
    bigint assigned_rep_id FK
    bigint converted_owner_id FK
    string lost_reason_code
  }

  sales_lead_status_history {
    bigint id PK
    bigint lead_id FK
    string from_status
    string to_status
  }

  domain_events {
    bigint id PK
    string aggregate_type
    bigint aggregate_id
    string event_type
    json payload
  }
```

## Users table decision: **Option A (keep single table) + profile tables**

| Criterion | Option A: single `users` | Option B: separate CRM users |
|-----------|------------------------|------------------------------|
| Auth (Sanctum) | Already integrated | Major migration |
| Owner + sales same login | Possible (bad) | Separated |
| Long-term CRM | **profiles extend** | Cleaner domain split |

**Decision:** Keep `users` for authentication identity. Enforce:

- `sales_rep_profiles` (exists)
- Add `sales_manager_profiles` (team settings, default zone)
- Never assign `sales_rep` and `owner` to same row
- `source_lead_id` on logical customer views via join, optional denormalized column on `users`:

```sql
ALTER TABLE users ADD COLUMN source_lead_id BIGINT UNSIGNED NULL;
ALTER TABLE users ADD INDEX idx_source_lead (source_lead_id);
```

---

# API Design

## Versioning

Prefix new breaking contracts: `/api/v2/crm/...` or use `Accept: application/vnd.sufrah.crm+json; version=2`.

## Core endpoints (target)

### Rep

| Method | Path | Notes |
|--------|------|-------|
| GET | `/rep/leads` | cursor pagination `?cursor&limit&status` |
| POST | `/rep/leads` | duplicate check |
| GET | `/rep/leads/{id}/transitions` | legal next states |
| PATCH | `/rep/leads/{id}/status` | state machine |
| POST | `/rep/leads/{id}/convert` | idempotent |
| POST | `/rep/impersonation/start` | new |
| DELETE | `/rep/impersonation` | stop |
| GET | `/me/abilities` | RBAC manifest |

### Manager

| Method | Path | Notes |
|--------|------|-------|
| GET | `/sales/leads/kanban` | per-column cursor |
| POST | `/sales/leads/bulk-assign` | queue job if >50 |
| GET | `/sales/analytics/funnel` | Phase 2 |
| GET | `/sales/analytics/rep-ranking` | Phase 2 |

### Deprecated (Phase 1)

| Method | Path | Replacement |
|--------|------|-------------|
| POST | `/rep/owners` | lead convert |
| POST | `/sales/owners` | lead convert |

## Kanban scaling API

```http
GET /api/sales/leads/kanban?columns=contacted,visit_scheduled&per_column=50&cursor_contacted=eyJ...

→ 200
{
  "ok": true,
  "data": {
    "columns": {
      "contacted": {
        "items": [...],
        "next_cursor": "..."
      }
    },
    "meta": { "total_by_status": { "contacted": 1203 } }
  }
}
```

Backend: indexed `(status, assigned_rep_id, id)` + keyset pagination.

---

# Frontend Design

## Caching strategy

```typescript
// features/crm/hooks/useLeads.ts
export function useRepLeads(filters: LeadFilters) {
  return useInfiniteQuery({
    queryKey: ['rep', 'leads', filters],
    queryFn: ({ pageParam }) => repApi.listLeads({ ...filters, cursor: pageParam }),
    getNextPageParam: (last) => last.meta?.next_cursor ?? undefined,
  });
}
```

## Optimistic Kanban

1. On drag: optimistic update local cache
2. PATCH status via API
3. On 422 `INVALID_TRANSITION`: rollback + toast
4. Emit metric `kanban.rollback_count`

## Offline (Phase 3)

```mermaid
sequenceDiagram
  participant Rep as Rep Device
  participant IDB as IndexedDB
  participant SW as Service Worker
  participant API as Laravel API

  Rep->>IDB: queue transition (offline)
  Rep->>SW: background sync register
  Note over Rep,API: Network restored
  SW->>API: flush queue with idempotency keys
  API-->>SW: 200/409
  SW->>IDB: mark synced / conflict
```

Use `idb-keyval` + `workbox-background-sync`; conflict UI for 409 duplicates.

---

# Security Design

| Threat | Control |
|--------|---------|
| IDOR on leads | Policies on every route |
| Impersonation abuse | Server sessions + scope + audit |
| CSRF on cookie impersonation | SameSite=Strict + CSRF token on POST |
| Mass assignment | Form Requests whitelist |
| Rate limiting | `throttle:crm,60,1` per user |
| SQL injection | Eloquent + bindings |
| Duplicate owner creation | Idempotency + unique phone on users |
| Privilege escalation | `platform_admin` impersonation separate policy |

**Middleware simplification (frontend):** only check session exists; **never** trust role cookie for authorization — use `GET /api/me` abilities.

```typescript
// middleware.ts — future
// Only: hasSession → else login
// Role-based redirects: optional UX only, backend enforces
```

---

# Performance & Scalability

## Targets

| Metric | Phase 1 | Phase 2 |
|--------|---------|---------|
| Rep lead list | < 300ms p95 | < 150ms p95 |
| Kanban load (5 cols × 50) | < 500ms | < 350ms |
| Conversion | < 800ms | < 500ms |
| Concurrent reps | 30 | 100+ |

## MySQL indexes (add in Phase 1)

```sql
CREATE INDEX idx_leads_rep_status_id ON sales_leads (assigned_rep_id, status, id);
CREATE INDEX idx_leads_mgr_team ON sales_leads (status, zone_id, assigned_rep_id);
CREATE INDEX idx_users_created_by_rep ON users (created_by_rep_id, id);
CREATE INDEX idx_events_occurred ON domain_events (occurred_at);
```

## Redis

- Cache `GET /sales/dashboard` 30s per manager
- Cache `abilities` 60s per user
- Cache kanban column counts 15s

## Queues

| Job | Queue |
|-----|-------|
| Bulk assign > 50 leads | `crm-default` |
| Refresh analytics | `crm-low` |
| Send notifications | `notifications` |

## Read replicas (Phase 2)

Route analytics endpoints to read connection.

---

# Migration Plan

```mermaid
gantt
  title CRM Architecture Migration
  dateFormat YYYY-MM-DD
  section Phase1
  Policies and abilities     :p1a, 2026-06-20, 14d
  Conversion service         :p1b, 2026-06-20, 10d
  Status history             :p1c, 2026-07-01, 10d
  Deprecate legacy APIs      :p1d, 2026-07-10, 7d
  Impersonation v2           :p1e, 2026-07-01, 14d
  section Phase2
  Kanban pagination          :p2a, 2026-08-01, 21d
  Analytics MVP              :p2b, 2026-08-15, 21d
  Task lifecycle             :p2c, 2026-09-01, 14d
  section Phase3
  Notifications              :p3a, 2026-10-01, 30d
  Offline sync               :p3b, 2026-11-01, 45d
  Zones GIS                  :p3c, 2026-12-01, 60d
```

### Data backfill

```sql
-- Backfill phone_normalized
UPDATE sales_leads SET phone_normalized = REGEXP_REPLACE(phone, '[^0-9+]', '') WHERE phone IS NOT NULL;

-- Backfill source_lead_id on users
UPDATE users u
JOIN sales_leads l ON l.converted_owner_id = u.id
SET u.source_lead_id = l.id
WHERE u.source_lead_id IS NULL;
```

---

# Phase 1 — Critical Production Readiness

| # | Deliverable | Acceptance |
|---|-------------|------------|
| 1 | `LeadConversionService` + idempotency | Double-click converts once |
| 2 | `SalesLeadPolicy` + `/me/abilities` | All CRM routes authorized |
| 3 | `sales_lead_status_history` | 100% transitions logged |
| 4 | Lost reason UI + API | Cannot lose without reason |
| 5 | Duplicate detection on create/convert | 409 with existing reference |
| 6 | Deprecate `POST */owners` | 422 in production |
| 7 | Impersonation sessions | No sessionStorage; audited |
| 8 | `domain_events` dual-write | Events queryable by lead_id |

---

# Phase 2 — Scaling to 100+ Reps

| # | Deliverable |
|---|-------------|
| 1 | Keyset pagination all list endpoints |
| 2 | Kanban per-column cursors |
| 3 | `sales_rep_daily_metrics` materialized table |
| 4 | Funnel + rep ranking APIs |
| 5 | Task statuses: `in_progress`, `overdue`, `rescheduled`, `cancelled` |
| 6 | Redis caching layer |
| 7 | Bulk assign → queue job |

### Analytics tables

```sql
CREATE TABLE sales_rep_daily_metrics (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  rep_user_id BIGINT UNSIGNED NOT NULL,
  metric_date DATE NOT NULL,
  leads_created INT UNSIGNED DEFAULT 0,
  leads_contacted INT UNSIGNED DEFAULT 0,
  leads_won INT UNSIGNED DEFAULT 0,
  leads_lost INT UNSIGNED DEFAULT 0,
  conversions INT UNSIGNED DEFAULT 0,
  mrr_cents BIGINT UNSIGNED DEFAULT 0,
  UNIQUE KEY uniq_rep_date (rep_user_id, metric_date)
);
```

### Target metrics expansion

```sql
ALTER TABLE sales_targets
  MODIFY metric ENUM(
    'leads_contacted','owners_created','subscriptions_activated','visits_done',
    'conversion_rate','mrr_cents','lead_velocity'
  ) NOT NULL;
```

---

# Phase 3 — Enterprise Features

## Zones (GIS)

```sql
CREATE TABLE sales_zone_boundaries (
  zone_id BIGINT UNSIGNED PRIMARY KEY,
  boundary POLYGON NOT NULL SRID 4326,
  SPATIAL INDEX (boundary),
  FOREIGN KEY (zone_id) REFERENCES sales_zones(id)
);

CREATE TABLE sales_sub_zones (
  id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  parent_zone_id BIGINT UNSIGNED NOT NULL,
  name VARCHAR(120) NOT NULL,
  FOREIGN KEY (parent_zone_id) REFERENCES sales_zones(id)
);
```

Territory rules: on lead create, auto-assign zone by `ST_Contains(boundary, POINT(lng, lat))`.

## Notifications

```sql
CREATE TABLE notification_preferences (
  user_id BIGINT UNSIGNED PRIMARY KEY,
  channels JSON NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE notifications (
  id CHAR(36) PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  type VARCHAR(64) NOT NULL,
  payload JSON NOT NULL,
  read_at TIMESTAMP NULL,
  created_at TIMESTAMP NULL,
  INDEX idx_user_unread (user_id, read_at)
);
```

Jobs: `SendLeadAssignedNotification`, `SendTaskDueReminder` on `crm-notifications` queue.

## Forecasting

- Use `sales_lead_status_history` + stage duration averages
- Store snapshots in `sales_forecast_snapshots` weekly
- Frontend: manager dashboard chart (Phase 3)

---

# Risks & Tradeoffs

| Risk | Mitigation |
|------|------------|
| Phase 1 scope creep | Strict freeze after idempotency + policies |
| State machine breaks reps | Parallel run: warn-only mode 2 weeks |
| Impersonation cookie issues on Vercel | Subdomain cookie domain config |
| GIS complexity | Defer to Phase 3; use zone_id manual first |
| Offline conflicts | Idempotency keys + conflict resolution UI |
| Single users table pollution | Strict role assignment rules + DB checks |

**Tradeoff: Modular monolith vs microservices**  
Stay monolith until >200 reps or dedicated CRM team. Extract `notifications` and `analytics` workers first.

---

# QA Checklist

## Phase 1

- [ ] Convert same lead twice → same owner (idempotency)
- [ ] Concurrent convert → one owner
- [ ] Illegal status jump → 422
- [ ] Lost without reason → 422
- [ ] Duplicate phone on create → 409
- [ ] Legacy `POST /rep/owners` → 422 + message
- [ ] Impersonation start without scope → 403
- [ ] Impersonation audited in `domain_events`
- [ ] Rep cannot access other rep's lead (policy)
- [ ] Manager cannot assign lead outside team

## Phase 2

- [ ] Kanban 10k leads: < 500ms initial column load
- [ ] Bulk assign 200 leads via queue completes
- [ ] Daily metrics match raw event count
- [ ] Overdue tasks auto-flagged

## Phase 3

- [ ] Offline transition syncs on reconnect
- [ ] Push notification delivered < 60s
- [ ] Zone auto-assign from GPS coordinates

---

# Implementation Roadmap

## Sprint 1–2 (Weeks 1–4): Foundation

1. Create migrations: `sales_lead_status_history`, `sales_conversion_idempotency`, `domain_events`, `sales_lost_reasons`
2. Implement `LeadConversionService`; wire rep + manager convert endpoints
3. Add `SalesLeadPolicy`; register in `AuthServiceProvider`
4. Add `GET /api/me/abilities`
5. Frontend: pass `Idempotency-Key` from `useConvertLead`
6. Feature flag legacy owner POST off in staging

## Sprint 3–4 (Weeks 5–8): Pipeline & impersonation

1. `LeadStatusTransitionService` + lost reason modal
2. `sales_impersonation_sessions` + controllers
3. Frontend: replace `actingOwner.js` with impersonation API
4. Duplicate detection service
5. Dual-write domain events; migrate activity pages to read from `domain_events`

## Sprint 5–8 (Weeks 9–16): Scale

1. Keyset pagination + infinite scroll rep leads
2. Kanban column API + virtualized board (`@tanstack/react-virtual`)
3. `sales_rep_daily_metrics` + nightly job
4. Analytics endpoints + manager dashboard widgets
5. Task lifecycle migration

## Sprint 9+ (Months 5–8): Enterprise

1. Notification infrastructure
2. Offline queue + service worker
3. Zone GIS + sub-zones
4. Forecasting snapshots

---

## Sequence: Convert lead (target)

```mermaid
sequenceDiagram
  participant UI as ConvertLeadModal
  participant API as LeadController
  participant Pol as SalesLeadPolicy
  participant Svc as LeadConversionService
  participant DB as MySQL
  participant Ev as Event Dispatcher

  UI->>API: POST /leads/42/convert + Idempotency-Key
  API->>Pol: authorize convert
  Pol-->>API: allow
  API->>Svc: convert(command)
  Svc->>DB: BEGIN; SELECT lead FOR UPDATE
  alt already converted
    Svc-->>API: alreadyConverted
  else new conversion
    Svc->>DB: insert user, update lead
    Svc->>Ev: LeadConverted
    Svc->>DB: COMMIT
  end
  API-->>UI: 200 + owner payload
```

---

## Appendix: Laravel route registration (target)

```php
// routes/api/crm.php
Route::middleware(['auth:sanctum'])->group(function () {
    Route::prefix('rep')->middleware('role:sales_rep')->group(function () {
        Route::apiResource('leads', Rep\LeadController::class)->only(['index', 'store', 'show']);
        Route::get('leads/{lead}/transitions', [Rep\LeadController::class, 'transitions']);
        Route::patch('leads/{lead}/status', [Rep\LeadController::class, 'transitionStatus']);
        Route::post('leads/{lead}/convert', [Rep\LeadController::class, 'convert'])
            ->middleware('idempotency');
        Route::post('impersonation/start', [Rep\ImpersonationController::class, 'start']);
        Route::delete('impersonation', [Rep\ImpersonationController::class, 'stop']);
    });
});
```

---

*This document is the canonical architecture target for Sufrah Sales CRM. Implement Phase 1 before adding analytics or offline features. Update this file when ADRs change.*
