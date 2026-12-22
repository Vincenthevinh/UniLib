# W3-AC3 — Playwright: UC-01 Login + UC-10 Reserve

## 1. Task Information

- **Task ID:** W3-AC3
- **Task name:** Playwright: UC-01 Login + UC-10 Reserve (2×2)
- **Owner:** Vũ Thị Ánh
- **Scope:** Four real-system Playwright scenarios for Reader login and reservation, deterministic disposable-DB reset, and verification of existing Playwright/CI configuration.
- **Branch:** `main`
- **Date:** 23/12/2026
- **Baseline commit:** `57e3eb0`

## 2. Final Outcome

**PASS for W3-AC3.** The four required scenarios pass twice consecutively against a clean isolated PostgreSQL test database. No application API, schema, business rule, or production/shared database was changed.

## 3. Dependency Verification

| Dependency | Expected | Actual | Evidence | Result |
|---|---|---|---|---|
| W3-AC2 | Reader uses real login/reservation APIs and displays contract/business states | Live UI used `VITE_USE_MOCK=false`; login, reservation creation, and BR-04 restriction passed against the real backend | Focused Playwright runs | PASS |
| Q1-W2 | Isolated test DB, migrations, seed, and safe reset are available | `start-api.mjs` validated `unilib_test` on port `55433`, reset migrations, and seeded 10 users / 30 titles / 80 copies / 5 loans / 2 reservations before each scenario | `frontend/e2e/start-api.mjs` output | PASS |

## 4. Implementation Summary

- **UC-01 Main Flow:** Valid Reader login; asserts `200`, `/reader/catalog`, rendered catalog, Reader navigation, session token, authenticated `/api/auth/me`, Reader role, and `reader6` identity.
- **UC-01 Alternative Flow:** Invalid password; asserts `401`, generic invalid-credentials alert, no redirect, and no authenticated session token.
- **UC-10 Main Flow:** Reader6 opens the real unavailable “Database Systems” title, submits Reserve, asserts `201`, Pending status, queue position, success UI, and persisted reservation in the Reader dashboard data.
- **UC-10 Exception Flow:** Overdue Reader1 opens the same title; asserts disabled Reserve, BR-04 restriction text, no reservation POST, overdue dashboard state, and zero reservations.
- **Fixture:** `resetSeed()` runs before every scenario through the repository’s disposable `unilib_test` database. No hardcoded real password is used; Playwright supplies `A4_SEED_PASSWORD` to the seed process.
- **Playwright configuration:** Existing one-worker, zero-retry, real API/frontend web servers, failure trace, and failure screenshot settings were verified unchanged.
- **CI integration:** Existing configuration is compatible with the documented `npm run test:e2e` flow. Remote CI was not run.

## 5. Changed Files

| File | Added/Modified | Purpose | Verification |
|---|---|---|---|
| `frontend/e2e/uc01-login.spec.ts` | Added | UC-01 main and invalid-password scenarios | 4/4 W3-AC3 scenarios pass in both runs |
| `frontend/e2e/uc10-reserve.spec.ts` | Added | UC-10 success and overdue exception scenarios | 4/4 W3-AC3 scenarios pass in both runs |
| `docs/reports/W3/W3-AC3.md` | Added | Technical handoff | Matches actual commands/results |
| `docs/pa5/08-ai-usage-log.md` | Modified | Records W3-AC3 AI contribution | Entry includes checks and limitations |

No application source, backend service, schema, migration, seed, API contract, or Playwright configuration file was modified.

## 6. Commands Executed

```text
npm.cmd ci
npm.cmd ci                         # frontend
npm.cmd ci                         # backend
docker compose -p unilib-a4 -f deployment/docker-compose.test.yml up -d --wait
npm.cmd run lint
npm.cmd --prefix frontend test
npm.cmd --prefix frontend run build
npm.cmd --prefix backend run lint
npm.cmd --prefix backend run test:integration
npx.cmd playwright test uc01-login uc10-reserve --config frontend/playwright.config.ts  # Run 1
npx.cmd playwright test uc01-login uc10-reserve --config frontend/playwright.config.ts  # Run 2
npx.cmd playwright test reader.spec.ts --config frontend/playwright.config.ts
git diff --check
```

## 7. Test Results

| Scenario | Run 1 | Run 2 | UI Assertion | Data/API Assertion | Evidence |
|---|---:|---:|---|---|---|
| UC-01 Main Flow | PASS | PASS | Catalog route, Reader navigation, catalog heading | Login `200`; `/api/auth/me` `200`, Reader / `reader6`; session token exists | Playwright output, `uc01-login.spec.ts` |
| UC-01 Alternative Flow | PASS | PASS | Login stays visible; generic error alert | Login `401`; session token absent | Playwright output, `uc01-login.spec.ts` |
| UC-10 Main Flow | PASS | PASS | Reserve enabled; success status and queue position | Reservation `201`, Pending, persisted in dashboard response for Database Systems | Playwright output, `uc10-reserve.spec.ts` |
| UC-10 Exception Flow | PASS | PASS | Reserve disabled; BR-04 text visible | No reservation POST; overdue state true; reservation count remains zero | Playwright output, `uc10-reserve.spec.ts` |

**Run 1: 4/4 PASS. Run 2: 4/4 PASS.** Both runs reset and reseeded `unilib_test` before each scenario; Playwright retries were disabled.

## 8. Acceptance Criteria

| Criterion | Expected | Actual | Evidence | Status |
|---|---|---|---|---|
| AC1 | Four scenarios pass twice from clean DB state | 4/4 and 4/4; no skipped tests or retries | Two focused Playwright runs | PASS |
| AC2 | Assert UI state and real persisted/API data, not only 2xx | UI assertions plus login/me/reservation/dashboard API assertions | New UC-01 and UC-10 specs | PASS |
| AC3 | Trace and screenshot are retained when a test fails | Existing config has `trace: retain-on-failure` and `screenshot: only-on-failure`; first diagnostic failure produced both artifacts | `frontend/playwright.config.ts`; `.cache/a4-playwright` output | PASS |

**Acceptance Criteria: 3/3 PASS.**

## 9. Regression Results

| Check | Result |
|---|---|
| Frontend unit/integration | PASS — 27 files, 249 tests |
| Frontend lint | PASS |
| Frontend build | PASS |
| Backend lint | PASS |
| Backend integration | PASS — 3 suites, 6 tests; design check PASS |
| W3-AC3 focused E2E | PASS — 4/4 twice |
| Existing Reader E2E | 5/8 PASS; 3 pre-existing failures recorded below |
| `git diff --check` | PASS |
| Remote CI / QC4 | NOT RUN — no remote CI result is claimed |

Existing Reader E2E failures are outside the new W3-AC3 implementation and were not masked or rewritten:

1. `reader.spec.ts` expects the stale heading “Catalog Search & Browse”; the current rendered heading is “Discover Your Next Book”.
2. `reader.spec.ts` uses a whitespace-sensitive `toContainText('Available: 0')`; the live accessible text is `Available:0` within the same summary.
3. The existing 390px dashboard assertion reports `scrollWidth=391`; this is a pre-existing responsive-layout issue.

## 10. Remaining Issues

| Issue | Classification | Impact | Evidence / owner |
|---|---|---|---|
| Three existing Reader E2E regression failures | Pre-existing/out of W3-AC3 scope | Existing Reader regression suite is 5/8; W3-AC3 focused acceptance remains 3/3 | `frontend/e2e/reader.spec.ts`; separate Reader UI/regression task owner |
| Remote CI result unavailable | Environment/status limitation | Cannot claim QC4 remote PASS | No CI run was requested or created |

No W3-AC3 API defect was found. No issue or PR was created.

## 11. Evidence Index

- Focused Run 1 and Run 2 console output: Playwright command in §6; each run reports 4 passed using the disposable `unilib_test` database.
- Failure diagnostics from the initial locator audit: local `.cache/a4-playwright` trace/screenshot output; no generated artifacts are proposed for commit.
- Live isolated database reset/seed: `frontend/e2e/start-api.mjs` output showing `unilib_test`, 2 migrations, and seeded counts.
- Backend integration: `npm.cmd --prefix backend run test:integration` output showing 3/3 suites and 6/6 tests.

## 12. Handoff Status

- **Technical handoff readiness:** Ready for review.
- **Acceptance Criteria:** 3/3 PASS.
- **Local verification:** Complete for W3-AC3.
- **Remote CI:** Not run.
- **Remaining blockers:** Existing Reader E2E failures and remote CI status are outside the focused W3-AC3 acceptance result.
- **PR link:** Pending — PR not created.
- **Reviewer:** Pending — reviewer not assigned.

## 13. Suggested Commit

Allowed W3-AC3 code/test files:

- `frontend/e2e/uc01-login.spec.ts`
- `frontend/e2e/uc10-reserve.spec.ts`

Handoff documentation to classify separately:

- `docs/reports/W3/W3-AC3.md`
- `docs/pa5/08-ai-usage-log.md`

Do not include `node_modules`, build output, or Playwright cache artifacts. No commit, push, merge, or PR was performed.

Suggested message:

```text
test(reader): automate UC-01 login and UC-10 reservation flows
```
