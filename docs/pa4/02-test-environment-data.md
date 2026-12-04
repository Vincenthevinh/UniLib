# 2.5 Test Environment and Test Data

Owner: Tran Ha Anh Quan (Q4-W2). Scope: API, database, integration and regression testing.

## Test environments

| Environment | Configuration | Purpose |
| --- | --- | --- |
| Local backend | Node.js 22+; npm; Express; Prisma 6; PostgreSQL 16 | Development and API verification |
| Isolated integration | Docker Compose test database, unilib_test, port 55433; test-only JWT configuration | Repeatable integration and destructive reset/seed checks |
| CI | GitHub Actions, Ubuntu, Node.js 22, PostgreSQL 16 | Lint, server and client regression, build |
| Browser E2E | React/Vite client and running backend, isolated test data | Planned system and acceptance verification; not executed in Q4 |

Test configuration is separate from the demo/production database. Never reset or seed production. Set CORS_ORIGIN explicitly (comma-separated exact origins); CLIENT_ORIGIN is a compatibility fallback. Production origins must be HTTPS. Use a non-default JWT secret of at least 32 characters and an explicit database URL.

## Test data

The existing deterministic demo seed contains 10 users (one inactive), 30 book titles, 80 copies, five active loans (one overdue), and two FIFO reservations. Roles include Administrator, Librarian and Reader. Integration tests create independent records for validation, state transitions and concurrency. Test credentials and records are synthetic, not personal data.

| Category | Representative inputs | Expected behavior |
| --- | --- | --- |
| Valid DTO | Valid email, boolean isActive, valid identifiers, catalog filters | Successful response and persisted values |
| Invalid DTO | Wrong types, empty required fields, oversized name, invalid email, invalid pagination | 400; no invalid mutation |
| JSON transport | Malformed JSON, unsupported media type, body above 50 KiB | 400/415/413, sanitized error envelope |
| Authentication | Missing, invalid or expired JWT; inactive account; malformed claims | 401 or 403 according to existing contract/runtime |
| Data integrity | Duplicate email, ISBN/barcode, active loan/hold, FK references | Conflict/rejection; no invalid state |
| CORS | Configured origin vs unlisted origin | Allowed-origin header only for configured origin |
| DB availability | Known transient database failures | Sanitized 503 response |

## Execution and evidence

From repository root start the isolated PostgreSQL test service using docker-compose.test.yml. In src/server run npm ci, npm run lint, and npm run test:db. The DB runner reapplies migrations, seeds, verifies design and executes all server Jest suites. OpenAPI tests compare the 41 frozen operations with mounted Express routes; additional compatibility aliases are outside the frozen count. This is structural/route verification, not a claim of exhaustive schema conformance.

Actual Q4 evidence: two consecutive runs each passed 366/366 tests (17/17 suites, no skips). Design check verified 5 tables, 44 columns, 25 indexes and 6 RESTRICT foreign keys. Reset/seed/design checks completed in 7.54s and 8.34s. See src/W2/Q4-W2.md for limitations, error-code discrepancies and downstream review.

## Exit and recovery criteria

Lint and both complete backend test runs must pass. Failed scenarios must be recorded rather than skipped. Reset and reseed only the isolated test DB, then repeat the failing case and regression. Preserve frozen API paths, RBAC and existing response compatibility. CI and human review are separate gates. Production deployment, load testing and UI E2E require their own evidence.
