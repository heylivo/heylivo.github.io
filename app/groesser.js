// heylivo: "Was ist größer, ein Elefant oder eine Maus?" (seit 30.12.2026, 10 Sprachen) - auf dem Gerät.
// Namen aus dinge.js und dinge7.js, hier nur eine Rangfolge nach der üblichen Größe. Liegen zwei Tiere nah beieinander, gibt es keine Antwort.
// In index.html NACH dinge7.js laden. Test: automation/fragen/groesser.test.mjs
(function (root) {
  if (!root.livoZoo || !root.livoDinge) return;
  // übliches Gewicht in Kilo, deutsche Namen wie in dinge.js; fehlt ein Tier, wird es nicht verglichen
  var KG = {};
  "Hund 20,Katze 4,Pferd 500,Kuh 650,Schwein 200,Schaf 75,Ziege 55,Esel 200,Hase 4,Kaninchen 1.8,Hamster 0.1,Maus 0.02,Ratte 0.3,Igel 0.9,Fuchs 6,Wolf 40,Bär 250,Löwe 190,Tiger 200,Elefant 5000,Giraffe 1000,Zebra 320,Nilpferd 1800,Kamel 550,Eichhörnchen 0.35,Reh 22,Fledermaus 0.015,Känguru 55,Schnabeltier 1.5,Wal 40000,Delfin 180,Robbe 110,Eisbär 420,Panda 105,Nashorn 1900,Leopard 55,Gepard 48,Gorilla 150,Schimpanse 45,Koala 9,Waschbär 7,Dachs 11,Maulwurf 0.09,Wildschwein 85,Hirsch 170,Elch 450,Rentier 130,Otter 9,Biber 22,Luchs 21,Meerschweinchen 1,Faultier 5,Lama 140,Flamingo 3,Pfau 4.5,Rabe 1.2,Krähe 0.5,Spatz 0.03,Amsel 0.1,Schwalbe 0.02,Möwe 1,Kolibri 0.005,Marienkäfer 0.00003,Huhn 2.2,Ente 1.1,Gans 4,Schwan 10,Pinguin 15,Strauß 115,Adler 4.5,Taube 0.32,Storch 3.4,Frosch 0.04,Biene 0.0001,Wespe 0.0001,Ameise 0.000005,Fliege 0.00002,Mücke 0.0000025,Schmetterling 0.0003".split(",").forEach(function (x) { var i = x.lastIndexOf(" "); KG[x.slice(0, i)] = +x.slice(i + 1); });
  // [Frage mit (Wort) X oder Y, Wort für kleiner, Satz größer, Satz kleiner, Satz schwerer, Satz leichter] - das passende Tier steht vorn
  var Q = {
    de: ["(?:was|wer|welches tier) ist (grosser|kleiner|schwerer|leichter) (.+?) oder (.+)", "(?:ist )?(.+?) (grosser|kleiner|schwerer|leichter) als (.+)", "grosser kleiner schwerer leichter", "größer kleiner schwerer leichter"],
    en: ["(?:what|which|who|which one|which animal) (?:is|s) (bigger|larger|smaller|heavier|lighter) (.+?) or (.+)", "(?:is|are) (.+?) (bigger|larger|smaller|heavier|lighter) than (.+)", "bigger|larger smaller heavier lighter", "bigger smaller heavier lighter"],
    el: ["(?:τι|ποιο|ποιοσ|ποια|ποιο ζωο) ειναι (?:πιο )?(μεγαλυτερ\\S*|μικροτερ\\S*|βαρυτερ\\S*|ελαφρυτερ\\S*|μεγαλο|μικρο|βαρυ|ελαφρυ) (.+?) η (.+)", "ειναι (.+?) (?:πιο )?(μεγαλυτερ\\S*|μικροτερ\\S*|βαρυτερ\\S*|ελαφρυτερ\\S*|μεγαλο|μικρο|βαρυ|ελαφρυ) απο (.+)", "μεγαλ μικρ βαρυ ελαφρ", ""],
    es: ["(?:que|quien|cual|que animal) es (?:el |la )?(mas grande|mas pequeno|mayor|menor|mas pesado) (.+?) o (.+)", "es (.+?) (mas grande|mas pequen[oa]|mas pesad[oa]) que (.+)", "mas_grande|mayor mas_peque|menor mas_pesad -", ""],
    fr: ["(?:qu est ce qui|qui|lequel|quel animal) est (?:le )?(plus grand|plus gros|plus petit|plus lourd|plus leger) (.+?) ou (.+)", "(?:est ce qu ?)?(.+?) est (?:il |elle )?(plus gran\\S*|plus gros\\S*|plus petite?|plus lourde?) qu(?:e|) (.+)", "plus_gr plus_petit plus_lourd plus_leger", ""],
    it: ["(?:(?:chi|cosa|che cosa|quale|qual|quale animale) )?e (?:il )?(piu grande|piu piccolo|piu pesante|piu leggero) (.+?) o (.+)", "(?:e )?(.+?) (?:e )?(piu grande|piu piccol[oa]|piu pesante|piu legger[oa]) (?:di|del|della|dell|dello) ?(.+)", "piu_grande piu_piccol piu_pesante piu_legger", ""],
    nl: ["(?:wat|wie|welk dier) is (groter|kleiner|zwaarder|lichter) (.+?) of (.+)", "is (.+?) (groter|kleiner|zwaarder|lichter) dan (.+)", "groter kleiner zwaarder lichter", ""],
    pl: ["(?:co|kto|ktore zwierze) jest (wieksz\\S*|mniejsz\\S*|ciezsz\\S*|lzejsz\\S*) (.+?) (?:czy|lub|albo) (.+)", "", "wieksz mniejsz ciezsz lzejsz", ""],
    pt: ["(?:o que|qual|quem|que animal) e (?:o )?(maior|menor|mais pequeno|mais pesado|mais leve) (.+?) ou (.+)", "(?:o |a |um |uma )?(.+?) e (maior|menor|mais pesad[oa]) (?:do )?que (.+)", "maior menor|mais_pequeno mais_pesad mais_leve", ""],
    tr: ["(?:hangisi|hangi hayvan|kim) (?:daha )?(buyuk|kucuk|agir|hafif) (.+?)(?: mi| mu)?(?: yoksa| veya| ya da)? (\\S+(?: \\S+)?)", "(.+?) (\\S+)[dt][ae]n (?:daha )?(buyuk|kucuk|agir|hafif) m\\S+", "buyuk kucuk agir hafif", ""]
  };
  var A = { // [größer, kleiner, schwerer, leichter]; {x} trifft zu, {y} ist das andere; {f} = Kilo groß, {g} = Kilo klein
    de: ["{x} sind größer als {y}.", "{x} sind kleiner als {y}.", "{x} sind schwerer als {y}.", "{x} sind leichter als {y}."],
    en: ["{x} are bigger than {y}.", "{x} are smaller than {y}.", "{x} are heavier than {y}.", "{x} are lighter than {y}."],
    el: ["{x} είναι πιο μεγάλ{o} από {y}.", "{x} είναι πιο μικρ{o} από {y}.", "Πιο βαρύ ζώο: {x}.", "Πιο ελαφρύ ζώο: {x}."],
    es: ["{x} son más grandes que {y}.", "{x} son más pequeñ{o}s que {y}.", "{x} pesan más que {y}.", "{x} pesan menos que {y}."],
    fr: ["{x} sont plus grands que {y}.", "{x} sont plus petits que {y}.", "{x} pèsent plus lourd que {y}.", "{x} pèsent moins lourd que {y}."],
    it: ["{x} sono più grandi: superano {y}.", "{x} sono più piccol{o}.", "{x} pesano di più.", "{x} pesano di meno."],
    nl: ["{x} zijn groter dan {y}.", "{x} zijn kleiner dan {y}.", "{x} zijn zwaarder dan {y}.", "{x} zijn lichter dan {y}."],
    pl: ["Większe zwierzę to {s}.", "Mniejsze zwierzę to {s}.", "Więcej waży {s}.", "Mniej waży {s}."],
    pt: ["{x} são maiores do que {y}.", "{x} são menores do que {y}.", "{x} pesam mais do que {y}.", "{x} pesam menos do que {y}."],
    tr: ["Daha büyük olan: {s}.", "Daha küçük olan: {s}.", "Daha ağır olan: {s}.", "Daha hafif olan: {s}."]
  };
  var ART = { de: "der|die|das|dem|den|ein|eine|einen|einem|einer", en: "an?|the", el: "ο|η|το|οι|τα|τον|την|τη|ενασ|εναν|μια|ενα|τουσ|τισ", es: "el|la|los|las|una?|al?", fr: "les?|la|l|une?|des", it: "il|lo|la|i|gli|le|l|una?|uno", nl: "de|het|een", pl: "", pt: "os?|as?|uma?", tr: "bir" };
  function norm(t) { return String(t || "").toLowerCase().replace(/ß/g, "ss").replace(/ı/g, "i").replace(/ł/g, "l").replace(/ς/g, "σ").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ø/g, "o").replace(/[^a-z0-9α-ω]+/g, " ").trim(); }
  var zoo = {};
  function list(L) {
    if (zoo[L]) return zoo[L];
    var i7 = root.livoZoo.namen7 && root.livoZoo.namen7[L] ? root.livoZoo.namen7[L].split(" ") : null, c = { de: 0, en: 1, el: 2 }[L];
    return zoo[L] = root.livoZoo.list.map(function (z, i) {
      var n = i7 ? i7[i] : root.livoZoo.namen[i].split("|")[c], f = n.charAt(0) === "*", p = n.replace("*", "").replace(/_/g, " ").split("/"), w = p[1];
      var art = { es: f ? "las " : "los ", fr: "les ", it: f ? "le " : /^(?:[aeiou]|s[^aeiou]|z|gn|ps)/.test(w) ? "gli " : "i ", pt: f ? "as " : "os " }[L] || "";
      return { one: norm(p[0]), many: norm(L === "el" ? w.replace(/^\S+ /, "") : w), s: p[0], full: art + w, o: L === "el" ? (!/^οι /.test(w) ? "α" : /ς$/.test(p[0]) ? "οι" : "ες") : L === "it" ? (f ? "e" : "i") : f ? "a" : "o", kg: KG[z.de], z: z };
    });
  }
  function find(L, x) {
    var s = x.trim(), re = ART[L] && new RegExp("^(?:" + ART[L] + ") (?=.)");
    if (re) s = s.replace(re, "");
    return list(L).filter(function (a) { return a.one === s || a.many === s; })[0] || null;
  }
  function akk(L, a) { // Griechisch nach "από": Wenfall Mehrzahl
    var t = a.full;
    if (L !== "el" || !/^οι /.test(t)) return t;
    t = t.slice(3);
    return /ς$/.test(a.s) ? "τους " + t.replace(/οι$/, "ους").replace(/οί$/, "ούς") : "τις " + t;
  }
  root.livoGroesser = function (text) {
    var L = typeof LANG !== "undefined" ? LANG : "de", C = Q[L], s = norm(text).replace(/^(?:hey livo|livo) /, ""), m, w, a, b, k, i, x, y;
    if (!C || s.length > 90) return null;
    if ((m = new RegExp("^" + C[0] + "$").exec(s))) { w = m[1]; a = find(L, m[2]); b = find(L, m[3]); if (L === "tr" && !b) b = find(L, m[3].replace(/ m[iu]$/, "")); }
    else if (C[1] && (m = new RegExp("^" + C[1] + "$").exec(s))) { if (L === "tr") { w = m[3]; a = find(L, m[1]); b = find(L, m[2]); } else { w = m[2]; a = find(L, m[1]); b = find(L, m[3]); } }
    if (!m || !a || !b || a === b || !a.kg || !b.kg) return null;
    k = Math.max(a.kg, b.kg) / Math.min(a.kg, b.kg);
    if (k < 1.7) return null; // zu ähnlich, hängt vom einzelnen Tier ab
    i = C[2].split(" ").map(function (z) { return new RegExp(z.replace(/_/g, " ")).test(w); }).indexOf(true);
    if (i < 0) return null;
    if (k < 3 && i < 2) return null; // Höhe und Gewicht können hier verschieden ausgehen
    x = (a.kg > b.kg) === (i % 2 === 0) ? a : b; y = x === a ? b : a;
    var r = A[L][i].replace("{x}", x.full).replace("{y}", akk(L, y)).replace("{s}", x.s).replace("{o}", L === "el" && i === 1 ? { "οι": "οί", "ες": "ές", "α": "ά" }[x.o] : x.o);
    return r.charAt(0).toLocaleUpperCase(L) + r.slice(1);
  };
  // "Hat eine Giraffe Arme?", "Haben Hunde Flügel?" - je Sprache [Muster mit Tier und Arme | Flügel, Wort für Flügel, Antworten]
  // Antworten: keine Arme (vier Beine) | keine Flügel | ja, Flügel. Affen und Menschenaffen: keine Antwort, denn sie haben Arme
  var LIMB = {
    de: ["(?:hat|haben) (.+?) (arme|flugel|hande)", "flugel", "Nein, {x} haben vier Beine und keine Arme.", "Nein, {x} haben keine Flügel.", "Ja, {x} haben Flügel.", "Nein, {x} haben keine Arme."],
    en: ["(?:does|do|has|have) (.+?) (?:have |got )?(arms|wings|hands)", "wings", "No, {x} have four legs and no arms.", "No, {x} don’t have wings.", "Yes, {x} have wings.", "No, {x} don’t have arms."],
    el: ["(?:εχει|εχουν) (.+?) (χερια|φτερα)", "φτερα", "Όχι, {x} έχουν τέσσερα πόδια και όχι χέρια.", "Όχι, {x} δεν έχουν φτερά.", "Ναι, {x} έχουν φτερά.", "Όχι, {x} δεν έχουν χέρια."],
    es: ["(?:tiene|tienen) (.+?) (brazos|alas|manos)", "alas", "No, {x} tienen cuatro patas y no brazos.", "No, {x} no tienen alas.", "Sí, {x} tienen alas.", "No, {x} no tienen brazos."],
    fr: ["(?:est ce que? ?(?:l )?)?(.+?) (?:a|ont|a t (?:il|elle)|ont (?:ils|elles)) (?:t (?:il|elle) )?des (bras|ailes|mains)", "ailes", "Non, {x} ont quatre pattes et pas de bras.", "Non, {x} n’ont pas d’ailes.", "Oui, {x} ont des ailes.", "Non, {x} n’ont pas de bras."],
    it: ["(.+?) (?:ha|hanno) (?:le |delle )?(braccia|ali|mani)", "ali", "No, {x} hanno quattro zampe e non braccia.", "No, {x} non hanno ali.", "Sì, {x} hanno le ali.", "No, {x} non hanno braccia."],
    nl: ["(?:heeft|hebben) (.+?) (armen|vleugels|handen)", "vleugels", "Nee, {x} hebben vier poten en geen armen.", "Nee, {x} hebben geen vleugels.", "Ja, {x} hebben vleugels.", "Nee, {x} hebben geen armen."],
    pl: ["(?:czy )?(.+?) (?:ma|maja) (rece|skrzydla|ramiona)", "skrzydla", "Nie, {x} mają cztery nogi, a nie ręce.", "Nie, {x} nie mają skrzydeł.", "Tak, {x} mają skrzydła.", "Nie, {x} nie mają rąk."],
    pt: ["(.+?) (?:tem|teem) (bracos|asas|maos)", "asas", "Não, {x} têm quatro patas e não braços.", "Não, {x} não têm asas.", "Sim, {x} têm asas.", "Não, {x} não têm braços."],
    tr: ["(.+?) (kollari|kolu|kanatlari|kanadi|elleri|eli) var mi(?:dir)?", "kana", "Hayır, {x} dört bacaklıdır, kolları yoktur.", "Hayır, {x} kanatsızdır.", "Evet, {x} kanatlıdır.", "Hayır, {x} kolsuzdur."]
  };
  root.livoGlieder = function (text) {
    var L = typeof LANG !== "undefined" ? LANG : "de", X = LIMB[L], s = norm(text).replace(/^(?:hey livo|livo) /, ""), m, a, z, w, i;
    if (L === "el") s = s.replace(/^(εχει|εχουν) (χερια|φτερα) (.+)$/, "$1 $3 $2").replace(/^(.+) (εχει|εχουν) (χερια|φτερα)$/, "$2 $1 $3");
    if (L === "es") s = s.replace(/^(tienen?) (brazos|alas|manos) (.+)$/, "$1 $3 $2").replace(/^(.+) (tienen?) (brazos|alas|manos)$/, "$2 $1 $3");
    if (!X || s.length > 80 || !(m = new RegExp("^" + X[0] + "$").exec(s))) return null;
    a = find(L, m[1].replace(/^t /, "")) || (L === "tr" ? find(L, m[1].replace(/n?[iu]n$/, "")) || find(L, m[1].replace(/(?:l[ae]r)[iu]n$/, "")) : null);
    if (!a || !(z = a.z) || z.legs === "?") return null;
    w = m[2].indexOf(X[1]) === 0;
    if (w && z.cls === "i") return null; // Ameisen und Käfer: verschieden
    i = w ? (z.cls === "b" || z.fly === "1" ? 4 : 3) : z.cls === "b" || z.cls === "i" || z.cls === "f" || z.cls === "o" ? 5 : z.legs === "4" ? 2 : 5;
    if (!w && z.cls === "o") return null; // Oktopus und Seestern haben Arme
    var r = X[i].replace("{x}", a.full.replace(/^\S/, function (c) { return L === "de" || L === "en" ? c : c.toLowerCase(); }));
    return r;
  };
  var dinge = root.livoDinge;
  root.livoDinge = function (text, at) { var r = null; try { r = root.livoGroesser(text) || root.livoGlieder(text); } catch (e) { r = null; } return r || dinge(text, at); };
})(typeof window !== "undefined" ? window : globalThis);
