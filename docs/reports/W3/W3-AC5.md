# W3-AC5 — FINAL INDEPENDENT ACCEPTANCE AUDIT

## 1. Task information

- **Task ID:** W3-AC5
- **Audit date:** 23/12/2026
- **Scope:** Reader SCR-01, SCR-05, SCR-06, SCR-09, SCR-11; UC-01 login; UC-10 reservation; Catalog, BookDetail, Dashboard, ReserveModal, loading/error states and Reader navigation.
- **Worktree branch:** `pa5-ac5-anh`
- **Local HEAD:** `4429783d0fcacc62b1b6e03808b9e2a7d4db86ce` (repository context only, not deployment SHA).

## 2. Outcome

**PARTIAL — 1/2 acceptance criteria PASS.**

VC4 is confirmed by the deployment owner and the supplied Vercel URL is accessible. The frontend reaches a live backend/database health endpoint. AC-01 passes from the existing regression evidence and defect-to-test audit. AC-02 remains blocked because no verifiable release SHA is exposed and the permitted synthetic Reader account was rejected by staging (`401`); no Reader write operation was attempted.

## 2A. Requirement interpretation and scope guard

- The PA5 template requires a repository link/release tag in **Implementation > Source Code and Structure**, and a release version/tag in **Deployment > Release and User Guide**. These are evidence fields; they do not require creating a new Git commit, pushing a branch, opening a PR, or deploying from this task.
- The repository copy of the official PA5 template does not contain a W3-AC5 section or a numbered `§3.4`; the W3-AC5 acceptance wording used here is the existing task/handoff requirement. No repository document or deployment metadata provides an authorized change removing the release-SHA verification from AC-02.
- Therefore this audit distinguishes **creating a commit** (not required and not done) from **identifying the SHA of the release under test** (still required to claim AC-02 if the smoke criterion says “at a verified release SHA”). Vinh's current statement that a new commit SHA is unnecessary is recorded as an owner update, but is not evidence that the existing verified-release-SHA criterion has been formally removed.

## 3. VC4 deployment confirmation

| Check | Result | Evidence |
|---|---|---|
| Owner confirmation | **CONFIRMED BY OWNER** | Vinh supplied the official Vercel URL and requested its use for the demo video. |
| Official frontend URL | **ACCESSIBLE** | `https://unilib-frontend-ten.vercel.app/`; browser loaded `/login` and rendered the UniLib sign-in form. |
| Permitted staging environment | **YES** | Owner-designated Vercel deployment; no Render dependency was used. |
| Frontend connectivity | **PASS** | Browser footer showed `API: ok` and `Database: up`; frontend network log called `https://unilib-backend.vercel.app/api/health`. |
| Backend connectivity | **PASS** | Direct browser request to `https://unilib-backend.vercel.app/api/health` returned HTTP 200 and `{"status":"ok","db":"up"}`. |
| Deployment metadata | **NOT VERIFIED** | Live frontend response returned HTTP 200 with `server: Vercel`, `x-vercel-cache: HIT`, an `etag`, and an `x-vercel-id` request identifier only; none identifies the deployed Git commit. |
| Release SHA | **NOT AVAILABLE / NOT VERIFIED** | GitHub Deployments API returned an empty list. `c26c7aa03c61734c83752be840b1dacd4bb87095` is a repository commit titled “Deploy backend and frontend Vercel”, but no evidence binds it to the deployment currently serving the URL; it is not reported as the release SHA. |

## 4. Staging smoke evidence

### Automated/browser smoke completed

| Check | Result | Evidence |
|---|---|---|
| Public URL / login shell | **PASS** | `/login` loaded with UniLib branding, sign-in controls and no application crash. |
| Backend health and DB status | **PASS** | `GET /api/health` returned `status=ok`, `db=up`. |
| Real API path, not mock fallback | **PASS** | Frontend resource log showed the live backend URL; the login request reached `https://unilib-backend.vercel.app/api/auth/login`. |
| Permitted Reader login | **BLOCKED** | Repository-documented synthetic `reader6` credential was rejected with HTTP 401. No other credential was guessed or used. |
| Catalog / BookDetail / Dashboard / ReserveModal / Reader navigation | **NOT RUN** | Requires a staging Reader session. |
| UC-10 reservation write | **NOT RUN** | Not submitted against shared staging data after login failed; no destructive or fabricated evidence. |

The repository identifies `reader1..6` as demo-seed Readers and separately documents `lecturer_reader` as the teaching-staff staging account name whose password must come from an environment secret. These are repository candidates, not proof of staging provisioning. `reader6` was rejected with HTTP 401 and must not be retried until its staging existence is confirmed. No other account was guessed or tried. A staging-specific, owner-approved Reader account or explicit confirmation that the deployed seed is available is required.

### Manual owner checklist required for AC-02

An owner/authorized tester should run this checklist with a permitted staging Reader account, record the exact timestamp and deployment release SHA, and preserve screenshots or Playwright output:

1. Login and confirm redirect to `/reader/catalog` (UC-01); verify Reader role and authenticated `/api/auth/me`.
2. Open Catalog; verify title list, search/filter, empty/error/retry and loading states.
3. Open BookDetail; verify copy counters, availability and Reserve enabled/disabled state.
4. Open ReserveModal; verify accessible dialog, Escape/close/focus restoration and validation. Submit UC-10 only if the owner authorizes a disposable staging record, then verify success/error and queue position.
5. Open Dashboard; verify loans/reservations, loading/empty/error/retry and navigation back to Catalog/detail.
6. Logout and confirm the Reader session is cleared.

## 5. AC-01 defect–regression traceability

The audit used W3-AD1, W3-AC1 through W3-AC4 handoffs and Git history (`dddfaaf`, `e760936`, `a2e12c6`, `59e424d`, `bd8b313`). No canonical defect-ID inventory exists; the matrix maps every fixed Reader behavior area evidenced by those handoffs/commits to the current regression suite without inventing IDs.

| Source / fixed defect area | Regression evidence | Result | Coverage |
|---|---|---:|---|
| W3-AD1 / W3-AC1 Reader route and navigation behavior | `frontend/src/pages/reader/Catalog.test.jsx`, `BookDetail.test.jsx`, `Dashboard.test.jsx` | PASS | Covered |
| W3-AC1 Catalog search/filter/sort, URL restoration, debounce/abort, empty/error/retry and availability | `Catalog.test.jsx` — 7 behavior tests | PASS | Covered |
| W3-AC1 BookDetail counters, shelf locations and availability-dependent Reserve control | `BookDetail.test.jsx` — 5 behavior tests | PASS | Covered |
| W3-AC4 modal open/close, Escape, focus restoration and accessible dialog | `BookDetail.test.jsx`; `frontend/src/components/Modal.test.jsx` | PASS | Covered |
| W3-AC1/W3-AC4 Dashboard data, due dates, reservation positions, renew/cancel, loading/error/empty/retry and disabled reasons | `Dashboard.test.jsx` — 24 behavior tests | PASS | Covered |
| W3-AC4 ReserveModal confirmation, cancel, success/error, restrictions, missing identifier, duplicate-submit prevention and loading | `frontend/src/components/ReserveModal.test.jsx` — 8 behavior tests | PASS | Covered |
| W3-AC2 Reader API integration and W3-AC3 UC-01/UC-10 contract assertions | W3-AC2 handoff; W3-AC3 Playwright specs and accepted local/CI evidence | PASS | Covered by component/API/E2E evidence |

The four in-scope Vitest suites were re-run against the current source during this audit: **4 suites / 44 tests PASS** (Catalog 7, BookDetail 5, Dashboard 24, ReserveModal 8). Existing verification recorded in prior handoffs also reports the full frontend suite **28 suites / 254 tests PASS**, plus frontend coverage, lint and build **PASS**. No missing in-scope fixed behavior was found, so no additional test was added in W3-AC5.

**AC-01: PASS.** All fixed in-scope Reader behavior areas identified from the available handoffs and Git history have passing regression evidence. The absence of a canonical defect-ID inventory is a documentation limitation, not a blocker.

## 6. Reader coverage breakdown

The reported **89.91% statements / 89.91% lines / 79.32% branches / 77.87% functions** is the **whole frontend** total from `frontend/coverage/coverage-summary.json`, not Reader-only coverage. The same artifact provides this Reader breakdown:

| Source area | Statements / Lines | Branches | Functions |
|---|---:|---:|---:|
| `Catalog.jsx` | 94.39% | 85.26% | 83.33% |
| `BookDetail.jsx` | 97.67% | 54.54% | 92.85% |
| `ReaderDashboard.jsx` (Dashboard) | 99.09% | 81.86% | 93.54% |
| `ReserveModal.jsx` | 86.13% | 77.77% | 100% |
| **Aggregate of these four files** | **95.33%** | **76.46%** | **91.53%** |

The aggregate is weighted from the artifact counts (633/664 lines/statements, 315/412 branches, 54/59 functions). It is a breakdown of the requested Reader components, not a new threshold or a claim of 100% coverage.

| Area | Automated regression | Staging browser smoke | Status |
|---|---|---|---|
| SCR-01/05/06/09/11 Catalog and BookDetail | PASS in existing Vitest suites | Blocked by staging login | Partial overall |
| UC-01 Login | PASS in existing Playwright/component evidence; live login returned 401 for available synthetic account | Blocked | Partial overall |
| UC-10 Reservation | PASS in existing Playwright/component evidence | Not submitted on shared staging | Partial overall |
| Dashboard | PASS in existing Vitest/Playwright evidence | Blocked by staging login | Partial overall |
| ReserveModal | PASS in existing Vitest evidence | Blocked by staging login | Partial overall |
| Loading/error/retry states | PASS in existing component evidence | Live disconnect test not run on shared staging | Partial overall |
| Reader navigation | PASS in existing component/E2E evidence | Blocked by staging login | Partial overall |

## 7. Acceptance criteria

| AC | Requirement | Status | Reason |
|---|---|---|---|
| AC-01 | Every fixed in-scope frontend defect has a suitable passing regression test | **PASS** | Traceability matrix above; targeted 44/44 and full 254/254 evidence passes. |
| AC-02 | Reader staging flow passes at a verified deployment release SHA | **BLOCKED** | Vercel is reachable and backend health is up, but no release SHA is verifiable and no authorized staging Reader account is confirmed; the only attempted repository demo account returned 401, so Reader smoke cannot be honestly completed. |

## 7A. Final acceptance matrix

| Requirement | Actual result | Evidence | Status | Remaining action |
|---|---|---|---|---|
| Deliverable 1: regression test for each fixed FE defect | Traceability covers Catalog, BookDetail, Dashboard, ReserveModal, modal behavior, loading/error/retry and Reader navigation; current focused run 44/44 PASS | §5 and four current Vitest suites | **PASS** | None within AC5 scope |
| Deliverable 2: FE Reader coverage report | Whole FE totals are 89.91 / 89.91 / 79.32 / 77.87; Reader four-file breakdown is recorded in §6 | `frontend/coverage/coverage-summary.json` | **PASS** | None; no threshold was added |
| Deliverable 3: staging smoke checklist | Checklist is documented with login, Catalog, BookDetail, ReserveModal, Dashboard, logout and optional UC-10 steps; execution result is tracked separately under AC-02 | §4 manual checklist | **PASS** | Owner executes it with authorized Reader access |
| AC-01 | Every fixed in-scope FE defect has passing regression evidence | §5; 4 suites / 44 tests PASS | **PASS** | None |
| AC-02 | Reader staging flow passes at release SHA | Vercel and backend health pass; Reader login returned 401; release SHA is unbound | **BLOCKED** | Verify deployed SHA, obtain authorized Reader account, run checklist |
| Verify/Test: `npm run test -- --coverage` | Frontend coverage artifact exists and matches reported totals, but this exact root command was not re-run in the audit because source/test code was unchanged | Coverage artifact and prior frontend coverage evidence | **NOT VERIFIED** | Re-run the exact root command only if the owner requires fresh command-level evidence |
| Verify/Test: manual Vercel smoke | Login shell and health pass; Reader flow not completed | Shared Vercel page and §4 | **BLOCKED** | Complete authenticated Reader smoke |
| VC4 dependency | Owner-designated Vercel frontend and live backend/DB health are reachable; old Render plan is not used for this audit | §3 and owner URL | **PASS** | None for environment availability |
| Handoff/report requirements | W3-AC5 handoff and AI log are updated; no code or deployment mutation was made | This report and `docs/pa5/08-ai-usage-log.md` | **PASS** | Owner-dependent evidence remains open |
| Unnecessary blockers | No commit, push, PR, peer review, remote CI, redeploy, 100% threshold or new test is required by W3-AC5 and none is treated as an AC blocker | Scope guard and Git status | **PASS** | None |

## 8. Remaining blockers and handoff readiness

- Provide an owner-approved staging Reader account/seed confirmation. Repository demo accounts are not sufficient evidence of staging provisioning; `reader6` remains unconfirmed after HTTP 401.
- Provide deployment metadata or CI/CD evidence containing the release SHA currently serving the Vercel URL.
- Owner/authorized tester must complete the manual Reader checklist above, including the owner-approved UC-10 write test if required.
- Existing non-failing React Router / `act(...)` warnings remain documented in prior test evidence.

No source, schema, API contract, deployment, seed or test code was changed. No commit, push, merge, deploy or PR was performed.

**Final outcome:** PARTIAL — **Acceptance Criteria: 1/2 PASS.** The task did not require and did not create a new commit, push, merge, deploy, or PR.

**Ready for final handoff:** **NO** for final acceptance; **YES** for conditional documentation handoff with the blockers above explicitly assigned to the deployment owner.
