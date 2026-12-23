# Deployment layout

Compose files live here; run from the repository root with `docker compose -f deployment/docker-compose.yml`. The public demo uses `deployment/nginx/public-demo.conf`. The frontend image keeps its own `nginx.demo.conf` inside its build context.

## Vercel (Frontend + Backend Functions) + Supabase PostgreSQL Free

### 1. Supabase PostgreSQL Free
1. Create a Supabase project (Free tier) and copy two connection strings from **Connect**:
   - **Transaction Pooler** (port `6543`, append `?pgbouncer=true` if missing) → `DATABASE_URL` (for Vercel runtime).
   - **Session Pooler** (port `5432`) → `DIRECT_URL` (for Prisma CLI `migrate deploy` from PowerShell).

### 2. Backend Vercel Project (`Root Directory: backend`)
- Uses `backend/api/index.js` + `backend/vercel.json` (rewrites `/(.*)` → `/api/index.js`, daily backup cron `/api/cron/sweep-holds`, plus request-triggered lazy `sweepExpiredHolds()`).
- Configure **Environment Variables** in Vercel (Production):
  - `NODE_ENV=production`
  - `DATABASE_URL` = Supabase Transaction Pooler URL (`6543`, `?pgbouncer=true`)
  - `JWT_SECRET` = strong random secret (>= 32 chars)
  - `JWT_EXPIRES_IN=8h`
  - `CORS_ORIGIN` = exact HTTPS origin of the Frontend Vercel app (e.g. `https://<fe-app>.vercel.app`, no trailing slash)
  - `CRON_SECRET` = strong random secret for `/api/cron/sweep-holds`
  - `RESERVATION_LAZY_SWEEP_MS=15000`

### 3. Frontend Vercel Project (`Root Directory: frontend`)
- Uses `frontend/vercel.json` (SPA rewrites).
- Configure **Environment Variables** in Vercel (Production):
  - `VITE_USE_MOCK=false`
  - `VITE_API_BASE_URL=https://<be-app>.vercel.app/api`
- Redeploy Frontend after setting `VITE_*` build-time variables.

### 4. Migration & Seed from Windows PowerShell (Free Tier)
```powershell
$env:DATABASE_URL="<SUPABASE_TRANSACTION_POOLER_URL>"
$env:DIRECT_URL="<SUPABASE_SESSION_POOLER_URL>"

# Apply existing migrations (never use migrate dev or db push in production)
npm --prefix backend run db:migrate

# Optional (empty DB only): seed demo catalog/loans
$env:ALLOW_DEMO_SEED="true"; $env:DEMO_PASSWORD="<strong-demo-pass>"; npm --prefix backend run db:seed

# Idempotent 3-role teaching staff accounts (lecturer_admin, lecturer_librarian, lecturer_reader)
$env:NODE_ENV="production"; $env:ALLOW_TEACHING_SEED="true"; $env:TEACHING_STAFF_PASSWORD="<strong-teaching-pass>"; npm --prefix backend run db:seed:teaching

Remove-Item Env:DATABASE_URL, Env:DIRECT_URL, Env:ALLOW_DEMO_SEED, Env:DEMO_PASSWORD, Env:ALLOW_TEACHING_SEED, Env:TEACHING_STAFF_PASSWORD, Env:NODE_ENV -ErrorAction SilentlyContinue
```

### 5. Verify Public Production
```powershell
curl.exe -sS https://<be-app>.vercel.app/api/health
$env:STAGING_BASE_URL="https://<be-app>.vercel.app"
$env:CORS_ORIGIN="https://<fe-app>.vercel.app"
$env:TEACHING_STAFF_PASSWORD="<strong-teaching-pass>"
npm --prefix backend run smoke:staging
```

## Legacy Render Blueprint (`deployment/render.yaml`)
Retained for reference (`W3-VC4`); Render Free Tier has no Shell access and free PostgreSQL expires after 30 days.
