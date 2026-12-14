# UniLib T05 · Kịch bản PA4 — Local visual walkthrough

**Thời lượng dự kiến: 6 phút 30 giây; chưa rehearsal hoặc bấm giờ.** Đây là walkthrough bằng bộ ảnh local, không phải báo cáo chạy 5 scenario [SYS-F1–F5](../pa4/03h-e2e-scenarios.md). Kết quả dưới đây mô tả điều nhìn thấy trên ảnh hoặc hành vi mong đợi theo yêu cầu; không khẳng định giao dịch đã chạy thành công.

## Chuẩn bị

- Mở ảnh trong [bộ SCR-01–SCR-12](../design/screens/) hoặc trình chiếu các ảnh theo bảng dưới. Nội dung ảnh được đối chiếu với local checkout `main@8817bcf2d3b0ed0a20cfc28cd84c829c1fa9add5` (client 1.0.0), viewport 1440×900. SCR-01 được giữ từ phiên preview trước; nguồn chụp không xác minh độc lập được.
- Không cần Vercel, API public, tài khoản/mật khẩu, hoặc thao tác ghi. Không chiếu dữ liệu đăng nhập hay Network.
- Nếu cần demo tương tác về sau, chuẩn bị riêng một DB local dùng một lần và xác nhận fixture với owner trước; không dùng/reset DB demo hoặc tunnel công khai.
- Nói rõ các ảnh là local preview, không phải xác nhận deployment hay kết quả acceptance; thời lượng là dự kiến.

| Thời gian | Role / flow | Ảnh | Lời dẫn và điều có thể khẳng định |
|---|---|---|---|
| 0:00–0:45 | Reader · F1 đăng nhập/phân quyền | SCR-01 → SCR-05 | “Đây là form đăng nhập và điểm vào của Reader.” SCR-01 cho thấy form trống; hành vi đăng nhập sai/đúng và chặn sai role là yêu cầu cần kiểm thử, không được chứng minh bởi ảnh tĩnh. |
| 0:45–1:45 | Reader · F2 tìm sách/đặt chỗ | SCR-05 → SCR-06 → SCR-09 → SCR-11 | “Database Systems có 0/3 bản khả dụng; màn hình giải thích quy tắc giữ chỗ 72 giờ.” Badge trên SCR-05 hiện “Inactive”; cần review cách diễn đạt để không nhầm với trạng thái đầu sách. SCR-09 là modal chưa xác nhận. SCR-11 là dashboard có khoản mượn Clean Code; ảnh không cho thấy reservation Pending mới tạo. |
| 1:45–2:55 | Reader · F4 dashboard/gia hạn/quá hạn | SCR-11 → SCR-12 | “Dashboard thể hiện khoản mượn và nút Renew; màn Overdue Monitoring có một khoản quá hạn.” Hai ảnh không chứng minh renewal, cancellation, cảnh báo dashboard hay việc chặn nghiệp vụ đã chạy. |
| 2:55–3:10 | Chuyển sang Librarian · F1 | SCR-01 → SCR-07 | “Tiếp theo là giao diện dành cho quầy thủ thư.” Đây là chuyển phần trình bày, không phải bằng chứng login hoặc role guard. |
| 3:10–4:30 | Librarian · F3 mượn/trả/FIFO | SCR-03 → SCR-04 → SCR-07 → SCR-08 → SCR-10 | “Danh mục và bản sao có thể tra cứu; hai form mượn/trả đang ở trạng thái chưa xác nhận; hàng chờ có 2 Pending và 0 Ready.” SCR-07 không có receipt, SCR-08 chưa gửi trả, SCR-10 không chứng minh cấp FIFO. |
| 4:30–4:45 | Chuyển sang Admin · F1 | SCR-01 → SCR-02 | “Phần cuối dùng giao diện quản trị tài khoản.” Chuyển phần trình bày không chứng minh đăng nhập Admin. |
| 4:45–6:30 | Admin · F5 vòng đời tài khoản | SCR-02 | “Bảng minh họa có trạng thái Active và Inactive.” Ảnh không chứng minh tạo mới, deactivate/activate hoặc kết quả login sau thay đổi. Kết thúc bằng việc nhắc các bước đó cần test riêng trên môi trường local cô lập. |

## Giới hạn bằng chứng

- Tập ảnh đủ 12 mã SCR và phù hợp để minh họa giao diện checkout nêu trên; nguồn chụp SCR-01 không xác minh độc lập được. Nội dung từng ảnh và trạng thái thao tác được ghi trong [A6-W2 §4](../reports/W2/A6-W2.md).
- Đây không phải live-demo script để gửi API hoặc thay đổi dữ liệu. Không suy diễn kết quả nghiệp vụ từ các form chưa submit.
- Không tiếp tục deploy Vercel, không chụp lại ảnh đã đạt, không dùng ảnh cũ của nhóm thay thế, và không chạy lại A1–A5.
