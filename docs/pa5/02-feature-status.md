# PA5 §2.2 — Feature Status (`UC-01`..`UC-12`)

* **Task:** `W3-VD2` — §2.2 Feature Status + §2.5 Deviations from Design
* **Owner:** Nguyễn Phan Thế Vinh (23127520 — Backend Lead · PM · Auth / Users / Circulation / Dashboard)
* **Tham chiếu chuẩn:** [`docs/pa2/09-use-case-model.md`](../pa2/09-use-case-model.md), [`docs/api/contract-w2.md`](../api/contract-w2.md), [`docs/pa4/04a-tc-list.md`](../pa4/04a-tc-list.md), [`docs/pa4/05-traceability.md`](../pa4/05-traceability.md), [`docs/pa3/06-ui-screen-specs.md`](../pa3/06-ui-screen-specs.md)
* **Nguyên tắc đánh giá:** Chỉ đánh dấu **Done** khi toàn bộ Master Test Case (`TC-xx`) liên quan trong `docs/pa4/04a-tc-list.md` đạt trạng thái `Yes` (automated) và có bằng chứng chạy **PASS** trên repo sau khi hợp nhất; các Use Case còn TC ở trạng thái `Partial` hoặc chưa có bằng chứng kiểm thử đầy đủ được ghi nhận là **Partial**.

---

## 1. Bảng Trạng thái Hiện thực Use Case (`UC-01`..`UC-12`)

| Use Case | Feature / FR Liên quan | Priority | Status | Master TC (`04a-tc-list.md`) | Bằng chứng Kiểm chứng (PR / Test Evidence) |
| :--- | :--- | :---: | :---: | :--- | :--- |
| **UC-01:** Log In & Manage Session | `F01` (`FR-F01-01..03`, `SCR-01`) | Must | **Done** | `TC-01` (Yes), `TC-02` (Yes), `TC-03` (Yes), `TC-04` (Yes), `TC-09` (Yes) | [PR #155](https://github.com/Vincenthevinh/UniLib/pull/155) ([`W3-VC1`](../reports/W3/W3-VC1.md)): `npm run test:db` **18/18 suites, 406/406 tests PASS** (2 lần liên tiếp từ DB sạch); `tests/unit` (`auth.test.js`, `rbac.test.js`) **16/16 suites, 386/386 PASS**; [PR #154](https://github.com/Vincenthevinh/UniLib/pull/154) ([`W3-QC1`](../reports/W3/W3-QC1.md)): `Login.test.jsx` + Playwright `reader.spec.ts` **8/8 PASS** *(Lưu ý: `TC-03` luồng UI tài khoản bị khóa chờ W3 E2E xác nhận thêm)*. |
| **UC-02:** Manage User Accounts | `F01` (`FR-F01-04`, `BR-10`, `SCR-02`) | Must | **Done** | `TC-03` (Yes), `TC-06` (Yes), `TC-07` (Yes), `TC-08` (Yes) | [PR #155](https://github.com/Vincenthevinh/UniLib/pull/155) ([`W3-VC1`](../reports/W3/W3-VC1.md)): `users.test.js` + `f01-f05.integration.test.js` trên PostgreSQL 16 thật **406/406 PASS**; [PR #154](https://github.com/Vincenthevinh/UniLib/pull/154): `AdminUsers.n5.test.jsx` trong bộ Vitest **224/224 PASS** *(Lưu ý: `TC-08` hộp thoại confirm trên UI trình duyệt chờ W3 E2E)*. |
| **UC-03:** Manage Book Catalog (Titles) | `F02` (`FR-F02-01..04`, `SCR-03`) | Must | **Partial** | `TC-10` (Partial), `TC-11` (Partial), `TC-12` (Partial), `TC-13` (Partial), `TC-14` (Partial) | API & UI đã hiện thực (`backend/routes/books.js`, `CatalogInventory.n5.test.jsx`), unit/DB integration (`books.test.js`, `db.integration.test.js`, `catalogValidation.test.js`) PASS trong [PR #154](https://github.com/Vincenthevinh/UniLib/pull/154), nhưng `TC-10..14` trong `04a-tc-list.md` đang ở mức `Partial` (chưa đóng đủ subcase DB + E2E W3). |
| **UC-04:** Manage Book Copies & Inventory | `F03` (`FR-F03-01..04`, `BR-09`, `SCR-04`) | Must | **Partial** | `TC-14` (Partial), `TC-15` (Partial), `TC-16` (Partial), `TC-17` (Partial), `TC-18` (Partial) | API & UI đã hiện thực (`backend/routes/copies.js`, `CatalogInventory.n5.test.jsx`), `db.integration.test.js` & `books.test.js` PASS trong [PR #154](https://github.com/Vincenthevinh/UniLib/pull/154), nhưng `TC-14..18` vẫn ở mức `Partial` theo `04a-tc-list.md`. |
| **UC-05:** Search & Browse Catalog | `F04` (`FR-F04-01..04`, `SCR-05`) | Must | **Partial** | `TC-19` (Partial), `TC-20` (Partial), `TC-21` (Yes), `TC-22` (Yes), `TC-39` (Yes — script) | `TC-21`, `TC-22` (`books.test.js`), `Catalog.test.jsx` và Playwright `reader.spec.ts` (**8/8 PASS** tại [PR #154](https://github.com/Vincenthevinh/UniLib/pull/154)) đã chạy; tuy nhiên `TC-19`, `TC-20` còn `Partial` và NFR-01 (`TC-39`) chưa đạt ngưỡng P95 ≤ 1s (xem RTM [`05-traceability.md`](../pa4/05-traceability.md)). |
| **UC-06:** View Book Details & Availability | `F02, F04` (`FR-F02-04`, `FR-F04-03`, `SCR-06`) | Must | **Partial** | `TC-14` (Partial), `TC-19` (Partial), `TC-20` (Partial) | `BookDetail.test.jsx` và Playwright `reader.spec.ts` (**8/8 PASS** tại [PR #154](https://github.com/Vincenthevinh/UniLib/pull/154)) đã kiểm thử luồng cơ bản, nhưng `TC-14, TC-19, TC-20` còn `Partial` ở mức kiểm thử tổng hợp W3. |
| **UC-07:** Borrow Book (Checkout) | `F05, F06` (`FR-F05-01..03`, `FR-F06-06`, `SCR-07`, `SCR-10`) | Must | **Partial** | `TC-05` (Yes), `TC-23` (Yes), `TC-24` (Yes), `TC-25` (Partial), `TC-38` (Yes) | Core checkout (`TC-05, TC-23, TC-24`) PASS trên PostgreSQL 16 thật tại [PR #155](https://github.com/Vincenthevinh/UniLib/pull/155) (`406/406`); atomic concurrency (`TC-38`) PASS trong `pa4/concurrency.test.js` (**6/6 PASS** tại [PR #154](https://github.com/Vincenthevinh/UniLib/pull/154)). Tuy nhiên `TC-25` (checkout bản sao đang giữ chỗ 72h) còn `Partial`. |
| **UC-08:** Return Book (Check-in) | `F05, F06` (`FR-F05-04..05`, `FR-F06-04`, `SCR-08`, `SCR-10`) | Must | **Partial** | `TC-26` (Yes), `TC-27` (Partial) | `TC-26` (trả sách không có hàng đợi Pending) đã `Yes` và PASS tại [PR #155](https://github.com/Vincenthevinh/UniLib/pull/155) (`406/406`); `TC-27` (định tuyến trả sách khi có hàng đợi FIFO hoặc sách Damaged/Lost) còn `Partial` trong `04a-tc-list.md`. |
| **UC-09:** Renew Book Loan | `F05` (`FR-F05-06`, `BR-03`, `SCR-11`, `SCR-07`) | Must | **Partial** | `TC-28` (Partial), `TC-29` (Partial) | `loans.unit.test.js` PASS trong bộ `tests/unit` (**386/386 PASS**), nhưng `TC-28` và `TC-29` trong `04a-tc-list.md` đang ở mức `Partial` (chờ đóng đủ integration/E2E test gia hạn trên UI). |
| **UC-10:** Reserve Book Title | `F06` (`FR-F06-01..03`, `SCR-09`, `SCR-06`) | Must | **Partial** | `TC-30` (Partial), `TC-31` (Partial) | `reservations.test.js`, `db.integration.test.js`, `ReserveModal.test.jsx` PASS tại [PR #154](https://github.com/Vincenthevinh/UniLib/pull/154), nhưng `TC-30`, `TC-31` trong `04a-tc-list.md` còn `Partial` (chờ W3 E2E & đóng TC). |
| **UC-11:** Cancel Reservation & Process Expiry | `F06` (`FR-F06-04..05`, `SCR-10`, `SCR-11`) | Must | **Partial** | `TC-32` (Partial), `TC-33` (Partial), `TC-34` (Partial) | `reservations.test.js`, `circulation-hold-fifo.test.js` (**6/6 PASS**), `n4Rules.test.js` đã chạy tại [PR #154](https://github.com/Vincenthevinh/UniLib/pull/154), nhưng `TC-32..34` còn `Partial` theo `04a-tc-list.md`. |
| **UC-12:** View Reader Dashboard & Overdue Desk | `F07` (`FR-F07-01..03`, `SCR-11`, `SCR-12`) | Should | **Partial** | `TC-35` (Yes), `TC-36` (Partial), `TC-37` (Partial) | `TC-35` (`dashboard.test.js`) đã `Yes` và PASS (`386/386` unit tests); `TC-36` và `TC-37` còn `Partial` (`n4Rules.test.js` & `dashboard.test.js`, chờ đóng đủ integration/E2E). |

---

## 2. Tổng hợp Tiến độ Theo Nhóm Yêu cầu & Đối chiếu RTM

* **Tổng số Use Case:** `12` (`UC-01`..`UC-12`):
  * **Done:** `2/12` (`UC-01`, `UC-02` — đều là `Must`).
  * **Partial:** `10/12` (`UC-03`..`UC-11` là `Must`; `UC-12` là `Should`).
  * **Not done:** `0/12` (toàn bộ 12 Use Case đã có mã nguồn backend + frontend và test unit/integration chạy được).
* **Đối chiếu RTM (`docs/pa4/05-traceability.md`):**
  * Thiết kế bao phủ **32/32 FR** (`29/29 Must FR` + `3/3 Should FR`) và **30/30 AC** (`28/28 Core AC` + `2/2 Dashboard AC`).
  * Tổng hợp kiểm thử đã xác thực trên `main` hiện tại:
    * Backend Unit (`npm --prefix backend test -- tests/unit`): **16/16 suites, 386/386 tests PASS** (chạy trực tiếp ngày 15/12/2026).
    * Backend Real-DB (`npm run test:db` trong `W3-VC1`, [PR #155](https://github.com/Vincenthevinh/UniLib/pull/155)): **18/18 suites, 406/406 tests PASS** (2 lần liên tiếp từ DB sạch).
    * Restructure Regression ([`W3-QC1`](../reports/W3/W3-QC1.md), [PR #154](https://github.com/Vincenthevinh/UniLib/pull/154)): Frontend Vitest **224/224 (24 suites)**, PA4 integration **6/6 (3 suites)**, Playwright reader baseline **8/8 PASS**.
