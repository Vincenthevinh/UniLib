# W3-QC1 — Repository restructure (D1)

Owner: Tran Ha Anh Quan (24127228). Planned date: 2026-12-14. Execution and verification: 2026-12-15 (ICT). Baseline: main 567951b (PR #153). Scope: D1 code restructuring only, not QD1/QC2-QC5.

## Changes
- Git moves: src/server -> backend, src/client -> frontend, Playwright -> frontend/e2e, ERD -> database, four Compose files -> deployment, public nginx config -> deployment/nginx.
- W1-W3 reports moved into docs/reports; identical backend report mirrors removed; five differing W1 reports preserved in legacy-backend. All 91 Lighthouse files moved to docs/pa4/evidence/lighthouse. PA2 design images retained.
- Backend unit/mock and real-DB integration suites separated; original PA4 integration suites moved under backend/tests/integration/pa4 and retain their separate reset command. Two root test mirror wrappers and six tracked Python cache files removed.
- PA3/PA4 source snapshots had already been removed by VD1; tags pa3-final (a3d1fbf, 138 snapshot files) and pa4-final (652bd34, 269 snapshot files) preserve their historical source trees. No schema/feature changes.
- Root npm commands, existing CI paths, Jest imports, design validation, Playwright launcher, Docker contexts, operational links and README commands updated. Vercel configuration remains in frontend to match its project root; stable Render deployment belongs to VC4. Full README/TREE/CONTRIBUTING/AGENTS is QD1; E2E CI job/required checks are QC4.

## Verified locally on clean W3 worktree (2026-12-15)
- npm ci: root/backend/frontend passed using lockfiles; local Node 25.6.0, CI targets Node 22.
- Backend and frontend ESLint passed. Vitest initially discovered moved Playwright spec; fixed include scope and reran: 224/224, 24 suites. Vite production build passed.
- All four Compose configs valid; disposable PostgreSQL 16 test DB only. Migration/seed/design check passed: 44 columns, 25 indexes, six foreign keys; reset/seed/check 12.42s.
- First coverage run: 367/368, one real DB case exceeded 5s under parallel load. Bounded real DB timeout set to 30s, no assertions/coverage thresholds altered. Sequential rerun: 368/368, 17 suites, no skips/failures. Service coverage: statements 95.10%, branches 82.94%, functions 97.33%, lines 95.10%.
- Separate PA4 integration suite: 6/6, 3 suites. Existing Playwright reader suite: 8/8, real API and isolated seeded DB. This is the existing W2 baseline suite, not the eight new canonical W3 scenarios.
- Git diff check passed. Original W2 worktree not modified; no reset of development/demo DB. External deployment project settings unchanged.

## Acceptance
Implementation and local regression complete. PR review, GitHub CI and merge into main are pending; code DoD requires merge + green CI. Teammates should rebase after merge. AI assistance: ChatGPT/Q1 performed repository inventory, Git moves, path updates, regression runs, and documented actual results. Author-date metadata requested for D1; actual execution and push occur on 2026-12-15.

## Acceptance follow-up (30 Dec 2026)

[PR #154](https://github.com/Vincenthevinh/UniLib/pull/154) is merged. The current main tree retains the restructure and historical tags. [Main CI 52524182275](https://github.com/Vincenthevinh/UniLib/actions/runs/52524182275) passed all five jobs, with 437 backend tests, six PA4 integration tests, frontend and 16 Playwright invocations passing. No new restructure work is required.
