# Báo cáo bàn giao W3 — W3-NC1 (Staff/Admin UI Alignment & Cleanup)

## Thông tin chung

- **Task ID:** `W3-NC1` · CODE
- **Owner:** Nguyễn Thanh Thảo Nguyên (24127469) — Frontend Staff/Admin
- **Peer reviewer:** Vũ Thị Ánh / Nguyễn Phan Thế Vinh *(chờ xác nhận review)*
- **Ngày commit:** 18/12/2026
- **Branch / PR:** `pa5-nc1-nguyen` → PR `#159` (đã merge vào `main` tại `5c1ea55`, commit gốc `b443379`)
- **Tài liệu căn cứ:** `docs/reports/W3/W3-ND1.md`, `docs/design/figma-audit-staff.md`, `docs/api/contract-w2.md`

---

## 1. Mục tiêu (Goal)

- Căn chỉnh giao diện 7 màn Staff/Admin (`SCR-02/03/04/07/08/10/12`) theo audit `W3-ND1` và thiết kế Figma.
- Retarget `AppRouter.jsx` trực tiếp tới các trang cài đặt chính và xóa 6 file wrapper/re-export trùng lặp tại `frontend/src/pages/`.
- Bổ sung unit/component test cho bộ lọc và routing Staff/Admin.

---

## 2. Triển khai và kết quả (Implementation & Results)

- **Gỡ 6 wrapper trùng lặp:** `Users.jsx`, `Borrow.jsx`, `Catalog.jsx`, `Copies.jsx`, `Overdue.jsx`, `Return.jsx`; cập nhật `frontend/src/routes/AppRouter.jsx` trỏ thẳng tới `AdminUsers`, `LibrarianCatalog`, `CopiesInventory`, `CirculationBorrow`, `CirculationReturn`, `OverdueMonitoring`.
- **Cập nhật layout & trang Staff/Admin:** `StaffLayout.jsx`, `AdminUsers.jsx`, `CirculationBorrow.jsx`, `CirculationReturn.jsx`, `CopiesInventory.jsx`, `LibrarianCatalog.jsx`, `OverdueMonitoring.jsx`, `staffManagement.js`, `staff-shell.css`, `staff.css`.
- **Bổ sung test:** `frontend/src/pages/librarian/StaffFilters.nc1.test.jsx` và `frontend/src/routes/StaffRoutes.nc1.test.jsx`.

---

## 3. Danh sách file thay đổi (theo commit `b443379`)

| File | Loại | Mô tả |
| :--- | :---: | :--- |
| `frontend/src/routes/AppRouter.jsx` | Cập nhật | Retarget route trực tiếp tới các page chính |
| `frontend/src/layouts/StaffLayout.jsx` | Cập nhật | Căn chỉnh shell/navigation Staff/Admin |
| `frontend/src/pages/admin/AdminUsers.jsx` | Cập nhật | Căn chỉnh UI quản lý người dùng (`SCR-12`) |
| `frontend/src/pages/librarian/LibrarianCatalog.jsx` | Cập nhật | Căn chỉnh UI danh mục (`SCR-02`) |
| `frontend/src/pages/librarian/CopiesInventory.jsx` | Cập nhật | Căn chỉnh UI kho bản sao (`SCR-03`) |
| `frontend/src/pages/librarian/CirculationBorrow.jsx` | Cập nhật | Căn chỉnh UI mượn sách (`SCR-07`) |
| `frontend/src/pages/librarian/CirculationReturn.jsx` | Cập nhật | Căn chỉnh UI trả sách (`SCR-08`) |
| `frontend/src/pages/librarian/OverdueMonitoring.jsx` | Cập nhật | Căn chỉnh UI quá hạn (`SCR-10`) |
| `frontend/src/pages/admin/Users.jsx`, `librarian/{Borrow,Catalog,Copies,Overdue,Return}.jsx` | Xóa (6 file) | Gỡ wrapper/re-export trùng lặp |
| `frontend/src/services/staffManagement.js` | Cập nhật | Đồng bộ helper hiển thị/lọc |
| `frontend/src/styles/staff-shell.css`, `staff.css` | Cập nhật | Bổ sung style căn chỉnh theo Figma |
| `frontend/src/pages/librarian/StaffFilters.nc1.test.jsx` | Tạo mới | Test bộ lọc Staff |
| `frontend/src/routes/StaffRoutes.nc1.test.jsx` | Tạo mới | Test routing Staff/Admin |

---

## 4. Bằng chứng kiểm chứng (Verification Evidence)

- Lịch sử Git xác nhận commit `b443379` đã merge vào `main` qua PR `#159` (`5c1ea55`).
- Chưa chạy lại `npm --prefix frontend test` tại thời điểm tái lập báo cáo (`23/12/2026`, môi trường local chưa cài `frontend/node_modules`).

---

## 5. Tồn đọng và rủi ro (Pending Issues & Risks)

- Báo cáo này được tái lập từ lịch sử Git (`b443379` / PR `#159`) do thiếu file bàn giao gốc khi merge.
- Ảnh chụp đối chiếu Figma 1440px/1024px chưa đính kèm trong commit `b443379`.

---

## 6. Chuyển giao (Handoff)

- **Người nhận tiếp theo:** `W3-NC2` (API integration), `W3-NC3` (E2E Playwright), Peer Reviewer (`Vũ Thị Ánh`).
