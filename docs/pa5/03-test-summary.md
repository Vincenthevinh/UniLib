# PA5 §3.1 — Test Execution Summary

* **Task ID:** `W3-VD3`
* **Owner (Duy nhất):** Nguyễn Phan Thế Vinh (23127520 — Backend Lead · PM)
* **Tài liệu căn cứ:** [`docs/pa4/02c-entry-exit-defects-schedule.md`](../pa4/02c-entry-exit-defects-schedule.md), [`docs/pa4/04a-tc-list.md`](../pa4/04a-tc-list.md), [`docs/pa5/03-test-case-results.md`](03-test-case-results.md), [`docs/pa5/03-defects.md`](03-defects.md), [`docs/pa5/04a-testing-execution-summary.md`](04a-testing-execution-summary.md), [CI Run #51237494115](https://github.com/Vincenthevinh/UniLib/actions/runs/51237494115)
* **Lưu ý đồng bộ PA5:** Số liệu đã đối chiếu khớp 100% với [`04a-testing-execution-summary.md`](04a-testing-execution-summary.md) và [`03-test-case-results.md`](03-test-case-results.md) (`W3-ND2`, [PR #180](https://github.com/Vincenthevinh/UniLib/pull/180)).

---

## 1. Bảng Tổng hợp Kết quả Kiểm thử theo Cấp độ (Test Execution Summary)

> **Nguyên tắc ghi nhận:** Chỉ tính các lượt chạy có log thực tế hoặc GitHub Actions CI run ([CI Run #51237494115](https://github.com/Vincenthevinh/UniLib/actions/runs/51237494115), baseline `e910b234d4f4bc5787cfea962ac4089e4b8a4f0b`); không tự suy diễn số liệu chưa kiểm chứng.

| Level / Scope | Planned | Executed | Passed | Failed | Blocked | Phạm vi & Bằng chứng thực tế |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Unit / Component — Frontend Vitest** | 253 | 253 | 253 | 0 | 0 | `28 files` (`client-ci` job [158265600206](https://github.com/Vincenthevinh/UniLib/actions/runs/51237494115/job/158265600206)) |
| **Unit + Integration — Backend Jest** | 434 | 434 | 434 | 0 | 0 | `22 suites` (19 unit-path + 3 DB integration-path trên PostgreSQL cô lập; `server-ci` job [158265599708](https://github.com/Vincenthevinh/UniLib/actions/runs/51237494115/job/158265599708)) |
| **Integration — PA4 DB Suites** | 6 | 6 | 6 | 0 | 0 | `3 suites` (`pa4-accounts`, `circulation-hold-fifo`, `concurrency` trên `unilib_test`); `concurrency.test.js` pass `5/5` lần liên tiếp tại [W3-VC2](../reports/W3/W3-VC2.md) |
| **System — Focused Playwright E2E** | 16 | 16 | 16 | 0 | 0 | 8 kịch bản gate (`UC-01, UC-07, UC-08, UC-10`) × 2 lần (`e2e` job [158265600156](https://github.com/Vincenthevinh/UniLib/actions/runs/51237494115/job/158265600156)) |
| **Automated CI Total** | **709** | **709** | **709** | **0** | **0** | Toàn bộ 5 job CI (`repository-checks`, `server-ci`, `client-ci`, `e2e`, `quality-gate`) đều **PASS** |
| **Acceptance / Manual UAT & NFR** | Not enumerated in CI | Not verified | N/A | N/A | Not verified | Ngoài CI gate: `k6` PA4 (`NFR-01`) `P95 = 1.11s` (`FAIL`), `reader.spec.ts` cũ `5/8` (`3` lỗi pre-existing tại [W3-AC3](../reports/W3/W3-AC3.md)), và UAT 5 luồng trên URL public chưa xác minh độc lập |

### 1.1 Đối chiếu với Bảng §3.2 (`03-test-case-results.md`) & §3.3 (`03-defects.md`)

| Phạm vi Master TC | Total | Pass | Fail | Blocked | Pass Rate | Chi tiết đối chiếu (`W3-ND2`) |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **`TC-01..40`** | **40** | **36** | **4** | **0** | **90%** | 4 TC Fail: `TC-02`, `TC-03` (`DEF-03`: runtime error code `UNAUTHENTICATED`/`FORBIDDEN` lệch contract `INVALID_CREDENTIALS`/`ACCOUNT_INACTIVE`), `TC-39` (`DEF-01`: `k6` `P95 = 1.11s > 1.00s`), `TC-40` (`DEF-02`, `DEF-06`: overflow 390px, LCP 4G > 2500ms & thiếu kiểm chứng NFR đầy đủ) |
| **Defect Register (`§3.3`)** | **8** | **2 Fixed** | **6 Open** | — | — | `DEF-04` (`P1` — documentation review), `DEF-01/02/03/06` (`Open`), `2` defect đã fix kèm PR merge |

---

## 2. Đánh giá Mức độ Đạt Exit Criteria của PA4

Đối chiếu trực tiếp từng tiêu chí nghiệm thu tại [`docs/pa4/02c-entry-exit-defects-schedule.md`](../pa4/02c-entry-exit-defects-schedule.md):

| Nhóm tiêu chí | Tiêu chí Exit (PA4 §2.3) | Trạng thái | Kết quả & Bằng chứng đối chiếu |
| :--- | :--- | :---: | :--- |
| **1. Integration** | `npm run test:integration` pass **100% (0 failed, 0 skipped)** trong **2 lần chạy liên tiếp** trên `unilib_test` sạch | **Đạt một phần (Partial)** | Pass trên các lượt chạy CI (`51237494115` & `51231939002`: `434/434` + `6/6`) và `2/2` lần tại [V4-W2](../reports/W2/V4-W2.md); chưa ghi nhận riêng chuỗi reset 2 lần liên tiếp cho lệnh `test:integration` độc lập trên bản `main` mới nhất |
| **1. Integration** | `test:db` pass 100% + kiểm tra thiết kế dữ liệu (`5 tables, 44 columns, 25 indexes, 6 RESTRICT FKs`) | **Đạt** | Backend CI coverage/DB commands pass (`434/434`); schema design checks pass trong `W3-VC1`, `W3-VC2`, `W3-QC3` |
| **1. Integration** | Luồng `checkout → return → hold → checkout → hết hạn 72h → FIFO advance` xác minh với fake clock | **Đạt** | Pass trong `circulation-hold-fifo.test.js`, `f05-f07.integration.test.js` (`W3-VC2`, `W3-QC3`) |
| **1. Integration** | Kiểm thử tương tranh `NFR-05`: 2 `POST /api/loans/checkout` song song → `[201, 409]`, chỉ 1 `Loan` active | **Đạt** | `concurrency.test.js` pass `5/5` lần liên tiếp bằng `Promise.all` ([W3-VC2](../reports/W3/W3-VC2.md)) |
| **2. System / E2E / Perf** | **NFR-01:** `k6` `100 VUs` trên `10.000 titles` đạt `P95 <= 1000 ms`, lỗi `< 1%`, check `> 99%` | **Không đạt (Fail)** | Lỗi `0.00%`, checks `100%`, nhưng **`P95 = 1.11s`** (`1110ms > 1000ms`) theo lần đo gần nhất ([V4-W2](../reports/W2/V4-W2.md), `DEF-01`); chưa đo lại trên `main` |
| **2. System / E2E / Perf** | **5 luồng Demo E2E (`F1..F5`)** pass 2 lần liên tiếp trên môi trường sạch | **Chưa xác minh (Not Verified)** | 8 kịch bản Playwright gate (`UC-01, UC-07, UC-08, UC-10`) pass `16/16` (`2×8`) trên CI `#51237494115`; đủ 5 luồng UAT trên môi trường deploy sạch chưa được kiểm chứng độc lập |
| **2. System / E2E / Perf** | **NFR-02 / NFR-06 / NFR-07** đạt ngưỡng hoặc ghi nhận trạng thái cụ thể | **Đạt một phần (Partial)** | Có số liệu Lighthouse mới cho `SCR-01/05/06/11` (`W3-AC4`); còn tồn đọng `DEF-02` / `DEF-06` (LCP 4G, overflow 390px) và kiểm chứng accessibility/recovery đầy đủ |
| **3. Acceptance Gate** | **0 lỗi `P0`**, **0 lỗi `P1`** mở; các lỗi hoãn có issue/owner; đầy đủ handoff có peer review | **Không đạt (Not Met)** | Còn `DEF-04` (`P1` documentation review), `DEF-03` (mở issue HTTP 403), `DEF-01/02/06` đang mở trong [`03-defects.md`](03-defects.md); chưa có ký nghiệm thu UAT từ PM & Tech Lead |

### Kết luận Chung về PA4 Exit Criteria
* **Kết luận:** **CHƯA ĐẠT (NOT MET).**
* **Giải thích:** Toàn bộ CI Quality Gate tự động (`709/709` invocations) đều xanh và việc đối chiếu `§3.1–§3.3` với `W3-ND2` đã hoàn tất (`36/40` TC Pass, `4/40` TC Fail). Tuy nhiên, theo đúng nguyên tắc minh bạch, một lượt CI xanh không thay thế cho nghiệm thu phát hành khi vẫn còn `DEF-01` (`NFR-01` `1.11s`), `DEF-03`, `DEF-04` (`P1`), `DEF-02/06` và chưa xác minh UAT 5 luồng trên URL public.
