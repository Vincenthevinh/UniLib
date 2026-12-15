# AI Usage Log

* **Owner (Duy nhất):** Nguyễn Phan Thế Vinh (23127520 — Backend Lead · PM)
* **Deadline:** **D7 (20/12/2026)** *(Merge vào `pa/PA5/T05-PA5.docx` tại D8 — 21/12/2026)*
* **Vị trí trong DOCX:** `Heading 1: AI Usage Log`
* **Quy tắc dẫn link Evidence:** Tuân thủ [`docs/pa5/README.md`](README.md) (dùng đường dẫn tương đối trong repo, link GitHub PR `#` / tag, hoặc file trong `docs/pa5/evidence/`; không dùng đường dẫn local `C:\...`, không commit secret/PII).

---

> **Hướng dẫn template:** Required in every PA (course GenAI policy). List each significant use of AI tools. Write “No AI tools were used” if none. Undisclosed AI use is treated as an academic integrity violation.

| # | Member | Tool | Task / purpose | How the output was verified and changed |
| :-: | :--- | :--- | :--- | :--- |
| 1 | Nguyễn Phan Thế Vinh | Gemini 4 Hydrogen (Medium) | Khởi tạo khung `pa/PA5/T05-PA5.docx`, cấu trúc `docs/pa5/` và bảng phân công section | Đối chiếu 100% heading với template `PA5-Implementation-Testing-Deployment.docx`, kiểm tra owner duy nhất và quy tắc evidence |
| 2 | Nguyễn Phan Thế Vinh | Gemini 4 Hydrogen (Medium) | W3-VC1: Cài đặt thu hồi JWT khi logout (`TC-09`), bổ sung `@TC-xx` mapping và bộ integration test `F01/F05` chạy trên PostgreSQL thật (`test:db`) | Rà soát code `tokenRevocation.js`, `auth.service.js`, `middlewares/auth.js`; chạy `npm run lint` (0 errors, 0 warnings) và `npm run test:db` pass 2 lần liên tiếp từ DB sạch |
| 3 | Nguyễn Phan Thế Vinh | Gemini 4 Hydrogen (Medium) | W3-VD2: Soạn thảo `docs/pa5/02-feature-status.md`, `docs/pa5/02-deviations.md`, đồng bộ `03b-implementation-feature-status.md` và báo cáo `docs/reports/W3/W3-VD2.md` | Đối chiếu trực tiếp với `04a-tc-list.md`, `05-traceability.md`, `08-changes-since-pa2.md`, `backend/app.js`, `loans.routes.js`, và chạy `npm --prefix backend test -- tests/unit` (`16/16 suites, 386/386 PASS`) để xác thực bằng chứng |
