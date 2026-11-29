# 3.1 Phân vùng Tương đương & Phân tích Giá trị Biên (Circulation)

**Dự án:** UniLib — Hệ thống Quản lý Thư viện Đại học  
**Nhóm:** T05 | **Tác giả:** Nguyễn Phan Thế Vinh (MSSV: 23127520 — Team Lead / PM · Backend / Tester)  
**Mã công việc:** `V2-W2` (WBS 4.2.1 / 5.2.1)  
**Tài liệu căn cứ:**  
* PA2 Software Requirements Specification: §3.5 Phân hệ F05 Quầy lưu thông, §3.6 Phân hệ F06 Đặt trước, §4.1 Quy tắc nghiệp vụ `BR-01`..`BR-04`, `BR-07`, `BR-08`, `NFR-04`, `NFR-05`.  
* Hợp đồng API W2 đóng băng: `docs/api/contract-w2.md` (Endpoints 19–22, 41; Error dictionary `businessErrors`).  
* Bộ kiểm thử tự động kiểm chứng: `src/server/tests/loans.unit.test.js`, `src/server/tests/loans.test.js`.

---

## 1. Giới thiệu & Cơ sở Lý thuyết (Introduction & Rationale)

Kỹ thuật Thiết kế Kiểm thử Hộp đen (Black-box Test Design Techniques) theo chuẩn quốc tế **ISTQB Foundation / Advanced Level**:
1. **Phân vùng Tương đương (Equivalence Partitioning - EP):** Phân chia miền giá trị đầu vào (Input Domain) của hệ thống thành các lớp tương đương hợp lệ (Valid Equivalence Partitions) và không hợp lệ (Invalid Equivalence Partitions). Giả định cơ bản là nếu một phần tử đại diện trong phân vùng kích hoạt hành vi đúng (hoặc lỗi), toàn bộ các phần tử khác cùng phân vùng cũng sẽ có hành vi tương tự.
2. **Phân tích Giá trị Biên (Boundary Value Analysis - BVA):** Mở rộng từ EP, tập trung kiểm tra các giá trị nằm ngay tại ranh giới (Boundaries) giữa các phân vùng kề nhau. Kinh nghiệm thực tế trong kỹ nghệ phần mềm chỉ ra rằng hầu hết các khiếm khuyết (Defects/Bugs) phát sinh do lỗi lệch 1 (Off-by-one errors: `<` thay vì `<=`, `>` thay vì `>=`). Phương pháp tiếp cận áp dụng chuẩn **3-point Boundary Value** bao gồm: giá trị biên dưới, giá trị biên trên và giá trị sát ngoài biên liền kề.

Trong Phân hệ Quầy Lưu thông Sách (F05 Circulation Desk), các quy tắc nghiệp vụ `BR-01`..`BR-04`, `BR-06` phụ thuộc chặt chẽ vào các trường dữ liệu định lượng (Numeric Inputs / Timestamps). Tài liệu này đặc tả chi tiết 4 biến số cốt lõi của luồng mượn/trả/gia hạn.

---

## 2. Đặc tả EP & BVA cho 4 Biến số Cốt lõi (Core Circulation Numeric Inputs)

### 2.1 Biến số 1: Số cuốn sách đang mượn (`activeLoansCount`) — Quy tắc `BR-01`

* **Quy tắc nghiệp vụ (`BR-01`):** Mỗi tài khoản bạn đọc (`Reader`) tại một thời điểm chỉ được phép mượn tối đa **3 cuốn sách** đang hoạt động (tính các bản ghi trong bảng `loans` có `readerId = reader.id` và `returnedAt IS NULL`).
* **Hành vi hệ thống:**
  * Nếu `activeLoansCount < 3`: Được phép mượn thêm sách mới (`201 Created`).
  * Nếu `activeLoansCount >= 3`: Chặn lượt mượn mới, ném mã lỗi `422 LOAN_LIMIT_EXCEEDED`.

#### Bảng Phân vùng Tương đương (Equivalence Partitions):

| ID Phân vùng | Mô tả Phân vùng | Miền giá trị | Tính hợp lệ | Hành vi kỳ vọng của Hệ thống |
| :---: | :--- | :---: | :---: | :--- |
| **EP1-L1** | Số sách mượn âm (dữ liệu bất thường) | $x < 0$ | Không hợp lệ (Invalid) | Lỗi ràng buộc toàn vẹn CSDL / `VALIDATION_ERROR` |
| **EP1-L2** | Bạn đọc còn hạn mức mượn | $0 \le x \le 2$ | Hợp lệ (Valid) | Cho phép mượn thêm sách (`201 Created`), tạo bản ghi `Loan` |
| **EP1-L3** | Bạn đọc đã chạm trần hạn mức | $x = 3$ | Biên chặn (Boundary) | Từ chối mượn (`422 LOAN_LIMIT_EXCEEDED`), không đổi trạng thái CSDL |
| **EP1-L4** | Bạn đọc vượt quá hạn mức tối đa | $x \ge 4$ | Không hợp lệ (Invalid) | Từ chối mượn (`422 LOAN_LIMIT_EXCEEDED`), không đổi trạng thái CSDL |

#### Bảng Phân tích Giá trị Biên (BVA Matrix):

| Test ID | Giá trị $x$ | Phân loại Biên | Điều kiện tiền đề | Kết quả mong đợi (Expected Status & Code) | Test Case tương ứng trong Code |
| :---: | :---: | :---: | :--- | :--- | :--- |
| **TC-BVA-L01** | `0` | Biên dưới hợp lệ (Min) | Bạn đọc mới tinh, 0 sách mượn | HTTP `201 Created`, `status: 'ACTIVE'`, `renewalsCount: 0` | `loans.unit.test.js` (BVA: 0 active loans) |
| **TC-BVA-L02** | `1` | Giá trị danh định (Nominal) | Đang mượn 1 cuốn | HTTP `201 Created`, tạo loan thứ 2 | `loans.unit.test.js` (BVA: 1 active loan) |
| **TC-BVA-L03** | `2` | Biên trên hợp lệ (Border Valid) | Đang mượn 2 cuốn | HTTP `201 Created`, tạo loan thứ 3 (chạm hạn mức) | `loans.unit.test.js` (BVA: 2 active loans) |
| **TC-BVA-L04** | `3` | Biên chặn trần (Boundary Limit) | Đang mượn 3 cuốn | HTTP `422 Unprocessable`, `error.code: 'LOAN_LIMIT_EXCEEDED'` | `loans.unit.test.js` (BVA: 3 active loans) |
| **TC-BVA-L05** | `4` | Vượt trần (Above Boundary) | Trạng thái vượt hạn mức | HTTP `422 Unprocessable`, `error.code: 'LOAN_LIMIT_EXCEEDED'` | `loans.unit.test.js` (BVA: 4 active loans) |

---

### 2.2 Biến số 2: Số lần đã gia hạn của lượt mượn (`renewalsCount`) — Quy tắc `BR-03`

* **Quy tắc nghiệp vụ (`BR-03`):** Mỗi lượt mượn sách chỉ được phép gia hạn **tối đa 1 lần duy nhất** thêm **+14 ngày** tính từ `dueAt` hiện tại (được xác định dựa vào thuộc tính `renewedAt IS NOT NULL` trên bảng `loans`).
* **Hành vi hệ thống:**
  * Lần 1 (`renewedAt IS NULL`): Cho phép gia hạn, cập nhật `dueAt = dueAt + 14 days`, gán `renewedAt = now`, trả về `renewalsCount: 1` (`200 OK`).
  * Lần 2 (`renewedAt IS NOT NULL`): Từ chối với mã lỗi `422 RENEWAL_LIMIT_EXCEEDED`.

#### Bảng Phân vùng Tương đương (Equivalence Partitions):

| ID Phân vùng | Mô tả Phân vùng | Miền giá trị | Tính hợp lệ | Hành vi kỳ vọng của Hệ thống |
| :---: | :--- | :---: | :---: | :--- |
| **EP2-R1** | Lượt mượn nguyên bản (chưa gia hạn) | $r = 0$ (`renewedAt == null`) | Hợp lệ (Valid) | Cho phép gia hạn lần 1 (+14 ngày), HTTP `200 OK` |
| **EP2-R2** | Lượt mượn đã gia hạn 1 lần | $r = 1$ (`renewedAt != null`) | Biên chặn (Boundary) | Từ chối gia hạn (`422 RENEWAL_LIMIT_EXCEEDED`) |
| **EP2-R3** | Lượt mượn cố tình gọi gia hạn lần 2+ | $r \ge 2$ | Không hợp lệ (Invalid) | Từ chối gia hạn (`422 RENEWAL_LIMIT_EXCEEDED`) |

#### Bảng Phân tích Giá trị Biên (BVA Matrix):

| Test ID | Giá trị $r$ | Phân loại Biên | Điều kiện tiền đề | Kết quả mong đợi (Expected Status & Code) | Test Case tương ứng trong Code |
| :---: | :---: | :---: | :--- | :--- | :--- |
| **TC-BVA-R01** | `0` | Hợp lệ duy nhất (Valid) | Sách chưa từng gia hạn, không quá hạn, không ai đặt trước | HTTP `200 OK`, `dueAt` kéo dài thêm 14 ngày, `renewalsCount: 1` | `loans.unit.test.js` (BVA: 0 prior renewals) |
| **TC-BVA-R02** | `1` | Biên chặn trần (Boundary Limit) | Lượt mượn đã gia hạn 1 lần trước đó (`renewedAt != null`) | HTTP `422 Unprocessable`, `error.code: 'RENEWAL_LIMIT_EXCEEDED'` | `loans.unit.test.js` (BVA: 1 prior renewal) |
| **TC-BVA-R03** | `2` | Vượt trần (Above Boundary) | Lượt mượn ghi nhận 2 lần gia hạn (dữ liệu legacy hoặc race) | HTTP `422 Unprocessable`, `error.code: 'RENEWAL_LIMIT_EXCEEDED'` | `loans.unit.test.js` (BVA: 2 renewals) |

---

### 2.3 Biến số 3: Số ngày quá hạn so với hạn trả (`dueAt - now` / `daysOverdue`) — Quy tắc `BR-03` & `BR-04`

* **Quy tắc nghiệp vụ (`BR-03`, `BR-04`):**
  * Sách đã quá hạn (`dueAt < now` và `returnedAt IS NULL`) **tuyệt đối không được phép gia hạn** (`BR-03`).
  * Bạn đọc đang có ít nhất **1 cuốn sách quá hạn** chưa hoàn trả sẽ bị **đình chỉ toàn bộ quyền mượn sách mới** (`BR-04`) và quyền đặt trước (`BR-06`).
* **Định nghĩa biến số delta:** $\Delta t = \text{now} - \text{dueAt}$.
  * Nếu $\Delta t \le 0$: Sách còn hạn hợp lệ (On-time).
  * Nếu $\Delta t > 0$: Sách đã quá hạn (Overdue), số ngày quá hạn $\text{daysOverdue} = \lceil \Delta t / 86400000 \rceil \ge 1$.

#### Bảng Phân vùng Tương đương (Equivalence Partitions):

| ID Phân vùng | Mô tả Phân vùng | Miền giá trị $\Delta t$ | Tính hợp lệ | Tác động lên Mượn mới (`BR-04`) | Tác động lên Gia hạn (`BR-03`) |
| :---: | :--- | :---: | :---: | :--- | :--- |
| **EP3-T1** | Sách còn trong hạn mượn | $\Delta t < 0$ (`dueAt > now`) | Hợp lệ (Valid) | Không bị đình chỉ | Được phép gia hạn |
| **EP3-T2** | Ngay tại thời điểm hết hạn | $\Delta t = 0$ (`dueAt == now`) | Biên tiếp giáp (Boundary) | Không bị đình chỉ | Được phép gia hạn |
| **EP3-T3** | Sách đã trễ hạn từ 1 ngày trở lên | $\Delta t > 0$ (`dueAt < now`) | Vi phạm (Invalid) | Bị chặn mượn (`422 READER_OVERDUE`) | Chặn gia hạn (`422 OVERDUE_RENEWAL_DENIED`) |

#### Bảng Phân tích Giá trị Biên (BVA Matrix: $-1, 0, +1$ ngày so với `dueAt`):

| Test ID | Thời điểm so với `dueAt` | Giá trị $\Delta t$ | Phân loại Biên | Hành động kiểm thử | Kết quả mong đợi (Expected Status & Code) | Test Case tương ứng trong Code |
| :---: | :---: | :---: | :---: | :--- | :--- | :--- |
| **TC-BVA-D01** | $-1$ ngày (Trước hạn 24h) | $-1$ ngày (`dueAt = now + 1d`) | Biên trong an toàn (Valid) | Bạn đọc yêu cầu gia hạn sách | HTTP `200 OK`, gia hạn thành công thêm 14 ngày | `loans.unit.test.js` (BVA: -1 day before dueAt) |
| **TC-BVA-D02** | $0$ ngày (Đúng giờ hết hạn) | $0$ ngày (`dueAt == now`) | Điểm ranh giới chuẩn (Boundary) | Bạn đọc yêu cầu gia hạn sách | HTTP `200 OK` (chưa vượt quá `now`) | `loans.unit.test.js` (BVA: 0 day / exact dueAt) |
| **TC-BVA-D03** | $+1$ ngày (Quá hạn 24h) | $+1$ ngày (`dueAt = now - 1d`) | Biên ngoài vi phạm (Invalid) | 1. Bạn đọc yêu cầu gia hạn<br>2. Thủ thư checkout sách mới | 1. HTTP `422 OVERDUE_RENEWAL_DENIED`<br>2. HTTP `422 READER_OVERDUE` | `loans.unit.test.js` (BVA: +1 day overdue) |

---

### 2.4 Biến số 4: Số lượt đặt trước đang hoạt động (`activeReservationsCount`) — Quy tắc `BR-06`

* **Quy tắc nghiệp vụ (`BR-06`):** Mỗi tài khoản bạn đọc chỉ được phép duy trì tối đa **2 yêu cầu đặt trước sách** có trạng thái đang hoạt động (`Pending` hoặc `Ready`).
* **Hành vi hệ thống:**
  * Nếu `activeReservationsCount < 2`: Cho phép bạn đọc tạo thêm yêu cầu đặt trước mới (`201 Created`).
  * Nếu `activeReservationsCount >= 2`: Chặn tạo đặt trước mới, trả về mã lỗi `422 RESERVATION_LIMIT`.

#### Bảng Phân vùng Tương đương (Equivalence Partitions):

| ID Phân vùng | Mô tả Phân vùng | Miền giá trị | Tính hợp lệ | Hành vi kỳ vọng của Hệ thống |
| :---: | :--- | :---: | :---: | :--- |
| **EP4-Q1** | Số đặt trước âm | $q < 0$ | Không hợp lệ (Invalid) | Lỗi ràng buộc hệ thống |
| **EP4-Q2** | Bạn đọc còn hạn mức đặt trước | $0 \le q \le 1$ | Hợp lệ (Valid) | Cho phép đặt trước sách (`201 Created`), xếp vị trí FIFO |
| **EP4-Q3** | Bạn đọc đã đạt trần 2 lượt đặt trước | $q = 2$ | Biên chặn (Boundary) | Từ chối đặt trước mới (`422 RESERVATION_LIMIT`) |
| **EP4-Q4** | Bạn đọc vượt quá số lượng tối đa | $q \ge 3$ | Không hợp lệ (Invalid) | Từ chối đặt trước mới (`422 RESERVATION_LIMIT`) |

#### Bảng Phân tích Giá trị Biên (BVA Matrix):

| Test ID | Giá trị $q$ | Phân loại Biên | Điều kiện tiền đề | Kết quả mong đợi (Expected Status & Code) | Test Case tương ứng trong Code |
| :---: | :---: | :---: | :--- | :--- | :--- |
| **TC-BVA-Q01** | `0` | Biên dưới hợp lệ (Min) | Bạn đọc chưa có yêu cầu đặt trước nào | HTTP `201 Created`, `queuePosition = 1` | `reservations.test.js` (Place hold with 0 active) |
| **TC-BVA-Q02** | `1` | Biên trên hợp lệ (Border Valid) | Đang có 1 yêu cầu đặt trước (`Pending`/`Ready`) | HTTP `201 Created`, tạo đặt trước thứ 2 thành công | `reservations.test.js` (Place hold with 1 active) |
| **TC-BVA-Q03** | `2` | Biên chặn trần (Boundary Limit) | Đang có 2 yêu cầu đặt trước đang chờ | HTTP `422 Unprocessable`, `error.code: 'RESERVATION_LIMIT'` | `reservations.test.js` (Reject 3rd hold) |
| **TC-BVA-Q04** | `3` | Vượt trần (Above Boundary) | Trạng thái ghi nhận 3 yêu cầu active | HTTP `422 Unprocessable`, `error.code: 'RESERVATION_LIMIT'` | `reservations.test.js` (Reject above limit) |

---

## 3. Ma trận Tổng hợp Bộ Kiểm thử EP & BVA Circulation (Master Test Matrix)

Dưới đây là ma trận ánh xạ 100% các ca kiểm thử EP & BVA vào bộ mã kiểm thử tự động của dự án UniLib (`src/server/tests/loans.unit.test.js` và `src/server/tests/loans.test.js`):

| Test Case ID | Phân hệ / Thao tác | Biến số đầu vào | Giá trị kiểm thử | Phân loại kỹ thuật | Kỳ vọng HTTP Status | Mã lỗi nghiệp vụ (`contract-w2`) | Trạng thái thực thi Jest |
| :--- | :--- | :--- | :---: | :---: | :---: | :--- | :---: |
| **TC-CIR-01** | Checkout (`BR-01`) | `activeLoansCount` | `0` | EP / BVA Min | `201 Created` | N/A (Thành công) | **PASS** |
| **TC-CIR-02** | Checkout (`BR-01`) | `activeLoansCount` | `1` | EP Nominal | `201 Created` | N/A (Thành công) | **PASS** |
| **TC-CIR-03** | Checkout (`BR-01`) | `activeLoansCount` | `2` | BVA Border Valid | `201 Created` | N/A (Thành công) | **PASS** |
| **TC-CIR-04** | Checkout (`BR-01`) | `activeLoansCount` | `3` | BVA Boundary Limit | `422 Unprocessable` | `LOAN_LIMIT_EXCEEDED` | **PASS** |
| **TC-CIR-05** | Checkout (`BR-01`) | `activeLoansCount` | `4` | BVA Above Boundary | `422 Unprocessable` | `LOAN_LIMIT_EXCEEDED` | **PASS** |
| **TC-CIR-06** | Checkout (`BR-04`) | `overdueLoansCount` | `0` | EP Valid | `201 Created` | N/A (Thành công) | **PASS** |
| **TC-CIR-07** | Checkout (`BR-04`) | `overdueLoansCount` | `1` | BVA Boundary Limit | `422 Unprocessable` | `READER_OVERDUE` | **PASS** |
| **TC-CIR-08** | Checkout (`BR-04`) | `overdueLoansCount` | `2` | EP Above Boundary | `422 Unprocessable` | `READER_OVERDUE` | **PASS** |
| **TC-CIR-09** | Checkout (`BR-02`) | `dueAt` calculation | `+14 days` | Domain Logic | `201 Created` | `dueAt = now + 14d` | **PASS** |
| **TC-CIR-10** | Checkout (`FR-F06-06`) | Hold ownership | Đúng Reader | EP Valid | `201 Created` | `fulfilledReservation != null` | **PASS** |
| **TC-CIR-11** | Checkout (`FR-F06-06`) | Hold ownership | Khác Reader | EP Invalid | `409 Conflict` | `HOLD_NOT_ELIGIBLE` | **PASS** |
| **TC-CIR-12** | Return (`FR-F05-04`) | Hold queue | 0 pending holds | EP Valid | `200 OK` | `copyStatus: 'Available'` | **PASS** |
| **TC-CIR-13** | Return (`FR-F05-05`) | Hold queue | $\ge 1$ pending holds | EP Valid | `200 OK` | `copyStatus: 'Reserved'`, 72h hold | **PASS** |
| **TC-CIR-14** | Return (`FR-F05-04`) | Duplicate return | Sách đã Available | EP Invalid | `409 Conflict` | `COPY_NOT_BORROWED` | **PASS** |
| **TC-CIR-15** | Return (`FR-F05-04`) | Return by `loanId` | Đã trả trước đó | EP Invalid | `409 Conflict` | `LOAN_ALREADY_RETURNED` | **PASS** |
| **TC-CIR-16** | Renew (`BR-03`) | `renewalsCount` | `0` | BVA Valid | `200 OK` | `renewalsCount: 1` (+14d) | **PASS** |
| **TC-CIR-17** | Renew (`BR-03`) | `renewalsCount` | `1` | BVA Boundary Limit | `422 Unprocessable` | `RENEWAL_LIMIT_EXCEEDED` | **PASS** |
| **TC-CIR-18** | Renew (`BR-03`) | `renewalsCount` | `2` | BVA Above Boundary | `422 Unprocessable` | `RENEWAL_LIMIT_EXCEEDED` | **PASS** |
| **TC-CIR-19** | Renew (`BR-03`) | $\Delta t$ ngày hạn | `dueAt = now + 1d` | BVA $-1$ day | `200 OK` | N/A (Gia hạn thành công) | **PASS** |
| **TC-CIR-20** | Renew (`BR-03`) | $\Delta t$ ngày hạn | `dueAt == now` | BVA $0$ day | `200 OK` | N/A (Gia hạn thành công) | **PASS** |
| **TC-CIR-21** | Renew (`BR-03`) | $\Delta t$ ngày hạn | `dueAt = now - 1d` | BVA $+1$ day | `422 Unprocessable` | `OVERDUE_RENEWAL_DENIED` | **PASS** |
| **TC-CIR-22** | Renew (`BR-03`) | Pending holds | `0` | BVA Min | `200 OK` | N/A (Gia hạn thành công) | **PASS** |
| **TC-CIR-23** | Renew (`BR-03`) | Pending holds | `1` | BVA Boundary Limit | `422 Unprocessable` | `PENDING_RESERVATION_EXISTS` | **PASS** |
| **TC-CIR-24** | Renew (`BR-03`) | Pending holds | `2` | BVA Above Boundary | `422 Unprocessable` | `PENDING_RESERVATION_EXISTS` | **PASS** |
| **TC-CIR-25** | Renew (`NFR-04`) | Quyền sở hữu | Reader khác mượn | EP Invalid | `403 Forbidden` | `FORBIDDEN` | **PASS** |
| **TC-CIR-26** | Reserve (`BR-06`) | `activeReservations` | `0` | BVA Min | `201 Created` | N/A (Tạo thành công) | **PASS** |
| **TC-CIR-27** | Reserve (`BR-06`) | `activeReservations` | `1` | BVA Border Valid | `201 Created` | N/A (Tạo thành công) | **PASS** |
| **TC-CIR-28** | Reserve (`BR-06`) | `activeReservations` | `2` | BVA Boundary Limit | `422 Unprocessable` | `RESERVATION_LIMIT` | **PASS** |
| **TC-CIR-29** | Reserve (`BR-06`) | `activeReservations` | `3` | BVA Above Boundary | `422 Unprocessable` | `RESERVATION_LIMIT` | **PASS** |

---

## 4. Đánh giá Chất lượng & Phòng ngừa Hồi quy (Quality Assessment & Defect Prevention)

1. **Bảo đảm Không xảy ra Lỗi Lệch 1 (Zero Off-by-one Defect):**  
   Toàn bộ mã kiểm tra trong `loans.service.js` đã được đối chiếu:
   * Kiểm tra hạn mức mượn: Sử dụng toán tử `activeLoansCount >= MAX_ACTIVE_LOANS` (với `MAX_ACTIVE_LOANS = 3`), ngăn chặn dứt điểm tình trạng bạn đọc mượn cuốn thứ 4.
   * Kiểm tra số lần gia hạn: Sử dụng cờ kiểm tra `loan.renewedAt !== null`, đảm bảo chỉ gia hạn đúng 1 lần duy nhất.
   * Kiểm tra quá hạn: Sử dụng biểu thức `dueAt < now`, đảm bảo thời điểm trước hạn (`dueAt >= now`) vẫn cho phép bạn đọc gia hạn bình thường, trong khi chỉ cần quá hạn 1 giây cũng bị chặn.
2. **Tuân thủ Chuẩn Định dạng Lỗi (Standardized Error Envelope):**  
   100% các lỗi nghiệp vụ khi kiểm thử với giá trị biên đều trả về cấu trúc thống nhất:
   ```json
   {
     "error": {
       "code": "STRING_CODE",
       "message": "Human readable message",
       "details": null
     }
   }
   ```
   Khớp hoàn toàn với tài liệu Hợp đồng API W2 (`docs/api/contract-w2.md`) và giao diện Frontend xử lý lỗi (`businessErrors.js`).
3. **Độ Tin cậy Thực thi (Deterministic Execution):**  
   Các ca kiểm thử tự động trong `tests/loans.unit.test.js` sử dụng đối tượng mốc thời gian tĩnh (`fixedNow = new Date('2026-11-30T10:00:00.000Z')`) thay vì phụ thuộc vào đồng hồ hệ thống `Date.now()`, loại bỏ hoàn toàn nguy cơ kiểm thử không ổn định (Flaky Tests).
