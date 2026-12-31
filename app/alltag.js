// heylivo: Regeln aus der Auswertung der ersten Testwoche für "Frag Livo" (27.12.2026) - auf dem Gerät:
//   klar   hört sich verhört an: "Was was kann dieser ab" -> "Was kann diese App", "frag lieber" -> "Frag Livo"
//   ort    "Wie viele Einwohner hat Rhodos?", "Ist Dortmund eine Stadt?" (Orte: app/orte aus GeoNames, Inseln: Wikidata)
//   kilo   "Was ist das ideale Gewicht bei 1,80 m?" (BMI 18,5 bis 25, Erwachsene)
//   land   "Was kannst du mir über Spanien sagen?" (laender.js: Hauptstadt, Einwohner, Währung)
//   odd    "Ist der Mond größer als die Sonne?": Ein Eintrag, in dem der Vergleich nicht vorkommt, ist keine Antwort darauf
// Es muss immer der GANZE Satz passen, sonst null und es geht weiter wie bisher. In index.html NACH laender.js und weather.js.
(function (root) {
  // Einwohner der Inseln aus inseln.js (Schlüssel = erster Name dort), Wikidata (CC0); Länder und alte Zahlen fehlen mit Absicht
  var ISLE = "kreta=624.4k|santorin=17.4k|korfu=100.9k|rhodos=125.1k|kos=33.4k|zakynthos=41.2k|naxos=17.9k|paros=13.7k|samos=32.6k|lesbos=83.8k|chios=51.9k|kefalonia=36.1k|lefkada=22.7k|thasos=13.1k|alonnisos=3138|patmos=3047|symi=2590|tilos=780|nisyros=1008|kastelorizo=582|ikaria=8843|syros=21.1k|tinos=8934|kea=2394|anafi=270|limnos=16.7k|samothraki=2600|angistri=1142|lipsi=790|gavdos=208|meganisi=927|agina=13.1k|hydra=1966|salamis=39.2k|euboa=191.2k|kythira=3605|ithaka=3231|paxos=2300|mallorca=949k|menorca=100.3k|ibiza=161.5k|formentera=11.9k|balearische inseln=1221.4k|teneriffa=955.1k|gran canaria=863.9k|lanzarote=163.5k|fuerteventura=127k|la palma=86.2k|la gomera=22.4k|el hierro=11.8k|kanarische inseln=2228.9k|sizilien=4983.5k|sardinien=1628.4k|elba=32k|capri=12.9k|ischia=62k|lampedusa=6299|stromboli=450|korsika=361.7k|madeira=250.8k|porto santo=6916|azoren=236.4k|sao miguel=138.6k|terceira=54.6k|faial=14.3k|malta=553.2k|gozo=31.4k|zypern=1345k|rugen=67.5k|usedom=76.5k|sylt=13.6k|fohr=8488|amrum=2331|spiekeroog=648|baltrum=485|helgoland=1297|hiddensee=912|bornholm=39.6k|gotland=60.1k|oland=25.2k|texel=13.7k|terschelling=4870|ameland=3746|vlieland=1194|wollin=30k|jersey=103.3k|guernsey=64k|isle of wight=140.8k|isle of man=84.5k|skye=10k|orkney=22.3k|shetlandinseln=22.9k|oleron=21.8k|belle ile=5426|island=376.2k|faroer=54.1k|brac=14.4k|losinj=9587|cres=3079|mljet=1088|bozcaada=3023|gokceada=9783|buyukada=7335|bali=4433.3k|phuket=418.8k|ko samui=62.5k|ko pha ngan=13.7k|seychellen=119.8k|hawaii=1455.3k|barbados=303.4k|aruba=106.7k|curacao=152.8k|kuba=10986k|sri lanka=22037k|fidschi=926.3k|bahamas=399.4k|bermuda=63.2k|puerto rico=3285.9k|bora bora=10.6k|reunion=901.7k|martinique=359.4k|guadeloupe=386.8k|kapverden=556k|langkawi=64.8k";
  var T = {
    de: { pop: [/^wie viele? (?:einwohner|menschen|leute|bewohner) (?:hat|leben in|wohnen in|leben auf|wohnen auf|gibt es in|gibt es auf|sind in) (?:die stadt |die insel |der stadt |der insel )?(.+)$/, /^(?:wie hoch ist die |was ist die |wie gross ist die )?(?:einwohnerzahl|bevolkerung) (?:von|in|auf) (?:der stadt |der insel )?(.+)$/, /^(.+) (?:einwohner|einwohnerzahl)$/],
      is: /^ist (.+?) (?:eigentlich |wirklich |auch )?eine (?:echte |richtige )?(stadt|grossstadt|insel)$/, isle: /insel/, big: /gross/,
      p: "{c} hat rund {n} Einwohner.", yes: "Ja. ", i: "{c} ist eine Insel.", nb: "Nein. {c} hat rund {n} Einwohner. Großstädte haben mindestens 100.000.", m: " Millionen", bad: /^(?:die|der|das|dem|den|mein\S*|dein\S*|unser\S*|ein|eine|einem|einer|es|hier|dort|du|wie|was)( |$)/,
      w: /(?:ideal|normal|wunsch)\S*\s?gewicht|gewicht.*ideal|(?:wie viel|was) (?:soll|sollte|darf|muss) .*wiegen/, kg: "Mit {h} m gelten für Erwachsene etwa {a} bis {b} Kilo als normal. Das entspricht einem BMI von 18,5 bis 25. Viele Muskeln verschieben das.",
      tell: /^(?:was (?:kannst du mir|weisst du|kannst du) (?:alles )?(?:uber|von|zu)|erzahle? (?:mir )?(?:bitte )?(?:mal )?(?:was |etwas |mehr )?(?:uber|von)) (.+?)(?: sagen| erzahlen)?$/, ask: ["hauptstadt von ", "einwohner von ", "wahrung von "],
      cmp: /(?:^| )(\S{3,}er) als /, usa: /^(?:amerika|usa|den usa|die usa)$/, us: "USA" },
    en: { pop: [/^how many (?:people|inhabitants|residents) (?:live in|live on|are there in|are there on|are in) (?:the city of |the island of )?(.+)$/, /^how many (?:people|inhabitants|residents) does (.+) have$/, /^(?:what is the |what s the |whats the )?population (?:of|in) (.+)$/, /^(.+) population$/],
      is: /^is (.+?) (?:really |actually )?an? (city|town|island)$/, isle: /island/, p: "{c} has about {n} inhabitants.", yes: "Yes. ", i: "{c} is an island.", m: " million", bad: /^(?:the|my|your|our|a|an|this|that|it|there|here|you)( |$)/,
      w: /(?:ideal|healthy|normal|right) weight|how much should .*weigh/, kg: "At {h} m, about {a} to {b} kilos is considered normal for adults. That is a BMI of 18.5 to 25. A lot of muscle shifts this.",
      tell: /^(?:what (?:can you tell me|do you know)|tell me (?:something |more )?) ?about (.+)$/, ask: ["capital of ", "population of ", "currency of "],
      cmp: /(?:^| )(\S{3,}er) than | more (\S+) than /, usa: /^(?:america|usa|the usa|the united states)$/, us: "the USA" },
    el: { pop: [/^ποσουσ κατοικουσ εχει (?:η |ο |το |τα |οι )?(?:πολη |νησι )?(.+)$/, /^ποσοι (?:ανθρωποι |κατοικοι )?(?:μενουν|ζουν|κατοικουν) (?:στην|στη|στο|στον|στα|στισ|στουσ) (.+)$/, /^(?:ποιοσ ειναι ο |τι )?πληθυσμο[σ]? (?:εχει )?(?:τησ |του |των |η |ο |το )?(.+)$/],
      is: /^ειναι (?:η |ο |το |τα |οι )?(.+?) (πολη|νησι)$/, isle: /νησι/, p: "{c}: περίπου {n} κάτοικοι.", yes: "Ναι. ", i: "{c}: είναι νησί.", m: " εκατομμύρια", bad: /^(?:η|ο|το|τα|οι|μια|ενα|αυτο|αυτη|εδω)( |$)/,
      w: /(?:ιδανικο|κανονικο|φυσιολογικο) (?:μου )?βαροσ|ποσο πρεπει να ζυγιζ/, kg: "Με ύψος {h} μ., για ενήλικες θεωρούνται φυσιολογικά περίπου {a} έως {b} κιλά. Αυτό είναι ΔΜΣ 18,5 έως 25. Οι πολλοί μύες το αλλάζουν.",
      tell: /^(?:τι (?:ξερεισ|μπορεισ να μου πεισ)|πεσ μου (?:κατι |περισσοτερα )?) ?για (?:την |τη |τον |το |τα |τισ |τουσ )?(.+)$/, ask: ["πρωτευουσα ", "πληθυσμοσ ", "νομισμα "],
      cmp: /(?:^| )πιο (\S+) απο |(?:^| )(\S+τερ(?:οσ|η|ο|οι|εσ|α)) απο /, usa: /^(?:αμερικη|ηπα)$/, us: "ΗΠΑ" },
    es: { pop: [/^cuantos habitantes (?:tiene|hay en) (?:la ciudad de |la isla de )?(.+)$/, /^cuant(?:a|as|os) (?:gente|personas|habitantes) (?:vive|viven|hay) en (.+)$/, /^(?:cual es la )?poblacion (?:de|en) (.+)$/],
      is: /^(?:es )?(.+?) (?:es )?una (ciudad|isla)$/, isle: /isla/, p: "{c} tiene unos {n} habitantes.", yes: "Sí. ", i: "{c} es una isla.", m: " millones de", bad: /^(?:el|mi|tu|su|un|una|este|esta|eso|esto|aqui)( |$)/,
      w: /peso (?:ideal|normal|saludable)|cuanto (?:debo|deberia|debe) pesar/, kg: "Con {h} m, en adultos se consideran normales entre {a} y {b} kilos. Equivale a un IMC de 18,5 a 25. Con mucho músculo cambia.",
      tell: /^(?:que (?:me puedes contar|puedes contarme|me puedes decir|puedes decirme|sabes)|cuentame (?:algo |mas )?|hablame) ?(?:de|sobre) (.+)$/, ask: ["capital de ", "poblacion de ", "moneda de "],
      cmp: /(?:^| )mas (\S+) que |(?:^| )(mayor|menor|mejor|peor) que /, usa: /^(?:america|estados unidos|los estados unidos|eeuu)$/, us: "Estados Unidos" },
    fr: { pop: [/^combien (?:d habitants|de personnes|de gens) (?:a|compte|habitent a|vivent a|habitent en|vivent en|habitent sur|vivent sur|y a t il a|y a t il en|il y a a) (?:la ville de |l ile de )?(.+)$/, /^(.+?) (?:a|compte) combien d habitants$/, /^(?:quelle est la |c est quoi la )?population (?:de la ville de|de|d|a) (.+)$/],
      is: /^(?:est ce que )?(.+?) est (?:elle |il )?(?:vraiment )?une (ville|ile)$/, isle: /ile/, p: "{c} : environ {n} habitants.", yes: "Oui. ", i: "{c} est une île.", m: " millions d’", bad: /^(?:le|la|les|l|mon|ma|ton|ta|un|une|ce|cette|ca|c|ici)( |$)/,
      w: /poids (?:ideal|normal|sante)|combien (?:dois|devrais|doit|devrait) .*peser/, kg: "Pour {h} m, on considère comme normal environ {a} à {b} kilos chez l’adulte. Cela correspond à un IMC de 18,5 à 25. Beaucoup de muscle change ce chiffre.",
      tell: /^(?:que (?:peux tu me dire|pouvez vous me dire|sais tu|savez vous)|(?:parle|parlez|raconte|racontez) moi) ?(?:sur|de|a propos de|au sujet de) (.+)$/, ask: ["capitale ", "population ", "monnaie "],
      cmp: /(?:^| )plus (\S+) que |(?:^| )(meilleur|meilleure|pire) que /, usa: /^(?:l amerique|amerique|etats unis|les etats unis|usa)$/, us: "États-Unis" },
    it: { pop: [/^quanti abitanti (?:ha|ci sono a|ci sono in|conta|fa) (?:la citta di |l isola di )?(.+)$/, /^quant[ae] (?:gente|persone) (?:vive|vivono|abita|abitano) (?:a|ad|in|su) (.+)$/, /^(?:qual e la |quale la )?popolazione (?:di|a|in) (.+)$/],
      is: /^(?:e )?(.+?) (?:e )?una (citta|isola)$/, isle: /isola/, p: "{c}: circa {n} abitanti.", yes: "Sì. ", i: "{c} è un’isola.", m: " milioni di", bad: /^(?:il|lo|i|gli|le|mio|mia|la mia|un|una|questo|questa|qui)( |$)/,
      w: /peso (?:ideale|normale|forma)|quanto (?:devo|dovrei|deve|dovrebbe) pesare/, kg: "Con {h} m, per gli adulti sono considerati normali circa {a}-{b} chili. Corrisponde a un IMC da 18,5 a 25. Molta massa muscolare cambia il dato.",
      tell: /^(?:(?:che )?cosa (?:sai|puoi dirmi|mi puoi dire)|che (?:sai|puoi dirmi)|dimmi (?:qualcosa )?|parlami|raccontami (?:qualcosa )?) ?(?:di|del|della|dell|degli|su|sul|sulla|sull|sugli|sui) (.+)$/, ask: ["capitale ", "popolazione ", "moneta "],
      cmp: /(?:^| )piu (\S+) (?:di|del|della|dell|dei|delle|degli|che) |(?:^| )(migliore|peggiore|maggiore|minore) (?:di|del|della) /, usa: /^(?:america|stati uniti|usa)$/, us: "Stati Uniti" },
    nl: { pop: [/^hoeveel (?:inwoners|mensen|bewoners) (?:heeft|telt|wonen er in|wonen in|wonen er op|wonen op|leven er in|leven in|zijn er in) (?:de stad |het eiland )?(.+)$/, /^(?:wat is (?:de|het) |hoe groot is de )?(?:bevolking|inwoneraantal|inwonertal|aantal inwoners) (?:van|in) (.+)$/, /^(.+) inwoners$/],
      is: /^is (.+?) (?:eigenlijk |echt )?een (stad|eiland)$/, isle: /eiland/, p: "{c} heeft ongeveer {n} inwoners.", yes: "Ja. ", i: "{c} is een eiland.", m: " miljoen", bad: /^(?:de|het|een|mijn|jouw|dit|dat|deze|hier|daar)( |$)/,
      w: /(?:ideaal|ideale|normaal|gezond|streef)\s?gewicht|hoeveel (?:moet|mag|zou) .*wegen/, kg: "Bij {h} m geldt voor volwassenen ongeveer {a} tot {b} kilo als normaal. Dat is een BMI van 18,5 tot 25. Met veel spieren ligt het anders.",
      tell: /^(?:wat (?:kun je me|kan je me|weet je|kun je mij)(?: allemaal)?(?: vertellen)?|vertel (?:me |mij )?(?:iets |wat |meer )?) ?over (.+?)(?: vertellen)?$/, ask: ["hoofdstad van ", "inwoners van ", "munt van "],
      cmp: /(?:^| )(\S{3,}er) dan /, usa: /^(?:amerika|usa|de vs|vs|de verenigde staten)$/, us: "de Verenigde Staten" },
    pl: { pop: [/^ilu (?:mieszkancow|ludzi) (?:ma|liczy|mieszka w|mieszka we|mieszka na|zyje w|zyje na|jest w) (?:miasto |wyspa )?(.+)$/, /^(?:jaka jest |jaka ma )?(?:ludnosc|populacja|liczba mieszkancow) (.+)$/],
      is: /^czy (.+?) (?:to|jest) (miasto|miastem|wyspa)$/, isle: /wysp/, p: "{c} – liczba mieszkańców: około {n}.", yes: "Tak. ", i: "{c} to wyspa.", m: " mln", bad: /^(?:ma|moj|moja|moje|to|ten|ta|tu|tam|jest)( |$)/,
      w: /(?:idealna|prawidlowa|odpowiednia) (?:waga|masa)|ile powin\S* wazyc/, kg: "Przy wzroście {h} m u dorosłych za prawidłowe uważa się około {a}–{b} kg. To BMI od 18,5 do 25. Duża ilość mięśni to zmienia.",
      tell: /^(?:co (?:wiesz|mozesz mi powiedziec|mozesz powiedziec)|(?:opowiedz|powiedz) mi (?:cos |wiecej )?) ?o (.+)$/, ask: ["stolica ", "ludnosc ", "waluta "],
      cmp: /(?:^| )(\S+sz[yae]|\S+iej) (?:niz|od) /, usa: /^(?:ameryce|ameryka|usa|stanach zjednoczonych)$/, us: "USA" },
    pt: { pop: [/^quantos habitantes (?:tem|ha em|vivem em) (?:a cidade de |a ilha de |a ilha da )?(.+)$/, /^quant(?:a|as|os) (?:gente|pessoas|habitantes) (?:vive|vivem|mora|moram|ha) (?:em|no|na) (.+)$/, /^(?:qual e a )?populacao (?:de|do|da|em) (.+)$/],
      is: /^(.+?) e (?:mesmo )?uma (cidade|ilha)$/, isle: /ilha/, p: "{c}: cerca de {n} habitantes.", yes: "Sim. ", i: "{c} é uma ilha.", m: " milhões de", bad: /^(?:os|as|meu|minha|a minha|o meu|um|uma|isto|isso|aqui)( |$)/,
      w: /peso (?:ideal|normal|saudavel)|quanto (?:devo|deveria|deve) pesar/, kg: "Com {h} m, nos adultos consideram-se normais cerca de {a} a {b} quilos. Corresponde a um IMC de 18,5 a 25. Com muito músculo o valor muda.",
      tell: /^(?:o que (?:sabe|me pode dizer|pode dizer me|sabes)|(?:fale|diga|conte) me (?:algo |mais )?) ?(?:sobre|de|do|da|acerca de) (?:a |o |os |as )?(.+)$/, ask: ["capital ", "populacao ", "moeda "],
      cmp: /(?:^| )mais (\S+) (?:do )?que |(?:^| )(maior|menor|melhor|pior) (?:do )?que /, usa: /^(?:america|estados unidos|eua)$/, us: "Estados Unidos" },
    tr: { pop: [/^(.+?)(?: n?[iu]n)? nufusu(?: ne kadar| kac| kactir| nedir| kac kisi)?$/, /^(.+?)(?: [dt][ae])? kac (?:kisi|insan) (?:yasiyor|yasar|var|oturuyor)$/],
      is: /^(.+?) (?:bir )?(sehir|ada) (?:mi|midir)$/, isle: /ada/, p: "{c}: nüfusu yaklaşık {n}.", yes: "Evet. ", i: "{c} bir adadır.", m: " milyon", bad: /^(?:bu|su|o|benim|senin|bir|burasi|dunya)( |$)/,
      w: /ideal (?:kilo|agirlik)|kac kilo olmali/, kg: "{h} m boyunda bir yetişkin için yaklaşık {a} ile {b} kilo arası normal sayılır. Bu, 18,5 ile 25 arası bir VKİ demektir. Kas oranı bunu değiştirir.",
      tell: /^(.+?) hakkinda (?:bana )?(?:ne biliyorsun|ne soyleyebilirsin|bir sey (?:anlat|soyle)|bilgi ver|neler biliyorsun|ne anlatabilirsin)$/, ask: ["", "", ""], end: [" baskenti", " nufusu", " para birimi"],
      cmp: /(?:^| )\S+(?:dan|den|tan|ten) daha (\S+)/, usa: /^(?:amerika|abd)$/, us: "ABD" }
  };
  function clean(s) { return String(s).replace(/[’'`´]/g, " ").replace(/[^\p{L}\d.,\s-]+/gu, " ").replace(/[.,]+(?=\s|$)/g, " ").replace(/-/g, " ").replace(/\s+/g, " ").trim(); }
  function norm(s) { return s.toLowerCase().replace(/ß/g, "ss").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i").replace(/ł/g, "l").replace(/ς/g, "σ"); }
  function lang() { return typeof LANG === "string" ? LANG : "de"; }
  function parts(text) { var c = clean(text); return { c: c, s: norm(c).replace(/^wieviele? /, "wie viele ") }; }
  // dieselben Wörter, wie sie geschrieben wurden ("rhodos" -> "Rhodos")
  function asSaid(c, city) {
    var w = c.split(" "), n = city.split(" ").length;
    for (var i = 0; i + n <= w.length; i++) if (norm(w.slice(i, i + n).join(" ")) === city) return w.slice(i, i + n).join(" ");
    return city;
  }
  function num(n, X) {
    var loc = { de: "de-DE", en: "en-GB", el: "el-GR", es: "es-ES", fr: "fr-FR", it: "it-IT", nl: "nl-NL", pl: "pl-PL", pt: "pt-PT", tr: "tr-TR" }[lang()];
    if (n >= 1e6) return (Math.round(n / 1e5) / 10).toLocaleString(loc) + X.m;
    var p = n < 1000 ? 10 : n < 10000 ? 100 : 1000;
    return (Math.round(n / p) * p).toLocaleString(loc, { useGrouping: "always" });
  }
  function isleOf(name) { // Einwohner einer Insel, 0 = unbekannt
    if (!root.LIVO_ISLANDS && typeof LIVO_ISLANDS === "undefined") return 0;
    var row = LIVO_ISLANDS.filter(function (r) { return Object.keys(r[4]).some(function (k) { return r[4][k] === name; }); })[0], key = row && row[5].split("|")[0], m;
    if (!key) return 0;
    m = new RegExp("(?:^|\\|)" + key + "=([\\d.]+)(k?)(?:\\||$)").exec(ISLE);
    return m ? m[1] * (m[2] ? 1000 : 1) : 0;
  }
  var LOOK = { de: "Ich schaue nach …", en: "Let me check …", el: "Κοιτάζω …", es: "Lo miro …", fr: "Je regarde …", it: "Controllo …", nl: "Ik kijk het na …", pl: "Sprawdzam …", pt: "Estou a ver …", tr: "Bakıyorum …" };
  function ort(text) {
    var W = root.livoPlaces, X = T[lang()], t = parts(text), m = null, q = null, i;
    if (!X || !W || !W.use() || t.s.length > 80) return null;
    for (i = 0; i < X.pop.length && !m; i++) m = X.pop[i].exec(t.s);
    if (!m && (q = X.is.exec(t.s))) m = q;
    if (!m || m[1].split(" ").length > 4 || X.bad.test(m[1]) || /\d/.test(m[1])) return null;
    var said = asSaid(t.c, m[1]), kind = q && q[2];
    var isle = W.isIsle(said), name = isle ? W.isleName(said) || said : "";
    // Bekannte Städte: welt.js kennt Jahr und Umland ("Athen: rund 643.000 Einwohner (2021), mit Umland rund 3.800.000")
    if (!q && !isle && root.livoWelt) try { var w = root.livoWelt(text) || root.livoWelt(text.replace(/^\s*wie ?viele?\s/i, "Wie viele ")); // "Wieviel Einwohner hat Athen"
      if (w && /\d{3}|mln|mio/i.test(w)) return { now: LOOK[lang()], later: Promise.resolve({ text: w }) }; } catch (e) {}
    return { now: LOOK[lang()], later: W.firstOf([{ t: said }]).then(function (f) {
      var p = f && f.p, n = isle ? isleOf(name) : p && p.pop ? p.pop * 1000 : 0, c = isle ? name : p && p.n;
      if (!p) return null;
      function say(s) { return s.replace("{c}", c).replace("{n}", num(n, X)).replace(/’ /, "’"); }
      if (isle) return kind ? { text: (X.isle.test(kind) ? X.yes : "") + say(X.i) + (n ? " " + say(X.p) : "") } : n ? { text: say(X.p) } : null;
      if (n < 5000 || (kind && X.isle.test(kind))) return null;
      if (kind && X.big && X.big.test(kind) && n < 100000) return { text: say(X.nb) };
      return { text: (kind ? X.yes : "") + say(X.p) };
    }).catch(function () { return null; }) };
  }
  function kilo(text) {
    var X = T[lang()], s = parts(text).s, m, h = 0;
    if (!X || !X.w.test(s)) return null;
    if ((m = /(?:^|\s)([12])[.,](\d{2})(?!\d)/.exec(s)) || (m = /(?:^|\s)([12]) (?:m|meter|metros?|metres?|metri|metr|μετρο|μ) (\d{2})(?!\d)/.exec(s))) h = +m[1] + m[2] / 100;
    else if ((m = /(?:^|\s)(1\d{2}|20\d|21\d)(?!\d)/.exec(s))) h = m[1] / 100;
    if (h < 1.4 || h > 2.2) return null;
    return X.kg.replace("{h}", h.toFixed(2).replace(".", lang() === "en" ? "." : ",")).replace("{a}", Math.round(18.5 * h * h)).replace("{b}", Math.round(25 * h * h));
  }
  function land(text) {
    var X = T[lang()], N = root.livoLand, t = parts(text), m = X && X.tell.exec(t.s);
    if (!m || !N || !N.answer) return null;
    var c = X.usa.test(m[1]) ? X.us : asSaid(t.c, m[1]), out = X.ask.map(function (a, i) { return N.answer(a + c + (X.end ? X.end[i] : "")); }).filter(Boolean);
    return out.length > 1 ? out.join(" ").replace(/\.\./g, ".") : null;
  }
  // Vergleich ("größer als"): passt der Eintrag? fs = Frage und andere Fassungen, a = Antwort
  function odd(text, fs, a) {
    var X = T[lang()], s = parts(text).s, m = X && X.cmp.exec(s + " "), w = m && (m[1] || m[2]);
    if (!w || w.length < 4) return false;
    var stem = w.slice(0, Math.max(4, w.length - 2));
    return norm([].concat(fs || [], a || "").join(" ")).indexOf(stem) < 0;
  }
  // Verhörtes und doppelt Gesagtes. Deutsch gilt immer (auch in der griechischen App deutsch gefragt)
  // "Hey Livo" schreibt die Spracherkennung als "Hey Lieber", "Hi Libro", "Hai Lifo", "Heilivo", "Hey Leave oh" … (Nutzer, 30.12.2026):
  // Nach einem Gruß gilt alles, was wie Livo klingt. Ohne Gruß nur in "Was kann / Was ist / Wer ist …" und nur bei Wörtern, die sonst nichts heißen
  var HEY = "(?:hey|hei|hej|hai|haie|hay|hi|he|hé|ei|ey|hei|high|heile|heil|hallo|hello|hola|ola|olá|ciao|hoi|cześć|selam|merhaba|χέι|χει|έι|γεια)",
    LIKE = "(?:(?!lebt|liebt|liebe gr|live|leben|lives)l[iíeéy]{1,2}[vwbf][a-zäöüéó]{0,3}|l(?:i|ie|ee|y) ?[vw]oh?|leave oh?|lidl|lido|leo|lilo|lio|livio|liv|λ[ιίεέ]ι?[βπ][οόωα]ς?|λέων?)",
    SURE = "(?:livio|liwo|lifo|libo|lievo|liewo|livo|livoh|leevo|lieber|λίβο|λιβο)";
  function name(t) {
    t = t.replace(new RegExp("(^|\\s)" + HEY + "[\\s,-]+" + LIKE + "(?=[\\s?!.,]|$)", "gi"), "$1Hey Livo");
    t = t.replace(/(^|\s)(?:hey|hei|hai|hay|he|hi|ei|ay|hal)l(?:i|ie|ee|y|e)[vwbf]oh?(?=[\s?!.,]|$)/gi, function (m, a) { return /heylivo/i.test(m) ? m : a + "Hey Livo"; });
    return t.replace(new RegExp("^((?:was kann|was macht|was ist|wer ist|wie funktioniert|what can|what does|what is|who is|τι κάνει|τι είναι|τι μπορεί να κάνει|qué es|qué puede hacer|qui est|que fait|que peut faire|cosa fa|cos'è|cosa può fare|chi è|wat kan|wat is|wat doet|co potrafi|co to jest|kim jest|o que é|o que faz|quem é)\\s+)" + SURE + "(?=[\\s?!.,]|$)", "i"), "$1Livo");
  }
  // Fragen nach den eigenen Terminen in einem Zeitraum (30.12.2026): "Was habe ich diese Woche?", "Was steht heute an?", "Was muss ich am
  // Wochenende machen?" - alle Formen werden zu der einen Frage, die sicher im eigenen Kalender nachsieht. Es muss der ganze Satz passen.
  var OWN = {
    de: [/^(?:und )?(?:welche termine habe ich {T}|was (?:steht|liegt)(?: bei mir)? {T}(?: denn| noch| alles| bei mir)* an|was (?:muss|soll|habe|hab) ich(?: denn| noch)? {T}(?: denn| noch| alles)*(?: tun| machen| erledigen| vor| zu tun| zu erledigen| geplant)?|(?:habe|hab|muss) ich {T}(?: noch)? (?:was|etwas|termine|irgendwas)(?: vor| geplant| machen| erledigen| tun)?)$/, "heute(?: abend| nachmittag| morgen)?|morgen|übermorgen|(?:in )?(?:diese|dieser|nächste|nächster|kommende|kommender) woche|am wochenende|dieses wochenende|(?:in )?(?:diesen|diesem|nächsten) monat|(?:am )?(?:nächsten |kommenden )?(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sonntag)|im (?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)", "Welche Termine habe ich {T}?"],
    en: [/^(?:and )?(?:what do i have(?: to do| planned| going on)?(?: on)? {T}|what(?:'s| is) (?:on|due|happening|planned)(?: for)? {T}|what have i got(?: on)? {T}|do i have (?:anything|something|appointments|plans)(?: on| planned)? {T})$/, "today|tomorrow|(?:this|next) week|(?:this|next) weekend|this month|next month|(?:this |next )?(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)|(?:in )?(?:january|february|march|april|may|june|july|august|september|october|november|december)", "What's due {T}?"],
    el: [/^(?:και )?(?:(?:ποια|τι) ραντεβού έχω {T}|τι έχω(?: να κάνω)? {T}|τι πρέπει να κάνω {T}|έχω (?:κάτι|τίποτα) {T})$/, "σήμερα|αύριο|μεθαύριο|αυτή την εβδομάδα|αυτήν την εβδομάδα|την επόμενη εβδομάδα|το σαββατοκύριακο|αυτόν τον μήνα|αυτό τον μήνα|(?:τη|την|το|τον) (?:δευτέρα|τρίτη|τετάρτη|πέμπτη|παρασκευή|σάββατο|κυριακή|ιανουάριο|φεβρουάριο|μάρτιο|απρίλιο|μάιο|ιούνιο|ιούλιο|αύγουστο|σεπτέμβριο|οκτώβριο|νοέμβριο|δεκέμβριο)", "Ποια ραντεβού έχω {T};"],
    es: [/^(?:y )?(?:qué tengo(?: que hacer| previsto)? {T}|tengo algo {T})$/, "hoy|mañana|pasado mañana|esta semana|la próxima semana|la semana que viene|(?:este|el) fin de semana|este mes|el (?:lunes|martes|miércoles|jueves|viernes|sábado|domingo)|en (?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)", "¿Qué citas tengo {T}?"],
    fr: [/^(?:et )?(?:qu'est[- ]ce que (?:j'ai|je dois faire)(?: de prévu| à faire)? {T}|que dois-je faire {T}|j'ai quoi {T}|qu'ai-je {T}|j'ai quelque chose (?:de prévu )?{T})$/, "aujourd'hui|demain|après-demain|cette semaine|la semaine prochaine|ce week-end|ce mois-ci|(?:lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)|en (?:janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)", "Quels rendez-vous ai-je {T} ?"],
    it: [/^(?:e )?(?:quali appuntamenti ho {T}|(?:che )?cosa (?:ho|devo fare)(?: da fare| in programma)? {T}|che ho {T}|ho qualcosa {T})$/, "oggi|domani|dopodomani|questa settimana|la prossima settimana|la settimana prossima|(?:questo|nel) fine settimana|nel weekend|questo mese|(?:lunedì|martedì|mercoledì|giovedì|venerdì|sabato|domenica)|(?:a|ad) (?:gennaio|febbraio|marzo|aprile|maggio|giugno|luglio|agosto|settembre|ottobre|novembre|dicembre)", "Quali appuntamenti ho {T}?"],
    nl: [/^(?:en )?(?:wat (?:heb|moet) ik {T}(?: doen| te doen| gepland)?|wat staat er {T} (?:op|gepland)|heb ik {T} (?:iets|wat)(?: gepland)?)$/, "vandaag|morgen|overmorgen|deze week|volgende week|dit weekend|in het weekend|deze maand|(?:maandag|dinsdag|woensdag|donderdag|vrijdag|zaterdag|zondag)|in (?:januari|februari|maart|april|mei|juni|juli|augustus|september|oktober|november|december)", "Welke afspraken heb ik {T}?"],
    pl: [/^(?:a )?(?:co (?:mam|muszę)(?: zrobić| do zrobienia)? {T}(?: zrobić| do zrobienia| w planach)?|(?:czy )?mam coś {T})$/, "dziś|dzisiaj|jutro|pojutrze|w tym tygodniu|w przyszłym tygodniu|w weekend|w tym miesiącu|we? (?:poniedziałek|wtorek|środę|czwartek|piątek|sobotę|niedzielę|styczniu|lutym|marcu|kwietniu|maju|czerwcu|lipcu|sierpniu|wrześniu|październiku|listopadzie|grudniu)", "Jakie mam terminy {T}?"],
    pt: [/^(?:e )?(?:(?:que )?compromissos (?:tenho )?{T}|o que está marcado {T}|o que (?:é que )?tenho(?: de fazer| que fazer| para fazer| marcado)? {T}|tenho (?:alguma coisa|algo) {T})$/, "hoje|amanhã|depois de amanhã|esta semana|na próxima semana|a próxima semana|(?:este|no) fim de semana|este mês|(?:na (?:segunda|terça|quarta|quinta|sexta)(?:-feira)?|no (?:sábado|domingo))|em (?:janeiro|fevereiro|março|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)", "Quais são os meus compromissos {T}?"],
    tr: [/^(?:peki )?(?:{T} (?:ne var|neler var|nelerim var|ne yapmam (?:lazım|gerekiyor)|ne yapacağım|bir şeyim var mı))$/, "bugün|yarın|öbür gün|bu hafta|gelecek hafta|önümüzdeki hafta|(?:bu )?hafta sonu|bu ay|(?:pazartesi|salı|çarşamba|perşembe|cuma|cumartesi|pazar)(?: günü)?|(?:ocak|şubat|mart|nisan|mayıs|haziran|temmuz|ağustos|eylül|ekim|kasım|aralık)(?: ayında|[td][ae])", "{T} hangi randevularım var?"]
  };
  Object.keys(OWN).forEach(function (l) { OWN[l][0] = new RegExp(OWN[l][0].source.replace(/\{T\}/g, "(" + OWN[l][1] + ")"), "i"); });
  // Feste Fragen: "Habe ich etwas vergessen?", "Zeig mir alle Termine", "Was ist überfällig?", "Welche Rechnungen sind offen?", "Wie lange ist mein Ausweis noch gültig?"
  var FIX = {
    de: [[/^(?:habe|hab) ich (?:was|etwas|irgendwas) vergessen$|^zeig(?:e)? mir (?:bitte )?(?:alle|meine)(?: meine)? termine$|^was kommt als nächstes$/, "Habe ich etwas vergessen?"], [/^(?:welche|was für) rechnungen (?:sind (?:noch )?offen|muss ich (?:noch )?(?:be)?zahlen)$|^(?:habe|hab) ich (?:noch )?offene rechnungen$/, "Welche Rechnungen habe ich?"], [/^wie lange (?:ist|gilt|läuft) (mein\S*) (.+?)(?: noch)?(?: gültig)?$/, "Wann läuft $1 $2 ab?"]],
    en: [[/^(?:did i (?:forget|miss) (?:anything|something)|(?:show|tell) me (?:all )?(?:my |the )?(?:appointments|deadlines)|show (?:all )?my (?:appointments|deadlines)|what comes next|what's next)$/, "What's coming up?"], [/^(?:am i free|do i have time|is) tomorrow(?: free)?$/, "Am I free on {tomorrow}?"], [/^how long is my (.+?) (?:still )?valid(?: for)?$/, "When does my $1 expire?"]],
    el: [[/^(?:τι (?:έχει καθυστερήσει|έχει λήξει|είναι εκπρόθεσμο)|ποιες προθεσμίες έχουν λήξει)$/, "Ποια ραντεβού είναι εκπρόθεσμα;"], [/^τι έχω (?:μετά|στη συνέχεια)$/, "Πότε είναι το επόμενο ραντεβού μου;"]],
    es: [[/^(?:se me (?:olvida|ha olvidado) algo|(?:he olvidado|olvidé) algo|(?:enséñame|muéstrame|dime) (?:todas )?(?:las|mis) citas|qué viene después)$/, "Muéstrame mis citas"], [/^qué (?:está|hay|tengo) (?:atrasado|vencido)$/, "¿Qué está vencido?"]],
    fr: [[/^quelles factures (?:sont à payer|dois-je payer|sont ouvertes|je dois payer)$/, "Quelles factures ai-je ?"]],
    it: [[/^(?:che )?cosa è (?:in ritardo|scaduto)$/, "Quali scadenze sono scadute?"], [/^(?:ho dimenticato qualcosa|cosa viene dopo)$/, "Mostrami tutti gli appuntamenti"], [/^quali bollette (?:devo pagare|sono da pagare|sono aperte)$/, "Quali bollette ho?"]],
    nl: [[/^(?:ben ik iets vergeten|heb ik iets vergeten|wat komt er(?: hierna| daarna)?)$/, "Laat alle afspraken zien"], [/^wanneer moet (?:mijn|de) auto (?:gekeurd worden|naar de keuring|naar de apk)$/, "Wanneer is mijn APK?"]],
    pl: [[/^(?:(?:czy )?o czymś zapomniał[ea]m|co jest następne)$/, "Pokaż wszystkie terminy"]],
    pt: [[/^(?:esqueci-me de alguma coisa|esqueci alguma coisa|mostra(?:-me|r)? (?:todos )?os (?:meus )?compromissos)$/, "Mostra os meus compromissos"]],
    tr: [[/^(?:bir şey(?:i|ler)? unuttum mu|(?:bütün|tüm) randevuları(?:mı)? göster|randevularımı göster)$/, "Sırada ne var?"]]
  };
  var root_ = typeof window !== "undefined" ? window : globalThis;
  function clean(t) { return t.replace(/[’`´]/g, "'").replace(/^[¿¡\s]+|[\s?!.;]+$/g, "").replace(/\s+/g, " "); }
  var VATER = {
    el: [/^και (?:η γιορτή )?του (?:πατέρα|μπαμπά)$/i, "Πότε είναι η γιορτή του πατέρα;"], es: [/^y (?:el )?(?:día )?del padre$/i, "¿Cuándo es el Día del Padre?"], fr: [/^et (?:la fête des|celle des) pères$/i, "Quand est la fête des pères ?"],
    it: [/^e (?:quella|la festa) del (?:papà|babbo)$/i, "Quando è la festa del papà?"], pt: [/^e (?:o )?(?:dia )?do pai$/i, "Quando é o Dia do Pai?"]
  };
  var WICHTIG = {
    de: [/^(?:und )?(?:was|welche[rs]?) ist (?:davon )?(?:am wichtigsten|(?:der|die|das) wichtigste)(?: davon)?$/i, "Habe ich etwas vergessen?", /^und (?:die |in der )?nächste$/i, "nächste woche"],
    en: [/^(?:and )?(?:what(?:'s| is) (?:the )?most important|which (?:one )?is (?:the )?most important)$/i, "What's coming up?", /^and the next(?: one)?$/i, "next week"],
    el: [/^(?:και )?(?:ποιο|τι) είναι (?:το )?πιο σημαντικό(?: από αυτά)?$/i, "Πότε είναι το επόμενο ραντεβού μου;", /^και την επόμενη$/i, "την επόμενη εβδομάδα"],
    es: [/^(?:y )?(?:qué|cuál) es (?:lo|la|el) más importante$/i, "Muéstrame mis citas", /^y la (?:próxima|siguiente)$/i, "la próxima semana"],
    fr: [/^(?:et )?(?:qu'est-ce qui est le plus important|lequel est le plus important|le plus important(?:,)? c'est quoi)$/i, "Quel est mon prochain rendez-vous ?", /^et la (?:prochaine|suivante)$/i, "la semaine prochaine"],
    it: [/^(?:e )?(?:qual è (?:il|la|la cosa) più importante|cosa è più importante)$/i, "Mostrami tutti gli appuntamenti", /^e la (?:prossima|successiva)$/i, "la prossima settimana"],
    nl: [/^(?:en )?(?:wat|welke) is (?:het |de )?belangrijkste?$/i, "Laat alle afspraken zien", /^en (?:de )?(?:volgende|die daarna)$/i, "volgende week"],
    pl: [/^(?:a )?(?:co|który|która) jest najważniejsz[eya]$/i, "Pokaż wszystkie terminy", /^a w (?:przyszłym|następnym)$/i, "w przyszłym tygodniu"],
    pt: [/^(?:e )?(?:o que|qual) é (?:o |a )?mais importante$/i, "Mostra os meus compromissos", /^e na (?:próxima|seguinte)$/i, "na próxima semana"],
    tr: [/^(?:peki )?en önemlisi (?:ne|hangisi)$/i, "Sırada ne var?", /^peki (?:gelecek|önümüzdeki)$/i, "gelecek hafta"]
  };
  function eigen(t) {
    var l = typeof LANG === "string" ? LANG : "de", o = OWN[l], m = o && o[0].exec(clean(t));
    var last = root_.livoLast, B = o && !m && last && last.kind === "own" && Date.now() - last.at < 300000 ? new RegExp("^(?:(?:und|and|και|y|et|e|en|a|peki) )?(" + o[1] + ")$", "i") : null; // "Was habe ich heute?" - "Und nächste Woche?"
    if (B && (o[0].test(clean(last.q)) || B.test(clean(last.q)))) m = B.exec(clean(t));
    if (VATER[l] && last && Date.now() - last.at < 300000 && VATER[l][0].test(clean(t)) && /μητέρα|μάνα|madre|mères|mamma|mãe/i.test(last.q)) return VATER[l][1]; // "Y el del padre?" nach dem Muttertag
    if (o && !m && last && last.kind === "own" && Date.now() - last.at < 300000 && WICHTIG[l]) { // "Was ist das Wichtigste?", "Y la próxima" nach dem eigenen Kalender
      if (WICHTIG[l][0].test(clean(t))) return WICHTIG[l][1];
      if (WICHTIG[l][2].test(clean(t)) && /woche|week|εβδομάδα|semana|semaine|settimana|tydzień|tygodni|hafta/i.test(last.q)) m = [t, WICHTIG[l][3]];
    }
    var c = clean(t), g = null;
    (FIX[l] || []).some(function (f) { return new RegExp(f[0].source, "i").test(c) && (g = c.replace(new RegExp(f[0].source, "i"), f[1])); });
    if (g) return g.replace("{tomorrow}", function () { return ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][(new Date().getDay() + 1) % 7]; });
    return m ? o[2].replace("{T}", m.slice(1).filter(Boolean)[0].replace(/^(?:am|dieses) wochenende$/i, "dieses Wochenende").replace(/^nel (?:weekend|fine settimana)$/i, "questo fine settimana").replace(/^το (?=σαββατοκύριακο$)/i, "αυτό το ")) : t;
  }
  function klar(text) {
    var t = name(String(text)).replace(/^(was (?:kann|macht|ist)|wie funktioniert|wofür ist)\s+(?:diese|dieser|die|der)abb?(?=\s|[?!.,]|$)/i, "$1 die App"); // "Was kann dieseab?"
    t = t.replace(/^wer (?:ist|bist)(?: denn)? (?:hey )?livo(?=\s*[?!.]*$)/i, "Wer bist du").replace(/^who is (?:hey )?livo(?=\s*[?!.]*$)/i, "Who are you");
    t = eigen(t).replace(/^what(?:['’]s| is) today(?=\s*[?.!]*$)/i, "What day is today").replace(/^(yarın|dün) günlerden ne(?:dir)?(?=\s*[?.!]*$)/i, "$1 hangi gün");
    // "Kannst du mir sagen, wo der Eiffelturm steht?" -> "Wo steht der Eiffelturm?" (30.12.2026): Nebensatz wieder als Frage, auch Englisch
    t = t.replace(/^(?:bitte )?(?:kannst|könntest|kannste) du (?:mir )?(?:bitte )?(?:mal )?(?:sagen|erklären|verraten),?\s+(.+)$|^(?:weißt|weisst) du(?: vielleicht| zufällig)?,?\s+(.+)$|^sag (?:mir )?(?:mal |bitte )?,?\s*(.+)$/i, function (m, x, y, z) {
      var q = x || y || z, n = /^((?:wie ?viele? \S+|wie (?:spät|hoch|groß|alt|lange|lang|weit|schwer|teuer|schnell|tief|oft)|welche[rsn]? \S+|woher|warum|wieso|wer|wie|wann|was|wo))\s+(.+?)\s+(ist|sind|war|waren|heißt|heißen|liegt|liegen|steht|stehen|hat|haben|gibt|kommt|kommen|wohnt|kostet|kosten|dauert|wird|macht|bedeutet|lebt|leben|funktioniert|geht|schreibt|entsteht|wächst|wiegt|beginnt|endet)\s*[?.!]*$/i.exec(q);
      return !n || /^(?:ich|mein|meine|meinen)(?=\s|$)/i.test(n[2]) ? m : n[1].charAt(0).toUpperCase() + n[1].slice(1) + " " + n[3] + " " + n[2] + "?";
    });
    t = t.replace(/^(?:(?:can|could) you (?:please )?tell me|do you know|tell me),? what time it is(?=\s*[?.!]*$)/i, "What time is it").replace(/^(?:(?:pouvez-vous|peux-tu|tu peux|vous pouvez) me (?:dire|donner)|dis-moi|dites-moi|donne-moi) (?:l['’]heure|quelle heure il est)(?=\s*[?.!]*$)/i, "Quelle heure est-il");
    t = t.replace(/^(?:can|could) you (?:please )?tell me,?\s+(.+)$|^do you know,?\s+(.+)$/i, function (m, x, y) {
      var n = /^((?:where|who|what|when|how (?:high|tall|big|old|long|far|heavy|deep)))\s+(.+?)\s+(is|are|was|were)(\s+(?:in|on|from|made of|called)(?:\s.+)?)?\s*[?.!]*$/i.exec(x || y);
      return !n || /^(?:i|my)(?=\s|$)/i.test(n[2]) ? m : n[1].charAt(0).toUpperCase() + n[1].slice(1) + " " + n[3] + " " + n[2] + (n[4] || "") + "?";
    });
    t = t.replace(/(^|\s)((?:[^\s\d]+\s+){1,4}[^\s\d]+)\s+\2(?=\s|$)/i, "$1$2").replace(/^(was|wie|wo|wer|wann|what|how|where|who|when|qué|que|come|dove|hoe|waar|jak|gdzie|como|onde|nasıl|τι|πώς|πού|πότε)\s+\1(?=\s)/i, "$1");
    t = t.replace(/(^|\s)(?:diese[rs]?|die|deine|meine)\s+applikation(?=\s|[?!.,]|$)/gi, "$1diese App").replace(/(^|\s)applikation(?=\s|[?!.,]|$)/gi, "$1App");
    t = t.replace(/(^was (?:kann|macht)\s+(?:alles\s+)?)(?:diese[rsn]?|die|der|deine[rn]?|meine[rn]?)\s+abb?(\s+alles)?(\s*[?!.]*)$/i, "$1die App$2$3").replace(/^(was kann) diese[rs]?(\s*[?!.]*)$/i, "$1 die App$2").replace(/(^|\s)dieser App(?=\s*[?!.]*$)/i, "$1die App");
    t = t.replace(/(^|\s)frag lieber(?=\s*[?!.]*$)/i, "$1Frag Livo").replace(/^((?:wie|was) kann (?:ich|man)(?: mit)?) lieber (nutzen|benutzen|verwenden|bedienen|machen)/i, "$1 heylivo $2");
    t = t.replace(/^(?:kannst|könntest) du (?:mir )?(?:bitte )?(?:diese|die|deine)(?: letzte)? antwort (?:bitte )?(?:noch ?mal |noch einmal )?(?:wiederholen|sagen|vorlesen)(\s*\?)?$/i, "Nochmal");
    t = t.replace(/^(?:kun|kan) (?:je|jij) (?:me |mij )?(?:zeggen|vertellen),? hoe laat het is(?=\s*[?.!]*$)|^(?:weet je|zeg me|vertel me),? hoe laat het is(?=\s*[?.!]*$)/i, "Hoe laat is het").replace(/^(?:bana )?saatin kaç olduğunu (?:söyler misin|söyle|biliyor musun)(?=\s*[?.!]*$)/i, "Saat kaç");
    t = t.replace(/^(?:que|qu'est-ce que) dit (?=(?:le |la |les |l['’]|un |une ))/i, "Quel bruit fait ").replace(/^qu[eé] dice (?=(?:el|la|un|una) (?:vaca|perro|gato|caballo|cerdo|oveja|cabra|gallina|gallo|pato|león|rana|burro|abeja|búho|lobo)\s*[?]*$)/i, "Qué sonido hace ").replace(/^τι (?:λέει|κάνει) (?=(?:η|ο|το) (?:αγελάδα|σκύλος|γάτα|άλογο|γουρούνι|πρόβατο|κατσίκα|κότα|κόκορας|πάπια|λιοντάρι|βάτραχος|γάιδαρος|μέλισσα|λύκος)\s*[;?]*$)/i, "Τι ήχο κάνει ");
    t = t.replace(/^(?:was|wie) (?:sagt|macht) (?:der|die|das|eine?) (hund|katze|kuh|pferd|schwein|schaf|ziege|huhn|henne|hahn|ente|gans|löwe|bär|frosch|esel|maus|biene|eule|vogel|wolf|schlange|affe|elefant)(?=\s*[?.!]*$)/i, "Welches Geräusch macht $1");
    if (LANG === "pt") t = t.replace(/^(e )?que idade tem(?=[\s?]|$)/i, "$1quantos anos tem");
    t = t.replace(/^kiedy (?:jest |będzie )?(?:następna )?zmiana czasu(?=\s*[?.!]*$)/i, "Kiedy zmieniamy czas");
    t = t.replace(/^wie ?viele? flugstunden (?:ist|sind|liegt|braucht man|sind es) (?:es )?(?:von )?(.+?) (?:von|nach|bis) (.+?)(?: entfernt| weg)?(\s*\?)?$/i, "Wie lange fliegt man von $1 nach $2?");
    var m = /^(?:weißt du|weisst du|kannst du (?:mir )?sagen|sag mir),? (?:wie ?viel|was) (.+?) (?:sind|ist|ergibt|macht|gibt)(\s*\?)?$/i.exec(t) || /^(?:do you know|can you tell me) (?:how much|what) (.+?) (?:is|are|equals)(\s*\?)?$/i.exec(t);
    if (m && /(\d|\s)(mal|plus|minus|geteilt|durch|times|divided|[+*x×:/-])\s/i.test(" " + m[1] + " ")) t = (/^(?:do|can) /i.test(t) ? "What is " : "Wie viel ist ") + m[1] + "?";
    try { if (root.livoBezug) t = root.livoBezug(t); } catch (e) { } // "Wo hängt sie?" nach "Was ist die Mona Lisa?" (bezug.js)
    return t;
  }
  root.livoAlltag = { klar: klar, mein: function (t) { return eigen(String(t)) !== String(t); }, ort: ort, kilo: kilo, land: land, odd: odd };
})(typeof window !== "undefined" ? window : globalThis);
