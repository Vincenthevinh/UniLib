## Continuous Integration

**Owner:** Trần Hà Anh Quân — W3-QD3. Planned D5 (18/12/2026); prepared 23/12/2026.

Configuration: [UniLib CI](../../.github/workflows/ci.yml). Triggers: pull requests targeting main and pushes to main. GitHub-hosted Ubuntu runners, Node 22 and pinned npm lockfiles; independent PostgreSQL 16 services for backend and Playwright. No allowed-failure stages.

| Job | Steps / gate |
|---|---|
| repository-checks | Checkout, layout checks, reject unresolved conflict markers. |
| server-ci (backend) | npm ci, ESLint, Jest + service coverage minimum 80% per metric, upload coverage, sequential PA4 PostgreSQL integration. |
| client-ci (frontend) | npm ci, ESLint, Vitest V8 coverage, upload report, Vite production build. |
| e2e (Playwright) | Install dependencies and Chromium; eight canonical UC scenarios twice (16 invocations), isolated DB, one worker, zero retries; upload report. |
| quality-gate | Runs even on failure; requires success of all four dependency jobs. |

**Successful PR run:** [QC4 PR #175](https://github.com/Vincenthevinh/UniLib/pull/175), [Actions 51219127584](https://github.com/Vincenthevinh/UniLib/actions/runs/51219127584): all five jobs completed successfully, PR approved and merged at 08:34 ICT on 23/12/2026. **Baseline main:** [Actions 51256422276](https://github.com/Vincenthevinh/UniLib/actions/runs/51256422276), all five jobs passed; three report artifacts available. [Evidence excerpts](evidence/W3-QD3-ci-evidence.txt) record live GitHub job statuses and coverage log lines. Links are the authoritative GitHub evidence.

The main ruleset was last inspected on 23/12/2026: strict policy true but required_status_checks empty. The workflow quality-gate exists; mandatory merge enforcement requires the repository owner to select it in Settings. See [W3-QC4](../reports/W3/W3-QC4.md). CI success does not certify load test, manual UAT or public staging.

[Successful QC4 PR Actions screenshot](evidence/W3-QD3-ci-pass.png) captured from the actual GitHub run page on 23/12/2026.
