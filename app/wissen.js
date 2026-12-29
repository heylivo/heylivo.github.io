// heylivo: Wissensdatenbank in "Frag Livo" (seit 21.12.2026) - ohne KI in der App, in allen 10 Sprachen.
// Kann Livo eine Frage sonst nicht beantworten, sucht sie hier: Einträge aus Supabase (livo_wissen, nur status 'live',
// Sprache der App, Land leer oder das Land aus "Jahr im Blick"). Gefunden: Antwort plus Quelle (Wikipedia-Link).
// Nicht gefunden: Die Frage geht gekürzt und ohne Konto-Bezug in livo_fragen (ohne Zahlen, E-Mail, Links, Namen aus
// den eigenen Fristen und dem gemerkten Vornamen). Persönliche Fragen ("Wann ist MEIN Zahnarzt?") nie.
// Jede Nacht beantwortet der Ablauf .github/workflows/livo-wissen.yml die gesammelten Fragen (automation/wissen/).
// Der Ablauf lädt diese Datei, um Fragen genauso zu vergleichen wie die App (tokens, score) - nichts davon ändern,
// ohne dort zu testen. greeting.js fragt livoWissen.reply(text) an den Stellen "nicht verstanden" / "keine Frist".

(function (root) {
  var KEY = "livo.wissen.", TTL = 12 * 3600000, rows = null, busy = false, sent = {};
  // Wörter ohne Inhalt (Fragewörter, Artikel, Hilfsverben) - der Rest entscheidet, ob eine Frage passt
  var STOP = {
    de: "was wer wie wo wann warum wieso weshalb welche welcher welches welchen wieviel viele viel lange oft ist sind war waren wird werden wurde hat haben hatte kann konnen muss mussen darf soll sollte gibt es ein eine einen einem einer der die das den dem des und oder mit von zu zum zur bei im in am an auf fur uber unter nach vor aus man ich du er sie wir ihr mir mich dir noch auch schon eigentlich genau bitte livo hey mal denn",
    en: "what who how where when why which whats many much long often is are was were will be been has have had can could must should do does did there a an the and or with of to at in on for about from by i you he she we they me my your it its please livo hey tell",
    el: "τι ποιος ποια ποιο ποιοι ποιες πως που ποτε γιατι ποσο ποσα ποσες ειναι ηταν θα εχει εχουν μπορω μπορει πρεπει υπαρχει ενα ενας μια ο η το οι τα του της των τον την στο στη στην στον σε με για απο και ή να μου σου πες μας livo",
    es: "que quien como donde cuando por cual cuales cuanto cuantos cuantas es son fue era sera ha han hay puede puedo debo tengo un una unos unas el la los las lo de del al en con por para y o a me mi tu se le livo dime",
    fr: "quoi qui comment ou quand pourquoi quel quelle quels quelles combien est sont etait sera a ont peut puis dois faut il y un une des le la les l de du au aux en avec pour par et ou a je tu me mon ma ce cette livo dis",
    it: "cosa che chi come dove quando perche quale quali quanto quanti quante e sono era sara ha hanno puo posso devo ci un una uno il lo la i gli le l di del della dei al alla in con per da e o mi ti si livo dimmi",
    nl: "wat wie hoe waar wanneer waarom welke welk hoeveel lang vaak is zijn was waren wordt worden heeft hebben kan kun moet mag er een de het van voor met op in aan bij naar en of ik je jij mij mijn livo zeg",
    pl: "co kto jak gdzie kiedy dlaczego czemu ktory ktora ktore ile jest sa byl byla bedzie ma maja moze moge musze trzeba czy sie w we z ze na do od o dla i lub a mi mnie moj livo powiedz",
    pt: "que quem como onde quando porque porquê qual quais quanto quantos quantas e sao foi era sera tem ha pode posso devo um uma uns umas o a os as de do da dos das no na em com por para e ou me meu minha livo diga",
    tr: "ne kim nasil nerede ne zaman neden niye hangi kac kadar mi mu mı mü dir dır midir var yok olur olan bir ve veya ile icin gibi bu su o ben sen benim bana livo soyle"
  };
  // Persönliche Fragen (eigene Fristen) - werden nie gemeldet
  var MINE = {
    de: /(^|\s)(mein|meine|meinen|meinem|meiner|meines|habe ich|hab ich|ich habe)(\s|$)/, en: /(^|\s)(my|mine|i have|have i|do i have)(\s|$)/,
    el: /(^|\s)(μου|εχω)(\s|$)/, es: /(^|\s)(mi|mis|tengo)(\s|$)/, fr: /(^|\s)(mon|ma|mes|j'ai|ai-je)(\s|$)/, it: /(^|\s)(mio|mia|miei|mie|ho)(\s|$)/,
    nl: /(^|\s)(mijn|heb ik|ik heb)(\s|$)/, pl: /(^|\s)(moj|moja|moje|mojego|mojej|mam)(\s|$)/, pt: /(^|\s)(meu|minha|meus|minhas|tenho)(\s|$)/, tr: /(^|\s)(benim|bende)(\s|$)/
  };
  var SRC = { de: "Quelle", en: "Source", el: "Πηγή", es: "Fuente", fr: "Source", it: "Fonte", nl: "Bron", pl: "Źródło", pt: "Fonte", tr: "Kaynak" };

  function lang() { return typeof LANG !== "undefined" ? LANG : "de"; }
  // klein, ohne Akzente und Satzzeichen - wie simple() in greeting.js (hier eigen, damit der Ablauf diese Datei allein laden kann)
  function simple(t) {
    return String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/ł/g, "l").replace(/ς/g, "σ")
      .replace(/[’`´]/g, "'").replace(/[.,!¡¿?;:"„“”«»()\[\]]/g, " ").replace(/\s+/g, " ").trim();
  }
  var stops = {};
  function stopOf(l) {
    if (!stops[l]) { var s = {}; (STOP[l] || STOP.en).split(" ").forEach(function (w) { s[simple(w)] = 1; }); stops[l] = s; }
    return stops[l];
  }
  // Inhaltswörter, auf 6 Buchstaben gekürzt ("reisepasses" = "reisepass" = "reisep")
  function tokens(t, l) {
    var st = stopOf(l || lang()), seen = {};
    return simple(t).split(/[^\p{L}\d]+/u).filter(function (w) { return w.length >= 3 && !st[w]; })
      .map(function (w) { return w.slice(0, 6); }).filter(function (w) { return seen[w] ? false : (seen[w] = 1); });
  }
  // Wie gut passt Frage a zu Frage b? 0 … 1 (Anteil gemeinsamer Inhaltswörter an der längeren)
  function score(a, b) {
    if (!a.length || !b.length) return 0;
    var set = {}, n = 0;
    b.forEach(function (w) { set[w] = 1; });
    a.forEach(function (w) { if (set[w]) n++; });
    if (n < Math.min(2, b.length, a.length)) return 0;
    return n / Math.max(a.length, b.length);
  }
  // bester Eintrag und wie gut er passt (Frage oder eine ihrer Varianten)
  // Andere Frage trotz gleicher Wörter? "Wie schnell läuft ein Gepard?" / "... ein Strauß?": jede hat ein eigenes Wort (seit 29.12.2026).
  // hund/hunde, katze/katzen gelten als gleich
  function clash(a, b) {
    function alike(x, y) { return x === y || (Math.min(x.length, y.length) >= 4 && (x.indexOf(y) === 0 || y.indexOf(x) === 0)); }
    function own(x, y) { return x.some(function (w) { return !y.some(function (v) { return alike(w, v); }); }); }
    return own(a, b) && own(b, a);
  }
  // strict: nur Formulierungen ohne clash
  function bestOf(q, list, l, strict) {
    var qt = tokens(q, l), top = null, s = 0;
    (list || []).forEach(function (e) {
      [e.frage].concat(e.varianten || []).forEach(function (f) {
        var ft = tokens(f, l), v = score(qt, ft);
        if (v > s && !(strict && clash(qt, ft))) { s = v; top = e; }
      });
    });
    return { e: top, s: s };
  }
  function best(q, list, l) { var b = bestOf(q, list, l, true); return b.s >= 0.6 ? b.e : null; }
  function country() {
    try { var c = typeof holidayCountry === "function" ? holidayCountry() : ""; if (c) return c; } catch (e) {}
    return typeof HOLIDAY_DEFAULT !== "undefined" ? HOLIDAY_DEFAULT[lang()] || "" : "";
  }
  function client() { return typeof sb !== "undefined" && sb && !(typeof DEMO !== "undefined" && DEMO) ? sb : null; }

  function load() {
    var db = client(), l = lang(), key = KEY + l;
    if (rows && rows.l === l) return;
    try { var c = JSON.parse(localStorage.getItem(key) || "null"); if (c && c.at > Date.now() - TTL && Array.isArray(c.rows)) { rows = { l: l, list: c.rows }; return; } } catch (e) {}
    if (!db || busy) return;
    busy = true;
    // in Teilen zu 1000 (mehr gibt die Datenbank auf einmal nicht her), älteste zuerst
    (function part(list) {
      db.from("livo_wissen").select("id,land,frage,varianten,antwort,quelle,quelle_url").eq("lang", l).eq("status", "live").order("id").range(list.length, list.length + 999)
        .then(function (r) {
          if (r.error || !Array.isArray(r.data)) { busy = false; return; }
          list = list.concat(r.data);
          if (r.data.length === 1000 && list.length < 10000) return part(list);
          busy = false;
          rows = { l: l, list: list };
          try { localStorage.setItem(key, JSON.stringify({ at: Date.now(), rows: list })); } catch (e) {}
        }, function () { busy = false; });
    })([]);
  }

  // Frage kürzen, bevor sie die App verlässt: ohne Zahlen, E-Mail, Links, gemerkten Vornamen, Namen aus den eigenen Fristen
  function clean(text) {
    var t = String(text || "").replace(/https?:\/\/\S+|www\.\S+/gi, " ").replace(/\S+@\S+/g, " ").replace(/[+]?\d[\d\s./:-]*/g, " ");
    var drop = {};
    try { var n = root.livoName && root.livoName.get(); if (n) n.split(/\s+/).forEach(function (w) { drop[simple(w)] = 1; }); } catch (e) {}
    try {
      (typeof items !== "undefined" ? items : []).forEach(function (it) {
        if (/geburtstag|hochzeitstag|jahrestag|namenstag/.test(it.tpl || "")) String(it.title || "").split(/[\s,–-]+/).forEach(function (w) { if (w.length >= 3) drop[simple(w)] = 1; });
      });
    } catch (e) {}
    t = t.split(/\s+/).filter(function (w) { return w && !drop[simple(w).replace(/[^\p{L}]/gu, "")]; }).join(" ").replace(/\s+/g, " ").trim();
    return t.slice(0, 200);
  }
  // "Darf mein Hund Zwiebeln essen?" ist eine allgemeine Frage: gemeldet wird sie ohne "mein" (seit 24.12.2026, vom Nutzer so gewünscht).
  // Fragen nach einem Zeitpunkt ("Wann muss mein Hund zum Tierarzt?") bleiben persönlich. Auf dem vereinfachten Text.
  var PET = {
    de: /(^| )(?:mein|meine|meinen|meinem|meiner) ((?:hund|katze|kater|welpe|kaninchen|hamster|meerschweinchen|vogel|wellensittich|pferd|haustier)\S*)/g,
    en: /(^| )my ((?:dog|cat|puppy|kitten|rabbit|hamster|guinea pig|bird|horse|pet)\S*)/g,
    el: /(^| )((?:σκυλ|γατ|κουταβ|κουνελ|χαμστερ|πουλ|αλογ|κατοικιδι)\S*) μου(?= |$)/g,
    es: /(^| )mi ((?:perr|gat|cachorr|conej|hamster|pajar|caball|mascota)\S*)/g,
    fr: /(^| )(?:mon|ma) ((?:chien|chat|chiot|lapin|hamster|oiseau|cheval)\S*)/g,
    it: /(^| )(?:mio|mia) ((?:can|gatt|cucciol|conigli|cricet|uccell|cavall)\S*)/g,
    nl: /(^| )mijn ((?:hond|kat|poes|puppy|konijn|hamster|vogel|paard|huisdier)\S*)/g,
    pl: /(^| )(?:moj|moja|moje|mojego|mojej|mojemu) ((?:pies|psa|psu|kot|szczeni|krolik|chomik|kon)\S*)/g,
    pt: /(^| )(?:meu|minha) ((?:cao|cachorr|cadela|gat|coelh|hamster|passar|caval)\S*)/g,
    tr: /(^| )benim ((?:kopeg|kedi|yavru|tavsan|hamster|kus|at)\S*)/g
  };
  var WHEN = /(^| )(wann|when|ποτε|cuando|quand|quando|wanneer|kiedy|ne zaman)( |$)/;
  function pet(text) {
    var q = simple(text), p = PET[lang()], r = p && !WHEN.test(q) ? q.replace(p, "$1$2") : q;
    return r !== q ? r : null;
  }
  // Rückmeldung (lernen.js): "[-k39] frage" - dieselbe Kürzung und dieselben Ausnahmen wie bei log
  function report(mark, text, l) {
    text = pet(text) || text;
    var db = client(), c = clean(text);
    if (!db || (MINE[l] || MINE.en).test(simple(text)) || c.split(" ").length < 2 || sent[mark + c]) return false;
    sent[mark + c] = 1;
    db.from("livo_fragen").insert({ text: (mark + c).slice(0, 200), lang: l, land: country() || null }).then(function () {}, function () {});
    return true;
  }
  function log(text) {
    text = pet(text) || text;
    var db = client(), l = lang(), q = simple(text);
    if (!db || (MINE[l] || MINE.en).test(q)) return false;
    var c = clean(text);
    if (c.split(" ").length < 2) return false;
    if (sent[c]) return true;
    sent[c] = 1;
    try { db.from("livo_fragen").insert({ text: c, lang: l, land: country() || null }).then(function () {}, function () {}); } catch (e) { return false; }
    return true;
  }

  // Einträge in der Sprache der App, für alle Länder oder das Land aus "Jahr im Blick"
  function entries() {
    load();
    var l = lang(), c = country();
    return rows && rows.l === l ? rows.list.filter(function (e) { return (!e.land || e.land === c) && !(root.livoLern && livoLern.blocked("w", e.id)); }) : [];
  }
  function give(e, l) {
    // Unterhaltung (quelle "gespraech", seit 23.12.2026 vom monatlichen Lauf geschrieben): keine Quelle zeigen,
    // livoKind "talk" - dann antwortet "Warum?" (talk.js) "Einfach so …" statt "So steht es bei Wikipedia."
    var talk = e.quelle === "gespraech";
    root.livoKind = talk ? "talk" : "wissen";
    root.livoEntry = talk || !e.id ? null : { k: "w", i: e.id, l: l, q: e.frage };
    // short: was unter der Antwort steht (klein, seit 21.12.2026), label: voller Name für Bildschirmleser
    root.livoSource = e.quelle && !talk ? { label: (SRC[l] || SRC.en) + ": " + e.quelle, short: /^Wikipedia/.test(e.quelle) ? "Wikipedia" : e.quelle, href: e.quelle_url || "" } : null;
    return e.antwort;
  }

  // Bedeutungssuche (ml.js): Antworten der Wissensdatenbank mit bis zu 3 Formulierungen, damit auch die neuen Antworten jeder
  // Woche gefunden werden. near = Antwort zu Platz und Ähnlichkeit, nur bei sehr ähnlicher Frage
  var shown = [];
  function forms() { shown = entries().slice(-500); return shown.map(function (e) { return [e.frage].concat(e.varianten || []).slice(0, 3); }); }
  // Wörter passen: genug gleiche, und bei einem fremden Wort auf beiden Seiten nur mit klarer Ähnlichkeit (Telefon/Radio erfunden: 0,74)
  function fits(text, e, l, min, sim) { return sim >= 0.88 || (bestOf(text, [e], l).s >= min && (sim >= 0.78 || bestOf(text, [e], l, true).s >= min)); }
  function near(text, l) {
    var m = livoMl.get(text), h = m && m.db && m.db[0], e = h && shown[h[0]];
    if (!e || !e.antwort || h[1] < 0.72) return null;
    return fits(text, e, l, 0.4, h[1]) ? give(e, l) : null;
  }

  root.livoWissen = {
    forms: forms,
    // Bedeutungssuche vor den eigenen Fristen (greeting.js): gelernte Antworten, nur wenn auch Wörter passen
    early: function (text) {
      var l = lang(), m = root.livoMl && livoMl.get(text), h = m && m.db && m.db[0], e = h && shown[h[0]];
      if (!e || !e.antwort || e.quelle === "gespraech" || h[1] < 0.73 || simple(text).split(" ").length < 4 || (MINE[l] || MINE.en).test(simple(text))) return null;
      return fits(text, e, l, 0.25, h[1]) ? give(e, l) : null;
    },
    // Ähnliche Frage für "Meinst du: …?" (katalog.js) - nie bei persönlichen Fragen, nie Unterhaltung
    meant: function (text, min) {
      var l = lang(), m = livoMl.get(text), h = m && m.db && m.db[0], e = h && shown[h[0]];
      return e && e.antwort && e.quelle !== "gespraech" && h[1] >= min && !(MINE[l] || MINE.en).test(simple(text)) ? { q: e.frage, s: h[1] } : null;
    },
    db: client, report: report, pet: pet, load: load, tokens: tokens, score: score, clash: clash, best: best, simple: simple, clean: clean,
    // Antwort aus der Datenbank (Quelle in livoSource für app.js) - sonst null, und die Frage wird gemeldet
    // other = letzte Suche vor dem Melden (Bedeutungssuche im Fragenkatalog, greeting.js)
    reply: function (text, other) {
      var l = lang(), e = best(text, entries(), l), r = null;
      if (e && e.antwort) return give(e, l);
      root.livoNoted = false;
      if (!(MINE[l] || MINE.en).test(simple(text)) && root.livoMl) r = near(text, l);
      if (r) return r;
      r = other ? other() : null;
      if (r) { root.livoKind = "katalog"; return r; }
      root.livoNoted = root.livoHold ? false : log(text); // true = gemeldet: dann sagt Livo "Ich merke mir deine Frage" (greeting.js)
      return null;
    },
    // Vor der Fristensuche (greeting.js): nur eine allgemeine Frage, die fast genau zu einem Eintrag passt (ab 0,85).
    // "Wie lange ist ein Reisepass gültig?" - sonst nennt die Fristensuche den eigenen Reisepass. "Wann läuft MEIN
    // Reisepass ab?" bleibt bei den Fristen. Nichts gefunden: null, ohne zu melden (das macht später reply).
    sure: function (text) {
      var l = lang();
      if ((MINE[l] || MINE.en).test(simple(text))) return null;
      var b = bestOf(text, entries(), l, true);
      return b.e && b.e.antwort && b.s >= 0.85 ? give(b.e, l) : null;
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
