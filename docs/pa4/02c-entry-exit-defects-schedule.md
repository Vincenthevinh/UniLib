# PA4 §2 — Entry & Exit Criteria, Defect Management, Schedule, Responsibilities & Tools

* **Dự án:** UniLib — University Library Management System (Nhóm T05)
* **Phạm vi tài liệu:** PA4 §2.3 (Entry & Exit Criteria), §2.6 (Defect Management), §2.7 (Schedule, Responsibilities & Tools)
* **Tác giả:** Nguyễn Phan Thế Vinh (23127520 — Team Lead / PM · Backend / Tester)
* **Task:** `V4-W2` · **Cập nhật:** 04/12/2026
* **Căn cứ:** `docs/api/contract-w2.md` (`v2.0.0-frozen`), `docs/pa4/01-objectives-scope.md`, `docs/pa4/02-test-levels.md`, `docs/pa4/02-test-environment-data.md`

---

## 1. Entry & Exit Criteria (Tiêu chí Bắt đầu & Nghiệm thu)

Các tiêu chí dưới đây cụ thể hóa cho từng cấp độ kiểm thử của hệ thống **UniLib** (Backend Express + Prisma + PostgreSQL 16, Frontend React + Vite).

### 1.1 Integration Testing (`unilib_test` + Supertest)

* **Entry Criteria (Điều kiện bắt đầu):**
  1. Hợp đồng API W2 (`docs/api/contract-w2.md`) đã đóng băng và OpenAPI baseline (`docs/api/openapi-w2.json`) sẵn sàng.
  2. Các module backend mục tiêu (`auth`, `users`, `books`, `copies`, `loans`, `reservations`, `dashboard`) đã pass 100% Unit Test (`npm --prefix src/server test`) và ESLint (`0 errors`).
  3. Môi trường CSDL cô lập `unilib_test` (PostgreSQL 16 Docker tại cổng `55433` qua `docker-compose.test.yml`) hoạt động ổn định, áp dụng đủ migration (`20261123000000_init`, `20261130000000_catalog_accent_search`).
  4. Bộ fixture chuẩn `pa4-test-accounts` (`reader01..05`, `librarian01`, `admin01`) và `prisma/seed.js` đã sẵn sàng, không chứa secret thật.
* **Exit Criteria (Điều kiện nghiệm thu):**
  1. `npm run test:integration` pass **100% (0 failed, 0 skipped)** trong **2 lần chạy liên tiếp** trên CSDL `unilib_test` được reset sạch giữa các lần chạy.
  2. `npm --prefix src/server run test:db` pass 100% toàn bộ server suites và kiểm tra thiết kế dữ liệu (`5 tables`, `44 columns`, `25 indexes`, `6 RESTRICT FKs`).
  3. Luồng nghiệp vụ cốt lõi `checkout → return → hold allocated → reader checkout giữ chỗ → hết hạn 72h → FIFO advance` được xác minh bằng Supertest với fake clock / deterministic timestamps.
  4. Kiểm thử tương tranh (`NFR-05`): 2 request `POST /api/loans/checkout` song song trên cùng 1 bản sao cho kết quả đúng 1 thành công (`201`) và 1 bị từ chối (`409 COPY_NOT_AVAILABLE`), chỉ có 1 `Loan` active trong PostgreSQL.

### 1.2 System, E2E & Performance Testing (FE + BE + k6)

* **Entry Criteria:**
  1. Toàn bộ API Integration Tests đạt Exit Criteria; không còn lỗi `P0`/`P1` đang mở ở tầng Backend.
  2. Frontend (`src/client`) đã đồng bộ `endpoints.js` theo `contract-w2.md` (`N1-W2`) và build production thành công (`npm --prefix src/client run build`).
  3. Dữ liệu kiểm thử hiệu năng (`10.000` đầu sách `book_titles`) được nạp sạch vào `unilib_test` qua `src/server/scripts/seed-perf-10k.js`.
* **Exit Criteria:**
  1. **NFR-01 (Search Performance):** Chạy `k6 run tests/perf/search.k6.js` với `100 VUs` trên `10.000 titles` đạt **`http_req_duration` P95 <= 1000 ms**, tỷ lệ lỗi HTTP `< 1%`, và check rate `> 99%` (ghi nhận đầy đủ thông số phần cứng & môi trường đo).
  2. **5 Luồng Demo E2E (`F1..F5`):** Pass 2 lần liên tiếp trên môi trường sạch (login 3 vai trò, search/reserve, checkout/return/hold 72h, renew/overdue, admin CRUD).
  3. **NFR-02 / NFR-06 / NFR-07:** Đạt ngưỡng hoặc ghi nhận rõ trạng thái `Not measured` / `Pending` với kế hoạch đo cụ thể trong báo cáo PA4.

### 1.3 Acceptance & Release Gate (PA4 / UAT Sign-off)

* **Entry Criteria:**
  1. System & Integration Exit Criteria đã hoàn tất.
  2. Ma trận truy vết RTM PA4 phủ 100% yêu cầu `Must-have` (`FR-F01..F07`, `BR-01..10`, `NFR-01..08`).
* **Exit Criteria (Điều kiện phát hành):**
  1. **0 lỗi `P0` (Blocker)** và **0 lỗi `P1` (High)** còn tồn đọng chưa được vá và kiểm chứng lại.
  2. Các lỗi `P2`/`P3` (nếu hoãn) phải có issue GitHub ghi rõ chủ sở hữu, bước tái hiện, mức độ ảnh hưởng và được PM + Tech Lead đồng ý.
  3. Đầy đủ file bàn giao W2 (`src/W2/<TASK_ID>.md`) có bằng chứng chạy lệnh thực tế và xác nhận peer review.

---

## 2. Defect Management (Quản lý Lỗi)

### 2.1 Phân loại Mức độ Nghiêm trọng (Severity)

| Mã | Mức độ | Định nghĩa trong ngữ cảnh UniLib | Ví dụ cụ thể |
| :---: | :--- | :--- | :--- |
| **S1** | **Critical** | Hệ thống sập (crash), rò rỉ dữ liệu nhạy cảm (`passwordHash`), bỏ qua xác thực/RBAC, hoặc hỏng toàn vẹn CSDL (race condition mượn trùng bản sao). | 2 thủ thư checkout cùng 1 `barcode` đều trả `201`; `GET /api/users` trả `passwordHash`; mất dữ liệu giao dịch. |
| **S2** | **High** | Sai quy tắc nghiệp vụ cốt lõi (`BR-01..10`), chặn hoàn toàn một luồng chính mà không có đường vòng. | Không tự động cấp phát `Ready` hold khi trả sách; hết hạn 72h không advance FIFO; FE gọi sai endpoint `/circulation/checkout`. |
| **S3** | **Medium** | Chức năng vẫn hoạt động hoặc có workaround nhưng sai thông báo lỗi, lệch trạng thái UI, hoặc vi phạm biên nhẹ. | Thông báo lỗi `businessErrors` hiển thị mã thô thay vì tiếng Việt; pagination sai tổng trang; skeleton nhấp nháy dưới 200ms. |
| **S4** | **Low** | Lỗi thẩm mỹ, chính tả, căn chỉnh giao diện nhỏ không ảnh hưởng nghiệp vụ hoặc khả năng sử dụng. | Lệch padding badge trạng thái; typo nhãn cột phụ; thiếu tooltip không bắt buộc. |

### 2.2 Phân loại Độ ưu tiên Xử lý (Priority) & SLA

| Mã | Độ ưu tiên | SLA phản hồi & xử lý | Chính sách Release Gate |
| :---: | :--- | :--- | :--- |
| **P0** | **Blocker** | Xử lý ngay lập tức (< 4 giờ); đóng băng merge các PR khác nếu làm gãy `main`. | **Chặn release tuyệt đối** (0 P0). |
| **P1** | **High** | Xử lý trong ngày (< 24 giờ), trước khi kết thúc sprint W2. | **Chặn release** (0 P1). |
| **P2** | **Medium** | Xử lý trong tuần W2 nếu kịp; có thể chuyển sang W3/PA5 nếu có workaround. | Cho phép hoãn có biên bản & owner. |
| **P3** | **Low** | Gom vào backlog cải tiến sau nghiệm thu PA4. | Không chặn release. |

### 2.3 Quy trình Quản lý Lỗi trên GitHub Issues & Bộ Label Chuẩn

Nhóm T05 sử dụng **GitHub Issues** làm hệ thống theo dõi lỗi tập trung duy nhất với quy ước đặt tên tiêu đề:
`[BUG][<AREA>][<P0..P3>] Mô tả ngắn gọn lỗi` (ví dụ: `[BUG][Loans][P0] Parallel checkout allows duplicate active loan`).

**Hệ thống Label bắt buộc:**
* **Loại:** `bug`
* **Severity:** `severity:S1-critical`, `severity:S2-high`, `severity:S3-medium`, `severity:S4-low`
* **Priority:** `priority:P0-blocker`, `priority:P1-high`, `priority:P2-medium`, `priority:P3-low`
* **Phân hệ:** `area:backend`, `area:frontend`, `area:db`, `area:qa-perf`
* **Trạng thái vòng đời:** `status:triage`, `status:in-progress`, `status:fixed`, `status:verified`, `status:wontfix`

**Vòng đời xử lý Defect (Workflow):**
1. **New (`status:triage`):** Người phát hiện tạo GitHub Issue kèm: Môi trường, Commit hash, Test Case ID (`TC-xx`), Các bước tái hiện, Kết quả thực tế vs Kỳ vọng, Log/Screenshot.
2. **Triage & Assign (`status:in-progress`):** Team Lead (Vinh) hoặc Tech Lead (Quân) gán nhãn `severity:*`, `priority:*`, `area:*` và chỉ định Owner xử lý.
3. **Fix & Regression Test (`status:fixed`):** Owner sửa lỗi trên nhánh `fix/<issue-id>-<slug>`, bổ sung unit/integration test tái hiện lỗi để chống tái phát (regression), mở PR tham chiếu `Closes #<issue-id>`.
4. **Verify on Clean DB (`status:verified`):** Tester (hoặc Peer Reviewer) chạy lại kịch bản tái hiện cùng `npm run test:integration` / `npm run test:db` trên DB sạch.
   * Nếu **Pass** → gắn `status:verified` và **Close** issue.
   * Nếu **Fail** → gỡ `status:fixed`, chuyển lại `status:in-progress` và ghi log lý do.

---

## 3. Schedule, Responsibilities & Tools (Lịch trình W2, Phân công & Công cụ)

### 3.1 Lịch trình Thực hiện Tuần W2 (D1 28/11 → D8 05/12/2026)

| Ngày | Mốc thời gian | Trọng tâm công việc | Task thực hiện | Trạng thái |
| :---: | :--- | :--- | :--- | :---: |
| **D1–D2** | 28/11 → 29/11 | Đóng băng API Contract W2; cô lập `unilib_test`; đồng bộ FE `endpoints.js` & Reader shell | `V1-W2`, `Q1-W2`, `N1-W2`, `A1-W2` | Hoàn thành |
| **D3–D4** | 30/11 → 01/12 | Hoàn thiện Loans & Circulation Rules; Catalog/Copy & Accent Search; UI Staff/Reader | `V2-W2`, `Q2-W2`, `N2-W2`, `A2-W2` | Hoàn thành |
| **D5–D6** | 02/12 → 03/12 | Auth/Users Admin + Dashboard + RBAC; Reservations FIFO & 72h; API Hardening & `unilib_test` | `V3-W2`, `Q3-W2`, `Q4-W2` | Hoàn thành |
| **D7–D8** | 04/12 → 05/12 | Bộ Integration Suite (Supertest + Concurrency + `pa4-test-accounts`), k6 10k titles, hoàn thiện tài liệu PA4 & Sign-off | `V4-W2`, hoàn thiện PA4 | Đang hoàn tất |

### 3.2 Ma trận Trách nhiệm (RACI)

| Thành viên | MSSV | Vai trò chính | Trách nhiệm kiểm thử & tài liệu PA4 |
| :--- | :---: | :--- | :--- |
| **Nguyễn Phan Thế Vinh** | 23127520 | Team Lead / PM · Backend · Tester | Thiết kế & đóng băng API Contract (`V1`), Circulation/Auth/Dashboard/RBAC (`V2`, `V3`), Integration Suite + `pa4-test-accounts` + k6 (`V4`), PA4 §2 Entry/Exit, Defect Mgmt, Schedule, §3a EP/BVA, §4b TC-01..05. |
| **Trần Hà Anh Quân** | 24127228 | Tech Lead · Backend · DB/Infra | Test DB `unilib_test` & `test:db` (`Q1`, `Q4`), Catalog/Copy & Search (`Q2`), Reservations FIFO & 72h (`Q3`), PA4 §2.2 Test Levels, §2.5 Test Env/Data, OpenAPI baseline. |
| **Nguyễn Thanh Thảo Nguyên** | 24127469 | Business Analyst · Frontend Staff/Admin | Đồng bộ `endpoints.js` (`N1`), kiểm thử luồng Staff/Admin & Business Rules trên UI, đối chiếu RTM & tài liệu PA4 phần quy trình nghiệp vụ. |
| **Vũ Thị Ánh** | 24127324 | UI/UX Designer · Frontend Reader | Reader UI states & accessibility (`A1`), kiểm thử luồng Reader (`F1..F4`), PA4 §2g UI/NFR approach (LCP, Lighthouse Accessibility, Browser Matrix). |

### 3.3 Bộ Công cụ Kiểm thử & Đảm bảo Chất lượng (Tools)

| Hạng mục | Công cụ sử dụng | Phiên bản / Cấu hình chuẩn | Mục đích |
| :--- | :--- | :--- | :--- |
| **Unit & Integration Runner** | Jest (`--experimental-vm-modules`) + Supertest | Jest `29.7.0`, Supertest `7.0.0`, Node `>= 22` | Kiểm thử unit service/controller, RBAC, và end-to-end API trên DB thật (`npm run test:integration`, `npm run test:db`). |
| **Database & Isolation** | PostgreSQL 16 (Docker) + Prisma ORM | `postgres:16` (`docker-compose.test.yml`, port `55433`), Prisma `6.19.3` | Cô lập hoàn toàn `unilib_test`, reset/migrate sạch trước mỗi lượt chạy, kiểm tra 25 index & 6 FK `RESTRICT`. |
| **Deterministic Clock** | Jest Fake Timers (`jest.setSystemTime`) | Fake `Date` (giữ nguyên async/network timers) | Loại bỏ phụ thuộc thời gian thực cho `dueAt` (+14 ngày) và hết hạn giữ chỗ `72h` (`BR-02`, `BR-08`). |
| **Performance / Load Test** | Grafana k6 | `grafana/k6:latest` + `tests/perf/search.k6.js` | Đo tải `100 VUs` tìm kiếm trên `10.000` đầu sách, kiểm chứng `P95 <= 1000 ms` (`NFR-01`). |
| **Frontend Component Test** | Vitest + Testing Library | `npm --prefix src/client test` | Kiểm thử UI states (loading skeleton, empty, error retry) và component React. |
| **Static Analysis & CI** | ESLint + GitHub Actions | ESLint `9.17.0` (`npm run lint`) | Chặn lỗi cú pháp, biến thừa và tự động chạy lint/test trên mỗi PR vào `main`. |
| **Defect & Collaboration** | GitHub Issues + Pull Requests | Labels `severity:*`, `priority:*`, `area:*`, `status:*` | Theo dõi vòng đời lỗi, peer review chéo và lưu vết bằng chứng (`src/W2/*.md`). |
