# 2.4 Test Design Techniques

**Project:** UniLib — University Library Management System  
**Team:** T05 | PA4 | Owner: Nguyễn Thanh Thảo Nguyên (N1-W2)  
**Baseline:** PA2 SRS (F01–F07, 32 FRs, 8 NFRs, BR-01–BR-10, UC-01–UC-12); PA3 Software Design; `docs/api/contract-w2.md`, v2.0.0-frozen.

The test design combines requirements-based black-box techniques and coverage-based assessment. F01–F06 are Must-have features; F07 remains Should-have but is included in the test scope because its dashboard and overdue projections are integrated with circulation and reservation rules. This section defines planned test design, not results of executed tests.

## 2.4.1 Selected techniques

| Code | Technique | Selection rationale and application |
| --- | --- | --- |
| UC | Use Case Testing | Derive positive, alternative and exception scenarios from the PA2 use-case specifications and associated acceptance criteria. Exercise actual actor permissions and observable outputs. |
| EP | Equivalence Partitioning | Divide the input and initial-state domain into valid and invalid classes. Select representative data, e.g. active/inactive Reader, unique/duplicate ISBN or barcode, valid/invalid identifier, and available/unavailable copy. |
| BVA | Boundary Value Analysis | Exercise the valid boundary and adjacent values for active loan count, reservation count, renewal count, availability, due-date/hold-expiry timestamps and pagination. |
| DT | Decision Table Testing | Combine business-rule conditions and define the expected success or rejection action. Particularly suitable for checkout, reservation and renewal eligibility, and role-based access. |
| ST | State Transition Testing | Model and exercise allowed and prohibited state transitions of copies, loans, reservations, sessions and account activation. Check that denied transitions leave persistent state unchanged. |
| COV | Coverage-based assessment | Trace requirements, rules, use-case flows, API authorization and selected code branches to test cases; assess actual coverage only from recorded execution evidence. Coverage is a measurement criterion, not a standalone black-box data generation method. |

## 2.4.2 Feature-to-technique mapping

| Feature | Priority | Primary techniques | Coverage focus and representative test design |
| --- | --- | --- | --- |
| F01 — Authentication & Roles | Must | UC, EP, DT, ST, COV | Valid/invalid credentials, active/inactive account, JWT missing/expired/invalid, login/logout, user activation and role changes. Build a role-permission matrix under BR-10 and NFR-03/04. Verify 401 clears the shared client session and redirects to Login; verify 403 preserves the token and redirects to Forbidden. |
| F02 — Book Catalog Management | Must | UC, EP, DT, COV | Create/update/read/deactivate Book Titles; required metadata, unique/duplicate ISBN, valid/invalid publication-year data; enforce BR-09 by partitioning titles with/without associated copies and active reservations. Verify correct copy counters after mutations. Apply BVA only to numeric limits explicitly confirmed by validation rules. |
| F03 — Book Copy Management | Must | UC, EP, DT, ST, COV | Valid/missing/duplicate barcode and shelf data; verify Available, Borrowed, Reserved, Damaged and Lost states. Test legal updates and decommissioning restrictions, including prior circulation history, per BR-09 and frozen contract. |
| F04 — Search & Browse | Must | UC, EP, BVA, COV | Title/author/category/ISBN matching, empty and nonmatching input, valid/invalid filters, sorting, availability and shelf data. Test first/last page, default 10 titles per page, and supported page-size boundaries. Include NFR-01 performance scenario separately from functional assertions. |
| F05 — Borrow & Return | Must | UC, EP, BVA, DT, ST, COV | Checkout with active/inactive Reader, loan counts around 3, overdue status and eligible/ineligible copy; 14-day due date, one renewal, check-in and automatic hold allocation. Verify BR-01–BR-04, BR-07/08/10 and NFR-05. Include concurrent checkout of the same copy and rejected-operation state invariants. |
| F06 — Book Reservation | Must | UC, EP, BVA, DT, ST, COV | Available-copy count around zero, active reservation count around two, duplicate request, already borrowed title, overdue block, FIFO ordering (`createdAt`, then `id`), cancellation and 72-hour expiry. Verify Pending → Ready → Fulfilled/Cancelled/Expired and rejection of invalid transitions under BR-04–BR-08/10. |
| F07 — Dashboard & Overdue | Should | UC, EP, BVA, DT, COV | Own versus other Reader data, empty versus populated dashboards, late-day calculation, restrictions and renewal eligibility; Librarian overdue console. Compare data projections with authoritative active loans/reservations and due timestamps. Verify wrong-role denial and no disclosure of other Readers' private data. |

## 2.4.3 Representative boundary data

Use a fixed clock (UTC/ISO timestamps where required) for deterministic time tests. Check server response, persisted records and UI presentation separately; do not infer state from client-side display alone.

| Requirement / rule | Representative test values | Expected distinction |
| --- | --- | --- |
| BR-01 — Maximum active loans | 2, 3, 4 before checkout | 2 permits the next eligible loan; 3 blocks the next checkout. A state of 4 is invalid and is used only in a controlled test fixture, never created through a normal checkout. |
| BR-02 — 14-day loan duration | checkout at t0; evaluate t0 + 14 days − 1 second, exactly t0 + 14 days, and +1 second | `dueAt` is exactly the approved due date; overdue is true only after the due timestamp if the loan remains active, according to the frozen comparison. |
| BR-03 — Once-per-loan renewal | `renewalsCount` 0, 1, 2; before/at/after due timestamp | At count 0, renew only if all other conditions hold; at 1, reject. Count 2 represents invalid fixture data. Overdue or pending reservation blocks renewal independently. |
| BR-04 — Overdue block | 0 vs 1 overdue active loan; due timestamp boundary | No overdue restriction with 0; block borrowing/reserving with at least 1. Returned loans do not count as overdue active loans. |
| BR-05 — Zero availability | 0, 1, 2 Available copies | 0 may permit reservation only if other conditions hold; 1 or more reject reservation. Zero circulating copies is separately rejected. |
| BR-06 — Maximum active reservations | 1, 2, 3 active (Pending/Ready) | 1 permits one further otherwise eligible reservation; 2 blocks. Count 3 is an invalid fixture state. Terminal reservations do not count. |
| BR-07/08 — FIFO and hold expiry | Different creation times; tied timestamp with different IDs; `readyAt + 72h − 1s`, exactly +72h, +72h +1s | Verify FIFO tie-breaking. At expiry, assert the approved server expiry/eligibility comparison, reallocation to the next eligible reservation or Available state, and no double allocation. |
| FR-F04-04 — Pagination | default 10; results 0, 9, 10, 11; first and last page | Check empty results, default page size and page boundaries without missing or duplicated records. Use actual contract limits for invalid page parameters. |

## 2.4.4 Decision and state coverage

The PA4 §3 decision tables shall enumerate feasible combinations and rejection outcomes for checkout, reservation and renewal. Each decision rule shall map to at least one executable test case or an explicit infeasibility explanation. When several rejection conditions hold, use the frozen error precedence where documented; otherwise isolate conditions and request clarification instead of inventing precedence.

State transition tests shall include:

- Session: unauthenticated → authenticated → unauthenticated; wrong-role access must not grant access or destroy a valid session on HTTP 403.
- Book Copy: Available → Borrowed; Borrowed → Available or Reserved on return; Reserved → Borrowed for the eligible Reader; expired/cancelled hold reallocation or release; non-circulating states and prohibited decommissioning.
- Loan: creation, optional once-per-loan renewal, derived overdue condition and return. Reject double checkout, return of nonborrowed copy and renewal of a closed loan.
- Reservation: Pending → Ready → Fulfilled/Cancelled/Expired, including cancellation while Pending and FIFO handoff of a released Ready copy. Do not fabricate a frontend state transition; check the backend result.

## 2.4.5 Coverage and traceability targets

| Coverage dimension | Planned evidence / measurement |
| --- | --- |
| Requirements | Trace 32/32 FRs and each applicable NFR (NFR-01–NFR-08) to at least one test or explicitly justified verification activity in the PA4 RTM. |
| Business rules | Trace BR-01–BR-10 to positive and negative scenarios, including decision-table rules and boundary values. |
| Use cases | Trace UC-01–UC-12 to main flow and applicable alternative/exception flows. |
| API authorization | Exercise applicable role/authentication outcomes for the 41 endpoint entries (including compatibility aliases) in the frozen API contract. Distinguish public endpoints from protected endpoints. |
| State transitions | List permitted and prohibited transitions with test references and persistent-state assertions. |
| Frontend N1 | Verify token header, base URL, query/body serialization, HTTP 204, network failure, mapped business error, 401 logout, 403 Forbidden and stale-session protection; inspect layout and navigation at 1440px. |
| Code coverage | Collect framework-reported statements/branches/functions/lines for selected components/services where configured. Do not invent percentages or equate code coverage with requirements coverage. |
| Non-functional testing | Use appropriate load, security, concurrency, accessibility, compatibility and recovery measurements for the eight NFRs, with actual environment and evidence recorded in PA4. |

Each Test Case must identify its requirement/BR/UC/AC reference, preconditions, test data, action, expected result and actual result after execution. Preserve the frozen IDs in the RTM. Test targets above are planning targets only: no pass rate, screenshot approval or achieved coverage is claimed in this section.
