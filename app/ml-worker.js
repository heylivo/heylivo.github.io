// heylivo: Bedeutungssuche in "Frag Livo" (seit 25.12.2026) - rechnet im Hintergrund auf dem Gerät, keine Frage verlässt dafür das Handy.
// Modell: multilingual-e5-small (Microsoft, MIT-Lizenz), verkleinert auf den Wortschatz je einer Sprache (automation/ml/).
// Programm: ONNX Runtime Web (Microsoft, MIT-Lizenz) in app/vendor/ort. Wird nur von ml.js gestartet.
// Nachrichten: { k: "start", files } -> { k: "ready" } oder { k: "fail" }; { k: "ask", n, q } -> { k: "hits", n, hits: [[Nr, Ähnlichkeit]], db: [[Platz, Ähnlichkeit]] }
//              { k: "db", rows: [[Formulierung, …], …] } = Antworten aus der Wissensdatenbank (jede Woche neue), hier selbst berechnet
"use strict";
importScripts("vendor/ort/ort.wasm.min.js");
var D = 384, sess = null, tok = null, P = null, W = null, nr = null, size = null, db = [], known = {}, line = Promise.resolve();

function unzip(buf) { return new Response(new Response(buf).body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(); }

// Wortzerlegung wie im Modell (Unigram, bester Weg): Zeile = "Stück<TAB>Punkte", Zeilennummer = Nummer im Modell
function makeTok(txt) {
  var M = new Map(), rows = txt.split("\n"), min = 0, max = 1, i, p, w, s;
  for (i = 4; i < rows.length; i++) {
    p = rows[i].lastIndexOf("\t"); w = rows[i].slice(0, p); s = +rows[i].slice(p + 1);
    M.set(w, [i, s]); if (s < min) min = s; if (w.length > max) max = w.length;
  }
  return function (t) {
    t = "▁" + t.normalize("NFKC").replace(/[\s▁]+/g, " ").trim().replace(/ /g, "▁");
    var n = t.length, best = new Float64Array(n + 1).fill(-1e9), from = new Int32Array(n + 1), id = new Int32Array(n + 1), a, L, e, one, c, o = [], b;
    best[0] = 0;
    for (a = 0; a < n; a++) {
      if (best[a] < -1e8) continue;
      one = false; c = t.charCodeAt(a) >= 0xd800 && t.charCodeAt(a) < 0xdc00 ? 2 : 1;
      for (L = 1; L <= max && a + L <= n; L++) {
        e = M.get(t.substr(a, L));
        if (!e) continue;
        if (L === c) one = true;
        if (best[a] + e[1] > best[a + L]) { best[a + L] = best[a] + e[1]; from[a + L] = a; id[a + L] = e[0]; }
      }
      if (!one && a + c <= n && best[a] + min - 10 > best[a + c]) { best[a + c] = best[a] + min - 10; from[a + c] = a; id[a + c] = 3; }
    }
    for (b = n; b > 0; b = from[b]) if (id[b] !== 3 || o[o.length - 1] !== 3) o.push(id[b]);
    o.push(0); o.reverse(); o.push(2);
    return o;
  };
}

// Text -> Richtung (kurzer Vektor, Länge 1)
function embed(q) {
  var id = tok("query: " + String(q).slice(0, 300)), n = id.length, L = function (f) { return new ort.Tensor("int64", BigInt64Array.from(id, f), [1, n]); };
  return sess.run({ input_ids: L(function (x) { return BigInt(x); }), attention_mask: L(function () { return 1n; }), token_type_ids: L(function () { return 0n; }) }).then(function (r) {
    var h = r.last_hidden_state.data, v = new Float32Array(D), l = 0, i, d, k, s, o;
    for (i = 0; i < n; i++) for (d = 0; d < D; d++) v[d] += h[i * D + d];
    for (d = 0; d < D; d++) l += v[d] * v[d];
    l = Math.sqrt(l); for (d = 0; d < D; d++) v[d] = v[d] / l - P.mean[d];
    o = new Float32Array(P.k);
    for (l = 0, k = 0; k < P.k; k++) { for (s = 0, d = 0; d < D; d++) s += v[d] * P.axes[k * D + d]; o[k] = s; l += s * s; }
    l = Math.sqrt(l) || 1; for (k = 0; k < P.k; k++) o[k] /= l;
    return o;
  });
}
function top(best, n) { return Array.from(best).sort(function (a, b) { return b[1] - a[1]; }).slice(0, n); }

function start(f) {
  return Promise.all([f.kern, f.woerter, f.liste, f.katalog, f.wasm].concat(f.neu ? [f.neu] : []).map(unzip)).then(function (a) {
    // kern = Modell mit Lücke für den Wortschatz: 4 Byte Stelle, 4 Byte Länge der Lücke, dann das Modell ohne die Lücke
    var h = new DataView(a[0]), at = h.getUint32(0, true), gap = h.getUint32(4, true), body = new Uint8Array(a[0], 8), m = new Uint8Array(body.length + gap);
    m.set(body.subarray(0, at)); m.set(new Uint8Array(a[1]), at); m.set(body.subarray(at), at + gap);
    tok = makeTok(new TextDecoder().decode(a[2]));
    // katalog = k, Zahl der Formulierungen, Mitte (384 Kommazahlen), Achsen (k x 384, 16 Bit), Nummern der Antworten, Vektoren
    // (kleine ganze Zahlen, spaltenweise - so packt gzip sie am besten)
    var c = a[3], v = new DataView(c), k = v.getUint32(0, true), n = v.getUint32(4, true), p = 8;
    P = { k: k, mean: new Float32Array(c, p, D), axes: Float32Array.from(new Int16Array(c, p + 4 * D, k * D), function (x) { return x / 32767; }) }; p += 4 * D + 2 * k * D;
    // Zusatzdatei: Zahl der gestrichenen und der neuen Zeilen, gestrichene Zeilen der Grunddatei, Nummern und Vektoren der neuen
    var z = a[5], y = z ? new DataView(z) : null, off = y ? y.getUint32(0, true) : 0, add = y ? y.getUint32(4, true) : 0, all = n - off + add, to = new Int32Array(n), i, d, x, j, g = 0;
    var gone = z ? new Uint32Array(z, 8, off) : [];
    for (i = 0, j = 0; i < n; i++) { if (g < off && gone[g] === i) { g++; to[i] = -1; } else to[i] = j++; }
    nr = new Uint32Array(all); size = new Float32Array(all); W = new Int8Array(all * k);
    function put(num, col, m0, at0) { // spaltenweise -> zeilenweise
      for (i = 0; i < m0; i++) { j = at0 < 0 ? to[i] : at0 + i; if (j >= 0) nr[j] = num[i]; }
      for (d = 0; d < k; d++) for (i = 0; i < m0; i++) { j = at0 < 0 ? to[i] : at0 + i; if (j >= 0) { x = col[d * m0 + i]; W[j * k + d] = x; size[j] += x * x; } }
    }
    put(new Uint32Array(c, p, n), new Int8Array(c, p + 4 * n, n * k), n, -1);
    if (add) put(new Uint32Array(z, 8 + 4 * off, add), new Int8Array(z, 8 + 4 * off + 4 * add, add * k), add, all - add);
    for (i = 0; i < all; i++) size[i] = Math.sqrt(size[i]) || 1;
    ort.env.wasm.numThreads = 1; ort.env.wasm.wasmBinary = a[4];
    ort.env.wasm.wasmPaths = { mjs: new URL("vendor/ort/ort-wasm-simd-threaded.mjs", self.location.href).href };
    return ort.InferenceSession.create(m, { executionProviders: ["wasm"] });
  }).then(function (s) { sess = s; return embed("Test"); });
}
// Neue Antworten der Woche und des Monats rechnet das Gerät selbst, kein neuer Download: jede Formulierung nur ein einziges Mal,
// dann liegt sie im Cache "livo-ml" (mem-<Name der Katalogdatei> - neues Modell oder neue Achsen: neu rechnen)
var MEM = "", saved = 0;
function memory(put) {
  if (!MEM) return Promise.resolve();
  return caches.open("livo-ml").then(function (c) {
    if (put) return c.put(MEM, new Response(JSON.stringify(put)));
    return c.match(MEM).then(function (r) { return r ? r.json() : null; }).then(function (o) {
      for (var q in o || {}) { known[q] = Float32Array.from(o[q], function (x) { return x / 500; }); saved++; }
    });
  }).catch(function () {});
}
function setDb(rows) {
  return (saved ? Promise.resolve() : memory()).then(function () { return count(rows); }).then(function () {
    var o = {}, n = 0;
    rows.forEach(function (fs) { fs.forEach(function (q) { if (known[q] && !o[q]) { o[q] = Array.from(known[q], function (x) { return Math.round(x * 500); }); n++; } }); });
    if (n !== saved) { saved = n; return memory(o); }
  });
}
function count(rows) {
  return rows.reduce(function (p, fs, i) {
    return fs.reduce(function (p2, q) {
      return p2.then(function () { return known[q] || new Promise(function (ok) { setTimeout(ok, 5); }).then(function () { return embed(q); }).then(function (v) { known[q] = v; }); });
    }, p).then(function () { db[i] = fs.map(function (q) { return known[q]; }); });
  }, Promise.resolve((db = [], 0)));
}
function ask(q) {
  return embed(q).then(function (v) {
    var best = new Map(), k = P.k, i, d, s, e = new Map(), two = new Map(), all = [];
    for (i = 0; i < nr.length; i++) {
      for (s = 0, d = 0; d < k; d++) s += W[i * k + d] * v[d];
      s /= size[i]; d = best.get(nr[i]); if (!(d >= s)) { if (d !== undefined) two.set(nr[i], d); best.set(nr[i], s); } else if (!(two.get(nr[i]) >= s)) two.set(nr[i], s);
      if (s > 0.35) all.push([s, nr[i]]);
    }
    db.forEach(function (vs, j) { vs.forEach(function (x) { for (var t = 0, d = 0; d < k; d++) t += x[d] * v[d]; if (!(e.get(j) >= t)) e.set(j, t); }); });
    // near (wahl.js): die 200 ähnlichsten Einträge als [Nr, beste, zweitbeste Formulierung, Anteil an den zwölf nächsten]
    all.sort(function (x, y) { return y[0] - x[0]; });
    var share = {}, sum = 0;
    all.slice(0, 12).forEach(function (x) { var g = Math.exp((x[0] - all[0][0]) * 12); share[x[1]] = (share[x[1]] || 0) + g; sum += g; });
    return { hits: top(best, 5), db: top(e, 2), near: top(best, 200).map(function (x) { return [x[0], x[1], Math.max(0, two.get(x[0]) || 0), (share[x[0]] || 0) / (sum || 1)]; }) };
  });
}
self.onmessage = function (ev) {
  var m = ev.data;
  if (m.k === "start") MEM = m.mem || "";
  if (m.k === "start") line = start(m.files).then(function () { postMessage({ k: "ready" }); }, function (e) { sess = null; postMessage({ k: "fail", e: String(e && e.message || e).slice(0, 200) }); });
  else if (m.k === "db") line = line.then(function () { return sess && setDb(m.rows); }).catch(function () {});
  else if (m.k === "ask") {
    // Fragen gehen vor: nicht auf die Wochenantworten warten
    var run = function () { return sess ? ask(m.q) : { hits: [], db: [], near: [] }; };
    Promise.resolve().then(run).then(function (r) { r.k = "hits"; r.n = m.n; postMessage(r); }, function () { postMessage({ k: "hits", n: m.n, hits: [], db: [] }); });
  }
};
