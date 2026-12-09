# Koinora — Production Security Checklist

## Secrets

- [ ] `.env.local` / Vercel env configured; never commit secrets
- [ ] `FIREBASE_ADMIN_PRIVATE_KEY` / service account only on server
- [ ] `GEMINI_API_KEY` only on server
- [ ] `ADMIN_EMAIL` only on server
- [ ] Rotate any key that was ever pasted into chat or logs

## Auth & roles

- [ ] Google OAuth redirect URLs locked to known origins
- [ ] Admin role assigned only via server sync against `ADMIN_EMAIL`
- [ ] Users cannot update `role` through RLS (`profiles_update_own`)

## Financial integrity

- [ ] Balances change only through `confirm_transaction` RPC
- [ ] Creators cannot approve their own transactions
- [ ] Idempotency keys prevent double ledger updates
- [ ] Pending/rejected transactions never affect balances
- [ ] Remaining balance cannot go negative

## Invitations

- [ ] Only token/code hashes stored
- [ ] Expiry + revocation + single use enforced in RPC
- [ ] Self-acceptance blocked
- [ ] Verification rate-limited

## Data & AI

- [ ] Screenshot bucket is private
- [ ] AI extraction logged without raw image content
- [ ] Users must review extracted fields before submit
- [ ] Review Gemini data-processing terms before production use with sensitive screenshots

## Ops

- [ ] Prefer Node.js 20+ (22+ recommended)
- [ ] Monitor Firebase Spark quotas and Gemini quotas
- [ ] Email (Resend) optional — core flows must work without it
