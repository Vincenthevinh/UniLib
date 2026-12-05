# 3.2 Decision Table #1 — Checkout Eligibility

**Project:** UniLib — T05 | **Task:** N2-W2 | **Owner:** Nguyễn Thanh Thảo Nguyên (24127469)

**Basis:** PA2 UC-07, FR-F05-01..03, FR-F06-06, BR-01, BR-02, BR-04, BR-08, BR-10; `docs/api/contract-w2.md` §3.3; V2-W2; current main `src/server/src/modules/loans/loans.service.js` and `src/server/services/reservations.js` (commit `ede5ca6a549cccc57f7cdfe26dc568e671d864db`). Complement `03a-ep-bva-circulation.md` without redefining its IDs.

## 3.2.1 Conditions and actions

**Preconditions:** Valid Librarian JWT, valid existing Reader UUID and Copy barcode, consistent seeded database, fixed checkout instant `t`. `Active loans` counts unreturned loans; overdue is `returnedAt = null AND dueAt < t`. An eligible reserved copy is `Reserved`, with an associated Ready hold for the same Reader and `expiresAt > t`. An Available copy must have no conflicting active loan. Input errors, missing records, RBAC and inconsistent data are tested separately below.

The current LoanService evaluates Reader role/activation first, overdue second, then maximum active loans, then copy state and hold eligibility. This precedence determines the returned code when several conditions fail. Backend transactions remain authoritative; no frontend eligibility oracle is used for production checkout.

### Reduced, extended-entry decision table

`Y` = yes, `N` = no, `–` = don't care (within feasible states). `U` = Borrowed, Damaged or Lost. `A` = Available. `R` = Reserved. Ready-hold condition: `own` = own unexpired Ready hold, `other` = another Reader's Ready hold, `expired` = own Ready hold with expiry at/before t, `none` = no Ready hold (inconsistent state). Conditions below are exhaustive for the stated domain; infeasible combinations (e.g., Available with a Ready hold in a consistent DB) are not claimed as normal states.

| Condition / Action | R1 | R2 | R3 | R4 | R5 | R6 | R7 | R8 |
|---|---|---|---|---|---|---|---|---|
| Active Reader? | N | Y | Y | Y | Y | Y | Y | Y |
| Overdue loan exists? | – | Y | N | N | N | N | N | N |
| Active loans < 3? | – | – | N | Y | Y | Y | Y | Y |
| Copy state | – | – | – | A | R | R | R | U |
| Ready hold eligibility | – | – | – | – | own | other | expired | – |
| Create loan, dueAt = t + 14 days | – | – | – | X | X | – | – | – |
| Copy becomes Borrowed | – | – | – | X | X | – | – | – |
| Fulfill Ready hold | – | – | – | – | X | – | – | – |
| Reject with no committed changes | X | X | X | – | – | X | X | X |
| Expected HTTP | 422 | 422 | 422 | 201 | 201 | 409 | 409 | 409 |
| Expected error code | READER_INACTIVE | READER_OVERDUE | LOAN_LIMIT_EXCEEDED | — | — | HOLD_NOT_ELIGIBLE | HOLD_NOT_ELIGIBLE | COPY_NOT_AVAILABLE |
| Primary TC | TC-N2-CK01 | TC-N2-CK02 | TC-N2-CK03 | TC-N2-CK04 | TC-N2-CK05 | TC-N2-CK06 | TC-N2-CK07 | TC-N2-CK08 |

A Reserved copy without a Ready hold is excluded from normal consistent inventory; supplementary rule R9 explicitly checks current implementation's `409 HOLD_NOT_FOUND`, not a new frozen contract code. Request PM/Quân review for treatment of this exceptional code.

## 3.2.2 Test case specifications (planned)

Execute each case against an isolated test database or independently seeded disposable fixture. Use distinct records or restore fixtures between cases. Send `POST /api/loans/checkout` with `{readerId, barcode}` and Librarian JWT. Before/after capture active loan count, copy status, and reservation status/expiry where relevant. Do not assume a specific production or demo record has a particular state. Test at fixed `t` for precise expiry and due-date assertions.

| TC ID | Rule | Input / fixture | Expected HTTP and result | Trace |
|---|---|---|---|---|
| TC-N2-CK01 | R1 | Inactive Reader; 0 loans; Available copy | 422 READER_INACTIVE; no loan or state change | FR-F05-02, BR-10 |
| TC-N2-CK02 | R2 | Active Reader; 1 unreturned loan due before t; Available copy | 422 READER_OVERDUE; unchanged | FR-F05-02, BR-04 |
| TC-N2-CK03 | R3 | Active Reader; exactly 3 unreturned loans, none overdue; Available copy | 422 LOAN_LIMIT_EXCEEDED; unchanged | FR-F05-02, BR-01 |
| TC-N2-CK04 | R4 | Active Reader; 2 current loans; no overdue; Available copy | 201; third active loan; dueAt = t + 14 days; copy Borrowed | FR-F05-01..03, BR-01/02 |
| TC-N2-CK05 | R5 | Active Reader; 0 current loans; Reserved copy, own Ready hold expires at t + 1h | 201; one new loan; dueAt = t + 14 days; copy Borrowed; hold Fulfilled | FR-F05-01..03, FR-F06-06, BR-08 |
| TC-N2-CK06 | R6 | Active Reader; 0 loans; Reserved copy held for another Reader, not expired | 409 HOLD_NOT_ELIGIBLE; hold unchanged | FR-F06-06, BR-08 |
| TC-N2-CK07 | R7 | Active Reader; 0 loans; own Ready hold expires exactly at t | 409 HOLD_NOT_ELIGIBLE; no checkout; no fulfillment | FR-F06-06, BR-08 |
| TC-N2-CK08 | R8 | Active Reader; 0 loans; Borrowed copy of another Reader | 409 COPY_NOT_AVAILABLE; unchanged | FR-F05-01, NFR-05 |
| TC-N2-CK09 | R9 (exception) | Reserved copy with no Ready hold; controlled inconsistent fixture | 409 HOLD_NOT_FOUND on current implementation; no mutation; review with PM | FR-F06-06, NFR-05 |
| TC-N2-CK10 | R8 | Damaged copy, otherwise eligible | 409 COPY_NOT_AVAILABLE; unchanged | FR-F05-01 |
| TC-N2-CK11 | R8 | Lost copy, otherwise eligible | 409 COPY_NOT_AVAILABLE; unchanged | FR-F05-01 |
| TC-N2-CK12 | R2 precedence | Active Reader, 3 loans, one overdue, Available copy | 422 READER_OVERDUE precedes limit | BR-04, BR-01 |
| TC-N2-CK13 | R7 | Own Ready hold already expired by 1 ms | 409 HOLD_NOT_ELIGIBLE; unchanged | BR-08 |
| TC-N2-CK14 | R5 | Own Ready hold expires t + 1 ms, eligible Reader | 201 in fixed-time service test; hold Fulfilled | BR-08 |
| TC-N2-CK15 | R1 precedence | Inactive Reader with overdue loan and 3 active loans | 422 READER_INACTIVE; unchanged | BR-10, BR-04, BR-01 |
| TC-N2-CK16 | Outside table | Missing/malformed readerId | 400 VALIDATION_ERROR | FR-F05-01 |
| TC-N2-CK17 | Outside table | No JWT / Reader JWT, valid input | 401 UNAUTHORIZED / 403 FORBIDDEN (separate subcases); no write | BR-10, NFR-04 |
| TC-N2-CK18 | Outside table | Available copy with a conflicting active loan (inconsistent controlled fixture) | 409 COPY_NOT_AVAILABLE; no new loan | NFR-05 |
| TC-N2-CK19 | Outside table | Valid UUID of nonexistent Reader; existing Available copy | 404 READER_NOT_FOUND | FR-F05-01 |
| TC-N2-CK20 | Outside table | Existing Reader; nonexistent barcode | 404 COPY_NOT_FOUND | FR-F05-01 |

For rejected requests check that no new Loan exists, no copy is set to Borrowed by that request and no hold is fulfilled by it. An independently running hold-expiry worker must be disabled/controlled during fixed-time tests. TC IDs are provisional N2 design IDs; N4/N5 must reconcile with the master PA4 TC registry, not silently renumber existing tests.

## 3.2.3 Coverage and evidence

- Planned normal decision-rule coverage: 8/8 rules mapped to at least one specified TC (100% **design mapping**, not execution coverage).
- Exceptional R9: 1/1 mapped. Additional tests address multiple failed conditions, state classes, expiry boundary, RBAC, invalid/missing input and consistency.
- Existing V2 `src/server/tests/loans.unit.test.js` and `loans.test.js` are candidate automation mappings; do not claim specific cases executed without inspecting and running the tests. N4/N5 should reconcile the mapping and record actual status and logs.
- Execution: **not run** as part of N2 drafting. Acceptance requires test runner / API execution and recorded results; this table is a test design artifact.
