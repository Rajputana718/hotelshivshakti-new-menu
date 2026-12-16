(function () {
  var C = window.APP_CONFIG, MENU = window.MENU;
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var rs = function (n) { return "₹" + n; };

  var params = new URLSearchParams(location.search);
  var table = parseInt(params.get("table"), 10);
  var cart = {};          // key -> {key, name, opt, price, qty}
  var soldout = {};
  var query = "";

  $("hName").textContent = C.HOTEL_NAME;
  $("hTag").textContent = C.TAGLINE || "";
  if (DB.mode === "demo") $("demoBar").style.display = "block";

  function validTable(t) { return t >= 1 && t <= C.TABLES; }

  function setTable(t) {
    table = t;
    $("tblPill").textContent = "Table " + t;
    $("shTbl").textContent = "(Table " + t + ")";
    var u = new URL(location.href); u.searchParams.set("table", t);
    history.replaceState(null, "", u.toString());
    $("pick").classList.remove("show");
    loadMine();
  }

  // ---------- Table picker (agar QR me table nahi hai) ----------
  (function () {
    var g = $("pickGrid"), h = "";
    for (var i = 1; i <= C.TABLES; i++) h += '<button data-t="' + i + '">' + i + "</button>";
    g.innerHTML = h;
    g.addEventListener("click", function (e) {
      var t = parseInt(e.target.getAttribute("data-t"), 10);
      if (t) setTable(t);
    });
  })();

  // ---------- Menu render ----------
  function chipsHtml() {
    return MENU.map(function (c, i) {
      return '<button class="chip' + (i === 0 ? " on" : "") + '" data-c="' + c.id + '">' + esc(c.name) + "</button>";
    }).join("");
  }
  $("chips").innerHTML = chipsHtml();
  $("chips").addEventListener("click", function (e) {
    var id = e.target.getAttribute("data-c");
    if (!id) return;
    var el = document.getElementById("sec-" + id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  function ctrl(key, name, opt, price) {
    var q = cart[key] ? cart[key].qty : 0;
    var a = 'data-k="' + esc(key) + '" data-n="' + esc(name) + '" data-o="' + esc(opt || "") + '" data-p="' + price + '"';
    if (!q) return '<button class="add" data-act="add" ' + a + ">ADD</button>";
    return '<div class="step"><button data-act="dec" ' + a + '>−</button><span>' + q + '</span><button data-act="add" ' + a + ">+</button></div>";
  }

  function renderMenu() {
    var ql = query.trim().toLowerCase(), html = "", any = false;
    MENU.forEach(function (c) {
      var items = c.items.filter(function (it) { return !ql || it.n.toLowerCase().indexOf(ql) >= 0 || c.name.toLowerCase().indexOf(ql) >= 0; });
      if (!items.length) return;
      any = true;
      html += '<section class="sec" id="sec-' + c.id + '"><h2>' + esc(c.name) + "</h2>";
      items.forEach(function (it) {
        if (it.opts) {
          var allOff = it.opts.every(function (o) { return soldout[o.key] || soldout[it.key]; });
          html += '<div class="item' + (allOff ? " off" : "") + '"><div class="nm">' + esc(it.n) + "</div>";
          it.opts.forEach(function (o) {
            var off = soldout[o.key] || soldout[it.key];
            html += '<div class="opt"><div class="pr">' + esc(o.l) + " · " + rs(o.p) + "</div>" +
              (off ? '<span class="sold">Available nahi</span>' : ctrl(o.key, it.n, o.l, o.p)) + "</div>";
          });
          html += "</div>";
        } else {
          var off2 = soldout[it.key];
          html += '<div class="item' + (off2 ? " off" : "") + '"><div class="row"><div><div class="nm">' + esc(it.n) + '</div><div class="pr">' + rs(it.p) + "</div>" +
            (it.d ? '<div class="desc">' + esc(it.d) + "</div>" : "") + "</div>" +
            (off2 ? '<span class="sold">Available nahi</span>' : ctrl(it.key, it.n, "", it.p)) + "</div></div>";
        }
      });
      html += "</section>";
    });
    $("menu").innerHTML = any ? html : '<div class="empty">Koi dish nahi mili.</div>';
    updateBar();
  }

  $("q").addEventListener("input", function (e) { query = e.target.value; renderMenu(); });

  // scroll-spy for chips
  var spyT;
  window.addEventListener("scroll", function () {
    clearTimeout(spyT);
    spyT = setTimeout(function () {
      var cur = null;
      MENU.forEach(function (c) {
        var el = document.getElementById("sec-" + c.id);
        if (el && el.getBoundingClientRect().top < 120) cur = c.id;
      });
      if (!cur) return;
      var chips = document.querySelectorAll(".chip");
      Array.prototype.forEach.call(chips, function (ch) {
        var on = ch.getAttribute("data-c") === cur;
        ch.classList.toggle("on", on);
        if (on) { var p = $("chips"); p.scrollLeft = ch.offsetLeft - p.clientWidth / 2 + ch.clientWidth / 2; }
      });
    }, 60);
  }, { passive: true });

  // ---------- Cart ----------
  function changeCart(act, d) {
    var k = d.k;
    if (act === "add") {
      if (!cart[k]) cart[k] = { key: k, name: d.n, opt: d.o, price: parseInt(d.p, 10), qty: 0 };
      cart[k].qty++;
    } else if (act === "dec" && cart[k]) {
      cart[k].qty--;
      if (cart[k].qty <= 0) delete cart[k];
    }
  }
  function cartInfo() {
    var n = 0, t = 0;
    Object.keys(cart).forEach(function (k) { n += cart[k].qty; t += cart[k].qty * cart[k].price; });
    return { n: n, t: t };
  }
  function updateBar() {
    var i = cartInfo();
    $("cartBar").style.display = i.n ? "flex" : "none";
    $("cbCount").textContent = "🛒 " + i.n + " item" + (i.n > 1 ? "s" : "") + " · Order dekhein";
    $("cbTotal").textContent = rs(i.t);
    $("callBtn").classList.toggle("lower", !i.n);
  }
  function dataOf(el) {
    return { k: el.getAttribute("data-k"), n: el.getAttribute("data-n"), o: el.getAttribute("data-o"), p: el.getAttribute("data-p") };
  }
  $("menu").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-act]");
    if (!b) return;
    changeCart(b.getAttribute("data-act"), dataOf(b));
    renderMenu();
  });

  function renderSheet() {
    var ks = Object.keys(cart), h = "";
    ks.forEach(function (k) {
      var l = cart[k];
      h += '<div class="line"><div><div class="nm">' + esc(l.name) + (l.opt ? " (" + esc(l.opt) + ")" : "") + "</div><small>" + rs(l.price) + " x " + l.qty + " = " + rs(l.price * l.qty) + "</small></div>" +
        '<div class="step"><button data-act="dec" data-k="' + esc(k) + '">−</button><span>' + l.qty + '</span><button data-act="add" data-k="' + esc(k) + '" data-n="' + esc(l.name) + '" data-o="' + esc(l.opt) + '" data-p="' + l.price + '">+</button></div></div>';
    });
    $("lines").innerHTML = h;
    $("shTotal").textContent = rs(cartInfo().t);
    if (!ks.length) closeSheet();
  }
  function openSheet() { renderSheet(); $("sheetBg").classList.add("show"); }
  function closeSheet() { $("sheetBg").classList.remove("show"); }
  $("cartBar").addEventListener("click", openSheet);
  $("closeBtn").addEventListener("click", closeSheet);
  $("sheetBg").addEventListener("click", function (e) { if (e.target === $("sheetBg")) closeSheet(); });
  $("lines").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-act]");
    if (!b) return;
    changeCart(b.getAttribute("data-act"), dataOf(b));
    renderSheet(); renderMenu();
  });

  // ---------- Toast ----------
  var tT;
  function toast(m) {
    var t = $("toast"); t.textContent = m; t.classList.add("show");
    clearTimeout(tT); tT = setTimeout(function () { t.classList.remove("show"); }, 3200);
  }

  // ---------- Place order ----------
  $("placeBtn").addEventListener("click", function () {
    if (!validTable(table)) { $("pick").classList.add("show"); return; }
    var i = cartInfo();
    if (!i.n) return;
    var btn = $("placeBtn");
    btn.disabled = true; btn.textContent = "Bhej rahe hain...";
    var items = Object.keys(cart).map(function (k) {
      var l = cart[k];
      return { name: l.name, opt: l.opt || "", qty: l.qty, price: l.price };
    });
    DB.addOrder({ type: "order", table: table, items: items, total: i.t, note: $("note").value.trim().slice(0, 200) })
      .then(function (o) {
        remember(o.id);
        cart = {}; $("note").value = "";
        closeSheet(); renderMenu();
        toast("Order bhej diya gaya ✅ Table " + table);
        window.scrollTo({ top: 0, behavior: "smooth" });
      })
      .catch(function () { toast("Order nahi ja paya. Internet check karke dobara try karein."); })
      .then(function () { btn.disabled = false; btn.textContent = "Order bhejein"; });
  });

  // ---------- Waiter call ----------
  var callLock = false;
  $("callBtn").addEventListener("click", function () {
    if (!validTable(table)) { $("pick").classList.add("show"); return; }
    if (callLock) { toast("Waiter ko bata diya gaya hai, thoda ruk jayein."); return; }
    callLock = true; setTimeout(function () { callLock = false; }, 45000);
    DB.addOrder({ type: "call", table: table, items: [], total: 0, note: "" })
      .then(function () { toast("Waiter ko bula liya 🔔"); })
      .catch(function () { callLock = false; toast("Abhi nahi ho paya, dobara try karein."); });
  });

  // ---------- Order tracking ----------
  var LABEL = {
    "new": "Order mil gaya, kitchen me bhej diya",
    preparing: "Ban raha hai 👨‍🍳",
    ready: "Ready hai, abhi aapke paas aa raha hai",
    done: "Serve ho gaya",
    cancelled: "Cancel ho gaya"
  };
  var tracked = {}, mineData = {};
  function remember(id) {
    var arr = mine(); arr.unshift(id); arr = arr.slice(0, 5);
    try { localStorage.setItem("ss_mine", JSON.stringify(arr)); } catch (e) {}
    watch(id);
  }
  function mine() { try { return JSON.parse(localStorage.getItem("ss_mine") || "[]"); } catch (e) { return []; } }
  function loadMine() { mine().forEach(watch); }
  function watch(id) {
    if (tracked[id]) return;
    tracked[id] = true;
    DB.onOrder(id, function (o) { mineData[id] = o; renderTrack(); });
  }
  function renderTrack() {
    var h = "";
    mine().forEach(function (id) {
      var o = mineData[id];
      if (!o || o.type === "call" || o.status === "done" || o.status === "cancelled") return;
      var n = o.items.reduce(function (a, x) { return a + x.qty; }, 0);
      h += '<div class="trk ' + o.status + '"><b>Order #' + esc(String(o.id).slice(-4).toUpperCase()) + "</b> · Table " + esc(o.table) + " · " + n + " items<br>" + esc(LABEL[o.status] || o.status) + "</div>";
    });
    $("track").innerHTML = h;
  }

  // ---------- Init ----------
  DB.onSoldOut(function (s) { soldout = s || {}; renderMenu(); });
  renderMenu();
  if (validTable(table)) setTable(table); else $("pick").classList.add("show");
})();
