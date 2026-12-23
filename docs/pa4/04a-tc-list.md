# 4.1 List of Test Cases — UniLib PA4

**T05 | N4-W2 | Nguyễn Thanh Thảo Nguyên (24127469)**

Baseline: `main` a2e0d39, PA2 frozen ID registry and functional requirements, W2 API contract, PA4 §§2.4, 3.1–3.3 and V3 §4.2. Preserve TC-01–05 meanings from Vinh. TC-06–40 are proposed master IDs for PM review, not a change to frozen PA2 IDs. Grouped rows have independent subcases in upstream design; execute each subcase separately. P0 = critical business/security, P1 = important. Automation Yes = matching upstream test inspected or explicitly identified in handoff; Partial = candidate/partial coverage, not full execution; Planned = not verified. No execution result is implied. Test file names without prefix refer to backend/tests or the relevant client test folder.

| ID | Title | Req/UC | Technique | Priority | Automated? | Source / mapping |
|---|---|---|---|---|---|---|
| TC-01 | Verify successful login and JWT issuance when credentials are valid | FR-F01-01/02; AC-F01-01; UC-01; NFR-03/04 | UC, EP | P0 | Yes: auth.test.js | V3 TC-01 |
| TC-02 | Verify login rejection when credentials are invalid | FR-F01-01; AC-F01-02; UC-01 | EP | P0 | Yes: auth.test.js | V3 TC-02 |
| TC-03 | Verify login rejection when an account is deactivated | FR-F01-04; AC-F01-04; BR-10 | ST, UC | P0 | Yes: auth.test.js; f01-f05.integration.test.js; Login.test.jsx | V3 TC-03 |
| TC-04 | Verify protected route denial when JWT is missing or role is incorrect | FR-F01-02; AC-F01-03; BR-10; NFR-04 | DT, COV | P0 | Yes: rbac.test.js | V3 TC-04 |
| TC-05 | Verify checkout denial when the Reader has three active loans or an overdue loan | FR-F05-01/02; BR-01/04; UC-07 | DT, BVA | P0 | Yes: loans.unit.test.js | V3 TC-05; N2 CK02/03/12; V2 L04/05 |
| TC-06 | Verify user creation when account data is valid | FR-F01-04; NFR-03 | UC, EP | P0 | Yes: users.test.js, f01-f05.integration.test.js | V3; N4 SCR-02 |
| TC-07 | Verify user creation rejection when account data is invalid or duplicate | FR-F01-04 | EP, BVA | P1 | Yes: users.test.js, f01-f05.integration.test.js | V3; N4 validation |
| TC-08 | Verify role and activation changes when Administrator confirms an action | FR-F01-04; BR-10 | UC, ST | P0 | Yes: users.test.js; f01-f05.integration.test.js; AdminUsers.n5.test.jsx | V3; N4 SCR-02 |
| TC-09 | Verify session clearing when a user logs out | FR-F01-03; UC-01 | ST | P0 | Yes: auth.test.js; f01-f05.integration.test.js; session.test.js; staff.nc2.test.js | N1; V3 |
| TC-10 | Verify title creation and editing when metadata is valid | FR-F02-01/02 | UC, EP | P0 | Yes: db.integration.test.js (QC2) | Q2 EP; N2 |
| TC-11 | Verify title validation when ISBN is duplicate or field bounds are violated | FR-F02-01/02 | EP, BVA | P0 | Yes: db.integration.test.js (QC2) | Q2 ISBN/year/text BVA |
| TC-12 | Verify title deactivation when no copies or active reservations exist | FR-F02-03; BR-09 | DT, ST | P0 | Yes: db.integration.test.js (QC2) | Q2 BR-09; N2 |
| TC-13 | Verify title deletion rejection when copies or active reservations exist | FR-F02-03; BR-09 | DT | P0 | Yes: db.integration.test.js (QC2) | Q2 BR-09; N2 demo |
| TC-14 | Verify copy counters and shelf locations when inventory changes | FR-F02-04; FR-F04-03 | UC, ST | P1 | Yes: db.integration.test.js (QC2) | Q2; N2 |
| TC-15 | Verify copy registration when barcode and shelf are valid | FR-F03-01 | UC, EP | P0 | Yes: db.integration.test.js (QC2) | Q2; N2 |
| TC-16 | Verify copy registration rejection when barcode is duplicate or inputs exceed bounds | FR-F03-01 | EP, BVA | P0 | Yes: db.integration.test.js (QC2) | Q2 barcode/shelf BVA |
| TC-17 | Verify copy metadata and permitted status changes when the copy is editable | FR-F03-02/03 | UC, ST | P1 | Yes: db.integration.test.js (QC2) | Q2; N2 |
| TC-18 | Verify decommission outcomes when copy status or circulation history changes eligibility | FR-F03-04; BR-09 | DT, ST | P0 | Yes: db.integration.test.js (QC2) | Q2 BR-09; include success, Borrowed, Reserved, history |
| TC-19 | Verify keyword search when title, author, category or ISBN matches | FR-F04-01 | EP | P1 | Yes: db.integration.test.js (QC2) | Q2; case/accent/literal search |
| TC-20 | Verify search filtering and sorting when category, availability or order changes | FR-F04-02 | EP | P1 | Yes: db.integration.test.js (QC2) | Q2 |
| TC-21 | Verify catalog pagination when page boundaries or invalid parameters are requested | FR-F04-04 | BVA | P1 | Yes: db.integration.test.js (QC2) | Q2 page/pageSize BVA |
| TC-22 | Verify an empty search result when no titles match | FR-F04-01/04 | EP | P1 | Yes: db.integration.test.js (QC2) | Q2; A1 empty state |
| TC-23 | Verify checkout and 14-day due date when an active eligible Reader borrows an Available copy | FR-F05-01/02/03; BR-01/02; UC-07 | DT, BVA | P0 | Yes: loans.unit.test.js, f01-f05.integration.test.js | N2 CK04; V2 L01–03 |
| TC-24 | Verify checkout rejection when Reader is inactive or copy cannot circulate | FR-F05-01/02; BR-10; NFR-05 | DT, EP | P0 | Yes: loans.unit.test.js, f01-f05.integration.test.js | N2 CK01/08–11/15/18–20 |
| TC-25 | Verify held-copy checkout when pickup belongs to the assigned Reader before expiry | FR-F06-06; BR-08; FR-F05-03 | DT, ST, BVA | P0 | Yes: circulation-hold-fifo.test.js; db.integration.test.js (QC3) | N2 CK05–07/13/14; Q3 ST-R5/R9 |
| TC-26 | Verify return and copy release when no eligible Pending hold exists | FR-F05-04/05; UC-08 | ST | P0 | Yes: loans.unit.test.js, f01-f05.integration.test.js | V2; Q3 ST-R2/R7 |
| TC-27 | Verify return routing when a FIFO queue exists or a copy is damaged or lost | FR-F05-04/05; FR-F06-03/04; BR-07/08 | DT, ST | P0 | Yes: loans.unit.test.js, circulation-hold-fifo.test.js, f05-f07.integration.test.js | V2; Q3; N3 |
| TC-28 | Verify one renewal of 14 days when the loan is active and eligible | FR-F05-06; BR-03; UC-09 | DT, BVA | P0 | Yes: loans.unit.test.js, f05-f07.integration.test.js | N3 DT-REN-07–10; V2 R01 |
| TC-29 | Verify renewal denial when loan is returned, already renewed, overdue, queued, missing or unauthorized | FR-F05-06; BR-03/10 | DT, EP, BVA | P0 | Yes: loans.unit.test.js, f05-f07.integration.test.js | N3 DT-REN-01–06/10–12 |
| TC-30 | Verify reservation creation when no copy is Available and Reader is eligible | FR-F06-01/02/03; BR-05/06; UC-10 | DT, BVA | P0 | Yes: reservations.test.js; db.integration.test.js (QC3) | N3 DT-RES-11–13; Q3 ST-R1 |
| TC-31 | Verify reservation denial when an availability or Reader eligibility guard fails | FR-F06-01/02; BR-04/05/06 | DT, EP, BVA | P0 | Yes: reservations.test.js; db.integration.test.js (QC3) | N3 DT-RES-01–10/14/15; Q3 ST-R10 |
| TC-32 | Verify queue positions and Ready allocation when multiple Readers wait for the same title | FR-F06-03/04; BR-07/08; UC-11 | ST, BVA | P0 | Yes: reservations.test.js; db.integration.test.js (QC3) | Q3 ST-R2/R7; N4 SCR-10 |
| TC-33 | Verify cancellation and reallocation when the owner cancels an active reservation | FR-F06-05; BR-07/08/10 | ST | P0 | Yes: reservations.test.js; db.integration.test.js (QC3) | Q3 ST-R3/R4/R8 |
| TC-34 | Verify expiry and reallocation when the 72-hour deadline is reached | FR-F06-04/05; BR-08 | ST, BVA | P0 | Yes: db.integration.test.js; circulation-hold-fifo.test.js; n4Rules.test.js | Q3 ST-R6/R8/R9; N4 countdown |
| TC-35 | Verify personal dashboard information when Reader has active loans and reservations | FR-F07-01; AC-F07-01 | UC, EP | P1 | Yes: dashboard.test.js | V3; A1 |
| TC-36 | Verify restriction alerts when a Reader has overdue loans | FR-F07-02; FR-F05-07; BR-04 | DT, BVA | P0 | Yes: dashboard.test.js, loans.unit.test.js, f05-f07.integration.test.js | V2/V3 |
| TC-37 | Verify overdue contact details and numeric sort when Librarian loads overdue loans | FR-F07-03; AC-F07-02 | UC, BVA | P1 | Yes: dashboard.test.js, f05-f07.integration.test.js (UI n4Rules.test.js) | V3; N4 SCR-12 |
| TC-38 | Verify atomic checkout when concurrent requests target the same physical copy | NFR-05; FR-F05-01/03 | COV, ST | P0 | Yes: backend/tests/integration/pa4/concurrency.test.js | V4; N2 CK18 |
| TC-39 | Verify search latency when 100 simulated users query 10000 titles | NFR-01; FR-F04-01 | Load | P1 | Yes: tests/perf/search.k6.js (script; historical run only) | V4; Q2 |
| TC-40 | Verify loading, empty, error recovery and accessible layout when Staff or Reader screens are exercised | NFR-02/06/07/08; SCR-02/03/04/07/08/10/12 | UC, EP, audit | P1 | Partial: FE component tests; legacy Reader E2E; full NFR/manual/recovery pending | A1; N1–N4; separate NFR subcases |

## Coverage and reconciliation

- F01–F07 covered; FR-F01-01..04, FR-F02-01..04, FR-F03-01..04, FR-F04-01..04, FR-F05-01..07, FR-F06-01..06, FR-F07-01..03 mapped (32/32 design-level FRs). NFR-01..08 mapped; NFR-08 recovery must be measured independently from UI errors.
- TC-05 preserves both V3 subcases; checkout, reservation and renewal detailed rule IDs remain in 03d/03e. Invalid identifier/no-token subcases (N2 CK16/17) are included in TC-04/24; no silent deletion of the original design tables.
- Sources: `02f-design-techniques.md`, `02g-ui-nfr-approach.md`, `03a-ep-bva-circulation.md`, `03b-ep-bva-catalog-copies.md`, `03c-state-transition-reservations.md`, `03d-decision-checkout.md`, `03e-decision-reservation-renewal.md`, `04b-tc-specs-01-05.md`, `docs/reports/W2/{A1,Q2,Q3,V2,V3,V4}-W2.md`.
- N4 acceptance demo: create disposable Reader, deactivate via SCR-02, sign in using a separate browser session, expect 403/no token, reactivate with admin and confirm login. Do not deactivate the only Administrator.
- Review with Vinh pending. This is a master list, not a run report; no claim of 40 executed or passed tests.
