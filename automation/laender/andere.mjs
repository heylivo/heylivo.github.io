// Baut app/laender/<sprache>.json für die anderen Sprachen: node automation/laender/andere.mjs <Ordner mit cap.json, lang.json, name.json aus wikidata.py> [en el …]
// Grundlage ist app/laender/de.json (dort stehen alle Festlegungen). Ländernamen und Währungen kommen aus Intl, Hauptstädte und Sprachen aus Wikidata.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url)), APP = path.join(HERE, "../../app/laender"), DIR = process.argv[2];
const R = (n) => JSON.parse(fs.readFileSync(path.join(DIR, n + ".json"), "utf8")).map((b) => Object.fromEntries(Object.entries(b).map(([k, v]) => [k, v.value])));
const de = JSON.parse(fs.readFileSync(path.join(APP, "de.json"), "utf8"));
const cap = {}, lng = {}, nam = {};
for (const r of R("cap")) ((cap[r.iso] ||= {})[r.h] ||= {})[r.l] = r.n;
const byId = {}; for (const r of R("lang")) (byId[r.s] ||= {})[r.l] = r.n;
for (const x of Object.values(byId)) if (x.de) lng[x.de] ||= x;
for (const r of R("name")) (nam[r.iso] ||= {})[r.l] ||= r.n;
const own = JSON.parse(fs.readFileSync(path.join(HERE, "namen.json"), "utf8")); // eigene Festlegungen: { en: { n: {ISO: Name}, a: {ISO: "weitere|namen"}, the: "US GB …", h: {ISO: Hauptstadt}, l: {deutsche Sprache: Name} } }
const CONT = { Europa: "eu", Asien: "as", Afrika: "af", Nordamerika: "na", "Südamerika": "sa", Ozeanien: "oc", K: "K" };
const miss = [];
for (const l of process.argv.slice(3).length ? process.argv.slice(3) : ["en", "el", "es", "fr", "it", "nl", "pl", "pt", "tr"]) {
  const O = own[l] || {}, I = l === "pt" ? "pt-PT" : l, reg = new Intl.DisplayNames([I], { type: "region" }), cu = new Intl.DisplayNames([I], { type: "currency" }), la = new Intl.DisplayNames([I], { type: "language" });
  const rows = de.l.map((c) => {
    const iso = c[0], n = (O.n || {})[iso] || reg.of(iso), alt = new Set(((O.a || {})[iso] || "").split("|").filter(Boolean));
    if (nam[iso]?.[l] && nam[iso][l] !== n) alt.add(nam[iso][l]);
    if (reg.of(iso) !== n) alt.add(reg.of(iso));
    let h = (O.h || {})[iso]; const k = Object.values(cap[iso] || {});
    if (!h) { const x = k.find((y) => y.de === c[5]) || k.find((y) => y.de && (y.de.startsWith(c[5]) || c[5].startsWith(y.de))) || (k.length === 1 ? k[0] : null); h = x && x[l]; if (!h) { h = c[5]; miss.push(l + " Hauptstadt " + iso + " " + c[5] + " " + k.map((y) => y.de)); } }
    const sp = c[15].split(",").filter(Boolean).map((x) => { const y = (O.l || {})[x] || (own.code[x] && la.of(own.code[x])) || lng[x]?.[l]; if (!y) miss.push(l + " Sprache " + x); if (y && l === "pl") return y.replace(/^język (?!migowy)/i, ""); if (y && l === "pt") return y.replace(/^língua (?!gestual|de sinais)/i, "").replace(/^./, (x) => x.toUpperCase());
      return y ? (y[0].toUpperCase() + y.slice(1)).replace(/ (γλώσσα|γλώσσες|language|languages)$/, "") : null; }).filter(Boolean);
    return [iso, n, [...alt].join("|"), (O.the || "").split(" ").includes(iso) ? "the " + n : "", 0, h, "", c[8] ? cu.of(c[8]) : "", c[8], c[9], c[10], c[11], c[12].split("|").map((x) => CONT[x]).join("|"), c[13], c[14], sp.join(","), c[16], c[17]];
  });
  fs.writeFileSync(path.join(APP, l + ".json"), JSON.stringify({ l: rows, r: [], b: [], k: {} }));
}
console.log([...new Set(miss)].join("\n"));
