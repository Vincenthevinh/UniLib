# 4.2 Đặc tả Chi tiết Ca Kiểm thử TC-01 đến TC-05 (Test Case Specifications)

**Dự án:** UniLib — Hệ thống Quản lý Thư viện Đại học (University Library Management System)  
**Tài liệu:** PA4 Test Plan & Test Cases (§4.2 Test Case Specifications TC-01..TC-05)  
**Mã tài liệu:** `PA4-DOC-04B`  
**Giai đoạn:** PA4 – Software Testing (W2: D1 28/11 → D7 04/12)  
**Tác giả:** Nguyễn Phan Thế Vinh (MSSV: 23127520 — Team Lead / PM · Backend / Tester)  
**Người phản biện (Peer Reviewer):** Trần Hà Anh Quân (MSSV: 24127228 — Fullstack / Tech Lead)  
**Tài liệu căn cứ & Baseline:**
* SRS PA2 Frozen Baseline: `pa/PA2/T05-PA2.docx` (§3.1 Phân hệ F01 Xác thực & Phân quyền, §3.5 Phân hệ F05 Quầy lưu thông, §4 Quy tắc nghiệp vụ `BR-01`, `BR-04`, `BR-10`, `NFR-03`, `NFR-04`).
* Hợp đồng API W2 đóng băng: `docs/api/contract-w2.md` (Endpoints 1–4, 19–20; Error dictionary `businessErrors`).
* Bộ kiểm thử tự động kiểm chứng: `src/server/tests/auth.test.js`, `src/server/tests/rbac.test.js`, `src/server/tests/loans.test.js`, `src/server/tests/loans.unit.test.js`.

---

## 1. Giới thiệu & Cấu trúc Đặc tả Ca Kiểm thử (Test Specification Standard)

Tài liệu này đặc tả chi tiết 5 ca kiểm thử cấp chấp nhận/nghiệp vụ cốt lõi (**TC-01 đến TC-05**) thuộc Mục 4.2 của Báo cáo Kế hoạch Kiểm thử PA4. Chuẩn định dạng tuân thủ quy chuẩn **IEEE 829-2008 / ISO/IEC/IEEE 29119** cho Test Case Specification, bao gồm đầy đủ 7 trường thông tin bắt buộc:
1. **Mã nhận diện & Tiêu đề (Test Case ID & Title):** Mã định danh duy nhất và tên mô tả mục đích kiểm thử.
2. **Truy vết Yêu cầu (Requirement Traceability):** Ánh xạ trực tiếp tới các tiêu chí chấp nhận (`AC-xxx`), yêu cầu chức năng (`FR-xxx`), quy tắc nghiệp vụ (`BR-xxx`) và phi chức năng (`NFR-xxx`).
3. **Mức độ Ưu tiên (Priority) & Mức kiểm thử (Test Level):** Mức độ nghiêm trọng (Critical/High) và phân loại kiểm thử (Integration, Security, System, API).
4. **Điều kiện Tiền đề (Pre-conditions):** Trạng thái cơ sở dữ liệu, dịch vụ và phiên làm việc trước khi thực thi ca kiểm thử.
5. **Dữ liệu Kiểm thử (Test Data):** Chi tiết payload, endpoint URL, method, headers và tham số đầu vào.
6. **Các bước Thực hiện (Execution Steps):** Chuỗi thao tác tuần tự có đánh số của Actor/Test runner.
7. **Kết quả Kỳ vọng (Expected Results):** Mã trạng thái HTTP, cấu trúc response envelope, dữ liệu trả về, cờ an ninh và thông điệp lỗi.
8. **Điều kiện Hậu đề (Post-conditions):** Trạng thái cơ sở dữ liệu sau kiểm thử (dữ liệu có bị ghi đè, token có hiệu lực, transaction rollback).

---

## 2. Bảng Tổng hợp Ma trận Ca Kiểm thử (Summary Matrix TC-01..TC-05)

| Test ID | Tên Ca Kiểm thử (Test Case Title) | Phân hệ / Tính năng | Yêu cầu Truy vết (Traceability) | Phương thức & Endpoint | Kết quả Kỳ vọng (Expected) |
| :---: | :--- | :---: | :--- | :--- | :--- |
| **TC-01** | Đăng nhập hợp lệ & Cấp phát JWT theo Vai trò | F01 Authentication | `FR-F01-01`, `AC-F01-01`, `NFR-03`, `NFR-04` | `POST /api/auth/login` | HTTP `200 OK`, token `{ sub, role }`, 0 lộ `passwordHash` |
| **TC-02** | Từ chối Đăng nhập sai Thông tin & Chống Dò quét | F01 Authentication | `FR-F01-02`, `AC-F01-02`, `NFR-04` | `POST /api/auth/login` | HTTP `401 Unauthorized`, thông báo chung, 0 token |
| **TC-03** | Từ chối Đăng nhập Tài khoản bị Vô hiệu hóa | F01 Authentication | `FR-F01-04`, `AC-F01-04`, `BR-10` | `POST /api/auth/login` | HTTP `403 Forbidden`, thông báo khóa tài khoản, 0 token |
| **TC-04** | Kiểm soát Phân quyền RBAC Đa tầng (401 & 403) | F01 RBAC Matrix | `FR-F01-03`, `AC-F01-03`, `NFR-04`, `BR-10` | Toàn bộ protected routes | `401 UNAUTHENTICATED` (no token) & `403 FORBIDDEN` (wrong role) |
| **TC-05** | Chặn Mượn Sách Vượt Hạn mức & Nợ Quá hạn | F05 Circulation Desk | `FR-F05-01..04`, `BR-01`, `BR-04` | `POST /api/v1/loans` | HTTP `422 LOAN_LIMIT_EXCEEDED` & `422 READER_OVERDUE` |

---

## 3. Đặc tả Chi tiết Từng Ca Kiểm thử (Detailed Test Specifications)

### 3.1 Ca Kiểm thử TC-01: Đăng nhập Hợp lệ & Cấp phát JWT Phân quyền (AC-F01-01)

* **Mã nhận diện:** `TC-01`
* **Tiêu đề:** Xác thực đăng nhập hợp lệ với thông tin tài khoản đang hoạt động, cấp token JWT chứa claims vai trò và trả về thông tin người dùng không chứa dữ liệu nhạy cảm.
* **Truy vết Yêu cầu:** `FR-F01-01` (User Login), `AC-F01-01` (Valid Credential Authentication & Redirection), `NFR-03` (Password Security with bcrypt salt $\ge 10$), `NFR-04` (Stateless JWT Security).
* **Mức độ Ưu tiên:** Critical (P0) | **Loại kiểm thử:** Security & API Integration Test.
* **Tự động hóa:** `src/server/tests/auth.test.js` (`describe('AC-F01-01')`).

#### Điều kiện Tiền đề (Pre-conditions):
1. Máy chủ UniLib Backend đang hoạt động và kết nối thành công tới CSDL PostgreSQL.
2. Tài khoản bạn đọc `reader1` tồn tại trong bảng `users`:
   * `username`: `"reader1"`
   * `email`: `"reader1@unilib.edu.vn"`
   * `passwordHash`: Chuỗi băm bcrypt hợp lệ với salt $\ge 10$, tương ứng mật khẩu `"UniLibDemo!2026"`.
   * `role`: `"Reader"`.
   * `isActive`: `true` (Tài khoản đang hoạt động).

#### Dữ liệu Kiểm thử (Test Data):
* **Endpoint:** `POST /api/auth/login` (hoặc `POST /api/v1/auth/login`)
* **Headers:** `Content-Type: application/json`
* **Request Body:**
  ```json
  {
    "username": "reader1",
    "password": "UniLibDemo!2026"
  }
  ```

#### Các bước Thực hiện (Execution Steps):
1. Gửi HTTP POST request với payload trên tới `/api/auth/login`.
2. Kiểm tra mã trạng thái HTTP trong response.
3. Giải mã (decode) chuỗi JWT token trong thuộc tính `token` của response.
4. Kiểm tra các claims trong payload JWT: `sub` (User UUID), `role` (Role name), `exp` (thời hạn).
5. Rà soát toàn bộ trường trong đối tượng `user` và chuỗi JSON response để tìm kiếm từ khóa `passwordHash` hoặc `password`.

#### Kết quả Kỳ vọng (Expected Results):
1. **HTTP Status:** `200 OK`.
2. **Cấu trúc Response:**
   ```json
   {
     "token": "<JWT_STRING_HS256>",
     "user": {
       "id": "11111111-1111-4111-8111-111111111111",
       "username": "reader1",
       "email": "reader1@unilib.edu.vn",
       "fullName": "Nguyễn Văn Bạn Đọc",
       "role": "Reader",
       "isActive": true
     }
   }
   ```
3. **Tính toàn vẹn JWT:**
   * Token ký hợp lệ với `JWT_SECRET` (HS256).
   * `decoded.sub === user.id`.
   * `decoded.role === "Reader"`.
4. **Tiêu chuẩn An ninh (`NFR-03`):**
   * Trường `passwordHash` tuyệt đối **không tồn tại** (`undefined`) trong đối tượng `user`.
   * Không xuất hiện mật khẩu dạng plain text hoặc chuỗi hash trong toàn bộ response body (`JSON.stringify(res.body)` không chứa chuỗi băm).

#### Điều kiện Hậu đề (Post-conditions):
* Không phát sinh thay đổi dữ liệu trong bảng `users`.
* Client nhận token và lưu trữ an toàn trong `localStorage` / bộ nhớ ứng dụng để sử dụng cho các request sau.

---

### 3.2 Ca Kiểm thử TC-02: Từ chối Đăng nhập Thông tin Sai & Chống Dò quét (AC-F01-02)

* **Mã nhận diện:** `TC-02`
* **Tiêu đề:** Từ chối yêu cầu đăng nhập khi cung cấp sai mật khẩu hoặc tên đăng nhập không tồn tại, trả về thông báo lỗi an toàn chung nhằm ngăn ngừa tấn công dò quét tài khoản (Username Enumeration).
* **Truy vết Yêu cầu:** `FR-F01-02` (Login Failure Handling), `AC-F01-02` (Rejection of Invalid Credentials), `NFR-04` (Access Control Security).
* **Mức độ Ưu tiên:** High (P1) | **Loại kiểm thử:** Security & Functional Negative Test.
* **Tự động hóa:** `src/server/tests/auth.test.js` (`describe('AC-F01-02')`).

#### Điều kiện Tiền đề (Pre-conditions):
1. Tài khoản `reader1` tồn tại và đang hoạt động (`isActive = true`).
2. Tài khoản `non_existent_user_99` không tồn tại trong CSDL.

#### Dữ liệu Kiểm thử (Test Data):
* **Kịch bản 2A (Sai mật khẩu):**
  ```json
  {
    "username": "reader1",
    "password": "WrongPassword!2026"
  }
  ```
* **Kịch bản 2B (Tên đăng nhập không tồn tại):**
  ```json
  {
    "username": "non_existent_user_99",
    "password": "AnyPassword123!"
  }
  ```
* **Kịch bản 2C (Dữ liệu rỗng):** `{}`

#### Các bước Thực hiện (Execution Steps):
1. Gửi request 2A tới `POST /api/auth/login`. Ghi nhận response $R_A$.
2. Gửi request 2B tới `POST /api/auth/login`. Ghi nhận response $R_B$.
3. Gửi request 2C tới `POST /api/auth/login`. Ghi nhận response $R_C$.
4. So sánh thông điệp lỗi của $R_A$ và $R_B$.

#### Kết quả Kỳ vọng (Expected Results):
1. **Với Kịch bản 2A & 2B:**
   * **HTTP Status:** `401 Unauthorized`.
   * **Không cấp token:** `res.body.token` là `undefined`.
   * **Phong bì lỗi chuẩn:**
     ```json
     {
       "error": {
         "code": "UNAUTHENTICATED",
         "message": "Invalid username or password",
         "details": null
       }
     }
     ```
   * **Tính an toàn chống dò quét (`AC-F01-02`):** Thông điệp lỗi của 2A và 2B **hoàn toàn đồng nhất từng ký tự**, không để lộ việc tên tài khoản có tồn tại hay không.
2. **Với Kịch bản 2C:**
   * **HTTP Status:** `400 Bad Request`.
   * `error.code`: `"VALIDATION_ERROR"`.

#### Điều kiện Hậu đề (Post-conditions):
* Không tạo phiên làm việc, không cấp token, CSDL không biến động.

---

### 3.3 Ca Kiểm thử TC-03: Từ chối Đăng nhập Tài khoản Bị Vô hiệu hóa (AC-F01-04)

* **Mã nhận diện:** `TC-03`
* **Tiêu đề:** Chặn đăng nhập đối với tài khoản người dùng đã bị Quản trị viên vô hiệu hóa (`isActive = false`), từ chối cấp token và trả về thông báo liên hệ ban quản trị.
* **Truy vết Yêu cầu:** `FR-F01-04` (Account Status Enforcement), `AC-F01-04` (Authentication Rejection for Deactivated Accounts), `BR-10` (Role & Status Enforcement).
* **Mức độ Ưu tiên:** High (P1) | **Loại kiểm thử:** Security & Business Rule Test.
* **Tự động hóa:** `src/server/tests/auth.test.js` (`describe('AC-F01-04')`).

#### Điều kiện Tiền đề (Pre-conditions):
1. Tài khoản `deactivated_reader` tồn tại trong bảng `users`:
   * `username`: `"deactivated_reader"`
   * `passwordHash`: Chuỗi băm bcrypt ứng với mật khẩu `"UniLibDemo!2026"`.
   * `role`: `"Reader"`.
   * `isActive`: `false` (Đã bị Quản trị viên khóa).

#### Dữ liệu Kiểm thử (Test Data):
* **Endpoint:** `POST /api/auth/login`
* **Payload:**
  ```json
  {
    "username": "deactivated_reader",
    "password": "UniLibDemo!2026"
  }
  ```

#### Các bước Thực hiện (Execution Steps):
1. Gửi HTTP POST request với thông tin tài khoản bị khóa tới `/api/auth/login`.
2. Kiểm tra mã trạng thái HTTP và nội dung phản hồi.
3. Kiểm tra xem có token JWT nào được sinh ra hay không.

#### Kết quả Kỳ vọng (Expected Results):
1. **HTTP Status:** `403 Forbidden`.
2. **Không cấp token:** `res.body.token === undefined`.
3. **Response Envelope:**
   ```json
   {
     "error": {
       "code": "FORBIDDEN",
       "message": "Your account has been deactivated. Please contact the library administration.",
       "details": null
     }
   }
   ```
4. Hệ thống nhận diện đúng mật khẩu khớp nhưng chặn đăng nhập do thuộc tính `isActive === false`.

#### Điều kiện Hậu đề (Post-conditions):
* Tài khoản giữ nguyên trạng thái `isActive: false`, không có token hợp lệ nào được cấp.

---

### 3.4 Ca Kiểm thử TC-04: Kiểm soát Phân quyền RBAC Đa tầng Toàn diện (NFR-04 / BR-10)

* **Mã nhận diện:** `TC-04`
* **Tiêu đề:** Xác minh cơ chế kiểm soát truy cập dựa trên vai trò (Role-Based Access Control) trên toàn bộ hệ thống API: Từ chối truy cập không xác thực (`401 UNAUTHENTICATED`) và từ chối truy cập sai vai trò (`403 FORBIDDEN`).
* **Truy vết Yêu cầu:** `FR-F01-03` (Access Control), `AC-F01-03` (RBAC Enforcement on Protected Endpoints), `NFR-04` (API Security), `BR-10` (Role Privileges).
* **Mức độ Ưu tiên:** Critical (P0) | **Loại kiểm thử:** System Security & Authorization Test.
* **Tự động hóa:** `src/server/tests/rbac.test.js` (Ma trận 177+ test assertions phủ 100% route).

#### Điều kiện Tiền đề (Pre-conditions):
1. Đã chuẩn bị 3 token JWT tương ứng 3 vai trò hợp lệ:
   * $T_{\text{Reader}}$: Token ký với claim `role: 'Reader'`.
   * $T_{\text{Librarian}}$: Token ký với claim `role: 'Librarian'`.
   * $T_{\text{Admin}}$: Token ký với claim `role: 'Administrator'`.
2. Danh sách các endpoint cần kiểm tra phân quyền:
   * **Admin-only routes:** `GET /api/v1/users`, `POST /api/v1/users`, `PATCH /api/v1/users/:id/role`, `PATCH /api/v1/users/:id/status`.
   * **Librarian-only routes:** `POST /api/v1/loans`, `POST /api/v1/loans/return`, `GET /api/v1/dashboard/overdue`, `POST /api/v1/books`.
   * **Reader-only routes:** `GET /api/v1/dashboard/reader`, `POST /api/v1/reservations`, `GET /api/reservations/me`.

#### Dữ liệu Kiểm thử (Test Data):
* Ma trận 4 tác nhân:
  1. $A_0$: Không gửi header `Authorization`.
  2. $A_1$: Gửi `Authorization: Bearer <T_Reader>`.
  3. $A_2$: Gửi `Authorization: Bearer <T_Librarian>`.
  4. $A_3$: Gửi `Authorization: Bearer <T_Admin>`.

#### Các bước Thực hiện (Execution Steps):
1. Với mỗi endpoint trong ma trận bảo vệ:
   a. Gửi request bởi $A_0$ (Không token).
   b. Gửi request bởi $A_1$ (Bạn đọc).
   c. Gửi request bởi $A_2$ (Thủ thư).
   d. Gửi request bởi $A_3$ (Quản trị viên).
2. Kiểm tra mã phản hồi HTTP và error code trả về.

#### Kết quả Kỳ vọng (Expected Results):
1. **Khi không có token ($A_0$):**
   * Tất cả protected route trả về **HTTP `401 Unauthorized`**.
   * `error.code`: `"UNAUTHENTICATED"`.
2. **Khi sai vai trò (Unauthorized role):**
   * Bạn đọc gọi endpoint Quản trị (`GET /api/v1/users`): **HTTP `403 Forbidden`**, `error.code: "FORBIDDEN"`.
   * Bạn đọc gọi endpoint Lưu thông của Thủ thư (`POST /api/v1/loans`): **HTTP `403 Forbidden`**.
   * Thủ thư gọi endpoint Quản lý tài khoản (`POST /api/v1/users`): **HTTP `403 Forbidden`**.
   * Quản trị viên gọi endpoint Dashboard cá nhân của Bạn đọc (`GET /api/v1/dashboard/reader`): **HTTP `403 Forbidden`**.
3. **Khi đúng vai trò:**
   * Trả về HTTP `200 OK` hoặc `201 Created` / `204 No Content` tương ứng nghiệp vụ.
4. **Độ bao phủ:** 100% các endpoint ghi dữ liệu (POST, PUT, PATCH, DELETE) đều được bảo vệ, 0 endpoint bị lộ không có middleware xác thực/phân quyền.

#### Điều kiện Hậu đề (Post-conditions):
* Các thao tác sai quyền không để lại bất kỳ bản ghi rác nào trong CSDL.

---

### 3.5 Ca Kiểm thử TC-05: Chặn Mượn Sách Vượt Hạn Mức & Nợ Quá Hạn (BR-01 / BR-04)

* **Mã nhận diện:** `TC-05`
* **Tiêu đề:** Kiểm tra quy tắc nghiệp vụ tại Quầy lưu thông: Chặn bạn đọc mượn thêm sách khi đã mượn tối đa 3 cuốn (`BR-01`) hoặc đang có sách nợ quá hạn chưa trả (`BR-04`).
* **Truy vết Yêu cầu:** `FR-F05-01` (Loan Eligibility Checking), `FR-F05-02` (Book Checkout Execution), `BR-01` (Max 3 Active Loans Limit), `BR-04` (Overdue Borrowing Suspension).
* **Mức độ Ưu tiên:** Critical (P0) | **Loại kiểm thử:** Business Logic & Boundary Integration Test.
* **Tự động hóa:** `src/server/tests/loans.unit.test.js`, `src/server/tests/loans.test.js`.

#### Điều kiện Tiền đề (Pre-conditions):
1. Đã đăng nhập tài khoản Thủ thư (`librarian1`), có Bearer token $T_{\text{Librarian}}$.
2. Bản sao sách `UNI-009-01` ở trạng thái sẵn sàng (`status = 'Available'`).
3. Chuẩn bị 2 hồ sơ bạn đọc:
   * **Hồ sơ bạn đọc R_Limit (`reader_max3`):** Đang có đúng **3 lượt mượn sách** chưa trả (`returnedAt IS NULL`), tất cả đều còn hạn (`dueAt > now`).
   * **Hồ sơ bạn đọc R_Overdue (`reader_late`):** Đang có **1 lượt mượn sách** quá hạn (`dueAt < now`, ví dụ trễ 5 ngày) chưa trả.

#### Dữ liệu Kiểm thử (Test Data):
* **Endpoint:** `POST /api/v1/loans` (hoặc `POST /api/loans/checkout`)
* **Headers:** `Authorization: Bearer <T_Librarian>`, `Content-Type: application/json`
* **Payload 5A (Thử mượn cho bạn đọc R_Limit):**
  ```json
  {
    "readerId": "<ID_reader_max3>",
    "barcode": "UNI-009-01"
  }
  ```
* **Payload 5B (Thử mượn cho bạn đọc R_Overdue):**
  ```json
  {
    "readerId": "<ID_reader_late>",
    "barcode": "UNI-009-01"
  }
  ```

#### Các bước Thực hiện (Execution Steps):
1. **Kiểm tra Kịch bản 5A (Chạm trần hạn mức BR-01):**
   * Thủ thư thực hiện thao tác mượn sách cho `reader_max3` với Payload 5A.
   * Ghi nhận HTTP Status và mã lỗi nghiệp vụ trả về.
   * Kiểm tra CSDL xem bản ghi `Loan` mới có bị tạo không và trạng thái bản sao `UNI-009-01` có bị đổi không.
2. **Kiểm tra Kịch bản 5B (Nợ quá hạn BR-04):**
   * Thủ thư thực hiện thao tác mượn sách cho `reader_late` với Payload 5B.
   * Ghi nhận HTTP Status và mã lỗi nghiệp vụ trả về.
   * Kiểm tra CSDL đảm bảo không có bản ghi mượn mới.

#### Kết quả Kỳ vọng (Expected Results):
1. **Kết quả Kịch bản 5A (Vượt hạn mức `BR-01`):**
   * **HTTP Status:** `422 Unprocessable Entity`.
   * **Error Code:** `LOAN_LIMIT_EXCEEDED`.
   * **Thông điệp:** Thông báo rõ bạn đọc đã đạt hạn mức tối đa (3 cuốn đang mượn), yêu cầu trả bớt sách trước khi mượn tiếp.
   * **Toàn vẹn CSDL:** Không có bản ghi mới trong bảng `loans`; bản sao `UNI-009-01` vẫn giữ nguyên trạng thái `'Available'`.
2. **Kết quả Kịch bản 5B (Nợ quá hạn `BR-04`):**
   * **HTTP Status:** `422 Unprocessable Entity`.
   * **Error Code:** `READER_OVERDUE`.
   * **Thông điệp:** Bạn đọc đang có sách quá hạn chưa trả, quyền mượn sách tạm thời bị đình chỉ theo quy định.
   * **Toàn vẹn CSDL:** Giao dịch bị rollback hoàn toàn, số lượng sách mượn của bạn đọc không đổi.

#### Điều kiện Hậu đề (Post-conditions):
* Bản sao `UNI-009-01` vẫn ở trạng thái `'Available'`, sẵn sàng phục vụ bạn đọc hợp lệ khác.
* Cả 2 giao dịch vi phạm quy tắc nghiệp vụ đều bị từ chối nguyên tử (atomic abort) trong PostgreSQL transaction.

---

## 4. Ký duyệt & Xác nhận Đặc tả (Sign-off)

* **Tác giả biên soạn:** Nguyễn Phan Thế Vinh (Team Lead / PM · Tester) — Ngày 02/12/2026.
* **Người phản biện xác nhận:** Trần Hà Anh Quân (Tech Lead) — Đã đối soát mã kiểm thử tự động, xác nhận khớp 100% với hợp đồng API W2 và mã nguồn kiểm thử Jest.
