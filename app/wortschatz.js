// Deutscher Wortschatz für "Frag Livo": andere Wörter für dieselbe Sache ("Säugling" = "Baby", "aß" = "essen").
// Hilft nur, wenn Livo sonst nichts Sicheres findet. Datei app/wortschatz/de.json, gebaut mit automation/wortschatz/bauen.mjs;
// geladen wird sie erst, wenn "Frag Livo" auf Deutsch offen ist. Quellen: siehe Impressum.
(function (root) {
  "use strict";
  var data = null, job = null, VERSION = "2", MAX = 6;
  function put(j) {
    var d = { own: {}, w: {}, syn: {} };
    [["own", j.eigene], ["w", j.woerter], ["syn", j.synonyme]].forEach(function (p) { (p[1] || "").split("|").forEach(function (x) { var i = x.indexOf(":"); if (i > 0) d[p[0]][x.slice(0, i)] = x.slice(i + 1).split(","); }); });
    data = d;
  }
  function load(l) {
    if (data || job || l !== "de" || typeof fetch !== "function") return job;
    job = fetch("wortschatz/de.json?v=" + VERSION).then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); }).then(put).catch(function () { job = null; });
    return job;
  }
  // andere Fassungen der Frage, die beste zuerst; leer, wenn kein Wort bekannt ist
  function tries(text) {
    var K = root.livoKatalog && livoKatalog._; if (!data || !K || !K.stem) return [];
    var index = K.index("de") || {}, stop = K.stop("de") || {}, parts = String(text).split(/([^\p{L}\p{N}]+)/u), defines = /^(was|wer) (ist|sind|war|waren|bedeutet|heisst|genau)\b/.test(K.simple(text)), hits = [], out = [], seen = {}, own0 = K.simple(text);
    function add(list) {
      var p = parts.slice(); list.forEach(function (x) { p[x[0]] = x[1]; });
      var q = p.join("").replace(/\s+/g, " ").trim(), s = K.simple(q); if (s !== own0 && !seen[s] && out.length < MAX) { seen[s] = 1; out.push(q); }
    }
    parts.forEach(function (w, i) {
      if (i % 2 || !/^\p{L}{2,}$/u.test(w)) return;
      var s = K.simple(w), own = Object.prototype.hasOwnProperty.call(data.own, s) && data.own[s], plain = s.replace(/([aou])e/g, "$1"), k = K.stem(s, "de");
      if (!own && !index[k] && plain !== s && Object.prototype.hasOwnProperty.call(data.own, plain)) own = data.own[plain]; // "Saeugling"
      var c = own || (s.length > 2 && !stop[s] && ((Object.prototype.hasOwnProperty.call(data.w, k) && data.w[k]) ||
        (!defines && Object.prototype.hasOwnProperty.call(data.syn, k) && data.syn[k]))); // "Was ist eine Fabel?" ist nicht "Was ist ein Märchen?"
      if (c) hits.push({ i: i, c: c, own: !!own, new: !index[k] });
    });
    if (!hits.length || hits.length > 4) return [];
    var first = hits.filter(function (h) { return h.own || h.new; });
    if (first.length) add(first.map(function (h) { return [h.i, h.c[0]]; }));
    hits.forEach(function (h) { h.c.forEach(function (c) { add([[h.i, c]]); }); });
    return out;
  }
  root.livoWortschatz = { load: load, tries: tries, ready: function () { return !!data; }, _: { put: put } };
})(typeof window !== "undefined" ? window : globalThis);
