// Database layer: Firebase (live, sab devices) ya Demo mode (localStorage, sirf ek browser).
(function () {
  var C = window.APP_CONFIG || {};
  var useFb = !!(C.FIREBASE && C.FIREBASE.databaseURL && window.firebase);
  var DB = { mode: useFb ? "firebase" : "demo" };

  if (useFb) {
    firebase.initializeApp(C.FIREBASE);
    var fdb = firebase.database();

    DB.addOrder = function (o) {
      var ref = fdb.ref("orders").push();
      o.id = ref.key;
      o.ts = Date.now();
      o.status = "new";
      return ref.set(o).then(function () { return o; });
    };
    DB.onOrders = function (cb) {
      fdb.ref("orders").limitToLast(300).on("value", function (s) {
        var v = s.val() || {};
        cb(Object.keys(v).map(function (k) { return v[k]; }).sort(function (a, b) { return b.ts - a.ts; }));
      });
    };
    DB.onOrder = function (id, cb) {
      fdb.ref("orders/" + id).on("value", function (s) { cb(s.val()); });
    };
    DB.setStatus = function (id, st) { return fdb.ref("orders/" + id + "/status").set(st); };
    DB.onSoldOut = function (cb) {
      fdb.ref("soldout").on("value", function (s) { cb(s.val() || {}); });
    };
    DB.setSoldOut = function (key, val) { return fdb.ref("soldout/" + key).set(val ? true : null); };
  } else {
    var KO = "ss_orders", KS = "ss_soldout", subs = [];
    var load = function (k) { try { return JSON.parse(localStorage.getItem(k) || "{}"); } catch (e) { return {}; } };
    var save = function (k, v) { localStorage.setItem(k, JSON.stringify(v)); fire(); };
    var fire = function () { subs.slice().forEach(function (f) { f(); }); };
    window.addEventListener("storage", fire);

    DB.addOrder = function (o) {
      var all = load(KO);
      o.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      o.ts = Date.now();
      o.status = "new";
      all[o.id] = o;
      save(KO, all);
      return Promise.resolve(o);
    };
    DB.onOrders = function (cb) {
      var run = function () {
        var v = load(KO);
        cb(Object.keys(v).map(function (k) { return v[k]; }).sort(function (a, b) { return b.ts - a.ts; }));
      };
      subs.push(run); run();
    };
    DB.onOrder = function (id, cb) {
      var run = function () { cb(load(KO)[id] || null); };
      subs.push(run); run();
    };
    DB.setStatus = function (id, st) {
      var all = load(KO);
      if (all[id]) { all[id].status = st; save(KO, all); }
      return Promise.resolve();
    };
    DB.onSoldOut = function (cb) {
      var run = function () { cb(load(KS)); };
      subs.push(run); run();
    };
    DB.setSoldOut = function (key, val) {
      var s = load(KS);
      if (val) s[key] = true; else delete s[key];
      save(KS, s);
      return Promise.resolve();
    };
  }

  window.DB = DB;
})();
