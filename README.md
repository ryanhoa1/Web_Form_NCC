# Hệ Thống Đăng Ký NCC Có Link Mở Khóa Tự Động Riêng Cho Giám Đốc

## Điểm cải tiến nổi bật
1. **Tách riêng 2 email tự động khi có đăng ký mới (bảo mật tuyệt đối mã PIN):**
   - **Email gửi riêng cho Giám đốc (`EMAIL_GIAM_DOC`):** Đính kèm đường link tự động mở khóa `?view=dash&pin=6868`. Giám đốc chỉ cần bấm vào nút trong Gmail trên điện thoại là vào thẳng giao diện phê duyệt **không cần nhập lại mã PIN**.
   - **Email gửi riêng cho Quản lý bảo vệ & Bảo vệ (`EMAIL_QL_VA_BAO_VE`):** Chỉ đính kèm link xem thường `?view=dash` (không kèm mã PIN) để nắm thông tin chờ duyệt.
2. **Tự động ẩn tham số PIN trên trình duyệt:** Ngay sau khi Giám đốc bấm link tự động mở khóa, trang web tự động xóa đuôi `&pin=6868` khỏi thanh địa chỉ trình duyệt để tránh lộ mã nếu Sếp chụp màn hình chia sẻ cho người khác.

## Các thông số cần điền
1. Trong `GoogleAppsScript.gs`:
   - `EMAIL_GIAM_DOC`: Gmail của Giám đốc (Cô bé).
   - `EMAIL_QL_VA_BAO_VE`: Gmail của Quản lý bảo vệ và Bảo vệ cổng.
   - `DIRECTOR_PIN`: Mã PIN bí mật (mặc định `"6868"`).
2. Trong `index.html`:
   - `GOOGLE_SCRIPT_URL`: URL Web App từ Google Apps Script.
   - `DIRECTOR_PIN`: Điền trùng khớp với mã PIN trong `GoogleAppsScript.gs`.
