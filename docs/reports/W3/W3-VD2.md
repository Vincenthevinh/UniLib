# Báo cáo Bàn giao Kỹ thuật W3 (Handoff Report W3) — W3-VD2

---

## Thông tin Chung (Metadata)

* **Mã công việc (Task ID):** `W3-VD2`
* **Tên công việc:** §2.2 Feature Status + §2.5 Deviations from Design
* **Loại task:** `DOCS` · D3 · T4 16/12/2026 · 4h
* **Người thực hiện (Owner):** Nguyễn Phan Thế Vinh — 23127520 — Backend Lead · PM · Auth / Users / Circulation / Dashboard
* **Người phản biện (Peer Reviewer):** Trần Hà Anh Quân (24127228) / Nguyễn Thanh Thảo Nguyên (24127469) *(Chờ review khi mở PR DOCS)*
* **Trạng thái:** Hoàn thành 100% (chỉ chứa file DOCS, sẵn sàng mở PR DOCS riêng)
* **Tài liệu căn cứ & Phụ thuộc (Dependencies):**
  * Tham chiếu: `docs/pa2/09-use-case-model.md`, `docs/pa3/architecture.md`, `docs/pa3/08-changes-since-pa2.md`, `docs/pa3/06-ui-screen-specs.md`, `docs/api/contract-w2.md`, `docs/pa4/04a-tc-list.md`, `docs/pa4/05-traceability.md`
  * Task tiền đề: `W3-QC1` ([PR #154](https://github.com/Vincenthevinh/UniLib/pull/154)), `W3-VC1` ([PR #155](https://github.com/Vincenthevinh/UniLib/pull/155))
  * Branch Git & PR: `[Chờ tạo nhánh docs/w3-vd2-pa5-status-deviations · PR #TBD (chỉ chứa file DOCS)]`

---

## 1. Mục tiêu & Kết quả (Goal & Outcome)

* **Outcome đạt được:**
  1. Hoàn thiện [`docs/pa5/02-feature-status.md`](../../pa5/02-feature-status.md) với bảng trạng thái toàn bộ `UC-01`..`UC-12` (Priority `Must`/`Should`, Status `Done`/`Partial`/`Not done`), đối chiếu trực tiếp với `04a-tc-list.md` và RTM `05-traceability.md`:
     * **Done (`2/12`):** `UC-01`, `UC-02` (có bằng chứng pass trên `npm run test:db` `406/406` tại PR #155 và `tests/unit` `386/386`).
     * **Partial (`10/12`):** `UC-03`..`UC-12` (đã có mã nguồn và unit/integration test nền, nhưng còn `TC` ở trạng thái `Partial` trong `04a-tc-list.md`, không ghi khống `Done`).
     * **Not done (`0/12`).**
  2. Hoàn thiện [`docs/pa5/02-deviations.md`](../../pa5/02-deviations.md) mô tả chi tiết 4 sai khác kiến trúc/triển khai từ PA3 → PA5 kèm lý do + ảnh hưởng + bằng chứng (`DEV-01` Restructure repo `W3-QC1`, `DEV-02` Dual router `backend/routes/` vs `backend/src/modules/`, `DEV-03` Alias endpoints `/api/*` & `/api/v1/*` & `/api/me/dashboard` & `/api/librarian/overdue`, `DEV-04` In-memory JWT revocation `tokenRevocation.js`), đồng thời đối chiếu nhất quán với `CHG-01`..`CHG-04` trong `docs/pa3/08-changes-since-pa2.md`.
  3. Đồng bộ [`docs/pa5/03b-implementation-feature-status.md`](../../pa5/03b-implementation-feature-status.md) (file section do Vinh làm owner theo `docs/pa5/README.md`) và cập nhật [`docs/pa5/08-ai-usage-log.md`](../../pa5/08-ai-usage-log.md).

---

## 2. Danh sách File Thay đổi / Tạo mới (File Changes)

| Đường dẫn file | Loại thay đổi | Mô tả chi tiết thay đổi |
| :--- | :---: | :--- |
| `docs/pa5/02-feature-status.md` | Tạo mới | Bảng trạng thái `UC-01`..`UC-12` kèm Priority, Status, TC mapping và PR/test evidence |
| `docs/pa5/02-deviations.md` | Tạo mới | Bảng sai khác PA3 → PA5 (`DEV-01..04`) kèm lý do, ảnh hưởng và đối chiếu `08-changes-since-pa2.md` |
| `docs/pa5/03b-implementation-feature-status.md` | Cập nhật | Đồng bộ bảng tóm tắt Feature Status từ `02-feature-status.md` phục vụ merge D8 |
| `docs/pa5/08-ai-usage-log.md` | Cập nhật | Ghi nhận nhật ký sử dụng AI cho task `W3-VD2` |
| `docs/reports/W3/W3-VD2.md` | Tạo mới | Báo cáo bàn giao công việc `W3-VD2` |

---

## 3. Lệnh đã chạy & Kết quả Kiểm chứng (Commands & Pass/Fail)

### 3.1 Lệnh đã chạy
```powershell
npm --prefix backend test -- tests/unit
npm --prefix frontend test
git status
```

### 3.2 Kết quả Pass / Fail
* **Backend Unit Tests (`npm --prefix backend test -- tests/unit`):** **PASS** — `Test Suites: 16 passed, 16 total` · `Tests: 386 passed, 386 total` (`12.064 s`).
* **Frontend Unit Tests (`npm --prefix frontend test`):** **SKIPPED / NOT INSTALLED LOCALLY** — `'vitest' is not recognized` (chưa cài `frontend/node_modules` trên worktree hiện tại; kết quả gần nhất trên `main` đã xác nhận trong `W3-QC1` / PR #154 là `224/224, 24 suites PASS`).
* **Đối chiếu `05-traceability.md` & `04a-tc-list.md`:** **PASS** — Tất cả 12 Use Case đều khớp với Priority/FR/TC trong `09-use-case-model.md`, `04a-tc-list.md` và `05-traceability.md`; không có UC nào đánh dấu `Done` khi còn TC `Partial`.

---

## 4. Lỗi / Tồn đọng còn lại (Remaining Issues)

* **Tồn đọng:**
  * Chưa chạy lại `npm --prefix frontend test` trực tiếp trên máy local do chưa cài `frontend/node_modules` (đã dẫn chứng kết quả merged PR #154).
  * `docs/pa5/03e-implementation-deviations.md` hiện do Nguyễn Thanh Thảo Nguyên làm owner theo `docs/pa5/README.md`, nên không sửa đè trực tiếp; Nguyên có thể tham chiếu `docs/pa5/02-deviations.md` khi hoàn thiện `03e` trước D6.
* **PR Link & Reviewer:** Chờ mở PR `DOCS` riêng chỉ chứa các file trong `docs/pa5/` và `docs/reports/W3/W3-VD2.md`, gắn reviewer Trần Hà Anh Quân / Nguyễn Thanh Thảo Nguyên.

---

## 5. Nhật ký Sử dụng AI (AI Usage Log)

| # | Công cụ AI | Tác vụ / Mục đích sử dụng | Câu lệnh chính (Prompt tóm tắt) | Đánh giá & Hiệu chỉnh của con người |
| :-: | :--- | :--- | :--- | :--- |
| 1 | Gemini 4 Hydrogen (Medium) | Soạn thảo `docs/pa5/02-feature-status.md`, `docs/pa5/02-deviations.md`, đồng bộ `03b-implementation-feature-status.md`, cập nhật `08-ai-usage-log.md` và `W3-VD2.md` | `"Thực hiện W3-VD2 — §2.2 Feature Status + §2.5 Deviations from Design đối chiếu 04a-tc-list.md, 05-traceability.md, 08-changes-since-pa2.md và code thực tế"` | Đã đọc trực tiếp `backend/app.js`, `loans.routes.js`, `04a-tc-list.md`, `05-traceability.md`, `08-changes-since-pa2.md` và chạy `npm --prefix backend test -- tests/unit` (`16/16 suites, 386/386 PASS`) để xác thực toàn bộ số liệu. |

---

## 6. Ký xác nhận & Nghiệm thu (Review & Sign-off)

* **Người thực hiện:** Nguyễn Phan Thế Vinh (23127520) — Ngày `15/12/2026`
* **Người phản biện (Reviewer):** Trần Hà Anh Quân (24127228) / Nguyễn Thanh Thảo Nguyên (24127469) — `[Chờ review qua PR DOCS]`
