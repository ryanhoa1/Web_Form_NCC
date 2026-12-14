// ============================================================================
// CẤU HÌNH PHÂN QUYỀN DUYỆT & LINK MỞ KHÓA TỰ ĐỘNG RIÊNG CHO GIÁM ĐỐC
// ============================================================================

// 1. Gmail của Giám đốc (Cô bé) - Nhận email riêng có gắn sẵn link tự động mở khóa (?pin=6868):
const EMAIL_GIAM_DOC = "giamdoc@congty.com";

// 2. Gmail của Quản lý bảo vệ & Bảo vệ trực cổng - Nhận email riêng chỉ có link xem (?view=dash):
const EMAIL_QL_VA_BAO_VE = "qlbaove@congty.com, baovecong@congty.com";

// 3. Mã PIN bảo mật của Giám đốc (Phải khớp với mã DIRECTOR_PIN trong file index.html):
const DIRECTOR_PIN = "6868";

// 4. Link dự phòng tới trang GitHub Pages:
const DEFAULT_LINK_WEB = "https://ten-tai-khoan.github.io/kiem-soat-cong-ncc/?view=dash";

function doGet(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var rows = sheet.getDataRange().getValues();
  var result = [];
  for (var i = rows.length - 1; i >= 1; i--) {
    if (!rows[i][0]) continue;
    result.push({
      id: String(rows[i][0]),
      nguoigui: String(rows[i][1]),
      emailgui: String(rows[i][2]),
      sdtgui: String(rows[i][3]),
      loai: String(rows[i][4]),
      ngay: String(rows[i][5]),
      gio: String(rows[i][6]),
      bophan: String(rows[i][7]),
      tenncc: String(rows[i][8]),
      nguoivao: String(rows[i][9]),
      cccd: String(rows[i][10]),
      bienso: String(rows[i][11]),
      dungcu: String(rows[i][12]),
      noidung: String(rows[i][13]),
      trangthai: String(rows[i][14])
    });
  }
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}

function buildInfoTable(r) {
  return "<div style='background:#ebf8ff;border-left:4px solid #2b6cb0;padding:10px 12px;margin-bottom:14px;border-radius:4px;'>" +
           "<b>👤 Người gửi thông tin:</b> " + r.nguoigui + " (" + r.emailgui + " • SĐT: " + r.sdtgui + ")<br/>" +
           "<b>🏢 Bộ phận phụ trách:</b> " + r.bophan +
         "</div>" +
         "<table style='width:100%;border-collapse:collapse;margin-bottom:16px;'>" +
           "<tr><td style='padding:6px;border-bottom:1px solid #edf2f7;width:36%;color:#4a5568;'><b>Phân loại:</b></td><td style='padding:6px;border-bottom:1px solid #edf2f7;'><b>" + r.loai + "</b></td></tr>" +
           "<tr><td style='padding:6px;border-bottom:1px solid #edf2f7;color:#4a5568;'><b>Đơn vị / NCC:</b></td><td style='padding:6px;border-bottom:1px solid #edf2f7;'><b>" + r.tenncc + "</b></td></tr>" +
           "<tr><td style='padding:6px;border-bottom:1px solid #edf2f7;color:#4a5568;'><b>Người vào & CCCD:</b></td><td style='padding:6px;border-bottom:1px solid #edf2f7;'>" + r.nguoivao + " - " + r.cccd + "</td></tr>" +
           "<tr><td style='padding:6px;border-bottom:1px solid #edf2f7;color:#4a5568;'><b>Biển số xe:</b></td><td style='padding:6px;border-bottom:1px solid #edf2f7;'>" + r.bienso + "</td></tr>" +
           "<tr><td style='padding:6px;border-bottom:1px solid #edf2f7;color:#4a5568;'><b>Thời gian:</b></td><td style='padding:6px;border-bottom:1px solid #edf2f7;'>" + r.gio + " | Ngày " + r.ngay + "</td></tr>" +
           "<tr><td style='padding:6px;border-bottom:1px solid #edf2f7;color:#4a5568;'><b>Nội dung việc:</b></td><td style='padding:6px;border-bottom:1px solid #edf2f7;'>" + r.noidung + "</td></tr>" +
           "<tr><td style='padding:6px;border-bottom:1px solid #edf2f7;color:#4a5568;'><b>Mang theo:</b></td><td style='padding:6px;border-bottom:1px solid #edf2f7;'>" + r.dungcu + "</td></tr>" +
         "</table>";
}

function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      "Mã", "Người gửi", "Email gửi", "SĐT gửi", "Loại", "Ngày", "Giờ",
      "Bộ phận", "Tên NCC", "Người vào", "CCCD", "Biển số", "Dụng cụ",
      "Nội dung", "Trạng thái", "Thời gian gửi"
    ]);
  }

  var data = JSON.parse(e.postData.contents);

  // LUỒNG 1: CÓ NGƯỜI ĐĂNG KÝ MỚI -> GỬI TÁCH RIÊNG 2 EMAIL (1 CHO GIÁM ĐỐC CÓ LINK TỰ MỞ KHÓA, 1 CHO BẢO VỆ CHỈ XEM)
  if (data.action === "add") {
    var r = data.record;
    var linkViewOnly = (r.webUrl && r.webUrl.indexOf("http") === 0) ? r.webUrl : DEFAULT_LINK_WEB;
    var sep = (linkViewOnly.indexOf("?") !== -1) ? "&" : "?";
    var linkDirectorAutoUnlock = linkViewOnly + sep + "pin=" + encodeURIComponent(DIRECTOR_PIN);

    sheet.appendRow([
      r.id, r.nguoigui, r.emailgui, r.sdtgui, r.loai, r.ngay, r.gio,
      r.bophan, r.tenncc, r.nguoivao, r.cccd, r.bienso, r.dungcu,
      r.noidung, r.trangthai, new Date()
    ]);

    var tableHtml = buildInfoTable(r);

    // 1A. Email gửi riêng cho Giám đốc (Cô bé) -> Gắn sẵn ?pin=6868 để bấm vào là duyệt ngay không cần nhập PIN
    if (EMAIL_GIAM_DOC) {
      var subjectBoss = "[TRÌNH GIÁM ĐỐC DUYỆT] " + r.tenncc + " - Người gửi: " + r.nguoigui + " (" + r.ngay + ")";
      var htmlBoss =
        "<div style='font-family:Arial,sans-serif;max-width:600px;border:1px solid #cbd5e0;border-radius:8px;overflow:hidden;'>" +
          "<div style='background:#1b365d;color:#fff;padding:14px 18px;font-size:16px;font-weight:bold;'>" +
            "🔔 YÊU CẦU PHÊ DUYỆT NCC / RA VÀO CỔNG MỚI" +
          "</div>" +
          "<div style='padding:16px 18px;color:#1a202c;line-height:1.6;font-size:14px;'>" +
            tableHtml +
            "<div style='text-align:center;margin:20px 0 12px;'>" +
              "<a href='" + linkDirectorAutoUnlock + "' style='background:#2f855a;color:#fff;padding:13px 24px;text-decoration:none;border-radius:6px;font-weight:bold;display:inline-block;'>" +
                "👉 BẤM VÀO ĐÂY ĐỂ DUYỆT NGAY (TỰ ĐỘNG MỞ KHÓA)" +
              "</a>" +
            "</div>" +
            "<div style='font-size:12px;color:#4a5568;word-break:break-all;text-align:center;'>" +
              "Link mở khóa nhanh dành riêng cho Giám đốc: <a href='" + linkDirectorAutoUnlock + "'>" + linkDirectorAutoUnlock + "</a>" +
            "</div>" +
          "</div>" +
        "</div>";

      MailApp.sendEmail({
        to: EMAIL_GIAM_DOC,
        subject: subjectBoss,
        htmlBody: htmlBoss
      });
    }

    // 1B. Email gửi riêng cho Quản lý bảo vệ & Bảo vệ cổng -> Chỉ chứa link xem (?view=dash), tuyệt đối không kèm PIN
    if (EMAIL_QL_VA_BAO_VE) {
      var subjectGuard = "[THÔNG BÁO NẮM THÔNG TIN - CHỜ DUYỆT] " + r.tenncc + " (" + r.ngay + ")";
      var htmlGuard =
        "<div style='font-family:Arial,sans-serif;max-width:600px;border:1px solid #cbd5e0;border-radius:8px;overflow:hidden;'>" +
          "<div style='background:#2b6cb0;color:#fff;padding:14px 18px;font-size:15px;font-weight:bold;'>" +
            "👁️ THÔNG BÁO ĐĂNG KÝ MỚI (ĐANG CHỜ GIÁM ĐỐC DUYỆT)" +
          "</div>" +
          "<div style='padding:16px 18px;color:#1a202c;line-height:1.6;font-size:14px;'>" +
            "<p style='margin-top:0;color:#b7791f;'><b>Lưu ý:</b> Đơn này đang chờ Giám đốc (Cô bé) phê duyệt. Bảo vệ chỉ cho vào khi nhận được email xác nhận ĐÃ DUYỆT.</p>" +
            tableHtml +
            "<div style='text-align:center;margin:16px 0 8px;'>" +
              "<a href='" + linkViewOnly + "' style='background:#1b365d;color:#fff;padding:10px 20px;text-decoration:none;border-radius:6px;font-weight:bold;display:inline-block;'>" +
                "👉 MỞ DANH SÁCH THEO DÕI (CHẾ ĐỘ XEM)" +
              "</a>" +
            "</div>" +
          "</div>" +
        "</div>";

      MailApp.sendEmail({
        to: EMAIL_QL_VA_BAO_VE,
        subject: subjectGuard,
        htmlBody: htmlGuard
      });
    }
  }

  // LUỒNG 2: GIÁM ĐỐC BẤM DUYỆT / TỪ CHỐI -> GỬI GMAIL PHẢN HỒI NGƯỢC LẠI CHO BỘ PHẬN & BẢO VỆ CỔNG
  else if (data.action === "updateStatus") {
    if (String(data.pin) !== DIRECTOR_PIN) {
      return ContentService.createTextOutput(JSON.stringify({ status: "unauthorized" })).setMimeType(ContentService.MimeType.JSON);
    }

    var rows = sheet.getDataRange().getValues();
    var linkViewOnly2 = (data.webUrl && data.webUrl.indexOf("http") === 0) ? data.webUrl : DEFAULT_LINK_WEB;

    for (var i = 1; i < rows.length; i++) {
      if (String(rows[i][0]) === String(data.id)) {
        sheet.getRange(i + 1, 15).setValue(data.trangthai);

        var nguoiGui = String(rows[i][1]);
        var emailNguoiGui = String(rows[i][2]).trim();
        var sdtNguoiGui = String(rows[i][3]);
        var loai = String(rows[i][4]);
        var ngay = String(rows[i][5]);
        var gio = String(rows[i][6]);
        var boPhan = String(rows[i][7]);
        var tenNcc = String(rows[i][8]);
        var nguoiVao = String(rows[i][9]);
        var cccd = String(rows[i][10]);
        var bienSo = String(rows[i][11]);
        var noiDung = String(rows[i][13]);

        var recipients = [];
        if (emailNguoiGui && emailNguoiGui.indexOf("@") > 0) recipients.push(emailNguoiGui);
        if (EMAIL_QL_VA_BAO_VE) recipients.push(EMAIL_QL_VA_BAO_VE);

        if (recipients.length > 0) {
          var isApproved = (data.trangthai === "Đã duyệt");
          var headerBg = isApproved ? "#2f855a" : "#c53030";
          var statusIcon = isApproved ? "✅ GIÁM ĐỐC (CÔ BÉ) ĐÃ DUYỆT CHO VÀO" : "❌ GIÁM ĐỐC (CÔ BÉ) KHÔNG DUYỆT";
          var subjectReply = "[" + data.trangthai.toUpperCase() + "] " + tenNcc + " (" + ngay + ")";

          var htmlReply =
            "<div style='font-family:Arial,sans-serif;max-width:600px;border:1px solid #cbd5e0;border-radius:8px;overflow:hidden;'>" +
              "<div style='background:" + headerBg + ";color:#fff;padding:14px 18px;font-size:15px;font-weight:bold;'>" +
                statusIcon +
              "</div>" +
              "<div style='padding:16px 18px;color:#1a202c;line-height:1.6;font-size:14px;'>" +
                "<p style='margin-top:0;'>Kết quả phê duyệt từ <b>Giám đốc (Cô bé)</b> gửi tới <b>Bộ phận " + boPhan + " (" + nguoiGui + ")</b>, <b>Quản lý bảo vệ</b> và <b>Bảo vệ trực cổng</b>:</p>" +
                "<table style='width:100%;border-collapse:collapse;margin-bottom:16px;'>" +
                  "<tr><td style='padding:6px;border-bottom:1px solid #edf2f7;width:36%;color:#4a5568;'><b>Trạng thái:</b></td><td style='padding:6px;border-bottom:1px solid #edf2f7;color:" + headerBg + ";'><b>" + data.trangthai + "</b></td></tr>" +
                  "<tr><td style='padding:6px;border-bottom:1px solid #edf2f7;color:#4a5568;'><b>Đơn vị / NCC:</b></td><td style='padding:6px;border-bottom:1px solid #edf2f7;'><b>" + tenNcc + "</b> (" + loai + ")</td></tr>" +
                  "<tr><td style='padding:6px;border-bottom:1px solid #edf2f7;color:#4a5568;'><b>Người vào & CCCD:</b></td><td style='padding:6px;border-bottom:1px solid #edf2f7;'>" + nguoiVao + " - " + cccd + "</td></tr>" +
                  "<tr><td style='padding:6px;border-bottom:1px solid #edf2f7;color:#4a5568;'><b>Biển số xe:</b></td><td style='padding:6px;border-bottom:1px solid #edf2f7;'>" + bienSo + "</td></tr>" +
                  "<tr><td style='padding:6px;border-bottom:1px solid #edf2f7;color:#4a5568;'><b>Thời gian:</b></td><td style='padding:6px;border-bottom:1px solid #edf2f7;'>" + gio + " | Ngày " + ngay + "</td></tr>" +
                  "<tr><td style='padding:6px;border-bottom:1px solid #edf2f7;color:#4a5568;'><b>Người đăng ký:</b></td><td style='padding:6px;border-bottom:1px solid #edf2f7;'>" + nguoiGui + " (" + sdtNguoiGui + ")</td></tr>" +
                  "<tr><td style='padding:6px;border-bottom:1px solid #edf2f7;color:#4a5568;'><b>Nội dung việc:</b></td><td style='padding:6px;border-bottom:1px solid #edf2f7;'>" + noiDung + "</td></tr>" +
                "</table>" +
                "<div style='text-align:center;margin:16px 0 8px;'>" +
                  "<a href='" + linkViewOnly2 + "' style='background:#1b365d;color:#fff;padding:10px 20px;text-decoration:none;border-radius:6px;font-weight:bold;display:inline-block;'>" +
                    "👉 MỞ DANH SÁCH ĐỐI CHIẾU TẠI CỔNG" +
                  "</a>" +
                "</div>" +
              "</div>" +
            "</div>";

          MailApp.sendEmail({
            to: recipients.join(", "),
            subject: subjectReply,
            htmlBody: htmlReply
          });
        }
        break;
      }
    }
  }

  return ContentService.createTextOutput(JSON.stringify({ status: "ok" })).setMimeType(ContentService.MimeType.JSON);
}
