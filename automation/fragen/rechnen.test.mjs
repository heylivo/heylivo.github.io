// Test für app/rechnen.js: node automation/fragen/rechnen.test.mjs - links Frage, rechts Anfang der Antwort (null = Livo darf nicht rechnen)
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ctx = vm.createContext({ console, LANG: "de" });
ctx.globalThis = ctx;
for (const f of ["rechnen.js"]) vm.runInContext(fs.readFileSync(path.join(HERE, "../../app", f), "utf8"), ctx, { filename: f });
const T = {
  de: [
    ["Wie viel sind 5 Meilen in Kilometer?", "5 Meilen sind etwa 8,05 Kilometer."],
    ["Wie viele Kilometer sind 26 Meilen?", "26 Meilen sind etwa 41,84 Kilometer."],
    ["180 Grad Fahrenheit in Celsius", "180 Grad Fahrenheit sind etwa 82,2 Grad Celsius."],
    ["wie viel grad celsius sind 80 fahrenheit", "80 Grad Fahrenheit sind etwa 26,7 Grad Celsius."],
    ["Wie viel Fahrenheit sind 200 Grad Celsius?", "200 Grad Celsius sind 392 Grad Fahrenheit."],
    ["minus 10 Grad Celsius in Fahrenheit", "-10 Grad Celsius sind 14 Grad Fahrenheit."],
    ["Wie viele Minuten sind 3 Stunden?", "3 Stunden sind 180 Minuten."],
    ["90 Minuten in Stunden", "90 Minuten sind 1 Stunde und 30 Minuten."],
    ["Wie viele Tage sind drei Wochen?", "3 Wochen sind 21 Tage."],
    ["2,5 kg in Gramm", "2,5 Kilo sind 2.500 Gramm."],
    ["Wie viel Liter sind 750 ml?", "750 Milliliter sind 0,75 Liter."],
    ["500 mb in gb", "500 Megabyte sind 0,5 Gigabyte."],
    ["Wie viel Gramm sind 3 Pfund?", "3 Pfund sind 1.500 Gramm."],
    ["Wie viel PS sind 100 kW?", "100 Kilowatt sind etwa 136 PS."],
    ["Wie viele Quadratmeter sind 2 Hektar", "2 Hektar sind 20.000 Quadratmeter."],
    ["Wie viele Zentimeter sind 32 Zoll?", "32 Zoll sind 81,28 Zentimeter."],
    ["100 km/h in mph", "100 km/h sind etwa 62,14 Meilen pro Stunde."],
    ["Wie viel ml sind 3 EL?", "3 Esslöffel sind 45 Milliliter."],
    ["Wie viele Minuten hat eine halbe Stunde?", "0,5 Stunden sind 30 Minuten."],
    ["Was ist 12 mal 15?", "Das ergibt 180."], ["7*8", "Das ergibt 56."], ["Wie viel ist 100 geteilt durch 3?", "Das ergibt etwa 33,33."],
    ["Rechne 12,50 plus 7,30", "Das ergibt 19,8."], ["(3+4)*2", "Das ergibt 14."], ["2 + 3 * 4", "Das ergibt 14."], ["was ist 2 hoch 10", "Das ergibt 1.024."],
    ["Wurzel aus 144", "Die Wurzel aus 144 ist 12."], ["120 Euro geteilt durch 4", "Das ergibt 30 Euro."], ["Teile 86 Euro durch 3 Personen", "Das ergibt 28,67 Euro."],
    ["Was ist 1.500 minus 299?", "Das ergibt 1.201."], ["was ist fünf mal sieben", "Das ergibt 35."], ["4 m mal 5 m", "Das ergibt 20 Quadratmeter."], ["10 x 12", "Das ergibt 120."],
    ["was ist 5 durch 0", null],
    ["20 Prozent von 80", "20 Prozent von 80 sind 16."], ["Wie viel sind 19% von 250 Euro?", "19 Prozent von 250 Euro sind 47,50 Euro."],
    ["80 Euro minus 20 Prozent", "80 Euro minus 20 Prozent sind 64 Euro. Du sparst 16 Euro."], ["30% Rabatt auf 59,90 Euro", "59,90 Euro minus 30 Prozent sind 41,93 Euro."],
    ["100 plus 19 Prozent", "100 plus 19 Prozent sind 119."], ["Wie viel Prozent sind 20 von 80?", "20 von 80 sind 25 Prozent."],
    ["Wie viel Reis für 6 Personen?", "Für 6 Personen etwa 360 bis 480 Gramm trockener Reis"], ["Wie viele Kartoffeln brauche ich für 10 Personen?", "Für 10 Personen etwa 2 bis 2,5 Kilo"],
    ["wie viel suppe für 4 leute", "Für 4 Personen etwa 1,6 bis 2 Liter Suppe"], ["300 g Mehl für 4 Personen, wie viel für 6?", "Für 6 Personen brauchst du 450 Gramm Mehl."],
    ["3 Eier für 4 Personen, wie viele für 8 Personen?", "Für 8 Personen brauchst du 6 Eier."], ["Wie viel Gramm sind 3 Esslöffel Zucker?", "3 Esslöffel Zucker sind etwa 41 Gramm."],
    ["40 Liter auf 600 km", "Das sind etwa 6,7 Liter auf 100 Kilometer."],
    // Fallen: Datum, Termine, Währung, Alltag
    ["24.12.", null], ["24.12.2026", null], ["10-12", null], ["Zahnarzt am 5.3. um 14:30", null], ["Was ist am 24.12.?", null], ["Was ist in 3 Wochen?", null], ["Wie viele Tage bis Weihnachten?", null],
    ["Wie viele Stunden habe ich in 3 Tagen frei?", null], ["50 Euro in Dollar", null], ["Wie viel sind 20 Pfund in Euro?", null], ["14 Tage nach dem 3. Mai", null], ["Wie lange dauern 2 kg Kartoffeln?", null],
    ["Wie wird das Wetter in 3 Tagen?", null], ["Habe ich um 5 Uhr Zeit?", null], ["Wie viel Gramm hat ein Pfund?", null], ["Was steht in 2 Wochen an?", null], ["Wie oft muss ich in 3 Monaten zum Zahnarzt?", null], ["Wie viele Tage hat der Februar 2027?", null],
    ["zwölf und drei", null], ["112", null], ["Livo", null], ["", null], ["Wie viele Wochen sind es bis zum 3. Mai?", null], ["Was ist 3 Monate vor dem 31. Dezember?", null], ["Miete 850 Euro am 1.", null], ["Treffen mit Anna und 2 Kindern", null]
  ]
};
let bad = 0, n = 0;
for (const [l, list] of Object.entries(T)) { ctx.LANG = l; for (const [q, want] of list) { n++; const r = ctx.livoRechnen(q); if (want === null ? r !== null : !r || !r.startsWith(want)) { bad++; console.log(`FALSCH ${l} "${q}" -> ${r}  | erwartet: ${want}`); } } }
ctx.LANG = "de";
for (const [q, rx] of [["Wirf eine Münze", /^(Kopf|Zahl)!$/], ["Würfle", /^Du hast eine [1-6] gewürfelt\.$/], ["Nenne eine Zahl zwischen 1 und 10", /^Ich nehme die (\d|10)\.$/]]) { n++; const r = ctx.livoRechnen(q); if (!r || !rx.test(r)) { bad++; console.log(`FALSCH "${q}" -> ${r}`); } }
for (const [q, w] of [["Wie viel Gramm hat ein Pfund?", "1 Pfund ist 500 Gramm."], ["Wie viele Meter hat ein Kilometer?", "1 Kilometer ist 1.000 Meter."]]) { n++; const r = ctx.livoRechnen(q, true); if (r !== w) { bad++; console.log(`FALSCH "${q}" -> ${r}`); } }
for (const [a, b, w] of [["5 Meilen in Kilometer", "Und in Meter?", "5 Meilen sind etwa 8.047 Meter."], ["12 mal 15", "Mal 3", "Das ergibt 540."], ["20 Prozent von 80", "Und 30 Prozent?", "30 Prozent von 80 sind 24."],
  ["Wie viel Reis für 6 Personen?", "Und für 8 Personen?", "Für 8 Personen etwa 480 bis 640 Gramm"], ["12 mal 15", "Und morgen?", null]]) { n++; ctx.livoRechnen(a); ctx.livoLast = { kind: "calc", at: Date.now() }; const r = ctx.livoRechnen(b); ctx.livoLast = null; if (w ? !r || !r.startsWith(w) : r) { bad++; console.log(`FALSCH "${a}" + "${b}" -> ${r}`); } }
console.log(`Rechnen: ${n - bad} von ${n} richtig`);
process.exitCode = bad ? 1 : 0;
