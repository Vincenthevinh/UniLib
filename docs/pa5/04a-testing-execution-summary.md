## Test Execution Summary — PA5 §3.1

* **Owner (Duy nhất):** Nguyễn Phan Thế Vinh (23127520 — Backend Lead · PM)
* **Deadline:** D6 (19/12/2026)
* **Vị trí trong DOCX:** Testing > Test Execution Summary
* **Evidence consolidation:** W3-ND2, 23/12/2026; PM ownership retained. This entry fills the previously blank template using verified CI logs, not an independent test run or signed release approval.

### Baseline and execution statistics

Latest inspected main: `e910b234d4f4bc5787cfea962ac4089e4b8a4f0b` (merge NC4 #177). [CI run 51237494115](https://github.com/Vincenthevinh/UniLib/actions/runs/51237494115) — all five jobs successful. Backend uses disposable PostgreSQL; Playwright runs eight canonical scenarios twice. Counts below are test invocations, not unique PA4 master IDs. Planned means the enumerated tests selected in this specific CI run, not an estimate of all planned manual testing.

| Level / scope | Planned | Executed | Passed | Failed | Blocked |
|---|---:|---:|---:|---:|---:|
| Unit/component — frontend Vitest (28 files) | 253 | 253 | 253 | 0 | 0 |
| Backend unit + integration — Jest (22 suites; 19 unit-path, 3 DB integration-path) | 434 | 434 | 434 | 0 | 0 |
| Integration — additional PA4 DB suites (3 suites) | 6 | 6 | 6 | 0 | 0 |
| System — focused Playwright (8 scenarios × 2) | 16 | 16 | 16 | 0 | 0 |
| **Automated CI total** | **709** | **709** | **709** | **0** | **0** |
| Acceptance / manual UAT | Not enumerated in CI | Not verified | N/A | N/A | Not verified |

The backend Jest output reports a combined unit/integration count; the 434 are not split into guessed per-level subtotals. The separate PA4 invocation and E2E repeats may cover overlapping behavior. No skipped tests appear in these runner totals. No separate UAT count can be inferred from the CI run.

Other evidence outside this CI run: AC3 legacy Reader E2E local run 8 executed, 5 passed, 3 failed (historical); PA4 k6 measurement P95 1.11s, above target. These are not added to the CI total. Full manual accessibility, Lighthouse/performance and deployment recovery were not established by this gate.

### Reconciliation with §3.2 and §3.3

| Master scope | Total | Pass | Fail | Blocked | Pass rate |
|---|---:|---:|---:|---:|---:|
| TC-01..40 | 40 | 36 | 4 | 0 | 90% |

- TC-02/03: correct HTTP rejection but runtime codes differ from frozen contract (DEF-03).
- TC-39: unresolved last observed performance failure (DEF-01).
- TC-40: last observed responsive/LCP failures; remaining NFR evidence incomplete (DEF-02, DEF-06).
- §3.3: 8 registered defects, 6 open and 2 fixed with merged PRs. Automated CI PASS does not invalidate these requirement-level and historical failures.
- The 40-row register is complete; there is no claim that 40 manual tests were newly executed or that 709 unique requirements passed.

### PA4 exit criteria assessment

Reference: [PA4 §2 Entry & Exit Criteria](../pa4/02c-entry-exit-defects-schedule.md).

| Criterion | Evidence and result |
|---|---|
| Integration 100% pass twice consecutively with reset between runs | PASS for available CI invocations (latest 434/434 + 6/6; previous main CI also 434/434 + 6/6). Exact consecutive reset sequence for independent PA4 integration command not separately established; partial evidence for full criterion. |
| Full backend DB/design checks | Backend CI coverage/DB commands passed. Schema checks reported by owner handoffs; current logs used for runner counts. |
| Checkout/return/hold/FIFO/expiry and concurrency | Verified in executed DB suites and VC2/QC3 handoff; PASS at covered scope. |
| NFR-01 load test: P95 ≤ 1000ms, error rate <1%, check rate >99% | FAIL last observed P95 1110ms; no comparable current rerun. DEF-01. |
| Five full demo flows pass twice on clean environment | Focused eight scenarios passed twice; broader full-demo acceptance not independently demonstrated by this gate. NOT VERIFIED. |
| NFR-02/06/07 thresholds or explicit pending measurement | Known LCP/responsive issues; record remaining performance, accessibility, recovery checks and retest plan in §3.3. PARTIAL. |
| Release: no open P0/P1; approved tracked deferrals; reviewed handoffs | NOT MET; DEF-04 remains P1 documentation review; DEF-03 issue submission failed HTTP 403; no PM/Tech Lead release sign-off inferred. |

**Overall PA4 release exit criteria: NOT MET.** CI quality gate is green, documentation reconciliation is complete; unresolved defects and unverified acceptance measurements remain transparent. Do not promote a green CI run to signed UAT/release acceptance.

### Evidence

- [Current backend job](https://github.com/Vincenthevinh/UniLib/actions/runs/51237494115/job/158265599708), [frontend job](https://github.com/Vincenthevinh/UniLib/actions/runs/51237494115/job/158265600206), [Playwright job](https://github.com/Vincenthevinh/UniLib/actions/runs/51237494115/job/158265600156), [previous main CI](https://github.com/Vincenthevinh/UniLib/actions/runs/51231939002).
- [§3.2 results](04b-testing-case-results.md), [§3.3 defects](04c-testing-defect-list.md), [W3-ND2 report](../reports/W3/W3-ND2.md).
- [AC3 handoff](../reports/W3/W3-AC3.md), [QC3 handoff](../reports/W3/W3-QC3.md), [VC2 handoff](../reports/W3/W3-VC2.md), [V5-W2 defect triage](../reports/W2/V5-W2.md).
