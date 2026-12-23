# PA5 §2.4 — Static Analysis (W3-ND3)

**UniLib · T05 | Owner:** Nguyễn Thanh Thảo Nguyên (ND3). **Ngày đối chiếu:** 23/12/2026.

## Công cụ và phạm vi

- ESLint 9, JavaScript recommended flat config: [backend](../../backend/eslint.config.js), [frontend](../../frontend/eslint.config.js). Root [package.json](../../package.json) cung cấp `npm run lint` (BE rồi FE), mỗi package thực hiện `eslint .`.
- Kiểm tra lỗi cú pháp/quy tắc JS, biến không sử dụng (warning với ngoại lệ tên tham số bắt đầu bằng `_`), global phù hợp môi trường Node/Jest hoặc browser/Node. Không thêm disable rule, không thay config. SonarCloud tùy chọn, không chạy; không đánh đồng lint với security audit.
- Scope theo config hiện tại: NC4 ghi nhận chưa bao phủ toàn bộ JSX/TS bằng mặc định `eslint .`. Không tuyên bố toàn bộ nguồn React/TypeScript lint sạch; mở rộng rule/file glob cần task riêng.

## Issue trước/sau (NC4)

| Phạm vi | Trước (errors / warnings) | Sau (errors / warnings) | Xử lý |
|---|---:|---:|---|
| Backend (82 file) | 0 / 0 | 0 / 0 | VERIFY |
| Frontend (42 file) | 0 / 0 | 0 / 0 | VERIFY |
| Tổng | 0 / 0 | 0 / 0 | Không cần sửa |

Nguồn: [NC4 handoff](../reports/W3/W3-NC4.md), [strict JSON counts](../reports/W3/evidence/W3-NC4/lint-counts.txt), [PR #177](https://github.com/Vincenthevinh/UniLib/pull/177). Đây là số đo cùng snapshot NC4 `6ff3015` trước/sau kiểm tra strict, không phải số lỗi lịch sử đã sửa. [Ảnh NC4](../reports/W3/evidence/W3-NC4/lint-result.png).

## Kết quả mới nhất tại release

Tag [v1.0.0-pa5](https://github.com/Vincenthevinh/UniLib/releases/tag/v1.0.0-pa5) trỏ tới commit [4fed2a3e5919fc8589c1498c4d2064e8b24cb5c5](https://github.com/Vincenthevinh/UniLib/commit/4fed2a3e5919fc8589c1498c4d2064e8b24cb5c5). VC5 đã chạy lint BE/FE trên SHA này, ghi nhận 0 errors / 0 warnings. ND3 đối chiếu lại [CI tag #51331615924](https://github.com/Vincenthevinh/UniLib/actions/runs/51331615924), kết quả:

| Bước | Kết quả CI tag | Bằng chứng |
|---|---|---|
| Run client linter | PASS; không có finding trong output lint | [Job frontend](https://github.com/Vincenthevinh/UniLib/actions/runs/51331615924/job/158580004448) |
| Run server linter | PASS; không có finding trong output lint | [Job backend](https://github.com/Vincenthevinh/UniLib/actions/runs/51331615924/job/158580005021) |
| Repository checks / quality gate | PASS | [CI tag](https://github.com/Vincenthevinh/UniLib/actions/runs/51331615924) |

![Latest release-tag ESLint evidence — CI #51331615924, 23/12/2026 UTC](evidence/W3-ND3-lint-release.png)

*Ảnh evidence render từ trích đoạn log thật và trạng thái step từ GitHub Actions, không phải screenshot giao diện GitHub. Chromium local không có binary thực thi; screenshot UI trực tiếp cần reviewer bổ sung. Không chứa biến môi trường. [Transcript](evidence/W3-ND3-lint-release.txt).*

Lệnh tái lập từ root của checkout tag (Node 22, cài dependency theo [README](../../README.md) trước): `npm run lint`; strict tùy kiểm tra: `npx eslint . --max-warnings 0` tại từng package. ND3 không chạy lại lint local, sử dụng CI hiện có đã pass và báo cáo VC5. Các warning runtime/deprecation ngoài ESLint không phải lint finding. Không thay đổi production, test hay expected output.

**Kết luận:** PASS theo phạm vi lint hiện tại, bằng chứng trên release SHA. Không phát sinh API defect mới từ việc đối chiếu tài liệu.
