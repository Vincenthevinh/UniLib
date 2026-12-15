# Báo cáo Bàn giao Kỹ thuật W3 (Handoff Report W3) — W3-VD1

---

## Thông tin Chung (Metadata)

* **Mã công việc (Task ID):** `W3-VD1`
* **Tên công việc:** Khung PA5 docx + phân công section
* **Loại task:** `DOCS` · D1 (T2 14/12/2026) · 2h
* **Người thực hiện (Owner):** Nguyễn Phan Thế Vinh — 23127520 — Backend Lead · PM · Auth / Users / Circulation / Dashboard
* **Người phản biện (Peer Reviewer):** Trần Hà Anh Quân — 24127228 — Fullstack Developer / Tech Lead *(Chờ review khi mở PR DOCS)*
* **Trạng thái:** Hoàn thành khung & phân công (Chờ mở PR `DOCS` riêng và xác nhận Update Field TOC trên MS Word/LibreOffice)
* **Tài liệu căn cứ & Phụ thuộc (Dependencies):**
  * Template PA5: `pa/PA5/PA5-Implementation-Testing-Deployment.docx`
  * Hợp đồng API & Baseline: `docs/api/contract-w2.md`, `docs/pa4/04a-tc-list.md`, `docs/pa3/06-ui-screen-specs.md`, `pa/PA2/img/`
  * Branch Git & PR: `[Chờ tạo nhánh docs/w3-vd1-pa5-framework · PR #TBD (chỉ chứa file DOCS)]`

---

## 1. Mục tiêu & Kết quả (Goal & Outcome)

* **Outcome đạt được:**
  1. Tạo [`pa/PA5/T05-PA5.docx`](../../../pa/PA5/T05-PA5.docx) từ template `pa/PA5/PA5-Implementation-Testing-Deployment.docx`, giữ nguyên 100% cấu trúc heading (`22/22` headings khớp hoàn toàn về text và style), gắn annotation `[Owner | Deadline | Source | Evidence]` cho từng section, điền khung bảng `Member Contribution Assessment` (4 thành viên T05) và dòng đầu tiên của `AI Usage Log`.
  2. Tạo thư mục [`docs/pa5/`](../docs/pa5/) gồm `README.md` (bảng phân công `section → owner → deadline`, quy trình chống conflict viết `.md` từ D1–D7 và merge vào docx ở D8, quy tắc dẫn link evidence) và **19 file `.md`** tương ứng từng section (`1 file .md / section`).
  3. Đảm bảo mỗi section có **đúng 1 owner** (Vinh / Quân / Nguyên / Ánh) với hạn rõ ràng từ `D1` đến `D7`, merge gate `D8 (21/12/2026)`.

---

## 2. Chi tiết Phân công & Quy tắc (Section Allocation & Evidence Rules)

* **Bảng phân công đầy đủ:** Xem [`docs/pa5/README.md`](../../pa5/README.md) (19 sections: Vinh 7, Quân 4, Nguyên 4, Ánh 4).
* **Quy tắc dẫn link Evidence:** Dùng đường dẫn tương đối trong repo, link GitHub PR `#` / tag, báo cáo `W3/W3-*.md`, hoặc ảnh/log tại `docs/pa5/evidence/`; không dùng đường dẫn local `C:\...`, không commit secret/PII.
* **Chiến lược chống conflict:** Thành viên chỉ viết vào file `.md` được giao trong `docs/pa5/` từ D1–D7; PM hợp nhất vào `pa/PA5/T05-PA5.docx` vào D8.

---

## 3. Danh sách File Thay đổi / Tạo mới (File Changes)

| Đường dẫn file | Loại thay đổi | Mô tả chi tiết thay đổi |
| :--- | :---: | :--- |
| `pa/PA5/T05-PA5.docx` | Tạo mới | Khung PA5 docx từ template, giữ 100% heading, gắn owner/deadline/evidence & bảng thành viên T05 |
| `docs/pa5/README.md` | Tạo mới | Bảng section → owner → deadline, quy trình D1–D8 và quy tắc dẫn link evidence |
| `docs/pa5/01-objectives.md` .. `08-ai-usage-log.md` | Tạo mới | 19 file markdown (1 file/section) kèm hướng dẫn template, owner và deadline |
| `docs/pa5/evidence/.gitkeep` | Tạo mới | Thư mục lưu bằng chứng (ảnh chụp, log) cho PA5 |
| `W3/W3-VD1.md` | Tạo mới | Báo cáo bàn giao công việc `W3-VD1` |

---

## 4. Lệnh đã chạy & Kết quả Kiểm chứng (Commands & Pass/Fail)

### 4.1 Lệnh đã chạy
```powershell
python "C:\Users\nguye\.gemini\antigravity\brain\a9e30cba-093d-4342-85ce-039208f6b8b8\scratch\gen_pa5.py"
python -c "import os, zipfile, docx; ..." # Kiểm tra khớp 100% heading, TOC XML và số lượng file docs/pa5/
```

### 4.2 Kết quả Pass / Fail
* **Heading khớp template 100%:** **PASS** (`22/22` headings khớp chính xác style và text với `pa/PA5/PA5-Implementation-Testing-Deployment.docx`).
* **Mỗi section đúng 1 owner & 1 file `.md`:** **PASS** (`19/19` section `.md` files + `docs/pa5/README.md` = `20` files).
* **Kiểm tra TOC XML:** **PASS (cấu trúc XML)** — trường `TOC` (`instrText`) được bảo toàn nguyên vẹn và `word/settings.xml` có `<w:updateFields w:val="true"/>`.

---

## 5. Lỗi / Tồn đọng còn lại (Remaining Issues)

* **Update Field TOC trên ứng dụng Word/LibreOffice:** Máy thực hiện hiện không cài đặt Microsoft Word (`Word.Application` COM chưa đăng ký) hoặc LibreOffice (`soffice`), do đó chưa render lại số trang TOC trực tiếp bằng GUI. Khi mở `pa/PA5/T05-PA5.docx` trên MS Word, chọn **Yes** khi được hỏi update fields (hoặc chuột phải mục lục → **Update Field** → **Update entire table**) để hiển thị danh sách mục lục và số trang.
* **Mở PR DOCS:** Chưa tạo branch/PR trên GitHub; khi tạo PR chỉ đưa các file tài liệu (`pa/PA5/T05-PA5.docx`, `docs/pa5/`, `W3/W3-VD1.md`), không gộp với các thay đổi ngoài phạm vi task.

---

## 6. Nhật ký Sử dụng AI (AI Usage Log)

| # | Công cụ AI | Tác vụ / Mục đích sử dụng | Câu lệnh chính (Prompt tóm tắt) | Đánh giá & Hiệu chỉnh của con người |
| :-: | :--- | :--- | :--- | :--- |
| 1 | Gemini 4 Hydrogen (Medium) | Khởi tạo khung `pa/PA5/T05-PA5.docx`, thư mục `docs/pa5/` (19 file `.md`), bảng phân công section và báo cáo `W3/W3-VD1.md` | "Tạo khung PA5 docx từ template, giữ nguyên heading, gắn owner từng section, quy tắc evidence, thư mục docs/pa5/ và W3/W3-VD1.md" | Đã chạy script kiểm tra đối chiếu 22/22 heading khớp 100% template, xác minh TOC XML và rà soát phân công 1 owner/section |

---

## 7. Ký xác nhận & Nghiệm thu (Review & Sign-off)

* **Người thực hiện:** Nguyễn Phan Thế Vinh (23127520) — Ngày `14/12/2026`
* **Người phản biện (Reviewer):** Trần Hà Anh Quân (24127228) — `[Chờ review qua PR DOCS]`
