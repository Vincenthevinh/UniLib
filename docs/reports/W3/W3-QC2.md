# QC2 — Catalog, Copies, Search
Owner: Tran Ha Anh Quan. Planned completion: 2026-12-16.
TC-10–22: existing Q2 integration coverage plus new title/copy boundaries, active hold deactivation guard, inventory counters, literal/accent search and pagination.
Observed regression: 415/415 tests, 19 suites; service statements/lines 96.09%, branches 84.71%, functions 97.33%. PostgreSQL reset/seed/design checks passed. Review and CI pending. Author date denotes planned milestone, not actual execution.

## Acceptance follow-up (30 Dec 2026)

[PR #161](https://github.com/Vincenthevinh/UniLib/pull/161) is merged into main. TC-10 through TC-22 are marked passed in the PA5 test-case results. [Main CI 52524182275](https://github.com/Vincenthevinh/UniLib/actions/runs/52524182275) passed 437 backend tests including real PostgreSQL integration, in addition to the historical 415-test run above. These are distinct baselines; two identical-baseline test:db repetitions were not independently observed during this follow-up.

## Repeated database acceptance (30 Dec 2026, ICT)

[Isolated verification run 52712133099](https://github.com/Vincenthevinh/UniLib/actions/runs/52712133099) used one checked-out PR merge SHA `27068436334833b072f6aec162561b740575dc44` (head `1caa64b`) and a fresh PostgreSQL 16 runner service. Three consecutive exact `npm --prefix backend run test:db` invocations each passed 22 suites / 437 tests after reset, seed and design checks. This meets the two-run repetition requirement. The additional workflow was temporary and removed from the final docs-only PR. [Evidence summary](evidence/W3-QC-20261230/verification.json); complete logs in run artifact `w3-repeat-db-evidence`.
