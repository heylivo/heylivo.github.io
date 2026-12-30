// Test für app/zahlwort.js: node automation/fragen/zahlwort.test.mjs - [Sprache, Satz, erwartet]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url));
(0, eval)(fs.readFileSync(path.join(HERE, "../../app/zahlwort.js"), "utf8"));
const T = [
  ["de", "Wie viel sind zehn Prozent von achtzig?", "Wie viel sind 10 Prozent von 80?"], ["de", "Wurzel aus einundachtzig", "Wurzel aus 81"], ["de", "dreihundertfünfundzwanzig plus zwölf", "325 plus 12"], ["de", "zweitausend minus fünfhundert", "2000 minus 500"],
  ["de", "Gib acht auf dich", "Gib acht auf dich"], ["de", "Ich habe drei Katzen", "Ich habe drei Katzen"], ["de", "Was ist die Hälfte von neunzig", "Was ist die Hälfte von 90"],
  ["en", "a hundred divided by four", "100 divided by 4"], ["en", "ten percent of eighty-five", "10 percent of 85"], ["en", "two hundred and fifty minus thirty", "250 minus 30"], ["en", "I have two cats", "I have two cats"],
  ["el", "το δέκα τοις εκατό του ογδόντα", "το 10 τοις εκατό του 80"], ["el", "διακόσια πενήντα πέντε συν οκτώ", "255 συν 8"], ["el", "δεκαέξι δια δύο", "16 δια 2"],
  ["es", "el diez por ciento de ochenta y cinco", "el 10 por ciento de 85"], ["es", "veintitrés más doscientos cuarenta", "23 más 240"], ["es", "cinco por siete", "5 por 7"],
  ["fr", "dix pour cent de quatre-vingt-dix-sept", "10 pour cent de 97"], ["fr", "soixante et onze plus quatre-vingts", "71 plus 80"], ["fr", "deux cents divisé par huit", "200 divisé par 8"],
  ["it", "cinque per sette", "5 per 7"], ["it", "il dieci per cento di ottantotto", "il 10 per cento di 88"], ["it", "ventuno più duecentotrenta", "21 più 230"], ["it", "sei bravo", "sei bravo"],
  ["nl", "tien procent van drieëntachtig", "10 procent van 83"], ["nl", "tweehonderdvijftig min twintig", "250 min 20"],
  ["pl", "dziesięć procent z osiemdziesięciu", "10 procent z 80"], ["pl", "dwieście trzydzieści pięć plus sześć", "235 plus 6"],
  ["pt", "dez por cento de oitenta e dois", "10 por cento de 82"], ["pt", "duzentos e cinquenta menos quarenta e um", "250 menos 41"],
  ["tr", "seksenin yüzde onu kaç", "80'in yüzde 10'in kaç"], ["tr", "yüz yirmi beş artı on üç", "125 artı 13"], ["tr", "bu onu ilgilendirmez", "bu onu ilgilendirmez"], ["tr", "doksanın yarısı kaç", "90'in yarısı kaç"]
];
let bad = 0;
for (const [l, q, want] of T) { const r = globalThis.livoZahlwort(q, l); if (r !== want) { bad++; console.log("FALSCH " + l + " | " + q + " | " + r + " | erwartet: " + want); } }
console.log(T.length - bad + "/" + T.length + " Zahlwörter richtig");
if (bad) process.exit(1);
