// Flaggen und Eigenschaftswörter ("die griechische Flagge") in allen Sprachen: node automation/fragen/flaggen.test.mjs
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url)), app = (f) => fs.readFileSync(path.join(HERE, "../../app/" + f), "utf8");
// je Sprache: Vorlage mit Land-Eigenschaftswort, Endung dafür
const F = { de: ["welche farben hat die X flagge", "e"], en: ["what are the colours of the X flag", ""], el: ["ποια ειναι τα χρωματα τησ X σημαιασ", "ησ"], es: ["cuales son los colores de la bandera X", "a"], fr: ["quelles sont les couleurs du drapeau X", ""], it: ["quali sono i colori della bandiera X", "a"], nl: ["welke kleuren heeft de X vlag", "e"], pl: ["jakie kolory ma X flaga", "a"], pt: ["quais sao as cores da bandeira X", "a"], tr: ["X bayraginin renkleri neler", ""] };
// links Frage, rechts Anfang; leer = darf hier nicht antworten
const EXTRA = {
  de: ["Welche Farben hat die griechische Flagge?=Die Flagge von Griechenland ist blau und weiß.", "Griechische Flagge=Die Flagge von Griechenland", "Welche Farben hat die Flagge von Griechenland?=Die Flagge von Griechenland", "Wie viele Sterne hat die amerikanische Flagge?=", "Wie viele Streifen hat die Flagge der USA?=", "Was bedeuten die Farben der griechischen Flagge?=", "Ist Athen die griechische Hauptstadt?=Ja", "Wie macht man griechischen Salat?=", "Welche Flagge ist rot und weiß?=Zum Beispiel", "Welches Land hat eine blau weiße Flagge?=Zum Beispiel Griechenland", "Welche Farben hat die Flagge von England?=", "Ist Istanbul die Hauptstadt der Türkei?=Nein, die Hauptstadt der Türkei ist Ankara"],
  en: ["What colour is the Greek flag?=Greece", "Which flag is red and white?=For example", "Which flag is green, white and red?=For example Italy", "What colours is the flag of Scotland?=", "How many stars does the American flag have?=", "What do the colours of the Greek flag mean?="],
  el: ["Τι χρώμα έχει η ελληνική σημαία;=", "Τι σημαίνουν τα χρώματα της ελληνικής σημαίας;="], es: ["¿Cuál es la capital griega?=", "¿De qué color es la bandera griega?=Grecia"], fr: ["Quelle est la capitale grecque ?=", "De quelle couleur est le drapeau français ?=France"], it: ["Di che colore è la bandiera greca?=Grecia"], nl: ["Welke kleuren heeft de Griekse vlag?=Griekenland"], pl: ["Jakie kolory ma polska flaga?=Polska"], pt: ["De que cor é a bandeira portuguesa?=Portugal"], tr: ["Türk bayrağı ne renk?=Türkiye"]
};
let bad = 0, n = 0;
for (const l in F) {
  const ctx = vm.createContext({ console, LANG: l, Intl }); ctx.globalThis = ctx;
  for (const f of ["laender.js", "wo.js"]) vm.runInContext(app(f), ctx);
  ctx.livoLand.put(l, JSON.parse(app(`laender/${l}.json`)));
  const T = ctx.livoWoTest, ask = (q) => { const r = ctx.livoWo(q); return typeof r === "string" ? r : r ? r.now || "?" : null; };
  T.iso.forEach((iso, i) => {
    for (const w of T.adj[l][0].split(" ")[i].split("|")) {
      if (w === "-") continue;
      const o = ctx.livoLand.byIso(iso); if (!o) { bad++; console.log("Land fehlt", l, iso); continue; }
      let r, q; n++;
      for (const e of [F[l][1], ""]) { q = F[l][0].replace("X", w.replace("-", " ") + e); r = ask(q); if (r) break; }
      if (!r || !(r.includes(o.dat) || r.includes(o.n)) || (r.match(/undefined/))) { bad++; console.log(`FALSCH ${l} ${iso} "${q}" -> ${r}`); }
    }
  });
  for (const x of EXTRA[l]) { const [q, w] = x.split("="), r = ask(q); n++; if (w ? !r || !r.startsWith(w) : r && l !== "el") { bad++; console.log(`FALSCH ${l} "${q}" -> ${r}`); } if (process.argv[2]) console.log(l, q, "=>", r); }
}
console.log(`Flaggen: ${n - bad} von ${n} richtig`);
process.exitCode = bad ? 1 : 0;
