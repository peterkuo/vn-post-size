'use strict';

// (A)-class Vietnam-specific app: UI supports Vietnamese (vi) + English (en).
// Unsupported primary browser languages fall back to English per webapp-kit/languages.md.
const messages = {
  "en": {
    "name": "English",
    "appTitle": "VN Post Volumetric Weight",
    "regionBadge": "VN Only",
    "language": "Language",
    "auto": "Automatic",
    "help": "Help & Rules",
    "close": "Close",
    "heroLabel": "Chargeable weight",
    "kgUnit": "kg",
    "cmUnit": "cm",
    "billedVol": "Billed by volume (+{diff} kg vs scale)",
    "billedAct": "Billed by actual weight (no volume penalty)",
    "billedEq": "Exact match (actual = volumetric)",
    "actualVsVolLabel": "Scale vs Volumetric",
    "actualVsVolFmt": "{act} kg scale · {vol} kg vol",
    "statusOk": "Standard OK",
    "statusVolume": "Volume surcharge",
    "statusBulky": "Bulky / BBS tier",
    "statusOversized": "Oversized limit",
    "carrierLabel": "Carrier (Vietnam domestic)",
    "carrierVnpost": "VNPost / EMS",
    "carrierVnpostSub": "Max 150cm · 30kg",
    "carrierVtp": "Viettel Post",
    "carrierVtpSub": "L+W+H <100cm std",
    "carrierGhtk": "GHTK",
    "carrierGhtkSub": "Exp ≤100cm · 20kg",
    "divisorLabel": "Volumetric divisor",
    "div6000": "÷6000 (Standard / Air)",
    "div5000": "÷5000 (Special / Express)",
    "div4000": "÷4000 (Road / BBS)",
    "lengthLabel": "Length (cm)",
    "widthLabel": "Width (cm)",
    "heightLabel": "Height (cm)",
    "weightLabel": "Actual weight (kg)",
    "chartTitle": "Parcel Proportion & Limit Check",
    "legendActual": "Actual",
    "legendVol": "Volumetric",
    "legendLimit": "Carrier cap",
    "bdVolWeight": "Volumetric weight",
    "bdBoxVol": "Parcel volume",
    "bdSizeRatio": "Longest / L+Girth",
    "bdPackTip": "Max H to avoid vol. fee",
    "packTipOk": "Already optimal",
    "packTipHeight": "H ≤ {h} cm",
    "packTipTooSmall": "Box volume exceeds scale",
    "copySummary": "Copy summary",
    "reset": "Reset",
    "copied": "Summary copied to clipboard.",
    "copyFallback": "Copy failed. Please select and copy from screen.",
    "resetDone": "Inputs reset.",
    "undo": "Undo",
    "disclaimerShort": "Local estimate only (Vietnam 2026 · verify service limits and divisor with the carrier). Not official carrier billing or legal advice.",
    "rulesHeading": "2025–2026 Carrier Constants",
    "rulesBody": "VNPost / EMS: L×W×H ÷ 6000, max side 150 cm, L+2(W+H) ≤ 300 cm, max 30 kg. Viettel Post: ÷6000 air / ÷4000–5000 road, L+W+H ≥ 100 cm or >15 kg triggers bulky tier (max 150 cm / 30 kg). GHTK: Express ÷6000 (max 100 cm / 20 kg); larger parcels require BBS bulky service (÷4000, up to 150 cm / 50 kg).",
    "regionHeading": "Applicable Region & Disclaimer",
    "regionNotice": "Designed strictly for Vietnam domestic shipping (VN). Carrier billing depends on actual service tier, hub re-measurement, and rounding increments (often 0.5 kg steps). All inputs stay locally on your device.",
    "share": "Share",
    "shareCopied": "Link copied.",
    "shareFailed": "Unable to share or copy the link.",
    "moreApps": "More apps by TaiOne ↗",
    "moreAppsAria": "More apps by TaiOne (opens in a new tab)",
    "pastTitle": "Version history",
    "pastCurrent": "Current version",
    "pastHint": "Open a fixed version in a new tab with separate settings, or download its HTML file. Your current app stays unchanged.",
    "openPast": "Open",
    "savePast": "Download",
    "pastAll": "Show all versions",
    "pastLoading": "Loading…",
    "pastEmpty": "No earlier versions available.",
    "pastUnavailable": "Connect to the internet and reopen version history to retry.",
    "installApple": "In Safari, tap Share → Add to Home Screen → Add.",
    "installAndroid": "In Chrome, open the ⋮ menu and choose Install or Add to Home screen. Follow the prompts.",
    "download": "Download offline HTML",
    "browserUpdates": "Your browser checks for updates when you open this page.",
    "updates": "To update this installed app, select “Check for updates and install”. The new version takes effect next time you open it.",
    "downloadHelp": "Save the current version as an offline HTML file. This does not update the installed app. Download again for a newer version.",
    "fixedVersion": "The HTML file never updates itself, even online. Download it again for a newer version.",
    "author": "TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.",
    "feedback": "Report issue / suggestion / wish",
    "checkUpdate": "Check for updates and install",
    "checking": "Checking…",
    "latest": "Already up to date.",
    "updated": "Update saved. It will apply next time you open the app.",
    "updateFailed": "Update failed. Try again when online.",
    "summaryTemplate": "VN Post Volumetric Weight ({carrier} · ÷{divisor})\nBox: {l} × {w} × {h} cm ({vol} cm³)\nActual: {act} kg · Volumetric: {volKg} kg\nChargeable: {chg} kg ({status})"
  },
  "vi": {
    "name": "Tiếng Việt",
    "appTitle": "Tính cân nặng quy đổi VN",
    "regionBadge": "Nội địa VN",
    "language": "Ngôn ngữ",
    "auto": "Tự động",
    "help": "Hướng dẫn & Quy định",
    "close": "Đóng",
    "heroLabel": "Trọng lượng tính cước",
    "kgUnit": "kg",
    "cmUnit": "cm",
    "billedVol": "Tính theo thể tích (+{diff} kg so với cân)",
    "billedAct": "Tính theo cân thực tế (không bị độn cước)",
    "billedEq": "Bằng nhau (thực tế = quy đổi)",
    "actualVsVolLabel": "Thực tế vs Quy đổi",
    "actualVsVolFmt": "{act} kg cân · {vol} kg thể tích",
    "statusOk": "Đạt chuẩn thường",
    "statusVolume": "Tính cước thể tích",
    "statusBulky": "Hàng cồng kềnh / BBS",
    "statusOversized": "Vượt kích thước tối đa",
    "carrierLabel": "Đơn vị vận chuyển (Nội địa VN)",
    "carrierVnpost": "VNPost / EMS",
    "carrierVnpostSub": "Tối đa 150cm · 30kg",
    "carrierVtp": "Viettel Post",
    "carrierVtpSub": "D+R+C <100cm chuẩn",
    "carrierGhtk": "GHTK",
    "carrierGhtkSub": "Nhanh ≤100cm · 20kg",
    "divisorLabel": "Hệ số chia quy đổi",
    "div6000": "÷6000 (Chuẩn / Hàng không)",
    "div5000": "÷5000 (Nhanh / Riêng)",
    "div4000": "÷4000 (Đường bộ / BBS)",
    "lengthLabel": "Chiều dài (cm)",
    "widthLabel": "Chiều rộng (cm)",
    "heightLabel": "Chiều cao (cm)",
    "weightLabel": "Cân nặng thực tế (kg)",
    "chartTitle": "Tỷ lệ kiện hàng & Kiểm tra giới hạn",
    "legendActual": "Thực tế",
    "legendVol": "Quy đổi",
    "legendLimit": "Giới hạn hãng",
    "bdVolWeight": "Cân nặng quy đổi",
    "bdBoxVol": "Thể tích hộp",
    "bdSizeRatio": "Dài nhất / Dài+Chu vi",
    "bdPackTip": "Chiều cao tối đa tránh cồng kềnh",
    "packTipOk": "Đã tối ưu theo cân",
    "packTipHeight": "Cao ≤ {h} cm",
    "packTipTooSmall": "Hộp quá to so với cân",
    "copySummary": "Sao chép kết quả",
    "reset": "Đặt lại",
    "copied": "Đã sao chép kết quả vào bộ nhớ tạm.",
    "copyFallback": "Không sao chép được. Vui lòng chọn và sao chép trên màn hình.",
    "resetDone": "Đã đặt lại thông số.",
    "undo": "Hoàn tác",
    "disclaimerShort": "Chỉ dùng ước tính tại máy (VN 2026 · xác nhận giới hạn và hệ số với hãng). Không thay thế bảng giá chính thức của hãng.",
    "rulesHeading": "Quy định vận chuyển nội địa 2025–2026",
    "rulesBody": "VNPost / EMS: D×R×C ÷ 6000, cạnh dài nhất ≤ 150 cm, Dài+2(Rộng+Cao) ≤ 300 cm, tối đa 30 kg. Viettel Post: ÷6000 hàng không / ÷4000–5000 đường bộ; tổng D+R+C ≥ 100 cm hoặc >15 kg chuyển nhóm cồng kềnh (tối đa 150 cm / 30 kg). GHTK: Express ÷6000 (tối đa 100 cm / 20 kg); kiện lớn hơn chuyển dịch vụ BBS (÷4000, tối đa 150 cm / 50 kg).",
    "regionHeading": "Phạm vi áp dụng & Miễn trừ",
    "regionNotice": "Thiết kế riêng cho vận chuyển nội địa Việt Nam (VN). Cước thực tế phụ thuộc gói dịch vụ, đo lại tại bưu cục và bước làm tròn (thường làm tròn 0.5 kg). Toàn bộ dữ liệu chỉ lưu trên máy của bạn.",
    "share": "Chia sẻ",
    "shareCopied": "Đã sao chép liên kết.",
    "shareFailed": "Không thể chia sẻ hoặc sao chép liên kết.",
    "moreApps": "Xem thêm ứng dụng của TaiOne ↗",
    "moreAppsAria": "Xem thêm ứng dụng của TaiOne (mở tab mới)",
    "pastTitle": "Lịch sử phiên bản",
    "pastCurrent": "Phiên bản hiện tại",
    "pastHint": "Mở phiên bản cố định trong tab mới với cài đặt riêng hoặc tải tệp HTML. Ứng dụng hiện tại của bạn vẫn giữ nguyên.",
    "openPast": "Mở",
    "savePast": "Tải xuống",
    "pastAll": "Hiện tất cả phiên bản",
    "pastLoading": "Đang tải…",
    "pastEmpty": "Chưa có phiên bản cũ hơn.",
    "pastUnavailable": "Kết nối mạng và mở lại lịch sử để thử lại.",
    "installApple": "Trong Safari, chạm Chia sẻ → Thêm vào MH chính → Thêm.",
    "installAndroid": "Trong Chrome, mở menu ⋮ và chọn Cài đặt hoặc Thêm vào Màn hình chính rồi làm theo hướng dẫn.",
    "download": "Tải bản HTML ngoại tuyến",
    "browserUpdates": "Trình duyệt tự kiểm tra bản cập nhật mỗi khi bạn mở trang này.",
    "updates": "Để cập nhật ứng dụng đã cài, chọn “Kiểm tra và cài đặt cập nhật”. Phiên bản mới áp dụng vào lần mở tiếp theo.",
    "downloadHelp": "Lưu phiên bản hiện tại thành tệp HTML dùng ngoại tuyến. Thao tác này không cập nhật ứng dụng đã cài.",
    "fixedVersion": "Tệp HTML không tự cập nhật ngay cả khi có mạng. Hãy tải lại để lấy bản mới hơn.",
    "author": "TaiOne đọc gần giống Đài Loan (Taiwan). Mong những công cụ nhỏ này giúp ngày của bạn nhẹ nhàng hơn.",
    "feedback": "Báo lỗi / góp ý / đề xuất",
    "checkUpdate": "Kiểm tra và cài đặt cập nhật",
    "checking": "Đang kiểm tra…",
    "latest": "Bạn đang dùng bản mới nhất.",
    "updated": "Đã lưu bản mới. Sẽ áp dụng ở lần mở tiếp theo.",
    "updateFailed": "Cập nhật thất bại. Hãy thử lại khi có mạng.",
    "summaryTemplate": "Tính cân nặng quy đổi VN ({carrier} · ÷{divisor})\nKích thước: {l} × {w} × {h} cm ({vol} cm³)\nThực tế: {act} kg · Quy đổi: {volKg} kg\nTính cước: {chg} kg ({status})"
  }
};

function matchLanguage(tag) {
  if (!tag) return;
  const [base] = String(tag).toLowerCase().replaceAll('_', '-').split('-');
  if (Object.hasOwn(messages, base)) return base;
}

function detectLanguage(preferences, language) {
  const primary = preferences?.[0] || language;
  return matchLanguage(primary) || 'en';
}


/* taione-share-result-i18n */
;(function(){
  var _sr = {"en":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"zh-TW":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-HK":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-CN":{"shareResult":"分享结果","shareCopied":"已复制试算结果与链接"},"ja":{"shareResult":"結果を共有","shareCopied":"試算結果とリンクをコピーしました"},"ko":{"shareResult":"결과 공유","shareCopied":"계산 결과와 링크를 복사했습니다"},"de":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"fr":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"es":{"shareResult":"Compartir resultado","shareCopied":"Resultado y enlace copiados"},"pt":{"shareResult":"Compartilhar resultado","shareCopied":"Resultado e link copiados"},"it":{"shareResult":"Condividi risultato","shareCopied":"Risultato e link copiati"},"nl":{"shareResult":"Resultaat delen","shareCopied":"Resultaat en link gekopieerd"},"sv":{"shareResult":"Dela resultat","shareCopied":"Resultat och länk kopierade"},"da":{"shareResult":"Del resultat","shareCopied":"Resultat og link kopieret"},"nb":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"no":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"pl":{"shareResult":"Udostępnij wynik","shareCopied":"Skopiowano wynik i link"},"ar":{"shareResult":"مشاركة النتيجة","shareCopied":"تم نسخ النتيجة والرابط"},"hi":{"shareResult":"परिणाम साझा करें","shareCopied":"परिणाम और लिंक कॉपी किए गए"},"id":{"shareResult":"Bagikan Hasil","shareCopied":"Hasil & tautan disalin"},"ms":{"shareResult":"Kongsi Hasil","shareCopied":"Hasil & pautan disalin"},"th":{"shareResult":"แชร์ผลลัพธ์","shareCopied":"คัดลอกผลลัพธ์และลิงก์แล้ว"},"vi":{"shareResult":"Chia sẻ kết quả","shareCopied":"Đã sao chép kết quả và liên kết"},"fil":{"shareResult":"Ibahagi ang Resulta","shareCopied":"Nakopya ang resulta at link"},"ru":{"shareResult":"Поделиться","shareCopied":"Результат и ссылка скопированы"},"tr":{"shareResult":"Sonucu Paylaş","shareCopied":"Sonuç ve bağlantı kopyalandı"},"bn":{"shareResult":"ফলাফল শেয়ার করুন","shareCopied":"ফলাফল ও লিঙ্ক কপি হয়েছে"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _t = _sr[_k] || _sr[_k.split('-')[0]] || _sr.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.shareResult) _add.shareResult = _t.shareResult;
      if (!_o.shareCopied) _add.shareCopied = _t.shareCopied;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();
if (typeof module !== 'undefined') module.exports = { messages, matchLanguage, detectLanguage };
