// ============================================================================
// v5.2 - "SỬA & GỬI LẠI": hủy đơn cũ khi người đăng ký gửi đơn thay thế.
// Đây là FILE MỚI, thêm vào dự án Apps Script đang chạy (không thay Code.gs).
// Sau đó thêm vào DÒNG ĐẦU TIÊN bên trong hàm doPost(e) của Code.gs:
//
//     var kqGuiLai = xuLyGuiLai(e); if (kqGuiLai) return kqGuiLai;
//
// ============================================================================
function xuLyGuiLai(e) {
  var data = JSON.parse(e.postData.contents);
  if (data.action !== "cancelOrder" && data.action !== "updateStatus") return null;

  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0]; // tab dữ liệu là tab đầu tiên
  var rows = sheet.getDataRange().getValues();
  function timDong(id) {
    for (var i = 1; i < rows.length; i++) if (String(rows[i][0]) === String(id)) return i;
    return -1;
  }
  function traVe(status) {
    return ContentService.createTextOutput(JSON.stringify({ status: status })).setMimeType(ContentService.MimeType.JSON);
  }

  var i = timDong(data.id);
  if (i < 0) return null;
  var daHuy = String(rows[i][14]) === "Đã hủy";

  // Chặn duyệt / từ chối một đơn đã hủy (vd bấm từ thông báo hoặc email cũ)
  if (data.action === "updateStatus") return daHuy ? traVe("cancelled") : null;

  if (daHuy) return traVe("ok");
  // Chỉ hủy khi đơn thay thế đã có trong Sheet và cùng email người gửi
  var j = timDong(data.thayBang);
  var email = String(data.email || "").trim().toLowerCase();
  if (j < 0 || j === i || !email ||
      String(rows[i][2]).trim().toLowerCase() !== email ||
      String(rows[j][2]).trim().toLowerCase() !== email) return traVe("rejected");

  var trangThaiCu = String(rows[i][14]);
  sheet.getRange(i + 1, 15).setValue("Đã hủy");

  // Báo bảo vệ + người gửi, quan trọng nhất khi đơn cũ đã được duyệt
  try {
    var nhan = [email];
    if (typeof EMAIL_QL_VA_BAO_VE !== "undefined" && EMAIL_QL_VA_BAO_VE) nhan.push(EMAIL_QL_VA_BAO_VE);
    MailApp.sendEmail({
      to: nhan.join(", "),
      subject: "[ĐÃ HỦY] Đơn " + data.id + " - " + rows[i][8],
      body: "Đơn " + data.id + " (" + rows[i][8] + ", trạng thái trước đó: " + trangThaiCu + ") đã bị HỦY.\n" +
            "Đơn thay thế: " + data.thayBang + " - cần Giám đốc duyệt.\n" +
            "Bảo vệ KHÔNG cho vào theo đơn " + data.id + "."
    });
  } catch (err) { console.log("Không gửi được email hủy: " + err); }
  return traVe("ok");
}
