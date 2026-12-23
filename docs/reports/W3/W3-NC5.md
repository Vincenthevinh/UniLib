# Báo cáo bàn giao W3 — W3-NC5: Staff UI states & staging regression

## Metadata

- Task: W3-NC5 · CODE (test-only; supporting report in separate DOCS PR).
- Owner: Nguyễn Thanh Thảo Nguyên — T05, Staff/Admin Frontend.
- Planned: D7, 20/12/2026, 3h. Verification: 23/12/2026 (actual date).
- Baseline main: `6dcdc2b05798cf8dbd14c4cadb2108a198529d1c` (merge #180).
- Dependency: VC4 merged #176; configuration and seed/smoke tooling exist. Current deployment documentation switches to Vercel FE + Vercel BE + Supabase, retaining Render blueprint as legacy. GitHub commit statuses show both Vercel deployments successful for this SHA. Public authenticated smoke and release environment identity remain unverified.
- Proposed PRs: CODE `pa5-nc5-nguyen`; DOCS `pa5-nc5-nguyen-docs`; links pending (not opened by this task). Reviewer proposed: Ánh (UI), Vinh (release/staging).

## 1. Outcome / scope

**Local regression and staff state verification PASS; staging acceptance BLOCKED.** Existing application behavior was verified rather than rewritten. No P0/P1 Staff defect reproduced in covered tests; no production source, API contract, schema, dependency, lockfile, or CI configuration changed after freeze. Added eight focused regression cases at the service-boundary test level for TC-40 / NFR-08, distinct from real staging proof. No new API mismatch was observed during those tests; previously registered DEF-03 remains open, not silently closed. Reader-related DEF-05/06 and system-wide performance defects remain outside this scope.

Source basis: repository AGENTS, TREE, CONTRIBUTING, [W2 contract](../../api/contract-w2.md), [PA4 master TC](../../pa4/04a-tc-list.md), [PA3 screen specs](../../pa3/06-ui-screen-specs.md), [ND1 staff audit](../../design/figma-audit-staff.md). PA3 screen specs cover Reader screens; original PA2 PNGs exist for SCR-02/03/04/07/08/12; official SCR-10 image still absent. The previous staff audit is the design cross-reference; no new pixel-perfect Figma certification or visual redesign is asserted.

## 2. Staff state audit and regression coverage

| Screen and route | Loading / initial | Empty / idle | Error & recovery | Evidence |
|---|---|---|---|---|
| SCR-02 /admin/users | Shared SkeletonTable; create disabled while loading | No user accounts | ErrorBanner Retry resets query; role/status confirm/cancel retained | NC5 state lifecycle; AdminUsers.n5; NC2 transport |
| SCR-03 /librarian/catalog | Shared skeleton wrapper | No titles found | LoadError → shared ErrorBanner Retry; no false empty on error | NC5 lifecycle; CatalogInventory.n5; StaffFilters.nc1 |
| SCR-04 /librarian/copies | Title and inventory skeleton; register disabled until valid title/list | No titles, choose title, no registered copies | Separate title/list retries; register stays disabled during failure and pending | NC5 two tests; CatalogInventory.n5 |
| SCR-07 /librarian/borrow | Reader and checkout SkeletonDetail; duplicate submit guard | Enter UUID, incomplete summary; no fabricated active-loan count | Failed lookup clears card and gates checkout; explicit read retry; BR-01/04 from server | NC5 lookup retry; CirculationDesk; CheckoutErrors.n5; UC07 |
| SCR-08 /librarian/return | SkeletonDetail and busy form | Not entered; submit disabled | Unknown outcome displays network/verify message, retains barcode, no auto mutation replay | NC5 no replay; CirculationDesk; UC08 |
| SCR-10 /librarian/holds | Shared SkeletonTable | No Ready holds, no Pending reservations | ErrorBanner Retry; output is server-supplied FIFO, no UI mutation | NC5 lifecycle; n4Rules; UC08 |
| SCR-12 /librarian/overdue | Shared SkeletonTable | No overdue or no matching rows | ErrorBanner Retry; numeric sort and range filter retained | NC5 lifecycle; StaffFilters.nc1; n4Rules |

List views share loading/empty/error/retry behavior and semantic status/alert elements. Circulation forms intentionally use idle prompts and disabled buttons rather than empty list components; mutation retries are not automatic. Existing copy/librarian flows use the real transport in production; tests simulate failed service calls, not a live network outage. No production visual polish after freeze.

### Fixed FE regression coverage (staff scope)

| Prior FE change / risk | Regression evidence rerun | Result |
|---|---|---|
| NC1 #159 route wrappers, filters, copy totals and layout wiring | StaffRoutes.nc1 (8), StaffFilters.nc1 (4) | PASS |
| N5 #145 forms, duplicate errors, role/status confirmation and refresh | CatalogInventory.n5 (8), CheckoutErrors.n5 (5), AdminUsers.n5 (6) | PASS |
| NC2 #160 endpoint/payload, stale logout token, no production fallback | staff.nc2 (3), session tests, AdminUsers.n5 | PASS |
| Circulation pending double-submit, BR-01/04, invalid return, dueAt and FIFO | CirculationDesk (6), CheckoutErrors.n5 (5), baseline CI UC07/08 ×2 | PASS |
| N4 hold countdown and overdue numeric sort | n4Rules (17), StaffFilters.nc1 | PASS |
| Shared Modal focus trapping/restoration/Escape (AC4) | Modal.test (4), AdminUsers.n5 | PASS |
| NC5 error versus empty, read Retry and no auto-replay | StaffStates.nc5 (8) | PASS |

No new FE fix was needed; all in-scope previously identified staff risk/fix paths above have executed regression evidence. This is not an assertion that all Reader or system-level defects have been fixed.

## 3. Changed files (separate PRs)

| Path | Type |
|---|---|
| `frontend/src/pages/librarian/StaffStates.nc5.test.jsx` | New: eight Vitest/RTL scenarios; CODE PR only |
| `docs/reports/W3/W3-NC5.md` | Handoff + staging smoke checklist; DOCS PR only |
| `docs/pa5/08-ai-usage-log.md` | Append NC5 entry; DOCS PR only |

No existing test expectation was weakened. Test authoring initially encountered a duplicate-text locator on Hold Shelf (title also appears in a dropdown); scoped the assertion to the table. No production change. Initial root test attempt failed due to omitted OpenAPI/Postman files in the verification snapshot; restored exact tracked files from GitHub and reran successfully.

## 4. Verification evidence

Repository checkout reconstructed from GitHub at the exact baseline; verified 237 tracked code/config/API reference blob hashes against GitHub; reused compatible lockfile dependencies. The local verification runtime used Node v24.24.0 / npm 11.21.3, not the Node 22 release environment. No DB resets, staging mutations or real credentials used.

| Executed command | Actual result |
|---|---|
| `npm --prefix frontend test -- src/pages/librarian/StaffStates.nc5.test.jsx` | 8/8 PASS |
| `npm test` | Backend 403 passed, 31 skipped (3 DB integration suites; no local DB); frontend 262/262 passed, 29 files |
| `npm run lint` | Backend and frontend exit 0, no ESLint errors/warnings |
| `npm --prefix frontend run build` | PASS, exit 0 |
| `git diff --check` and code/doc patch apply checks | PASS on reconstructed clean baseline |

Existing npm config/React Router future flag and React act warnings may appear; not failed tests. No new CI run or deployment was triggered for NC5.

Baseline remote CI [51256422276](https://github.com/Vincenthevinh/UniLib/actions/runs/51256422276) is complete and green: [BE](https://github.com/Vincenthevinh/UniLib/actions/runs/51256422276/job/158327853325) 434/434 and separate PA4 DB 6/6; [FE](https://github.com/Vincenthevinh/UniLib/actions/runs/51256422276/job/158327852834) 254/254 (28 files, before NC5); [E2E](https://github.com/Vincenthevinh/UniLib/actions/runs/51256422276/job/158327853255) 16/16, including four UC07/08 scenarios twice against isolated DB:
- TC-23 eligible checkout due +14 days ×2.
- TC-05 BR-01 three active loans / BR-04 overdue denial ×2.
- TC-26 return without queue → Available ×2.
- TC-27 return with queue → Reserved first FIFO Reader ×2.

Baseline CI is not staging acceptance and does not include the new eight tests. It is newer than ND2's historical CI snapshot; ND2 figures are not rewritten in this task.

## 5. Staging smoke checklist (operator/manual on exact release SHA)

### Preconditions (all required; do not modify live data without authorization)

- [ ] Record target frontend URL and backend base URL from the Vercel deployment dashboard, and verify **both source commits match the release SHA**. Current GitHub status target links: [FE](https://vercel.com/vincent-68f2/unilib-frontend/422wQ5JRJbPDwaiSRsqNJWAk2fVF) and [BE](https://vercel.com/vincent-68f2/unilib-backend/9UAnRePjwTmu5rwQwNKxv2rPosuw).
- [ ] Browser can access target (deployment protection authorized if necessary), `VITE_USE_MOCK=false`, correct `VITE_API_BASE_URL` and exact HTTPS CORS origin.
- [ ] Dedicated synthetic Librarian/Admin/Reader test accounts available; use separate isolated browser contexts. Do not use real accounts or include credentials/tokens/PII in evidence. Operator provides safe test titles/copies/readers and permission to mutate only those fixtures for write rows. Never run reset/seed against shared production data.
- [ ] Confirm backend health and read-only role smoke using existing VC4 command from root (set variables privately in terminal; never paste real password into docs or PR):

```powershell
$env:STAGING_BASE_URL = Read-Host "Approved backend HTTPS base URL"
$env:CORS_ORIGIN = Read-Host "Approved frontend HTTPS origin"
$secure = Read-Host "Teaching test password" -AsSecureString
$env:TEACHING_STAFF_PASSWORD = [System.Net.NetworkCredential]::new("", $secure).Password
try { npm --prefix backend run smoke:staging } finally {
  Remove-Item Env:TEACHING_STAFF_PASSWORD, Env:STAGING_BASE_URL, Env:CORS_ORIGIN -ErrorAction SilentlyContinue
  Remove-Variable secure -ErrorAction SilentlyContinue
}
```

| ID | Role / operation | Expected and evidence to capture (redacted) | Result at ND2/NC5 baseline |
|---|---|---|---|
| S0 | Both: login, reload, sign-out and browser Back; check forbidden other-role page | Correct landing/role, API auth/me, no stale token or unauthorized access | BLOCKED |
| S1 | Admin SCR-02 users: list/filter/page, empty search; open role/status confirm and Cancel; if authorized, use disposable account for role/status change then restore | correct table, empty vs error; cancellation makes no write, approved mutation persists after reload; never disable own/only Admin | BLOCKED |
| S2 | Librarian SCR-03 catalog: search, pagination, empty filter; approved synthetic title create/edit only | actual network GET and correct result; valid write persists, duplicate ISBN rejected; do not delete shared titles | BLOCKED |
| S3 | Librarian SCR-04 copies: select title, inspect list/status/counters, empty search; approved disposable copy register/edit | actual GET, counters consistent; BR-09 guard preserved and no edit of circulating state | BLOCKED |
| S4 | Librarian SCR-07 checkout eligible fixture, then inspect due date/next view; use controlled ineligible fixtures for BR-01/04 | server-confirmed dueAt +14d; denial causes no loan mutation; no repeated submit | BLOCKED |
| S5 | Librarian SCR-08 return S4 copy with no queue; separately return authorized FIFO fixture | Available without hold; Reserved / Ready first queue member when queued; verify SCR-10; use test data only | BLOCKED |
| S6 | Librarian SCR-10 Ready/Pending hold lists and countdown, refresh | server order/expiry, empty messages; no client state mutation | BLOCKED |
| S7 | Librarian SCR-12 overdue list, sort and filters, empty search | numeric days-late order, consistent counts, no personal data saved | BLOCKED |
| S8 | NFR-08 safe browser-local network interruption (DevTools Offline or block requests in own context) on a **read** screen; restore online and Retry | error instead of empty/mock data, Retry fetches HTTP 200 and UI recovers; no shared backend shutdown; never auto-repeat a checkout/return with unknown outcome | BLOCKED |

For each row attach timestamp, release SHA, role, actual result, relevant status/route, redacted screenshot or trace if fail; capture no token, secret or personal info. After mutations clean up only the operator-approved fixtures according to contract; no direct DB deletion. If a write response is uncertain, reconcile server ledger before retry. If test fixtures/authorization are unavailable, mark write subcase BLOCKED instead of creating real data.

### What was actually observed on staging

- GitHub commit status for baseline: FE deployment success, BE deployment success. This proves Vercel reported deployment completion, not that the application/API is healthy.
- Opening FE deployment details redirected to Vercel login. The [Vercel bot preview from PR #180](https://unilib-frontend-git-pa5-nd2-nguyen-vincent-68f2.vercel.app) also redirected to Vercel login/deployment protection. It is a branch preview, not an independently verified release alias. No public release URLs or authenticated test session were established; do not claim any S0–S8 row ran.
- VC4 staging smoke script was inspected, not executed on a public host; exact target URL and private test access still needed. No live API defect can be inferred merely from deployment protection.

## 6. Acceptance criteria / disposition

| Criterion | Status | Explanation |
|---|---|---|
| Staff loading/empty/error states consistent and regression coverage | PASS (local) | Seven screens covered; 8 new focused tests; no P0/P1 production fix warranted |
| Each in-scope previously fixed FE defect/risk has regression evidence | PASS (local) | Existing suites plus new TC-40/NFR-08 cases, all rerun; no new FE fix |
| Staff staging flows pass on release SHA | **BLOCKED** | Deployment protected; actual public release URL and authorized seeded accounts not established |

**Overall W3-NC5 PARTIAL: implementation/test deliverables ready for review; staging acceptance not yet proven.** Stop changes after local pass. Complete checklist when operator supplies the exact release URLs and an authorized test context. No merge, PR, deployment or human reviewer approval asserted.

## 7. AI usage & handoff

ChatGPT assisted repository inspection, test-only additions, CI log cross-check, checklist and technical report. Local command outputs verified; no release result fabricated. Shared AI log updated as DOCS-only entry. Vinh/Ánh review proposed, PR links pending.
