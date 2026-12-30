# QC3 — Reservation and FIFO hold
Owner: Tran Ha Anh Quan. Planned completion: 2026-12-18.
TC-25 and TC-30–34: existing real DB FIFO, owner cancellation, pickup, concurrent duplicate/limit, 72-hour expiry boundary and reallocation tests rerun. Added decision rules for available/damaged copy, same-title loan, overdue reader, inactive account, Ready duplicate, mixed Pending/Ready limit and terminal cancellation freeing quota. Rejected requests preserve reservation and copy state.
Observed regression: 417/417 tests, 19 suites, no skips; ESLint passed. Aggregate service statements/lines 96.19%, branches 84.90%, functions 97.33%. Legacy reservation service lines 99.03%, branches 90.76%. Reset/seed/design checks passed (11.25s). No production logic changes needed. Review and CI pending. Stacked on QC2; retarget after QC2 merge. Author date denotes planned milestone; actual committer timestamp retained.

## Main integration follow-up (2026-12-23)

PR #162 was approved and merged into the QC2 branch after PR #161 had already reached main. PR #173 restored this report but not the 41-line regression test patch. The original QC3 tests are now applied on main baseline 55ef2d9, keeping the VC3 parity changes intact. No production code changed.

Revalidated on a fresh PostgreSQL 16.14 tmpfs test database (loopback port 45433; Windows excluded the default 55433 port): reset + seed + design checks passed in 101.05s; Jest 428/428 tests, 20/20 suites, no skips; ESLint passed. Service coverage: statements/lines 96.52%, branches 85.26%, functions 97.33%, all above 80% gate. Integrated reservations service 99.03% lines / 90.76% branches. Dedicated test database only; no dev/demo data touched.

The original PR is https://github.com/Vincenthevinh/UniLib/pull/162. The follow-up PR targets main directly; peer review and remote CI remain separate.
## Acceptance follow-up (30 Dec 2026)

[PR #174](https://github.com/Vincenthevinh/UniLib/pull/174) is merged into main; TC-25 and TC-30 through TC-34 are recorded as passed in PA5. [Main CI 52524182275](https://github.com/Vincenthevinh/UniLib/actions/runs/52524182275) passed all 437 backend tests. Combined with the earlier 417- and 428-test regressions, three observed runs cover different source baselines. Three consecutive identical-baseline integration runs remain unverified during this audit.

## Repeated integration acceptance (30 Dec 2026, ICT)

[Isolated verification run 52712133099](https://github.com/Vincenthevinh/UniLib/actions/runs/52712133099) executed three exact `test:db` invocations, each 437/437, and three separate exact `test:integration` invocations, each 6/6 (three PA4 integration suites including FIFO and concurrent circulation). All six runs used the same checked-out PR merge SHA `27068436334833b072f6aec162561b740575dc44`, reset the disposable local runner PostgreSQL database sequentially, and passed. [Evidence summary](evidence/W3-QC-20261230/verification.json).
