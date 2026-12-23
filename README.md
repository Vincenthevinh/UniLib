# UniLib — University Library Management System

Final project for Introduction to Software Engineering course · FIT HCMUS · 2026

[![CI - Test & Lint](https://github.com/Vincenthevinh/UniLib/actions/workflows/ci.yml/badge.svg)](https://github.com/Vincenthevinh/UniLib/actions)
[![Release W2](https://img.shields.io/badge/Release-v0.4--w2--testing-blue)](https://github.com/Vincenthevinh/UniLib/releases)
[![PA4 Software Testing](https://img.shields.io/badge/PA4-Software%20Testing%20v1.0.0-success)](pa/PA4/T05-PA4.docx)

UniLib là Hệ thống Quản lý Thư viện Đại học (University Library Management System) được phát triển bởi **Nhóm T05** (Lớp Nhập môn Công nghệ Phần mềm — HK1/2026-2027, Khoa CNTT, Trường ĐH Khoa học Tự nhiên, ĐHQG-HCM).

---

## Repository navigation

- [Repository tree](TREE.md) - actual W3 paths and source ownership.
- [Contributing](CONTRIBUTING.md) - branch, checks, review and handoff.
- [Agent and reviewer rules](AGENTS.md).
- [Documentation index](docs/README.md) - PA1-PA5 and weekly evidence.

Current development targets PA5; the W2 release badge describes historical work, not a PA5 release.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite + JavaScript (SPA) |
| UI & Styling | TailwindCSS + CSS Grid / Flexbox + Responsive Breakpoints (1024px–1920px) |
| State / Routing | React Context (`AuthContext`) + React Router v6 |
| Backend | Node.js 22 LTS + Express.js (ESM) |
| Database | PostgreSQL 16 + Prisma ORM 6.x |
| Auth & Security | Stateless JWT (HS256) + bcryptjs (salt >= 10) + Helmet + CORS |
| Concurrency Control | PostgreSQL Interactive Transactions + Row-Level Locking (`SELECT FOR UPDATE`) |
| Logging & Errors | Centralized `errorHandler` + structured Error Envelope `{error:{code,message,details}}` |
| Testing | Jest + Supertest (backend), Vitest (frontend), Playwright (system), k6 (performance) |
| API Specification | RESTful JSON API (`docs/api/contract-w2.md`, `docs/design/api.md`) |
| Deploy | Target: Vercel frontend + Render API and PostgreSQL; see deployment notes for current state |

---

## Prerequisites

Make sure the following are installed before getting started:

- [Node.js 22+](https://nodejs.org) (Khuyến nghị: Node.js 22 LTS)
- [Docker Desktop](https://www.docker.com/products/docker-desktop) (để chạy PostgreSQL 16)
- [Git](https://git-scm.com)
- [npm](https://www.npmjs.com) (>= 10.x)

---

## Installation & Local Setup

Run each numbered command block from the repository root unless it explicitly says otherwise.

### 1. Clone the repo

```bash
git clone https://github.com/Vincenthevinh/UniLib.git
cd UniLib
```

### 2. Start the database

Khởi động container PostgreSQL 16 trên cổng host `55432` (tránh xung đột cổng mặc định `5432` trên Windows):

```bash
docker compose -f deployment/docker-compose.yml up -d db
```

Verify container database đang hoạt động:

```bash
docker compose -f deployment/docker-compose.yml ps
# unilib_db   running   127.0.0.1:55432->5432/tcp (healthy)
```

*(Tùy chọn: Nếu muốn chạy cả Backend API trong Docker container mà không cần cài Node cục bộ, chạy `docker compose -f deployment/docker-compose.yml up -d` $\rightarrow$ API lắng nghe tại `http://localhost:18081`).*

### 3. Set up Backend

```bash
cd backend
copy .env.example .env      # Windows
# cp .env.example .env      # macOS / Linux
npm ci
```

### 4. Set up Frontend

```bash
cd frontend   # from repository root
npm ci
# Optional: create .env.local in frontend/ (no tracked .env.example)
# VITE_USE_MOCK=false
# VITE_API_BASE_URL=/api
```

*(Lưu ý: File `.env` của client mặc định cấu hình `VITE_USE_MOCK=false` và `VITE_API_BASE_URL=/api` để tự động kết nối qua proxy tới backend thật trên cổng 4000).*

### 5. Migrate database & Seed data

Mở terminal tại thư mục `backend`:

```bash
cd backend
npx prisma migrate deploy
npm run db:seed             # hoặc: npm run prisma:seed
```

Sau khi seed dữ liệu hoàn tất, bạn sẽ thấy:

```text
🎉 Seed completed! (9 users, 30 titles, 80 copies, 5 active loans, 2 pending holds)
  Admin:       admin       / UniLibDemo!2026
  Librarian:   librarian1  / UniLibDemo!2026
  Librarian:   librarian2  / UniLibDemo!2026
  Reader:      reader1     / UniLibDemo!2026
  Reader:      reader2..6  / UniLibDemo!2026
```

### 6. Run the servers

Mở **2 terminal riêng biệt**:

```bash
# Terminal 1 — Backend API (Node.js 22 + Express)
cd backend
npm run dev
# → Server chạy tại: http://localhost:4000
```

```bash
# Terminal 2 — Frontend Client (React 18 + Vite)
cd frontend
npm run dev
# → Client chạy tại: http://localhost:5173
```

*(Hoặc từ thư mục gốc repository, bạn có thể chạy song song: `npm run dev:server` và `npm run dev:client`).*

### 7. Verify

| URL | Expected result |
|---|---|
| http://localhost:4000/api/health | `{"status":"ok","db":...}` |
| http://localhost:5173 | Giao diện UniLib React SPA (`SCR-01` Login) |
| http://localhost:5555 | Prisma Studio UI (chạy lệnh `npx prisma studio` tại `backend`) |

## W2 Release Features & Verification (F01–F07 Scope)

- **F01 (Authentication & RBAC):** Đăng nhập xác thực tài khoản cấp Bearer JWT (`HS256`), thu hồi phiên đăng xuất (`POST /api/auth/logout`), từ chối tài khoản bị vô hiệu hóa (`AC-F01-04`); quản lý người dùng Quản trị viên đầy đủ phân trang, tìm kiếm, cập nhật trạng thái và thay đổi phân quyền (`SCR-01`, `SCR-02`, `GET/POST /api/v1/users`, `PATCH /api/v1/users/:id/{status,role}`).
- **F02 (Catalog Management):** 30 đầu sách mẫu, tạo mới/chỉnh sửa thông tin sách, kiểm soát ràng buộc toàn vẹn không cho phép xóa đầu sách còn bản sao hoặc đang được giữ chỗ (`BR-09`) (`SCR-03`, `SCR-06`).
- **F03 (Copy Inventory):** 80 bản sao vật lý, quản lý mã vạch barcode, vị trí kệ sách, ghi nhận tình trạng sách, ngăn chặn trùng lặp mã vạch (`SCR-04`).
- **F04 (Search & Browse):** Tìm kiếm đa tiêu chí (tên sách, tác giả, ISBN, thể loại), lọc sách sẵn có, sắp xếp, phân trang phía máy chủ (10 bản ghi/trang, `NFR-01` P95 $\le 1.0\text{s}$) (`SCR-05`).
- **F05 (Circulation Desk):** Mượn sách hạn 14 ngày (`BR-02`), tối đa 3 cuốn (`BR-01`), chặn mượn khi có sách quá hạn (`BR-04`); trả sách kiểm tra tình trạng vật lý và tự động điều phối giữ chỗ cho hàng chờ FIFO; gia hạn tối đa 1 lần (+14 ngày, `BR-03`); chống race condition tuyệt đối bằng khóa dòng bi quan PostgreSQL (`SELECT FOR UPDATE`, `NFR-05`) (`SCR-07`, `SCR-08`).
- **F06 (Reservation & Holds):** Đặt trước khi sách hết bản sao sẵn có (`BR-05`), hạn mức 2 cuốn (`BR-06`), xếp hàng chờ FIFO theo thời gian (`BR-07`), tự động chuyển bản sao sang `Reserved` giữ chỗ 72 giờ khi sách được trả (`BR-08`), hủy đặt trước chính chủ (`SCR-09`, `SCR-10`).
- **F07 (Dashboard & Overdue):** Dashboard cá nhân bạn đọc trả về đầy đủ các khoản mượn, hạn trả `dueAt`, cờ `canRenew` kèm lý do cụ thể, vị trí hàng chờ `queuePosition`, cờ cảnh báo quá hạn (`SCR-11`); màn hình thủ thư giám sát sách quá hạn với đầy đủ thông tin liên hệ bạn đọc, vị trí kệ và ngày trễ (`SCR-12`).

### Kịch bản Trải nghiệm Demo Luồng Bạn Đọc & Nghiệp vụ W2 (`docs/pa3/demo-script.md`)

1. **0:00–0:30 · Đăng nhập & Điều hướng Phân quyền (`SCR-01`):** Thử sai mật khẩu thấy thông báo chung an toàn (chống dò quét, `AC-F01-02`); thử tài khoản bị khóa thấy thông báo từ chối (`AC-F01-04`); đăng nhập bằng `reader1` vào trang tra cứu sách.
2. **0:30–1:15 · Tra cứu, Lọc & Phân trang (`SCR-05`):** Tìm kiếm theo từ khóa, lọc theo thể loại, bật cờ `Available now`, đổi sắp xếp theo Tiêu đề / Năm và chuyển trang.
3. **1:15–2:00 · Chi tiết Đầu sách & Modal Đặt trước (`SCR-06` $\rightarrow$ `SCR-09`):** Chọn đầu sách hết bản sao (`Available = 0`), xem quy tắc giữ chỗ 72 giờ (`BR-08`), bấm `Confirm Reservation`.
4. **2:00–2:45 · Dashboard Cá nhân (`SCR-11`):** Kiểm tra yêu cầu đặt trước hiển thị đúng số thứ tự hàng chờ `Queue Position: 1` (`BR-07`), kiểm tra hạn trả sách và lý do nút gia hạn `Renew` bị khóa nếu không đủ điều kiện (`BR-03`).
5. **2:45–3:00 · Kiểm chứng Đa Độ phân giải (`NFR-07`):** Kiểm tra giao diện đáp ứng mượt mà trên các độ phân giải `1024px`, `1440px`, `1920px` không lỗi console.

---

## Scripts

### Root (`/`)

```bash
npm test              # Backend and frontend tests; use the isolated test database
npm run lint          # Chạy ESLint kiểm tra cú pháp trên cả server và client
npm run dev:server    # Khởi chạy riêng Backend API dev server
npm run dev:client    # Khởi chạy riêng Frontend Client Vite dev server
```

### Backend (`backend`)

```bash
npm run dev           # Chạy API server chế độ dev với nodemon (cổng 4000)
npm run start         # Chạy API server chế độ production (node server.js)
npm run db:migrate    # Thực thi các file migration Prisma lên PostgreSQL
npm run db:seed       # Nạp dữ liệu mẫu (9 users, 30 titles, 80 copies, 5 loans)
npm run db:reset      # Reset toàn bộ CSDL và nạp lại seed sạch (Destructive)
npm run test          # Chạy toàn bộ test suites của Backend với Jest
npm run test:db       # Chạy riêng integration test trên DB PostgreSQL (unilib_test)
npm run smoke         # Chạy script kiểm thử smoke 15 kịch bản API trực tiếp
npm run lint          # Kiểm tra chuẩn mã nguồn Backend qua ESLint
npm run lint:fix      # Tự động sửa các lỗi ESLint có thể fix được
```

### Frontend (`frontend`)

```bash
npm run dev           # Chạy Vite development server (cổng 5173)
npm run build         # Build mã nguồn production tối ưu vào thư mục dist/
npm run preview       # Xem trước bản build production tại local
npm run test          # Chạy kiểm thử tự động Frontend với Vitest
npm run lint          # Kiểm tra chuẩn mã nguồn Frontend qua ESLint
```

## Test Accounts

Tất cả các tài khoản kiểm thử đều sử dụng mật khẩu chung: **`UniLibDemo!2026`**

| Vai trò | Tên đăng nhập | Màn hình khởi đầu | Trách nhiệm kiểm thử |
|---|---|---|---|
| Quản trị viên | `admin` | `/admin/users` (`SCR-02`) | Quản lý người dùng, phân quyền, kích hoạt/vô hiệu hóa tài khoản |
| Thủ thư | `librarian1` | `/librarian/borrow` (`SCR-07, 08`) | Thực hiện mượn/trả sách, kiểm tra tình trạng sách tại quầy |
| Thủ thư | `librarian2` | `/librarian/catalog` (`SCR-03, 04`) | Biên mục đầu sách mới, quản lý bản sao vật lý, theo dõi quá hạn |
| Bạn đọc | `reader1` | `/reader/catalog` (`SCR-05, 06`) | Tra cứu danh mục, đặt trước sách, xem Dashboard cá nhân |
| Bạn đọc | `reader2` | `/reader/catalog` (`SCR-05, 11`) | Kiểm thử thứ tự hàng đợi FIFO (Vị trí số 2) |
| Bạn đọc | `reader3`..`6` | `/reader/catalog` (`SCR-05, 11`) | Kiểm thử tranh chấp đặt trước nhiều người và chặn mượn do quá hạn |

---

## Git Workflow

```text
main                        ← Nhánh chính sẵn sàng cho production, nhận merge từ PR
w3/<task>-<short-name>   ← Mỗi task/công việc phát triển trên 1 nhánh riêng biệt (W3)
```

**Quy trình chuẩn:**

1. Nhận task được phân công trên bảng dự án ([UniLib Project Board](https://github.com/users/Vincenthevinh/projects/1)).
2. Tạo nhánh tính năng từ `main`: `git switch -c w3/<task>-<short-name> origin/main`.
3. Lập trình và commit thường xuyên theo chuẩn Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`).
4. Đẩy nhánh lên remote và mở Pull Request (PR) vào `main`.
5. PR tự động kích hoạt quy trình CI trên GitHub Actions (chạy kiểm thử Jest, Vitest và linter ESLint).
6. Yêu cầu ít nhất một thành viên phản biện chéo (Peer Review) theo Ma trận Phản biện.
7. Merge vào `main` sau khi tất cả các kiểm tra CI pass và nhận được phê duyệt từ reviewer.

---

## Troubleshooting

**`P1001: Can't reach database server`**
- Đảm bảo container PostgreSQL đang chạy bằng lệnh: `docker compose -f deployment/docker-compose.yml up -d db`.
- Kiểm tra xem cổng host `55432` có bị chiếm dụng hay không. Kiểm tra chuỗi `DATABASE_URL` trong `backend/.env` phải trỏ đúng tới `localhost:55432`.

**`Port 4000 already in use`**
- Nếu cổng 4000 bị ứng dụng khác chiếm dụng, bạn có thể đổi `PORT=4001` trong `backend/.env`, sau đó cập nhật target trong `frontend/vite.config.js` (`target: 'http://localhost:4001'`).

**`Lỗi CORS hoặc không gọi được API từ Frontend`**
- Đảm bảo backend đang chạy tại `http://localhost:4000`.
- Kiểm tra file `frontend/.env` có `VITE_USE_MOCK=false` và `VITE_API_BASE_URL=/api` để Vite dev server tự động chuyển tiếp request tới backend.

**`Prisma schema out of sync hoặc thiếu Migration`**
```bash
cd backend
npx prisma generate
npx prisma migrate deploy
```

---

## Q6-W2: Demo tích hợp local (React + API + PostgreSQL)

Môi trường demo độc lập, chỉ mở cổng loopback `127.0.0.1:18082`. PostgreSQL và API nằm trong mạng Docker riêng; không dùng DB development hay test DB. Frontend build với mock tắt và gọi API cùng origin qua Nginx.

```powershell
docker compose -f deployment/docker-compose.demo.yml up -d --build --wait
# Chỉ seed lần đầu trên DB demo rỗng:
docker compose -f deployment/docker-compose.demo.yml exec -T api npm run db:seed
docker compose -f deployment/docker-compose.demo.yml exec -T api npm run seed:check
```

Mở http://127.0.0.1:18082. Tài khoản mẫu: `reader6`, `librarian1`, `admin` (mật khẩu demo mặc định `UniLibDemo!2026`). Chỉ dùng dữ liệu tổng hợp trên máy local, không mở cổng ra internet. Nếu override `DEMO_PASSWORD`, dùng cùng giá trị trong seed và smoke.

Kiểm thử năm flow qua HTTP thật (smoke thay đổi dữ liệu demo; không chạy trên dữ liệu người dùng):

```powershell
$env:ALLOW_DEMO_SMOKE='true'
npm --prefix backend run smoke:demo
# Chỉ reset DB demo cô lập này sau khi xác minh tên unilib_demo_w2.
docker compose -f deployment/docker-compose.demo.yml exec -T api node -e "console.log(new URL(process.env.DATABASE_URL).pathname)"
docker compose -f deployment/docker-compose.demo.yml exec -T api npm run db:reset
docker compose -f deployment/docker-compose.demo.yml exec -T api npm run seed:check
```

`db:reset` xóa toàn bộ dữ liệu của DB demo; chỉ thực hiện khi muốn khôi phục fixture dùng một lần. Không dùng lệnh trên DB khác. Smoke browser đọc dữ liệu (Chrome đã cài, hoặc đặt `DEMO_BROWSER_CHANNEL=msedge`):

```powershell
npm ci
node scripts/smoke-demo-browser.mjs
```

Coverage gate: `npm --prefix backend run test:coverage` với PostgreSQL test riêng theo hướng dẫn Q1. Khi chạy Vite với API Docker 18081 thay vì server native 4000, đặt `VITE_PROXY_TARGET=http://127.0.0.1:18081`. Dừng demo bằng `docker compose -f deployment/docker-compose.demo.yml stop` (giữ volume).

### Temporary public API demo for A6

See [Q6 public demo handoff](docs/reports/W2/Q6-public-demo.md) for the isolated HTTPS API, Vercel rewrite, private demo credentials handoff, verification, and teardown. This is separate from the loopback demo and is not stable managed hosting.

### W3 local verification (from repository root)

```bash
npm ci
npm --prefix backend ci
npm --prefix frontend ci
docker compose -p unilib-a4 -f deployment/docker-compose.test.yml up -d --wait
npm --prefix backend run test:coverage
npm --prefix backend run test:integration
npm --prefix frontend run test:coverage
npm --prefix frontend run build
npm run test:e2e -- uc01-login uc07-checkout uc08-return uc10-reserve --repeat-each=2
# After testing, stop only the disposable test database:
docker compose -p unilib-a4 -f deployment/docker-compose.test.yml down
```

CI runs repository checks, backend lint/tests and PA4 integration, frontend lint/tests/build, and the eight canonical Playwright scenarios twice on separate PostgreSQL 16 services. Backend/frontend coverage and Playwright reports are downloadable Actions artifacts. The quality-gate check collects all four job results; the repository administrator must require it before merging. Stable PA5 deployment remains a separate task. Do not run the DB-mutating suites concurrently: they use the same isolated unilib_test database. Playwright needs an installed Chromium browser (npx playwright install chromium) or Edge on Windows. Historical source snapshots are accessible via tags pa3-final and pa4-final. See [deployment notes](deployment/README.md).
