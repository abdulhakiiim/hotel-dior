/* Kanzu Digital · Hôtel Dior : mémoire hors ligne
   Photos : servies depuis la mémoire de l'appareil (chargées une seule fois).
   Pages, scripts et menu : réseau d'abord, mémoire si la connexion coupe. */
var C = "dior-v1";
function timeout(p, ms){ return new Promise(function(ok, ko){ var t = setTimeout(function(){ ko(new Error("lent")); }, ms); p.then(function(v){ clearTimeout(t); ok(v); }, function(x){ clearTimeout(t); ko(x); }); }); }
self.addEventListener("install", function(e){ self.skipWaiting(); });
self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(ks){ return Promise.all(ks.filter(function(k){ return k !== C; }).map(function(k){ return caches.delete(k); })); }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener("fetch", function(e){
  var r = e.request; if (r.method !== "GET") return;
  var u = new URL(r.url);
  if (u.origin === location.origin && u.pathname.indexOf("/img/") >= 0) {
    var key = u.origin + u.pathname;
    e.respondWith(caches.open(C).then(function(c){
      return c.match(key).then(function(hit){
        return hit || fetch(r).then(function(res){ if (res.ok) c.put(key, res.clone()); return res; });
      });
    }));
    return;
  }
  if (u.origin === location.origin || u.hostname === "docs.google.com") {
    var k2 = u.hostname === "docs.google.com" ? u.origin + u.pathname + "?" + (u.searchParams.get("sheet") || "") : r;
    e.respondWith(timeout(fetch(r), 7000).then(function(res){
      if (res.ok) { var cl = res.clone(); caches.open(C).then(function(c){ c.put(k2, cl); }); }
      return res;
    }).catch(function(){ return caches.open(C).then(function(c){ return c.match(k2, { ignoreSearch: u.hostname !== "docs.google.com" }); }); }));
  }
});
