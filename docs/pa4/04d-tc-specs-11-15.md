# PA4 §4.2 — N5 detailed test specifications

T05 · Nguyễn Thanh Thảo Nguyên (24127469) · N5-W2 · baseline `f97168b` (09/12/2026).

Source: `04a-tc-list.md`, V5 `review-log.md` §2–3, `docs/api/contract-w2.md`, `docs/api/openapi-w2.json`, Q2/Q3/Q4, V2/V3 and N2/N3/N4 handoffs at the baseline. Q2 supplies ISBN_DUPLICATE/BARCODE_DUPLICATE and BR-09; Q3 supplies FIFO and Ready expiry; V2 supplies exact renewal guards; Q4 documents runtime/contract error-name differences. Do not change existing runtime codes to match docs silently. Master ID and priority are authoritative per V5. Part A completes missing master TC-11–15; Part B preserves the five originally assigned circulation/reservation scenarios under their master mappings. No other member's file or ID is modified. All cases are specifications, not executed results. Use an isolated seeded PostgreSQL DB, separate authorized sessions, actual fixture identifiers, and restore seed between independent subcases. Capture redacted request/response and persisted state.

## Part A — Master TC-11–15 (V5 review)

### TC-11 — Verify title validation when ISBN is duplicate or field bounds are violated
- Trace: FR-F02-01/02; technique EP, BVA; priority P0.
- Preconditions: Librarian logged in, existing title with known ISBN. Open SCR-03 Create title.
- Data/steps: enter valid metadata with existing ISBN and submit; repeat with unique ISBN and valid values; independently exercise empty required fields, ISBN lengths 32/33, title/author 300/301, category 100/101, publication year 1/2100 and 0/2101. For fields capped by UI, send invalid payload directly to API as a separate subcase.
- Expected: duplicate rejected (409 ISBN_DUPLICATE); invalid values rejected by form or API, no invalid insert; valid unique record created and list refreshed. No silent truncation. Verify counts/fields after each run.
- Postcondition: only valid unique title exists; restore seed. Candidate automation: catalogValidation.test.js, CatalogInventory.n5.test.jsx, books/db integration tests. Status: pending live.

### TC-12 — Verify title deactivation when no copies or active reservations exist
- Trace: FR-F02-03; BR-09; technique DT, ST; priority P0.
- Preconditions: Librarian; active disposable title T without copies or active reservations.
- Steps: locate T in SCR-03; confirm Delete; inspect DELETE /api/books/:id and persisted title/active catalog.
- Expected: 200; successful deactivation, title inactive and absent from active catalog; no unrelated records changed. Restore seed.
- Candidate automation: server db.integration.test.js. Status: pending live.

### TC-13 — Verify title deletion rejection when copies or active reservations exist
- Trace: FR-F02-03; BR-09; technique DT; priority P0.
- Preconditions: Librarian; title with a physical copy, and independent fixture with active reservation where supported.
- Steps: attempt deletion from SCR-03; separately send DELETE /api/books/:id to verify server guard regardless of client precheck; repeat for active reservation subcase.
- Expected: UI explains BR-09; server rejects with 409 TITLE_IN_USE; title stays active; copies/reservations unchanged. Restore seed.
- Candidate automation: server db.integration.test.js. Status: pending live.

### TC-14 — Verify copy counters and shelf locations when inventory changes
- Trace: FR-F02-04, FR-F04-03; technique UC, ST; priority P1.
- Preconditions: Librarian; title T with known counts and shelf locations.
- Steps: register unique copy on shelf A; refresh SCR-03/04 and book detail; edit shelf to B; change permitted status Available to Damaged; refresh after each change.
- Expected: total increases by one on registration; available increases by one, then decreases by one after status transition; shelf set reflects current copy locations (other copies may still occupy A); no negative counts; other titles unchanged. Restore seed.
- Candidate automation: server books.test.js, db.integration.test.js. Status: pending live.

### TC-15 — Verify copy registration when barcode and shelf are valid
- Trace: FR-F03-01; technique UC, EP; priority P0.
- Preconditions: Librarian; existing active title T; unique barcode B; valid nonempty shelf S.
- Steps: SCR-04 select T, Register copy; enter B and S, submit; inspect POST /api/books/:id/copies, inventory reload and persisted copy.
- Expected: 201; one new copy linked to T, barcode B, shelf S, status Available; success notice and refreshed inventory. Restore seed.
- Candidate automation: CatalogInventory.n5.test.jsx, server db.integration.test.js. Status: pending live.

## Part B — Original N5 assignment scenarios mapped to master IDs

Original assignment TC-11 → master TC-27 (also TC-26 for no queue); TC-12 → TC-28/29; TC-13 → TC-30/31; TC-14 → TC-31; TC-15 → TC-33 (TC-34 for expiry). Labels in parentheses are assignment aliases, not additional master IDs. Vinh to confirm final document merge. All are P0, consistent with master. Use a controlled clock for exact timestamp checks.

### Master TC-27 (assignment TC-11) — Verify return and hold allocation when an eligible FIFO queue exists
- Trace: FR-F05-04/05, FR-F06-03/04, BR-07/08; technique ST, DT, BVA; priority P0.
- Preconditions: active loan on copy C, title T, eligible active Readers A/B waiting Pending, A earlier than B, no other eligible Available copy. Librarian session.
- Data: barcode C; condition Good; timestamp t; A/B distinct IDs.
- Steps: inspect staff queue and loan; return C via SCR-08 / `POST /api/loans/return` with `{barcode,condition:"Good",conditionNotes:""}`; inspect SCR-10 and persisted records.
- Expected: 200; loan returned once; C Reserved; A Ready, B Pending, B position 1; heldCopyId=C; expiry minus readyAt exactly 72h; UI displays hold recipient and deadline. Repeat return: 409, no second mutation. Alternate with no eligible queue: C Available, hold null; Damaged/Lost condition: no new Ready hold.
- Postcondition: loan returned, at most one Ready hold per copy, no active loan on C. Restore fixture.
- Automation mapping: `tests/integration/circulation-hold-fifo.test.js`, `src/server/tests/reservations.test.js`, N3 `CirculationDesk.test.jsx` (UI subset). Live execution pending.

### Master TC-28 (assignment TC-12) — Verify renewal when a loan is eligible and reject a second renewal
- Trace: FR-F05-06, BR-03, UC-09; technique DT/BVA; P0.
- Preconditions: active Reader owns loan L; future dueAt D; renewedAt null; no Pending reservation on title.
- Steps: Reader sends `POST /api/loans/:id/renew` with `{}`; inspect returned dueAt and dashboard; repeat; separately reset fixtures and try overdue by 1ms or Pending reservation.
- Expected: first 200, dueAt D +14 days, renewalsCount 1, copy Borrowed; second 422 RENEWAL_LIMIT_EXCEEDED; overdue 422 OVERDUE_RENEWAL_DENIED; queued 422 PENDING_RESERVATION_EXISTS. No rejected mutation; exact dueAt=t is not overdue according to current backend.
- Postcondition: one extension maximum, rejected operations leave data unchanged. Restore fixture.
- Automation mapping: `src/server/tests/loans.unit.test.js`, N3 DT-REN-04–10. Live execution pending.

### Master TC-30 (assignment TC-13) — Verify reservation creation when Available count is zero
- Trace: FR-F06-01/02/03, BR-05/06; technique EP, DT, BVA; P0.
- Preconditions: active Reader without overdue, same-title loan or hold; fewer than two active reservations; target title T has no Available and at least one Borrowed/Reserved copy.
- Steps: confirm live availability; Reader sends `POST /api/reservations` with `{titleId}`; inspect `GET /api/reservations/me` and staff queue. Repeat independently with one Available copy.
- Expected: 201, Pending with FIFO position, no new loan or direct copy transition; Available alternate 422 COPY_AVAILABLE with no reservation created. If no circulating copies, 422 NO_CIRCULATING_COPY.
- Postcondition: valid case exactly one Pending reservation; rejected case unchanged. Restore fixture.
- Automation mapping: `src/server/tests/reservations.test.js`, N3 DT-RES-03/04/11–13. Live execution pending.

### Master TC-31 (assignment TC-14) — Verify reservation limit when Reader already has two active reservations
- Trace: FR-F06-02, BR-06; technique BVA, DT; P0.
- Preconditions: active eligible Reader, distinct target title with zero Available and circulating copy; two existing active reservations (Pending/Ready), no duplicate target.
- Steps: send reservation request for third distinct title; inspect own reservations and database; reset and try with one active reservation; separately verify terminal reservations do not count.
- Expected: 422 RESERVATION_LIMIT at two, no insert; with one active and other guards satisfied, 201 and active total two. Terminal records do not consume an active slot.
- Postcondition: active count never exceeds two through accepted requests. Restore fixture.
- Automation mapping: `src/server/tests/reservations.test.js`, N3 DT-RES-10/12. Live execution pending.

### Master TC-33 (assignment TC-15) — Verify Ready cancellation when owner cancels before expiry
- Trace: FR-F06-05, BR-07/08; technique ST, DT, BVA; P0.
- Preconditions: Ready hold H for A on C, deadline in future, B next eligible Pending for same title; A authenticated as Reader.
- Steps: A sends `DELETE /api/reservations/:id`; inspect staff queue and database; repeat cancellation; separately try other Reader; repeat with no eligible next entry.
- Expected: 200 Cancelled; B becomes Ready on C atomically with fresh 72h deadline, C stays Reserved. Repeat terminal cancellation 409 RESERVATION_NOT_ACTIVE; other Reader 403 FORBIDDEN without mutation. No eligible next entry: C Available. At/after deadline, late cancellation rejected and expiry handled by sweep per Q3; verify on controlled clock separately.
- Postcondition: no double allocation; original hold terminal; next eligible queue state consistent. Restore fixture.
- Automation mapping: `tests/integration/circulation-hold-fifo.test.js`, Q3 ST-R4/R8. Live execution pending.

## Review and evidence gates
- Preserve `04a` and `04e`; PM owns the final merge of master IDs. Part B is a supplemental mapping, not a second definition of TC-11–15. This supplies N5’s missing 04d contribution to DEF-04; it does not close DEF-04 for the whole team.
- Component suites in this package exercise frontend service boundaries; no component test is evidence that a real PostgreSQL mutation passed. Record real API status/body and observed persisted state per subcase. See `evidence/N5-live-review.md`.
- For time-dependent tests, use relative dates or a controlled clock. Do not reuse the expired fixed `baseDue` identified in PR #144 server CI.
