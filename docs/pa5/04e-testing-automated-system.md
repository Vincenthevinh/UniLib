## Automated System Tests

* **Owner:** Vũ Thị Ánh (24127324 — UI/UX Designer / Frontend Architect)
* **Scope:** PA5 automated system-test evidence for eight canonical scenarios in UC-01, UC-07, UC-08 and UC-10.
* **Framework:** Playwright 1.65.2, TypeScript E2E specs, one worker, zero retries.
* **Environment:** Node 22, Chromium, Vite with `VITE_USE_MOCK=false`, Express API, PostgreSQL 16.
* **Database:** Disposable `unilib_test`; `frontend/e2e/start-api.mjs` migrates and seeds it before each scenario.
* **Specification/configuration:** [`frontend/playwright.config.ts`](../../frontend/playwright.config.ts), [`frontend/e2e/uc01-login.spec.ts`](../../frontend/e2e/uc01-login.spec.ts), [`frontend/e2e/uc07-checkout.spec.ts`](../../frontend/e2e/uc07-checkout.spec.ts), [`frontend/e2e/uc08-return.spec.ts`](../../frontend/e2e/uc08-return.spec.ts), [`frontend/e2e/uc10-reserve.spec.ts`](../../frontend/e2e/uc10-reserve.spec.ts).
* **Reproduction:** `npm run test:e2e -- uc01-login uc07-checkout uc08-return uc10-reserve --repeat-each=2 --reporter=list,html`.

### Scenario mapping and results

The mapping preserves IDs in [`docs/pa4/04a-tc-list.md`](../pa4/04a-tc-list.md). Local results are from existing W3 handoffs; remote results are from [CI run 51231939002](https://github.com/Vincenthevinh/UniLib/actions/runs/51231939002), whose E2E job ran the eight scenarios twice.

| No. | UC | TC / scenario | Scenario | Expected behavior | Test spec / script | Local result | CI result | Evidence | Owner |
|---:|---|---|---|---|---|---|---|---|---|
| 1 | UC-01 | TC-01 | Valid Reader login | 200 response, Reader session and catalog route | [`uc01-login.spec.ts`](../../frontend/e2e/uc01-login.spec.ts) | PASS | PASS | [W3-AC3](../reports/W3/W3-AC3.md), [CI](https://github.com/Vincenthevinh/UniLib/actions/runs/51231939002) | Ánh |
| 2 | UC-01 | TC-02 | Invalid password | 401, generic error, no authenticated token | [`uc01-login.spec.ts`](../../frontend/e2e/uc01-login.spec.ts) | PASS | PASS | [W3-AC3](../reports/W3/W3-AC3.md), [CI](https://github.com/Vincenthevinh/UniLib/actions/runs/51231939002) | Ánh |
| 3 | UC-07 | TC-23 | Eligible checkout | Available copy is borrowed for 14 days | [`uc07-checkout.spec.ts`](../../frontend/e2e/uc07-checkout.spec.ts) | NOT RUN | PASS | [W3-NC3](../reports/W3/W3-NC3.md), [CI](https://github.com/Vincenthevinh/UniLib/actions/runs/51231939002) | Nguyên |
| 4 | UC-07 | TC-05 | Checkout denied by limit / overdue | 422 denial and BR-01/BR-04 guard; no invalid loan | [`uc07-checkout.spec.ts`](../../frontend/e2e/uc07-checkout.spec.ts) | NOT RUN | PASS | [W3-NC3](../reports/W3/W3-NC3.md), [CI](https://github.com/Vincenthevinh/UniLib/actions/runs/51231939002) | Nguyên |
| 5 | UC-08 | TC-26 | Return without queue | Good copy returns to Available and no hold is created | [`uc08-return.spec.ts`](../../frontend/e2e/uc08-return.spec.ts) | NOT RUN | PASS | [W3-NC3](../reports/W3/W3-NC3.md), [CI](https://github.com/Vincenthevinh/UniLib/actions/runs/51231939002) | Nguyên |
| 6 | UC-08 | TC-27 | FIFO return allocation | Good copy is allocated to first Pending Reader with a 72-hour Ready hold | [`uc08-return.spec.ts`](../../frontend/e2e/uc08-return.spec.ts) | NOT RUN | PASS | [W3-NC3](../reports/W3/W3-NC3.md), [CI](https://github.com/Vincenthevinh/UniLib/actions/runs/51231939002) | Nguyên |
| 7 | UC-10 | TC-30 | Eligible reservation | Unavailable title creates a Pending reservation and queue position | [`uc10-reserve.spec.ts`](../../frontend/e2e/uc10-reserve.spec.ts) | PASS | PASS | [W3-AC3](../reports/W3/W3-AC3.md), [CI](https://github.com/Vincenthevinh/UniLib/actions/runs/51231939002) | Ánh |
| 8 | UC-10 | TC-31 | Overdue reservation denial | Reserve is disabled; no reservation POST is sent | [`uc10-reserve.spec.ts`](../../frontend/e2e/uc10-reserve.spec.ts) | PASS | PASS | [W3-AC3](../reports/W3/W3-AC3.md), [CI](https://github.com/Vincenthevinh/UniLib/actions/runs/51231939002) | Ánh |

### Result summary

| Use case | Total | PASS | FAIL | BLOCKED | NOT RUN | NOT VERIFIED |
|---|---:|---:|---:|---:|---:|---:|
| UC-01 | 2 | 2 | 0 | 0 | 0 | 0 |
| UC-07 | 2 | 0 | 0 | 0 | 2 | 0 |
| UC-08 | 2 | 0 | 0 | 0 | 2 | 0 |
| UC-10 | 2 | 2 | 0 | 0 | 0 | 0 |
| **Total local** | **8** | **4** | **0** | **0** | **4** | **0** |
| **Total CI** | **8** | **8** | **0** | **0** | **0** | **0** |

### Known issues and limitations

- W3-NC3 explicitly records that its scenarios were not rerun locally; PASS evidence is the remote CI run. The local NOT RUN state is retained and is not a blocker under the original W3-AD2 evidence requirement.
- The historical [`frontend/e2e/reader.spec.ts`](../../frontend/e2e/reader.spec.ts) remains outside the eight-scenario gate and has three pre-existing failures recorded in [W3-AC3](../reports/W3/W3-AC3.md).
