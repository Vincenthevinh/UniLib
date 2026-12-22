# W3-AC2 — Reader API Integration — Final Closure

## 1. Task information

- **Task:** W3-AC2
- **Scope:** SCR-01, SCR-05, SCR-06, SCR-09, SCR-11; Reader authentication, catalog, book detail/copy summary, reservations, dashboard, Renew/Cancel, business errors, and mock isolation.
- **Audit date:** 22/12/2026
- **Branch:** `pa5-ac1(update)-anh`
- **Reviewer:** Pending assignment; no reviewer sign-off or PR was present in the repository at audit time.
- **PR status:** No PR created or merged by this audit.

## 2. Final outcome

**COMPLETED / PASS.** BR-06 was verified against a real backend connected to an isolated disposable PostgreSQL database and through the Reader UI. The API returned the frozen `422 RESERVATION_LIMIT` contract response; the UI displayed the BR-06 restriction, disabled Reserve, and did not create a third reservation. Existing W3-AC2 evidence for the other Reader flows remained passing.

## 3. Test environment and isolation

- Disposable database: PostgreSQL 16 Docker service from `deployment/docker-compose.test.yml`.
- Compose project: `unilib-w3-ac2`.
- Database URL used by the live backend: `postgresql://unilib:unilib_dev_only@127.0.0.1:55433/unilib_test?schema=public`.
- Direct isolation check: `current_database()=unilib_test`, schema `public`, host port `55433`. This is not the development/shared database at port `55432` and was not the production database.
- The disposable DB uses tmpfs. Migrations and demo seed were run only there: 2 migrations; 10 users, 30 titles, 80 copies, 5 initial active loans, 2 initial reservations.
- Backend live API: `http://127.0.0.1:44001`, `NODE_ENV=test`, database pointed to the disposable URL.
- Frontend live UI: `http://127.0.0.1:45173`, Vite proxy pointed to `http://127.0.0.1:44001`, with no mock fallback.
- No reset, delete, seed, or fixture mutation was performed against the existing development/shared database.

## 4. BR-06 fixture and live result

### Fixture

1. On the disposable DB, the librarian API checked out the remaining available copies of **Clean Code** and **Operating Systems** using the real `POST /api/loans/checkout` endpoint. Both titles then had `availableCopies=0`.
2. Reader6 created two real active Pending reservations:
   - Clean Code — `POST /api/reservations`, `201`.
   - Operating Systems — `POST /api/reservations`, `201`.
3. Database Systems was selected as a third zero-available title (`0/3` copies available); Reader6 had no active loan or existing reservation for it.

### API evidence

| Check | Expected | Actual | Status |
|---|---|---|---|
| Method/path | `POST /api/reservations` | `POST /api/reservations` | PASS |
| Body | `{ "titleId": "f5fbd145-e31e-4ac4-90da-b060f905c3e0" }` | Same body | PASS |
| HTTP status | `422` | `422` | PASS |
| Error code | `RESERVATION_LIMIT` | `RESERVATION_LIMIT` | PASS |
| Error message | Frozen BR-06 message | `Reader already has two active reservations` | PASS |
| Envelope | `{ error: { code, message, details } }` | Exact safe error envelope; `details: null` | PASS |
| Persistence | No third reservation | Active reservations remained `2` before and after request | PASS |

### Reader UI evidence

- Logged in as Reader6 through the live Reader UI at `http://127.0.0.1:45173`.
- Dashboard displayed **Active Reservations 2 / 2**.
- Opened Database Systems detail through the live API. Copy summary displayed **Total 3, Available 0, Borrowed 3**.
- UI displayed: **“You have reached the maximum of 2 active reservations (BR-06).”**
- Reserve control was disabled; no fake success, undefined text, or third reservation was shown/created.
- Browser performance entries confirmed live requests through the Vite proxy for `/api/health`, `/api/auth/me`, `/api/books/:id`, `/api/reservations/me`, and `/api/me/dashboard`. The UI correctly prevented an invalid click, while the authenticated API request above supplied the contract error evidence.

## 5. Final evidence audit

| Area | Final status | Evidence |
|---|---|---|
| Live API mapping | PASS | `evidence/W3-AC2/live-api-check.mjs`; live health, login, catalog, detail, dashboard, reservations, Renew and Cancel checks from the prior continuation |
| Network method/path/body/status | PASS | Existing live API output plus BR-06 request/response above |
| Books list | PASS | Page, pageSize, year sort, `available=true`, item count and pagination verified live |
| Book detail/copy summary | PASS | Live detail and copy summary verified; BR-06 title showed 3 total / 0 available |
| Reservations/dashboard | PASS | Live list and dashboard counts verified; BR-06 count stayed 2/2 |
| BR-04 | PASS | Live `422 READER_OVERDUE` with safe contract error |
| BR-05 | PASS | Live `422 COPY_AVAILABLE` with safe contract error; `TITLE_ALREADY_BORROWED` was not separately exercised and is outside the final BR-06 blocker |
| BR-06 | PASS | Live `422 RESERVATION_LIMIT`, exact code/message, UI restriction, no third reservation |
| Renew/Cancel without reload | PASS | Existing browser evidence: due date/count/toast updated in place and dashboard route stayed unchanged |
| No mock fallback | PASS | Existing backend-down check showed `API: offline` / database unknown and no mock catalog/dashboard data |

## 6. Acceptance matrix

| Acceptance criterion | Result | Evidence |
|---|---|---|
| 1. Live contract integration for Reader SCR-01/05/06/09/11 | **PASS** | Health/login/books/detail/copy summary/dashboard/reservations/Renew/Cancel live checks; BR-06 now completed |
| 2. Safe business-error behavior for BR-04/05/06 | **PASS** | BR-04, BR-05 and BR-06 all have live status/code/message evidence; BR-06 also has Reader UI evidence |
| 3. Renew/Cancel persist and update UI without reload, with no mock fallback | **PASS** | Existing browser persistence/no-reload checks and backend-down mock-isolation check |

**Acceptance Criteria: 3/3 PASS.**

## 7. Regression and quality checks

| Command/check | Result |
|---|---|
| `npm.cmd test` in `frontend` | PASS — 27 suites, 249 tests |
| `npm.cmd run lint` in `frontend` | PASS |
| `npm.cmd run build` in `frontend` | PASS |
| `npm.cmd run lint` in `backend` | PASS |
| `git diff --check` | PASS |
| `docker compose -p unilib-w3-ac2 -f deployment/docker-compose.test.yml up -d --wait` | PASS |
| `npm.cmd --prefix backend run db:migrate` on disposable DB | PASS |
| `npm.cmd --prefix backend run db:seed` on disposable DB | PASS |
| `npm.cmd --prefix backend run seed:check` on disposable DB | PASS |

## 8. Script and safety audit

- `evidence/W3-AC2/live-api-check.mjs` is in the W3-AC2 evidence directory and contains no token, personal data, or hardcoded password after this closure; it requires `DEMO_PASSWORD` from the environment.
- The script uses an explicit `API_BASE_URL` override and only sends documented Reader/live API requests. It does not use mock responses.
- The BR-06 fixture was created through real checkout/reservation operations on the isolated disposable DB, not by mocking a response or changing business logic.
- No application/business logic was changed for this closure.

## 9. Files changed

### W3-AC2 CODE/TEST/CONFIG

- No application source, backend business logic, frontend source, test suite, or runtime configuration changed.
- [live-api-check.mjs](../../../evidence/W3-AC2/live-api-check.mjs) — evidence script safety update: password is environment-supplied.

### DOCS/HANDOFF

- [W3-AC2.md](./W3-AC2.md) — final closure report and acceptance matrix.
- [08-ai-usage-log.md](../../pa5/08-ai-usage-log.md) — continuation and final BR-06 verification entry.

## 10. Defects and remaining issues

- **API defect:** None found. No api-defect was filed for Vinh/Quân.
- **W3-AC2 blocker:** None remaining.
- **Separate scope:** W3-AC1 visual/Figma evidence and reviewer items remain separate and are not reclassified by this report.
- **Reviewer/PR:** Reviewer assignment, review sign-off, and PR status were not present; this audit did not create or alter them.

## 11. Final pre-commit audit and handoff

Current working-tree changes are limited to the W3-AC2 handoff/evidence and the AI usage log. Do not include unrelated W3-AC1 files or any existing user changes.

Suggested staging commands:

```powershell
git add -- evidence/W3-AC2/live-api-check.mjs
git add -- docs/reports/W3/W3-AC2.md docs/pa5/08-ai-usage-log.md
```

Suggested commit message:

```text
docs(w3-ac2): close live reader reservation limit evidence
```

No commit, push, merge, or PR was performed.

## 12. Final conclusion

1. **BR-06 PASS?** Yes — live API and Reader UI evidence complete.
2. **Acceptance Criteria 3/3?** Yes.
3. **Network evidence complete?** Yes for the required W3-AC2 flows, including BR-06 method/path/body/status/error envelope; browser live API requests were also observed.
4. **W3-AC2.md updated?** Yes.
5. **Blocker or API defect remaining?** No W3-AC2 blocker; no API defect found. Reviewer/PR sign-off remains an administrative pending item.
6. **Official handoff ready?** Yes, technically ready for handoff with reviewer/PR status explicitly pending.
7. **Files allowed to commit/push?** Only [live-api-check.mjs](../../../evidence/W3-AC2/live-api-check.mjs), [W3-AC2.md](./W3-AC2.md), and [08-ai-usage-log.md](../../pa5/08-ai-usage-log.md) for this W3-AC2 closure; exclude unrelated W3-AC1 changes.
