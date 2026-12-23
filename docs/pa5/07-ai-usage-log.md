# AI Usage Log — PA5 §7 (W3-ND4)

- Nhóm T05 · UniLib; tổng hợp: Nguyễn Thanh Thảo Nguyên (W3-ND4).
- Ngày dự kiến: D8, 21/12/2026. Ngày tổng hợp thực tế: 23/12/2026.
- Baseline đọc: `18f226aeeba4e10b6b48772ba111353bf52f9f8b`.
- Đây là bản tổng hợp theo thành viên cho §7, **không thay thế hoặc đổi tên** [AI Usage Log chi tiết](08-ai-usage-log.md) do PM quản lý. Giữ nguyên các khai báo chi tiết đã có; khi ghép DOCX, dùng log chi tiết và bảng dưới để kiểm tra đủ người, tránh chép lặp hai bảng.

## 1. Khai báo theo thành viên

| Thành viên | AI tool (theo evidence) | Mục đích sử dụng | Cách kiểm tra / chỉnh sửa kết quả AI | Evidence | Xác nhận cá nhân |
| --- | --- | --- | --- | --- | --- |
| Nguyễn Phan Thế Vinh | Gemini 4 Hydrogen (Medium), Gemini Hydrogen (Medium) | Chuẩn bị khung PA5, hỗ trợ VC1–VC5 và tài liệu triển khai, API, CI, release | Đối chiếu contract, OpenAPI, source và template; kiểm thử DB sạch, lint/build, kiểm tra CI release. Báo cáo VC5: BE 434/434, PA4 integration 6/6, FE 262/262, E2E 16/16. Không dùng số release thay cho baseline §3.1. | [Log chi tiết](08-ai-usage-log.md); [VC5](../reports/W3/W3-VC5.md) | PENDING — Vinh |
| Trần Hà Anh Quân | ChatGPT (ghi tại QC1); AI hỗ trợ QD3 nhưng tên tool QD3 chưa được ghi rõ | QC1 kiểm kê và tổ chức repo, cập nhật đường dẫn, chạy regression và ghi kết quả; QD3 rà Git/CI và chuẩn bị evidence coverage | QC1 ghi lần đầu 367/368 (timeout), giới hạn timeout DB 30 giây, chạy tuần tự 368/368; không đổi assertion/ngưỡng coverage. QD3 đối chiếu log CI, artifact và link; không thay số liệu baseline ND2. | [QC1](../reports/W3/W3-QC1.md); [QD3](../reports/W3/W3-QD3.md) | PENDING — Quân |
| Vũ Thị Ánh | OpenAI Codex (VS Code), Copilot SDK in VS Code | Audit Reader/Figma, Reader routing/API/UI states, E2E, accessibility/regression và tài liệu handoff | Đối chiếu PA2–PA4, runtime/fixture; chạy test, lint/build. AC4: 48/48 focused, 254/254 FE; mô tả rõ staging/đăng nhập và evidence còn blocked, không biến thành PASS. | [Log chi tiết](08-ai-usage-log.md); [AC3](../reports/W3/W3-AC3.md); [AC4](../reports/W3/W3-AC4.md) | PENDING — Ánh |
| Nguyễn Thanh Thảo Nguyên | ChatGPT | ND2 tổng hợp TC/defect; NC5 regression Staff/Admin; ND4 kiểm tra log, lập bốn slide Testing và handoff | ND2 đối chiếu CI 709/709 và 40 TC (36 Pass, 4 Fail); NC5 8/8 focused và 262/262 FE local; staging protected, không ghi smoke PASS. ND4 kiểm đếm lại bảng TC/defect, phân biệt các baseline, kiểm tra slide và diff docs. | [ND2](../reports/W3/W3-ND2.md); [NC5](../reports/W3/W3-NC5.md); [ND4](../reports/W3/W3-ND4.md); [Testing slides](presentation/W3-ND4-testing.pptx) | PENDING — Nguyên |

Bảng có **4/4 thành viên có evidence khai báo AI**. Các dòng dựa trên log/handoff có sẵn, không phải lời xác nhận mới của từng người. Không sử dụng câu “No AI tools were used” vì cả bốn đều có bằng chứng sử dụng AI. Các dòng log cũ ghi Member là tên tool cần được chủ sở hữu xác định; không tự gán cho một thành viên. Các mục ND3 còn ở PR riêng tại thời điểm kiểm tra, chưa được tính là khai báo đã merge. Mỗi người vẫn cần bổ sung những lần dùng AI đáng kể nếu còn thiếu.

## 2. Kiểm tra và xác nhận trước khi nộp

| Thành viên | Tự kiểm tool, mục đích, phần đã sửa/kiểm chứng và khai báo thiếu | Ngày / evidence xác nhận |
| --- | --- | --- |
| Vinh | PENDING | — |
| Quân | PENDING | — |
| Ánh | PENDING | — |
| Nguyên | PENDING | — |

Mẫu nhắc nhóm (gửi ngay trước khi hoàn thiện PA5; chưa có evidence đã gửi D7):

> Mọi người kiểm tra dòng AI Usage Log của mình giúp Nguyên nhé: tool, task đã dùng, cách kiểm/chỉnh output; bổ sung các lần dùng còn thiếu và xác nhận lại. Không gửi mật khẩu, token hay dữ liệu cá nhân trong log. Vinh tổng hợp vào log chính, Ánh ghép 4 slide Testing vào slide chung.

## 3. Nguồn số liệu slide Testing

[§3.1 Execution summary](04a-testing-execution-summary.md) · [§3.2 TC results](03-test-case-results.md) · [§3.3 Defects](03-defects.md) · [§3.4 Unit coverage](04d-testing-unit-coverage.md) · [§3.5 Automated system](04e-testing-automated-system.md) · [§3.6 CI](04f-testing-ci.md).

Slide dùng snapshot §3 hiện hành: 36/40 TC PASS, 4 FAIL, 0 BLOCKED; 709/709 automated invocations; 8 defects (2 Fixed, 6 Open); 16/16 E2E (8 × 2); coverage lines BE services 96.52%, FE 89.90% từ run coverage riêng. Số liệu release VC5 được giữ riêng, không ghi đè §3; CI xanh không đồng nghĩa UAT/staging/NFR đã pass.
