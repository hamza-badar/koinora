# Koinora

**Every agreement. Every payment. In sync.**

Peer-to-peer lending and repayment tracking with mutual transaction confirmation, Gemini-assisted receipt extraction (review-only, images not stored), deterministic forecasts, and an admin audit surface.

## Stack

- Next.js App Router (16) + React 19 + TypeScript
- Tailwind CSS v4 + Radix/shadcn-style UI + Framer Motion + Recharts
- **Firebase Auth (Google) + Firestore + Storage** (Spark / free tier)
- Google Gen AI SDK (`@google/genai`)
- Vitest + Playwright
- Deploy: Vercel Hobby + Firebase Free

## Quick start

```bash
cp .env.example .env.local
# fill Firebase values — see FIREBASE_SETUP.md
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment variables

See `.env.example` and **`FIREBASE_SETUP.md`** (step-by-step with screenshots locations).

### Client (from Firebase web app config)

- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` — optional / unused on free tier
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`
- `NEXT_PUBLIC_APP_URL`

### Server-only (from service account JSON)

- `FIREBASE_ADMIN_PROJECT_ID`
- `FIREBASE_ADMIN_CLIENT_EMAIL`
- `FIREBASE_ADMIN_PRIVATE_KEY`

### Other

- `ADMIN_EMAIL` — Google account that becomes admin
- `GEMINI_API_KEY` / `GEMINI_MODEL` — optional AI extraction
- `RESEND_API_KEY` / `EMAIL_FROM` — optional email invites

Never expose Admin private key or Gemini keys to the browser.

## Firebase setup

Follow **`FIREBASE_SETUP.md`**:

1. Enable Google Authentication
2. Create Firestore + paste `firebase/firestore.rules`
3. Skip Storage on free tier (screenshots are extract-only, not stored)
4. Register a Web app → copy config into `.env.local`
5. Generate service account key → map into Admin env vars
6. Set `ADMIN_EMAIL` to your Google login

## Local scripts

```bash
npm run dev
npm run build
npm run lint
npm test
npm run test:e2e
```

## Architecture highlights

- **Auth**: Google popup → ID token → httpOnly Firebase session cookie
- **Mutual confirmation**: Firestore transactions update balances only on counterparty approval
- **Invitations**: only SHA-256 hashes stored
- **AI boundary**: Gemini never updates balances
- **Admin**: role synced from `ADMIN_EMAIL` on login

## Vercel deployment

1. Push to GitHub → import to Vercel
2. Add all env vars (including Admin private key with `\n` escapes)
3. Set `NEXT_PUBLIC_APP_URL` to the Vercel URL
4. Add that domain under Firebase Auth → Authorized domains
5. Deploy and test Google login

## Security checklist

- [x] Session cookie httpOnly
- [x] Admin credentials server-only
- [x] Creator cannot approve own transaction
- [x] Idempotency keys on financial mutations
- [x] Invitation tokens hashed
- [ ] Paste Firestore/Storage rules in Firebase Console
- [ ] Rotate any key ever pasted into chat
