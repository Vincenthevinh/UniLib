# W3-AD1 — Figma Audit — Reader

## 1. Thông tin audit

**PARTIAL · 20/12/2026 (ICT).** Đã mở 5/5 màn, kiểm tra 20/20 control PA3 và tiếp tục xác minh 7 dòng trước đó chưa kết luận. Có **17 sai lệch** được minh chứng. Điểm cần ưu tiên: catalog gắn nhãn **Inactive** cho sách đang hoạt động nhưng hết bản; SCR-09 gửi request với `titleId` thiếu nếu dữ liệu tiêu đề không đầy đủ; sau khi đặt chỗ, Reader thấy vị trí hàng đợi nhưng không thấy mã đặt chỗ. Không sửa UI trong D1 code freeze.

- PA5 · DOCS · Owner theo phân công: Vũ Thị Ánh (Reader, E2E UC-01/10); reviewer: Nguyên, **chưa review**. Kế hoạch D1 · T2 14/12, 2h; không phải thời lượng đo thực tế. Không có task tiền đề.
- Baseline: `main@1566ab8b0274d68f415d33fc09a4fe9a23eb0684`, worktree sạch trước audit. Bàn giao trên nhánh local `feature/W3-AD1-reader-audit`, cùng SHA.
- Windows, Node 24.18.0, npm 11.16.0, Vite 6.4.6, API Express/Prisma 6.19.3, PostgreSQL 16 **riêng**. Chạy bản Git archive của SHA trên loopback, không dùng mock API. Thông tin đăng nhập chỉ dùng trong temp.
- Nguồn: [screen specs](../pa3/06-ui-screen-specs.md), [PA2 inventory](../../pa/PA2/screen-inventory.md), [export gốc](../../pa/PA2/img), [contract W2](../api/contract-w2.md), [TC master](../pa4/04a-tc-list.md), [UI states](../pa4/03g-ui-states.md), [NFR/browser matrix](../pa4/02g-ui-nfr-approach.md), [severity](../pa4/02c-entry-exit-defects-schedule.md). [Figma UniLib](https://www.figma.com/design/VGG2HSwsJmU0uNHUAjmvdZ/UniLib) tìm được qua [phân công PA2](../pa2/00-contribution.md); không dùng URL placeholder của prototype.
- Nguồn triển khai: [router](../../frontend/src/routes/AppRouter.jsx), [AuthLayout](../../frontend/src/layouts/AuthLayout.jsx), [ReaderLayout](../../frontend/src/layouts/ReaderLayout.jsx), [shared controls](../../frontend/src/components), [tokens và styles](../../frontend/src/styles), [dashboard CSS](../../frontend/src/pages/reader/reader-dashboard.css), [seed](../../backend/prisma/seed.js), [E2E Reader](../../frontend/e2e/reader.spec.ts). Xem [handoff](../reports/W3/W3-AD1.md) để tái kiểm.

## 2. Phương pháp và giới hạn

1. Lấy control/validation/event từ PA3, trạng thái từ PA4, bố cục và nội dung từ PNG PA2. Có 11 PNG gốc trong thư mục; đọc được cả 11. Các PNG SCR cùng tên trong thư mục ảnh bàn giao cũ **không** được dùng làm ảnh runtime. PA2 SRS liên kết SCR-09 tới Figma node `40:15875`, nhưng mô tả đó là Book Details / Reserve action và ghi rõ chưa xác nhận dedicated modal; không dùng node này hoặc SCR-06 làm baseline hình dialog. Lượt mở lại Figma theo node không tải được nội dung (401); không tìm được export/ảnh thiết kế modal có nguồn xác nhận.
2. Dùng Playwright thực hiện login, search/filter/sort/page, detail, reserve, renew và cancel qua UI. API/DB thật, dùng seed ban đầu 30 title; sau đó thêm fixture tạm để kiểm copy status và thay đổi eligibility giữa lúc mở/submit. Lỗi mạng và trạng thái chờ dùng abort/delay request **không thay response bằng JSON mẫu**. Test component được ghi riêng, không thay ảnh. Text/đường dẫn khác theo seed, ví dụ tên Reader hoặc tên sách, không phải defect thiết kế.
3. Ảnh full-page bằng Edge 159.0.4402.72, DPR 1, viewport 1280×1080; riêng overview catalog 1280×1175. Ảnh dài hơn viewport khi có scroll. So export ở cùng tỷ lệ ngang 1280 px (1/2 chiều rộng raster), không coi tỷ lệ xuất là CSS DPR đã xác nhận. Số DOM dưới đây là CSS px làm tròn; không suy ra font/màu chính xác của Figma từ PNG.
4. Kiểm tra responsive bằng Edge 159.0.4402.72, Chrome 159.0.8154.108 và Firefox 159.0 tại 1024/1366/1440/1920 × 900. **60/60** tổ hợp màn/browser/width: scrollWidth = innerWidth và không thấy button/link header/input/select/th/modal được đo tràn ngang. Không thay cho kiểm overlap mọi pixel, Safari, Lighthouse hay toàn bộ NFR. Desktop PNG không quy định mobile breakpoint, hover, focus hoặc thời gian loading.
5. PASS/FAIL chỉ áp dụng cho assertion ghi trên dòng; BLOCKED khi thiếu/chồng chéo baseline, NOT VERIFIED khi chưa tái hiện được biến thể. N/A chỉ khi không áp dụng. Ảnh overview trên dòng hành vi xác định vị trí control, không chứng minh một chuỗi thao tác; kết quả thao tác ghi riêng bằng chữ.

## 3. Bản đồ màn hình và baseline

| SCR | Tên theo PA3 / route runtime | Component | PNG gốc / kích thước raster | Trạng thái ảnh | Kết quả |
|---|---|---|---|---|---|
| SCR-01 | Login · `/login` | [Login.jsx](../../frontend/src/pages/Login.jsx) | [SCR-01.png](../../pa/PA2/img/SCR-01.png) · 2560×2160 | Form trống, desktop | Đã kiểm; có sai lệch |
| SCR-05 | Catalog Search · `/reader/catalog` | [Catalog.jsx](../../frontend/src/pages/reader/Catalog.jsx) | [SCR-05.png](../../pa/PA2/img/SCR-05.png) · 2560×2350 | Danh mục có kết quả, trang 1 | Đã kiểm; có sai lệch |
| SCR-06 | Book Title Detail · `/reader/books/:bookId` | [BookDetail.jsx](../../frontend/src/pages/reader/BookDetail.jsx) | [SCR-06.png](../../pa/PA2/img/SCR-06.png) · 2560×2160 | Detail có bản sẵn có | Đã kiểm; có sai lệch |
| SCR-09 | Reserve Modal · `modal trên /reader/books/:bookId` | [ReserveModal.jsx](../../frontend/src/components/ReserveModal.jsx) | [SCR-09.png](../../pa/PA2/img/SCR-09.png) · 2560×2160 | Trùng Git blob với SCR-06; PA2 SRS chỉ liên kết node Book Details `40:15875`, chưa xác nhận dedicated modal | Runtime đã kiểm; visual BLOCKED |
| SCR-11 | Reader Dashboard · `/reader/dashboard` | [ReaderDashboard.jsx](../../frontend/src/pages/reader/ReaderDashboard.jsx) | [SCR-11.png](../../pa/PA2/img/SCR-11.png) · 2560×2160 | Tab khoản mượn; có eligible và ineligible | Đã kiểm; có sai lệch |

### Xung đột cần quyết định (không tính vào số defect)

| ID | Hai nguồn nói gì? | Cần chốt |
|---|---|---|
| C-01 | PA4 UI-05 quy định rõ disabled khi required fields invalid; PA3 chỉ nêu disabled khi submitting. | Đã giải quyết theo trạng thái đặc tả PA4: disabled là expected. Runtime nút vẫn enabled khi cả hai field rỗng; 01-A08 chuyển FAIL và ghi D01-04. |
| C-05a | PA3 yêu cầu 4 hướng sort; contract GET books chỉ hỗ trợ title A–Z và year mới nhất. Ảnh chỉ cho thấy lựa chọn hiện hành. | PM/BE/FE chốt contract hay sửa spec; **không có bằng chứng lỗi API**. |
| C-05b | PA3 quy định checkbox, PNG dùng All/Available Now; tìm theo onChange trong spec, PNG có thêm Search Catalog. | Chốt affordance; không bỏ auto-search chỉ để giống ảnh. |
| C-06a/b | PNG dùng Copy ID và không vẽ Reserve khi còn sách; PA3 ghi Barcode và disabled. PA3 liệt kê Inactive cho copy; [enum thực tế](../../backend/prisma/schema.prisma) chỉ có 5 giá trị. | Chốt label, ẩn/disable và domain copy status; đừng nhầm với nhãn “Inactive” sai trên **title card**. |
| C-09 | `pa/PA2/T05-PA2.docx` ghi [node Figma `40:15875`](https://www.figma.com/design/VGG2HSwsJmU0uNHUAjmvdZ/hehe--Copy-?node-id=40-15875) cho Book Details / Reserve action và nêu dedicated modal chưa được xác nhận. PNG PA2 SCR-06 và SCR-09 có cùng Git blob `a149596a7e4a016feda99f933d363d395f2a26e5`. | Vẫn cần Design cung cấp/định danh frame hoặc export modal chuẩn. Ảnh runtime chỉ chứng minh UI hiện hành; không dùng thay baseline. |

## 4. Checklist chi tiết

Các dòng ghi **PA3** là 20 control gốc; các dòng còn lại tách các vùng dùng chung, control Figma và biến thể PA4 để không cộng chúng vào mẫu số 20. Defect có thể xuất hiện ở nhiều dòng.

### 4.1 SCR-01 — Login

Xác thực và điều hướng theo role; chưa đăng nhập. TC-01/02/03/04/09; UI-01..05. Baseline: [SCR-01.png](../../pa/PA2/img/SCR-01.png). Ảnh thực tế: [01-overview](screens/W3-AD1/SCR-01-overview.png).

| Control ID | Control / trạng thái | Expected | Actual | Status | Evidence / vùng | Defect ID |
|---|---|---|---|---|---|---|
| 01-A01 (PA3) | Username or Email | Required; sửa ô xóa lỗi riêng; có icon và placeholder “Enter your username or email”. | Nhãn có dấu *, input trống không icon/placeholder; lỗi required xuất hiện khi submit trống rồi xóa khi nhập. | FAIL | [01-overview](screens/W3-AD1/SCR-01-overview.png) | D01-02 |
| 01-A02 (PA3) | Password | Required, che mặc định; placeholder “Enter your password” và icon đầu ô. | Input password có nhãn và lỗi riêng; không có placeholder/icon. | FAIL | [01-overview](screens/W3-AD1/SCR-01-overview.png) | D01-02 |
| 01-A03 (PA3) | Show / Hide Password | Đổi password ↔ text; Figma đặt biểu tượng mắt bên phải trong ô. | Nút chữ “Show password” nằm dưới input; click đổi sang text rồi Hide đổi lại. | FAIL | [01-overview](screens/W3-AD1/SCR-01-overview.png) | D01-02 |
| 01-A04 (PA3) | Sign In | Submit một lần; disabled khi chờ; CTA kéo ngang theo form. | Đăng nhập được. Nút chỉ rộng 80 px bên trái, trong khi input rộng 1280 px. | FAIL | [01-overview](screens/W3-AD1/SCR-01-overview.png) | D01-02 |
| 01-A05 | Header, logo, hero, heading và footer | Logo sách + UniLib trên ảnh trái; khẩu hiệu, credit; phải có Welcome to UniLib, subtitle, secure-access và footer. | Topbar chữ UniLib và ba link Shell; heading “SCR-01 · UniLib Sign In”. Không có cột ảnh, slogan, credit, icon, secure-access hay footer thiết kế. | FAIL | [01-overview](screens/W3-AD1/SCR-01-overview.png) | D01-01 |
| 01-A06 | Remember me / Forgot password? / Google / Create an account | Bốn affordance phụ; divider “OR CONTINUE WITH”. PA3 chỉ đặc tả local sign-in. | Không có cả bốn và divider. Gap về hiển thị, không suy ra phải triển khai OAuth hoặc đăng ký. | FAIL | [01-overview](screens/W3-AD1/SCR-01-overview.png) | D01-03 |
| 01-A07 | UI-01/02/03: loading, error, success | Busy; lỗi chung hoặc inactive; redirect đúng role. | Busy=true, nút disabled khi trì hoãn login; sai mật khẩu báo lỗi chung; reader7 báo deactivated. Reader → catalog, librarian → borrow, admin → users. | PASS | [01-overview](screens/W3-AD1/SCR-01-overview.png) | — |
| 01-A08 | UI-04/05: empty, validation, disabled | PA4 UI-05 yêu cầu disabled khi required fields invalid; UI-04 yêu cầu thông báo validation dễ hiểu. | Cả hai field rỗng: Sign In vẫn enabled; click không điều hướng và hiện hai lỗi required. Nút không có disabled state/reason theo UI-05. | FAIL | [01-overview](screens/W3-AD1/SCR-01-overview.png) | D01-04 |

### 4.2 SCR-05 — Catalog Search

Tìm và chọn đầu sách; session Reader. TC-19..22; UI-21..25. Baseline: [SCR-05.png](../../pa/PA2/img/SCR-05.png). Ảnh thực tế: [05-overview](screens/W3-AD1/SCR-05-overview.png).

| Control ID | Control / trạng thái | Expected | Actual | Status | Evidence / vùng | Defect ID |
|---|---|---|---|---|---|---|
| 05-A01 (PA3) | Search Input | Tìm title, author, category, ISBN; reset page 1 khi gõ. | Database Systems, Academic Editors, Algorithms và ISBN seed đều trả kết quả; URL q và trang đầu cập nhật. Không cần Enter. | PASS | [05-overview](screens/W3-AD1/SCR-05-overview.png) | — |
| 05-A02 (PA3) | Category | Select, mặc định All Categories; chọn giá trị thì lọc/reset trang. | Lọc Algorithms được 6 kết quả trên seed gốc. Mặc định thấy “Select an option” chứ không phải All Categories; DOM có hai option value rỗng. | FAIL | [05-overview](screens/W3-AD1/SCR-05-overview.png) | D05-01 |
| 05-A03 (PA3) | Available now | PA3 checkbox; giới hạn available > 0, reset trang. | Checkbox đổi URL thành available=true; reset về trang 1. Khác kiểu pill trong Figma: C-05b, không kết luận checkbox sai. | PASS | [05-overview](screens/W3-AD1/SCR-05-overview.png) | — |
| 05-A04 (PA3) | Sort by | PA3: title/year × asc/desc. Contract W2 chỉ title A–Z và year newest. | DOM chỉ có Title (A–Z), Year (Newest) và placeholder; chọn Year đổi thứ tự và reset trang. C-05a: chưa thể nghiệm thu cả bốn hướng. | BLOCKED | [05-sort-year](screens/W3-AD1/SCR-05-sort-year.png) | — |
| 05-A05 (PA3) | Pagination | 10/trang, hiển thị range và chuyển trang. | Seed 30: 10 card đầu, Previous disabled; Next → 11–20 (page=2). Hình thức số trang xem dòng navigation dưới. | PASS | [05-overview](screens/W3-AD1/SCR-05-overview.png) | — |
| 05-A06 | Hero, search icon/placeholder, Search Catalog, Clear Filters | UNIVERSITY COLLECTION, Discover Your Next Book, mô tả; search có CTA, filter có reset. | Chỉ heading SCR-05 · Catalog Search & Browse; search label phía trên, không placeholder/icon, không CTA/reset. Auto-search vẫn hoạt động. | FAIL | [05-overview](screens/W3-AD1/SCR-05-overview.png) | D05-02 |
| 05-A07 | Bố cục bộ lọc và kết quả | Bộ lọc ngang, result count/sort bên phải; lưới bốn cột, ảnh bìa và View Details dạng nút. | Controls xếp dọc; article rộng 1178 px mỗi hàng, không bìa, View details là text link; metadata title/author/category/year/ISBN có. | FAIL | [05-overview](screens/W3-AD1/SCR-05-overview.png) | D05-02 |
| 05-A08 | Badge số lượng và tồn kho | Out of Stock khi không còn copy; số available và tổng copy ở chân card. | Database Systems vẫn mở được và có 0/3 available trên detail nhưng card ghi “Inactive”; card khác ghi “Available” mà không có số lượng. | FAIL | [05-no-stock](screens/W3-AD1/SCR-05-no-stock.png) | D05-03 |
| 05-A09 | Điều hướng trang dạng số | Hình có Previous, nút số trang, Next, range bên trái. | Có range/Page x of y và Previous/Next, không có nút tới thẳng số trang. | FAIL | [05-overview](screens/W3-AD1/SCR-05-overview.png) | D05-04 |
| 05-A10 | Shared header/nav/account/footer | Icon sách, Catalog/My Dashboard, active underline, initials/tên + Reader + chevron. | Có brand, hai link và active state; account hiển thị R, Reader, Library account và Sign out thay vì tên/chevron. Footer Reader portal là phần bổ sung, không phải lỗi riêng. | FAIL | [05-overview](screens/W3-AD1/SCR-05-overview.png) | D05-05 |
| 05-A11 | UI-21/24/25: loading/success/disabled | Skeleton, URL phản ánh filter, không thao tác phân trang trên kết quả cũ. | Trì hoãn GET thật: có aria-busy/skeleton; lúc request chờ không còn card hay Next. Đổi truy vấn khi request cũ chưa xong không ghi đè kết quả mới. | PASS | [05-overview](screens/W3-AD1/SCR-05-overview.png) | — |
| 05-A12 | UI-22/23: empty/error | Không kết quả có hướng dẫn; lỗi có retry bằng nút. | No matching titles found + hướng dẫn đổi từ khóa/filter; ngắt GET thật có nút Thử lại, bỏ chặn rồi click trả lại danh sách. | PASS | [05-overview](screens/W3-AD1/SCR-05-overview.png) | — |
| 05-A13 | All / Available Now | Figma có hai pill, PA3 yêu cầu checkbox. | Cùng bộ lọc boolean nhưng hai cách trình bày (C-05b). Cần quyết định của Design. | BLOCKED | [05-overview](screens/W3-AD1/SCR-05-overview.png) | — |

### 4.3 SCR-06 — Book Title Detail

Xem metadata, tồn và vị trí bản sao; Reader + ID đầu sách. TC-14/30/31; UI-26..30. Baseline: [SCR-06.png](../../pa/PA2/img/SCR-06.png). Ảnh thực tế: [06-overview](screens/W3-AD1/SCR-06-overview.png).

| Control ID | Control / trạng thái | Expected | Actual | Status | Evidence / vùng | Defect ID |
|---|---|---|---|---|---|---|
| 06-A01 (PA3) | Copy Summary | Hiện Total, Available, Borrowed, Reserved từ dữ liệu title. | Database Systems hiển thị 3/0/3/0; Advanced Programming hiển thị 2/2/0/0; đối chiếu được với rows. Hình thức bốn thẻ kiểm riêng. | PASS | [06-zero](screens/W3-AD1/SCR-06-zero.png) | — |
| 06-A02 (PA3) | Reserve | Cho phép khi available=0, không overdue, không quá giới hạn, không trùng; mở SCR-09. | 0/3 → mở modal; 2/2 disabled với BR-05. Reader overdue bị BR-04; có hai hold thì disabled BR-06; sau tạo hold nút báo trùng. | PASS | [06-zero](screens/W3-AD1/SCR-06-zero.png) | — |
| 06-A03 (PA3) | Copies Table | Barcode, Shelf Location, status có text đi với badge. | Các cột BARCODE / SHELF LOCATION / STATUS, fixture DB tạm hiển thị Available, Borrowed, Reserved, Damaged, Lost. Inactive tách riêng C-06b. | PASS | [06-copy-states](screens/W3-AD1/SCR-06-copy-states.png) | — |
| 06-A04 | Metadata, bìa, breadcrumb, availability banner | Catalog / Book Details; ảnh bìa, chip category, title, author, ISBN, publisher, year và khối “Visit the library to borrow” cho sách có sẵn. | Back to Catalog, title tiền tố SCR-06, các dòng văn bản; không bìa/chip/publisher hay hướng dẫn đến thư viện; chỉ giải thích BR-05. | FAIL | [06-overview](screens/W3-AD1/SCR-06-overview.png) | D06-01 |
| 06-A05 | Thẻ thống kê và tiêu đề bảng | Bốn card có icon/nhãn; Copy Availability kèm mô tả bảng. | Bốn cặp nhãn/số nối sát trên một dòng cao 24 px; “Copies & Shelf Locations”, không mô tả phụ. | FAIL | [06-overview](screens/W3-AD1/SCR-06-overview.png) | D06-02 |
| 06-A06 | UI-26/28/29: loading/error/success | SkeletonDetail + aria-busy; lỗi retry, thành công hiển thị metadata/copies. | Delay GET cho thấy skeleton và aria-busy; ngắt mạng rồi Thử lại trả bảng thật. | PASS | [06-overview](screens/W3-AD1/SCR-06-overview.png) | — |
| 06-A07 | UI-27: empty khi không tìm thấy | Not-found empty state, không có Reserve. | URL UUID không tồn tại → alert “Không thể tải dữ liệu”, nút Thử lại dù record không có; không có Reserve. | FAIL | [06-not-found](screens/W3-AD1/SCR-06-not-found.png) | D06-03 |
| 06-A08 | UI-30 và điều kiện dữ liệu chưa biết | Có lý do disabled cho available > 0, BR-04/06 và khi không biết availability. | Thêm fixture UI với `availableCopies: null`; nút Reserve disabled, lý do “Availability is not confirmed yet” hiển thị/được đọc như accessible description; click không mở modal hay gọi create. | PASS | [06-overview](screens/W3-AD1/SCR-06-overview.png) · fixture result: [handoff](../reports/W3/W3-AD1.md) §4.2 | — |
| 06-A09 | Biến thể Inactive / Copy ID / Reserve khi có sẵn | PA3 liệt kê Inactive, Barcode, Reserve disabled. PA2 dùng COPY ID và không vẽ Reserve ở trạng thái này. | Prisma từ chối Inactive (C-06b); UI ghi Barcode và có nút disabled (C-06a). Không coi mâu thuẫn là lỗi FE. | BLOCKED | [06-copy-states](screens/W3-AD1/SCR-06-copy-states.png) | — |
| 06-A10 | Reader shell | Brand và điều hướng như catalog, link quay lại danh mục. | Cùng ReaderLayout; Back to Catalog hiển thị, UA/account giống SCR-05; gap dùng chung chỉ đếm ở 05-05. | PASS | [06-overview](screens/W3-AD1/SCR-06-overview.png) | — |

### 4.4 SCR-09 — Reserve Modal

Xếp hàng khi không còn bản sẵn có; Reader đủ điều kiện + Reserve trên detail. TC-30/31/32; UI-41..45. Không có route riêng. Baseline: [SCR-09.png](../../pa/PA2/img/SCR-09.png). Ảnh thực tế: [09-overview](screens/W3-AD1/SCR-09-overview.png).

| Control ID | Control / trạng thái | Expected | Actual | Status | Evidence / vùng | Defect ID |
|---|---|---|---|---|---|---|
| 09-A01 (PA3) | Reservation Details | Title, estimated location, 72-hour hold từ lúc được thông báo; lỗi BR giữ modal mở. | Database Systems / S-01 / quy tắc 72 giờ hiển thị. API thật trả COPY_AVAILABLE, READER_OVERDUE và RESERVATION_LIMIT: có alert trong dialog, Cancel vẫn dùng được. | PASS | [09-overview](screens/W3-AD1/SCR-09-overview.png) | — |
| 09-A02 (PA3) | Confirm Reservation | Submit một lần, disabled khi chờ hoặc bị ràng buộc; thành công đóng và cập nhật dashboard. | Confirming… disabled lúc POST; thành công đóng, dashboard có Pending #3. Rule đã biết chặn từ SCR-06; rule thay đổi sau khi mở được server từ chối. | PASS | [09-overview](screens/W3-AD1/SCR-09-overview.png) | — |
| 09-A03 (PA3) | Cancel | Đóng không tạo reservation; disabled khi đang gửi. | Cancel đóng, có thể mở lại cùng title trước khi tạo; khi trì hoãn POST nút disabled. | PASS | [09-overview](screens/W3-AD1/SCR-09-overview.png) | — |
| 09-A04 | Close + focus + Escape (UI-41/45) | Không thoát khi đang gửi; điều hướng bằng bàn phím trong modal. | Close, Cancel, Confirming… đều disabled lúc pending. Tab đi qua Cancel → Confirm Reservation → Close → Cancel; Escape đóng ở trạng thái idle. | PASS | [09-overview](screens/W3-AD1/SCR-09-overview.png) | — |
| 09-A05 | UI-43: error/recovery | Giữ dialog mở và giải thích lỗi mạng/BR, retry an toàn. | Ngắt POST thực: NETWORK_ERROR trong dialog. Bỏ chặn, confirm lại thành công; ba mã BR xác minh riêng trên DB tạm. | PASS | [09-overview](screens/W3-AD1/SCR-09-overview.png) | — |
| 09-A06 | UI-44: xác nhận thành công | PA4 yêu cầu actual reservation ID và queue position; refetch detail. | Banner “Reservation created for … (Queue position #3).” Có vị trí, không có reservation ID; Reserve chuyển sang bị chặn vì trùng. | FAIL | [09-success](screens/W3-AD1/SCR-09-success.png) | D09-01 |
| 09-A07 | UI-42: thiếu dữ liệu title | Safe placeholder/validation; không gửi yêu cầu khi dữ liệu tiêu đề chưa đầy đủ. | Fixture component với title nhưng thiếu cả `id` và `titleId` vẫn cho Confirm hoạt động; click gọi `api.reservations.create(undefined)`. Đây là fixture cô lập, không gửi request vào backend. | FAIL | [09-incomplete-title-fixture](screens/W3-AD1/SCR-09-incomplete-title-fixture.png) · call assertion: [handoff](../reports/W3/W3-AD1.md) §4.2 | D09-02 |
| 09-A08 | Bố cục/kích thước/lớp phủ theo Figma | Cần frame dialog mở. | PNG chỉ thấy detail có copy Available; cùng Git blob với SCR-06 (C-09). Có ảnh runtime, không thể chấm pixel modal. | BLOCKED | [09-overview](screens/W3-AD1/SCR-09-overview.png) | — |

### 4.5 SCR-11 — Reader Dashboard

Theo dõi khoản mượn/đặt, gia hạn và hủy; Reader đang đăng nhập. TC-28/29/32/33/35/36; UI-51..55. Baseline: [SCR-11.png](../../pa/PA2/img/SCR-11.png). Ảnh thực tế: [11-overview](screens/W3-AD1/SCR-11-overview.png).

| Control ID | Control / trạng thái | Expected | Actual | Status | Evidence / vùng | Defect ID |
|---|---|---|---|---|---|---|
| 11-A01 (PA3) | Overdue & Restriction Banner | Có overdue/BR-04 thì cảnh báo bằng chữ, chặn mượn/đặt. | Demo Reader 1 thấy “Overdue Warning: New borrowing and reservations are blocked … (BR-04).” Không xuất hiện ở Reader 4 không overdue. | PASS | [11-overdue](screens/W3-AD1/SCR-11-overdue.png) | — |
| 11-A02 (PA3) | Loans Table | Title/due date/daysRemaining/status chữ đi với màu. | Reader 4: Clean Code, 1/1/2027, 12, Active; Reader 1 có Overdue kèm ngày âm. | PASS | [11-overview](screens/W3-AD1/SCR-11-overview.png) | — |
| 11-A03 (PA3) | Renew | Eligible cập nhật hạn và số ngày; disabled nếu overdue, đã renew hoặc có hàng đợi, kèm lý do. | Reader 4: hạn 1/1 → 1/15/2027, 12 → 26 ngày; lần kế bị chặn. Reader 1 thấy lý do quá hạn và “Another Reader is waiting”. | PASS | [11-overdue](screens/W3-AD1/SCR-11-overdue.png) | — |
| 11-A04 (PA3) | Reservations Table | Title, queue position, status có chữ, action Cancel cho active. | Tab My Reservations: Database Systems, #3, Pending, Cancel (Reader 6). | PASS | [11-reservations](screens/W3-AD1/SCR-11-reservations.png) | — |
| 11-A05 (PA3) | Cancel Reservation | Hủy active reservation, chặn gửi lặp khi pending, refresh. | Dialog Keep reservation/Confirm cancellation; lúc request chờ nút xác nhận disabled. Sau hủy: No reservations found. | PASS | [11-reservations](screens/W3-AD1/SCR-11-reservations.png) | — |
| 11-A06 | Heading, subtitle và bốn stat cards | MY LIBRARY, Hello…, mô tả; Active Loans/Reservations, Overdue Books, Books Due Soon; icon, slot/within-3-days phụ. | Có greeting và bốn giá trị đúng loại; thiếu eyebrow, mô tả, icon và chú thích trên thẻ; nhãn cuối là Due Within 3 Days. | FAIL | [11-overview](screens/W3-AD1/SCR-11-overview.png) | D11-01 |
| 11-A07 | Hai activity tabs | Tab đang chọn có gạch dưới, số lượng trong badge. | Hai button solid/outline có số trong ngoặc. Chuyển bảng được, nhưng không có underline/count badge. | FAIL | [11-overview](screens/W3-AD1/SCR-11-overview.png) | D11-02 |
| 11-A08 | Hàng sách và Renewal/Action | Bìa nhỏ cạnh title/author; remaining-days bar; Eligibility, lý do nếu bị chặn, action có icon. | Không có cover, progress bar, badge Eligibility hay icon Renew; days là số, Status là Active/Overdue. Renew/reason vẫn có. | FAIL | [11-overview](screens/W3-AD1/SCR-11-overview.png) | D11-03 |
| 11-A09 | UI-51/52/53: loading/empty/error | Skeleton; phân biệt rỗng loans/reservations; lỗi có retry. | Có aria-busy/skeleton khi trì hoãn dashboard; Reader 6 không loan, sau hủy không reservation; ngắt GET rồi Thử lại trả dashboard. | PASS | [11-overview](screens/W3-AD1/SCR-11-overview.png) | — |
| 11-A10 | UI-54/55: success/disabled | Feedback mutation, disabled và lý do cho thao tác không hợp lệ. | Renewed loan…, trạng thái đã gia hạn; cancel đóng dialog và refresh; các lý do đọc được bằng chữ. Không suy từ màu badge. | PASS | [11-overview](screens/W3-AD1/SCR-11-overview.png) | — |
| 11-A11 | Shared navigation | My Dashboard active; có thể trở lại Catalog hoặc Sign out. | My Dashboard dẫn đến bảng, Sign out về /login; account khác ảnh như 05-05, không ghi lỗi lặp. | PASS | [11-overview](screens/W3-AD1/SCR-11-overview.png) | — |

### Số đo đại diện để tái kiểm

| Màn / vùng | Runtime: x, y; width × height | Style tính được / đối chiếu raster |
|---|---|---|
| 01 · Username | 0,220; 1280×35 | 14px/400; chữ RGB(15,23,42), nền trắng, border 1px RGB(203,213,225), radius 8, padding 8×12, margin 0. Trên PNG thu về rộng 1280, field **ước lượng** ~420 px, bắt đầu khoảng x=718, thuộc cột phải. |
| 01 · Sign In | 0,350; 80×35 | 14px/600; nền RGB(37,99,235), chữ trắng, radius 8, padding 8×16, căn giữa. Figma kéo theo toàn bề ngang field; không phải chỉ khác màu. |
| 05 · Search / Category / Sort | 51,255; 1178×35 / 51,315; 1178×37 / 51,401; 1178×37 | Search và Category 14px/400, cùng border/padding với ô Login. Article đầu x=51 y=458 rộng 1178; article kế y=719 cũng x=51. PNG có bốn card cùng hàng. |
| 06 · Heading / counters / Reserve | 51,185; 1178×48 / 51,334; 1178×24 / 51,358; 89×35 | Heading 32px/700, margin dọc 21.44px; metrics gộp một dòng liền với nút, khác bốn thẻ tách khoảng trắng trong PNG. |
| 09 · Dialog / Cancel / Confirm | 380,391; 520×298 / 610,630; 81×35 / 703,630; 173×35 | Hai nút 14px/600, radius 8; Confirm nền RGB(37,99,235). Chỉ là giá trị runtime, **không có số Figma đối chứng**. |
| 11 · Heading / Renew | 51,161; 1178×48 / 1068,457; 80×35 | Heading 32px/700; Renew 14px/600, padding 8×16. Thấy button chuyển tab thay underline; không quy lỗi cho độ dài title/date khác seed. |

## 5. Danh sách sai lệch

Dùng S1 Critical, S2 High, S3 Medium, S4 Low theo PA4. “Open” là phát hiện của audit, không phải issue GitHub đã mở. Cột vùng liên kết trực tiếp tới trạng thái runtime; expected/actual chi tiết tra theo Control ID ở §4.

| Defect ID | Screen / vùng | Expected → Actual | Severity | Ảnh | Ảnh hưởng | Proposed fix | Trạng thái |
|---|---|---|---|---|---|---|---|
| D01-01 | SCR-01 · 01-A05 | Logo sách + UniLib trên ảnh trái; khẩu hiệu, credit; phải có Welcome to UniLib, subtitle, secure-access và footer. → Topbar chữ UniLib và ba link Shell; heading “SCR-01 · UniLib Sign In”. Không có cột ảnh, slogan, credit, icon, secure-access hay footer thiết kế. | S4 | [01-overview](screens/W3-AD1/SCR-01-overview.png) | Định hướng đăng nhập khác: thiếu toàn bộ vùng giới thiệu. | RF-L1 | Open |
| D01-02 | SCR-01 · 01-A01,01-A02,01-A03,01-A04 | Required; sửa ô xóa lỗi riêng; có icon và placeholder “Enter your username or email”. → Nhãn có dấu *, input trống không icon/placeholder; lỗi required xuất hiện khi submit trống rồi xóa khi nhập. | S3 | [01-overview](screens/W3-AD1/SCR-01-overview.png) | Mất gợi ý nhập; người dùng tìm nút hiện mật khẩu ở vị trí khác. | RF-L1 | Open |
| D01-03 | SCR-01 · 01-A06 | Bốn affordance phụ; divider “OR CONTINUE WITH”. PA3 chỉ đặc tả local sign-in. → Không có cả bốn và divider. Gap về hiển thị, không suy ra phải triển khai OAuth hoặc đăng ký. | S3 | [01-overview](screens/W3-AD1/SCR-01-overview.png) | Không tìm được các lối vào phụ minh họa; chưa có hợp đồng cho các luồng này. | RF-L2 | Open |
| D01-04 | SCR-01 · 01-A08 | UI-05: disabled khi required fields invalid, có accessible reason/state. → Submit enabled khi username và password đều rỗng; chỉ sau click mới báo required cho cả hai. | S3 | [01-overview](screens/W3-AD1/SCR-01-overview.png) | Người dùng có thể submit form chắc chắn chưa hợp lệ; không nhận disabled state/reason theo PA4. | RF-L1 | Open |
| D05-01 | SCR-05 · 05-A02 | Select, mặc định All Categories; chọn giá trị thì lọc/reset trang. → Lọc Algorithms được 6 kết quả trên seed gốc. Mặc định thấy “Select an option” chứ không phải All Categories; DOM có hai option value rỗng. | S3 | [05-overview](screens/W3-AD1/SCR-05-overview.png) | Không biết đang xem tất cả hay chưa chọn thể loại. | RF-C1 | Open |
| D05-02 | SCR-05 · 05-A06,05-A07 | UNIVERSITY COLLECTION, Discover Your Next Book, mô tả; search có CTA, filter có reset. → Chỉ heading SCR-05 · Catalog Search & Browse; search label phía trên, không placeholder/icon, không CTA/reset. Auto-search vẫn hoạt động. | S3 | [05-overview](screens/W3-AD1/SCR-05-overview.png) | Mất reset trực tiếp và hình thức duyệt nhiều bìa cùng lúc; phải cuộn qua danh sách dài. | RF-C1 | Open |
| D05-03 | SCR-05 · 05-A08 | Out of Stock khi không còn copy; số available và tổng copy ở chân card. → Database Systems vẫn mở được và có 0/3 available trên detail nhưng card ghi “Inactive”; card khác ghi “Available” mà không có số lượng. | S3 | [05-no-stock](screens/W3-AD1/SCR-05-no-stock.png) | “Inactive” dễ bị hiểu là đầu sách đã bị vô hiệu hóa, dù vẫn đặt được. | RF-C1 | Open |
| D05-04 | SCR-05 · 05-A09 | Hình có Previous, nút số trang, Next, range bên trái. → Có range/Page x of y và Previous/Next, không có nút tới thẳng số trang. | S4 | [05-overview](screens/W3-AD1/SCR-05-overview.png) | Đến trang xa cần nhiều lần bấm hơn; vẫn chuyển trang được. | RF-C1 | Open |
| D05-05 | SCR-05 · 05-A10 | Icon sách, Catalog/My Dashboard, active underline, initials/tên + Reader + chevron. → Có brand, hai link và active state; account hiển thị R, Reader, Library account và Sign out thay vì tên/chevron. Footer Reader portal là phần bổ sung, không phải lỗi riêng. | S4 | [05-overview](screens/W3-AD1/SCR-05-overview.png) | Không nhận biết tài khoản hiện tại từ phần header; sign-out vẫn hoạt động. | RF-SH1 | Open |
| D06-01 | SCR-06 · 06-A04 | Catalog / Book Details; ảnh bìa, chip category, title, author, ISBN, publisher, year và khối “Visit the library to borrow” cho sách có sẵn. → Back to Catalog, title tiền tố SCR-06, các dòng văn bản; không bìa/chip/publisher hay hướng dẫn đến thư viện; chỉ giải thích BR-05. | S3 | [06-overview](screens/W3-AD1/SCR-06-overview.png) | Thiếu publisher và chỉ dẫn đi mượn tại thư viện khi có bản rảnh. | RF-B1 | Open |
| D06-02 | SCR-06 · 06-A05 | Bốn card có icon/nhãn; Copy Availability kèm mô tả bảng. → Bốn cặp nhãn/số nối sát trên một dòng cao 24 px; “Copies & Shelf Locations”, không mô tả phụ. | S4 | [06-overview](screens/W3-AD1/SCR-06-overview.png) | Khó đọc nhanh ranh giới giữa bốn chỉ số. | RF-B1 | Open |
| D06-03 | SCR-06 · 06-A07 | Not-found empty state, không có Reserve. → URL UUID không tồn tại → alert “Không thể tải dữ liệu”, nút Thử lại dù record không có; không có Reserve. | S3 | [06-not-found](screens/W3-AD1/SCR-06-not-found.png) | Gợi ý thử lại cho một ID không tồn tại thay vì chỉ dẫn quay về catalog. | RF-B1 | Open |
| D09-01 | SCR-09 · 09-A06 | PA4 yêu cầu actual reservation ID và queue position; refetch detail. → Banner “Reservation created for … (Queue position #3).” Có vị trí, không có reservation ID; Reserve chuyển sang bị chặn vì trùng. | S3 | [09-success](screens/W3-AD1/SCR-09-success.png) | Bạn đọc không có mã giao dịch để đối chiếu sau khi xác nhận. | RF-R1 | Open |
| D09-02 | SCR-09 · 09-A07 | UI-42: incomplete title data phải có safe placeholder/validation và không gửi request không hợp lệ. → Confirm vẫn hoạt động khi title thiếu ID; component gọi create với `undefined`. | S3 | [09-incomplete-title-fixture](screens/W3-AD1/SCR-09-incomplete-title-fixture.png) | Fixture chứng minh component có thể phát lệnh đặt chỗ không gắn title ID; backend không được gọi trong kiểm tra này. | RF-R1 | Open |
| D11-01 | SCR-11 · 11-A06 | MY LIBRARY, Hello…, mô tả; Active Loans/Reservations, Overdue Books, Books Due Soon; icon, slot/within-3-days phụ. → Có greeting và bốn giá trị đúng loại; thiếu eyebrow, mô tả, icon và chú thích trên thẻ; nhãn cuối là Due Within 3 Days. | S4 | [11-overview](screens/W3-AD1/SCR-11-overview.png) | Giảm thông tin phụ về số slot còn lại và số sách sắp hạn. | RF-D1 | Open |
| D11-02 | SCR-11 · 11-A07 | Tab đang chọn có gạch dưới, số lượng trong badge. → Hai button solid/outline có số trong ngoặc. Chuyển bảng được, nhưng không có underline/count badge. | S4 | [11-overview](screens/W3-AD1/SCR-11-overview.png) | Kiểu điều hướng khác thiết kế dù đổi tab vẫn được. | RF-D1 | Open |
| D11-03 | SCR-11 · 11-A08 | Bìa nhỏ cạnh title/author; remaining-days bar; Eligibility, lý do nếu bị chặn, action có icon. → Không có cover, progress bar, badge Eligibility hay icon Renew; days là số, Status là Active/Overdue. Renew/reason vẫn có. | S3 | [11-overview](screens/W3-AD1/SCR-11-overview.png) | Khó quét nhanh khoản mượn sắp hạn và khả năng gia hạn. | RF-D1 | Open |

## 6. Task sửa đề xuất

**Proposed Fix Tasks**, chưa phân công. Đã đối chiếu báo cáo W2 A4/A5, handoff W3 và tài liệu phân công trong checkout; A4/A5 đã nêu khác biệt dashboard nhưng không có mã fix Reader chính thức trong các nguồn đó. Nếu board đã có task tương ứng, gắn các ID dưới đây vào task đang có. Mọi thay đổi implementation đều **sau freeze**.

| Task | Sai lệch | Priority | Phạm vi / component | AC của task sửa |
|---|---|---|---|---|
| RF-L1 | D01-01, D01-02, D01-04 | P2 | Login, AuthLayout, Input/Button | Dựng lại phân vùng ảnh/form, heading/footer; hai placeholder và icon đúng, mắt ở cuối ô, CTA cùng bề ngang form; nút disabled/accessible khi required fields invalid và khi submitting; giữ role redirect, validation và keyboard toggle. So lại ảnh default cùng tỷ lệ. |
| RF-L2 | D01-03 | P2 | Login; Design/PM quyết định trước | Chốt riêng Remember me, Forgot password, Google, Create an account. Mỗi mục phải có flow được duyệt hoặc baseline mới ghi rõ đã loại; không thêm nút chết/nhà cung cấp đăng nhập chỉ vì hình vẽ. |
| RF-C1 | D05-01, D05-02, D05-03, D05-04 | P1 | Catalog, Select, Badge, Pagination | Chỉ một lựa chọn mặc định All Categories; search/header/filter/card/range và nút số trang theo thiết kế đã chốt. Với 0/3, hiện Out of Stock và 0 of 3, không ghi Inactive; >0 hiển thị đúng số. Clear Filters về page 1; giữ query, keyboard và 10/trang. |
| RF-SH1 | D05-05 | P2 | ReaderLayout; xác nhận menu với Design | Avatar và tên lấy từ session Reader; giữ Catalog, My Dashboard, active state và logout bằng bàn phím. Chốt cách bố trí chevron/menu, không hardcode người trong Figma. |
| RF-B1 | D06-01, D06-02, D06-03 | P1 | BookDetail, EmptyState, Badge/Table | Tách bốn card có icon và caption; phục hồi metadata và hướng dẫn mượn với Available > 0. ID không tồn tại hiển thị not-found + đường về Catalog; sự cố mạng vẫn Retry. Không bật Reserve trái BR. |
| RF-R1 | D09-01, D09-02 | P1 | ReserveModal → BookDetail | Không mở/confirm nếu `titleId` không có; không gọi create với undefined. Sau một POST hợp lệ hiển thị ID và queuePosition thật, refresh dashboard; không tạo thêm POST để lấy ID. Lỗi BR giữ modal mở, nút chờ vẫn disabled. Xác nhận frame modal trước nghiệm thu hình thức. |
| RF-D1 | D11-01, D11-02, D11-03 | P2 | ReaderDashboard, reader-dashboard.css | Bổ sung chú thích thẻ, underline/count cho tab, cover, chỉ báo ngày và trạng thái eligibility có chữ. Kiểm tra loan eligible, overdue, queued, renewed và bảng reservations; giữ lý do disabled, không suy eligibility từ màu. |

## 7. Tổng hợp

| Screen | Control PA3 | Tổng dòng (gồm trạng thái) | PASS | FAIL | BLOCKED | NOT VERIFIED | N/A | Defect riêng |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| SCR-01 | 4 | 8 | 1 | 7 | 0 | 0 | 0 | 4 |
| SCR-05 | 5 | 13 | 5 | 6 | 2 | 0 | 0 | 5 |
| SCR-06 | 3 | 10 | 6 | 3 | 1 | 0 | 0 | 3 |
| SCR-09 | 3 | 8 | 5 | 2 | 1 | 0 | 0 | 2 |
| SCR-11 | 5 | 11 | 8 | 3 | 0 | 0 | 0 | 3 |
| **Tổng** | **20** | **50** | **25** | **21** | **4** | **0** | **0** | **17** |

Chỉ xét **20 control PA3**: 14 PASS, 5 FAIL, 1 BLOCKED (05-A04), 0 NOT VERIFIED, 0 N/A. Checklist mở rộng gồm 21 FAIL rows hợp thành **17 defect riêng**; các control có thể chia sẻ một defect. Severity: **0 Critical · 0 High · 11 Medium · 6 Low**. **14 ảnh runtime/fixture**, **7** task sửa đề xuất.

## 8. Đối soát 7 control trước đây chưa kết luận

| Control | Kết quả mới | Căn cứ / blocker còn lại | Điều kiện để xác minh/đóng |
|---|---|---|---|
| 01-A08 | **FAIL** (đã kết luận) | PA4 UI-05 ghi rõ disabled khi required fields invalid; runtime Sign In vẫn enabled khi cả hai field rỗng. | Không cần quyết định thêm để xác nhận sai lệch. Reviewer có thể đối chiếu UI-05 và [SCR-01-overview](screens/W3-AD1/SCR-01-overview.png). |
| 05-A04 | **BLOCKED** | PA3 yêu cầu `title:asc`, `title:desc`, `year:desc`, `year:asc`; [contract W2](../api/contract-w2.md) chỉ định title A–Z hoặc year mới nhất. Runtime có hai option tương ứng contract. | PM/BA và BE xác nhận canonical behavior: giữ hai sort và sửa spec/traceability, hay bổ sung đủ bốn lựa chọn vào API contract, implementation và tests. |
| 05-A13 | **BLOCKED** | PA3 quy định checkbox Available now; PA2 Figma thể hiện hai pill All / Available Now. Ngữ nghĩa lọc có thể tương đương nhưng affordance khác. | Design/BA xác nhận control/labels chính thức, trạng thái mặc định, và liệu “All” là lựa chọn tường minh hay trạng thái checkbox off. |
| 06-A08 | **PASS** (đã kết luận) | React UI fixture với `availableCopies: null` cho thấy Reserve disabled, lý do truy cập được, click không mở dialog và không gọi create; test 1/2 của fixture tạm. | Không cần thêm fixture. Đây là test fixture cô lập, không phải screenshot hay API payload live. |
| 06-A09 | **BLOCKED** | PA3 liệt kê `Inactive` và `Barcode`; Prisma enum chỉ có Available/Borrowed/Reserved/Damaged/Lost. PNG PA2 dùng Copy ID và không vẽ Reserve ở trạng thái có bản sẵn. | BA/PM + BE chốt domain status và nhãn định danh (Barcode hay Copy ID); Design/BA chốt Reserve hiện/ẩn/disabled khi available > 0. Cập nhật spec/baseline thống nhất trước khi đánh lỗi implementation. |
| 09-A07 | **FAIL** (đã kết luận) | Component fixture với object title thiếu cả `id` và `titleId` vẫn cho Confirm; click gọi `api.reservations.create(undefined)`. Service tạo body `{ titleId: undefined }`, JSON serialization bỏ field. Không gửi request vào backend. | Không cần quyết định thêm để xác nhận sai lệch. Reviewer đối chiếu [ảnh fixture](screens/W3-AD1/SCR-09-incomplete-title-fixture.png), assertion trong handoff §4.2 và [UI-42](../pa4/03g-ui-states.md). |
| 09-A08 | **BLOCKED** | [PA2 SRS DOCX](../../pa/PA2/T05-PA2.docx) trỏ [node Figma `40:15875`](https://www.figma.com/design/VGG2HSwsJmU0uNHUAjmvdZ/hehe--Copy-?node-id=40-15875) tới Book Details / Reserve action và nêu dedicated modal chưa được xác nhận. PNG PA2 SCR-06/SCR-09 trùng Git blob; mở lại Figma node không tải được nội dung (401). | Designer cung cấp URL/node của frame riêng hoặc export được duyệt ở trạng thái modal mở, kèm viewport/scale. Không dùng screenshot runtime, SCR-06 hoặc SCR-09 `LOCAL-PRELIMINARY` làm design baseline. |

**Kết quả tiến độ:** 3/7 dòng đã được kết luận (01-A08 FAIL, 06-A08 PASS, 09-A07 FAIL); còn **4 BLOCKED** cần xác nhận Design/PM/BA/BE. Việc kết luận FAIL là audit finding, không phải sửa defect.

## 9. Acceptance Criteria

| Tiêu chí | Kết quả | Căn cứ |
|---|---|---|
| Có đủ 5 màn và mọi control PA3 đã được khảo sát | PASS | 5 route/modal thực; 4+5+3+3+5 control. |
| Có kết luận đầy đủ mọi variant và baseline của 5 màn | PENDING | Còn 4 dòng BLOCKED: 05-A04, 05-A13, 06-A09, 09-A08 (§8). |
| Mỗi sai lệch có ảnh, severity, đề xuất sửa và AC | PASS | 17/17 ở §5–6; các vùng cụ thể tra qua Control ID. |
| Hai tài liệu, AI log, ảnh hợp lệ và DOCS-only | PASS | [Handoff](../reports/W3/W3-AD1.md), [AI log](../pa5/08-ai-usage-log.md); không sửa code, test hay contract. |
| Reviewer: Nguyên | PENDING | Chưa có PR/approval. |

## 10. Kết luận và review

Không sửa UI. Nguyên cần review đủ coverage, bằng chứng fixture mới, severity và task đề xuất; Design/PM/BA/BE cần giải quyết 4 blocker còn lại. D09-02 là lỗi kiểm tra dữ liệu ở frontend; không có request nào được gửi tới backend trong fixture nên không kết luận API defect. Chưa nghiệm thu pixel toàn bộ hoặc xác nhận API/E2E toàn hệ thống.
