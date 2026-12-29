// Test für app/logik.js: node automation/fragen/logik.test.mjs - links Frage, rechts Anfang der Antwort (null = darf nicht antworten)
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url)), ctx = vm.createContext({ console, LANG: "de" });
ctx.globalThis = ctx;
vm.runInContext(fs.readFileSync(path.join(HERE, "../../app/logik.js"), "utf8"), ctx);
const J = new Date().getFullYear();
const T = {
  de: [["Ich habe 3 Pizzen mit je 8 Stücken, wie viele Stücke sind das?", "Es sind 24 Stücke, denn"], ["Ein Zug fährt 100 km pro Stunde, wie weit kommt er in 3 Stunden?", "300 Kilometer"], ["Was ist die Hälfte von 50?", "Die Hälfte von 50 ist 25."], ["Was ist das Doppelte von 35?", "Das Doppelte von 35 ist 70."], ["Ist 7 eine gerade Zahl?", "Nein, 7 ist eine ungerade Zahl."], ["Ist 8 gerade?", "Ja, 8 ist"], ["Ist 13 eine Primzahl?", "Ja, 13"], ["Ist 91 eine Primzahl?", "Nein, 91 kann man zum Beispiel durch 7"], ["Was ist größer, 5 oder 8?", "8 ist größer als 5."], ["Was ist kleiner, 5 oder 8?", "5 ist kleiner als 8."],
    ["Ich bin 1980 geboren, wie alt bin ich?", `Du bist ${J - 1980},`], ["Wie alt ist jemand, der 1955 geboren ist?", `${J - 1955} Jahre,`], ["Wie lange ist es von 8 Uhr bis 16 Uhr 30?", "Von 8 bis 16:30 Uhr sind es 8 Stunden und 30 Minuten."], ["Wie viele Stunden sind es von 22 Uhr bis 6 Uhr?", "Von 22 bis 6 Uhr sind es 8 Stunden."],
    ["Wenn ich um 22 Uhr schlafen gehe und 8 Stunden schlafe, wann wache ich auf?", "Um 6 Uhr."], ["Wie spät ist es 3 Stunden nach 14 Uhr?", "Um 17 Uhr."], ["Ein Pullover kostet 50 Euro und ist 20 Prozent reduziert, was kostet er?", "Mit 20 Prozent Rabatt sind es noch 40 Euro."], ["Wie viel sind 80 Euro minus 25 Prozent?", "Mit 25 Prozent Rabatt sind es noch 60 Euro."], ["Wie viel sind 30 Prozent Rabatt auf 120 Euro?", "Mit 30 Prozent Rabatt sind es noch 84 Euro."],
    ["Wie viel sind 15 Prozent Trinkgeld von 40 Euro?", "15 Prozent von 40 Euro sind 6 Euro."], ["Wie viel kostet es, wenn 1 Liter 1,80 Euro kostet und ich 40 Liter tanke?", "Das kostet 72 Euro"], ["Wie viele Ecken hat ein Würfel?", "Ein Würfel hat 8 Ecken."], ["Wie viele Ecken hat ein Dreieck?", "Ein Dreieck hat 3 Ecken."], ["Wie viele Seiten hat ein Würfel?", "Ein Würfel hat 6 Seiten."], ["Wie viele Ecken hat ein Kreis?", "Ein Kreis hat keine Ecken."],
    ["Wann ist mein Termin um 8 Uhr?", null], ["Ich habe um 10 Uhr Zahnarzt", null], ["Wie alt ist meine Mutter?", null], ["20 Prozent von 80", null], ["Der Vertrag kostet 20 Euro im Monat", null]],
  en: [["I have 3 pizzas with 8 slices each, how many slices are there?", "It's 24 slices, because"], ["A train goes 100 miles per hour, how far does it go in 3 hours?", "300, because"], ["What is half of 50?", "Half of 50 is 25."], ["Is 7 an even number?", "No, 7 is an odd number."], ["Is 13 a prime number?", "Yes, 13"], ["Which is bigger, 5 or 8?", "8 is bigger than 5."], ["I was born in 1980, how old am I?", `You are ${J - 1980} `], ["How many hours are there between 8 am and 4:30 pm?", "From 8 a.m. to 4:30 p.m. it's 8 hours and 30 minutes."], ["What is 20 percent off 50 euros?", "With 20 percent off it's 40."], ["How many corners does a cube have?", "A cube has 8 corners."]],
  el: [["Ποιο είναι το μισό του 50;", "Το μισό του 50 είναι 25."], ["Είναι το 7 μονός αριθμός;", "Ναι. Το 7"], ["Ποιο είναι μεγαλύτερο, το 5 ή το 8;", "Το 8 είναι μεγαλύτερο"], ["Γεννήθηκα το 1980, πόσο χρονών είμαι;", `Είσαι ${J - 1980},`]]
};
let bad = 0, n = 0;
for (const l in T) { ctx.LANG = l; for (const [q, w] of T[l]) { n++; const r = ctx.livoLogik(q); if (w === null ? r !== null : !r || !r.startsWith(w)) { bad++; console.log(`FALSCH ${l} "${q}" -> ${r} | erwartet: ${w}`); } } }
console.log(`Denkaufgaben: ${n - bad} von ${n} richtig`);
process.exitCode = bad ? 1 : 0;
