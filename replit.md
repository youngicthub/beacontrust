# Beacon Trust Banking

A full-stack digital banking platform with public website, customer portal, and admin dashboard.

## Run & Operate

- Frontend dev: managed by workflow `artifacts/beacon-trust: web` (port 22105)
- API dev: managed by workflow `artifacts/api-server: API Server` (port 8080)
- Required secrets: `NEON_DATABASE_URL`, `SESSION_SECRET`
- Optional env: `ADMIN_PASSWORD` (defaults to `Admin@12345!`)

## Credentials

- **Admin login** → `/admin/login` — Email: `admin@beacontrust.online` / Password: `Admin@12345!`
- **Customer login** → `/login` — use username, email, or account number
- **Customer register** → `/register` — no email verification, instant active account

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- **Frontend**: React 18 + Vite + Tailwind CSS v4 + react-router-dom v7
- **API**: Express 5 + express-session + connect-pg-simple (sessions in Neon)
- **DB**: Neon PostgreSQL (external) — schema auto-initialises on server startup via `initDb()`
- **Auth**: session-based (bcryptjs + connect-pg-simple session store)
- **Build**: esbuild (API), Vite (frontend)

## Where things live

- Frontend source: `artifacts/beacon-trust/src/`
- API routes: `artifacts/api-server/src/routes/` (auth, customer, admin, health)
- DB schema + init: `artifacts/api-server/src/lib/db.ts`
- Auth middleware: `artifacts/api-server/src/middlewares/auth.ts`
- App routes: auth at `/api/auth/*`, customer at `/api/customer/*`, admin at `/api/admin/*`

## Architecture decisions

- DB schema lives in `artifacts/api-server/src/lib/db.ts` as raw SQL, not Drizzle — `initDb()` runs `CREATE TABLE IF NOT EXISTS` and `ALTER TABLE ADD COLUMN IF NOT EXISTS` on startup (idempotent migrations).
- Sessions use `connect-pg-simple` storing to Neon, not MemoryStore — survives restarts.
- CORS: `origin: true, credentials: true` — works for same-origin via Replit proxy and cross-origin from a custom domain.
- Registration sets `status='active'` and auto-creates a bank account — no admin approval required for standard sign-up. Admin can still change status manually.
- KYC documents are fully optional — the API accepts uploads but never blocks anything on them.
- Cookie: `secure: true, sameSite: 'none'` in production so cross-site sessions work when the frontend is served from a custom domain pointing to Replit.

## Product

- **Public website**: landing, product pages, about, contact, careers, blog, FAQs, legal pages
- **Customer portal** (`/app`): dashboard, transfers (internal/local/international), beneficiaries, statements, notifications, cards, profile, settings, support tickets
- **Admin portal** (`/admin`): dashboard stats, customer approvals, customer management, transactions, funding, international transfers, audit logs, settings

## User preferences

- KYC is optional and never blocks user access
- No email verification — registration is instant
- Admin account: admin@beacontrust.online

## Gotchas

- `NEON_DATABASE_URL` must be set as a Replit Secret (NOT `DATABASE_URL` — that name is managed by Replit). db.ts reads `NEON_DATABASE_URL || DATABASE_URL`.
- After any code change to the API, the workflow rebuilds automatically (esbuild) — watch for build errors in logs.
- The scaffold's `src/index.css` had all CSS variables set to `red` — the real fixed CSS is in place from the uploaded project.
- `react-router-dom` must stay in `dependencies` (not devDependencies) — Vite needs it at runtime.
- Session cookie is `sameSite: 'none'` in production — required for cross-origin custom domain setups.

## DNS / Custom Domain

To serve the frontend from your own domain while the API stays on Replit:
1. **Option A (recommended)**: Deploy this Replit app and point your custom domain to the deployment. Both `/` and `/api` are served from the same Replit URL — no CORS issues.
2. **Option B (dist upload)**: Build the frontend (`pnpm --filter @workspace/beacon-trust run build`), upload `artifacts/beacon-trust/dist/public/` to your CDN/host. Set `VITE_API_BASE_URL=https://your-replit-url.replit.app/api` in the frontend build environment so API calls reach Replit.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
