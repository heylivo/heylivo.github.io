// heylivo: "Frag Livo" versteht freier formulierte Fragen (seit 26.12.2026). Rechnet nur auf dem Gerät.
//   Füllwörter und Umgangssprache: "Ähm, sag mal, wie krieg ich denn Rotwein aus dem Teppich raus?"
//   Zwei Fragen in einem Satz:     "Wie lange kocht ein Ei und wie lange Kartoffeln?"
//   Bezug auf den letzten Ort:     "Was kann man in Hamburg machen?" -> "Und wie lange fliegt man dorthin?"
//   Frage in einer anderen Sprache der App: "How do I descale my kettle?" in der deutschen App
// Grundregel: Zuerst wird immer die Frage so beantwortet, wie sie gestellt ist. Erst wenn Livo sonst nichts wüsste, kommen die
// Fassungen von hier (greeting.js, answerBest). Was heute schon klappt, bleibt also gleich.
// lead = Einleitungen (am Anfang weg), fill = Füllwörter (überall weg), map = Umgangssprache, and = Bindewort zwischen zwei Fragen,
// in/to = Ortswörter "dort"/"dorthin" mit Vorsatz, it = "das/es" (nur für Entfernungen), fly = Satz für die Flugzeit.
// Alles in Kleinbuchstaben ohne Akzente (greeting.js, simple). In index.html NACH katalog.js laden.
(function () {
  var T = {
    de: { lead: "sag mir bitte mal|sag mir bitte|sag mir mal|sag mir|sag mal|sag bitte|kannst du mir bitte sagen|kannst du mir sagen|konntest du mir sagen|kannst du mir erklaren|kannst du mir verraten|weisst du vielleicht|weisst du zufallig|weisst du|ich wollte mal fragen|ich wollte fragen|ich habe eine frage|ich habe mal eine frage|ich hab mal ne frage|ich hab ne frage|ich hatte eine frage|ich wusste gern|ich wusste gerne|ich mochte gern wissen|ich mochte wissen|ich will wissen|mich wurde interessieren|mich interessiert|eine frage|kurze frage|frage|also|ja|na|ok|okay|hallo|hey|hi|livo|hey livo|du|und",
      fill: "ahm ah oh hm hmm hmmm mh tja eigentlich bitte mal denn halt eben schnell kurz vielleicht livo so einfach jetzt nun bloss nur gerade uberhaupt irgendwie irgendwann wohl doch",
      map: { krieg: "bekomme", kriege: "bekomme", kriegt: "bekommt", kriegen: "bekommen", nen: "einen", ne: "eine", nem: "einem", ner: "einer", hab: "habe", gehts: "geht es", gibts: "gibt es", ists: "ist es", nich: "nicht", net: "nicht", ned: "nicht", wat: "was", dat: "das", ick: "ich", isn: "ist", wieso: "warum", weshalb: "warum", tu: "mache", tue: "mache" },
      and: ["und", "und ausserdem", "und dann"], in: [["dort", "da", "dortigen"], "in"], to: [["dorthin", "dahin", "hin"], "nach"], it: ["das", "es"], fly: "von {a} nach {b}" },
    en: { lead: "can you please tell me|can you tell me|could you please tell me|could you tell me|can you explain|please tell me|tell me|do you know|do you happen to know|i would like to know|i'd like to know|i want to know|i wanted to ask|i was wondering|i wonder|i have a question|i've got a question|quick question|question|so|well|ok|okay|hello|hey|hi|livo|hey livo|and|yeah|yes",
      fill: "um umm uh uhm er erm hmm hm like actually basically please just maybe livo really exactly kinda",
      map: { gonna: "going to", wanna: "want to", gotta: "have to", dunno: "do not know", ya: "you", u: "you", whats: "what is", hows: "how is", wheres: "where is", cant: "can not", dont: "do not", outta: "out of", cos: "because", cuz: "because", "how's": "how is", "what's": "what is", "where's": "where is" },
      and: ["and", "and also"], in: [["there"], "in"], to: [["there"], "to"], it: ["it", "that"], fly: "from {a} to {b}" },
    el: { lead: "μπορεισ να μου πεισ|μπορεισ να μου εξηγησεισ|θα μπορουσεσ να μου πεισ|πεσ μου σε παρακαλω|πεσ μου|για πεσ μου|για πεσ|ξερεισ μηπωσ|ξερεισ|μηπωσ ξερεισ|θα ηθελα να μαθω|θελω να μαθω|ηθελα να ρωτησω|θελω να ρωτησω|εχω μια ερωτηση|μια ερωτηση|ερωτηση|λοιπον|ναι|οκ|γεια|γεια σου|livo|hey livo|και|ρε",
      fill: "εμ εεε εε ε αα χμ χμμ λοιπον βασικα παρακαλω ισωσ μηπωσ απλωσ απλα τωρα livo δηλαδη ρε αραγε τελικα",
      map: { τι: "τι" }, and: ["και", "και επισησ"], in: [["εκει"], "στο"], to: [["εκει", "ωσ εκει", "μεχρι εκει"], "στο"], it: ["αυτο"], fly: "απο {a} μεχρι {b}" },
    es: { lead: "me puedes decir|puedes decirme|podrias decirme|me podrias decir|puedes explicarme|dime por favor|dime|oye dime|oye|sabes si|sabes|quisiera saber|me gustaria saber|quiero saber|queria preguntar|queria saber|tengo una pregunta|una pregunta|pregunta|bueno|pues|vale|hola|livo|hey livo|y|a ver|si",
      fill: "eh ehh em mmm hm bueno pues porfa favor livo realmente basicamente quizas quiza osea entonces ahora exactamente",
      map: { pa: "para", q: "que", xq: "por que", porq: "por que", k: "que", toy: "estoy" }, and: ["y", "y tambien"], in: [["alli", "ahi", "alla"], "en"], to: [["alli", "alla"], "a"], it: ["eso", "esto"], fly: "de {a} a {b}" },
    fr: { lead: "est-ce que tu peux me dire|est-ce que vous pouvez me dire|peux-tu me dire|pouvez-vous me dire|pourriez-vous me dire|pourrais-tu me dire|tu peux me dire|vous pouvez me dire|dis-moi|dites-moi|dis moi|dites moi|sais-tu|savez-vous|tu sais|vous savez|j'aimerais savoir|je voudrais savoir|je veux savoir|je voulais savoir|je voulais demander|j'ai une question|une question|question|alors|bon|ben|bah|ok|oui|bonjour|salut|livo|hey livo|et|donc",
      fill: "euh heu hum hmm ben bah alors donc livo vraiment exactement peut-etre juste simplement voila quoi hein du coup",
      map: { chui: "je suis", jsuis: "je suis", ya: "il y a", pk: "pourquoi", pkoi: "pourquoi", jai: "j'ai" }, and: ["et", "et aussi"], in: [["la-bas"], "a"], to: [["la-bas", "y"], "a"], it: ["ca", "cela", "c'est"], fly: "de {a} a {b}" },
    it: { lead: "mi puoi dire|puoi dirmi|potresti dirmi|mi sai dire|sai dirmi|puoi spiegarmi|dimmi per favore|dimmi|senti|sai|sai se|vorrei sapere|volevo sapere|voglio sapere|volevo chiedere|ho una domanda|una domanda|domanda|allora|beh|ok|si|ciao|livo|hey livo|e|scusa",
      fill: "ehm eh em mmm hmm beh allora cioe insomma livo davvero esattamente forse magari proprio semplicemente praticamente ora adesso",
      map: { cmq: "comunque", nn: "non", ke: "che", xche: "perche", "com'e": "come e" }, and: ["e", "e anche"], in: [["li", "la", "laggiu"], "a"], to: [["li", "la", "laggiu"], "a"], it: ["questo", "quello"], fly: "da {a} a {b}" },
    nl: { lead: "kun je me vertellen|kan je me vertellen|kunt u me vertellen|kun je me zeggen|kun je uitleggen|zeg me eens|zeg me|zeg eens|zeg|vertel me|weet je misschien|weet je|weet jij|ik wil graag weten|ik wil weten|ik zou graag weten|ik wilde vragen|ik wou vragen|ik heb een vraag|even een vraagje|een vraagje|een vraag|vraagje|vraag|nou|ja|oke|ok|hallo|hoi|livo|hey livo|en|dus",
      fill: "eh ehm uh uhm hm hmm nou eigenlijk even eens gewoon maar toch livo misschien precies alsjeblieft graag dan nu ofzo",
      map: { 'm\'n': "mijn", mn: "mijn", "z'n": "zijn", "'t": "het", ie: "hij", effe: "", ff: "", das: "dat is" }, and: ["en", "en ook"], in: [["daar"], "in"], to: [["daarheen", "daar naartoe", "erheen", "daar"], "naar"], it: ["dat", "het"], fly: "van {a} naar {b}" },
    pl: { lead: "czy mozesz mi powiedziec|mozesz mi powiedziec|moglbys mi powiedziec|moglabys mi powiedziec|powiedz mi prosze|powiedz mi|powiedz|czy wiesz moze|czy wiesz|wiesz moze|wiesz|chcialbym wiedziec|chcialabym wiedziec|chce wiedziec|chcialem zapytac|chcialam zapytac|mam pytanie|pytanie|sluchaj|no to|no|dobra|ok|tak|czesc|hej|livo|hey livo|a|i",
      fill: "yyy yy eee ee hmm hm no wlasciwie wlasnie prosze moze po prostu tak livo jakos dokladnie teraz jeszcze",
      map: { se: "sobie", wogole: "w ogole", narazie: "na razie", cza: "trzeba", jezd: "jest" }, and: ["i", "a", "oraz"], in: [["tam"], "w"], to: [["tam"], "do"], it: ["to"], fly: "z {a} do {b}" },
    pt: { lead: "pode dizer-me|podes dizer-me|pode me dizer|podes me dizer|poderia dizer-me|consegue dizer-me|pode explicar-me|diga-me por favor|diga-me|diz-me|me diga|sabe se|sabes se|sabe|sabes|gostaria de saber|queria saber|quero saber|queria perguntar|tenho uma pergunta|uma pergunta|pergunta|entao|bem|bom|olha|ok|sim|ola|oi|livo|hey livo|e",
      fill: "hum hmm ah eh tipo entao bem livo realmente exatamente talvez simplesmente basicamente agora la ne pronto",
      map: { pra: "para", pro: "para o", ta: "esta", to: "estou", tou: "estou", vc: "voce", q: "que", pq: "porque" }, and: ["e", "e tambem"], in: [["la", "ali", "ai"], "em"], to: [["la", "ali"], "para"], it: ["isso", "isto"], fly: "de {a} para {b}" },
    tr: { lead: "bana soyler misin|bana soyleyebilir misin|soyler misin|soyleyebilir misin|bana aciklar misin|biliyor musun|bilir misin|bilmek istiyorum|ogrenmek istiyorum|sormak istiyorum|bir sorum var|bir soru|soru|soyle bana|soyle|peki|ya|yani|tamam|evet|merhaba|selam|livo|hey livo|ve|sey",
      fill: "ee eee sey hmm hm yani iste acaba aslinda lutfen belki livo ya be simdi tam sadece",
      map: { nasi: "nasil", napcam: "ne yapacagim", napayim: "ne yapayim", bi: "bir", noluyor: "ne oluyor", nedi: "nedir", icn: "icin" }, and: ["ve", "ve ayrica"], in: [["orada", "orda"], ""], to: [["oraya"], ""], it: ["burasi", "orasi", "o"], fly: "{a} ile {b} arasi" }
  };
  function norm(w) { return window.livoKit.plain(String(w).replace(/[’`´]/g, "'")).replace(/ς/g, "σ").replace(/ı/g, "i").replace(/ß/g, "ss").replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu, ""); }
  function split(t) { return String(t).split(/\s+/).filter(function (w) { return norm(w); }); }
  function K() { return window.livoKatalog || {}; }
  function asks(t) { return !!K().asks && K().asks(t); }
  function end(t) { t = t.replace(/^[\s,;:.–-]+|[\s,;:.?!–-]+$/g, ""); return t; }

  var CLEAR = { // [Flugzeit, Entfernung]
    de: ["wie lange fliegt man", "Entfernung"],
    en: ["how long is the flight", "distance"],
    el: ["ποση ωρα ειναι η πτηση", "αποσταση"],
    es: ["cuanto dura el vuelo", "distancia"],
    fr: ["combien de temps dure le vol", "distance"],
    it: ["quanto dura il volo", "distanza"],
    nl: ["hoe lang duurt de vlucht", "afstand"],
    pl: ["ile trwa lot", "odleglosc"],
    pt: ["quanto tempo demora o voo", "distancia"],
    tr: ["ucus ne kadar surer", "mesafe"]
  };

  // Füllwörter und Einleitungen weg, Umgangssprache übersetzt. "" = nichts geändert oder zu wenig übrig
  var made = {};
  function dict(l) {
    if (made[l]) return made[l];
    var t = T[l], d = made[l] = { fill: {}, lead: t.lead.split("|").map(function (x) { return x.split(" "); }).sort(function (a, b) { return b.length - a.length; }) };
    t.fill.split(" ").forEach(function (w) { d.fill[w] = 1; });
    return d;
  }
  function tidy(text) {
    var t = T[LANG], d = dict(LANG), w = split(text), n = w.map(norm), cut = true, i;
    while (cut && w.length > 2) {
      cut = false;
      while (w.length > 2 && d.fill[n[0]]) { w.shift(); n.shift(); cut = true; }
      for (i = 0; i < d.lead.length; i++) {
        var p = d.lead[i], at = 0, k = 0;
        while (k < p.length && at < n.length) { if (n[at] === p[k]) { k++; at++; } else if (k && d.fill[n[at]]) at++; else break; } // "kannst du mir mal sagen"
        if (k === p.length && at < w.length - 1) { w = w.slice(at); n = n.slice(at); cut = true; break; }
      }
    }
    var out = [];
    w.forEach(function (x, k) {
      if (d.fill[n[k]]) return;
      out.push(Object.prototype.hasOwnProperty.call(t.map, n[k]) ? t.map[n[k]] : x.replace(/^[,;:.–-]+|[,;:.!–-]+$/g, ""));
    });
    var r = out.filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
    return r.split(" ").length > 1 && end(r).toLowerCase().replace(/[,;:]/g, "") !== end(text).toLowerCase().replace(/[,;:]/g, "") ? r : "";
  }

  // Zwei Fragen in einem Satz: [erste, zweite] oder null. Beide Teile müssen wie eine Frage beginnen.
  function parts(text) {
    var t = T[LANG];
    if (!t) return null;
    var s = String(text).split(/[?;¿]\s+(?=\S)|(?<=\p{L}{2})[.!]\s+(?=\p{Lu})/u).map(end).filter(function (x) { return split(x).length > 1; });
    if (s.length === 2 && isAsk(s[0]) && isAsk(s[1])) return s;
    if (s.length > 1) return null;
    var w = split(text), n = w.map(norm), i;
    for (i = 2; i < w.length - 1; i++) if (t.and.indexOf(n[i]) >= 0) {
      var a = end(w.slice(0, i).join(" ")), b = end(w.slice(i + 1).join(" "));
      if (split(b).length > 1 && isAsk(a) && (said(b) || first(b))) return [a, b, w[i]];
    }
    return null;
  }
  // "… und wie lange Kartoffeln": der zweite Teil beginnt mit einem Fragewort (nicht nur mit "ist", "kann", "e", "c'è")
  var ASKW = { de: /^(wie|was|wann|wo\S*|warum|wieso|welche\S*|wer|darf|durfen|kann (ich|man|mein\S*)|muss (ich|man)|soll (ich|man)|sollte (ich|man))( |$)/, en: /^(how|what|when|where|why|which|who|can (?:i|you|my|a|dogs|cats)|do i|should i|may)( |$)/, el: /^(πωσ|τι|ποτε|που|γιατι|ποι\S+|ποσ\S+|μπορ\S+)( |$)/, es: /^(como|que|cuando|donde|por que|cual\S*|quien|cuant\S+|puedo)( |$)/, fr: /^(comment|que|qu\S*|quand|ou|pourquoi|quel\S*|qui|combien|puis-je|est-ce)( |$)/, it: /^(come|cosa|che cosa|quando|dove|perche|qual\S*|chi|quant\S*|posso)( |$)/, nl: /^(hoe|wat|wanneer|waar|waarom|welke?|wie|mag|kan ik)( |$)/, pl: /^(jak|co|kiedy|gdzie|dlaczego|jaki\S*|ktor\S*|kto|czy|ile|czym)( |$)/, pt: /^(como|o que|que|quando|onde|porque|qual|quais|quem|quant\S+|posso)( |$)/, tr: /(^| )(ne|nasil|neden|nicin|kim|hangi\S*|kac\S*|nere\S*|mi|mu)( |$)/ };
  function said(t) { return !!K().said && split(t).length > 2 && K().said(t); } // steht wörtlich im Katalog
  function isAsk(t) { var x = tidy(t) || t; return asks(x) || first(x) || said(t); }
  function first(t) { return (ASKW[LANG] || ASKW.en).test(split(t).map(norm).join(" ")); }

  // Ort der letzten Frage: greeting.js/weit.js merken ihn in window.livoWay ([von, nach]) bzw. wir lesen ihn aus der Frage
  // "Hamburg machen" -> "Hamburg", "Rio de Janeiro" bleibt: bis zum letzten großgeschriebenen Wort, sonst nur das erste
  function trimPlace(p) {
    var w = p.split(" "), n = 0;
    w.forEach(function (x, i) { if (/^\p{Lu}/u.test(x)) n = i + 1; });
    if (LANG === "de" || !n) for (n = 1; n < w.length && /^(\p{Lu}|am$|an$|der$|im$|de$|la$|del$)/u.test(w[n]); n++);
    p = w.slice(0, n).join(" ");
    return LANG === "pl" && n === 1 && p.length > 5 ? p.replace(/u$/, "") : p; // "w Hamburgu"
  }
  function lastPlace() {
    var l = window.livoLast, W = window.livoPlaces, way = window.livoWay;
    if (!l || Date.now() - l.at > 600000) return null;
    if (way && Date.now() - way.at < 600000 && way.at >= l.at - 15000) return { p: way.b, a: way.a, b: way.b };
    if (window.livoSpot && Date.now() - livoSpot.at < 600000) l = { q: livoSpot.q, at: l.at };
    try { if (W && W.use()) { var x = (W.phrasesIn(l.q) || []).filter(function (y) { return y.prep; })[0]; if (x) { window.livoSpot = { q: l.q, at: Date.now() }; return { p: trimPlace(x.t) }; } } } catch (e) {}
    return null;
  }
  // "Wie wird das Wetter dort?" -> "… in Hamburg", "Wie weit ist das von Rhodos?" -> "Wie weit ist Hamburg von Rhodos?"
  var ART = /^(the|a|an|my|der|die|das|den|dem|ein|eine|einen|einem|einer|το|τα|τη|την|τον|η|ο|οι|el|la|los|las|un|una|le|les|une|il|lo|i|gli|de|het|een|o|os|as|um|uma|bir)$/;
  function placed(text, weak) {
    var t = T[LANG], w = split(text), n = w.map(norm), p = null, done = false, far = window.livoWeitMode ? livoWeitMode(n.join(" ")) : "";
    // Italienisch: "la" ist fast immer der Artikel ("la luce"), nur "là" oder "la" am Satzende heißt "dort" (30.12.2026)
    if (LANG === "it") n = n.map(function (x, k) { return x === "la" && !/[àÀ]/.test(w[k]) && k < n.length - 1 ? "la~" : x; });
    if (!t) return "";
    function has(list) { return list.some(function (x) { return n.indexOf(x) >= 0; }); }
    if (!has(t.in[0]) && !has(t.to[0]) && !(weak && far)) return "";
    p = lastPlace();
    if (!p || !p.p || ART.test(norm(p.p))) return ""; // "in the front" ist kein Ort
    // Entfernung, Flugzeit: eine glatte Frage daraus machen. Zweiter Ort = großgeschrieben am Satzende ("Wie weit ist das von Rhodos?")
    var c = CLEAR[LANG], m = /(?:^|[\s'’])((?:\p{Lu}[\p{L}-]+)(?: (?:de |do |am )?\p{Lu}[\p{L}-]+)*)$/u.exec(end(text)), named = m && m.index > 0 ? m[1] : "";
    function ask(q, a, b) { var way = a ? t.fly.replace("{a}", a).replace("{b}", b) : ((LANG === "el" ? "μεχρι" : t.to[1]) + " " + b).trim(); return LANG === "tr" ? way + " " + q + "?" : q + " " + way + "?"; }
    if (far === "km" && named) return ask(c[1], named, p.p);
    if (far === "fly" && (named || !p.a)) return ask(c[0], named, p.p);
    if (far && far !== "km" && p.a && far !== "port") { // Flugzeit oder Fahrzeit zwischen den beiden Orten von eben
      var keep = w.filter(function (x, k) { return t.in[0].indexOf(n[k]) < 0 && t.to[0].indexOf(n[k]) < 0 && t.it.indexOf(n[k]) < 0; }).join(" ");
      return end(keep) + " " + t.fly.replace("{a}", p.a).replace("{b}", p.b) + "?";
    }
    var out = w.map(function (x, k) {
      if (done) return x;
      if (t.to[0].indexOf(n[k]) >= 0 && (far || t.in[0].indexOf(n[k]) < 0)) { done = true; return (t.to[1] + " " + p.p).trim(); }
      if (t.in[0].indexOf(n[k]) >= 0) { done = true; return (far ? "" : t.in[1] + " ") + p.p; }
      if (weak && far && t.it.indexOf(n[k]) >= 0) { done = true; return p.p; }
      return x;
    }).join(" ");
    if (!done && weak && far === "km") { done = true; out = end(out) + " " + t.to[1] + " " + p.p; } // "¿A qué distancia está de Rodas?"
    return done ? end(out).trim() + "?" : "";
  }

  // "What can you do in Hamburg?" fragt nach der Stadt, nicht nach Livo
  // Bei zwei Fragen bleibt die erste stehen ("How do I sew on a button? What can I do in Crete?")
  function city(text) {
    if (LANG !== "en") return text;
    var two = parts(text);
    return String(text).replace(/^(.*\b)?what can (?:you|i|we|one) do in (?=\p{Lu})(?!Livo|Hey|Ask)/iu, function (m, a) { return (two && a ? a : "") + "What is there to see in "; });
  }

  // In welcher Sprache der App ist die Frage? Nur, wenn es klar eine andere ist: Anteil der Allerweltswörter
  var MIN = [0.42, 0.2, 0.05]; // gefragt wird nur, wenn Livo in der eigenen Sprache nichts weiß; passt es nicht, bleibt die alte Antwort
  // Buchstaben, die es nur in wenigen Sprachen gibt
  var SIGNS = { de: /[ßäöü]/i, el: /[α-ω]/i, es: /[ñ¿¡]/i, fr: /[êèàçœîû]|(^| )[cdjlmnst]['’]|qu['’]/i, it: /[èàùò]|(^| )(l|un|dell|nell|all|c)['’]/i, pl: /[łąęśćźż]/i, pt: /[ãõç]/i, tr: /[ğışç]/i, nl: /ij|aa|oe|ee[nrl]/i, en: /(^| )(the|i'm|don't|what's)( |$)|ing( |$)/i };
  // Tippfehler in Fragen zur App ("Termin verschiben", "speichen"): Wörter der Bedienung gehen vor ähnlichen Wörtern aus dem Katalog.
  // Nur, wenn ein anderes Wort schon nach der App klingt (Termin, Frist, App, hier …) oder selbst so berichtigt wurde
  var APP = {
    de: "speichern eintragen löschen verschieben ändern verlängern anhängen anlegen hinzufügen eintippen teilen erinnerung erinnerungen termin termine frist fristen notiz kalender hier app",
    en: "save delete change move add edit share attach enter reminder reminders appointment appointments deadline deadlines note calendar here app",
    el: "αποθηκεύσω διαγράψω αλλάξω μετακινήσω προσθέσω μοιραστώ υπενθύμιση υπενθυμίσεις ραντεβού προθεσμία προθεσμίες σημείωση ημερολόγιο εδώ εφαρμογή",
    es: "guardar borrar eliminar cambiar mover añadir compartir adjuntar recordatorio recordatorios cita citas plazo plazos nota calendario aquí app",
    fr: "enregistrer supprimer modifier changer déplacer ajouter partager joindre rappel rappels rendez-vous échéance échéances note calendrier ici application",
    it: "salvare eliminare cancellare modificare spostare aggiungere condividere allegare promemoria appuntamento appuntamenti scadenza scadenze nota calendario qui app",
    nl: "opslaan verwijderen wijzigen verplaatsen toevoegen delen bijvoegen herinnering herinneringen afspraak afspraken deadline notitie agenda hier app",
    pl: "zapisać usunąć zmienić przesunąć dodać udostępnić załączyć przypomnienie przypomnienia termin terminy notatka kalendarz tutaj aplikacja",
    pt: "guardar apagar eliminar alterar mudar adicionar partilhar anexar lembrete lembretes compromisso compromissos prazo prazos nota calendário aqui app",
    tr: "kaydetmek silmek değiştirmek ertelemek eklemek paylaşmak hatırlatma hatırlatmalar randevu randevular tarih not takvim burada uygulama"
  };
  function appWords(text) {
    var list = (APP[LANG] || "").split(" "), far = K().far, known = 0, fixed = 0;
    if (!far || !APP[LANG]) return "";
    var out = split(text).map(function (w) {
      var n = norm(w), best = "", top = 9;
      if (n.length < 4) { if (list.some(function (x) { return norm(x) === n; })) known++; return w; }
      list.forEach(function (x) { var k = far(n, norm(x)); if (k < top) { top = k; best = x; } });
      if (!top) { known++; return w; }
      if (n[0] !== norm(best)[0] || top > (n.length > 7 ? 2 : 1) || n.length < 5) return w;
      fixed++; return best;
    });
    return fixed && known + fixed > 1 ? out.join(" ") : "";
  }
  function tongue(text) {
    if (!K().stopShare) return "";
    var w = split(text), here = K().stopShare(LANG, text), best = "", top = 0, second = 0;
    if (w.length < 3) return "";
    Object.keys(T).forEach(function (l) { if (l === LANG) return; var x = K().stopShare(l, text) + (K().asks(text, l) ? 0.15 : 0) + (window.livoPlaces && livoPlaces.asksIn && livoPlaces.asksIn(l, w.map(norm).join(" ")) ? 0.3 : 0) + (SIGNS[l].test(text) ? 0.12 : 0); if (x > top) { second = top; top = x; best = l; } else if (x > second) second = x; });
    here += SIGNS[LANG] && SIGNS[LANG].test(text) ? 0.12 : 0;
    return top >= MIN[0] && top - here >= MIN[1] && top - second >= MIN[2] ? best : "";
  }

  // Fragemuster (26.12.2026): dieselbe Frage, anders gebaut - "Wie werde ich Ameisen los?" ist "Was hilft gegen Ameisen?". Die umgebaute
  // Frage muss selbst zu einer Antwort passen, sonst gilt sie nicht
  var ART = "(?:(?:die|den|das|der|dem|einen|eine|ein|einem|einer|meine[nmrs]?|mein|unsere[nmr]?|unser|diese[nmrs]?|lästige[nr]?|nervige[nr]?) )?";
  var WAYS = { de: [
    ["^(?:wie|womit) (?:werde|werd|kriege|krieg|bekomme|bekomm|wird|bekommt|kriegt) (?:ich|man|wir) " + ART + "(.+?)(?: (?:in|im|am|auf|aus) .+)? (?:wieder |schnell |endlich |am besten )*(?:los|weg)$", ["was hilft gegen $1"]],
    ["^(?:wie|womit) (?:bekomme|kriege|krieg|bekomm) (?:ich|man) " + ART + "(\\S+) (?:aus|von|vom) .+(?: raus| weg| heraus)?$", ["was hilft gegen $1"]],
    ["^(?:wie|womit) (?:vertreibe|bekämpfe|stoppe|verhindere|verscheuche|beseitige|behandle|lindere) ich " + ART + "(.+)$", ["was hilft gegen $1"]],
    ["^was (?:kann|soll|muss|darf) (?:ich|man) (?:gegen|bei) " + ART + "(.+?) (?:tun|machen|nehmen|unternehmen)$", ["was hilft gegen $1", "was hilft bei $1"]],
    ["^(?:was (?:mache|tue|tu|mach) ich|was tun|was ist gut|was wirkt|welches (?:mittel|hausmittel) (?:hilft|wirkt)|(?:ein )?(?:hausmittel|mittel|tipps?)) (?:gegen|bei) " + ART + "(.+)$", ["was hilft gegen $1", "was hilft bei $1"]],
    ["^(?:ich habe|ich hab|wir haben|hab|habe) (?:so |ganz |sehr |immer |oft |ständig )?(?:starke |schlimme |viele )?(\\S+)(?: was (?:tun|kann ich tun|soll ich tun|hilft|mache ich))?$", ["was hilft gegen $1", "was hilft bei $1"]],
    ["^(?:was ist (?:besser|gesünder|billiger|günstiger|schneller|größer|teurer|stärker)|soll ich (?:lieber )?|lieber|was nehme ich (?:lieber|besser)) " + ART + "(\\S+) oder " + ART + "(\\S+)$", ["was ist besser $1 oder $2", "was ist der unterschied zwischen $1 und $2", "$1 oder $2"]],
    ["^(?:was (?:unterscheidet)|worin unterscheiden sich|unterschied|wo ist der unterschied(?: zwischen)?|wo liegt der unterschied(?: zwischen)?) " + ART + "(.+?) (?:und|von|vom|oder) " + ART + "(\\S+)$", ["was ist der unterschied zwischen $1 und $2"]],
    ["^(?:lohnt|rechnet|rentiert) sich (.+?)(?: (?:noch|wirklich|eigentlich|für mich|überhaupt))*$", ["lohnt sich $1", "brauche ich $1"]],
    ["^(?:ist|sind) (.+?) (?:sinnvoll|nötig|notwendig|empfehlenswert|zu empfehlen|gut|eine gute idee)$", ["brauche ich $1", "lohnt sich $1"]],
    ["^(?:brauche|brauch|benötige) ich (?:wirklich |unbedingt |eigentlich )?(.+)$", ["lohnt sich $1", "was ist $1"]],
    ["^(?:wo) (?:finde|sehe|steht|seh|find) (?:ich )?(.+)$", ["wo finde ich $1", "wo steht $1", "wie finde ich $1"]],
    ["^(?:wo|bei wem|wie) (?:beantrage|bekomme|kriege|bestelle) ich (.+)$", ["wo beantrage ich $1", "wie beantrage ich $1", "wo bekomme ich $1", "wie bekomme ich $1"]],
    ["^was (?:passiert|ist|droht|geschieht|mache ich)(?: mir)?,? (?:wenn|falls) (?:ich|man) (.+)$", ["was passiert wenn ich $1", "was passiert wenn man $1"]],
    ["^(?:woran|wie|wodurch) (?:merke|sehe|erkenne|merkt|sieht|erkennt|weiß) (?:ich|man),? (.+)$", ["woran erkenne ich $1", "wie erkenne ich $1"]],
    ["^(?:kannst du mir (?:sagen|erklären|verraten)|weißt du|sag mir|erklär mir|erkläre mir|ich (?:möchte|will|wollte) (?:gerne |gern |mal )?wissen|ich frage mich),? (.+)$", ["$1"]],
    ["^(?:erklär|erkläre|erklär mir|erkläre mir|definition|bedeutung von|was heißt|was versteht man unter|was meint man mit) (.+)$", ["was ist $1", "was bedeutet $1"]]
  ],
  en: [
    ["^how (?:do|can|could) (?:i|you|we) (?:get rid of|stop|fight|treat|cure|prevent|deal with|keep away) (?:my |the |these |those |all )?(.+?)(?: in (?:the|my) .+)?$", ["what helps against $1", "what helps with $1"]],
    ["^what (?:can|should|do|could) (?:i|you|we) (?:do|take|use|try) (?:about|against|for|with) (?:my |the |a )?(.+)$", ["what helps against $1", "what helps with $1"]],
    ["^(?:what is good|what's good|what works|what helps|remed(?:y|ies)|home remed(?:y|ies)|tips?) (?:against|for|with) (?:my |a |the )?(.+)$", ["what helps against $1", "what helps with $1"]],
    ["^(?:i have|i've got|i got|we have) (?:a |an |some |bad |terrible )*(.+?)(?: what (?:can|should) i do| what helps| what now)?$", ["what helps against $1", "what helps with $1"]],
    ["^(?:what is|what's|which is) (?:better|healthier|cheaper|faster|bigger) (?:a |an |the )?(.+?) or (?:a |an |the )?(.+)$", ["what is better $1 or $2", "what is the difference between $1 and $2"]],
    ["^(?:difference|what's the difference|how do|what separates) (?:between |of )?(?:a |an |the )?(.+?) (?:and|vs|versus|from) (?:a |an |the )?(.+?)(?: differ)?$", ["what is the difference between $1 and $2"]],
    ["^(?:is it worth (?:getting|buying|having|it to get) |should i (?:get|buy) |do i need )(.+)$", ["is $1 worth it", "do i need $1"]],
    ["^(?:is|are) (.+?) (?:worth it|useful|necessary|a good idea|worth the money)$", ["is $1 worth it", "do i need $1"]],
    ["^how (?:do|can|will) i (?:know|tell|see|notice) (?:if|that|whether|when) (.+)$", ["how can i tell if $1", "how do i know if $1", "how do i recognise $1"]],
    ["^where (?:do|can) i (?:find|get|see) (.+)$", ["where can i find $1", "where do i find $1", "where do i get $1", "how do i find $1"]],
    ["^(?:can you tell me|do you know|tell me|i want to know|i would like to know|i wonder|please explain|explain(?: to me)?),? (.+)$", ["$1", "what is $1"]],
    ["^what does (.+?) mean$", ["what is $1", "what is a $1"]]
  ],
  es: [
    ["^c[oó]mo (?:me libro de|elimino|quito|combato|evito|acabo con|me deshago de|ahuyento|alivio|trato) (.+)$", ["qué ayuda contra $1"]],
    ["^(?:qu[eé] (?:hago|puedo hacer|hay que hacer|debo hacer|tomo|va bien|es bueno|funciona)|remedios?(?: caseros?)?) (?:contra|para|con|por) (.+)$", ["qué ayuda contra $1"]],
    ["^(?:tengo|me duele|hay) (?:mucho |mucha |muchos |muchas |un |una )?(.+?)(?: qu[eé] (?:hago|puedo hacer))?$", ["qué ayuda contra el $1", "qué ayuda contra la $1", "qué ayuda contra los $1", "qué ayuda contra las $1"]],
    ["^(?:qu[eé] es (?:mejor|m[aá]s \\S+)) (.+?) o (.+)$", ["qué es mejor $1 o $2", "qué diferencia hay entre $1 y $2", "cuál es la diferencia entre $1 y $2"]],
    ["^(?:diferencia|en qu[eé] se diferencian?) (?:entre )?(.+?) (?:y|e|de) (.+)$", ["qué diferencia hay entre $1 y $2", "cuál es la diferencia entre $1 y $2"]],
    ["^(?:vale|merece) la pena (.+)$", ["compensa $1", "necesito $1"]],
    ["^c[oó]mo (?:s[eé]|noto|veo|reconozco) (?:si |que |cu[aá]ndo )?(.+)$", ["cómo reconozco $1", "cómo sé si $1", "cómo sé que $1"]],
    ["^(?:me puedes decir|puedes decirme|sabes|dime|quiero saber|expl[ií]came),? (.+)$", ["$1", "qué es $1"]]
  ],
  fr: [
    ["^comment (?:me d[eé]barrasser|se d[eé]barrasser|puis-je me d[eé]barrasser) (?:de |des |du |d')(.+)$", ["que faire contre les $1", "que faire contre $1", "que faire contre le $1", "que faire contre la $1"]],
    ["^comment (?:combattre|[eé]liminer|chasser|[eé]viter|arr[eê]ter|soulager|soigner|traiter) (.+)$", ["que faire contre $1"]],
    ["^(?:que prendre|que puis-je faire|qu'est-ce qui aide|qu'est-ce que je fais|quoi faire|rem[eè]des?(?: de grand-m[eè]re)?) (?:contre|pour|en cas de|avec) (.+)$", ["que faire contre $1", "que faire en cas de $1"]],
    ["^j'ai (?:des |du |de la |un |une |mal [aà] la |mal au )?(.+?)(?: que faire)?$", ["que faire contre les $1", "que faire contre le $1", "que faire contre la $1"]],
    ["^(?:qu'est-ce qui est (?:mieux|plus \\S+)) (.+?) ou (.+)$", ["quelle est la différence entre $1 et $2", "$1 ou $2"]],
    ["^(?:diff[eé]rence|c'est quoi la diff[eé]rence) entre (.+?) et (.+)$", ["quelle est la différence entre $1 et $2"]],
    ["^(?:est-ce que )?(.+?) (?:vaut le coup|en vaut la peine|est-(?:il|elle) utile)$", ["$1 vaut-il la peine", "$1 vaut-elle la peine"]],
    ["^comment (?:savoir|voir|reconna[iî]tre) (?:si |que )?(.+)$", ["comment reconnaître $1", "comment savoir si $1"]],
    ["^(?:pouvez-vous me dire|peux-tu me dire|savez-vous|tu sais|dites-moi|dis-moi|je voudrais savoir|expliquez-moi|explique-moi),? (.+)$", ["$1", "qu'est-ce que $1"]]
  ],
  it: [
    ["^come (?:elimino|mi libero (?:di|da)|mando via|combatto|evito|scaccio|tolgo di mezzo|curo|fermo|allevio) (.+)$", ["cosa aiuta contro $1"]],
    ["^come (?:mi libero|liberarsi) (?:dei|degli) (.+)$", ["cosa aiuta contro i $1", "cosa aiuta contro gli $1"]],
    ["^come (?:mi libero|liberarsi) delle (.+)$", ["cosa aiuta contro le $1"]],
    ["^(?:cosa (?:faccio|posso fare|prendo|va bene|funziona)|che cosa faccio|rimedi(?:o)?) (?:contro|per|con|in caso di) (.+)$", ["cosa aiuta contro $1", "cosa aiuta con $1"]],
    ["^(?:ho|abbiamo) (?:il |la |i |le |un |una |molto )?(.+?)(?: cosa faccio| cosa posso fare)?$", ["cosa aiuta contro il $1", "cosa aiuta contro la $1", "cosa aiuta contro i $1", "cosa aiuta contro le $1"]],
    ["^(?:cosa|che cosa|che) (?:è|e) (?:meglio|pi[uù] \\S+) (.+?) o (.+)$", ["cosa è meglio $1 o $2", "qual è la differenza tra $1 e $2", "che differenza c'è tra $1 e $2"]],
    ["^(?:differenza|in cosa differiscono) (?:tra |fra )?(.+?) e (.+)$", ["qual è la differenza tra $1 e $2", "che differenza c'è tra $1 e $2"]],
    ["^(?:vale la pena|ha senso)(?: avere| comprare| prendere)? (.+)$", ["conviene $1", "mi serve $1"]],
    ["^come (?:capisco|vedo|riconosco|so) (?:se |che |quando )?(.+)$", ["come riconosco $1", "come capisco se $1"]],
    ["^(?:mi puoi dire|puoi dirmi|sai|dimmi|vorrei sapere|spiegami),? (.+)$", ["$1", "cos'è $1", "cosa è $1"]]
  ],
  nl: [
    ["^hoe (?:kom|raak) ik (?:van )?(?:de |het |mijn |die )?(.+?) (?:af|kwijt)$", ["wat helpt tegen $1"]],
    ["^hoe (?:bestrijd|verjaag|stop|voorkom|behandel|verhelp) ik (?:de |het |mijn )?(.+)$", ["wat helpt tegen $1"]],
    ["^(?:wat (?:doe ik|kan ik doen|moet ik doen|te doen|is goed|werkt)|(?:huis)?middel(?:tjes?)?) (?:tegen|bij|voor|aan) (?:de |het |mijn |een )?(.+?)(?: doen)?$", ["wat helpt tegen $1", "wat helpt bij $1"]],
    ["^wat kan ik (?:tegen|bij) (.+?) doen$", ["wat helpt tegen $1", "wat helpt bij $1"]],
    ["^(?:ik heb|we hebben) (?:een |veel |last van )?(.+?)(?: wat (?:nu|kan ik doen|helpt))?$", ["wat helpt tegen $1", "wat helpt bij $1"]],
    ["^wat is (?:beter|gezonder|goedkoper|sneller|groter) (.+?) of (.+)$", ["wat is beter $1 of $2", "wat is het verschil tussen $1 en $2"]],
    ["^(?:verschil|waarin verschillen) (?:tussen )?(.+?) (?:en|van) (.+)$", ["wat is het verschil tussen $1 en $2"]],
    ["^(?:is|zijn) (.+?) (?:de moeite waard|het waard|nuttig|nodig)$", ["loont $1", "heb ik $1 nodig"]],
    ["^hoe (?:weet|zie|merk) ik (?:of |dat |wanneer )?(.+)$", ["hoe herken ik $1", "hoe weet ik of $1"]],
    ["^(?:kun je me (?:zeggen|vertellen)|weet je|vertel me|ik wil weten|leg (?:me )?uit),? (.+)$", ["$1", "wat is $1"]]
  ],
  pl: [
    ["^jak (?:pozby[cć] si[eę]|si[eę] pozby[cć]) (.+)$", ["jak pozbyć się $1"]],
    ["^(?:co (?:robi[cć]|zrobi[cć]|bra[cć]|mog[eę] zrobi[cć]|jest dobre|dzia[lł]a)|domowe sposoby|sposoby?|[sś]rodek) na (.+)$", ["co pomaga na $1"]],
    ["^(?:mam|boli mnie) (.+?)(?: co robi[cć]| co pomaga)?$", ["co pomaga na $1", "mam $1"]],
    ["^co jest (?:lepsze|zdrowsze|ta[nń]sze|szybsze|wi[eę]ksze) (.+?) czy (.+)$", ["co jest lepsze $1 czy $2", "$1 czy $2"]],
    ["^(?:r[oó][zż]nica|jaka r[oó][zż]nica|czym si[eę] r[oó][zż]ni[aą]?) (?:mi[eę]dzy )?(.+?) (?:a|i|od) (.+)$", ["jaka jest różnica między $1 a $2", "czym różni się $1 od $2"]],
    ["^czy warto (?:mie[cć] |kupi[cć] )?(.+)$", ["czy opłaca się $1", "czy potrzebuję $1"]],
    ["^(?:sk[aą]d wiem|jak pozna[cć]|po czym pozna[cć]|jak sprawdzi[cć]) (?:[zż]e |czy |kiedy )?(.+)$", ["po czym poznać $1", "jak rozpoznać $1", "po czym poznać że $1"]],
    ["^(?:mo[zż]esz mi powiedzie[cć]|czy wiesz|wiesz|powiedz mi|chc[eę] wiedzie[cć]|wyja[sś]nij(?: mi)?),? (.+)$", ["$1", "co to jest $1"]]
  ],
  pt: [
    ["^como (?:me livro d[eoa]s?|elimino|acabo com|combato|evito|afasto|trato|paro|alivio) (.+)$", ["o que ajuda contra $1", "o que ajuda contra as $1", "o que ajuda contra os $1", "o que ajuda contra o $1", "o que ajuda contra a $1"]],
    ["^(?:o que (?:fa[cç]o|posso fazer|devo fazer|tomo|[eé] bom|funciona)|rem[eé]dios?(?: caseiros?)?) (?:contra|para|com|em caso de) (.+)$", ["o que ajuda contra $1", "o que ajuda com $1"]],
    ["^(?:tenho|temos|estou com) (?:muita |muito |uma |um )?(.+?)(?: o que (?:fa[cç]o|posso fazer))?$", ["o que ajuda contra a $1", "o que ajuda contra o $1", "o que ajuda contra as $1", "o que ajuda contra os $1"]],
    ["^o que [eé] (?:melhor|mais \\S+) (.+?) ou (.+)$", ["o que é melhor $1 ou $2", "qual é a diferença entre $1 e $2"]],
    ["^(?:diferen[cç]a|em que se distinguem) (?:entre )?(.+?) e (.+)$", ["qual é a diferença entre $1 e $2"]],
    ["^vale a pena (?:ter |comprar )?(.+)$", ["compensa $1", "preciso de $1"]],
    ["^como (?:sei|vejo|noto|reconhe[cç]o) (?:se |que |quando )?(.+)$", ["como reconheço $1", "como sei se $1"]],
    ["^(?:pode dizer-me|podes dizer-me|sabe|sabes|diga-me|diz-me|quero saber|explique-me|explica-me),? (.+)$", ["$1", "o que é $1"]]
  ],
  el: [
    ["^π[ωώ]ς (?:να |θα )?(?:δι[ωώ]ξω|ξεφορτωθ[ωώ]|απαλλαγ[ωώ] απ[οό]|καταπολεμ[ωώ]|σταματ[ωώή]\\S*|αποφεύγω) (.+)$", ["πώς να διώξω $1", "τι κάνω για $1", "τι βοηθάει για $1", "πώς να σταματήσω $1"]],
    ["^(?:τι (?:κ[αά]νω|να κ[αά]νω|μπορ[ωώ] να κ[αά]νω|κ[αά]νει καλ[οό]|πα[ιί]ρνω|βοηθ[αά]ει|βοηθ[αά])) (?:για|με|κατ[αά]|στ[οηα]ν?|σε) (.+)$", ["τι κάνω για $1", "τι βοηθάει για $1", "τι βοηθάει στο $1", "τι βοηθάει στην $1", "τι κάνω με $1"]],
    ["^(?:[εέ]χω|με πονάει) (?:πολ[υύ] |[εέ]να |μια )?(.+?)(?: τι (?:να )?κ[αά]νω)?$", ["τι βοηθάει στον $1", "τι βοηθάει στην $1", "τι βοηθάει στο $1", "έχω $1"]],
    ["^τι ε[ιί]ναι (?:καλ[υύ]τερο|πιο \\S+) (.+?) [ηή] (.+)$", ["τι είναι καλύτερο $1 ή $2", "ποια είναι η διαφορά $1 και $2", "$1 ή $2"]],
    ["^(?:διαφορ[αά]|τι διαφορ[αά] [εέ]χ\\S+|σε τι διαφ[εέ]ρ\\S+) (?:αν[αά]μεσα σε |μεταξ[υύ] )?(.+?) (?:και|με|απ[οό]) (.+)$", ["ποια είναι η διαφορά ανάμεσα σε $1 και $2", "διαφορά $1 και $2", "διαφορά $1 $2"]],
    ["^(?:συμφ[εέ]ρει|αξ[ιί]ζει)(?: να π[αά]ρω| να αγορ[αά]σω)? (.+)$", ["αξίζει $1", "χρειάζομαι $1"]],
    ["^(?:π[ωώ]ς (?:ξ[εέ]ρω|καταλαβα[ιί]νω|βλ[εέ]πω)|απ[οό] πο[υύ] καταλαβα[ιί]νω) (?:αν |[οό]τι |π[οό]τε )?(.+)$", ["πώς καταλαβαίνω αν $1", "πώς καταλαβαίνω $1", "πώς αναγνωρίζω $1"]],
    ["^(?:μπορε[ιί]ς να μου πεις|ξ[εέ]ρεις|πες μου|θ[εέ]λω να μ[αά]θω|εξ[ηή]γησ[εέ] μου),? (.+)$", ["$1", "τι είναι $1"]]
  ],
  tr: [
    ["^(?:bana s[oö]yler misin|biliyor musun|s[oö]yle bana|bilmek istiyorum|a[cç][ıi]klar m[ıi]s[ıi]n) (.+)$", ["$1"]],
    ["^(.+?) (?:mi|m[ıuü]) (?:daha iyi )?(.+?) (?:mi|m[ıuü])(?: daha iyi)?$", ["$1 ile $2 arasındaki fark nedir", "$1 mı $2 mı"]],
    ["^(.+?) (?:i[cç]in )?(?:ne yapabilirim|ne yapmal[ıi]y[ıi]m|ne yapay[ıi]m|ne iyi gelir)$", ["$1 ne iyi gelir"]],
    ["^(.+?)(?:dan|den|tan|ten) nas[ıi]l kurtulurum$", ["$1dan kurtulmak", "$1den kurtulmak", "$1ya ne iyi gelir", "$1ye ne iyi gelir"]]
  ] };
  Object.keys(WAYS).forEach(function (l) { WAYS[l] = WAYS[l].map(function (x) { return [new RegExp(x[0], "i"), x[1]]; }); });
  function ways(text) {
    var out = [], t = String(text).replace(/[?!.,;:„“"]+/g, " ").replace(/\s+/g, " ").trim(), same = norm(t);
    (WAYS[LANG] || []).forEach(function (w) {
      var m = w[0].exec(t); if (!m) return;
      w[1].forEach(function (p) { var x = p.replace(/\$(\d)/g, function (a, i) { return m[+i] || ""; }).trim(); if (norm(x) !== same && out.indexOf(x) < 0) out.push(x); });
    });
    return out.slice(0, 6);
  }

  window.livoVor = {
    ways: ways,
    city: city, strong: function (t) { return placed(t, false); },
    tidy: function (t) { return T[LANG] ? tidy(t) : ""; }, parts: parts, placed: placed, tongue: tongue,
    // Fassungen für den Fall, dass Livo auf die Frage selbst nichts weiß - die beste zuerst
    tries: function (text) {
      if (!T[LANG]) return [];
      var S = window.livoKlang, z = S && S.words(text); // nach Klang berichtigt (klang.js)
      var out = z ? [z] : [], a = placed(text, true), b = tidy(text), c = b && placed(b, true);
      var v = appWords(text);
      var y = v ? "" : K().fixed ? K().fixed(text) : ""; // Tippfehler nach Buchstaben berichtigt ("Termin spreichern"), für Fragen zur App
      [v, a, b, c, z && tidy(z), y].forEach(function (x) { if (x && x !== text && out.indexOf(x) < 0) out.push(x); });
      if (b && window.livoKatalog && livoKatalog.fixed) { var f = livoKatalog.fixed(b); if (f && out.indexOf(f) < 0) out.push(f); }
      // "Mein Wasserkocher ist verkalkt. Was kann ich tun?": der Satz, der etwas sagt
      String(text).split(/(?<=\p{L}{2})[.!?;]\s+/u).map(end).forEach(function (x, i, all) { if (all.length > 1 && split(x).length > 2 && out.indexOf(x) < 0) out.push(x); });
      var w = ways(text);
      return w.length ? w.concat(out.filter(function (x) { return w.indexOf(x) < 0; })).slice(0, 8) : out.slice(0, 5);
    },
    // für die Bedeutungssuche (ml.js): alles, was vielleicht gefragt wird
    all: function (text) { var p = parts(text) || [], o = p.slice(0, 2); this.tries(text).forEach(function (x) { if (o.indexOf(x) < 0) o.push(x); }); return (p.length ? o.slice(0, 2).concat(this.second(p[0], p[1]).filter(function (x) { return x !== p[1]; }).slice(0, 3)) : o).slice(0, 5); },
    // "wie lange kocht ein Ei" + "wie lange Kartoffeln": dem zweiten Teil fehlt das Tätigkeitswort des ersten
    second: function (a, b) {
      var out = [], n = split(b).map(norm), d = dict(LANG);
      if (said(b)) return [b];
      var thin = K().count && K().count(b) < 3; // kaum Inhalt: das Tätigkeitswort fehlt wohl
      if (!thin) out.push(b);
      if (n.length < 8) split(a).forEach(function (w) { var x = norm(w); if (x.length > 2 && n.indexOf(x) < 0 && !d.fill[x] && !(K().isStop && K().isStop(x))) out.push(b + " " + w.replace(/[^\p{L}\d'’-]/gu, "")); });
      if (LANG === "tr") out.reverse(); // das Tätigkeitswort steht am Ende
      if (out[0] !== b) out.push(b); var c = tidy(b); if (c) out.push(c);
      return out.slice(0, 6);
    },
    texts: T
  };
})();
