// heylivo: Länderwissen für "Frag Livo" (seit 24.12.2026) - auf dem Gerät, ohne KI.
//   "Hauptstadt von Spanien", "Wovon ist Wien die Hauptstadt?", "Womit bezahlt man in der Schweiz?", "Vorwahl Griechenland",
//   "Welches Land hat die Vorwahl +43?", "Wie viele Einwohner hat Italien?", "Wie groß ist Portugal?", "Welche Sprache spricht man in Brasilien?",
//   "Notruf in den USA", "Fährt man in England links?", "Brauche ich in Thailand einen Adapter?", "Ist die Schweiz in der EU?",
//   "Hauptstadt von Bayern", "Wofür steht das Kennzeichen HN?", "Größtes Land in Afrika" und die Nachfrage "Und Italien?" / "Und die Währung?"
// Es muss immer der GANZE Satz passen (Land + Frage + Füllwörter) - bleibt ein Wort übrig, null, und es geht weiter wie bisher.
// Daten: app/laender/<sprache>.json, gebaut aus Wikidata, Weltbank (Einwohner) und Wikipedia (Kennzeichen) mit automation/fragen/laender/
// Zeile: [ISO, Name, andere Namen, Dativ mit Artikel, "auf"?, Hauptstadt, Zusatz, Währung, Code, Vorwahl, Einwohner, km², Kontinent, Fahrseite, Stecker, Sprachen, Notruf, EU?]
(function (root) {
  var VERSION = 1;
  var L = {
    de: {
      loc: "de-DE",
      fill: "wie|was|wo|welche|welcher|welches|welchem|welchen|ist|sind|hat|haben|besitzt|der|die|das|den|dem|des|ein|eine|einen|von|vom|fur|in|im|nach|aus|auf|man|es|gibt|lautet|heisst|nummer|mir|sag|sage|nenn|nenne|kannst|du|bitte|eigentlich|denn|mal|dort|da|gerade|aktuell|offizielle|ich|livo|hey|weisst|zu|land|muss|hoch|und|noch|genau|ungefahr|etwa",
      intents: [
        ["cap", /\b(?:hauptstadt|regierungssitz)\b/],
        ["em", /\b(?:notruf|notrufnummer|notfallnummer|notrufnummern)\b|\bnummer (?:der|von der) polizei\b|\bpolizei nummer\b/],
        ["tel", /\b(?:landesvorwahl|landervorwahl|telefonvorwahl|vorwahl)\b/],
        ["eu", /\b(?:mitglied |teil )?(?:in |von )?der (?:eu|europaischen union)\b|\beu (?:land|mitglied|staat)\b|\bgehort zur (?:eu|europaischen union)\b|\bgehort (?=.*zur (?:eu|europaischen union)\b)/],
        ["cur", /\b(?:landeswahrung|wahrung|zahlungsmittel)\b|\b(?:womit|mit was|wie|welches geld|welchem geld|mit welchem geld) (?:be)?zahlt? (?:man|ich)?\b|\b(?:womit|mit was) (?:kann|muss) (?:man|ich)\b(?=.*\b(?:be)?zahlen\b)|\bden euro\b|\bmit euro (?:be)?zahlen\b|\bwelches geld\b/],
        ["pop", /\b(?:einwohnerzahl|bevolkerung|einwohner)\b|\bmenschen (?:leben|wohnen|gibt)\b|\bleben\b(?=.*\bmenschen\b)/],
        ["area", /\bwie gross\b|\b(?:flache|quadratkilometer)\b/],
        ["side", /\b(?:linksverkehr|rechtsverkehr|strassenseite|seite)\b|\b(?:links|rechts)\b/],
        ["plug", /\b(?:steckdosen?|stecker|steckdosenadapter|reiseadapter|reisestecker|adapter)\b/],
        ["lang", /\b(?:amtssprachen?|landessprache|sprachen?)\b/],
        ["cont", /\b(?:kontinent|erdteil)\b|\bwo (?:liegt|liegen|ist|sind|befindet sich)\b|\b(?:liegt|liegen)\b(?=.*\b(?:europa|asien|afrika|ozeanien|sudamerika|nordamerika)\b)/]
      ],
      extra: { cur: "bezahlt|zahlt|bezahlen|zahlen|bezahle|zahle|geld|kann|womit|schon|mit", pop: "viel|viele|leben|wohnen|menschen|anzahl|zahl", area: "gross|quadratkilometer|viele|viel|flache", side: "fahrt|fahren|faehrt|verkehr|auto|strasse|seite|links|rechts|oder|herrscht|autos|welche",
        plug: "brauche|braucht|benotige|passen|passt|deutsche|deutscher|deutschen|reise|strom|typ|urlaub|unsere|steckdosen|stecker|adapter|bei", lang: "spricht|sprechen|gesprochen|wird|werden|redet|leute|viele|viel", cont: "liegt|liegen|befindet|sich|europa|asien|afrika|ozeanien|sudamerika|nordamerika|kontinent|welt|uberhaupt",
        eu: "mitglied|staat|gehort|europaischen|union|zur|eu|teil|schon|noch|nicht", tel: "telefon|international|internationale|anrufen|telefonnummer", em: "polizei|krankenwagen|feuerwehr|rettung|rettungsdienst|notarzt|ruft|rufe|rufen|wahle|wahlt|ambulanz", cap: "stadt" },
      capOf: /^(?:in welchem land liegt|zu welchem land gehort|in welchem land ist|wo liegt|wo ist|wovon ist|von welchem land ist|welches land hat die hauptstadt|welches land hat als hauptstadt|von was ist|in welchem bundesland liegt|welches bundesland hat die hauptstadt) (.+?)(?: die hauptstadt| hauptstadt)?$|^(.+) ist (?:die )?hauptstadt (?:von )?(?:welchem land|wem|was|wo)$/,
      telOf: /^(?=.*\b(?:vorwahl|anruf|angerufen|nummer|land)\b)(?:.* )?(?:\+|00) ?(\d{1,4})(?: .*)?$|^vorwahl (\d{2,4})$/,
      telBad: /\b(mein\w*|erinner\w*|morgen|heute|speicher\w*|notier\w*|uhr)\b/,
      plate: /^(?:(?:wofur|fur was|was|wo|woher|zu welcher stadt|welche stadt|welcher ort|welcher kreis|aus welcher stadt)\b.*)?\b(?:auto|kfz )?(?:kennzeichen|nummernschild)(?: mit)? ([a-zäöü]{1,3})(?: (?:steht|her|gehort|ist|kommt|das|fur|hat|bedeutet|zu|was|welche|stadt))*$|^(?:wofur|fur was) steht ([a-zäöü]{1,3}) (?:auf|beim|am) (?:dem |einem )?(?:auto|kfz )?(?:kennzeichen|nummernschild|auto)$|^was bedeutet ([a-zäöü]{1,3}) (?:auf|beim|am) (?:dem |einem )?(?:auto|kfz )?(?:kennzeichen|nummernschild|auto)$/,
      plateOf: /^(?:welches|was fur ein|wie ist das|wie lautet das)? ?(?:auto|kfz )?(?:kennzeichen|nummernschild) (?:hat|haben|ist|von|fur|aus) (?:autos (?:aus|in) )?(?:der |die |stadt |landkreis )*(.+)$/,
      top: /^(?:was ist |welches ist |welches land ist |wie heisst |nenn mir |welches )?(?:das |dem )?(grosstes?|kleinstes?|am grossten|am kleinsten|bevolkerungsreichste)(?: land| staat)?(?: (?:der|auf der|von der|in|von|im) (?:ganzen )?(welt|erde|europa|asien|afrika|sudamerika|nordamerika|ozeanien|der eu|deutschland))?$|^(?:welches|in welchem) land (?:hat die|hat|leben die) (meisten) (?:einwohner|menschen|leute)(?: (?:der|in|von) (welt|europa|asien|afrika|sudamerika|nordamerika|ozeanien|der eu))?$/,
      count: /^(?:wie viele|wieviele) (lander|staaten|bundeslander|eu lander|mitglieder)(?: (?:gibt es|sind|hat|gehoren))?(?: (?:in|zu|zur|auf|die|der))*(?: (?:der )?(welt|erde|eu|europaischen union|deutschland))?(?: gibt es| mitglied)?$/,
      list: /^(?:welche|alle|nenn mir die|nenne die|was sind die|wie heissen die) (?:16 )?(bundeslander|lander|eu lander|staaten)(?: (?:gibt es|sind|liegen|gehoren|hat|der|in|zur|zu|von))*(?: (?:der )?(deutschland|eu|europaischen union|sudamerika))?(?: gibt es| mitglied)?$/,
      follow: /^(?:und |oder )?(?:wie ist es |wie sieht es |was ist )?(?:mit |bei |fur |von |in |im |vom |auf )?/,
      cont: { europa: "Europa", asien: "Asien", afrika: "Afrika", sudamerika: "Südamerika", nordamerika: "Nordamerika", ozeanien: "Ozeanien" }
    }
  };
  var DB = {}, job = {}, mem = null;
  function lang() { return typeof LANG !== "undefined" ? LANG : "de"; }
  function norm(t) {
    return String(t || "").toLowerCase().replace(/ß/g, "ss").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[’'`´ʻ]/g, " ").replace(/(\d)[.](?=\d)/g, "$1").replace(/[^a-z0-9+а-яα-ω]+/g, " ").replace(/\s+/g, " ").trim();
  }
  function esc(x) { return x.replace(/[+]/g, "\\+"); }
  // Tabelle merken: Namen (längste zuerst), damit "Guinea-Bissau" vor "Guinea" gefunden wird
  function put(l, d) {
    var n = [], caps = {}, places = {};
    d.l.forEach(function (c) {
      var o = { iso: c[0], n: c[1], dat: c[3] || c[1], art: !!c[3], auf: c[4], cap: c[5], note: c[6], cur: c[7], code: c[8], tel: c[9], pop: c[10], area: c[11], cont: c[12].split("|"), side: c[13], plug: c[14], lang: c[15] ? c[15].split(",") : [], em: c[16], eu: c[17] };
      [c[1]].concat(c[2] ? c[2].split("|") : [], c[3] ? [c[3].replace(/^(der|dem|den) /, "")] : []).forEach(function (x) { n.push([norm(x), o]); });
      caps[norm(c[5])] = o;
      d.l[c[0]] = o;
    });
    d.r.forEach(function (r) { n.push([norm(r[0]), d.l[r[1]], r[0]]); });
    d.b.forEach(function (b) {
      var o = { land: 1, n: b[0], dat: b[0] === "Saarland" ? "dem Saarland" : b[0], art: b[0] === "Saarland", neutral: 1, cap: b[1], area: b[2], pop: b[3], cont: [] };
      n.push([norm(b[0]), o]);
      if (b[1] && !caps[norm(b[1])]) caps[norm(b[1])] = o;
    });
    Object.keys(d.k).forEach(function (k) {
      var p = d.k[k];
      [p[0], p[1]].forEach(function (x) { if (x) { x = norm(x); (places[x] = places[x] || []).push(k); } });
    });
    n.sort(function (a, b) { return b[0].length - a[0].length; });
    DB[l] = { names: n, caps: caps, k: d.k, b: d.b, places: places, all: d.l.map(function (c) { return d.l[c[0]]; }) };
  }
  function load() {
    var l = lang();
    if (!L[l] || job[l] || typeof fetch !== "function") return job[l] || null;
    return (job[l] = fetch("laender/" + l + ".json?v=" + VERSION).then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
      .then(function (d) { put(l, d); }).catch(function () { job[l] = null; }));
  }
  function find(s, D) {
    for (var i = 0; i < D.names.length; i++) {
      var x = D.names[i], m = new RegExp("(^| )" + esc(x[0]) + "(?= |$)").exec(s);
      if (m) return { o: x[1], region: x[2], rest: (s.slice(0, m.index) + " " + s.slice(m.index + m[0].length)).replace(/\s+/g, " ").trim() };
    }
    return null;
  }
  function empty(s, X, id) {
    return !s.replace(new RegExp("(^| )(?:" + X.fill + (id && X.extra[id] ? "|" + X.extra[id] : "") + ")(?= |$)", "g"), " ").replace(new RegExp("(^| )(?:" + X.fill + (id && X.extra[id] ? "|" + X.extra[id] : "") + ")(?= |$)", "g"), " ").trim();
  }
  function intent(s, X) {
    for (var i = 0; i < X.intents.length; i++) {
      var m = X.intents[i][1].exec(s);
      if (m) return { id: X.intents[i][0], rest: (s.slice(0, m.index) + " " + s.slice(m.index + m[0].length)).replace(/\s+/g, " ").trim() };
    }
    return null;
  }
  // Zahlen freundlich: 83.522.129 -> "84 Millionen", 1.361.000 -> "1,4 Millionen", 38.700 -> "39.000"
  function round(n, X) {
    if (n >= 1e9) return (Math.round(n / 1e8) / 10).toLocaleString(X.loc) + " Milliarden";
    if (n >= 1e6) return (n < 1e7 ? Math.round(n / 1e5) / 10 : Math.round(n / 1e6)).toLocaleString(X.loc) + (n < 1.05e6 ? " Million" : " Millionen");
    var p = Math.pow(10, Math.max(0, String(Math.round(n)).length - 2));
    return (Math.round(n / p) * p).toLocaleString(X.loc);
  }
  function km2(n, X) { var p = Math.pow(10, Math.max(0, String(Math.round(n)).length - 3)); return (n < 10 ? n : Math.round(n / p) * p).toLocaleString(X.loc); }
  function up(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function inn(o) { return o.auf ? "auf " + o.dat : /^dem /.test(o.dat) ? "im " + o.dat.slice(4) : "in " + o.dat; }
  function gen(o) { return /^der /.test(o.dat) ? o.dat : von(o); } // "der Türkei", "von Spanien", "vom Iran"
  function von(o) { return /^dem /.test(o.dat) ? "vom " + o.dat.slice(4) : "von " + o.dat; }
  function plural(o) { return /^den /.test(o.dat); }
  function nom(o) { return !o.art ? o.n : o.neutral ? "das " + o.n : /^dem /.test(o.dat) ? "der " + o.n : "die " + o.n; }
  function and(a) { return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " und " + a[a.length - 1]; }
  var SAY = {
    de: {
      cap: function (o) { return o.cap ? "Die Hauptstadt " + gen(o) + " ist " + o.cap + "." + (o.note ? " " + o.note : "") : o.n + " ist Stadt und Bundesland zugleich."; },
      cur: function (o) { return !o.cur ? null : o.code === "EUR" ? up(inn(o)) + " bezahlt man mit dem Euro." : "Die Währung " + inn(o) + " heißt " + o.cur + (/\(/.test(o.cur) ? "." : " (" + o.code + ")."); },
      tel: function (o) { return o.tel ? "Die Vorwahl " + gen(o) + " ist " + o.tel + " oder 00" + o.tel.slice(1) + "." + (o.iso === "DE" ? "" : o.iso === "IT" ? " In Italien wählst du die 0 der Ortsvorwahl immer mit." : " Die erste 0 der Ortsvorwahl lässt du dann meist weg.") : null; },
      pop: function (o, X) { return up(inn(o)) + " leben etwa " + round(o.pop, X) + " Menschen."; },
      area: function (o, X) {
        var q = o.area / 357588, t = "Die Fläche " + gen(o) + " beträgt etwa " + km2(o.area, X) + " Quadratkilometer.";
        if (o.land || o.iso === "DE") return t;
        if (q >= 1.5) return t + " Das ist etwa " + (q < 10 ? Math.round(q * 10) / 10 : Math.round(q)).toLocaleString(X.loc) + "-mal so groß wie Deutschland.";
        if (q > 0.7) return t + " Das ist ähnlich groß wie Deutschland.";
        return 1 / q < 200 ? t + " Deutschland ist etwa " + Math.round(1 / q) + "-mal so groß." : t;
      },
      lang: function (o) { return !o.lang.length ? null : o.lang.length === 1 ? "Die Amtssprache " + inn(o) + " ist " + o.lang[0] + "." : "Die Amtssprachen " + inn(o) + " sind " + and(o.lang) + "."; },
      em: function (o) {
        if (!o.em) return o.iso ? "Die Notrufnummer " + inn(o) + " habe ich nicht sicher. Mit dem Handy klappt oft die 112. Frag am besten gleich bei der Ankunft im Hotel danach." : null;
        if (o.iso === "DE") return "Der Notruf in Deutschland ist die 112, die Polizei erreichst du unter 110.";
        var p = /^P(\d+) R(\d+)$/.exec(o.em);
        return p ? up(inn(o)) + " erreichst du die Polizei unter " + p[1] + " und den Rettungsdienst unter " + p[2] + "." : "Der Notruf " + inn(o) + " ist die " + o.em.replace("|", " oder die ") + ".";
      },
      side: function (o) { return o.side ? up(inn(o)) + " fährt man " + (o.side === "l" ? "links. Schau als Fußgänger zuerst nach rechts." : "rechts" + (o.iso === "DE" ? "." : ", wie in Deutschland.")) : null; },
      plug: function (o) {
        if (!o.plug) return null;
        var v = /^(US|CA|JP|TW|MX)$/.test(o.iso) ? " Prüf auch, ob dein Gerät mit der niedrigeren Spannung dort zurechtkommt." : "";
        return o.iso === "DE" ? "In Deutschland passen Schukostecker und flache Eurostecker." : o.plug === "ok" ? up(inn(o)) + " passen deutsche Stecker, du brauchst keinen Adapter." : o.plug === "nein" ? up(inn(o)) + " brauchst du für deutsche Stecker einen Reiseadapter." + v : up(inn(o)) + " passen deutsche Stecker nur teilweise. Nimm sicherheitshalber einen Reiseadapter mit.";
      },
      cont: function (o) {
        if (o.land && !o.cap) return o.n + " ist Stadt und Bundesland in Deutschland.";
        if (o.land) return up(nom(o)) + " ist ein Bundesland in Deutschland.";
        var c = o.cont, k = c[1] === "K";
        return up(nom(o)) + " " + (plural(o) ? "liegen" : "liegt") + (k ? " in der Karibik und zählt zu Nordamerika." : " in " + (c[1] ? c[0] + " und zu einem kleineren Teil in " + c[1] : c[0]) + ".");
      },
      eu: function (o) { return o.land ? null : (o.eu ? "Ja, " : "Nein, ") + nom(o) + (plural(o) ? " sind" : " ist") + (o.eu ? "" : " nicht") + " Mitglied der EU." ; },
      region: function (r, o) { return r + " gehört zu" + (/^der /.test(o.dat) ? "r " + o.dat.slice(4) : /^dem /.test(o.dat) ? "m " + o.dat.slice(4) : " " + o.dat) + ". "; }
    }
  };

  function plates(s, X, D) {
    var m = X.plate.exec(s), k, p;
    if (m) {
      k = (m[1] || m[2] || m[3]).toUpperCase();
      var c = Object.keys(D.k).filter(function (x) { return norm(x) === norm(k); });
      if (!c.length) return null;
      return c.map(function (x) {
        p = D.k[x];
        var land = D.b[p[2]][0];
        return x + " steht für " + p[0] + (p[0] === land ? "" : /^Saarland$/.test(land) ? " im Saarland" : " in " + land) + "." + (p[1] ? " Es gilt für: " + p[1] + "." : "");
      }).slice(0, 2).join(" ");
    }
    if ((m = X.plateOf.exec(s))) {
      p = D.places[m[1]] || D.places["landkreis " + m[1]] || D.places["kreis " + m[1]];
      return p ? "Das Kennzeichen von " + D.k[p[0]][D.places[m[1]] && norm(D.k[p[0]][0]) === m[1] ? 0 : 1] + " ist " + p.slice(0, 4).join(" oder ") + "." : null;
    }
    return null;
  }
  function world(s, X, D) {
    var m = X.top.exec(s), a, w, key;
    if (m) {
      w = m[2] || m[4] || "welt"; key = m[3] || /reich/.test(m[1]) ? "pop" : "area";
      if (w === "deutschland") return null;
      a = D.all.filter(function (o) { return w === "welt" || w === "erde" ? 1 : w === "der eu" ? o.eu : o.cont.indexOf(X.cont[w]) >= 0; });
      a.sort(function (x, y) { return y[key] - x[key]; });
      var o = /klein/.test(m[1] || "") ? a[a.length - 1] : a[0], wo = w === "welt" || w === "erde" ? "der Welt" : w === "der eu" ? "der EU" : "in " + X.cont[w];
      mem = { o: o, id: key, at: Date.now() };
      return key === "pop" ? "Die meisten Einwohner " + wo.replace("der Welt", "weltweit").replace("der EU", "in der EU") + " hat " + nom(o) + ": etwa " + round(o.pop, X) + " Menschen." : "Das " + (/klein/.test(m[1]) ? "kleinste" : "größte") + " Land " + wo + " ist " + nom(o) + " mit etwa " + km2(o.area, X) + " Quadratkilometern." + (w === "europa" && o.iso === "RU" ? " Der größte Teil davon liegt aber in Asien." : "");
    }
    if ((m = X.count.exec(s))) {
      if (m[1] === "bundeslander") return "Deutschland hat 16 Bundesländer.";
      if (m[1] === "mitglieder" && !m[2]) return null;
      if (/eu/.test(m[1] + " " + (m[2] || ""))) return "Die EU hat 27 Mitgliedsländer.";
      return m[2] === "deutschland" ? null : "Es gibt 193 Länder in den Vereinten Nationen. Mit dem Vatikan und Palästina zählt man oft 195.";
    }
    if ((m = X.list.exec(s))) {
      if (m[1] === "bundeslander") return "Die 16 Bundesländer sind " + and(D.b.map(function (b) { return b[0]; })) + ".";
      if (/eu/.test(m[1] + " " + (m[2] || "").replace("europaischen union", "eu"))) return "Zur EU gehören " + and(D.all.filter(function (o) { return o.eu; }).map(nom)) + ".";
      if (m[2] === "sudamerika") return "In Südamerika liegen " + and(D.all.filter(function (o) { return o.cont[0] === "Südamerika"; }).map(nom)) + ".";
    }
    return null;
  }

  function answer(text) {
    var l = lang(), X = L[l], D = DB[l], m, f, i, o;
    if (!X || !D) return null;
    var s = norm(text);
    if (!s || s.length > 110) return null;
    var r = plates(s, X, D) || world(s, X, D);
    if (r) return r;
    if ((m = X.telOf.exec(s)) && !X.telBad.test(s)) {
      var t = "+" + (m[1] || m[2]);
      f = D.all.filter(function (c) { return c.tel === t; });
      if (f.length) return "Die Vorwahl " + t + " gehört zu " + and(f.map(function (c) { return c.dat; })) + ".";
    }
    if ((m = X.capOf.exec(s)) && (o = D.caps[(m[1] || m[2]).replace(/^(?:die hauptstadt|die stadt|stadt) /, "")]) && (/hauptstadt/.test(s) || !find(m[1] || m[2], D))) {
      mem = { o: o, id: "cap", at: Date.now() };
      return o.cap + " ist die Hauptstadt " + gen(o) + ".";
    }
    f = find(s, D);
    i = intent(f ? f.rest : s, X);
    var last = root.livoLast, fresh = mem && Date.now() - mem.at < 600000 && last && last.kind === "land";
    if (f && !i && fresh && empty(f.rest.replace(X.follow, " ").trim(), X)) i = { id: mem.id, rest: "" };       // "Und Italien?"
    if (!f && i && fresh && /^und /.test(s)) f = { o: mem.o, region: mem.region, rest: s };                         // "Und die Währung?"
    if (!f || !i || !empty(i.rest, X, i.id)) return null;
    o = f.o;
    if (f.region && /^(cap|pop|area)$/.test(i.id)) return null;
    if (!SAY[l][i.id]) return null;
    r = i.id === "cont" && f.region ? "" : SAY[l][i.id](o, X);
    if (r === null || r === undefined) return null;
    mem = { o: o, id: i.id, region: f.region, at: Date.now() };
    return (f.region ? SAY[l].region(f.region, o) : "") + r;
  }

  root.livoLand = { load: load, put: put, answer: answer, forget: function () { mem = null; } };
})(typeof window !== "undefined" ? window : globalThis);
