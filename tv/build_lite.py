"""Génère tv/lite.html à partir de tv/index.html : version pour TV anciennes et Wi-Fi lent.
- pas de polices Google (bloquantes), logo local en texte
- compatibilité vieux navigateurs : URLSearchParams, Promise, fetch, classList.toggle, heure sans Intl
- variables CSS et inset remplacés par des valeurs fixes
- petites photos JPG (img/tv/lite)
- erreurs JS affichées à l'écran pour diagnostic
Lancer : python3 tv/build_lite.py
"""
import re, pathlib
d = pathlib.Path(__file__).parent
h = (d / "index.html").read_text()

h = re.sub(r"<!--lite-->.*?<!--/lite-->\n?", "", h, flags=re.S)
h = re.sub(r"<body[^>]*>", lambda m: m.group(0) + '<noscript><p style="position:fixed;top:40%;left:5%;font:40px Arial;color:#b00;z-index:99">JavaScript désactivé sur ce navigateur</p></noscript>', h, count=1)

# 1. Polices Google et logo externe
h = re.sub(r'<link rel="preconnect"[^>]*>\n?', "", h)
h = re.sub(r'<link href="https://fonts.googleapis.com[^>]*>\n?', "", h)
h = re.sub(r'<img src="https://www.hotel-dior-senegal.com[^"]*"[^>]*?onerror="[^"]*">', "<span>Hôtel Dior</span>", h)
h = h.replace('"Source Sans 3",', "").replace('"Cormorant Garamond",serif', "Georgia,serif")

# 2. Variables CSS -> valeurs
vars_ = dict(re.findall(r"--([a-z]+):\s*([^;]+);", h))
h = re.sub(r"var\(--([a-z]+)\)", lambda m: vars_[m.group(1)].split("/*")[0].strip(), h)
h = h.replace("inset:0", "top:0;right:0;bottom:0;left:0")

# 3. Petites photos
h = re.sub(r"\.\./img/tv/([a-z-]+)\.webp", r"../img/tv/lite/\1.jpg", h)
h = h.replace('key.replace(/\\.webp$/, ".jpg")', "key")

# 4. Heure sans Intl (Dakar = UTC+0)
h = h.replace("function tick(){", """function tick(){ try { tick0(); } catch (e) {
  var d = new Date(), p = function(n){ return (n < 10 ? "0" : "") + n; };
  $("time").textContent = p(d.getUTCHours()) + ":" + p(d.getUTCMinutes());
  var J = T(["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"], ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"], ["Sonntag","Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag"]);
  var M = T(["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"], ["January","February","March","April","May","June","July","August","September","October","November","December"], ["Januar","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"]);
  $("date").textContent = J[d.getUTCDay()] + " " + d.getUTCDate() + " " + M[d.getUTCMonth()];
} }
function tick0(){""", 1)

# 5. Compatibilité + affichage des erreurs, avant tout autre script
compat = r"""<script>
/* Version légère Kanzu : compatibilité navigateurs anciens */
window.KZ_LITE = 1;
window.onerror = function(m, u, l){ try { var e = document.getElementById("kzErr"); if (!e){ e = document.createElement("div"); e.id = "kzErr"; e.style.cssText = "position:fixed;left:8px;bottom:8px;z-index:99;background:#fff;color:#b00;font:14px Arial;padding:4px 8px;max-width:60%"; document.body.appendChild(e); } e.textContent += " [" + m + " · l." + l + "]"; } catch (x) {} };
if (!window.URLSearchParams) window.URLSearchParams = function(s){ s = (s || "").replace(/^\?/, ""); this.get = function(k){ var a = s.split("&"); for (var i = 0; i < a.length; i++){ var p = a[i].split("="); if (decodeURIComponent(p[0]) === k) return decodeURIComponent((p[1] || "").replace(/\+/g, " ")); } return null; }; };
if (!window.Promise) (function(){
  function P(fn){ var st = 0, val, cbs = [], self = this;
    function fin(s, v){ if (st) return; if (s === 1 && v && typeof v.then === "function"){ v.then(function(x){ fin(1, x); }, function(x){ fin(2, x); }); return; } st = s; val = v; setTimeout(function(){ for (var i = 0; i < cbs.length; i++) cbs[i](); }, 0); }
    this.then = function(a, b){ return new P(function(res, rej){ function run(){ var f = st === 1 ? a : b; if (!f){ (st === 1 ? res : rej)(val); return; } try { res(f(val)); } catch (e) { rej(e); } } if (st) setTimeout(run, 0); else cbs.push(run); }); };
    this["catch"] = function(b){ return self.then(null, b); };
    try { fn(function(v){ fin(1, v); }, function(v){ fin(2, v); }); } catch (e) { fin(2, e); } }
  P.resolve = function(v){ return new P(function(r){ r(v); }); };
  P.reject = function(v){ return new P(function(r, j){ j(v); }); };
  window.Promise = P; })();
if (!window.fetch) window.fetch = function(url, o){ o = o || {}; return new Promise(function(res, rej){
  var x = new XMLHttpRequest(); x.open(o.method || "GET", url, true); x.timeout = 20000;
  if (o.headers) for (var k in o.headers) x.setRequestHeader(k, o.headers[k]);
  x.onload = function(){ var t = x.responseText; res({ ok: x.status >= 200 && x.status < 300, status: x.status, text: function(){ return Promise.resolve(t); }, json: function(){ return Promise.resolve(JSON.parse(t)); } }); };
  x.onerror = x.ontimeout = function(){ rej(new Error("reseau")); };
  x.send(o.body || null); }); };
(function(){ try { var d = document.createElement("i"); d.classList.toggle("a", false); if (d.classList.contains("a")) throw 0; } catch (e) {
  if (window.DOMTokenList) { var t = DOMTokenList.prototype.toggle; DOMTokenList.prototype.toggle = function(c, f){ if (f === undefined) return t.call(this, c); if (f) this.add(c); else this.remove(c); return !!f; }; } } })();
</script>
"""
h = h.replace("<title>", compat + "<title>", 1)
h = h.replace("{ passive: true }", "false")

(d / "lite.html").write_text(h)
print("lite.html", len(h), "octets")
