# Koinora — Project Architecture

**Tagline:** Every agreement. Every payment. In sync.

Koinora is a peer-to-peer lending and repayment tracking platform. Two parties create lending agreements, record transfers and repayments, mutually verify transactions, upload screenshots for AI extraction, monitor balances, and forecast repayment completion.

---

## Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js App Router (latest stable) |
| Language | TypeScript (strict) |
| UI | Tailwind CSS v4, shadcn/ui, Radix UI, Lucide, Framer Motion, Recharts |
| Auth / DB / Storage | Firebase (Auth Google, Firestore, Storage, Security Rules) |
| AI | Google Gen AI SDK (`@google/genai`) + Gemini multimodal |
| Forms | React Hook Form + Zod |
| Email | Resend (optional) |
| Tests | Vitest + Playwright |
| Deploy | Vercel Hobby |

---

## Route Groups

```
src/app/
  (marketing)/          # Public landing
  (auth)/               # Login, OAuth callback
  (dashboard)/          # Authenticated app shell
  admin/                # Admin-only (server-gated)
  api/                  # Route handlers
  invitations/[token]/ # Public invitation acceptance
```

### Public
- `/` — Landing
- `/auth/login`
- `/auth/callback`
- `/invitations/[token]`

### Authenticated
- `/dashboard`
- `/agreements`, `/agreements/new`, `/agreements/[id]`
- `/agreements/[id]/transactions`, `/agreements/[id]/forecast`
- `/approvals`, `/notifications`, `/settings`, `/profile`

### Admin
- `/admin`, `/admin/users`, `/admin/agreements`
- `/admin/transactions`, `/admin/ai-activity`, `/admin/audit-logs`

All authenticated and admin routes are protected **server-side**.

---

## Domain Model

### Core entities
1. **profiles** — Users (USER | ADMIN)
2. **lending_agreements** — Lender ↔ Borrower contracts
3. **agreement_invitations** — Hashed tokens/codes, expiry, single-use
4. **transactions** — Ledger entries (pending → confirmed/rejected)
5. **transaction_attachments** — Private storage references
6. **notifications** — In-app events
7. **audit_logs** — Immutable action history
8. **ai_extraction_logs** — Gemini usage metadata (no raw images)
9. **idempotency_keys** — Financial mutation safety

### Agreement statuses
`AWAITING_ACCEPTANCE` → `ACTIVE` → `COMPLETED`  
Also: `DECLINED`, `CANCELLED`, `DISPUTED`

### Transaction types & ledger effects
| Type | Effect on outstanding |
|------|------------------------|
| INITIAL_LENDING | +amount |
| ADDITIONAL_LENDING | +amount |
| REPAYMENT | −amount |
| INTEREST_PAYMENT | −amount |
| REFUND | +amount (returns money to borrower) |
| ADJUSTMENT | signed amount with required reason |

Outstanding balance is derived from **confirmed** transactions only. Pending/rejected never affect balances.

### Mutual confirmation
- Creator submits → `PENDING_CONFIRMATION`
- Counterparty APPROVE → ledger update (atomic RPC)
- Counterparty REJECT → no balance change
- Creator cannot approve own transaction

---

## Financial Correctness

- Money: `NUMERIC(18,2)` — never float
- Calculations: decimal-safe helpers in `lib/calculations` and `lib/ledger`
- Mutations: PostgreSQL RPC functions inside transactions
- Idempotency keys on financial writes
- Cached totals on agreements updated atomically and reconciliable against ledger

---

## Security

- RLS on all tables
- Service role & Gemini keys: server-only
- Admin role assigned via `ADMIN_EMAIL` on server, never client
- Invitation tokens hashed; rate-limited verification
- Private storage + signed URLs for screenshots
- No IDOR; server validation on every mutation

---

## AI Boundary

Gemini extracts structured fields from screenshots.  
User must review/edit before submit.  
AI never updates balances or approvals.  
Forecast math is deterministic backend code; Gemini may only narrate aggregated metrics.

---

## Module Layout

```
src/
  app/                 # Routes
  components/          # ui, layout, landing, dashboard, agreements, …
  lib/
    firebase/          # Client, Admin SDK, auth, queries
    gemini/            # Extraction
    validations/       # Zod schemas
    calculations/      # Interest, totals
    ledger/            # Balance rules
    security/          # Tokens, rate limits, admin checks
    notifications/     # In-app + email
    utils/
  hooks/
  types/
  config/
firebase/
  firestore.rules
  storage.rules
tests/
  unit/ integration/ e2e/
```

---

## Deployment Topology

Browser → Vercel (Next.js) → Firebase (Auth/Firestore/Storage) + Gemini API + optional Resend

See `README.md` for local setup and production deployment steps.
