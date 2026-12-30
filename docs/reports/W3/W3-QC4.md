# W3-QC4 - CI, coverage and Playwright

Owner: Tran Ha Anh Quan. Planned D6, 2026-12-19. Implemented 2026-12-23.
Baseline: main 55ef2d9, following #171 (Staff E2E) and #172 (Reader E2E).

## Workflow

[UniLib CI](../../../.github/workflows/ci.yml) runs on PRs into main and pushes to main, using the W3 backend/frontend lockfiles with Node 22. No path filters or allowed-failure steps.

- repository-checks: layout and merge-marker checks.
- server-ci (backend): ESLint, Jest service coverage (80% minimum for lines, statements, branches, functions), then the separate PA4 PostgreSQL integration suite sequentially.
- client-ci (frontend): ESLint, Vitest V8 coverage using the version matched to the lockfile, production build. Coverage is reported, not a new frontend threshold; AC5 owns additional Reader coverage.
- e2e (Playwright): independent PostgreSQL 16 service on a fresh runner, real API/Vite, Chromium, one worker, no retries, deterministic resets. Eight canonical scenarios: UC-01 login (success / invalid password), UC-07 checkout (eligible / denied), UC-08 return (available / FIFO hold), UC-10 reserve (success / overdue). Two executions each, 16 total. The historical reader.spec.ts remains available separately; it is not part of the agreed eight-scenario release gate.
- quality-gate: always runs after every preceding job and fails if any is failed, cancelled or skipped.

Artifacts (14-day retention): backend-coverage and frontend-coverage (JSON summary, HTML, LCOV), playwright-report (HTML and any failure traces/screenshots). Synthetic isolated data only; no production secrets. Generated coverage/report directories remain ignored.

## Local validation

- QC3 follow-up #174 from the same main baseline: 428/428 backend tests, 20 suites, service lines 96.52%, branches 85.26%, functions 97.33%; lint passed. That branch has two extra regression tests.
- QC4 frontend: 249/249 Vitest tests in 27 files; lines/statements 89.33%, branches 79.12%, functions 75.30%. Coverage JSON, LCOV, HTML present. ESLint and Vite build passed.
- Playwright --list with the canonical filters and --repeat-each=2 discovered exactly 16 tests in four files. Actual executed results and uploaded artifacts must be checked on the QC4 Actions run, not inferred from discovery.
- YAML keys, isolated services and quality-gate dependencies parsed. git diff --check passed.

## Required status check (repository owner action)

The main branch has an active ruleset requiring one peer approval and strict status policy, but its required_status_checks list was empty when inspected on 2026-12-23. The authenticated contributor has push permission but admin=false, so QC4 does not change repository settings.

After the first successful QC4 run, Vinh (owner) should open Repository Settings > Rules > Rulesets (or branch protection for main), enable Require status checks to pass, select the GitHub Actions check **quality-gate**, retain strict/up-to-date branches and the existing peer approval rule, and save. This single stable check requires repository/backend/frontend/E2E success via needs. Verify with:

    gh api repos/Vincenthevinh/UniLib/rules/branches/main

Confirm required_status_checks includes quality-gate and strict_required_status_checks_policy is true. Until then, the job exists but mandatory merge enforcement is not confirmed. Do not auto-merge.

## Verification follow-up (30 Dec 2026, ICT)

Main baseline `78ee2e7`: [CI run 52524182275](https://github.com/Vincenthevinh/UniLib/actions/runs/52524182275) passed all five jobs (repository, backend, frontend, E2E and quality gate). The three artifacts (backend-coverage, frontend-coverage, playwright-report) are present and were not expired at verification. The workflow includes PR, main and version-tag triggers.

Branch-rule inspection via GitHub API: strict status-check policy is enabled but the required-check list is empty. The current account has push access but not admin/maintain permission. Therefore mandatory quality-gate enforcement and a deliberate failing-gate protection test remain unverified (repository owner must configure the rule and validate it on an isolated PR). No failure was introduced into main.

## Positive and negative gate verification (30 Dec 2026, ICT)

[PR CI 52711161107](https://github.com/Vincenthevinh/UniLib/actions/runs/52711161107) succeeded twice on head `a40d3b8`; [PR CI 52712132817](https://github.com/Vincenthevinh/UniLib/actions/runs/52712132817) also passed all five jobs. Executed the actual quality-gate shell block locally with Git Bash `-e`: all-success returned exit 0; repository failure, backend failure, frontend skipped and E2E cancelled each returned exit 1. This verifies the gate logic, not a remote enforced merge rejection. The main ruleset still has an empty required-status-check list; account admin/maintain permissions are false. Only the repository owner can configure `quality-gate` as required and verify a deliberately failing isolated PR is blocked. No rules or main commits changed. [Case evidence](evidence/W3-QC-20261230/verification.json).
