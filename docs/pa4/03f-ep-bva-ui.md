# PA4 §3.1 — EP/BVA UI cho Task A2-W2

## Phạm vi và căn cứ

Tài liệu này bao phủ SCR-01 Login và SCR-05 Catalog Search. Các giới hạn được lấy từ API contract W2 và implementation hiện tại; không áp dụng policy tạo tài khoản vào màn hình Login.

| Field | Nguồn giới hạn | Giới hạn kiểm thử |
| :--- | :--- | :--- |
| Username/email | auth.service.js | Sau trim: bắt buộc, tối đa 255 ký tự |
| Password | auth.service.js | Bắt buộc, tối đa 72 bytes UTF-8 |
| Keyword catalog | Q2 services/books.js | Rỗng được phép; tối đa 150 ký tự theo runtime |

## Equivalence Partitioning

| ID | Field | Class | Test data | Expected | Reference |
| :--- | :--- | :--- | :--- | :--- | :--- |
| EP-LOGIN-01 | Username/email | Hợp lệ, username tồn tại | reader1 | API login được gọi | AC-F01-01 |
| EP-LOGIN-02 | Username/email | Hợp lệ, email tồn tại | reader1@unilib.demo.invalid | API login được gọi | AC-F01-01 |
| EP-LOGIN-03 | Username/email | Rỗng sau trim | ba khoảng trắng | Field error, không gọi API | AC-F01-01 |
| EP-LOGIN-04 | Username/email | Vượt giới hạn | 256 ký tự | Lỗi an toàn, không tạo session | API F01 |
| EP-LOGIN-05 | Password | Hợp lệ | UniLibDemo!2026 | API login được gọi | AC-F01-01 |
| EP-LOGIN-06 | Password | Rỗng | chuỗi rỗng | Field error, không gọi API | AC-F01-01 |
| EP-LOGIN-07 | Password | Vượt 72 bytes UTF-8 | 73 ký tự ASCII | Không tạo session | API F01 |
| EP-CAT-01 | Keyword | Hợp lệ, rỗng | chuỗi rỗng | Request không có q | FR-F04 |
| EP-CAT-02 | Keyword | Hợp lệ, chữ/số/Unicode | clean, lập trình | Chỉ gửi keyword cuối sau debounce | FR-F04 |
| EP-CAT-03 | Keyword | Ký tự đặc biệt | C++, 100% | Request an toàn, không crash | FR-F04/NFR-08 |
| EP-CAT-04 | Keyword | Vượt giới hạn runtime | 151 ký tự | ErrorBanner theo response | Q2 runtime |

## Boundary Value Analysis

### Username/email

| ID | Boundary | Test data | Expected |
| :--- | :--- | :--- | :--- |
| BVA-LOGIN-01 | Minimum - 1 | Rỗng | Field validation |
| BVA-LOGIN-02 | Minimum | 1 ký tự | Gửi tới API; server quyết định |
| BVA-LOGIN-03 | Minimum + 1 | 2 ký tự | Gửi tới API |
| BVA-LOGIN-04 | Maximum - 1 | 254 ký tự | Không bị client cắt |
| BVA-LOGIN-05 | Maximum | 255 ký tự | Theo giới hạn backend |
| BVA-LOGIN-06 | Maximum + 1 | 256 ký tự | Validation error, không session |

### Password

| ID | Boundary | Test data | Expected |
| :--- | :--- | :--- | :--- |
| BVA-PASS-01 | Minimum - 1 | Rỗng | Field validation |
| BVA-PASS-02 | Minimum | 1 ký tự | Gửi; không áp policy tạo tài khoản |
| BVA-PASS-03 | Minimum + 1 | 2 ký tự | Gửi tới API |
| BVA-PASS-04 | Maximum - 1 | 71 bytes UTF-8 | Gửi tới API |
| BVA-PASS-05 | Maximum | 72 bytes UTF-8 | Gửi tới API |
| BVA-PASS-06 | Maximum + 1 | 73 bytes UTF-8 | Lỗi backend, không session |

### Keyword

| ID | Boundary | Test data | Expected |
| :--- | :--- | :--- | :--- |
| BVA-CAT-01 | Minimum | Rỗng | Catalog mặc định |
| BVA-CAT-02 | Minimum + 1 | 1 ký tự | Gửi sau debounce 300 ms |
| BVA-CAT-03 | Maximum - 1 | 149 ký tự | Request hợp lệ |
| BVA-CAT-04 | Maximum | 150 ký tự | Request hợp lệ |
| BVA-CAT-05 | Maximum + 1 | 151 ký tự | ErrorBanner |
| BVA-CAT-06 | Special character | C++, %, đ | Không crash; encode an toàn |

## Ghi chú thực thi

- Debounce, cancellation, URL restoration và stale-response protection được kiểm tra trong Catalog.test.jsx.
- Giới hạn keyword 150 ký tự là validation runtime của Q2; nếu frozen contract thay đổi, owner Q2 phải cập nhật tài liệu và test.
- Đây là thiết kế test case PA4, không phải bằng chứng live execution.
