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
    de: { hi: ["Guten Morgen!", "Hallo!", "Guten Abend!", "Hallo!"], intro: "Das steht an:", and: "und", more: "{n} weitere",
      today: "heute", tomorrow: "morgen", days: "in {n} Tagen", yesterday: "seit gestern überfällig", overdue: "seit {n} Tagen überfällig",
      running: "läuft gerade", at: "um {h}:{m}", atH: "um {h} Uhr" },
    en: { hi: ["Good morning!", "Good afternoon!", "Good evening!", "Hi!"], intro: "Coming up:", and: "and", more: "{n} more",
      today: "today", tomorrow: "tomorrow", days: "in {n} days", yesterday: "overdue since yesterday", overdue: "{n} days overdue",
      running: "happening now", at: "at {h12}:{m} {ap}", atH: "at {h12} {ap}" },
    el: { hi: ["Καλημέρα!", "Γεια σου!", "Καλησπέρα!", "Γεια σου!"], intro: "Έρχονται:", and: "και", more: "άλλες {n}",
      today: "σήμερα", tomorrow: "αύριο", days: "σε {n} μέρες", yesterday: "έληξε χθες", overdue: "έληξε πριν από {n} μέρες",
      running: "τώρα σε εξέλιξη", at: "στις {h}:{m}", atH: "στις {h}" },
    es: { hi: ["¡Buenos días!", "¡Buenas tardes!", "¡Buenas tardes!", "¡Buenas noches!"], intro: "Lo que viene:", and: "y", more: "{n} más",
      today: "hoy", tomorrow: "mañana", days: "en {n} días", yesterday: "venció ayer", overdue: "vencido hace {n} días",
      running: "en curso", at: "a las {h}:{m}", atH: "a las {h}" },
    fr: { hi: ["Bonjour !", "Bonjour !", "Bonsoir !", "Bonsoir !"], intro: "À venir :", and: "et", more: "{n} autres",
      today: "aujourd'hui", tomorrow: "demain", days: "dans {n} jours", yesterday: "en retard depuis hier", overdue: "en retard de {n} jours",
      running: "en cours", at: "à {h} h {m}", atH: "à {h} h" },
    it: { hi: ["Buongiorno!", "Ciao!", "Buonasera!", "Ciao!"], intro: "In arrivo:", and: "e", more: "altre {n}",
      today: "oggi", tomorrow: "domani", days: "tra {n} giorni", yesterday: "scaduto ieri", overdue: "scaduto da {n} giorni",
      running: "in corso", at: "alle {h}:{m}", atH: "alle {h}" },
    nl: { hi: ["Goedemorgen!", "Goedemiddag!", "Goedenavond!", "Hallo!"], intro: "Dit komt eraan:", and: "en", more: "nog {n}",
      today: "vandaag", tomorrow: "morgen", days: "over {n} dagen", yesterday: "sinds gisteren verlopen", overdue: "{n} dagen te laat",
      running: "loopt nu", at: "om {h}:{m}", atH: "om {h} uur" },
    pl: { hi: ["Dzień dobry!", "Cześć!", "Dobry wieczór!", "Cześć!"], intro: "Nadchodzi:", and: "i", more: "jeszcze {n}",
      today: "dziś", tomorrow: "jutro", days: "za {n} dni", yesterday: "minął wczoraj", overdue: "{n} dni po terminie",
      running: "trwa", at: "o {h}:{m}", atH: "o {h}:00" },
    pt: { hi: ["Bom dia!", "Boa tarde!", "Boa noite!", "Olá!"], intro: "Em breve:", and: "e", more: "mais {n}",
      today: "hoje", tomorrow: "amanhã", days: "daqui a {n} dias", yesterday: "venceu ontem", overdue: "atrasado há {n} dias",
      running: "a decorrer", at: "às {h}:{m}", atH: "às {h} horas" },
    tr: { hi: ["Günaydın!", "Merhaba!", "İyi akşamlar!", "Merhaba!"], intro: "Yaklaşanlar:", and: "ve", more: "{n} tane daha",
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
    var mid = mm === 0 ? "" : mm === 30 ? " και μισή" : mm === 15 ? " και τέταρτο" : mm === 45 ? " παρά τέταρτο" : " και " + mm;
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
  function hi(hour) { return say().hi[hour >= 5 && hour < 12 ? 0 : hour >= 12 && hour < 18 ? 1 : hour >= 18 && hour < 22 ? 2 : 3]; }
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
  var canSpeak = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
  var curBtn = null;      // Lautsprecher-Knopf der aktuellen Leiste (render() baut sie öfter neu auf)
  var tried = false;      // automatisches Sprechen nur einmal pro Öffnen der App
  var waiting = false;    // Browser hat blockiert: spricht beim ersten Tipp

  // Titel in der App-Sprache vorlesen - dieselbe Übersetzung wie auf den Karten (localTitle in templates.js):
  // "Arzttermin – Zahnarzt" wird auf Griechisch "Γιατρός – Οδοντίατρος".
  function spokenTitle(it) { return typeof localTitle === "function" ? localTitle(it) : it.title; }

  function dueItems() { return sortedItems().filter(function (it) { return status(it).days <= 7; }); }

  function greetingText() {
    var hello = hi(new Date().getHours());
    var due = dueItems();
    if (!due.length) return hello + " " + t("today.good") + " " + t("today.goodText");
    var parts = due.slice(0, MAX).map(function (it) {
      // "Arzttermin – Zahnarzt": statt Gedankenstrich eine kurze Sprechpause (Komma)
      var title = spokenTitle(it).replace(/\s+[–—-]\s+/g, ", ").replace(/[.:;!?]+$/, "");
      return title + " " + whenSpoken(it);
    });
    var rest = due.length - MAX;
    if (rest > 0) parts.push(fill(say().more, { n: rest }));
    var list = listText(parts);
    return hello + " " + say().intro + " " + list + (/[.!?]$/.test(list) ? "" : "."); // "… at 9 a.m." ohne zweiten Punkt
  }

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
  function plain(s) { return String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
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

  // Im Stimmenvergleich (17.12.2026) gewählt, beide Tempo 1,0: Englisch "Google UK English Female" (die App-Texte
  // sind britisch) und "Google US English" für Geräte auf amerikanischem Englisch (en-US). Gibt es sie nicht
  // (Edge, Safari), entscheidet die Wertung unten.
  // Spanisch: "Google español de Estados Unidos" (sicher eine Frauenstimme), ebenfalls im Vergleich gewählt.
  var PREFER = {
    en: /^en-us/i.test(String(LOCALE)) ? /^Google US English$/i : /^Google UK English Female$/i,
    es: /^Google español de Estados Unidos$/i
  };
  // Tempo: Deutsch klang langgezogen (gemessen: Edge 99, Google Deutsch 112 Wörter/Min) -> 1,1;
  // alle anderen Sprachen 1,0 (im Vergleich gewählt; vorher 0,95 für Google- und einfache Stimmen).
  var RATE = { de: 1.1 };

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
  var VOICE_WAIT = 3000, gaveUp = false;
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
  // Klappt es nicht (offline, Funktion oder Schlüssel fehlt, Grenze erreicht, länger als CLOUD_WAIT), spricht wie
  // bisher die Stimme des Browsers; nach einem Fehler in dieser Sitzung nur noch sie.
  // Seit 17.12.2026 alle App-Sprachen mit Seraphina (supabase/functions/speak).
  // TTS_CACHE hochzählen, wenn sich eine Stimme in speak ändert (alte Ansagen sonst im Gerät).
  var CLOUD = { de: 1, en: 1, el: 1, es: 1, fr: 1, it: 1, nl: 1, pl: 1, pt: 1, tr: 1 }, CLOUD_WAIT = 2500, TTS_CACHE = "livo-tts-3", TTS_KEEP = 20;
  try { caches.delete("livo-tts-1"); caches.delete("livo-tts-2"); } catch (e) {} // Englisch war Sonia, dann Emma
  var cloudJobs = {}, cloudReady = {}, cloudOff = false, cloudAudio = null, gen = 0;
  function cloudOn() {
    return !!CLOUD[LANG] && !cloudOff && typeof sb !== "undefined" && !!sb && !(typeof DEMO !== "undefined" && DEMO) && typeof Audio === "function";
  }
  function cloudId(text) { return location.origin + "/livo-tts/" + LANG + "/" + encodeURIComponent(text); }
  // Ansage holen - Promise auf das MP3 (Blob) oder null
  function cloudFetch(text) {
    if (!cloudOn()) return Promise.resolve(null);
    var id = cloudId(text);
    if (!cloudJobs[id]) cloudJobs[id] = cloudLoad(id, text).then(
      function (blob) { if (blob) cloudReady[id] = blob; return blob; },
      function () { cloudOff = true; return null; });
    return cloudJobs[id];
  }
  async function cloudLoad(id, text) {
    var cache = null;
    try { cache = await caches.open(TTS_CACHE); var hit = await cache.match(id); if (hit) return await hit.blob(); } catch (e) { cache = null; }
    var s = await sb.auth.getSession(), token = s.data.session && s.data.session.access_token;
    if (!token) return null;
    var res = await fetch(SUPABASE_URL + "/functions/v1/speak", {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: SUPABASE_KEY, Authorization: "Bearer " + token },
      body: JSON.stringify({ text: text, lang: LANG })
    });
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
  function playCloud(blob, onBlocked, text) {
    var url = URL.createObjectURL(blob), a = new Audio(url), done = false;
    cloudAudio = a;
    function end() { if (done) return; done = true; if (cloudAudio === a) cloudAudio = null; URL.revokeObjectURL(url); paint(); }
    a.onplaying = function () { waiting = false; paint(); };
    a.onpause = end;
    a.onended = end;
    a.onerror = function () { var was = !done; end(); if (was) speakBrowser(onBlocked, text); }; // Datei kaputt: Browser-Stimme
    var p = a.play();
    if (p && p.catch) p.catch(function (err) {
      if (done) return;
      end();
      // erst nach einem Tipp. Auch wenn schon getippt wurde: Safari erlaubt Ton nur direkt im Tipp - war die Ansage
      // da noch nicht fertig geladen, spielt sie beim nächsten Tipp (dann ist sie da).
      if (err && err.name === "NotAllowedError") (onBlocked || waitForTap)();
      else speakBrowser(onBlocked, text);
    });
    paint();
  }
  // alles anhalten - auch eine Ansage, die gerade noch geladen wird (gen)
  function stopAll() {
    gen++;
    if (canSpeak) window.speechSynthesis.cancel();
    if (cloudAudio) { var a = cloudAudio; cloudAudio = null; try { a.pause(); } catch (e) {} }
  }
  function busy() { return (canSpeak && window.speechSynthesis.speaking) || !!cloudAudio; }

  function paint() {
    if (!curBtn) return;
    var on = busy();
    curBtn.classList.toggle("on", on);
    curBtn.classList.toggle("wait", waiting && !on);
    curBtn.setAttribute("aria-pressed", on ? "true" : "false");
  }

  // onBlocked: wird gerufen, wenn der Browser das Sprechen ohne Tipp verweigert.
  // given: Antwort auf eine Frage ("Was steht an?"); ohne given spricht Livo die Begrüßung.
  var pendingText = null; // was beim nächsten Tipp gesprochen wird, falls der Browser blockiert hat
  function speak(onBlocked, given) {
    stopAll();
    var text = given || greetingText(), my = gen;
    pendingText = given || null;
    function browser() { whenVoices(function () { if (my === gen) speakBrowser(onBlocked, text); }); }
    if (!cloudOn()) return browser();
    var ready = cloudReady[cloudId(text)];
    if (ready) return playCloud(ready, onBlocked, text); // schon geladen: sofort, noch im Tipp
    var settled = false;
    var timer = setTimeout(function () { if (!settled) { settled = true; browser(); } }, CLOUD_WAIT);
    cloudFetch(text).then(function (blob) {
      if (settled) return;
      settled = true; clearTimeout(timer);
      if (my !== gen) return; // inzwischen angehalten oder neu gestartet
      if (blob) playCloud(blob, onBlocked, text); else browser();
    });
  }

  // Stimme des Browsers (alle anderen Sprachen, und Ersatz für die Server-Stimme)
  function speakBrowser(onBlocked, given) {
    var synth = window.speechSynthesis, started = false, text = given || greetingText();
    if (!canSpeak) return;
    synth.cancel();
    var u = new SpeechSynthesisUtterance(text);
    u.lang = LOCALE || LANG;
    var v = pickVoice();
    if (v) u.voice = v;
    u.rate = RATE[LANG] || 1; // siehe RATE
    u.onstart = function () { started = true; waiting = false; paint(); };
    u.onend = function () { paint(); };
    u.onerror = function (e) {
      paint();
      if (!started && onBlocked && (!e || e.error === "not-allowed")) onBlocked();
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
          stop: "wann ist sind wird werden lauft laeuft mein meine meinen meiner meines der die das den dem des ab fallig faellig nachste nachster nachsten nachstes termin mal muss ich zum zur beim bei am im was wieder" },
    en: { q: /(^|\s)when(\s|$)/, none: "I couldn't find a deadline for that.",
          stop: "when is are does do my the next due expire expires run runs out end ends of a an i have to go need will be what" },
    el: { q: /(^|\s)ποτε(\s|$)/, none: "Δεν βρήκα προθεσμία γι' αυτό.",
          stop: "ποτε ειναι ληγει ληγουν λήγει το τη την του της τον μου ο η οι τα επομενο επομενη επομενος πρεπει να παω στο στη στον στην θα" },
    es: { q: /(^|\s)cuando(\s|$)/, none: "No he encontrado ningún plazo para eso.",
          stop: "cuando es son vence vencen caduca caducan mi mis el la los las del de proximo proxima tengo que ir al a me toca" },
    fr: { q: /(^|\s)quand(\s|$)/, none: "Je n'ai trouvé aucune échéance pour cela.",
          stop: "quand est sont expire expirent mon ma mes le la les du de des prochain prochaine dois je aller au a l c'est est-ce que" },
    it: { q: /(^|\s)quando(\s|$)/, none: "Non ho trovato nessuna scadenza per questo.",
          stop: "quando e sono scade scadono il la lo i gli le mio mia miei mie del della prossimo prossima devo andare dal al c'e" },
    nl: { q: /(^|\s)wanneer(\s|$)/, none: "Daarvoor heb ik geen deadline gevonden.",
          stop: "wanneer is zijn verloopt verlopen mijn de het van volgende moet ik naar weer" },
    pl: { q: /(^|\s)kiedy(\s|$)/, none: "Nie ma takiego terminu.",
          stop: "kiedy jest sa wygasa mija moj moja moje mojego mojej ten ta nastepny nastepna musze isc do na mam" },
    pt: { q: /(^|\s)quando(\s|$)/, none: "Não encontrei nenhum prazo para isso.",
          stop: "quando e sao vence expira o a os as meu minha do da proximo proxima tenho de que ir ao" },
    tr: { q: /ne zaman/, none: "Bunun için bir tarih bulamadım.",
          stop: "ne zaman benim bir sonraki bitiyor doluyor mi mı var ki gerekiyor gitmem lazim" }
  };
  function itemSearchText(it) {
    var parts = [localTitle(it), it.title];
    for (var L in TPL_TEXT) { var x = TPL_TEXT[L][it.tpl]; if (x) parts.push(x.title || "", x.name0 || ""); }
    return " " + plain(parts.join(" ")).replace(/[^\p{L}\d]+/gu, " ") + " ";
  }
  function whenAnswer(s) {
    var W = WHEN[LANG] || WHEN.en, stop = {}, M = MONTH[LANG] || MONTH.en, loc = LOCALE || LANG;
    W.stop.split(" ").forEach(function (w) { stop[plain(w)] = 1; });
    // Apostroph trennt: "d'identité" -> "identite", "Ocak'ta" -> "ocak"
    var toks = s.split(/[^\p{L}\d]+/u).filter(function (w) { return w.length >= 3 && !stop[w]; });
    if (!toks.length) return null; // "Wann ist was?" - dann wie "Was steht an?"
    var best = 0, hits = [];
    sortedItems().forEach(function (it) {
      var hay = itemSearchText(it), words = hay.trim().split(" "), score = 0;
      toks.forEach(function (tok) {
        if (hay.indexOf(tok) > -1 || (tok.length >= 6 && hay.indexOf(tok.slice(0, -2)) > -1) ||
            words.some(function (w) { return w.length >= 4 && tok.indexOf(w) > -1; })) score++;
      });
      if (!score) return;
      if (score > best) { best = score; hits = []; }
      if (score === best) hits.push(it);
    });
    if (!hits.length) return W.none;
    var nowY = new Date().getFullYear();
    var parts = hits.slice(0, 3).map(function (it) {
      var d = fromISO(it.due), s2 = status(it);
      var opts = d.getFullYear() !== nowY ? { day: "numeric", month: "long", year: "numeric" } : { day: "numeric", month: "long" };
      var when = fill(M.on, { d: new Intl.DateTimeFormat(loc, opts).format(d) }) + (it.time ? " " + atText(it.time) : "");
      var rel = s2.running || Math.abs(s2.days) <= 60 ? ", " + whenSpoken(it) : "";
      return spokenTitleClean(it) + (LANG === "fr" ? " : " : ": ") + when + rel;
    });
    var body = parts.join(". ");
    return body + (/[.!?]$/.test(body) ? "" : ".");
  }

  var EL_MONTHS = ["Ιανουάριος", "Φεβρουάριος", "Μάρτιος", "Απρίλιος", "Μάιος", "Ιούνιος", "Ιούλιος", "Αύγουστος", "Σεπτέμβριος", "Οκτώβριος", "Νοέμβριος", "Δεκέμβριος"];
  function askedMonth(text, s) {
    var M = MONTH[LANG] || MONTH.en, now = new Date(), cur = now.getMonth() + 1, curY = now.getFullYear(), m = 0;
    if (M.next.test(s)) return cur === 12 ? { y: curY + 1, m: 1 } : { y: curY, m: cur + 1 };
    if (M.now.test(s)) return { y: curY, m: cur };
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
  function monthAnswer(ym) {
    var S = say(), R = RANGE[LANG] || RANGE.en, M = MONTH[LANG] || MONTH.en, loc = LOCALE || LANG;
    var from = new Date(ym.y, ym.m - 1, 1), to = new Date(ym.y, ym.m, 0), t0 = today();
    if (from < t0) from = t0; // laufender Monat: ab heute
    // alle Termine im Monat, mit Wiederholungen und Zeiträumen (occurrences aus "Jahr im Blick", app.js);
    // jede Frist einmal, am ersten Termin im Monat
    var map = typeof occurrences === "function" ? occurrences(from, to) : {}, seen = {}, list = [];
    Object.keys(map).sort().forEach(function (iso) {
      map[iso].forEach(function (it) { if (!seen[it.id]) { seen[it.id] = 1; list.push({ it: it, iso: iso }); } });
    });
    // Griechisch liefert der Browser den Monat oft im Genitiv ("Ιανουαρίου") - als Überschrift gehört der Nominativ
    var head = LANG === "el" ? EL_MONTHS[ym.m - 1] : new Intl.DateTimeFormat(loc, { month: "long" }).format(new Date(ym.y, ym.m - 1, 15));
    head = head.charAt(0).toUpperCase() + head.slice(1) + (ym.y !== new Date().getFullYear() ? " " + ym.y : "") + (LANG === "fr" ? " :" : ":");
    if (!list.length) return head + " " + R.nothing + ". " + t("today.good");
    var fmt = new Intl.DateTimeFormat(loc, { day: "numeric", month: "long" });
    var parts = list.slice(0, MAX).map(function (x) {
      return spokenTitleClean(x.it) + " " + fill(M.on, { d: fmt.format(fromISO(x.iso)) }) + (x.it.time ? " " + atText(x.it.time) : "");
    });
    if (list.length > MAX) parts.push(fill(S.more, { n: list.length - MAX }));
    var body = listText(parts);
    return head + " " + body + (/[.!?]$/.test(body) ? "" : ".");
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
    var parts = list.slice(0, MAX).map(function (it) {
      var s = status(it), title = spokenTitleClean(it);
      if (range === "today") return title + (s.running ? " " + S.running : it.time ? " " + atText(it.time) : "");
      if (range === "tomorrow") return title + (it.time ? " " + atText(it.time) : "");
      return title + " " + whenSpoken(it);
    });
    if (list.length > MAX) parts.push(fill(S.more, { n: list.length - MAX }));
    var body = listText(parts);
    return (range ? R[range] : S.intro) + " " + body + (/[.!?]$/.test(body) ? "" : ".");
  }
  // Ist text eine Frage nach Fristen? Dann Antwort sprechen und zurückgeben, sonst null (= neue Frist anlegen)
  window.livoAnswer = function (text) {
    var A = ASK[LANG] || ASK.en;
    var s = plain(String(text).replace(/[’`´]/g, "'")).replace(/[.,!¡¿?;:"„“”«»()]/g, " ").replace(/\s+/g, " ").trim();
    var hasQ = /[?¿]/.test(text) || (LANG === "el" && /;\s*$/.test(text)); // griechisches Fragezeichen ist ";"
    var dated = false;
    try { dated = typeof draftFrom === "function" && !!(draftFrom(text) || {}).due; } catch (e) {}
    if (!(hasQ || A.strong.test(s) || (A.weak.test(s) && !dated))) return null;
    var range = A.late.test(s) ? "late" : A.today.test(s) ? "today" : A.tomorrow.test(s) ? "tomorrow"
      : A.week.test(s) && !A.next.test(s) ? "week" : "";
    var ym = range ? null : askedMonth(text, s);
    var W = WHEN[LANG] || WHEN.en;
    var answer = (!range && !ym && W.q.test(s) && whenAnswer(s)) || (ym ? monthAnswer(ym) : answerText(range));
    speak(null, answer);
    return answer;
  };

  function autoSpeak() {
    if (tried || !canSpeak || !dueItems().length) return; // ohne anstehende Fristen bleibt Livo still
    tried = true;
    speak(waitForTap);
  }

  var SVG_SPK = '<svg class="ico-spk" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
  var SVG_STOP = '<svg class="ico-stop" viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2.5" fill="currentColor"/></svg>';

  // Lautsprecher oben rechts im Kasten "Deine Fristen auf einen Blick" (todayHTML in app.js)
  function showGreeting() {
    var head = document.querySelector("#list .todaybox-head");
    if (!head || !items.length || (typeof canEdit === "function" && !canEdit())) return;
    var ctl = document.createElement("span");
    ctl.className = "livo-greet-ctl";
    ctl.innerHTML = '<span class="livo-greet-txt">' + esc(greetingText()) + "</span>" + // nur für Bildschirmleser, optisch versteckt
      (canSpeak ? '<button type="button" class="livo-greet-btn" aria-pressed="false" aria-label="Livo">' + SVG_SPK + SVG_STOP + "</button>" : "");
    head.appendChild(ctl);
    var btn = ctl.querySelector(".livo-greet-btn");
    curBtn = btn;
    if (btn) btn.addEventListener("click", function () {
      waiting = false;
      if (busy()) { stopAll(); paint(); return; }
      speak(null); // Server-Stimme ist meist schon geladen, Browser-Stimmen sowieso
    });
    paint();
    // Erst sprechen, wenn laufende Übersetzungen (translate.js, DeepL) da sind - höchstens 2 s. Sonst sagt die
    // Ansage beim ersten Öffnen in einem neuen Browser noch "Schwimmkurs" statt "Μαθήματα κολύμβησης".
    var ready = typeof trIdle === "function" ? trIdle(2000) : Promise.resolve();
    ready.then(function () {
      if (dueItems().length) cloudFetch(greetingText()); // Server-Stimme vorladen
      autoSpeak();
    });
  }

  // "Hey Livo" (Mikrofon oben in der Hey-Livo-Leiste und im Auswahlfenster): Livo hört zu - nicht gleichzeitig sprechen
  if (typeof showVoice === "function") {
    var baseShowVoice = showVoice;
    showVoice = function () { stopAll(); paint(); return baseShowVoice.apply(this, arguments); };
  }

  // render() baut die Liste jedes Mal neu auf - danach den Lautsprecher wieder einsetzen
  var baseRender = render;
  render = function () { baseRender(); showGreeting(); };
})();
