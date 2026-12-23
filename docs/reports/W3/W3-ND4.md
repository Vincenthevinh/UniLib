# W3-ND4 — AI Usage Log + Testing slides

**Owner:** Nguyễn Thanh Thảo Nguyên · T05 · DOCS · planned D8 21/12/2026 · actual 23/12/2026.
**Baseline:** main `18f226aeeba4e10b6b48772ba111353bf52f9f8b` (merge #188 VC5 handoff). ND2 merged (#180), dependency satisfied for §3 snapshot. ND3 #189 was open when inspected.

## Outcome

- Consolidated documented AI use for all four members, with evidence and per-person confirmation fields. Canonical log is `08-ai-usage-log.md` (PM owner); added two rows only, preserving all existing rows and using IDs 28/29 to avoid the pending ND3 row 27. No reassignment of ambiguous historical rows.
- Prepared exactly four editable PowerPoint slides (test plan, results, defects, automation/CI), with source references in footers and detailed speaker notes.
- No production code, test, config, data, expected output or release status changed. Not a new application test run or deployment approval.

## Changed files

| Path | Change |
| --- | --- |
| `docs/pa5/07-ai-usage-log.md` | New §7 summary, evidence, confirmation and reminder |
| `docs/pa5/08-ai-usage-log.md` | Two new AI disclosure entries; historical rows preserved |
| `docs/pa5/presentation/W3-ND4-testing.pptx` | New four-slide Testing section |
| `docs/reports/W3/W3-ND4.md` | Handoff |

Existing `07-project-presentation.md` remains untouched (Ánh owns overall deck); PM owns final PA5 DOCX and canonical AI log.

## Verification / commands

- Read GitHub main tree, repo guidance, API contract, PA4 04a, PA3 screen specs, Figma image paths, §3 source files and W3 handoffs via GitHub connector. Inspected PR and CI job metadata.
- Recounted 40 master TC rows/8 defect rows and checked arithmetic against CI: 434 + 6 + 253 + 16 = 709. Run [51237494115](https://github.com/Vincenthevinh/UniLib/actions/runs/51237494115): 5/5 jobs successful. Coverage run [51256422276](https://github.com/Vincenthevinh/UniLib/actions/runs/51256422276) separately identified.
- Built slide section with Node and Artifact Tool; rendered four slides, checked each visually; package/layout/import validation PASS (4 slides, 4 notes parts, zero findings/warnings).
- Verified DOCS-only generated patch with `git diff --cached --check` and `git apply --check` against a local copy of the inspected log baseline. Actual mergeability/CI on latest remote requires PR.
- No new runtime tests executed in this documentation task. No secret, passwords, or personal data beyond team names already documented.

| Acceptance / verification | Result | Evidence |
| --- | --- | --- |
| All four members have at least one AI usage entry | PASS (4/4 evidence-based) | [§7 summary](../../pa5/07-ai-usage-log.md), [canonical log](../../pa5/08-ai-usage-log.md) |
| Four Testing slides match §3 | PASS | [deck](../../pa5/presentation/W3-ND4-testing.pptx); 36/40, 709/709, 8 defects (2 fixed / 6 open), 16/16 E2E |
| Each member confirms own disclosure | PENDING (0/4 new confirmations evidenced) | Confirmation table in §7; ask Vinh, Quân, Ánh and Nguyên |
| Final integration into shared presentation / PA5 DOCX | PENDING | Ánh / Vinh |
| DOCS-only patch / remote review | Local patch PASS; PR/CI PENDING | Proposed branch below |

## Remaining issues / handoff

- Ask each member to confirm the extracted row and add missing significant AI uses; cannot assert no other uses or D7 reminder delivery. PM should resolve ambiguous historic Member cells and duplicate historic row IDs, and merge the ND3/ND4 disclosures without replacing the log.
- Slide numbers deliberately reference §3 snapshot rather than newer VC5 release totals (718 invocations). If §3 is re-baselined, update slide totals and labels together. Manual UAT, staging smoke and open defects are not marked resolved by this task.
- Proposed PR: `pa5-nd4-nguyen-docs` → `main`; [compare/create PR](https://github.com/Vincenthevinh/UniLib/compare/main...pa5-nd4-nguyen-docs?expand=1) (not yet created or pushed by this work).
- Proposed reviewers: Vinh (PM, AI log and §3), Ánh (presentation), Quân (AI disclosure, coverage/CI); each member confirms their own row. Final acceptance is pending human verification.
