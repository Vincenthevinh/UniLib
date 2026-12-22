# Báo cáo Bàn giao Kỹ thuật W3 (Handoff Report W3) — W3-VC3

---

## Thông tin Chung (Metadata)

* **Mã công việc (Task ID):** `W3-VC3`
* **Tên công việc:** Contract parity `/api` vs `/api/v1` + sửa lỗi nối API
* **Thời gian thực hiện:** D5 · T6 18/12 · 4h (thực tế: 22/12/2026)
* **Người thực hiện (Owner):** Nguyễn Phan Thế Vinh (23127520) — Backend Lead · PM
* **Người phản biện (Peer Reviewer):** Trần Hà Anh Quân (24127228) / Nguyễn Thanh Thảo Nguyên (24127469) *(chờ review trên PR)*
* **Trạng thái:** Hoàn thành 100% (Code/Test + Docs sẵn sàng tách PR CODE và PR DOCS)
* **Tài liệu căn cứ & Phụ thuộc (Dependencies):**
  * Tài liệu tham chiếu: `docs/api/contract-w2.md`, `docs/api/openapi-w2.json`, `docs/api/unilib-circulation-postman.json`, `backend/tests/unit/openapi.test.js`
  * Phụ thuộc: `W3-AC2` (`docs/reports/W3/W3-AC2.md` ghi nhận 0 `api-defect`), `W3-NC2` (không có `api-defect` backend)
  * Branch Git & PR: `main` *(tách 2 PR: PR CODE cho `backend/**` và PR DOCS cho `docs/**`)*

---

## 1. Mục tiêu Công việc (Goal)

* Đảm bảo 2 prefix `/api` và `/api/v1` trong `backend/app.js` trả cùng status code, payload contract-w2 (giữ tương thích ngược `.data` cho test skeleton v1), và error envelope `{ error: { code, message, details } }` mà không gỡ router legacy.
* Kiểm chứng RBAC và payload cho alias `GET /api/me/dashboard` và `GET /api/librarian/overdue`.
* Kiểm tra và xử lý các lỗi API do AC2/NC2 báo (nếu có), đối chiếu `docs/api/openapi-w2.json` và `docs/api/unilib-circulation-postman.json`.

---

## 2. Chi tiết Triển khai & Kết quả (Implementation & Results)

### 2.1 Đồng bộ Controller & Route `/api/v1` (`backend/src/modules/`)
* Kiểm tra `backend/app.js`:
  * `auth`, `users`, `loans`, `dashboard` đã dùng chung router giữa `/api/*` và `/api/v1/*`.
  * `books`, `copies`, `reservations` đang mount router legacy (`backend/routes/*.js`) tại `/api/*` và module router (`backend/src/modules/*`) tại `/api/v1/*`.
* Cập nhật các controller v1 chỉ trả `{ data: result }` sang trả `{ ...result, data: result }` để đồng bộ top-level payload với `contract-w2.md` mà vẫn giữ `.data` cho `modules.test.js` và `db.integration.test.js`:
  * `backend/src/modules/books/books.controller.js` (`list`, `create`, `getById`, `update`, `delete`)
  * `backend/src/modules/copies/copies.controller.js` (`list`, `create`, `getById`, `update`, `delete`)
  * `backend/src/modules/reservations/reservations.controller.js` (`create`, `list`, `cancel`, `pickup`)
* Bổ sung `PATCH /:id` vào `backend/src/modules/books/books.routes.js` (song song với `PUT /:id`) để `/api/v1/books/:id` hỗ trợ `PATCH` giống `/api/books/:id`, đồng thời cập nhật `RBAC_MATRIX` trong `backend/tests/unit/rbac.test.js`.

### 2.2 Bộ Parity Test & Kiểm chứng OpenAPI / Postman (`backend/tests/unit/parity.test.js`)
* Viết `backend/tests/unit/parity.test.js` kiểm tra:
  * Parity `/api` vs `/api/v1` trên Auth (`login`, `logout`, `me`), Users (`list`, `create`, `updateStatus`), Books (`list`, `get`, `create`, `patch`), Copies (`patch`), Loans (`checkout`, `overdue`, `renew`, `return`), Reservations (`create`).
  * RBAC & payload alias `GET /api/me/dashboard` (Reader=200, Librarian=403, Admin=403, Unauth=401) và `GET /api/librarian/overdue` (Librarian=200, Reader=403, Admin=403, Unauth=401).
  * Chuẩn error envelope `{ error: { code, message, details } }` trên cả `/api` và `/api/v1` cho 400, 401, 403, 404, 422 (không rò rỉ stack trace / DB URL).
  * Xác minh toàn bộ request trong `docs/api/unilib-circulation-postman.json` chạy qua Express `app` đều cho status và error envelope hợp lệ.
* Kiểm tra `docs/api/openapi-w2.json` qua `openapi.test.js`: đủ 41/41 frozen operations (bao gồm `/api/me/dashboard`, `/api/librarian/overdue`, `/api/v1/*`) và schema `Error` `{ error: { code, message, details } }`, không cần sửa thêm.

### 2.3 Lỗi API từ AC2/NC2 (`api-defect`)
* `docs/reports/W3/W3-AC2.md` xác nhận **0 `api-defect`** phát sinh.
* Nhánh `origin/pa5-nc2-nguyen` chỉ chỉnh sửa tích hợp phía `frontend/`, không ghi nhận `api-defect` backend.

---

## 3. Danh sách File Thay đổi / Tạo mới (File Changes)

| Đường dẫn file | Loại thay đổi | Mô tả chi tiết thay đổi |
| :--- | :---: | :--- |
| `backend/src/modules/books/books.controller.js` | Cập nhật | Trả `{ ...result, data: result }` đồng bộ top-level contract |
| `backend/src/modules/books/books.routes.js` | Cập nhật | Thêm `PATCH /:id` song song `PUT /:id` |
| `backend/src/modules/copies/copies.controller.js` | Cập nhật | Trả `{ ...result, data: result }` đồng bộ top-level contract |
| `backend/src/modules/reservations/reservations.controller.js` | Cập nhật | Trả `{ ...result, data: result }` đồng bộ top-level contract |
| `backend/tests/unit/rbac.test.js` | Cập nhật | Thêm `PATCH /api/v1/books/:id` vào `RBAC_MATRIX` |
| `backend/tests/unit/parity.test.js` | Tạo mới | Parity test `/api` vs `/api/v1`, error envelope, alias RBAC & Postman circulation |
| `docs/pa5/08-ai-usage-log.md` | Cập nhật | Ghi log AI usage cho `W3-VC3` |
| `docs/reports/W3/W3-VC3.md` | Tạo mới | Báo cáo bàn giao `W3-VC3` |

---

## 4. Bằng chứng Kiểm chứng (Verification Evidence)

### 4.1 Lệnh chạy & Quy trình Kiểm thử
```powershell
npm --prefix backend test -- openapi parity
npm --prefix backend run lint
npm --prefix backend test
git diff --check
```

### 4.2 Kết quả Kiểm thử Thực tế
* **`npm --prefix backend test -- openapi parity`:** PASS — `Test Suites: 2 passed, 2 total` (`parity.test.js`, `openapi.test.js`) · `Tests: 10 passed, 10 total` (`1.816 s`).
* **`npm --prefix backend run lint`:** PASS — `0 errors, 0 warnings`.
* **`npm --prefix backend test`:** PASS — `Test Suites: 17 passed, 3 skipped (DB integration without REQUIRE_TEST_DB), 20 total` · `Tests: 397 passed, 29 skipped, 426 total` (`10.544 s`).
* **Postman collection `docs/api/unilib-circulation-postman.json`:** Tất cả request trong collection được kiểm tra tự động qua `parity.test.js` trên Express `app` (PASS).

---

## 5. Vấn đề Tồn đọng & Rủi ro (Pending Issues & Risks)

* **Lỗi còn lại:** 0 issue `api-defect` còn mở.
* **Lưu ý:** Không xóa router legacy `backend/routes/*.js` theo đúng rào chắn sprint; việc gỡ legacy route sẽ thực hiện sau khi toàn bộ FE và test v1 hoàn tất chuyển đổi.
* **Lưu ý PR:** Tách riêng **PR CODE** (`backend/**`) và **PR DOCS** (`docs/**`) theo quy tắc dự án.

---

## 6. Người Tiếp nhận & Chuyển giao (Consumer & Downstream Handoff)

* **Thành viên nhận tiếp theo:** Nhóm Frontend (`Vũ Thị Ánh`, `Nguyễn Thanh Thảo Nguyên`) và Peer Reviewer (`Trần Hà Anh Quân`).
* **Đầu vào chuyển giao:** Hai prefix `/api` và `/api/v1` đồng bộ contract payload & error envelope `{ error: { code, message, details } }`; alias `/api/me/dashboard` và `/api/librarian/overdue` pass RBAC.

---

## 7. Ký xác nhận & Nghiệm thu (Review & Sign-off)

* **Người thực hiện ký tên:** Nguyễn Phan Thế Vinh — Ngày 22/12/2026
* **Người phản biện xác nhận:** `[Chờ review PR]`
