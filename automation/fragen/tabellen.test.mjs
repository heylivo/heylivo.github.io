// Tabellen (Sport, Nationalfeiertag, Autokennzeichen, Internetendung): node automation/fragen/tabellen.test.mjs
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url)), app = (f) => fs.readFileSync(path.join(HERE, "../../app/" + f), "utf8");
const T = { // Weltmeister, EM-Ort, Sommer, Winter; {y} Jahr
  de: ["Wer wurde {y} Weltmeister?", "Wo war die EM {y}?", "Wo waren die Olympischen Spiele {y}?", "Wo waren die Winterspiele bei Olympia {y}?"], en: ["Who won the World Cup in {y}?", "Where was the Euro {y} held?", "Where were the Olympics in {y}?", "Where were the Winter Olympics in {y}?"],
  el: ["Ποιος κέρδισε το Μουντιάλ {y};", "Πού έγινε το Euro {y};", "Πού έγιναν οι Ολυμπιακοί Αγώνες το {y};", "Πού έγιναν οι Χειμερινοί Ολυμπιακοί {y};"], es: ["¿Quién ganó el Mundial de {y}?", "¿Dónde fue la Eurocopa de {y}?", "¿Dónde fueron los Juegos Olímpicos de {y}?", "¿Dónde fueron los Juegos Olímpicos de invierno de {y}?"],
  fr: ["Qui a gagné la Coupe du monde {y} ?", "Où a eu lieu l'Euro {y} ?", "Où ont eu lieu les Jeux olympiques de {y} ?", "Où ont eu lieu les Jeux olympiques d'hiver {y} ?"], it: ["Chi ha vinto i Mondiali del {y}?", "Dove si sono giocati gli Europei {y}?", "Dove sono state le Olimpiadi del {y}?", "Dove sono state le Olimpiadi invernali {y}?"],
  nl: ["Wie won het WK in {y}?", "Waar was het EK {y}?", "Waar waren de Olympische Spelen van {y}?", "Waar waren de Olympische Winterspelen {y}?"], pl: ["Kto wygrał mundial w {y} roku?", "Gdzie było Euro {y}?", "Gdzie były igrzyska olimpijskie w {y} roku?", "Gdzie były zimowe igrzyska olimpijskie {y}?"],
  pt: ["Quem ganhou o Mundial de {y}?", "Onde foi o Europeu de {y}?", "Onde foram os Jogos Olímpicos de {y}?", "Onde foram os Jogos Olímpicos de inverno de {y}?"], tr: ["{y} Dünya Kupası'nı kim kazandı?", "Euro {y} nerede yapıldı?", "{y} Olimpiyatları nerede yapıldı?", "{y} Kış Olimpiyatları nerede yapıldı?"] };
const Z = {
  de: "Wer wurde 1990 Weltmeister?=Deutschland|Wer wurde 2004 Europameister?=Griechenland|Wer hat die WM 1966 gewonnen?=England|Wo war die WM 2006?=Gastgeber: Deutschland|Wann ist der Nationalfeiertag von Italien?=2. Juni|Wann ist der französische Nationalfeiertag?=14. Juli|Welches Autokennzeichen hat Kroatien?=HR|Welche Internetendung hat die Schweiz?=.ch|Wer wurde 2007 Handball-Weltmeister?=|Wer wurde 2003 Weltmeister?=|Wie viele Tore fielen bei der WM 2014?=|Wo ist mein Kennzeichen?=|Was mache ich, wenn mein Kennzeichen in Italien geklaut wurde?=|Wer wurde 2014 Formel 1 Weltmeister?=|Was ist das Nationalgericht von Spanien?=Paella|Welches typische Essen gibt es in Polen?=Pierogi",
  en: "Who won the World Cup in 1998?=France|What is the car country code of Spain?=E|What is the internet domain of Greece?=.gr|When is the national day of Italy?=2 June|When is the World Cup in 2030?=|What is the national dish of Hungary?=Gulasch",
  el: "Ποιος κέρδισε το Euro 2004;=Ελλάδα|Ποια κατάληξη έχει η Ιταλία;=.it|Πότε είναι η εθνική εορτή της Γαλλίας;=14 Ιουλίου|Ποιο είναι το εθνικό φαγητό της Ισπανίας;=Paella", es: "¿Cuándo es la fiesta nacional de Francia?=14 de julio|¿Qué dominio tiene Portugal?=.pt|¿Cuál es el plato típico de Marruecos?=Couscous",
  fr: "Quand est la fête nationale italienne ?=2 juin|Quel est le domaine internet de la Suisse ?=.ch|Quel est le plat national du Maroc ?=Couscous", it: "Quando è la festa nazionale della Francia?=14 luglio|Qual è la sigla automobilistica della Croazia?=HR|Qual è il piatto tipico della Spagna?=Paella", nl: "Wanneer is de nationale feestdag van Frankrijk?=14 juli|Welke landcode hebben auto's uit Zweden?=S|Wat is het nationale gerecht van Spanje?=Paella",
  pl: "Kiedy jest święto narodowe Francji?=14 lipca|Jaką domenę ma Szwajcaria?=.ch|Jakie jest danie narodowe Hiszpanii?=Paella", pt: "Quando é o feriado nacional de Itália?=2 de junho|Qual é o domínio da Suíça?=.ch|Qual é o prato típico de Espanha?=Paella", tr: "İtalya'nın milli bayramı ne zaman?=2 Haziran|İsviçre'nin internet uzantısı nedir?=.ch|İspanya'nın ulusal yemeği nedir?=Paella"
};
let bad = 0, n = 0;
for (const l in T) {
  const ctx = vm.createContext({ console, LANG: l, Intl }); ctx.globalThis = ctx;
  for (const f of ["laender.js", "wo.js", "tabellen.js"]) vm.runInContext(app(f), ctx);
  ctx.livoLand.put(l, JSON.parse(app(`laender/${l}.json`)));
  const D = ctx.livoTabellen._, ask = (q) => ctx.livoTabellen(q), no = (q, r, w) => { bad++; console.log("FALSCH", l, q, "=>", r, w ? "statt " + w : ""); };
  [["WM", 2], ["EM", 1], ["SUM", 1], ["WIN", 1]].forEach(([k, i], t) => D[k].split(" ").forEach((x) => { const p = x.split(":"); if (!p[i]) return; n++; const q = T[l][t].replace("{y}", p[0]), r = ask(q); if (!r || /undefined|\{/.test(r)) no(q, r); }));
  for (const x of D.DAY.split(" ")) { n++; if (!ctx.livoLand.byIso(x.slice(0, 2))) no("Nationalfeiertag " + x, "Land fehlt"); }
  for (const x of D.PLATE.split(" ")) { n++; if (!ctx.livoLand.byIso(x.slice(0, 2))) no("Kennzeichen " + x, "Land fehlt"); }
  for (const x of D.DISH.split("|")) { n++; if (!ctx.livoLand.byIso(x.slice(0, 2))) no("Gericht " + x, "Land fehlt"); }
  for (const x of Z[l].split("|")) { n++; const [q, w] = x.split("="), r = ask(q); if (w ? !r || !r.includes(w) : r) no(q, r, w); }
}
console.log(`Tabellen: ${n - bad} von ${n} richtig`);
process.exitCode = bad ? 1 : 0;
