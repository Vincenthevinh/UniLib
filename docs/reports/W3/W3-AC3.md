# W3-AC3 — Playwright: UC-01 Login + UC-10 Reserve (2×2)

## 1. Task Information

- **Owner:** Vũ Thị Ánh
- **Task ID:** W3-AC3
- **Type:** CODE
- **Scope:** Frontend Reader SCR-01/05/06/09/11; UC-01 and UC-10.
- **Verification date:** 22/12/2026
- **Branch:** `main`
- **HEAD SHA at verification:** `ac0f4bc67fdcb024916a1de42ad3f7597062ff6b`
- **Dependencies:** W3-AC2 Reader live API integration and BR-06 behavior were present and used; disposable PostgreSQL test DB from `deployment/docker-compose.test.yml`.
- **References:** `docs/pa4/04a-tc-list.md`, `docs/api/contract-w2.md`, `docs/pa3/06-ui-screen-specs.md`, `docs/reports/W3/W3-AC2.md`.

## 2. Outcome

**PASS — local acceptance criteria verified.** The four requested scenarios passed twice consecutively from clean resets of the isolated `unilib_test` database. Remote GitHub Actions execution was not performed from this workspace and remains **PENDING**.

## 3. Requirement Traceability

| Scenario | UC | Test Case ID | Requirement | Spec File | Result | Evidence |
|---|---|---|---|---|---|---|
| Login main flow | UC-01 | TC-01 | AC-F01-01; FR-F01-01/02 | `frontend/e2e/uc01-login.spec.ts` | PASS | HTTP 200, JWT/user payload, Reader redirect, authenticated `/api/auth/me` |
| Login alternative flow | UC-01 | TC-02 | AC-F01-02; FR-F01-01 | `frontend/e2e/uc01-login.spec.ts` | PASS | HTTP 401 `UNAUTHENTICATED`, UI error, no session, no redirect |
| Reserve main flow | UC-10 | TC-30 | FR-F06-01/02/03; BR-05/06 | `frontend/e2e/uc10-reserve.spec.ts` | PASS | Real POST 201, Pending reservation, queue position, persisted `/api/reservations/me`, success UI |
| Reserve exception flow | UC-10 | TC-31 | FR-F06-01/02; BR-04/05/06 | `frontend/e2e/uc10-reserve.spec.ts` | PASS | Real POST 422 `RESERVATION_LIMIT`, unchanged count, disabled Reserve, BR-06 UI message |

## 4. Implementation Summary

- Added the two requested Playwright spec files with stable role/label locators and no mock API or fixed waits.
- Added a shared disposable-DB reset helper. Each spec test resets and seeds `unilib_test`; the backend/frontend are still exercised through real HTTP requests.
- TC-31 prepares zero-availability titles through real librarian checkout API calls, creates two real Reader6 reservations, and checks the third-reservation rejection through both API and UI.
- Reused the existing Playwright failure configuration: `trace: 'retain-on-failure'` and `screenshot: 'only-on-failure'`.
- Added a QC4 GitHub Actions job that installs all lockfile dependencies, installs Chromium, starts the disposable Compose DB, runs the Reader E2E specs, and always stops the DB.

## 5. Files Changed

| File | Added/Modified | Category | Purpose | Verification |
|---|---|---|---|---|
| `frontend/e2e/test-db.mjs` | Added | CODE/TEST | Validates and resets only the loopback tmpfs `unilib_test` database | Used before every E2E test in both runs |
| `frontend/e2e/start-api.mjs` | Modified | CODE/TEST | Reuses the safe DB helper during Playwright backend startup | E2E web server started successfully in both runs |
| `frontend/e2e/uc01-login.spec.ts` | Added | CODE/TEST | TC-01 and TC-02 | 2/2 PASS in Run 1 and Run 2 |
| `frontend/e2e/uc10-reserve.spec.ts` | Added | CODE/TEST | TC-30 and TC-31 | 2/2 PASS in Run 1 and Run 2 |
| `.github/workflows/ci.yml` | Modified | CONFIG/QC4 | Adds the Reader Playwright CI job | YAML/content inspected locally; remote CI pending |
| `docs/reports/W3/W3-AC3.md` | Added | DOCS/HANDOFF | W3-AC3 evidence and reviewer handoff | Based on actual local outputs |
| `docs/pa5/08-ai-usage-log.md` | Modified | DOCS/AI LOG | Records Codex assistance for W3-AC3 | Entry records actual verification and limitations |

## 6. Deterministic Fixture

- Target database was verified as `unilib_test` on `127.0.0.1:55433` and backed by the disposable tmpfs Compose service.
- Every test invokes Prisma reset plus the repository seed before browser actions. The seed used the environment-provided synthetic `A4_SEED_PASSWORD`.
- UC-01 uses seeded active Reader6 and invalid password input.
- UC-10 main uses seeded Database Systems (`Available = 0`); existing seeded queue data is observed through the real API.
- UC-10 exception uses real checkout API calls to make Clean Code and Operating Systems unavailable, then creates exactly two Reader6 pending reservations before testing BR-06.
- Tests run with one Playwright worker, and no test depends on another test's state.

## 7. Commands Executed

| Command | Purpose | Actual Result | Exit Code |
|---|---|---|---:|
| `npm.cmd ci` (root/backend/frontend) | Install lockfile dependencies | Completed; Prisma client generated | 0 |
| `docker compose -p unilib-a4 -f deployment/docker-compose.test.yml up -d --wait` | Start disposable DB | Healthy | 0 |
| `npm.cmd run lint` in `frontend` | Frontend lint | PASS | 0 |
| `npm.cmd run build` in `frontend` | Production build | PASS | 0 |
| `npm.cmd run lint` in `backend` | Backend lint regression | PASS | 0 |
| `npm.cmd test` in `frontend` | Frontend regression | 27 suites / 249 tests PASS | 0 |
| `npm.cmd run test:e2e -- frontend/e2e/uc01-login.spec.ts frontend/e2e/uc10-reserve.spec.ts` | W3-AC3 Run 1 | 4 passed, 36.4s | 0 |
| Same Playwright command | W3-AC3 Run 2 | 4 passed, 32.9s | 0 |
| `git diff --check` | Whitespace audit | PASS | 0 |

## 8. E2E Verification Results

| Scenario | Run 1 | Run 2 | UI Assertion | Data Assertion | Result |
|---|---|---|---|---|---|
| TC-01 / UC-01 main | PASS | PASS | Reader catalog route and heading visible | JWT and authenticated `/api/auth/me` identity | PASS |
| TC-02 / UC-01 alternative | PASS | PASS | Error alert and login route remain visible | 401 `UNAUTHENTICATED`; session absent | PASS |
| TC-30 / UC-10 main | PASS | PASS | Available 0, enabled Reserve, success status | 201 Pending reservation and queue position persisted | PASS |
| TC-31 / UC-10 exception | PASS | PASS | Reserve disabled with BR-06 note | 422 `RESERVATION_LIMIT`; reservation count unchanged | PASS |

**Summary:** Run 1 = 4/4 PASS; Run 2 = 4/4 PASS; total = 8/8 PASS; FAIL = 0; SKIP = 0; flaky = 0; retries = 0. Both runs reset the disposable DB before each test.

## 9. Acceptance Criteria

| Acceptance Criteria | Evidence | Status |
|---|---|---|
| Four scenarios pass twice consecutively from clean DB | Playwright Run 1 and Run 2 above | PASS |
| UI and business data are asserted | Route/role/error/button assertions plus live API persistence/count assertions | PASS |
| Trace and screenshot are collected on failure | Existing `frontend/playwright.config.ts` failure settings; first exploratory failures produced both artifacts | PASS |
| Deterministic fixture resets for every test | `frontend/e2e/test-db.mjs` called in both spec `beforeEach` hooks | PASS |
| E2E integrated into QC4 | `.github/workflows/ci.yml` `e2e-reader` job | VERIFIED LOCALLY / REMOTE PENDING |

## 10. CI Verification — QC4

- **Workflow:** `.github/workflows/ci.yml`
- **Job:** `e2e-reader (Playwright UC-01/UC-10)`
- **Command:** `npm run test:e2e -- --grep 'TC-(01|02|30|31)'`
- **Database:** disposable `deployment/docker-compose.test.yml` service; the test helper requires loopback port `55433`, database `unilib_test`, and tmpfs storage.
- **Artifacts:** Playwright retains trace and screenshot on failure through existing config. No remote Actions run was available; remote status is **PENDING**, not claimed PASS.

## 11. Regression Results

- Frontend Vitest: **27 suites / 249 tests PASS**.
- Frontend lint: **PASS**.
- Frontend production build: **PASS**.
- Backend lint: **PASS**.
- W3-AC3 Playwright: **8/8 PASS across two clean runs**.
- `git diff --check`: **PASS**.
- Existing `frontend/e2e/reader.spec.ts` was not run as part of the focused W3-AC3 command; no result is claimed for that broader regression.

## 12. Defects / Blockers / Known Limitations

- No application or API defect was found in the four scenarios.
- Remote GitHub Actions execution and peer review are pending because no push/PR was authorized.
- The focused run did not execute the pre-existing `reader.spec.ts` suite; this is a verification limitation, not a test failure.

## 13. Handoff Instructions

1. Start the disposable DB: `docker compose -p unilib-a4 -f deployment/docker-compose.test.yml up -d --wait`.
2. Install root, backend, and frontend dependencies from their lockfiles.
3. Set a synthetic test-only `A4_SEED_PASSWORD` environment variable.
4. Run: `npm.cmd run test:e2e -- frontend/e2e/uc01-login.spec.ts frontend/e2e/uc10-reserve.spec.ts`.
5. Review the four scenario results and any failure trace/screenshot under `frontend/.cache/a4-playwright/`.

## 14. PR & Reviewer

- **Commit:** NOT COMMITTED.
- **PR:** PENDING; no PR was created.
- **Reviewer:** PENDING assignment.
- **Remote CI:** PENDING.
- **Merge:** NOT MERGED.

## 15. Final Handoff Decision

- **Technical implementation complete:** Yes, locally verified.
- **Acceptance Criteria complete:** Yes, 5/5 local criteria; QC4 remote execution remains pending.
- **Ready for technical handoff:** Yes.
- **Ready for commit:** Yes, subject to human review.
- **Ready for PR:** Yes, after review/approval.
- **Ready for merge:** No claim; requires reviewer approval and remote CI.

## 16. Final Pre-Commit Audit — 23/12/2026

This section records the final audit result. No existing PASS scenario or expected output was rewritten.

### Regression `frontend/e2e/reader.spec.ts`

Command: `A4_SEED_PASSWORD=<synthetic>; docker compose -p unilib-a4 -f deployment/docker-compose.test.yml up -d --wait; npm run test:e2e -- frontend/e2e/reader.spec.ts; docker compose -p unilib-a4 -f deployment/docker-compose.test.yml down`.

Actual result: **5/8 PASS, 3/8 FAIL, exit code 1**. The disposable DB was used and stopped afterward. Failures:

1. `login reader6`: expected heading `/Catalog Search & Browse/` was not found after the route assertion.
2. `search → reserve → personal FIFO position`: expected `Available: 0`, actual accessible text was `Available:0`.
3. `renew eligible loan in the same document`: at viewport width 390, `scrollWidth` was 391.

These are regression findings in the pre-existing broad suite and are not modified in W3-AC3. The failure output created screenshot, trace and error-context artifacts under `frontend/.cache/a4-playwright/` for each failed test.

### Trace and screenshot verification

**VERIFIED.** Configuration is in `frontend/playwright.config.ts`: `outputDir: '.cache/a4-playwright'`, `trace: 'retain-on-failure'`, and `screenshot: 'only-on-failure'`. Playwright writes per-test artifacts under `frontend/.cache/a4-playwright/<test-name>/`; the observed files included `test-failed-1.png`, `trace.zip`, and `error-context.md`. QC4 now uploads this directory with `actions/upload-artifact@v4` when the job fails.

### QC4 and test database audit

**QC4 configuration: VERIFIED locally / remote execution PENDING.** The `e2e-reader` job runs `npm run test:e2e -- --grep 'TC-(01|02|30|31)'`, which selects UC-01 TC-01/TC-02 and UC-10 TC-30/TC-31. The job installs lockfile dependencies and Chromium, starts `deployment/docker-compose.test.yml`, and each spec `beforeEach` performs Prisma reset followed by the repository seed. A failing test propagates failure because no `continue-on-error` is configured. The new failure-artifact upload runs under `if: failure()`, and DB shutdown remains `if: always()`.

`frontend/e2e/test-db.mjs` was verified to target only `127.0.0.1:55433/unilib_test`, validate the disposable Compose service and tmpfs, require the current database to be `unilib_test`, and set `NODE_ENV=test`. It rejects other database URLs through `validateTestDatabaseUrl`. Playwright is configured with one worker and reset calls are synchronous, so no concurrent reset race was observed or configured.

The audit started and stopped only the `unilib-a4-test-db-1` disposable service. The pre-existing `unilib-db-1` development service remained separate and running; no development or production database reset command was issued.

### Scope and content audit

`git status`/`git diff` identify only these W3-AC3 changes:

**CODE / TEST:** `frontend/e2e/start-api.mjs`, `frontend/e2e/test-db.mjs`, `frontend/e2e/uc01-login.spec.ts`, `frontend/e2e/uc10-reserve.spec.ts`.

**CONFIG:** `.github/workflows/ci.yml`, including QC4 failure-artifact upload.

**DOCS:** `docs/reports/W3/W3-AC3.md`, `docs/pa5/08-ai-usage-log.md`.

No W3-AC1 or W3-AC2 source/test files are in this diff. The content scan found no real secret, PII, generated artifact, credential, `node_modules`, coverage output, or private `.env` file in the allowed commit set. The passwords referenced by E2E are synthetic environment values or repository test fixtures, not real credentials.

### Final audit decision

- **Acceptance Criteria (four W3-AC3 scenarios twice): PASS.** Existing evidence remains 8/8 PASS; this audit did not alter those tests.
- **Reader E2E regression: FAIL.** 5/8 PASS and 3/8 FAIL.
- **Trace/screenshot: VERIFIED.**
- **QC4 configuration: VERIFIED locally.** Remote CI is **PENDING**.
- **Ready for technical handoff: YES**, with the three reader regression findings explicitly handed off.
- **Ready for commit: NO** until the owner reviews the regression findings and confirms whether the pre-existing suite failures are in scope; no commit was made.
- **Ready for PR: NO** until commit readiness and review are resolved; no PR was created.
- **Remote CI: PENDING**.
- **Remaining blockers:** three failures in the existing `reader.spec.ts` regression; remote CI and human technical review have not run.

### Proposed commit message

`test(w3-ac3): add Reader Playwright coverage and QC4 failure artifacts`

### Audit rerun after QC4 configuration change

Because `.github/workflows/ci.yml` changed the E2E failure-artifact behavior, the four W3-AC3 scenarios were rerun twice consecutively from the clean disposable DB:

- Run 3: `4 passed` in 33.6s, exit code 0.
- Run 4: `4 passed` in 31.4s, exit code 0.

Both runs showed Prisma reset and seed against `unilib_test` at `127.0.0.1:55433`; no retries or skips occurred. `git diff --check` passed after the audit update. The allowed commit paths are exactly:

- **CODE/TEST:** `frontend/e2e/start-api.mjs`, `frontend/e2e/test-db.mjs`, `frontend/e2e/uc01-login.spec.ts`, `frontend/e2e/uc10-reserve.spec.ts`.
- **CONFIG:** `.github/workflows/ci.yml`.
- **DOCS:** `docs/reports/W3/W3-AC3.md`, `docs/pa5/08-ai-usage-log.md`.

## 17. Final Regression Resolution — 23/12/2026

This section supersedes the earlier pre-commit decision in section 16 after the
baseline verification and required reruns below.

The existing `frontend/e2e/reader.spec.ts` was rerun against the disposable
`unilib_test` database after the W3-AC3 audit. Actual result: **5/8 PASS, 3/8
FAIL**, exit code 1. Each failure produced the configured screenshot, trace and
error-context artifacts.

### Safe baseline verification

A detached worktree at HEAD `ac0f4bc67fdcb024916a1de42ad3f7597062ff6b` was
created and removed after inspection. `frontend/src`,
`frontend/e2e/reader.spec.ts`, and `backend/prisma/seed.js` were byte-for-byte
unchanged between that baseline and the current working tree. This proves that
the three failures are not introduced by the W3-AC3 changes. No reset, stash,
checkout, production database operation, or shared-demo reset was used.

### Regression resolution

| Failure | Root Cause | Baseline Result | Task Ownership | Resolution | Retest Result |
|---|---|---|---|---|---|
| Reader6 heading expected `Catalog Search & Browse` | `Catalog.jsx` renders `Discover Your Next Book`; SCR-05/Figma also show that heading. The assertion is stale. | Fails at baseline HEAD | Outdated assertion; test owner | No application change. Keep the official UI heading; update the legacy assertion in a separate regression-test maintenance change with owner approval. | Reproduced: 1/1 fail in `reader.spec.ts` |
| Expected `Available: 0`, DOM `Available:0` | SCR-06 renders the label and value in separate elements. Playwright accessible text concatenates them without an inserted space; the numeric value is correct (`0`). | Fails at baseline HEAD | Outdated assertion; test owner | No fixture or UI change. Use a scoped label/value assertion in a separate test-maintenance change; do not alter expected business data. | Reproduced: 1/1 fail in `reader.spec.ts` |
| Mobile `scrollWidth` 391 > 390 | Existing dashboard summary layout permits the `Active Reservations` text to overflow the narrow card at 390px. The failure is reproducible on the baseline source and is unrelated to W3-AC3 files. | Fails at baseline HEAD | Pre-existing frontend defect; W3-AC1/W3-AC2/UI owner | Not fixed in W3-AC3. Do not increase the viewport or relax the assertion; assign to the Reader responsive-layout owner for a scoped fix and mobile retest. | Reproduced: 1/1 fail in `reader.spec.ts` |

No fixture/seed defect, W3-AC3 regression, W3-AC1/W3-AC2 defect, or
environment issue was identified. The deterministic seed returned the expected
`Database Systems` state (`Total 3`, `Available 0`, `Borrowed 3`) during the
run.

### Required verification rerun

| Check | Actual result |
|---|---|
| UC-01 + UC-10 Run 1, clean DB per test | **4/4 PASS**, 34.6s, exit 0 |
| UC-01 + UC-10 Run 2, clean DB per test | **4/4 PASS**, 35.3s, exit 0 |
| Frontend Vitest | **27 suites / 249 tests PASS**, exit 0 |
| Frontend lint | **PASS**, exit 0 |
| Frontend build | **PASS**, exit 0 |
| Backend lint | **PASS**, exit 0 |
| `git diff --check` | **PASS** |
| `frontend/e2e/reader.spec.ts` | **5/8 PASS, 3/8 FAIL**, exit 1; baseline-owned failures above |

### Final pre-commit audit after resolution

**Acceptance Criteria:** PASS for W3-AC3 (UC-01 and UC-10 are 8/8 across two
clean runs; frontend 249/249; trace/screenshot, QC4 configuration and database
safety verified locally).

- W3-AC3-caused failures: **0**.
- Baseline failures: **3**.
- Failures fixed in this resolution: **0**; all three are explicitly handed off
  as outdated-test or pre-existing-frontend ownership items.
- Remaining blockers: owner review of the three baseline findings, peer review,
  and remote CI. The broad legacy reader suite remains 5/8 until its owners
  resolve the two stale assertions and the mobile layout defect.
- Ready for technical handoff: **YES**, with the baseline evidence above.
- Ready for commit: **YES** for the W3-AC3 permitted file set; the three
  baseline findings require separate owner follow-up and no commit was made.
- Ready for PR: **YES** for the W3-AC3 scope after normal human review; no PR was
  created.
- Remote CI: **PENDING**; it was not run from this workspace.

**Files permitted for a W3-AC3 commit (no other files):**

- **CODE/TEST:** `frontend/e2e/start-api.mjs`, `frontend/e2e/test-db.mjs`,
  `frontend/e2e/uc01-login.spec.ts`, `frontend/e2e/uc10-reserve.spec.ts`.
- **CONFIG:** `.github/workflows/ci.yml`.
- **DOCS:** `docs/reports/W3/W3-AC3.md`, `docs/pa5/08-ai-usage-log.md`.

No `frontend/src`, `backend/prisma`, historical phase copy, generated artifact,
private environment file, or task-other file is permitted in the commit.

**Proposed commit message:**
`test(w3-ac3): add Reader Playwright coverage and QC4 failure artifacts`
