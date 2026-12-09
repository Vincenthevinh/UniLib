# §4.2 — Test Case Specifications TC-06..TC-10

**Dự án:** UniLib · Team T05 · PA4  
**Tác giả:** Trần Hà Anh Quân (24127228) · Reviewer: Nguyễn Phan Thế Vinh  
**Căn cứ:** `docs/pa4/04a-tc-list.md`, `docs/api/contract-w2.md`, `docs/pa4/03b-ep-bva-catalog-copies.md` và mã nguồn W2. Giữ nguyên ID của danh sách N4.

## Quy ước và tiền đề chung

API đang chạy, PostgreSQL đã migrate, fixture được tạo trong DB test riêng hoặc demo dùng một lần. Dùng tài khoản Administrator cho quản lý user, Librarian cho ghi catalog, Reader cho đăng xuất. Mọi request ghi dữ liệu dùng JSON và Bearer JWT khi yêu cầu. Mật khẩu dưới đây là dữ liệu tổng hợp, không dùng trên production. Kết quả kỳ vọng không phải kết quả thực thi; evidence và trạng thái nằm trong handoff Q5/Q6.

| ID | Mục tiêu | Truy vết | Ưu tiên | Mức / kỹ thuật |
|---|---|---|---|---|
| TC-06 | Tạo tài khoản hợp lệ | FR-F01-04, NFR-03 | P0 | API integration, EP |
| TC-07 | Từ chối dữ liệu sai hoặc trùng | FR-F01-04 | P1 | API integration, EP/BVA |
| TC-08 | Thay đổi role và trạng thái | FR-F01-04, BR-10 | P0 | API integration, ST |
| TC-09 | Xóa phiên đăng nhập khi logout | FR-F01-03, UC-01 | P0 | Component/API, ST |
| TC-10 | Tạo và chỉnh sửa đầu sách hợp lệ | FR-F02-01/02 | P0 | API integration, EP |

## TC-06 — Tạo tài khoản hợp lệ

- **Tiền đề:** Administrator active, JWT hợp lệ; username/email chưa tồn tại.
- **Dữ liệu:** username `q5_reader`, email `q5_reader@example.test`, fullName `Q5 Reader`, password `Pa4TestAccount!2026`, role `Reader`, isActive `true`.

| Bước | Thao tác | Kết quả kỳ vọng |
|---|---|---|
| 1 | POST /api/auth/login với tài khoản admin | 200, token và role Administrator |
| 2 | POST /api/users với payload trên | 201; user có UUID, đúng username, email, role và isActive |
| 3 | GET /api/users/{id} và kiểm tra response | 200; dữ liệu khớp; không có password/passwordHash |
| 4 | Kiểm tra DB test và login bằng tài khoản mới | Hash bcrypt cost ≥ 10; không lưu plaintext; login 200 và role Reader |

**Hậu đề:** Một bản ghi mới; không lộ hash qua API. Dọn fixture bằng reset DB test riêng. **Automation:** `users.test.js`; xác minh HTTP live trong smoke Q6.

## TC-07 — Từ chối dữ liệu sai hoặc trùng

- **Tiền đề:** Administrator active; có sẵn user TC-06 hoặc fixture tương đương. Thực hiện từng biến thể độc lập trên payload hợp lệ, dùng username/email mới ở những trường không được kiểm thử.

| Biến thể | Input thay thế | Kỳ vọng |
|---|---|---|
| 07a | username 2 ký tự (min 3) | 400 VALIDATION_ERROR |
| 07b | username 3 ký tự, các trường khác hợp lệ | 201 (control hợp lệ) |
| 07c | password 5 ký tự (min 6) | 400 VALIDATION_ERROR |
| 07d | password 6 ký tự, các trường khác hợp lệ | 201 (control hợp lệ) |
| 07e | password vượt 72 UTF-8 bytes | 400 VALIDATION_ERROR |
| 07f | email sai định dạng hoặc role ngoài enum | 400 VALIDATION_ERROR |
| 07g | username đã tồn tại, email khác | 409 DUPLICATE_RESOURCE |
| 07h | email đã tồn tại, username khác | 409 DUPLICATE_RESOURCE |

**Bước:** Gọi POST /api/users với từng biến thể; đối chiếu response và số user trước/sau. Với control, dùng dữ liệu mới và dọn fixture. **Hậu đề:** Mỗi request sai không tạo bản ghi; không lộ hash. Runtime dùng DUPLICATE_RESOURCE cho username/email theo Q4; không giả định mã lỗi chi tiết khi chưa được duyệt. **Automation:** `users.test.js`, `api-hardening.test.js`, smoke Q6 kiểm tra invalid/duplicate; chưa coi mọi biến thể BVA là đã chạy live.

## TC-08 — Thay đổi role và trạng thái tài khoản

- **Tiền đề:** Administrator active; một tài khoản Reader active mới; đã lưu JWT Reader cũ.

| Bước | Thao tác | Kết quả kỳ vọng |
|---|---|---|
| 1 | PATCH /api/users/{id}/role, role=Librarian | 200, role đổi; GET user khớp |
| 2 | Login lại bằng user mới | 200, JWT/role Librarian; không truy cập API Administrator |
| 3 | PATCH /api/users/{id}/status, isActive=false bằng admin | 200, isActive=false |
| 4 | GET /api/auth/me bằng token user đã vô hiệu hóa | 401, không trả profile |
| 5 | Login lại với mật khẩu đúng | 403 FORBIDDEN, không cấp token |
| 6 | Reader/Librarian gọi PATCH quản lý user | 403, dữ liệu không thay đổi |

**Hậu đề:** Tài khoản inactive; audit bằng GET với admin. **Automation:** `users.test.js`, `db.integration.test.js`, smoke Q6. Xác nhận hộp thoại UI do consumer N4/N5 kiểm tra.

## TC-09 — Đăng xuất và xóa phiên phía client

- **Tiền đề:** Reader đã đăng nhập bằng live transport, sessionStorage có `unilib_access_token`.
- **Dữ liệu:** JWT đã nhận từ login; biến thể API logout thành công hoặc lỗi mạng.

| Bước | Thao tác | Kết quả kỳ vọng |
|---|---|---|
| 1 | Gọi logout từ UI/service | POST /api/auth/logout với Bearer token |
| 2 | API trả 200 success=true | Xóa token lưu trữ và token bộ nhớ |
| 3 | Thử vào route yêu cầu đăng nhập | UI yêu cầu đăng nhập lại; request không mang token cũ |
| 4 | Lặp lại khi API logout bị lỗi mạng | Client vẫn xóa token trong finally; UI không giữ phiên |

**Hậu đề:** Không còn session phía client. Logout stateless không đồng nghĩa JWT cũ đã bị thu hồi trên server; không đặt kỳ vọng đó. **Automation:** `src/client/src/api/session.test.js` (transport thật, fetch stub hai biến thể); routing do các test UI và consumer xác minh.

## TC-10 — Tạo và chỉnh sửa đầu sách hợp lệ

- **Tiền đề:** Librarian active; ISBN-13 chưa tồn tại, hợp lệ checksum.
- **Dữ liệu:** ISBN `9781000009996` (fixture minh họa, kiểm tra checksum trước khi chạy), title `Q5 Test Title`, author `QA Author`, category `CS`, publicationYear `2024`; sửa title thành `Q5 Updated Title`, publicationYear `2025`.

| Bước | Thao tác | Kết quả kỳ vọng |
|---|---|---|
| 1 | POST /api/books | 201, UUID và metadata đúng, zero copies |
| 2 | PATCH /api/books/{id} với title/year mới | 200, giữ nguyên id và ISBN |
| 3 | GET /api/books/{id}, GET /api/books?q=Q5%20Updated | 200, dữ liệu đã persist, tìm thấy title sửa |
| 4 | Reader gọi POST/PATCH cùng loại | 403, không thay đổi metadata |

**Hậu đề:** Một title cập nhật thành công, không tự tạo copy; dọn bằng fixture reset. **Automation:** `db.integration.test.js`, `books.test.js`; smoke Q6 dùng HTTP thật. Canonical W2 là PATCH, không dùng PUT của đường dẫn legacy.

## Tiêu chí nghiệm thu

- Giữ ID TC-06..10 khớp master list N4; kết quả từng biến thể ghi riêng khi chạy.
- Không đánh dấu PASS cho thao tác UI chưa thực hiện. Không sửa danh sách của N4 hoặc phần đặc tả của thành viên khác.
- Vinh tổng hợp nội dung vào §4.2 PA4; Nguyên/Ánh xác nhận phần UI liên quan.
