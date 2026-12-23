# Báo cáo bàn giao W3 — W3-ND3

- Task: W3-ND3 — PA5 §2.4 Static Analysis + §4.2 Release & User Guide; DOCS.
- Owner: Nguyễn Thanh Thảo Nguyên — T05, BA/QA Staff/Admin.
- Planned: D7, 20/12/2026, 4h; actual verification 23/12/2026; không suy diễn thời lượng.
- Baseline docs: main `18f226aeeba4e10b6b48772ba111353bf52f9f8b`. Release source: `v1.0.0-pa5` → `4fed2a3e5919fc8589c1498c4d2064e8b24cb5c5`.
- Dependency: NC4 [#177](https://github.com/Vincenthevinh/UniLib/pull/177) merged; VC5 [#188](https://github.com/Vincenthevinh/UniLib/pull/188) merged. Tag/GitHub Release hiện đã tồn tại, cập nhật thông tin VC5 lịch sử bằng chứng mới. NC5 #185/#186 đã merge; không tự xác nhận smoke staging thay NC5.

## 1. Outcome

Hoàn thành nội dung hai section được giao: tool/rule phạm vi ESLint, issue trước/sau NC4 và ảnh evidence mới từ log CI tag; release notes khớp tag, số liệu từng run và known defects; hướng dẫn cài đặt bằng link README và thao tác đủ Reader/Librarian/Administrator. Không sửa code, config, test, expected output, tag hay release. Chỉ ghi evidence có thật.

Repo mapping cũ: `docs/pa5/03d-implementation-static-analysis.md` thuộc Ánh, giữ nguyên; đề nghị PM/Ánh nhập section từ `02-static-analysis.md`. `05b-deployment-release-guide.md` thuộc Nguyên, thay placeholder bằng link đến nội dung ND3 để PM không bỏ sót khi assemble. Không sửa Word PA5.

## 2. File changes

| Path | Thay đổi |
|---|---|
| docs/pa5/02-static-analysis.md | New |
| docs/pa5/04-release-user-guide.md | New |
| docs/pa5/05b-deployment-release-guide.md | Link sang section mới, giữ template metadata |
| docs/pa5/evidence/W3-ND3-lint-release.png | Ảnh render log/step thực tế tag |
| docs/pa5/evidence/W3-ND3-lint-release.txt | Trích log và job metadata thực tế, bỏ env |
| docs/pa5/08-ai-usage-log.md | Append một row, giữ nguyên các mục khác |
| docs/reports/W3/W3-ND3.md | New handoff |

## 3. Verification / commands

- GitHub connector GET: repo main, annotated tag ref/object, release, CI runs theo release SHA, job steps và job logs; đọc source routes/layout/pages, lint configs, NC4/VC5, references API/TC/UI specs/Figma directory và audit Staff. Đối chiếu kết quả từ log CI tag trực tiếp.
- Evidence PNG: render trích log thực tế và trạng thái linter bằng Pillow; Chromium headless không chạy được (binary thiếu). Không giả lập giao diện GitHub. PNG/TXT đi kèm; reviewer bổ sung screenshot UI GitHub nếu rubric yêu cầu.
- Kiểm tra diff docs-only, whitespace và links trên snapshot; không chạy npm test/lint mới vì task DOCS. NC4 / VC5 đã chạy lint; CI tag đã pass.
- [CI tag #51331615924](https://github.com/Vincenthevinh/UniLib/actions/runs/51331615924), [NC4](W3-NC4.md), [VC5](W3-VC5.md).

## 4. Pass / Fail / Blocked

| Criterion | Kết quả |
|---|---|
| Static analysis có evidence ảnh mới | PARTIAL: ảnh evidence từ release-tag CI log thật đã có; screenshot UI trực tiếp chưa có do Chromium thiếu binary, reviewer mở link job và chụp lại |
| Release notes khớp tag | PASS: annotated tag đã resolve đến SHA release |
| User guide đủ 3 role | PASS: đối chiếu routes và page source; không claim thực thi manual |
| Người ngoài FE thử theo guide | PENDING: chưa được thực hiện; bảng UG-01..03 trong guide |
| Không duplicate README / đúng DOCS scope | PASS |
| Review/CI PR ND3 | PENDING |

**Outcome: DOCS ready for review; manual user-guide verification pending.** Phạm vi lint không chứng minh toàn bộ JSX/TS; tag CI FE coverage 90.20% vs 90.42% main release notes, phân biệt source/run. DEF-03 vẫn open theo register, không mở trùng issue và không phát hiện API mismatch mới trong tài liệu. Không có dữ liệu cá nhân của người dùng hệ thống hoặc credential trong deliverables.

## 5. PR & reviewer

- Branch đề xuất: `pa5-nd3-nguyen-docs`. [Create PR after push](https://github.com/Vincenthevinh/UniLib/compare/main...pa5-nd3-nguyen-docs?expand=1). PR số thực tế: pending.
- Reviewer đề xuất: Vinh (PM/release), Quân (non-FE user-guide dry run), Ánh (static-analysis assembly coordination). Chưa claim sign-off.
- Người kiểm ngoài FE: điền reviewer, ngày, SHA, kết quả UG-01..03 và bằng chứng đã che dữ liệu. Cập nhật report sau review.
- AI usage: ChatGPT hỗ trợ đọc repo/tag/CI, đối chiếu guide, tạo screenshot từ log và viết report. Không tự tạo kết quả manual hoặc review.
