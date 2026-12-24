// Test für die anderen Sprachen in app/laender.js: node automation/fragen/laender2.test.mjs - links Frage, rechts Anfang der Antwort (null = keine Antwort)
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url));
const T = JSON.parse(fs.readFileSync(path.join(HERE, "laender2.json"), "utf8")); // { en: { t: [[Frage, Antwort]], f: [[Nachfragen in Folge]], alle: ["Hauptstadt von {c}", …] } }
let ok = 0, all = 0, n = 0;
for (const [l, X] of Object.entries(T)) {
  const ctx = vm.createContext({ console, LANG: l }); ctx.globalThis = ctx;
  vm.runInContext(fs.readFileSync(path.join(HERE, "../../app/laender.js"), "utf8"), ctx);
  const d = JSON.parse(fs.readFileSync(path.join(HERE, "../../app/laender", l + ".json"), "utf8")), rows = d.l;
  ctx.livoLand.put(l, d);
  const run = (q, a) => { const r = ctx.livoLand.answer(q); if (r) ctx.livoLast = { kind: "land", at: Date.now() }; all++; if (a === null ? r === null : r && r.startsWith(a)) ok++; else console.log("FALSCH", l, q, "->", r, "| erwartet", a); };
  for (const [q, a] of X.t) { ctx.livoLand.forget(); ctx.livoLast = null; run(q, a); }
  ctx.livoLand.forget(); for (const [q, a] of X.f) run(q, a);
  for (const row of rows) for (const q of X.alle) { const c = row[1]; if (q === X.adapter && !row[14]) continue; const r = ctx.livoLand.answer(q.replace("{c}", c)); if (r && r.toLowerCase().includes(c.toLowerCase()) && !/undefined|null|NaN|\(\)|\{/.test(r)) n++; else console.log("LÜCKE", l, q.replace("{c}", c), r); }
}
console.log("Länder andere Sprachen:", ok, "von", all, "richtig,", n, "Antworten zu allen Ländern geprüft");
if (ok < all) process.exit(1);
