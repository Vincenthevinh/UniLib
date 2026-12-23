# Báo cáo bàn giao W3 — W3-NC2 (Staff/Admin API Integration & Confirmation Dialogs)

## Thông tin chung

- **Task ID:** `W3-NC2` · CODE
- **Owner:** Nguyễn Thanh Thảo Nguyên (24127469) — Frontend Staff/Admin
- **Peer reviewer:** Nguyễn Phan Thế Vinh / Vũ Thị Ánh *(chờ kiểm tra merge vào `main`)*
- **Ngày commit:** 18/12/2026
- **Branch / PR:** `origin/pa5-nc2-nguyen` (`2b38db5`) → PR `#160` (`14aeb09`, merge vào `pa5-nc1-nguyen`, **chưa merge vào `main`**)
- **Tài liệu căn cứ:** `docs/api/contract-w2.md`, `docs/reports/W3/W3-ND1.md`, `docs/reports/W3/W3-NC1.md`

---

## 1. Mục tiêu (Goal)

- Tích hợp API thật cho các màn Staff/Admin (`SCR-02/03/04/07/08/10/12`) theo `contract-w2.md`.
- Bổ sung hộp thoại xác nhận (confirmation dialogs) cho thao tác nhạy cảm trên `AdminUsers` (tạo/khóa/mở khóa/đổi vai trò).
- Đảm bảo không fallback sang mock khi API lỗi.

---

## 2. Triển khai và kết quả (Implementation & Results)

- **Transport & Auth:** cập nhật `frontend/src/api/client.js` và `frontend/src/context/AuthContext.jsx`.
- **Services:** cập nhật `circulationDesk.js`, `dashboard.js`, `staffManagement.js`, `users.js` để gọi đúng endpoint/payload theo `contract-w2.md`.
- **UI & Confirmation Dialogs:** cập nhật `frontend/src/pages/admin/AdminUsers.jsx` và test `AdminUsers.n5.test.jsx`.
- **Integration/API Tests:** bổ sung `frontend/src/api/staff.nc2.test.js` (56 dòng).
- **API defects:** không ghi nhận `api-defect` backend trong commit `2b38db5`.

---

## 3. Danh sách file thay đổi (theo commit `2b38db5`)

| File | Loại | Mô tả |
| :--- | :---: | :--- |
| `frontend/src/api/client.js` | Cập nhật | Cập nhật xử lý request/response API client |
| `frontend/src/context/AuthContext.jsx` | Cập nhật | Đồng bộ trạng thái xác thực |
| `frontend/src/pages/admin/AdminUsers.jsx` | Cập nhật | Thêm confirmation dialogs & nối API |
| `frontend/src/pages/admin/AdminUsers.n5.test.jsx` | Cập nhật | Cập nhật test hộp thoại xác nhận |
| `frontend/src/services/circulationDesk.js` | Cập nhật | Nối API checkout/return/overdue |
| `frontend/src/services/dashboard.js` | Cập nhật | Nối API dashboard |
| `frontend/src/services/staffManagement.js` | Cập nhật | Nối API catalog/copies |
| `frontend/src/services/users.js` | Cập nhật | Nối API users |
| `frontend/src/api/staff.nc2.test.js` | Tạo mới | Unit test kiểm tra mapping API Staff/Admin |

---

## 4. Bằng chứng kiểm chứng (Verification Evidence)

- Lịch sử Git ghi nhận commit `2b38db5` trên nhánh `origin/pa5-nc2-nguyen` và merge commit `14aeb09` (PR `#160`) trên `origin/pa5-nc1-nguyen`.
- Lưu ý: Commit `2b38db5` / `14aeb09` **chưa có trên `main`** tại thời điểm tái lập báo cáo (`23/12/2026`), do đó chưa chạy lại suite `staff.nc2.test.js` trên `main`.

---

## 5. Tồn đọng và rủi ro (Pending Issues & Risks)

- **Cảnh báo nhánh:** PR `#160` (`14aeb09`) đã merge vào `pa5-nc1-nguyen` thay vì `main`; cần cherry-pick hoặc mở PR đưa `2b38db5` vào `main` nếu chưa có trong nhánh khác.
- Báo cáo này được tái lập từ lịch sử Git (`2b38db5`) do thiếu file bàn giao gốc.

---

## 6. Chuyển giao (Handoff)

- **Người nhận tiếp theo:** `W3-VC3` (Backend contract parity), `W3-NC3` (E2E Playwright), PM (`Nguyễn Phan Thế Vinh`).
