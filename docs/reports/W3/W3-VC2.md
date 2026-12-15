# Báo cáo Bàn giao Kỹ thuật W3 (Handoff Report W3) — W3-VC2

---

## Thông tin Chung (Metadata)

* **Mã công việc (Task ID):** `W3-VC2`
* **Tên công việc:** Renew, overdue & concurrency regression (`TC-27, TC-28, TC-29, TC-36, TC-37, TC-38`)
* **Thời gian thực hiện:** D4 · T5 17/12 · 4h (thực tế: 15/12/2026)
* **Người thực hiện (Owner):** Nguyễn Phan Thế Vinh (23127520) — Backend Lead · PM
* **Người phản biện (Peer Reviewer):** Trần Hà Anh Quân (24127228) / Nguyễn Thanh Thảo Nguyên (24127469) *(chờ review trên PR)*
* **Trạng thái:** Hoàn thành 100% (Code/Test + Docs sẵn sàng tách PR CODE và PR DOCS)
* **Tài liệu căn cứ & Phụ thuộc (Dependencies):**
  * Yêu cầu: `TC-27, TC-28, TC-29, TC-36, TC-37, TC-38`, `BR-03`, `BR-04`, `BR-07`, `BR-08`, `BR-10`, `NFR-05`; `docs/api/contract-w2.md`, `docs/pa4/04a-tc-list.md`, `docs/pa3/06-ui-screen-specs.md`
  * Task tiền đề: `W3-VC1` (auth/users/checkout integration tests), `W3-QC1` (chuyển `tests/integration/pa4/` vào `backend/tests/integration/pa4/`)
  * Branch Git & PR: `main` *(tách 2 PR: PR CODE cho `backend/**` và PR DOCS cho `docs/**`)*

---

## 1. Mục tiêu Công việc (Goal)

* Hoàn thiện và chuyển trạng thái 6 test case `TC-27, TC-28, TC-29, TC-36, TC-37, TC-38` trong `docs/pa4/04a-tc-list.md` sang `Yes` với test tự động chạy trên PostgreSQL 16 thật.
* Kiểm chứng đầy đủ gia hạn tối đa 1 lần (`BR-03`) theo BVA (ngày 14 tại `dueAt`, ngày 15 quá hạn, đã renew, có hàng chờ `Pending`, đã trả, thiếu/không đúng chủ sở hữu), return routing (`Good` + FIFO hold vs `Damaged`/`Lost`), quá hạn chặn mượn/đặt trước (`BR-04`), sort số học `lateDays` giảm dần trên dashboard thủ thư (`TC-37`), và checkout nguyên tử bằng `SELECT FOR UPDATE` (`TC-38`).
* Chạy lại `backend/tests/integration/pa4/concurrency.test.js` pass 5/5 lần liên tiếp không flaky (dùng `Promise.all`, không `sleep`/timeout cứng).

---

## 2. Chi tiết Triển khai & Kết quả (Implementation & Results)

### 2.1 Mã nguồn & Kỹ thuật (Code Implementation)
* **Kiểm tra & Xác minh Logic Hiện tại (`loans.service.js`, `dashboard.service.js`):**
  * `loansService.renewLoan`: khóa theo thứ tự `BookTitle -> BookCopy/Loan`, kiểm tra `returnedAt !== null` (`409 LOAN_ALREADY_RETURNED`), `renewedAt !== null` (`422 RENEWAL_LIMIT_EXCEEDED`), `dueAt < now` (`422 OVERDUE_RENEWAL_DENIED`), `pendingReservations > 0` (`422 PENDING_RESERVATION_EXISTS`), gia hạn `+14` ngày từ `dueAt`.
  * `loansService.returnBook`: định tuyến bản sao `Good` cho hàng chờ FIFO `Pending` (`Reserved`, 72h) hoặc giữ nguyên `Damaged`/`Lost` (không cấp `Ready` hold).
  * `dashboardService.getReaderDashboard` & `loansService.checkout`: áp dụng `BR-04` (`READER_OVERDUE`) chặn cả checkout và reservation khi có sách quá hạn, đồng thời hiển thị `overdueFlags`, `restrictions`, `alerts` trên `GET /api/me/dashboard`.
  * `dashboardService.getLibrarianOverdue`: sắp xếp theo `[{ dueAt: 'asc' }, { id: 'asc' }]` tương đương `lateDays` giảm dần theo giá trị số.
  * Không phát hiện API defect mới trong quá trình kiểm chứng; toàn bộ logic hiện tại khớp `docs/api/contract-w2.md`.
* **Gắn `@TC-xx` mapping vào các suite hiện có:**
  * `backend/tests/unit/loans.unit.test.js`: gắn `@TC-26`, `@TC-27`, `@TC-28`, `@TC-29`, `@TC-36`, `@TC-37`.
  * `backend/tests/unit/dashboard.test.js`: gắn `@TC-35`, `@TC-36`, `@TC-37`.
  * `backend/tests/integration/pa4/circulation-hold-fifo.test.js`: gắn `@TC-25`, `@TC-27`, `@TC-32`, `@TC-34`.
  * `backend/tests/integration/pa4/concurrency.test.js`: gắn `@TC-38`.
* **Tạo bộ Integration Test PostgreSQL 16 (`backend/tests/integration/f05-f07.integration.test.js`):**
  * Dùng `jest.useFakeTimers` với `DO_NOT_FAKE_TIMERS` cho đồng hồ xác định (không `sleep`), gọi `refreshTokens()` sau khi dịch đồng hồ +14/+15 ngày để tránh JWT hết hạn.
  * `@TC-27`: return `Good` kích hoạt FIFO `Ready` hold (72h) vs return `Damaged`/`Lost` giữ nguyên trạng thái `Damaged`/`Lost` và không cấp hold dù có hàng chờ `Pending`.
  * `@TC-28`: renew hợp lệ `+14` ngày, BVA ngày 14 (`now === originalDueAt`, được phép), và Librarian gia hạn hộ Reader.
  * `@TC-29`: BVA ngày 15 (`422 OVERDUE_RENEWAL_DENIED`), renew lần 2 (`422 RENEWAL_LIMIT_EXCEEDED`), có hàng chờ `Pending` (`422 PENDING_RESERVATION_EXISTS`), đã trả (`409 LOAN_ALREADY_RETURNED`), loan không tồn tại (`404 LOAN_NOT_FOUND`), Reader khác (`403 FORBIDDEN`) và chưa đăng nhập (`401`).
  * `@TC-36`: cảnh báo hạn chế trên `GET /api/me/dashboard`, chặn `POST /api/loans/checkout` & `POST /api/reservations` với `422 READER_OVERDUE`, và khôi phục quyền mượn sau khi trả sách quá hạn.
  * `@TC-37`: tạo 5 khoản mượn quá hạn lệch thứ tự (`2, 11, 1, 10, 3` ngày) và xác nhận `GET /api/librarian/overdue`, `GET /api/dashboard/overdue`, `GET /api/loans/overdue`, `GET /api/dashboard/librarian` đều sort số học giảm dần `[11, 10, 3, 2, 1]` kèm thông tin liên hệ Reader.

### 2.2 Tài liệu PA4 & PA5 (Documentation Contribution)
* Cập nhật `docs/pa4/04a-tc-list.md`: chuyển `TC-27, TC-28, TC-29, TC-36, TC-37` sang `Yes` (cùng `TC-38` đã `Yes`).
* Cập nhật `docs/pa5/08-ai-usage-log.md`: bổ sung dòng log AI usage #4 cho `W3-VC2`.

---

## 3. Danh sách File Thay đổi / Tạo mới (File Changes)

| Đường dẫn file | Loại thay đổi | Mô tả chi tiết thay đổi |
| :--- | :---: | :--- |
| `backend/tests/integration/f05-f07.integration.test.js` | Tạo mới | Integration tests trên PostgreSQL 16 (`unilib_test`) cho `TC-27, TC-28, TC-29, TC-36, TC-37` |
| `backend/tests/unit/loans.unit.test.js` | Cập nhật | Gắn `@TC-26, @TC-27, @TC-28, @TC-29, @TC-36, @TC-37` |
| `backend/tests/unit/dashboard.test.js` | Cập nhật | Gắn `@TC-35, @TC-36, @TC-37` |
| `backend/tests/integration/pa4/circulation-hold-fifo.test.js` | Cập nhật | Gắn `@TC-25, @TC-27, @TC-32, @TC-34` |
| `backend/tests/integration/pa4/concurrency.test.js` | Cập nhật | Gắn `@TC-38` |
| `docs/pa4/04a-tc-list.md` | Cập nhật | Chuyển `TC-27, TC-28, TC-29, TC-36, TC-37` sang `Yes` |
| `docs/pa5/08-ai-usage-log.md` | Cập nhật | Ghi log AI usage cho `W3-VC2` |
| `docs/reports/W3/W3-VC2.md` | Tạo mới | Báo cáo bàn giao `W3-VC2` |

---

## 4. Bằng chứng Kiểm chứng (Verification Evidence)

### 4.1 Lệnh chạy & Quy trình Kiểm thử (How to Run & Verify)
```powershell
cd backend
npm run lint
npm run test:db
npm run test:integration
$env:REQUIRE_TEST_DB='true'
$env:TEST_DATABASE_URL='postgresql://unilib:unilib_dev_only@127.0.0.1:55433/unilib_test?schema=public'
$env:DATABASE_URL=$env:TEST_DATABASE_URL
$env:JWT_SECRET='pa4-integration-test-secret-at-least-32-chars'
for ($i = 1; $i -le 5; $i++) {
  Write-Output "=== Concurrency Run $i/5 ==="
  node --experimental-vm-modules node_modules/jest/bin/jest.js --runInBand --detectOpenHandles --testPathIgnorePatterns=/node_modules/ --runTestsByPath tests/integration/pa4/concurrency.test.js
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}
```

### 4.2 Kết quả Kiểm thử Thực tế (Automated & Manual Test Output)
* **Kiểm tra Linter:** `npm run lint` → `0 errors, 0 warnings`.
* **Kết quả `npm run test:db`:** `Database reset + seed + design checks: 3.18s` · `Test Suites: 19 passed, 19 total` · `Tests: 411 passed, 411 total` · `14.555 s`.
* **Kết quả `npm run test:integration`:** `Clean DB reset + design checks: 1.45s` · `Test Suites: 3 passed, 3 total` · `Tests: 6 passed, 6 total` · `3.975 s`.
* **Kết quả chạy `tests/integration/pa4/concurrency.test.js` 5 lần liên tiếp (5/5 PASS):**
  * Lần 1/5: `1 passed, 1 total` · `2 passed, 2 total` (`1.196 s`)
  * Lần 2/5: `1 passed, 1 total` · `2 passed, 2 total` (`1.217 s`)
  * Lần 3/5: `1 passed, 1 total` · `2 passed, 2 total` (`1.189 s`)
  * Lần 4/5: `1 passed, 1 total` · `2 passed, 2 total` (`1.203 s`)
  * Lần 5/5: `1 passed, 1 total` · `2 passed, 2 total` (`1.175 s`)

---

## 5. Vấn đề Tồn đọng & Rủi ro (Pending Issues & Risks)

* **Lỗi còn lại:** Không có lỗi API defect phát sinh trong phạm vi `TC-27, TC-28, TC-29, TC-36, TC-37, TC-38`.
* **Lưu ý khi test giả lập thời gian (Fake Timers + JWT):** Khi dịch `jest.setSystemTime` qua +14/+15 ngày, JWT ký ở thời điểm gốc bị hết hạn (`401`), cần đăng nhập lại (`refreshTokens()`) sau khi dịch đồng hồ.
* **Lưu ý PR:** Tách riêng **PR CODE** (`backend/**`) và **PR DOCS** (`docs/**`) theo quy tắc dự án.

---

## 6. Người Tiếp nhận & Chuyển giao (Consumer & Downstream Handoff)

* **Thành viên nhận tiếp theo (Consumer):** Nhóm QA / Frontend (`Nguyễn Thanh Thảo Nguyên`, `Ánh`) và Reviewer (`Trần Hà Anh Quân`).
* **Đầu vào chuyển giao:** Toàn bộ `TC-27, TC-28, TC-29, TC-36, TC-37, TC-38` đã `Yes` và pass trên PostgreSQL 16 thật; `concurrency.test.js` ổn định 5/5 lần với `Promise.all`.

---

## 7. Nhật ký Sử dụng AI (AI Usage Log)

| # | Công cụ AI | Tác vụ / Mục đích sử dụng | Câu lệnh chính (Prompt tóm tắt) | Đánh giá & Hiệu chỉnh của con người (How verified/changed) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | Gemini 4 Hydrogen (Medium) | Gắn `@TC-xx`, viết `f05-f07.integration.test.js`, chạy `test:db`, `test:integration`, `concurrency.test.js` 5 lần và cập nhật tài liệu | `"Thực hiện W3-VC2 — Renew, overdue & concurrency regression"` | Đã rà soát toàn bộ test và service, sửa lỗi JWT hết hạn khi dịch fake timer +14/+15 ngày bằng `refreshTokens()`, chạy `npm run lint`, `npm run test:db` (19/19 suites, 411/411 tests), `npm run test:integration` (3/3 suites, 6/6 tests) và `concurrency.test.js` pass 5/5 lần. |

---

## 8. Ký xác nhận & Nghiệm thu (Review & Sign-off)

* **Người thực hiện ký tên:** Nguyễn Phan Thế Vinh — Ngày 15/12/2026
* **Người phản biện xác nhận:** `[Chờ review PR]`
