# PA5 §4.2 — Release & User Guide (W3-ND3)

**UniLib · T05 | Owner:** Nguyễn Thanh Thảo Nguyên. **Ngày đối chiếu:** 23/12/2026.

## 1. Release notes

- Phiên bản: [v1.0.0-pa5 — UniLib Release](https://github.com/Vincenthevinh/UniLib/releases/tag/v1.0.0-pa5).
- Annotated tag object `b9e02bd88a7adf745eb13a5a4d6ca69097a97f54` trỏ commit [4fed2a3e5919fc8589c1498c4d2064e8b24cb5c5](https://github.com/Vincenthevinh/UniLib/commit/4fed2a3e5919fc8589c1498c4d2064e8b24cb5c5); tag và GitHub Release đã tồn tại (23/12/2026 UTC).
- Phạm vi F01–F07, UC-01..12: đăng nhập & RBAC/session, quản lý người dùng, catalog và bản sao, tìm kiếm/chi tiết, mượn/trả/gia hạn, đặt trước FIFO/giữ chỗ 72h, dashboard/overdue. Xem [feature status](02-feature-status.md); không thay trạng thái master TC hoặc tuyên bố tất cả subcase đã pass.

### Điểm chính so với PA4

| Nội dung | Bằng chứng |
|---|---|
| Chuẩn hóa cấu trúc backend/frontend, API parity và triển khai | [VC3](../reports/W3/W3-VC3.md), [kiến trúc](04-deployment.md) |
| Token revocation/logout, role protection | [PR #155](https://github.com/Vincenthevinh/UniLib/pull/155) |
| Staff integration, confirm, states & recovery; 8 test mới NC5 | [NC2](../reports/W3/W3-NC2.md), [PR #185](https://github.com/Vincenthevinh/UniLib/pull/185) |
| Reader UX và canonical E2E UC-01/07/08/10 ×2 | [AC3](../reports/W3/W3-AC3.md), [NC3](../reports/W3/W3-NC3.md), [VC5](../reports/W3/W3-VC5.md) |
| CI release regression và tag trigger | [PR #187](https://github.com/Vincenthevinh/UniLib/pull/187), [CI tag](https://github.com/Vincenthevinh/UniLib/actions/runs/51331615924) |

### Release verification (cùng SHA)

| Bộ kiểm thử | Main CI #51322147954 / release notes | Tag CI #51331615924 |
|---|---|---|
| ESLint BE/FE | PASS | PASS |
| Backend unit+DB / service coverage | 434/434; 22 suites; lines 96.52% | 434/434; 22 suites; lines 96.52% |
| PA4 integration | 6/6; 3 suites | 6/6; 3 suites |
| Frontend Vitest | 262/262; 29 suites; lines 90.42% theo release notes | 262/262; 29 suites; lines 90.20% theo log tag |
| Vite production build | PASS | PASS |
| Playwright canonical | 16/16 | 16/16 |
| Quality gate | PASS | PASS |

[Main CI](https://github.com/Vincenthevinh/UniLib/actions/runs/51322147954) · [Tag CI](https://github.com/Vincenthevinh/UniLib/actions/runs/51331615924) · [Tag FE log](https://github.com/Vincenthevinh/UniLib/actions/runs/51331615924/job/158580004448). Coverage được ghi riêng theo từng run, không sửa con số trong GitHub Release. Các lần test invocations không đồng nghĩa 40/40 master TC pass. P0 mở = 0, P1 runtime mở = 0 theo VC5/ release; DEF-04 (P1 tài liệu PA4) deferred khỏi gate runtime theo PM. DEF-01/02/03/05/06 còn open P2 theo [defect register](04c-testing-defect-list.md); xem [TC results](03-test-case-results.md) để biết chi tiết, không coi CI pass là hết defect. Release notes ghi staging SHA đã được xác nhận bởi owner; ND3 không tự xác nhận phiên browser staging hoặc smoke có đăng nhập.

## 2. Cài đặt và truy cập

- Dùng [README tại tag](https://github.com/Vincenthevinh/UniLib/blob/v1.0.0-pa5/README.md) (cài đặt, demo, Node 22/PostgreSQL 16, npm, Docker) và [deployment runbook](../../deployment/README.md). Không chép lại toàn bộ lệnh README. Nhánh triển khai: Vercel FE + BE, Supabase PostgreSQL; [§4.1](04-deployment.md).
- Người dùng staging: lấy URL frontend release và tài khoản thử nghiệm được cấp riêng từ PM/operator. Chưa có URL public xác thực trong runbook; không dùng URL tự đoán. Nếu chạy demo local cô lập theo README, mở `http://127.0.0.1:18082` sau khi services healthy. Không seed/reset DB dùng chung.
- Mở `/login`, nhập Username or Email và Password, chọn Sign In. Ứng dụng điều hướng theo role: Reader → Catalog, Librarian → Borrow Book, Administrator → User Management. Chọn Sign out khi kết thúc; không chia sẻ password, không dùng tài khoản thật trong ảnh minh họa.

## 3. User guide cho ba vai trò

### Reader — Bạn đọc

1. **Catalog (SCR-05, `/reader/catalog`):** tìm theo tên sách/tác giả/ISBN, lọc category/available, chọn sách để xem chi tiết SCR-06. Nếu còn Available, tới quầy để mượn.
2. **Reserve (SCR-06/09):** khi không có bản Available và đủ điều kiện, chọn Reserve, xác nhận; đọc thông báo. Tối đa 2 yêu cầu đặt trước đang active; khi có sách sẵn sàng nhận (Ready), nhận tại quầy trong 72 giờ. Không đặt khi đang quá hạn hoặc đang mượn cùng đầu sách.
3. **My Dashboard (SCR-11, `/reader/dashboard`):** xem My Borrowed Books, ngày đến hạn; Renew nếu đủ điều kiện (tối đa một lần +14 ngày, không quá hạn, không có hàng đợi). Trong My Reservations, xem Pending/Ready, chọn Cancel và Confirm cancellation nếu muốn hủy.
4. Đăng xuất. Tham chiếu UC-05/06/09/10/11/12, TC-19..22, TC-28..36.

### Librarian — Thủ thư

| Màn hình | Thao tác ngắn | Kết quả mong đợi |
|---|---|---|
| Book Catalog SCR-03 (`/librarian/catalog`) | Tìm đầu sách, lọc; tạo/sửa thông tin, xác nhận khi xóa nếu được phép | Bảng cập nhật; ISBN trùng bị chặn; không xóa đầu sách còn ràng buộc BR-09 |
| Copy Inventory SCR-04 (`/librarian/copies`) | Chọn title, tìm barcode, đăng ký/sửa shelf location/condition | Barcode duy nhất, tồn kho cập nhật; không sửa trạng thái lưu thông trái rule |
| Borrow Book SCR-07 (`/librarian/borrow`) | Nhập Reader ID (UUID), lookup, kiểm tra thẻ, nhập copy barcode và xác nhận checkout | Loan được tạo, due date server +14 ngày; từ chối khi 3 loan active hoặc quá hạn |
| Return Book SCR-08 (`/librarian/return`) | Nhập barcode, chọn Good/Damaged/Lost, ghi chú và xác nhận trả | Good: Available nếu không queue, Reserved/Ready cho người đầu FIFO nếu có; Damaged/Lost theo condition |
| Hold Shelf & Queue SCR-10 (`/librarian/holds`) | Kiểm tra Ready/Pending và thời gian nhận | Thứ tự FIFO và hold 72h do server quản lý |
| Overdue Monitoring SCR-12 (`/librarian/overdue`) | Xem, lọc/sắp xếp các loan quá hạn | Danh sách ngày quá hạn/các loan phù hợp; dữ liệu cá nhân chỉ dùng đúng quyền |

Tham chiếu UC-03/04/07/08/11/12, TC-05, TC-10..18, TC-23..27, TC-32..34, TC-37. Khi request lỗi, đọc thông báo; dùng Retry cho thao tác đọc. Nếu checkout/return chưa rõ kết quả, đối chiếu loan/copy trước khi thao tác lại, không submit lặp.

### Administrator — Quản trị viên

1. Vào **User Management (SCR-02, `/admin/users`)**, tìm Name/username/email, lọc Role và Status, phân trang.
2. Chọn **+ Create user**, điền username, email, full name, initial password, role và Active account; submit. Nếu dữ liệu trùng/không hợp lệ, sửa theo báo lỗi.
3. Chọn Role hoặc Activate/Deactivate của tài khoản được phép quản lý, kiểm tra dialog, xác nhận hoặc Cancel. Tải lại để kiểm tra kết quả. Không thử thay quyền/vô hiệu hóa chính admin đang dùng hoặc tài khoản thật.
4. Sign out. Tham chiếu UC-02, TC-06..09; quyền của Administrator không mặc nhiên cho truy cập màn Librarian/Reader.

Nguồn: [API contract W2](../api/contract-w2.md), [TC list](../pa4/04a-tc-list.md), [Reader screen specs](../pa3/06-ui-screen-specs.md), [Figma exports](../../pa/PA2/img), [Staff audit](../design/figma-audit-staff.md) (SCR-10 chưa có Figma chính thức), [release router](https://github.com/Vincenthevinh/UniLib/blob/v1.0.0-pa5/frontend/src/routes/AppRouter.jsx).

## 4. Kiểm thử guide bởi người ngoài nhóm FE

Mời Vinh/Quân hoặc một người được cấp quyền không thuộc nhóm FE tự làm theo guide, không cần tác giả thao tác thay. Dùng test data được operator cho phép; chỉ ghi evidence đã che PII/token. Ghi ngày, reviewer, URL/ môi trường, release SHA và kết quả vào handoff. Chưa có người ngoài FE thực hiện tại thời điểm ND3.

| ID | Role / bước tối thiểu | Expected | Actual / trạng thái |
|---|---|---|---|
| UG-01 | Reader login → Catalog → Detail → Dashboard → logout | Điều hướng đúng, đọc được dữ liệu, không vào protected page sau logout | Chưa chạy / PENDING |
| UG-02 | Librarian login → Catalog → Copies → checkout/return fixture được cấp → Holds/Overdue → logout | Loan và copy state chính xác, FIFO nếu có queue | Chưa chạy / PENDING |
| UG-03 | Admin login → search/filter → mở confirm đổi role/status và Cancel; mutation chỉ nếu được phép → logout | Không phát sinh write khi Cancel; phân quyền đúng | Chưa chạy / PENDING |

CI/E2E là bằng chứng tự động, không thay cho kiểm thử khả năng sử dụng tài liệu. Nếu có bước sai, ghi rõ bước và đề xuất sửa guide; nếu không vào được staging, đánh BLOCKED kèm lý do.
