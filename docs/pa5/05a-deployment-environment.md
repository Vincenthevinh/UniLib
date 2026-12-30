## Deployment Environment

* **Owner (Duy nhất):** Trần Hà Anh Quân (24127228 — Fullstack Developer / Tech Lead)
* **Deadline:** **D6 (19/12/2026)** *(Merge vào `pa/PA5/T05-PA5.docx` tại D8 — 21/12/2026)*
* **Vị trí trong DOCX:** `Heading 1: Deployment > Heading 2: Deployment Environment`
* **Quy tắc dẫn link Evidence:** Tuân thủ [`docs/pa5/README.md`](README.md) (dùng đường dẫn tương đối trong repo, link GitHub PR `#` / tag, hoặc file trong `docs/pa5/evidence/`; không dùng đường dẫn local `C:\...`, không commit secret/PII).

---

> **Hướng dẫn template:** Where and how the system is deployed (cloud service, free hosting, container); public URL and test accounts for the teaching staff. *(Không commit mật khẩu thật/PII cá nhân; chỉ ghi tài khoản demo/test dành cho giảng viên nếu được phép theo cấu hình demo).*

- **Hosting / Architecture:** React/Vite frontend on Vercel, Express API on Vercel Functions, managed PostgreSQL 16 on Supabase. The local Docker Compose environment is used for isolated integration and performance tests. See [deployment evidence](04-deployment.md).
- **Public URL:** [Frontend login](https://unilib-frontend-ten.vercel.app/login); [API health](https://unilib-backend.vercel.app/api/health).
- **Demo Test Accounts (for Teaching Staff):** Admin, Librarian and Reader accounts are required. Staging account availability and seed are not verified; credentials must be delivered privately by the authorized deployment operator.
- **Verification (30 Dec 2026):** frontend HTTP 200; API health HTTP 200 but reports database down; CORS preflight HTTP 204 for the expected origin. Authenticated smoke and active deployed commit cannot be confirmed. See [QC5](../reports/W3/W3-QC5.md) and [AC5](../reports/W3/W3-AC5.md). Do not treat a public HTTP response as end-to-end staging acceptance.

**Further recheck (30 Dec 2026):** three fresh health requests returned DB up; listing returned 30 titles and detail HTTP 200. Keyword and category filtering still returned HTTP 500. This is partial recovery, not full staging acceptance. Actual deployed SHA, DB migration state and authorized teaching-account smoke require deployment operator access. See [QC5 recovery plan](../reports/W3/W3-QC5.md).
