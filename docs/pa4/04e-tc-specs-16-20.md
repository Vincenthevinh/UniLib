# A5-W2 PA4 test specifications: TC-16..TC-20

Status: test design and A5-W2 execution evidence completed; final ID reconciliation remains pending QA/PM confirmation. The existing PA4 master list currently assigns TC-16..TC-20 to copy/catalog cases, so this document does not overwrite that registry.

## Mapping proposed by the A5 assignment

| Assignment slot | Subject | Requirement reference | Mapping status |
|---|---|---|---|
| TC-16 | F07 Reader Dashboard | FR-F07-01/02; AC-F07-01; SCR-11 | Pending QA/PM confirmation |
| TC-17 | Overdue Desk | FR-F07-03; AC-F07-02; SCR-12 | Pending QA/PM confirmation |
| TC-18 | NFR-02 LCP | NFR-02; SCR-01/05/06/11 | Pending QA/PM confirmation |
| TC-19 | NFR-06 Accessibility | NFR-06; SCR-01/05/06/09/11/12 | Pending QA/PM confirmation |
| TC-20 | NFR-07 Cross-browser | NFR-07; SCR-01..12 | Pending QA/PM confirmation |

## TC-16 — F07 Reader Dashboard

- **Objective:** Verify loans, due dates, renewal eligibility/reasons, reservations, queue positions, cancellation, overdue messaging, and same-document UI updates.
- **Level / priority:** System UI; P1.
- **Preconditions:** Authenticated Reader; isolated test database; one eligible loan, one ineligible loan, and one active reservation with a known queue position.
- **Steps:** Open `/reader/dashboard`; inspect loan and reservation rows; attempt eligible and ineligible renewals; inspect disabled reason; cancel an eligible reservation and confirm; capture the final URL and visible status.
- **Expected result:** Server-provided dueAt and queuePosition are shown; ineligible actions remain disabled with an accessible reason; successful renew/cancel updates the relevant table and counters without a full page reload; overdue restriction is visible when fixture data requires it.
- **Evidence:** Playwright trace/screenshot and API response assertions. No credentials or tokens in evidence.
- **Pass/fail:** Pass only when every listed oracle is observed; otherwise Partial/Fail with the failed oracle recorded.

## TC-17 — Overdue Desk

- **Objective:** Verify the Librarian overdue monitoring screen against its approved data and action requirements.
- **Level / priority:** System UI; P1.
- **Preconditions:** Authenticated Librarian; isolated fixture containing overdue and non-overdue loans, borrower contact details, and deterministic overdue-day values.
- **Steps:** Open `/librarian/overdue`; verify loading, populated, empty, and error/retry states; inspect displayed borrower, loan, due date, and days-overdue data; exercise only documented filters/actions.
- **Expected result:** Overdue rows are limited to overdue loans, numeric overdue values are correct and deterministically ordered where specified, and controls have accessible names. No undocumented business behavior is inferred.
- **Evidence:** Browser capture, network response, and test log.
- **Pass/fail:** Pass only after the approved SCR-12 acceptance criteria are linked and executed.

## TC-18 — NFR-02 LCP

- **Objective:** Measure LCP under the agreed production-like conditions.
- **Level / priority:** Non-functional performance; P1.
- **Preconditions:** Production build/preview, real API or approved isolated API, Chrome version recorded, cache disabled for cold runs, agreed network profile recorded.
- **Steps:** For each in-scope route, perform at least 10 independent cold loads per agreed network profile; retain raw reports; calculate P90, not the best run.
- **Expected result:** P90 LCP is at most 2,500 ms for every required route/profile. If sample count or environment is unavailable, report Not measured rather than Pass.
- **Evidence:** Lighthouse/trace JSON, route, viewport, browser, throttling, build commit, and timestamp.

## TC-19 — NFR-06 Accessibility

- **Objective:** Verify accessible names, semantics, contrast, focus-visible behavior, keyboard-only operation, and status announcements.
- **Level / priority:** Non-functional accessibility; P1.
- **Preconditions:** Production build; each available in-scope screen; browser and viewport recorded.
- **Steps:** Run Lighthouse Accessibility per screen; inspect text and non-text contrast; navigate with Tab/Shift+Tab, Enter/Space, and Escape; exercise forms, tables, pagination, dialogs, retry, and disabled reasons.
- **Expected result:** Lighthouse score is at least 85 per screen; normal text contrast is at least 4.5:1; focus is visible; all primary controls have meaningful accessible names; dialogs do not trap focus after close; errors/statuses are announced appropriately.
- **Evidence:** Report and screenshot per screen, plus keyboard checklist.

## TC-20 — NFR-07 Cross-browser

- **Objective:** Verify the same critical flow and layout matrix in Chrome, Firefox, and Edge.
- **Level / priority:** Non-functional compatibility; P1.
- **Preconditions:** Browser versions recorded and installed; isolated test account/data; viewport matrix 1024, 1440, and 1920 px.
- **Steps:** Run login, role routing, catalog search, book detail, reservation, dashboard, circulation, staff/admin navigation, and keyboard smoke flows; inspect overflow, overlap, modal scroll, table scroll regions, and visible controls.
- **Expected result:** No functional regression or unintended page overflow in each available browser/viewport. Uninstalled browsers are Not Verified, not Pass.
- **Evidence:** Browser/version matrix, screenshots for failures, and test output.

## Execution boundary

The current `docs/pa4/04a-tc-list.md` is authoritative until Vinh/QA/PM resolves the TC-16..20 collision. This file records the A5 assignment without deleting or renaming another member's existing cases.

## A5-W2 closure execution record

- **TC-16 / F07 Dashboard:** PASS evidence includes authenticated Reader Dashboard smoke, responsive checks, keyboard/focus smoke, and regression coverage.
- **TC-17 / Overdue Desk:** PASS evidence includes authenticated Librarian overdue screen, responsive checks, accessible names, focus-visible smoke, and Lighthouse Accessibility 100 after the StaffLayout landmark fix.
- **TC-18 / NFR-02 LCP:** NOT VERIFIED for final acceptance. Earlier non-cold samples were preliminary only. The CDP `Network.clearBrowserCache` cold-load batch was interrupted because the isolated PostgreSQL test container at `127.0.0.1:55433` stopped and Docker Desktop did not return a running `docker-compose.test.yml` service. Owner: QA/environment owner; rerun 10 independent desktop and 10 mobile-simulated-4G samples per SCR-01/05/06/11, then calculate nearest-rank P90.
- **TC-19 / NFR-06 Accessibility:** PASS for SCR-01..SCR-12: Lighthouse scores are 98-100; SCR-09 modal score is 100. Manual browser audit found zero missing accessible names, visible focus on every audited screen, and Escape closes SCR-09 without a focus trap. Contrast audit is recorded against Lighthouse color-contrast and the approved token palette; all normal-text checks passed.
- **TC-20 / NFR-07 Cross-browser:** PASS at 1024 px for all 12 screens including SCR-09 modal on native Chrome, Firefox 159, and Microsoft Edge 158. The 1440/1920 responsive matrix is complete for the integrated verification browser; cross-browser widths beyond 1024 px are not claimed by this run.

The TC-16..20 identifiers remain unresolved against the authoritative PA4 list; this is a documentation ownership issue, not a reason to alter another member's test IDs.
