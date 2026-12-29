// Deutscher Wortschatz: node automation/wortschatz/wortschatz.test.mjs
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
const app = path.join(path.dirname(fileURLToPath(import.meta.url)), "../../app"), read = (f) => fs.readFileSync(path.join(app, f), "utf8");
const ctx = vm.createContext({ console }); ctx.globalThis = ctx;
for (const f of ["katalog.js", "wortschatz.js"]) vm.runInContext(read(f), ctx);
const rows = []; for (const f of fs.readdirSync(path.join(app, "fragen/de"))) if (f !== "sperre.json") rows.push(...JSON.parse(read("fragen/de/" + f)));
ctx.livoKatalog._.put("de", rows);
let bad = 0, n = 0; const W = ctx.livoWortschatz, is = (q, w) => { n++; const t = W.tries(q); if (w ? !t.includes(w) : t.length) { bad++; console.log("FALSCH", q, "=>", t, "statt", w || "nichts"); } };
is("Wie viele Zähne besitzt ein Erwachsener?", ""); // vor dem Laden: nichts
W._.put(JSON.parse(read("wortschatz/de.json")));
for (const [q, w] of [
  ["Wie viele Zähne besitzt ein Erwachsener?", "Wie viele Zähne hat ein Erwachsener?"], ["Wann bekommen Säuglinge Zähne?", "Wann bekommen baby Zähne?"], ["Wann bekommen Saeuglinge Zähne?", "Wann bekommen baby Zähne?"],
  ["Wer hat das Automobil erfunden?", "Wer hat das auto erfunden?"], ["Wie gart man Reis?", "Wie kocht man Reis?"], ["Wie viele Kontinente existieren?", "Wie viele Kontinente gibt es?"],
  ["Was ist eine Fabel?", ""], ["Was ist ein Schnurzelwutz?", ""], ["Wie hoch ist der Eiffelturm?", ""], ["", ""], ["constructor toString", ""], ["12345", ""], ["How many teeth does a person have?", ""], ["Πόσα δόντια έχει ο άνθρωπος;", ""]
]) is(q, w === undefined ? "" : w);
const size = fs.statSync(path.join(app, "wortschatz/de.json")).size; n++; if (size > 300000) { bad++; console.log("FALSCH: Datei zu groß", size); }
console.log(`Wortschatz: ${n - bad}/${n} richtig`); if (bad) process.exit(1);
