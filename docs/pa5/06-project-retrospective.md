# Project Retrospective

* **Owner (Duy nhất):** Nguyễn Phan Thế Vinh (23127520 — Backend Lead · PM)
* **Task:** `W3-VD4` — §1 Contribution + §5 Retrospective + merge PA5
* **Deadline:** **D8 (21/12/2026)** *(Merge vào `pa/PA5/T05-PA5.docx`)*
* **Vị trí trong DOCX:** `Heading 1: Project Retrospective`
* **Quy tắc dẫn link Evidence:** Tuân thủ [`docs/pa5/README.md`](README.md) (dùng đường dẫn tương đối trong repo, link GitHub PR `#` / tag, hoặc file trong `docs/pa5/evidence/`; không dùng đường dẫn local `C:\...`, không commit secret/PII).

---

## 1. Plan vs. Actual (Schedule, Effort, Scope vs. PA1)

Đối chiếu với kế hoạch gốc tại [`pa/PA1/PA1-ProjectProposal-Plan.md`](../../pa/PA1/PA1-ProjectProposal-Plan.md):

| Tiêu chí | Kế hoạch tại PA1 (Baseline) | Thực tế đến PA5 (`v1.0.0-pa5`) | Chênh lệch & Nguyên nhân |
| :--- | :--- | :--- | :--- |
| **Schedule (Tiến độ)** | Hoàn thành PA5 (**M5**) vào `2026-12-09` (Tuần 8) và Final (**M6**) vào `2026-12-16` (Tuần 9); tổng 11 tuần học kỳ. | Giai đoạn W3 triển khai từ D1 (`14/12/2026`) → D8 (`21/12/2026`), hoàn tất regression, tag `v1.0.0-pa5` và hợp nhất tài liệu đến `23/12/2026`. | Trễ **~1–2 tuần** so với mốc M5/M6 lạc quan tại PA1 do khối lượng tái cấu trúc repo (`W3-QC1`), đồng bộ dual-router parity (`W3-VC3`), và ổn định CI PostgreSQL/Playwright. |
| **Effort (Công sức)** | Tổng **318 person-hours** toàn dự án (PA5 = **91h**, Final = **16h**), trung bình `7.23 h/người/tuần`. | Riêng giai đoạn W3 ghi nhận **33 task** (`VC1–VC5`, `VD1–VD4`, `QC1–QC5`, `QD1–QD3`, `NC1–NC5`, `ND1–ND4`, `AC1–AC5`, `AD1–AD2`) với **~120h** thực tế. | **Vượt ~12%–15%** so với dự toán PA5+Final (`107h`) do chi phí kiểm thử hồi quy chéo (Unit + Integration + E2E ×2), audit Figma/a11y và viết handoff report tách bạch `CODE`/`DOCS`. |
| **Scope (Phạm vi)** | 6 tính năng Must-have (`F01–F06`), triển khai Render + Vercel, không phát triển ngoài phạm vi PA0. | Hoàn thành đầy đủ `F01–F06` và bổ sung `F07` (Reader Dashboard & Overdue Desk, `UC-12`, `SCR-11/12`), CI 5-job quality gate (`709+` checks), và kiến trúc triển khai **Vercel FE + Vercel BE Serverless + Supabase PostgreSQL 16**. | **Mở rộng có kiểm soát** ở `F07` và hạ tầng Vercel/Supabase; tuy nhiên vẫn còn **4/40 Master TC ở trạng thái Fail** (`TC-02/03` mã lỗi HTTP/contract `DEF-03`, `TC-39` `NFR-01` `P95 > 1000ms` `DEF-01`, `TC-40` `DEF-02/06`) và smoke staging có xác thực còn bị chặn (`W3-AC5`, `W3-NC5`). |

---

## 2. What Went Well / What Did Not Go Well / What We Would Do Differently

### 2.1 What Went Well (Điểm làm tốt)
1. **Phân rã WBS rõ ràng & tách bạch `CODE` vs `DOCS`:** Mỗi task W3 đều có 1 owner duy nhất, handoff report chuẩn hóa trong `docs/reports/W3/`, giúp không xảy ra xung đột sửa file nhị phân `T05-PA5.docx` trước D8.
2. **Bảo vệ tính toàn vẹn dữ liệu & Contract:** Giao dịch PostgreSQL + row-level locking (`SELECT ... FOR UPDATE`), FIFO/72h hold và `contract-w2.md` được giữ nguyên vẹn; không che giấu bug bằng mock fallback hay sửa expected output (`36/40` Master TC Pass, `8` defects được ghi nhận minh bạch).
3. **CI Quality Gate tự động hóa cao:** Pipeline GitHub Actions (`repository-checks`, `server-ci`, `client-ci`, `e2e`, `quality-gate`) chạy ổn định trên PostgreSQL 16 cô lập, đạt >96% line coverage tầng service backend và >89–90% frontend.

### 2.2 What Did Not Go Well (Điểm chưa tốt)
1. **Đồng bộ giữa API Contract, Dual Router và Frontend:** Sự tồn tại song song của `backend/routes/` (`/api/*`) và `backend/src/modules/` (`/api/v1/*`) tạo ra độ trễ phát hiện lệch payload (`W3-VC3`) và lỗi `DEF-03` (`TC-02/03` mã lỗi runtime).
2. **Kiểm thử hiệu năng (`NFR-01` / `TC-39`) thực hiện quá muộn:** Chạy `k6` trên 10,000 đầu sách ở cuối PA4/PA5 mới phát hiện `P95 = 1.11s` (PA4) và `9.47s` (local Docker Windows `W3-QC5`) do truy vấn `listBooks` tải toàn bộ ID về trước khi phân trang.
3. **Thiếu bước xác thực Staging End-to-End sớm:** Dù backend/frontend đã deploy lên Vercel + Supabase, thiếu credential staging được cấp sẵn cho QA/FE khiến `W3-AC5` và `W3-NC5` không thể hoàn tất smoke test có đăng nhập trên URL công khai.
4. **Áp lực dồn vào D7–D8:** Nhiều task phụ thuộc nhau (như `VD3`, `ND2`, `ND3`, `ND4`, `VC5`) dồn sát ngày 23/12, làm tăng rủi ro nghẽn cổ chai ở bước hợp nhất cuối cùng.

### 2.3 What We Would Do Differently (Bài học cải tiến)
1. **Chốt OpenAPI schema làm Single Source of Truth từ sớm** và sinh/kiểm tra contract test tự động ngay khi mở PR backend.
2. **Đưa smoke test staging & `k6` benchmark vào CI/CD định kỳ từ giữa pha code**, không đợi đến ngày đóng băng mới đo hiệu năng và kiểm tra tài khoản seed trên staging.
3. **Thiết lập quy tắc review kỹ thuật bắt buộc có inline comment** (khắc phục điểm yếu `AC-03` khi nhiều PR chỉ có approve trống hoặc text hội thoại chung).

---

## 3. Waterfall vs. Scrum Reflection

### 3.1 Vấn đề phát sinh từ quy trình Waterfall
Dự án UniLib áp dụng mô hình Waterfall theo 5 pha học phần (PA1 → PA5). Cách tiếp cận tuần tự này bộc lộ 4 hạn chế rõ rệt:
* **Phát hiện rủi ro tích hợp muộn:** Thiết kế C4/API/ERD ở PA3 và Test Case ở PA4 tách rời khỏi code thực tế ở PA5. Khi ghép nối thật trong W3 mới lộ ra các lệch pha như dual-router (`DEV-02`), mismatch mã lỗi (`DEF-03`), và thiếu ảnh Figma chính thức cho `SCR-10`.
* **Phát hiện lỗi phi chức năng (NFR) ở cuối chu kỳ:** Hiệu năng tìm kiếm 10,000 sách (`TC-39`) chỉ được kiểm tra sau khi code xong toàn bộ tính năng, không còn đủ thời gian tái cấu trúc truy vấn SQL trước hạn nộp.
* **Nút thắt "Big-Bang Merge" ở D8:** Toàn bộ tài liệu `.md` phải chờ đồng bộ với bản regression cuối cùng (`v1.0.0-pa5`) rồi mới hợp nhất vào `T05-PA5.docx`.
* **Khó cập nhật ngược tài liệu thiết kế:** Khi phát sinh thay đổi thực tế (như chuyển từ Render sang Vercel + Supabase), nhóm phải viết mục `Deviations` và cập nhật lại nhiều báo cáo phụ thuộc.

### 3.2 Những gì sẽ thay đổi nếu áp dụng Scrum
Nếu UniLib vận hành theo Scrum (ví dụ **4 Sprint × 2 tuần**):
1. **Vertical Slices mỗi Sprint:** Ngay Sprint 1 hoàn thành `F01` (Auth/RBAC) từ DB → API → React UI → E2E → Deploy staging; Sprint 2–3 giao `F02–F06`, giúp phát hiện lệch contract hoặc lỗi UI ngay trong Sprint Review thay vì dồn sang cuối kỳ.
2. **Definition of Done (DoD) gắn với Staging & NFR:** Mỗi User Story chỉ đạt `Done` khi có unit/E2E test xanh, chạy trên staging với tài khoản test xác thực và đạt ngưỡng NFR (`P95 ≤ 1s`) cho các endpoint tìm kiếm.
3. **Sprint Retrospective liên tục:** Các vấn đề như thiếu inline code review hay thiếu seed staging sẽ được phát hiện và sửa ngay sau Sprint 1, thay vì ghi nhận ở cuối dự án.

---

## 4. AI Tools Reflection

### 4.1 Lợi ích (How AI Helped)
* **Tăng tốc triển khai & kiểm thử:** AI (Gemini Hydrogen, OpenAI Codex, Copilot SDK, ChatGPT) hỗ trợ nhanh việc viết unit/integration test (`434` backend tests, `262` frontend tests), rà soát RTM/TC mapping (`@TC-xx`), tái cấu trúc thư mục (`W3-QC1`), và tạo script kiểm chứng (`smoke-staging.js`, `seed-teaching.js`).
* **Chuẩn hóa tài liệu & đối chiếu chéo:** Hỗ trợ tổng hợp dữ liệu từ nhiều file handoff W3, đối chiếu log CI GitHub Actions và kiểm tra chính tả/định dạng Markdown.

### 4.2 Rủi ro & Sai sót từng gặp (How AI Hurt / Pitfalls)
* **Lệch baseline giữa các phiên song song:** Khi nhiều thành viên dùng AI trên các nhánh song song, một số bản nháp ban đầu trích dẫn số liệu cũ (ví dụ `709` vs `718` test invocations, `253` vs `262` frontend tests) nếu không kiểm tra kỹ SHA `main`.
* **Nguy cơ "ảo giác hoàn thành" (False PASS):** Nếu prompt không ràng buộc chặt, AI có xu hướng kết luận `PASS` hoặc bỏ qua các điều kiện chưa chạy (như staging smoke bị chặn `401` hoặc `DEF-01` chưa fix).
* **Khác biệt định dạng & đặt tên file:** Các phiên AI độc lập tạo ra một số file trùng vai trò trong `docs/pa5/` (ví dụ `02-feature-status.md` song song `03b-...`, `07-ai-usage-log.md` song song `08-ai-usage-log.md`), đòi hỏi PM phải rà soát lại khi merge.

### 4.3 Bài học Rút ra (Key Learnings)
1. **Verify-First, Zero-Trust Output:** Mọi con số, link PR, SHA và trạng thái `PASS/FAIL` do AI tạo ra đều phải được kiểm chứng trực tiếp bằng lệnh thực tế (`npm test`, `git log`, `gh run view`) và giữ nguyên sự thật (`NOT RUN` / `BLOCKED` / `FAIL`) thay vì làm đẹp báo cáo.
2. **Ràng buộc ngữ cảnh chuẩn (`AGENTS.md` / `contract-w2.md`):** Cung cấp file rule và contract cố định giúp AI không tự ý sửa expected output hoặc phá vỡ kiến trúc.
3. **Minh bạch học thuật:** Ghi nhận đầy đủ các lần sử dụng AI có ý nghĩa vào [`08-ai-usage-log.md`](08-ai-usage-log.md) kèm bước kiểm tra của con người.
