# Báo cáo Bàn giao Kỹ thuật W3 (Handoff Report W3) — W3-VD3

---

## Thông tin Chung (Metadata)

* **Mã công việc (Task ID):** `W3-VD3`
* **Tên công việc:** §3.1 Test Execution Summary + §4.1 Deployment
* **Loại task:** `DOCS` · D6 · T7 19/12/2026 · 4h (thực tế: 23/12/2026)
* **Người thực hiện (Owner):** Nguyễn Phan Thế Vinh — 23127520 — Backend Lead · PM · Auth / Users / Circulation / Dashboard
* **Người phản biện (Peer Reviewer):** Trần Hà Anh Quân (24127228) / Nguyễn Thanh Thảo Nguyên (24127469) *(Chờ review khi mở PR DOCS)*
* **Trạng thái:** Hoàn thành 100% phần tài liệu trên nền `origin/main` (`6dcdc2b`, sau `PR #180` `W3-ND2`); chỉ chứa file DOCS, sẵn sàng mở PR `DOCS` riêng
* **Tài liệu căn cứ & Phụ thuộc (Dependencies):**
  * Tham chiếu: `PA5 §3.1`, `PA5 §4.1`, [`docs/pa4/02c-entry-exit-defects-schedule.md`](../../pa4/02c-entry-exit-defects-schedule.md), [`docs/pa4/04a-tc-list.md`](../../pa4/04a-tc-list.md), [`docs/pa5/03-test-case-results.md`](../../pa5/03-test-case-results.md), [`docs/pa5/03-defects.md`](../../pa5/03-defects.md), [`docs/pa5/04a-testing-execution-summary.md`](../../pa5/04a-testing-execution-summary.md), [`deployment/README.md`](../../../deployment/README.md), [`frontend/vercel.json`](../../../frontend/vercel.json), [`backend/vercel.json`](../../../backend/vercel.json), [`backend/prisma/seed-teaching.js`](../../../backend/prisma/seed-teaching.js)
  * Phụ thuộc: `W3-ND2` ([PR #180](https://github.com/Vincenthevinh/UniLib/pull/180)), `W3-VC4` (`seed-teaching.js` + `smoke:staging`), `c26c7aa` (Vercel + Supabase deploy), `W3-QC4` ([PR #175](https://github.com/Vincenthevinh/UniLib/pull/175)), `W3-NC4` ([PR #177](https://github.com/Vincenthevinh/UniLib/pull/177)), `W3-AD2` ([PR #178](https://github.com/Vincenthevinh/UniLib/pull/178)), `W3-AC4` ([PR #179](https://github.com/Vincenthevinh/UniLib/pull/179))
  * Branch Git & PR: `VD3-PA5` *(đã fast-forward lên `origin/main` `6dcdc2b`; chờ push & mở PR `DOCS` riêng)*

---

## 1. Mục tiêu & Kết quả (Goal & Outcome)

* **Outcome đạt được:**
  1. Hoàn thiện [`docs/pa5/03-test-summary.md`](../../pa5/03-test-summary.md) đối chiếu khớp 100% với [`docs/pa5/04a-testing-execution-summary.md`](../../pa5/04a-testing-execution-summary.md), [`docs/pa5/03-test-case-results.md`](../../pa5/03-test-case-results.md) (`W3-ND2`) và [CI Run #51237494115](https://github.com/Vincenthevinh/UniLib/actions/runs/51237494115):
     * **Automated CI Total:** `709 / 709` PASS (`253` Vitest + `434` Jest + `6` PA4 DB Integration + `16` Playwright E2E).
     * **Master TC (`TC-01..40`, §3.2):** `40` total — **`36` Pass, `4` Fail, `0` Blocked (`90%`)**; `8` defects (`6` open, `2` fixed).
     * **PA4 Exit Criteria:** Kết luận **CHƯA ĐẠT (`NOT MET`)** kèm đánh giá từng tiêu chí cụ thể (`NFR-01` `P95 = 1.11s`, `DEF-01/02/03/04/06`, và UAT 5 luồng trên URL public chưa xác minh độc lập).
  2. Hoàn thiện [`docs/pa5/04-deployment.md`](../../pa5/04-deployment.md):
     * Vẽ sơ đồ kiến trúc triển khai **Vercel (Frontend SPA + Backend Serverless Functions) + Supabase PostgreSQL 16** (không sử dụng Render).
     * Mô tả cấu hình môi trường, biến môi trường bắt buộc, pooler `:6543` / `:5432`, và tách biệt rõ **tài khoản test cho giảng viên** (`lecturer_admin`, `lecturer_librarian`, `lecturer_reader` qua `seed-teaching.js` dùng `TEACHING_STAFF_PASSWORD` >= 12 ký tự, cấm tái sử dụng mật khẩu dev `UniLibDemo!2026`).
  3. Cập nhật [`docs/pa5/08-ai-usage-log.md`](../../pa5/08-ai-usage-log.md) cho task `W3-VD3`.

---

## 2. Danh sách File Thay đổi / Tạo mới (File Changes)

| Đường dẫn file | Loại thay đổi | Mô tả chi tiết thay đổi |
| :--- | :---: | :--- |
| `docs/pa5/03-test-summary.md` | Tạo mới | Tổng hợp kết quả kiểm thử (`709/709` CI + `36/40` Master TC khớp `W3-ND2`) và đánh giá từng PA4 Exit Criterion |
| `docs/pa5/04-deployment.md` | Tạo mới | Sơ đồ Vercel + Supabase PostgreSQL 16, cấu hình môi trường, tài khoản test giảng viên tách mật khẩu dev và runbook `smoke:staging` |
| `docs/pa5/08-ai-usage-log.md` | Cập nhật | Ghi nhận nhật ký sử dụng AI (`#21`) cho task `W3-VD3` |
| `docs/reports/W3/W3-VD3.md` | Tạo mới | Báo cáo bàn giao công việc `W3-VD3` |

*(Lưu ý: Giữ nguyên `docs/pa5/04a-testing-execution-summary.md` đã được đồng bộ trong `PR #180` và không chỉnh sửa `docs/pa5/05a-deployment-environment.md` do Trần Hà Anh Quân làm owner theo `docs/pa5/README.md`).*

---

## 3. Lệnh đã chạy & Kết quả Kiểm chứng (Commands & Pass/Fail)

### 3.1 Lệnh đã chạy
```powershell
git fetch origin
git merge origin/main
git diff --check
git status -sb
```

### 3.2 Kết quả Pass / Fail
* **Đồng bộ nhánh `VD3-PA5` với `origin/main` (`6dcdc2b`):** **PASS** (fast-forward sạch, không conflict).
* **Đối chiếu số liệu với `W3-ND2` (`04a`, `03-test-case-results.md`, `03-defects.md`):** **PASS** — khớp `709/709` CI invocations, `36 Pass / 4 Fail / 0 Blocked` trên `40` Master TC, và kết luận `NOT MET` cho PA4 Exit Gate.
* **`git diff --check`:** **PASS** — exit code `0`, không có lỗi whitespace/conflict marker.

---

## 4. Lỗi / Tồn đọng còn lại (Remaining Issues)

* **Chờ gắn URL public live & log `smoke:staging`:** `docs/pa5/04-deployment.md` hiện ghi placeholder `https://<fe-app>.vercel.app` và `https://<be-app>.vercel.app/api/health` (do chưa có URL live trong repo); cần điền URL Vercel thực tế và chạy `smoke:staging` xác minh.
* **`NFR-01` (`DEF-01` — `P95 = 1.11s > 1.00s`) và các defect mở (`DEF-02/03/04/06`):** Đã ghi nhận trung thực trong `03-test-summary.md` khớp với `03-defects.md`.
* **PR Link & Reviewer:** Chờ push nhánh `VD3-PA5` và mở PR `DOCS` riêng chỉ chứa 4 file trong `docs/`, gắn reviewer Trần Hà Anh Quân / Nguyễn Thanh Thảo Nguyên.

---

## 5. Nhật ký Sử dụng AI (AI Usage Log)

| # | Công cụ AI | Tác vụ / Mục đích sử dụng | Câu lệnh chính (Prompt tóm tắt) | Đánh giá & Hiệu chỉnh của con người |
| :-: | :--- | :--- | :--- | :--- |
| 1 | Gemini 4 Hydrogen (Medium) | Soạn thảo `docs/pa5/03-test-summary.md`, `docs/pa5/04-deployment.md`, cập nhật `08-ai-usage-log.md` và `docs/reports/W3/W3-VD3.md` trên nền `origin/main` (`6dcdc2b`) | `"Thực hiện lại W3-VD3 trên nền main mới nhất (sau PR #180 W3-ND2), đối chiếu §3.2 và cập nhật triển khai Vercel + Supabase"` | Đã đối chiếu trực tiếp toàn bộ số liệu với `04a-testing-execution-summary.md`, `03-test-case-results.md`, `03-defects.md`, CI run `#51237494115`, `deployment/README.md`, `frontend/vercel.json`, `backend/vercel.json` và chạy `git diff --check`. |

---

## 6. Ký xác nhận & Nghiệm thu (Review & Sign-off)

* **Người thực hiện:** Nguyễn Phan Thế Vinh (23127520) — Ngày `23/12/2026`
* **Người phản biện (Reviewer):** Trần Hà Anh Quân (24127228) / Nguyễn Thanh Thảo Nguyên (24127469) — `[Chờ review qua PR DOCS]`
