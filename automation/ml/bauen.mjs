// heylivo: Dateien für die Bedeutungssuche in "Frag Livo" (app/ml.js, app/ml-worker.js) bauen.
//   node automation/ml/bauen.mjs katalog [Sprache …]   nach jeder Änderung am Fragenkatalog: Vektoren neu (nur neue Formulierungen werden gerechnet)
//   node automation/ml/bauen.mjs modell                 nur wenn das Modell selbst neu verkleinert wird
//   node automation/ml/bauen.mjs pruefen                passen die Vektoren zum Katalog? (Exit 1, wenn nicht)
// Werkzeugordner (nicht im Repo, weil groß): LIVO_ML oder C:/Projekte/frag-livo-werkzeug/suchtest mit dem Modell (MODELL.onnx, gerundet mit grob.mjs), klein0.txt,
// onnxruntime-node und dem Zwischenspeicher vek_<Modell>_<Sprache>.bin/.json (Formulierung -> Vektor).
import fs from "node:fs"; import path from "node:path"; import zlib from "node:zlib"; import crypto from "node:crypto";
import { createRequire } from "node:module"; import { pathToFileURL, fileURLToPath } from "node:url";
const APP = path.join(path.dirname(fileURLToPath(import.meta.url)), "../../app"), OUT = APP + "/ml", WZ = process.env.LIVO_ML || "C:/Projekte/frag-livo-werkzeug/suchtest";
const [mode = "katalog", ...rest] = process.argv.slice(2), LANGS = fs.readdirSync(APP + "/fragen").filter((f) => !f.includes(".")), D = 384;
// Modell (Gewichte auf wenige Stufen gerundet: packt viel kleiner, Treffer gleich gut), Achsen und Stufen der Vektoren
const MODELL = "h48", K = 256, ST = 20;
const stand = fs.existsSync(OUT + "/stand.json") ? JSON.parse(fs.readFileSync(OUT + "/stand.json", "utf8")) : {};
const rows = (l) => fs.readdirSync(`${APP}/fragen/${l}`).filter((f) => f.endsWith(".json")).sort().flatMap((f) => JSON.parse(fs.readFileSync(`${APP}/fragen/${l}/${f}`, "utf8")));
const sig = (l) => crypto.createHash("sha256").update(JSON.stringify(rows(l).map((e) => [e.i, e.f]))).digest("hex").slice(0, 10);
// Name aus dem Inhalt: geänderte Datei = neuer Name = das Handy lädt genau diese neu
function put(name, buf, old) {
  const z = zlib.gzipSync(buf, { level: 9 }), f = `${name}-${crypto.createHash("sha256").update(buf).digest("hex").slice(0, 8)}.bin`;
  if (old && old !== f && fs.existsSync(`${OUT}/${old}`)) fs.unlinkSync(`${OUT}/${old}`);
  fs.writeFileSync(`${OUT}/${f}`, z); console.log(f, (z.length / 1e6).toFixed(2), "MB"); return f;
}
const save = () => fs.writeFileSync(OUT + "/stand.json", JSON.stringify(stand));

if (mode === "pruefen") {
  const bad = LANGS.filter((l) => stand[l]?.sig !== sig(l));
  console.log(bad.length ? "Vektoren veraltet: " + bad.join(" ") + " - node automation/ml/bauen.mjs katalog " + bad.join(" ") : "Vektoren passen zum Katalog");
  process.exit(bad.length ? 1 : 0);
}
if (mode === "modell") {
  const { rd, wr } = await import(pathToFileURL(WZ + "/pb.mjs")); await import(pathToFileURL(WZ + "/tok.js"));
  const list = fs.readFileSync(WZ + "/klein0.txt", "utf8").split("\n"), T = livoTok(list.join("\n")), U = {};
  for (const l of LANGS) { const u = new Set([0, 1, 2, 3]); for (const e of rows(l)) for (const q of [...e.f, e.a]) for (const x of [q, q.toLowerCase()]) for (const i of T("query: " + x)) u.add(i); U[l] = [...u].sort((a, b) => a - b); }
  const max = Math.max(...LANGS.map((l) => U[l].length)), M = rd(fs.readFileSync(`${WZ}/${MODELL}.onnx`)), G = M.find((x) => x.f === 7), g = rd(G.v); let emb;
  for (const x of g) if (x.f === 5) {
    const t = rd(x.v); if (t.find((y) => y.f === 8).v.toString() !== "embeddings.word_embeddings.weight_quantized") continue;
    const raw = t.find((y) => y.f === 9); emb = raw.v; raw.v = Buffer.alloc(max * D, 0xa5); t.filter((y) => y.f === 1)[0].v = BigInt(max); x.v = wr(t);
  }
  G.v = wr(g); const all = wr(M), at = all.indexOf(Buffer.alloc(4096, 0xa5)), gap = max * D;
  if (!all.subarray(at, at + gap).every((b) => b === 0xa5)) throw new Error("Lücke nicht gefunden");
  const h = Buffer.alloc(8); h.writeUInt32LE(at, 0); h.writeUInt32LE(gap, 4);
  stand.kern = put("kern", Buffer.concat([h, all.subarray(0, at), all.subarray(at + gap)]), stand.kern);
  stand.wasm = put("ort", fs.readFileSync(WZ + "/node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm"), stand.wasm);
  for (const l of LANGS) {
    const w = Buffer.alloc(gap), s = (stand[l] ||= {}); U[l].forEach((k, i) => emb.copy(w, i * D, k * D, k * D + D));
    s.woerter = put(l + "-woerter", w, s.woerter); s.liste = put(l + "-liste", Buffer.from(U[l].map((i) => list[i]).join("\n")), s.liste);
  }
  save();
}
if (mode === "katalog") {
  await import(pathToFileURL(WZ + "/tok.js"));
  const ort = createRequire(pathToFileURL(WZ + "/x.mjs"))("onnxruntime-node"), tk = livoTok(fs.readFileSync(WZ + "/klein0.txt", "utf8")); let sess;
  async function embed(q) {
    sess ||= await ort.InferenceSession.create(`${WZ}/${MODELL}.onnx`, { intraOpNumThreads: 1 });
    const id = tk("query: " + q), n = id.length, L = (a) => new ort.Tensor("int64", BigInt64Array.from(a.map(BigInt)), [1, n]);
    const h = (await sess.run({ input_ids: L(id), attention_mask: L(id.map(() => 1)), token_type_ids: L(id.map(() => 0)) })).last_hidden_state.data, v = new Float32Array(D);
    for (let j = 0; j < n; j++) for (let d = 0; d < D; d++) v[d] += h[j * D + d];
    const l = Math.hypot(...v); return v.map((x) => x / l);
  }
  for (const l of rest.length ? rest : LANGS) {
    const s = (stand[l] ||= {}), E = rows(l), mem = new Map(), cb = `${WZ}/vek_${MODELL}_${l}.bin`, cj = `${WZ}/vek_${MODELL}_${l}.json`;
    if (fs.existsSync(cb)) { const b = fs.readFileSync(cb), V = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); JSON.parse(fs.readFileSync(cj, "utf8")).forEach((q, i) => mem.set(q, V.subarray(i * D, i * D + D))); }
    const Q = [], nr = []; for (const e of E) for (const q of e.f) { Q.push(q); nr.push(e.i); }
    let neu = 0; for (const q of Q) if (!mem.has(q)) { mem.set(q, await embed(q)); neu++; }
    if (neu) { const q = [...new Set(Q)], o = new Float32Array(q.length * D); q.forEach((x, i) => o.set(mem.get(x), i * D)); fs.writeFileSync(cb, Buffer.from(o.buffer)); fs.writeFileSync(cj, JSON.stringify(q)); }
    const N = Q.length, V = Q.map((q) => mem.get(q)), mean = new Float64Array(D); for (const v of V) for (let d = 0; d < D; d++) mean[d] += v[d] / N;
    // Hauptachsen bleiben gleich, wenn es sie schon gibt (sonst ändert sich die ganze Datei bei jeder neuen Antwort)
    const ax = `${WZ}/achsen_${MODELL}_${l}.bin`; let A, m;
    if (fs.existsSync(ax)) { const b = fs.readFileSync(ax), f = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); m = f.subarray(0, D); A = f.subarray(D); }
    else {
      m = Float32Array.from(mean); const C = new Float64Array(D * D), x = new Float64Array(D);
      for (let i = 0; i < N; i += 2) { for (let d = 0; d < D; d++) x[d] = V[i][d] - m[d]; for (let a = 0; a < D; a++) for (let c = 0; c <= a; c++) C[a * D + c] += x[a] * x[c]; }
      for (let a = 0; a < D; a++) for (let c = 0; c < a; c++) C[c * D + a] = C[a * D + c];
      let seed = 7; const rnd = () => ((seed = (seed * 48271) % 2147483647) / 2147483647) - 0.5; let B = Array.from({ length: K }, () => Float64Array.from({ length: D }, rnd));
      const orth = () => { for (let i = 0; i < K; i++) { for (let j = 0; j < i; j++) { let t = 0; for (let d = 0; d < D; d++) t += B[i][d] * B[j][d]; for (let d = 0; d < D; d++) B[i][d] -= t * B[j][d]; } const t = Math.hypot(...B[i]); for (let d = 0; d < D; d++) B[i][d] /= t; } };
      orth(); for (let it = 0; it < 20; it++) { B = B.map((v) => { const o = new Float64Array(D); for (let a = 0; a < D; a++) { let t = 0; for (let c = 0; c < D; c++) t += C[a * D + c] * v[c]; o[a] = t; } return o; }); orth(); }
      A = Float32Array.from(B.flatMap((v) => [...v])); const f = new Float32Array(D + K * D); f.set(m); f.set(A, D); fs.writeFileSync(ax, Buffer.from(f.buffer));
    }
    // Achsen auf 16 Bit, Vektoren auf ganze Zahlen (Länge ST), spaltenweise
    const AX = Int16Array.from(A, (x) => Math.round(x * 32767)), W = Buffer.alloc(N * K), p = new Float64Array(K);
    V.forEach((v, i) => { let t = 0; for (let k = 0; k < K; k++) { let y = 0; for (let d = 0; d < D; d++) y += (v[d] - m[d]) * A[k * D + d]; p[k] = y; t += y * y; } t = Math.sqrt(t); for (let k = 0; k < K; k++) W.writeInt8(Math.round((p[k] / t) * ST), k * N + i); });
    const h = Buffer.alloc(8); h.writeUInt32LE(K, 0); h.writeUInt32LE(N, 4); const b = (x) => Buffer.from(x.buffer, x.byteOffset, x.byteLength);
    s.achsen = crypto.createHash("sha256").update(b(m)).update(b(AX)).update(MODELL).digest("hex").slice(0, 8); // ml-worker.js: gemerkte Wochenantworten gelten nur dafür
    // Grunddatei (…-katalog, rund 1,7 MB) bleibt liegen; Änderungen stehen in einer kleinen Zusatzdatei (…-neu): gestrichene Zeilen der Grunddatei,
    // dazu neue Zeilen. So lädt das Handy bei jeder Änderung nur wenig, und das Repo wächst kaum (seit 31.12.2026). basis_….json = Inhalt der Grunddatei.
    // Wird der Zusatz größer als MAX, entsteht eine neue Grunddatei. Erzwingen: LIVO_BASIS=1
    const MAX = 300000, bj = `${WZ}/basis_${MODELL}_${l}.json`, key = (i, q) => i + " " + q, B0 = fs.existsSync(bj) ? JSON.parse(fs.readFileSync(bj, "utf8")) : null;
    let klein = null;
    if (B0 && B0.datei === s.katalog && B0.achsen === s.achsen && !process.env.LIVO_BASIS) {
      const da = new Map(); B0.z.forEach((x, i) => { if (!da.has(x)) da.set(x, []); da.get(x).push(i); });
      const dazu = []; Q.forEach((q, i) => { const r = da.get(key(nr[i], q)); if (r && r.length) r.pop(); else dazu.push(i); });
      const weg = [...da.values()].flat().sort((a, c) => a - c), w = Buffer.alloc(dazu.length * K), kopf = Buffer.alloc(8);
      kopf.writeUInt32LE(weg.length, 0); kopf.writeUInt32LE(dazu.length, 4);
      dazu.forEach((i, j) => { for (let k = 0; k < K; k++) w[k * dazu.length + j] = W[k * N + i]; });
      klein = Buffer.concat([kopf, b(Uint32Array.from(weg)), b(Uint32Array.from(dazu, (i) => nr[i])), w]);
      if (B0.z.length - weg.length + dazu.length !== N) throw new Error(l + ": Zusatzdatei passt nicht");
      if (!weg.length && !dazu.length) klein = Buffer.alloc(0); else if (zlib.gzipSync(klein, { level: 9 }).length > MAX) klein = null;
    }
    if (klein && klein.length) s.neu = put(l + "-neu", klein, s.neu);
    else {
      if (s.neu && fs.existsSync(`${OUT}/${s.neu}`)) fs.unlinkSync(`${OUT}/${s.neu}`);
      delete s.neu;
      if (!klein) { s.katalog = put(l + "-katalog", Buffer.concat([h, b(m), b(AX), b(Uint32Array.from(nr)), W]), s.katalog); fs.writeFileSync(bj, JSON.stringify({ datei: s.katalog, achsen: s.achsen, z: Q.map((q, i) => key(nr[i], q)) })); }
    }
    s.sig = sig(l); console.log(l, N, "Formulierungen, neu gerechnet:", neu); save();
  }
}
