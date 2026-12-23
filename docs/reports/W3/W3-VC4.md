# Báo cáo Bàn giao Kỹ thuật W3 (Handoff Report W3) — W3-VC4

---

## Thông tin Chung (Metadata)

* **Mã công việc (Task ID):** `W3-VC4`
* **Tên công việc:** Deploy backend Render + Render PostgreSQL
* **Thời gian thực hiện:** D6 · T7 19/12 · 5h (thực tế: 23/12/2026)
* **Người thực hiện (Owner):** Nguyễn Phan Thế Vinh (23127520) — Backend Lead · PM
* **Người phản biện (Peer Reviewer):** Trần Hà Anh Quân (24127228) / Nguyễn Thanh Thảo Nguyên (24127469) *(chờ review trên PR)*
* **Trạng thái:** Partial (Code/Config/Test & Runbook hoàn tất và pass local; bước provision Render Blueprint, nạp env secret và smoke URL public chờ thực hiện trên Render/Vercel sau khi merge `main`)
* **Tài liệu căn cứ & Phụ thuộc (Dependencies):**
  * Tham chiếu: `PA5 §4.1`, `NFR-08`, `backend/config/security.js`, `backend/src/config/dbHealth.js`
  * Phụ thuộc: `W3-QC1` (restructure `backend/`), `W3-QC4` (CI gate)
  * Branch Git & PR: `main` *(tách 2 PR: PR CODE cho `deployment/**` + `backend/**` và PR DOCS cho `docs/**`)*

---

## 1. Mục tiêu Công việc (Goal)

* Tạo Render Blueprint `deployment/render.yaml` trỏ `rootDir: backend` và Render PostgreSQL `unilib-db` (free tier), chạy `npx prisma migrate deploy && npm start`, health check `/api/health`.
* Tách tài khoản test cho giảng viên (`lecturer_admin`, `lecturer_librarian`, `lecturer_reader`) khỏi `backend/prisma/seed.js` (dev/demo seed), không hardcode secret/mật khẩu trong repo.
* Cung cấp script smoke staging không gây biến đổi dữ liệu (`smoke:staging`) để xác minh `/api/health`, CORS cho domain Vercel và đăng nhập 3 role.

---

## 2. Chi tiết Triển khai & Kết quả (Implementation & Results)

### 2.1 Render Blueprint & Runbook (`deployment/render.yaml`, `deployment/README.md`)
* Tạo `deployment/render.yaml` định nghĩa:
  * Database PostgreSQL `unilib-db` (`plan: free`, `region: singapore`).
  * Web Service `unilib-backend` (`runtime: node`, `plan: free`, `rootDir: backend`, `buildCommand: npm ci && npx prisma generate`, `startCommand: npx prisma migrate deploy && npm start`, `healthCheckPath: /api/health`, `autoDeploy: true`).
  * Các biến môi trường nhạy cảm dùng cơ chế an toàn của Render: `DATABASE_URL` (`fromDatabase`), `JWT_SECRET` (`generateValue: true`), `CORS_ORIGIN` (`sync: false` để nhập exact HTTPS origin của Vercel), `TEACHING_STAFF_PASSWORD` (`sync: false`).
* Cập nhật `deployment/README.md` với runbook triển khai từng bước từ `main` và ghi chú **Render free tier cold start** (~30–60 giây sau ~15 phút không có truy cập; không thêm hạ tầng keep-alive).

### 2.2 Tài khoản Test cho Giảng viên & Staging Smoke (`backend/prisma/seed-teaching.js`, `backend/scripts/smoke-staging.js`)
* Tạo `backend/prisma/seed-teaching.js` (`npm run db:seed:teaching`):
  * Tạo/cập nhật idempotent 3 tài khoản riêng cho giảng viên: `lecturer_admin` (`Administrator`), `lecturer_librarian` (`Librarian`), `lecturer_reader` (`Reader`) bằng `upsert` theo `username` (không xung đột với `seed.js` và không yêu cầu DB rỗng).
  * Bắt buộc `TEACHING_STAFF_PASSWORD` (>= 12 ký tự) từ biến môi trường; ở `NODE_ENV=production` bắt buộc `ALLOW_TEACHING_SEED=true` và cấm dùng lại mật khẩu mặc định dev `UniLibDemo!2026`.
* Tạo `backend/scripts/smoke-staging.js` (`npm run smoke:staging`):
  * Kiểm tra read-only `GET /api/health` (`status: "ok"`, `db: "up"`), CORS preflight `OPTIONS /api/books` (khi truyền `CORS_ORIGIN`), đăng nhập + `GET /api/auth/me` cho cả 3 role và `GET /api/books?page=1&pageSize=5`.
* Tạo unit test `backend/tests/unit/render-config.test.js` kiểm tra cấu hình `deployment/render.yaml` (không lộ secret, trỏ `backend/`, `/api/health`) và các ràng buộc của `seed-teaching.js`.

---

## 3. Danh sách File Thay đổi / Tạo mới (File Changes)

| Đường dẫn file | Loại thay đổi | Mô tả chi tiết thay đổi |
| :--- | :---: | :--- |
| `deployment/render.yaml` | Tạo mới | Render Blueprint cho `unilib-backend` (`rootDir: backend`) và `unilib-db` |
| `deployment/README.md` | Cập nhật | Bổ sung runbook Render + Vercel, lệnh seed giảng viên và lưu ý cold start |
| `backend/prisma/seed-teaching.js` | Tạo mới | Seed idempotent 3 role cho giảng viên, tách khỏi `seed.js` |
| `backend/scripts/smoke-staging.js` | Tạo mới | Script smoke read-only `/api/health`, CORS và đăng nhập 3 role |
| `backend/package.json` | Cập nhật | Thêm script `db:seed:teaching` và `smoke:staging` |
| `backend/tests/unit/render-config.test.js` | Tạo mới | Unit test cho `deployment/render.yaml` và `seed-teaching.js` |
| `docs/pa5/08-ai-usage-log.md` | Cập nhật | Ghi log AI usage cho `W3-VC4` |
| `docs/reports/W3/W3-VC4.md` | Tạo mới | Báo cáo bàn giao `W3-VC4` |

---

## 4. Bằng chứng Kiểm chứng (Verification Evidence)

### 4.1 Lệnh chạy & Quy trình Kiểm thử
```powershell
npm --prefix backend run lint
npm --prefix backend test
git diff --check
```

### 4.2 Kết quả Kiểm thử Thực tế
* **`npm --prefix backend run lint`:** PASS — `0 errors, 0 warnings`.
* **`npm --prefix backend test`:** PASS — `Test Suites: 18 passed, 3 skipped (DB integration without REQUIRE_TEST_DB), 21 total` · `Tests: 400 passed, 31 skipped, 431 total` (`8.102 s`).
* **`git diff --check`:** PASS — exit code `0`.
* **Live Render / Vercel verification (chờ operator thực hiện sau merge `main`):**
  * `curl -sS https://<render-service>.onrender.com/api/health` — **PENDING** (chưa provision trên tài khoản Render từ môi trường local).
  * `STAGING_BASE_URL="https://<render-service>.onrender.com" CORS_ORIGIN="https://<vercel-app>.vercel.app" TEACHING_STAFF_PASSWORD="<env-secret>" npm --prefix backend run smoke:staging` — **PENDING**.

---

## 5. Vấn đề Tồn đọng & Rủi ro (Pending Issues & Risks)

* **Bước còn lại ngoài local:** Cần operator tạo Blueprint từ `main` trên Render Dashboard, nhập `CORS_ORIGIN` (HTTPS domain Vercel) và `TEACHING_STAFF_PASSWORD` trong Render env; seed từ máy cá nhân qua External Database URL của `unilib-db` (`ALLOW_TEACHING_SEED=true npm --prefix backend run db:seed:teaching`, miễn phí không cần Render Shell), sau đó chạy `curl` + `smoke:staging` và đăng nhập 3 role trên FE Vercel.
* **Rủi ro Render free tier cold start:** Dịch vụ free ngủ sau ~15 phút không có traffic; request đầu tiên mất ~30–60s để khởi động lại. Đã ghi rõ trong `deployment/README.md` và cần nhắc lại trong tài liệu User Guide (`05b-deployment-release-guide.md`).
* **Lưu ý PR:** Tách riêng **PR CODE** (`deployment/**`, `backend/**`) và **PR DOCS** (`docs/**`) theo quy tắc dự án.

---

## 6. Người Tiếp nhận & Chuyển giao (Consumer & Downstream Handoff)

* **Thành viên nhận tiếp theo:** Operator triển khai Render/Vercel và nhóm Frontend (`Vũ Thị Ánh`, `Nguyễn Thanh Thảo Nguyên`), Peer Reviewer (`Trần Hà Anh Quân`).
* **Đầu vào chuyển giao:** `deployment/render.yaml`, `deployment/README.md`, `npm --prefix backend run db:seed:teaching`, `npm --prefix backend run smoke:staging`.

---

## 7. Ký xác nhận & Nghiệm thu (Review & Sign-off)

* **Người thực hiện ký tên:** Nguyễn Phan Thế Vinh — Ngày 23/12/2026
* **Người phản biện xác nhận:** `[Chờ review PR]`
