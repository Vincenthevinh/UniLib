# Báo cáo Bàn giao Kỹ thuật W3 — W3-ND2

## Thông tin chung (Metadata)

- **Task:** W3-ND2 — PA5 §3.2 Test Case Results TC-01..40 + §3.3 Defect List · DOCS.
- **Owner:** Nguyễn Thanh Thảo Nguyên (T05) — Frontend Staff/Admin / QA.
- **Kế hoạch:** D6 · 19/12/2026 · 4h; evidence reviewed 23/12/2026, not backdated.
- **Baseline:** main `e910b234d4f4bc5787cfea962ac4089e4b8a4f0b`.
- **Proposed branch:** `pa5-nd2-nguyen` from latest main. **PR:** pending, not created. **Proposed reviewer:** Vinh (PM/§3.1), Quân (API), Ánh (UI/NFR); not assigned or signed off yet.

## 1. Goal and outcome

40/40 master IDs recorded: **36 Pass, 4 Fail, 0 Blocked** (90% pass). 8 defect entries, 6 open, 2 fixed with merged PRs. Actuals from CI log/test assertion inspection and owner handoffs; historical fail explicitly marked, no fabricated test runs. Automation column refreshed without changing any master IDs/expected outcomes. All dependencies integrated in main at the evidence cutoff:

| Dependency | PR on main | Evidence |
|---|---|---|
| VC1 | #155 | auth/users/checkout, real DB and revocation |
| VC2 | #157 | renewal/overdue/concurrency |
| QC2 | #161 | catalog/copies/search |
| QC3 | #174 (original #162 stacked) | reservation decision rules/FIFO |
| AC3 | #172 | UC01/UC10 |
| NC3 | #171 | UC07/UC08 |

QC4 #175 integrated focused E2E gate. No dependency merge outstanding at inspected SHA. Remote concurrent edits after snapshot are not excluded; use latest main and check patch before commit. No shared code touched. At the requester's direction, the unfilled §3.1 template is populated as a coordinated documentation contribution, preserving its PM ownership and using the same CI evidence; no PM sign-off is claimed.

## 2. File changes

| Path | Change |
|---|---|
| `docs/pa5/04a-testing-execution-summary.md` | Populate §3.1 with CI results, master-row reconciliation and PA4 exit gate assessment |
| `docs/pa5/08-ai-usage-log.md` | Append W3-ND2 AI usage entry only |
| `docs/pa5/03-test-case-results.md` | New — requested full 40-row report |
| `docs/pa5/03-defects.md` | New — requested defect register and API issue draft |
| `docs/pa5/04b-testing-case-results.md` | Populate canonical existing PA5 assembly template; exact mirror of 03 results |
| `docs/pa5/04c-testing-defect-list.md` | Populate canonical existing PA5 assembly template; exact mirror of 03 defects |
| `docs/pa4/04a-tc-list.md` | Automated? column only |
| `docs/reports/W3/W3-ND2.md` | This handoff incl AI log |

The assignment names 03-* while PA5 README/assembly uses 04b/04c; both requested and canonical filenames supplied, byte-identical per pair. Include one copy per section in DOCX. Shared AI-log entry appended without altering prior entries.

## 3. Verification and actual results

### Evidence inspected (read-only)

- GitHub repository tree/content at baseline SHA, PR list/merge status, issue list/labels, Actions runs/jobs/logs; source/test assertions and owner reports cross-checked.
- CI [run 51237494115](https://github.com/Vincenthevinh/UniLib/actions/runs/51237494115): backend 434/434 (22 suites) + PA4 DB integration 6/6 (3 suites); frontend 253/253 (28 files); Playwright 16/16 (8 scenarios repeated twice). CI green at baseline. Counts are runner-level, not master rows.
- AC3 report separately records legacy Reader E2E 5/8 (3 failures), not current focused CI.
- No local npm, Playwright, k6/Lighthouse, production DB or deployment recovery tests run for ND2. Do not claim otherwise.
- API issue creation retried through GitHub API with the existing bug label; HTTP 403; api-defect label missing. Issue draft and required action in defect register.

### Documentation checks (executed on clean downloaded baseline)

`git diff --check`; scripted compare of all non-Automated? cells in PA4 against baseline; exactly TC-01..40 unique; recompute status totals; all failed rows link valid defect IDs; all Fixed entries include verified merged PR links; mirror byte equality; patch apply check against clean baseline. See delivery README for repeatable commands. No actual product behavior changes.

| Acceptance criterion | Result |
|---|---|
| 40/40 master TCs have status | PASS — 36/4/0 |
| Every Fail has defect ID; Fixed has PR | PASS — verified against register and merged PRs |
| Numbers match Vinh §3.1 | PASS — populated §3.1; 709/709 CI executions and 36/4/0 master-row totals cross-checked |
| Verify CI | PASS — inspected green baseline logs; not a new ND2 test execution |
| API defect logged with label | BLOCKED — GitHub issue create 403; PM action required |

Overall: all three requested ND2 documentation acceptance criteria PASS. Documents are complete for submission without waiting on any dependency. External issue creation remains blocked by GitHub permissions, not by missing documentation. The release gate is NOT MET; no new product fixes, performance test, UAT, or PM approval are claimed.

## 4. Remaining issues / handoff

- Vinh: §3.1 already populated and numerically reconciled; retain PM review at normal PR review. DEF-03 issue body is ready; creating/labeling it requires GitHub permissions.
- Quân: comparable TC-39 load retest; unresolved last measured P95 1.11s.
- Ánh: TC-40 LCP, responsive overflow and legacy regression, full manual/NFR evidence.
- Group: confirm DEF-04 detailed-spec crosswalk, sign off and consolidate AI usage. Do not include both filename aliases in assembled DOCX.
- Review branch diff and latest main before PR. No commit/push/merge on remote was done by ND2.

## 5. AI Usage Log

| Tool | Purpose | Prompt summary | Verification / human action |
|---|---|---|---|
| ChatGPT | Consolidate evidence, classify defects, generate PA5 docs and DOCS-only patch | W3-ND2: map 40 PA4 TC to CI and owner handoffs, retain frozen expected behavior | Cross-checked GitHub baseline SHA, actual log counts, source assertions and merged PRs; reconcile §3.1–3.3; disclose API issue creation blocked; reviewer to verify mapping and acceptance before sign-off |

## 6. Sign-off

Owner: pending human approval. Reviewer: Vinh / Quân / Ánh proposed, pending. PR link to update after creation.
