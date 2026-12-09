# Koinora — Development Checklist

Track phase completion. Update after each phase.

---

## Phase 1 — Foundation

- [x] Next.js App Router project initialized
- [x] TypeScript strict mode
- [x] Tailwind CSS v4
- [x] shadcn-style UI + Radix + Lucide
- [x] Framer Motion, Recharts, RHF, Zod, date-fns, Sonner, next-themes
- [x] Theme system (light / dark / system) without flash
- [x] Dark theme blue glow accents
- [x] Koinora logo (geometric symbol) + favicon mark
- [x] Landing page (all sections)
- [x] Responsive layout + navigation shells
- [x] PROJECT_ARCHITECTURE.md
- [x] .env.example scaffold

## Phase 2 — Database & Authentication

- [x] Supabase migrations (all tables)
- [x] RLS policies
- [x] Atomic RPC functions (confirm/reject/accept/decline)
- [x] Google OAuth login + callback
- [x] Session management (SSR + proxy)
- [x] Profile creation / sync
- [x] Admin role via ADMIN_EMAIL
- [x] Auth-protected route groups

## Phase 3 — Agreements

- [x] Multi-step agreement creation
- [x] Secure invitation tokens + codes (hashed)
- [x] Invitation URL / code acceptance
- [x] Decline flow
- [x] Self-acceptance prevention (RPC)
- [x] Agreement lifecycle / state machine
- [x] Email invitation (optional Resend)

## Phase 4 — Financial Transactions

- [x] Manual transaction forms
- [x] Pending confirmation workflow
- [x] Approve / reject with atomic ledger RPC
- [x] Balance calculation from confirmed ledger
- [x] Idempotency keys
- [x] Transaction history UI

## Phase 5 — Gemini AI

- [x] Gemini screenshot extract (in-memory only; Storage not required)
- [x] Server-side extraction endpoint
- [x] Zod-validated structured output
- [x] Editable review via form prefill
- [x] Extraction logging (no raw images)

## Phase 6 — Dashboard & Analytics

- [x] Dashboard with real metrics
- [x] Onboarding empty state
- [x] Agreement detail + progress
- [x] Recharts repayment graph
- [x] Forecast engine (3 scenarios)
- [x] Forecast disclaimer + explanation

## Phase 7 — Notifications & Admin

- [x] In-app notifications + bell
- [x] Optional Resend emails
- [x] Admin overview + users/agreements/transactions
- [x] AI activity + audit logs
- [x] Server-side admin gates
- [ ] Realtime subscription polish (graceful without realtime)

## Phase 8 — Quality & Deployment

- [x] Vitest unit tests (calculations, ledger, forecast, security)
- [x] Playwright smoke e2e scaffold
- [x] TypeScript clean (`tsc --noEmit`)
- [x] Production build succeeds
- [x] README + deployment docs
- [x] Security checklist in README
- [ ] Live Supabase + Google OAuth credentials configured by operator
- [ ] ESLint clean pass in CI environment

---

## Notes

Started: 2026-03-09  
Last updated: Core application implemented; configure `.env.local` and run Supabase migrations to go live.
