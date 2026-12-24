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


CI runs repository checks, backend lint/tests and PA4 integration, frontend lint/tests/build, and the eight canonical Playwright scenarios twice on separate PostgreSQL 16 services. Backend/frontend coverage and Playwright reports are downloadable Actions artifacts. The quality-gate check collects all four job results; the repository administrator must require it before merging. Stable PA5 deployment remains a separate task. Do not run the DB-mutating suites concurrently: they use the same isolated unilib_test database. Playwright needs an installed Chromium browser (npx playwright install chromium) or Edge on Windows. Historical source snapshots are accessible via tags pa3-final and pa4-final. See [deployment notes](deployment/README.md).
