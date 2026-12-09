# PA4 §2 — Test Risks & Mitigation Plan (Rủi ro Kiểm thử & Biện pháp Giảm thiểu)

* **Dự án:** UniLib — University Library Management System (Nhóm T05)
* **Phạm vi tài liệu:** PA4 §2.7 Test Risks and Contingencies
* **Mã tài liệu:** `PA4-DOC-02D`
* **Tác giả:** Nguyễn Phan Thế Vinh (23127520 — Team Lead / PM · Backend · Tester)
* **Task:** `V5-W2` · **Ngày lập:** 06/12/2026
* **Căn cứ:** `docs/api/contract-w2.md` (`v2.0.0-frozen`), `docs/pa4/01-objectives-scope.md`, `docs/pa4/02-test-levels.md`, `docs/pa4/02-test-environment-data.md`, `docs/pa4/02c-entry-exit-defects-schedule.md`, các báo cáo `src/W2/*.md`.

---

## 1. Mục đích & Phương pháp Đánh giá Rủi ro

Tài liệu này xác định các rủi ro kỹ thuật và quy trình có khả năng làm sai lệch kết quả kiểm thử, bỏ sót lỗi nghiêm trọng (`P0`/`P1`), hoặc làm trễ mốc nghiệm thu PA4 / Demo Rehearsal của nhóm T05. Mỗi rủi ro được đánh giá theo:
* **Xác suất xảy ra (Likelihood):** `High` / `Medium` / `Low`
* **Mức độ ảnh hưởng (Impact):** `Critical` / `High` / `Medium`
* **Cấp độ rủi ro (Risk Level):** Tổ hợp Likelihood × Impact
* **Biện pháp phòng ngừa (Mitigation)** và **Kế hoạch ứng phó (Contingency)** gắn với chủ sở hữu cụ thể.

---

## 2. Danh mục Rủi ro Kiểm thử & Biện pháp Giảm thiểu (≥ 5 Rủi ro)

| ID | Nhóm rủi ro | Mô tả rủi ro & Tác động thực tế tại UniLib | Likelihood | Impact | Biện pháp Giảm thiểu (Mitigation) | Kế hoạch Ứng phó (Contingency) & Owner |
| :---: | :--- | :--- | :---: | :---: | :--- | :--- |
| **TR-01** | **Contract & FE↔BE Drift** | Giao diện Frontend (`src/client`) và Backend (`src/server`) lệch đường dẫn API, cấu trúc payload hoặc mã lỗi `error.code` (ví dụ: `Q4-W2` ghi nhận sai khác tên mã lỗi F01 giữa tài liệu đóng băng và runtime như `INVALID_CREDENTIALS` vs `UNAUTHENTICATED`), dẫn đến lỗi chỉ phát hiện muộn khi ghép tích hợp hoặc demo. | Medium | Critical | 1. Đóng băng `docs/api/contract-w2.md` (`v2.0.0-frozen`) và `docs/api/openapi-w2.json` (41 operations).<br>2. Chạy `tests/openapi.test.js` đối chiếu route thực tế.<br>3. Áp dụng nguyên tắc **Stop-the-line**: mọi lỗi `P0`/`P1` FE↔BE chặn checkpoint D10, owner sửa ngay trong ngày. | Giữ tương thích mã lỗi runtime hiện hành; cập nhật `src/client/src/api/businessErrors.js` và ghi nhận sai khác vào `review-log.md`.<br>**Owner:** Vinh & Nguyên |
| **TR-02** | **Concurrency & Race Condition (`NFR-05`)** | Hai yêu cầu `POST /api/loans/checkout` hoặc `return` vs `checkout` chạy song song trên cùng một `BookCopy` có thể tạo 2 `Loan` active hoặc gán trùng `Ready` hold nếu thiếu khóa bi quan hoặc sai thứ tự khóa, gây hỏng toàn vẹn CSDL. | Medium | Critical | 1. Chuẩn hóa thứ tự khóa `User -> BookTitle -> BookCopy` với `SELECT ... FOR UPDATE` trong `prisma.$transaction`.<br>2. Duy trì partial unique index trên PostgreSQL (`check-data-design.js` kiểm tra 25 index & 6 FK `RESTRICT`).<br>3. Chạy `tests/integration/concurrency.test.js` (`Promise.all` 2 request song song phải trả `[201, 409]`). | Khóa merge mọi PR chạm vào `loans.service.js` hoặc `reservations.js` nếu `concurrency.test.js` hoặc `test:integration` chưa pass 2 lần liên tiếp.<br>**Owner:** Vinh & Quân |
| **TR-03** | **Time-Dependent Logic & Clock Drift (`BR-02`, `BR-08`)** | Nghiệp vụ hạn trả 14 ngày (`dueAt`), quá hạn (`lateDays`), và hết hạn giữ chỗ đúng mốc `72h` phụ thuộc thời gian thực (`Date.now()`). Nếu dùng đồng hồ thật, test sẽ chậm hoặc flaky; nếu clock giữa client và server lệch múi giờ, countdown `SCR-10` / `SCR-11` hiển thị sai. | High | High | 1. Backend dùng Jest Fake Timers (`jest.setSystemTime`) với `doNotFake` cho I/O trong `circulation-hold-fifo.test.js` để kiểm chứng biên `expiresAt - 1ms` và `expiresAt`.<br>2. Server luôn là nguồn chân lý (source of truth) về `status` và `lateDays`; FE chỉ hiển thị countdown tham chiếu và hỗ trợ refresh. | Chạy kiểm thử unit logic `n4Rules.test.js` trên nhiều múi giờ (`Asia/Ho_Chi_Minh` và `America/New_York`) để xác nhận không phụ thuộc local timezone.<br>**Owner:** Vinh & Nguyên |
| **TR-04** | **Test Environment & DB Isolation Failure** | Môi trường kiểm thử tích hợp và E2E (`db.integration.test.js`, `test:integration`, Playwright `e2e/start-api.mjs`) phụ thuộc Docker Desktop chạy container PostgreSQL 16 (`unilib_test`, cổng `55433`, `tmpfs`). Nếu Docker daemon tắt hoặc nhầm sang DB demo (`55432`), test bị skip hoặc làm hỏng dữ liệu demo. | High | High | 1. Tách biệt tuyệt đối `docker-compose.test.yml` (`55433`) với demo DB (`55432`).<br>2. Bắt buộc kiểm tra an toàn qua `validateTestDatabaseUrl` (`test-db-url.test.js`) trước khi chạy `migrate reset`.<br>3. Ghi rõ trạng thái **Skipped / Blocked** thay vì báo Pass giả khi Docker không khả dụng. | Khi Docker Desktop chưa khởi động, tách biệt kết quả unit/mocked suite (`npm test`) với DB integration/Playwright E2E và gắn cờ `Blocked by Environment` trước khi ký Gate.<br>**Owner:** Quân & Vinh |
| **TR-05** | **Performance Regression (`NFR-01`, `NFR-02`)** | Dữ liệu demo chỉ có 30 đầu sách nên không phản ánh tải thực tế `10.000` đầu sách. Thực tế đo `V4-W2` bằng k6 (`100 VUs`) ghi nhận `P95 = 1.11s` (vượt nhẹ ngưỡng `1.00s`), và `A5-W2` ghi nhận LCP giả lập 4G vượt `2.500ms` ở một số màn hình nếu thiếu tối ưu. | High | Medium | 1. Tách riêng fixture hiệu năng `seed-perf-10k.js` (`10.000` `book_titles`) và kịch bản `tests/perf/search.k6.js`.<br>2. Đo LCP bằng tối thiểu 10 mẫu cold-load độc lập mỗi profile và tính `nearest-rank P90` theo `02g-ui-nfr-approach.md`. | Ghi nhận rõ điều kiện môi trường đo (Windows local + Docker k6) và mở issue tối ưu `listBooks` (gộp SQL `LIMIT/OFFSET` thay vì `WHERE id IN (...)`) ở backlog `P2`.<br>**Owner:** Quân, Vinh & Ánh |
| **TR-06** | **Test Spec Format & ID Collision** | Nhiều thành viên cùng soạn thảo test case dẫn đến trùng lặp ID (ví dụ: `04a-tc-list.md` gán `TC-16..20` cho Copy/Catalog trong khi `04e-tc-specs-16-20.md` cũng dùng `TC-16..20` cho Dashboard/Overdue/NFR) hoặc sai chuẩn tiêu đề `"Verify … when …"`, gây nhầm lẫn khi đối chiếu RTM và thực thi kiểm thử. | High | Medium | 1. Thiết lập bảng master ID duy nhất tại `docs/pa4/04a-tc-list.md` (`TC-01..TC-40`).<br>2. Thực hiện review chéo bắt buộc tại `V5-W2` (`docs/pa4/review-log.md`) kiểm tra 4 tiêu chí: ID, Title format `"Verify … when …"`, Technique, Priority. | Chuẩn hóa bảng ánh xạ điều phối ID trong `review-log.md` (không tự ý xóa ID của thành viên khác mà lập bảng quy chiếu chính thức cho PA4 §4.2).<br>**Owner:** Vinh (PM/QA) |
| **TR-07** | **Mock vs Real API Illusion in UI Tests** | Các bài test component Vitest dùng mock service hoặc `VITE_USE_MOCK=true` có thể pass 100% dù API thật thay đổi schema, hoặc che giấu lỗi network/CORS/loading state (`NFR-08`). | Medium | High | 1. Bắt buộc cấu hình `VITE_USE_MOCK=false` khi chạy Playwright E2E (`playwright.config.ts`) và kiểm tra live API.<br>2. Kiểm thử riêng luồng offline/retry (`offline dashboard retries against the real server`) và CORS allowlist (`cors.test.js`). | Mọi tính năng UI chỉ được tính `Verified` khi có bằng chứng chạy trên `VITE_USE_MOCK=false` kết nối Express + PostgreSQL thật.<br>**Owner:** Ánh & Nguyên |

---

## 3. Ngưỡng Chấp nhận Rủi ro & Cổng Kiểm soát (Risk Gate Policy)

1. **Chặn phát hành tuyệt đối (Hard Stop):** Bất kỳ lỗi nào thuộc nhóm **TR-01** (vỡ contract/RBAC) hoặc **TR-02** (race condition / hỏng toàn vẹn dữ liệu) ở mức `P0`/`P1` đều phải đóng băng merge và xử lý ngay trong ngày.
2. **Minh bạch trạng thái (Honest Reporting):** Rủi ro **TR-04** và **TR-05** nếu chưa đủ điều kiện môi trường đo chuẩn (ví dụ: Docker daemon dừng hoặc thiếu 10 mẫu cold-load trên profile đã thống nhất) phải ghi rõ trạng thái `Blocked` / `Not Verified`, tuyệt đối không suy diễn thành `Pass`.
3. **Kỳ rà soát:** Tài liệu này được rà soát lại trước khi xuất bản `PA4-TestPlan-TestCases.docx` và trước buổi Demo Rehearsal.
