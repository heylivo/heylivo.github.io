// heylivo: In welchem Land liegt ein Ort? Für "Frag Livo" (seit 29.12.2026) - auf dem Gerät:
//   "Gehört Bremen zu Deutschland?", "Ist Lyon in Frankreich?", "In welchem Land liegt Thessaloniki?", "Liegt Köln in Bayern?",
//   "Welches Bundesland ist Bremen?", "Wie spät ist es in Bremen?"
// Ort: weather.js (app/orte, Inseln), Länder und Bundesländer: laender.js, Uhrzeit: datefacts.js.
// livoWo(text, s) -> Text, { now, later } (Ort wird erst gesucht) oder null = keine solche Frage.
(function (root) {
  var LOOK = { de: "Ich schaue nach …", en: "Let me check …", el: "Κοιτάζω …", es: "Lo miro …", fr: "Je regarde …", it: "Controllo …", nl: "Ik kijk het na …", pl: "Sprawdzam …", pt: "Estou a ver …", tr: "Bakıyorum …" };
  // is = "Ist X in Y?" (nur größere Orte: "Ist Anna in Spanien?" meint keine Stadt), be = "Liegt / gehört X …?", which = "In welchem Land liegt X?"
  // y / n = Antwort, w = Antwort auf "In welchem Land?"; {p} Ort, {c} richtiges Land
  var T = {
    de: { is: [/^(?:ist|sind|befindet sich) (.+?) (?:in|im|auf) (.+)$/], be: [/^(?:liegt|liegen) (.+?) (?:in|im|auf) (.+)$/, /^(?:gehort|gehoren|zahlt) (.+?) (?:zu|zum|zur) (.+)$/, /^ist (.+?) (?:ein )?teil (?:von|vom|der|des) (.+)$/],
      which: [/^(?:in|zu|auf) (?:welchem|welchen|was fur einem) (?:land|staat) (?:liegt|ist|gehort|befindet sich|findet man) (.+)$/, /^welches land ist (.+)$/, /^welchem land gehort (.+?)(?: an)?$/, /^(.+?) (?:liegt|ist|gehort) (?:in|zu) (?:welchem|welchen) (?:land|staat)$/] },
    en: { is: [/^is (.+?) in (.+)$/], be: [/^(?:is|does) (.+?) (?:located in|part of|situated in|belong to|lie in) (.+)$/],
      which: [/^(?:in )?(?:what|which) country (?:is|does) (.+?)(?: (?:in|located|located in|situated in|belong to|part of))?$/], y: "Yes, {p} is in {c}.", n: "No, {p} is in {c}.", w: "{p} is in {c}." },
    el: { is: [/^(?:ειναι|βρισκεται) (.+?) (?:στη|στην|στο|στον|στα|στισ|στουσ|σε) (.+)$/], be: [/^ανηκει (.+?) (?:στη|στην|στο|στον|στα|στισ|στουσ|σε) (.+)$/],
      which: [/^σε ποια χωρα (?:ειναι|βρισκεται|ανηκει) (.+)$/, /^(?:ποια χωρα|ποιασ χωρασ) ειναι (.+)$/], y: "Ναι. {p}: ανήκει στη χώρα {c}.", n: "Όχι. {p}: ανήκει στη χώρα {c}.", w: "{p}: ανήκει στη χώρα {c}." },
    es: { is: [/^esta (.+?) en (.+)$/, /^(.+?) esta en (.+)$/], be: [/^(?:se encuentra|se situa) (.+?) en (.+)$/, /^(?:pertenece) (.+?) a (.+)$/, /^(.+?) (?:pertenece a|es parte de|forma parte de|es de) (.+)$/],
      which: [/^(?:en|a) que pais (?:esta|se encuentra|queda|pertenece|se situa) (.+)$/, /^de que pais es (.+)$/], y: "Sí, {p} está en {c}.", n: "No, {p} está en {c}.", w: "{p} está en {c}." },
    fr: { is: [/^(?:est ce que |est ce qu )?(.+?) est(?: il| elle)? (?:en|au|aux|a) (.+)$/], be: [/^(?:est ce que |est ce qu )?(.+?) (?:se trouve|se trouve t elle|se trouve t il|est situee?|appartient|appartient il|appartient elle|fait partie|fait elle partie)(?: t il| t elle)? (?:en|au|aux|a|de|du|des) (.+)$/],
      which: [/^(?:dans|a) quel pays (?:est|se trouve|se situe|appartient|est situee?) (.+)$/], y: "Oui, {p} se trouve dans ce pays : {c}.", n: "Non, {p} se trouve dans ce pays : {c}.", w: "{p} se trouve dans ce pays : {c}." },
    it: { is: [/^(.+?) (?:e|si trova) (?:in|nei|negli|nel|nella|a) (.+)$/, /^e (.+?) (?:in|nei|negli|nel|nella) (.+)$/], be: [/^si trova (.+?) (?:in|nei|negli|nel|nella) (.+)$/, /^(.+?) (?:appartiene|fa parte) (?:a|al|alla|all|alle|agli|ai|di|del|della|dell|degli|dei) (.+)$/],
      which: [/^(?:in|a) (?:che|quale) (?:paese|stato|nazione) (?:e|si trova|sta|appartiene) (.+)$/], y: "Sì, {p} si trova in questo paese: {c}.", n: "No, {p} si trova in questo paese: {c}.", w: "{p} si trova in questo paese: {c}." },
    nl: { is: [/^is (.+?) (?:in|op) (.+)$/], be: [/^(?:ligt|liggen) (.+?) (?:in|op) (.+)$/, /^(?:hoort|behoort) (.+?) (?:bij|tot) (.+)$/],
      which: [/^in (?:welk|wat voor) land (?:ligt|is|bevindt zich) (.+)$/, /^bij welk land hoort (.+)$/], y: "Ja, {p} ligt in {c}.", n: "Nee, {p} ligt in {c}.", w: "{p} ligt in {c}." },
    pl: { is: [/^czy (.+?) jest (?:w|we|na) (.+)$/], be: [/^czy (.+?) (?:lezy|znajduje sie) (?:w|we|na) (.+)$/, /^czy (.+?) nalezy do (.+)$/],
      which: [/^(?:w|we) (?:jakim|ktorym) (?:kraju|panstwie) (?:lezy|jest|znajduje sie) (.+)$/, /^do (?:jakiego|ktorego) (?:kraju|panstwa) nalezy (.+)$/], y: "Tak. {p} – kraj: {c}.", n: "Nie. {p} – kraj: {c}.", w: "{p} – kraj: {c}." },
    pt: { is: [/^(.+?) (?:fica|esta) (?:em|no|na|nos|nas) (.+)$/, /^(?:esta) (.+?) (?:em|no|na|nos|nas) (.+)$/], be: [/^(?:fica|situa se) (.+?) (?:em|no|na|nos|nas) (.+)$/, /^(.+?) (?:pertence|faz parte) (?:a|ao|aos|as|de|do|da|dos|das) (.+)$/],
      which: [/^(?:em|a) que pais (?:fica|esta|e|pertence|se situa|se encontra) (.+)$/], y: "Sim. {p} – país: {c}.", n: "Não. {p} – país: {c}.", w: "{p} – país: {c}." },
    tr: { is: [/^(.+?) (\S+?(?: \S+)?) mi$/, /^(.+?) (\S+?(?: \S+)?) mu$/], be: [],
      which: [/^(.+?) hangi ulkede(?:dir)?$/, /^(.+?) hangi ulkeye ait(?:tir)?$/, /^hangi ulkededir (.+)$/], y: "Evet. {p} – ülke: {c}.", n: "Hayır. {p} – ülke: {c}.", w: "{p} – ülke: {c}." }
  };
  // Grenzen und Zugehörigkeit umstritten: hier kein "Nein"
  var OPEN = ["CN TW", "RU UA", "IL PS", "RS XK", "CY TR", "AM AZ", "EH MA", "IN PK", "GE RU", "AR FK"];
  function L() { return typeof LANG === "string" ? LANG : "de"; }
  function norm(t) { // Buchstabe für Buchstabe wie laender.js; Türkisch: "Fransa'da" ohne Endung
    return String(t || "").toLowerCase().replace(/ß/g, "ss").replace(/ı/g, "i").replace(/ł/g, "l").replace(/ς/g, "σ").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9α-ω]+/g, " ").trim();
  }
  // Der Ort so, wie er geschrieben wurde: die Wörter der Frage, deren einfache Form passt
  function said(text, part) {
    var tok = String(text).split(/[\s,;?!¿¡]+/).filter(Boolean), i, j;
    for (i = 0; i < tok.length; i++) for (j = tok.length; j > i; j--) if (norm(tok.slice(i, j).join(" ")) === part) return tok.slice(i, j).join(" ").replace(/[.:]+$/, "");
    return part;
  }
  var HEAD = /^(?:(?:eigentlich|denn|die|der|das|den|stadt|insel|bundesland|the|city|town|island|of|η|ο|το|τα|οι|πολη|νησι|la|las|los|el|isla|ciudad|le|les|l|ville|ile|de|d|il|lo|gli|isola|citta|di|het|stad|eiland|miasto|wyspa|a|os|as|cidade|ilha) )+(?=\S)/;
  function clean(x) { return x.replace(/ (?:eigentlich|denn|bitte|please|heute)$/, ""); }
  function states() { var B = root.livoLand && livoLand.states && livoLand.states(); return B || null; }
  function de(o) { return livoLand.inside(o); } // "in Deutschland", "in der Schweiz", "auf Kreta"
  function up(x) { return x.charAt(0).toUpperCase() + x.slice(1); }
  function fill(t, p, o) { t = t.replace("{p}", up(p)).replace("{c}", o.dat); return L() === "fr" ? t.replace(/ ([:;?!])/g, "\u00a0$1") : t; }
  function find(place, min) {
    var W = root.livoPlaces;
    if (!W || !W.use()) return Promise.resolve(null);
    var short = norm(place).replace(HEAD, ""), list = [{ t: place }];
    if (short !== norm(place)) list.push({ t: said(place, short) });
    return W.firstOf(list).then(function (f) {
      var p = f && f.p;
      if (!p || (min && p.pop !== undefined && p.pop < min)) return null;
      p.o = (livoLand.all() || []).filter(function (o) { return o.iso === p.cc; })[0];
      if (!p.o) return null; // Grönland, Hongkong, Puerto Rico …: gehört nicht einfach zu einem Land der Liste
      return W.every(f.said).then(function (all) { p.also = all.filter(function (x) { return x.pop >= 50; }).map(function (x) { return x.cc; }); return p; });
    });
  }
  // Bundesland einer Stadt (nur Deutsch): aus den Kennzeichen; Stadtstaaten selbst
  function german(place, want) {
    var S = states(), k = norm(place).replace(HEAD, ""), own, st;
    if (!S) return null;
    own = S.names[k];
    st = own ? null : S.town[k];
    if (own) return want === own ? "Ja, " + own + " ist ein Bundesland." : (want ? "Nein, " : "") + own + " ist " + (want ? "ein eigenes" : "selbst ein") + " Bundesland in Deutschland.";
    if (!st) return null;
    var name = up(said(place, k)), wo = st === "Saarland" ? "im Saarland" : st === "Bremen" ? "im Bundesland Bremen" : "in " + st;
    return (want ? (st === want ? "Ja, " : "Nein, ") : "") + name + " liegt " + wo + ".";
  }
  function yesNo(text, x, y, min) {
    var c = livoLand.named(y), l = L(), S = l === "de" ? states() : null, k = x.replace(HEAD, ""), st;
    if (S && S.names[y.replace(HEAD, "")]) return german(said(text, x), S.names[y.replace(HEAD, "")]);
    if (!c || !c.iso) return null;
    st = livoLand.named(x);
    if (S && S.names[k]) { // Bundesland und Staat: "Gehört Bayern zu Deutschland?"
      st = S.names[k];
      if (/^(Bremen|Hamburg|Berlin)$/.test(st)) return (c.iso === "DE" ? "Ja, " : "Nein, ") + st + " liegt in Deutschland und ist ein eigenes Bundesland.";
      return c.iso === "DE" ? "Ja, " + (st === "Saarland" ? "das Saarland" : st) + " ist ein Bundesland in Deutschland." : "Nein, " + (st === "Saarland" ? "das Saarland" : st) + " liegt in Deutschland.";
    }
    if (st && st.iso && !livoLand.region(x)) return null; // zwei Länder
    var p = said(text, x);
    return { now: LOOK[l], later: find(p, min).then(function (f) {
      if (!f) return null;
      var ok = f.cc === c.iso || (f.also || []).indexOf(c.iso) >= 0, pair = [f.cc, c.iso].sort().join(" ");
      if (OPEN.some(function (o) { return o.split(" ").sort().join(" ") === pair; }) || /^(jerusalem|ιερουσαλημ|jerusalen|gerusalemme|jeruzalem|jerozolima|kudus)$/.test(k)) return null;
      if (l === "de") return { text: ok ? "Ja, " + up(f.n) + " liegt " + de(c) + "." : "Nein, " + up(f.n) + " liegt " + de(f.o) + "." };
      return { text: fill(T[l][ok ? "y" : "n"], f.n, ok ? c : f.o) };
    }).catch(function () { return null; }) };
  }
  // ---------- Länder vergleichen, Nachbarländer, Flaggen, "Ist Sydney die Hauptstadt von Australien?" (30.12.2026) ----------
  // Landgrenzen, jedes Land mit seinen Nachbarn (nur Festland und bekannte Fälle; Test: wo.test.mjs prüft beide Richtungen)
  var NEAR = "AL:GR ME MK XK;AD:ES FR;AT:CH CZ DE HU IT LI SI SK;BY:LT LV PL RU UA;BE:DE FR LU NL;BA:HR ME RS;BG:GR MK RO RS TR;HR:BA HU ME RS SI;CZ:AT DE PL SK;DK:DE;EE:LV RU;FI:NO RU SE;FR:AD BE CH DE ES IT LU MC;DE:AT BE CH CZ DK FR LU NL PL;GR:AL BG MK TR;HU:AT HR RO RS SI SK UA;IE:GB;GB:IE;IT:AT CH FR SI SM VA;LV:BY EE LT RU;LI:AT CH;LT:BY LV PL RU;LU:BE DE FR;MD:RO UA;MC:FR;ME:AL BA HR RS XK;NL:BE DE;MK:AL BG GR RS XK;NO:FI RU SE;PL:BY CZ DE LT RU SK UA;PT:ES;RO:BG HU MD RS UA;RS:BA BG HR HU ME MK RO XK;SK:AT CZ HU PL UA;SI:AT HR HU IT;ES:AD FR PT;SE:FI NO;CH:AT DE FR IT LI;UA:BY HU MD PL RO RU SK;SM:IT;VA:IT;TR:AM AZ BG GE GR IQ IR SY;RU:AZ BY CN EE FI GE KP KZ LT LV MN NO PL UA;US:CA MX;CA:US;MX:BZ GT US;BR:AR BO CO GY PE PY SR UY VE;AR:BO BR CL PY UY;CL:AR BO PE;PE:BO BR CL CO EC;CO:BR EC PA PE VE;EG:IL LY SD;MA:DZ;TN:DZ LY;DZ:LY MA ML MR NE TN;IL:EG JO LB SY;JO:IL IQ SA SY;IN:BD BT CN MM NP PK;CN:AF BT IN KG KP KZ LA MM MN NP PK RU TJ VN;TH:KH LA MM MY;VN:CN KH LA;KR:KP;ZA:BW LS MZ NA SZ ZW;KE:ET SO SS TZ UG;TZ:BI CD KE MW MZ RW UG ZM;IR:AF AM AZ IQ PK TM TR;IQ:IR JO KW SA SY TR;SA:AE IQ JO KW OM QA YE;AE:OM SA;ID:MY PG TL;MY:BN ID TH;AU:;NZ:;JP:;IS:;CY:;MT:;CU:;MG:;LK:;PH:;JM:";
  var FLAG = "DE:k r g;AT:r w;CH:r w;IT:e w r;FR:b w r;ES:r y;PT:e r y;GR:b w;NL:r w b;BE:k y r;LU:r w h;GB:b w r;IE:e w o;DK:r w;SE:b y;NO:r w b;FI:w b;IS:b w r;PL:w r;CZ:w r b;SK:w b r;HU:r w e;SI:w b r;HR:r w b;BA:b y w;RS:r b w;ME:r g;MK:r y;AL:r k;BG:w e r;RO:b y r;MD:b y r;UA:b y;RU:w b r;EE:b k w;LV:r w;LT:y e r;TR:r w;CY:w o e;MT:w r;US:r w b;CA:r w;MX:e w r;BR:e y b w;AR:h w y;CL:b w r;CO:y b r;PE:r w;UY:w b y;CU:r w b;JM:e y k;JP:w r;CN:r y;KR:w r b k;IN:o w e b;ID:r w;TH:r w b;VN:r y;AU:b r w;NZ:b r w;EG:r w k;MA:r e;TN:r w;DZ:e w r;ZA:e k y w r b;KE:k r e w;NG:e w;GH:r y e k;SN:e y r;SA:e w;AE:r e w k;IL:w b;IQ:r w k e;IR:e w r;PK:e w";
  // Farben: k schwarz, r rot, g gold, w weiß, b blau, e grün, y gelb, o orange, h hellblau
  var C = {
    de: { col: "schwarz rot gold weiß blau grün gelb orange hellblau", yes: "Ja", no: "Nein", and: " und ", near: "nachbarl\\S*|nachbarstaat\\S*|grenzt|grenzen|angrenz\\S*", none: "{x} hat keine Landgrenze zu einem anderen Land.", flag: "flagge|fahne", big: "grosser|kleiner|flache", pop: "mehr einwohner|mehr menschen|einwohnerstarker|weniger einwohner", cap: "hauptstadt", capQ: /^ist /, less: "kleiner|weniger" },
    en: { col: "black red gold white blue green yellow orange light~blue", yes: "Yes", no: "No", and: " and ", near: "border|borders|bordering|neighbou?r\\S*", none: "{x} has no land border with another country.", flag: "flag", big: "bigger|larger|smaller", pop: "more people|more inhabitants|higher population|bigger population|larger population|more populous|fewer people", cap: "capital(?: city)?", capQ: /^is /, less: "smaller|fewer" },
    el: { col: "μαύρο κόκκινο χρυσό λευκό μπλε πράσινο κίτρινο πορτοκαλί γαλάζιο", yes: "Ναι", no: "Όχι", and: " και ", near: "συνορευ\\S*|γειτονικ\\S*|συνορα", none: "{x}: δεν έχει χερσαία σύνορα με άλλη χώρα.", flag: "σημαια\\S*", big: "μεγαλυτερ\\S*|μικροτερ\\S*", pop: "περισσοτερ\\S* κατοικ\\S*|μεγαλυτερ\\S* πληθυσμ\\S*|λιγοτερ\\S* κατοικ\\S*", cap: "πρωτευουσα", capQ: /^ειναι /, less: "μικροτερ\\S*|λιγοτερ\\S*" },
    es: { col: "negro rojo dorado blanco azul verde amarillo naranja celeste", yes: "Sí", no: "No", and: " y ", near: "limita|limitan|frontera|fronteras|vecinos", none: "{x} no tiene frontera terrestre con otro país.", flag: "bandera", big: "mas grande|mayor|mas pequen[oa]|menor", pop: "mas habitantes|mas poblacion|mas gente|menos habitantes", cap: "capital", capQ: /^(?:es |\S+(?: \S+)? es la )/, less: "pequen[oa]|menor|menos" },
    fr: { col: "noir rouge or blanc bleu vert jaune orange bleu~ciel", yes: "Oui", no: "Non", and: " et ", near: "frontiere\\S*|voisins?|limitrophes?", none: "{x} : pas de frontière terrestre avec un autre pays.", flag: "drapeau", big: "plus grande?|plus petite?", pop: "plus d habitants|plus peuplee?|moins d habitants", cap: "capitale", capQ: /(?:^est |^est ce | est la | est elle la )/, less: "petite?|moins" },
    it: { col: "nero rosso oro bianco blu verde giallo arancione azzurro", yes: "Sì", no: "No", and: " e ", near: "confina|confinano|confini|confinanti|vicini", none: "{x} non ha confini di terra con altri paesi.", flag: "bandiera", big: "piu grande|piu piccol[oa]", pop: "piu abitanti|piu popolat[oa]|meno abitanti", cap: "capitale", capQ: /(?:^e | e la )/, less: "piccol[oa]|meno" },
    nl: { col: "zwart rood goud wit blauw groen geel oranje lichtblauw", yes: "Ja", no: "Nee", and: " en ", near: "buurland\\S*|grenst|grenzen", none: "{x} heeft geen landgrens met een ander land.", flag: "vlag", big: "groter|kleiner", pop: "meer inwoners|meer mensen|minder inwoners", cap: "hoofdstad", capQ: /^is /, less: "kleiner|minder" },
    pl: { col: "czarny czerwony złoty biały niebieski zielony żółty pomarańczowy błękitny", yes: "Tak", no: "Nie", and: " i ", near: "graniczy|granicza|sasiad\\S*|sasiedzi", none: "{x}: brak granicy lądowej z innym krajem.", flag: "flag\\S*", big: "wieksz\\S*|mniejsz\\S*", pop: "wiecej (?:mieszkancow|ludzi)|mniej mieszkancow", cap: "stolic\\S*", capQ: /^czy /, less: "mniejsz\\S*|mniej" },
    pt: { col: "preto vermelho dourado branco azul verde amarelo laranja azul-claro", yes: "Sim", no: "Não", and: " e ", near: "fronteira|fronteiras|vizinhos", none: "{x} não tem fronteira terrestre com outro país.", flag: "bandeira", big: "maior|menor", pop: "mais habitantes|mais populacao|mais gente|menos habitantes", cap: "capital", capQ: /(?:^e | e a )/, less: "menor|menos" },
    tr: { col: "siyah kırmızı altın beyaz mavi yeşil sarı turuncu açık~mavi", yes: "Evet", no: "Hayır", and: " ve ", near: "komsu\\S*|sinir\\S*", none: "{x}: başka bir ülkeyle kara sınırı yok.", flag: "bayra\\S*", big: "buyuk|kucuk", pop: "nufus\\S*", cap: "baskent\\S*", capQ: / m[iu]$/, less: "kucuk|az" }
  };
  function table(t) { var o = {}; t.split(";").forEach(function (x) { var p = x.split(":"); o[p[0]] = p[1] ? p[1].split(" ") : []; }); return o; }
  function join(a, and) { return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + and + a[a.length - 1]; }
  function lands(isos) { // Namen der Länder in der Sprache der App, auch für Zwergstaaten
    var D = null; try { D = new Intl.DisplayNames([L()], { type: "region" }); } catch (e) {}
    return isos.map(function (i) { var o = livoLand.byIso(i); return o ? (L() === "de" ? livoLand.nom(o) : o.dat) : D ? D.of(i) : ""; }).filter(Boolean);
  }
  function count(n, l) { var m = n >= 1e6, v = m ? Math.round(n / 1e5) / 10 : Math.round(n / 1000) * 1000; if (m && v >= 10) v = Math.round(v); return v.toLocaleString({ de: "de-DE", en: "en-GB", el: "el-GR", es: "es-ES", fr: "fr-FR", it: "it-IT", nl: "nl-NL", pl: "pl-PL", pt: "pt-PT", tr: "tr-TR" }[l]) + (m ? " " + { de: "Millionen", en: "million", el: "εκατομμύρια", es: "millones", fr: "millions", it: "milioni", nl: "miljoen", pl: "mln", pt: "milhões", tr: "milyon" }[l] : ""); }
  function world(text, s) {
    var l = L(), X = C[l], N = root.livoLand, f, a, b, w = function (k) { return new RegExp("(^| )(?:" + X[k] + ")(?= |$)").test(s); };
    if (!X || !N.inText || s.split(" ").length > 14) return null;
    var near = w("near"), flag = w("flag"), pop = w("pop"), big = w("big"), cap = w("cap") && X.capQ.test(s);
    if (!near && !flag && !pop && !big && !cap) return null;
    f = N.inText(text); if (!f || !f.list.length) return null;
    a = f.list[0]; b = f.list[1];
    var over = f.rest.split(" ").filter(function (x) { return x.length > 3; }).length;
    if (near && !b && over < 5) {
      var P = table(NEAR)[a.iso]; if (!P) return null;
      return P.length ? up(l === "de" ? "An " + (a.art ? a.dat.replace(/^der /, "die ").replace(/^dem /, a.neutral ? "das " : "den ").replace(/^den /, "die ") : a.n) + (P.length > 1 ? " grenzen " : " grenzt ") + join(lands(P), X.and) + "." : a.dat + ": " + join(lands(P), X.and) + ".") : up(X.none.replace("{x}", l === "de" ? N.nom(a) : a.dat));
    }
    if (near && b && over < 4) { P = table(NEAR); if (!P[a.iso] && !P[b.iso]) return null; var ok = (P[a.iso] || []).indexOf(b.iso) >= 0 || (P[b.iso] || []).indexOf(a.iso) >= 0;
      return (ok ? X.yes : X.no) + (P[a.iso] && P[a.iso].length ? ". " + world2(a, P[a.iso], X) : "."); }
    if (flag && !b && over < 4) { var F = table(FLAG)[a.iso]; if (!F) return null; var col = X.col.split(" ").map(function (x) { return x.replace("~", " "); }), names = join(F.map(function (k) { return col["krgwbeyoh".indexOf(k)]; }), X.and); return l === "de" ? "Die Flagge " + N.of(a) + " ist " + names + "." : up(a.dat) + ": " + names + "."; }
    if (cap && !b && over < 4) {
      var c = norm(a.cap), other = f.rest.replace(new RegExp("(^| )(?:" + X.cap + ")(?= |$)"), " ");
      if ((" " + norm(text) + " ").indexOf(" " + c.slice(0, Math.max(4, c.length - 2))) >= 0) return X.yes + ", " + (l === "de" ? "d" + N.capital(a).slice(1) : N.capital(a).charAt(0) === "T" && l === "en" ? "t" + N.capital(a).slice(1) : N.capital(a));
      if (!other.split(" ").some(function (x) { return x.length > 2 && new RegExp("(^|[\\s])" + x.slice(0, 2), "i").test(norm(text)) && !/^(?:ist|die|von|der|the|est|que|czy|και|την|τησ|είναι|ειναι|van|una|del|dell|della|des|det|het)$/.test(x); })) return null;
      return X.no + ", " + (l === "de" ? "d" + N.capital(a).slice(1) : l === "en" ? "t" + N.capital(a).slice(1) : N.capital(a));
    }
    if ((pop || big) && b && !f.list[2] && over < 7) {
      var key = pop ? "pop" : "area", x = a[key] >= b[key] ? a : b, y = x === a ? b : a, less = w("less"), ask = /^(?:ist|hat|is|has|does|ειναι|εχει|czy|heeft|tem|tiene|es|e|ha|est|a) /.test(s) && !/(^| )(?:oder|or|ou|o|of|czy .*czy|lub|mi .*yoksa)(?= )/.test(s) && !/ (?:ή) /.test(text.toLowerCase());
      var unit = function (o) { return pop ? count(o.pop, l) : N.num(o.area, 1) + " km²"; };
      if (l === "de") {
        var hat = function (o) { return /^den /.test(o.dat) ? "haben" : "hat"; }, sind = function (o) { return /^den /.test(o.dat) ? "sind" : "ist"; }, u = function (o) { return pop ? count(o.pop, l) : N.num(o.area, 1) + " Quadratkilometer"; }, z = less ? y : x, v = z === x ? y : x;
        return (ask ? ((less ? a === y : a === x) ? "Ja, " : "Nein, ") : "") + (ask ? N.nom(z) : up(N.nom(z))) + " " + (pop ? hat(z) + " " + (less ? "weniger" : "mehr") + " Einwohner" : sind(z) + " " + (less ? "kleiner" : "größer")) + ": etwa " + u(z) + ", " + N.nom(v) + " etwa " + u(v) + ".";
      }
      return (ask ? ((less ? a === y : a === x) ? X.yes : X.no) + ". " : "") + up((less ? y : x).dat) + ": " + unit(less ? y : x) + ", " + (less ? x : y).dat + ": " + unit(less ? x : y) + ".";
    }
    return null;
  }
  function world2(a, P, X) { return up(L() === "de" ? "An " + (a.art ? a.dat.replace(/^der /, "die ").replace(/^dem /, "den ").replace(/^den /, "die ") : a.n) + (P.length > 1 ? " grenzen " : " grenzt ") + join(lands(P), X.and) + "." : a.dat + ": " + join(lands(P), X.and) + "."); }
  // "Ist Berlin größer als München?", "Liegt Hamburg nördlich von München?" - beide Orte suchen
  var CITY = {
    de: { big: /^(?:ist|was ist|welche stadt ist|wer ist) (.+?) (grosser|kleiner) als (.+)$/, or: /^(?:was|welche stadt|wer) ist (grosser|kleiner) (.+?) oder (.+)$/, dir: /^liegt (.+?) (nordlich|sudlich|westlich|ostlich) von (.+)$/, words: "nordlich sudlich westlich ostlich", say: ["nördlich", "südlich", "westlich", "östlich"], small: "kleiner", bigT: "{y}{a} hat {w} Einwohner als {b}.", more: ["mehr", "weniger"], dirT: "{y}{a} liegt {d} von {b}." },
    en: { big: /^is (.+?) (bigger|larger|smaller) than (.+)$/, or: /^(?:what|which|which city) is (bigger|larger|smaller) (.+?) or (.+)$/, dir: /^is (.+?) (north|south|west|east) of (.+)$/, words: "north south west east", say: ["north", "south", "west", "east"], small: "smaller", bigT: "{y}{a} has {w} inhabitants than {b}.", more: ["more", "fewer"], dirT: "{y}{a} is {d} of {b}." },
    el: { big: /^ειναι (.+?) (μεγαλυτερ\S*|μικροτερ\S*) απο (.+)$/, dir: /^(?:ειναι|βρισκεται) (.+?) (βορεια|νοτια|δυτικα|ανατολικα) (?:απο|του|τησ) (.+)$/, words: "βορεια νοτια δυτικα ανατολικα", say: ["βόρεια", "νότια", "δυτικά", "ανατολικά"], small: "μικροτερ", bigT: "{y}{a}: {w} κάτοικοι από {b}.", more: ["περισσότεροι", "λιγότεροι"], dirT: "{y}{a} – {d} από {b}." }
  };
  function cities(text, s) {
    var l = L(), X = CITY[l], m, a, b, kind, word;
    if (!X) return null;
    if ((m = X.big.exec(s))) { a = m[1]; word = m[2]; b = m[3]; kind = "big"; } else if (X.or && (m = X.or.exec(s))) { a = m[2]; word = m[1]; b = m[3]; kind = "or"; } else if ((m = X.dir.exec(s))) { a = m[1]; word = m[2]; b = m[3]; kind = "dir"; } else return null;
    if (/^\d/.test(a) || /^\d/.test(b)) return null;
    return { now: LOOK[l], later: Promise.all([find(said(text, a), 20), find(said(text, b), 20)]).then(function (f) {
      var p = f[0], q = f[1], ok = null, d = X.words.split(" ").indexOf(word), t;
      if (!p || !q || (p.lat === q.lat && p.lon === q.lon)) return null;
      if (kind === "dir") {
        var dLat = p.lat - q.lat, dLon = p.lon - q.lon;
        if (Math.abs(d < 2 ? dLat : dLon) < 0.15) return null;
        ok = [dLat > 0, dLat < 0, dLon < 0, dLon > 0][d]; if (!ok) d = d ^ 1;
        t = X.dirT.replace("{d}", X.say[d]);
      } else {
        if (!p.pop || !q.pop || Math.abs(p.pop - q.pop) < 0.12 * Math.max(p.pop, q.pop)) return null; // die Zahlen sind gerundet und nicht ganz neu
        if (kind === "big") ok = word.indexOf(X.small) === 0 ? p.pop < q.pop : p.pop > q.pop;
        if (kind === "or" && (p.pop > q.pop) === (word.indexOf(X.small) === 0)) { t = p; p = q; q = t; }
        t = X.bigT.replace("{w}", X.more[p.pop > q.pop ? 0 : 1]);
      }
      return { text: t.replace("{y}", ok === null ? "" : (ok ? C[l].yes : C[l].no) + (l === "el" ? ". " : ", ")).replace("{a}", up(p.n)).replace("{b}", up(q.n)) };
    }).catch(function () { return null; }) };
  }
  root.livoWoTest = { near: table(NEAR), flag: table(FLAG) };
  root.livoWo = function (text, after) {
    var l = L(), X = T[l], N = root.livoLand, s = clean(norm(text)), i, m, r;
    if (!X || !N || !N.named || !N.all() || !s || s.length > 90) return null;
    if (!after) {
      if ((r = world(text, s))) return r;
      if ((r = cities(text, s))) return r;
      if (l === "de") {
        if ((m = /^(?:in|zu) (?:welchem|welchen) bundesland (?:liegt|ist|gehort|befindet sich) (.+)$/.exec(s)) || (m = /^(?:welches|was fur ein) bundesland (?:ist|hat) (.+)$/.exec(s))) return german(said(text, m[1]), "");
        if ((m = /^(?:ist|sind) (.+) ein (?:eigenes )?bundesland$/.exec(s)) && states() && (r = m[1].replace(HEAD, ""))) return states().names[r] ? "Ja, " + states().names[r] + " ist eines der 16 Bundesländer in Deutschland." : states().town[r] ? "Nein, " + german(said(text, r), "") : null;
        if ((m = /^was ist (.+)$/.exec(s)) && states() && (r = states().names[m[1].replace(HEAD, "")])) return /^(Bremen|Hamburg|Berlin)$/.test(r) ? r + " ist eine Stadt und zugleich ein Bundesland in Deutschland." : (r === "Saarland" ? "Das Saarland" : r) + " ist ein Bundesland in Deutschland.";
      }
      if (l === "tr" && (m = /^(.+?) (.+?)(?:['’]?n?[dt][ae]) m[iıuü]$/.exec(String(text).toLowerCase().replace(/[?!.]/g, "").trim()))) { // "Lyon Fransa'da mı?"
        for (i = 1, r = norm(m[1] + " " + m[2]).split(" "); i < r.length; i++) if (livoLand.named(r.slice(i).join(" "))) return yesNo(text, r.slice(0, i).join(" "), r.slice(i).join(" "), 100);
        return null;
      }
      for (i = 0; i < X.be.length; i++) if ((m = X.be[i].exec(s)) && (r = yesNo(text, m[1], m[2], 0))) return r;
      for (i = 0; i < X.is.length; i++) if (l !== "tr" && (m = X.is[i].exec(s)) && (r = yesNo(text, m[1], m[2], 100))) return r;
      return null;
    }
    for (i = 0; i < X.which.length; i++) if ((m = X.which[i].exec(s))) {
      r = m[1].replace(HEAD, "");
      if (l === "de" && states() && states().names[r]) return /^(bremen|hamburg|berlin)$/.test(r) ? states().names[r] + " liegt in Deutschland und ist ein eigenes Bundesland." : (states().names[r] === "Saarland" ? "Das Saarland" : states().names[r]) + " ist ein Bundesland in Deutschland.";
      if (N.named(m[1]) && !N.region(m[1])) return null;
      return { now: LOOK[l], later: find(said(text, m[1]), 0).then(function (f) {
        return !f || /^(jerusalem|jerozolima|jeruzalem|gerusalemme|jerusalen|kudus|ιερουσαλημ)$/.test(r) ? null : { text: l === "de" ? up(f.n) + " liegt " + de(f.o) + "." : fill(X.w, f.n, f.o) };
      }).catch(function () { return null; }) };
    }
    // "Wie spät ist es in Bremen?": datefacts.js kennt nur Orte mit eigener Uhrzeit - den Ort suchen
    var D = root.livoDates, W = root.livoPlaces, list;
    if (D && D.lost && D.lost(text) && W && W.use() && (list = W.phrasesIn(text).filter(function (x) { return x.prep; })).length) return { now: LOOK[l], later: W.firstOf(list).then(function (f) {
      var t = f && D.nowIn(text, f.p.tz, f.said);
      return { text: t || D.lost(text) };
    }).catch(function () { return { text: D.lost(text) }; }) };
    return null;
  };
})(typeof window !== "undefined" ? window : globalThis);
