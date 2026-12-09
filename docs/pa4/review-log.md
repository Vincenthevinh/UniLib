# PA4 §4.2 — Cross-Review Log for Test Case Specifications (`review-log.md`)

* **Dự án:** UniLib — University Library Management System (Nhóm T05)
* **Phạm vi tài liệu:** Review chéo 20 Test Case Specifications (PA4 §4.2)
* **Người review (QA / PM):** Nguyễn Phan Thế Vinh (23127520 — Team Lead / PM · Tester)
* **Task:** `V5-W2` · **Ngày review:** 06/12/2026
* **Tài liệu được kiểm tra:**
  * `docs/pa4/04a-tc-list.md` (Master TC List `TC-01..TC-40` — Nguyên `N4-W2`)
  * `docs/pa4/04b-tc-specs-01-05.md` (Detailed TC Specs `TC-01..TC-05` — Vinh `V3-W2`)
  * `docs/pa4/04e-tc-specs-16-20.md` (Detailed TC Specs `TC-16..TC-20` — Ánh `A5-W2`)
  * *Lưu ý thiếu tài liệu:* `docs/pa4/04c-tc-specs-06-10.md` (`Q5-W2`) và `docs/pa4/04d-tc-specs-11-15.md` (`N5-W2`) chưa có file đặc tả chi tiết trong `docs/pa4/` tại thời điểm review; do đó `TC-06..TC-15` được review dựa trên bản master tại `docs/pa4/04a-tc-list.md`.

---

## 1. Tiêu chí Review Chéo (4 Tiêu chí Bắt buộc)

1. **ID:** Duy nhất, không trùng lặp giữa các phân hệ, khớp với `docs/pa4/04a-tc-list.md`.
2. **Title Format:** Tuân thủ mẫu chuẩn `"Verify <expected behavior/outcome> when <condition/trigger>"`.
3. **Technique:** Ghi rõ kỹ thuật thiết kế kiểm thử (`EP`, `BVA`, `DT`, `ST`, `UC`, `COV`, `Load`, `audit`).
4. **Priority:** Nhất quán mức độ ưu tiên (`P0` = Critical/Blocker, `P1` = High/Important) giữa master list và spec chi tiết.

---

## 2. Bảng Review Chi tiết 20 TC Specs (`TC-01` .. `TC-20`)

| ID | Nguồn kiểm tra | ID Check | Title Format (`"Verify … when …"`) | Technique | Priority | Kết quả & Nhận xét chi tiết | Trạng thái xử lý |
| :---: | :--- | :---: | :---: | :---: | :---: | :--- | :---: |
| **TC-01** | `04a` + `04b` | PASS | **Warn** (`04a`: PASS; `04b`: tiêu đề tiếng Việt) | **Warn** (`04a`: `UC, EP`; `04b`: chỉ ghi Test Level) | PASS (`P0`) | `04a` đạt 4/4 tiêu chí. `04b` cần đồng bộ thêm dòng tiêu đề `"Verify successful login and JWT issuance when credentials are valid"` và trường `Technique: UC, EP`. | Đã ghi nhận để đồng bộ khi ghép DOCX |
| **TC-02** | `04a` + `04b` | PASS | **Warn** (`04a`: PASS; `04b`: tiêu đề tiếng Việt) | **Warn** (`04a`: `EP`; `04b`: chỉ ghi Test Level) | **Mismatch** (`04a`: `P0` vs `04b`: `P1`) | `TC-02` (từ chối sai thông tin & chống username enumeration) thuộc bảo mật `AC-F01-02`/`NFR-04`. **Quyết định PM:** Giữ **`P0`** theo `04a-tc-list.md` và cập nhật `04b` lên `P0`. | Đã chốt `P0` |
| **TC-03** | `04a` + `04b` | PASS | **Warn** (`04a`: PASS; `04b`: tiêu đề tiếng Việt) | **Warn** (`04a`: `ST, UC`; `04b`: chỉ ghi Test Level) | PASS (`P0`) | `04a` đạt 4/4 tiêu chí. `04b` bổ sung tiêu đề chuẩn và `Technique: ST, UC` khi ghép PA4. | Đã ghi nhận |
| **TC-04** | `04a` + `04b` | PASS | **Warn** (`04a`: PASS; `04b`: tiêu đề tiếng Việt) | **Warn** (`04a`: `DT, COV`; `04b`: chỉ ghi Test Level) | PASS (`P0`) | `04a` đạt 4/4 tiêu chí. `04b` bổ sung tiêu đề chuẩn và `Technique: DT, COV`. | Đã ghi nhận |
| **TC-05** | `04a` + `04b` | PASS | **Warn** (`04a`: PASS; `04b`: tiêu đề tiếng Việt) | **Warn** (`04a`: `DT, BVA`; `04b`: chỉ ghi Test Level) | PASS (`P0`) | `04a` đạt 4/4 tiêu chí. `04b` bổ sung tiêu đề chuẩn và `Technique: DT, BVA`. | Đã ghi nhận |
| **TC-06** | `04a` (chưa có `04c`) | PASS | PASS (`Verify user creation when account data is valid`) | PASS (`UC, EP`) | PASS (`P0`) | Master row đạt 4/4 tiêu chí. **Tồn đọng:** Thiếu file đặc tả chi tiết `04c-tc-specs-06-10.md` (`Q5-W2`). | Yêu cầu Q5 bổ sung `04c` |
| **TC-07** | `04a` (chưa có `04c`) | PASS | PASS (`Verify user creation rejection when account data is invalid or duplicate`) | PASS (`EP, BVA`) | PASS (`P1`) | Master row đạt 4/4 tiêu chí. Thiếu spec chi tiết trong `04c`. | Yêu cầu Q5 bổ sung `04c` |
| **TC-08** | `04a` (chưa có `04c`) | PASS | PASS (`Verify role and activation changes when Administrator confirms an action`) | PASS (`UC, ST`) | PASS (`P0`) | Master row đạt 4/4 tiêu chí. Thiếu spec chi tiết trong `04c`. | Yêu cầu Q5 bổ sung `04c` |
| **TC-09** | `04a` (chưa có `04c`) | PASS | PASS (`Verify session clearing when a user logs out`) | PASS (`ST`) | PASS (`P0`) | Master row đạt 4/4 tiêu chí. Lưu ý bổ sung automated test API/UI (hiện `Planned`). | Yêu cầu Q5 bổ sung `04c` |
| **TC-10** | `04a` (chưa có `04c`) | PASS | PASS (`Verify title creation and editing when metadata is valid`) | PASS (`UC, EP`) | PASS (`P0`) | Master row đạt 4/4 tiêu chí. Thiếu spec chi tiết trong `04c`. | Yêu cầu Q5 bổ sung `04c` |
| **TC-11** | `04a` (chưa có `04d`) | PASS | PASS (`Verify title validation when ISBN is duplicate or field bounds are violated`) | PASS (`EP, BVA`) | PASS (`P0`) | Master row đạt 4/4 tiêu chí. **Tồn đọng:** Thiếu file đặc tả chi tiết `04d-tc-specs-11-15.md` (`N5-W2`). | Yêu cầu N5 bổ sung `04d` |
| **TC-12** | `04a` (chưa có `04d`) | PASS | PASS (`Verify title deactivation when no copies or active reservations exist`) | PASS (`DT, ST`) | PASS (`P0`) | Master row đạt 4/4 tiêu chí. Thiếu spec chi tiết trong `04d`. | Yêu cầu N5 bổ sung `04d` |
| **TC-13** | `04a` (chưa có `04d`) | PASS | PASS (`Verify title deletion rejection when copies or active reservations exist`) | PASS (`DT`) | PASS (`P0`) | Master row đạt 4/4 tiêu chí. Thiếu spec chi tiết trong `04d`. | Yêu cầu N5 bổ sung `04d` |
| **TC-14** | `04a` (chưa có `04d`) | PASS | PASS (`Verify copy counters and shelf locations when inventory changes`) | PASS (`UC, ST`) | PASS (`P1`) | Master row đạt 4/4 tiêu chí. Thiếu spec chi tiết trong `04d`. | Yêu cầu N5 bổ sung `04d` |
| **TC-15** | `04a` (chưa có `04d`) | PASS | PASS (`Verify copy registration when barcode and shelf are valid`) | PASS (`UC, EP`) | PASS (`P0`) | Master row đạt 4/4 tiêu chí. Thiếu spec chi tiết trong `04d`. | Yêu cầu N5 bổ sung `04d` |
| **TC-16** | `04a` vs `04e` | **COLLISION** | `04a`: PASS / `04e`: **Fail** (`TC-16 — F07 Reader Dashboard`) | `04a`: `EP, BVA` / `04e`: **Missing** | `04a`: `P0` / `04e`: `P1` | **Trùng ID:** `04a` gán `TC-16` cho Copy registration rejection (`FR-F03-01`); `04e` dùng `TC-16` cho F07 Reader Dashboard (`TC-35`/`TC-36` trong `04a`). `04e` thiếu mẫu `"Verify … when …"` ở tiêu đề và thiếu trường `Technique`. | Đã quy chiếu sang `TC-35/36` ở Mục 3 |
| **TC-17** | `04a` vs `04e` | **COLLISION** | `04a`: PASS / `04e`: **Fail** (`TC-17 — Overdue Desk`) | `04a`: `UC, ST` / `04e`: **Missing** | PASS (`P1`) | **Trùng ID:** `04a` gán `TC-17` cho Copy metadata/status (`FR-F03-02/03`); `04e` dùng `TC-17` cho Overdue Desk (`TC-37` trong `04a`). `04e` cần sửa tiêu đề sang `"Verify … when …"` và thêm `Technique: UC, BVA`. | Đã quy chiếu sang `TC-37` ở Mục 3 |
| **TC-18** | `04a` vs `04e` | **COLLISION** | `04a`: PASS / `04e`: **Fail** (`TC-18 — NFR-02 LCP`) | `04a`: `DT, ST` / `04e`: **Missing** | `04a`: `P0` / `04e`: `P1` | **Trùng ID:** `04a` gán `TC-18` cho Copy decommission (`FR-F03-04`); `04e` dùng `TC-18` cho NFR-02 LCP (`TC-40` trong `04a`). `04e` cần sửa tiêu đề sang `"Verify … when …"` và thêm `Technique: Load / Perf audit`. | Đã quy chiếu sang `TC-40a` ở Mục 3 |
| **TC-19** | `04a` vs `04e` | **COLLISION** | `04a`: PASS / `04e`: **Fail** (`TC-19 — NFR-06 Accessibility`) | `04a`: `EP` / `04e`: **Missing** | PASS (`P1`) | **Trùng ID:** `04a` gán `TC-19` cho Keyword search (`FR-F04-01`); `04e` dùng `TC-19` cho NFR-06 Accessibility (`TC-40` trong `04a`). `04e` cần sửa tiêu đề sang `"Verify … when …"` và thêm `Technique: Audit / Keyboard ST`. | Đã quy chiếu sang `TC-40b` ở Mục 3 |
| **TC-20** | `04a` vs `04e` | **COLLISION** | `04a`: PASS / `04e`: **Fail** (`TC-20 — NFR-07 Cross-browser`) | `04a`: `EP` / `04e`: **Missing** | PASS (`P1`) | **Trùng ID:** `04a` gán `TC-20` cho Search filter & sort (`FR-F04-02`); `04e` dùng `TC-20` cho NFR-07 Cross-browser (`TC-40` trong `04a`). `04e` cần sửa tiêu đề sang `"Verify … when …"` và thêm `Technique: EP / Compatibility matrix`. | Đã quy chiếu sang `TC-40c` ở Mục 3 |

---

## 3. Quyết định Điều phối & Giải quyết Comment (Resolution Log)

Theo yêu cầu tại `04e-tc-specs-16-20.md` và `N4-W2.md` về việc không tự ý xóa ID của thành viên khác, Team Lead/PM (Vinh) chốt bảng ánh xạ chuẩn hóa cho tài liệu PA4 §4.2 như sau:

1. **Giữ nguyên bộ ID gốc `TC-01..TC-40` tại `docs/pa4/04a-tc-list.md`** làm danh mục định danh duy nhất (Master Registry).
2. **Ánh xạ lại 5 đặc tả của Ánh (`04e-tc-specs-16-20.md`) khi ghép vào PA4 §4.2** (giữ nguyên file nguồn `04e` để bảo toàn lịch sử `A5-W2`, chỉ đổi mã hiển thị trong bản ghép cuối):
   * `04e TC-16` (F07 Reader Dashboard) $\rightarrow$ ánh xạ vào **`TC-35` / `TC-36`** (`Verify personal dashboard information when Reader has active loans and reservations`).
   * `04e TC-17` (Overdue Desk) $\rightarrow$ ánh xạ vào **`TC-37`** (`Verify overdue contact details and numeric sort when Librarian loads overdue loans`).
   * `04e TC-18` (NFR-02 LCP) $\rightarrow$ ánh xạ vào **`TC-40a`** (tách từ `TC-40`).
   * `04e TC-19` (NFR-06 Accessibility) $\rightarrow$ ánh xạ vào **`TC-40b`** (tách từ `TC-40`).
   * `04e TC-20` (NFR-07 Cross-browser) $\rightarrow$ ánh xạ vào **`TC-40c`** (tách từ `TC-40`).
3. **Thống nhất Priority `TC-02`:** Chốt **`P0`** (bảo mật xác thực `AC-F01-02`/`NFR-04`), cập nhật đồng bộ `04b` theo `04a`.
4. **Hành động tồn đọng trước Gate PA4 cuối cùng:**
   * `Q5` (Quân) bổ sung file chi tiết `docs/pa4/04c-tc-specs-06-10.md` (hoặc `TC-06..10` theo chuẩn `"Verify … when …"`, Technique, Priority).
   * `N5` (Nguyên) bổ sung file chi tiết `docs/pa4/04d-tc-specs-11-15.md` (`TC-11..15`).
   * `A5` (Ánh) cập nhật tiêu đề `"Verify … when …"` và trường `Technique` cho 5 ca trong `04e` theo bảng quy chiếu trên.

---

## 4. Checklist Review & Ký Xác nhận (Sign-off Checklist)

- [x] Đã đối chiếu toàn bộ 20 TC specs (`TC-01..TC-20` trong `04a`, `04b`, `04e`) theo 4 tiêu chí: **ID**, **Title format `"Verify … when …"`**, **Technique**, **Priority**.
- [x] Đã phát hiện và lập bảng quy chiếu giải quyết xung đột ID `TC-16..20` giữa `04a` và `04e`.
- [x] Đã chốt thống nhất `TC-02` ở mức `P0` và ghi nhận yêu cầu bổ sung `04c` (`Q5`), `04d` (`N5`), chuẩn hóa tiêu đề `04b`/`04e`.
- [ ] Hoàn tất bổ sung file chi tiết `04c-tc-specs-06-10.md` (`Q5`) và `04d-tc-specs-11-15.md` (`N5`) *(Pending owner Q5/N5)*.

**Người thực hiện Review ký tên:**  
**Nguyễn Phan Thế Vinh** (23127520 — Team Lead / PM · Tester) — Ngày `06/12/2026`
