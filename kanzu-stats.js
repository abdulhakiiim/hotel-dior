/* Kanzu Digital · statistiques anonymes (aucune donnée personnelle)
   Envoie : ouvertures, rubriques, langue, ajouts au panier, commandes, présence (1 signal/min). */
(function(){
  var URL = "https://gnnfnumutywdevtrahye.supabase.co/rest/v1/rpc/";
  var KEY = "sb_publishable__GPU_SC6x-NYAWFrw7QO3g_RpFHL6Jh";
  var C = {}, QK = "kz_q";
  function store(k, v){ try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function devId(){
    var d = store("kz_dev");
    if (!d) { d = "d" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); store("kz_dev", d); }
    return d;
  }
  function platform(){
    var u = navigator.userAgent || "";
    return /Web0S|webOS|NetCast|\bLG\b|LGE/i.test(u) ? "LG webOS" : /Panasonic|Viera/i.test(u) ? "Panasonic" : /Tizen/i.test(u) ? "Samsung Tizen" : /Android/i.test(u) ? (/wv\)/.test(u) || /Version\/\d/.test(u) ? "Android (appli)" : "Android") :
      /iPhone|iPad/i.test(u) ? "iPhone" : /Linux/i.test(u) ? "Linux" : /Mac/i.test(u) ? "Mac" : /Windows/i.test(u) ? "Windows" : "autre";
  }
  function post(fn, p){
    return fetch(URL + fn, { method: "POST", headers: { "apikey": KEY, "Content-Type": "application/json" }, body: JSON.stringify({ p: p }) })
      .then(function(r){ if (!r.ok && r.status >= 500) throw new Error(r.status); });
  }
  function queue(){ try { return JSON.parse(store(QK) || "[]"); } catch (e) { return []; } }
  function flush(){
    var q = queue(); if (!q.length || !navigator.onLine && navigator.onLine !== undefined) return;
    store(QK, "[]");
    q.forEach(function(p){ post("track", p).catch(function(){ var r = queue(); if (r.length < 200) { r.push(p); store(QK, JSON.stringify(r)); } }); });
  }
  function base(){ return { client: C.client, app: C.app, device: C.device, room: C.room || null, src: C.src || null, lang: C.lang || null }; }
  var KZ = window.KZ = {
    init: function(cfg){
      C = cfg; C.device = cfg.device || devId(); C.section = cfg.section || null;
      KZ.track("open", { plateforme: platform(), ecran: screen.width + "x" + screen.height, ua: (navigator.userAgent || "").slice(0, 200) });
      KZ.ping();
      setInterval(function(){ if (C.app === "tv" || !document.hidden) KZ.ping(); }, 60000);   /* TV : certains navigateurs LG se disent "cachés" alors que l'écran est allumé */
      setInterval(flush, 20000); window.addEventListener("online", flush); flush();
    },
    set: function(k, v){ C[k] = v; },
    track: function(kind, data){
      var p = base(); p.kind = kind; p.data = data || {};
      post("track", p).catch(function(){ var q = queue(); if (q.length < 200) { q.push(p); store(QK, JSON.stringify(q)); } });
    },
    ping: function(){
      var p = base(); p.section = C.section; p.info = { plateforme: platform() };
      post("ping", p).catch(function(){});
    }
  };
})();
