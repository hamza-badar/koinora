# Firebase setup (Spark / free tier)

Koinora uses **Firebase Auth + Firestore + Storage** (not Supabase).

## 1) Create / open your Firebase project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a project (or open yours)
3. Disable Google Analytics if you want the simplest free setup

## 2) Enable Authentication (Google)

1. **Build → Authentication → Get started**
2. **Sign-in method → Google → Enable**
3. Set a support email → Save
4. **Authentication → Settings → Authorized domains**
   - Keep `localhost`
   - Add your production domain later (e.g. `your-app.vercel.app`)

## 3) Create Firestore

1. **Build → Firestore Database → Create database**
2. Choose **production mode**
3. Pick a region (e.g. `asia-south1`)
4. Open **Rules** and paste contents of `firebase/firestore.rules` → Publish

## 4) Storage — skip on free tier

Koinora does **not** require Firebase Storage. Receipt screenshots are only sent to Gemini for in-memory field extraction and are **not uploaded or saved**.

You can leave `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` empty or unused. `firebase/storage.rules` is unused unless you later enable paid Storage.

## 5) Web app config values (client)

1. Project **Settings (gear) → General → Your apps**
2. Click **Add app → Web (`</>`)**
3. Nickname: `koinora`
4. Copy the `firebaseConfig` object into `.env.local`:

| Firebase field | Env var |
|---|---|
| `apiKey` | `NEXT_PUBLIC_FIREBASE_API_KEY` |
| `authDomain` | `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` |
| `projectId` | `NEXT_PUBLIC_FIREBASE_PROJECT_ID` |
| `storageBucket` | `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` |
| `messagingSenderId` | `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` |
| `appId` | `NEXT_PUBLIC_FIREBASE_APP_ID` |

## 6) Admin / service account values (server)

1. Project **Settings → Service accounts**
2. Click **Generate new private key** → download JSON
3. Map into `.env.local`:

| JSON field | Env var |
|---|---|
| `project_id` | `FIREBASE_ADMIN_PROJECT_ID` |
| `client_email` | `FIREBASE_ADMIN_CLIENT_EMAIL` |
| `private_key` | `FIREBASE_ADMIN_PRIVATE_KEY` |

Important for `FIREBASE_ADMIN_PRIVATE_KEY`:
- Keep the value in quotes
- Keep `\n` characters as `\n` (escaped newlines), e.g.

```env
FIREBASE_ADMIN_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIE...\n-----END PRIVATE KEY-----\n"
```

## 7) Other env vars

```env
NEXT_PUBLIC_APP_URL=http://localhost:3000
ADMIN_EMAIL=you@gmail.com
```

`ADMIN_EMAIL` must match the Google account you sign in with to access `/admin`.

Optional:
- `GEMINI_API_KEY` / `GEMINI_MODEL` for screenshot AI
- `RESEND_API_KEY` / `EMAIL_FROM` for invite emails

## 8) Run locally

```bash
cp .env.example .env.local
# fill values
npm run dev
```

Open http://localhost:3000/auth/login → Continue with Google.

## Common issues

- **Popup blocked / unauthorized domain**: add domain under Authentication → Authorized domains
- **OAuth consent screen**: Google Cloud may ask you to configure consent the first time
- **Missing Firestore index**: first query may show a link in terminal/logs to create a composite index — click it
- **Screenshot upload**: not used — extract fills the form only; nothing is stored
