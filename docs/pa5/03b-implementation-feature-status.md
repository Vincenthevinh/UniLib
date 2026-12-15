## Feature Status

* **Owner (Duy nhất):** Nguyễn Phan Thế Vinh (23127520 — Backend Lead · PM)
* **Deadline:** **D6 (19/12/2026)** *(Merge vào `pa/PA5/T05-PA5.docx` tại D8 — 21/12/2026)*
* **Vị trí trong DOCX:** `Heading 1: Implementation > Heading 2: Feature Status`
* **Quy tắc dẫn link Evidence:** Tuân thủ [`docs/pa5/README.md`](README.md) (dùng đường dẫn tương đối trong repo, link GitHub PR `#` / tag, hoặc file trong `docs/pa5/evidence/`; không dùng đường dẫn local `C:\...`, không commit secret/PII).

---

> Nội dung chi tiết bảng trạng thái `UC-01`..`UC-12` được biên soạn tại [`docs/pa5/02-feature-status.md`](02-feature-status.md) (deliverable của task `W3-VD2`). Bảng tóm tắt dưới đây đồng bộ trực tiếp để phục vụ merge `T05-PA5.docx` tại D8.

| Feature / use case | Priority | Status (Done / Partial / Not done) | Notes |
| :--- | :---: | :---: | :--- |
| UC-01: Log In & Manage Session | Must | **Done** | [PR #155](https://github.com/Vincenthevinh/UniLib/pull/155) (`W3-VC1`): `TC-01..04, TC-09` PASS (`npm run test:db` 406/406; `tests/unit` 386/386); [PR #154](https://github.com/Vincenthevinh/UniLib/pull/154): `Login.test.jsx` + `reader.spec.ts` 8/8 PASS. |
| UC-02: Manage User Accounts | Must | **Done** | [PR #155](https://github.com/Vincenthevinh/UniLib/pull/155) (`W3-VC1`): `TC-03, TC-06..08` PASS (`npm run test:db` 406/406); [PR #154](https://github.com/Vincenthevinh/UniLib/pull/154): `AdminUsers.n5.test.jsx` PASS. |
| UC-03: Manage Book Catalog (Titles) | Must | **Partial** | `TC-10..14` ở mức `Partial` trong `docs/pa4/04a-tc-list.md` (chờ đóng đủ DB/E2E W3). |
| UC-04: Manage Book Copies & Inventory | Must | **Partial** | `TC-14..18` ở mức `Partial` trong `docs/pa4/04a-tc-list.md`. |
| UC-05: Search & Browse Catalog | Must | **Partial** | `TC-21, TC-22` PASS; `TC-19, TC-20` `Partial`; NFR-01 (`TC-39`) chưa xác minh P95 ≤ 1s. |
| UC-06: View Book Details & Availability | Must | **Partial** | `BookDetail.test.jsx` & `reader.spec.ts` 8/8 PASS; `TC-14, TC-19, TC-20` còn `Partial`. |
| UC-07: Borrow Book (Checkout) | Must | **Partial** | `TC-05, TC-23, TC-24` PASS ([PR #155](https://github.com/Vincenthevinh/UniLib/pull/155)); `TC-38` PASS ([PR #154](https://github.com/Vincenthevinh/UniLib/pull/154)); `TC-25` (held-copy pickup) còn `Partial`. |
| UC-08: Return Book (Check-in) | Must | **Partial** | `TC-26` PASS ([PR #155](https://github.com/Vincenthevinh/UniLib/pull/155)); `TC-27` (FIFO/Damaged/Lost routing) còn `Partial`. |
| UC-09: Renew Book Loan | Must | **Partial** | `loans.unit.test.js` PASS; `TC-28, TC-29` còn `Partial` trong `docs/pa4/04a-tc-list.md`. |
| UC-10: Reserve Book Title | Must | **Partial** | `reservations.test.js` & `ReserveModal.test.jsx` PASS; `TC-30, TC-31` còn `Partial`. |
| UC-11: Cancel Reservation & Process Expiry | Must | **Partial** | `circulation-hold-fifo.test.js` (6/6 PASS); `TC-32..34` còn `Partial`. |
| UC-12: View Reader Dashboard & Overdue Desk | Should | **Partial** | `TC-35` PASS (`dashboard.test.js`); `TC-36, TC-37` còn `Partial`. |
