// heylivo: "Livo begrüßt dich" - beim Öffnen spricht Livo automatisch, was ansteht
// (überfällig + die nächsten 7 Tage). Oben rechts im Kasten "Deine Fristen auf einen Blick" steht nur der
// Lautsprecher (blau-violett wie "Jahr im Blick"): Tippen = Ansage hören, während Livo spricht = anhalten
// (dann zeigt er ein Stopp-Zeichen). Das Mikrofon für "Hey Livo" ist oben in der Hey-Livo-Leiste.
// Stimme: Seraphina über Azure (Server-Stimme unten), sonst die Sprachausgabe des Browsers.
// Browser (Chrome, Safari) erlauben Ton oft erst nach einem Tipp. Dann wartet Livo auf den ersten Tipp
// in der App und spricht dann; der Lautsprecher pulsiert, solange die Ansage noch aussteht.
// Nutzt vorhandene Funktionen aus app.js/i18n.js: items, sortedItems, status, t, esc, canEdit, showVoice, LANG, LOCALE.
// Muss in index.html NACH app.js geladen werden.

(function () {
  // Gesprochene Sätze - bewusst eigene Texte statt der Anzeige-Texte ("heute fällig"), damit es wie im Gespräch klingt:
  // "Guten Morgen! Das steht an: Zahnarzt heute um 10 Uhr, Kfz-Versicherung morgen und Urlaub in 7 Tagen."
  // hi = Gruß nach Tageszeit [5-12 Uhr, 12-18, 18-22, nachts]. at = mit Minuten, atH = volle Stunde ({h} ohne führende Null).
  var SAY = {
    de: { hi: ["Guten Morgen!", "Hallo!", "Guten Abend!", "Hallo!"], intro: "Das steht an:", and: "und", more: "{n} weitere Fristen", more1: "eine weitere Frist",
      today: "heute", tomorrow: "morgen", days: "in {n} Tagen", yesterday: "seit gestern überfällig", overdue: "seit {n} Tagen überfällig",
      running: "läuft gerade", at: "um {h}:{m}", atH: "um {h} Uhr" },
    en: { hi: ["Good morning!", "Good afternoon!", "Good evening!", "Hi!"], intro: "Coming up:", and: "and", more: "{n} more", more1: "one more",
      today: "today", tomorrow: "tomorrow", days: "in {n} days", yesterday: "overdue since yesterday", overdue: "{n} days overdue",
      running: "happening now", at: "at {h12}:{m} {ap}", atH: "at {h12} {ap}" },
    el: { hi: ["Καλημέρα!", "Γεια σου!", "Καλησπέρα!", "Γεια σου!"], intro: "Έρχονται:", and: "και", more: "άλλα {n}", more1: "άλλο ένα",
      today: "σήμερα", tomorrow: "αύριο", days: "σε {n} μέρες", yesterday: "έληξε χθες", overdue: "έληξε πριν από {n} μέρες",
      running: "τώρα σε εξέλιξη", at: "στις {h}:{m}", atH: "στις {h}" },
    es: { hi: ["¡Buenos días!", "¡Buenas tardes!", "¡Buenas tardes!", "¡Buenas noches!"], intro: "Lo que viene:", and: "y", more: "{n} plazos más", more1: "un plazo más",
      today: "hoy", tomorrow: "mañana", days: "en {n} días", yesterday: "venció ayer", overdue: "vencido hace {n} días",
      running: "en curso", at: "a las {h}:{m}", atH: "a las {h}" },
    fr: { hi: ["Bonjour !", "Bonjour !", "Bonsoir !", "Bonsoir !"], intro: "À venir :", and: "et", more: "{n} autres échéances", more1: "une autre échéance",
      today: "aujourd'hui", tomorrow: "demain", days: "dans {n} jours", yesterday: "en retard depuis hier", overdue: "en retard de {n} jours",
      running: "en cours", at: "à {h} h {m}", atH: "à {h} h" },
    it: { hi: ["Buongiorno!", "Ciao!", "Buonasera!", "Ciao!"], intro: "In arrivo:", and: "e", more: "altre {n} scadenze", more1: "un'altra scadenza",
      today: "oggi", tomorrow: "domani", days: "tra {n} giorni", yesterday: "scaduto ieri", overdue: "scaduto da {n} giorni",
      running: "in corso", at: "alle {h}:{m}", atH: "alle {h}" },
    nl: { hi: ["Goedemorgen!", "Goedemiddag!", "Goedenavond!", "Hallo!"], intro: "Dit komt eraan:", and: "en", more: "nog {n}", more1: "nog één",
      today: "vandaag", tomorrow: "morgen", days: "over {n} dagen", yesterday: "sinds gisteren verlopen", overdue: "{n} dagen te laat",
      running: "loopt nu", at: "om {h}:{m}", atH: "om {h} uur" },
    pl: { hi: ["Dzień dobry!", "Cześć!", "Dobry wieczór!", "Cześć!"], intro: "Nadchodzi:", and: "i", more: "jeszcze {n}", more1: "jeszcze jeden",
      today: "dziś", tomorrow: "jutro", days: "za {n} dni", yesterday: "minął wczoraj", overdue: "{n} dni po terminie",
      running: "trwa", at: "o {h}:{m}", atH: "o {h}:00" },
    pt: { hi: ["Bom dia!", "Boa tarde!", "Boa noite!", "Olá!"], intro: "Em breve:", and: "e", more: "mais {n} prazos", more1: "mais um prazo",
      today: "hoje", tomorrow: "amanhã", days: "daqui a {n} dias", yesterday: "venceu ontem", overdue: "atrasado há {n} dias",
      running: "a decorrer", at: "às {h}:{m}", atH: "às {h} horas" },
    tr: { hi: ["Günaydın!", "Merhaba!", "İyi akşamlar!", "Merhaba!"], intro: "Yaklaşanlar:", and: "ve", more: "{n} tane daha", more1: "bir tane daha",
      today: "bugün", tomorrow: "yarın", days: "{n} gün sonra", yesterday: "dün geçti", overdue: "{n} gün geçti",
      running: "devam ediyor", at: "saat {h}:{m}", atH: "saat {h}:00" }
  };
  // Griechisch und Spanisch: Uhrzeit wie im Gespräch mit Tageszeit - "στις έξι το απόγευμα", "a las 6 de la tarde"
  // (nicht "στις 18" / "a las 18"). Griechische Stunden als Wort, damit "μία", "τρεις", "τέσσερις" richtig klingen.
  var EL_H = ["δώδεκα", "μία", "δύο", "τρεις", "τέσσερις", "πέντε", "έξι", "επτά", "οκτώ", "εννέα", "δέκα", "έντεκα"];
  SAY.el.time = function (h, m) {
    var mm = parseInt(m, 10), hh = mm === 45 ? (h + 1) % 24 : h; // "παρά τέταρτο" zählt zur nächsten Stunde
    if (hh === 0 && mm === 0) return "τα μεσάνυχτα";
    var part = hh < 5 ? "τη νύχτα" : hh < 12 ? "το πρωί" : hh < 15 ? "το μεσημέρι" : hh < 19 ? "το απόγευμα" : "το βράδυ";
    // Minuten, die keine Fünferzahl sind, mit "λεπτά": "δώδεκα και 3" klang wie "zwölf und drei" (Nutzer, 19.12.2026)
    var mins = mm % 5 ? (mm === 1 ? " λεπτό" : " λεπτά") : "";
    var mid = mm === 0 ? "" : mm === 30 ? " και μισή" : mm === 15 ? " και τέταρτο" : mm === 45 ? " παρά τέταρτο" : " και " + mm + mins;
    return (hh % 12 === 1 ? "στη " : "στις ") + EL_H[hh % 12] + mid + " " + part;
  };
  SAY.es.time = function (h, m) {
    var mm = parseInt(m, 10), h12 = h % 12 || 12;
    if (h === 0 && mm === 0) return "a medianoche";
    var part = h < 6 ? "de la madrugada" : h < 12 ? "de la mañana" : h < 14 ? "del mediodía" : h < 21 ? "de la tarde" : "de la noche";
    var mid = mm === 0 ? "" : mm === 30 ? " y media" : mm === 15 ? " y cuarto" : " y " + mm;
    return (h12 === 1 ? "a la una" : "a las " + h12) + mid + " " + part;
  };
  function say() { return SAY[LANG] || SAY.en; }
  function fill(s, v) { return s.replace(/\{(\w+)\}/g, function (_, k) { return v[k] != null ? v[k] : ""; }); }
  // Gruß nach Tageszeit, mit gemerktem Vornamen (name.js): "Guten Morgen, George!", "Καλημέρα, Γιώργο!", "Bonjour, George !"
  function hi(hour) {
    var h = say().hi[hour >= 5 && hour < 12 ? 0 : hour >= 12 && hour < 18 ? 1 : hour >= 18 && hour < 22 ? 2 : 3], n = "";
    try { n = window.livoName && livoName.call ? livoName.call() : ""; } catch (e) { n = ""; }
    // Geschrieben mit Komma ("Guten Morgen, George!", Wunsch vom 31.12.2026). Gesprochen auf Deutsch und Griechisch ohne: Dort machte die
    // Stimme beim Komma eine Pause (23.12.2026) - sayable() nimmt es heraus.
    return n ? h.replace(/(\s?)!$/, ", " + n + "$1!") : h;
  }
  // "09:30" -> "um 9:30", "10:00" -> "um 10 Uhr", englisch "at 2:30 p.m." / "at 2 p.m."
  function atText(time) {
    var p = /^(\d{1,2}):(\d{2})/.exec(time || "");
    if (!p) return "";
    var h = parseInt(p[1], 10), m = p[2];
    if (typeof say().time === "function") return say().time(h, m);
    return fill(m === "00" ? say().atH : say().at, { h: h, m: m, h12: h % 12 || 12, ap: h < 12 ? "a.m." : "p.m." });
  }
  function whenSpoken(it) {
    var s = status(it), d = s.days, S = say();
    if (s.running) return S.running;
    if (d === 0) return S.today + (it.time ? " " + atText(it.time) : "");
    if (d === 1) return S.tomorrow;
    if (d === -1) return S.yesterday;
    if (d < 0) return fill(S.overdue, { n: -d });
    return fill(S.days, { n: d });
  }
  // "Zahnarzt heute, Versicherung morgen und Urlaub in 7 Tagen"
  function listText(parts) {
    if (parts.length < 2) return parts.join("");
    return parts.slice(0, -1).join(", ") + " " + say().and + " " + parts[parts.length - 1];
  }
  var MAX = 4;            // mehr als vier Fristen vorzulesen wird zu lang
  // Wie viele Fristen mit Namen nennen? Bleibt nur eine übrig, wird sie auch genannt - "und 1 weitere" ist länger als der Name.
  function shownOf(n) { return n === MAX + 1 ? n : MAX; }
  // "und 2 weitere Fristen"; Einzahl ausgeschrieben ("eine weitere Frist"), sonst liest die Stimme "1" als "eins"
  function moreText(n) { var S = say(); return n === 1 && S.more1 ? S.more1 : fill(S.more, { n: n }); }
  var canSpeak = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
  var curBtn = null;      // Lautsprecher-Knopf der aktuellen Leiste (render() baut sie öfter neu auf)
  var tried = false;      // automatisches Sprechen nur einmal pro Öffnen der App
  var waiting = false;    // Browser hat blockiert: spricht beim ersten Tipp

  // Titel in der App-Sprache vorlesen - dieselbe Übersetzung wie auf den Karten (localTitle in templates.js):
  // "Arzttermin – Zahnarzt" wird auf Griechisch "Γιατρός – Οδοντίατρος".
  function spokenTitle(it) { return typeof localTitle === "function" ? localTitle(it) : it.title; }

  function dueItems() { return sortedItems().filter(function (it) { return status(it).days <= 7; }); }

  // E: die Begrüßung in "Frag Livo" (ELSE) - eigene Einleitung, jede Aussage in einer Zeile, laufender Urlaub als Satz
  function greetingText(E) {
    var hello = hi(new Date().getHours());
    var due = dueItems();
    if (E) { // laufender Urlaub steht für sich, alles andere nach der Einleitung
      var trip = due.filter(function (it) { return /^(reise|urlaubstage)$/.test(it.tpl) && status(it).running; });
      if (trip.length) { hello += "\n" + E[2]; due = due.filter(function (it) { return trip.indexOf(it) < 0; }); if (!due.length) return hello; }
    }
    if (!due.length) return hello + (E ? "\n" : " ") + t("today.good") + " " + t("today.goodText");
    var shown = shownOf(due.length);
    var parts = due.slice(0, shown).map(function (it) {
      // "Arzttermin – Zahnarzt": statt Gedankenstrich eine kurze Sprechpause (Komma)
      var title = spokenTitle(it).replace(/\s+[–—-]\s+/g, ", ").replace(/[.:;!?]+$/, "");
      return title + " " + whenSpoken(it);
    });
    var rest = due.length - shown;
    if (rest > 0) parts.push(moreText(rest));
    var list = listText(parts);
    return hello + (E ? "\n" + E[0] : " " + say().intro) + " " + list + (/[.!?]$/.test(list) ? "" : "."); // "… at 9 a.m." ohne zweiten Punkt
  }

  // "Frag Livo" beginnt mit dem Überblick (name.js intro): "Hallo George! Das steht an: Zahnarzt morgen. Kann ich dir bei etwas helfen? …"
  // Ohne eigene Einträge "" - dann stellt sich Livo vor (ask.intro)
  // Wortlaut nach dem Wunsch des Nutzers (31.12.2026, zweite Fassung): "Guten Morgen, George! / Dein Urlaub läuft gerade. / Gibt es etwas Neues zu planen …?"
  // ELSE = [Einleitung, Schluss, laufender Urlaub als eigener Satz]
  var ELSE = {
    de: ["Das steht gerade an:", "Gibt es etwas Neues zu planen oder möchtest du einen bestehenden Termin verschieben, ändern oder löschen?\nSag mir einfach Bescheid!", "Dein Urlaub läuft gerade."],
    en: ["Coming up right now:", "Is there anything new to plan, or would you like to move, change or delete an existing appointment?\nJust let me know!", "You're on vacation right now."],
    el: ["Αυτά έρχονται τώρα:", "Υπάρχει κάτι καινούργιο να οργανώσουμε ή θέλεις να μεταφέρεις, να αλλάξεις ή να διαγράψεις κάποιο ραντεβού;\nΠες μου απλώς!", "Είσαι σε διακοπές αυτή τη στιγμή."],
    es: ["Esto es lo que viene ahora:", "¿Hay algo nuevo que planear, o quieres mover, cambiar o borrar una cita que ya tienes?\n¡Solo dímelo!", "Ahora mismo estás de vacaciones."],
    fr: ["Voici ce qui arrive :", "Y a-t-il quelque chose de nouveau à prévoir, ou souhaitez-vous déplacer, modifier ou supprimer un rendez-vous existant ?\nDites-le-moi simplement !", "Vous êtes en vacances en ce moment."],
    it: ["Ecco cosa c'è in arrivo:", "C'è qualcosa di nuovo da programmare o vuoi spostare, modificare o eliminare un appuntamento già fissato?\nBasta dirmelo!", "In questo momento sei in vacanza."],
    nl: ["Dit staat er nu op de planning:", "Is er iets nieuws te plannen, of wil je een bestaande afspraak verzetten, wijzigen of verwijderen?\nLaat het me gewoon weten!", "Je hebt nu vakantie."],
    pl: ["Oto co nadchodzi:", "Jest coś nowego do zaplanowania, a może chcesz przełożyć, zmienić lub usunąć istniejący termin?\nPo prostu daj mi znać!", "Masz teraz urlop."],
    pt: ["Isto é o que está para breve:", "Há algo novo para planear, ou quer adiar, alterar ou eliminar um compromisso já marcado?\nÉ só dizer!", "Neste momento está de férias."],
    tr: ["Şu an sırada olanlar:", "Planlanacak yeni bir şey var mı, yoksa mevcut bir randevuyu ertelemek, değiştirmek ya da silmek mi istersin?\nBana söylemen yeterli!", "Şu anda tatildesin."]
  };
  window.livoGlance = function () {
    if (!items.length || (typeof canEdit === "function" && !canEdit())) return "";
    var E = ELSE[LANG] || ELSE.en;
    return greetingText(E) + "\n" + E[1];
  };

  // Livo spricht mit einer Frauenstimme - in jeder Sprache. Das Geschlecht verrät der Browser nicht, nur der Name der Stimme.
  // Namen von Edge (Microsoft … Online (Natural)), Windows, Apple (iPhone/Mac), Chrome (Google …) und Samsung (SMTf = weiblich).
  // Ohne Akzente geschrieben (Álvaro = alvaro, Αθηνά = αθηνα): der Name der Stimme wird vor dem Vergleich genauso vereinfacht.
  function nameSet(s) { var o = {}; s.split(" ").forEach(function (w) { if (w) o[w] = 1; }); return o; }
  var FEMALE = nameSet(
    "female woman frau weiblich " +
    "katja hedda amala seraphina louisa elke gisela klarissa maja tanja anna helena petra marlene vicki ingrid leni sandy shelley flo grandma " +
    "aria jenny ava emma michelle ana libby maisie sonia natasha clara zira hazel susan samantha karen moira tessa fiona victoria allison zoe serena " +
    "kathy nicky catherine emily neerja lekha heera yan asilia ezinne molly rosa luna imani leah nora sara " +
    "αθηνα μελινα athina melina " +
    "elvira ximena dalia laura sabina monica paulina marisol paloma elena lucia triana estrella irene nuria sofia catalina salome maria belkys " +
    "ramona andrea teresa marta karla yolanda margarita camila karina tania lorena valentina paola " +
    "denise eloise vivienne hortense julie amelie audrey marie aurelie sylvie brigitte celeste coralie celine charline ariane josephine " +
    "elsa isabella alice federica fiamma irma palmira pierina " +
    "colette fenna claire ellen dena hanna " +
    "zofia agnieszka zosia ewa " +
    "raquel francisca thalita helia joana luciana catarina fernanda brenda elza manuela leila yara giovanna leticia " +
    "emel yelda filiz seda");
  var MALE = nameSet(
    "male man mann " +
    "conrad florian killian stefan markus yannick viktor ralf ralph bernd christoph kasper klaus hans jonas jan " +
    "guy andrew brian christopher eric roger steffan ryan thomas david mark george daniel alex fred tom aaron arthur gordon lee oliver rishi " +
    "evan nathan reed rocko grandpa albert junior eddy william liam james tony jason ethan prabhat sam connor mitchell wayne luke abeo chilemba elimu " +
    "νεστορας νικος στεφανος nestoras nikos stefanos " +
    "alvaro jorge pablo raul juan diego carlos arnau dario elias saul gerardo jose tomas marcelo lorenzo gonzalo manuel emilio luis javier " +
    "andres mario federico victor rodrigo alonso mateo sebastian roberto " +
    "henri remy paul nicolas alain jerome maurice yves gerard fabrice antoine jean thierry " +
    "giuseppe cosimo luca benigno calimero gianni lisandro rinaldo " +
    "maarten frank xander arnaud " +
    "marek adam krzysztof jacek " +
    "duarte antonio felipe filipe donato fabio julio nicolau valerio humberto luciano " +
    "ahmet tolga cem");
  // Chromes eigene Stimmen heißen nur nach der Sprache; diese sind weiblich.
  var GOOGLE_FEMALE = /^google (deutsch|us english|francais|italiano|nederlands|polski|portugues do brasil|espanol de estados unidos)$/;
  // ohne Akzente, klein; polnisches "ł" ist kein Akzent-Buchstabe und wird eigens zu "l" ("przyszłym" -> "przyszlym")
  function plain(s) { var p = String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/ł/g, "l"); return typeof LANG !== "undefined" && LANG === "de" ? deUml(p) : p; }
  // Deutsch ohne Umlaut-Tasten getippt ("naechste Woche", "fuer morgen", "Zuerich"): ae/oe/ue gilt wie ä/ö/ü - nur in bekannten
  // Wortstämmen und "fuer"/"fuers" als Wort. Nie überall: Steuer, aktuell, Michael, Fuerteventura, Uelzen bleiben, wie sie sind.
  // keep = Umlaute schreiben (Fragetext am Anfang von livoAnswer: "In Zürich ist es …"), sonst ohne Akzent wie plain().
  var DE_STEM = /naechst|faellig|spaet|frueh|aender|loesch|kuendig|rueck|woech|waehr|koenn|moecht|muess|duerf|pruef|laeuft|laeng|gueltig|taeg|jaehr|aerzt|aerger|aelter|gebuehr|fuehr|erklaer|zaehl|schluess|buech|gruen|glueck|gruess|schoen|haett|waere|muell|muede|hoer|moeg|noet|naeh|schaeft|maerz|tuev|ueber|uebung|uebrig|uebl|oesterreich|oeffn|tschuess|muench|koeln|duessel|zuerich|nuernberg|goetting|wuerzb|luebeck|tuebing|moenchengl/gi,
    UML = { a: "ä", o: "ö", u: "ü", A: "Ä", O: "Ö", U: "Ü" };
  function deUml(s, keep) {
    function one(c) { return keep ? UML[c] : c.toLowerCase(); }
    return String(s).replace(/(^|[^\p{L}])(f)(u)e(rs?)(?![\p{L}])/giu, function (m, a, f, u, r) { return a + f + one(u) + r; })
      .replace(DE_STEM, function (m) { return m.replace(/([aouAOU])[eE]/, function (x, c) { return one(c); }); });
  }
  // +1 = Frau, -1 = Mann, 0 = unbekannt
  function gender(name) {
    var n = plain(name), words = n.split(/[^a-z0-9Ͱ-Ͽ]+/);
    if (GOOGLE_FEMALE.test(n) || words.some(function (w) { return FEMALE[w] || /^smtf\d*$/.test(w); })) return 1;
    if (words.some(function (w) { return MALE[w] || /^smtm\d*$/.test(w); })) return -1;
    return 0;
  }
  function langVoices() {
    return (window.speechSynthesis.getVoices() || []).filter(function (v) { return v.lang.toLowerCase().indexOf(LANG) === 0; });
  }

  // Im Stimmenvergleich (17.12.2026) gewählt, Tempo 1,0: Englisch "Google US English" - seit 18.12.2026 ohne
  // britischen Akzent, wie Seraphina (vorher "Google UK English Female"). Gibt es sie nicht (Edge, Safari),
  // entscheidet die Wertung unten.
  // Spanisch: "Google español de Estados Unidos" (sicher eine Frauenstimme), ebenfalls im Vergleich gewählt.
  var PREFER = {
    en: /^Google US English$/i,
    es: /^Google español de Estados Unidos$/i
  };
  // Tempo: Deutsch klang langgezogen (gemessen: Edge 99, Google Deutsch 112 Wörter/Min) -> 1,1;
  // alle anderen Sprachen 1,0 (im Vergleich gewählt; vorher 0,95 für Google- und einfache Stimmen).
  // Griechisch ebenso 1,1 (21.12.2026: normal klang zu langsam - erst beim Vorlesen, dann auch in "Hey Livo"/"Frag Livo").
  // READ_RATE gilt für "Vorlesen" (Begrüßung mit den Fristen), RATE für "Hey Livo" und "Frag Livo" - so lassen sie
  // sich getrennt einstellen. Gleiches Tempo in speak (supabase/functions/speak).
  var RATE = { de: 1.1, el: 1.1 }, READ_RATE = { de: 1.1, el: 1.1 };

  // Frauenstimme zählt mehr als alles andere (±100); darunter die natürlichste Stimme der Sprache:
  // Neural/Natural (Edge), Premium/Enhanced/Siri (Apple), Google (Chrome), "Compact" (klingt blechern) zählt weniger.
  // Gibt es auf dem Gerät nur eine Männerstimme, spricht Livo trotzdem - lieber als gar nicht.
  function pickVoice() {
    var want = String(LOCALE || LANG).toLowerCase(), best = null, bestScore = -Infinity;
    langVoices().forEach(function (v) {
      var lang = v.lang.toLowerCase().replace("_", "-");
      var n = v.name.toLowerCase(), score = lang === want ? 10 : 5;
      score += 100 * gender(v.name);
      if (PREFER[LANG] && PREFER[LANG].test(v.name)) score += 50; // vom Nutzer im Stimmenvergleich gewählt
      if (/neural|natural|online/.test(n)) score += 30;
      if (/premium|enhanced|siri/.test(n)) score += 25;
      if (/google/.test(n)) score += 20;
      if (/compact/.test(n)) score -= 10;
      if (!v.localService) score += 3;
      if (score > bestScore) { best = v; bestScore = score; }
    });
    return best;
  }

  // Browser laden ihre Stimmen erst nach dem Öffnen nach (Edge: die Online-Frauenstimmen kommen nach den
  // eingebauten Windows-Stimmen, für Griechisch ist eingebaut nur "Stefanos"). Livo wartet deshalb, bis eine
  // Frauenstimme der Sprache da ist - höchstens VOICE_WAIT ms, danach spricht sie mit dem, was es gibt.
  // 6 s: Edge lädt "Athina" (Griechisch) manchmal erst nach 3-4 s, bis dahin gibt es nur "Stefanos".
  var VOICE_WAIT = 6000, gaveUp = false;
  function hasFemale() { return langVoices().some(function (v) { return gender(v.name) > 0; }); }
  function whenVoices(cb) {
    if (gaveUp || hasFemale()) return cb();
    var synth = window.speechSynthesis, done = false;
    function go() {
      if (done) return;
      done = true;
      synth.removeEventListener("voiceschanged", check);
      cb();
    }
    function check() { if (hasFemale()) go(); }
    synth.addEventListener("voiceschanged", check);
    setTimeout(function () { gaveUp = true; go(); }, VOICE_WAIT);
  }
  if (canSpeak) window.speechSynthesis.getVoices(); // Laden der Stimmen gleich beim Start anstoßen

  // Server-Stimme in allen Sprachen: Seraphina, die Stimme aus den heylivo-Videos (Microsoft Azure über die
  // Supabase-Funktion "speak", supabase/functions/speak). Die Ansage kommt als MP3, die letzten TTS_KEEP Ansagen
  // bleiben auf dem Gerät (Cache "livo-tts"), dieselbe Ansage wird also nicht neu geholt. Geholt wird schon beim
  // Öffnen (showGreeting), damit sie beim Tippen sofort spielt - Safari erlaubt Ton nur direkt beim Tippen.
  // Klappt es nicht (offline, Funktion oder Schlüssel fehlt, Grenze erreicht, länger als CLOUD_WAIT - seit 25.12.2026 9 statt 4 s, lange Antworten wechselten sonst beim ersten Mal die Stimme), spricht wie
  // bisher die Stimme des Browsers. Ein einzelner Fehler (z. B. die Funktion startet gerade) schaltet Seraphina
  // nicht ab - Livo versucht es noch einmal; erst nach 3 Fehlern in dieser Sitzung bleibt es bei der Browser-Stimme.
  // Seit 17.12.2026 alle App-Sprachen mit Seraphina (supabase/functions/speak).
  // TTS_CACHE hochzählen, wenn sich eine Stimme in speak ändert (alte Ansagen sonst im Gerät).
  var CLOUD = { de: 1, en: 1, el: 1, es: 1, fr: 1, it: 1, nl: 1, pl: 1, pt: 1, tr: 1 }, CLOUD_WAIT = 9000, CLOUD_MAX = 10000, TTS_CACHE = "livo-tts-7", TTS_KEEP = 20;
  // Englisch war Sonia, dann Emma, dann Seraphina britisch (bis 18.12.2026); Griechisch am 21.12.2026 neu im Tempo -
  // alte Ansagen aus dem Gerät löschen
  try { ["livo-tts-1", "livo-tts-2", "livo-tts-3", "livo-tts-4", "livo-tts-5", "livo-tts-6"].forEach(function (n) { caches.delete(n); }); } catch (e) {}
  var cloudJobs = {}, cloudReady = {}, cloudOff = false, cloudFails = 0, cloudAudio = null, gen = 0;
  // Demo (kein Konto): seit 26.12.2026 auch Seraphina, aber nur auf heylivo.com (nicht bei Tests) und nichts im Voraus geholt - die Funktion
  // "speak" begrenzt Demo-Ansagen je Besucher und Stunde. Lehnt sie ab, spricht die Stimme des Browsers.
  function demoVoice() { return typeof DEMO !== "undefined" && DEMO; }
  function cloudOn() {
    return !!CLOUD[LANG] && !cloudOff && typeof Audio === "function" && (demoVoice() ? /(^|\.)heylivo\.com$/.test(location.hostname) && !navigator.webdriver : typeof sb !== "undefined" && !!sb);
  }
  // Aussprache: im griechischen Satz liest die Stimme "Livo" wie "Leivo" - griechisch geschrieben ("Λίβο") klingt es
  // richtig. Nur gesprochen, am Bildschirm bleibt "Livo".
  // Ebenso "ρώτα με" am Satzende: als ein Wort gelesen zieht die Stimme das "με" nicht in die Länge.
  // "heylivo" gesprochen wie "Hey Livo" (26.12.2026), auch vor ".com" - nur nicht in der Mailadresse.
  // Deutsch: Steht der Name in Anführungszeichen, spricht die Stimme davor einen Laut zu viel ("ai-hey", gemessen 26.12.2026) - ohne sie nicht.
  // "Hey" klingt in dieser Stimme wie "Hii" (gemessen 26.12.2026) - "Häj" geschrieben klingt es wie "Hey".
  // "etwa 20 bis 30. Sie sind gar" las die Stimme als "dreißigsten" (Nutzer, 26.12.2026): Der Punkt nach einer Zahl am Satzende wird gesprochen
  // zum Strichpunkt, ganz am Ende fällt er weg. "31. Juli", "18. Geburtstag", "24. Woche" bleiben Ordnungszahlen. Auch Polnisch und Türkisch.
  var ORD = /^(jan|feb|märz|apr|mai|jun|jul|aug|sep|okt|nov|dez|jahr|jh|woche(?!n)|geburtstag|lebens|sinfonie|tag|monat|stunde|minute|klasse|stock|etage|platz|weltkrieg|ssw|schwangerschafts|hochzeits|mal(?!\p{L})|kapitel|bundes)/iu;
  function numberDot(t) {
    if (!/^(de|pl|tr)$/.test(LANG)) return t;
    return t.replace(/(\d)\. (?=(\p{Lu}[\p{L}]*))/gu, function (m, n, w) { return LANG === "de" && ORD.test(w) ? m : n + "; "; }).replace(/(\d)\.\s*$/, "$1");
  }
  // "Das ergibt 1.500" klang wie "ausendfünfhundert" (Nutzer, 27.12.2026): Das t von "ergibt" verschluckt das t von "tausend". Gesprochen
  // darum "eintausendfünfhundert". Nur mit Tausenderpunkt - Jahreszahlen (1945) haben keinen -, nicht vor Komma oder weiteren Stellen.
  var N1 = "null ein zwei drei vier fünf sechs sieben acht neun zehn elf zwölf dreizehn vierzehn fünfzehn sechzehn siebzehn achtzehn neunzehn".split(" "), N10 = "zwanzig dreißig vierzig fünfzig sechzig siebzig achtzig neunzig".split(" ");
  function thousand(t) {
    return LANG !== "de" ? t : t.replace(/(^|[^\d.,])1\.(\d)(\d\d)(?![\d]|[.,]\d)/g, function (m, b, h, r) {
      var n = +r, w = !n ? "" : n === 1 ? "eins" : n < 20 ? N1[n] : (n % 10 ? N1[n % 10] + "und" : "") + N10[Math.floor(n / 10) - 2];
      return b + "eintausend" + (+h ? N1[+h] + "hundert" : "") + w;
    });
  }
  // "um 1800" las die Stimme als "eins acht null null" (Nutzer, 29.12.2026): Jahreszahlen 1100 bis 1999 als Wort, "1844" = "achtzehnhundertvierundvierzig",
  // "1950er" = "neunzehnhundertfünfziger". Nicht in Datum mit Punkten, Uhrzeit oder Telefonnummer. Am Bildschirm bleibt die Zahl.
  function year(t) {
    return LANG !== "de" ? t : t.replace(/(^|[^\d.,:\/+\p{L}])(1[1-9])(\d\d)(?!\d|[.,:\/]\d| \d)/gu, function (m, b, h, r, at) {
      if (/\d $/.test(t.slice(0, at) + b)) return m;
      var n = +r;
      return b + N1[+h] + "hundert" + (!n ? "" : n === 1 ? "eins" : n < 20 ? N1[n] : (n % 10 ? N1[n % 10] + "und" : "") + N10[Math.floor(n / 10) - 2]);
    });
  }
  // "2.962 m" las die Stimme als Buchstaben "m" (Nutzer, 31.12.2026): Einheiten nach einer Zahl werden gesprochen als Wort - [Einzahl, Mehrzahl], Polnisch dazu
  // [nach 2-4, nach Kommazahl]. Am Bildschirm bleibt die Abkürzung.
  var UNIT = {
    de: { m: "Meter", km: "Kilometer", cm: "Zentimeter", mm: "Millimeter", "km/h": "Kilometer pro Stunde", "m²": "Quadratmeter", "km²": "Quadratkilometer", "m³": "Kubikmeter", kg: "Kilogramm", g: "Gramm", mg: "Milligramm", ml: "Milliliter", l: "Liter" },
    en: { m: "metre|metres", km: "kilometre|kilometres", cm: "centimetre|centimetres", mm: "millimetre|millimetres", "km/h": "kilometres per hour", "m²": "square metre|square metres", "km²": "square kilometre|square kilometres", "m³": "cubic metre|cubic metres", kg: "kilogram|kilograms", g: "gram|grams", mg: "milligram|milligrams", ml: "millilitre|millilitres", l: "litre|litres" },
    el: { m: "μέτρο|μέτρα", "μ": "μέτρο|μέτρα", km: "χιλιόμετρο|χιλιόμετρα", "χλμ": "χιλιόμετρο|χιλιόμετρα", cm: "εκατοστό|εκατοστά", mm: "χιλιοστό|χιλιοστά", "km/h": "χιλιόμετρα την ώρα", "m²": "τετραγωνικό μέτρο|τετραγωνικά μέτρα", "km²": "τετραγωνικό χιλιόμετρο|τετραγωνικά χιλιόμετρα", "m³": "κυβικό μέτρο|κυβικά μέτρα", kg: "κιλό|κιλά", g: "γραμμάριο|γραμμάρια", mg: "χιλιοστόγραμμο|χιλιοστόγραμμα", ml: "μιλιλίτρ|μιλιλίτρ", l: "λίτρο|λίτρα" },
    es: { m: "metro|metros", km: "kilómetro|kilómetros", cm: "centímetro|centímetros", mm: "milímetro|milímetros", "km/h": "kilómetros por hora", "m²": "metro cuadrado|metros cuadrados", "km²": "kilómetro cuadrado|kilómetros cuadrados", "m³": "metro cúbico|metros cúbicos", kg: "kilo|kilos", g: "gramo|gramos", mg: "miligramo|miligramos", ml: "mililitro|mililitros", l: "litro|litros" },
    fr: { m: "mètre|mètres", km: "kilomètre|kilomètres", cm: "centimètre|centimètres", mm: "millimètre|millimètres", "km/h": "kilomètres par heure", "m²": "mètre carré|mètres carrés", "km²": "kilomètre carré|kilomètres carrés", "m³": "mètre cube|mètres cubes", kg: "kilo|kilos", g: "gramme|grammes", mg: "milligramme|milligrammes", ml: "millilitre|millilitres", l: "litre|litres" },
    it: { m: "metro|metri", km: "chilometro|chilometri", cm: "centimetro|centimetri", mm: "millimetro|millimetri", "km/h": "chilometri all'ora", "m²": "metro quadrato|metri quadrati", "km²": "chilometro quadrato|chilometri quadrati", "m³": "metro cubo|metri cubi", kg: "chilo|chili", g: "grammo|grammi", mg: "milligrammo|milligrammi", ml: "millilitro|millilitri", l: "litro|litri" },
    nl: { m: "meter", km: "kilometer", cm: "centimeter", mm: "millimeter", "km/h": "kilometer per uur", "m²": "vierkante meter", "km²": "vierkante kilometer", "m³": "kubieke meter", kg: "kilo", g: "gram", mg: "milligram", ml: "milliliter", l: "liter" },
    pl: { m: "metr|metrów|metry|metra", km: "kilometr|kilometrów|kilometry|kilometra", cm: "centymetr|centymetrów|centymetry|centymetra", mm: "milimetr|milimetrów|milimetry|milimetra", "km/h": "kilometrów na godzinę", "m²": "metr kwadratowy|metrów kwadratowych|metry kwadratowe|metra kwadratowego", "km²": "kilometr kwadratowy|kilometrów kwadratowych|kilometry kwadratowe|kilometra kwadratowego", kg: "kilogram|kilogramów|kilogramy|kilograma", g: "gram|gramów|gramy|grama", mg: "miligram|miligramów|miligramy|miligrama", ml: "mililitr|mililitrów|mililitry|mililitra", l: "litr|litrów|litry|litra" },
    pt: { m: "metro|metros", km: "quilómetro|quilómetros", cm: "centímetro|centímetros", mm: "milímetro|milímetros", "km/h": "quilómetros por hora", "m²": "metro quadrado|metros quadrados", "km²": "quilómetro quadrado|quilómetros quadrados", "m³": "metro cúbico|metros cúbicos", kg: "quilo|quilos", g: "grama|gramas", mg: "miligrama|miligramas", ml: "mililitro|mililitros", l: "litro|litros" },
    tr: { m: "metre", km: "kilometre", cm: "santimetre", mm: "milimetre", "km/h": "kilometre bölü saat", "m²": "metrekare", "km²": "kilometrekare", "m³": "metreküp", kg: "kilogram", g: "gram", mg: "miligram", ml: "mililitre", l: "litre" }
  };
  function units(t) {
    var U = UNIT[LANG];
    if (LANG === "el") t = t.replace(/(\d ?)(μ|χλμ)\.(?=[,;:]| [\p{Ll}(])/gu, "$1$2"); // "2.917 μ. ψηλό": der Punkt der Abkürzung ist kein Satzende
    return !U ? t : t.replace(/(\d+(?:[.,\u00a0 ]\d+)*)([ \u00a0\u202f]?)(km\/h|km²|m²|m³|km|cm|mm|kg|mg|ml|χλμ|μ|m|g|l)(?![\p{L}\d²³'’\/])/gu, function (a, z, s, u) {
      if (!U[u] || (!s && /^[mgl]$/.test(u) && LANG === "en" && !/^\d+$/.test(z))) return a;
      var f = U[u].split("|"), i = z === "1" || f.length < 2 ? 0 : 1;
      if (LANG === "pl" && f.length > 2 && z !== "1") { var k = +z.replace(/[. \u00a0]/g, "").slice(-2) || 0; i = /,/.test(z) ? 3 : k % 10 >= 2 && k % 10 <= 4 && !(k >= 12 && k <= 14) ? 2 : 1; }
      return z + " " + f[i];
    });
  }
  // "Guten Morgen, George!" ohne Pause vor dem Namen (siehe hi)
  function noPause(t) { return /^(de|el)$/.test(LANG) ? t.replace(/^(Guten Morgen|Hallo|Guten Abend|Καλημέρα|Γεια σου|Καλησπέρα), (?=[^\n!]{1,40}!)/, "$1 ") : t; }
  function sayable(text) { text = thousand(numberDot(year(units(noPause(String(text)))))).replace(/(^|[^@\p{L}])heylivo(?!\p{L})/giu, "$1Hey Livo"); if (LANG === "de") return text.replace(/[„“”"»«]/g, "").replace(/(^|[^\p{L}])Hey(?= Livo)/gu, "$1Häj"); // Anführungszeichen nie mitsprechen: „King of Pop“ klang wie "iKing" (Nutzer, 29.12.2026)
    return LANG === "el" ? text.replace(/(^|[^\p{L}])Hey(?= Livo)/gu, "$1Χέι").replace(/Livo/g, "Λίβο").replace(/ρώτα με(?=\s*([.!]|$))/g, "ρώταμε") : text; }
  // read: "Vorlesen" - eigenes Tempo (READ_RATE), also eigene Ansage, auch im Gerät
  function cloudId(text, read) { return location.origin + "/livo-tts/" + LANG + (read ? "-read" : "") + "/" + encodeURIComponent(sayable(text)); }
  // Ansage holen - Promise auf das MP3 (Blob) oder null
  function cloudFetch(text, read) {
    if (!cloudOn()) return Promise.resolve(null);
    var id = cloudId(text, read);
    // Fehlschlag nicht merken (nächster Versuch holt neu); erst nach 3 Fehlern Seraphina für diese Sitzung aus
    if (!cloudJobs[id]) cloudJobs[id] = cloudLoad(id, text, read).then(
      function (blob) { if (blob) { cloudFails = 0; cloudReady[id] = blob; } else delete cloudJobs[id]; return blob; },
      function () { delete cloudJobs[id]; if (++cloudFails >= 3) cloudOff = true; return null; });
    return cloudJobs[id];
  }
  async function cloudLoad(id, text, read) {
    var cache = null, lang = LANG, said = sayable(text); // gleich merken: LANG wechselt für Fragen in einer anderen Sprache nur kurz
    try { cache = await caches.open(TTS_CACHE); var hit = await cache.match(id); if (hit) return await hit.blob(); } catch (e) { cache = null; }
    var demo = demoVoice(), s = demo ? null : await sb.auth.getSession(), token = demo ? SUPABASE_KEY : s.data.session && s.data.session.access_token;
    if (!token) return null;
    var res = await fetch(SUPABASE_URL + "/functions/v1/speak", {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: SUPABASE_KEY, Authorization: "Bearer " + token },
      body: JSON.stringify(demo ? { text: said, lang: lang, read: !!read, demo: true } : { text: said, lang: lang, read: !!read })
    });
    if (demo && !res.ok) { cloudOff = true; return null; } // Grenze erreicht: gleich die Stimme des Browsers
    if (!res.ok) throw new Error("speak " + res.status);
    var blob = await res.blob();
    if (!blob.size) throw new Error("speak: leer");
    if (cache) try {
      await cache.put(id, new Response(blob, { headers: { "Content-Type": "audio/mpeg" } }));
      var keys = await cache.keys();
      for (var i = 0; i < keys.length - TTS_KEEP; i++) await cache.delete(keys[i]); // älteste zuerst
    } catch (e) {}
    return blob;
  }
  // onDone: wenn die Ansage zu Ende ist oder angehalten wurde (z. B. danach zuhören, siehe livoSay)
  function playCloud(blob, onBlocked, text, onDone, read) {
    var url = URL.createObjectURL(blob), a = new Audio(url), done = false;
    cloudAudio = a;
    function end() { if (done) return; done = true; if (cloudAudio === a) cloudAudio = null; URL.revokeObjectURL(url); paint(); }
    function over() { end(); if (onDone) { var f = onDone; onDone = null; f(); } }
    a.onplaying = function () { waiting = false; paint(); };
    // Gleich am Anfang angehalten, aber nicht von Livo: Das Mikrofon gibt den Ton am Handy erst kurz später frei - einmal weiterspielen
    var held = 0;
    a.onpause = function () {
      if (!held && !done && !a.ended && cloudAudio === a && a.currentTime < 1) { held = 1; setTimeout(function () { if (cloudAudio !== a) return over(); var q = a.play(); if (q && q.catch) q.catch(over); }, 400); return; }
      over();
    };
    a.onended = over;
    a.onerror = function () { var was = !done; end(); if (was) speakBrowser(onBlocked, text, onDone, read); }; // Datei kaputt: Browser-Stimme
    var p = a.play();
    if (p && p.catch) p.catch(function (err) {
      if (done) return;
      end();
      // erst nach einem Tipp. Auch wenn schon getippt wurde: Safari erlaubt Ton nur direkt im Tipp - war die Ansage
      // da noch nicht fertig geladen, spielt sie beim nächsten Tipp (dann ist sie da).
      if (err && err.name === "NotAllowedError") (onBlocked || waitForTap)();
      else speakBrowser(onBlocked, text, onDone, read);
    });
    paint();
  }
  // "Frag Livo" öffnen: den Hinweistext vorlesen, danach (done) zuhören lassen - nicht gleichzeitig, sonst hört das
  // Mikrofon Livos eigene Stimme. Blockiert der Browser den Ton, geht es gleich mit dem Zuhören weiter.
  window.livoSay = function (text, done) {
    var called = false;
    function next() { if (!called) { called = true; if (done) done(); } }
    speak(next, text, next);
  };
  window.livoStop = function () { stopAll(); paint(); };
  // Hinweistexte von "Frag Livo" und "Hey Livo" schon beim Öffnen der App holen, damit sie beim Antippen sofort kommen
  function preloadIntro() {
    if (typeof t !== "function" || demoVoice()) return;
    if (document.querySelector('[data-act="ask"]')) cloudFetch(window.livoName ? livoName.intro() : t("ask.intro")); // mit "Hallo George, …"
    if (document.querySelector('[data-act="heroGo"], [data-act="voice"]')) cloudFetch(window.livoName ? livoName.greet(t("voice.intro")) : t("voice.intro"));
  }
  // Funktion "speak" aufwecken (z. B. beim Öffnen von "Frag Livo"), damit die erste Antwort schnell kommt:
  // leerer Text - die Funktion prüft die Anmeldung und lehnt ab, bevor Azure gefragt wird (kostet nichts).
  var warmAt = 0;
  window.livoWarm = function () {
    if (!cloudOn() || demoVoice() || Date.now() - warmAt < 60000) return;
    warmAt = Date.now();
    sb.auth.getSession().then(function (s) {
      var token = s.data.session && s.data.session.access_token;
      if (token) fetch(SUPABASE_URL + "/functions/v1/speak", { method: "POST",
        headers: { "Content-Type": "application/json", apikey: SUPABASE_KEY, Authorization: "Bearer " + token },
        body: JSON.stringify({ text: "", lang: LANG }) }).catch(function () {});
    }).catch(function () {});
  };
  // alles anhalten - auch eine Ansage, die gerade noch geladen wird (gen)
  function stopAll() {
    gen++;
    if (canSpeak) window.speechSynthesis.cancel();
    if (cloudAudio) { var a = cloudAudio; cloudAudio = null; try { a.pause(); } catch (e) {} }
  }
  function busy() { return (canSpeak && window.speechSynthesis.speaking) || !!cloudAudio; }

  window.livoSpricht = function () { return !busy() ? "" : waiting ? "denkt" : "spricht"; }; // figur.js: Gesicht der Figur
  function paint() {
    if (!curBtn) return;
    var on = busy();
    curBtn.classList.toggle("on", on);
    curBtn.classList.toggle("wait", waiting && !on);
    curBtn.setAttribute("aria-pressed", on ? "true" : "false");
  }

  // onBlocked: wird gerufen, wenn der Browser das Sprechen ohne Tipp verweigert.
  // given: Antwort auf eine Frage ("Was steht an?"); ohne given spricht Livo die Begrüßung ("Vorlesen", READ_RATE).
  var pendingText = null; // was beim nächsten Tipp gesprochen wird, falls der Browser blockiert hat
  // onDone: siehe playCloud
  var voiced = 0; // hat diese Antwort das Sprechen gestartet? Wenn nicht, holt livoAnswer es nach
  var hush = null, saidIn = {}; // saidIn: Sprache der Antwort (Frage in einer anderen Sprache der App)
  function speak(onBlocked, given, onDone) {
    if (hush) { hush.t = given; return; }
    var plus = given && mitPlus(); if (plus && given.slice(-plus.length) !== plus) given += plus; // answerBest probiert noch, gesprochen wird erst die Antwort
    voiced = 1;
    stopAll();
    var text = given || greetingText(), read = !given, my = gen, done = false, asked = false;
    // Antwort in "Frag Livo" zu Ende gesprochen (nicht angehalten): wieder zuhören (app.js livoAgain)
    if (given && !onDone && askMode && typeof livoAgain === "function") onDone = function () { if (my === gen) livoAgain(); };
    pendingText = given || null; saidIn = { t: given || null, l: LANG };
    // Browser-Stimme als Ersatz. Sie wartet erst auf eine Frauenstimme (whenVoices) - kommt Seraphina in der
    // Zwischenzeit doch noch an, spricht Seraphina (done).
    function browser() {
      if (asked) return;
      asked = true;
      whenVoices(function () { if (my === gen && !done) { done = true; speakBrowser(onBlocked, text, onDone, read); } });
    }
    if (!cloudOn()) return browser();
    var ready = cloudReady[cloudId(text, read)];
    if (ready) return playCloud(ready, onBlocked, text, onDone, read); // schon geladen: sofort, noch im Tipp
    // Beim ersten Mal startet die Funktion erst (dauert länger). Hat der Browser keine Frauenstimme der Sprache
    // (Chrome am PC, Griechisch: nur "Stefanos"), lieber bis CLOUD_MAX auf Seraphina warten als mit Männerstimme sprechen.
    var started = Date.now(), timer = setTimeout(function fallback() {
      if (done) return;
      if (canSpeak && !hasFemale() && Date.now() - started < CLOUD_MAX) { timer = setTimeout(fallback, 500); return; }
      browser();
    }, CLOUD_WAIT);
    // Klappt der erste Abruf nicht (Funktion startet gerade), einmal neu versuchen, solange Zeit ist
    var tries = 0;
    (function load() {
      cloudFetch(text, read).then(function (blob) {
        if (done) return;
        if (my !== gen) { done = true; clearTimeout(timer); return; } // inzwischen angehalten oder neu gestartet
        if (!blob && ++tries < 2 && cloudOn() && Date.now() - started < CLOUD_MAX - 2000) { setTimeout(load, 600); return; }
        clearTimeout(timer);
        if (blob) { done = true; playCloud(blob, onBlocked, text, onDone, read); } else browser();
      });
    })();
  }

  // Stimme des Browsers (alle anderen Sprachen, und Ersatz für die Server-Stimme)
  function speakBrowser(onBlocked, given, onDone, read) {
    if (given && saidIn.t === given && saidIn.l !== LANG) return inLang(saidIn.l, function () { speakBrowser(onBlocked, given, onDone, read); });
    var synth = window.speechSynthesis, started = false, text = given || greetingText();
    if (!canSpeak) { if (onDone) onDone(); return; }
    synth.cancel();
    var u = new SpeechSynthesisUtterance(sayable(text));
    u.lang = LOCALE || LANG;
    var v = pickVoice();
    if (v) u.voice = v;
    u.rate = (read ? READ_RATE : RATE)[LANG] || 1; // siehe RATE
    u.onstart = function () { started = true; waiting = false; paint(); };
    u.onend = function () { paint(); if (onDone) onDone(); };
    u.onerror = function (e) {
      paint();
      if (!started && onBlocked && (!e || e.error === "not-allowed")) onBlocked();
      else if (onDone) onDone();
    };
    synth.speak(u);
    if (onBlocked) setTimeout(function () { // Safari meldet oft keinen Fehler, es bleibt nur still
      if (!started && !synth.speaking) { synth.cancel(); onBlocked(); }
    }, 1500);
    paint();
  }

  // Blockiert der Browser: beim ersten Tipp in die App sprechen (ein Tipp ist die Erlaubnis)
  function waitForTap() {
    if (waiting) return;
    waiting = true; paint();
    document.addEventListener("click", function once(e) {
      document.removeEventListener("click", once, true);
      waiting = false;
      if (e.target.closest && e.target.closest(".livo-greet-ctl")) { paint(); return; } // die Leiste regelt das selbst
      speak(null, pendingText);
    }, true);
  }

  // ---------- Fragen an Livo: "Hey Livo, was steht diese Woche an?" ----------
  // understand() in app.js fragt zuerst livoAnswer(): Ist der Satz eine Frage nach Fristen, antwortet Livo
  // (Text im Hey-Livo-Fenster und gesprochen) statt eine neue Frist anzulegen.
  // Frage = Fragezeichen, ODER ein eindeutiges Fragewort ("was", "wann", "habe ich", "what", "τι" …),
  // ODER ein mehrdeutiger Anfang ("ist", "tengo", "έχω" …) ohne Datum - "Hab Zahnarzt am Montag" bleibt eine neue Frist.
  // Zeitraum: überfällig, heute, morgen, diese Woche, sonst die nächsten 7 Tage (wie die Begrüßung).
  // Verglichen wird ohne Akzente und klein geschrieben (plain): "überfällig" -> "uberfallig", "σήμερα" -> "σημερα".
  var B = "(\\s|$)";
  var ASK = {
    de: { strong: new RegExp("^(was|welche\\w*|wann)" + B + "|(^|\\s)(hab|habe) ich" + B + "|(^|\\s)gibt('?s| es)" + B + "|(^|\\s)(steht|stehen)\\s.*\\san$|anstehen|uberfallig"),
          weak: new RegExp("^(ist|sind|steht|stehen|zeig\\w*|sag)" + B),
          today: /(^|\s)heute(\s|$)/, tomorrow: /(^|\s)morgen(\s|$)/, week: /woche/, next: /nachst/, late: /uberfallig|verpasst/ },
    en: { strong: new RegExp("^(what|whats|what's|which|when|anything|show me|tell me)" + B + "|(^|\\s)(do i have|have i got|is there|are there)" + B + "|coming up|overdue"),
          weak: new RegExp("^(any|is|are|do)" + B),
          today: /(^|\s)(today|tonight)(\s|$)/, tomorrow: /tomorrow/, week: /(^|\s)week(\s|$)/, next: /next/, late: /overdue|missed/ },
    el: { strong: new RegExp("^(τι|ποια|ποιες|ποιο|ποιος|ποτε)" + B + "|(^|\s)(εχω|υπαρχει) κατι" + B + "|εκπροθεσμ"),
          weak: new RegExp("^(εχω|υπαρχει|υπαρχουν)" + B),
          today: /σημερα/, tomorrow: /αυριο/, week: /εβδομαδα/, next: /επομεν/, late: /εκπροθεσμ|εληξ|ληγμεν/ },
    es: { strong: new RegExp("^(que|cuales|cual|cuando)" + B + "|(^|\s)(tengo|hay) algo" + B + "|vencid|atrasad"),
          weak: new RegExp("^(tengo|hay)" + B),
          today: /(^|\s)hoy(\s|$)/, tomorrow: /manana/, week: /semana/, next: /proxim|siguiente/, late: /vencid|atrasad/ },
    fr: { strong: new RegExp("^(qu'est-ce|quoi|quel|quels|quelle|quelles|quand|qu'ai-je)" + B + "|(^|\\s)(est-ce que|ai-je|y a-t-il)" + B + "|en retard"),
          weak: new RegExp("^(il y a|j'ai)" + B),
          today: /aujourd.?hui/, tomorrow: /demain/, week: /semaine/, next: /prochain/, late: /en retard|depasse/ },
    it: { strong: new RegExp("^(cosa|che cosa|quali|quale|quando)" + B + "|(^|\s)(ho|c.e) qualcosa" + B + "|in arrivo|scadut|in ritardo"),
          weak: new RegExp("^(ho|c'e|ci sono)" + B),
          today: /(^|\s)oggi(\s|$)/, tomorrow: /domani/, week: /settimana/, next: /prossim/, late: /scadut|in ritardo/ },
    nl: { strong: new RegExp("^(wat|welke|wanneer)" + B + "|(^|\\s)(heb ik|is er|zijn er|staat er)" + B + "|komt eraan|te laat"),
          weak: new RegExp("^(staat|staan|is|zijn)" + B),
          today: /vandaag/, tomorrow: /(^|\s)morgen(\s|$)/, week: /(^|\s)week(\s|$)/, next: /volgende/, late: /te laat|verlopen|achterstallig/ },
    // "co miesiąc / co roku / co tydzień" = jeden Monat/Jahr/Woche (Wiederholung), keine Frage
    pl: { strong: new RegExp("^(co(?! (miesiac|roku|rok|tydzien|dzien|kwartal|pol roku))|jakie|jaki|kiedy|czy)" + B + "|zaleg|po terminie"),
          weak: new RegExp("^(mam|jest|sa)" + B),
          today: /dzis|dzisiaj/, tomorrow: /jutro/, week: /tydzien|tygodni/, next: /nastepn|przyszl/, late: /zaleg|po terminie|przeterminow/ },
    pt: { strong: new RegExp("^(o que|que|quais|qual|quando)" + B + "|(^|\s)(tenho|ha) (algo|alguma coisa)" + B + "|em atraso|atrasad|vencid"),
          weak: new RegExp("^(tenho|ha|existe)" + B),
          today: /hoje/, tomorrow: /amanha/, week: /semana/, next: /proxim|seguinte/, late: /atrasad|em atraso|vencid/ },
    tr: { strong: new RegExp("(^|\\s)(ne var|neler|ne zaman|nedir|var m[iı])" + B + "|gecik"),
          weak: /(?!)/,
          today: /bugun/, tomorrow: /yar[iı]n/, week: /hafta/, next: /gelecek|onumuzdeki/, late: /gecik|gecmis/ }
  };
  // Einleitung je Zeitraum; "nothing" = keine Frist in dem Zeitraum
  var RANGE = {
    de: { today: "Heute:", tomorrow: "Morgen:", week: "Diese Woche:", late: "Überfällig:", nothing: "nichts" },
    en: { today: "Today:", tomorrow: "Tomorrow:", week: "This week:", late: "Overdue:", nothing: "nothing" },
    el: { today: "Σήμερα:", tomorrow: "Αύριο:", week: "Αυτή την εβδομάδα:", late: "Εκπρόθεσμα:", nothing: "τίποτα" },
    es: { today: "Hoy:", tomorrow: "Mañana:", week: "Esta semana:", late: "Vencido:", nothing: "nada" },
    fr: { today: "Aujourd'hui :", tomorrow: "Demain :", week: "Cette semaine :", late: "En retard :", nothing: "rien" },
    it: { today: "Oggi:", tomorrow: "Domani:", week: "Questa settimana:", late: "Scaduto:", nothing: "niente" },
    nl: { today: "Vandaag:", tomorrow: "Morgen:", week: "Deze week:", late: "Te laat:", nothing: "niets" },
    pl: { today: "Dziś:", tomorrow: "Jutro:", week: "W tym tygodniu:", late: "Po terminie:", nothing: "nic" },
    pt: { today: "Hoje:", tomorrow: "Amanhã:", week: "Esta semana:", late: "Em atraso:", nothing: "nada" },
    tr: { today: "Bugün:", tomorrow: "Yarın:", week: "Bu hafta:", late: "Gecikmiş:", nothing: "hiçbir şey yok" }
  };
  function spokenTitleClean(it) { return spokenTitle(it).replace(/\s+[–—-]\s+/g, ", ").replace(/[.:;!?]+$/, ""); }

  // Monate: "Was steht im Januar an?", "… diesen / nächsten Monat". Monatsnamen kennt die Spracheingabe schon
  // (LEX in voice.js, auch gebeugt: "Ιανουαρίου", "stycznia"). Fragt man im Dezember nach Januar, ist der nächste
  // gemeint; eine Jahreszahl ("Januar 2028") gilt vor. on = Datum in der Antwort ("am 12. Januar").
  var MONTH = {
    de: { now: /(diese[nmrs]?|dieser) monat/, next: /nachste[nmrs]? monat/, on: "am {d}" },
    en: { now: /this month/, next: /next month/, on: "on {d}" },
    el: { now: /(αυτο|αυτον) (το |τον )?μηνα/, next: /επομενο μηνα|αλλο μηνα/, on: "στις {d}" },
    es: { now: /este mes/, next: /proximo mes|mes que viene/, on: "el {d}" },
    fr: { now: /ce mois/, next: /mois prochain/, on: "le {d}" },
    it: { now: /questo mese/, next: /prossimo mese|mese prossimo/, on: "il {d}" },
    nl: { now: /deze maand/, next: /volgende maand/, on: "op {d}" },
    pl: { now: /(tym|ten) miesiac/, next: /(przyszlym|nastepnym|przyszly|nastepny) miesiac/, on: "{d}" },
    pt: { now: /este mes/, next: /proximo mes/, on: "a {d}" },
    tr: { now: /bu ay/, next: /(gelecek|onumuzdeki) ay/, on: "{d}" }
  };
  // "Wann ist …?" - nach einer bestimmten Frist fragen: "Wann läuft mein Ausweis ab?", "Wann ist der TÜV?"
  // Gesucht wird in Titel (App-Sprache und gespeichert) und den Vorlagen-Namen aller Sprachen, ohne Akzente.
  // Ein Suchwort passt, wenn es im Text steckt, ohne die letzten 2 Buchstaben steckt (Beugung: "dowodu"), oder ein
  // Wort der Frist in ihm steckt (Zusammensetzung: "Zahnarzttermin" enthält "zahnarzt", "pasaportum" "pasaport").
  // stop = Wörter, die nichts über die Frist sagen. none = nichts gefunden.
  var WHEN = {
    de: { q: /(^|\s)wann(\s|$)/, none: "Dazu habe ich keine Frist gefunden.",
          stop: "wer wem wen wie wo warum wann ist sind wird werden lauft laeuft mein meine meinen meiner meines der die das den dem des ab fallig faellig nachste nachster nachsten nachstes termin mal muss ich zum zur beim bei am im was wieder frist fristen" },
    en: { q: /(^|\s)when(\s|$)/, none: "I couldn't find a deadline for that.",
          stop: "who how why where when is are does do my the next due expire expires run runs out end ends of a an i have to go need will be what deadline deadlines thing" },
    el: { q: /(^|\s)ποτε(\s|$)/, none: "Δεν βρήκα προθεσμία γι' αυτό.",
          stop: "ποιος πως που γιατι ποτε ειναι ληγει ληγουν λήγει το τη την του της τον μου ο η οι τα επομενο επομενη επομενος πρεπει να παω στο στη στον στην θα προθεσμια προθεσμιες ποια ποιο" },
    es: { q: /(^|\s)cuando(\s|$)/, none: "No he encontrado ningún plazo para eso.",
          stop: "quien como donde por cuando es son vence vencen caduca caducan mi mis el la los las del de proximo proxima tengo que ir al a me toca plazo plazos vencimiento cual" },
    fr: { q: /(^|\s)quand(\s|$)/, none: "Je n'ai trouvé aucune échéance pour cela.",
          stop: "qui comment ou pourquoi quand est sont expire expirent mon ma mes le la les du de des prochain prochaine dois je aller au a l c'est est-ce que echeance echeances quelle quel chez" },
    it: { q: /(^|\s)quando(\s|$)/, none: "Non ho trovato nessuna scadenza per questo.",
          stop: "chi come dove perche quando e sono scade scadono il la lo i gli le mio mia miei mie del della prossimo prossima devo andare dal al c'e scadenza scadenze quale" },
    nl: { q: /(^|\s)wanneer(\s|$)/, none: "Daarvoor heb ik geen deadline gevonden.",
          stop: "wie hoe waar waarom wanneer is zijn verloopt verlopen mijn de het van volgende moet ik naar weer deadline deadlines wat" },
    pl: { q: /(^|\s)kiedy(\s|$)/, none: "Nie ma takiego terminu.",
          stop: "kto jak gdzie dlaczego kiedy jest sa wygasa mija moj moja moje mojego mojej ten ta nastepny nastepna musze isc do na mam termin terminy jaki jaka" },
    pt: { q: /(^|\s)quando(\s|$)/, none: "Não encontrei nenhum prazo para isso.",
          stop: "quem como onde porque quando e sao vence expira o a os as meu minha do da proximo proxima tenho de que ir ao prazo prazos qual" },
    tr: { q: /ne zaman/, none: "Bunun için bir tarih bulamadım.",
          stop: "kim nasil nerede neden ne zaman benim bir sonraki bitiyor doluyor mi mı var ki gerekiyor gitmem lazim tarih tarihim siradaki sıradaki" }
  };
  function itemSearchText(it) {
    var parts = [localTitle(it), it.title];
    for (var L in TPL_TEXT) { var x = TPL_TEXT[L][it.tpl]; if (x) parts.push(x.title || "", x.name0 || ""); }
    return " " + plain(parts.join(" ")).replace(/[^\p{L}\d]+/gu, " ") + " ";
  }
  // Fristen, die am besten zu den Suchwörtern in s passen ([] = keine), null = keine Suchwörter.
  // Auch für die Kalenderfragen (datefacts.js: "Wie viele Tage noch bis zum TÜV?").
  function whenHits(s) {
    if (birthdayAsked(s)) return birthdayFind(s); // "Wann hat Irene Geburtstag?" - eigene Suche nach dem Namen
    var W = WHEN[LANG] || WHEN.en, stop = {};
    W.stop.split(" ").forEach(function (w) { stop[plain(w)] = 1; });
    // Apostroph trennt: "d'identité" -> "identite", "Ocak'ta" -> "ocak"
    var toks = s.split(/[^\p{L}\d]+/u).map(function (w) { return w === "id" ? "personalausweis" : w; }).filter(function (w) { return w.length >= 3 && !stop[w]; }); // "my ID"
    if (!toks.length) return null; // "Wann ist was?" - dann wie "Was steht an?"
    // "Wann läuft mein Dokument ab?": Sammelwort für mehrere Vorlagen (satz.js); "Auto" und "Arzt" nur, wenn sonst nichts passt
    var group = null;
    try { group = typeof livoGroup === "function" ? livoGroup(s, W.stop + " " + (TOPIC_STOP[LANG] || "")) : null; } catch (e) { group = null; }
    var ofGroup = group ? sortedItems().filter(function (it) { return group.tpl.indexOf(it.tpl) >= 0; }) : [];
    if (group && group.kind === "doc" && ofGroup.length) return ofGroup;
    var best = 0, hits = [];
    sortedItems().forEach(function (it) {
      var hay = itemSearchText(it), words = hay.trim().split(" "), score = 0, seen = 0;
      // Ganzes Wort zählt doppelt, ein Wortteil einfach - sonst findet "dentist" über "denti" auch "identity card".
      // Wortteil: Endung weg ("Ausweises"), Wort im Wort ("Zahnarzttermin") oder Wortstamm vorn ("dişçi" -> "diş";
      // ohne letzten Buchstaben, weil Türkisch k zu ğ macht: "kimliğim" -> "kimlik").
      // Kurze Suchwörter (3 Buchstaben: "Oma", "Ben") nur als ganzes Wort oder Wortanfang - sonst passt "oma" auf
      // "onomastico" (Vorlage Geburtstag, italienisch) und jeder Geburtstag wäre "Omas Geburtstag" (Nutzer, 19.12.2026)
      toks.forEach(function (tok) {
        var was = score;
        if (tok.length >= 4 ? hay.indexOf(tok) > -1 : hay.indexOf(" " + tok) > -1) score += 2;
        else if ((tok.length >= 7 && hay.indexOf(tok.slice(0, -2)) > -1) ||
            words.some(function (w) {
              if (w.length >= 5 && tok.indexOf(w) > -1) return true;
              if (tok.length - w.length > 3) return false;
              return (w.length >= 3 && tok.indexOf(w) === 0) || (w.length >= 5 && tok.indexOf(w.slice(0, -1)) === 0);
            })) score++;
        if (score > was) seen += !/^(und|and|och|και|les|des|von|fur|for|the|per|voor|para|pour|ile|icin)$/.test(tok) && (tok.length > 4 || tok.length === 3) && hay.indexOf(" " + tok + " ") > -1 ? 9 : 1; // ein ganzes langes Wort ("Reisepass") genügt
      });
      if (!score) return;
      if (score > best) { best = score; hits = []; }
      if (score === best) { hits.push(it); hits.cover = seen / toks.length; } // Anteil der Suchwörter, die passen
    });
    if (!hits.length && ofGroup.length) return ofGroup;
    // Nichts gefunden: Tippfehler ("Zahnartzt", "Zahnartztermin") - ein Buchstabe anders, zu viel, zu wenig oder vertauscht
    if (!hits.length && window.livoKatalog && livoKatalog.near) sortedItems().forEach(function (it) {
      var words = itemSearchText(it).trim().split(" ");
      var typo = toks.filter(function (tok) {
        return tok.length >= 6 && !livoKatalog.known(tok) && words.some(function (w) { return w.length >= 6 && (livoKatalog.near(tok, w) || (tok.length > w.length + 2 && livoKatalog.near(tok.slice(0, w.length), w))); });
      });
      if (typo.length) { hits.push(it); hits.cover = typo.length / toks.length; hits.typo = 1; }
    });
    return hits;
  }
  // Wie gut passen die gefundenen eigenen Fristen wirklich? Anteil der Suchwörter, die in der Sprache der App am Wortanfang
  // stehen ("Reisepass", "Zahnarzttermin" -> "Zahnarzt", aber nicht "Reis" -> "Reisepass"). Ein halber Wortteil zählt nicht: "Ölwechsel" ist nicht "Vertrag wechseln".
  function whenFit(s) {
    if (birthdayAsked(s)) return 1;
    var hits = whenHits(s), W = WHEN[LANG] || WHEN.en, stop = {}, best = 0;
    if (!hits) return 1;
    W.stop.split(" ").forEach(function (w) { stop[plain(w)] = 1; });
    var toks = s.split(/[^\p{L}\d]+/u).filter(function (w) { return w.length >= 3 && !stop[w]; });
    hits.forEach(function (it) {
      var words = plain(localTitle(it) + " " + it.title).split(/[^\p{L}\d]+/u), n = 0;
      toks.forEach(function (t) { if (words.some(function (w) { return w.length >= 3 && ((w.indexOf(t) === 0 && (t.length > 4 || w.length - t.length < 3)) || t.indexOf(w) === 0 || (t.length >= 6 && w.indexOf(t.slice(0, -2)) === 0)); })) n++; });
      if (toks.some(function (t) { return t.length >= 13 && words.indexOf(t) >= 0; })) n = toks.length; // ein langes Wort ganz gleich ("onderhoudsbeurt") genügt
      best = Math.max(best, n / toks.length);
      if (toks.some(function (t) { return (t.length >= 5 && words.indexOf(t) >= 0) || (t.length >= 6 && words.some(function (w) { return w.indexOf(t) === 0; })); })) best = Math.max(best, 0.34); // "Was ist mit meinem Vertrag?": passt, aber nicht sicher
    });
    return best;
  }
  // Ein ganzer Satz, zu dem keine eigene Frist wirklich passt ("Mein Reis klebt immer") - "Zeig mir …" fragt immer nach Terminen
  var SHOW = /(^| )(zeig|zeige|sag|show|tell|muestra\S*|dime|montre\S*|dis|mostra\S*|dimmi|diz\S*|laat|toon|vertel|pokaz|powiedz|goster|soyle|δειξε|πεσ|πες)( |$)/;
  // Fragt nie nach einer Frist, auch wenn ein Wort passt (30.12.2026): "In welcher Stadt steht der Eiffelturm?" ist nicht die Stadtwerke-Rechnung,
  // "Mein Handy lädt nicht" nicht der Handyvertrag, "Wie viele Finger habe ich?" keine Zählung
  var FREMD = {
    de: /^wann (?:sind|ist|beginnen|fangen|enden) (?:die |in \S+ )*(?:sommer|herbst|oster|winter|weihnachts|pfingst|schul)?ferien( |$)|^was (?:bluht|wachst|bluhen|pflanzt|sat|saet|erntet|pflanze|sae|ernte) (?:man |ich |alles |jetzt )*im |^in welche[rmn] (?:stadt|land|gebirge|meer|ozean|strasse) (?:steht|liegt|ist|befindet|fliesst|wohnt|lebt) (?!mein)|^mein\S* \S+ (?:\S+ ){0,3}(?:nicht|kaputt|defekt|langsam|leer|verstopft|undicht|spinnt|piept|brummt|qualmt)(?: mehr)?$|^wie viele (?:finger|zehen|zahne|knochen|augen|ohren|arme|beine|haare) /,
    en: /^(?:in )?(?:which|what) (?:city|country|town|street|ocean) (?:is|has|does)(?! my) |^my \S+ (?:\S+ ){0,2}(?:won t|won't|doesn t|doesn't|isn't|not|is) (?:\S+ ){0,2}(?:charge|charging|work|working|start|turn on|broken|slow|empty|leaking|blocked)$|^how many (?:fingers|toes|teeth|bones|eyes|ears|arms|legs) /,
    el: /^σε ποια (?:πολη|χωρα) (?!.*μου)|^(?:το|η|ο) \S+ μου (?:\S+ ){0,2}(?:δεν \S+(?: \S+)?|χαλασε|κολλαει|αργει)$|^δεν \S+(?: \S+)? (?:το|η|ο) \S+ μου$|^(?:ο σκυλοσ|η γατα) μου |^τι να γραψω (?:σε|στην?) |^τι (?:χαρτια|δικαιολογητικα) |^ποσα (?:δαχτυλα|δοντια|κοκαλα|ματια|αυτια|ποδια|χερια) /,
    es: /^(?:en|a) que (?:ciudad|pais|calle|mar|oceano|continente) (?!.*(?: mi | mis ))|^mi \S+ (?:\S+ ){0,2}(?:no (?:carga|funciona|enciende|arranca|come)|va lento|esta roto|esta rota|esta atascad[oa])$|^cuando (?:son|empiezan|comienzan|terminan) las vacaciones(?: |$)|^cuant[oa]s (?:dedos|dientes|huesos|ojos|orejas|brazos|piernas) |^que (?:documentos|papeles) |^que (?:flores|plantas) |^que (?:florece|se planta|se siembra) en /,
    fr: /^dans quel(?:le)? (?:ville|pays|rue|mer|ocean|continent) (?!.*(?: mon | ma | mes ))|^(?:mon|ma) \S+ (?:\S+ ){0,2}(?:ne (?:charge|marche|fonctionne|demarre|mange|s allume) (?:pas|plus)|rame|est lente?|est casse\S*|est bouche\S*)$|^(?:quand (?:sont|commencent|finissent)|c est quand) les (?:grandes )?vacances(?: |$)|^combien (?:de |d )(?:doigts|dents|os|yeux|oreilles|bras|jambes) |^quels (?:documents|papiers) |^quelles (?:fleurs|plantes) /,
    it: /^in (?:quale|che) (?:citta|paese|stato|via|mare|oceano|continente) (?!.*(?: mio | mia | miei ))|^(?:il mio|la mia) \S+ (?:\S+ ){0,2}(?:non (?:carica|funziona|parte|mangia|si accende)|e lent[oa]|e rott[oa]|e intasat[oa])$|^quando (?:sono|iniziano|cominciano|finiscono) le vacanze(?: |$)|^quant[ie] (?:dita|denti|ossa|occhi|orecchie|braccia|gambe) |^(?:che|quali) (?:documenti|fiori|piante) /,
    nl: /^in welk[e]? (?:stad|land|straat|zee|oceaan|werelddeel) (?!.*(?: mijn ))|^mijn \S+ (?:\S+ ){0,2}(?:laadt niet|laadt niet op|werkt niet|doet het niet|start niet|eet niet|is traag|is kapot|is verstopt)(?: meer)?$|^wanneer (?:is|zijn|begint|beginnen|eindigt) (?:de |het )?(?:school|zomer|herfst|kerst|mei)?vakantie(?:s)?(?: |$)|^hoeveel (?:vingers|tanden|botten|ogen|oren|armen|benen) |^welke (?:documenten|papieren|bloemen|planten) /,
    pl: /^(?:w|na) (?:jakim|jakiej|ktorym|ktorej) (?:miescie|kraju|panstwie|ulicy|morzu|kontynencie) (?!.*(?: moj| moja| moje))|^(?:moj|moja|moje) \S+ (?:\S+ ){0,2}(?:nie (?:laduje sie|laduje|dziala|wlacza sie|je)|sie nie laduje|dziala wolno|jest zepsut\S+|jest woln\S+)$|^kiedy (?:sa|zaczynaja sie|koncza sie) (?:wakacje|ferie)(?: |$)|^ile (?:palcow|zebow|kosci|oczu|uszu|rak|nog) |^jakie (?:dokumenty|kwiaty|rosliny) /,
    pt: /^em que (?:cidade|pais|rua|mar|oceano|continente) (?!.*(?: meu | minha ))|^(?:o meu|a minha) \S+ (?:\S+ ){0,2}(?:nao (?:carrega|funciona|liga|arranca|come)|esta lent[oa]|esta avariad[oa]|esta entupid[oa])$|^quando (?:sao|comecam|acabam) as ferias(?: |$)|^quant[oa]s (?:dedos|dentes|ossos|olhos|orelhas|bracos|pernas) |^que (?:documentos|papeis|flores|plantas) /,
    tr: /^(?!.*(?:evim|randevum)).* hangi (?:sehirde|ulkede|sokakta|denizde|kitada)(?:dir)?$|^(?:telefonum|bilgisayarim|arabam|kopegim|kedim|televizyonum)(?: \S+){0,2} (?:olmuyor|calismiyor|acilmiyor|yemiyor|yavas|bozuk|bozuldu|yavasladi)$|^(?:okul|yaz|yariyil|somestr) tatil\S* ne zaman|^kac (?:parmak|dis|kemik|goz|kulak|kol|bacak) |^hangi (?:belgeler|cicekler|bitkiler) /
  };
  // "Welche Farbe hat ein deutscher Reisepass?" fragt nach der Farbe, nicht nach dem eigenen Pass-Termin
  var FARBE = {
    de: /^(?:welche farben?|was fur eine farbe) (?:hat|haben|ist) (?!mein)/, en: /^what colou?rs? (?:is|are|does|do|has) (?!my )/, el: /^(?:τι|ποιο) χρωμα(?:τα)? (?:εχει|εχουν|ειναι) (?!.* μου)/, es: /^(?:de )?que color(?:es)? (?:es|son|tiene|tienen) (?!mi)/,
    fr: /^(?:de )?quelles? couleurs? (?:est|sont|a|ont) (?!mon |ma |mes )/, it: /^(?:di )?che color[ei] (?:e|sono|ha|hanno) (?!.*(?: mio | mia ))/, nl: /^welke kleur(?:en)? (?:heeft|hebben|is) (?!mijn)/,
    pl: /^jaki(?:ego)?e? kolor(?:u|y)? (?:ma|maja|jest) (?!moj)/, pt: /^(?:de )?que cor(?:es)? (?:e|sao|tem) (?!.*(?: meu | minha ))/, tr: /^(?!.*(?:arabam|pasaportum)).* (?:ne|hangi) renk(?:tir|te|tedir)?$/
  };
  function fremd(s) { return !!askMode && (!!FREMD[LANG] && FREMD[LANG].test(s) || !!FARBE[LANG] && FARBE[LANG].test(s)); }
  function notOwn(s, words) { if (fremd(s)) return true; return askMode && s.split(" ").length > 3 && !SHOW.test(s) && whenFit(words) < 0.3; }
  // "Wann ist ein Ölwechsel fällig?": lieber die Alltagsantwort als eine eigene Frist, die nicht dazu passt
  function whenKatalog(text, s) {
    var r = null;
    try { r = askMode && !mineTurkish(text) && window.livoKatalog && livoKatalog.wann ? livoKatalog.wann(text, whenFit(s)) : null; } catch (e) { r = null; }
    if (r) kind = "katalog";
    return r;
  }
  function whenAnswer(s) {
    var W = WHEN[LANG] || WHEN.en, M = MONTH[LANG] || MONTH.en, loc = LOCALE || LANG, hits = whenHits(s);
    if (!hits) return null;
    if (!hits.length) return birthdayAsked(s) ? birthdayNone() : W.none;
    var nowY = new Date().getFullYear();
    var parts = hits.slice(0, 3).map(function (it) {
      var d = fromISO(it.due), s2 = status(it);
      var opts = d.getFullYear() !== nowY ? { day: "numeric", month: "long", year: "numeric" } : { day: "numeric", month: "long" };
      var when = fill(M.on, { d: new Intl.DateTimeFormat(loc, opts).format(d) }) + (it.time ? " " + atText(it.time) : "");
      var rel = s2.running || Math.abs(s2.days) <= 60 ? ", " + whenSpoken(it) : "";
      return spokenTitleClean(it) + (LANG === "fr" ? " : " : ": ") + when + rel;
    });
    var body = parts.join(". ");
    body += /[.!?]$/.test(body) ? "" : ".";
    // Eine einzelne Frist: dazu ein kurzer Tipp, wenn es bald so weit ist (termin.js)
    if (hits.length === 1) { window.livoHit = { it: hits[0], t: body }; if (askMode && window.livoTermin) { var tip = livoTermin.tip(hits[0]); if (tip) body += " " + tip; } }
    return body;
  }

  var EL_MONTHS = ["Ιανουάριος", "Φεβρουάριος", "Μάρτιος", "Απρίλιος", "Μάιος", "Ιούνιος", "Ιούλιος", "Αύγουστος", "Σεπτέμβριος", "Οκτώβριος", "Νοέμβριος", "Δεκέμβριος"];
  function askedMonth(text, s) {
    var M = MONTH[LANG] || MONTH.en, now = new Date(), cur = now.getMonth() + 1, curY = now.getFullYear(), m = 0;
    if (M.next.test(s)) return cur === 12 ? { y: curY + 1, m: 1, rel: 1 } : { y: curY, m: cur + 1, rel: 1 };
    if (M.now.test(s)) return { y: curY, m: cur, rel: 1 };
    if (typeof LEX !== "undefined" && LEX[LANG]) {
      var L = LEX[LANG], low = typeof lowerOf === "function" ? lowerOf(String(text), L) : String(text).toLowerCase();
      var words = low.split(/[^\p{L}\d]+/u), keys = Object.keys(L.months);
      for (var i = 0; i < words.length && !m; i++) {
        if (L.months[words[i]]) m = L.months[words[i]];
        // Türkisch hängt die Endung an: "şubatta", "ocakta" (= im Februar / Januar)
        else if (LANG === "tr") keys.forEach(function (k) { if (!m && k.length >= 4 && words[i].indexOf(k) === 0) m = L.months[k]; });
      }
    }
    if (!m) return null;
    var y = /(^|\s)(20\d\d)(\s|$)/.exec(s);
    return { y: y ? +y[2] : m < cur ? curY + 1 : curY, m: m };
  }
  // ---------- Zeiträume: Tage, Wochen, Monate, Jahreszeiten, Jahre, "wie viele", "nächste Frist" ----------
  // QX = Muster (auf dem vereinfachten Text s: klein, ohne Akzente). LBL = Überschriften der Antworten.
  var QX = {
    de: { count: /wie ?viele/, next1: /nachste[nrs]? (frist|termin)|als nachste[s]?/, weekend: /wochenende/,
          weekAfter: /ubernachste[nrs]? woche/, nextWeek: /(nachste|kommende)[nrs]? woche/, nextDays: /nachsten (\S+) tage/,
          until: /bis (zum )?ende/, rest: /(dieses|diesem) jahr/, nextYear: /(nachste|kommende)[nrs]? jahr/,
          seasons: [/fruhling|fruhjahr/, /sommer/, /herbst/, /winter/] },
    en: { count: /how many/, next1: /next (deadline|appointment|thing)|what'?s next|coming next/, weekend: /weekend/,
          weekAfter: /week after next/, nextWeek: /next week/, nextDays: /next (\S+) days/,
          until: /(until|till|by) (the )?end/, rest: /this year/, nextYear: /next year/,
          seasons: [/spring/, /summer/, /autumn|(^|\s)fall(\s|$)/, /winter/] },
    el: { count: /ποσες|ποσα/, next1: /επομενη προθεσμια|επομενο ραντεβου|τι ακολουθει/, weekend: /σαββατοκυριακο/,
          weekAfter: /μεθεπομενη εβδομαδα/, nextWeek: /επομενη εβδομαδα|αλλη εβδομαδα/, nextDays: /επομενες (\S+) (μερες|ημερες)/,
          until: /(μεχρι|εως) (το )?τελος/, rest: /φετος|αυτη τη χρονια|αυτο το ετος/, nextYear: /του χρονου|επομενο ετος|επομενη χρονια/,
          seasons: [/ανοιξη/, /καλοκαιρι/, /φθινοπωρο/, /χειμωνα/] },
    es: { count: /cuant[oa]s/, next1: /proximo (plazo|vencimiento)|proxima cita|lo proximo/, weekend: /fin de semana/,
          weekAfter: /semana despues de la proxima/, nextWeek: /proxima semana|semana que viene/, nextDays: /proximos (\S+) dias/,
          until: /hasta (el )?(final|finales|fin)/, rest: /este ano/, nextYear: /proximo ano|ano que viene/,
          seasons: [/primavera/, /verano/, /otono/, /invierno/] },
    fr: { count: /combien/, next1: /prochaine echeance|prochain rendez-vous/, weekend: /week-end|weekend/,
          weekAfter: /semaine d.apres la prochaine/, nextWeek: /semaine prochaine/, nextDays: /(\S+) prochains jours/,
          until: /jusqu.(a )?(la )?fin/, rest: /cette annee/, nextYear: /annee prochaine/,
          seasons: [/printemps/, /^ete(\s|$)|(^|\s)(en|l|d|cet|chaque|quel|bel|prochain|plein|dernier)[ ']?ete(\s|$)/, /automne/, /hiver/] },
    it: { count: /quant[ie]/, next1: /prossima scadenza|prossimo appuntamento/, weekend: /fine settimana|weekend/,
          weekAfter: /settimana dopo la prossima/, nextWeek: /prossima settimana|settimana prossima/, nextDays: /prossimi (\S+) giorni/,
          until: /fino (a|alla) fine/, rest: /quest.anno/, nextYear: /prossimo anno|anno prossimo/,
          seasons: [/primavera/, /estate/, /autunno/, /inverno/] },
    nl: { count: /hoeveel/, next1: /volgende (deadline|afspraak)/, weekend: /weekend/,
          weekAfter: /week na volgende week/, nextWeek: /volgende week/, nextDays: /(komende|volgende) (\S+) dagen/,
          until: /tot (het )?eind/, rest: /dit jaar/, nextYear: /volgend jaar/,
          seasons: [/lente|voorjaar/, /zomer/, /herfst|najaar/, /winter/] },
    pl: { count: /(^|\s)ile (?=(.* )?(mam|mamy|mialem|mialam|termin\S*|wizyt\S*|rachunk\S*|umow\S*|rzecz\S*|spraw\S*|zadan\S*|urodzin\S*|wydarzen\S*|przypomnien\S*|wpis\S*|spotkan\S*)(\s|$))/, next1: /(nastepny|najblizszy) termin/, weekend: /weekend/,
          weekAfter: /tydzien po nastepnym/, nextWeek: /(przysz[lł]\S*|nastepn\S*) (tydzien|tygodni\S*)/, nextDays: /(najblizsze|nastepne) (\S+) dni/,
          until: /do konca/, rest: /w tym roku/, nextYear: /przysz[lł]\S* (roku|rok)/,
          seasons: [/wiosn/, /(^|\s)(lato|latem|lecie)(\s|$)/, /jesien/, /(^|\s)zim\S*/] },
    pt: { count: /quant[oa]s (?=(.* )?(prazos?|compromissos?|consultas?|encontros?|contas?|faturas?|contratos?|tarefas?|aniversarios?|eventos?|lembretes?|entradas?|coisas)(\s|$)(?!.* (deve|devo|preciso|posso)))/, next1: /proximo (prazo|compromisso)|proxima consulta/, weekend: /fim de semana/,
          weekAfter: /semana a seguir a proxima|semana depois da proxima/, nextWeek: /proxima semana|semana que vem/, nextDays: /proximos (\S+) dias/,
          until: /ate (ao |o )?(fim|final)/, rest: /este ano/, nextYear: /proximo ano|ano que vem/,
          seasons: [/primavera/, /verao/, /outono/, /inverno/] },
    tr: { count: /(^|\s)kac (?=(.* )?(randevu\S*|termin\S*|sure\S*|fatura\S*|sozlesme\S*|gorev\S*|is\S{0,3}|dogum gun\S*|etkinlik\S*|hatirlatma\S*|kayit\S*|kayd\S*|sey\S*)(\s|$))/, next1: /s[iı]radaki|bir sonraki/, weekend: /hafta sonu/,
          weekAfter: /sonraki haftadan sonra/, nextWeek: /gelecek hafta|haftaya|onumuzdeki hafta/, nextDays: /onumuzdeki (\S+) gun/,
          until: /sonuna kadar/, rest: /bu y[iı]l/, nextYear: /gelecek y[iı]l|seneye|onumuzdeki y[iı]l/,
          seasons: [/ilkbahar|(^|\s)bahar/, /(^|\s)yaz(in|da)?(\s|$)/, /sonbahar/, /(^|\s)k[iı]s(in|ta)?(\s|$)/] }
  };
  var LBL = {
    de: { dayAfter: "Übermorgen", nextDays: "Die nächsten {n} Tage", nextWeek: "Nächste Woche", weekAfter: "Übernächste Woche", inWeeks: "In {n} Wochen",
          weekend: "Wochenende", until: "Bis Ende {m}", rest: "Rest von {y}", seasons: ["Frühling", "Sommer", "Herbst", "Winter"], next7: "Die nächsten 7 Tage",
          next: "Deine nächste Frist:", one: "1 Frist", many: "{n} Fristen", none: "keine Frist", nothing: "nichts eingetragen", noneLate: "Nichts überfällig." },
    en: { dayAfter: "The day after tomorrow", nextDays: "The next {n} days", nextWeek: "Next week", weekAfter: "The week after next", inWeeks: "In {n} weeks",
          weekend: "Weekend", until: "Until the end of {m}", rest: "Rest of {y}", seasons: ["Spring", "Summer", "Autumn", "Winter"], next7: "The next 7 days",
          next: "Your next deadline:", one: "1 deadline", many: "{n} deadlines", none: "no deadlines", nothing: "nothing scheduled", noneLate: "Nothing overdue." },
    el: { dayAfter: "Μεθαύριο", nextDays: "Τις επόμενες {n} μέρες", nextWeek: "Την επόμενη εβδομάδα", weekAfter: "Τη μεθεπόμενη εβδομάδα", inWeeks: "Σε {n} εβδομάδες",
          weekend: "Σαββατοκύριακο", until: "Μέχρι τέλος {m}", rest: "Υπόλοιπο του {y}", seasons: ["Άνοιξη", "Καλοκαίρι", "Φθινόπωρο", "Χειμώνας"], next7: "Τις επόμενες 7 μέρες",
          next: "Η επόμενη προθεσμία σου:", one: "1 προθεσμία", many: "{n} προθεσμίες", none: "καμία προθεσμία", nothing: "τίποτα προγραμματισμένο", noneLate: "Τίποτα εκπρόθεσμο." },
    es: { dayAfter: "Pasado mañana", nextDays: "Los próximos {n} días", nextWeek: "La próxima semana", weekAfter: "La semana siguiente a la próxima", inWeeks: "En {n} semanas",
          weekend: "Fin de semana", until: "Hasta finales de {m}", rest: "Resto de {y}", seasons: ["Primavera", "Verano", "Otoño", "Invierno"], next7: "Los próximos 7 días",
          next: "Tu próximo plazo:", one: "1 plazo", many: "{n} plazos", none: "ningún plazo", nothing: "nada previsto", noneLate: "Nada vencido." },
    fr: { dayAfter: "Après-demain", nextDays: "Les {n} prochains jours", nextWeek: "La semaine prochaine", weekAfter: "La semaine d'après", inWeeks: "Dans {n} semaines",
          weekend: "Week-end", until: "Jusqu'à fin {m}", rest: "Reste de {y}", seasons: ["Printemps", "Été", "Automne", "Hiver"], next7: "Les 7 prochains jours",
          next: "Votre prochaine échéance :", one: "1 échéance", many: "{n} échéances", none: "aucune échéance", nothing: "rien de prévu", noneLate: "Rien en retard." },
    it: { dayAfter: "Dopodomani", nextDays: "I prossimi {n} giorni", nextWeek: "La prossima settimana", weekAfter: "La settimana dopo la prossima", inWeeks: "Tra {n} settimane",
          weekend: "Fine settimana", until: "Fino a fine {m}", rest: "Resto del {y}", seasons: ["Primavera", "Estate", "Autunno", "Inverno"], next7: "I prossimi 7 giorni",
          next: "La tua prossima scadenza:", one: "1 scadenza", many: "{n} scadenze", none: "nessuna scadenza", nothing: "niente in programma", noneLate: "Niente di scaduto." },
    nl: { dayAfter: "Overmorgen", nextDays: "De komende {n} dagen", nextWeek: "Volgende week", weekAfter: "De week na volgende week", inWeeks: "Over {n} weken",
          weekend: "Weekend", until: "Tot eind {m}", rest: "Rest van {y}", seasons: ["Lente", "Zomer", "Herfst", "Winter"], next7: "De komende 7 dagen",
          next: "Je volgende deadline:", one: "1 deadline", many: "{n} deadlines", none: "geen deadlines", nothing: "niets gepland", noneLate: "Niets te laat." },
    pl: { dayAfter: "Pojutrze", nextDays: "Najbliższe {n} dni", nextWeek: "W przyszłym tygodniu", weekAfter: "Tydzień po następnym", inWeeks: "Za {n} tygodnie",
          weekend: "Weekend", until: "Do końca {m}", rest: "Reszta roku {y}", seasons: ["Wiosna", "Lato", "Jesień", "Zima"], next7: "Najbliższe 7 dni",
          next: "Twój następny termin:", one: "1 termin", few: "{n} terminy", many: "{n} terminów", none: "brak terminów", nothing: "nic zaplanowanego", noneLate: "Nic po terminie." },
    pt: { dayAfter: "Depois de amanhã", nextDays: "Os próximos {n} dias", nextWeek: "A próxima semana", weekAfter: "A semana a seguir à próxima", inWeeks: "Daqui a {n} semanas",
          weekend: "Fim de semana", until: "Até ao fim de {m}", rest: "Resto de {y}", seasons: ["Primavera", "Verão", "Outono", "Inverno"], next7: "Os próximos 7 dias",
          next: "O seu próximo prazo:", one: "1 prazo", many: "{n} prazos", none: "nenhum prazo", nothing: "nada agendado", noneLate: "Nada em atraso." },
    tr: { dayAfter: "Öbür gün", nextDays: "Önümüzdeki {n} gün", nextWeek: "Gelecek hafta", weekAfter: "Gelecek haftadan sonraki hafta", inWeeks: "{n} hafta sonra",
          weekend: "Hafta sonu", until: "{m} sonuna kadar", rest: "{y} yılının geri kalanı", seasons: ["İlkbahar", "Yaz", "Sonbahar", "Kış"], next7: "Önümüzdeki 7 gün",
          next: "Sıradaki tarihin:", one: "1 tarih", many: "{n} tarih", none: "hiç tarih yok", nothing: "planlanmış bir şey yok", noneLate: "Gecikmiş bir şey yok." }
  };
  function lbl() { return LBL[LANG] || LBL.en; }
  function colon() { return LANG === "fr" ? " :" : ":"; }
  function cap(x) { return x.charAt(0).toUpperCase() + x.slice(1); }
  function nowYear() { return new Date().getFullYear(); }
  // "20. Dezember" (mit Jahr, wenn nicht dieses Jahr - außer noYear: das Jahr steht schon in der Überschrift)
  function dayText(d, weekday, noYear) {
    var o = { day: "numeric", month: "long" };
    if (weekday) o.weekday = "long";
    if (!noYear && d.getFullYear() !== nowYear()) o.year = "numeric";
    return new Intl.DateTimeFormat(LOCALE || LANG, o).format(d);
  }
  // "21.–27. Dezember" - Zeitspanne in der Schreibweise der Sprache; Jahr nur, wenn sie über den Jahreswechsel geht
  function spanText(a, b) {
    var o = { day: "numeric", month: "long" };
    if (a.getFullYear() !== b.getFullYear()) o.year = "numeric";
    var f = new Intl.DateTimeFormat(LOCALE || LANG, o);
    try { return f.formatRange(a, b); } catch (e) { return f.format(a) + " – " + f.format(b); }
  }
  // Monatsname: Überschrift im Nominativ, "bis Ende …" im Genitiv (Griechisch, Polnisch: aus "31 stycznia")
  function monthName(y, m, genitive) {
    if (LANG === "el" && !genitive) return EL_MONTHS[m - 1];
    if (genitive && (LANG === "el" || LANG === "pl")) return new Intl.DateTimeFormat(LOCALE || LANG, { day: "numeric", month: "long" }).format(new Date(y, m, 0)).replace(/^\d+\.?\s*/, "");
    return new Intl.DateTimeFormat(LOCALE || LANG, { month: "long" }).format(new Date(y, m - 1, 15));
  }
  function countText(n) {
    var X = lbl();
    if (!n) return X.none;
    if (n === 1) return X.one;
    if (X.few && n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)) return fill(X.few, { n: n });
    return fill(X.many, { n: n });
  }
  // Alle Termine von from bis to - mit Wiederholungen und Zeiträumen (occurrences aus "Jahr im Blick", app.js);
  // jede Frist einmal, am ersten Termin im Zeitraum
  function listFor(from, to) {
    var map = typeof occurrences === "function" ? occurrences(from, to) : {}, seen = {}, list = [];
    Object.keys(map).sort().forEach(function (iso) {
      map[iso].forEach(function (it) { if (!seen[it.id]) { seen[it.id] = 1; list.push({ it: it, iso: iso }); } });
    });
    return list;
  }
  // Antwort für einen Zeitraum: "Nächste Woche, 21.–27. Dezember: Zahnarzt am 22. Dezember um 10 Uhr."
  // single = ein einzelner Tag (dann ohne Datum je Frist), count = nur die Zahl ("Januar 2027: 2 Fristen.")
  function rangeReply(head, from, to, single, count) {
    var list = listFor(from, to), X = lbl(), S = say(), M = MONTH[LANG] || MONTH.en;
    var oneYear = from.getFullYear() === to.getFullYear() && to.getFullYear() !== nowYear(); // Jahr steht in der Überschrift
    if (count) return head + colon() + " " + countText(list.length) + ".";
    if (!list.length) return head + colon() + " " + X.nothing + ".";
    var shown = shownOf(list.length);
    var parts = list.slice(0, shown).map(function (x) {
      var it = x.it, title = spokenTitleClean(it), first = x.iso === it.due, at = it.time && first ? " " + atText(it.time) : "";
      if (single) return title + (it.end && !first ? " " + S.running : at);
      return title + " " + fill(M.on, { d: dayText(fromISO(x.iso), false, oneYear) }) + at;
    });
    if (list.length > shown) parts.push(moreText(list.length - shown));
    var body = listText(parts);
    return head + colon() + " " + body + (/[.!?]$/.test(body) ? "" : ".");
  }
  function monthAnswer(ym, count) {
    var from = new Date(ym.y, ym.m - 1, 1), to = new Date(ym.y, ym.m, 0), t0 = today();
    if (from < t0) from = t0; // laufender Monat: ab heute
    return rangeReply(cap(monthName(ym.y, ym.m)) + (ym.y !== nowYear() ? " " + ym.y : ""), from, to, false, count);
  }
  function monday(d) { return addDays(d, -((d.getDay() + 6) % 7)); }
  // Die nächste Frist (nicht überfällig)
  function nextOneText() {
    var it = sortedItems().filter(function (x) { return status(x).days >= 0; })[0], X = lbl(), M = MONTH[LANG] || MONTH.en;
    if (!it) return t("today.good") + " " + t("today.goodText");
    var s2 = status(it), d = fromISO(it.due);
    var rel = s2.days <= 60 ? ", " + whenSpoken(it) : "";
    window.livoHit = { it: it, t: X.next + " " + spokenTitleClean(it) }; // "Und danach?", "Wie lange noch bis dahin?" (termin.js)
    return X.next + " " + spokenTitleClean(it) + " " + fill(M.on, { d: dayText(d) }) + (it.time ? " " + atText(it.time) : "") + rel + ".";
  }
  // "in 3 Tagen / Wochen / Monaten / Jahren" - wie die Spracheingabe es liest (LEX in voice.js)
  function inAmount(text) {
    if (typeof LEX === "undefined" || !LEX[LANG] || typeof prepare !== "function") return null;
    var L = LEX[LANG], counts = L.counts || L.nums, U = L.units;
    var low = " " + lowerOf(prepare(String(text), L), L) + " ";
    var NUM = "(\\d{1,3}|" + altKeys(counts) + ")", UNIT = "(" + alt([].concat(U.day, U.week, U.month, U.year)) + ")";
    var re = L.inAfter ? " " + NUM + " " + UNIT + (L.suffix || "") + " (?:" + L.inAfter + ")(?= )"
      : " " + L.inWord + " " + (L.inNoNum ? "(?:" + NUM + " )?" : NUM + " ") + UNIT + "(?= )";
    var m = low.match(new RegExp(re));
    if (!m) return null;
    var n = m[1] == null ? 1 : /\d/.test(m[1]) ? +m[1] : counts[m[1]];
    var u = U.day.indexOf(m[2]) >= 0 ? "d" : U.week.indexOf(m[2]) >= 0 ? "w" : U.month.indexOf(m[2]) >= 0 ? "m" : "y";
    return n >= 1 ? { n: n, u: u } : null;
  }
  // Zahl in "die nächsten 14 Tage" (Ziffern oder Zahlwort der Sprache)
  function numberOf(word) {
    if (/^\d+$/.test(word)) return +word;
    var L = typeof LEX !== "undefined" && LEX[LANG], c = L && (L.counts || L.nums);
    return c && c[typeof lowerOf === "function" ? lowerOf(word, L) : word] || 0;
  }
  function answerText(range) {
    var S = say(), R = RANGE[LANG] || RANGE.en;
    var toSunday = (7 - new Date().getDay()) % 7;
    var list = sortedItems().filter(function (it) {
      var s = status(it), d = s.days;
      if (range === "late") return d < 0 && !s.running;
      if (range === "today") return d === 0 || s.running;
      if (range === "tomorrow") return d === 1;
      if (range === "week") return (d >= 0 && d <= toSunday) || s.running;
      return d <= 7;
    });
    if (!list.length) return range ? R[range] + " " + R.nothing + ". " + t("today.good") : t("today.good") + " " + t("today.goodText");
    var shown = shownOf(list.length);
    var parts = list.slice(0, shown).map(function (it) {
      var s = status(it), title = spokenTitleClean(it);
      if (range === "today") return title + (s.running ? " " + S.running : it.time ? " " + atText(it.time) : "");
      if (range === "tomorrow") return title + (it.time ? " " + atText(it.time) : "");
      return title + " " + whenSpoken(it);
    });
    if (list.length > shown) parts.push(moreText(list.length - shown));
    var body = listText(parts);
    return (range ? R[range] : S.intro) + " " + body + (/[.!?]$/.test(body) ? "" : ".");
  }
  // Freie Zeit an einem Tag: "Habe ich am Samstag um 18 Uhr eine Stunde frei?", "Wann habe ich am 19. Dezember Zeit?"
  // Gerechnet wie in "Jahr im Blick" (freeSlots in app.js): zwischen 08:00 und 20:00, Termine mit Uhrzeit belegen ihre
  // Zeit (ohne Endzeit eine Stunde), ganztägige Fristen belegen nichts.
  // q = Frage nach freier Zeit, not = Ausnahme ("wie viel Zeit bis …"); Dauer: h/m = Wort für Stunde/Minute,
  // half/oneHalf = halbe/anderthalb Stunden, one/nums = Zahlwörter, tp = Wort vor einer Uhrzeit ("um 18 Uhr" ist keine
  // Dauer), forw = "für" (Dauer ohne Zahl: "przez godzinę"). Ohne Dauer: eine Stunde.
  var FREE = {
    de: { q: /(^|\s)(frei|freie|freien|freier|freies|verfugbar|zeit)(\s|$)/, not: /wie ?viel zeit/,
          h: /^stunden?$/, m: /^minuten?$/, half: /halbe stunde/, oneHalf: /(anderthalb|eineinhalb) stunden?/,
          one: "ein eine einen einer", nums: "zwei:2 drei:3 vier:4", tp: "um gegen ab", forw: "fur",
          span: "von {a} bis {b} Uhr", yes: "Ja, {day} {span} hast du frei.", no: "Nein, {day} hast du schon {what}.",
          then: "Frei bist du an dem Tag {slots}.", all: "{day} hast du den ganzen Tag frei.", free: "{day} bist du frei {slots}.",
          full: "{day} ist {span} nichts mehr frei.", noFit: "Sonst ist an dem Tag {span} nichts frei." },
    en: { q: /(^|\s)(free|available)(\s|$)|free time|free slot|(have|got) time|am i busy|availability/, not: /how much time/,
          h: /^hours?$/, m: /^(minutes?|mins?)$/, half: /half an hour|half hour/, oneHalf: /an hour and a half|one and a half hours?/,
          one: "a an one", nums: "two:2 three:3 four:4", tp: "at around", forw: "for",
          span: "from {a} to {b}", yes: "Yes, {day} you're free {span}.", no: "No, {day} you already have {what}.",
          then: "That day you're free {slots}.", all: "{day} you're free all day.", free: "{day} you're free {slots}.",
          full: "{day} nothing is free {span}.", noFit: "Otherwise nothing is free that day {span}." },
    el: { q: /ελευθερ|διαθεσιμ|(^|\s)κενο(\s|$)|εχω χρονο/, not: /ποσο χρονο/,
          h: /^ωρ(α|ες|ας)$/, m: /^λεπτ(α|ο)$/, half: /μιση ωρα/, oneHalf: /μιαμιση ωρα/,
          one: "μια μιας ενα", nums: "δυο:2 τρεις:3 τεσσερις:4", tp: "στις στη", forw: "για",
          span: "από {a} έως {b}", yes: "Ναι, {day} έχεις ελεύθερο χρόνο {span}.", no: "Όχι, {day} έχεις ήδη {what}.",
          then: "Εκείνη τη μέρα έχεις ελεύθερο χρόνο {slots}.", all: "{day} έχεις όλη τη μέρα ελεύθερη.", free: "{day} έχεις ελεύθερο χρόνο {slots}.",
          full: "{day} δεν έχεις ελεύθερο χρόνο {span}.", noFit: "Εκείνη τη μέρα δεν έχεις άλλο ελεύθερο χρόνο {span}." },
    es: { q: /(^|\s)libres?(\s|$)|disponible|hueco|tengo tiempo/, not: /cuanto tiempo/,
          h: /^horas?$/, m: /^minutos?$/, half: /media hora/, oneHalf: /hora y media/,
          one: "una un", nums: "dos:2 tres:3 cuatro:4", tp: "las la a", forw: "durante por",
          span: "de {a} a {b}", yes: "Sí, {day} tienes tiempo libre {span}.", no: "No, {day} ya tienes {what}.",
          then: "Ese día tienes tiempo libre {slots}.", all: "{day} tienes todo el día libre.", free: "{day} tienes tiempo libre {slots}.",
          full: "{day} no tienes tiempo libre {span}.", noFit: "Ese día no tienes más tiempo libre {span}." },
    fr: { q: /(^|\s)libres?(\s|$)|disponible|creneau|du temps/, not: /combien de temps/,
          h: /^heures?$/, m: /^minutes?$/, half: /demi-heure|demi heure/, oneHalf: /heure et demie/,
          one: "une un", nums: "deux:2 trois:3 quatre:4", tp: "a vers", forw: "pendant pour",
          span: "de {a} à {b}", yes: "Oui, {day} vous êtes libre {span}.", no: "Non, {day} vous avez déjà {what}.",
          then: "Ce jour-là, vous êtes libre {slots}.", all: "{day} vous êtes libre toute la journée.", free: "{day} vous êtes libre {slots}.",
          full: "{day} vous n'avez plus de temps libre {span}.", noFit: "Ce jour-là, vous n'avez pas d'autre temps libre {span}." },
    it: { q: /(^|\s)liber[oaie](\s|$)|disponibil|ho tempo/, not: /quanto tempo/,
          h: /^or[ae]$/, m: /^minut[io]$/, half: /mezz.?ora/, oneHalf: /ora e mezz[ao]/,
          one: "un una uno", nums: "due:2 tre:3 quattro:4", tp: "alle all ore verso", forw: "per",
          span: "dalle {a} alle {b}", yes: "Sì, {day} hai tempo libero {span}.", no: "No, {day} hai già {what}.",
          then: "Quel giorno hai tempo libero {slots}.", all: "{day} hai tutta la giornata libera.", free: "{day} hai tempo libero {slots}.",
          full: "{day} non hai tempo libero {span}.", noFit: "Quel giorno non hai altro tempo libero {span}." },
    nl: { q: /(^|\s)vrije?(\s|$)|beschikbaar|(^|\s)heb ik (\S+ ){0,6}tijd(\s|$)/, not: /hoeveel tijd/,
          h: /^uur$/, m: /^minuten?$/, half: /half uur|halfuur/, oneHalf: /anderhalf uur/,
          one: "een", nums: "twee:2 drie:3 vier:4", tp: "om rond tegen", forw: "voor",
          span: "van {a} tot {b}", yes: "Ja, {day} ben je vrij {span}.", no: "Nee, {day} heb je al {what}.",
          then: "Die dag ben je vrij {slots}.", all: "{day} ben je de hele dag vrij.", free: "{day} ben je vrij {slots}.",
          full: "{day} ben je {span} niet meer vrij.", noFit: "Verder ben je die dag {span} niet vrij." },
    pl: { q: /(^|\s)woln\S*|dostepn|mam czas/, not: /ile czasu/,
          h: /^godzin\S*$/, m: /^minut\S*$/, half: /pol godziny/, oneHalf: /poltorej godziny/,
          one: "jedna jeden jedno", nums: "dwie:2 dwa:2 trzy:3 cztery:4", tp: "o okolo", forw: "przez na",
          span: "od {a} do {b}", yes: "Tak, {day} masz wolny czas {span}.", no: "Nie, {day} masz już {what}.",
          then: "Tego dnia masz wolny czas {slots}.", all: "{day} masz cały dzień wolny.", free: "{day} masz wolny czas {slots}.",
          full: "{day} nie masz wolnego czasu {span}.", noFit: "Tego dnia nie masz innego wolnego czasu {span}." },
    pt: { q: /(^|\s)livres?(\s|$)|disponivel|tenho tempo/, not: /quanto tempo/,
          h: /^horas?$/, m: /^minutos?$/, half: /meia hora/, oneHalf: /hora e meia/,
          one: "uma um", nums: "duas:2 dois:2 tres:3 quatro:4", tp: "as a", forw: "durante por",
          span: "das {a} às {b}", yes: "Sim, {day} está livre {span}.", no: "Não, {day} já tem {what}.",
          then: "Nesse dia está livre {slots}.", all: "{day} está livre o dia todo.", free: "{day} está livre {slots}.",
          full: "{day} não tem tempo livre {span}.", noFit: "Nesse dia não tem mais tempo livre {span}." },
    tr: { q: /(^|\s)bos(um|sun|muyum|musun|luk)?(\s|$)|musait|bos vakt|bos zaman|vaktim/, not: /ne kadar (vakit|zaman)/,
          h: /^saat\S*$/, m: /^dakika\S*$/, half: /yar[iı]m saat/, oneHalf: /bir bucuk saat/,
          one: "bir", nums: "iki:2 uc:3 dort:4", tp: "saat", forw: "boyunca",
          span: "saat {a} ile {b} arası", yes: "Evet, {day} {span} boşsun.", no: "Hayır, {day} zaten {what} var.",
          then: "O gün {slots} boşsun.", all: "{day} bütün gün boşsun.", free: "{day} {slots} boşsun.",
          full: "{day} {span} boş vaktin yok.", noFit: "O gün {span} başka boş vaktin yok." }
  };
  // Uhrzeit für "von … bis …": Deutsch/Italienisch "18" bzw. "18:30", Englisch "6 p.m.", Französisch "18 h",
  // Griechisch/Spanisch wie gesprochen ("τις έξι το απόγευμα", "las 6 de la tarde"), sonst "18:00"
  function clockText(hm) {
    var h = +hm.slice(0, 2), m = hm.slice(3, 5);
    if (LANG === "el") return atText(hm).replace(/^στ(ις|η) /, "τ$1 ");
    if (LANG === "es") return atText(hm).replace(/^a /, "");
    if (LANG === "en") return (h % 12 || 12) + (m === "00" ? "" : ":" + m) + " " + (h < 12 ? "a.m." : "p.m.");
    if (LANG === "de" || LANG === "it") return h + (m === "00" ? "" : ":" + m);
    if (LANG === "fr") return h + " h" + (m === "00" ? "" : " " + m);
    return hm;
  }
  function spanOf(a, b) { return fill((FREE[LANG] || FREE.en).span, { a: clockText(a), b: clockText(b) }); }
  // Dauer in Minuten ("eine Stunde", "2 Stunden", "30 Minuten", "halbe Stunde"), 0 = keine genannt
  function durationOf(s) {
    var F = FREE[LANG] || FREE.en, nums = {};
    if (F.oneHalf.test(s)) return 90;
    if (F.half.test(s)) return 30;
    F.one.split(" ").forEach(function (w) { nums[w] = 1; });
    F.nums.split(" ").forEach(function (p) { var kv = p.split(":"); nums[kv[0]] = +kv[1]; });
    var w = s.split(/[\s']+/), tp = F.tp.split(" "), forw = F.forw.split(" ");
    for (var i = 0; i < w.length; i++) {
      var isH = F.h.test(w[i]), isM = !isH && F.m.test(w[i]);
      if (!isH && !isM) continue;
      var p = w[i - 1] || "", digits = /^\d{1,3}$/.test(p), n = digits ? +p : nums[p] || 0;
      if (digits && tp.indexOf(w[i - 2] || "") >= 0) continue; // "um 18 Uhr", "om 18 uur": eine Uhrzeit, keine Dauer
      if (!n && forw.indexOf(p) >= 0) n = 1;                   // "przez godzinę" = eine Stunde
      if (n) return isH ? n * 60 : n;
    }
    return 0;
  }
  // englisch "… to 7 p.m." + Satzpunkt: kein doppelter Punkt
  function freeAnswer(text, s) { return freeText(text, s).replace(/\.\.(\s|$)/g, ".$1"); }
  function freeText(text, s) {
    var F = FREE[LANG] || FREE.en, A = ASK[LANG] || ASK.en, M = MONTH[LANG] || MONTH.en, S = say(), t0 = today();
    var ex = null;
    try { ex = typeof extract === "function" ? extract(String(text)) : null; } catch (e) {}
    var d = ex && ex.date && isFinite(ex.date) ? ex.date : null;
    if (d && ex.noYear && d < t0) { d = new Date(d); d.setFullYear(d.getFullYear() + 1); }
    if (!d) d = A.tomorrow.test(s) ? addDays(t0, 1) : t0;
    var diff = Math.round((d - t0) / 86400000);
    var day = diff === 0 ? S.today : diff === 1 ? S.tomorrow : fill(M.on, { d: dayText(d) });
    var iso = toISO(d), list = (typeof occurrences === "function" ? occurrences(d, d)[iso] : null) || [];
    var timed = list.filter(function (it) { return it.time; });
    var dur = durationOf(s), time = ex && /^\d{2}:\d{2}$/.test(ex.time || "") ? ex.time : null, END = 24 * 60 - 1;
    // freie Zeiten des Tages, in die die gefragte Dauer passt (ohne Dauer: alle ab 15 Minuten, wie im Kalender)
    var slots = freeSlots(list).filter(function (f) { return minutes(f[1]) - minutes(f[0]) >= (dur || 15); });
    function slotsText() { return listText(slots.map(function (f) { return spanOf(f[0], f[1]); })); }
    var whole = spanOf(DAY_FROM, DAY_TO);
    if (time) {
      var a = minutes(time), b = Math.min(a + (dur || 60), END);
      var clash = timed.filter(function (it) {
        var x = minutes(it.time), y = it.timeEnd ? minutes(it.timeEnd) : x + 60;
        return x < b && Math.max(y, x + 1) > a;
      });
      if (!clash.length) return fill(F.yes, { day: day, span: spanOf(time, hhmm(b)) });
      var what = listText(clash.map(function (it) {
        return spokenTitleClean(it) + " " + spanOf(it.time, it.timeEnd || hhmm(Math.min(minutes(it.time) + 60, END)));
      }));
      return fill(F.no, { day: day, what: what }) + " " + (slots.length ? fill(F.then, { slots: slotsText() }) : fill(F.noFit, { span: whole }));
    }
    if (!timed.length) return cap(fill(F.all, { day: day }));
    return cap(slots.length ? fill(F.free, { day: day, slots: slotsText() }) : fill(F.full, { day: day, span: whole }));
  }

  // Ist text eine Frage nach Fristen? Dann Antwort sprechen und zurückgeben, sonst null (= neue Frist anlegen).
  // force: Knopf "Frag Livo" - immer als Frage beantworten
  // Vereinfachter Text zum Vergleichen: klein, ohne Akzente und Satzzeichen
  function simple(text) { return plain(String(text).replace(/[’`´]/g, "'")).replace(/[.,!¡¿?;:"„“”«»()]/g, " ").replace(/\s+/g, " ").trim(); }
  // Wetterfragen (weather.js) brauchen das Internet: sofort "Ich schaue nach …", die Antwort kommt nach. Kommt inzwischen eine
  // neue Frage oder ist das Fenster zu, verfällt sie. spoken = gesprochen gefragt (dann hört Livo nach einer Rückfrage zu).
  var askNo = 0, mitAn = false; // mitAn: hinter einer Wissensantwort darf ein Angebot stehen (mitdenkt.js)
  function mitPlus() { return mitAn && kind === "katalog" && !window.livoGuess ? livoMit.zusatz(window.livoOffer) : ""; }
  // Rückfragen (seit 21.12.2026): "Was habe ich morgen?" -> "Und am Sonntag?", "Wird es morgen regnen?" -> "Und in Athen?",
  // "Habe ich am Samstag um 18 Uhr frei?" -> "Und um 20 Uhr?". Eine kurze Rückfrage (höchstens 4 Wörter nach "und") mit Tag,
  // Uhrzeit oder Ort ersetzt genau diesen Teil der letzten Frage, alles andere bleibt. Ohne Tag, Uhrzeit oder Ort
  // ("Und der Zahnarzt?") gilt sie für sich. Die letzte Frage gilt 10 Minuten.
  var FOLLOW = {
    de: /^(und|und was ist mit|was ist mit|und wie ist es mit|wie ist es mit|und wie sieht es aus mit)\s+/, en: /^(and|and what about|what about|how about|and how about)\s+/,
    el: /^(και|και για|τι γινεται με)\s+/, es: /^(y|y que tal|que tal|y para)\s+/, fr: /^(et|et pour|et qu.en est.il de)\s+/, it: /^(e|e per|e invece|e per quanto riguarda)\s+/,
    nl: /^(en|en hoe zit het met|hoe zit het met|en wat dacht je van)\s+/, pl: /^(a|i|a co z|a jak)\s+/, pt: /^(e|e quanto a|e para)\s+/, tr: /^(ya|peki|peki ya|ve)\s+/
  };
  var lastAsk = null; // { text, at, w: Antwort kam von Reise, Tag oder Wetter (dann zählen auch deren Orte) }
  function wordsOf(t) { return String(t).split(/\s+/).filter(Boolean); }
  function bareWord(w) { return plain(w).replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu, ""); }
  function slotsOf(t) { var x = null; try { x = typeof extract === "function" ? extract(String(t)) : null; } catch (e) { x = null; } return { d: !!(x && x.date), h: !!(x && x.time) }; }
  // Stücke der Frage, die Tag (d) oder Uhrzeit (h) sind - das, was der Datumsleser (voice.js) herausschneidet.
  // Füllwörter, die er nebenbei weglässt ("Wird es morgen regnen" -> "Es regnen"), sind weder noch und bleiben.
  function timeChunks(q) {
    var x = null;
    try { x = typeof extract === "function" ? extract(String(q)) : null; } catch (e) { x = null; }
    if (!x || (!x.date && !x.time)) return [];
    var P = wordsOf(q), R = wordsOf(x.rest || "").map(bareWord), runs = [], cur = null, j = 0;
    P.forEach(function (w, i) {
      // tolerant: "Qu'est-ce" -> "Est-ce" (Wortende) und Wörter, die der Leser weiter hinten wieder bringt
      var b = bareWord(w), at = b ? R.indexOf(b, j) : -1;
      if (j < R.length && b && R[j].length >= 3 && b !== R[j] && b.slice(-R[j].length) === R[j]) at = j;
      if (at >= 0) { j = at + 1; cur = null; return; }
      if (!cur) { cur = { from: i, to: i }; runs.push(cur); } else cur.to = i;
    });
    var out = [];
    runs.forEach(function (c) {
      var ws = P.slice(c.from, c.to + 1), k = slotsOf(ws.join(" "));
      if (k.d && k.h) for (var cut = 1; cut < ws.length; cut++) { // "am Samstag um 18 Uhr": Tag und Uhrzeit trennen
        var a = slotsOf(ws.slice(0, cut).join(" ")), b = slotsOf(ws.slice(cut).join(" "));
        if (a.d !== a.h && b.d !== b.h) { out.push({ from: c.from, to: c.from + cut - 1, d: a.d, h: a.h }, { from: c.from + cut, to: c.to, d: b.d, h: b.h }); return; }
      }
      out.push({ from: c.from, to: c.to, d: k.d, h: k.h });
    });
    return out;
  }
  // Orte der letzten Frage: Uhrzeit-Orte ("in New York", datefacts.js) immer, Wetter-Orte nur nach einer Antwort von Reise/Tag/Wetter
  function placeTokens(q, withWeather) {
    var names = [];
    try { var z = window.livoDates && livoDates.zone(q, simple(q)); if (z && z.word) names.push(z.word); } catch (e) {}
    try { if (withWeather && window.livoPlaces && livoPlaces.use()) (livoPlaces.phrasesIn(q) || []).forEach(function (x) { if (x.prep) names.push(x.t); }); } catch (e) {}
    var P = wordsOf(q).map(bareWord), drop = {};
    names.forEach(function (n) {
      var nw = wordsOf(n).map(bareWord);
      for (var i = 0; i + nw.length <= P.length; i++) if (nw.every(function (w, k) { return P[i + k] === w; })) {
        for (var k = 0; k < nw.length; k++) drop[i + k] = 1;
        if (i > 0 && P[i - 1].length <= 4) drop[i - 1] = 1; // "in", "στην", "en", "à", "w", "em"
      }
    });
    return drop;
  }
  function followUp(text) {
    var F = FOLLOW[LANG] || FOLLOW.en, m = F.exec(simple(text) + " ");
    if (!m || !lastAsk || Date.now() - lastAsk.at > 600000) return null;
    var rest = wordsOf(text).slice(wordsOf(m[0]).length).join(" ").replace(/^[¿¡]+|[?¿;.!]+$/g, "").trim(), rs = simple(rest);
    if (!rs || wordsOf(rs).length > 4 || (ASK[LANG] || ASK.en).strong.test(rs)) return null;
    var k = slotsOf(rest), place = false;
    // Ort nur mit Ortswort davor ("in Athen", "στην Αθήνα") oder als bekannter Ort für die Uhrzeit - "der TÜV" ist keiner
    try { place = !k.d && !k.h && !!((window.livoDates && livoDates.zone(rest, rs)) || (window.livoPlaces && livoPlaces.use() && (livoPlaces.phrasesIn(rest) || []).some(function (x) { return x.prep; }))); } catch (e) { place = false; }
    if (!k.d && !k.h && !place) return null; // "Und der Zahnarzt?" gilt für sich
    var P = wordsOf(lastAsk.text), drop = place ? placeTokens(lastAsk.text, lastAsk.w) : {};
    timeChunks(lastAsk.text).forEach(function (c) { if ((k.d && c.d) || (k.h && c.h)) for (var i = c.from; i <= c.to; i++) drop[i] = 1; });
    var base = P.filter(function (_, i) { return !drop[i]; }).join(" ").replace(/[?¿;.!]+$/, "").trim();
    return base + " " + rest + (LANG === "el" ? ";" : "?");
  }
  // Gespräch (talk.js, seit 22.12.2026): kind = woher die Antwort kommt ("talk", "own", "weather", "help:no" …) - für "Warum?".
  // window.livoLast = { q, t, kind, at, n, offer } = die letzte Antwort in "Frag Livo"; "Warum?" und "Nochmal" (kind "keep") lassen sie stehen.
  // window.livoGo = "open": "Ja" auf "Erinnerung eintragen" (notice.js) - app.js öffnet dann das Formular wie beim Tippen auf den Knopf.
  var kind = "own";
  window.livoAnswer = function (text, force, spoken) {
    if (back) back();
    kind = "own";
    var g = force ? window.livoGuessed : null, before = window.livoLast;
    window.livoEntry = null; window.livoWrong = 0; window.livoHit = null;
    if (window.livoLern) livoLern.ask(text);
    if (window.livoKatalog && livoKatalog.now) livoKatalog.now(text);
    voiced = 0;
    // "Der mitdenkt" (mitdenkt.js): Termine im Gespräch anlegen, verschieben, absagen - oder ein Angebot unter der Wissensantwort
    window.livoKnoepfe = null; mitAn = false;
    var mit = force && askMode && window.livoMit ? livoMit.antwort(text) : null, r;
    if (mit) {
      ++askNo; kind = "item"; window.livoGuess = window.livoOffer = window.livoSource = null; window.livoGo = null;
      window.livoLast = { q: text, t: mit, kind: kind, at: Date.now(), n: askNo, offer: null, src: null, entry: null };
      if (!/…$/.test(mit)) speak(null, mit);
      return mit;
    }
    mitAn = force && askMode && !!window.livoMit;
    r = answerBest(text, force, spoken);
    var plus = r && mitPlus();
    if (plus) { r += plus; livoMit.angebot(window.livoOffer); window.livoOffer = null; }
    mitAn = false;
    // Keine Antwort bleibt stumm (28.12.2026): "Hauptstadt von Spanien" stand nur da. "Ich schaue nach …" spricht später selbst
    if (force && askMode && r && !voiced && !/…$/.test(r)) speak(null, r);
    // Für "Um wie viel Uhr?", "Was brauche ich dafür?" (termin.js): die Frist aus dieser Antwort merken, bei einem anderen Thema vergessen
    if (force && r && kind !== "keep") { if (window.livoHit && r.indexOf(livoHit.t) === 0) window.livoItem = { it: livoHit.it, at: Date.now() }; else if (kind !== "item" && !/^help:/.test(kind)) window.livoItem = null; }
    if (window.livoWrong && kind === "talk" && window.livoLern) livoLern.wrong(); // "Das war falsch": livoLast ist noch die Antwort davor
    // "Meinst du: …?" - "Ja" (oder gleich so gefragt): die erste Frage gehört zu dieser Antwort (lernen.js)
    if (g && g.q && before && before.q && window.livoLern && window.livoEntry && livoEntry.q === g.q) livoLern.yes(before.q, livoEntry);
    if (force && kind !== "keep") window.livoGuessed = window.livoGuess; // gilt für die nächste Antwort ("Ja")
    // Quelle nicht unter der Antwort zeigen (24.12.2026 auf Wunsch, wie beim Wetter) - nur wer "Warum?" fragt, bekommt sie mit Link
    var src = window.livoSource;
    if (kind !== "keep") window.livoSource = null;
    if (force && r && kind !== "keep") window.livoLast = { q: text, t: r, kind: kind, at: Date.now(), n: askNo, offer: window.livoOffer, src: src, entry: /^(katalog|wissen|about)$/.test(kind) ? window.livoEntry : null };
    if (force && r && kind === "katalog" && window.livoKontext && window.livoKatalog && window.livoEntry && livoEntry.k === "k") { var kx = livoKatalog.entry(livoEntry.i); if (kx) livoKontext.note(kx.i, kx.g, LANG); } // Thema merken (kontext.js)
    if (force && r && kind !== "keep" && !/^help:(miss|no|none)$/.test(kind)) window.livoTopic = window.livoLast;
    else if (force && r && kind !== "keep" && window.livoTopic && window.livoRueck && !livoRueck.keep(text)) window.livoTopic = null; // Thema für Rückfragen (rueckfrage.js)
    if (force && askMode && r && window.livoZaehler) try { livoZaehler.frage(kind, (WHEN[LANG] || WHEN.en).none); } catch (e) {} // anonymer Tageszähler
    return r;
  };
  function lastAnswer(my, text, k) { // späte Antwort (Wetter, Reise, Tag) als letzte Antwort merken
    var l = window.livoLast;
    if (l && l.n === my) { l.t = text; l.kind = k; }
  }
  // Weiß Livo auf die Frage so, wie sie gestellt ist, nichts, kommen die Fassungen aus vor.js an die Reihe: ohne Füllwörter,
  // mit dem Ort von eben, als zwei Fragen, in einer anderen Sprache der App. Beim Probieren spricht und meldet Livo nichts.
  // now = answerNow: späte Antwort (Wetter fand keinen Ort), dann nur die Fristen und das Wissen
  function missed(r) { return !r || /^help:(miss|none|no)$/.test(kind) || !!window.livoGuess || String(r).indexOf((WHEN[LANG] || WHEN.en).none) === 0; }
  // Türkisch zeigt "mein" nur an der Endung: "Kimliğim ne zaman bitiyor?" fragt nach der eigenen Frist
  function mineTurkish(text) { return LANG === "tr" && /^\S+(im|um|iniz|unuz) (\S+ )?ne zaman (\S+ )?(bitiyor|doluyor|bitecek|dolacak|sona eriyor)( |$)/.test(simple(text)) && (whenHits(simple(text)) || []).length > 0; }
  // "wieviele" zusammengeschrieben wie "wie viele" lesen - auch wenn die App in einer anderen Sprache steht
  function howMany(t) { return t.replace(/(^|\s)(w)ieviel(e[nr]?)?(?=\s|$)/gi, function (m, a, w, e) { return a + w + "ie viel" + (e || ""); }); }
  // "Wann starb er?" nach "Wer war Michael Jackson?": die Antwort zu dieser Person noch einmal, wenn darin Jahreszahlen stehen (seit 29.12.2026)
  var LIFE = { de: /^(und )?(wann|in welchem jahr) (starb|ist|wurde) (er|sie)( gestorben| geboren)?$/, en: /^(and )?(when|what year) (did|was) (he|she) (die|born)$/, el: /^(και )?ποτε (πεθανε|γεννηθηκε)( αυτος| αυτη)?$/,
    es: /^(y )?cuando (murio|nacio)( el| ella)?$/, fr: /^(et )?quand (est-?( )?(il|elle) (morte?|nee?)|(il|elle) est (morte?|nee?))$/, it: /^(e )?quando (e mort[oa]|mori|e nat[oa]|nacque)( lui| lei)?$/,
    nl: /^(en )?wanneer (stierf (hij|ze|zij)|(is|werd|was) (hij|ze|zij) (gestorven|overleden|geboren))$/, pl: /^(a )?kiedy (on |ona )?(zmarl|zmarla|umarl|umarla|urodzil sie|urodzila sie|sie urodzil|sie urodzila)$/,
    pt: /^(e )?quando (e que )?(ele |ela )?(morreu|nasceu)( ele| ela)?$/, tr: /^(peki )?(o )?ne zaman (oldu|dogdu)$/ };
  var PERSON = { de: /^wer (war|ist) /, en: /^who (was|is) /, el: /^ποι(ος|οσ|α) (ηταν|ειναι) /, es: /^quien (fue|es|era) /, fr: /^qui (etait|est) /, it: /^chi (era|e|fu) /, nl: /^wie (was|is) /, pl: /^kim (byl|byla|jest) /, pt: /^quem (foi|e|era) /, tr: / kim(dir|di)?$/ };
  function lifeOf(text) {
    var p = window.livoTopic, e = p && p.entry, q = simple(text).replace(/[?;.!¿¡]/g, " ").replace(/\s+/g, " ").trim();
    if (!LIFE[LANG] || !LIFE[LANG].test(q) || !e || e.k !== "k" || e.l !== LANG || Date.now() - p.at > 600000) return "";
    var x = livoKatalog.entry(e.i);
    return x && PERSON[LANG].test(simple(x.f[0]).replace(/[?;¿]/g, " ").trim() + (LANG === "tr" ? "" : " ")) && /(^|\D)1?\d{3}(\D|$)/.test(x.a) ? x.f[0] : "";
  }
  // "Wann ist Elvis gestorben?" wie "Wann starb Elvis?" - sonst sucht Livo in den eigenen Fristen
  function pastForm(text) {
    if (LANG !== "de") return text;
    var m = /^\s*(?:und )?wann (ist|sind) (?!mein|dein|unser|er |sie |du )(.+?) (gestorben|verstorben|geboren)( worden)?\s*[?.!]*\s*$/i.exec(text);
    return !m ? text : m[3].toLowerCase() === "geboren" ? "Wann wurde " + m[2] + " geboren?" : "Wann starb" + (m[1].toLowerCase() === "sind" ? "en " : " ") + m[2] + "?";
  }
  var wayN = 0; // wie oft ein Ort zu dieser Frage schon vergeblich gesucht wurde
  function answerBest(text, force, spoken, noWay, now) {
    if (!noWay) wayN = 0;
    var run = function (q) { return now && q === text ? now(q, force) : answerAll(q, force, spoken, noWay && (q === text || wayN > 2)); }; // wayN: nie im Kreis fragen
    if (!force || !askMode || !window.livoVor || hush || mineTurkish(text)) return run(text);
    var typed0 = text;
    if (window.livoAlltag) text = livoAlltag.klar(text); // "Was was kann dieser ab" (alltag.js)
    if (!(window.livoKatalog && livoKatalog.said(text))) { // steht wörtlich im Katalog: nicht umbauen ("What can I do in Tuscany?")
      text = howMany(livoVor.city(text));
      text = lifeOf(text) || pastForm(text);
    }
    if (window.livoMl) livoMl.as(typed0, text);
    var ask0 = lastAsk, r, k, i, list, two = null, found = null, said, V = window.livoVor;
    function probe(q) { hush = { t: null }; window.livoHold = 1; kind = "own"; try { return run(q); } finally { said = hush.t; hush = null; window.livoHold = 0; } }
    function done(a, q) { if (said) speak(null, a); return a; }
    var R = window.livoRueck;
    try {
      var mine = window.livoTermin && !noWay ? livoTermin.ask(text) : ""; // "Um wie viel Uhr?" nach "Wann muss ich zum Zahnarzt?"
      if (mine) { ++askNo; kind = "item"; window.livoGuess = window.livoOffer = null; speak(null, mine); return mine; }
      var cond = R && R.cond && !noWay && !/s['’ ]il (vous|te) pla/i.test(text) && !(window.livoFaden && livoFaden.fest(typed0)) ? R.cond(text) : ""; // "Und wenn sie groß sind?", "Und meine Katze?"
      if (cond) { ++askNo; kind = "katalog"; window.livoGuess = null; speak(null, cond); return cond; }
      var again = R && !noWay ? R.more(text) : null; // "Erklär mir das genauer" (rueckfrage.js)
      if (again) { ++askNo; window.livoGuess = null; if (again.none) { kind = "keep"; window.livoOffer = null; } else kind = "katalog"; speak(null, again.t); return again.t; }
      // Anschlussfrage zum Thema von eben: "Wie lange dauert das?", "Und welche Unterlagen brauche ich?" (thema.js)
      var th = window.livoFaden && !noWay ? livoFaden.antwort(text, typed0, function (q, kinds) { r = probe(q); lastAsk = ask0; return !missed(r) && kinds.test(kind) ? r : ""; }) : null;
      if (th) { ++askNo; kind = th.k; window.livoGuess = null; speak(null, th.t); return th.t; }
      // Klingt genau wie eine Frage im Katalog, ist nur anders geschrieben ("Commant …", klang.js)
      if (window.livoKlang && window.livoKatalog && !livoKatalog.said(text)) for (i = 0; i < 2; i++) {
        var sound = i ? V.tidy(text) : text; sound = sound && livoKlang.phrase(sound);
        if (sound) { r = probe(sound); if (!missed(r) && kind === "katalog") return done(r); lastAsk = ask0; }
      }
      var strong = window.livoKatalog && livoKatalog.said(text) ? "" : V.strong(text); // "Wie wird das Wetter dort?"
      if (strong) { r = probe(strong); if (!missed(r)) return done(r); lastAsk = ask0; }
      two = !(window.livoKatalog && livoKatalog.said(text)) && V.parts(text);
      if (two) {
        var sync = /^(katalog|wissen|calc|land|fact|about|own|plan)$/, a = probe(two[0]), ok = !missed(a) && sync.test(kind) && !/…$/.test(a), b = "";
        if (ok) {
          window.livoLast = { q: two[0], t: a, kind: kind, at: Date.now(), n: askNo };
          // "Welcher Berg ist der höchste in Deutschland und wie hoch ist er?": "er" meint die erste Antwort (seit 31.12.2026, vorher kam der Mount Everest dazu)
          var pron = { de: /(^| )(er|sie|es|ihn|ihm|ihr)$/, en: /(^| )(he|she|it)$/ }[LANG], th2 = null;
          if (pron && pron.test(simple(two[1]).replace(/[?.! ]+$/, "")) && window.livoFaden) {
            var top0 = window.livoTopic; window.livoTopic = window.livoLast;
            try { th2 = livoFaden.antwort(two[1], two[1], function (q, kinds) { var x = probe(q); return !missed(x) && kinds.test(kind) ? x : ""; }); } catch (e) { th2 = null; }
            window.livoTopic = top0;
          }
          if (th2 && th2.t) { var nums = th2.t.match(/\d[\d.,]*\d|\d/g) || []; b = nums.length && nums.every(function (x) { return a.indexOf(x) >= 0; }) ? "" : th2.t; ok = true; }
          else ok = V.second(two[0], two[1]).some(function (q) { b = probe(q); if (missed(b) && window.livoKatalog && livoKatalog.close) { var c = livoKatalog.close(q); if (c) { b = c; kind = "katalog"; window.livoGuess = null; } } return !missed(b) && sync.test(kind) && !/…$/.test(b) && b !== a; });
        }
        if (ok) { kind = "katalog"; window.livoOffer = window.livoSource = window.livoEntry = null; if (b) a += (/[.!?]$/.test(a) ? " " : ". ") + b; speak(null, a); return a; }
        lastAsk = ask0; ++askNo; // eine Antwort, die noch unterwegs ist, gilt nicht mehr
        if (window.livoPlaces && livoPlaces.clear) livoPlaces.clear();
      }
      // Dieselbe Frage, anders gebaut ("Wie werde ich Motten los?"): nur, wenn die umgebaute wörtlich im Katalog steht
      if (V.ways && window.livoKatalog && !livoKatalog.said(text)) {
        list = V.ways(text); list = list.filter(function (q) { return livoKatalog.said(q); }).concat(list.map(function (q) { return livoKatalog.said(q) ? "" : livoKatalog.begins(q); }).filter(Boolean));
        for (i = 0; i < list.length; i++) { r = probe(list[i]); if (!missed(r) && (kind === "katalog" || kind === "about")) return done(r); lastAsk = ask0; }
      }
      r = probe(text); k = kind;
      // "Was passiert, wenn ich keine Steuer zahle?" meint nie die eigene Frist "Steuererklärung"
      var world = k === "own" && !missed(r) && WORLD[LANG] && WORLD[LANG].test(simple(text)) && !(window.livoKatalog && livoKatalog.personal && livoKatalog.personal(text));
      // Eine eigene Frist oder die App ist gefunden, die Bedeutung spricht aber klar für eine Alltagsfrage ("Brauche ich eine Versicherung für meinen Hausrat?")
      if (!missed(r) && /^(own|about|notice|help:add)$/.test(k) && window.livoKatalog && livoKatalog.urteil && !livoKatalog.said(text)) {
        var off1 = window.livoOffer, src1 = window.livoSource, ent1 = window.livoEntry, u = livoKatalog.urteil(text, true);
        if (u) { kind = "katalog"; window.livoGuess = null; speak(null, u); return u; }
        window.livoOffer = off1; window.livoSource = src1; window.livoEntry = ent1;
      }
      if (kind === "katalog" && R && !(window.livoKatalog && livoKatalog.said(text))) { // "Geht das auch mit Essig?" - was wörtlich im Katalog steht, passt immer
        var stray = window.livoEntry, else1 = R.off(text, stray);
        if (else1) { var better = R.ref(text); window.livoGuess = null; if (!better) { kind = "help:miss"; window.livoOffer = null; } speak(null, better || else1); return better || else1; }
      }
      // Ganz anderes Thema, obwohl "er" oder "das" das Thema von eben meint: lieber ehrlich "mehr weiß ich nicht" (thema.js)
      var fremd = window.livoFaden && !noWay && kind === "katalog" && livoFaden.fremd(typed0, window.livoEntry);
      if (window.livoFaden && !noWay && !world && (missed(r) || fremd)) {
        var kf = kind, gf = window.livoGuess, tf = livoFaden.spaet(typed0, function (q, kinds) { var x = probe(q); lastAsk = ask0; return !missed(x) && kinds.test(kind) ? x : ""; }), nf = (fremd || (missed(r) && livoFaden.fremdRat(typed0, r))) && !tf && R ? R.texts[LANG].none : "";
        if (tf) { ++askNo; kind = tf.k; window.livoGuess = null; speak(null, tf.t); return tf.t; }
        if (nf) { kind = "help:miss"; window.livoGuess = window.livoOffer = null; speak(null, nf); return nf; }
        kind = kf; window.livoGuess = gf;
      }
      if (!missed(r) && !world) {
        // "Um so tell me how do I …": Mit den Füllwörtern sieht es nach den eigenen Fristen aus, ohne sie nach einer Alltagsfrage
        var bare = k === "own" && !(window.livoKatalog && livoKatalog.personal && livoKatalog.personal(text)) ? V.tidy(text) : "", r0 = r, said0 = said, off = window.livoOffer, src = window.livoSource;
        if (bare) {
          lastAsk = ask0; r = probe(bare);
          if (!missed(r) && /^(katalog|wissen|calc|land)$/.test(kind)) return done(r);
          var sb0 = simple(bare), AG = AGENDA[LANG] || AGENDA.en, when = false; // "Sag mal, was kommt im Januar?" fragt nach dem Kalender
          try { when = AG[0].test(sb0) || (sb0.split(" ").length < 6 && AG[1].test(sb0)) || !!(draftFrom(bare) || {}).due || Object.keys(LEX[LANG].months || {}).some(function (m) { return (" " + sb0 + " ").indexOf(" " + simple(m) + " ") >= 0; }); } catch (e) {}
          if (!when && window.livoKatalog && livoKatalog.asks && livoKatalog.asks(bare) && !livoKatalog.personal(bare)) {
            var c = livoKatalog.close(bare), g = c ? null : livoKatalog.guess(bare);
            if (c) { kind = "katalog"; window.livoGuess = null; speak(null, c); return c; }
            if (g) { kind = "help:miss"; window.livoGuess = g; speak(null, g.t); return g.t; }
          }
          r = r0; said = said0; kind = k; window.livoOffer = off; window.livoSource = src; window.livoGuess = null;
        }
        if (said) speak(null, said);
        return r;
      }
      var ref = R ? R.ref(text) : ""; // "Ist das gefährlich für ihn?"
      if (ref) { kind = "katalog"; window.livoGuess = null; speak(null, ref); return ref; }
      list = V.tries(text);
      var built = V.ways ? V.ways(text) : []; // umgebaute Fragen zählen nur mit einer Wissensantwort, nie mit den eigenen Fristen
      for (i = 0; i < list.length; i++) {
        lastAsk = ask0;
        r = probe(list[i]);
        if ((built.indexOf(list[i]) >= 0 || (WORLD[LANG] && WORLD[LANG].test(simple(text)))) && !/^(katalog|about|wissen|calc|land)$/.test(kind)) continue;
        if (!missed(r) && kind !== "talk" && kind !== "act") return done(r);
      }
      if (window.livoKatalog && livoKatalog.close) for (i = -1; i < list.length; i++) {
        r = livoKatalog.close(i < 0 ? text : list[i]);
        if (r) { kind = "katalog"; window.livoGuess = null; speak(null, r); return r; }
      }
      // Andere Wörter für dieselbe Sache ("Wie viele Zähne besitzt …"): Wortschatz, nur Deutsch, nur mit einer Wissensantwort
      if (LANG === "de" && window.livoWortschatz && !world && !(window.livoKatalog && livoKatalog.personal && livoKatalog.personal(text))) {
        var words = livoWortschatz.tries(text);
        for (i = 0; i < words.length; i++) { lastAsk = ask0; r = probe(words[i]); if (!missed(r) && /^(katalog|wissen|calc|land)$/.test(kind)) return done(r); }
        for (i = 0; i < words.length && window.livoKatalog && livoKatalog.close; i++) { r = livoKatalog.close(words[i]); if (r) { kind = "katalog"; window.livoGuess = null; speak(null, r); return r; } }
      }
      if (window.livoKatalog && livoKatalog.urteil && !world && (r = livoKatalog.urteil(text))) { ++askNo; kind = "katalog"; window.livoGuess = null; speak(null, r); return r; } // Bewertung statt Rückfrage
      found = V.tongue(text);
      if (found && typeof LOCALES !== "undefined") { var o = other(found, text, spoken); if (o) return o; }
      // Frage zu heylivo selbst: lieber die ähnlichste Antwort über die App als "Das weiß ich nicht"
      if (!found && window.livoKatalog && livoKatalog.home) { r = livoKatalog.home(text); if (r) { ++askNo; kind = "about"; window.livoGuess = null; speak(null, r); return r; } }
      if (world && GENERAL[LANG]) { ++askNo; kind = "help:miss"; lastAsk = { text: text, at: Date.now(), w: false }; speak(null, GENERAL[LANG][2]); return GENERAL[LANG][2]; }
    } catch (e) { hush = null; window.livoHold = 0; }
    lastAsk = ask0; kind = "own";
    return run(text);
  }
  function inLang(l, fn) { var a = LANG, b = LOCALE; LANG = l; LOCALE = LOCALES[l]; try { return fn(); } finally { LANG = a; LOCALE = b; } }
  // Sprache bis zur späten Antwort umstellen, höchstens 15 Sekunden; die nächste Frage stellt sofort zurück
  var back = null;
  function hold(l, now) {
    var a = LANG, b = LOCALE, end = Date.now() + 15000, timer;
    back = function () { clearInterval(timer); back = null; LANG = a; LOCALE = b; };
    LANG = l; LOCALE = LOCALES[l];
    timer = setInterval(function () {
      var h = document.getElementById("heard");
      if (!h || !askMode || Date.now() > end || (h.textContent !== now && !/…$/.test(h.textContent))) back();
    }, 100);
  }
  // Frage in einer anderen Sprache der App: deren Fragenkatalog laden und in dieser Sprache antworten
  function other(l, text, spoken) {
    var mine = ++askNo, job = inLang(l, function () { return window.livoKatalog ? livoKatalog.load() : null; });
    if (!job) return "";
    job.then(function () {
      var heard = document.getElementById("heard"), a = "";
      if (mine !== askNo || !askMode || !heard || listening) return;
      // Alltagsfragen, Feiertage und eigene Fristen kommen sofort; Wetter, Reise und Entfernung brauchen einen Moment - so lange bleibt
      // die Sprache umgestellt (hold), damit Antwort und Stimme zur Frage passen
      var late = false;
      hush = { t: null }; window.livoHold = 1; // "hush" ist gesetzt: answerBest probiert keine weiteren Fassungen
      try { inLang(l, function () {
        // wie answerBest: erst die Frage selbst, dann andere Fassungen, zuletzt dieselben Wörter in anderer Form
        var ways = [text].concat(window.livoVor ? livoVor.tries(text) : []), n = 0, c;
        do { a = answerAll(ways[n], true, spoken) || ""; } while (missed(a) && ++n < ways.length);
        if (missed(a) && window.livoKatalog && (c = livoKatalog.close(text))) { a = c; kind = "katalog"; window.livoGuess = null; }
        late = /…$/.test(a); if (missed(a) || !/^(katalog|about|wissen|calc|land|talk|own|plan|fact|weather|day|travel|help:.*)$/.test(kind)) { a = ""; late = false; } }); } catch (e) { a = ""; }
      hush = null; window.livoHold = 0;
      if (late) hold(l, a); else if (a) inLang(l, function () { speak(null, a); }); else { // nichts gefunden: in der Sprache der Frage sagen, nicht in der Sprache der App (Nutzer, 27.12.2026)
        ++askNo; kind = "own"; a = inLang(l, function () { var x = answerAll(text, true, spoken) || "", y = kind === "help:none" || String(x).indexOf((WHEN[l] || WHEN.en).none) === 0 || /^help:miss$/.test(kind) && !/…$/.test(x) && !window.livoGuess ? livoKnow(simple(text), true) : ""; if (y) { kind = "help:miss"; speak(null, y); } return y || x; }) || "";
        if (/…$/.test(a)) { late = true; hold(l, a); }
      }
      heard.textContent = a;
      if (window.livoLast) { livoLast.t = a; livoLast.kind = kind; livoLast.n = askNo; livoLast.entry = late ? null : window.livoEntry; if (window.livoThumb) livoThumb(heard); }
    });
    kind = "katalog";
    return "…";
  }
  // Andere Frageform, gleiche Frage (Test mit 500 Fragen, 30.12.2026): "Brauche ich ein Visum für Marokko?" -> "Brauche ich ein Visum?"
  var UMFORM = {
    de: [[/^(?:brauche?|benotige) (?:ich|man|wir) (?:ein |einen )?(?:visum|visa) (?:fur|nach|in) .+$/, "Brauche ich ein Visum?"]],
    en: [[/^do (?:i|we|you) need (?:a )?visa (?:for|to|in) .+$/, "Do I need a visa?"], [/^how long do you (?=(?:boil|cook|bake|roast|fry|steam|grill|clean|wash|water|change|replace|charge) )/, "How long do I "]],
    el: [[/^(?:χρειαζομαι|χρειαζεται|θελω|χρειαζομαστε) (?:βιζα|visa) (?:για|στην?|στο) .+$/, "Χρειάζομαι βίζα;"], [/^τι (?:υπαρχει|εχει|παιζει) (?:για )?(?:αυτη )?την εβδομαδα$/, "Τι έχω αυτή την εβδομάδα;"]],
    es: [[/^(?:necesito|hace falta|necesitamos) (?:un )?(?:visado|visa) (?:para|en) .+$/, "¿Necesito un visado?"]],
    fr: [[/^(?:faut il|ai je besoin d|est ce qu il faut) (?:un )?visa (?:pour|au|en) .+$/, "Ai-je besoin d’un visa ?"], [/^(?:quand|a quelle date) (?:change t on|est ce qu on change|on change) (?:d|l) ?heure$/, "Quand passe-t-on à l'heure d'été ?"]],
    it: [[/^(?:mi )?(?:serve|occorre|ho bisogno di?) (?:un |il )?visto (?:per|in) .+$/, "Mi serve un visto?"], [/^quando (?:si )?cambia (?:l )?ora$/, "Quando inizia l'ora legale?"]],
    nl: [[/^heb (?:ik|je) (?:een )?visum nodig (?:voor|naar|in) .+$/, "Heb ik een visum nodig?"]],
    pl: [[/^(?:czy )?(?:potrzebuje|potrzebna jest|musze miec) (?:wizy|wiza|wize) (?:do|na|w) .+$/, "Czy potrzebuję wizy?"], [/^kiedy (?:zmieniamy|zmienia sie|jest zmiana|przestawiamy) (?:czasu?|zegarki)$/, "Kiedy jest zmiana czasu na letni?"]],
    pt: [[/^(?:preciso|e preciso|precisamos) (?:de )?(?:um )?visto (?:para|em|no|na) .+$/, "Preciso de visto?"]],
    tr: [[/^.+ icin vize (?:gerekiyor|gerekli|lazim|istiyor) ?(?:mu|mi)?$/, "Vize gerekiyor mu?"], [/^(?:bir )?(\S+) saatte kac (?:kilometre|km) (?:kosar|hizla kosar)$/, "$1 saatte kaç km"]]
  };
  // Rezepte frei gefragt (30.12.2026): "Rezept Apfelstrudel", "Börek Rezept", "Wie backe ich eine Vasilopita?" -> "Wie mache ich …?" aus dem
  // Katalog. Je Sprache: Anfang der Hauptfrage, dann die Fragemuster. Nur wenn das Gericht genau so im Katalog steht.
  var REZEPT = {
    de: [/^wie (?:mache|koche|backe|brate|grille) ich /, /^(?:hast du |kennst du |ich suche |gib mir )?(?:ein |das |dein )?rezept (?:fur |von |zu )?(.+)$/, /^(.+?)[ -]?rezept$/, /^wie (?:mache?|koche?|backe?|brate|macht|kocht|backt|brat|bereitet?) (?:ich |man |wir )(.+?)(?: selbst| selber| zu)?$/, /^wie (?:geht|gehen) (.+)$/],
    en: [/^how do i (?:make|cook|bake|fry|grill) /, /^(?:do you have |give me )?(?:a |the )?recipe for (.+)$/, /^(.+) recipe$/, /^how (?:do|can|to) ?(?:i|you|we)? ?(?:make|cook|bake|prepare) (.+)$/],
    el: [/^πωσ (?:φτιαχνω|κανω|μαγειρευω|ψηνω) /, /^(?:πεσ μου |εχεισ )?(?:τη |την |μια )?συνταγη (?:για |απο )?(.+)$/, /^(.+) συνταγη$/, /^πωσ (?:φτιαχνω|φτιαχνουμε|φτιαχνεται|φτιαχνονται|κανω|γινεται|γινονται|μαγειρευω|μαγειρευεται|ψηνω) (.+)$/],
    es: [/^como (?:hago|preparo|cocino|aso) /, /^(?:tienes |dame )?(?:una |la )?receta (?:de |para )?(.+)$/, /^como (?:se )?(?:hago|hacer|hace|hacen|preparo|preparar|prepara|cocino|cocinar) (.+)$/],
    fr: [/^comment (?:faire|cuire|preparer|griller) /, /^(?:une |la )?recette (?:de |du |des |d |pour )?(.+)$/, /^comment (?:on )?(?:faire|fait|preparer|prepare|cuisiner|fait on|prepare t on) (.+)$/],
    it: [/^come (?:faccio|preparo|cucino|cuocio|griglio|si fa) /, /^(?:hai |dammi )?(?:una |la )?ricetta (?:di |del |della |dei |per )?(.+)$/, /^come (?:si )?(?:faccio|fare|fa|fanno|preparo|preparare|prepara|cucino|cucinare|cucina) (.+)$/],
    nl: [/^hoe (?:maak|kook|bak|gril|zet) ik /, /^(?:heb je |geef me )?(?:een |het )?recept (?:voor |van )?(.+)$/, /^(.+?)[ -]?recept$/, /^hoe (?:maak|maakt|kook|bak|bereid) (?:ik |je |men )(.+)$/],
    pl: [/^jak (?:zrobic|ugotowac|upiec|usmazyc|grillowac) /, /^(?:masz |podaj )?przepis (?:na )?(.+)$/, /^jak (?:sie )?(?:zrobic|robic|robi|ugotowac|gotowac|upiec|przygotowac|usmazyc) (.+)$/],
    pt: [/^como (?:faco|cozinho|preparo|asso|grelho) /, /^(?:tens |da me )?(?:uma |a )?receita (?:de |do |da |para )?(.+)$/, /^como (?:se )?(?:faco|fazer|faz|fazem|preparo|preparar|prepara|cozinho|cozinhar) (.+)$/],
    tr: [/ nasil (?:yapilir|pisirilir|yaparim|pisiririm)$/, /^(.+) tarifi(?: ver)?$/, /^(.+) nasil (?:yapilir|yaparim|yapiyoruz|pisirilir|pisiririm|hazirlanir|hazirlarim)$/]
  };
  var ARTIKEL = /^(?:eine[nrs]?|ein|den|die|das|gute[nrs]?|the|a|an|some|τον?|την?|τα|τουσ|τισ|ενα[ν]?|μια|el|la|los|las|un|una|unos|unas|le|les|des|du|de la|il|lo|gli|i|l|een|de|het|o|os|as|um|uma) /;
  function rezept(s) {
    var R = REZEPT[LANG], K = window.livoKatalog, i, m, w, q;
    if (!R || !K || !K.haupt || K.said(s)) return "";
    for (i = 1; i < R.length; i++) {
      if (!(m = R[i].exec(s))) continue;
      for (w = m[1].trim(), q = ""; !(q = K.haupt(w, R[0])) && ARTIKEL.test(w); ) w = w.replace(ARTIKEL, "");
      if (q) return q;
    }
    return "";
  }
  function umform(text) {
    var s = simple(text).replace(/[?¿!;,.:'’`´-]/g, " ").replace(/\s+/g, " ").trim(), r = (UMFORM[LANG] || []).filter(function (x) { return x[0].test(s); })[0];
    if (!r && AMT_WORT.test(" " + s + " ") && JETZT.test(" " + s + " ")) {
      var ohne = (" " + s + " ").replace(JETZT, " ").trim(), da = null;
      if (ohne.indexOf(" ") < 0) try { da = window.livoKatalog && livoKatalog.stich(text); } catch (e) { } // "current pope" steht so im Katalog
      return da ? text : ohne.indexOf(" ") < 0 ? ({ de: "wer ist der ", en: "who is the ", el: "ποιοσ ειναι ο ", es: "quien es el ", fr: "qui est le ", it: "chi e il ", nl: "wie is de ", pl: "kto jest ", pt: "quem e o ", tr: "" })[LANG] + ohne : ohne;
    }
    return r ? s.replace(r[0], r[1]) : rezept(s) || text;
  }
  // "Wer ist der heutige Bundeskanzler?" wie "Wer ist der Bundeskanzler?" (alle zehn Sprachen, 30.12.2026)
  var JETZT = / (?:heutig\S*|aktuell\S*|derzeitig\S*|jetzig\S*|gegenwartig\S*|momentan\S*|current|present|today s|σημεριν\S*|τωριν\S*|νυν|actual|actuelle?|attuale|huidige?|obecn\S*|aktualn\S*|atual|simdiki|mevcut)(?= )/;
  var AMT_WORT = / (?:\S*kanzler\S*|\S*prasident\S*|papst|konig\S*|\S*minister\S*|president\S*|pope|king|queen|chancellor|premier\S*|προεδρ\S*|πρωθυπουργ\S*|παπασ|βασιλ\S*|καγκελαρ\S*|papa|rey|canciller|roi|pape|chancelier\S*|cancelliere|paus|koning|kanselier|bondskanselier|prezydent\S*|papiez\S*|krol\S*|kanclerz\S*|rei|chanceler|cumhurbaskan\S*|basbakan\S*|sansolye\S*|kral\S*) /;
  // Griechische Namenstage mit festem Datum: "Πότε γιορτάζει ο Νίκος;" (ein eingetragener Termin mit dem Namen geht vor)
  var NT = "νικο:6.12 κωστα,κωνσταντιν,ελεν,λενα:21.5 γιανν,ιωανν:7.1 μαρια,παναγιωτ,δεσποιν:15.8 δημητρ,μητσο:26.10 κατεριν,αικατεριν:25.11 σπυρ:12.12 βασιλ:1.1 αντων:17.1 θαναση,αθανασ:18.1 στελιο,στυλιαν:26.11 ανδρεα,αντρεα:30.11 χρηστο,χριστιν:25.12 στεφαν:27.12 πετρο,παυλ:29.6 αποστολ:30.6 ηλια:20.7 παρασκευ,βουλα:26.7 σωτηρ:6.8 αλεξανδρ,αλεξη:30.8 σταυρο:14.9 σοφια,ελπιδα,αγαπη:17.9 μιχαλ,αγγελ,γαβριηλ,σταματ:8.11 χαραλαμπ,μπαμπη,χαρη:10.2 ειρην:5.5 φωτη,φωτειν:6.1 βαγγελ,ευαγγελ:25.3 μαριν:17.7 αννα:25.7 βαρβαρ:4.12 λευτερη,ελευθερ:15.12 μηνα:11.11 νεκταρ:9.11 λουκα:18.10 κυριακ:7.7 ματθαι:16.11 φανουρ:27.8 μαρκο:25.4".split(" ");
  function namenstag(s) {
    var m = /^ποτε (?:γιορταζ(?:ει|ουν)|ειναι η γιορτη|εχει (?:τη )?γιορτη|εχει ονομαστικη εορτη) (?:ο |η |οι |του |τησ |των )?([α-ω]{3,})(?: |$)/.exec(s.replace(/[;?.!,]/g, "").trim()), w = m && m[1];
    if (!w || sortedItems().some(function (it) { return itemSearchText(it).indexOf(" " + w.slice(0, 4)) >= 0; })) return "";
    var name = w.charAt(0).toUpperCase() + w.slice(1), o = askedName(w);
    if (/^(γιωργ|γεωργ)/.test(w)) return (o || name) + ": γιορτή στις 23 Απριλίου. Αν η μέρα πέφτει πριν από το Πάσχα, γιορτάζει τη Δευτέρα του Πάσχα.";
    var hit = NT.filter(function (x) { return x.split(":")[0].split(",").some(function (k) { return w.indexOf(k) === 0; }); })[0];
    if (!hit) return "";
    var d = hit.split(":")[1].split("."), t = new Date(2000, d[1] - 1, +d[0]).toLocaleDateString("el", { day: "numeric", month: "long" });
    return (o || name) + ": γιορτή " + (d[0] === "1" ? "την " : "στις ") + t + ".";
  }
  function askedName(w) { var r = ""; String(lastTyped || "").split(/[\s;?.!,]+/).forEach(function (x) { if (simple(x).trim() === w) r = x; }); return r; }
  var lastTyped = "";
  function answerAll(text, force, spoken, noWay) {
    lastTyped = text;
    var typed = text;
    if (typeof LANG !== "undefined" && LANG === "de") text = deUml(text, true); // "naechste Woche" wie "nächste Woche"
    // "Was kann Hey Livo?" wie "Was kann heylivo?" (26.12.2026). Am Anfang ist es die Anrede ("Hey Livo, was steht an?"); Fragen zum
    // Knopf ("Was ist Hey Livo?") stehen so im Katalog
    if (force && /\S\s+(?:hey|hei|hay)[\s-]+li[vw]o(?![\p{L}])/iu.test(text) && !(window.livoKatalog && livoKatalog.said && livoKatalog.said(text))) text = text.replace(/(\s)(?:hey|hei|hay)[\s-]+li[vw]o(?![\p{L}])/giu, "$1heylivo");
    window.livoSource = null; // Quelle einer Antwort aus der Wissensdatenbank (app.js zeigt den Link)
    window.livoOffer = null; // "Erinnerung eintragen" nur unter der Antwort, die es anbietet (notice.js)
    window.livoGo = null;
    window.livoGuess = null;
    if (force) { var fest = LANG === "el" ? namenstag(simple(text)) : ""; if (fest) { ++askNo; kind = "calc"; lastAsk = { text: text, at: Date.now(), w: false }; speak(null, fest); return fest; } text = umform(text); }
    askedText = text;
    if (force) text = howMany(text);
    if (window.livoMl) livoMl.as(typed, text); // Bedeutungssuche (ml.js) gilt nur für genau diese Frage
    // Vorname (name.js): Antwort auf "Wie darf ich dich nennen?", "Ich heiße …", "Vergiss meinen Namen"
    var named = null;
    try { named = force && window.livoName ? livoName.handle(text, simple(text)) : null; } catch (e) { named = null; }
    if (named) { ++askNo; kind = "talk"; speak(null, named); return named; }
    // Gespräch (talk.js): "Hallo", "Wie geht's?", "Mir geht's gut", "Ja", "Warum?", "Nochmal" - "Ja" auf Livos Angebot
    // ("Soll ich dir zeigen, was heute ansteht?") stellt die angebotene Frage und geht dann ganz normal weiter
    var talk = null;
    try { talk = force && typeof livoTalk === "function" ? livoTalk(text, simple(text)) : null; } catch (e) { talk = null; }
    // Gespräch oder angenommenes Angebot: eine offene Rückfrage "Für welchen Ort?" (weather.js) verfällt - sonst gilt
    // "Ja" -> "Was steht heute an?" als Ortsname. "Warum?" und "Nochmal" (keep) beziehen sich noch auf die Rückfrage.
    if (talk && !talk.keep && window.livoPlaces) livoPlaces.clear();
    if (talk && talk.ask) text = talk.ask;
    else if (talk && talk.t) {
      ++askNo; // eine noch laufende Wetterantwort überschreibt das nicht mehr
      if (talk.go && window.livoLast && livoLast.offer) { window.livoOffer = livoLast.offer; window.livoGo = "open"; }
      kind = talk.keep ? "keep" : "talk";
      if (talk.why && window.livoLast) window.livoSource = livoLast.src || null;
      if (talk.mute) voiced = 1; else speak(null, talk.t);
      return talk.t;
    }
    // Rechnen (rechnen.js): "5 Meilen in Kilometer", "20 Prozent von 80", "Wie viel Reis für 6 Personen?"
    var sum = force ? rechnen(text) : null;
    // "What can I do in Tuscany?" ist keine Frage nach Währungen ("can", "do"): steht wörtlich im Katalog
    if (sum && /…$/.test(sum) && askMode && window.livoKatalog && livoKatalog.said(text)) sum = null;
    if (sum) { ++askNo; speak(null, sum); return sum; }
    // Aufzählungen: "Nenn mir die Monate", "Welche Obstsorten gibt es?", "Kennst du ein griechisches Rezept?" (listen.js)
    var list = null;
    try { list = force && askMode && window.livoListe ? livoListe(simple(text), plain, function (i) { return livoKatalog.entry(i); }) : null; if (list && window.livoKatalog && livoKatalog.said(text) && !/^(mon|season|rainbow|instr|states)$/.test(list.k)) list = null; /* steht wörtlich im Katalog */ if (list && list.nr) list.t = katalog("nr", list.nr); } catch (e) { list = null; }
    if (list && list.t) { ++askNo; if (!list.nr) kind = "calc"; lastAsk = { text: text, at: Date.now(), w: false }; speak(null, list.t); return list.t; }
    // Fragen zu Wörtern (worte.js): "Wie sagt man guten Morgen auf Türkisch?", "Gegenteil von heiß", "Mehrzahl von Kaktus". Steht die Frage
    // wörtlich im Katalog, antwortet der Katalog - außer sein Text enthält die Übersetzung gar nicht ("Prost auf Griechisch")
    var word = null;
    try { word = force && askMode && window.livoWorte ? livoWorte(text, simple(text), plain) : null; if (word && window.livoKatalog && livoKatalog.said(text)) { var kn = word.k === "tr" ? katalog("exact", text) : "1"; if (kn && (word.k !== "tr" || [word.b, (/\(([^()]+)\)/.exec(word.t) || [])[1]].some(function (x) { return x && plain(kn).indexOf(plain(x)) >= 0; }))) word = null; } } catch (e) { word = null; }
    if (word) { ++askNo; kind = word.k === "none" ? "help:miss" : "calc"; lastAsk = { text: text, at: Date.now(), w: false }; speak(null, word.t); return word.t; }
    var about = force ? katalog("own", text) : null; // wörtlich eine Frage über heylivo ("Wo sind die Einstellungen?")
    if (about) { ++askNo; kind = "about"; lastAsk = { text: text, at: Date.now(), w: false }; speak(null, about); return about; }
    // "Kann ich hier einen Termin festlegen?": das macht "Hey Livo" (help.js)
    var make = null;
    try { make = force && window.livoAnlegen && !(window.livoKatalog && livoKatalog.said(text)) ? livoAnlegen(simple(text)) : null; } catch (e) { make = null; }
    if (make) { ++askNo; kind = "help:add"; lastAsk = { text: text, at: Date.now(), w: false }; speak(null, make); return make; }
    var mineTr = force && mineTurkish(text);
    var same = force && !mineTr ? katalog("exact", text) : null; // wörtlich eine Frage aus dem Katalog - vor Länderwissen ("Was bedeutet PS beim Auto?" ist nicht Pirmasens), Bedienung und Fristen
    if (!same && force && askMode && !mineTr) same = stichwort(text);
    if (same) { ++askNo; lastAsk = { text: text, at: Date.now(), w: false }; speak(null, same); return same; }
    // "Kann ich einen Termin rausnehmen?", "Push ausmachen", "Termin an meine Frau weiterleiten" (absicht.js)
    var want = null;
    try { want = force && askMode && !mineTr && window.livoAbsicht && !(window.livoKatalog && livoKatalog.said(text)) ? livoAbsicht(simple(text)) : null; if (want && want.nr) want.t = katalog("nr", want.nr); } catch (e) { want = null; }
    // "Habe ich ein laufendes Abo, was sich automatisch erneuert?", "Was ist nach dem Test?" (plus.js): das Thema zählt, nicht der Satz
    if (!(want && want.t)) try { var plusNr = force && askMode && !mineTr && window.livoPlus && !(window.livoKatalog && livoKatalog.said(text)) ? livoPlus(simple(text), " " + sortedItems().map(function (it) { return plain(localTitle(it) + " " + it.title); }).join(" ") + " ") : 0, plusT = plusNr ? katalog("nr", plusNr) : null; if (plusT) want = { nr: plusNr, t: plusT }; } catch (e) { }
    if (want && want.t) { ++askNo; kind = want.nr ? "about" : "help:" + want.k; lastAsk = { text: text, at: Date.now(), w: false }; speak(null, want.t); return want.t; }
    // Nachfrage zu einer Antwort aus dem Fragenkatalog: "Und bei Katzen?", "Und wie oft?"
    // "Gehört Bremen zu Deutschland?", "Ist Lyon in Frankreich?" (wo.js) - vor dem Länderwissen ("Liegt Kreta in Griechenland?")
    var gegend = null; // Bundesstaaten und Provinzen anderer Länder, Herkunft von Speisen (region.js)
    try { gegend = force && askMode && !noWay && window.livoRegion && !(window.livoKatalog && livoKatalog.said(text)) ? livoRegion(text) : null; } catch (e) { gegend = null; }
    if (gegend) { ++askNo; kind = "calc"; lastAsk = { text: text, at: Date.now(), w: false }; speak(null, gegend); return gegend; }
    var wo = null, fest = false; // "Wo ist der Kreml?" steht wörtlich im Katalog: nicht erst einen Ort mit ähnlichem Namen suchen
    try { fest = force && askMode && !!window.livoKatalog && livoKatalog.said(text) && /^(?:wo|where|που|donde|ou|dove|waar|gdzie|onde) |nerede/.test(simple(text)); } catch (e) { fest = false; }
    if (fest) noWay = true;
    try { wo = force && askMode && !noWay && window.livoWo ? livoWo(text) : null; } catch (e) { wo = null; }
    if (typeof wo === "string") { ++askNo; kind = "calc"; lastAsk = { text: text, at: Date.now(), w: false }; speak(null, wo); return wo; }
    var country = force && !wo && !fest ? land(text) : null; // Länderwissen (laender.js): "Hauptstadt von Spanien", "Vorwahl Griechenland"
    if (!country && !wo && !fest && force && askMode && window.livoAlltag) { // "Was weißt du über Spanien?", "Ideales Gewicht bei 1,80 m?" (alltag.js)
      try { country = livoAlltag.land(text) || livoAlltag.kilo(text); } catch (e) { country = null; }
      if (country) { ++askNo; kind = "calc"; lastAsk = { text: text, at: Date.now(), w: false }; speak(null, country); return country; }
    }
    if (country) { speak(null, country); return country; }
    if (!wo) try { wo = force && askMode && !noWay && window.livoWo ? livoWo(text, true) : null; } catch (e) { wo = null; } // "In welchem Land liegt Lyon?", "Wie spät ist es in Bremen?"
    if (typeof wo === "string") { ++askNo; kind = "calc"; lastAsk = { text: text, at: Date.now(), w: false }; speak(null, wo); return wo; }
    var town = null; // Hafen, See, Fluss oder Meer in einer Stadt (stadt.js): "Hat Hamburg einen Hafen?"
    try { town = force && !wo && !fest && window.livoStadt ? livoStadt(text) : null; } catch (e) { town = null; }
    if (town) { ++askNo; kind = "calc"; lastAsk = { text: text, at: Date.now(), w: false }; speak(null, town); return town; }
    // Entfernung zwischen zwei Orten (weit.js). Keine zwei Orte gefunden: Die Frage läuft noch einmal ohne diesen Schritt
    var way = wo;
    if (!way) try { way = force && askMode && !noWay && typeof livoWeit === "function" ? livoWeit(text, simple(text)) : null; } catch (e) { way = null; }
    // "Wie viele Einwohner hat Rhodos?", "Ist Dortmund eine Stadt?" (alltag.js)
    if (!way) try { way = force && askMode && !noWay && window.livoAlltag ? livoAlltag.ort(text) : null; } catch (e) { way = null; }
    // "Welche Währung hat Johannesburg?": erst den Ort suchen, dann das Land beantworten (stadt.js)
    if (!way) try { way = force && askMode && !noWay && window.livoOrtLand ? livoOrtLand(text) : null; } catch (e) { way = null; }
    if (way) {
      var mine = ++askNo, lastL = window.livoLast, lastT = window.livoTopic;
      kind = "calc";
      way.later.then(function (r) {
        var heard = document.getElementById("heard"), again;
        if (mine !== askNo || !askMode || !heard || listening) return;
        if (r) { heard.textContent = r.text; lastAnswer(mine, r.text, "calc"); speak(null, r.text); return; }
        // Kein Ort: Die Frage gehört zum Gespräch von eben ("E l'uva?" nach Hund und Schokolade) - "Ich schaue nach …" war keine Antwort
        var now = window.livoLast; window.livoLast = lastL; window.livoTopic = lastT;
        wayN++;
        try { again = answerBest(typed, force, spoken, true) || ""; } finally { window.livoLast = now; }
        if (/^(katalog|wissen|about)$/.test(kind)) window.livoTopic = { q: typed, t: again, kind: kind, at: Date.now(), entry: window.livoEntry };
        heard.textContent = again;
        if (window.livoLast && livoLast.n === mine) { livoLast.n = askNo; livoLast.t = again; livoLast.kind = kind; livoLast.entry = window.livoEntry; if (window.livoThumb) livoThumb(heard); }
      });
      return way.now;
    }
    var more = force ? katalog("next", text) : null;
    if (more) { ++askNo; speak(null, more); return more; }
    if (force) {
      var merged = null;
      try { merged = followUp(text); } catch (e) { merged = null; }
      text = merged || text;
      lastAsk = { text: text, at: Date.now(), w: false };
    }
    var my = ++askNo, w = null, help = null;
    // Nächster Termin, vergangene Termine, "Erinnere mich …", ändern, löschen (satz.js)
    var act = null;
    try { act = force && askMode && typeof livoSatz === "function" ? livoSatz(text, simple(text)) : null; } catch (e) { act = null; }
    if (act) { kind = "act"; act.t = act.t.replace(/\.\.(\s|$)/g, ".$1"); speak(null, act.t); return act.t; }
    // Fragen zu heylivo selbst (katalog.js) vor Bedienung und Kündigung: "Ist heylivo kostenlos?", "Wie kündige ich Livo Plus?"
    var about = force ? katalog("app", text) : null;
    if (about) { speak(null, about); return about; }
    // Fragen zur Bedienung und "Das geht leider nicht" (help.js) zuerst: "Kann ich einen Termin ändern?"
    try { help = force && !fest && typeof livoHelp === "function" ? livoHelp(text, simple(text)) : null; } catch (e) { help = null; }
    // "Das geht leider nicht" (k "no", z. B. "Erzähl mir einen Witz"): erst in der Wissensdatenbank nach einer gelernten
    // Antwort suchen (Unterhaltung, seit 23.12.2026) - sonst meldet wissenReply die Frage für den Montags-Ablauf
    if (help && help.k === "no") { var learned = wissenReply(text); if (learned) { speak(null, learned); return learned; } }
    // "Lösche den Friseur", "Verschiebe den Zahnarzt auf Dienstag": den Termin gleich öffnen (satz.js) - gespeichert oder gelöscht wird dort
    var chg = null;
    try { chg = help && help.cmd && typeof livoChange === "function" ? livoChange(text, simple(text), help) : null; } catch (e) { chg = null; }
    if (chg) { kind = "act"; chg.t = chg.t.replace(/\.\.(\s|$)/g, ".$1"); speak(null, chg.t); return chg.t; }
    var wide = force && general(text);
    if (wide) help = null;
    if (help) { var kw = help.k === "no" && window.livoKnow(simple(text)); if (kw) { help.k = "miss"; help.t = kw; } kind = "help:" + help.k; speak(null, help.t); return help.t; }
    // Kündigen, Widerrufen, Zurückgeben, Stornieren (notice.js): "Bis wann muss ich meinen Handyvertrag kündigen?"
    var notice = null;
    try { notice = force && typeof livoNotice === "function" ? livoNotice(text, simple(text)) : null; } catch (e) { notice = null; }
    if (notice) { kind = "notice"; speak(null, notice); return notice; }
    // Wissensdatenbank (wissen.js) vor der Fristensuche - nur fast genaue Treffer zu allgemeinen Fragen:
    // "Wie lange ist ein Reisepass gültig?" (sonst nennt die Fristensuche den eigenen Reisepass)
    // Davor der Fragenkatalog (katalog.js): geprüfte Alltagsantworten mit "Erinnerung eintragen"
    var frei = false; // "Il 1 gennaio è festa": das weiß der Kalender (datefacts.js)
    try { frei = force && typeof livoHolQ === "function" && livoHolQ(simple(text)) && !!livoFacts(text, simple(text)); } catch (e) { frei = false; }
    var daily = force && !mineTr && !frei ? katalog("sure", text) : null;
    // Bedeutungssuche (ml.js): dieselbe Frage mit anderen Wörtern, Modell und Wörter sind sich einig - auch vor den eigenen Fristen
    if (!daily && force && !mineTr && !frei) daily = katalog("early", text);
    if (daily) { speak(null, daily); return daily; }
    sum = force ? rechnen(text, true) : null; // "Wie viele Zentimeter hat ein Yard?"
    if (sum) { speak(null, sum); return sum; }
    var sure = force ? wissenSure(text) || wissenEarly(text) : null;
    if (sure) { kind = window.livoKind === "talk" ? "talk" : "wissen"; speak(null, sure); return sure; } // Unterhaltung aus der Datenbank: "talk"
    // "Wann wurde das Telefon erfunden?" fragt nach der Geschichte, nicht nach dem eigenen Handyvertrag
    if (force && PAST[LANG] && PAST[LANG].test(simple(text))) {
      var past = wissenReply(text) || noted();
      if (past) { if (window.livoNoted || window.livoGuess) kind = "help:miss"; speak(null, past); return past; }
    }
    // "Wie baut man ein Regal?" ist nie eine eigene Frist: Wissen, "Meinst du …?" oder ehrlich "weiß ich nicht"
    if (wide) { var know = wissenReply(text) || noted() || wide; if (know === wide || window.livoNoted || window.livoGuess) kind = "help:miss"; speak(null, know); return know; }
    // Reihenfolge: Reise (travel.js), Tag und Termine mit Wetter (day.js), Wetter (weather.js). Ein Fehler dort darf "Frag Livo" nie lahmlegen.
    // Steht die Frage wörtlich im Katalog ("Wann ist Holz trocken?"), ist sie keine Frage nach dem Wetter
    if (force && !(window.livoKatalog && livoKatalog.has && livoKatalog.has(text))) ["livoTravel", "livoDay", "livoWeather"].some(function (f) {
      try { w = typeof window[f] === "function" ? window[f](text, simple(text)) : null; } catch (e) { w = null; }
      if (w) kind = f === "livoTravel" ? "travel" : f === "livoDay" ? "day" : "weather";
      return !!w;
    });
    if (!w) return answerNow(text, force);
    var wk = kind;
    if (lastAsk && force) lastAsk.w = true; // Reise, Tag oder Wetter: "Und in Athen?" ersetzt danach den Ort
    w.later.then(function (r) {
      var heard = document.getElementById("heard");
      if (my !== askNo || !askMode || !heard || listening) return; // oder es läuft schon die nächste Aufnahme
      if (!r) { kind = "own"; heard.textContent = answerBest(text, force, spoken, true, answerNow); lastAnswer(my, heard.textContent, kind); if (window.livoLast) { livoLast.entry = window.livoEntry; if (window.livoThumb) livoThumb(heard); } return; } // doch keine Frage nach einem Ort
      r.text = r.text.replace(/\.\.(\s|$)/g, ".$1"); // "… until 10 p.m." ohne zweiten Punkt
      heard.textContent = r.text;
      lastAnswer(my, r.text, wk);
      // Quelle der Wetterdaten (MET Norway, CC BY 4.0) nicht mehr unter der Antwort (21.12.2026 auf Wunsch) - sie steht
      // im Impressum ("Quellen und Lizenzen") und in der Datenschutzerklärung; die Lizenz erlaubt jede angemessene Stelle.
      if (r.listen && spoken) livoSay(r.text, function () { if (my === askNo && askMode && !sheet.hidden && !listening && document.getElementById("micBtn")) listen(r.text); });
      else speak(null, r.text);
    });
    return w.now;
  }
  function answerNow(text, force) {
    var A = ASK[LANG] || ASK.en;
    var s = simple(text);
    var hasQ = /[?¿]/.test(text) || (LANG === "el" && /;\s*$/.test(text)); // griechisches Fragezeichen ist ";"
    var dated = false;
    try { dated = typeof draftFrom === "function" && !!(draftFrom(text) || {}).due; } catch (e) {}
    var Q = QX[LANG] || QX.en;
    var asked = hasQ || (force && typeof livoAsks === "function" && livoAsks(s)) || A.strong.test(s) || counts(Q, s) || Q.next1.test(s) || (A.weak.test(s) && !dated);
    if (!force && !asked) return null;
    // Planen (plan.js): Brückentage, Arbeitstage, freie Tage und Wochenenden
    var plan = null;
    try { plan = force && typeof livoPlan === "function" ? livoPlan(text, s) : null; } catch (e) { plan = null; }
    if (plan) { kind = "plan"; speak(null, plan); return plan; }
    // Kalenderfragen (datefacts.js): "Wann ist Ostern?", "Wie spät ist es in New York?", "Ist morgen ein Feiertag?" …
    // Ein Fehler dort darf "Frag Livo" nie lahmlegen - dann geht es wie bisher weiter.
    var fact = null;
    try { fact = typeof livoFacts === "function" ? livoFacts(text, s) : null; } catch (e) { fact = null; }
    if (fact && fact.text) { text = fact.text; s = simple(text); } // "Was steht an Weihnachten an?": Tag als Datum eingesetzt
    else if (fact) { kind = "fact"; speak(null, fact); return fact; }
    // "Habe ich am Samstag um 18 Uhr eine Stunde frei?" - freie Zeit statt Fristen
    var F = FREE[LANG] || FREE.en;
    if (F.q.test(s) && !F.not.test(s) && !everyday(s)) { var free = freeAnswer(text, s); speak(null, free); return free; }
    // "Frag Livo" mit nur einem Stichwort ("Zahnarzt"): die passende Frist suchen, sonst wie "Was steht an?"
    var W = WHEN[LANG] || WHEN.en, onlyList = force && typeof livoGeneral === "function" && livoGeneral(s, W.stop + " " + (TOPIC_STOP[LANG] || "")), answer = force && !asked && !onlyList && !birthdayAsked(s) ? whenAnswer(s) : null;
    if (answer === W.none) answer = null;
    if (answer && notOwn(s, s)) answer = null; // "Mein Hund kratzt sich ständig" ist keine Frage nach einer eigenen Frist
    answer = answer || resolve(text, s, A, Q);
    speak(null, answer);
    return answer;
  }

  // Wissensdatenbank (wissen.js) - nur in "Frag Livo"; ein Fehler dort darf nie stören.
  // wissenReply: Antwort oder null (meldet die Frage, wenn nichts passt); wissenSure: nur fast genaue, allgemeine Treffer
  // katalog(f, text): f = "app", "sure" oder "late" - setzt auch Quelle und Erinnerungs-Angebot
  // "fisch einfrieren" fragte nach dem Wetter, "auto verkaufen" zeigte die Inspektion (Komplettprüfung, 30.12.2026): Was wörtlich im
  // Katalog steht, geht vor - außer die Wörter passen zu einer eigenen Frist ("reisepass", "handyvertrag kündigen", "wann muss mein Auto zur Inspektion").
  // "Ostern Menü", "Easter wishes": nicht das Datum. Sonst sagt das Stichwort allein, wann Ostern ist.
  var OSTER_MEHR = /(^| )(menu|spruch|spruche|gruss\S*|bedeutung|essen|brunch|lunch|dinner|breakfast|wishes|message|card|meaning|food|mesaji|sozleri|kutlamasi|yemegi|kahvaltisi)( |$)/;
  function stichwort(text) {
    var x = null, s = simple(text);
    try { x = window.livoKatalog && livoKatalog.stich ? livoKatalog.stich(text) : null; } catch (e) { return null; }
    if (!x || birthdayAsked(s) && x.mine) return null;
    try { if (typeof livoHolQ === "function" && livoHolQ(s) && livoFacts(text, s)) return null; } catch (e) { } // "Il 1 gennaio è festa": Ja, Feiertag
    if (s.indexOf(" ") < 0) { // ein Wort: "kindergeburtstag", "raumtemperatur" ja - "termin", "regen", "ostern" nein
      if (OWNC.test(s) || /^(wetter|regen|schnee|gewitter|sturm|nebel|hagel|sonne|weather|rain|snow|fog|storm|sun|καιροσ|βροχη|χιονι|ομιχλη|καταιγιδα|ηλιοσ|tiempo|lluvia|nieve|niebla|tormenta|sol|meteo|pluie|neige|orage|brouillard|soleil|tempo|pioggia|neve|nebbia|temporale|sole|weer|sneeuw|mist|onweer|zon|pogoda|deszcz|snieg|mgla|burza|slonce|chuva|nevoeiro|trovoada|hava|yagmur|kar|sis|firtina|gunes)$/.test(s)) return null;
      try { if (!/(wunsche|gruse|grusse|geld|deko|essen|menu|stollen|platzchen|filme|party|vorsatze|geschenke?|kranz|kalender|freibetrag)$/.test(s) && typeof livoFacts === "function" && livoFacts(text, s)) return null; } catch (e) { }
    }
    if (s.split(" ").length < 4 && /(^| )(ostern|easter|πασχα|pascua|paques|pasqua|pasen|wielkanoc|pascoa|paskalya)( |$)/.test(s) && !OSTER_MEHR.test(s)) try { if (typeof livoFacts === "function" && livoFacts(text, s)) return null; } catch (e) { } // "orthodoxes Ostern": das Datum
    var W = WHEN[LANG] || WHEN.en, rest = typeof livoLeft === "function" ? livoLeft(s, W.stop + " " + (TOPIC_STOP[LANG] || "")).filter(function (w) { return w.length > 1 && !/^\d+$/.test(w); }) : s.split(" ");
    var own = sortedItems().map(itemSearchText).join(" "), hit = rest.filter(function (w) { return own.indexOf(" " + w + " ") >= 0; }).length, fit = rest.length ? hit / rest.length : 0;
    var due = x.back || W.q.test(s) || (AGENDA[LANG] || AGENDA.en)[0].test(s); // "renew my passport", "kein internet": Anleitung, nicht das Datum
    if (fit >= 0.5 && due || fit === 1 && s.split(" ").length === hit) return null;
    var r = x.give(); if (r) kind = "katalog";
    return r;
  }
  function katalog(f, text) {
    var r = null;
    try { r = askMode && window.livoKatalog ? livoKatalog[f](text) : null; } catch (e) { r = null; }
    if (r) kind = f === "app" ? "about" : "katalog";
    return r;
  }
  // Allgemeine Frage mit "man" oder "Warum ist …?" (je Sprache: Muster, Ausnahmen, Satz, wenn niemand etwas weiß)
  var GENERAL = { de: [/^(wie|wo|woher|womit|warum|wieso|weshalb|was|welche[rnms]?) (?!viele? |spat |warm |kalt |heiss ).*(^| )man( |$)|^(warum|wieso|weshalb) (ist|sind|hat|haben|gibt|wird|werden) /, /(^| )(mein\S*|termine?|fristen?|heute|morgen|woche|wochenende|livo|heylivo|app|ich|feiertage?)( |$)/, "Das weiß ich leider noch nicht."], en: [/^(how|where|with what|why|what|which) (?!many |much |late |old |is |are |s ).*(^| )(one|people|you)( |$)|^why (is|are|do|does|did|has|have|was|were) /, /(^| )(my|mine|appointments?|deadlines?|reminders?|today|tomorrow|week|weekend|livo|heylivo|app|i|we|holidays?|are you|do you|can you|did you|will you|have you|would you)( |$)/, "Unfortunately I don't know that yet."], el: [/^(γιατι|πωσ|που) (ειναι|εχει|εχουν|γινεται|γινονται|κανει|κανουν|λεμε|λενε|τρωμε) |^ποσ(α|οι|εσ|ουσ) (μετρα|κιλα|χιλιομετρα|εκατοστα|λιτρα|γραμμαρια|τονουσ|θερμιδεσ|λεπτα|δευτερολεπτα|χρονια|ποδια|δοντια|ανθρωποι|κατοικουσ|κατοικοι|χωρεσ|παικτεσ|γλωσσεσ) (?!.*(^| )εχω( |$))|^τι αξιζει /, /(^| )(μου|μασ|ραντεβου|προθεσμι\S*|υπενθυμισ\S*|σημερα|αυριο|εβδομαδα|σαββατοκυριακο|livo|heylivo|λιβο|εφαρμογη|εχω|αργι\S*|εισαι|κανεισ)( |$)/, "Δυστυχώς δεν το ξέρω ακόμα."], es: [/^(por que|como|donde) (es|son|esta|estan|hay|tiene|tienen|se) |^(se me ha|quiero (hacer|cocinar|preparar)|se ha (roto|estropeado|averiado)|me (he (quemado|cortado|caido|hecho|dado|torcido|roto)|duele|duelen|pica|pican|encuentro)|no me (va|funciona|carga|arranca)|no (funciona|arranca|enciende)) |^cuant(os|as) (metros|kilos|kilometros|centimetros|litros|gramos|toneladas|calorias|minutos|segundos|anos|patas|dientes|personas|habitantes|paises|jugadores|idiomas) (?!.*(^| )tengo( |$))/, /(^| )(mi|mis|nuestr\S*|citas?|plazos?|recordatorios?|hoy|manana|semana|livo|heylivo|app|tengo|festivos?|eres|puedes|estas)( |$)/, "Lo siento, eso todavía no lo sé."], fr: [/^(pourquoi|comment|ou) (est|sont|a|ont|y a-t-il|se|s'|le|la|les|on) ?|^((je me suis|je m'(etais|appelle)?) ?(brule|coupe|cogne|fait|tordu|casse)|j'ai (mal|vomi|la|de la fievre)|(je veux|je voudrais) (faire|cuisiner|preparer)|comment (se |me |m'|s')?[a-z]+(er|ir|re) |combien de temps (?!.*(^| |')(mon|ma|mes|avant|jusqu)[ ']?)|combien de temps avant \S+(er|ir|re) |combien d'? ?alcool |.*mot de passe|(que|quoi) (dire|offrir|repondre|cuisiner|mettre|porter) |idees? |(mon|ma|mes|notre) (bebe|chat|chatte|chien|chienne|fils|fille|enfants?|lapin|voisins?|plantes?) (pleure|fait|font|mange|boit|dort|a|ont|perd|perdent|refuse|crie|tousse|vomit|aboie|griffe|tire|se) (?!.*(rendez-vous|rdv|vaccin|ecole|anniversaire))|(mon|ma|mes) .*(est|sont) (casse|cassee|en panne|bouche|bouchee|tombe|tombee)|.*(ne marche|ne fonctionne|ne veut|ne demarre|ne s'allume|ne charge|ne mange|ne dort|ne boit|ne va|n'a|n'arrive)( plus| pas)|j'ai (oublie|perdu|casse) (mon|ma|mes|le|la|les) |(mon|ma|mes|on m').*(a|ont) (ete )?(vole|voles|volee|pirate|perdu|disparu)|.*me (gratte|demange|fait mal)|combien (de|d') ?(metres|kilos|kilometres|centimetres|litres|grammes|tonnes|calories|minutes|secondes|ans|pattes|dents|personnes|habitants|pays|joueurs|langues) (?!.*(^| )j'ai( |$)))/, /(^| )(rendez-vous|rdv|echeances?|rappels?|aujourd'hui|demain|semaine|livo|heylivo|app|appli|feries?|es-tu|peux-tu|etes-vous|pouvez-vous)( |$)/, "Désolé, je ne le sais pas encore."], it: [/^(perche|come|dove|dov) (e|sono|ha|hanno|si|il|lo|la|i|gli|le|c) ?|^(mi sono (bruciat|tagliat|fatt|stort|rott|scottat)\S*|ho (mal|male|la febbre|vomitato|perso|dimenticato|rotto|un dolore|una bolla)|(voglio|vorrei) (fare|cucinare|preparare)|(il mio|la mia|i miei|le mie|mio|mia) .*(e|sono) (rott[oaie]|guast[oaie]|bloccat[oaie]|cadut[oaie]|intasat[oaie]|otturat[oaie]|stat[oaie] rubat[oaie]|ammuffit[oaie])|.*non (funziona|funzionano|va|parte|si accende|carica|scarica|mangia|dorme|beve|si apre|si chiude|scalda|raffredda)( piu)?|(mio|mia|il mio|la mia|il nostro) (figlio|figlia|bambino|bambina|neonato|bebe|gatto|gatta|cane|coniglio|vicino|marito|moglie) (piange|fa|mangia|beve|dorme|ha|perde|rifiuta|grida|tossisce|vomita|abbaia|graffia|tira|si|russa) (?!.*(appuntamento|vaccin|scuola|compleanno))|.*mi (prude|brucia|fa male|fanno male)|.*password|che cosa (dire|regalare)|cosa (dico|regalo|cucino|metto|scrivo|indosso) |idee? |come (si |mi )?[a-z]+(o|are|ere|ire|arsi|are) |quanto tempo prima (?!.*(mio|mia))|quant[oaie] ?(metri|chili|chilometri|centimetri|litri|grammi|tonnellate|calorie|minuti|secondi|anni|zampe|denti|persone|abitanti|paesi|giocatori|lingue|cucchiai|cucchiaini|tazze) (?!.*(^| )(ho|mancano|restano)( |$)))/, /(^| )(appuntament[oi]|scadenz[ae]|promemoria|oggi|domani|settimana|livo|heylivo|app|festiv[oi]|puoi|sei)( |$)/, "Mi dispiace, questo non lo so ancora."], nl: [/^(waarom|hoe|waar) (is|zijn|heeft|hebben|wordt|worden|komt) |^(ik (heb (me |een |erge |veel |geen |zo n |mijn \S+ )?(verbrand|teek|ruimte|jeuk|diep|gesneden|gestoten|gebroken|verstuikt|koorts|jeuk|pijn|overgegeven|last|hoofdpijn|buikpijn|keelpijn|dorst|honger)|wil (?!.*(afspraak|herinner)).*(maken|koken|bakken)|ben (mijn|de|het) .*(kwijt|vergeten))|(mijn|de|het|onze) .*(is|zijn) (kapot|stuk|verstopt|(in|op) .*gevallen|gevallen|nat|vol|hard|traag|gehackt|gestolen|beschimmeld|kwijt)|.*doet het niet|er zit(ten)? |.*(slaan|slaat|valt) steeds |de baby |.*(werkt|werken|gaat|laadt|start|eet|slaapt|drinkt|opent|sluit) (niet|niet meer)|(mijn|onze) (baby|kat|poes|hond|konijn|zoon|dochter|kind|kinderen|buurman|buurvrouw|buren|man|vrouw|plant|planten) (huilt|doet|eet|drinkt|slaapt|heeft|hebben|verliest|weigert|schreeuwt|hoest|braakt|spuugt|blaft|krabt|trekt|snurkt|maakt|krijgt) (?!.*(afspraak|vaccin|prik|school|verjaardag|jarig))|.*(jeukt|brandt|doet (me )?(pijn|zeer))|.*wachtwoord|wat (zeg|geef|kook|trek|schrijf|doe|zal ik koken) |idee(en)? |hoe (?!laat|lang|oud|vaak|veel)\S+ (ik|je|men) |hoe lang van tevoren (?!.*mijn)|hoeveel (meter|kilo|kilometer|centimeter|liter|gram|ton|calorieen|minuten|seconden|jaar|poten|tanden|mensen|inwoners|landen|spelers|talen|eetlepels|theelepels|kopjes) (?!.*(^| )(heb ik|nog|tot)( |$)))/, /(^| )(afspra(ak|ken)|deadlines?|termijn(en)?|herinner\S*|vandaag|morgen|week|livo|heylivo|app|feestdag(en)?|kun je|kan je|ben je|bent u)( |$)/, "Sorry, dat weet ik nog niet."], pl: [/^(dlaczego|czemu|jak|skad) (jest|sa|ma|maja|powstaje|powstaja|sie) |^((oparzylem|oparzylam|skaleczylem|skaleczylam|uderzylem|uderzylam|skrecilem|skrecilam|zlamalem|zlamalam|zatrulem|zatrulam|zapomnialem|zapomnialam|zgubilem|zgubilam|nie moge|zlapalem|zlapalam|wylalem|wylalam|rozlalem|rozlalam|poplamilem|poplamilam|zaciolem|zacielam) |mam (?!.*(spotkanie|termin|wizyt|umow|przypomn)).*(goraczke|bol|biegunke|katar|kaszel|zgage|kleszcza|swedzenie|zakwasy|czkawke|dosc|malo miejsca|gosci|siniak|pryszcz|alergie|kaca|wszy|myszy|mrowki|plesn)|chce (?!.*(termin|przypomn|spotkanie)).*(zrobic|ugotowac|upiec|schudnac|oszczedzac)|(moj|moja|moje|nasz|nasza|nasze) (dziecko|pies|kot|syn|corka|sasiad|sasiadka|sasiedzi|maz|zona|krolik|kwiat|roslina|rosliny|niemowle) (?!.*(wizyt|szczepi|termin|urodzin|przypomn))|.*(nie (dziala|dzialaja|odpala|wlacza sie|laduje|laduje sie|je|spi|pije|otwiera sie|zamyka sie|grzeje|chlodzi)|zepsul\S*|zatkal\S*|zapchal\S*|zepsut\S*|zatkan\S*|zapchan\S*|splesnial\S*|smierdzi|wpadl\S*|przecieka|cieknie|swedzi|piecze|boli|bola|puchnie|spuchl\S*)( |$)|.*haslo|co (powiedziec|podarowac|ugotowac|ubrac|napisac|zrobic|robic|zalozyc|na obiad|na kolacje) ?|pomysl|jak (?!dlugo|czesto|pozno)(sie )?\S+c( |$)|ile (metrow|kilo|kilogramow|kilometrow|centymetrow|litrow|gramow|ton|kalorii|minut|sekund|nog|zebow|ludzi|osob|mieszkancow|krajow|graczy|jezykow|lyzek|lyzeczek|szklanek) (?!.*(^| )(mam|zostalo|do)( |$)))/, /(^| )(termin\S*|wizyt\S*|spotkani\S*|przypomni\S*|dzis|dzisiaj|jutro|tydzien|tygodni\S*|livo|heylivo|aplikacj\S*|czy mozesz|jestes|potrafisz)( |$)/, "Niestety tego jeszcze nie wiem."], pt: [/^(porque|por que|como|onde) (e|sao|esta|estao|fica|ficam|ha|tem|se) |^quant(os|as) (metros|quilos|quilometros|centimetros|litros|gramas|toneladas|calorias|minutos|segundos|anos|patas|dentes|pessoas|habitantes|paises|jogadores|linguas) (?!.*(^| )tenho( |$))/, /(^| )(meu|minha|meus|minhas|noss\S*|consultas?|prazos?|lembretes?|hoje|amanha|semana|livo|heylivo|app|tenho|feriados?|pode|voce)( |$)/, "Lamento, isso ainda não sei."], tr: [/^(neden|nicin|niye) |(^| )(nedir|ne demek|nasil (yapilir|olusur|calisir|hesaplanir|soylenir)|nerede (bulunur|yapilir))( |$)|(^| )kac (metre|kilo|kilometre|santimetre|litre|gram|ton|kalori|dakika|saniye|yil|ayak|bacak|bacagi|disi|dis|kisi|insan|ulke|oyuncu|dil)( |$)/, /(^| )(benim|bizim|randevu\S*|termin\S*|hatirlatma\S*|bugun|yarin|hafta\S*|livo|heylivo|uygulama|tatil\S*|\S{3,}(im|um|imiz|umuz))( |$)/, "Üzgünüm, bunu henüz bilmiyorum."] };
  // Fragen, die nie die eigenen Fristen meinen: "Lohnt sich …", "Was ist besser …", "Was passiert, wenn …", "Brauche ich für …"
  var WORLD = {
    de: /^(?!.*(^| )(termin|appointment|deadline|ραντεβου|cita|rendez-vous|rendez vous|appuntamento|afspraak|wizyta|consulta|randevu)\S*( |$))\S+ \S+ .*(^| )(was (tun|jetzt|nun)|was (kann|soll|muss) ich (jetzt )?(tun|machen)|was mache ich)$|^((lohnt|rechnet|rentiert) (es )?sich |was ist (besser|gesunder|grosser|kleiner|schneller|teurer|billiger|gunstiger|schwerer|leichter|alter|hoher|langer) |was passiert (mir )?(wenn|falls|mit) |(brauche?|benotige) ich (fur|in|im|auf|bei) )/,
    en: /^(?!.*(^| )(termin|appointment|deadline|ραντεβου|cita|rendez-vous|rendez vous|appuntamento|afspraak|wizyta|consulta|randevu)\S*( |$))\S+ \S+ .*(^| )(what (now|next)|what (should|can|do|must) i do)$|^(is it worth |is an? .* worth it$|what is (better|healthier|bigger|smaller|faster|cheaper|heavier|older|taller|longer) |what happens (if|when) |do i need .* (for|in|to) )/,
    el: /^(?!.*(^| )(termin|appointment|deadline|ραντεβου|cita|rendez-vous|rendez vous|appuntamento|afspraak|wizyta|consulta|randevu)\S*( |$))\S+ \S+ .*(^| )(τι (να )?κανω|τι πρεπει να κανω)$|^(αξιζει (να|ενα|μια|το|η) |τι ειναι (καλυτερο|πιο) |τι γινεται αν |τι συμβαινει αν )/,
    es: /^(?!.*(^| )(termin|appointment|deadline|ραντεβου|cita|rendez-vous|rendez vous|appuntamento|afspraak|wizyta|consulta|randevu)\S*( |$))\S+ \S+ .*(^| )que (hago|puedo hacer|hay que hacer)$|^((vale|merece) la pena |que es (mejor|mas) |que pasa si )/, fr: /^(?!.*(^| )(termin|appointment|deadline|ραντεβου|cita|rendez-vous|rendez vous|appuntamento|afspraak|wizyta|consulta|randevu)\S*( |$))\S+ \S+ .*(^| )que (faire|dois je faire|puis je faire)$|^((est ce que )?ca vaut (la peine|le coup) |qu est ce qui est (mieux|plus) |que se passe t il si )/,
    it: /^(?!.*(^| )(termin|appointment|deadline|ραντεβου|cita|rendez-vous|rendez vous|appuntamento|afspraak|wizyta|consulta|randevu)\S*( |$))\S+ \S+ .*(^| )(che )?cosa (faccio|posso fare|devo fare|fare)$|^(vale la pena |conviene |cosa e (meglio|piu) |cosa succede se )/, nl: /^(?!.*(^| )(termin|appointment|deadline|ραντεβου|cita|rendez-vous|rendez vous|appuntamento|afspraak|wizyta|consulta|randevu)\S*( |$))\S+ \S+ .*(^| )wat (nu|moet ik doen|kan ik doen|te doen)$|^(is het de moeite waard |loont |wat is (beter|gezonder|groter|kleiner|sneller|goedkoper) |wat gebeurt er als )/,
    pl: /^(?!.*(^| )(termin|appointment|deadline|ραντεβου|cita|rendez-vous|rendez vous|appuntamento|afspraak|wizyta|consulta|randevu)\S*( |$))\S+ \S+ .*(^| )co (robic|zrobic|mam zrobic|teraz)$|^(czy (warto|oplaca sie) |co jest (lepsze|zdrowsze|wieksze|szybsze|tansze) |co sie stanie (jesli|gdy|jak) )/, pt: /^(?!.*(^| )(termin|appointment|deadline|ραντεβου|cita|rendez-vous|rendez vous|appuntamento|afspraak|wizyta|consulta|randevu)\S*( |$))\S+ \S+ .*(^| )o que (faco|posso fazer|devo fazer|fazer)$|^((vale|compensa) a pena |o que e (melhor|mais) |o que acontece se )/,
    tr: /^(?!.*(^| )(termin|appointment|deadline|ραντεβου|cita|rendez-vous|rendez vous|appuntamento|afspraak|wizyta|consulta|randevu)\S*( |$))\S+ \S+ .*(^| )ne (yapmaliyim|yapabilirim|yapayim|yapacagim)$|^(hangisi (daha )?|.* (deger mi|daha iyi mi)$)/
  };
  // Wissensfrage, zu der niemand etwas weiß ("Was ist schwerer …?"): "Das weiß ich leider noch nicht." statt "Das geht leider nicht."
  var KNOW = { de: /^(was ist|was sind|wie kommt|wie kommen|wie funktionier\S*|wie entsteh\S*|was bedeutet|wer|warum|wieso|weshalb|wie nennt|wie heisst|wie heissen|woraus|wofur|woher|unterschied) /, en: /^(what is|what are|what's|how does|how do|who|why|which|where does) /, el: /^(τι ειναι|τι σημαινει|ποιοσ|ποια|ποιο|γιατι|πωσ λειτουργει|απο που) /, es: /^(que es|que son|quien|por que|como funciona|cual es|cuales son|de donde) /, fr: /^(qu'est|qui|pourquoi|comment fonctionne|quel|quelle|quels|quelles|d'ou) ?/, it: /^(che cos|cos'e|cosa sono|chi|perche|come funziona|qual|quali|da dove) ?/, nl: /^(wat is|wat zijn|wie|waarom|hoe werkt|welke|welk|waar komt) /, pl: /^(co to|czym jest|kto|dlaczego|jak dziala|jaki|jaka|jakie|skad) /, pt: /^(o que e|o que sao|quem|porque|por que|como funciona|qual|quais|de onde) /, tr: /(^| )(nedir|kim|kimdir|neden|nicin|nasil calisir|hangi|hangisi)( |$)/ };
  var ASKW = /^(was|wer|wie|wo|warum|wieso|weshalb|woher|womit|woran|welche\S*|unterschied|what\S*|who|how|where|why|which|τι|ποι\S*|πωσ|που|γιατι|que|quien|como|donde|por que|cual\S*|qu\S*|comment|ou|pourquoi|che|cosa|chi|come|dove|perche|wat|wie|hoe|waar\S*|welke?|co|kto|jak\S*|gdzie|dlaczego|quem|onde|porque|o que) |(^| )(nedir|nasil|neden|kim|hangi|nerede|kac)( |$)/;
  window.livoKnow = function (s, wide) { return GENERAL[LANG] && ((KNOW[LANG] && KNOW[LANG].test(s)) || (wide && ASKW.test(s))) ? GENERAL[LANG][2] : ""; }; // wide: für help.js, wenn alles andere nichts gefunden hat
  // "Welche Käfer gibt es?": eine Wissensfrage, keine Suche in den eigenen Fristen
  var KINDS = { de: /^welche[rs]? .*\S (gibt es|existieren)( |$)/, en: /^(what|which) .*\S (are there|exist)( |$)/, el: /^ποι[αεο]\S* .*\S υπαρχουν( |$)/, es: /^(que|cuales) .*\S (hay|existen)( |$)/, fr: /^quel(le)?s? .*\S (existent|y a-t-il|existe-t-il)( |$)/, it: /^qual[ie] .*\S (ci sono|esistono)( |$)/, nl: /^welke? .*\S (zijn er|bestaan er|bestaan)( |$)/, pl: /^jakie .*\S istnieja( |$)|^jakie (sa|istnieja) \S/, pt: /^(que|quais) .*\S (existem|ha)( |$)/, tr: /^hangi .*\S (var|vardir)( |$)/ };
  function kinds(s) {
    var h = window.livoHelpTexts && livoHelpTexts()[LANG];
    if (!h || !KINDS[LANG] || !KINDS[LANG].test(s) || /vertra|contra|συμβολ|umow|sozlesme|rechnung|bills|invoice|fatura|factur|fattur|rachun|λογαριασ/.test(s)) return false;
    var w = s.replace(/ (gibt es|are there|y a-t-il|ci sono|zijn er|bestaan er)( |$)/, " "), first = w.indexOf(" ");
    return !new RegExp("(^|\\s)(?:" + h.obj + "|\\d+)(\\s|$)").test(w.slice(first)) && whenFit(s) <= 0;
  }
  function general(text) {
    var g = GENERAL[LANG], s = simple(text);
    try { if (typeof livoRest === "function" && livoRest(s)) return ""; } catch (e) { } // "Combien de temps avant minuit ?" rechnet datefacts.js
    try { return askMode && g && (g[0].test(s) || (WORLD[LANG] && WORLD[LANG].test(s)) || kinds(s)) && !g[1].test(s) && !(window.livoPlaces && livoPlaces.use() && livoPlaces.isWeather(s)) ? g[2] : ""; } catch (e) { return ""; }
  }
  function land(text) {
    var r = null;
    try { r = askMode && window.livoLand ? livoLand.answer(text) : null; } catch (e) { r = null; }
    // "Wie heißt die griechische Hauptstadt?": Eigenschaftswort statt Land (wo.js)
    try { if (!r && askMode && window.livoLand && window.livoWoAdj && /(^| )(hauptstadt|wahrung|capital|currency|πρωτευουσα|νομισμα|moneda|capitale|monnaie|devise|moneta|valuta|hoofdstad|munt|stolica|stolice|waluta|moeda|baskenti?|para birimi)( |$)/.test(simple(text)) && (r = livoWoAdj(text))) r = livoLand.answer(r); } catch (e) { r = null; }
    r = r || null;
    if (r) kind = "land";
    return r;
  }
  function rechnen(text, loose) {
    var r = null;
    try { r = askMode && !loose && window.livoBuendnis ? livoBuendnis(text) : null; if (r) { kind = "calc"; return r; } } catch (e) { r = null; } // "Welche Länder sind in der EU?" (buendnis.js), auch wenn die Frage wörtlich im Katalog steht
    try { r = askMode && !loose ? (window.livoLogik && livoLogik(text)) || (window.livoDinge && !(window.livoKatalog && livoKatalog.said(text) && !/(vollmond|neumond|wo wohnt)/.test(simple(text))) && livoDinge(text)) || null : null; } catch (e) { r = null; } // "Was ist die Hälfte von 50?", "Ich bin 1980 geboren, wie alt bin ich?" (logik.js)
    try { var zahl = !r && askMode && !loose && window.livoZahlwort ? livoZahlwort(text, LANG) : text; if (zahl !== text) r = (window.livoLogik && livoLogik(zahl)) || (window.livoDinge && livoDinge(zahl)) || null; } catch (e) { r = null; } // "doksanın yarısı kaç"
    try { r = r || (askMode && typeof livoRechnen === "function" ? livoRechnen(text, loose) : null); } catch (e) { r = null; }
    if (r) kind = "calc";
    return r;
  }
  // Nicht gewusst, aber zum Lernen gemeldet (wissen.js): ehrlich sagen, ohne die Antwort zu versprechen - der Ablauf
  // livo-wissen.yml läuft jede Nacht (bis 29.12.2026 nur montags) und findet nicht zu jeder Frage etwas (seit 24.12.2026)
  var LEARN = {
    de: "Das weiß ich noch nicht. Ich merke mir deine Frage und lerne jeden Tag dazu. Vielleicht kann ich sie dir schon bald beantworten.",
    en: "I don't know that yet. I'll remember your question, and I learn something new every day. Maybe I can answer it soon.",
    el: "Αυτό δεν το ξέρω ακόμα. Κρατάω την ερώτησή σου και μαθαίνω κάθε μέρα. Ίσως μπορέσω να σου απαντήσω σύντομα.",
    es: "Eso todavía no lo sé. Me guardo tu pregunta y aprendo algo nuevo cada día. Quizá pueda responderte pronto.",
    fr: "Je ne le sais pas encore. Je retiens votre question et j'apprends chaque jour. Je pourrai peut-être y répondre bientôt.",
    it: "Questo non lo so ancora. Mi segno la tua domanda e imparo ogni giorno. Forse potrò risponderti presto.",
    nl: "Dat weet ik nog niet. Ik onthoud je vraag en leer elke dag bij. Misschien kan ik hem binnenkort beantwoorden.",
    pl: "Tego jeszcze nie wiem. Zapamiętam twoje pytanie i uczę się codziennie. Może wkrótce na nie odpowiem.",
    pt: "Isso ainda não sei. Vou guardar a sua pergunta e aprendo todos os dias. Talvez consiga responder em breve.",
    tr: "Bunu henüz bilmiyorum. Sorunu aklımda tutuyorum ve her gün yeni şeyler öğreniyorum. Belki yakında cevaplayabilirim."
  };
  var PAST = { de: /^wann (wurde|wurden|starb|entstand|lebte)(?!.* mein)/, en: /^when (was|were|did) (?!.*my ).*(invented|built|founded|born|discovered|die)$/, el: /^ποτε (εφευρεθηκε|χτιστηκε|ιδρυθηκε|γεννηθηκε|πεθανε|ανακαλυφθηκε|εγινε)(?!.* μου( |$))/, es: /^cuando (se (invento|construyo|fundo|descubrio)|nacio|murio|fue)(?!.* (mi|mis)( |$))/, fr: /^quand (a (ete )?(invente|construit|fonde|decouvert)|est (ne|nee|mort|morte)|etait|fut)(?!.* (mon|ma|mes)( |$))/, it: /^quando (fu|e stat[oa]|furono|sono stat[ie]|e nat[oa]|e mort[oa]|nacque|mori|venne|cadde)(?!.* (mio|mia|miei|mie)( |$))/, nl: /^(wanneer|in welk jaar) (was|waren|werd|werden|is .*(geboren|gestorven|uitgevonden|gebouwd|ontdekt|gevallen)|stierf|viel|begon)(?!.* (mijn|onze)( |$))/, pl: /^(kiedy|w ktorym roku) (byl|byla|bylo|byly|powstal\S*|umarl\S*|zmarl\S*|urodzil\S*|wynaleziono|zbudowano|odkryto|upadl\S*|zaczel\S*|skonczyl\S*|zatonal)(?!.* (moj|moja|moje|nasz|nasza|nasze)( |$))/, pt: /^quando (foi (inventad|construid|fundad|descobert)\S*|se inventou|nasceu|morreu|foi)(?!.* (meu|minha|meus|minhas)( |$))/, tr: /ne zaman (icat|kuruldu|kesfedildi|dogdu|yapildi|insa|bitti|basladi|yikildi|batti|oldu|oldu mu|cikti)( |$)|hangi yil(da)? (icat|kuruldu|kesfedildi|dogdu|yapildi|insa|bitti|basladi|yikildi|batti)( |$)/ };
  // Vorher fragen, ob etwas Ähnliches gemeint war: "Meinst du: „…?“" - "Ja" (talk.js) stellt diese Frage
  var askedText = "";
  var WHYQ = /^(warum|wieso|weshalb|why|how come|γιατι|por que|pourquoi|perche|waarom|dlaczego|czemu|porque|neden|nicin|niye) /;
  function noted() {
    var g = null;
    try { g = askMode && window.livoKatalog ? livoKatalog.guess(askedText, window.livoNoted) : null; } catch (e) { g = null; }
    if (g) { window.livoGuess = g; return g.t; }
    return window.livoNoted ? LEARN[LANG] || LEARN.en : "";
  }
  function wissenReply(text) {
    window.livoNoted = false;
    var r = katalog("late", text);
    if (r) return r;
    try { r = askMode && window.livoWissen ? livoWissen.reply(text, function () { return katalog("ml", text); }) : null; } catch (e) { r = null; }
    if (r) kind = window.livoKind === "talk" ? "talk" : window.livoKind === "katalog" ? "katalog" : "wissen";
    return r;
  }
  function wissenEarly(text) {
    try { return askMode && window.livoWissen && livoWissen.early ? livoWissen.early(text) : null; } catch (e) { return null; }
  }
  function wissenSure(text) {
    try { return askMode && window.livoWissen && livoWissen.sure ? livoWissen.sure(text) : null; } catch (e) { return null; }
  }

  // Welche Frage, welcher Zeitraum? Reihenfolge zählt: Besonderes vor Allgemeinem
  // ("übernächste Woche" vor "nächste Woche", "am 17. Januar" ist ein Tag, "im Januar" ein Monat).
  function bareWords(s) { // Zahl der Wörter ohne Zahlen, Monate und Wochentage
    var L = (typeof LEX !== "undefined" && LEX[LANG]) || {}, d = {};
    [L.weekdays, L.months].forEach(function (o) { Object.keys(o || {}).forEach(function (w) { d[plain(w)] = 1; }); });
    return s.split(/[^\p{L}\d']+/u).filter(function (w) { return w && !/^\d/.test(w) && !d[w]; }).length;
  }
  // Wörter, die nach dem eigenen Kalender fragen (0: immer, 1: nur in kurzen Fragen) - dann keine Gegenprobe
  var AGENDA = {
    de: [/(termin|frist|(^| )(uber)?fallig|anstehen|ansteht|eingetragen|geplant|geburtstag|erinner|kalender|ablauf|lauft (.* )?ab( |$))/, /(^| )(passiert|machen|mache|tun|los|steht|stehen|an|vor|programm|wichtig\S*)( |$)/],
    en: [/(appointment|deadline|(^| )(over)?due( |$)|schedul|planned|birthday|remind|calendar|expir|coming up)/, /(^| )(happens|do|on|happening|up|plans?|events?|important)( |$)/],
    el: [/(ραντεβου|προθεσμι|ληγ|ληξ|γενεθλι|υπενθυμ|ημερολογι|εκκρεμ|προγραμματισ)/, /(^| )(γινεται|κανω|πρεπει|εχω|εχουμε|υπαρχει|υπαρχουν|παιζει|προγραμμα)( |$)/],
    es: [/((^| )citas?( |$)|plazo|venc|pendiente|agenda|cumple|recordator|calendario|caduc|previst)/, /(^| )(hacer|debo|hay|tengo|tenemos|toca|programa|planes|pasa)( |$)/],
    fr: [/(rendez|(^| )rdv|echeance|prevu|agenda|anniversaire|rappel|expir|calendrier|en retard)/, /(^| )(dois-je|faire|passe-t-il|y a|y a-t-il|qu'y a-t-il|programme|passe|important\S*)( |$)/],
    it: [/(appuntament|scad|agenda|complean|promemoria|previst|calendario|in ritardo)/, /(^| )(devo|fare|c'e|ci sono|programma|succede|importante)( |$)/],
    nl: [/(afspra|deadline|verloop|verval|verjaar|agenda|gepland|herinner|kalender|te laat)/, /(^| )(moet|doen|staat|staan|programma|gebeurt|is er)( |$)/],
    pl: [/(termin|wizyt|uplywa|mija|zaplanow|urodzin|przypom|kalendarz|zaleg)/, /(^| )(musze|robic|mam|mamy|jest|sa|dzieje|plan\S*)( |$)/],
    pt: [/(consulta|compromiss|prazo|venc|agenda|aniversari|lembret|previst|calendario|atrasad|expir)/, /(^| )(fazer|devo|ha|tenho|temos|programa|acontece)( |$)/],
    tr: [/(randevu|tarih|dogum gun|hatirlat|takvim|doluyor|bitiyor|gecik|planl)/, /(^| )(yapmam|yapmaliyim|var|yok|oluyor|program\S*)( |$)/]
  };
  // Fragen, die nie den eigenen Kalender meinen (26.12.2026): "Wie verkaufe ich mein Auto?", "Was hilft gegen Halsweh?",
  // "Was ist ein Hybridauto?" - auch wenn eine eigene Frist ein Wort davon im Titel hat
  var EVERYDAY = {
    de: /^(und |also )?(wie (?!viel|lang|spat|oft|sieht|voll|ist |sind |lauft|steht|weit|war)|was (hilft|bedeutet|heisst|kostet|braucht|brauche|bringt|ist eine? |sind )|was (mache|tue|kann|soll) (ich|man) (gegen|mit|wenn|bei)|was schenk|wann (wurden?|war|waren|fiel|begann|endete) (?!(.* )?(ich|mein\S*|wir|unser\S*)( |$))|wie oft (sollte?|muss|darf|kann) |welche\S* \S+ (hilft|helfen|braucht|brauche|ist|sind|passt|passen) |(kann|darf|muss|soll|sollte) man )|(^| )was (tun|jetzt)$/,
    en: /^(and |so )?(how (?!many|long|late|often|busy|full|is |are |does my|do my|far|soon|about)|what (helps|does|causes|costs|is an? |(do|should|can) i (cook|bake|pack|wear|buy|give|write)|do i do (if|when|with|about|against)|should i do (if|when|with|about)|happens (if|when))|(can|may|should) (you|one) |do i (have|need) to (?!do |pay )|how often (should|do i|does|can) |when (did|was|were) (?!(.* )?(i|my|we|our)( |$))|how much (does|is) )/,
    el: /^(και )?(πω[σς] (?!ειναι|παει|φαινεται)|τι (βοηθαει|βοηθα|σημαινει|κοστιζει|χρειαζεται|χρειαζομαι|προσεχω|ειναι (ενα[σς]?|μια) |κανω (με|αν|οταν|για)( |$))|επιτρεπεται |κανει να |καθε ποτε )/,
    es: /^(y )?(como (?!esta |estan |es |va |tengo )|que (ayuda|significa|cuesta|necesita|necesito|es una? |hago (si|con|contra|cuando)|se (hace|escribe|puede))|se puede |a que se |en que me |cuanto (cuesta|es |tarda|dura (?!mi ))|cada cuanto |cuando (fue|cayo|empezo|termino|se fundo) (?!(.* )?mi )|que \S+ necesita )/,
    fr: /^(et )?(comment (?!est |sont |va |se presente)|(que|quoi) (faire|signifie|coute)|qu'est-ce qu'une? |qu'est-ce qui (aide|provoque)|combien (coute|ca coute)|(peut|doit|faut)-(on|il) |est-ce qu'on (peut|doit)|on peut |il faut |a quelle frequence |tous les combien |quand (a ete|a eu lieu|a commence|est tombe) (?!(.* )?(mon|ma|mes) )|combien de fois )/,
    it: /^(e )?(come (?!e |sono |va |sta |si presenta)|(che )?cosa (aiuta|significa|serve|faccio (se|con|contro|quando))|che cos'e una? |cos'e una? |quanto costa|si puo |si deve |bisogna |ogni quanto )/,
    nl: /^(en )?(hoe (?!veel|lang|laat|ziet|vol|is |zijn |staat)|wat (helpt|betekent|kost|is een |zijn |doe ik (als|met|tegen|bij))|(kan|mag|moet) je |welke? \S+ (helpt|heb ik nodig|is|zijn) )/,
    pl: /^(a |i )?(jak (?!dlugo|wyglada|jest |sa |pozno|daleko)|co (pomaga|oznacza|znaczy|to jest|to sa|zrobic|robic (z|gdy|kiedy|jesli|przy))|ile kosztuje|czy (mozna|trzeba|wolno) )/,
    pt: /^(e )?(como (?!esta |estao |e |vai |fica )|(o )?que (ajuda|significa|custa|e uma? |faco (se|com|contra|quando)|fazer (se|com|contra|quando))|quanto custa|(pode|deve)-se |e preciso |com que frequencia |de quanto em quanto )/,
    tr: /((^| )(ne iyi gelir|ne demek|ne ise yarar|ne kadar tutar|nedir|ne siklikla)( |$))|(^| )nasil (?!gorun|gec)\S+/
  };
  // "Was kann ich im April im Garten machen?" - ein Monat, aber keine Frage nach dem Kalender
  var GARDEN = /(^| )(im garten|in the garden|στον κηπο|en el (jardin|huerto)|(au|dans le) jardin|(in|nel) giardino|in de tuin|w ogrodzie|(no|na) (jardim|horta)|bahcede)(?=[ ?;,.]|$)/;
  function everyday(s) { return askMode && s.split(" ").length > 3 && !SHOW.test(s) && !(AGENDA[LANG] || AGENDA.en)[0].test(s.replace((BDAY[LANG] || BDAY.en).q, "")) && ((EVERYDAY[LANG] || EVERYDAY.en).test(s.replace(/[?¿!;,.]/g, "").trim()) || GARDEN.test(s)); }
  // Passt eine gefundene Frist wirklich? Entweder genug gleiche Wörter oder ein Titelwort steckt in der Frage ("Stromrechnung" - "Rechnung")
  // oder die Frage ist in der Ich-Form ("Muss ich diese Woche etwas bezahlen?")
  var I_FORM = {
    de: /(^| )(ich|wir)( |$)/, en: /(^| )(i|we)( |$)/, el: /(^| )(πρεπει να \S+ω|εχω|πληρωνω)( |$)/, es: /(^| )(tengo|debo|tenemos|pago)( |$)/,
    fr: /(^| )(je|j'ai|dois-je|ai-je|on doit)( |$)/, it: /(^| )(devo|ho|dobbiamo|pago)( |$)/, nl: /(^| )(ik|we|wij)( |$)/,
    pl: /(^| )(musze|mam|musimy|place)( |$)/, pt: /(^| )(tenho|devo|temos|pago)( |$)/, tr: /(gerekiyor|lazim|m[ae]liyim|[iu]m)( |$)/
  };
  function fits(s) {
    if (whenFit(s) >= 0.2 || (whenHits(s) || []).typo || (I_FORM[LANG] || I_FORM.en).test(s.replace(/[?¿!;]/g, " "))) return true;
    var toks = s.split(/[^\p{L}\d]+/u);
    return (whenHits(s) || []).some(function (it) { return toks.some(function (t) { return t.length >= 7 && itemSearchText(it).indexOf(" " + t) >= 0; }) || plain(localTitle(it) + " " + it.title).split(/[^\p{L}\d]+/u).some(function (w) {
      return w.length >= 5 && toks.some(function (t) { return (t.length > w.length && t.slice(-w.length) === w) || (t.length >= 4 && w.length > t.length && w.slice(-t.length) === t); }); // "Ausweis" - "Personalausweis"
      }); });
  }
  // "Wieviele Planeten hat die Erde?" zählte die eigenen Fristen (Nutzer, 26.12.2026): "Wie viele …?" meint sie nur mit einem Wort für
  // Termine, mit "habe ich" gleich dahinter, allein mit einem Zeitraum oder wenn eine eigene Frist dazu passt. pl, pt, tr prüfen das schon in QX.
  var OWNC = /(^|\s)(\S*termine?n?|\S*frist(en)?|eintrag\S*|\S*rechnung(en)?|\S*vertrag\S*|geburtstage?|erinnerung(en)?|aufgaben?|sachen|dinge|verabredung(en)?|appointments?|deadlines?|entry|entries|bills?|contracts?|birthdays?|reminders?|tasks?|things|events?|ραντεβου|προθεσμι\S*|λογαριασμ\S*|συμβολαι\S*|γενεθλι\S*|υπενθυμισ\S*|δουλειεσ|πραγματα|καταχωρισ\S*|citas?|plazos?|vencimientos?|facturas?|contratos?|cumpleanos|recordatorios?|tareas?|cosas|eventos?|rendez-vous|rdv|echeances?|factures?|contrats?|anniversaires?|rappels?|taches?|choses|evenements?|appuntament[oi]|scadenz[ae]|fattur[ae]|bollett[ae]|contratt[oi]|complean\S*|promemoria|impegn[oi]|cose|afspra\S*|rekening(en)?|contracten|verjaardag(en)?|herinnering(en)?|taken|dingen|facturen)(\s|$)/;
  var OWNH = /^(wie ?viele|how many|ποσ[εα]σ?|cuant[oa]s|combien|quant[ie]|hoeveel) (habe ich|sind|stehen|gibt es|do i have|are there|εχω|tengo|hay|en ai-je|ai-je|j'ai|y en a-t-il|ne ho|ho|ce ne sono|ci sono|heb ik|zijn er)( |$)/;
  function counts(Q, s) {
    if (!Q.count.test(s)) return false;
    if (!askMode || /^(pl|pt|tr)$/.test(LANG)) return true;
    return OWNC.test(s) || OWNH.test(s) || s.split(" ").length < 3 || (whenHits(s) || []).length > 0;
  }
  // Fremde Fragen (Nutzer, 30.12.2026): "Was kommt heute im Kino?" bekam "Heute: nichts eingetragen", nur weil "heute" darin steht.
  // Die eigenen Fristen antworten nur, wenn alle Wörter nach Zeit und Terminen klingen, die Frage nach Eigenem fragt ("mein",
  // "muss ich") oder ein Wort zu einer eigenen Frist oder Vorlage passt.
  var PLAN = {
    de: "steht stehen ansteht anstehen uebernaechste uebernaechsten uebernaechster uebernaechstes blick weihnachten heiligabend silvester neujahr ostern pfingsten karneval heute morgen uebermorgen gestern jetzt gleich spaeter tag tage tagen tages woche wochen wochenende wochenenden monat monate monats monaten jahr jahre jahres jahren stunde stunden abend abends nachmittag nachmittags vormittag vormittags mittag mittags nacht frueh uhr naechste naechsten naechster naechstes naechstem kommende kommenden kommender kommendes diese diesen dieser dieses diesem letzte letzten letzter ende anfang mitte bis ab nach seit zwischen von vom ueber unter dazwischen erste ersten zweite zweiten halbe ganze ganzen fruehling fruehjahr sommer herbst winter quartal passiert passieren machen mache macht mach vorhabe vorhaben tun tue erledigen erledigt zahlen bezahlen faellt faellig frei zeit stress stressig viel viele voll leer ruhig erwartet erwarten erwartest bringt sieht aussehen aus plan plaene programm verpasst verpassen verpasse offen offene offenes offenen beachten denken dran merken wissen anliegen rest restliche restlichen wir uns du dir dich hast bist kannst koennte kann soll sollte muss muessen darf will werde wuerde zuerst dringendste dringend wichtigste wichtigsten wichtigen los etwas was irgendwas irgendetwas nichts ueberhaupt eigentlich denn schon ob wie wieviel wieviele wo wohin wann wer gross grosses besonders besonderes spezielles einer eine einen einem ein kein keine an am bei fuer mit so und oder dann also okay ok hallo hi erzaehl erzaehle vorlesen lies lese vor nenn nenne gib check pruefe schau kurz einmal faengt beginnt start startet",
    en: "christmas easter eve glance today tomorrow yesterday tonight now later day days week weeks weekend weekends month months year years hour hours evening afternoon morning noon night early next coming this these that those last end start beginning middle until till by from since between after before over first second half whole spring summer autumn fall winter quarter happens happen happening happened do doing done make plan plans planning free time stress stressful busy much many full empty quiet expect expected expecting look looks like ahead miss missed missing open remember know anything something nothing everything all else at to on in of for with and or then so about we us you your can could should would will shall must need may let lets tell read give check show see list me quick quickly first urgent most important big special any there here it its is are am be been was were has had did how what which when where who if whether please ok okay hello hi pay paid finish going gonna got set line store date dates",
    el: "χριστουγεννα πρωτοχρονια πασχα παραμονη μεθεπομενη σημερα αυριο μεθαυριο χτεσ χθεσ απογευμα απογευματοσ βραδυ αποψε πρωι μεσημερι νυχτα μερα μερεσ ημερα ημερεσ εβδομαδα εβδομαδασ εβδομαδεσ βδομαδα σαββατοκυριακο μηνα μηνασ μηνεσ χρονο χρονια ετοσ φετοσ ωρα ωρεσ επομενη επομενο επομενεσ επομενα επομενοσ ερχομενη ερχομενο αλλη αλλο αυτη αυτο αυτοσ αυτον αυτην τελευταια τελευταιο τελοσ αρχη αρχεσ μεση μεχρι εωσ ωσ απο πριν μετα υστερα αναμεσα ανοιξη καλοκαιρι φθινοπωρο χειμωνα χειμωνασ γινεται γινει συμβαινει συμβει κανω κανουμε κανεισ κανει παιζει προγραμμα σχεδια σχεδιο ελευθεροσ ελευθερη χρονοσ πολλα πολλεσ πολυ γεματη γεματο αδεια ηρεμα περιμενω περιμενει ξεχασω εχασα χασω ανοιχτα θυμαμαι ξερω κατι τιποτα ολα αλλο στη στην στο στον στισ στα και η να μασ εχουμε σου σε εισαι μπορεισ μπορω πρεπει πληρωσω πληρωνω προσεξω πεσ διαβασε δωσε δειξε δεσ κοιτα λιγο πρωτα πιο σημαντικα επειγοντα μεγαλο ιδιαιτερο πωσ ποτε που ποσα ποσεσ ποσο αν δεν ουτε γεια ναι ενα μια εναν κατα γυρω",
    es: "navidad nochebuena nochevieja pascua vistazo hoy manana pasado ayer ahora luego tarde noche mediodia dia dias semana semanas finde fin mes meses ano anos hora horas proxima proximas proximo proximos siguiente siguientes viene vienen este esta estos estas ese esa ultimo ultima final finales principio principios mediados hasta desde entre antes despues primera primero segunda medio todo toda primavera verano otono invierno trimestre pasa pasar ocurre hacer hago hacemos haces plan planes programa libre tiempo estres mucho muchos muchas lleno vacio tranquilo espera esperan espero olvidar perder perdido abierto abiertos recordar saber algo nada en al a la el los las un una unos con por y o entonces nosotros nos tu te puedes puedo debo deberia tengo tenemos tiene hay que dime lee dame ensena mira rapido urgente importante mas grande especial como cuando donde cuantos cuantas cuanto si no hola es son sera seran esta estan pagar toca queda quedan de del lo se mi me",
    fr: "noel reveillon paques aujourd'hui aujourd hui demain apres-demain hier maintenant tard soir soiree midi nuit matin jour jours journee semaine semaines week-end week end weekend mois annee annees an ans heure heures prochain prochaine prochains prochaines suivant suivante ce cette ces dernier derniere fin debut milieu jusqu'a jusqu au aux depuis entre avant apres premier premiere deuxieme demi tout toute printemps ete automne hiver trimestre passe se passe-t-il passe-t passer arrive fais fait faire faisons plan plans programme libre temps stress beaucoup plein vide calme attend attends attendre oublier rate rater ouvert rappeler savoir quelque chose rien en a la le l les un une des avec pour par et ou alors nous on tu te toi peux puis dois devrais ai avons as il elle y dis lis donne montre regarde vite urgent urgente important plus grand special comment quand combien si non ne pas bonjour salut est sont sera seront payer reste restent du de d qu qu'est est-ce que quoi quel quelle quels ma mon mes moi me au",
    it: "natale capodanno pasqua vigilia oggi domani dopodomani ieri adesso ora dopo sera stasera serata mezzogiorno notte mattina pomeriggio giorno giorni giornata settimana settimane weekend fine mese mesi anno anni ore prossima prossime prossimo prossimi seguente viene questa questo questi queste ultimo ultima inizio meta fino da tra fra prima primo secondo mezzo tutto tutta tutti primavera estate autunno inverno trimestre succede succedera faccio facciamo fai fare fatto piano piani programma programmi libero tempo stress molto molti pieno vuoto tranquillo aspetta aspettano dimenticare perso perdere aperto aperti ricordare sapere qualcosa niente nulla in a al alla il lo la i gli le un una con per e o allora noi ci tu ti puoi posso devo dovrei ho abbiamo hai ha c'e c e ce che dimmi leggi dammi mostra guarda veloce urgente importante piu grande speciale come quando dove quanti quante quanto se non ciao sono sara saranno pagare resta restano di del della dei nel nella sul mi me si aspettarmi",
    nl: "kerst kerstmis oudjaar nieuwjaar pasen pinksteren vandaag morgen overmorgen gisteren nu straks later avond vanavond middag vanmiddag nacht ochtend vroeg dag dagen week weken weekend maand maanden jaar jaren uur volgende volgend komende komend aankomende deze dit die dat laatste eind einde begin midden tot vanaf sinds tussen voor na eerste tweede half hele lente zomer herfst winter kwartaal gebeurt gebeuren doe doen doet maken plan plannen programma vrij tijd stress druk veel vol leeg rustig verwacht verwachten vergeten gemist missen open onthouden weten iets niets alles aan in op de het een met en of dan dus we wij ons je jij kun kan moet moeten mag zal wil zou heb hebben hebt is zijn er vertel lees geef laat zien kijk snel dringend belangrijk groot bijzonder bijzonders speciaal hoe wanneer waar hoeveel als niet hallo hoi wordt worden betalen over rest allemaal te om bij van gaat ga los staat",
    pl: "swieta swietach wigilia wigilie sylwestra wielkanoc dzis dzisiaj jutro pojutrze wczoraj teraz zaraz pozniej wieczor wieczorem poludnie popoludniu noc nocy rano dzien dni dnia tydzien tygodnie tygodniu tygodnia weekend weekendzie miesiac miesiace miesiacu miesiaca rok roku lata godzina godziny godzinie nastepny nastepna nastepnym nastepne nastepnego przyszly przyszlym przyszla nadchodzacy nadchodzacym najblizszy najblizsze najblizszym ten ta to tym tej te ostatni ostatnia koniec koncu poczatek poczatku polowa do od miedzy przed po pierwszy drugi pol caly wiosna wiosne lato latem jesien jesienia zima kwartal dzieje dziac zdarzy robie robic robimy zrobic plan plany planach planuje program wolne wolny wolna czas czasu stres duzo wiele pelny pusty spokojny czeka czekaja zapomniec przegapic otwarte pamietac wiedziec cos nic wszystko w we na z ze i lub a wiec my nas ty ci mozesz moge musze powinienem powinnam mam mamy masz ma jest sa bedzie beda czy powiedz przeczytaj daj pokaz zobacz szybko pilne wazne wazny wiekszego specjalnego jak kiedy gdzie ile jesli nie czesc zaplacic placic zostalo jeszcze co mnie mi sie o u za ze",
    pt: "natal pascoa vespera hoje amanha depois ontem agora tarde noite meio-dia manha dia dias semana semanas fim fim-de-semana mes meses ano anos hora horas proxima proximas proximo proximos seguinte seguintes vem este esta estes estas esse essa ultimo ultima final inicio principio meados ate desde entre antes primeira primeiro segundo meio todo toda tudo primavera verao outono inverno trimestre acontece acontecer passa passar faco fazer fazemos fazes plano planos programa livre tempo stress muito muitos cheio vazio calmo espera esperam esquecer perder perdido perdi aberto abertos lembrar saber algo nada em no na nos nas a o os as um uma uns com por para e ou entao nos te podes posso devo deveria tenho temos tens tem ha que diz le da mostra olha rapido urgente importante mais grande especial como quando onde quantos quantas quanto se nao ola sao sera estao pagar falta faltam de do da dos das me mim ao",
    tr: "yilbasi noel bayram bayramda bugun yarin obur dun simdi sonra gec aksam aksama gece ogle ogleden sabah gun gunu gunler gunde gunku gunluk hafta haftaya haftasi haftalar haftanin haftada haftasonu sonu sonunda ay ayda aya aylar ayin yil yilda yillar yila saat saatte gelecek onumuzdeki bu su o son basi basinda ortasi kadar beri arasinda once ilk ikinci yarim butun tum ilkbahar bahar yaz yazin sonbahar kis kisin oluyor olacak olur var yok yapacagim yapayim yapmam yapiyorum yapiyoruz yapacagiz yapmaliyim yapilacak plan planim planlar planlarim program programim bos zaman zamanim stres cok dolu sakin bekliyor beni bizi unutmam kacirdim acik hatirlamam bir sey seyler hicbir her icin ile ve veya ne neler neyim nedir biz bize sen sana misin musun miyim mi mu muyum gerekiyor lazim gerek soyle oku ver goster bak hizli acil onemli daha buyuk ozel nasil ne zaman nerede kac eger degil merhaba odemem odeme kaldi bana ben icinde de da"
  };
  var MINEG = {
    de: /(^| )(mein\S*|unser\S*|(hab|habe|muss|darf|bin|werde) ich|(haben|mussen) wir|ich (hab|habe|muss))( |$)/, en: /(^| )(my|mine|our|(do|must|should|have|am) (i|we) (have|pay|renew|got|need|due)|i (have|must|need))( |$)/,
    el: /(^| )(μου|μασ|εχω|εχουμε|πρεπει να)( |$)/, es: /(^| )(mis?|nuestr\S*|tengo|tenemos|debo)( |$)/, fr: /(^| )(mon|ma|mes|notre|nos|j'ai|j ai|ai-je|dois-je|je dois)( |$)/,
    it: /(^| )(mi[oa]|miei|mie|nostr\S*|ho|devo|abbiamo|dobbiamo)( |$)/, nl: /(^| )(mijn|onze|ons|heb ik|moet ik|ik (heb|moet)|hebben we|moeten we)( |$)/, pl: /(^| )(moj\S*|moi\S*|nasz\S*|mam|mamy|musze|musimy)( |$)/,
    pt: /(^| )(meus?|minhas?|noss\S*|tenho|temos|devo)( |$)/, tr: /(^| )(benim|bizim|\S+[iu]m|\S+m(iz|uz))( |$)/
  };
  var PAST = { de: /^was ist .*passiert$/, en: /^what happened/, el: /^τι (συνεβη|εγινε)/, es: /^que (paso|ha pasado)/, fr: /^(que s'est|qu'est-ce qui s'est)/, it: /^(che )?(cosa )?(e successo|e accaduto)/, nl: /^wat is er .*gebeurd/, pl: /^co sie (stalo|wydarzylo)/, pt: /^o que aconteceu/, tr: /^(bugun |dun )?ne oldu/ };
  var planWords = {}, planTpl = {};
  function alien(s) {
    if (!askMode || typeof livoLeft !== "function" || !PLAN[LANG]) return false;
    var q = s.replace(/[?¿!;,.:"„“«»]/g, " ").replace(/(\d{4}) (en|n|s)(?= |$)/, "$1").replace(/\s+/g, " ").trim(); // "Weihnacht|en" wurde schon zum Datum
    if (PAST[LANG].test(q)) return true;
    if (birthdayAsked(s) || (AGENDA[LANG] || AGENDA.en)[0].test(q) || OWNC.test(q) || MINEG[LANG].test(q)) return false;
    var W = WHEN[LANG] || WHEN.en, L = (typeof LEX !== "undefined" && LEX[LANG]) || {};
    if (!planWords[LANG]) {
      var d = [];
      [L.weekdays, L.months, L.numbers].forEach(function (o) { Object.keys(o || {}).forEach(function (w) { d.push(plain(w)); }); });
      planWords[LANG] = PLAN[LANG] + " " + (LANG === "de" ? PLAN.de.replace(/ae/g, "a").replace(/oe/g, "o").replace(/ue/g, "u") : "") + " " + W.stop + " " + (TOPIC_STOP[LANG] || "") + " " + d.join(" ");
    }
    var rest = livoLeft(q, planWords[LANG]).filter(function (w) { return !/\d/.test(w) && w.length > 1; }), GEO = /^(stadt|stadte|stadten|hauptstadt|land|lander|welt|neue[rnms]?|gute[rnms]?|grosse[rnms]?|kleine[rnms]?|alte[rnms]?|new|old|good|big|small|nuev[oa]s?|nuov[oaie]|nouveaux?|nouvelles?|nieuwe?|now[yaei]|nowego|nov[oa]s?|yeni|νε[αοεσ]\S*|καινουργι\S*|kommt|kommen|come|comes)$/; // "Größte Stadt …?" meint nicht "Rechnung, Stadtwerke"
    if (!rest.length) return false;
    if (!planTpl[LANG]) planTpl[LANG] = " " + (typeof TEMPLATES !== "undefined" ? TEMPLATES : []).map(function (x) { return plain(typeof x.title === "string" ? x.title : ""); }).concat(Object.keys(TPL_TEXT[LANG] || {}).map(function (k) { var x = TPL_TEXT[LANG][k] || {}; return plain((x.title || "") + " " + (x.name0 || "")); })).join(" ") + " ";
    var own = " " + sortedItems().map(function (it) { return itemSearchText(it) + " " + plain(localTitle(it) + " " + it.title); }).join(" ") + " ";
    return !rest.some(function (w) { var k = w.length > 5 ? w.slice(0, -1) : w; return w.length > 2 && !GEO.test(w) && (own.indexOf(" " + k) >= 0 || planTpl[LANG].indexOf(" " + k) >= 0 || (w.length > 4 && own.indexOf(k) >= 0)); });
  }
  // "Dazu habe ich keine Frist gefunden" nur, wenn nach Eigenem gefragt war; sonst "Das weiß ich leider noch nicht."
  function ehrlich(o, s) { return o.k !== "none" || MINEG[LANG].test(s) || birthdayAsked(s) || (AGENDA[LANG] || AGENDA.en)[0].test(s) ? o.t : (GENERAL[LANG] || GENERAL.en)[2]; }
  function strange(text) { // Antwort auf eine fremde Frage: Wissen, "Meinst du …?" oder ehrlich "weiß ich nicht"
    var r = wissenReply(text) || noted();
    if (!r || window.livoNoted || window.livoGuess) kind = "help:miss";
    return r || (GENERAL[LANG] || GENERAL.en)[2];
  }
  function resolve(text, s, A, Q) {
    var X = lbl(), R = RANGE[LANG] || RANGE.en, t0 = today(), y0 = t0.getFullYear(), count = counts(Q, s), m;
    var W = WHEN[LANG] || WHEN.en;
    var daily = whenKatalog(text, s);
    if (daily) return daily;
    if (fremd(s)) { var known = wissenReply(text) || noted(); kind = known && !(window.livoNoted || window.livoGuess) ? kind : "help:miss"; return known || (GENERAL[LANG] || GENERAL.en)[2]; }
    // "Warum wird mein Handy heiß?" fragt nie nach einer Frist, auch wenn ein Handyvertrag eingetragen ist
    if (askMode && WHYQ.test(s) && s.split(" ").length > 3) {
      var reason = wissenReply(text) || noted(), lostWhy = null;
      if (reason) { if (window.livoNoted || window.livoGuess) kind = "help:miss"; return reason; }
      try { lostWhy = typeof livoUnsure === "function" ? livoUnsure(text, s, W.stop + " " + (TOPIC_STOP[LANG] || "")) : null; } catch (e) { lostWhy = null; }
      if (lostWhy) { kind = "help:" + lostWhy.k; return lostWhy.t; }
    }
    // Gegenprobe (25.12.2026): Geht es überhaupt um eigene Fristen? "Wie viele Einwohner hat Rhodos?", "Fährt am Sonntag eine
    // Fähre nach Symi?" fragen nach etwas anderem: Wissen, "Meinst du …?" oder ehrlich "weiß ich nicht"
    var other = null;
    try { other = askMode && window.livoKatalog && !livoKatalog.personal(text) && !(LANG === "tr" && /m (var|yok)( |$)/.test(s)) && !SHOW.test(s) && typeof livoUnsure === "function" && whenFit(s) < 0.3 ? livoUnsure(text, s, W.stop + " " + (TOPIC_STOP[LANG] || "")) : null; } catch (e) { other = null; }
    if (everyday(s)) {
      try { other = typeof livoUnsure === "function" ? livoUnsure(text, s, W.stop + " " + (TOPIC_STOP[LANG] || "")) : null; } catch (e) { other = null; }
      if (other) { var fact = wissenReply(text) || noted(); if (fact) { if (window.livoNoted || window.livoGuess) kind = "help:miss"; return fact; } kind = "help:miss"; return ehrlich(other, s); }
    }
    var near = other && !count && fits(s) ? whenAnswer(s) : null; // "Wann muss ich die Stromrechnung bezahlen?" -> "Rechnung, Stadtwerke"
    var core = bareWords(s); // nur ganze Fragen: "am 12. Januar", "die nächsten 14 Tage" meinen den Kalender
    if (other && (core < 4 || !(/[?¿]/.test(text) || (LANG === "el" && /;\s*$/.test(text)) || (typeof livoAsks === "function" && livoAsks(s))))) other = null;
    if (other && ((AGENDA[LANG] || AGENDA.en)[0].test(s) || ((other.n < 4 || core < 6) && (AGENDA[LANG] || AGENDA.en)[1].test(s)))) other = null;
    if (other && !(near && near !== W.none) && (other.n > 1 || (count && other.k !== "none"))) { var said = wissenReply(text); if (said) return said; kind = "help:miss"; return noted() || ehrlich(other, s); }
    if (alien(s)) return strange(text);
    // "Wann ist mein nächster Arzttermin?": mit Thema die nächste Frist dazu (nichts gefunden: das sagen, wenn mit "Wann"
    // gefragt), ohne Thema ("Was ist die nächste Frist?") die nächste überhaupt
    if (Q.next1.test(s) && !count) {
      var topic = whenAnswer(s);
      return topic && (topic !== W.none || W.q.test(s)) ? topic : nextOneText();
    }
    if (A.late.test(s)) {
      var late = sortedItems().filter(function (it) { var st = status(it); return st.days < 0 && !st.running; });
      if (count) return R.late + " " + countText(late.length) + ".";
      return late.length ? answerText("late") : X.noneLate;
    }
    if (Q.weekend.test(s)) {
      var sat = addDays(monday(t0), 5), from = sat < t0 ? t0 : sat;
      return rangeReply(X.weekend + ", " + spanText(from, addDays(sat, 1)), from, addDays(sat, 1), false, count);
    }
    if (Q.weekAfter.test(s)) {
      var w2 = addDays(monday(t0), 14);
      return rangeReply(X.weekAfter + ", " + spanText(w2, addDays(w2, 6)), w2, addDays(w2, 6), false, count);
    }
    if (Q.nextWeek.test(s)) {
      var w1 = addDays(monday(t0), 7);
      return rangeReply(X.nextWeek + ", " + spanText(w1, addDays(w1, 6)), w1, addDays(w1, 6), false, count);
    }
    if ((m = Q.nextDays.exec(s))) {
      var nd = numberOf(m[m.length - 1]) || numberOf(m[1]);
      if (nd >= 1 && nd <= 366) return rangeReply(fill(X.nextDays, { n: nd }), t0, addDays(t0, nd), false, count);
    }
    var inA = inAmount(text);
    if (inA) {
      if (inA.u === "d") return dayReply(addDays(t0, inA.n), count);
      if (inA.u === "w") {
        var wk = monday(addDays(t0, 7 * inA.n));
        return rangeReply(fill(X.inWeeks, { n: inA.n }) + ", " + spanText(wk, addDays(wk, 6)), wk, addDays(wk, 6), false, count);
      }
      if (inA.u === "m") { var dm = addMonths(t0, inA.n); return monthAnswer({ y: dm.getFullYear(), m: dm.getMonth() + 1 }, count); }
      var yy = y0 + inA.n;
      return rangeReply(String(yy), new Date(yy, 0, 1), new Date(yy, 11, 31), false, count);
    }
    var ym = askedMonth(text, s);
    if (Q.until.test(s) && ym) {
      return rangeReply(fill(X.until, { m: monthName(ym.y, ym.m, true) + (ym.y !== y0 ? " " + ym.y : "") }), t0, new Date(ym.y, ym.m, 0), false, count);
    }
    for (var si = 0; si < 4; si++) if (Q.seasons[si].test(s)) return seasonReply(si, count);
    if (Q.rest.test(s)) return rangeReply(fill(X.rest, { y: y0 }), t0, new Date(y0, 11, 31), false, count);
    if (Q.nextYear.test(s)) return rangeReply(String(y0 + 1), new Date(y0 + 1, 0, 1), new Date(y0 + 1, 11, 31), false, count);
    // Monat - außer es ist ein bestimmter Tag in diesem Monat ("am 17. Januar")
    var ex = null;
    try { ex = typeof extract === "function" ? extract(String(text)) : null; } catch (e) {}
    var exDate = ex && ex.date && isFinite(ex.date) ? ex.date : null;
    // "am 17. Januar" ohne Jahr, schon vorbei: der nächste 17. Januar (wie beim Anlegen einer Frist)
    if (exDate && ex.noYear && exDate < t0) { exDate = new Date(exDate); exDate.setFullYear(exDate.getFullYear() + 1); }
    if (ym) {
      var lastDay = new Date(ym.y, ym.m, 0).getDate();
      var aDay = /(^|\s)\d{1,2}(\s|$)/.test(s) || (exDate && exDate.getMonth() + 1 === ym.m && exDate.getDate() !== lastDay);
      if (ym.rel || !aDay) return monthAnswer(ym, count);
      if (exDate) return dayReply(exDate, count);
    }
    if (A.week.test(s) && !A.next.test(s)) {
      var sun = addDays(monday(t0), 6);
      return rangeReply(R.week.replace(/\s*:$/, ""), t0, sun, false, count);
    }
    // "Wann ist …?" - nach einer bestimmten Frist
    var wa = W.q.test(s) && whenAnswer(s);
    if (wa && wa !== W.none && askMode && s.split(" ").length > 2 && (whenHits(s) || []).cover <= 1 && !fits(s)) wa = W.none; // "Wann lächelt ein Baby?" ist kein Handyvertrag
    if (wa && !(wa === W.none && exDate)) { // "Wann ist morgen was?" -> den Tag beantworten
      // "Wann wurde das Telefon erfunden?" ist keine eigene Frist: erst die Wissensdatenbank (wissen.js)
      if (wa === W.none) { var known = wissenReply(text) || noted(); if (known) { if (window.livoNoted || window.livoGuess) kind = "help:miss"; return known; }
        // "Wann kommt der neue Film ins Kino?" fragt nicht nach Eigenem
        if (askMode && s.split(" ").length > 4 && MINEG[LANG] && !MINEG[LANG].test(s) && !OWNC.test(s) && !birthdayAsked(s)) { kind = "help:miss"; return (GENERAL[LANG] || GENERAL.en)[2]; } }
      return wa;
    }
    // ein Tag: heute, morgen, übermorgen, am Sonntag, am 17. Januar (wie die Spracheingabe Daten liest)
    if (exDate) return dayReply(exDate, count);
    if (A.today.test(s)) return dayReply(t0, count);
    if (A.tomorrow.test(s)) return dayReply(addDays(t0, 1), count);
    if (count) return rangeReply(X.next7, t0, addDays(t0, 7), false, true);
    // "Welche Geburtstage habe ich im Kalender?" - kein Zeitraum, aber ein Stichwort: die passenden Fristen nennen
    var hit = topicAnswer(s), lost = null;
    // Nichts davon erkannt: nur bei "Was steht an?" die Liste, sonst sagt Livo, dass sie die Frage nicht verstanden hat (help.js)
    try { lost = !hit && askMode && typeof livoUnsure === "function" ? livoUnsure(text, s, W.stop + " " + (TOPIC_STOP[LANG] || "")) : null; } catch (e) { lost = null; }
    // Nicht verstanden oder "geht leider nicht": erst die Wissensdatenbank (wissen.js), die meldet sonst die Frage
    if (!hit && lost && (lost.k === "miss" || lost.k === "no")) { var kb = wissenReply(text); if (kb) return kb; if (noted()) { kind = "help:miss"; return noted(); } }
    // "Meine Waschmaschine stinkt": keine eigene Frist gefunden, aber vielleicht eine Alltagsantwort (katalog.js)
    if (!hit && lost && lost.k === "none") { var kat = katalog("late", text); if (kat) return kat;
      if (askMode && window.livoWissen && (livoWissen.pet(text) || (window.livoKatalog && livoKatalog.near1(text)))) { kat = wissenReply(text) || noted(); if (kat) { if (window.livoNoted || window.livoGuess) kind = "help:miss"; return kat; } } }
    if (!hit && lost) kind = "help:" + lost.k;
    return hit || (lost ? lost.t : answerText(""));
  }
  // Wörter, die nichts über die Art der Frist sagen ("welche", "habe", "Kalender", "Termine") - der Rest ist das Stichwort
  var TOPIC_STOP = {
    de: "welche welcher welches welchen habe hab hast haben gibt gibts es alle alles meine meinen kalender eingetragen termine fristen steht stehen anstehen zeig zeige mir sag sage noch bitte livo hey liste",
    en: "which what whats any have got all show tell me list calendar entries deadlines appointments things there are do does please livo hey upcoming coming my",
    el: "ποια ποιες ποιοι ποιο εχω ολα ολες ολους δειξε πες μου ημερολογιο προθεσμιες ραντεβου υπαρχουν τα τις τους",
    es: "que cuales cual tengo hay todos todas mis muestrame dime calendario plazos citas apuntados",
    fr: "quels quelles quel quelle ai-je j'ai est-ce ce sont tous toutes mes montre-moi dis-moi calendrier echeances rendez-vous",
    it: "quali quale ho ci sono tutti tutte miei mie mostrami dimmi calendario scadenze appuntamenti",
    nl: "welke wat heb ik zijn er staan alle mijn laat zie toon kalender agenda deadlines afspraken",
    pl: "jakie jaki mam sa wszystkie moje pokaz powiedz kalendarzu kalendarz terminy",
    pt: "quais qual que tenho ha todos todas meus minhas mostra diz calendario prazos compromissos",
    tr: "hangi hangileri var mi takvimde takvim tum butun benim goster soyle tarihler tarihleri"
  };
  // Frage nach Geburtstagen (auch "jarig", "cumple años", "faz anos"). none = keiner eingetragen, miss = der gefragte Name
  // ist nicht dabei ({l} = die eingetragenen), stop = Wörter der Frage, die kein Name sind.
  var BDAY = {
    de: { q: /geburtstag/, none: "Es ist noch kein Geburtstag eingetragen.", miss: "Diesen Geburtstag habe ich nicht gefunden. Eingetragen: {l}",
      stop: "wer wen wem hat haben hatte bald demnachst nachste nachsten nachster nachstes kommt kommen kommende kommenden feiert feiern denn eigentlich von vom und oder sind jahr dieses jemand als" },
    en: { q: /birthday/, none: "No birthday has been added yet.", miss: "I couldn't find that birthday. Saved: {l}",
      stop: "who whose has have having soon coming celebrate celebrates celebrating and or people anyone someone upcoming year this" },
    el: { q: /γενεθλι|γιορταζ/, none: "Δεν έχεις προσθέσει ακόμα γενέθλια.", miss: "Δεν βρήκα αυτά τα γενέθλια. Καταχωρημένα: {l}",
      stop: "ποιος ποια ποιοι ποιανου εχει εχουν συντομα επομενα επομενος των τις τους και φετος καποιος" },
    es: { q: /cumple/, none: "Todavía no hay ningún cumpleaños guardado.", miss: "No he encontrado ese cumpleaños. Guardados: {l}",
      stop: "quien quienes pronto proximo proximos siguiente tiene alguien ano este" },
    fr: { q: /anniversaire/, none: "Aucun anniversaire n'est encore enregistré.", miss: "Je n'ai pas trouvé cet anniversaire. Enregistrés : {l}",
      stop: "qui bientot prochain prochains prochaine fete fetent fetera son ses leur quel quels annee cette quelqu'un" },
    it: { q: /compleann|(compie|compiono) gli anni/, none: "Non c'è ancora nessun compleanno salvato.", miss: "Non ho trovato questo compleanno. Salvati: {l}",
      stop: "chi compie compiono breve presto prossimo prossimi festeggia festeggiano fa anno quest'anno qualcuno" },
    nl: { q: /jarig|verjaar/, none: "Er is nog geen verjaardag ingevoerd.", miss: "Die verjaardag heb ik niet gevonden. Ingevoerd: {l}",
      stop: "wie wiens binnenkort heeft hebben viert vieren volgende komende jaar dit iemand" },
    pl: { q: /urodzin/, none: "Nie ma jeszcze zapisanych urodzin.", miss: "Nie ma takich urodzin. Zapisane: {l}",
      stop: "kto czyje maja niedlugo wkrotce obchodzi obchodza najblizsze nastepne roku ktos" },
    pt: { q: /aniversario|(faz|fazem) anos/, none: "Ainda não há nenhum aniversário guardado.", miss: "Não encontrei esse aniversário. Guardados: {l}",
      stop: "quem faz fazem breve proximo proximos tem ano este alguem" },
    tr: { q: /dogum gun/, none: "Henüz kayıtlı bir doğum günü yok.", miss: "Bu doğum gününü bulamadım. Kayıtlı olanlar: {l}",
      stop: "kim kimin yakinda siradaki sonraki kutluyor yil bu" }
  };
  var BDAY_WORD = /^(geburtstag|birthday|γενεθλι|γιορτ|γιορταζ|cumple|anniversaire|compleann|onomast|verjaar|jarig|urodzin|imienin|aniversario|dogum|gunu|gunleri|anos$|anni$)/;
  var GIFT_WORD = /geschenk|(^|\s)(gift|present)|δωρ|regal|cadeau|prezent|hediye/;
  // Hochzeitstag und Geschenk-Erinnerung sind kein Geburtstag
  function birthdayAsked(s) { return (BDAY[LANG] || BDAY.en).q.test(s) && !/mariage|casamento/.test(s) && !GIFT_WORD.test(s); }
  // Vorlage "Geburtstag" oder eigene Frist, deren Titel (in irgendeiner Sprache) ein Geburtstag ist
  function isBirthday(it) {
    if (it.tpl === "geburtstag") return true;
    var x = plain(it.title || "");
    return it.tpl === "eigene" && !GIFT_WORD.test(x) && !/mariage|casamento/.test(x) &&
      Object.keys(BDAY).some(function (L) { return (L !== "pt" || LANG === "pt") && BDAY[L].q.test(x); }); // span. "aniversario" = Hochzeitstag
  }
  // Namen nach dem Klang vergleichen: "Irene", "Irini", "Eirini", "Ειρήνη" -> "irini"; "Jorgos", "Giorgos", "Γιώργου" -> "iorgo".
  // Griechisch in lateinischen Buchstaben, gleiche Laute gleich geschrieben, ohne Endungs-s ("Irenes", "Νίκος").
  var GR = { "α": "a", "β": "v", "γ": "g", "δ": "d", "ε": "e", "ζ": "z", "η": "i", "θ": "t", "ι": "i", "κ": "k", "λ": "l", "μ": "m", "ν": "n",
    "ξ": "ks", "ο": "o", "π": "p", "ρ": "r", "σ": "s", "τ": "t", "υ": "i", "φ": "f", "χ": "h", "ψ": "ps", "ω": "o" };
  function nameKey(w) {
    w = plain(w).replace(/ς/g, "σ").replace(/ı/g, "i").replace(/ß/g, "ss");
    if (/[α-ω]/.test(w)) {
      w = w.replace(/ου/g, "u").replace(/ει|οι|υι/g, "i").replace(/αι/g, "e").replace(/αυ/g, "av").replace(/ευ/g, "ev")
        .replace(/^μπ/, "b").replace(/μπ/g, "mb").replace(/^ντ/, "d").replace(/γκ|γγ/g, "g")
        .replace(/[α-ω]/g, function (c) { return GR[c] || c; }).replace(/u$/, "o"); // "Νίκου" wie "Νίκος"
    } else {
      w = w.replace(/ou/g, "u").replace(/ei|ey|ee/g, "i").replace(/ai|ay/g, "e").replace(/ph/g, "f").replace(/th/g, "t").replace(/ch|kh/g, "h")
        .replace(/mp/g, "mb").replace(/[cq]/g, "k").replace(/x/g, "ks").replace(/w/g, "v").replace(/[yj]/g, "i");
    }
    return w.replace(/e/g, "i").replace(/^gi(?=[aou])/, "i").replace(/(.)\1+/g, "$1").replace(/(.)s$/, "$1");
  }
  // 3 = gleich geschrieben, 2 = gleicher Klang, 1 = ein Laut anders (lange Namen: "Katharina" / "Katerina"), 0 = verschieden.
  // Der letzte Laut muss stimmen: "Daniel" ist nicht "Daniela".
  function nameMatch(a, b) {
    if (a === b || a === b + "s") return 3; // "Lenas Geburtstag": Lena, nicht Lina
    var x = nameKey(a), y = nameKey(b), m = Math.min(x.length, y.length), M = Math.max(x.length, y.length), i = 0, j = 0;
    if (x.length < 2 || y.length < 2) return 0;
    if (x === y) return 2;
    // Polnischer Genitiv: "urodziny Ireny" = Irena, "urodziny Daniela" = Daniel (aber gefragt "Daniel" ist nicht Daniela)
    if (LANG === "pl" && m >= 4 && (x === y + "a" || (/[aiou]$/.test(x) && /[aiou]$/.test(y) && x.slice(0, -1) === y.slice(0, -1)))) return 2;
    if (m < 6 || M - m > 1) return 0;
    while (i < m && x[i] === y[i]) i++;
    while (j < m - i && x[x.length - 1 - j] === y[y.length - 1 - j]) j++;
    return j > 0 && i + j >= M - 1 ? 1 : 0;
  }
  function bare(str) { return plain(str).replace(/ı/g, "i").replace(/ς/g, "σ"); } // "yakında" -> "yakinda"
  function wordSet(str) { var o = {}; str.split(" ").forEach(function (w) { o[bare(w)] = 1; }); return o; }
  // Geburtstage zur Frage: mit Namen nur diese Person(en), ohne Namen alle; [] = keiner eingetragen oder Name nicht dabei
  function birthdayFind(s) {
    var B = BDAY[LANG] || BDAY.en, all = sortedItems().filter(isBirthday);
    var stop = wordSet((WHEN[LANG] || WHEN.en).stop + " " + (TOPIC_STOP[LANG] || "") + " " + B.stop);
    function names(str, min) {
      return bare(str).split(/[^\p{L}]+/u).filter(function (w) { return w.length >= min && !stop[w] && !BDAY_WORD.test(w); });
    }
    var asked = names(s, 3);
    if (!asked.length) return all;
    var found = all.map(function (it) { return { it: it, who: names(it.title || "", 2), on: {} }; });
    asked.forEach(function (a) {
      var best = 0;
      found.forEach(function (f) { f.m = f.who.reduce(function (top, w) { return Math.max(top, nameMatch(a, w)); }, 0); best = Math.max(best, f.m); });
      if (best) found.forEach(function (f) { if (f.m === best) f.on[a] = 1; });
    });
    // "Oma Irene": wer mehr der gefragten Wörter trägt, geht vor ("Oma Hilde" fällt weg); "Irene und Katerina" bleiben beide
    return found.filter(function (f) {
      var k = Object.keys(f.on);
      return k.length && !found.some(function (g) { return Object.keys(g.on).length > k.length && k.every(function (w) { return g.on[w]; }); });
    }).map(function (f) { return f.it; });
  }
  function birthdayNone() {
    var B = BDAY[LANG] || BDAY.en, all = sortedItems().filter(isBirthday);
    return all.length ? fill(B.miss, { l: itemList(all) }) : B.none;
  }
  // "Geburtstag Anna am 12. Januar 2027 und Geburtstag Ben am 3. März 2027."
  function itemList(hits) {
    var M = MONTH[LANG] || MONTH.en, shown = shownOf(hits.length);
    var parts = hits.slice(0, shown).map(function (it) {
      return spokenTitleClean(it) + " " + fill(M.on, { d: dayText(fromISO(it.due)) }) + (it.time ? " " + atText(it.time) : "");
    });
    if (hits.length > shown) parts.push(moreText(hits.length - shown));
    var body = listText(parts);
    return body + (/[.!?]$/.test(body) ? "" : ".");
  }
  function topicAnswer(s) {
    var stop = {};
    (TOPIC_STOP[LANG] || "").split(" ").forEach(function (w) { stop[w] = 1; });
    // "Wer hat bald Geburtstag?": nur Geburtstage (nicht die Geschenk-Erinnerung dazu), mit Namen nur diese Person
    var bday = birthdayAsked(s), rest = bday ? s : s.split(" ").filter(function (w) { return w && !stop[w]; }).join(" ");
    var hits = rest ? whenHits(rest) : null;
    if (bday && !hits.length) return birthdayNone();
    // "Wie lange lebt ein Hase?" ist keine Suche in den eigenen Fristen, nur weil "lange" irgendwo passt
    if (askMode && hits && hits.cover < 0.5 && typeof livoAsks === "function" && livoAsks(s)) return null;
    // "Mein Reis klebt immer zusammen", "Meine Hände sind so trocken": ein ganzer Satz, zu dem keine eigene Frist wirklich passt
    if (hits && hits.length && !bday && notOwn(s, rest)) return null;
    return hits && hits.length ? cap(itemList(hits)) : null;
  }
  // Ein einzelner Tag: "Heute: …", "Morgen, 18. Dezember: …", "Übermorgen, 19. Dezember: …", "Sonntag, 20. Dezember: …"
  function dayReply(d, count) {
    var t0 = today(), diff = Math.round((d - t0) / 86400000), R = RANGE[LANG] || RANGE.en, X = lbl();
    var plainR = function (k) { return R[k].replace(/\s*:$/, ""); };
    var head = diff === 0 ? plainR("today") : diff === 1 ? plainR("tomorrow") + ", " + dayText(d)
      : diff === 2 ? X.dayAfter + ", " + dayText(d) : cap(dayText(d, true));
    return rangeReply(head, d, d, true, count);
  }
  // Jahreszeit: Frühling März–Mai, Sommer Juni–August, Herbst September–November, Winter Dezember–Februar;
  // die laufende ab heute, sonst die nächste
  function seasonReply(si, count) {
    var t0 = today(), y = t0.getFullYear(), mo = t0.getMonth() + 1, X = lbl();
    var startM = [3, 6, 9, 12][si], from, to;
    if (si === 3) {
      if (mo === 12) { from = t0; to = new Date(y + 1, 2, 0); }
      else if (mo <= 2) { from = t0; to = new Date(y, 2, 0); }
      else { from = new Date(y, 11, 1); to = new Date(y + 1, 2, 0); }
    } else {
      var sy = mo > startM + 2 ? y + 1 : y;
      from = new Date(sy, startM - 1, 1); to = new Date(sy, startM + 2, 0);
      if (from < t0) from = t0;
    }
    var label = X.seasons[si] + " " + (si === 3 && to.getFullYear() !== from.getFullYear() ? from.getFullYear() + "/" + String(to.getFullYear()).slice(2) : to.getFullYear());
    return rangeReply(label + ", " + spanText(from, to), from, to, false, count);
  }

  // Der Knopf "Vorlesen" ist seit 29.12.2026 weg (Wunsch des Nutzers): "Frag Livo" nennt beim Öffnen selbst, was ansteht (livoGlance).
  // Hier nur noch: diese Begrüßung schon holen, damit sie beim Tippen sofort spielt
  function showGreeting() {
    var head = document.querySelector("#list .todaybox-head");
    if (!head || !items.length || (typeof canEdit === "function" && !canEdit())) return;
    // Erst holen, wenn laufende Übersetzungen (translate.js, DeepL) da sind - höchstens 2 s. Sonst sagt die
    // Ansage beim ersten Öffnen in einem neuen Browser noch "Schwimmkurs" statt "Μαθήματα κολύμβησης".
    var ready = typeof trIdle === "function" ? trIdle(2000) : Promise.resolve();
    ready.then(function () {
      preloadIntro();
    });
  }

  // "Hey Livo" (Mikrofon oben in der Hey-Livo-Leiste und im Auswahlfenster): Livo hört zu - nicht gleichzeitig sprechen
  if (typeof showVoice === "function") {
    var baseShowVoice = showVoice;
    showVoice = function () { stopAll(); paint(); return baseShowVoice.apply(this, arguments); };
  }

  // Werkzeuge für die Kalenderfragen (datefacts.js) - dieselben Sätze und Schreibweisen wie bei den Fristen
  window.livoKit = {
    plain: plain, simple: simple, fill: fill, say: say, cap: cap, colon: colon, listText: listText, dayText: dayText, spanText: spanText,
    monthName: monthName, atText: atText, clock: clockText, askedMonth: askedMonth, whenHits: whenHits, whenAnswer: whenAnswer, birthdayAsked: birthdayAsked, birthdayNone: birthdayNone, title: spokenTitleClean, spoken: whenSpoken, followUp: followUp,
    shownOf: shownOf, MAX: MAX, dayReply: dayReply, spanOf: spanOf, monday: monday, numberOf: numberOf,
    labels: function () { return lbl(); }, ranges: function () { return RANGE[LANG] || RANGE.en; },
    on: function () { return (MONTH[LANG] || MONTH.en).on; },
    onDay: function (d) { return fill((MONTH[LANG] || MONTH.en).on, { d: dayText(d) }); },
    nextOne: nextOneText,
    range: function (head, a, b, none) { // satz.js: "Letzte Woche, 14.–20. Dezember: …"
      var h = head + ", " + (+a === +b ? dayText(a) : spanText(a, b));
      return listFor(a, b).length ? rangeReply(h, a, b, false, false) : h + colon() + " " + none + ".";
    },
    qx: function () { return QX[LANG] || QX.en; },
    when: function () { return WHEN[LANG] || WHEN.en; },
    ask: function () { return ASK[LANG] || ASK.en; },
    free: function () { return FREE[LANG] || FREE.en; }
  };

  // render() baut die Liste jedes Mal neu auf - danach den Lautsprecher wieder einsetzen
  var baseRender = render;
  render = function () { baseRender(); showGreeting(); };
  // Demo (?demo=1): app.js hat die Liste schon vor dem Laden dieser Datei aufgebaut - den Lautsprecher jetzt nachtragen.
  // In der echten App lädt die Liste erst nach der Anmeldung, dann ist hier noch kein Kasten da.
  if (document.querySelector("#list .todaybox-head") && !document.querySelector(".livo-greet-ctl")) showGreeting();
})();
