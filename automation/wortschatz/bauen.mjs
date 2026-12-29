// Deutscher Wortschatz für "Frag Livo": node automation/wortschatz/bauen.mjs ORDNER
//   ORDNER/formen.tsv: Form, Grundform, Wortart (aus german.dict von LanguageTool, CC BY-SA 4.0, entpackt mit entpacken.py)
//   ORDNER/openthesaurus.txt: https://www.openthesaurus.de/about/download (CC BY-SA 4.0 oder LGPL)
//   eigene.txt: eigene Zuordnungen, gehen vor
// Schreibt app/wortschatz/de.json: nur Wörter, die zu einem Wort aus unserem Fragenkatalog führen. Nach größeren Änderungen am Katalog neu bauen.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, "../.."), DIR = process.argv[2];
const ctx = vm.createContext({ console }); ctx.globalThis = ctx;
vm.runInContext(fs.readFileSync(path.join(ROOT, "app/katalog.js"), "utf8"), ctx);
const K = ctx.livoKatalog._, stem = (w) => K.stem(K.simple(w), "de"), stop = K.stop("de"), okay = (w) => /^[a-z]{3,}$/.test(K.simple(w)) && !stop[K.simple(w)];
const known = new Map(); // Stamm -> { Wort: Häufigkeit }
for (const f of fs.readdirSync(path.join(ROOT, "app/fragen/de"))) {
  if (f === "heylivo.json" || f === "sperre.json") continue;
  for (const r of JSON.parse(fs.readFileSync(path.join(ROOT, "app/fragen/de", f), "utf8"))) for (const w of new Set(r.f.join(" ").split(/[^\p{L}]+/u))) {
    if (!okay(w)) continue;
    const s = stem(w), m = known.get(s) || known.set(s, { n: 0, w: {} }).get(s); m.n++; m.w[w] = (m.w[w] || 0) + 1;
  }
}
const word = (s) => { const w = known.get(s).w; return Object.keys(w).sort((a, b) => w[b] - w[a])[0]; };
// Stamm -> Grundformen: "Bauer" und "bauen" haben denselben Stamm, solche Wörter sind nicht eindeutig
const lemmas = new Map(), kindOf = new Map(), lines = fs.readFileSync(path.join(DIR, "formen.tsv"), "utf8").split("\n").map((l) => l.split("\t"));
for (const [f, g, t] of lines) { if (!g || /^(PA|EIG)/.test(t) || !okay(g)) continue; kindOf.set(g, (kindOf.get(g) || "") + t); if (f === g || t === "VER") { const s = stem(g); (lemmas.get(s) || lemmas.set(s, new Set()).get(s)).add(g); } }
const exact = new Set(); for (const m of known.values()) for (const w of Object.keys(m.w)) exact.add(K.simple(w));
// Synonyme: nur Haupt- und Tätigkeitswörter gleicher Art, das Zielwort steht wörtlich im Katalog, das eigene Wort ist unbekannt und eindeutig
const score = new Map(), many = new Map(), sets = [];
for (const l of fs.readFileSync(path.join(DIR, "openthesaurus.txt"), "utf8").split(/\r?\n/)) {
  if (!l || l[0] === "#") continue;
  const all = l.split(";"), set = all.filter((t) => !/derb|vulg|veraltet|historisch|fig\.|Jugend|abwert|ironisch|Oberbegriff/.test(t)).map((t) => t.replace(/\([^)]*\)/g, "").trim()).filter((t) => t && !/[\s.,/]/.test(t) && okay(t));
  for (const w of new Set(set)) many.set(w, (many.get(w) || 0) + 1);
  if (all.length <= 14) sets.push(set);
}
const sort = (w) => (/SUB/.test(kindOf.get(w)) && /^\p{Lu}/u.test(w) ? "S" : /VER/.test(kindOf.get(w)) && /en$|rn$|ln$/.test(w) ? "V" : "");
for (const set of sets) for (const a of set) for (const b of set) {
  const k = stem(a), t = stem(b); if (a === b || k === t || (known.has(k) && known.get(k).n > 3) || !known.has(t) || (known.has(k) && known.get(t).n < 2 * known.get(k).n) || !exact.has(K.simple(b)) || !sort(a) || sort(a) !== sort(b) || (lemmas.get(k) || { size: 0 }).size > 1) continue;
  const m = score.get(k) || score.set(k, new Map()).get(k), x = m.get(b) || { p: 0, a }; x.p += 1 / many.get(a); m.set(b, x);
}
const base = new Map(); // unregelmäßige Form -> Grundform
for (const [f, g, t] of lines) {
  if (!g || t === "PA1" || !okay(f) || !okay(g) || /(end|end(e[nmrs]?)|ste[nmrs]?)$/.test(f) && !/^(SUB|VER)/.test(t)) continue;
  const a = stem(f), b = stem(g); if (a === b || known.has(a)) continue;
  if (known.has(b)) { if (!base.has(a)) base.set(a, new Set()); base.get(a).add(b); }
}
const BAD = /^(aas|fee|bark|fellatio|erektio|idio|herzdam|jammerlapp|fehlwurf|bras|beef|kath|chronom|adelstitel|monch|csu|ren|rieg|sequenz)$/;
const out = {}, own = {}, syn = {};
for (const [k, m] of score) {
  const t = [...m].filter((x) => x[1].p >= 0.5 && (many.get(x[1].a) || 1) <= 2 && (many.get(x[0]) || 1) <= 2 && !BAD.test(k)).sort((a, b) => b[1].p - a[1].p || known.get(stem(b[0])).n - known.get(stem(a[0])).n).slice(0, 1).map((x) => x[0]);
  if (t.length) syn[k] = t;
}
let nb = 0; for (const [k, m] of base) if (m.size === 1) { out[k] = [word([...m][0])]; delete syn[k]; nb++; }
for (const l of fs.readFileSync(path.join(HERE, "eigene.txt"), "utf8").split(/\r?\n/)) { const m = /^([^#=]+) = (.+)$/.exec(l); if (m) own[K.simple(m[1])] = m[2].split("|").map((x) => x.trim()); }
const line = (o) => Object.keys(o).sort().map((k) => k + ":" + o[k].join(",")).join("|");
const file = path.join(ROOT, "app/wortschatz/de.json"), text = JSON.stringify({ quelle: "OpenThesaurus.de und LanguageTool german-pos-dict (Morphy, korrekturen.de), bearbeitet, Lizenz CC BY-SA 4.0", eigene: line(own), woerter: line(out), synonyme: line(syn) });
fs.writeFileSync(file, text);
console.log(`Wortschatz: ${nb} Formen, ${Object.keys(syn).length} Synonyme, ${(Buffer.byteLength(text) / 1024).toFixed(0)} KB, Katalog ${known.size} Stämme`);
