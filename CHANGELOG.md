# Nhật ký phiên bản - App Cổng Jeanic

Số phiên bản hiển thị ở đầu app, dưới tên "KIỂM SOÁT NCC & RA VÀO CỔNG".

## v6.0 - 30/12/2026
- Giao diện mới: 3 nút việc chính ở đáy màn hình, có số đơn chờ duyệt.
- Form chia 4 bước; loại đối tượng và loại xe chọn bằng ô bấm.
- 14 loại phương tiện; biển số nhập nếu biết.
- Danh sách lọc bằng cách bấm ô đếm; đơn khẩn cấp có nhãn đỏ.
- File thay đổi: index.html, sw.js. Không sửa thêm Apps Script.

## v5.2 - 30/12/2026
- Nút "Sửa & gửi lại" trên đơn do máy này gửi. Đơn cũ chuyển thành "Đã hủy", đơn mới chờ duyệt lại.
- Đơn đã hủy không duyệt / từ chối được.
- File thay đổi: index.html, sw.js, GuiLai.gs (mới, thêm vào Apps Script).

## v5.1 - 30/12/2026
- Giờ vào / Giờ ra chọn theo 24h (00-23), không còn AM/PM dù điện thoại cài kiểu 12h.
- Thêm số phiên bản và ngày cập nhật trên đầu app.
- File thay đổi: index.html, sw.js (thêm CHANGELOG.md).
- Không cần sửa Google Apps Script.

## v5 (bản trước)
- Đăng ký nhiều người, đọc ảnh CCCD, thông báo đẩy.

## Khi cải tiến lần sau
1. Đổi APP_VERSION và APP_VERSION_DATE trong index.html.
2. Đổi CACHE_NAME trong sw.js cho trùng số phiên bản.
3. Thêm một mục mới ở đầu file này.

Quy ước: sửa nhỏ tăng số sau (5.1 -> 5.2), thay đổi lớn tăng số trước (5.x -> 6.0).
