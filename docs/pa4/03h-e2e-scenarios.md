# PA4 §3h — System test scenarios: năm luồng demo W2

Nguồn luồng và dữ liệu: [bảng F1–F5 của Q1](../../backend/README.md#L303), [seed](../../backend/prisma/seed.js), [contract W2](../api/contract-w2.md), [test levels](02-test-levels.md). Sử dụng hệ thống thật: SPA, REST và PostgreSQL. Mỗi scenario độc lập bắt đầu từ seed Q1 trong DB test riêng; mở browser context mới cho mỗi người dùng. Không chạy reset trên DB demo. Với mỗi thao tác ghi, đối chiếu response và trạng thái quan sát được ở màn hình kế tiếp, không chỉ HTTP 2xx.

**Xung đột số hiệu:** đề bài gọi TC-16..20 là năm system scenarios nhưng [danh mục PA4](04a-tc-list.md) đã gán TC-16, 17, 18 cho copy và TC-19, 20 cho catalog. Các ID **SYS-F1..F5** dưới đây là ID scenario, không thay thế TC. Các TC dẫn dưới đây là tham chiếu coverage hiện hành, không phải mapping 1:1 mới. Đề nghị Vinh và người quản lý danh mục phê duyệt cross-reference/nhóm ID riêng trước khi đóng traceability.

## SYS-F1 · F1 — Đăng nhập và phân quyền

**Mục tiêu / actor:** Reader, Librarian, Administrator đến đúng workspace; tài khoản không hợp lệ không có phiên. **TC:** 01–04; FR-F01-01/02/04, BR-10. **Tiền điều kiện / dữ liệu:** seed có reader6, librarian1, admin active, reader7 inactive; dùng mật khẩu test truyền vào seed.

| Bước | Kết quả mong đợi / cách xác minh |
|---|---|
| Trong ba context riêng, đăng nhập lần lượt bằng reader6, librarian1, admin. | API cấp phiên theo đúng role; URL lần lượt là /reader/catalog, /librarian/borrow, /admin/users; thấy tiêu đề catalog, borrow hoặc quản lý tài khoản tương ứng. |
| Trong context mới thử sai mật khẩu tài khoản active, sau đó thử reader7 với mật khẩu đúng. | Login bị từ chối, không vào workspace và không cấp phiên hợp lệ; lỗi phân biệt sai thông tin / inactive theo contract. |
| Reader truy cập route dành cho Admin. | Không thấy dữ liệu quản lý; guard từ chối. |

**Hậu điều kiện:** không đổi dữ liệu nghiệp vụ; đóng các context. Smoke A4 thực thi ba happy path; không suy rộng thành PASS toàn bộ F1.

## SYS-F2 · F2 — Tìm đầu sách hết bản khả dụng và đặt chỗ

**Mục tiêu / actor:** Reader theo dõi được vị trí FIFO của mình. **TC:** 14, 19, 30, 32, 35; BR-04..07. **Tiền điều kiện / dữ liệu:** reader6 hợp lệ, chưa có hold của Database Systems, cả ba bản đang mượn, reader4 và reader5 đang chờ.

| Bước | Kết quả mong đợi / cách xác minh |
|---|---|
| Đăng nhập, tìm Database Systems, mở đúng đầu sách. | Kết quả khớp từ khóa, detail ghi Available: 0; Reserve khả dụng. |
| Mở modal, đọc điều khoản 72 giờ và xác nhận một lần. | POST tạo reservation thành công; thông báo hiển thị vị trí từ response, không lấy số dòng trên màn hình. |
| Mở My Dashboard → My Reservations. | Đúng tên, trạng thái Pending và cùng vị trí FIFO; không thấy reservation của người khác. |

**Hậu điều kiện:** thêm một hold Pending trong DB test. Reset seed trước lần chạy mới. Smoke A4 tự động hóa đường đi qua UI và đối chiếu vị trí thực.

## SYS-F3 · F3 — Checkout, return và cấp bản cho FIFO

**Mục tiêu / actor:** Librarian xử lý lưu thông; Reader đầu hàng nhận đúng bản. **TC:** 23, 27, 32; BR-01/02/04/07/08. **Tiền điều kiện / dữ liệu:** librarian1, reader6 đủ điều kiện mượn; UNI-002-02 Available, UNI-001-01 Borrowed bởi reader1; reader4 đứng đầu hàng Database Systems.

| Bước | Kết quả mong đợi / cách xác minh |
|---|---|
| Đăng nhập Librarian, chọn reader6, checkout UNI-002-02. | Receipt có loan và dueAt theo BR-02; bản chuyển Borrowed, dashboard reader6 có loan. |
| Return UNI-001-01 trong tình trạng tốt. | Loan cũ kết thúc; không chuyển bản sang Available nếu có người chờ hợp lệ. |
| Kiểm tra hold shelf và Dashboard của reader4 trong context riêng. | Cùng bản được giữ cho reader4; Ready có hạn nhận theo cửa sổ 72 giờ. Người chờ tiếp theo chưa nhận bản. |

**Hậu điều kiện:** có loan mới và một Ready hold. Reset DB test trước scenario độc lập tiếp theo. **Execution:** thiết kế; không phải smoke đã chạy của A4.

## SYS-F4 · F4 — Dashboard, renew, cancel và cảnh báo quá hạn

**Mục tiêu / actor:** Reader quản lý loan/hold của chính mình. **TC:** 28–29, 33, 35–36; BR-03/04, FR-F07-01/02. **Tiền điều kiện / dữ liệu:** reader4 có Clean Code (UNI-002-01) đủ điều kiện renew và một hold Pending; reader1 có overdue UNI-003-01.

| Bước | Kết quả mong đợi / cách xác minh |
|---|---|
| Mở dashboard reader4; so sánh tên, hạn và eligibility với GET của phiên hiện hành. | Hạn đúng loan, Renew enable. |
| Renew, đối chiếu response với ngày mới trên cùng document. | Hạn được gia hạn một lần theo BR-03; UI cập nhật, Renew disabled có lý do, không navigation/reload. |
| Mở Cancel trên hold, thoát bằng Esc, mở lại rồi xác nhận. | Thoát không gửi DELETE; xác nhận gửi đúng một DELETE; active list và số lượng cập nhật không reload. |
| Mở phiên riêng của reader1. | Cảnh báo giải thích chặn cả mượn lẫn đặt chỗ; loan overdue không thể Renew. |

**Hậu điều kiện:** một loan renewed, một hold Cancelled; không cấp bản bằng logic frontend. Reset seed khi chạy lại. Smoke tách riêng reader4 (renew), reader5 (cancel Pending) và reader1 (overdue) để không tranh chấp fixture. Ready cancel có kiểm thử component riêng, không coi là live FIFO allocation.

## SYS-F5 · F5 — Admin quản lý vòng đời tài khoản

**Mục tiêu / actor:** Administrator kiểm soát quyền đăng nhập của Reader qua trạng thái tài khoản. **TC:** 03, 06–08; FR-F01-04, BR-10. **Tiền điều kiện / dữ liệu:** admin active, định danh Reader dùng một lần chưa tồn tại; giữ reader7 làm inactive control, không sửa admin cuối cùng.

| Bước | Kết quả mong đợi / cách xác minh |
|---|---|
| Tạo Reader test mới qua SCR-02, tìm lại trong danh sách. | Tài khoản có đúng role và trạng thái active; đăng nhập ở context riêng thành công. |
| Admin xác nhận deactivate tài khoản vừa tạo. Thử login mới. | SCR-02 hiển thị inactive; login bị từ chối, không cấp token. |
| Reactivate tài khoản, thử login ở context sạch; so sánh với reader7. | Tài khoản mới lại vào catalog; reader7 vẫn inactive. |

**Hậu điều kiện:** chỉ thay đổi tài khoản dùng một lần trên DB test; reset seed loại bỏ tài khoản đó. **Execution:** thiết kế, không suy ra PASS từ smoke Admin login.

## Bằng chứng thực thi

[Smoke TypeScript](../../frontend/e2e/reader.spec.ts) và [biên bản A4](../reports/W2/A4-W2.md) ghi phạm vi tự động hóa và hai lần chạy. Kết quả smoke không phải chứng nhận cả năm scenario release/UAT đã thực thi đầy đủ.
