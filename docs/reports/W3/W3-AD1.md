# Báo cáo Bàn giao Kỹ thuật W3 (Handoff Report W3) — W3-AD1

## Thông tin Chung (Metadata)

- **Task:** W3-AD1 · Checklist audit Figma — Reader · DOCS · PA5. **Trạng thái: PARTIAL**, không đồng nghĩa kết quả UI PASS.
- **Owner theo phân công:** Vũ Thị Ánh — Frontend Reader SCR-01/05/06/09/11, E2E UC-01/10. **Peer reviewer:** Nguyên, chưa xác nhận. **Dependency:** Không.
- **Timeline kế hoạch:** D1 · T2 14/12/2026 · 2h. **Audit thực tế:** 20/12/2026 ICT; không khai giờ làm thực tế thay cho owner.
- **Branch:** bắt đầu ở `main` sạch; nhánh bàn giao local `feature/W3-AD1-reader-audit`. **Audited commit:** `1566ab8b0274d68f415d33fc09a4fe9a23eb0684`. PR: **Pending — PR not created**.
- Căn cứ: [audit và nguồn tại §1](../../design/figma-audit-reader.md), [mẫu W2](../W2/_TEMPLATE-W2.md), [bàn giao Reader W2](../W2/A6-W2.md), [đối chiếu W3-ND1](W3-ND1.md), [phân công PA5](../../pa5/02-member-contribution.md), [README và quy trình PR](../../../README.md).

## 1. Mục tiêu Công việc (Goal)

Đưa cho Nguyên bảng đối chiếu có thể lần từ control → PNG → defect → AC sửa. Giữ nguyên baseline và expected output trong giai đoạn code freeze. Đây không phải chứng nhận phát hành hay thay reviewer kiểm tra Figma.

## 2. Chi tiết Triển khai & Kết quả (Implementation & Results)

### 2.1 Kiểm tra implementation đang chạy

Mở đủ **5/5** màn ở frontend thật dùng Express/Prisma/PostgreSQL thật. Login ba role; search/filter/sort/page; đối chiếu copy rows, BR-04/05/06; mở/cancel/confirm modal; đọc queue #3; renew hạn của Clean Code thêm 14 ngày; hủy reservation và thấy danh sách rỗng. Test network bằng trì hoãn/ngắt request thật rồi phục hồi. Không dùng ảnh PA3/PA4 làm kết quả chạy mới.

### 2.2 Kết quả đóng góp tài liệu PA5

| Phạm vi đếm | Total | PASS | FAIL | BLOCKED | NOT VERIFIED | N/A |
|---|---:|---:|---:|---:|---:|---:|
| Control PA3 đã kiểm tra | 20 | 14 | 5 | 1 | 0 | 0 |
| Checklist mở rộng, **bao gồm** 20 control trên | 50 | 25 | 21 | 4 | 0 | 0 |

**17 defect riêng**: 0 Critical, 0 High, 11 Medium, 6 Low. **17/17** có severity, ảnh và AC sửa; có **14 PNG runtime/fixture** và **7 Proposed Fix Tasks**. Ưu tiên D05-03 (badge “Inactive” cho sách có thể đặt chỗ), D06-03 (404 thành Retry), D09-01 (thiếu mã đặt chỗ), D09-02 (fixture title thiếu ID vẫn gọi create). Còn 4 control BLOCKED; không có dòng NOT VERIFIED. Các xung đột nguồn được tách khỏi defect.

## 3. Danh sách File Thay đổi / Tạo mới (File Changes)

| File | Loại | Nội dung |
|---|---|---|
| [figma-audit-reader.md](../../design/figma-audit-reader.md) | Tạo mới | Bản đồ 5 màn, checklist, defect, AC và quyết định pending |
| [SCR-01-overview.png](../../design/screens/W3-AD1/SCR-01-overview.png) | Tạo mới | Login trống, chưa nhập thông tin |
| [SCR-05-overview.png](../../design/screens/W3-AD1/SCR-05-overview.png) | Tạo mới | Catalog mặc định, đủ 10 card và footer phân trang |
| [SCR-05-no-stock.png](../../design/screens/W3-AD1/SCR-05-no-stock.png) | Tạo mới | Card đầu sách 0/3 nhưng ghi Inactive |
| [SCR-05-sort-year.png](../../design/screens/W3-AD1/SCR-05-sort-year.png) | Tạo mới | Danh sách sau chọn Year (Newest) |
| [SCR-06-overview.png](../../design/screens/W3-AD1/SCR-06-overview.png) | Tạo mới | Title còn bản Available; Reserve bị chặn |
| [SCR-06-zero.png](../../design/screens/W3-AD1/SCR-06-zero.png) | Tạo mới | Title 0/3; Reserve enabled |
| [SCR-06-not-found.png](../../design/screens/W3-AD1/SCR-06-not-found.png) | Tạo mới | UUID không tồn tại, ErrorBanner và Retry |
| [SCR-06-copy-states.png](../../design/screens/W3-AD1/SCR-06-copy-states.png) | Tạo mới | Bảng copy với năm trạng thái từ fixture DB tạm |
| [SCR-09-overview.png](../../design/screens/W3-AD1/SCR-09-overview.png) | Tạo mới | Modal thật đang mở; title/location/72h |
| [SCR-09-success.png](../../design/screens/W3-AD1/SCR-09-success.png) | Tạo mới | Banner sau POST: queue position nhưng không có ID |
| [SCR-09-incomplete-title-fixture.png](../../design/screens/W3-AD1/SCR-09-incomplete-title-fixture.png) | Tạo mới | Component modal thật với fixture thiếu title ID; không gửi request backend |
| [SCR-11-overview.png](../../design/screens/W3-AD1/SCR-11-overview.png) | Tạo mới | Dashboard có loan eligible |
| [SCR-11-reservations.png](../../design/screens/W3-AD1/SCR-11-reservations.png) | Tạo mới | Dashboard tab reservations, Pending #3 |
| [SCR-11-overdue.png](../../design/screens/W3-AD1/SCR-11-overdue.png) | Tạo mới | Overdue warning, hai lý do không thể renew |
| [W3-AD1.md](W3-AD1.md) | Tạo mới | Bàn giao theo template W2, thông tin PR nháp |
| [08-ai-usage-log.md](../../pa5/08-ai-usage-log.md) | Cập nhật | Thêm đúng một dòng W3-AD1 vào bảng PA5 chung |

## 4. Bằng chứng Kiểm chứng (Verification Evidence)

### 4.1 Lệnh chạy & quy trình kiểm thử

PowerShell trên Windows. Các nhóm lệnh dưới đây mô tả các lần chạy thực tế; đường dẫn temp sinh tự động, biến nhận mật khẩu/URL kết nối và giá trị secret **không** lưu vào handoff. Script Playwright tự viết chỉ nằm trong temp, không phải test suite mới của repo.

| Lệnh / công cụ đã dùng | Mục đích | Kết quả thực tế |
|---|---|---|
| `git status --short --branch`, `git log -5 --oneline`, `git remote -v`, `git rev-parse HEAD`, `git worktree list`, `git branch --show-current`, `git branch -a` | Chọn baseline, tìm nhánh/mã task | PASS · main sạch, origin UniLib, SHA ở metadata |
| `rg --files --hidden`, `rg -n`, `Get-Content -Raw -Encoding UTF8`, `Get-ChildItem` | Đọc contract, PA3, PA4, W2, W3, AI log, router/components, theme, fixture, runbook | PASS · không thấy AGENTS/CONTRIBUTING; dùng README, .github/copilot-instructions và PR template. Repo có đủ backend/frontend/database/deployment/docs; không áp cấu trúc repo tham chiếu lên checkout. |
| `git ls-files -s pa/PA2/img`, System.Drawing và đọc archive PA2/PA5 bằng ZipFile | Kiểm số ảnh, kích thước, phương án tìm baseline modal | PASS · 11 PNG đọc được; hai Git blob 06/09 trùng. Figma web fetch không đọc được; browser thực mở được file và danh sách layer Reader, không định danh được frame xác nhận. |
| `docker ps`, `pg_isready.exe`, `netstat -an`, `Get-Command`, `node -v`, `npm.cmd -v` | Kiểm môi trường | Docker FAIL: daemon không chạy; PostgreSQL cổng 5432 đang phục vụ, **không dùng** cho audit. |
| `git archive -o "$a/src.zip" HEAD frontend backend package.json package-lock.json`; `Expand-Archive`; `npm.cmd ci --offline --no-audit --no-fund --cache "$env:LOCALAPPDATA/npm-cache"` | Tách runtime khỏi checkout; cài trong temp root, frontend, backend | PASS cả 3; Prisma Client generate thành công; không đổi lockfile repo. |
| `initdb.exe -D pgdata -U audit -A scram-sha-256 --pwfile=pgpass.txt`; `pg_ctl.exe -D pgdata -l pg.log -o '-h 127.0.0.1 -p 55439' -w start`; `createdb.exe -h 127.0.0.1 -p 55439 -U audit -T template0 -E UTF8 unilib_audit` | Cluster/database mới trong temp | PASS · DB riêng; không reset hoặc reseed DB nhóm. |
| `npm.cmd run db:migrate`, `npm.cmd run db:seed`, `npm.cmd start` (backend); `npm.cmd run dev -- --host 127.0.0.1 --port 45173 --strictPort` (frontend) | Run schema/seed và app đã archive, VITE_USE_MOCK=false | PASS · API :44001/health qua /api trả HTTP 200; UI :45173 login qua API thật. |
| `node audit.cjs`, `node recover.cjs`, `node states.cjs`, `node retry.cjs` | Audit bằng Edge: thao tác, full-page PNG, DOM box/style, delay/abort network | Hai locator giả định badge chứa số/ranh giới từ và một locator “Retry” tiếng Anh timeout. Giữ kết quả trước lỗi; chạy lại qua link title thật và nút “Thử lại”: lấy đủ detail, lỗi 404 và retry ba màn. **Không sửa expected hoặc code để vượt test.** |
| `node extra.cjs`, `node filters.cjs` | Kiểm login inactive/role, focus, retry POST, sort/filter reset page, stale response và validation riêng từng field | PASS cho các quan sát ghi trong audit. Sau thao tác hủy: không còn reservation thử của Reader 6. |
| `node rules.cjs`, `node variants.cjs` | Kiểm eligibility thay đổi giữa lúc mở dialog và gửi; đọc các status từ DB | Lần đầu thiếu circulating copy → lỗi đúng contract; enum từ chối Inactive. Lần sau thêm fixture có copy lưu thông trong DB tạm: trả lần lượt COPY_AVAILABLE, READER_OVERDUE, RESERVATION_LIMIT; bảng hiển thị 5 enum hợp lệ. Không công nhận Inactive là PASS. |
| `node matrix.cjs` | Đo tràn ngang trên 5 màn, 4 chiều rộng, 3 browser | PASS cho 60 phép đo chiều rộng; không phải full browser certification. |
| `npm.cmd test -- src/pages/Login.test.jsx src/pages/reader/Catalog.test.jsx src/pages/reader/BookDetail.test.jsx src/components/ReserveModal.test.jsx src/pages/reader/Dashboard.test.jsx src/components/Modal.test.jsx` | Chạy suite có sẵn trên bản archive | PASS · 6/6 files, 50/50 tests (Vitest 2.1.9). Có React Router future-flag warning, không có test fail. |
| `npm.cmd --prefix frontend test -- src/pages/Login.test.jsx src/pages/reader/Catalog.test.jsx src/pages/reader/BookDetail.test.jsx src/components/ReserveModal.test.jsx src/pages/reader/Dashboard.test.jsx src/components/Modal.test.jsx`; `npm.cmd ci --offline --no-audit --no-fund --prefix frontend`; chạy lại lệnh test | Độc lập xác minh lại 6 suite trong checkout hiện tại | Lần đầu FAIL vì `vitest` chưa được cài trong checkout. `npm ci` PASS (266 packages, cảnh báo deprecated/allow-scripts); lần chạy lại PASS · 6/6 files, 50/50 tests, 6.44 s. React Router future-flag warnings; không có test fail. `node_modules` không được Git theo dõi. |
| Temporary React Testing Library fixture (`frontend/src/__w3ad1_pending_controls.test.jsx`), chạy `npm.cmd --prefix frontend test -- src/__w3ad1_pending_controls.test.jsx`; local Vite fixture page `http://127.0.0.1:45422/__w3ad1_fixture.html`; browser screenshot SCR-09 | Kiểm 06-A08 unknown availability và 09-A07 incomplete title mà không sửa source hoặc gửi request API | Lần đầu đặt test ngoài thư mục include của Vitest: FAIL, “No test files found”; chuyển tạm vào `frontend/src/` rồi chạy lại PASS · 2/2 assertions: unknown availability disable/reason/no create; incomplete title Confirm gọi `create(undefined)` (reproduces defect; test asserts hiện trạng, không phải PASS requirement). Screenshot được lưu từ component và fixture thật; harness/temp page đã xóa, server đã dừng. Không gửi request tới backend. |
| `Get-Content`/`ZipFile` đọc PA2 DOCX, `git log --all --follow`, `git hash-object`, mở Figma node `40:15875` | Truy nguồn baseline SCR-09 độc lập | PA2 SRS liên kết node tới Book Details / Reserve action và ghi dedicated modal chưa xác nhận; PA2 PNG SCR-06/SCR-09 cùng Git blob. Figma node không tải được nội dung trong phiên (401); visual modal baseline vẫn BLOCKED. |
| `git switch -c feature/W3-AD1-reader-audit`, `Copy-Item`, System.Drawing, kiểm tra Markdown/PNG, `git diff --stat`, `git diff --name-only`, `git diff --check`, `git status --short --untracked-files=all` | Lưu ảnh thực, đối soát cả file untracked | Danh mục bàn giao §3; chỉ docs, không stage. |
| `Stop-Process` với PID listener audit đã kiểm tra; `pg_ctl.exe -D pgdata -m fast -w stop`; `pg_isready.exe -p 5432` | Thu hồi runtime riêng | Đã dừng server audit, không dừng PostgreSQL nhóm. |

### 4.2 Kết quả kiểm thử thực tế / acceptance

| Kiểm chứng | Kỳ vọng | Actual / bằng chứng | Trạng thái |
|---|---|---|---|
| Coverage màn / control | 5 màn, không thiếu control PA3 | 5/5 mở được; 20/20 control ở audit §4. Cả 25 UI state ID PA4 được đối chiếu; không tuyên bố pass tất cả | PASS về coverage |
| 7 control trước đây chưa kết luận | Kiểm tra đủ 7, giải quyết tối đa độc lập | 01-A08 FAIL theo PA4 UI-05; 06-A08 PASS theo fixture; 09-A07 FAIL theo fixture; 05-A04/05-A13/06-A09/09-A08 vẫn BLOCKED | 3/7 kết luận; 4 PENDING |
| Baseline SCR-09 | Không dùng SCR-06 thay thế nếu thiếu căn cứ | PA2 DOCX trỏ node `40:15875` nhưng mô tả Book Details / Reserve action; dedicated modal chưa xác nhận. Lượt truy cập Figma 401. | BLOCKED |
| Sai lệch có bằng chứng | Từng ID có severity, ảnh thật/fixture, task sửa | 17/17; D09-02 có ảnh component fixture và assertion `create(undefined)` | PASS |
| File, Markdown links, ảnh | Link tương đối tồn tại, ảnh đọc được, số liệu khớp | Audit §4–9, 14 PNG, manifest §3 | PASS |
| Scope / logging | DOCS-only, AI usage có thật | Không có src/config/test trong thay đổi; dòng W3-AD1 trong AI log | PASS |
| PR / Nguyên cross-review | PR và review thực | Chưa tạo PR, chưa review hay ký | PENDING |

Không chạy lint, full backend suite, CI hay Lighthouse cho task DOCS này. Không lấy kết quả W2 làm kết quả hôm nay.

## 5. Vấn đề Tồn đọng & Rủi ro (Pending Issues & Risks)

- 17 sai lệch UI **đã kiểm**, chưa sửa theo freeze. D09-02 là request frontend thiếu `titleId` khi dùng incomplete-title fixture; không gọi backend nên không kết luận API defect. Không mở issue api-defect cho giới hạn sort hoặc lỗi mạng do test chủ động.
- Còn 4 blocker cần quyết định: (1) 05-A04 — PM/BA + BE chốt hai sort theo contract hay bốn sort theo PA3; (2) 05-A13 — Design/BA chốt checkbox hay All/Available Now pills; (3) 06-A09 — BA/PM + BE chốt enum `Inactive`, Barcode/Copy ID và Reserve hiện/ẩn/disabled; (4) 09-A08 — Design cung cấp frame/export modal chuẩn. PA2 DOCX trỏ node `40:15875` đến Book Details / Reserve action nhưng ghi rõ chưa xác nhận dedicated modal; node hiện không tải được (401). Không sử dụng ảnh SCR-06 thay cho modal.
- Các sai lệch đã kết luận: 01-A08 FAIL theo PA4 UI-05; 06-A08 PASS từ fixture kiểm unknown availability; 09-A07 FAIL vì Confirm với title thiếu ID gọi `create(undefined)`. Fixture test và file preview tạm đã được xóa sau khi xác minh; screenshot bằng chứng được giữ trong manifest.
- Board GitHub không xem được trong phiên; chưa thể khẳng định mã task chính thức cho RF. Safari không thuộc phép đo.

## 6. Người Tiếp nhận & Chuyển giao (Consumer & Downstream Handoff)

Nguyên đọc [audit §4–9](../../design/figma-audit-reader.md), kiểm ảnh ở từng dòng. Design/PM/BA/BE trả lời bốn câu hỏi ở phần 5 trước khi đóng các blocker; xác nhận RF có task backlog hiện hữu không. Nguyên review coverage, evidence (đặc biệt D09-02), severity và AC sửa. Audit có thể gửi review ngay ở trạng thái PARTIAL; chưa đủ căn cứ đóng blocker hoặc xác nhận toàn bộ baseline.

### Commit và PR đã soạn (chưa gửi)

- Commit: `docs(reader): record W3-AD1 Figma audit findings`
- PR title: `[W3-AD1][DOCS] Reader Figma Audit — SCR-01/05/06/09/11`
- **Description:** Tiếp tục W3-AD1 trên baseline `1566ab8`; không chạy lại toàn bộ audit. 5/5 màn, 50 control: 25 PASS, 21 FAIL, 4 BLOCKED, 0 NOT VERIFIED; 17 sai lệch (11 Medium, 6 Low), 14 PNG runtime/fixture, 7 nhóm fix đề xuất. Đối soát PA2 DOCX/Git history: node `40:15875` chỉ là Book Details/Reserve action, modal riêng chưa xác nhận; SCR-06/SCR-09 PA2 có cùng blob. Fixture test 2/2 assertions: 06-A08 PASS; 09-A07 FAIL (`create(undefined)`), có ảnh mới. PA4 UI-05 giải quyết C-01: 01-A08 FAIL. Sáu suite Reader 50/50 PASS. Còn bốn blocker: 05-A04, 05-A13, 06-A09, 09-A08. Docs/evidence only; source và backend không bị sửa/gọi. Nguyên review coverage, evidence, severity và AC; cross-review pending.
- **WBS:** W3-AD1 · **Type:** Documentation. **Evidence:** [audit](../../design/figma-audit-reader.md), [ảnh](../../design/screens/W3-AD1), handoff này. **AI:** Codex, [log PA5](../../pa5/08-ai-usage-log.md). **Traceability:** UC-01/05/06/09/10/11/12, BR-03/04/05/06, FR-F04/F06/F07. CI chưa chạy, human review pending.

## 7. Nhật ký Sử dụng AI (AI Usage Log)

| # | Công cụ AI | Tác vụ / Mục đích | Prompt tóm tắt | Kiểm chứng / hiệu chỉnh của con người |
|:-:|---|---|---|---|
| 1 | OpenAI Codex trong VS Code | Audit W3-AD1 và follow-up 7 control; truy nguồn SCR-09, lập bằng chứng fixture và cập nhật bàn giao | Hoàn thiện tối đa các BLOCKED/NOT VERIFIED bằng PA2/PA3/PA4, Figma, runtime và fixture; giữ blocker thật | Đã kiểm DOCX/Git history, runtime/test fixture 2/2, PNG, link và Git scope. Fixture/preview tạm bị xóa; giữ lại một PNG kiểm chứng. Không tuyên bố kiểm tay hoặc sign-off. Ánh/Nguyên chưa xác nhận. [Log PA5](../../pa5/08-ai-usage-log.md) |

## 8. Ký xác nhận & Nghiệm thu (Review & Sign-off)

- [x] Đọc nguồn PA2/PA3/PA4/W2 và quy trình; mở SCR-01, SCR-05, SCR-06, SCR-09, SCR-11 trên runtime.
- [x] 20 control PA3 đã được khảo sát; mỗi sai lệch có ID, ảnh, severity và AC sửa.
- [x] Tạo audit, kiểm tài liệu/ảnh, cập nhật AI log, tạo bàn giao; chỉ thay đổi DOCS.
- [ ] Đủ căn cứ nghiệm thu mọi variant và baseline (còn 4 dòng BLOCKED).
- [ ] Đã tạo PR.
- [ ] Nguyên đã review chéo.

**Owner:** Vũ Thị Ánh, chưa ký. **Peer:** Nguyên, pending cross-review. Không commit, push, merge hay tạo PR trong phiên này.
