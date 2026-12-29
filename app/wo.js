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
  root.livoWo = function (text, after) {
    var l = L(), X = T[l], N = root.livoLand, s = clean(norm(text)), i, m, r;
    if (!X || !N || !N.named || !N.all() || !s || s.length > 90) return null;
    if (!after) {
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
