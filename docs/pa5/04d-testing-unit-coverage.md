## Unit Tests and Coverage

**Section owner per PA5 README:** Nguyễn Phan Thế Vinh. **Evidence prepared under W3-QD3:** Trần Hà Anh Quân (23/12/2026; planned D5 18/12/2026). The W3 execution plan assigns section 3.4 evidence to Quân; PM section ownership and review are retained.

Evidence: [main CI run 51256422276](https://github.com/Vincenthevinh/UniLib/actions/runs/51256422276) at [6dcdc2b](https://github.com/Vincenthevinh/UniLib/commit/6dcdc2b05798cf8dbd14c4cadb2108a198529d1c). All jobs succeeded. Jest and Vitest totals below are actual runner counts, not unique PA4 TC IDs.

| Runner | Scope | Executed / passed | Suites / files | Statements | Branches | Functions | Lines |
|---|---|---:|---:|---:|---:|---:|---:|
| Jest + Supertest, V8 | Backend business logic coverage: services/*.js and src/modules/**/*.service.js; runner also includes DB integration | 434 / 434 | 22 | 96.52% | 85.26% | 97.33% | 96.52% |
| Vitest + React Testing Library, V8 | Frontend configured source coverage | 254 / 254 | 28 | 89.90% | 79.27% | 77.87% | 89.90% |
| Jest / Supertest | Separate PA4 PostgreSQL integration invocation (not included in coverage runner totals) | 6 / 6 | 3 | N/A | N/A | N/A | N/A |

Backend unit and DB integration counts are not split beyond the combined 434 tests. Backend service threshold is 80% in all four metrics and passed; frontend coverage is reported, not an imposed 80% threshold. Test cases include auth/RBAC, catalog, copies, circulation, reservation and frontend states. Coverage is not equivalent to release acceptance or a full E2E test.

Reproduce with disposable local PostgreSQL and Node 22: `npm --prefix backend run test:coverage`, `npm --prefix frontend run test:coverage`. See [CONTRIBUTING](../../CONTRIBUTING.md). Never reset production/staging DB.

Evidence: [backend job](https://github.com/Vincenthevinh/UniLib/actions/runs/51256422276/job/158327853325), [frontend job](https://github.com/Vincenthevinh/UniLib/actions/runs/51256422276/job/158327852834), coverage artifacts in the run (backend-coverage and frontend-coverage, HTML/LCOV/JSON, 14-day retention), and [verified CI excerpts](evidence/W3-QD3-ci-evidence.txt).

Local rerun on the same baseline: backend 434/434 with identical coverage; frontend 254/254, local statements/lines 90.12%, branches 79.24%, functions 77.87%. These local figures are distinct from the GitHub runner. Screenshots: [backend local coverage](evidence/W3-QD3-backend-coverage.png), [frontend local coverage](evidence/W3-QD3-frontend-coverage.png).
