# Báo cáo Bàn giao Kỹ thuật W3 (Handoff Report W3) — W3-VD4

---

## Thông tin Chung (Metadata)

* **Mã công việc (Task ID):** `W3-VD4`
* **Tên công việc:** §1 Contribution + §5 Retrospective + merge PA5
* **Loại task:** `DOCS` · D8 · T2 21/12 · 4h (thực tế: 23/12/2026)
* **Người thực hiện (Owner):** Nguyễn Phan Thế Vinh (23127520) — Backend Lead · PM · Auth / Users / Circulation / Dashboard
* **Người phản biện (Peer Reviewer):** Trần Hà Anh Quân (24127228) *(Chờ peer-review trước khi nộp)*
* **Baseline `main`:** `e5efe2f` (sau `PR #190` `W3-ND4`, tag `v1.0.0-pa5` tại `4fed2a3`)
* **Branch Git & PR:** `[Chờ tạo nhánh/PR DOCS riêng cho W3-VD4]`

---

## 1. Mục tiêu & Kết quả (Outcome)

1. **Chốt bảng Đóng góp Thành viên (`docs/pa5/02-member-contribution.md`):**
   * Chốt tỷ lệ đóng góp **25.0% mỗi thành viên (tổng 100.0%)** cho 4 thành viên nhóm T05, khớp phân bổ WBS trên GitHub Projects board (33 W3 tasks, ~120h).
   * Mỗi thành viên đều có **≥ 7 PR đã merge** và **≥ 7 báo cáo bàn giao `docs/reports/W3/W3-*.md`** làm bằng chứng kiểm chứng (vượt yêu cầu tối thiểu ≥ 3 evidence links).
2. **Hoàn thiện Project Retrospective (`docs/pa5/06-project-retrospective.md`):**
   * Đối chiếu **Plan vs. Actual** (Schedule, Effort, Scope) so với baseline `pa/PA1/PA1-ProjectProposal-Plan.md`.
   * Tổng hợp **What Went Well / What Did Not Go Well / What We Would Do Differently**.
   * Phân tích **Waterfall vs. Scrum** và bài học **AI Tools** (lợi ích, rủi ro lệch baseline/false PASS, quy tắc kiểm chứng thực tế).
3. **Hợp nhất toàn bộ PA5 vào `pa/PA5/T05-PA5.docx`:**
   * Bám sát trực tiếp template `pa/PA5/PA5-Implementation-Testing-Deployment-template.docx`: giữ nguyên toàn bộ trang bìa, TOC, font chữ, cỡ chữ mặc định của template, phần `Objectives` không đánh số, và các Heading 1/2 + 7 bảng sẵn có của template (chỉ thay thế placeholder và điền nội dung).
   * Đánh số tự động đúng thứ tự: `Objectives` (không đánh số), `1. Member Contribution Assessment`, `2. Implementation` (`2.1`–`2.5`), `3. Testing` (`3.1`–`3.6`), `4. Deployment` (`4.1`–`4.3`), `5. Project Retrospective` (`5.1`–`5.4`), `6. Project Presentation`, `7. AI Usage Log`, cùng các mục con hợp lệ không nhảy cấp.
   * Bật `<w:updateFields w:val="true"/>` trong `word/settings.xml` để cập nhật Table of Contents khi mở file; kiểm tra không còn placeholder `<...>` (chỉ còn 2 chuỗi kỹ thuật `<uc>-<name>.spec.ts` và `<1%`).
4. **Hoàn thiện 5 Slide Project Management + Retrospective (`docs/pa5/presentation/W3-VD4-pm-retrospective.pptx`):**
   * 5 slide 16:9 (`13.333 × 7.5 in`, đồng bộ kích thước với `W3-ND4-testing.pptx`) kèm speaker notes: (1) Team Structure & Contribution 100%, (2) Plan vs. Actual vs. PA1, (3) Risk Management R1–R6 Review, (4) Retrospective & Waterfall vs. Scrum, (5) AI Tools Reflection & Golden Rules.

---

## 2. Danh sách File Thay đổi / Tạo mới (File Changes)

| Đường dẫn file | Loại thay đổi | Mô tả chi tiết |
| :--- | :---: | :--- |
| `docs/pa5/02-member-contribution.md` | Cập nhật | Chốt bảng đóng góp 100% (25.0% × 4) kèm ≥ 7 PRs & W3 handoffs mỗi thành viên |
| `docs/pa5/06-project-retrospective.md` | Cập nhật | Viết đầy đủ Plan vs. Actual (PA1), Well/Not Well/Improve, Waterfall vs. Scrum, AI Reflection |
| `docs/pa5/08-ai-usage-log.md` | Cập nhật | Bổ sung entry `#30` ghi nhận AI usage cho `W3-VD4` |
| `pa/PA5/T05-PA5.docx` | Cập nhật | Hợp nhất toàn bộ section từ `docs/pa5/*.md` trực tiếp trên template PA5 (`337` paragraphs, `27` tables), giữ nguyên font/cỡ chữ và đánh số chuẩn |
| `docs/pa5/presentation/W3-VD4-pm-retrospective.pptx` | Tạo mới | Bộ 5 slide Project Management + Retrospective kèm speaker notes |
| `docs/reports/W3/W3-VD4.md` | Tạo mới | Báo cáo bàn giao công việc `W3-VD4` |

*(Ghi chú: Không chỉnh sửa bất kỳ file code, test, schema hay config nào; PR chỉ chứa tài liệu `DOCS`.)*

---

## 3. Lệnh đã chạy & Kết quả Kiểm chứng (Commands & Pass/Fail)

### 3.1 Lệnh đã chạy
```powershell
python .../assemble_pa5.py
python .../verify_pa5_docx.py
python .../build_vd4_slides.py
git diff --check
git status -sb
```

### 3.2 Kết quả Pass / Fail
* **`assemble_pa5.py`:** **PASS** — sinh `pa/PA5/T05-PA5.docx` trực tiếp trên template (`337` paragraphs, `27` tables), giữ nguyên font/cỡ chữ template và bật `updateFields` cho TOC.
* **`verify_pa5_docx.py`:** **PASS** — xác nhận `Objectives` không đánh số, các mục `1.`..`7.` và mục con đánh số đúng thứ tự, không nhảy cấp; không còn placeholder `<...>`.
* **`build_vd4_slides.py`:** **PASS** — sinh `docs/pa5/presentation/W3-VD4-pm-retrospective.pptx` (5 slides 16:9, speaker notes đầy đủ).
* **`git diff --check`:** **PASS** — exit code `0`, không có lỗi whitespace hoặc conflict marker.

---

## 4. Lỗi / Tồn đọng còn lại (Remaining Issues)

1. **Cập nhật TOC hiển thị & xuất PDF trên máy có Microsoft Word / LibreOffice:** Môi trường hiện tại không cài Word COM hay LibreOffice (`NO_WORD_COM`), nên `<w:updateFields w:val="true"/>` đã được cấu hình trong `T05-PA5.docx` để Word tự cập nhật TOC khi mở; cần mở bằng Microsoft Word nhấn `Update Field` (nếu được hỏi) và xuất PDF trước khi nộp Moodle.
2. **Trạng thái file template trong working tree:** `pa/PA5/PA5-Implementation-Testing-Deployment.docx` đang ở trạng thái deleted (`D`) và `pa/PA5/PA5-Implementation-Testing-Deployment-template.docx` ở trạng thái untracked (`??`) từ trước khi bắt đầu task; giữ nguyên hiện trạng để không tác động ngoài phạm vi `W3-VD4`.
3. **Peer Review & PR:** Cần tạo nhánh/PR `DOCS` riêng và nhờ **Trần Hà Anh Quân (`24127228`)** peer-review trước khi merge/nộp.

---

## 5. Nhật ký Sử dụng AI & Ký xác nhận (AI Usage & Reviewer Sign-off)

* **AI Usage:** Đã ghi nhận tại [`docs/pa5/08-ai-usage-log.md`](../../pa5/08-ai-usage-log.md) (entry `#30` — Gemini Hydrogen (Medium)), kiểm chứng trực tiếp đối chiếu `PA1-ProjectProposal-Plan.md`, `git log`, `docs/reports/W3/W3-*.md`, `verify_pa5_docx.py` và `git diff --check`.
* **Peer Reviewer:** Trần Hà Anh Quân (`24127228`) — *Pending review*.
* **PR Link:** *Pending PR creation*.
