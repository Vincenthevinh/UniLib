# W3-AC4 - UI States and Accessibility

## 1. Task information

- **Task ID:** W3-AC4
- **Owner:** Vu Thi Anh (24127324)
- **Type:** CODE
- **Scope:** Reader SCR-01, SCR-05, SCR-06, SCR-09 and SCR-11 UI states and accessibility; Reserve modal keyboard behavior.
- **Dependency:** W3-AC2 (recorded PASS in `W3-AC2.md`)
- **Audit date:** 23/12/2026
- **Branch:** `pa5-ad2-anh`
- **HEAD at verification:** `047a70a821ce1b97344fbbb5730f3a4932828120`

## 2. Outcome

**PASS.** All three original acceptance criteria pass. Authenticated desktop Lighthouse reports were run against the live frontend/backend harness, and a real backend stop/restart with UI Retry recovery was verified against the disposable PostgreSQL test database.

## 3. Acceptance criteria

| ID | Original requirement | Result | Evidence |
|---|---|---|---|
| AC-01 | Reader loading, empty, error and retry states | **PASS** | Existing focused/full frontend tests and live backend disconnect/retry evidence |
| AC-02 | Lighthouse desktop Accessibility >= 90 for SCR-01/05/06/11 | **PASS** | Four authenticated Lighthouse HTML/JSON reports; all scores 100/100 |
| AC-03 | Reserve modal works by keyboard | **PASS** | Modal, ReserveModal and BookDetail tests; focus containment, Tab/Shift+Tab, Escape and restoration |

**Acceptance Criteria: 3/3 PASS.** Backend disconnect/retry verification also passes as required by VERIFY/TEST.

## 4. Lighthouse desktop verification

The disposable backend was seeded with the valid synthetic account `reader6 / UniLibDemo!2026`. Lighthouse CLI `13.9.1` ran in desktop preset against the live Vite frontend at `http://127.0.0.1:45173`, with an authenticated browser context and real API calls. SCR-06 used the seeded title ID `95659360-a55d-4dda-a585-25ba5e4b9aa3`.

| Screen | Actual route | Accessibility | HTML | JSON |
|---|---|---:|---|---|
| SCR-01 | `/login` | **100/100** | [`SCR-01.html`](evidence/lighthouse/SCR-01.html) | [`SCR-01.json`](evidence/lighthouse/SCR-01.json) |
| SCR-05 | `/reader/catalog` | **100/100** | [`SCR-05.html`](evidence/lighthouse/SCR-05.html) | [`SCR-05.json`](evidence/lighthouse/SCR-05.json) |
| SCR-06 | `/reader/books/95659360-a55d-4dda-a585-25ba5e4b9aa3` | **100/100** | [`SCR-06.html`](evidence/lighthouse/SCR-06.html) | [`SCR-06.json`](evidence/lighthouse/SCR-06.json) |
| SCR-11 | `/reader/dashboard` | **100/100** | [`SCR-11.html`](evidence/lighthouse/SCR-11.html) | [`SCR-11.json`](evidence/lighthouse/SCR-11.json) |

No accessibility code or visual tuning was needed after the run; the threshold was already met.

## 5. Backend disconnect and retry verification

This was executed against the isolated disposable PostgreSQL database (`unilib-a4`, `unilib_test`) with no mock adapter or fabricated response:

1. Logged in as `reader6` and confirmed live Catalog data loaded.
2. Stopped the local backend server process.
3. Opened `/reader/dashboard`; the UI displayed the real network error and Retry action.
4. Restarted the same backend with the same test JWT secret/session configuration.
5. Clicked Retry; the real `GET /api/me/dashboard` returned HTTP 200.
6. Confirmed the error disappeared and the dashboard recovered as `Hello, Demo Reader 6!`.

Evidence: [`evidence.json`](evidence/backend-disconnect-retry/evidence.json), [`backend-disconnected-error.png`](evidence/backend-disconnect-retry/backend-disconnected-error.png), [`backend-retry-recovered.png`](evidence/backend-disconnect-retry/backend-retry-recovered.png).

## 6. Reserve modal keyboard verification

| Check | Result |
|---|---|
| Keyboard-activatable open action | PASS |
| Initial focus | PASS |
| Tab / Shift+Tab containment | PASS |
| Focus containment after background focus movement | PASS |
| Escape closes without mutation | PASS |
| Focus restoration | PASS |
| Accessible dialog name and modal semantics | PASS |

## 7. Final regression

| Command | Result |
|---|---|
| `npm.cmd test -- --run` in `frontend/` | **PASS - 28 files, 254 tests** |
| `npm.cmd run lint` in `frontend/` | **PASS** |
| `npm.cmd run build` in `frontend/` | **PASS** |
| `git diff --check` | **PASS** |
| Lighthouse CLI authenticated desktop | **PASS - 4/4 screens, 100/100 each** |
| Real backend disconnect/retry | **PASS - error, Retry, HTTP 200 recovery** |

The test run printed existing React Router future-flag and React `act(...)` warnings, but had no failures. No new W3-AC4 regression was observed.

## 8. Changed files allowed for commit

| File/path | Purpose |
|---|---|
| [`frontend/src/components/Modal.jsx`](../../../frontend/src/components/Modal.jsx) | Restore focus when moved outside the open dialog; consume Escape before close |
| [`frontend/src/components/Modal.test.jsx`](../../../frontend/src/components/Modal.test.jsx) | Modal focus-recovery regression coverage |
| [`docs/pa5/08-ai-usage-log.md`](../../pa5/08-ai-usage-log.md) | AI usage log entry |
| [`docs/reports/W3/W3-AC4.md`](W3-AC4.md) | This final handoff |
| [`docs/reports/W3/evidence/lighthouse/`](evidence/lighthouse/) | Four authenticated Lighthouse HTML/JSON reports |
| [`docs/reports/W3/evidence/backend-disconnect-retry/`](evidence/backend-disconnect-retry/) | Live disconnect/retry JSON and screenshots |

No API contract, schema, migration, seed, business-rule, dependency declaration, mock fallback or historical phase copy was changed.

## 9. Remaining blockers

- No in-scope implementation or evidence blocker remains.
- Human peer review and remote CI are still external process gates and were not claimed as complete.
- No commit, push, merge or PR was performed.

## 10. Technical handoff

- **Technical handoff readiness:** YES
- **Ready for commit/push:** YES, pending the normal human review/CI gate
- **Commit/push performed:** NO
- **PR/reviewer/remote CI:** Pending; not created or claimed

## 11. AI usage

AI assistance remains recorded in [`08-ai-usage-log.md`](../../pa5/08-ai-usage-log.md). Evidence was generated from real local execution only; no fabricated report or screenshot was used.
