/* Hôtel Dior · lecture de la carte du restaurant (Google Sheet de l'hôtel, avec copie de secours). Kanzu Digital */
var CARTE = {
  sheetId: "1K8ZOb2GhahD2_tc8DQQ32RRB3eHydG0vZIlMG4GWNug",
  wa: "221784685343",            // WhatsApp de la réception (à confirmer)
  wifiPass: "Diorhotel96",
  wifiSsid: "",                  // réseau par défaut si la chambre n'en a pas dans l'onglet Chambres
  base: "https://abdulhakiiim.github.io/hotel-dior/"
};

CARTE.parseCsvRaw = function (t) {
  var rows = [], row = [], cur = "", inQ = false;
  for (var i = 0; i < t.length; i++) {
    var c = t[i];
    if (inQ) { if (c === '"' && t[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') { inQ = false; } else { cur += c; } }
    else if (c === '"') { inQ = true; }
    else if (c === ",") { row.push(cur); cur = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && t[i + 1] === "\n") i++; row.push(cur); rows.push(row); row = []; cur = ""; }
    else { cur += c; }
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  var head = (rows.shift() || []).map(function (h) { return h.trim().toLowerCase(); });
  return rows.filter(function (r) { return r.join("").trim(); }).map(function (r) { var o = {}; head.forEach(function (h, i) { o[h] = (r[i] || "").trim(); }); return o; });
};

CARTE.parseCsv = function (t) {
  var rows = [], row = [], cur = "", inQ = false;
  for (var i = 0; i < t.length; i++) {
    var c = t[i];
    if (inQ) { if (c === '"' && t[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') { inQ = false; } else { cur += c; } }
    else if (c === '"') { inQ = true; }
    else if (c === ",") { row.push(cur); cur = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && t[i + 1] === "\n") i++; row.push(cur); rows.push(row); row = []; cur = ""; }
    else { cur += c; }
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  var head = (rows.shift() || []).map(function (h) { return h.trim().toLowerCase(); });
  return rows.filter(function (r) { return r.join("").trim(); }).map(function (r, n) {
    var o = { id: n };
    head.forEach(function (h, i) { o[h] = (r[i] || "").trim(); });
    o.prixNum = parseInt(String(o.prix || "").replace(/[^0-9]/g, ""), 10) || 0;
    o.dispo = !/^non/i.test(o.disponible || "");
    o.accomp = /accompagnement/i.test(o.categorie);          // au choix avec les plats, sans prix
    o.besoinAccomp = /^plats?\b|plat du jour|plat principal/i.test(o.categorie);
    return o;
  }).filter(function (o) { return o.plat; });
};

/* Charge la carte : d'abord le Google Sheet, sinon la copie menu.csv du site. */
CARTE.load = function (fallbackUrl, done) {
  var sheet = "https://docs.google.com/spreadsheets/d/" + CARTE.sheetId + "/gviz/tq?tqx=out:csv&sheet=Menu&t=" + Date.now();
  function fallback() {
    fetch(fallbackUrl + "?t=" + Date.now()).then(function (r) { return r.text(); })
      .then(function (t) { done(CARTE.parseCsv(t)); }).catch(function () { done([]); });
  }
  fetch(sheet).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (t) {
    var m = CARTE.parseCsv(t);
    if (!m.length || !("plat" in m[0])) throw 0;
    done(m);
  }).catch(fallback);
};

/* Onglet « Chambres » : code de la TV -> nom de la chambre. */
CARTE.loadRooms = function (done) {
  fetch("https://docs.google.com/spreadsheets/d/" + CARTE.sheetId + "/gviz/tq?tqx=out:csv&sheet=Chambres&t=" + Date.now())
    .then(function (r) { if (!r.ok) throw 0; return r.text(); })
    .then(function (t) {
      var map = {};
      CARTE.parseCsvRaw(t).forEach(function (o) { if (o.code_tv) map[o.code_tv.trim().toUpperCase()] = { chambre: (o.chambre || "").trim(), wifi: (o.wifi || "").trim() }; });
      done(map);
    }).catch(function () { done({}); });
};

CARTE.fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " F"; };
CARTE.tr = function (d, field, lang) { return (lang !== "fr" && d[field + "_" + lang]) || d[field] || ""; };
CARTE.html = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
