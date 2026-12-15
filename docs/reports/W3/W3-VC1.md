# Báo cáo Bàn giao Kỹ thuật W3 (Handoff Report W3) — W3-VC1

---

## Thông tin Chung (Metadata)

* **Mã công việc (Task ID):** `W3-VC1`
* **Tên công việc:** Đóng TC backend: Auth / Users / Checkout (`TC-03, TC-06..09, TC-23, TC-24, TC-26`)
* **Thời gian thực hiện:** D2 · T3 15/12 → D3 · T4 16/12 · 5h
* **Người thực hiện (Owner):** Nguyễn Phan Thế Vinh (23127520) — Backend Lead · PM
* **Người phản biện (Peer Reviewer):** Trần Hà Anh Quân (24127228) / Nguyễn Thanh Thảo Nguyên (24127469) *(chờ review trên PR)*
* **Trạng thái:** Hoàn thành 100% (Code + Test + Docs sẵn sàng tách PR CODE và PR DOCS)
* **Tài liệu căn cứ & Phụ thuộc (Dependencies):**
  * Yêu cầu: `FR-F01-01..04`, `FR-F05-01..05`, `AC-F01-01..04`, `BR-01`, `BR-02`, `BR-04`, `BR-10`, `NFR-03..05`; `docs/api/contract-w2.md`, `docs/pa4/04a-tc-list.md`, `docs/pa4/04b-tc-specs-01-05.md`, `docs/pa4/04c-tc-specs-06-10.md`
  * Task tiền đề: `W3-QC1` (cấu trúc `backend/`, `frontend/`, `database/`, `deployment/`, `docs/`), seed `Q1-W2`
  * Branch Git & PR: `main` *(khuyến nghị tách 2 PR: PR CODE cho `backend/**` và PR DOCS cho `docs/**`)*

---

## 1. Mục tiêu Công việc (Goal)

* Biến các test case `Partial` / `Planned` của F01 & F05 (`TC-03, TC-06, TC-07, TC-08, TC-09, TC-23, TC-24, TC-26`) trong `docs/pa4/04a-tc-list.md` thành test tự động Jest + Supertest chạy trên PostgreSQL 16 thật (`npm run test:db`).
* Triển khai thu hồi phiên cho `TC-09` (`POST /api/auth/logout`): token cũ bị từ chối với `401 UNAUTHENTICATED` sau khi đăng xuất.
* Gắn comment `@TC-xx` để map trực tiếp `TC → test`, không `.skip`, không phụ thuộc thứ tự chạy, `npm run test:db` pass 2 lần liên tiếp từ DB sạch.

---

## 2. Chi tiết Triển khai & Kết quả (Implementation & Results)

### 2.1 Mã nguồn & Kỹ thuật (Code Implementation)
* **Thu hồi JWT khi logout (`TC-09`):**
  * Tạo `backend/src/modules/auth/tokenRevocation.js`: lưu `jti` và SHA-256 hash của JWT đã thu hồi kèm `exp` (tự dọn entry hết hạn), giữ nguyên 5 bảng chuẩn hóa của `schema.prisma` theo `check-data-design.js`.
  * Cập nhật `backend/src/modules/auth/auth.service.js`: `login()` gắn `jti: randomUUID()` vào JWT payload; `logout(_userId, rawToken)` gọi `revokeToken(rawToken)`.
  * Cập nhật `backend/src/modules/auth/auth.controller.js`: trích xuất Bearer token từ header `Authorization` truyền vào `authService.logout`.
  * Cập nhật `backend/src/middlewares/auth.js`: kiểm tra `isTokenRevoked(token, payload)` sau khi verify JWT, trả `401 UNAUTHENTICATED` (`Token has been revoked`) nếu token đã bị thu hồi.
* **Bổ sung Unit Test & `@TC-xx` mapping:**
  * `backend/tests/unit/auth.test.js`: gắn `@TC-01`, `@TC-02`, `@TC-03`, `@TC-09`; bổ sung case kiểm tra token bị từ chối `401` khi tài khoản bị deactivate (`@TC-03`) và token cũ bị từ chối `401` sau `POST /api/auth/logout` trong khi login lại cấp token mới hợp lệ (`@TC-09`).
  * `backend/tests/unit/users.test.js`: gắn `@TC-06`, `@TC-07`, `@TC-08`; bổ sung các biến thể BVA/EP cho `POST /api/users` (`username` 2 vs 3 ký tự, `password` 5 vs 6 vs >72 UTF-8 bytes, email sai định dạng, role ngoài enum).
  * `backend/tests/unit/loans.unit.test.js`: gắn `@TC-05`, `@TC-23`, `@TC-24`, `@TC-26` lên các case checkout/limit/overdue/return tương ứng.
* **Bộ Integration Test chạy trên DB thật (`test:db`):**
  * Tạo `backend/tests/integration/f01-f05.integration.test.js`: test end-to-end với PostgreSQL 16 (`unilib_test`) cho toàn bộ `TC-03, TC-06, TC-07, TC-08, TC-09, TC-23, TC-24, TC-26`, mỗi test có `beforeEach` truncate & seed độc lập.

### 2.2 Tài liệu PA4 & PA5 (Documentation Contribution)
* Cập nhật `docs/pa4/04a-tc-list.md`: chuyển trạng thái `TC-03, TC-06, TC-07, TC-08, TC-09, TC-23, TC-24, TC-26` từ `Partial`/`Planned` sang `Yes`.
* Cập nhật `docs/pa5/08-ai-usage-log.md`: ghi nhận nhật ký sử dụng AI cho task `W3-VC1`.

---

## 3. Danh sách File Thay đổi / Tạo mới (File Changes)

| Đường dẫn file | Loại thay đổi | Mô tả chi tiết thay đổi |
| :--- | :---: | :--- |
| `backend/src/modules/auth/tokenRevocation.js` | Tạo mới | Store thu hồi JWT theo `jti` và hash token đến `exp` |
| `backend/src/modules/auth/auth.service.js` | Cập nhật | Thêm `jti` khi sign JWT và gọi `revokeToken` trong `logout` |
| `backend/src/modules/auth/auth.controller.js` | Cập nhật | Truyền Bearer token vào `authService.logout` |
| `backend/src/middlewares/auth.js` | Cập nhật | Từ chối token đã thu hồi với `401 UNAUTHENTICATED` |
| `backend/tests/unit/auth.test.js` | Cập nhật | Gắn `@TC-01..03, @TC-09` và thêm case deactivate/logout revocation |
| `backend/tests/unit/users.test.js` | Cập nhật | Gắn `@TC-06..08` và thêm BVA/EP subcases cho `POST /api/users` |
| `backend/tests/unit/loans.unit.test.js` | Cập nhật | Gắn `@TC-05, @TC-23, @TC-24, @TC-26` |
| `backend/tests/integration/f01-f05.integration.test.js` | Tạo mới | Integration tests trên PostgreSQL thật cho `TC-03, TC-06..09, TC-23, TC-24, TC-26` |
| `docs/pa4/04a-tc-list.md` | Cập nhật | Chuyển `TC-03, TC-06..09, TC-23, TC-24, TC-26` sang `Yes` |
| `docs/pa5/08-ai-usage-log.md` | Cập nhật | Ghi log AI usage cho `W3-VC1` |
| `docs/reports/W3/W3-VC1.md` | Tạo mới | Báo cáo bàn giao `W3-VC1` |

---

## 4. Bằng chứng Kiểm chứng (Verification Evidence)

### 4.1 Lệnh chạy & Quy trình Kiểm thử (How to Run & Verify)
```powershell
docker compose -f deployment/docker-compose.test.yml up -d
cd backend
npm run lint
npm run test:db
npm run test:db
Get-ChildItem tests -Recurse -Filter *.js | Select-String -Pattern "@TC-"
```

### 4.2 Kết quả Kiểm thử Thực tế (Automated & Manual Test Output)
* **Kiểm tra Linter:** `npm run lint` → `0 errors, 0 warnings`.
* **Kết quả `npm run test:db` (Lần 1 — DB sạch):** `Database reset + seed + design checks: 3.17s` · `Test Suites: 18 passed, 18 total` · `Tests: 406 passed, 406 total` · `13.261 s`.
* **Kết quả `npm run test:db` (Lần 2 — DB sạch):** `Database reset + seed + design checks: 3.42s` · `Test Suites: 18 passed, 18 total` · `Tests: 406 passed, 406 total` · `13.631 s`.
* **Kiểm tra mapping `@TC-`:** Đủ comment `@TC-01, @TC-02, @TC-03, @TC-05, @TC-06, @TC-07, @TC-08, @TC-09, @TC-23, @TC-24, @TC-26` trong `backend/tests/`.

---

## 5. Vấn đề Tồn đọng & Rủi ro (Pending Issues & Risks)

* **Tồn đọng (Limitations):**
  * Cơ chế thu hồi token của `TC-09` lưu trong bộ nhớ tiến trình Node (`tokenRevocation.js`) để giữ nguyên 5 bảng chuẩn hóa của DB theo `check-data-design.js`. Nếu triển khai multi-instance backend trên production cần chuyển sang Redis/bảng `revoked_tokens`.
  * Phần luồng UI của `TC-03` (màn hình login), `TC-08` (hộp thoại confirm), `TC-09` (xóa sessionStorage ở client) thuộc phạm vi test frontend.
* **Lỗi còn lại:** Không có lỗi API defect phát sinh trong phạm vi F01/F05 đã kiểm tra.
* **Lưu ý PR:** Nhớ tách riêng **PR CODE** (`backend/**`) và **PR DOCS** (`docs/**`) theo quy tắc dự án.

---

## 6. Người Tiếp nhận & Chuyển giao (Consumer & Downstream Handoff)

* **Thành viên nhận tiếp theo (Consumer):** Nhóm QA / Frontend (`Nguyễn Thanh Thảo Nguyên`, `Ánh`) và Reviewer (`Trần Hà Anh Quân`).
* **Đầu vào chuyển giao:** `POST /api/auth/logout` đã thu hồi token phía server (`401 UNAUTHENTICATED` cho token cũ), toàn bộ `TC-03, TC-06..09, TC-23, TC-24, TC-26` đã xanh trên `npm run test:db`.

---

## 7. Nhật ký Sử dụng AI (AI Usage Log)

| # | Công cụ AI | Tác vụ / Mục đích sử dụng | Câu lệnh chính (Prompt tóm tắt) | Đánh giá & Hiệu chỉnh của con người (How verified/changed) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | Gemini 4 Hydrogen (Medium) | Cài đặt `tokenRevocation.js`, gắn `@TC-xx`, viết `f01-f05.integration.test.js`, cập nhật `04a-tc-list.md` và `W3-VC1.md` | `"Thực hiện W3-VC1 — Đóng TC backend: Auth / Users / Checkout và chạy test:db pass 2 lần liên tiếp"` | Đã rà soát code, chạy `npm run lint` (0 errors, 0 warnings) và `npm run test:db` pass 2 lần liên tiếp (18/18 suites, 406/406 tests). |

---

## 8. Ký xác nhận & Nghiệm thu (Review & Sign-off)

* **Người thực hiện ký tên:** Nguyễn Phan Thế Vinh — Ngày 15/12/2026
* **Người phản biện xác nhận:** `[Chờ review PR]`
