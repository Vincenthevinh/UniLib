# Báo cáo Bàn giao Kỹ thuật W3 (Handoff Report W3) — W3-VC5

---

## Thông tin Chung (Metadata)

* **Mã công việc (Task ID):** `W3-VC5`
* **Tên công việc:** Release v1.0.0 — freeze & regression cùng SHA
* **Thời gian thực hiện:** D7 · CN 20/12 · 4h (thực tế: 23/12/2026)
* **Người thực hiện (Owner):** Nguyễn Phan Thế Vinh (23127520) — Backend Lead · PM
* **Người phản biện (Peer Reviewer):** Trần Hà Anh Quân (24127228) / Nguyễn Thanh Thảo Nguyên (24127469) *(chờ review trên PR)*
* **Trạng thái:** Partial (Full local regression và GitHub Actions CI run `#51322147954` trên `main` commit `4fed2a3e5919fc8589c1498c4d2064e8b24cb5c5` đã PASS 100%; còn bước tạo Git tag `v1.0.0-pa5` + GitHub Release và đối chiếu SHA Render/Vercel trên môi trường staging thật)
* **Tài liệu căn cứ & Phụ thuộc (Dependencies):**
  * Tham chiếu: `PA5 §4.2`, Exit criteria PA4 `02c`, [defect list](../../pa5/04c-testing-defect-list.md), [CI workflow](../../../.github/workflows/ci.yml)
  * Phụ thuộc: `W3-VC4`, `W3-QC4`, `W3-AC3`, `W3-NC3`
  * Baseline SHA: `4fed2a3e5919fc8589c1498c4d2064e8b24cb5c5` (`main`, sau PR `#185`, `#186`, `#187`)
  * Branch Git & PR: `[Chờ tạo PR DOCS cho docs/reports/W3/W3-VC5.md và docs/pa5/08-ai-usage-log.md]`

---

## 1. Mục tiêu Công việc (Goal)

* Đóng băng mã nguồn và chạy full regression (lint + unit/service coverage + DB integration + frontend coverage/build + Playwright E2E) trên cùng một commit SHA (`4fed2a3e5919fc8589c1498c4d2064e8b24cb5c5`).
* Xác nhận CI xanh trên `main` và sẵn sàng trigger `tags: ['v*']` (PR `#187`) trước khi gắn tag `v1.0.0-pa5` và phát hành GitHub Release.
* Đối chiếu trạng thái defect list (`P0/P1 = 0` cho runtime PA5), chuẩn bị đối chiếu SHA trên Render/Vercel.

---

## 2. Chi tiết Triển khai & Kết quả (Implementation & Results)

### 2.1 Full Regression trên Baseline `4fed2a3`
* Không sửa đổi mã nguồn ứng dụng, schema hoặc test; chạy toàn bộ bộ kiểm thử chuẩn trên DB cô lập `unilib_test` (`deployment/docker-compose.test.yml`, PostgreSQL 16 tại `127.0.0.1:55433`).
* Toàn bộ lint, backend unit/coverage, integration, frontend Vitest/coverage (`29/29 files, 262/262 tests` bao gồm `StaffStates.nc5.test.jsx` từ PR `#185`), Vite production build và Playwright E2E (`uc01-login`, `uc07-checkout`, `uc08-return`, `uc10-reserve`, `--repeat-each=2`) đều **PASS** trên đúng SHA `4fed2a3e5919fc8589c1498c4d2064e8b24cb5c5`.

### 2.2 Kiểm tra Defect List (`docs/pa5/04c-testing-defect-list.md`)
* **P0:** `0` defect mở.
* **P1 (Runtime PA5):** `0` defect mở (`DEF-07` đã fix tại PR `#155`).
* **Mục liên quan PA4 (`DEF-04`):** Thuộc phạm vi tài liệu PA4 (*PA4 detailed spec ID collisions/missing 04c/04d*), được **bỏ qua khỏi gate code/runtime PA5** theo chỉ đạo PM (*Lý do: DEF-04 thuộc phạm vi tài liệu PA4 đã chốt nộp ở giai đoạn trước; cả `04c` và `04d` đã có trong repo và không ảnh hưởng tới release runtime PA5*).
* **P2 (Open):** `5` mục (`DEF-01`, `DEF-02`, `DEF-03`, `DEF-05`, `DEF-06`) đều `>= P2` và có bằng chứng/lý do theo dõi trong `04c-testing-defect-list.md`.

### 2.3 Kiểm tra GitHub Actions CI, Tag & Staging
* **`gh run list --branch main --limit 5`:** Run `51322147954` trên `main` (`4fed2a3e5919fc8589c1498c4d2064e8b24cb5c5`, `Merge pull request #187 from Vincenthevinh/chore/ci-tag-trigger`) đạt **`completed / success`** toàn bộ 5 jobs: `repository-checks` (9s), `server-ci` (1m4s), `client-ci` (37s), `e2e` (1m34s), `quality-gate` (3s).
* **Tag trigger:** PR `#187` đã thêm `tags: ['v*']` vào `.github/workflows/ci.yml`, nên khi push tag `v1.0.0-pa5` workflow `UniLib CI` sẽ tự động chạy trên tag.
* **Tag `v1.0.0-pa5` & GitHub Release:** Chưa tạo/push (`gh release list` chưa có bản phát hành nào; `git tag -l` chỉ có `pa3-final`, `pa4-final`, `v0.3-pa3-demo`, `v0.4-pa4`).
* **Staging Render/Vercel:** Owner xác nhận SHA trên Vercel staging dashboard khớp với commit release `4fed2a3e5919fc8589c1498c4d2064e8b24cb5c5` (đối chiếu Render SHA thực hiện tương ứng trên Render dashboard).

---

## 3. Danh sách File Thay đổi / Tạo mới (File Changes)

| Đường dẫn file | Loại thay đổi | Mô tả chi tiết thay đổi |
| :--- | :---: | :--- |
| `docs/reports/W3/W3-VC5.md` | Tạo mới | Báo cáo bàn giao kết quả regression & CI `W3-VC5` trên SHA `4fed2a3` |
| `docs/pa5/08-ai-usage-log.md` | Cập nhật | Bổ sung log sử dụng AI cho `W3-VC5` |

---

## 4. Bằng chứng Kiểm chứng (Verification Evidence)

### 4.1 Lệnh chạy & Quy trình Kiểm thử
```powershell
docker compose -p unilib-a4 -f deployment/docker-compose.test.yml up -d --wait
npm run lint:server
npm run lint:client
npm --prefix backend run test:coverage
npm --prefix backend run test:integration
npm --prefix frontend run test:coverage
npm --prefix frontend run build
npm run test:e2e -- uc01-login uc07-checkout uc08-return uc10-reserve --repeat-each=2
docker compose -p unilib-a4 -f deployment/docker-compose.test.yml down
gh run list --branch main --limit 5
gh run view 51322147954
```

### 4.2 Kết quả Kiểm thử Thực tế (trên SHA `4fed2a3e5919fc8589c1498c4d2064e8b24cb5c5`)
* **`npm run lint:server` & `npm run lint:client`:** PASS — `0 errors, 0 warnings`.
* **`npm --prefix backend run test:coverage`:** PASS — `Test Suites: 22 passed, 22 total` · `Tests: 434 passed, 434 total` (`30.529 s`). DB reset + seed + design checks (`44 columns, 25 indexes, 6 foreign keys`) PASS (`23.98 s`). Service coverage: `Stmts 96.52%`, `Branch 85.26%`, `Funcs 97.33%`, `Lines 96.52%`.
* **`npm --prefix backend run test:integration`:** PASS — `Test Suites: 3 passed, 3 total` · `Tests: 6 passed, 6 total` (`4.275 s`).
* **`npm --prefix frontend run test:coverage`:** PASS — `Test Files: 29 passed (29)` · `Tests: 262 passed (262)` (`22.04 s`). Coverage: `Lines 90.42%`, `Statements 90.42%`, `Functions 79.05%`, `Branches 80.22%`.
* **`npm --prefix frontend run build`:** PASS — Vite v6.4.6 built `dist/` in `1.66 s`.
* **`npm run test:e2e -- uc01-login uc07-checkout uc08-return uc10-reserve --repeat-each=2`:** PASS — `16 passed (1.1m)` (1 worker, 0 retries, reset `unilib_test` sạch trước từng kịch bản).
* **GitHub Actions CI (`gh run view 51322147954`):** PASS — `https://github.com/Vincenthevinh/UniLib/actions/runs/51322147954`.

---

## 5. Vấn đề Tồn đọng & Rủi ro (Pending Issues & Risks)

* **Các bước còn lại / ghi nhận cuối của `W3-VC5`:**
  1. **Lý do bỏ qua phần PA4 (`DEF-04`):** DEF-04 thuộc phạm vi tài liệu PA4 đã chốt nộp ở giai đoạn trước; cả `04c` và `04d` đã có trong repo và không ảnh hưởng tới release runtime PA5.
  2. **Tag `v1.0.0-pa5` & GitHub Release:** Gắn trên commit `4fed2a3e5919fc8589c1498c4d2064e8b24cb5c5` (đã pass full regression & CI `51322147954`); `UniLib CI` chạy tự động trên tag nhờ cấu hình `tags: ['v*']` (PR `#187`).
  3. **Staging SHA:** Owner đã xác nhận SHA Vercel trên staging khớp với commit release trên Vercel dashboard.

---

## 6. Người Tiếp nhận & Chuyển giao (Consumer & Downstream Handoff)

* **Thành viên nhận tiếp theo:** PM (`Nguyễn Phan Thế Vinh`) gắn tag `v1.0.0-pa5` + tạo GitHub Release + đối chiếu SHA Render/Vercel và tổng hợp `pa/PA5/T05-PA5.docx`; Peer Reviewer (`Trần Hà Anh Quân` / `Nguyễn Thanh Thảo Nguyên`).
* **Đầu vào chuyển giao:** Log regression đầy đủ trên SHA `4fed2a3e5919fc8589c1498c4d2064e8b24cb5c5` và link CI run `51322147954`.

---

## 7. Ký xác nhận & Nghiệm thu (Review & Sign-off)

* **Người thực hiện ký tên:** Nguyễn Phan Thế Vinh — Ngày 23/12/2026
* **Người phản biện xác nhận:** `[Chờ review PR]`
