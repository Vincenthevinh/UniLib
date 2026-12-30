# W3-QC5 — TC-39 search load retest and staging seed

Owner: Trần Hà Anh Quân. Planned D7, 20 Dec 2026; executed 23 Dec 2026 (ICT). Baseline: [6dcdc2b](https://github.com/Vincenthevinh/UniLib/commit/6dcdc2b05798cf8dbd14c4cadb2108a198529d1c).

## TC-39 / NFR-01 — executed, FAIL

Used the existing [search.k6.js](../../../tests/perf/search.k6.js) unchanged with 10s ramp to 100 VUs, 30s at 100 VUs, 5s ramp down and eight mixed search/filter requests. Seeded the existing [seed-perf-10k.js](../../../backend/scripts/seed-perf-10k.js) on a disposable PostgreSQL 16 database, verified 10,000 titles through both SQL and the API, and confirmed API health. The app ran locally in test mode on Windows with Docker Desktop (k6 v2.4.0 Linux container). Test DB was a new tmpfs container using an alternate loopback port 15432 due to Windows excluding the standard port; the test server used port 14000. No shared database or public API was subjected to the load test.

| Metric | Acceptance | Actual | Status |
|---|---:|---:|---|
| Max VUs | 100 | 100 | PASS |
| Titles | 10,000 | 10,000 | PASS |
| P95 HTTP / custom search | <= 1,000 ms (script strictly < 1,000 ms) | 9,472.52 ms | FAIL |
| HTTP errors | < 1% | 0 / 796 (0%) | PASS |
| Response checks | > 99% | 1,592 / 1,592 (100%) | PASS |

Mean 4,716.23 ms; median 3,969.62 ms; max 11,046.71 ms; throughput 17.59 requests/s. k6 exit 99 (latency thresholds crossed). The previous PA4 P95 was 1.11 seconds (DEF-01). Current measurement is also above the target; differences in host/environment mean the magnitude is not established as a production regression. DEF-01 remains open, not closed by green CI.

Evidence: [raw k6 summary](evidence/W3-QC5/k6-summary.json), [execution excerpt](evidence/W3-QC5/execution.txt). The existing performance fixture contains titles only, so availability-filter scenarios may return zero records; response-shape assertions do not fully establish search relevance. This preserves historical workload and is not evidence of performance with representative copies/loans.

### Likely follow-up (not verified root cause)

The current [listBooks implementation](../../../backend/services/books.js) first materializes every matching title ID, then sends the potentially large ID list to count and paginated Prisma queries. Profile SQL EXPLAIN (ANALYZE, BUFFERS), pool wait time and query round trips on an isolated DB; evaluate server-side filtering/pagination without changing accent matching, ordering, copy counts or contract. Retest with equivalent workload and representative fixtures. No schema/API or runtime fix was introduced in QC5, whose WBS is measurement and seed verification.

## Demo / staging verification

**Isolated test seed: PASS.** On this exact baseline, local backend coverage reset + seed + design checks passed (72.55 s; below 5-minute gate). Demo checker verified 10 users (1 inactive), 30 titles, 80 copies, 5 active loans (1 overdue), 2 pending FIFO holds, bcrypt and login for the three roles. Design checks covered 44 columns, 25 indexes and 6 foreign keys. Jest 434/434 passed. GitHub main run [51256422276](https://github.com/Vincenthevinh/UniLib/actions/runs/51256422276) independently reports the same fixture PASS.

**Public staging: BLOCKED / NOT VERIFIED.** [VC4 handoff](W3-VC4.md) explicitly marks live provisioning and smoke as pending; inspected VC4 branch runbook still contains placeholder hostnames, and the GitHub deployments endpoint returned no deployment entries at inspection. No verified staging API URL or approved test-account secret available. Do not assume older W2 demo is the PA5 staging instance. Do not reset/seed shared staging without operator authorization.

When Vinh provides the verified endpoint and teaching credentials through a secure channel, run the existing read-only [smoke-staging.js](../../../backend/scripts/smoke-staging.js) with STAGING_BASE_URL, CORS_ORIGIN and TEACHING_STAFF_PASSWORD set in the environment, and have the operator confirm actual seed inventory and fixture readiness. No passwords or tokens are included in this handoff.

## Acceptance

QC5 execution/evidence delivered; TC-39 failed NFR-01 and public staging seed is unverified. PM/QA should retain DEF-01 and update §3.1–3.3 after review. The isolated API and disposable DB were stopped/removed after execution. AI assistance: executed test, inspected results and source, prepared reproducible evidence; peer review pending.

## DEF-01 and deployment follow-up (30 Dec 2026, ICT)

The original performance result above remains historical. [PR #194](https://github.com/Vincenthevinh/UniLib/pull/194) was approved and merged, and its isolated Docker/PostgreSQL retest used 100 virtual users and 10,000 seeded catalog titles. P95 was 884.33 ms against the 1,000 ms limit, with 0/8,594 HTTP failures and 17,188 successful checks. This is a local fixture result, not a production SLA or proof of staging performance.

- [Remediation report](DEF-01-remediation.md) and [raw k6 summary](evidence/DEF-01/k6-summary.json).
- [Latest main CI](https://github.com/Vincenthevinh/UniLib/actions/runs/52524182275): five jobs passed.
- Public frontend login route returned HTTP 200; backend `/api/health` returned HTTP 200 with `{"status":"ok","db":"down"}`. CORS preflight returned 204 with the expected frontend origin.
- Authenticated staging smoke and staging demo seed remain unverified; no test-account credentials were available and no load test was sent to the shared service. Deployment operator must restore the database connection, confirm the deployed SHA and demo seed, then run the authorized five-flow smoke.
- Local DEF-01 performance gate: PASS. Public staging acceptance: BLOCKED. PM/QA must reconcile the defect register and acceptance record based on the verified evidence.

## Fresh isolated TC-39 and live staging recheck (30 Dec 2026, ICT)

[Verification run 52712133099](https://github.com/Vincenthevinh/UniLib/actions/runs/52712133099) used a fresh PostgreSQL 16 GitHub-hosted runner, all committed migrations, the 10,000-title empty-only fixture, and the original k6 workload on loopback. The catalog count and DB health were verified before run.

| Metric | Actual | Result |
| --- | ---: | --- |
| Maximum VUs | 100 | PASS |
| Titles | 10,000 | PASS |
| HTTP/search P95 | 220.50 ms | PASS |
| HTTP failures | 0 / 17,847 | PASS |
| Checks | 35,694 / 35,694 | PASS |

k6 exit 0; [raw summary](evidence/W3-QC-20261230/k6-summary.json). Different hardware from the prior 884.33 ms result: not a controlled speedup comparison. The fixture contains only titles; this is not a live-staging benchmark.

### Public staging recheck

The first health request returned HTTP 200 with DB down; subsequent uncached requests returned DB up (three consecutive fresh checks, cache MISS). Public catalogue listing returned 30 titles, detail HTTP 200, and CORS preflight 204 with the correct origin. However, keyword searches for Systems and Clean and category filter Databases returned HTTP 500. Thus DB connectivity recovered without any deployment or database mutation by this audit, but full staging acceptance is still blocked. The active deployment SHA, teaching accounts, full seed and five-flow authenticated smoke remain unverified.

### Operator diagnosis / recovery

Inspect actual Vercel runtime logs for the failing requests and identify the production/preview deployment SHA and its DB target. On the identified staging database only, compare the Prisma migration history and generated catalog search columns/indexes (migration `20261225000000_catalog_search_stored`) with source; verify SQL error details before changing anything. The keyword path directly references those columns, but category-only filtering takes a different Prisma path, so missing generated columns alone cannot explain all observations. Check session/transaction pooler configuration and connectivity as needed. Use a verified staging backup and the existing non-destructive `prisma migrate deploy` procedure only after confirming pending migrations against the correct staging target; never reset shared data. Then run the read-only staging smoke with authorized teaching credentials and repeat keyword/category checks. No Vercel/Supabase administrative access or staging password was available here, so no migration, seed, credential change, redeploy or load test was attempted against public staging.
