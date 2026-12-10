---
name: Beacon Trust Setup
description: How the Beacon Trust banking app is configured on Replit — DB, workflows, CSS, auth, and known quirks.
---

## Database
- Uses external Neon PostgreSQL. Secret is named `NEON_DATABASE_URL` (NOT `DATABASE_URL` — Replit's runtime manages that name and blocks manual assignment).
- `artifacts/api-server/src/lib/db.ts` prefers `NEON_DATABASE_URL` over `DATABASE_URL` (Replit dev DB). Order: `NEON_DATABASE_URL || DATABASE_URL`.
- Startup strips any accidental `KEY=value` prefix if user pastes a connection string with the variable name included.
- Schema auto-initialises on first start via `initDb()` — raw SQL `CREATE TABLE IF NOT EXISTS` + `ALTER TABLE ADD COLUMN IF NOT EXISTS`.
- Default admin: `admin@beacontrust.online` / `Admin@12345!` (auto-created/migrated on startup). Override password via `ADMIN_PASSWORD` env var.

## Artifacts & Workflows
- **beacon-trust-bank** (registered artifact, id `artifacts/beacon-trust-bank`):
  - **web service** — managed workflow `artifacts/beacon-trust-bank: web`, Vite on the primary preview path `/`.
- **beacon-trust** and **beacon-trust-app** are archived duplicate web snapshots on separate preview paths; do not use them as the primary site.
- **api-server** (registered artifact, id `3B4_FFSkEVBkAeYMFRJ2e`):
  - **API Server service** — managed workflow `artifacts/api-server: API Server`, Express on port 8080, paths `/api`.
- Both registered correctly in Replit platform. Do NOT call `configureWorkflow` for these.

## Registration flow (important)
- Registration sets `status='active'` AND auto-creates a bank account AND sends a welcome notification — no admin approval required.
- KYC documents are optional and never block user access.
- No email verification — session is set immediately after INSERT.

**Why:** User explicitly requested "no email verification, straight registration, app works perfectly."

## CSS / Tailwind
- The scaffold from `createArtifact()` has ALL CSS variables set to `red; /*replace with H S L */` placeholders — broken by default.
- Fixed in `artifacts/beacon-trust/src/index.css`: real HSL values for all shadcn tokens + brand/success/warning/danger color scales in `@theme inline`.
- Custom utilities: `.bg-brand-gradient-soft`, `.bg-mesh`, `.font-display`.

**Why:** Tailwind v4 reads colors from `@theme inline` CSS vars; without real values every element renders red.

## react-router-dom
- Must be in `dependencies` (not devDependencies) in `artifacts/beacon-trust/package.json`.
- `main.tsx` uses `<BrowserRouter basename={base}>` from `react-router-dom`.
- App.tsx uses `react-router-dom`'s `Routes`/`Route`/`Navigate` — NOT wouter.

**Why:** Vite throws 500 resolving `react-router-dom` at runtime if absent. The scaffold generates a wouter-based App.tsx; must be overwritten with the real one.

## Session store
- Uses `connect-pg-simple` with a `pg.Pool` pointed at Neon.
- `app.ts` creates the pool manually with `ssl: { rejectUnauthorized: false }` when the URL contains `neon.tech`.
- `SESSION_SECRET` env var is required at startup — throws if missing.

## Artifact registration quirk
- `createArtifact()` scaffolds a new react-vite app. After creation, source files from the real project must be copied over the scaffold's `src/` directory.
- The scaffold's `src/index.css`, `src/main.tsx`, and `src/App.tsx` must all be replaced.
- `package.json` must be replaced to add `react-router-dom` as a dependency (and all other project deps).
- Run `pnpm install` after replacing `package.json`.
- Keep only one Beacon Trust web artifact on `/`; archived duplicate snapshots must use distinct preview paths or the gateway returns 502.

## Shadcn vs app component naming
- The app uses PascalCase custom components (`Button.tsx`, `Input.tsx`, `Avatar.tsx`, `Badge.tsx`, `Card.tsx`, `Skeleton.tsx`).
- Shadcn-generated lowercase files coexist in the archive; when both are present, the custom files need distinct names such as `AppButton.tsx` to avoid TypeScript casing collisions.

## CORS / cross-domain
- `app.ts` uses `cors({ origin: true, credentials: true })`.
- Cookie: `secure: true, sameSite: 'none'` in production — required for cross-origin custom domain.
- For custom domain with frontend elsewhere: set `VITE_API_BASE_URL` to the Replit API URL.

## API route field name mapping (customer.ts)
- `GET /customer/transactions` maps DB column names to frontend TypeScript type names:
  - `recipient_name` / `sender_name` → `counterparty_name`
  - `recipient_account` / `sender_account` → `counterparty_account`  
  - `recipient_bank` → `counterparty_bank`
  - Category logic → `transfer_kind` ('internal' | 'local' | 'international')
  - `charges: 0` and `running_balance` computed server-side.

## Admin sanitize aliases (auth.ts)
- `sanitizeAdmin()` adds: `full_name`, `username`, `role`, `is_active`, `last_login_at` to match the frontend `Admin` TypeScript type.
