# §3.3 Defect List — UniLib PA5 (W3-ND2)

**Owner:** Nguyễn Thanh Thảo Nguyên — T05. **Evidence cutoff:** 23/12/2026. Same main/CI baseline as [§3.2](03-test-case-results.md).

Existing DEF-01..04 retain V5-W2 IDs/severity/priority. DEF-05..08 are proposed register IDs (not GitHub issue numbers). Severity: High (S2), Medium (S3), Low (S4); security revocation fix classified High. Later classifications are proposed for PM triage. Fixed requires a traceable merged PR; no PR is invented for open items.

| ID | Summary | Severity | Priority | Status | Found by (TC) | Fixed in (PR) | Owner / evidence |
|---|---|---|---|---|---|---|---|
| DEF-01 | Search P95 1.11s exceeds 1.00s NFR-01 at 100 VUs / 10k titles. | Medium/S3 | P2 | Open — retest | TC-39 | — | Quân; V4/V5-W2; no comparable rerun located |
| DEF-02 | Simulated 4G LCP P90 exceeds 2500ms on SCR-01/05/06/11; PA4 report lacks commit provenance. | Medium/S3 | P2 | Open — retest | TC-40a / master TC-40 | — | Ánh; A5/V5-W2; NFR-02 not verified |
| DEF-03 | Login API codes differ: expected INVALID_CREDENTIALS / ACCOUNT_INACTIVE; actual UNAUTHENTICATED / FORBIDDEN. HTTP 401/403, no token and user alerts still correct. | Medium/S3 | P2 | Open | TC-02, TC-03 | — | Vinh/Quân; frozen contract §3.1, auth test/service, V5-W2 |
| DEF-04 | PA4 detailed spec ID collisions/missing 04c/04d. Both files present now; V5 review mapping exists, final ID/DOCX sign-off still pending. | High/S2 | P1 | Open — partial remediation | TC-06..20 (documentation) | — | Vinh/Quân/Nguyên/Ánh; #145/#146 contributed specs; no closure claimed |
| DEF-05 | Legacy Reader E2E stale catalog heading and availability whitespace assertions (test maintenance, not established UI business defect). | Low/S4 | P2 | Open | TC-19/30 related regression | — | Ánh; AC3 legacy reader report 5/8; no new legacy-suite rerun |
| DEF-06 | Reader dashboard responsive overflow at 390px: scrollWidth 391px. | Medium/S3 | P2 | Open — retest | TC-40 | — | Ánh; AC3 legacy reader report; not covered by focused CI |
| DEF-07 | Presented JWT remained usable after logout prior to token-revocation work. | High/S2 | P1 | Fixed | TC-09 | [#155](https://github.com/Vincenthevinh/UniLib/pull/155) | Vinh; VC1 token revocation and CI auth/F01 pass |
| DEF-08 | Time-dependent loan regression assertions used fixed dates, causing false failures. | Low/S4 | P2 | Fixed | Loan regression / TC-28/29 related | [#148](https://github.com/Vincenthevinh/UniLib/pull/148) | Vinh; merged date-relative test fix and current loans suite pass |

**Totals:** 8 registered items: 6 open (including 1 partly remediated documentation item), 2 fixed with merged PRs. 4 failed master rows map to DEF-01/02/03/06. DEF-04/05 are tracked separately rather than falsely failing passing runtime requirements.

## API issue escalation — DEF-03

Issue creation attempted on GitHub twice (including retry on the latest baseline with the existing bug label); API returned HTTP 403 (Resource not accessible by integration). Label `api-defect` was not present in the inspected label list; the issue could not be created or labeled with the current access. No issue ID is claimed. Vinh/Quân: create/label the issue using [GitHub Issues](https://github.com/Vincenthevinh/UniLib/issues/new), after checking for duplicates.

- Title: `[api-defect][DEF-03][P2] TC-02/03 login error codes differ from frozen contract`
- Expected: POST /api/auth/login invalid credentials => 401 INVALID_CREDENTIALS; inactive account => 403 ACCOUNT_INACTIVE.
- Actual: 401 UNAUTHENTICATED / 403 FORBIDDEN; generic error/no token unchanged. Reproduced by inspecting the matching executed test assertions and auth service on baseline, not a new local HTTP run.
- Steps: use disposable seeded account, submit invalid credentials; deactivate a disposable account through admin test setup and attempt login. Compare response code field to §3.1. Do not paste credentials, tokens or production personal data.
- Evidence: [contract](../api/contract-w2.md), `backend/tests/unit/auth.test.js`, `backend/src/modules/auth/auth.service.js`, [CI backend log](https://github.com/Vincenthevinh/UniLib/actions/runs/51237494115/job/158265599708), [V5-W2](../reports/W2/V5-W2.md).
- Acceptance for closure: PM/API owner resolves drift without silently modifying expected results; approved fix PR and real DB/UI regression evidence. ND2 does not change contract, code or assertions.

## Retest / closure notes

- DEF-01: repeat equivalent k6 scenario and attach timestamp, SHA, environment, data size, VUs and P95; require P95 ≤ 1.00s as specified.
- DEF-02: repeat Lighthouse/performance measurements with identified SHA, profile and screen, verify LCP target; collect remaining TC-40 accessibility/recovery evidence independently.
- DEF-04: PM verify crosswalk and final detailed spec IDs before closing; no renumbering by ND2.
- DEF-05/06: run legacy Reader suite independently of focused CI; distinguish assertion maintenance from actual layout repair, link fix PR and retest.
- DEF-07/08: merged fixes evidenced, not reopened solely because older reports predate fixes.
- No new production code changes or defect fixes are included in this DOCS task.

Sources: [V5-W2](../reports/W2/V5-W2.md), [V4-W2](../reports/W2/V4-W2.md), [A5-W2](../reports/W2/A5-W2.md), [AC3](../reports/W3/W3-AC3.md), [VC1](../reports/W3/W3-VC1.md), [PA4 review log](../pa4/review-log.md). Canonical PA5 assembly filename `04c-testing-defect-list.md` mirrors this document; include only once in DOCX.
