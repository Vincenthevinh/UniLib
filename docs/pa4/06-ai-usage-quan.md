# PA4 §6 — AI Usage Log (Quân)

**Thành viên:** Trần Hà Anh Quân · 24127228 · Fullstack Developer / Tech Lead
**Phạm vi:** Q1–Q6 W2. Nhật ký tổng hợp từ handoff của từng task; không đại diện cho các thành viên khác.

| Task | Công cụ AI | Mục đích / yêu cầu tóm tắt | Cách kiểm chứng, giới hạn | Evidence |
|---|---|---|---|---|
| Q1 | ChatGPT GPT-6.2 + Q1 coding connector | Audit W1, DB clean clone, demo seed, test infra, soạn Test Levels | Đối chiếu contract; npm ci, lint, migrate/seed, design checks, hai lượt Jest trên DB riêng; review người dùng còn chờ | [Q1-W2](../reports/W2/Q1-W2.md) |
| Q2 | ChatGPT GPT-6.2 + Q1 connector | Catalog/Copies CRUD, search, BR-09, EP/BVA | Đọc source và diff, lint, migration/index check và hai lượt test PostgreSQL | [Q2-W2](../reports/W2/Q2-W2.md) |
| Q3 | ChatGPT GPT-6.2 + Q1 connector | FIFO reservation, legacy routes, expiry/cancel/pickup, state transition | Đọc service/contract, kiểm thử trạng thái và race trên DB thật, hai lượt regression | [Q3-W2](../reports/W2/Q3-W2.md) |
| Q4 | ChatGPT + Q1 connector | Audit API hardening, DTO/CORS, OpenAPI, index và môi trường test | Lint, 366/366 test hai lần, kiểm tra 25 indexes/6 FKs; contract discrepancy được ghi nhận, không đổi mã lỗi tùy ý | [Q4-W2](../reports/W2/Q4-W2.md) |
| Q5 | ChatGPT GPT-6.2 + Q1 connector | FE support, service coverage, TC-06..10 | Phát hiện fixture ngày cố định và sửa thời gian tương đối; thực thi 368 backend/190 frontend tests hai lần; coverage, lint và build | [Q5-W2](../reports/W2/Q5-W2.md) |
| Q6 | ChatGPT GPT-6.2 + Q1 connector | Deploy demo local, smoke suite, Test Types và backend handoff | Đối chiếu endpoint và payload; build Docker thật, migrate/seed, chạy smoke HTTP hai lần trên dữ liệu sạch, restore fixture; kết quả browser ghi trong handoff | [Q6-W2](../reports/W2/Q6-W2.md) |

AI hỗ trợ phân tích, đề xuất code/test, tạo tài liệu và gọi công cụ. Các con số trong handoff là kết quả command đã thực thi, không phải kết quả AI suy đoán. Peer reviewer và tác giả phải đọc diff, chạy lại test cần thiết, xác nhận nội dung PA4 trước khi nộp. Không ghi nhận sign-off khi chưa có xác nhận. Không sử dụng production credentials hoặc dữ liệu cá nhân trong demo/test; không auto-merge.
