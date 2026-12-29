# DEF-01 remediation - 25 Dec 2026

Baseline: main `47da46e`; historical QC5 report: [W3-QC5](W3-QC5.md). Local PostgreSQL 16 isolated Docker database, Windows backend test mode, unchanged `tests/perf/search.k6.js` workload (10s ramp, 30s at 100 VUs, 5s ramp down). Fixture: original 10,000 titles, no copies/loans, generated using the new non-destructive `--empty-only` mode. No shared/staging database was reset or load-tested.

## Diagnosis and fix

- Previously all matching UUIDs cross the database/client boundary, then Prisma performs count and pagination using the large ID set. The new parameterized SQL computes filtered total and ordered page IDs in the database; only requested rows are hydrated. Filters, literal keyword escaping, stable sorting, copy counters and API envelopes are preserved.
- First retest after pagination only: P95 2.02 s, 3,199 HTTP requests, 0 errors, 6,398/6,398 checks; exit 99. Still failed the latency gate.
- EXPLAIN ANALYZE for the `Systems` keyword: old expression-index search used Bitmap Heap Scan with repeated normalization in recheck, 2,800 rows, execution 55.202 ms. Stored generated normalized columns plus GIN indexes reduced the same query to 6.555 ms with 2,800 rows. These are individual local query measurements, not controlled end-to-end baseline comparisons.
- Added migration, ignored generated fields in Prisma to preserve API shape, documented physical derived columns and extended design checker. Existing indexes retained; extra storage/write overhead and migration lock duration require deployment review.

## TC-39 retest (titles-only fixture)

| Metric | Gate | Observed | Result |
|---|---|---|---|
| Titles | 10,000 | 10,000 | PASS |
| Maximum VUs | 100 | 100 | PASS |
| HTTP/custom search P95 | < 1,000 ms | 884.3304 ms | PASS |
| HTTP errors | < 1% | 0 / 8,594 | PASS |
| Checks | > 99% | 17,188 / 17,188 | PASS |

Mean 335.26 ms, median 277.91 ms, throughput 190.65 requests/s. k6 exit 0. Raw [summary](evidence/DEF-01/k6-summary.json). Historical QC5 P95 9,472.52 ms is not a same-session controlled baseline. The original fixture has no copies; acceptance with representative inventory and deployed staging remains separate.

Design check: PASS, 48 columns, 29 required indexes and 6 foreign keys. Peer review, CI, merge and deployment verification are required before release closure. Historical QC5 evidence and the submitted PA5 release archive are unchanged.
