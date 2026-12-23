# PA5 §4.1 — Deployment Architecture & Environment

* **Task ID:** `W3-VD3`
* **Owner tài liệu tổng hợp:** Nguyễn Phan Thế Vinh (23127520 — Backend Lead · PM)
* **Tài liệu căn cứ:** [`deployment/README.md`](../../deployment/README.md), [`frontend/vercel.json`](../../frontend/vercel.json), [`backend/vercel.json`](../../backend/vercel.json), [`backend/api/index.js`](../../backend/api/index.js), [`backend/prisma/seed-teaching.js`](../../backend/prisma/seed-teaching.js), [`backend/prisma/seed.js`](../../backend/prisma/seed.js)

---

## 1. Kiến trúc & Sơ đồ Triển khai (Vercel + Supabase PostgreSQL)

Hệ thống UniLib được triển khai hoàn toàn trên **Vercel** (2 project độc lập từ cùng repository: `frontend/` cho SPA và `backend/` cho Serverless Functions) kết hợp cơ sở dữ liệu **Supabase PostgreSQL 16** (Free Tier):

```mermaid
flowchart LR
  User["Browser (Reader / Librarian / Admin / Teaching Staff)"]
  FE["Vercel Frontend\n(Root: frontend/ · React 18 + Vite · SPA rewrites)"]
  BE["Vercel Backend Functions\n(Root: backend/ · backend/api/index.js\nCron: /api/cron/sweep-holds)"]
  DB[("Supabase PostgreSQL 16\nTransaction Pooler :6543\nSession Pooler DIRECT_URL :5432")]

  User -->|"HTTPS"| FE
  FE -->|"HTTPS REST + CORS (VITE_USE_MOCK=false)"| BE
  BE -->|"Prisma ORM (DATABASE_URL :6543?pgbouncer=true)"| DB
```

* **Frontend (`frontend/`):** Build static SPA với Vite (`VITE_USE_MOCK=false`, `VITE_API_BASE_URL=https://<be-app>.vercel.app/api`), cấu hình rewrite trong [`frontend/vercel.json`](../../frontend/vercel.json) cho `/login`, `/forbidden`, `/reader/*`, `/librarian/*`, `/admin/*` về `/index.html`.
* **Backend (`backend/`):** Chạy Express app qua entrypoint [`backend/api/index.js`](../../backend/api/index.js) và [`backend/vercel.json`](../../backend/vercel.json) (`rewrites: /(.*) -> /api/index.js`), kết hợp Vercel Cron hằng ngày (`0 0 * * *` → `/api/cron/sweep-holds`) và lazy sweep (`RESERVATION_LAZY_SWEEP_MS=15000`) để xử lý hết hạn giữ chỗ `72h` (`BR-08`).
* **Database (Supabase PostgreSQL 16):**
  * Runtime trên Vercel sử dụng **Transaction Pooler** (cổng `6543`, `?pgbouncer=true`) qua `DATABASE_URL`.
  * Chạy Prisma migration (`prisma migrate deploy`) từ máy operator sử dụng **Session Pooler** (cổng `5432`) qua `DIRECT_URL`.

---

## 2. Cấu hình Môi trường Triển khai & Public URL

| Thành phần | Nền tảng / Cấu hình | Lệnh Build / Runtime | Biến môi trường bắt buộc (không commit secret) | URL / Health Check |
| :--- | :--- | :--- | :--- | :--- |
| **Frontend SPA** | Vercel (`Root Directory: frontend`, [`frontend/vercel.json`](../../frontend/vercel.json)) | `npm ci && npm run build` | `VITE_USE_MOCK=false`, `VITE_API_BASE_URL=https://<be-app>.vercel.app/api` | `https://<fe-app>.vercel.app` *(gắn URL live của project Vercel FE)* |
| **Backend API** | Vercel Serverless (`Root Directory: backend`, [`backend/vercel.json`](../../backend/vercel.json), [`backend/api/index.js`](../../backend/api/index.js)) | Node 22 Serverless; Cron `0 0 * * *` → `/api/cron/sweep-holds` | `NODE_ENV=production`, `DATABASE_URL` (`:6543?pgbouncer=true`), `JWT_SECRET`, `JWT_EXPIRES_IN=8h`, `CORS_ORIGIN`, `CRON_SECRET`, `RESERVATION_LAZY_SWEEP_MS=15000` | `https://<be-app>.vercel.app/api/health` |
| **Database** | Supabase PostgreSQL 16 (Free Tier) | Migration: `npm --prefix backend run db:migrate` (`prisma migrate deploy`) | `DATABASE_URL` (Transaction Pooler `:6543`), `DIRECT_URL` (Session Pooler `:5432`) | Managed TLS Pooler (không mở port DB thô không xác thực) |
| **Local Test / Demo** | Docker Compose (`deployment/docker-compose.test.yml`, `deployment/docker-compose.demo.yml`) | `docker compose -f deployment/docker-compose.demo.yml up -d --build --wait` | `unilib_test` port `55433`; demo Nginx port `18082` | `http://127.0.0.1:18082` (loopback only) |

---

## 3. Tài khoản Test cho Giảng viên (Tách biệt hoàn toàn khỏi Mật khẩu Dev)

Để đảm bảo an toàn và không lộ credential trên Git, UniLib tách riêng **2 bộ seed**:

1. **Bộ Dev / Local Demo (`backend/prisma/seed.js`):**
   * Dùng cho môi trường local/test (`admin`, `librarian1`, `librarian2`, `reader1..6`, `reader7` inactive).
   * Bị chặn ở `NODE_ENV=production` nếu không đặt `ALLOW_DEMO_SEED=true`.
2. **Bộ Tài khoản Test cho Giảng viên (`backend/prisma/seed-teaching.js`, lệnh `npm --prefix backend run db:seed:teaching`):**
   * Chạy **idempotent** (`upsert` theo `username`), không ghi đè dữ liệu mẫu hiện có:

| Vai trò (Role) | Username | Email định danh | Mục đích kiểm thử |
| :--- | :--- | :--- | :--- |
| **Administrator** | `lecturer_admin` | `lecturer.admin@unilib.edu.invalid` | Quản trị người dùng (`SCR-02`), kích hoạt/vô hiệu hóa, phân quyền (`BR-10`) |
| **Librarian** | `lecturer_librarian` | `lecturer.librarian@unilib.edu.invalid` | Quản lý danh mục/bản sao, mượn/trả/quá hạn (`SCR-03, 04, 07, 08, 12`) |
| **Reader** | `lecturer_reader` | `lecturer.reader@unilib.edu.invalid` | Tìm kiếm, xem chi tiết, đặt trước, gia hạn (`SCR-01, 05, 06, 09, 11`) |

* **Cơ chế bảo vệ mật khẩu (`validateTeachingSeedEnv`):**
  * Không hardcode bất kỳ mật khẩu nào trong mã nguồn hay tài liệu.
  * Bắt buộc truyền qua biến môi trường `TEACHING_STAFF_PASSWORD` (tối thiểu 12 ký tự).
  * Trong `NODE_ENV=production`, bắt buộc `ALLOW_TEACHING_SEED=true` và **cấm tái sử dụng** mật khẩu mặc định dev (`UniLibDemo!2026`).
  * Mật khẩu thực tế được gửi riêng cho giảng viên qua kênh bàn giao bảo mật ngoài Git.

---

## 4. Quy trình Migration, Seed & Xác minh trên Vercel + Supabase

```powershell
# 1. Nạp migration & seed tài khoản giảng viên lên Supabase từ máy operator
$env:DATABASE_URL="<SUPABASE_TRANSACTION_POOLER_URL>"
$env:DIRECT_URL="<SUPABASE_SESSION_POOLER_URL>"
npm --prefix backend run db:migrate
$env:NODE_ENV="production"; $env:ALLOW_TEACHING_SEED="true"; $env:TEACHING_STAFF_PASSWORD="<strong-teaching-pass>"; npm --prefix backend run db:seed:teaching

# 2. Xác minh read-only trên URL Vercel production
curl.exe -sS https://<be-app>.vercel.app/api/health
$env:STAGING_BASE_URL="https://<be-app>.vercel.app"
$env:CORS_ORIGIN="https://<fe-app>.vercel.app"
npm --prefix backend run smoke:staging
```

Script [`backend/scripts/smoke-staging.js`](../../backend/scripts/smoke-staging.js) tự động xác minh: `GET /api/health` (`status: "ok", db: "up"`), CORS preflight `OPTIONS /api/books`, đăng nhập + `GET /api/auth/me` cho cả 3 tài khoản giảng viên, và `GET /api/books?page=1&pageSize=5`.
