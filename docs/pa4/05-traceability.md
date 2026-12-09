# PA4 §5 — Requirements–Test Traceability Matrix (RTM)

**T05 – UniLib | N6-W2 | Nguyễn Thanh Thảo Nguyên (24127469)**
**Baseline:** main `04027340f6672932d2c7a886fc60912e244da9ce` (N5 merged); Q5 [PR #146](https://github.com/Vincenthevinh/UniLib/pull/146) `101d1a6cbc6e1ec10912beb6afc194068464b384`; Q6 [PR #147](https://github.com/Vincenthevinh/UniLib/pull/147) `3c86bc8f57cdb24916d84b5d3df56cba192e2c6d`. Both Q branches were inspected read-only and remain pending integration.
**Status:** Design coverage complete; PM review and release execution pending.

## 5.1 Scope and coverage method

Sources: [FR](../pa2/05-functional-requirements.md), [AC](../pa2/08-acceptance-criteria.md), [frozen registry](../pa2/00-id-registry.md), [master TC list](04a-tc-list.md), [V5 review](review-log.md), [04b](04b-tc-specs-01-05.md), [04d](04d-tc-specs-11-15.md) (merged N5), [04e](04e-tc-specs-16-20.md), [test designs](03a-ep-bva-circulation.md), [system scenarios](03h-e2e-scenarios.md), [W2 API contract](../api/contract-w2.md). Q5 [04c detailed spec](https://github.com/Vincenthevinh/UniLib/blob/101d1a6cbc6e1ec10912beb6afc194068464b384/docs/pa4/04c-tc-specs-06-10.md) was inspected and aligns with TC-06–10; not yet on main. Q6 handoff supplies reported live HTTP smoke evidence, not independent N6 UI rehearsal. No AGENTS.md found in inspected tree.

**Covered = Yes** means at least one existing master TC has an explicit design link to the requirement/criterion, including the specific subcase listed below where necessary. It does not mean fully automated, executed, or passed. The matrix does not invent frozen IDs or alter upstream specs. Detailed subcases added as trace notes are proposed for Vinh review. All execution evidence must be checked separately.

| Scope | Covered / Total | Design coverage |
|---|---:|---:|
| Must FR (F01–F06) | 29/29 | 100% |
| Should FR (F07) | 3/3 | 100% |
| All FR | 32/32 | 100% |
| Core AC (F01–F06) | 28/28 | 100% |
| All AC | 30/30 | 100% |

The assignment mentions 30 Must FR. The frozen PA2 source contains 29 (4+4+4+4+7+6) plus 3 Should; AC contains 28 core and 2 dashboard. Report the actual denominator; PM approval is required for any change. No false 30th Must FR is added.

## 5.2 FR → TC

| FR ID | Priority | Requirement summary | Master TC(s) | Covered? |
| --- | --- | --- | --- | --- |
| FR-F01-01 | Must | Login username/email + password | TC-01, TC-02, TC-03 | Yes |
| FR-F01-02 | Must | JWT + role protection | TC-01, TC-04 | Yes |
| FR-F01-03 | Must | Logout/session clearing | TC-09 | Yes |
| FR-F01-04 | Must | Admin create, role, active status | TC-03, TC-06, TC-07, TC-08 | Yes |
| FR-F02-01 | Must | Create title with unique ISBN and metadata | TC-10, TC-11, TC-04 | Yes |
| FR-F02-02 | Must | Edit title metadata | TC-10, TC-11, TC-04 | Yes |
| FR-F02-03 | Must | Delete/deactivate only if unlinked | TC-12, TC-13 | Yes |
| FR-F02-04 | Must | Aggregate total/available/borrowed/reserved counts | TC-14, TC-15, TC-23, TC-26, TC-27 | Yes |
| FR-F03-01 | Must | Register unique barcode and shelf | TC-15, TC-16, TC-04 | Yes |
| FR-F03-02 | Must | Edit copy shelf/condition | TC-17 | Yes |
| FR-F03-03 | Must | Copy lifecycle states | TC-15, TC-17, TC-23, TC-25, TC-26, TC-27, TC-32, TC-33, TC-34 | Yes |
| FR-F03-04 | Must | Decommission eligibility | TC-18 | Yes |
| FR-F04-01 | Must | Search title/author/category/ISBN | TC-19, TC-22 | Yes |
| FR-F04-02 | Must | Filter and sort | TC-20 | Yes |
| FR-F04-03 | Must | Availability counts and shelf locations | TC-14, TC-19, TC-20 | Yes |
| FR-F04-04 | Must | Server pagination default 10 | TC-21, TC-22 | Yes |
| FR-F05-01 | Must | Librarian checkout eligible reader and copy | TC-23, TC-24, TC-05, TC-04, TC-38 | Yes |
| FR-F05-02 | Must | Active, <3 loans, no overdue | TC-05, TC-23, TC-24 | Yes |
| FR-F05-03 | Must | Due +14 days and Borrowed | TC-23, TC-25, TC-38 | Yes |
| FR-F05-04 | Must | Return timestamp and Returned loan | TC-26, TC-27, TC-04 | Yes |
| FR-F05-05 | Must | Return routes to FIFO or Available | TC-26, TC-27, TC-32 | Yes |
| FR-F05-06 | Must | Renew once +14 days, no overdue/pending | TC-28, TC-29 | Yes |
| FR-F05-07 | Must | Flag overdue loans | TC-36, TC-37, TC-05 | Yes |
| FR-F06-01 | Must | Reserve only if zero Available and eligible | TC-30, TC-31 | Yes |
| FR-F06-02 | Must | Max 2 active holds; no same-title loan | TC-30, TC-31 | Yes |
| FR-F06-03 | Must | FIFO queue by creation time | TC-30, TC-32, TC-27 | Yes |
| FR-F06-04 | Must | 72h pickup deadline | TC-27, TC-32, TC-34 | Yes |
| FR-F06-05 | Must | Cancel Pending and expire/reallocate/release | TC-33, TC-34 | Yes |
| FR-F06-06 | Must | Assigned reader pickup fulfills reservation | TC-25 | Yes |
| FR-F07-01 | Should | Reader dashboard loans/due/renew/holds/position | TC-35, TC-28, TC-29, TC-32 | Yes |
| FR-F07-02 | Should | Overdue warnings/restrictions | TC-36 | Yes |
| FR-F07-03 | Should | Librarian overdue desk/contact/days/copy | TC-37 | Yes |

## 5.3 AC → TC

| AC ID | Related FR | Acceptance summary | Master TC(s) | Covered? | Coverage notes / execution cautions |
| --- | --- | --- | --- | --- | --- |
| AC-F01-01 | FR-F01-01, FR-F01-02 | Valid login + JWT + role redirection | TC-01 | Yes | PA2 expects SCR-11; current Reader login route SCR-05 per SYS-F1; PM reconcile. |
| AC-F01-02 | FR-F01-01 | Invalid credentials | TC-02 | Yes | Generic error, no token. |
| AC-F01-03 | FR-F01-02 | Reader denied staff routes | TC-04 | Yes | Check UI and direct API; no mutation/data leak. |
| AC-F01-04 | FR-F01-01, FR-F01-04 | Inactive account login rejected | TC-03, TC-08 | Yes | SYS-F5; status/message contract drift to review. |
| AC-F02-01 | FR-F02-01, FR-F02-04 | Create title + zero counters | TC-10, TC-14 | Yes | Check persistence and detail, not toast alone. |
| AC-F02-02 | FR-F02-01 | Duplicate ISBN rejected | TC-11 | Yes | 409 ISBN_DUPLICATE; no new row. |
| AC-F02-03 | FR-F02-03 | Delete title with copies rejected | TC-13 | Yes | BR-09; no cascade. |
| AC-F02-04 | FR-F02-01, FR-F02-02 | Reader catalog mutation denied | TC-04 | Yes | Explicit subcase POST/PATCH/DELETE books as Reader; 403, no mutation, no controls. |
| AC-F03-01 | FR-F03-01, FR-F03-03; FR-F02-04 | Register copy, Available, counters | TC-15, TC-14 | Yes | 201; count +1. |
| AC-F03-02 | FR-F03-04 | Borrowed/Reserved decommission denied | TC-18 | Yes | Check both states, no mutation. |
| AC-F03-03 | FR-F03-01 | Reader inventory mutation denied | TC-04 | Yes | Explicit subcase POST copies/PATCH/DELETE copies as Reader; 403, no mutation, no controls. |
| AC-F03-04 | FR-F03-01 | Duplicate barcode rejected | TC-16 | Yes | 409 BARCODE_DUPLICATE; no new row. |
| AC-F04-01 | FR-F04-01, FR-F04-03 | Keyword search + current counters + latency | TC-19, TC-14, TC-39 | Yes | NFR-01 P95 target not verified; V5 DEF-01 P95 1.11s >1s. |
| AC-F04-02 | FR-F04-02, FR-F04-03 | Category and availability filter | TC-20, TC-14 | Yes | Only matching category and Available >=1. |
| AC-F04-03 | FR-F04-01 | Zero result empty state | TC-22, TC-40 | Yes | 200 empty array, no runtime error. |
| AC-F04-04 | FR-F04-04 | Pagination default 10 | TC-21 | Yes | Check first/second pages; runtime pageSize vs AC limit naming. |
| AC-F05-01 | FR-F05-01, FR-F05-03 | Checkout + due date +14 days | TC-23, TC-38 | Yes | SYS-F3; 201, Borrowed, available decremented. |
| AC-F05-02 | FR-F05-02 | Loan limit 3 | TC-05 | Yes | 422 LOAN_LIMIT_EXCEEDED; no mutation. |
| AC-F05-03 | FR-F05-02 | Overdue borrowing denied | TC-05, TC-36 | Yes | 422 READER_OVERDUE; UI restriction. |
| AC-F05-04 | FR-F05-04, FR-F05-05 | Return without pending | TC-26 | Yes | Returned timestamp, Available, counter +1. |
| AC-F05-05 | FR-F05-04, FR-F05-05 | Return with FIFO +72h | TC-27, TC-32, TC-25 | Yes | SYS-F3; Ready first eligible, other readers denied. |
| AC-F05-06 | FR-F05-06 | Renew exactly once | TC-28, TC-29 | Yes | Main server CI 368/368 PASS after earlier fixed-date failure; Q6 reports renewal HTTP smoke PASS twice. Full deployed UI acceptance pending. |
| AC-F05-07 | FR-F05-01, FR-F05-04 | Reader cannot checkout/return | TC-04 | Yes | Explicit subcase POST loans/checkout and loans/return as Reader; 403, no mutation; Check actual API denial and absence of staff UI controls; main CI is not per-AC UI evidence. |
| AC-F06-01 | FR-F06-01, FR-F06-03 | Eligible reserve zero Available | TC-30, TC-32 | Yes | 201 Pending, FIFO position. |
| AC-F06-02 | FR-F06-01 | Reject reserve with Available copy | TC-31 | Yes | 422 COPY_AVAILABLE. |
| AC-F06-03 | FR-F06-02 | Reject third active reservation | TC-31 | Yes | 422 RESERVATION_LIMIT. |
| AC-F06-04 | FR-F06-04, FR-F06-05 | 72h expiry advances FIFO/releases copy | TC-34, TC-32 | Yes | Controlled clock, next Ready or Available. |
| AC-F06-05 | FR-F06-02 | Reject same-title active loan | TC-31 | Yes | No reservation created. |
| AC-F07-01 | FR-F07-01, FR-F07-02 | Dashboard active circulation + overdue | TC-35, TC-36 | Yes | A5 04e alias TC-16. |
| AC-F07-02 | FR-F07-03 | Overdue desk sorted days/contact | TC-37 | Yes | A5 04e alias TC-17. |

## 5.4 Reconciliation and release gate

- V5 preserves TC-01..40 as the single master registry. 04e assignment TC-16→35/36; TC-17→37; TC-18→40a (LCP); TC-19→40b (accessibility); TC-20→40c (cross-browser). These are aliases/subcases, not duplicate master IDs. N5 04d Part A covers TC-11..15; Part B maps original N5 scenarios to TC-26..34. Do not overwrite existing files.
- 04b uses some mismatched FR labels and priorities (e.g. TC-04 references logout FR-F01-03; TC-02 P1 vs master P0). RTM follows frozen FR meanings/master TC, not those erroneous labels. Vinh to reconcile on compile. TC-09 was planned in master; Q5 04c now specifies logout success and network failure, with transport-stub regression. Full browser route/session behavior still requires consumer verification. For TC-04 explicitly include Reader catalog, inventory and circulation denial subcases in §5.3.
- AC-F01-01 redirect discrepancy: PA2 SCR-11 vs current SYS-F1 /reader/catalog. AC-F04-04 uses limit vs runtime pageSize. Q4 documents F01 error-code differences. Preserve runtime behavior pending PM decision; full AC acceptance remains unverified.
- AC-F04-01 includes performance; V5 DEF-01 reports P95 1.11 s above 1 s. 100% design mapping cannot claim performance PASS. F07 Should cases remain included; NFR-02/06/07/08 are separate gates (TC-40 subcases); TC-38/39 cover concurrency/performance. NFR mapping is not a replacement for NFR evidence.
- Main `0402734` includes merged PRs #144/#145 and has all three checks PASS: client 220/220 (23 suites), server 368/368 (17 suites), build PASS. Earlier renewal CI failures no longer block this main snapshot. Q5 reports local 368/368 backend and 190/190 frontend twice; these are historical Q5 branch results, not counts on integrated main. Q5 updated branch CI was running at inspection. Q6 reports five real HTTP smoke flows and limited browser smoke twice on isolated loopback deployment; full Staff UI mutation sequence, public deployment and N6 rehearsal were not performed. Q6 is stacked on Q5 and its inspected tree predates merged N5. Do not sum test counts across branches. No fresh N6 app regression or deploy smoke run.
- Vinh review RTM, reconcile DEF-04 with Q5/N5/A5 after integration, confirm count correction, validate subcase adequacy, and review deploy SYS-F3/F5 evidence before compilation. Release acceptance is pending.

## 5.5 Cross-reference completeness

All 62 FR/AC rows have a nonempty master TC mapping. Every referenced master TC exists in `04a`; design coverage is independent of execution. For reproducible structural verification see `evidence/N6-rtm-check.txt`.

### Q5/Q6 acceptance cross-check

| Master TC | Source and verification boundary |
|---|---|
| TC-06–08 | Q5 04c covers create, invalid/duplicate, role/status; N5 component tests and Q6 reported real HTTP smoke supplement it. Q6 F5 reports deactivate/denied login, not full UI reactivation sequence. |
| TC-09 | Q5 04c explicitly covers client token clearing on success/network failure; Q6 reports server logout and Reader browser logout. |
| TC-10 | Q5 04c covers create/edit/readback/RBAC; Q6 reports HTTP PASS twice. |
| TC-23/25/27/32 | Q6 reports F3 real HTTP +14d, return, 72h hold, wrong-reader denial and FIFO pickup twice; Staff UI full F3 remains pending. |
| TC-28/29 | Main server suite green; Q6 reports renew-once smoke. |

Do not equate these reported branch smoke results with full per-TC execution or N6 acceptance. Q6 local URL is `http://127.0.0.1:18082` on the machine running its Compose stack; it is not a public deployment URL.
