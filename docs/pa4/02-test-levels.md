# 2.2 Test Levels

**Project:** UniLib | **Team:** T05 | **Owner:** Tran Ha Anh Quan (24127228) | **Task:** Q1-W2

The test levels follow the PA2 frozen requirements (F01-F07, BR-01..10,
NFR-01..08), PA3 design and extended RTM, and the W2 frozen API contract
([contract](../api/contract-w2.md)). Each level has a different test object and
oracle; passing a lower level is necessary but not sufficient for the next level.
The planned checks below are not claims of executed or passed tests.

| Level | Test object and objective | Approach / tools | Environment and evidence | Responsibility |
| --- | --- | --- | --- | --- |
| Unit / component | Individual services, validators, authorization and UI components; isolate rule logic and error handling. | Jest with mocked Prisma, controlled dates and dependency stubs; Vitest for UI state and client adapters. | Local/CI, no live DB required; assertions and suite counts, service coverage report (Q5 target >=80%). | Backend: Vinh, Quan; UI: Nguyen, Anh. |
| Integration | Express routes, controller/service boundaries, Prisma and PostgreSQL; verify HTTP contract, database constraints and transaction integrity. | Supertest + real PostgreSQL 16; migrations/seed, authorization, parallel checkout/return/hold cases, SQL state assertions; API client integration. | Isolated unilib_test (never demo/production), test:db, seed/design check output, response/status assertions and committed row states. | Vinh, Quan; Nguyen/Anh for API client. |
| System | Entire React application + REST backend + PostgreSQL with real API and role-specific screens SCR-01..12. | Black-box browser/E2E with Playwright and manual execution; k6 for search, Lighthouse and browser/device matrix for UI; recovery tests. | Resettable demo/staging environment, five demo flows, screenshots/traces, HTTP logs, latency/accessibility/recovery reports. | Anh, Nguyen; Vinh/Quan for backend and integration support. |
| Acceptance (UAT) | End-to-end library workflows against frozen PA2 acceptance criteria and PA3 RTM. | Scenario-based walkthroughs as Reader, Librarian, Administrator; peer/PM review against expected outcomes and traceability. | Demo/staging with synthetic data; signed checklist, defect IDs and release gate results. | Vinh coordinates; all owners execute; consumer/reviewer signs off. |

## Level-specific test conditions and pass criteria

**Unit/component.** Exercise positive, negative and boundary conditions:
loan limit (BR-01), 14-day duration (BR-02), once-only renewal (BR-03),
overdue restriction (BR-04), no available copy and max two reservations
(BR-05/06), FIFO and exact 72-hour expiry (BR-07/08), deletion restrictions
(BR-09), role checks (BR-10), and UI loading/empty/error states. Use a controlled
clock when possible. Each expected value/error matches the rule and no existing
test is disabled to hide a failure.

**Integration.** Verify migrated schema, foreign keys, unique ISBN/barcode,
partial unique active-loan/hold indexes, bcrypt cost >=10 and absence of
passwordHash from login responses (NFR-03), HTTP 401/403 (NFR-04),
transaction/row-lock behavior (NFR-05), and documented reset/seed (NFR-08).
Run competing checkouts and return-vs-checkout on a dedicated database;
assert the actual persisted state, not only response codes. Distinguish
mock-based HTTP contract tests from true database integration. Validate the
baseline fixture before destructive cases. Reset the test database for each
full run; never truncate shared/demo data. Pass when expected response and DB
state match, no duplicate/conflicting active records occur in observed cases,
and reset + seed + checks complete in under 300 seconds. Expand the concurrency
matrix in V4; passing existing cases is not proof of all possible races.

**System.** Execute the following five independent flows with reset data
between mutating scenarios:

| Flow | Coverage | Observable acceptance outcome |
| --- | --- | --- |
| F1: login | F01, BR-10 | Three roles see the correct landing page; wrong password and inactive account are rejected. |
| F2: search/reserve | F02-F04, F06, BR-05/06/07 | Search skeleton resolves to real results; Available filter and zero-stock details are correct; new hold has expected FIFO position. |
| F3: circulation/hold | F03, F05/F06, BR-01/02/07/08 | Checkout creates 14-day loan; return allocates first hold for 72h; eligible Reader checks out held copy. |
| F4: dashboard | F05-F07, BR-03/04/06 | One renewal succeeds, second is blocked; cancellation updates state; overdue banner blocks borrowing/reserving. |
| F5: admin | F01, BR-10 | Create user, change role, deactivate; inactive login rejected. |

Apply NFR-01 search P95 <=1s at 100 concurrent users with 10,000 titles
(separate performance fixture, not the 30-title demo), NFR-02 LCP P90 <=2.5s,
NFR-06 accessibility >=85 and contrast >=4.5:1 with keyboard access,
NFR-07 browser compatibility at 1024-1920px, and NFR-08 API/network error
handling and DB recovery. Record actual measured environment and results;
do not extrapolate from demo data or one Lighthouse sample.

**Acceptance.** PM and downstream consumers compare outcomes to PA2 acceptance
criteria and confirm all Must-have requirements have mapped tests in PA4
traceability. Five demo flows must pass twice consecutively on the release
environment, with no unresolved P0/P1 defects. Record test IDs, expected and
actual result, evidence, defect severity and reviewer; document P2/P3
deferrals with owner, reproduction and impact. No AI-generated report or CI
pass substitutes for human sign-off.

## Execution and progression

1. Run unit/component checks for each code change; fix failures before integration.
2. Run isolated PostgreSQL migration, seed and complete backend test suite
   using npm run test:db twice; CI uses the same command.
3. Run system regression and E2E on an integrated build with actual API calls,
   then perform the five demo workflows with consumer verification.
4. PM compiles evidence and final traceability; incomplete tests remain
   Not Run/Blocked, not Pass. Defect management and schedule are detailed in
   PA4 2.6; test risks in 2.7.

Q1 supplies the repeatable backend fixture and integration environment.
System/UAT execution, performance testing and full requirement coverage
are downstream W2 tasks, not claimed completed by Q1.