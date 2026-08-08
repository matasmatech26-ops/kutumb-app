# Kutumb — Family Finance Manager

Full end-to-end build of the Kutumb mockup: a Node/Express + PostgreSQL API behind
a Vite + React + Tailwind frontend, wired together with JWT auth (single login
per family, shared data, transactions tagged by family member).

```
kutumb-app/
  backend/    Express REST API, Prisma schema, JWT auth, seed script
  frontend/   Vite + React app (the original UI, now backed by real data)
```

## How it fits together

- **One login per family.** Registering creates a `User` (the family account)
  plus four starter `FamilyMember` tags (Rohan, Priya, Anita, Aarav) and two
  starter accounts — rename or replace these from the Reports screen's data
  as you go, or via the API.
- Every income / expense / investment row belongs to the family account and
  is optionally tagged with a `FamilyMember`. The "Whole family" / per-member
  filter in the header filters by that tag — it is **not** a separate login.
- The frontend calls the backend over a REST API secured with a JWT bearer
  token stored in `localStorage`.

## 1. Local setup

### Prerequisites
- Node.js 18+
- A PostgreSQL database (local install, Docker, or a free hosted instance
  such as Render/Supabase/Neon)

### Backend

```bash
cd backend
cp .env.example .env
# edit .env: set DATABASE_URL to your Postgres connection string,
# and JWT_SECRET to a long random string

npm install
npx prisma migrate dev --name init   # creates tables
npm run seed                         # optional: loads demo data
npm run dev                          # starts the API on http://localhost:4000
```

Demo login after seeding: **demo@kutumb.app / demo1234**

### Frontend

```bash
cd frontend
cp .env.example .env
# edit .env if your API isn't on http://localhost:4000

npm install
npm run dev     # http://localhost:5173
```

Open the frontend, register a new family account (or log in with the demo
account above if you ran the seed script), and you're in.

## 2. Deploying (Render)

This maps cleanly onto Render's three primitives: a **Postgres** instance, a
**Web Service** for the API, and a **Static Site** for the frontend.

1. **Postgres**: create a Render Postgres instance. Copy its internal
   connection string.
2. **Backend web service**: point it at `backend/`.
   - Build command: `npm install && npx prisma migrate deploy`
   - Start command: `npm start`
   - Env vars: `DATABASE_URL` (from step 1), `JWT_SECRET` (long random
     string), `CORS_ORIGIN` (your frontend's URL once deployed — update this
     after step 3 and redeploy), `PORT` (Render sets this automatically).
3. **Frontend static site**: point it at `frontend/`.
   - Build command: `npm install && npm run build`
   - Publish directory: `dist`
   - Env var: `VITE_API_URL` = your backend service's URL from step 2.
4. Redeploy the backend once you know the frontend's final URL so
   `CORS_ORIGIN` is correct.
5. Optionally run `npm run seed` once from a Render shell on the backend
   service to load demo data (uses whatever `DATABASE_URL` is set there —
   skip this in a real production setup).

## 3. API reference (backend)

All routes except `/auth/register` and `/auth/login` require
`Authorization: Bearer <token>`.

| Method | Path | Purpose |
|---|---|---|
| POST | `/auth/register` | Create a family account |
| POST | `/auth/login` | Log in |
| GET | `/auth/me` | Current account |
| GET/POST/DELETE | `/members` | Family member tags |
| GET/POST/PUT/DELETE | `/accounts` | Bank/Cash/UPI wallets |
| GET/POST/DELETE | `/income` | Income entries |
| GET/POST/DELETE | `/expenses` | Expense entries |
| GET/POST/PUT/DELETE | `/investments` | Investment holdings |
| GET/POST/PUT/DELETE | `/loans` | Loans / EMIs |
| GET/POST/DELETE | `/bills` | Upcoming bills |
| GET | `/dashboard/summary?member=` | Aggregated totals, category pie, 6-month trend, recent activity |
| GET | `/export/csv?member=` | CSV download of expenses |

## 4. Notes on what changed vs. the original mockup

- All mock in-memory arrays were replaced with live API calls (`useFinanceData`
  hook in `frontend/src/hooks/`).
- Added a login/register screen (`frontend/src/screens/AuthScreen.jsx`) —
  not in the original mockup, required for a real multi-session app.
- The "family member" selector now reflects real `FamilyMember` rows instead
  of a hardcoded list, and the Quick Add sheet lets you assign a member and
  pick a real account.
- Design tokens, icons, layout, the savings dial, charts, and screen
  structure are otherwise unchanged from the supplied UI.
