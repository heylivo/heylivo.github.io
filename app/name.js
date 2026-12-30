// heylivo: Livo merkt sich deinen Vornamen (seit 21.12.2026) - nur auf diesem Gerät ("livo.name"), wie den Ort fürs Wetter.
//   Erstes Öffnen von "Frag Livo": "Hallo! Wie darf ich dich nennen?" - einmalig. Eingetippt oder gesagt: "George".
//   Danach beginnt der Hinweistext (vorgelesen) mit "Hallo George! Wie wird dein Tag? …" (ohne Namen: "Hallo! …", seit 21.12.2026).
//   Jederzeit: "Ich heiße …" / "Nenn mich …" ändert ihn, "Vergiss meinen Namen" löscht ihn.
// Griechisch spricht den Namen in der Anredeform an (Γιώργος -> Γιώργο, Κώστας -> Κώστα, Αλέξανδρος -> Αλέξανδρε).
// app.js: showVoice nutzt livoName.open() / intro() / ph(), closeSheet livoName.close(); greeting.js: livoAnswer fragt zuerst handle().

(function () {
  var KEY = "livo.name", ASKED = "livo.name.asked";
  // hello = Anrede vor dem Hinweistext (hello0 ohne gemerkten Namen), who = Frage nach dem Namen, ph = Platzhalter im Eingabefeld, nice = Antwort,
  // gone = gelöscht, set = "Ich heiße …" (Rest = Name), forget = "Vergiss meinen Namen", hi = Grüße, die kein Name sind
  var N = {
    de: { hello: "Hallo {name}! ", hello0: "Hallo! ", who: "Hallo! Wie darf ich dich nennen? Tipp deinen Vornamen unten ein – oder frag einfach los.", ph: "Dein Vorname",
          nice: "Schön, dich kennenzulernen, {name}! Was möchtest du wissen?", gone: "Okay, ich habe deinen Namen vergessen.",
          set: /^(ich heisse|ich heiße|mein name ist|mein vorname ist|nenn mich|nenne mich)\s+/, forget: /(vergiss|losch|losche|entfern)\S* (\S+ )*(name|namen)(\s|$)/, hi: "hallo hi hey servus moin danke" },
    en: { hello: "Hello {name}! ", hello0: "Hello! ", who: "Hi! What should I call you? Type your first name below – or just ask away.", ph: "Your first name",
          nice: "Nice to meet you, {name}! What would you like to know?", gone: "Okay, I've forgotten your name.",
          set: /^(my name is|my first name is|call me|i'm called|i am called)\s+/, forget: /(forget|delete|remove) (\S+ )*name/, hi: "hello hi hey thanks" },
    el: { hello: "Γεια σου {name}! ", hello0: "Γεια σου! ", who: "Γεια σου! Πώς να σε λέω; Γράψε το μικρό σου όνομα από κάτω – ή απλώς ρώτα με.", ph: "Το μικρό σου όνομα",
          nice: "Χάρηκα, {name}! Τι θέλεις να μάθεις;", gone: "Εντάξει, ξέχασα το όνομά σου.",
          set: /^(με λενε|λεγομαι|το ονομα μου ειναι|να με λες|φωναζε με)\s+/, forget: /(ξεχασε|σβησε|διεγραψε) (\S+ )*ονομα/, hi: "γεια γεια σου χαιρετε ευχαριστω" },
    es: { hello: "¡Hola, {name}! ", hello0: "¡Hola! ", who: "¡Hola! ¿Cómo quieres que te llame? Escribe tu nombre abajo – o pregunta directamente.", ph: "Tu nombre",
          nice: "¡Un placer conocerte, {name}! ¿Qué quieres saber?", gone: "Vale, he olvidado tu nombre.",
          set: /^(me llamo|mi nombre es|llamame)\s+/, forget: /(olvida|borra|elimina) (\S+ )*nombre/, hi: "hola buenas gracias" },
    fr: { hello: "Bonjour {name} ! ", hello0: "Bonjour ! ", who: "Bonjour ! Comment dois-je vous appeler ? Saisissez votre prénom ci-dessous – ou posez directement votre question.", ph: "Votre prénom",
          nice: "Bienvenue, {name} ! Que voulez-vous savoir ?", gone: "D'accord, j'ai oublié votre prénom.",
          set: /^(je m.appelle|mon nom est|mon prenom est|appelez-moi|appelle-moi)\s+/, forget: /(oubli|effac|supprim)\S* (\S+ )*(nom|prenom)/, hi: "bonjour salut coucou merci" },
    it: { hello: "Ciao {name}! ", hello0: "Ciao! ", who: "Ciao! Come posso chiamarti? Scrivi il tuo nome qui sotto – oppure fai subito una domanda.", ph: "Il tuo nome",
          nice: "Piacere di conoscerti, {name}! Cosa vuoi sapere?", gone: "Va bene, ho dimenticato il tuo nome.",
          set: /^(mi chiamo|il mio nome e|chiamami)\s+/, forget: /(dimentica|cancella|elimina) (\S+ )*nome/, hi: "ciao salve grazie" },
    nl: { hello: "Hoi {name}! ", hello0: "Hoi! ", who: "Hoi! Hoe mag ik je noemen? Typ hieronder je voornaam – of stel meteen een vraag.", ph: "Je voornaam",
          nice: "Leuk je te leren kennen, {name}! Wat wil je weten?", gone: "Oké, ik ben je naam vergeten.",
          set: /^(ik heet|mijn naam is|mijn voornaam is|noem me)\s+/, forget: /(vergeet|verwijder|wis) (\S+ )*naam/, hi: "hoi hallo hey dank bedankt" },
    pl: { hello: "Cześć, {name}! ", hello0: "Cześć! ", who: "Cześć! Jak mam się do ciebie zwracać? Wpisz poniżej swoje imię – albo od razu zadaj pytanie.", ph: "Twoje imię",
          nice: "Miło cię poznać, {name}! Co chcesz wiedzieć?", gone: "Dobrze, twoje imię zostało usunięte.",
          set: /^(nazywam sie|mam na imie|mow mi)\s+/, forget: /(zapomnij|usun) (\S+ )*imie/, hi: "czesc hej witaj dzieki dziekuje" },
    pt: { hello: "Olá, {name}! ", hello0: "Olá! ", who: "Olá! Como o devo tratar? Escreva o seu nome em baixo – ou faça já a sua pergunta.", ph: "O seu nome",
          nice: "Muito prazer, {name}! O que quer saber?", gone: "Está bem, esqueci o seu nome.",
          set: /^(chamo-me|chamo me|o meu nome e|trate-me por|chame-me)\s+/, forget: /(esquec|apag|elimin)\S* (\S+ )*nome/, hi: "ola oi obrigado obrigada" },
    tr: { hello: "Merhaba {name}! ", hello0: "Merhaba! ", who: "Merhaba! Sana nasıl hitap edeyim? Adını aşağıya yaz – ya da hemen sor.", ph: "Adın",
          nice: "Tanıştığımıza memnun oldum, {name}! Ne öğrenmek istersin?", gone: "Tamam, adını unuttum.",
          set: /^(benim ad[iı]m|ad[iı]m|bana)\s+/, forget: /ad[iı]m[iı] (\S+ )*(unut|sil)/, hi: "merhaba selam tesekkurler sagol" }
  };
  var asking = false;
  // Name je Sprache (seit 21.12.2026): "livo.name.el" = Γιώργος, sonst gilt "livo.name" (George). Ist der gemerkte Name in
  // einer anderen Schrift als die Sprache (George in der griechischen App, Γιώργος in der deutschen), fragt Livo einmal
  // in dieser Sprache nach ("Πώς να σε λέω στα ελληνικά;").
  var WHO_LANG = {
    de: "Hallo! Wie darf ich dich auf Deutsch nennen? Tipp deinen Namen unten ein – oder frag einfach los.",
    en: "Hi! What should I call you in English? Type your name below – or just ask away.",
    el: "Γεια σου! Πώς να σε λέω στα ελληνικά; Γράψε το όνομά σου από κάτω – ή απλώς ρώτα με.",
    es: "¡Hola! ¿Cómo quieres que te llame en español? Escribe tu nombre abajo – o pregunta directamente.",
    fr: "Bonjour ! Comment dois-je vous appeler en français ? Saisissez votre prénom ci-dessous – ou posez directement votre question.",
    it: "Ciao! Come posso chiamarti in italiano? Scrivi il tuo nome qui sotto – oppure fai subito una domanda.",
    nl: "Hoi! Hoe mag ik je in het Nederlands noemen? Typ hieronder je naam – of stel meteen een vraag.",
    pl: "Cześć! Jak mam się do ciebie zwracać po polsku? Wpisz poniżej swoje imię – albo od razu zadaj pytanie.",
    pt: "Olá! Como o devo tratar em português? Escreva o seu nome em baixo – ou faça já a sua pergunta.",
    tr: "Merhaba! Sana Türkçe nasıl hitap edeyim? Adını aşağıya yaz – ya da hemen sor."
  };
  var askLang = false; // die Frage gilt der Sprache (Name in anderer Schrift), nicht dem allerersten Mal
  function X() { return N[LANG] || N.en; }
  function K() { return window.livoKit; }
  function read(k) { try { var n = localStorage.getItem(k); return n && n.trim() ? n.trim() : ""; } catch (e) { return ""; } }
  // Bekannte Vornamen auf Griechisch: "George" wird "Γιώργος" (Anrede "Γιώργο")
  var GREEK = {};
  ("Γιώργος:george georg giorgos georgios jorge jörg yiorgos giorgio|Μαρία:maria marie mary|Ειρήνη:irini eirini irene irena|Γιάννης:giannis yannis jannis ioannis john johannes hans|Κώστας:kostas costas|Κωνσταντίνος:konstantinos konstantin constantin|Δημήτρης:dimitris dimitrios dimitri|Νίκος:nikos|Νικόλας:nikolas nicolas nikolaus nicholas|Ελένη:eleni helena helene helen elena|Κατερίνα:katerina katharina catherine katarina|Αλέξανδρος:alexandros alexander|Αλέξης:alexis alex|Βασίλης:vasilis vassilis|Παναγιώτης:panagiotis|Χρήστος:christos|Χριστίνα:christina kristina|Σοφία:sofia sophia sophie|Άννα:anna anne|Μιχάλης:michalis michael|Πέτρος:petros peter|Παύλος:pavlos paul|Ανδρέας:andreas andrew|Στέλιος:stelios|Σπύρος:spiros spyros|Θανάσης:thanasis|Θωμάς:thomas|Στέφανος:stefanos stefan stephan steven|Βασιλική:vasiliki|Γεωργία:georgia|Δέσποινα:despina|Αγγελική:angeliki angelika|Μάρκος:markos markus marcus mark marco|Λουκάς:loukas lukas lucas luca|Αντώνης:antonis anton antonio|Ηλίας:ilias elias|Φωτεινή:fotini foteini|Παρασκευή:paraskevi|Ευαγγελία:evangelia|Αναστασία:anastasia|Εύα:eva|Μαργαρίτα:margarita margarete|Δανιήλ:daniel|Μάριος:marios mario").split("|").forEach(function (x) { var p = x.split(":"); p[1].split(" ").forEach(function (w) { GREEK[w] = p[0]; }); });
  function get() {
    var n = read(KEY + "." + LANG) || read(KEY);
    return LANG === "el" && Object.prototype.hasOwnProperty.call(GREEK, n.toLowerCase()) ? GREEK[n.toLowerCase()] : n;
  }
  function asked() { try { return localStorage.getItem(ASKED) === "1"; } catch (e) { return true; } }
  function greek(n) { return /[Ͱ-Ͽἀ-῿]/.test(n); }
  // Gemerkter Name in fremder Schrift und in dieser Sprache noch nicht gefragt?
  function foreign() {
    var n = get();
    if (!n || read(KEY + "." + LANG) || greek(n) === (LANG === "el")) return false;
    try { return localStorage.getItem(ASKED + "." + LANG) !== "1"; } catch (e) { return false; }
  }
  // Griechische Anrede: -ας/-ης ohne ς, -ος je nach Betonung -ο (Γιώργος) oder -ε (Αλέξανδρος, Θεόδωρος); lateinische Namen bleiben
  function vocative(n) {
    if (LANG !== "el" || !/[α-ωάέήίόύώϊϋΐΰ]$/i.test(n.replace(/ς$/, "σ"))) return n;
    if (/[αη]ς$/.test(n)) return n.slice(0, -1);
    if (/[οό]ς$/.test(n)) {
      var syl = n.toLowerCase().match(/αι|ει|οι|ου|αυ|ευ|[αεηιουωάέήίόύώϊϋΐΰ]/g) || [], acc = -1;
      syl.forEach(function (v, i) { if (/[άέήίόύώΐΰ]/.test(v)) acc = i; });
      return n.slice(0, -2) + (acc >= 0 && syl.length - acc >= 3 ? "ε" : "ο");
    }
    return n;
  }
  function nice(n) { return n.split(/\s+/).map(function (w) { return w.charAt(0).toLocaleUpperCase() + w.slice(1); }).join(" "); }
  // Ein Vorname: 1-2 Wörter aus Buchstaben (auch - und '), keine Frage, kein Gruß
  function nameIn(raw) {
    var n = String(raw).replace(/[.!?¿¡;:"„“”«»]/g, " ").replace(/\s+/g, " ").trim(), w = n.split(" ");
    if (!n || w.length > 2 || n.length > 30 || !w.every(function (x) { return /^[\p{L}][\p{L}'’-]*$/u.test(x); })) return "";
    var s = K().simple(n), hi = {};
    X().hi.split(" ").forEach(function (h) { hi[h] = 1; });
    if (w.some(function (x) { return hi[K().simple(x)]; })) return "";
    try { if (K().ask().strong.test(s) || (typeof livoAsks === "function" && livoAsks(s))) return ""; } catch (e) {}
    return nice(n);
  }

  window.livoName = {
    get: get,
    call: function () { var n = get(); return n ? vocative(n) : ""; }, // Anrede für die Begrüßung beim Vorlesen (greeting.js)
    ph: function () { return X().ph; },
    // Beim Öffnen von "Frag Livo": einmalig nach dem Namen fragen (true = jetzt fragen)
    open: function () {
      askLang = !!get() && foreign();
      asking = (!get() && !asked()) || askLang;
      if (asking) try { localStorage.setItem(ASKED, "1"); localStorage.setItem(ASKED + "." + LANG, "1"); } catch (e) {}
      return asking;
    },
    close: function () { asking = false; },
    asking: function () { return asking; },
    // Ein Hinweistext mit Anrede: "Hallo George! Sag Livo, …" - ohne gemerkten Namen "Hallo! Sag Livo, …" (auch für "Hey Livo")
    greet: function (base) {
      if (!base || !N[LANG]) return base;
      var n = get();
      return n && K() ? K().fill(X().hello, { name: vocative(n) }) + base : X().hello0 + base;
    },
    // Hinweistext von "Frag Livo": beim ersten Mal die Frage nach dem Namen, sonst "Hallo George! Wie wird dein Tag? …"
    intro: function () {
      if (asking) return askLang ? WHO_LANG[LANG] || X().who : X().who;
      var glance = ""; // seit 29.12.2026: gleich sagen, was ansteht (greeting.js livoGlance)
      try { glance = window.livoGlance ? livoGlance() : ""; } catch (e) { glance = ""; }
      return glance || this.greet(typeof t === "function" ? t("ask.intro") : "");
    },
    // Antwort auf die Frage nach dem Namen, "Ich heiße …", "Vergiss meinen Namen" - sonst null
    handle: function (text, s) {
      if (!K() || !N[LANG]) return null;
      var x = X(), q = s || K().simple(text), n = "";
      // "Ich vergesse immer Namen" ist eine Frage an den Katalog und löscht nichts
      if (x.forget.test(q) && q.split(" ").length <= 6 && !/(^| )(immer|dauernd|standig|always|keep|names|παντα|συνεχεια|ονοματα|toujours|noms|prenoms|siempre|nombres|sempre|nomi|nomes|altijd|zawsze|ciagle|imion|imiona|hep|surekli|isimleri)( |$)/.test(q)) {
        try { localStorage.removeItem(KEY); Object.keys(N).forEach(function (l) { localStorage.removeItem(KEY + "." + l); }); } catch (e) {}
        asking = false;
        return x.gone;
      }
      // Small Talk (talk.js) ist keine Vorstellung: "Guten Morgen" oder "Gut" als Antwort, türkisch "benim adım ne" (= "Wie heiße ich?")
      var talk = typeof livoTalkIs === "function" && livoTalkIs(q);
      var m = !talk && x.set.exec(q);
      if (m && LANG === "de" && /^nenne? mich (bitte )?anders$/.test(q)) m = null; // kein Name
      if (m && LANG === "tr" && /^bana\s/.test(q) && !/\sde$/.test(q)) m = null; // "bana George de" - nicht "bana yardım et"
      if (m) {
        var raw = String(text).trim().split(/\s+/).slice(m[0].trim().split(/\s+/).length).join(" ");
        if (LANG === "tr") raw = raw.replace(/\s+de\.?$/i, ""); // "bana George de"
        n = nameIn(raw);
      } else if (asking && !talk) n = nameIn(text);
      if (!n) { if (asking) asking = false; return null; } // eine Frage statt des Namens: ganz normal beantworten
      // für diese Sprache merken; ein Name in lateinischer Schrift (oder der allererste) gilt auch für die übrigen Sprachen
      try { localStorage.setItem(KEY + "." + LANG, n); if (!greek(n) || !read(KEY)) localStorage.setItem(KEY, n); } catch (e) {}
      asking = false;
      return K().fill(x.nice, { name: vocative(n) });
    }
  };
})();
