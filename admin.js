(function () {
  var C = window.APP_CONFIG, MENU = window.MENU;
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var rs = function (n) { return "₹" + n; };

  var orders = [], soldout = {}, seen = {}, firstLoad = true, soundOn = false, started = false;
  var tab = "live";

  $("aName").textContent = C.HOTEL_NAME;

  // ---------- Login ----------
  function authed() { try { return sessionStorage.getItem("ss_admin") === "1"; } catch (e) { return false; } }
  function showLogin() { $("loginBox").style.display = "block"; $("app").style.display = "none"; }
  function showApp() { $("loginBox").style.display = "none"; $("app").style.display = "block"; start(); }
  $("loginBtn").addEventListener("click", function () {
    if ($("pw").value === C.ADMIN_PASSWORD) {
      try { sessionStorage.setItem("ss_admin", "1"); } catch (e) {}
      showApp();
    } else { $("loginErr").textContent = "Galat password"; }
  });
  $("pw").addEventListener("keydown", function (e) { if (e.key === "Enter") $("loginBtn").click(); });
  $("logoutBtn").addEventListener("click", function () { try { sessionStorage.removeItem("ss_admin"); } catch (e) {} location.reload(); });

  // ---------- Sound ----------
  var ctx = null;
  function beep() {
    if (!soundOn || !ctx) return;
    try {
      [0, 0.28, 0.56].forEach(function (d) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.type = "sine"; o.frequency.value = 880;
        o.connect(g); g.connect(ctx.destination);
        var t = ctx.currentTime + d;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.6, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
        o.start(t); o.stop(t + 0.25);
      });
    } catch (e) {}
  }
  $("soundBtn").addEventListener("click", function () {
    soundOn = !soundOn;
    if (soundOn) {
      try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); } catch (e) {}
      $("soundBtn").textContent = "🔊 Sound chalu";
      beep();
    } else { $("soundBtn").textContent = "🔇 Sound band"; }
  });

  // ---------- Helpers ----------
  function startOfDay() { var d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); }
  function ago(ts) {
    var m = Math.floor((Date.now() - ts) / 60000);
    if (m < 1) return "abhi abhi";
    if (m < 60) return m + " min pehle";
    return Math.floor(m / 60) + " ghanta pehle";
  }
  function clock(ts) { return new Date(ts).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }); }

  function card(o) {
    var h = '<div class="oc ' + (o.type === "call" ? "call" : o.status) + '">';
    h += '<div class="oh"><div><div class="big">Table ' + esc(o.table) + '</div><span class="st ' + o.status + '">' +
      (o.type === "call" ? "Waiter Call" : ({ "new": "NAYA", preparing: "Ban raha hai", ready: "Ready", done: "Done", cancelled: "Cancel" }[o.status] || o.status)) +
      '</span></div><div class="ago">' + clock(o.ts) + "<br>" + ago(o.ts) + "<br>#" + esc(String(o.id).slice(-4).toUpperCase()) + "</div></div>";
    h += '<div class="ob">';
    if (o.type === "call") {
      h += "<div style=\"font-size:18px;font-weight:700\">🔔 Customer waiter bula raha hai</div>";
    } else {
      h += "<ul>" + o.items.map(function (i) {
        return '<li><span class="q">' + i.qty + " ×</span> " + esc(i.name) + (i.opt ? " (" + esc(i.opt) + ")" : "") + "</li>";
      }).join("") + "</ul>";
      if (o.note) h += '<div class="onote">📝 ' + esc(o.note) + "</div>";
    }
    h += "</div>";
    h += '<div class="of">';
    if (o.type !== "call") h += '<span class="total">' + rs(o.total) + "</span>";
    var id = esc(o.id);
    if (o.type === "call") {
      h += '<button class="act g" data-id="' + id + '" data-s="done">Ho gaya</button>';
    } else if (o.status === "new") {
      h += '<button class="act o" data-id="' + id + '" data-s="preparing">Banana shuru</button><button class="act x" data-id="' + id + '" data-s="cancelled">Cancel</button>';
    } else if (o.status === "preparing") {
      h += '<button class="act g" data-id="' + id + '" data-s="ready">Ready</button>';
    } else if (o.status === "ready") {
      h += '<button class="act" data-id="' + id + '" data-s="done">Serve ho gaya</button>';
    }
    h += "</div></div>";
    return h;
  }

  function render() {
    var sod = startOfDay();
    var live = orders.filter(function (o) { return o.status === "new" || o.status === "preparing" || o.status === "ready"; })
      .sort(function (a, b) { return a.ts - b.ts; });
    var done = orders.filter(function (o) { return (o.status === "done" || o.status === "cancelled") && o.ts >= sod; });
    var today = orders.filter(function (o) { return o.type !== "call" && o.status !== "cancelled" && o.ts >= sod; });
    var sale = today.reduce(function (a, o) { return a + (o.total || 0); }, 0);
    var nNew = orders.filter(function (o) { return o.status === "new"; }).length;

    $("sNew").textContent = nNew;
    $("sToday").textContent = today.length;
    $("sSale").textContent = rs(sale);
    $("cLive").style.display = live.length ? "inline" : "none";
    $("cLive").textContent = live.length;
    document.title = (nNew ? "(" + nNew + ") " : "") + "Kitchen - Shiv Shakti";

    $("viewLive").innerHTML = live.length ? live.map(card).join("") : '<div class="empty" style="grid-column:1/-1">Abhi koi live order nahi hai.</div>';
    $("viewDone").innerHTML = done.length ? done.map(card).join("") : '<div class="empty" style="grid-column:1/-1">Aaj abhi koi complete order nahi.</div>';
  }

  function onOrders(list) {
    var fresh = false;
    list.forEach(function (o) {
      if (!seen[o.id]) {
        seen[o.id] = true;
        if (!firstLoad && o.status === "new") fresh = true;
      }
    });
    firstLoad = false;
    orders = list;
    render();
    if (fresh) beep();
  }

  function onClick(e) {
    var b = e.target.closest("button[data-s]");
    if (!b) return;
    var st = b.getAttribute("data-s");
    if (st === "cancelled" && !confirm("Is order ko cancel karna hai?")) return;
    DB.setStatus(b.getAttribute("data-id"), st);
  }
  $("viewLive").addEventListener("click", onClick);
  $("viewDone").addEventListener("click", onClick);

  // ---------- Menu on/off ----------
  function renderMenuTab() {
    var h = "";
    MENU.forEach(function (c) {
      h += '<div class="mcat"><h3>' + esc(c.name) + "</h3>";
      c.items.forEach(function (it) {
        if (it.opts) {
          it.opts.forEach(function (o) {
            h += mrow(it.n + " (" + o.l + ")", o.p, o.key);
          });
        } else h += mrow(it.n, it.p, it.key);
      });
      h += "</div>";
    });
    $("viewMenu").innerHTML = '<div style="padding:4px 14px;color:#7a6e4e;font-size:13px">Tick karne par item customer ko "Available nahi" dikhega (jaise paneer khatam ho gaya).</div>' + h;
  }
  function mrow(name, price, key) {
    return '<div class="mrow"><div>' + esc(name) + ' <small style="color:#7a6e4e">' + rs(price) + '</small></div>' +
      '<label class="sw"><input type="checkbox" data-key="' + esc(key) + '"' + (soldout[key] ? " checked" : "") + "> Khatam</label></div>";
  }
  $("viewMenu").addEventListener("change", function (e) {
    var k = e.target.getAttribute("data-key");
    if (k) DB.setSoldOut(k, e.target.checked);
  });

  // ---------- Tabs ----------
  $("tabs").addEventListener("click", function (e) {
    var t = e.target.closest(".tab");
    if (!t) return;
    tab = t.getAttribute("data-tab");
    Array.prototype.forEach.call(document.querySelectorAll(".tab"), function (x) { x.classList.toggle("on", x === t); });
    $("viewLive").style.display = tab === "live" ? "" : "none";
    $("viewDone").style.display = tab === "done" ? "" : "none";
    $("viewMenu").style.display = tab === "menu" ? "block" : "none";
    if (tab === "menu") renderMenuTab();
  });

  function start() {
    if (started) return;
    started = true;
    DB.onSoldOut(function (s) { soldout = s || {}; if (tab === "menu") renderMenuTab(); });
    DB.onOrders(onOrders);
    setInterval(render, 30000); // "x min pehle" refresh
  }

  if (authed()) showApp(); else showLogin();
})();
