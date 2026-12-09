# PA4 §2.3 — Test Types (Functional, Non-functional, Regression)

**Owner:** Trần Hà Anh Quân (24127228) · Q6-W2
**Căn cứ:** PA2 frozen requirements, API contract W2, `02-test-levels.md`, `02-test-environment-data.md`, `02c-entry-exit-defects-schedule.md`, `02g-ui-nfr-approach.md`.

Test type mô tả mục đích kiểm thử, khác với test level mô tả phạm vi đối tượng. Một test có thể thuộc nhiều loại, ví dụ checkout concurrency vừa là integration test vừa là kiểm thử tính toàn vẹn.

| Loại kiểm thử | Phạm vi và mục tiêu | Phương pháp / công cụ | Tiêu chí đạt |
|---|---|---|---|
| Functional | F01–F07, BR-01..10; login, catalog/copies, search, circulation, FIFO, dashboard | Jest/Supertest, PostgreSQL thật, EP/BVA, decision tables, state transition, smoke HTTP | Status, payload, dữ liệu lưu trữ và state transition đúng contract; không vi phạm BR |
| Security | NFR-03/04, RBAC, dữ liệu nhạy cảm, input validation | Token thiếu/sai/hết hạn, sai role, tài khoản inactive, bcrypt checks, error envelope | 401/403 đúng; bcrypt cost >=10; không lộ mật khẩu/hash |
| Data integrity/concurrency | NFR-05, transaction và row locking | Concurrent checkout/return/reservation; kiểm tra active loan/hold, rollback | 0 duplicate/conflicting states quan sát được, FIFO đúng |
| Performance/load | NFR-01 (API), NFR-02 (UI) | k6, 100 VUs/10.000 titles; Lighthouse cold-load samples | Search P95 <=1.000 ms; LCP P90 <=2.500 ms, theo cấu hình chuẩn đã duyệt |
| Accessibility/compatibility | NFR-06/07, SCR-01..12 | Lighthouse, keyboard/contrast, browser matrix 1024–1920 px | A11y >=85, contrast >=4.5:1; không tràn/cắt UI, không hỏng luồng |
| Recovery/robustness | NFR-08, malformed/oversize payload, API outage | DB reset/migrate/seed có đo thời gian, error-state tests, network failure | Restore <300 s, UI không crash và có lỗi rõ ràng |
| Regression | Tất cả luồng đã chạy, sau mỗi thay đổi | Jest, Vitest, coverage gate, integration suite, smoke demo | Hai lần pass liên tiếp; services >=80% aggregate trên lines/statements/functions/branches; 0 P0/P1 trước release |
| Smoke / acceptance | 5 flow F1..F5, 3 role, demo deploy | HTTP thật qua reverse proxy; browser walkthrough và peer UAT | Hai lần smoke trên dữ liệu sạch; consumer xác nhận UI và release gate |

## Evidence và giới hạn

- Q5: 368/368 Jest tests và 190/190 Vitest tests đều pass hai lần; aggregate services 95,10% lines/statements, 82,94% branches, 97,33% functions. Restore isolated DB 6,72 s và 6,78 s. Xem `src/W2/Q5-W2.md`.
- Q6: demo local chạy Node 22 + PostgreSQL 16 + production React bundle, smoke 5 flow qua HTTP thật hai lần. Seed check xác minh bcrypt, role, dữ liệu demo. Xem `src/W2/Q6-W2.md`.
- Các kết quả coverage và smoke không chứng minh toàn bộ NFR. NFR-01/02/06/07, full E2E browser matrix, peer UAT và release gate do owner tương ứng đo/duyệt riêng. Không đánh dấu PASS khi thiếu evidence.
- Kết quả thực thi phải ghi ngày, commit, dataset, môi trường, expected/actual, pass/fail, evidence link và defect nếu có. Không nhập log chứa secret vào PA4.

Vinh tổng hợp vào mục Test Types của PA4; nếu số mục trong tài liệu V4 khác kế hoạch W2, PM thống nhất heading khi compile. Phần UI NFR của Ánh được giữ nguyên.
