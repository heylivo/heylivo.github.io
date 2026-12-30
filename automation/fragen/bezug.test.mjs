// Test für app/bezug.js: node automation/fragen/bezug.test.mjs - [Sprache, letzte Frage, neue Frage, erwartet] ("" = bleibt, wie sie ist)
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url));
(0, eval)(fs.readFileSync(path.join(HERE, "../../app/bezug.js"), "utf8"));
const T = [
  ["de", "wer war mozart", "wie viel darf man im minijob verdienen", ""], ["de", "wer war mozart", "wie viel darf ich beim bürgergeld dazuverdienen", ""], ["de", "wie weit ist die sonne weg", "warum wird es nachts dunkel", ""], ["en", "who was mozart", "why does it get dark at night", ""],
  ["de", "wer war mozart", "wie hoch ist der eiffelturm", ""], ["de", "wer war mozart", "wie weit ist der mond weg", ""], ["de", "wer war mozart", "wo wohnt die königin", ""], ["en", "who was mozart", "how far is the moon", ""], ["es", "quién fue mozart", "dónde está la torre eiffel", ""], ["fr", "qui était mozart", "où est la tour eiffel", ""], ["it", "chi era mozart", "dov'è la torre eiffel", ""], ["pl", "kim był mozart", "gdzie jest wieża eiffla", ""], ["tr", "mozart kimdir", "eyfel kulesi nerede", ""], ["el", "ποιος ήταν ο μότσαρτ", "πού είναι ο πύργος του άιφελ", ""], ["pt", "quem foi mozart", "onde está a torre eiffel", ""], ["nl", "wie was mozart", "waar staat de eiffeltoren", ""],
  ["de", "was ist die mona lisa", "wo hängt sie", "wo hängt die mona lisa"], ["de", "Was ist die Mona Lisa?", "Wer hat sie gemalt?", "wer hat die mona lisa gemalt"], ["de", "wer war mozart", "wann ist er geboren", "wann ist mozart geboren"],
  ["de", "wie hoch ist der eiffelturm", "wer hat ihn gebaut", "wer hat den eiffelturm gebaut"], ["de", "wie hoch ist der eiffelturm", "wo steht er", "wo steht der eiffelturm"], ["de", "wie weit ist der mond weg", "wie groß ist er", "wie groß ist der mond"],
  ["de", "wie weit ist der mond weg", "kann man darauf leben", "kann man auf dem mond leben"], ["de", "was fressen igel", "wie alt werden sie", "wie alt werden igel"], ["de", "was fressen igel", "wo leben sie", "wo leben igel"], ["de", "was ist ein pinguin", "kann er fliegen", "kann ein pinguin fliegen"],
  ["de", "was ist vitamin c", "wo ist es drin", "wo ist vitamin c drin"], ["de", "was ist vitamin c", "wie viel brauche ich davon", "wie viel vitamin c brauche ich"], ["de", "wer hat die mona lisa gemalt", "wo hängt sie", "wo hängt die mona lisa"], ["de", "wie weit ist der mond weg", "wie alt ist sie", ""],
  ["de", "was ist die mona lisa", "wie spät ist es", ""], ["de", "wie viele bundesländer hat deutschland", "regnet es", ""], ["de", "wann hat oma geburtstag", "wann ist weihnachten", ""], ["de", "wie alt bist du", "wo wohnst du", ""], ["de", "was kann ich heute kochen", "wie lange dauert es", ""],
  ["en", "what is the mona lisa", "where is it", "where is the mona lisa"], ["en", "what is the mona lisa", "who painted it", "who painted the mona lisa"], ["en", "who was mozart", "when was he born", "when was mozart born"], ["en", "what do hedgehogs eat", "how long do they live", "how long do hedgehogs live"],
  ["en", "how far is the moon", "how big is it", "how big is the moon"], ["en", "how tall is the eiffel tower", "is it cold", ""], ["en", "what is the mona lisa", "what time is it", ""], ["en", "what is a penguin", "can it fly", "can a penguin fly"],
  ["nl", "wat is de mona lisa", "waar hangt ze", "waar hangt de mona lisa"], ["nl", "wat eten egels", "hoe oud worden ze", "hoe oud worden egels"], ["nl", "wie was mozart", "wanneer is hij geboren", "wanneer is mozart geboren"],
  ["es", "qué es la mona lisa", "dónde está", "dónde está la mona lisa"], ["es", "¿Quién fue Mozart?", "¿Cuándo nació?", "cuándo nació mozart"], ["es", "qué comen los erizos", "cuánto viven", "cuánto viven los erizos"], ["es", "qué es la mona lisa", "quién la pintó", "quién pintó la mona lisa"],
  ["pt", "o que é a mona lisa", "onde está", "onde está a mona lisa"], ["pt", "quem foi mozart", "quando nasceu", "quando nasceu mozart"], ["pt", "o que comem os ouriços", "quanto tempo vivem", "quanto tempo vivem os ouriços"],
  ["it", "cos'è la gioconda", "dov'è", "dov'è la gioconda"], ["it", "chi era mozart", "quando è nato", "quando è nato mozart"], ["it", "cosa mangiano i ricci", "quanto vivono", "quanto vivono i ricci"], ["it", "cos'è la gioconda", "chi l'ha dipinta", "chi ha dipinto la gioconda"],
  ["fr", "qu'est-ce que la joconde", "où est-elle", "où est la joconde"], ["fr", "qui était mozart", "quand est-il né", "quand est né mozart"], ["fr", "que mangent les hérissons", "combien de temps vivent-ils", "combien de temps vivent les hérissons"], ["fr", "qu'est-ce que la joconde", "qui l'a peinte", "qui a peint la joconde"],
  ["pl", "co to jest mona lisa", "gdzie wisi", "gdzie wisi mona lisa"], ["pl", "kim był mozart", "kiedy się urodził", "kiedy się urodził mozart"], ["pl", "co jedzą jeże", "jak długo żyją", "jak długo żyją jeże"],
  ["el", "τι είναι η μόνα λίζα", "πού βρίσκεται", "πού βρίσκεται η μόνα λίζα"], ["el", "ποιος ήταν ο μότσαρτ", "πότε γεννήθηκε", "πότε γεννήθηκε ο μότσαρτ"], ["el", "τι τρώνε οι σκαντζόχοιροι", "πόσο ζουν", "πόσο ζουν οι σκαντζόχοιροι"],
  ["tr", "mona lisa nedir", "nerede", "mona lisa nerede"], ["tr", "mozart kimdir", "ne zaman doğdu", "mozart ne zaman doğdu"], ["tr", "kirpiler ne yer", "nerede yaşar", "kirpiler nerede yaşar"]
];
let bad = 0;
{ // dritte Frage zum selben Thema, auch wenn Livo die zweite nicht wusste
  livoBezug("wo hängt sie", { q: "was ist die mona lisa", kind: "katalog", at: Date.now() }, "de");
  const r = livoBezug("wer hat sie gemalt", { q: "wo hängt sie", kind: "help:miss", at: Date.now() }, "de");
  if (r !== "wer hat die mona lisa gemalt?") { bad++; console.log("FALSCH: dritte Frage ->", r); }
}
for (const [l, a, b, w] of T) {
  const r = livoBezug(b, { q: a, kind: "katalog", at: Date.now() }, l), ok = w ? r === w + "?" : r === b;
  if (!ok) { bad++; console.log(`FALSCH ${l} "${a}" > "${b}" -> "${r}" | erwartet: "${w}"`); }
}
if (livoBezug("wie alt wird sie", { q: "was ist die mona lisa", kind: "own", at: Date.now() }, "de") !== "wie alt wird sie") { bad++; console.log("FALSCH: eigene Termine"); }
if (livoBezug("wo hängt sie", { q: "was ist die mona lisa", kind: "katalog", at: Date.now() - 200000 }, "de") !== "wo hängt sie") { bad++; console.log("FALSCH: zu lange her"); }
console.log(`Anschlussfragen: ${T.length + 2 - bad} von ${T.length + 2} richtig`);
process.exitCode = bad ? 1 : 0;
// Stadt aus der Antwort ("Hauptstadt … Rom." -> "Wie viele Einwohner hat sie?") und "Und eine Katze?" mit nachgebautem Katalog (30.12.2026)
{
  const land = (t) => ({ q: "x", t, kind: "land", at: Date.now() }), kat = (q) => ({ q, t: "", kind: "katalog", at: Date.now() });
  const C = [
    ["de", land("Die Hauptstadt von Italien ist Rom."), "Wie viele Einwohner hat sie?", "wie viele einwohner hat Rom?"], ["en", land("The capital of Italy is Rome."), "How many people live there?", "what is the population of Rome?"],
    ["el", land("Ιταλία – πρωτεύουσα: Ρώμη."), "Πόσους κατοίκους έχει;", "πόσους κατοίκους έχει Ρώμη?"], ["es", land("Italia: la capital es Roma."), "¿Cuántos habitantes tiene?", "cuántos habitantes tiene Roma?"],
    ["fr", land("Italie : la capitale est Rome."), "Combien d’habitants a-t-elle ?", "combien d'habitants a Rome?"], ["it", land("Francia: la capitale è Parigi."), "Quanti abitanti ha?", "quanti abitanti ha Parigi?"],
    ["nl", land("Italië: de hoofdstad is Rome."), "Hoeveel inwoners heeft het?", "hoeveel inwoners heeft Rome?"], ["pl", land("Włochy: stolica to Rzym."), "Ilu ma mieszkańców?", "ilu mieszkańców ma Rzym?"],
    ["pt", land("Itália: a capital é Roma."), "Quantos habitantes tem?", "quantos habitantes tem Roma?"], ["tr", land("İtalya: başkent Roma."), "Nüfusu kaç?", "Roma nüfusu kaç?"],
    ["de", kat("Wie alt wird ein Hund?"), "Und eine Katze?", "wie alt wird eine katze?"], ["en", kat("How long do dogs live?"), "And cats?", "how long do cats live?"], ["de", kat("Wie sagt man danke auf Spanisch?"), "Und auf Griechisch?", "wie sagt man danke auf griechisch?"],
    ["de", kat("Wie alt wird ein Hund?"), "Und morgen?", "Und morgen?"]
  ];
  globalThis.livoKatalog = { said: (t) => /^(wie alt wird eine katze|how long do cats live)\??$/i.test(t) };
  let schlecht = 0;
  for (const [l, a, q, want] of C) { const r = globalThis.livoBezug(q, a, l); if (r !== want) { schlecht++; console.log("FALSCH " + l + " | " + q + " | " + r + " | erwartet: " + want); } }
  console.log("Stadt und neuer Name: " + (C.length - schlecht) + " von " + C.length + " richtig");
  if (schlecht) process.exit(1);
}
// Ort, Tag und Person aus der letzten Antwort (31.12.2026)
{
  const A = (q, t, kind) => ({ q, t, kind, at: Date.now() }), b = globalThis.livoBezug; let n = 0, f = 0;
  const ok = (r, want, what) => { n++; if (r !== want) { f++; console.log("FALSCH " + what + " | " + r + " | erwartet: " + want); } };
  ok(b("Wie weit ist das von Berlin?", A("hauptstadt italien", "Die Hauptstadt von Italien ist Rom.", "land"), "de"), "wie weit ist Rom von berlin?", "Entfernung");
  ok(b("Und wie ist das Wetter dort?", A("Wie weit ist das von Berlin?", "x", "calc"), "de"), "wie ist das wetter in Rom?", "Wetter dort");
  ok(b("Und wie ist das Wetter dort?", A("Wie weit ist das von Berlin?", "x", "calc"), "de"), "wie ist das wetter in Rom?", "Wetter dort, zweimal gefragt");
  ok(b("Wie spät ist es dort?", A("Und wie ist das Wetter dort?", "x", "weather"), "de"), "wie spät ist es in Rom?", "Uhrzeit dort");
  ok(b("Wie weit ist das von Berlin?", A("wer war mozart", "x", "katalog"), "de"), "Wie weit ist das von Berlin?", "ohne Ort");
  ok(b("Jak daleko to jest z Warszawy?", A("stolica", "Włochy: stolica to Rzym.", "land"), "pl"), "jak daleko jest Rzym z warszawy?", "pl");
  ok(b("Ankara'ya ne kadar uzak?", A("başkent", "İtalya: başkent Roma.", "land"), "tr"), "Roma ankara'ya ne kadar uzak?", "tr");
  ok(b("Und in zwei Wochen?", A("Welcher Tag ist heute?", "x", "fact"), "de"), "welches datum ist in zwei wochen?", "Tag");
  ok(b("Und in zwei Wochen?", A("Was habe ich heute?", "x", "own"), "de"), "Und in zwei Wochen?", "eigene Termine bleiben");
  ok(b("What day is it in two weeks?", null, "en"), "what is the date in two weeks?", "en ganze Frage");
  ok(b("Was habe ich in zwei Wochen?", null, "de"), "Was habe ich in zwei Wochen?", "eigene Termine");
  ok(b("Wann ist sie geboren?", A("Wer hat Harry Potter geschrieben?", "Joanne K. Rowling. Es gibt sieben Bände.", "katalog"), "de"), "wann ist Joanne K. Rowling geboren?", "Person");
  ok(b("Wie alt ist er?", A("Wer ist Bundeskanzler?", "Friedrich Merz, seit dem 6. Mai 2025.", "katalog"), "de"), "wie alt ist Friedrich Merz?", "Amt");
  console.log("Ort, Tag, Person: " + (n - f) + " von " + n + " richtig");
  if (f) process.exitCode = 1;
}
