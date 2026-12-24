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
  ],
  en: [
    ["How many kilometres is 5 miles?", "5 miles is about 8.05 kilometres."], ["5 miles in km", "5 miles is about 8.05 kilometres."], ["convert 180 fahrenheit to celsius", "180 degrees Fahrenheit is about 82.2 degrees Celsius."], ["What is 200 degrees Celsius in Fahrenheit?", "200 degrees Celsius is 392 degrees Fahrenheit."],
    ["How many minutes are 3 hours?", "3 hours is 180 minutes."], ["90 minutes in hours", "90 minutes is 1 hour and 30 minutes."], ["2.5 kg in grams", "2.5 kilos is 2,500 grams."], ["how many ml are in 3 tablespoons", "3 tablespoons is 45 millilitres."], ["6 feet in cm", "6 feet is about 182.9 centimetres."], ["100 km/h in mph", "100 km/h is about 62.14 mph."],
    ["How many pounds is 70 kg?", "70 kilos is about 154.3 pounds."], ["how many minutes are in half an hour", "0.5 hours is 30 minutes."], ["How many grams are 8 ounces?", "8 ounces is about 226.8 grams."],
    ["What's 12 times 15?", "That makes 180."], ["What is 100 divided by 3?", "That makes about 33.33."], ["1,500 minus 299", "That makes 1,201."], ["how much is five times seven", "That makes 35."], ["square root of 144", "The square root of 144 is 12."], ["What is 2 to the power of 10?", "That makes 1,024."], ["split 86 euros between 3 people", "That makes 28.67 euros."], ["$120 divided by 4", "That makes $30."], ["4 m by 5 m", "That makes 20 square metres."],
    ["20 percent of 80", "20 percent of 80 is 16."], ["What is 19% of 250 euros?", "19 percent of 250 euros is 47.50 euros."], ["20% off 80 euros", "80 euros minus 20 percent is 64 euros. You save 16 euros."], ["£80 minus 20%", "£80 minus 20 percent is £64. You save £16."], ["What percentage is 20 of 80?", "20 is 25 percent of 80."],
    ["How much rice for 6 people?", "For 6 people about 360 to 480 grams of dry rice"], ["how many potatoes do I need for 10 people", "For 10 people about 2 to 2.5 kilos of potatoes"], ["300 g flour for 4 people, how much for 6?", "For 6 people you need 450 grams flour."], ["3 eggs for 4 people, how many for 8 people?", "For 8 people you need 6 eggs."], ["How many grams are 3 tablespoons of sugar?", "3 tablespoons of sugar is about 41 grams."], ["40 litres over 600 km", "That's about 6.7 litres per 100 kilometres."],
    ["24/12", null], ["12/24/2026", null], ["10-12", null], ["Dentist on 5 March at 2:30 pm", null], ["What is in 3 weeks?", null], ["How many days until Christmas?", null], ["50 euros in dollars", null], ["How much is 20 pounds in euros?", null], ["14 days after 3 May", null], ["What's the weather in 3 days?", null], ["Am I free at 5?", null], ["What's on in 2 weeks?", null], ["112", null], ["rent 850 euros on the 1st", null], ["Meeting with Anna and 2 children", null], ["What is 3 months before 31 December?", null], ["what is 5 divided by 0", null], ["how old is my son in 3 years", null]
  ],
  el: [
    ["Πόσα χιλιόμετρα είναι 5 μίλια;", "5 μίλια είναι περίπου 8,05 χιλιόμετρα."], ["5 μίλια σε χιλιόμετρα", "5 μίλια είναι περίπου 8,05 χιλιόμετρα."], ["Πόσοι βαθμοί Κελσίου είναι 180 Φαρενάιτ;", "180 βαθμοί Φαρενάιτ είναι περίπου 82,2 βαθμοί Κελσίου."], ["Πόσα λεπτά έχουν 3 ώρες;", "3 ώρες είναι 180 λεπτά."], ["90 λεπτά σε ώρες", "90 λεπτά είναι 1 ώρα και 30 λεπτά."], ["2,5 κιλά σε γραμμάρια", "2,5 κιλά είναι 2.500 γραμμάρια."], ["Πόσα ml είναι 3 κουταλιές της σούπας;", "3 κουταλιές της σούπας είναι 45 ml."],
    ["Πόσο κάνει 12 επί 15;", "Κάνει 180."], ["πόσο είναι 100 διά 3", "Κάνει περίπου 33,33."], ["5 φορές το 7", "Κάνει 35."], ["Πόσο κάνει 1.500 μείον 299;", "Κάνει 1.201."], ["τετραγωνική ρίζα του 144", "Η ρίζα του 144 είναι 12."], ["120 ευρώ διά 4", "Κάνει 30 ευρώ."],
    ["20% του 80", "Το 20 τοις εκατό του 80 είναι 16."], ["Πόσο είναι το 19 τοις εκατό των 250 ευρώ;", "Το 19 τοις εκατό του 250 ευρώ είναι 47,50 ευρώ."], ["20% έκπτωση στα 80 ευρώ", "80 ευρώ μείον 20 τοις εκατό είναι 64 ευρώ. Κερδίζεις 16 ευρώ."], ["80 ευρώ μείον 20%", "80 ευρώ μείον 20 τοις εκατό είναι 64 ευρώ."], ["Τι ποσοστό είναι το 20 του 80;", "Το 20 είναι το 25 τοις εκατό του 80."],
    ["Πόσο ρύζι για 6 άτομα;", "Για 6 άτομα περίπου 360 με 480 γραμμάρια ξερό ρύζι"], ["Πόσες πατάτες χρειάζομαι για 10 άτομα;", "Για 10 άτομα περίπου 2 με 2,5 κιλά πατάτες"], ["300 γραμμάρια αλεύρι για 4 άτομα, πόσο για 6;", "Για 6 άτομα χρειάζεσαι 450 γραμμάρια αλεύρι."], ["Πόσα γραμμάρια είναι 3 κουταλιές ζάχαρη;", "3 κουταλιές της σούπας ζάχαρη είναι περίπου 41 γραμμάρια."],
    ["24/12/2026", null], ["Οδοντίατρος στις 5/3 στις 14:30", null], ["Τι έχω σε 3 εβδομάδες;", null], ["Πόσες μέρες μέχρι τα Χριστούγεννα;", null], ["50 ευρώ σε δολάρια", null], ["Τι καιρό θα κάνει σε 3 μέρες;", null], ["Έχω χρόνο στις 5;", null], ["112", null], ["Ενοίκιο 850 ευρώ την 1η", null], ["Ραντεβού με την Άννα και 2 παιδιά", null], ["14 μέρες μετά τις 3 Μαΐου", null]
  ],
  es: [
    ["¿Cuántos kilómetros son 5 millas?", "5 millas son aproximadamente 8,05 kilómetros."], ["5 millas en kilómetros", "5 millas son aproximadamente 8,05 kilómetros."], ["¿Cuántos minutos son 3 horas?", "3 horas son 180 minutos."], ["90 minutos en horas", "90 minutos son 1 hora y 30 minutos."], ["2,5 kilos en gramos", "2,5 kilos son 2500 gramos."], ["¿Cuántos ml son 3 cucharadas?", "3 cucharadas son 45 mililitros."], ["¿Cuánto es 12 por 15?", "Da 180."], ["¿Cuánto es 100 entre 3?", "Da aproximadamente 33,33."], ["5 veces 7", "Da 35."], ["¿Cuánto es 1.500 menos 299?", "Da 1201."], ["raíz cuadrada de 144", "La raíz cuadrada de 144 es 12."], ["120 euros entre 4", "Da 30 euros."], ["20% de 80", "El 20 por ciento de 80 es 16."], ["¿Cuánto es el 19 por ciento de 250 euros?", "El 19 por ciento de 250 euros es 47,50 euros."], ["20% de descuento en 80 euros", "80 euros menos el 20 por ciento son 64 euros. Ahorras 16 euros."], ["80 euros menos 20%", "80 euros menos el 20 por ciento son 64 euros."], ["¿Qué porcentaje es 20 de 80?", "20 es el 25 por ciento de 80."], ["¿Cuánto arroz para 6 personas?", "Para 6 personas, unos 360 a 480 gramos de arroz seco"], ["¿Cuántas patatas necesito para 10 personas?", "Para 10 personas, unos 2 a 2,5 kilos de patatas"], ["300 gramos de harina para 4 personas, ¿cuánto para 6?", "Para 6 personas necesitas 450 gramos"], ["¿Cuántos gramos son 3 cucharadas de azúcar?", "3 cucharadas de azúcar son unos 41 gramos."], ["24/12/2026", null], ["Dentista el 5/3 a las 14:30", null], ["¿Qué tengo en 3 semanas?", null], ["¿Cuántos días faltan para Navidad?", null], ["50 euros en dólares", null], ["¿Qué tiempo hará en 3 días?", null], ["¿Tengo tiempo a las 5?", null], ["112", null], ["Alquiler 850 euros el día 1", null], ["Cita con Ana y 2 niños", null], ["14 días después del 3 de mayo", null]
  ],
  fr: [
    ["Combien de kilomètres font 5 miles ?", "5 miles font environ 8,05 kilomètres."], ["5 miles en kilomètres", "5 miles font environ 8,05 kilomètres."], ["Combien de minutes font 3 heures ?", "3 heures font 180 minutes."], ["90 minutes en heures", "90 minutes font 1 heure et 30 minutes."], ["2,5 kilos en grammes", "2,5 kilos font 2 500 grammes."], ["Combien de ml font 3 cuillères à soupe ?", "3 cuillères à soupe font 45 millilitres."], ["Combien font 12 fois 15 ?", "Cela fait 180."], ["Combien font 100 divisé par 3 ?", "Cela fait environ 33,33."], ["5 fois 7", "Cela fait 35."], ["Combien font 1500 moins 299 ?", "Cela fait 1 201."], ["racine carrée de 144", "La racine carrée de 144 est 12."], ["120 euros divisé par 4", "Cela fait 30 euros."], ["20 % de 80", "20 pour cent de 80 font 16."], ["Combien font 19 pour cent de 250 euros ?", "19 pour cent de 250 euros font 47,50 euros."], ["20 % de réduction sur 80 euros", "80 euros moins 20 pour cent font 64 euros. Vous économisez 16 euros."], ["80 euros moins 20 %", "80 euros moins 20 pour cent font 64 euros."], ["Quel pourcentage représente 20 sur 80 ?", "20 représente 25 pour cent de 80."], ["Combien de riz pour 6 personnes ?", "Pour 6 personnes, environ 360 à 480 grammes de riz sec"], ["Combien de pommes de terre faut-il pour 10 personnes ?", "Pour 10 personnes, environ 2 à 2,5 kilos de pommes de terre"], ["300 grammes de farine pour 4 personnes, combien pour 6 ?", "Pour 6 personnes, il vous faut 450 grammes"], ["Combien de grammes font 3 cuillères à soupe de sucre ?", "3 cuillères à soupe de sucre font environ 41 grammes."], ["24/12/2026", null], ["Dentiste le 5/3 à 14h30", null], ["Qu’est-ce que j’ai dans 3 semaines ?", null], ["Combien de jours jusqu’à Noël ?", null], ["50 euros en dollars", null], ["Quel temps fera-t-il dans 3 jours ?", null], ["Ai-je le temps à 5 heures ?", null], ["112", null], ["Loyer 850 euros le 1er", null], ["Rendez-vous avec Ana et 2 enfants", null], ["14 jours après le 3 mai", null]
  ]
};
let bad = 0, n = 0;
for (const [l, list] of Object.entries(T)) { ctx.LANG = l; for (const [q, want] of list) { n++; const r = ctx.livoRechnen(q); if (want === null ? r !== null : !r || !r.startsWith(want)) { bad++; console.log(`FALSCH ${l} "${q}" -> ${r}  | erwartet: ${want}`); } } }
ctx.LANG = "de";
for (const [q, rx] of [["Wirf eine Münze", /^(Kopf|Zahl)!$/], ["Würfle", /^Du hast eine [1-6] gewürfelt\.$/], ["Nenne eine Zahl zwischen 1 und 10", /^Ich nehme die (\d|10)\.$/]]) { n++; const r = ctx.livoRechnen(q); if (!r || !rx.test(r)) { bad++; console.log(`FALSCH "${q}" -> ${r}`); } }
for (const [q, w] of [["Wie viel Gramm hat ein Pfund?", "1 Pfund ist 500 Gramm."], ["Wie viele Meter hat ein Kilometer?", "1 Kilometer ist 1.000 Meter."]]) { n++; const r = ctx.livoRechnen(q, true); if (r !== w) { bad++; console.log(`FALSCH "${q}" -> ${r}`); } }
for (const [a, b, w] of [["5 Meilen in Kilometer", "Und in Meter?", "5 Meilen sind etwa 8.047 Meter."], ["12 mal 15", "Mal 3", "Das ergibt 540."], ["20 Prozent von 80", "Und 30 Prozent?", "30 Prozent von 80 sind 24."],
  ["Wie viel Reis für 6 Personen?", "Und für 8 Personen?", "Für 8 Personen etwa 480 bis 640 Gramm"], ["12 mal 15", "Und morgen?", null]]) { n++; ctx.livoRechnen(a); ctx.livoLast = { kind: "calc", at: Date.now() }; const r = ctx.livoRechnen(b); ctx.livoLast = null; if (w ? !r || !r.startsWith(w) : r) { bad++; console.log(`FALSCH "${a}" + "${b}" -> ${r}`); } }
ctx.LANG = "en"; ctx.livoLast = null;
for (const [q, rx] of [["Flip a coin", /^(Heads|Tails)!$/], ["Roll a dice", /^You rolled a [1-6]\.$/], ["Pick a number between 1 and 10", /^I'll take (\d|10)\.$/]]) { n++; const r = ctx.livoRechnen(q); if (!r || !rx.test(r)) { bad++; console.log("FALSCH", q, r); } }
for (const [a, b, w] of [["5 miles in km", "And in metres?", "5 miles is about 8,047 metres."], ["12 times 15", "Times 3", "That makes 540."], ["20 percent of 80", "And 30 percent?", "30 percent of 80 is 24."], ["How much rice for 6 people?", "And for 8 people?", "For 8 people about 480 to 640 grams"], ["$120 divided by 4", "times 2", "That makes $60."]]) { n++; ctx.livoRechnen(a); ctx.livoLast = { kind: "calc", at: Date.now() }; const r = ctx.livoRechnen(b); ctx.livoLast = null; if (!r || !r.startsWith(w)) { bad++; console.log("FALSCH", a, "->", b, "->", r); } }
console.log(`Rechnen: ${n - bad} von ${n} richtig`);
process.exitCode = bad ? 1 : 0;
