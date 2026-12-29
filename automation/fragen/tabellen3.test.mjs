// Tabellen 3 (Tiere: Gewicht, Tempo, Tragzeit; Lebensmittel; Schmelzpunkte): node automation/fragen/tabellen3.test.mjs [alle = Überschneidungen mit dem Katalog zeigen]
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url)), app = (f) => fs.readFileSync(path.join(HERE, "../../app/" + f), "utf8");
// Gewicht | Tempo | Trag- oder Brutzeit | Kalorien | Eiweiß | Zucker | Schmelzpunkt | Siedepunkt | Dichte
const T = {
  de: "Wie viel wiegt {n}?|Wie schnell ist {n}?|Wie lange ist {n} schwanger?~Wie lange brütet {n}?|Wie viele Kalorien hat {n}?|Wie viel Eiweiß hat {n}?|Wie viel Zucker ist in {n}?|Bei wie viel Grad schmilzt {n}?|Welchen Siedepunkt hat {n}?|Welche Dichte hat {n}?",
  en: "How much does {n} weigh?|How fast is {n}?|How long is {n} pregnant?~How long does {n} sit on its eggs?|How many calories are in {n}?|How much protein is in {n}?|How much sugar is in {n}?|At what temperature does {n} melt?|What is the boiling point of {n}?|What is the density of {n}?",
  el: "Πόσο ζυγίζει {n};|Πόσο γρήγορα τρέχει {n};|Πόσο κρατάει η εγκυμοσύνη {n};~Πόσο καιρό κλωσάει {n};|Πόσες θερμίδες έχει {n};|Πόση πρωτεΐνη έχει {n};|Πόση ζάχαρη έχει {n};|Σε ποια θερμοκρασία λιώνει {n};|Σε πόσους βαθμούς βράζει {n};|Ποια είναι η πυκνότητα {n};",
  es: "¿Cuánto pesa {n}?|¿Qué velocidad alcanza {n}?|¿Cuánto dura la gestación de {n}?~¿Cuánto tiempo incuba {n}?|¿Cuántas calorías tiene {n}?|¿Cuánta proteína tiene {n}?|¿Cuánto azúcar tiene {n}?|¿A qué temperatura se funde {n}?|¿Cuál es el punto de ebullición de {n}?|¿Cuál es la densidad de {n}?",
  fr: "Combien pèse {n} ?|À quelle vitesse court {n} ?|Combien de temps dure la gestation de {n} ?~Combien de temps couve {n} ?|Combien de calories dans {n} ?|Combien de protéines dans {n} ?|Combien de sucre dans {n} ?|À quelle température fond {n} ?|Quel est le point d'ébullition de {n} ?|Quelle est la densité de {n} ?",
  it: "Quanto pesa {n}?|A che velocità corre {n}?|Quanto dura la gravidanza di {n}?~Per quanto tempo cova {n}?|Quante calorie ha {n}?|Quante proteine ha {n}?|Quanto zucchero c'è in {n}?|A quanti gradi fonde {n}?|Qual è il punto di ebollizione di {n}?|Qual è la densità di {n}?",
  nl: "Hoeveel weegt {n}?|Hoe snel is {n}?|Hoe lang is {n} zwanger?~Hoe lang broedt {n}?|Hoeveel calorieën zitten er in {n}?|Hoeveel eiwit zit er in {n}?|Hoeveel suiker zit er in {n}?|Bij hoeveel graden smelt {n}?|Wat is het kookpunt van {n}?|Wat is de dichtheid van {n}?",
  pl: "Ile waży {n}?|Jak szybko biega {n}?|Ile trwa ciąża {n}?~Jak długo wysiaduje jaja {n}?|Ile kalorii ma {n}?|Ile białka ma {n}?|Ile cukru ma {n}?|W jakiej temperaturze topi się {n}?|Jaka jest temperatura wrzenia {n}?|Jaka jest gęstość {n}?",
  pt: "Quanto pesa {n}?|A que velocidade corre {n}?|Quanto dura a gestação de {n}?~Quanto tempo choca {n}?|Quantas calorias tem {n}?|Quanta proteína tem {n}?|Quanto açúcar tem {n}?|A que temperatura derrete {n}?|Qual é o ponto de ebulição de {n}?|Qual é a densidade de {n}?",
  tr: "{n} kaç kilo?|{n} ne kadar hızlı koşar?|{n} ne kadar hamile kalır?~{n} ne kadar kuluçkada kalır?|{n} kaç kalori?|{n} ne kadar protein içerir?|{n} şekeri ne kadar?|{n} kaç derecede erir?|{n} kaç derecede kaynar?|{n} yoğunluğu ne kadar?"
};
const Z = {
  de: "Wie schwer wird ein Elefant?=6 Tonnen|Wie viel wiegt ein ausgewachsenes Nashorn?=2,5 Tonnen|Wie viele Kalorien hat eine Avocado?=160|Wie viel Koffein hat ein Espresso?=80 mg|Wie viel Koffein ist in einer Dose Cola?=35 mg|Wie hoch ist der Schmelzpunkt von Gold?=1.064|Wie viel wiegt ein Auto?|Wie schnell ist das Licht?|Wie viele Kalorien verbrennt man beim Joggen?|Wie schnell wächst Bambus?|Wann kocht Wasser?|Wie viel wiegt ein Liter Milch?|Wie schwer ist eine Wolke?|Wie schnell ist der Schall?|Wie viel wiegt ein Hühnerei?|Katze und Schwangerschaft|Wie schnell ist ein Löwe?=80|Und ein Tiger?=60|Und morgen?|Wie viele Kalorien hat Reis?=130|Und Nudeln?=155|Und mein Auto?|Wie viele Kalorien haben gekochte Eier mit Speck?",
  en: "How heavy is a rhino?=2.5 tonnes|How fast can a cheetah run?=93|How many calories in an avocado?=160|How much caffeine is in an espresso?=80 mg|What is the melting point of gold?=1,064|How much does a car weigh?|How fast is light?|How many calories do I burn running?",
  el: "Πόσα κιλά είναι ένας ελέφαντας;=τόνους|Πόσες θερμίδες έχουν οι πατάτες;=75|Πόση καφεΐνη έχει ο εσπρέσο;=80 mg|Ποιο είναι το σημείο τήξης του χρυσού;=1.064|Πόσο ζυγίζει ένα αυτοκίνητο;",
  es: "¿Cuánto pesa un elefante?=toneladas|¿Cuántas calorías tiene el aguacate?=160|¿Cuánta cafeína tiene un expreso?=80 mg|¿Cuánto pesa un coche?",
  fr: "Combien pèse un éléphant ?=tonnes|Combien de calories dans un avocat ?=160|Combien de caféine dans un expresso ?=80 mg|Quel est le point de fusion de l'or ?=064|Combien pèse une voiture ?",
  it: "Quanto pesa un elefante?=tonnellate|Quante calorie ha l'avocado?=160|Quanta caffeina c'è in un espresso?=80 mg|Quanto pesa un'auto?",
  nl: "Hoe zwaar is een olifant?=ton|Hoeveel calorieën heeft een avocado?=160|Hoeveel cafeïne zit er in een espresso?=80 mg|Hoeveel weegt een auto?",
  pl: "Ile waży słoń?=ton|Jak długo trwa ciąża słonia?=22|Ile kalorii ma awokado?=160|Ile kofeiny ma espresso?=80 mg|Ile waży samochód?",
  pt: "Quanto pesa um elefante?=toneladas|Quantas calorias tem um abacate?=160|Quanta cafeína tem um expresso?=80 mg|Quanto pesa um carro?",
  tr: "Fil kaç kilo?=ton|Filin ağırlığı ne kadar?=ton|Bir avokado kaç kalori?=160|Espressoda ne kadar kafein var?=80 mg|Araba kaç kilo?"
};
let bad = 0, n = 0;
for (const l in T) {
  const ctx = vm.createContext({ console, LANG: l, Intl }); ctx.globalThis = ctx; for (const f of ["dinge.js", "dinge7.js", "tabellen2.js", "tabellen3.js"]) vm.runInContext(app(f), ctx);
  const D = ctx.livoTabellen3._, no = (q, r, w) => { bad++; if (bad < 60) console.log("FALSCH", l, q, "=>", r, w ? "statt " + w : ""); }, t = T[l].split("|");
  const ask = (muster, name, show, val) => { if (/^(?:und|and) /i.test(name)) return; if (l === "es" && name === "llama" || l === "nl" && name === "bij") return; n++; const q = muster.replace("{n}", name), r = ctx.livoTabellen3(q); if (!r || !r.includes(show) || /undefined|\{|NaN/.test(r)) no(q, r, show + " " + val); };
  D.ask("x");
  for (const a of D.zoo()) for (let j = 1; j < 4; j++) if (a.c[j]) for (const x of new Set(a.n)) { const g = t[j - 1].split("~"), v = a.c[j], sitzt = /b$/.test(v); ask(j === 3 && sitzt ? g[1] : g[0], x, j === 3 && !/\{A\}/.test(sitzt ? D.X[l].B : D.X[l].G) ? a.many : a.full, v); }
  const FKB = { de: "Wie viel Fett hat {n}?|Wie viele Kohlenhydrate hat {n}?|Wie viele Ballaststoffe hat {n}?", en: "How much fat is in {n}?|How many carbs are in {n}?|How much fibre is in {n}?", el: "Πόσα λιπαρά έχει {n};|Πόσους υδατάνθρακες έχει {n};|Πόσες φυτικές ίνες έχει {n};", es: "¿Cuánta grasa tiene {n}?|¿Cuántos hidratos de carbono tiene {n}?|¿Cuánta fibra tiene {n}?", fr: "Combien de lipides dans {n} ?|Combien de glucides dans {n} ?|Combien de fibres dans {n} ?", it: "Quanti grassi ha {n}?|Quanti carboidrati ha {n}?|Quante fibre ha {n}?", nl: "Hoeveel vet zit er in {n}?|Hoeveel koolhydraten zitten er in {n}?|Hoeveel vezels zitten er in {n}?", pl: "Ile tłuszczu ma {n}?|Ile węglowodanów ma {n}?|Ile błonnika ma {n}?", pt: "Quanta gordura tem {n}?|Quantos hidratos de carbono tem {n}?|Quanta fibra tem {n}?", tr: "{n} ne kadar yağ içerir?|{n} ne kadar karbonhidrat içerir?|{n} ne kadar lif içerir?" }[l].split("|");
  for (const f of D.food()) for (const x of f.n) for (let i = 3; i < 6; i++) ask(FKB[i - 3], x, f.show, f.c[i]);
  for (const f of D.food()) for (const x of f.n) for (let i = 0; i < 3; i++) if (f.c[i] !== "") ask(t[3 + i], x, f.show, f.c[i]);
  for (const f of D.mat()) for (const x of f.n) for (let i = 0; i < 3; i++) if (f.c[i]) ask(t[6 + i], x, f.show, f.c[i]);
  for (const x of Z[l].split("|")) { n++; const i = x.lastIndexOf("="), q = i < 0 ? x : x.slice(0, i), w = i < 0 ? "" : x.slice(i + 1), r = ctx.livoTabellen3(q); if (w ? !r || !r.replace(/ | /g, " ").includes(w) : r) no(q, r, w); }
  if (process.argv[2]) { const dir = path.join(HERE, l); for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".txt"))) { let q = "", all = [], num = "";
    for (const z of fs.readFileSync(path.join(dir, f), "utf8").split("\n")) { const m = /^(\d+) (.+)/.exec(z); if (m) { num = m[1]; all = [m[2]]; } else if (z.startsWith("~ ")) all.push(...z.slice(2).split(" | ")); else if (z.startsWith("= ")) { for (const x of all) { const r = D.ask(x); if (r) { console.log(l, num, x, "=>", r, " || ", z.slice(2, 110)); break; } } all = []; } } } }
}
console.log(`Tabellen 3: ${n - bad}/${n} richtig`); if (bad) process.exit(1);
