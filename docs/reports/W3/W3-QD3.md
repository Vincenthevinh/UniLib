# W3-QD3 — PA5 source, unit coverage and CI

Owner: Trần Hà Anh Quân. Planned D5, 18 Dec 2026; evidence prepared 23 Dec 2026. Baseline main 6dcdc2b.

- [Section 2.1 Source Code and Structure](../../pa5/03a-implementation-source-structure.md) maps tracked folders to PA3.
- [Section 3.4 Unit Tests and Coverage](../../pa5/04d-testing-unit-coverage.md) uses actual main CI job logs; the runner counts are 434 backend, 254 frontend, plus 6 separately invoked PA4 integration tests. PM section ownership kept because PA5 README assigns §3.4 to Vinh while the W3 plan assigns evidence preparation to Quân.
- [Section 3.6 Continuous Integration](../../pa5/04f-testing-ci.md) documents five jobs, successful QC4 PR #175 and the latest inspected main run; evidence excerpts accompany it.
- No PA5 release tag found in fetched refs; VC5 release and required quality-gate configuration remain separate owner tasks. No changes to submission DOCX or runtime code.

AI assistance: reviewed Git history, inspected GitHub Actions job/log/artifact metadata, drafted and checked links; human peer review pending. Planned vs execution dates are distinct. Screenshots of the actual GitHub QC4 PR run and both local coverage HTML reports are included. CI links and log excerpts are the primary remote evidence.

## Evidence refresh (30 Dec 2026, ICT)

[Main CI run 52524182275](https://github.com/Vincenthevinh/UniLib/actions/runs/52524182275), SHA `78ee2e7`: all five jobs passed. Backend Jest: 22 suites, 437/437 tests; separate PA4 integration: 3 suites, 6/6 tests. Frontend: 29 test files. Backend service coverage (statements / branches / functions / lines): 96.55 / 85.50 / 97.33 / 96.55%. Frontend coverage: 90.20 / 80.22 / 79.05 / 90.20%. E2E: 16/16 invocations (eight scenarios repeated twice). The backend-coverage, frontend-coverage and playwright-report artifacts were present.

[PA5 tag v1.0.0-pa5](https://github.com/Vincenthevinh/UniLib/releases/tag/v1.0.0-pa5) points to `4fed2a3` and its [tag CI](https://github.com/Vincenthevinh/UniLib/actions/runs/51331615924) passed before the DEF-01 change. The later [PR #194](https://github.com/Vincenthevinh/UniLib/pull/194) performance evidence must not be attributed to the earlier tag. Required-check enforcement is pending repository-owner action; public deployment DB connectivity is blocked (see QC5).
