# W3 Quan acceptance follow-up - 30 Dec 2026 (ICT)

Scope: compare the [project dashboard](https://project-dashboard-cffa7d.netlify.app/) with the main branch at [78ee2e7](https://github.com/Vincenthevinh/UniLib/commit/78ee2e7741a3b19b737f8af684f0b40ff6470ab4). This is a current evidence audit, not a claim of original deadline compliance.

| Task | Result | Evidence / outstanding acceptance |
| --- | --- | --- |
| QC1 | Implementation verified | [QC1](W3-QC1.md), PR #154 merged, tags and root scripts present, current CI green. |
| QC2 | Implementation verified | [QC2](W3-QC2.md), PR #161 merged, TC10-22 passed. Two identical-baseline test:db repetitions not independently established. |
| QC3 | Implementation verified | [QC3](W3-QC3.md), PR #174 merged, TC25 and TC30-34 passed. Three recorded regressions used different baselines; same-baseline repeat verification remains. |
| QC4 | Partial acceptance | [QC4](W3-QC4.md), PR #175 merged, five jobs and three artifacts verified. Owner needs to require quality-gate and demonstrate a failed check blocks merge. |
| QC5 | Local gate passed; staging blocked | [QC5](W3-QC5.md), PR #194 merged; P95 884.33 ms locally, 100 VU/10k titles. Public database down; seed, authorized smoke, deployed SHA and staging P95 not verified. No shared-service load test performed. |
| QD1 | Deliverables verified | [QD1](W3-QD1.md), all five documentation files present. Independent teammate onboarding review not observed. |
| QD2 | Deliverables verified | [QD2](W3-QD2.md), eight missing reports each with six tables, original W03 preserved; index present. Historic attendance/review facts unverified. |
| QD3 | Evidence refreshed | [QD3](W3-QD3.md), PR #182 merged; updated sources, CI, metrics and separate release evidence. |
| QD4 | Deliverables completed | [QD4](W3-QD4.md), sprint DOCX six tables, architecture presentation expanded from two to four slides, layout and package validated; PM/peer presentation integration remains. |

## Current baseline

- [Main CI](https://github.com/Vincenthevinh/UniLib/actions/runs/52524182275): five jobs PASS; 437/437 backend tests, separate 6/6 PA4 tests; 29 frontend test files; 16/16 Playwright invocations.
- Backend service coverage: 96.55% statements and lines, 85.50% branches, 97.33% functions. Frontend: 90.20% statements and lines, 80.22% branches, 79.05% functions.
- [DEF-01 remediation report](DEF-01-remediation.md): local P95 884.33 ms, zero failed HTTP requests. The earlier PA5 tag was created before this fix.
- Staging: frontend HTTP 200; API HTTP 200 but DB down; expected CORS origin HTTP 204. No authentication, seed or remote load test performed.
- Release owner action: recover DB connectivity and verify deployed SHA; provide approved demo credentials privately; perform five-flow smoke; require quality-gate in branch rules and verify fail-closed behavior on an isolated PR.

## Scope of this follow-up

Documentation and Quan's architecture slides only; neither the team's final PA5 DOCX nor existing weekly report DOCX files were edited. AI assistance: ChatGPT/Q1 compared dashboard and Git evidence, inspected GitHub Actions/rules and public health read-only, validated Word table counts, expanded the presentation and updated handoffs. The audit does not establish historical attendance or peer review.

## Follow-up: repeated testing and staging investigation

- QC2 and QC3 repetition gates passed: 3 x 437/437 exact test:db and 3 x 6/6 exact test:integration on the same checked-out merge SHA, from [isolated run 52712133099](https://github.com/Vincenthevinh/UniLib/actions/runs/52712133099).
- QC4 positive CI passed twice on the initial PR head and again on the verification head. Actual shell gate logic passed all five positive/negative cases; mandatory branch-rule enforcement still requires the owner.
- QC5 fresh isolated run: 10,000 titles, 100 VUs, P95 220.50 ms, 0/17,847 HTTP failures, all 35,694 checks passed. [Raw evidence](evidence/W3-QC-20261230/k6-summary.json).
- Staging DB recovered during read-only checks; public catalogue/list/detail available, but keyword/category requests returned HTTP 500. Root cause, actual deployed SHA, authorized accounts, complete authenticated smoke and staging seed are not established. See [QC5](W3-QC5.md) for operator plan.
- Temporary PR-only test workflow removed after execution, to leave the final PR documentation/evidence-only. All app and main source remain unchanged.
