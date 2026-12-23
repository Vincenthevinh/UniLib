# Báo cáo bàn giao W3 — W3-NC3 (Playwright E2E: Checkout UC-07 & FIFO Return UC-08)

## Thông tin chung

- **Task ID:** `W3-NC3` · CODE
- **Owner:** Nguyễn Thanh Thảo Nguyên (24127469) — Frontend Staff/Admin
- **Peer reviewer:** Nguyễn Phan Thế Vinh / Vũ Thị Ánh *(chờ xác nhận review)*
- **Ngày commit:** 23/12/2026
- **Branch / PR:** `pa5-nc3-nguyen` → PR `#171` (đã merge vào `main` tại `57e3eb0`, commit gốc `16e7619`)
- **Tài liệu căn cứ:** `docs/pa4/04a-tc-list.md`, `docs/api/contract-w2.md`, `frontend/playwright.config.ts`

---

## 1. Mục tiêu (Goal)

- Cài đặt kịch bản Playwright E2E end-to-end cho luồng thủ thư mượn sách (`UC-07`) và trả sách kích hoạt hàng chờ FIFO (`UC-08`).
- Cấu hình `start-api.mjs`, `staff-fixtures.ts`, `playwright.config.ts` và workflow CI `.github/workflows/ci.yml` để chạy E2E trên môi trường tách biệt.

---

## 2. Triển khai và kết quả (Implementation & Results)

- **E2E Specs:**
  - `frontend/e2e/uc07-checkout.spec.ts` (58 dòng): kiểm thử luồng mượn sách (`UC-07`).
  - `frontend/e2e/uc08-return.spec.ts` (50 dòng): kiểm thử luồng trả sách và FIFO hold (`UC-08`).
- **E2E Fixtures & Runner:**
  - `frontend/e2e/staff-fixtures.ts` (88 dòng): dữ liệu/tài khoản fixture cho E2E Staff.
  - `frontend/e2e/start-api.mjs` & `frontend/playwright.config.ts`: cấu hình khởi động API và Playwright.
- **CI Workflow:** cập nhật `.github/workflows/ci.yml` (+39 dòng) để chạy E2E trong pipeline.

---

## 3. Danh sách file thay đổi (theo commit `16e7619`)

| File | Loại | Mô tả |
| :--- | :---: | :--- |
| `.github/workflows/ci.yml` | Cập nhật | Bổ sung job/step chạy E2E Staff |
| `frontend/e2e/staff-fixtures.ts` | Tạo mới | Fixture tài khoản và dữ liệu cho Staff E2E |
| `frontend/e2e/start-api.mjs` | Cập nhật | Cấu hình khởi động backend phục vụ E2E |
| `frontend/e2e/uc07-checkout.spec.ts` | Tạo mới | Kịch bản Playwright E2E `UC-07` checkout |
| `frontend/e2e/uc08-return.spec.ts` | Tạo mới | Kịch bản Playwright E2E `UC-08` FIFO return |
| `frontend/playwright.config.ts` | Cập nhật | Cập nhật cấu hình Playwright |

---

## 4. Bằng chứng kiểm chứng (Verification Evidence)

- Lịch sử Git xác nhận commit `16e7619` đã merge vào `main` qua PR `#171` (`57e3eb0`).
- Chưa chạy lại Playwright E2E local tại thời điểm tái lập báo cáo (`23/12/2026`); kết quả CI phụ thuộc GitHub Actions của PR `#171`.

---

## 5. Tồn đọng và rủi ro (Pending Issues & Risks)

- Báo cáo này được tái lập từ lịch sử Git (`16e7619` / PR `#171`) do thiếu file bàn giao gốc khi merge.

---

## 6. Chuyển giao (Handoff)

- **Người nhận tiếp theo:** PM (`Nguyễn Phan Thế Vinh`) tổng hợp `PA5` và QA kiểm tra CI.
