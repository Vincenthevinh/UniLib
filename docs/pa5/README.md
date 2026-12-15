# PA5 — Phân công Section & Quy trình Soạn thảo (`docs/pa5/`)

**Dự án:** UniLib — University Library Management System (Nhóm T05)  
**Giai đoạn:** PA5 · Implementation, Testing & Deployment (W3: D1 14/12 → D8 21/12)  
**Tài liệu đích:** [`pa/PA5/T05-PA5.docx`](../../pa/PA5/T05-PA5.docx) (khung từ [`pa/PA5/PA5-Implementation-Testing-Deployment.docx`](../../pa/PA5/PA5-Implementation-Testing-Deployment.docx))  
**Kho lưu trữ:** `https://github.com/Vincenthevinh/UniLib`  
**Cấu trúc đích tham chiếu:** `backend/`, `frontend/`, `database/`, `deployment/`, `docs/`

---

## 1. Nguyên tắc Làm việc & Phòng tránh Conflict (D1 → D8)

> **Rủi ro chính:** Nhiều thành viên cùng sửa trực tiếp file nhị phân `pa/PA5/T05-PA5.docx` sẽ gây merge conflict không thể giải quyết trên Git.

1. **Viết độc lập bằng Markdown:** Từ **D1 → D7**, mỗi thành viên chỉ chỉnh sửa file `.md` thuộc section mình sở hữu trong thư mục `docs/pa5/`. Tuyệt đối **không** sửa trực tiếp `pa/PA5/T05-PA5.docx` trước D8.
2. **Đúng 1 Owner / Section:** Mỗi section chỉ có **1 người chịu trách nhiệm chính (Owner)** về nội dung, bằng chứng và tiến độ theo bảng phân công bên dưới.
3. **Merge tập trung ở D8:** Sau khi tất cả section hoàn tất vào cuối **D7 (20/12)**, PM (**Nguyễn Phan Thế Vinh**) sẽ tổng hợp toàn bộ nội dung từ `docs/pa5/*.md` vào `pa/PA5/T05-PA5.docx` vào **D8 (21/12)**, chạy `Update Field` cho Table of Contents và xuất bản PDF nộp bài.
4. **Tách bạch PR:** Task `DOCS` chỉ chứa tài liệu (`docs/`, `pa/`, `W3/*.md`); không gộp code/test/config chung một PR với task `DOCS`.
5. **Tham chiếu chuẩn:** Mọi nội dung phải bám sát `docs/api/contract-w2.md`, `docs/pa4/04a-tc-list.md`, `docs/pa3/06-ui-screen-specs.md` và thiết kế Figma trong `pa/PA2/img/`. Không tự ý đổi expected output để khớp bug; lỗi API phải mở GitHub Issue gắn nhãn `api-defect`.

---

## 2. Quy tắc Dẫn Link Evidence (Evidence Linking Rules)

Mọi số liệu, trạng thái `Done / Pass`, và đánh giá đóng góp trong PA5 **bắt buộc** phải có bằng chứng kiểm chứng được. Tuân thủ 5 quy tắc sau:

| Loại bằng chứng | Định dạng chuẩn khi viết trong `.md` | Ví dụ hợp lệ | Không hợp lệ |
| :--- | :--- | :--- | :--- |
| **File trong repo** | Đường dẫn tương đối từ repo root hoặc từ `docs/pa5/` | `W3/W3-VD1.md`, `backend/src/modules/auth/auth.service.js` | `C:\Users\...\file.js`, `file:///F:/...` |
| **Pull Request / Issue** | Markdown link tới GitHub PR/Issue kèm mã số | `[PR #152](https://github.com/Vincenthevinh/UniLib/pull/152)` | Chỉ ghi `"đã merge PR"` không có số |
| **Release Tag / Commit** | Tên tag hoặc short SHA (7 ký tự) kèm URL GitHub | `` `v0.5-pa5` `` (`https://github.com/Vincenthevinh/UniLib/releases/tag/v0.5-pa5`) | `"bản mới nhất trên máy"` |
| **Báo cáo W3 (Handoff)** | Link tới file báo cáo công việc W3 tại thư mục `docs/reports/W3/` | `[W3-VD1](../reports/W3/W3-VD1.md)` | Link trỏ về nháp cá nhân ngoài repo |
| **Ảnh chụp / Log kiểm thử** | Lưu tại `docs/pa5/evidence/<tên-file>` (PNG/TXT/MD), đặt tên theo `<task-id>-<mo-ta>.<ext>` | `docs/pa5/evidence/W3-Q1-ci-pass.png` | Dán ảnh base64 quá lớn hoặc thiếu chú thích |

> **Bảo mật & Liêm chính:** Tuyệt đối **không** commit mật khẩu thật, token, API key, `.env` thật hoặc dữ liệu cá nhân (PII) vào tài liệu hay ảnh chụp. Mọi hỗ trợ từ GenAI phải được ghi nhận trung thực vào mục **AI Usage Log**.

---

## 3. Bảng Phân công Section → Owner → Deadline

**Thành viên nhóm T05:**
* **Vinh** — Nguyễn Phan Thế Vinh (`23127520`) — Backend Lead · PM · Auth / Users / Circulation / Dashboard
* **Quân** — Trần Hà Anh Quân (`24127228`) — Fullstack Developer / Tech Lead · CI/CD & Deployment
* **Nguyên** — Nguyễn Thanh Thảo Nguyên (`24127469`) — Business Analyst (BA) / QA · Staff & Admin Frontend
* **Ánh** — Vũ Thị Ánh (`24127324`) — UI/UX Designer / Frontend Architect · E2E & Media

| STT | Heading trong `T05-PA5.docx` | Level | File Markdown (`docs/pa5/`) | Owner (Duy nhất) | Deadline | Trạng thái |
| :-: | :--- | :---: | :--- | :--- | :---: | :---: |
| 1 | `Objectives` | H1 | [`01-objectives.md`](01-objectives.md) | **Vinh** | **D1** (14/12) | Khởi tạo khung |
| 2 | `Member Contribution Assessment` | H1 | [`02-member-contribution.md`](02-member-contribution.md) | **Vinh** | **D7** (20/12) | Chờ tổng hợp W3 |
| 3 | `Implementation` → `Source Code and Structure` | H2 | [`03a-implementation-source-structure.md`](03a-implementation-source-structure.md) | **Quân** | **D5** (18/12) | Chưa bắt đầu |
| 4 | `Implementation` → `Feature Status` | H2 | [`03b-implementation-feature-status.md`](03b-implementation-feature-status.md) | **Vinh** | **D6** (19/12) | Chưa bắt đầu |
| 5 | `Implementation` → `Coding Standards and Code Review` | H2 | [`03c-implementation-coding-standards.md`](03c-implementation-coding-standards.md) | **Quân** | **D6** (19/12) | Chưa bắt đầu |
| 6 | `Implementation` → `Static Analysis` | H2 | [`03d-implementation-static-analysis.md`](03d-implementation-static-analysis.md) | **Ánh** | **D6** (19/12) | Chưa bắt đầu |
| 7 | `Implementation` → `Deviations from the Design` | H2 | [`03e-implementation-deviations.md`](03e-implementation-deviations.md) | **Nguyên** | **D6** (19/12) | Chưa bắt đầu |
| 8 | `Testing` → `Test Execution Summary` | H2 | [`04a-testing-execution-summary.md`](04a-testing-execution-summary.md) | **Vinh** | **D6** (19/12) | Chưa bắt đầu |
| 9 | `Testing` → `Test Case Results` | H2 | [`04b-testing-case-results.md`](04b-testing-case-results.md) | **Nguyên** | **D6** (19/12) | Chưa bắt đầu |
| 10 | `Testing` → `Defect List` | H2 | [`04c-testing-defect-list.md`](04c-testing-defect-list.md) | **Nguyên** | **D6** (19/12) | Chưa bắt đầu |
| 11 | `Testing` → `Unit Tests and Coverage` | H2 | [`04d-testing-unit-coverage.md`](04d-testing-unit-coverage.md) | **Vinh** | **D5** (18/12) | Chưa bắt đầu |
| 12 | `Testing` → `Automated System Tests` | H2 | [`04e-testing-automated-system.md`](04e-testing-automated-system.md) | **Ánh** | **D6** (19/12) | Chưa bắt đầu |
| 13 | `Testing` → `Continuous Integration` | H2 | [`04f-testing-ci.md`](04f-testing-ci.md) | **Quân** | **D5** (18/12) | Chưa bắt đầu |
| 14 | `Deployment` → `Deployment Environment` | H2 | [`05a-deployment-environment.md`](05a-deployment-environment.md) | **Quân** | **D6** (19/12) | Chưa bắt đầu |
| 15 | `Deployment` → `Release and User Guide` | H2 | [`05b-deployment-release-guide.md`](05b-deployment-release-guide.md) | **Nguyên** | **D7** (20/12) | Chưa bắt đầu |
| 16 | `Deployment` → `Working Software Video` | H2 | [`05c-deployment-working-video.md`](05c-deployment-working-video.md) | **Ánh** | **D7** (20/12) | Chưa bắt đầu |
| 17 | `Project Retrospective` | H1 | [`06-project-retrospective.md`](06-project-retrospective.md) | **Vinh** | **D7** (20/12) | Chưa bắt đầu |
| 18 | `Project Presentation` | H1 | [`07-project-presentation.md`](07-project-presentation.md) | **Ánh** | **D7** (20/12) | Chưa bắt đầu |
| 19 | `AI Usage Log` | H1 | [`08-ai-usage-log.md`](08-ai-usage-log.md) | **Vinh** | **D7** (20/12) | Chưa bắt đầu |

> **Cột mốc hợp nhất (Merge Gate):** **D8 (21/12/2026)** — Vinh hợp nhất toàn bộ 19 file `.md` vào `pa/PA5/T05-PA5.docx`, cập nhật Table of Contents (`Update Field`), kiểm tra không còn placeholder và xuất bản PDF.
