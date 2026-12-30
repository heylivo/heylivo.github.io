// heylivo: "Frag Livo" versteht auch ganz anders formulierte Fragen (seit 25.12.2026, Machine Learning auf dem Gerät).
//   "Mein Wecker im Kopf tickt nachts" -> findet die passende Antwort im Fragenkatalog, wenn die Regeln (katalog.js) nichts finden.
// Ablauf: app.js fragt vor livoAnswer livoMl.ask(text) und wartet höchstens 1,5 Sekunden; das Ergebnis liegt dann in livoMl bereit.
// greeting.js nutzt es NUR dort, wo Livo sonst "Das weiß ich noch nicht" sagen würde: sicher -> Antwort, unsicher -> "Meinst du: …?".
// Dateien (app/ml, gebaut mit automation/ml/bauen.mjs) werden einmal geladen und auf dem Gerät gespeichert (Cache "livo-ml").
// stand.json nennt die gültigen Dateien; ändert sich der Katalog, lädt nur die kleine Datei der eigenen Sprache neu.
// Geht etwas nicht (alter Browser, kein Netz), antwortet Livo wie ohne dieses Programm. In index.html NACH katalog.js laden.

(function () {
  var STORE = "livo-ml", stand = null, work = null, ready = false, lang = "", job = null, n = 0, wait = {}, last = {}, dbSent = "";
  function able() { return typeof caches !== "undefined" && typeof Worker === "function" && typeof DecompressionStream === "function" && typeof WebAssembly === "object" && typeof BigInt64Array === "function"; }
  function l() { return typeof LANG !== "undefined" ? LANG : "de"; }
  function names(s, g) { var o = { kern: s.kern, wasm: s.wasm, woerter: s[g].woerter, liste: s[g].liste, katalog: s[g].katalog }; if (s[g].neu) o.neu = s[g].neu; return o; } // neu = kleine Zusatzdatei mit den Änderungen seit der Grunddatei
  function getStand() {
    return stand ? Promise.resolve(stand) : fetch("ml/stand.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
      .then(function (s) { try { localStorage.setItem("livo.ml", JSON.stringify(s)); } catch (e) {} return (stand = s); }, function (e) {
        var s = null; try { s = JSON.parse(localStorage.getItem("livo.ml") || "null"); } catch (x) {} // ohne Netz: der letzte bekannte Stand
        return s || Promise.reject(e);
      });
  }
  function file(c, f) {
    return c.match("ml/" + f).then(function (r) {
      return r || fetch("ml/" + f).then(function (x) {
        if (!x.ok) return Promise.reject(x.status);
        return x.blob().then(function (b) { // erst ganz laden, dann speichern - nie halbe Dateien
          var y = new Response(b);
          return c.put("ml/" + f, y.clone()).catch(function () {}).then(function () { return y; });
        });
      });
    }).then(function (r) { return r.arrayBuffer(); });
  }
  // Alles holen, was noch fehlt, und Altes löschen
  var loading = {};
  function files() {
    var g = l();
    if (loading[g]) return loading[g].then(function () { return loading[g] = null, files(); }, function () { loading[g] = null; return files(); });
    var p = loading[g] = getFiles(g), end = function () { if (loading[g] === p) loading[g] = null; };
    p.then(end, end);
    return p;
  }
  function getFiles(g) {
    return getStand().then(function (s) {
      if (!s[g]) return Promise.reject("Sprache");
      return caches.open(STORE).then(function (c) {
        var N = names(s, g), K = Object.keys(N), out = {};
        return K.reduce(function (p, k) { return p.then(function () { return file(c, N[k]).then(function (b) { out[k] = b; }); }); }, Promise.resolve()).then(function () {
          var all = {}; [s.kern, s.wasm].forEach(function (f) { all[f] = 1; });
          Object.keys(s).forEach(function (x) { if (s[x].woerter) { all[s[x].woerter] = all[s[x].liste] = all[s[x].katalog] = 1; if (s[x].neu) all[s[x].neu] = 1; } });
          c.keys().then(function (q) { q.forEach(function (r) { var f = r.url.split("/").pop(); if (!all[f] && f.indexOf("mem-") !== 0) c.delete(r); }); }).catch(function () {});
          return out;
        });
      });
    });
  }
  function stop() { if (work) work.terminate(); work = null; ready = false; dbSent = ""; Object.keys(wait).forEach(function (k) { wait[k](null); }); wait = {}; }
  function load() {
    if (!able()) return Promise.resolve(false);
    if (lang !== l()) { stop(); job = null; lang = l(); }
    if (job) return job;
    var g = lang;
    return (job = files().then(function (f) {
      if (g !== l()) return false;
      return new Promise(function (ok) {
        work = new Worker("ml-worker.js?v=" + API.VERSION);
        work.onerror = function () { stop(); ok(false); };
        work.onmessage = function (e) {
          var m = e.data;
          if (m.k === "ready") { ready = true; ok(true); }
          else if (m.k === "fail") { stop(); ok(false); }
          else if (m.k === "hits" && wait[m.n]) { wait[m.n](m); delete wait[m.n]; }
        };
        work.postMessage({ k: "start", files: f, mem: "mem-" + stand[g].achsen }, [f.kern, f.wasm, f.woerter, f.liste, f.katalog].concat(f.neu ? [f.neu] : []));
      });
    }).catch(function () { job = null; return false; })); // beim nächsten Öffnen noch einmal
  }
  var API = window.livoMl = {
    VERSION: 3,
    load: load,
    // still im Hintergrund holen (app.js, kurz nach dem Start), ohne das Modell in den Speicher zu laden
    fetch: function () { if (able()) return files().then(function () { return true; }, function () { return false; }); return Promise.resolve(false); },
    ready: function () { return ready && lang === l(); },
    // Frage vorab rechnen; löst immer auf (spätestens nach 1,5 Sekunden)
    ask: function (text) {
      last = {};
      if (!API.ready()) return Promise.resolve(null);
      var rows = window.livoWissen && livoWissen.forms ? livoWissen.forms() : [], sig = JSON.stringify(rows);
      if (sig !== dbSent) { dbSent = sig; work.postMessage({ k: "db", rows: rows }); }
      function one(q) {
        return new Promise(function (ok) {
          var id = ++n, t = setTimeout(function () { delete wait[id]; ok(null); }, 1500);
          wait[id] = function (m) { clearTimeout(t); if (m) last[q] = { q: q, hits: m.hits, db: m.db, near: m.near }; ok(last[q] || null); };
          work.postMessage({ k: "ask", n: id, q: q });
        });
      }
      var more = []; try { more = window.livoVor ? livoVor.all(text) : []; } catch (e) {} // andere Fassungen der Frage (vor.js)
      return Promise.all([one(text)].concat(more.filter(function (q) { return q !== text; }).map(one))).then(function (r) { return r[0]; });
    },
    // greeting.js: getippter Text und Text mit Umlauten ("naechste" -> "nächste") sind dieselbe Frage
    as: function (typed, text) { if (window.livoAlltag && livoAlltag.mein && livoAlltag.mein(typed)) { delete last[typed]; delete last[text]; return; } /* eigene Termine: keine Bedeutungssuche */ if (typed !== text && last[typed] && !last[text]) last[text] = last[typed]; },
    // Ergebnis zu genau dieser Frage (synchron, für katalog.js und wissen.js)
    get: function (text) { return last[text] || null; }
  };
  // Für alle gleich (25.12.2026): kurz nach dem App-Start still im Hintergrund laden, damit es beim ersten "Frag Livo" schon da ist.
  // Bei eingeschaltetem Datensparmodus erst beim Öffnen von "Frag Livo", in der Vorschau (?demo=1) auch.
  function quiet() {
    var c = navigator.connection;
    if ((typeof DEMO !== "undefined" && DEMO) || (c && c.saveData) || ready || job) return;
    API.fetch();
  }
  window.addEventListener("load", function () { setTimeout(quiet, 8000); });
})();
