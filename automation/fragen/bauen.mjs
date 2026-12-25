// heylivo: Fragenkatalog für "Frag Livo" prüfen und bauen (seit 24.12.2026).
//   node automation/fragen/bauen.mjs          prüfen, testen und app/fragen/<Sprache>/*.json schreiben (nur Einträge mit Quelle)
//   node automation/fragen/bauen.mjs --alle   auch Einträge ohne Quelle ("# ?") - nur zum Ausprobieren, nie live
//   node automation/fragen/bauen.mjs --test   nur prüfen und testen, nichts schreiben
//   node automation/fragen/bauen.mjs --nur=de nur eine Sprache (vor dem Livestellen immer alle)
//
// Quelltext: automation/fragen/<Sprache>/<Gruppe>.txt, ein Block je Eintrag:
//   83 Wie oft sollte man die Waschmaschine reinigen?      Nummer (bleibt für immer) und Frage
//   ~ waschmaschine stinkt | waschmaschine reinigen        weitere Formulierungen
//   = Etwa einmal im Monat ...                             Antwort, höchstens 3 Sätze
//   > Waschmaschine reinigen | m1                          Erinnerung (Rhythmus siehe app/katalog.js), Pflicht außer bei heylivo; "> -" = bewusst ohne (Notfälle)
//   # Quelle | https://... | DE                            Quelle, Link, Land (nur dort zeigen); "# ?" oder "# ? DE" = noch nicht geprüft
//   # Tipp                                                 allgemeine Empfehlung ohne Quelle, nur für Harmloses (nie Gesundheit, Recht, Geldfristen)
// Testfragen: automation/fragen/<Sprache>/test.tsv: Nummer (mehrere mit Komma; 0 = Livo darf nicht aus dem Katalog antworten), Tab, Frage.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, "../..");
const ALL = process.argv.includes("--alle"), DRY = process.argv.includes("--test"), ONLY = (process.argv.find((a) => a.startsWith("--nur=")) || "").slice(6);
const ctx = vm.createContext({ console });
ctx.globalThis = ctx;
vm.runInContext(fs.readFileSync(path.join(ROOT, "app/katalog.js"), "utf8"), ctx, { filename: "katalog.js" });
const K = ctx.livoKatalog._;
let bad = 0;
const err = (t) => { bad++; console.log("FEHLER " + t); };

for (const lang of fs.readdirSync(HERE).filter((f) => fs.statSync(path.join(HERE, f)).isDirectory() && (!ONLY || f === ONLY))) {
  const rows = [], ids = new Set(), forms = new Map();
  for (const file of fs.readdirSync(path.join(HERE, lang)).filter((f) => f.endsWith(".txt"))) {
    const g = file.slice(0, -4);
    if (!K.groups.includes(g)) err(`${file}: Gruppe fehlt in app/katalog.js`);
    for (const block of fs.readFileSync(path.join(HERE, lang, file), "utf8").replace(/\r/g, "").split(/\n\s*\n/).filter((b) => b.trim())) {
      const r = { g, open: false }, where = `${lang}/${file} "${block.slice(0, 40).replace(/\n.*/s, "")}"`;
      for (const line of block.trim().split("\n")) {
        const c = line[0], v = line.slice(1).trim(), p = v.split("|").map((x) => x.trim());
        if (c === "~") r.f.push(...p.filter(Boolean));
        else if (c === "=") r.a = v;
        else if (c === ">") { if (v === "-") r.noPlan = true; else r.e = p; }
        else if (c === "#") { if (v[0] === "?") { r.open = true; if (v.slice(1).trim()) r.l = v.slice(1).trim(); } else { if (p[0] === "Tipp") r.tip = true; else r.q = p[0]; if (p[1]) r.u = p[1]; if (p[2]) r.l = p[2]; } }
        else { const m = /^(\d+) (.+)$/.exec(line); if (!m) { err(`${where}: Zeile "${line}"`); continue; } r.i = +m[1]; r.f = [m[2]]; }
      }
      if ((r.q && (r.q.length > 70 || /[#;]|^[A-Z]:/.test(r.q))) || (r.u && !/^https:\/\/\S+$/.test(r.u)) || (r.q && !r.u)) err(`${where}: Quelle sieht falsch aus`); // z. B. zwei zusammengerutschte Zeilen
      if (!r.i || !r.a) { err(`${where}: Nummer oder Antwort fehlt`); continue; }
      if (ids.has(r.i)) err(`${where}: Nummer doppelt`);
      ids.add(r.i);
      if (r.a.length > 260) err(`${where}: Antwort zu lang (${r.a.length})`);
      if (/\/de\/|^de/.test(where) && /(^|[^a-zäöüß])iss([^a-zäöüß]|$)/i.test(r.a)) err(`${where}: "Iss" liest die Stimme falsch vor - umformulieren`);
      if (g !== "heylivo" && !r.noPlan && !(r.e && r.e[0] && /^([mdil]\d+|y\d\d-\d\d)$/.test(r.e[1]))) err(`${where}: Erinnerung fehlt oder falsch`);
      if (g !== "heylivo" && !r.q && !r.tip) r.open = true;
      if (g === "gesundheit" && r.tip) err(`${where}: Gesundheit nur mit Quelle, nicht als Tipp`);
      for (const f of r.f) {
        const k = f.toLowerCase().replace(/[^\p{L}\d]+/gu, " ").trim();
        if (forms.has(k)) err(`${where}: "${f}" steht schon bei Nr. ${forms.get(k)}`);
        forms.set(k, r.i);
      }
      rows.push(r);
    }
  }
  // Suche testen: immer mit allen Einträgen, so wie es später live ist
  ctx.LANG = lang;
  K.put(lang, rows);
  const X = ctx.livoKatalog;
  const ask = (q) => K.find(q, { min: K.SURE, group: "heylivo" }) || K.find(q, { min: K.SURE }) || K.find(q, { min: K.LATE });
  let own = 0, ownBad = 0;
  for (const r of rows) for (const f of r.f) {
    own++;
    const e = ask(f);
    if (!e || e.i !== r.i) { ownBad++; console.log(`  eigene Formulierung: "${f}" (${r.i}) -> ${e ? e.i + " " + e.f[0] : "nichts"}`); }
  }
  const tf = path.join(HERE, lang, "test.tsv"), st = { ok: 0, none: 0, wrong: 0, trapOk: 0, trap: 0 };
  if (fs.existsSync(tf)) for (const line of fs.readFileSync(tf, "utf8").replace(/\r/g, "").split("\n").filter((x) => x && x[0] !== "#")) {
    const [n, q] = line.split("\t"), e = ask(q), top = K.rank(q, lang)[0];
    const s = top ? ` [${top.e.i} ${top.s.toFixed(2)}]` : "";
    if (+n === 0) { if (e) { st.trap++; console.log(`  FALLE  "${q}" -> ${e.i} ${e.f[0]}${s}`); } else st.trapOk++; }
    else if (!e) { st.none++; console.log(`  nichts "${q}" (${n})${s}`); }
    else if (!n.split(",").includes(String(e.i))) { st.wrong++; console.log(`  FALSCH "${q}" (${n}) -> ${e.i} ${e.f[0]}${s}`); }
    else st.ok++;
  }
  const open = rows.filter((r) => r.open).length;
  console.log(`${lang}: ${rows.length} Einträge, ${forms.size} Formulierungen, ${open} ohne Quelle`);
  console.log(`  eigene Formulierungen: ${own - ownBad} von ${own} richtig`);
  console.log(`  Testfragen: ${st.ok} richtig, ${st.none} ohne Antwort, ${st.wrong} falsch | Fallen: ${st.trapOk} erkannt, ${st.trap} hereingefallen`);
  if (st.wrong || st.trap) bad++;
  if (!DRY) {
    const dir = path.join(ROOT, "app/fragen", lang);
    fs.mkdirSync(dir, { recursive: true });
    for (const g of K.groups) {
      const list = rows.filter((r) => r.g === g && (ALL || !r.open)).map(({ g: _g, open: _o, ...r }) => JSON.stringify({ i: r.i, f: r.f, a: r.a, e: r.e, q: r.q, u: r.u, l: r.l }));
      fs.writeFileSync(path.join(dir, g + ".json"), "[" + (list.length ? "\n" + list.join(",\n") + "\n" : "") + "]\n");
    }
  }
}
process.exitCode = bad ? 1 : 0;
