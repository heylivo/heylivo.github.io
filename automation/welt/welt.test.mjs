// Personen, Flüsse, Berge, Filme ... (app/welt.js): node automation/welt/welt.test.mjs [alle = Überschneidungen mit dem Katalog zeigen]
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url)), app = (f) => fs.readFileSync(path.join(HERE, "../../app/" + f), "utf8");
// geboren | gestorben | wie alt | wer war | Länge | Mündung | Höhe Berg | Größe See | Größe Insel | Buch von | Bild von | Musik von | Regie | Gründer | Jahr Buch | Jahr Film | Jahr Firma
const KEY = "pB pD pA pT fL fM bH sG iG uS gP kK mR cN uY mY cY".split(" ");
const T = {
  de: "Wann wurde {n} geboren?|Wann ist {n} gestorben?|Wie alt wurde {n}?|Wer war {n}?|Wie lang ist {n}?|Wo mündet {n}?|Wie hoch ist {n}?|Wie groß ist {n}?|Wie groß ist {n}?|Wer hat {n} geschrieben?|Wer hat {n} gemalt?|Wer hat {n} komponiert?|Wer hat bei {n} Regie geführt?|Wer hat {n} gegründet?|Wann erschien {n}?|Wann kam der Film {n} heraus?|Wann wurde {n} gegründet?",
  en: "When was {n} born?|When did {n} die?|How old was {n} when he died?|Who was {n}?|How long is {n}?|Where does {n} flow into?|How high is {n}?|How big is {n}?|How big is {n}?|Who wrote {n}?|Who painted {n}?|Who composed {n}?|Who directed {n}?|Who founded {n}?|When was {n} published?|When did the movie {n} come out?|When was {n} founded?",
  el: "Πότε γεννήθηκε ο {n};|Πότε πέθανε ο {n};|Πόσων χρονών ήταν ο {n} όταν πέθανε;|Ποιος ήταν ο {n};|Πόσο μακρύς είναι ο ποταμός {n};|Πού εκβάλλει ο {n};|Πόσο ψηλό είναι το {n};|Πόσο μεγάλη είναι η λίμνη {n};|Πόσο μεγάλο είναι το νησί {n};|Ποιος έγραψε το {n};|Ποιος ζωγράφισε το {n};|Ποιος συνέθεσε το {n};|Ποιος σκηνοθέτησε το {n};|Ποιος ίδρυσε την {n};|Πότε εκδόθηκε το {n};|Πότε βγήκε η ταινία {n};|Πότε ιδρύθηκε η {n};",
  es: "¿Cuándo nació {n}?|¿Cuándo murió {n}?|¿Cuántos años vivió {n}?|¿Quién era {n}?|¿Qué longitud tiene {n}?|¿Dónde desemboca {n}?|¿Qué altura tiene {n}?|¿Qué superficie tiene {n}?|¿Qué superficie tiene {n}?|¿Quién escribió {n}?|¿Quién pintó {n}?|¿Quién compuso {n}?|¿Quién dirigió {n}?|¿Quién fundó {n}?|¿Cuándo se publicó {n}?|¿Cuándo se estrenó la película {n}?|¿Cuándo se fundó {n}?",
  fr: "Quand est né {n} ?|Quand est mort {n} ?|À quel âge est mort {n} ?|Qui était {n} ?|Quelle est la longueur de {n} ?|Où se jette {n} ?|Quelle est la hauteur de {n} ?|Quelle est la superficie de {n} ?|Quelle est la superficie de {n} ?|Qui a écrit {n} ?|Qui a peint {n} ?|Qui a composé {n} ?|Qui a réalisé {n} ?|Qui a fondé {n} ?|Quand est paru {n} ?|Quand est sorti le film {n} ?|Quand a été fondée {n} ?",
  it: "Quando è nato {n}?|Quando è morto {n}?|A che età è morto {n}?|Chi era {n}?|Quanto è lungo {n}?|Dove sfocia {n}?|Quanto è alto {n}?|Quanto è grande {n}?|Quanto è grande {n}?|Chi ha scritto {n}?|Chi ha dipinto {n}?|Chi ha composto {n}?|Chi ha diretto {n}?|Chi ha fondato {n}?|Quando è stato pubblicato {n}?|Quando è uscito il film {n}?|Quando è stata fondata {n}?",
  nl: "Wanneer is {n} geboren?|Wanneer is {n} overleden?|Hoe oud is {n} geworden?|Wie was {n}?|Hoe lang is {n}?|Waar mondt {n} uit?|Hoe hoog is {n}?|Hoe groot is {n}?|Hoe groot is {n}?|Wie schreef {n}?|Wie schilderde {n}?|Wie componeerde {n}?|Wie regisseerde {n}?|Wie heeft {n} opgericht?|Wanneer verscheen {n}?|Wanneer kwam de film {n} uit?|Wanneer is {n} opgericht?",
  pl: "Kiedy urodził się {n}?|Kiedy zmarł {n}?|Ile lat żył {n}?|Kim był {n}?|Jak długa jest {n}?|Gdzie uchodzi {n}?|Jaką wysokość ma {n}?|Jaką powierzchnię ma {n}?|Jaką powierzchnię ma {n}?|Kto napisał {n}?|Kto namalował {n}?|Kto skomponował {n}?|Kto wyreżyserował {n}?|Kto założył {n}?|Kiedy wydano {n}?|Kiedy powstał film {n}?|Kiedy założono {n}?",
  pt: "Quando nasceu {n}?|Quando morreu {n}?|Com que idade morreu {n}?|Quem foi {n}?|Qual é o comprimento do rio {n}?|Onde desagua {n}?|Qual é a altitude de {n}?|Qual é a área de {n}?|Qual é a área de {n}?|Quem escreveu {n}?|Quem pintou {n}?|Quem compôs {n}?|Quem realizou {n}?|Quem fundou {n}?|Quando foi publicado {n}?|Quando estreou o filme {n}?|Quando foi fundada {n}?",
  tr: "{n} ne zaman doğdu?|{n} ne zaman öldü?|{n} kaç yaşında öldü?|{n} kimdir?|{n} ne kadar uzun?|{n} nereye dökülür?|{n} ne kadar yüksek?|{n} ne kadar büyük?|{n} ne kadar büyük?|{n} kitabını kim yazdı?|{n} tablosunu kim yaptı?|{n} operasını kim besteledi?|{n} filmini kim yönetti?|{n} şirketini kim kurdu?|{n} kitabı ne zaman yayımlandı?|{n} filmi ne zaman çıktı?|{n} ne zaman kuruldu?"
};
// Frage=muss in der Antwort stehen; ohne "=": keine Antwort
const Z = {
  de: "Wie lange lebte Mozart?=35|Wo lebte Mozart?|Wie lange lebt eine Katze?|Wann starb Mozart?=1791|Wie hoch ist der Kilimandscharo?=5.895|Wie hoch ist die Zugspitze?=2.962|Wer hat Der Kuss gemalt?=Klimt|Wohin fließt die Mosel?=Rhein|Wie alt wurde Mozart?=wurde 35 Jahre|Wer hat Titanic gedreht?=James Cameron|Wie lang ist die Donau?=2.8|Wo ist Mozart geboren?=Salzburg|Wann wurde Anna geboren?|Wann ist Papa geboren?|Wann ist mein Bruder gestorben?|Wie alt wurde Oma?|Wer hat angerufen?|Wann kam der Brief?|Wie groß ist mein Zimmer?|Wann ist Mozart?|Mozart Konzert am Freitag geboren|Wann wurde meine Firma gegründet?|Wer hat das geschrieben?|Wann habe ich Titanic gesehen?|Wie hoch ist die Miete?|Wie lang ist der Film?|Wie alt ist Maria?|Wer war das?|Wie groß ist die Wohnung?",
  en: "How long did Mozart live?=35|Where did Mozart live?|When did Mozart die?=1791|Who directed Titanic?=James Cameron|How long is the Danube?=2,8|When was Anna born?|When was my brother born?|Who wrote that?|How big is my room?|How high is the rent?|Who was that?|When did my dog die?",
  el: "Πόσο έζησε ο Μότσαρτ;=35|Πού έζησε ο Μότσαρτ;|Πότε πέθανε ο Μότσαρτ;=1791|Πότε γεννήθηκε η Άννα;|Ποιος το έγραψε;|Πόσο μεγάλο είναι το δωμάτιό μου;|Πότε γεννήθηκε ο αδερφός μου;|Ποιος ήταν;",
  es: "¿Dónde vivió Mozart?|¿Cuándo murió Mozart?=1791|¿Quién dirigió Titanic?=James Cameron|¿Cuándo nació Ana?|¿Quién lo escribió?|¿Cuándo nació mi hermano?|¿Quién era?",
  fr: "Combien de temps a vécu Mozart ?=35|Où a vécu Mozart ?|Quand est mort Mozart ?=1791|Qui a réalisé Titanic ?=James Cameron|Quand est née Anna ?|Qui a écrit ça ?|Quand est né mon frère ?|Qui était-ce ?",
  it: "Quanto è vissuto Mozart?=35|Dove visse Mozart?|Quando è morto Mozart?=1791|Chi ha diretto Titanic?=James Cameron|Quando è nata Anna?|Chi l'ha scritto?|Quando è nato mio fratello?|Chi era?",
  nl: "Hoe lang leefde Mozart?=35|Waar leefde Mozart?|Wanneer stierf Mozart?=1791|Wie regisseerde Titanic?=James Cameron|Wanneer is Anna geboren?|Wie schreef dat?|Wanneer is mijn broer geboren?|Wie was dat?",
  pl: "Jak długo żył Mozart?=35|Gdzie żył Mozart?|Kiedy zmarł Mozart?=1791|Kto wyreżyserował Titanic?=James Cameron|Kto wyreżyserował Titanica?=James Cameron|Kto założył Nokię?=1865|Kiedy urodziła się Anna?|Kto to napisał?|Kiedy urodził się mój brat?|Kto to był?",
  pt: "Quanto tempo viveu Mozart?=35|Onde viveu Mozart?|Quando morreu Mozart?=1791|Quem realizou Titanic?=James Cameron|Quando nasceu a Ana?|Quem escreveu isso?|Quando nasceu o meu irmão?|Quem era?",
  tr: "Mozart ne kadar yaşadı?=35|Mozart nerede yaşadı?|Mozart ne zaman öldü?=1791|Titanic filmini kim yönetti?=James Cameron|Anna ne zaman doğdu?|Bunu kim yazdı?|Kardeşim ne zaman doğdu?|Kimdi o?"
};
let bad = 0, n = 0, doppelt = 0; const zeig = {}, leer = {};
for (const l of process.env.L ? process.env.L.split(" ") : Object.keys(T)) {
  const ctx = vm.createContext({ console, LANG: l, Intl }); ctx.globalThis = ctx; for (const f of ["dinge.js", "dinge7.js", "tabellen2.js", "tabellen3.js", "welt.js"]) vm.runInContext(app(f), ctx);
  const j = JSON.parse(app("welt/" + l + ".json")), D = ctx.livoWelt._; D.put(l, j);
  const no = (q, r, w) => { bad++; zeig[l] = (zeig[l] || 0) + 1; if (zeig[l] <= 12) console.log("FALSCH", l, q, "=>", r, w ? "statt " + w : ""); }, t = T[l].split("|");
  for (const z of j.z) {
    const c = z.split("|"), e = { k: c[0], n: c[1].replace(/ \([^)]*\)$/, ""), c: c.slice(3) };
    KEY.forEach((k, i) => {
      if (k[0] !== e.k) return; D.setL(l); const w = D.sagen(k[1], e); if (!w) return; n++;
      const q = t[i].replace("{n}", e.n), r = D.ask(q); if (r && !r.t.includes(w) && D.norm(r.e.n) === D.norm(e.n)) { doppelt++; if (process.argv[2] === "doppelt" && l === "de") console.log("DOPPELT", q, "|", r.t, "|", w); return; }
      if (!r) { leer[l] = (leer[l] || 0) + 1; if (process.argv[2] === "leer") console.log("LEER", l, q); if (leer[l] > 10) no(q, null, w); return; } // einzelne zu allgemeine Titel ("Stand by Me") bleiben ohne Antwort
      if (!r.t.includes(w) || /undefined|\{|NaN|null| ,|,,|: \.|\(\)/.test(r.t)) no(q, r && r.t, w);
    });
  }
  for (const x of Z[l].split("|")) { n++; const i = x.lastIndexOf("="), q = i < 0 ? x : x.slice(0, i), w = i < 0 ? "" : x.slice(i + 1), r = D.ask(q); if (w ? !r || !r.t.includes(w) : r) no(q, r && r.t, w); }
  if (process.argv[2] === "alle") { const dir = path.join(HERE, "../fragen", l); for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".txt"))) { let all = [], num = "";
    for (const z of fs.readFileSync(path.join(dir, f), "utf8").split("\n")) { const m = /^(\d+) (.+)/.exec(z); if (m) { num = m[1]; all = [m[2]]; } else if (z.startsWith("~ ")) all.push(...z.slice(2).split(" | ")); else if (z.startsWith("= ")) { for (const x of all) { const r = D.ask(x); if (r) { console.log(l, num, x, "=>", r.t, " || ", z.slice(2, 150)); break; } } all = []; } } } }
}
console.log(`Welt: ${n - bad}/${n} richtig (${doppelt} mit gleichem Namen, ohne Antwort ${JSON.stringify(leer)})`); if (bad) { console.log(zeig); process.exit(1); }
