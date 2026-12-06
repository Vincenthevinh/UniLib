# 3.2 Decision Tables — Reservation & Renewal

**UniLib — T05 | N3-W2 | Nguyễn Thanh Thảo Nguyên (24127469)**

Căn cứ: PA2 BR-03/04/05/06/07/08, `docs/api/contract-w2.md` §3.3–3.4, `src/W2/V2-W2.md`, `src/W2/Q3-W2.md`; đối chiếu `src/server/services/reservations.js` và `src/server/src/modules/loans/loans.service.js` trên main `ede5ca6` ngày 05/12/2026.

Các bảng dùng rule có thứ tự ưu tiên theo code backend. T = đúng, F = sai, – = không cần xét. Mỗi rule ánh xạ ít nhất một test case đề xuất (chưa phải mã TC chính thức của master test list). Test setup độc lập, ID hợp lệ, JWT hợp lệ, thời gian cố định T0 và DB test riêng; xác minh không đổi dữ liệu khi bị từ chối.

## Decision Table #2 — Reservation eligibility (F06, nghiệp vụ đặt trước)

`POST /api/reservations` với `{titleId}`, readerId lấy từ JWT; chỉ Reader. Active reservations = Pending + Ready. Circulating copies ở bước này là Borrowed/Reserved khi Available = 0. BR-04: overdue là loan chưa trả, dueAt < T0; BR-05: Available = 0, không đang mượn cùng title; BR-06: tối đa 2 active và không đặt trùng title. Các guard ngoài BR cũng được thể hiện.

| Rule | Reader active | Title active/tồn tại | Available > 0 | Có Borrowed/Reserved | Có overdue | Đang mượn cùng title | Đã đặt cùng title | Active holds ≥ 2 | Action / HTTP | TC |
|---|---|---|---|---|---|---|---|---|---|---|
| R1 | F | – | – | – | – | – | – | – | Chặn; 422 READER_INACTIVE (service guard) | DT-RES-01 |
| R2 | T | F | – | – | – | – | – | – | Chặn; 404 BOOK_NOT_FOUND | DT-RES-02 |
| R3 | T | T | T | – | – | – | – | – | Chặn; 422 COPY_AVAILABLE | DT-RES-03 |
| R4 | T | T | F | F | – | – | – | – | Chặn; 422 NO_CIRCULATING_COPY | DT-RES-04/05 |
| R5 | T | T | F | T | T | – | – | – | Chặn; 422 READER_OVERDUE | DT-RES-06 |
| R6 | T | T | F | T | F | T | – | – | Chặn; 422 TITLE_ALREADY_BORROWED | DT-RES-07 |
| R7 | T | T | F | T | F | F | T | – | Chặn; 422 RESERVATION_DUPLICATE | DT-RES-08/09 |
| R8 | T | T | F | T | F | F | F | T | Chặn; 422 RESERVATION_LIMIT | DT-RES-10 |
| R9 | T | T | F | T | F | F | F | F | 201; tạo Pending, trả queuePosition FIFO | DT-RES-11/12/13 |

### Test case specification — Reservation

| TC | Fixture và thao tác | Expected |
|---|---|---|
| DT-RES-01 | Reader inactive gọi trực tiếp service với UUID hợp lệ | 422 READER_INACTIVE; không tạo hold. HTTP middleware có thể từ chối trước khi service chạy; test RBAC riêng. |
| DT-RES-02 | Active reader, title UUID không tồn tại/inactive | 404 BOOK_NOT_FOUND |
| DT-RES-03 | Title có 1 Available copy và reader không overdue | 422 COPY_AVAILABLE |
| DT-RES-04 | Active title không có copy nào | 422 NO_CIRCULATING_COPY |
| DT-RES-05 | Chỉ Damaged/Lost, không có copy lưu thông | 422 NO_CIRCULATING_COPY |
| DT-RES-06 | 0 Available, có Borrowed; reader có loan quá hạn 1ms | 422 READER_OVERDUE |
| DT-RES-07 | Reader đang mượn copy cùng title, chưa quá hạn | 422 TITLE_ALREADY_BORROWED |
| DT-RES-08 | Reader có Pending cùng title | 422 RESERVATION_DUPLICATE |
| DT-RES-09 | Reader có Ready cùng title | 422 RESERVATION_DUPLICATE |
| DT-RES-10 | Reader có 2 active holds cho hai title khác; target hết Available | 422 RESERVATION_LIMIT |
| DT-RES-11 | 0 active holds, 0 Available, có Borrowed, không overdue, không same title loan/hold | 201 Pending, queuePosition đúng |
| DT-RES-12 | 1 active hold khác title, các điều kiện còn lại hợp lệ | 201 Pending; tổng active = 2 |
| DT-RES-13 | Loan đến hạn đúng T0 (không overdue), target hợp lệ | 201 Pending |
| DT-RES-14 | Available > 0 đồng thời overdue | 422 COPY_AVAILABLE (R3 ưu tiên R5) |
| DT-RES-15 | Đã có 2 active holds và duplicate target | 422 RESERVATION_DUPLICATE (R7 ưu tiên R8) |

Mọi test bị chặn: không insert reservation, không thay đổi copy/loan. Thành công: không tạo Loan, không đổi copy thành Reserved ngay; phân bổ Ready khi Q3 allocateNextHold. Không có token hoặc role không phải Reader: test 401/403 riêng ngoài bảng nghiệp vụ. Không lấy readerId từ body. Q3 bỏ qua người không còn đủ điều kiện khi allocation, giữ Pending theo chính sách đang chờ BA/PM duyệt.

## Decision Table #3 — Renewal eligibility (F05, UC-09 theo backend V2)

`POST /api/loans/:id/renew`, body `{}`. Reader chính chủ hoặc Librarian được phép. BR-03: chỉ gia hạn một lần, không quá hạn, không có Pending reservation trên title. dueAt == T0 chưa quá hạn. Gia hạn từ dueAt cũ thêm 14 ngày (14 × 24h trong code), không tính từ now. Ready-only không phải Pending theo backend hiện hành.

| Rule | Loan tồn tại | Đúng quyền sở hữu/role | Chưa trả | Chưa gia hạn | dueAt ≥ T0 | Có Pending cùng title | Action / HTTP | TC |
|---|---|---|---|---|---|---|---|---|
| R1 | F | – | – | – | – | – | 404 LOAN_NOT_FOUND | DT-REN-01 |
| R2 | T | F | – | – | – | – | 403 FORBIDDEN | DT-REN-02 |
| R3 | T | T | F | – | – | – | 409 LOAN_ALREADY_RETURNED | DT-REN-03 |
| R4 | T | T | T | F | – | – | 422 RENEWAL_LIMIT_EXCEEDED | DT-REN-04 |
| R5 | T | T | T | T | F | – | 422 OVERDUE_RENEWAL_DENIED | DT-REN-05 |
| R6 | T | T | T | T | T | T | 422 PENDING_RESERVATION_EXISTS | DT-REN-06 |
| R7 | T | T | T | T | T | F | 200; dueAt + 14 ngày, renewedAt = T0, renewalsCount = 1 | DT-REN-07/08/09/10 |

### Test case specification — Renewal

| TC | Fixture và thao tác | Expected |
|---|---|---|
| DT-REN-01 | UUID loan không tồn tại | 404 LOAN_NOT_FOUND |
| DT-REN-02 | Reader A gửi UUID loan của Reader B | 403 FORBIDDEN |
| DT-REN-03 | returnedAt != null | 409 LOAN_ALREADY_RETURNED |
| DT-REN-04 | renewedAt != null, chưa trả | 422 RENEWAL_LIMIT_EXCEEDED |
| DT-REN-05 | dueAt = T0 - 1ms, chưa gia hạn/trả | 422 OVERDUE_RENEWAL_DENIED |
| DT-REN-06 | dueAt = T0 + 1 ngày, Pending reservation cùng title | 422 PENDING_RESERVATION_EXISTS |
| DT-REN-07 | Reader chính chủ, dueAt > T0, chưa gia hạn, không Pending | 200, dueAt cũ + 14 ngày |
| DT-REN-08 | Librarian hỗ trợ, dueAt == T0, không Pending | 200, dueAt = T0 + 14 ngày |
| DT-REN-09 | Chỉ có Ready hold, không Pending, các điều kiện còn lại hợp lệ | 200 theo guard hiện tại; xác nhận với BA/PM nếu SRS diễn giải rộng hơn |
| DT-REN-10 | Gia hạn thành công rồi gửi lại cùng loan | Lần đầu 200; lần sau 422 RENEWAL_LIMIT_EXCEEDED; chỉ cộng 14 ngày một lần |
| DT-REN-11 | Vừa đã gia hạn vừa quá hạn | 422 RENEWAL_LIMIT_EXCEEDED (R4 ưu tiên R5) |
| DT-REN-12 | Vừa quá hạn vừa có Pending | 422 OVERDUE_RENEWAL_DENIED (R5 ưu tiên R6) |

Thất bại: dueAt, renewedAt, copy status và reservation không đổi. Thành công: loan vẫn active, copy vẫn Borrowed. Thiếu JWT hoặc role Administrator: kiểm thử RBAC 401/403 riêng. Không thêm guard mới không được code/contract hỗ trợ.

## Coverage & execution status

- Reservation: 9/9 rule có TC, 15 TC specs. Renewal: 7/7 rule có TC, 12 TC specs. Tổng 16/16 rules mapped, 27 TC specs (coverage thiết kế, không phải tỷ lệ pass).
- Căn cứ test upstream: Q3 real-DB integration, V2 loans tests và V4 circulation-hold FIFO. Kết quả upstream không được tính là thực thi N3. Các TC mới cần Vinh/Quân review và chạy trên fixture độc lập.
- Các rule ưu tiên phản ánh implementation thực tế, không khẳng định SRS đã chốt mọi tình huống kết hợp. TC IDs cần hợp nhất vào master PA4 RTM.
