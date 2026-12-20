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
| 4 | Nguyễn Phan Thế Vinh | Gemini 4 Hydrogen (Medium) | W3-VC2: Gắn `@TC-27..29, 36..38`, viết `backend/tests/integration/f05-f07.integration.test.js` (BVA renew ngày 14/15, overdue sort số học, BR-04, return Damaged/Lost), cập nhật `04a-tc-list.md` và `docs/reports/W3/W3-VC2.md` | Rà soát toàn bộ test & service (`loans.service.js`, `dashboard.service.js`); chạy `npm run lint` (0 errors, 0 warnings), `npm run test:db` (`19/19 suites, 411/411 PASS`), `npm run test:integration` (`3/3 suites, 6/6 PASS`) và `concurrency.test.js` pass 5/5 lần liên tiếp |
| 5 | Vũ Thị Ánh | OpenAI Codex (VS Code) | 20/12/2026 · W3-AD1: audit 5 màn Reader và xác minh tiếp 7 control; cập nhật [audit](../design/figma-audit-reader.md), [14 ảnh runtime/fixture](../design/screens/W3-AD1) và [handoff](../reports/W3/W3-AD1.md) | Đối chiếu PA2 DOCX/Figma link/Git history, PA3/PA4, runtime và fixture UI. Sáu suite Reader: 50/50 PASS; fixture tạm: 2/2 assertions PASS (unknown availability được chặn; incomplete title tái hiện create(undefined)); link/số liệu/14 PNG/Git scope được kiểm tra. Ghi 4 blocker còn lại; không sửa source, không gửi request fixture tới backend; Nguyên chưa review và chưa có xác nhận kiểm tay của thành viên. |
