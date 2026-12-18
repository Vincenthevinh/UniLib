# Báo cáo bàn giao W3 — W3-ND1 (Checklist audit Figma — Staff/Admin)

## Thông tin chung

- Task ID: W3-ND1 · DOCS
- Owner: Nguyên — Frontend Staff/Admin
- Peer reviewer: Vũ Thị Ánh — chờ review chéo (GitHub: Ngavu-coder, theo PR PA4-A5 #142).
- Kế hoạch: D1 · 14/12/2026 · 2h docs; ngày audit thực tế: 18/12/2026 (ICT). Không ghi nhận thời lượng thực tế nếu chưa đo.
- Baseline: main ba04a12c11132c15b16cff631d5215fe79820568 (sau restructure).
- Dependency: không.
- Trạng thái: tài liệu hoàn thành, chờ push/PR/review/merge.
- Branch dự kiến: pa5-nd1-nguyen · PR: chưa tạo (GitHub API từ chối create ref, HTTP 403). [Repo](https://github.com/Vincenthevinh/UniLib). Bổ sung URL PR thật sau khi mở PR; không dùng số PR giả.

## 1. Mục tiêu (Goal)

Đối chiếu SCR-02/03/04/07/08/10/12 với ảnh Figma, ghi sai lệch theo mức độ; lập danh sách trang trùng cần gỡ ở NC1. Giữ code freeze, không sửa source, API hay test.

## 2. Triển khai và kết quả (Implementation & Results)

- Đã kiểm 7/7 màn: 6 có Figma chính thức (SCR-02/03/04/07/08/12), 1 chỉ có local preliminary (SCR-10); đối chiếu ảnh chụp hiện có với component thực tế và route.
- Các gap chính: bố cục create/filter User Management; toolbar/columns Catalog; summary/filter Copy Inventory; lookup và loan summary Checkout; pre-return lookup/loan info Return; summary/filter Overdue; SCR-10 chưa chốt Figma.
- Xác minh 6 cặp wrapper/re-export tại frontend/src/pages. AppRouter đang import các wrapper; không xóa trực tiếp. Bàn giao hướng retarget import và kiểm tra tham chiếu trước khi xóa cho NC1.
- Tham chiếu API W2, TC PA4 và PA3 screen specs; PA3 spec hiện chỉ mô tả nhóm Reader, không dùng nó làm bằng chứng cho staff. Không có kết quả kiểm thử live ở task này.
- Chi tiết: [figma-audit-staff.md](../../design/figma-audit-staff.md).

## 3. File thay đổi

| File | Loại | Mô tả |
|---|---|---|
| docs/design/figma-audit-staff.md | Tạo mới | Screen audit, severity, open question và danh sách wrapper |
| docs/reports/W3/W3-ND1.md | Tạo mới | Handoff, verification và AI usage log |

Không thay đổi file code/test/config, không sửa tài liệu của thành viên khác.

## 4. Bằng chứng kiểm chứng (Verification Evidence)

### 4.1 Thao tác đã thực hiện

Đọc repository bằng GitHub API/connector thay vì clone/chạy local:
- GET /repos/Vincenthevinh/UniLib/git/ref/heads/main và git/trees/main?recursive=1.
- Đọc file tại SHA baseline: docs/api/contract-w2.md, docs/pa4/04a-tc-list.md, docs/pa3/06-ui-screen-specs.md, docs/reports/W2/_TEMPLATE-W2.md; frontend/src/routes/AppRouter.jsx, StaffLayout/AdminLayout/LibrarianLayout, 7 implementation page files, 6 wrapper files, staff.css, circulationDesk.js, staffManagement.js, endpoints.js và backend users.routes.js.
- Đọc ảnh PNG base64 và quan sát 6 Figma + 7 local preliminary; đối chiếu Git blob SHA của các ảnh mirror.
- Thử tạo branch pa5-nd1-nguyen qua GitHub API — FAIL (403 Resource not accessible by integration); không commit/push/merge.

Lệnh tái kiểm tra cho reviewer (chưa chạy local bởi tác vụ audit):
```bash
git fetch origin
git show ba04a12c11132c15b16cff631d5215fe79820568:frontend/src/routes/AppRouter.jsx
git ls-tree -r --name-only ba04a12c11132c15b16cff631d5215fe79820568 -- pa/PA2/img docs/design/screens frontend/src/pages
git grep -nE 'LibrarianCatalog|CopiesInventory|CirculationBorrow|CirculationReturn|OverdueMonitoring|AdminUsers' ba04a12c11132c15b16cff631d5215fe79820568 -- frontend/src
git diff --check
```

### 4.2 Acceptance / Pass-Fail

| Kiểm tra | Kết quả | Bằng chứng |
|---|---|---|
| Mọi màn staff/admin được kiểm | PASS (audit) | 7/7, mục 2 audit; SCR-10 ghi blocked về design |
| Danh sách file trùng cần gỡ | PASS (audit) | 6/6 wrapper và component, mục 3 audit |
| Code freeze / chỉ docs | PASS (deliverables) | Hai file Markdown, không sửa code |
| Figma exact / runtime / automated tests | NOT RUN | Không phải nghiệm thu ND1; hình preliminary là ảnh có sẵn |
| Peer review | PENDING | Ánh chưa xác nhận |
| PR/CI/merge | BLOCKED/PENDING | API create branch trả 403; chưa có PR, CI không được tuyên bố pass |

## 5. Tồn đọng và rủi ro

- SCR-10 chưa có Figma chính thức: Ánh/PM chốt thiết kế hoặc chấp thuận preliminary.
- NC1 cần tránh xóa wrapper trước khi retarget router và rà tham chiếu ngoài router.
- Lookup reader/copy/loan và một số trường/filter Figma không có trong contract W2. NC2 đối chiếu, báo PM/BE nếu cần; không tạo mock hay tự sửa contract. Chưa phát hiện API runtime lỗi được tái hiện, không mở api-defect.
- Cần bổ sung ảnh mới 1440px/1024px trong NC1, tests isolated ở NC3/NC5. Không khẳng định lịch sử chụp là kết quả hôm nay.

## 6. Chuyển giao

- Nguyên (NC1/NC2/NC3/NC5): nhận gap IDs G-00/02/03/04/07/08/10/12, bảng wrapper, TC mapping, giữ nguyên nghiệp vụ và contract.
- Ánh: review chéo layout/severity, chốt SCR-10 với PM.
- Vinh/Quân: chỉ phối hợp khi có gap contract hoặc defect đã tái hiện.

## 7. AI Usage Log

| Tool | Task / purpose | Prompt tóm tắt | Verification / human review |
|---|---|---|---|
| ChatGPT | W3-ND1: rà repo, so sánh ảnh/source, lập checklist và handoff | Audit 7 SCR Staff/Admin theo Figma, liệt kê file trùng, chỉ docs | AI đối chiếu trực tiếp PNG, Git tree/SHA, JSX/router và contract/TC; không chạy runtime tests. Nguyên xác nhận nội dung, Ánh review chéo trước merge (pending). |

Dòng log này dùng làm nguồn tổng hợp cho ND4 / PA5 §7; không ghi đè AI log chung của nhóm.

## 8. Review & Sign-off

- Owner: Nguyên — chờ xác nhận.
- Reviewer: Ánh — pending; không có chữ ký hay approval giả.
- Kết luận: acceptance về nội dung tài liệu đạt; chưa đáp ứng DoD merge + review.
