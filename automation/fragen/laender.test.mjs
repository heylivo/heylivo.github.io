// Test für app/laender.js: node automation/fragen/laender.test.mjs - links Frage, rechts Anfang der Antwort (null = Livo darf hier nicht antworten)
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ctx = vm.createContext({ console, LANG: "de" });
ctx.globalThis = ctx;
vm.runInContext(fs.readFileSync(path.join(HERE, "../../app/laender.js"), "utf8"), ctx, { filename: "laender.js" });
ctx.livoLand.put("de", JSON.parse(fs.readFileSync(path.join(HERE, "../../app/laender/de.json"), "utf8")));
const T = [
  ["Was ist die Hauptstadt von Spanien?", "Die Hauptstadt von Spanien ist Madrid."], ["Wie heißt die Hauptstadt der Schweiz?", "Die Hauptstadt der Schweiz ist Bern."], ["hauptstadt australien", "Die Hauptstadt von Australien ist Canberra. Nicht Sydney"],
  ["Hauptstadt vom Iran", "Die Hauptstadt vom Iran ist Teheran."], ["Welche Hauptstadt hat Bayern?", "Die Hauptstadt von Bayern ist München."], ["Wovon ist Berlin die Hauptstadt?", "Berlin ist die Hauptstadt von Deutschland."], ["Wovon ist Wien die Hauptstadt?", "Wien ist die Hauptstadt von Österreich."],
  ["In welchem Land liegt Lissabon?", "Lissabon ist die Hauptstadt von Portugal."], ["Wo liegt Stuttgart?", "Stuttgart ist die Hauptstadt von Baden-Württemberg."],
  ["Womit bezahlt man in der Schweiz?", "Die Währung in der Schweiz heißt Schweizer Franken (CHF)."], ["Welche Währung hat Polen?", "Die Währung in Polen heißt Złoty (PLN)."], ["Hat Kroatien den Euro?", "In Kroatien bezahlt man mit dem Euro."], ["Kann man in Dänemark mit Euro bezahlen?", "Die Währung in Dänemark heißt Dänische Krone"],
  ["Womit kann ich in Thailand bezahlen?", "Die Währung in Thailand heißt Baht"], ["Was für eine Währung gibt es in der Türkei?", "Die Währung in der Türkei"],
  ["Vorwahl Griechenland", "Die Vorwahl von Griechenland ist +30 oder 0030."], ["Wie ist die Vorwahl von Österreich?", "Die Vorwahl von Österreich ist +43"], ["Welches Land hat die Vorwahl +44?", "Die Vorwahl +44 gehört zu Großbritannien."], ["Ich habe einen Anruf von +43 bekommen", "Die Vorwahl +43 gehört zu Österreich."], ["vorwahl 0039", "Die Vorwahl +39 gehört zu Italien"],
  ["Wie viele Einwohner hat Deutschland?", "In Deutschland leben etwa 84 Millionen Menschen."], ["Wie viele Menschen leben in Italien?", "In Italien leben etwa 59 Millionen"], ["Wie viele Menschen leben auf Malta?", "Auf Malta leben"], ["Einwohner USA", "In den USA leben etwa 342 Millionen"],
  ["Wie groß ist die Türkei?", "Die Fläche der Türkei beträgt etwa 784.000 Quadratkilometer. Das ist etwa 2,2-mal"], ["Wie groß ist Griechenland?", "Die Fläche von Griechenland beträgt etwa 132.000 Quadratkilometer. Deutschland ist etwa 3-mal"],
  ["Welche Sprache spricht man in Brasilien?", "Die Amtssprache in Brasilien ist Portugiesisch."], ["Welche Sprachen werden in der Schweiz gesprochen?", "Die Amtssprachen in der Schweiz sind Deutsch, Französisch"],
  ["Notruf in den USA", "Der Notruf in den USA ist die 911."], ["Welche Notrufnummer gibt es in Japan?", "In Japan erreichst du die Polizei unter 110"], ["Notruf Mallorca", "Mallorca gehört zu Spanien. Der Notruf in Spanien ist die 112."],
  ["Fährt man in England links?", "In Großbritannien fährt man links."], ["Auf welcher Seite fährt man in Thailand?", "In Thailand fährt man links."], ["Ist in Zypern Linksverkehr?", "Auf Zypern fährt man links."],
  ["Brauche ich in Thailand einen Adapter?", "In Thailand passen"], ["Brauche ich für England einen Reiseadapter?", "In Großbritannien"], ["Passen deutsche Stecker in Griechenland?", "In Griechenland passen"], ["Welche Steckdosen gibt es in den USA?", "In den USA"],
  ["Ist die Schweiz in der EU?", "Nein, die Schweiz ist nicht"], ["Ist Kroatien Mitglied der EU?", "Ja, Kroatien"], ["Gehört Norwegen zur EU?", "Nein, Norwegen"], ["Wo liegt Kenia?", "Kenia liegt in Afrika."], ["Auf welchem Kontinent liegt Ägypten?", "Ägypten liegt in Afrika."], ["Wo liegen die Malediven?", "Die Malediven liegen in Asien."], ["Liegt die Türkei in Europa?", "Die Türkei liegt in Asien und zu"], ["Wo liegt Bali?", "Bali gehört zu Indonesien."],
  ["Wofür steht das Kennzeichen HN?", "HN steht für Heilbronn in Baden-Württemberg."], ["Autokennzeichen FN", "FN steht für Friedrichshafen in Baden-Württemberg. Es gilt für: Bodenseekreis."], ["Vorwahl der Türkei", "Die Vorwahl der Türkei ist +90"], ["Kennzeichen B", "B steht für Berlin."], ["Welches Kennzeichen hat Karlsruhe?", "Das Kennzeichen von Karlsruhe ist KA."],
  ["Was ist das größte Land der Welt?", "Das größte Land der Welt ist Russland"], ["Größtes Land in Afrika", "Das größte Land in Afrika ist Algerien"], ["Was ist das kleinste Land der Welt?", "Das kleinste Land der Welt ist der Vatikan"], ["Welches Land hat die meisten Einwohner?", "Die meisten Einwohner weltweit hat Indien"], ["Was ist das größte Land in Europa?", "Das größte Land in Europa ist"],
  ["Wie viele Bundesländer gibt es?", "Deutschland hat 16"], ["Welche Bundesländer gibt es?", "Die 16 Bundesländer sind Baden"], ["Wie viele Länder gibt es?", "Es gibt 193"], ["Wie viele Länder sind in der EU?", "Die EU hat 27"], ["Welche Länder sind in der EU?", "Zur EU gehören"],
  // darf nicht antworten
  ["Wann fliege ich nach Spanien?", null], ["Wie wird das Wetter in Italien?", null], ["Wie spät ist es in Japan?", null], ["Was kostet ein Flug nach Spanien?", null], ["Wie viel sind 100 Euro in der Schweiz?", null], ["Brauche ich für die Türkei einen Reisepass?", null], ["Wann läuft mein Kennzeichen ab?", null],
  ["Wo ist mein Reisepass?", null], ["Wo liegt mein Impfpass?", null], ["Erinnere mich an die Vorwahl", null], ["Notruf", null], ["Wie groß ist mein Garten?", null], ["Was ist heute in Berlin los?", null], ["Wann ist Feiertag in Bayern?", null], ["Wie viel Geld brauche ich in Spanien?", null], ["Wo ist Georg?", null],
  ["Welche Sprache lerne ich?", null], ["Wie weit ist es nach Frankreich?", null], ["Ist Bayern in den Ferien?", null], ["Wo ist die Schere?", null], ["Wie viele Tage bis Spanien?", null], ["Und Italien?", null], ["Was ist mein Kennzeichen?", null], ["Wann fahre ich nach Hamburg?", null]
];
let ok = 0;
const run = (q, a) => {
  const r = ctx.livoLand.answer(q);
  if (r) ctx.livoLast = { kind: "land", at: Date.now() };
  if (a === null ? r === null : r && r.startsWith(a)) ok++; else console.log("FALSCH", q, "->", r, "| erwartet", a);
};
for (const [q, a] of T) { ctx.livoLand.forget(); ctx.livoLast = null; run(q, a); }
ctx.livoLand.forget();
const F = [["Hauptstadt von Spanien", "Die Hauptstadt von Spanien"], ["Und von Italien?", "Die Hauptstadt von Italien ist Rom."], ["Und die Währung?", "In Italien bezahlt man mit dem Euro."], ["Und in der Schweiz?", "Die Währung in der Schweiz"], ["Und wie viele Einwohner?", "In der Schweiz leben"], ["Frankreich?", "In Frankreich leben"]];
for (const [q, a] of F) run(q, a);
// jedes Land, jede Frage: immer eine Antwort ohne "undefined", keine leeren Felder
let n = 0;
for (const c of JSON.parse(fs.readFileSync(path.join(HERE, "../../app/laender/de.json"), "utf8")).l) {
  for (const q of ["Hauptstadt von ", "Währung in ", "Vorwahl von ", "Einwohner von ", "Wie groß ist ", "Welche Sprache spricht man in ", "Notruf in ", "Linksverkehr in ", "Wo liegt ", "Hat den Euro "]) {
    const r = ctx.livoLand.answer(q + c[1]);
    if (r && !/undefined|null|NaN|\(\)/.test(r)) n++; else console.log("LÜCKE", q + c[1], r);
  }
}
const alle = T.length + F.length;
console.log("Länder:", ok, "von", alle, "richtig,", n, "Antworten zu allen Ländern geprüft");
if (ok < alle) process.exit(1);
