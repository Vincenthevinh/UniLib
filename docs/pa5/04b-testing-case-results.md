# §3.2 Test Case Results — UniLib PA5 (W3-ND2)

**Owner:** Nguyễn Thanh Thảo Nguyên — T05 · **Planned:** D6, 19/12/2026 · **Evidence cutoff:** 23/12/2026.

**Baseline:** main `e910b234d4f4bc5787cfea962ac4089e4b8a4f0b`; [CI run 51237494115](https://github.com/Vincenthevinh/UniLib/actions/runs/51237494115). Master IDs and expected behavior follow [PA4 04a](../pa4/04a-tc-list.md), [frozen API contract](../api/contract-w2.md), [UI specifications](../pa3/06-ui-screen-specs.md) and relevant PA4 detailed specifications. Legacy detailed-spec numbering is reconciled through [review-log](../pa4/review-log.md), not renumbered here.

**Status rule:** Pass = matching executed test/assertion evidence at the stated scope; Fail = observed mismatch against requirement (including last-observed unresolved failure when no newer rerun exists); Blocked = insufficient evidence without a known failure. A green test runner is not proof that all contract expectations or all manual/NFR checks passed. Where a grouped TC contains a known failure, the row remains Fail. Test IDs below count master rows, not individual automated assertions. This is a consolidated review, not a fresh execution by ND2.

| Test case | Actual result (verified scope) | Status | Defect ID | Evidence |
|---|---|:---:|---|---|
| TC-01 | Valid username/email login returns 200 and JWT with role/identity, no password hash; Reader navigates to catalog and authenticated profile loads. | Pass | — | BE auth; E2E UC01 main |
| TC-02 | Wrong password/unregistered identity returns 401 with generic message and no token; UI stays on login. Runtime code UNAUTHENTICATED differs from frozen INVALID_CREDENTIALS. | Fail | DEF-03 | BE auth; E2E UC01 exception; contract §3.1 |
| TC-03 | Inactive login returns 403, no token; existing token denied after deactivation; Login component shows denial. Runtime FORBIDDEN differs from frozen ACCOUNT_INACTIVE. | Fail | DEF-03 | BE auth/F01; FE Login; contract §3.1 |
| TC-04 | Protected requests without/with invalid token return 401; wrong role denied 403. | Pass | — | BE rbac/auth |
| TC-05 | Checkout blocked at 3 active loans or overdue; BR-01/04 errors retained. Real UI shows checkout rejection for ineligible Reader. | Pass | — | BE loans.unit; FE CheckoutErrors; E2E UC07 exception |
| TC-06 | Valid Admin-created account persists; valid minimum username/password boundaries accepted. | Pass | — | BE users/F01; VC1 |
| TC-07 | Duplicate username/email and invalid role/length/email rejected; invalid writes do not create users. | Pass | — | BE users/F01; VC1 |
| TC-08 | Role/status updates persist via API; FE confirm/cancel, error and refresh cases verified by component tests (not full browser scenario). | Pass | — | BE users/F01; FE AdminUsers.n5; NC2 |
| TC-09 | Logout revokes presented token; reuse returns 401; session clearing and stale-token guard pass FE regression. | Pass | — | BE auth/F01; FE session/staff.nc2; VC1/NC2 |
| TC-10 | Canonical title create/update persists valid metadata; legacy projection shares records. | Pass | — | BE DB Q2 CRUD; FE CatalogInventory.n5 |
| TC-11 | Duplicate ISBN and over-limit metadata rejected; valid bounds persisted. | Pass | — | BE books/DB TC-11; FE catalogValidation |
| TC-12 | Title deactivation allowed without copies/active holds; terminal hold does not block. | Pass | — | BE DB TC-12/13; QC2 |
| TC-13 | Existing copies or active reservation prevent deactivation/deletion; unchanged DB state. | Pass | — | BE DB TC-12/13 and BR-09; QC2 |
| TC-14 | Copy counters and shelf data update with inventory changes. | Pass | — | BE DB TC-14..18; QC2 |
| TC-15 | Valid barcode and shelf register copy; stored record and counters verified. | Pass | — | BE DB TC-14..18; FE CatalogInventory.n5 |
| TC-16 | Duplicate barcode and invalid field bounds rejected; valid limits accepted. | Pass | — | BE DB TC-14..18; FE catalogValidation |
| TC-17 | Valid copy metadata and permitted status edits persist; Reserved guard enforced. | Pass | — | BE DB TC-14..18; QC2 |
| TC-18 | Eligible copy decommission succeeds; active or historical circulation blocks forbidden deletion. | Pass | — | BE DB Q2 BR-09/TC-14..18; QC2 |
| TC-19 | Title/author/category/ISBN search matches; case/accent/literal search verified. Legacy heading assertion remains separate test-maintenance defect. | Pass | — | BE DB TC-19..22; FE Catalog; QC2 |
| TC-20 | Category/availability filters and sorting return matching ordered records. | Pass | — | BE DB TC-19..22; QC2 |
| TC-21 | Page/pageSize boundaries, invalid parameters and out-of-range pages tested. | Pass | — | BE books/DB TC-19..22; QC2 |
| TC-22 | Nonmatching search returns empty result; FE catalog empty-state coverage. | Pass | — | BE books/DB; FE Catalog |
| TC-23 | Eligible Reader checkout succeeds; due date +14 days and persisted loan/copy state verified. | Pass | — | BE F01/loans.unit; E2E UC07 main |
| TC-24 | Inactive Reader and unavailable/invalid copy states rejected; no invalid checkout. | Pass | — | BE F01/loans.unit; VC1 |
| TC-25 | Reserved copy pickup restricted to assigned Reader before deadline; wrong owner/expiry cases denied. | Pass | — | BE PA4 circulation-hold-fifo; DB Q3 |
| TC-26 | Return without eligible hold releases copy to Available and closes loan. | Pass | — | BE F01/loans.unit; E2E UC08 main |
| TC-27 | Good return routes to first eligible FIFO hold (Reserved/Ready); Damaged/Lost do not allocate; staff hold-shelf assertion passed. | Pass | — | BE F05/PA4 FIFO; E2E UC08 alternative |
| TC-28 | Eligible renewal extends due date +14 days once; exact due-date boundary and Librarian renewal tested. | Pass | — | BE F05/loans.unit; VC2 |
| TC-29 | Returned, renewed, overdue, queued, missing/unauthorized loan renewal rejected with expected guard. | Pass | — | BE F05/loans.unit; VC2 |
| TC-30 | Eligible Reader reserves unavailable title; 201/Pending, queue position and persisted dashboard reservation verified. | Pass | — | BE DB Q3/reservations; E2E UC10 main |
| TC-31 | Available/damaged-only, same-title loan, overdue/inactive, duplicate and mixed active-limit guards checked without state mutation. Overdue UI disables Reserve. | Pass | — | BE DB QC3/reservations; E2E UC10 exception |
| TC-32 | Multiple waiters receive FIFO queue order and correct Ready allocation. | Pass | — | BE DB Q3/PA4 FIFO; E2E UC08 alternative |
| TC-33 | Owner cancellation succeeds; reallocation/release follows queue, non-owner denied. | Pass | — | BE DB Q3/reservations; QC3 |
| TC-34 | 72-hour expiry boundary and idempotent reallocation skip ineligible head; countdown logic covered. | Pass | — | BE DB Q3/PA4 FIFO; FE n4Rules |
| TC-35 | Reader dashboard returns active loan/reservation data; matching dashboard component renders data. | Pass | — | BE dashboard/DB; FE Dashboard |
| TC-36 | Overdue flags/restrictions set; checkout/reserve denied, rights restored after return. | Pass | — | BE F05/dashboard; E2E UC07/UC10 exceptions |
| TC-37 | Librarian overdue response includes contact and numeric lateDays order 11,10,3,2,1; FE sort rules pass. | Pass | — | BE F05/dashboard; FE n4Rules |
| TC-38 | Concurrent same-copy checkout yields one success and one conflict; DB atomicity preserved. | Pass | — | BE PA4 concurrency/DB; VC2 |
| TC-39 | Last observed PA4 k6 (100 VUs, 10,000 titles): P95 1.11s > 1.00s, 0% request failures. No newer comparable load result in reviewed gate. | Fail | DEF-01 | V4/V5-W2; historical measurement |
| TC-40 | Component loading/empty/error checks pass within covered screens; legacy Reader 390px dashboard overflow (391px) observed; PA4 simulated 4G LCP over 2500ms reported. Full accessibility, LCP provenance and deployment recovery not verified in current gate. | Fail | DEF-02, DEF-06 | FE suites; A5/V5-W2; AC3 legacy regression |

## Roll-up and §3.1 reconciliation

| Master rows | Pass | Fail | Blocked | Pass rate |
|---:|---:|---:|---:|---:|
| 40 | 36 | 4 | 0 | 90% |

All 40 IDs accounted for. TC-39/40 carry unresolved historical failures, not a claim of rerun on main. Missing independent TC-40 subchecks remain explicitly unverified. No skipped/blocked master rows does not mean all subcases were exercised. TC-02/03 automated rejection assertions pass while frozen API error codes fail requirement review.

| Runner on baseline CI | Executed | Passed | Failed | Scope |
|---|---:|---:|---:|---|
| Backend Jest incl real DB (22 suites) | 434 | 434 | 0 | Unit + integration |
| Additional PA4 DB integration (3 suites) | 6 | 6 | 0 | Separate command; may overlap logical cases |
| Frontend Vitest (28 files) | 253 | 253 | 0 | Unit/component |
| Playwright (8 scenarios × 2) | 16 | 16 | 0 | UC01/07/08/10 |
| Legacy Reader E2E (AC3 local report, not in current gate) | 8 | 5 | 3 | Historical, separate run |

Current CI totals: 709 executed, 709 passed, 0 failed, 0 skipped reported across the four runner groups; repeated or overlapping test executions are counted by the runner, not as unique master IDs. The [§3.1 execution summary](04a-testing-execution-summary.md) is populated from these same logs and reconciles to **40 master rows: 36 Pass, 4 Fail, 0 Blocked**. Historical Reader run is separate. PA4 exit gate is not met: unresolved defects and manual/NFR/acceptance evidence remain. PM review is not assumed.

## Evidence index

- Baseline CI: [backend job](https://github.com/Vincenthevinh/UniLib/actions/runs/51237494115/job/158265599708), [frontend job](https://github.com/Vincenthevinh/UniLib/actions/runs/51237494115/job/158265600206), [E2E job](https://github.com/Vincenthevinh/UniLib/actions/runs/51237494115/job/158265600156).
- BE shortcuts above: `backend/tests/unit/{auth,rbac,users,books,loans.unit,reservations,dashboard}.test.js`; DB = `backend/tests/integration/db.integration.test.js`; F01/F05 = `f01-f05.integration.test.js` / `f05-f07.integration.test.js`; PA4 = `backend/tests/integration/pa4/{circulation-hold-fifo,concurrency}.test.js`.
- FE shortcuts refer to CI-passed suite filenames under `frontend/src`; E2E = `frontend/e2e/uc01-login.spec.ts`, `uc07-checkout.spec.ts`, `uc08-return.spec.ts`, `uc10-reserve.spec.ts`.
- Dependency handoffs: [VC1](../reports/W3/W3-VC1.md) [#155](https://github.com/Vincenthevinh/UniLib/pull/155); [VC2](../reports/W3/W3-VC2.md) [#157](https://github.com/Vincenthevinh/UniLib/pull/157); [QC2](../reports/W3/W3-QC2.md) [#161](https://github.com/Vincenthevinh/UniLib/pull/161); [QC3](../reports/W3/W3-QC3.md) [#174](https://github.com/Vincenthevinh/UniLib/pull/174); [AC3](../reports/W3/W3-AC3.md) [#172](https://github.com/Vincenthevinh/UniLib/pull/172); [NC3](../reports/W3/W3-NC3.md) [#171](https://github.com/Vincenthevinh/UniLib/pull/171). QC4 gate [#175](https://github.com/Vincenthevinh/UniLib/pull/175).
- Historical performance/defect sources: [V4-W2](../reports/W2/V4-W2.md), [V5-W2](../reports/W2/V5-W2.md), [A5-W2](../reports/W2/A5-W2.md).
- See [defect register](03-defects.md) for remaining/fixed items. Canonical PA5 assembly filename `04b-testing-case-results.md` mirrors this document; include only once in DOCX.
