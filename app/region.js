// heylivo: Bundesstaaten, Provinzen, Kantone und Regionen vieler Länder, und woher Speisen und Dinge stammen. Für "Frag Livo" (seit 30.12.2026).
//   "Ist Florida ein Bundesstaat?", "Zu welchem Land gehört die Toskana?", "In welchem Bundesstaat liegt Miami?", "Hauptstadt von Texas",
//   "Welche Provinzen hat Kanada?", "Woher kommt Marzipan?", "Und Brezeln?"
// Daten je Sprache: app/region/<sprache>.json (gebaut mit automation/fragen/region.py aus Wikidata und herkunft.txt), einmal geladen.
// livoRegion(text) -> Text oder null = keine solche Frage. Antwortet nur, wenn JEDES Wort der Frage bekannt ist - sonst schweigt es.
(function (root) {
  var VERSION = "1", DATA = {}, JOB = {}, last = null;
  // t = Arten in der Reihenfolge s Bundesstaat, p Provinz, c Kanton, r Region, a autonome Gemeinschaft, w Woiwodschaft, f Präfektur, l Landesteil, g Grafschaft, b Bundesland, d Distrikt, y Territorium
  // tq = Wörter dafür in der Frage, land = Land, wo = nach dem Ort gefragt, cap = Hauptstadt, big = Fläche, ur = Herkunft, f = Füllwörter, und = Nachfrage
  var X = {
    de: { t: "Bundesstaat|Provinz|Kanton|Region|autonome Gemeinschaft|Woiwodschaft|Präfektur|Landesteil|Grafschaft|Bundesland|Distrikt|Territorium", tq: "bundes(?:staat|land)\\S*|bundeslander\\S*|staat|staaten|provinz\\S*|kanton\\S*|region\\S*|gemeinschaft\\S*|woiwodschaft\\S*|prafektur\\S*|landesteil\\S*|grafschaft\\S*|distrikt\\S*|territori\\S*", land: "land|lander", wo: "wo|liegt|liegen|gehort|gehoren|befindet|findet|was", cap: "hauptstadt|hauptort|kantonshauptort", big: "gross|grosse|flache", ur: "woher|komm(?:t|en)|stamm(?:t|en)|herkunft\\S*|ursprung\\S*|ursprunglich|erfunden|herkommen", f: "in|zu|zur|zum|von|vom|der|die|das|den|dem|des|ein|eine|einem|einer|eines|eigener|eigenes|eigene|ist|sind|hat|haben|welche[mnrs]?|wie|viele|es|gibt|heissen|heisst|sich|denn|eigentlich|genau|man|mir|sag|alle|auch|noch|her|aus|kein|keine|selbst|wurde|wurden|eigentliche|usa", und: "und|auch|oder", hs: "Hauptstadt", yes: "Ja", no: "Nein", o: "{x}: ursprünglich aus {c}.", ov: "{x}: Ursprung vermutlich {c}." },
    en: { t: "state|province|canton|region|autonomous community|voivodeship|prefecture|country of the UK|county|federal state|district|territory", tq: "states?|provinces?|cantons?|regions?|communit\\S*|voivodeships?|prefectures?|count(?:y|ies)|districts?|territor\\S*", land: "country|countries|nation", wo: "where|located|belong|belongs|lie|situated|part|what", cap: "capital", big: "big|large|area|size", ur: "where|comes?|from|origin\\S*|invented", f: "in|to|of|the|a|an|is|are|does|do|did|has|have|which|what|how|many|there|it|its|tell|me|all|own|federal|autonomous|us|usa|was|were|made|first", und: "and|or", hs: "capital", yes: "Yes", no: "No", o: "{x}: originally from {c}.", ov: "{x}: probably from {c} originally." },
    el: { t: "πολιτεία|επαρχία|καντόνι|περιφέρεια|αυτόνομη κοινότητα|βοεβοδάτο|νομός|χώρα του Ηνωμένου Βασιλείου|κομητεία|ομοσπονδιακό κρατίδιο|περιφέρεια|έδαφος", tq: "πολιτει\\S*|επαρχι\\S*|καντον\\S*|περιφερει\\S*|κοινοτητ\\S*|βοεβοδατ\\S*|νομ(?:οσ|ου|ο|οι|ουσ)|κομητει\\S*|κρατιδι\\S*|εδαφ\\S*", land: "χωρα|χωρασ|χωρεσ|κρατοσ", wo: "που|βρισκεται|βρισκονται|ανηκει|τι", cap: "πρωτευουσα|πρωτευουσασ|εδρα", big: "μεγαλη|μεγαλο|εκταση", ur: "απο|προερχ\\S*|καταγωγη|καταγεται|προελευση|ερχεται|ερχονται|εφευρεθηκε", f: "σε|στη|στην|στο|στον|στα|στισ|στουσ|η|ο|το|τα|οι|τησ|του|των|την|τον|μια|ενα|ενασ|ειναι|εχει|εχουν|ποια|ποιο|ποιεσ|ποιαν|ποσεσ|ποσα|ποσο|ποια|υπαρχουν|που|πεσ|μου|ολεσ|αμερικησ|ηπα|αυτονομη|αρχικα", und: "και|η", hs: "πρωτεύουσα", yes: "Ναι", no: "Όχι", o: "{x}: χώρα προέλευσης {c}.", ov: "{x}: πιθανή προέλευση {c}." },
    es: { t: "estado|provincia|cantón|región|comunidad autónoma|voivodato|prefectura|país del Reino Unido|condado|estado federado|distrito|territorio", tq: "estados?|provincias?|canton\\S*|region\\S*|comunidad\\S*|voivodato\\S*|prefecturas?|condados?|distritos?|territorios?", land: "pais|paises", wo: "donde|esta|estan|pertenece|encuentra|queda", cap: "capital", big: "grande|superficie|extension", ur: "donde|viene|vienen|origen|originari\\S*|procede|proceden|invento|inventado|inventaron", f: "en|a|de|del|al|el|la|los|las|un|una|es|son|tiene|tienen|que|cual|cuales|cuantos|cuantas|hay|se|dime|todos|todas|eeuu|unidos|autonoma|autonomas|federado|lo", und: "y|e|o", hs: "capital", yes: "Sí", no: "No", o: "{x}: país de origen, {c}.", ov: "{x}: origen probable, {c}." },
    fr: { t: "État|province|canton|région|communauté autonome|voïvodie|préfecture|pays du Royaume-Uni|comté|Land|district|territoire", tq: "etats?|provinces?|cantons?|regions?|communautes?|voivodies?|prefectures?|comtes?|lander|districts?|territoires?", land: "pays|land", wo: "ou|situe\\S*|trouve|appartient|fait|partie", cap: "capitale|chef|lieu", big: "grande?|superficie|taille", ur: "d|ou|vient|viennent|origine|originaire|provient|proviennent|invente\\S*", f: "dans|en|a|au|aux|de|des|du|d|l|le|la|les|un|une|est|sont|ont|quel|quels|quelle|quelles|combien|y|t|il|se|ce|c|qu|que|elle|dis|moi|tous|toutes|unis|americain|autonome|quoi", und: "et|ou", hs: "capitale", yes: "Oui", no: "Non", o: "{x} : pays d’origine, {c}.", ov: "{x} : origine probable, {c}." },
    it: { t: "stato|provincia|cantone|regione|comunità autonoma|voivodato|prefettura|nazione del Regno Unito|contea|stato federato|distretto|territorio", tq: "stat[oi]|provinc\\S*|canton\\S*|region\\S*|comunita|voivodat\\S*|prefettur\\S*|conte[ea]|distrett\\S*|territori\\S*", land: "paese|paesi|nazione", wo: "dove|si|trova|trovano|appartiene|fa|parte", cap: "capitale|capoluogo", big: "grande|superficie|estensione", ur: "dove|viene|vengono|origin\\S*|proviene|provengono|provenienza|nato|nata|inventat\\S*", f: "in|a|di|da|del|della|dello|dell|dei|degli|delle|nel|nella|il|lo|la|i|gli|le|l|un|uno|una|e|sono|ha|hanno|che|qual|quale|quali|quanti|quante|ci|cos|cosa|dimmi|tutti|tutte|usa|uniti|autonoma|quanto|stata|stato", und: "e|ed|o", hs: "capoluogo", yes: "Sì", no: "No", o: "{x}: paese d’origine, {c}.", ov: "{x}: origine probabile, {c}." },
    nl: { t: "staat|provincie|kanton|regio|autonome gemeenschap|woiwodschap|prefectuur|deel van het Verenigd Koninkrijk|graafschap|deelstaat|district|territorium", tq: "sta(?:at|ten)|deelsta(?:at|ten)|provincies?|kantons?|regio\\S*|gemeenschap\\S*|woiwodschap\\S*|prefectu\\S*|graafschap\\S*|district\\S*|territori\\S*", land: "land|landen", wo: "waar|ligt|liggen|hoort|bevindt|behoort|wat", cap: "hoofdstad", big: "groot|oppervlakte", ur: "waar|komt|komen|vandaan|oorsprong|oorspronkelijk|afkomstig|herkomst|uitgevonden", f: "in|tot|bij|van|uit|de|het|den|der|een|is|zijn|heeft|hebben|welke?|hoe|hoeveel|er|zich|eigen|vertel|me|alle|vs|usa|autonome|precies|werd|werden", und: "en|of", hs: "hoofdstad", yes: "Ja", no: "Nee", o: "{x}: oorspronkelijk uit {c}.", ov: "{x}: waarschijnlijk uit {c}." },
    pl: { t: "stan|prowincja|kanton|region|wspólnota autonomiczna|województwo|prefektura|część Zjednoczonego Królestwa|hrabstwo|kraj związkowy|dystrykt|terytorium", tq: "stan(?:y|ie|em|u|ow)?|prowincj\\S*|kanton\\S*|region\\S*|wspolno\\S*|wojewodztw\\S*|prefektur\\S*|hrabstw\\S*|dystrykt\\S*|terytori\\S*|zwiazkow\\S*", land: "kraj|kraju|kraje|panstw\\S*", wo: "gdzie|lezy|leza|znajduje|nalezy|co", cap: "stolic\\S*", big: "duz\\S*|wielk\\S*|powierzchni\\S*", ur: "skad|pochodz\\S*|pochodzeni\\S*|wywodz\\S*|wymyslon\\S*|kraju", f: "w|we|na|do|z|ze|jest|sa|ma|maja|sie|to|czy|jaki\\S*|jaka|ktor\\S*|ile|powiedz|mi|usa|autonomiczn\\S*|osobnym|pierwotnie", und: "a|i|oraz|albo", hs: "stolica", yes: "Tak", no: "Nie", o: "{x} – kraj pochodzenia: {c}.", ov: "{x} – prawdopodobne pochodzenie: {c}." },
    pt: { t: "estado|província|cantão|região|comunidade autónoma|voivodato|prefeitura|país do Reino Unido|condado|estado federado|distrito|território", tq: "estados?|provincias?|canta?o\\S*|cantoes|regiao|regioes|comunidades?|voivodat\\S*|prefeituras?|condados?|distritos?|territorios?", land: "pais|paises", wo: "onde|fica|ficam|pertence|situa|esta|o", cap: "capital", big: "grande|area|superficie|tamanho", ur: "onde|vem|vem|origem|originari\\S*|provem|inventad\\S*", f: "em|a|ao|de|do|da|dos|das|no|na|nos|nas|o|os|as|um|uma|e|sao|tem|que|qual|quais|quantos|quantas|ha|existem|se|diz|me|todos|todas|eua|unidos|autonoma|autonomas|federado|foi", und: "e|ou", hs: "capital", yes: "Sim", no: "Não", o: "{x}: país de origem, {c}.", ov: "{x}: origem provável, {c}." },
    tr: { t: "eyalet|eyalet|kanton|bölge|özerk topluluk|voyvodalık|prefektörlük|Birleşik Krallık ülkesi|kontluk|eyalet|ilçe|bölge", tq: "eyalet\\S*|kanton\\S*|bolge\\S*|toplulu\\S*|voyvodal\\S*|prefektor\\S*|kontlu\\S*|ilce\\S*|il|ilde|iller\\S*|ilinde", land: "ulke\\S*", wo: "nerede|neresi|neresidir|bulunur|bulunuyor|bagli|ait|nedir", cap: "baskent\\S*|merkezi", big: "buyuklug\\S*|yuzolcum\\S*|buyuk", ur: "nereden|nerenin|nereye|gel\\S*|koken\\S*|mense\\S*|ulkeye|ulkenin|ulkeden|cikt\\S*|cikmis\\S*|bulun\\S*|icat|edildi|ait", f: "hangi|bir|mi|mu|var|kac|ne|kadar|de|da|dir|abd|amerika\\S*|ki|olarak|asil|aslen|hangisi|hangileri|nin|nun|in|un|si|su|n|dan|den|ta|te|kendi|ozerk", und: "ya|peki|ve", hs: "başkent", yes: "Evet", no: "Hayır", o: "{x}: köken ülkesi {c}.", ov: "{x}: muhtemel kökeni {c}." }
  };
  // Gegenden, die kein Land sind (Kennung in herkunft.txt)
  var AREA = {
    ME: "Naher Osten|the Middle East|Μέση Ανατολή|Oriente Próximo|le Proche-Orient|Medio Oriente|het Midden-Oosten|Bliski Wschód|Médio Oriente|Orta Doğu", AN: "Anden in Südamerika|the Andes in South America|Άνδεις στη Νότια Αμερική|los Andes en Sudamérica|les Andes en Amérique du Sud|le Ande in Sudamerica|de Andes in Zuid-Amerika|Andy w Ameryce Południowej|os Andes na América do Sul|Güney Amerika’daki And Dağları",
    SA: "Südamerika|South America|Νότια Αμερική|Sudamérica|l’Amérique du Sud|Sudamerica|Zuid-Amerika|Ameryka Południowa|América do Sul|Güney Amerika", SO: "Südostasien|Southeast Asia|Νοτιοανατολική Ασία|Sudeste Asiático|l’Asie du Sud-Est|Sud-est asiatico|Zuidoost-Azië|Azja Południowo-Wschodnia|Sudeste Asiático|Güneydoğu Asya",
    ZA1: "Zentralasien|Central Asia|Κεντρική Ασία|Asia Central|l’Asie centrale|Asia centrale|Centraal-Azië|Azja Środkowa|Ásia Central|Orta Asya", AF: "Afrika|Africa|Αφρική|África|l’Afrique|Africa|Afrika|Afryka|África|Afrika", WA: "Westafrika|West Africa|Δυτική Αφρική|África Occidental|l’Afrique de l’Ouest|Africa occidentale|West-Afrika|Afryka Zachodnia|África Ocidental|Batı Afrika"
  }, ORDER = "de en el es fr it nl pl pt tr".split(" ");
  var DE_AREA = { ME: "dem Nahen Osten", AN: "den Anden in Südamerika" };
  var LOC = { en: "en-GB", pt: "pt-PT" }, RX = {}, L = "de";
  function norm(t) { return " " + String(t).toLowerCase().replace(/ı/g, "i").replace(/ł/g, "l").replace(/ß/g, "ss").replace(/œ/g, "oe").replace(/æ/g, "ae").replace(/ø/g, "o").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ς/g, "σ").replace(/[^a-z0-9α-ω]+/g, " ").trim() + " "; }
  function rx(k) { var K = L + k; return RX[K] || (RX[K] = new RegExp("^(?:" + X[L][k] + ")$")); }
  function has(k, w) { return w.some(function (x) { return rx(k).test(x); }); }
  function up(x) { return x.charAt(0).toLocaleUpperCase(L) + x.slice(1); }
  // Beugung am letzten Wort: "stolica Florydy", "Teksas'ın", "της Καλιφόρνιας"
  function same(w, n) {
    if (w === n) return true;
    var i = 0; while (i < w.length && w[i] === n[i]) i++;
    if (has2(w)) return false; // "başkenti" ist nicht "Bask"
    if (L === "tr") return n.length > 3 && i >= n.length && w.length - n.length < 5;
    if (L === "pl" || L === "el") return n.length > 4 && i >= n.length - 2 && w.length - n.length < 4 && w.length >= n.length - 1;
    return false;
  }
  function seek(w, list) { // längster Name aus der Liste [[Wörter, Nummer]] -> { i, rest }
    var best = null;
    list.forEach(function (x) {
      var n = x[0], a, k;
      if (best && n.length <= best.n) { if (n.length < best.n || !(n.join("") === w.slice(best.a, best.a + best.n).join(""))) return; }
      for (a = 0; a + n.length <= w.length; a++) {
        for (k = 0; k < n.length && (k < n.length - 1 && L !== "pl" && L !== "el" ? w[a + k] === n[k] : same(w[a + k], n[k])); k++);
        if (k === n.length) { best = { i: x[1], a: a, n: n.length, rest: w.slice(0, a).concat(w.slice(a + n.length)) }; break; }
      }
    });
    return best;
  }
  function has2(n) { return ["tq", "cap", "land", "wo", "big", "ur", "f"].some(function (k) { return rx(k).test(n); }); } // "Hoofdstad" als Beiname ist kein Name
  function index(D, l) {
    L = l;
    var add = function (out, name, i, main) { var n = norm(name).trim(); if (n.length > 1 && ((main && !rx("cap").test(n) && !rx("f").test(n) && !rx("wo").test(n)) || n.indexOf(" ") > 0 || !has2(n))) out.push([n.split(" "), i]); };
    D.ix = { r: [], c: [], o: [] };
    D.r.forEach(function (x, i) { [x[0]].concat(x[1]).forEach(function (n, k) { add(D.ix.r, n, i, !k); }); });
    D.c.forEach(function (x, i) { add(D.ix.c, x[0], i, true); });
    D.o.forEach(function (x, i) { x[2].forEach(function (n) { add(D.ix.o, n, i, true); }); });
    return D;
  }
  function land(iso) { return root.livoLand && livoLand.byIso ? livoLand.byIso(iso) : null; }
  function only(w, keys) { return w.every(function (x) { return keys.some(function (k) { return rx(k).test(x); }); }); }
  function where(x) { // "Florida liegt in den USA (Bundesstaat, Hauptstadt: Tallahassee)."
    var o = land(x[2]), C = X[L], t; if (!o) return "";
    t = C.t.split("|")["spcrawflgbdy".indexOf(x[3])] + (x[4] && x[4] !== x[0] ? ", " + C.hs + ": " + x[4] : "");
    if (L === "fr") t = t.replace(/: /, " : ");
    if (L === "de") return up(x[0]) + " liegt " + livoLand.inside(o) + " (" + t + ").";
    return up(root.livoWoSay ? livoWoSay(x[0], o) : x[0] + ": " + o.dat).replace(/\.$/, "") + " (" + t + ").";
  }
  function origin(w, D) {
    var hit = seek(w, D.ix.o), again = last && last.k === "o" && Date.now() - last.at < 180000 && w.length < 6 && rx("und").test(w[0]), x, C = X[L], c, o;
    if (!hit || !(has("ur", hit.rest) || again)) return null;
    // "Kommt Pizza aus Italien?"
    var l1 = null, yes = null;
    if (!only(hit.rest, ["ur", "f", "land", "und"])) {
      l1 = livoLand.inText ? livoLand.inText(hit.rest.join(" ")) : null;
      if (!l1 || l1.list.length !== 1 || !only(norm(l1.rest).trim().split(" ").filter(Boolean), ["ur", "f"])) return null;
      yes = l1.list[0].iso === D.o[hit.i][0]; if (!yes && AREA[D.o[hit.i][0]]) return null;
    }
    if (!again && L === "en" && !/ from | origin| invented /.test(" " + hit.rest.join(" ") + " ")) return null; // "Where is the banana?"
    x = D.o[hit.i];
    if (AREA[x[0]]) c = (L === "de" && DE_AREA[x[0]]) || AREA[x[0]].split("|")[ORDER.indexOf(L)];
    else { o = land(x[0]); if (!o) return null; c = L === "de" || L === "en" || L === "nl" ? o.dat : o.n || o.dat; if (L === "el" || L === "es" || L === "fr" || L === "it" || L === "pl" || L === "pt" || L === "tr") try { c = new Intl.DisplayNames([LOC[L] || L], { type: "region" }).of(x[0]); } catch (e) {} }
    last = { k: "o", at: Date.now() };
    var v = x[1] && !(L === "de" && AREA[x[0]]) ? C.ov : C.o;
    if (yes !== null) return (yes ? C.yes : C.no) + ". " + up(x[2][0]) + C.o.replace("{x}", "").replace("{c}", c);
    if (x[1] && L === "de") return x[2][0] + ": vermutlich aus " + c + ".";
    return up(x[2][0]) + v.replace("{x}", "").replace("{c}", c);
  }
  root.livoRegion = function (text) {
    L = typeof LANG !== "undefined" ? LANG : "de";
    var D = DATA[L], C = X[L], w, hit, x, o, k, a, q;
    if (!D || !C || !root.livoLand) return null;
    w = norm(text).trim().split(" "); if (w.length > 13 || !w[0]) return null;
    if ((a = origin(w, D))) return a;
    var again = last && last.k !== "o" && Date.now() - last.at < 180000 && w.length < 5 && rx("und").test(w[0]);
    // "In welchem Bundesstaat liegt Miami?"
    if (has("tq", w) && (hit = seek(w, D.ix.c)) && only(hit.rest, ["wo", "tq", "f"]) && !(q = seek(w, D.ix.r) || {}).n) {
      x = D.c[hit.i]; o = D.r[x[1]]; if (!(L === "de" && o[2] === "DE")) { last = { k: "c", at: Date.now() }; return up(x[0]) + (L === "fr" ? " : " : ": ") + o[0] + " (" + landName(o[2]) + ")."; }
    }
    if ((hit = seek(w, D.ix.r))) {
      x = D.r[hit.i]; q = hit.rest;
      if (L === "de" && x[2] === "DE") return null; // wo.js und laender.js
      var typed = has("tq", q), twin = x[5]; // twin: so heißt auch eine Stadt oder ein Land
      if (!only(q, ["wo", "tq", "land", "cap", "big", "f", "und"])) return null;
      k = has("cap", q) ? "cap" : has("big", q) ? "big" : (typed || has("land", q) || has("wo", q)) ? "wo" : again ? last.k : "";
      if (!k || (twin && !typed)) return null;
      if (k === "cap") { if (!x[4]) return null; last = { k: k, at: Date.now() }; return up(x[0]) + (L === "fr" ? " – " + C.hs + " : " : " – " + C.hs + ": ") + x[4] + "."; }
      if (k === "big") { if (!x[6]) return null; last = { k: k, at: Date.now() }; return up(x[0]) + (L === "fr" ? " : " : ": ") + x[6].toLocaleString(LOC[L] || L) + " km²."; }
      last = { k: "wo", at: Date.now() };
      a = where(x); if (!a) return null;
      // "Ist Florida ein Bundesstaat / ein Land?"
      if (/^(?:ist|sind|is|are|ειναι|es|est|e|czy|jest)$/.test(w[0]) || (L === "tr" && /^(?:mi|mu)$/.test(w[w.length - 1])) || (L === "nl" && w[0] === "is") || /^est ce /.test(w.join(" "))) {
        o = seek(q, [[["usa"], 0]]); // Land im Satz prüft wo.js
        if (typed) return (own(x, q) ? C.yes : C.no) + ". " + a;
        if (has("land", q)) return x[3] === "l" ? a : C.no + ". " + a;
      }
      return a;
    }
    // "Welche Provinzen hat Kanada?"
    if (has("tq", w) && livoLand.inText && (hit = livoLand.inText(text)) && hit.list.length === 1 && only(norm(hit.rest).trim().split(" "), ["tq", "f", "wo"])) {
      o = hit.list[0].iso; if (L === "de" && o === "DE") return null;
      a = D.r.filter(function (y) { return y[2] === o && y[3] !== "y" && own(y, w); }).map(function (y) { return y[0]; });
      if (a.length < 3 || a.length > 60) return null;
      return a.length + (L === "fr" ? " : " : ": ") + a.sort(function (p, z) { return p.localeCompare(z, L); }).join(", ") + ".";
    }
    return null;
  };
  // Passt das Wort in der Frage zur Art? "Bundesstaat" zu s und b, "Provinz" zu p ...
  function own(x, w) {
    var t = norm(X[L].t.split("|")["spcrawflgbdy".indexOf(x[3])]).trim().split(" ").pop().slice(0, 4), S = /^(bundesst|bundesl|state|staat|deels|πολιτ|κρατιδ|estad|etat|stat|stan|eyalet|land)/;
    return w.some(function (y) { return rx("tq").test(y) && (y.slice(0, 4) === t || (/[sb]/.test(x[3]) && S.test(y)) || (/[ra]/.test(x[3]) && /^(region|περιφ|regi|bolge|comun|autono|gemeins)/.test(y))); });
  }
  function landName(iso) { try { return new Intl.DisplayNames([LOC[L] || L], { type: "region" }).of(iso); } catch (e) { return (land(iso) || {}).dat || iso; } }
  root.livoRegion.load = function (l) {
    if (!X[l] || JOB[l] || typeof fetch !== "function") return JOB[l] || null;
    return (JOB[l] = fetch("region/" + l + ".json?v=" + VERSION).then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); }).then(function (d) { DATA[l] = index(d, l); }).catch(function () { JOB[l] = null; }));
  };
  root.livoRegion._ = { X: X, AREA: AREA, put: function (l, d) { DATA[l] = index(d, l); }, forget: function () { last = null; } };
})(typeof window !== "undefined" ? window : globalThis);
