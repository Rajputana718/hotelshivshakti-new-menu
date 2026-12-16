(function () {
  var C = window.APP_CONFIG;
  var $ = function (id) { return document.getElementById(id); };

  function svgFor(text, px) {
    var qr = new window.QRCodeLib(-1, window.QRErrorCorrectLevel.M);
    qr.addData(text);
    qr.make();
    var n = qr.getModuleCount(), q = 2, size = n + q * 2, d = "";
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        if (qr.isDark(r, c)) d += "M" + (c + q) + " " + (r + q) + "h1v1h-1z";
      }
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + px + '" height="' + px + '" viewBox="0 0 ' + size + " " + size +
      '" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="' + d + '" fill="#14301f"/></svg>';
  }

  function clean(u) { return u.trim().replace(/\/+$/, "").replace(/\/index\.html$/, ""); }

  function build() {
    var base = clean($("base").value);
    if (!/^https?:\/\//i.test(base)) {
      $("sample").textContent = "Pehle poora address daalein, jaise https://shivshakti.vercel.app";
      return;
    }
    try { localStorage.setItem("ss_base", base); } catch (e) {}
    $("sample").textContent = "Table 6 ka link: " + base + "/?table=6";
    var h = "";
    for (var i = 1; i <= C.TABLES; i++) {
      var url = base + "/?table=" + i;
      h += '<div class="qrcard"><div class="h">HOTEL SHIV SHAKTI</div><div class="box">' + svgFor(url, 150) +
        '</div><div class="t">Table ' + i + '</div><div class="s">Scan karein, menu dekhein aur order karein</div></div>';
    }
    $("grid").innerHTML = h;
  }

  $("gen").addEventListener("click", build);
  var saved = "";
  try { saved = localStorage.getItem("ss_base") || ""; } catch (e) {}
  if (!saved && /^https?:/.test(location.origin)) saved = location.origin;
  if (saved) { $("base").value = saved; build(); }
})();
