# N5 live verification and triage worksheet (not execution evidence)

Baseline: `f97168b3fb48d6f1349c1ec2c371f2f448dc8d1d`; V5 PR #143 merged. A5 reports staff contrast, keyboard focus and accessibility PASS; latest visual review still required. No production file changed by N5. PR #144 open with client PASS and two backend time-dependent failures; do not fix upstream backend in this task.

## Safe isolated DB setup
Use existing `docker-compose.test.yml` from V5. It exposes PostgreSQL 16 on `127.0.0.1:55433`, DB `unilib_test`, with tmpfs. Never reset `55432/unilib` or a shared/demo/production DB. Stop any local E2E/manual API using the disposable service before reset; coordinate if someone else is using it. Do not change tracked `.env.example` or Compose files. In PowerShell from the repo root:

```powershell
docker compose -p unilib-a4 -f docker-compose.test.yml up -d --wait
docker compose -p unilib-a4 -f docker-compose.test.yml port test-db 5432
# Must report 127.0.0.1:55433; inspect compose config for tmpfs before proceeding.
docker compose -p unilib-a4 -f docker-compose.test.yml config
docker compose -p unilib-a4 -f docker-compose.test.yml exec -T test-db psql -U unilib -d unilib_test -Atc 'SELECT current_database()'
# Must report unilib_test. Stop on any mismatch. Do not reset other DBs.
```

V5 backend regression uses `npm.cmd run test:db` from `src/server`, with a validated `TEST_DATABASE_URL` pointed only to the disposable DB. That script resets/seed/checks the DB before each run. For separate manual UI runs, after validating the disposable target, use the following in a dedicated backend terminal; the seed password below is the public local demo default from `prisma/seed.js`, not a production credential. No config files edited.

```powershell
cd D:\UniLb\src\server
$env:DATABASE_URL='postgresql://unilib:unilib_dev_only@127.0.0.1:55433/unilib_test?schema=public'
$env:TEST_DATABASE_URL=$env:DATABASE_URL
$env:DEMO_PASSWORD='UniLibDemo!2026'
$env:JWT_SECRET='local-n5-disposable-test-only-not-for-production'
$env:PORT='44001'
$env:NODE_ENV='test'
$env:CORS_ORIGIN='http://localhost:45173'
$env:CLIENT_ORIGIN=$env:CORS_ORIGIN
# Only after confirming the isolated tmpfs DB and stopping competing API processes:
npx.cmd prisma migrate reset --force --skip-generate --skip-seed
npx.cmd prisma generate
npm.cmd run db:seed
npm.cmd run seed:check
npm.cmd start
```

In a separate frontend terminal:

```powershell
cd D:\UniLb\src\client
$env:VITE_USE_MOCK='false'
$env:VITE_API_URL='http://localhost:44001/api'
$env:VITE_API_BASE_URL=$env:VITE_API_URL
npm.cmd run dev -- --port 45173 --strictPort
```

Open `http://localhost:45173`. Use seeded `librarian1`, `admin`, and disposable Reader accounts (`reader6` is an eligible candidate; verify current data). Do not deactivate the only admin. Record actual IDs/barcodes from API or seed; do not assume IDs from mock fixtures. Stop the backend before each independent manual pass; reset and seed the verified isolated DB again using the same terminal commands, then restart. Close dedicated terminals when finished to discard environment overrides. Do not run the manual reset while the test suite is running. Vitest mocks do not need database resets.

## Staff/Admin regression matrix
| Screen | Manual scenario | Gate if blocked | Run 1 | Run 2 |
|---|---|---|---|---|
| SCR-03 | Create/edit unique title; duplicate ISBN 409; delete empty title; BR-09 blocks in-use title | P0/P1 | Pending | Pending |
| SCR-04 | Register copy; edit shelf/status; duplicate barcode; block Borrowed/Reserved decommission; verify counts | P0/P1 | Pending | Pending |
| SCR-07 | Eligible checkout; 2-to-3 active loans allowed; fourth denied BR-01; overdue BR-04; unavailable copy; one POST on repeated submit | P0/P1 | Pending | Pending |
| SCR-08 | Return with/without eligible FIFO queue; Damaged/Lost; check hold recipient and expiry | P0 | Pending | Pending |
| SCR-10 | Ready countdown 72h; Pending FIFO and refresh; no FE-side allocation | P1 | Pending | Pending |
| SCR-12 | Numeric late-days sort; reader contact; empty and error states | P1 | Pending | Pending |
| SCR-02 | Create disposable Reader; role change; cancel confirm; deactivate then fresh login denied; reactivate then login; one status PATCH | P0/P1 | Pending | Pending |
| Staff UI | 1024/1440/1920px: sidebar/topbar, table scroll within content, spacing, modal clipping, visible keyboard focus, contrast | P1 | Pending | Pending |

Record baseline SHA, test environment, fixture, request/response status/error code, observed UI and persisted state, screenshot or log, and run date. No tokens/passwords in evidence. If reproducing a backend defect, create a `fe-integration` issue with steps, actual/expected, severity, relevant TC/BR, owner and redacted evidence. No issue should claim a defect without reproduction. Escalate P0/P1 to Vinh; review real visual findings with Ánh before changing scoped CSS. N3 reader-summary limitation and V5 DEF-01..04 are existing handoff items, not newly reproduced defects. N5 supplies 04d but only Vinh can close the global DEF-04 gate.
