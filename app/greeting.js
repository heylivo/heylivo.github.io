// heylivo: "Livo begrüßt dich" - beim Öffnen spricht Livo automatisch, was ansteht
// (überfällig + die nächsten 7 Tage). Statt Text zeigt die App oben rechts im Kasten "Deine Fristen auf einen Blick" nur Mikrofon und Lautsprecher:
// Lautsprecher = Ansage noch einmal hören, Mikrofon = "Hey Livo" (neue Frist sagen).
// Sprachausgabe des Browsers: kostenlos, nichts verlässt das Gerät, keine KI-API nötig.
// Browser (Chrome, Safari) erlauben Sprache oft erst nach einem Tipp. Dann wartet Livo auf den ersten Tipp
// in der App und spricht dann; der Lautsprecher pulsiert, solange die Ansage noch aussteht.
// Nutzt vorhandene Funktionen aus app.js/i18n.js: items, sortedItems, status, whenText, t, esc, canEdit, showVoice, showPlus, LANG, LOCALE.
// Muss in index.html NACH app.js geladen werden.

(function () {
  var HELLO = {
    de: "Hallo!", en: "Hi!", el: "Γεια σου!", es: "¡Hola!", fr: "Bonjour !",
    it: "Ciao!", nl: "Hallo!", pl: "Cześć!", pt: "Olá!", tr: "Merhaba!"
  };
  var COMING = {
    de: "Das steht an:", en: "Coming up:", el: "Έρχονται:", es: "Lo que viene:", fr: "À venir :",
    it: "In arrivo:", nl: "Dit komt eraan:", pl: "Nadchodzi:", pt: "Em breve:", tr: "Yaklaşanlar:"
  };
  var MAX = 4;            // mehr als vier Fristen vorzulesen wird zu lang
  var canSpeak = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
  var curBtn = null;      // Lautsprecher-Knopf der aktuellen Leiste (render() baut sie öfter neu auf)
  var tried = false;      // automatisches Sprechen nur einmal pro Öffnen der App
  var waiting = false;    // Browser hat blockiert: spricht beim ersten Tipp

  // Titel von Vorlagen-Fristen in der aktuellen Sprache vorlesen: "Urlaub – Mallorca" wird auf Englisch "Holiday – Mallorca".
  // Gespeichert ist der Titel in der Sprache, in der die Frist angelegt wurde; hier wird nur der Vorlagen-Teil übersetzt.
  // Selbst getippte oder gesprochene Freitexte (z. B. "Elternabend") und Namen bleiben, wie sie sind.
  function escRx(x) { return x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  function tplTitleSpoken(it) {
    var cur = typeof TPL_TEXT !== "undefined" && TPL_TEXT[LANG] && TPL_TEXT[LANG][it.tpl];
    if (!cur) return it.title;
    for (var L in TPL_TEXT) {
      var x = L !== LANG && TPL_TEXT[L][it.tpl];
      if (!x) continue;
      if (x.name0 && it.title === x.name0) return cur.name0 || it.title;
      if (x.name && x.name.indexOf("{what}") > -1 && cur.name) {
        var parts = x.name.split("{what}"), m = new RegExp("^" + escRx(parts[0]) + "(.+?)" + escRx(parts[1] || "") + "$").exec(it.title);
        if (m) return cur.name.replace("{what}", m[1]);
      }
    }
    return it.title;
  }

  // Ein-Wort-Titel, die man oft selbst tippt: Bei "Urlaubstage" ist der Titel freier Text ("{what}"), meist nur "Urlaub".
  // Das Wort wird in der aktuellen Sprache gesprochen. Erstes Wort je Sprache = so spricht Livo es, die weiteren werden nur erkannt.
  var WORDS = [
    { de: ["Urlaub", "Ferien"], en: ["Holiday", "Holidays", "Vacation"], el: ["Διακοπές"], es: ["Vacaciones"],
      fr: ["Vacances", "Congés"], it: ["Vacanze", "Ferie"], nl: ["Vakantie"], pl: ["Urlop", "Wakacje"],
      pt: ["Férias"], tr: ["Tatil"] }
  ];
  function low(s) { return String(s).trim().toLowerCase(); }
  function spokenTitle(it) {
    var s = tplTitleSpoken(it);
    if (s !== it.title) return s;
    var want = low(it.title);
    for (var i = 0; i < WORDS.length; i++) {
      var w = WORDS[i], own = w[LANG];
      if (!own) continue;
      for (var L in w) if (w[L].some(function (x) { return low(x) === want; })) return L === LANG ? it.title : own[0];
    }
    return it.title;
  }

  function dueItems() { return sortedItems().filter(function (it) { return status(it).days <= 7; }); }

  function greetingText() {
    var hello = HELLO[LANG] || HELLO.en;
    var due = dueItems();
    if (!due.length) return hello + " " + t("today.good") + " " + t("today.goodText");
    var parts = due.slice(0, MAX).map(function (it) {
      var s = status(it);
      var when = s.running ? t("when.running") : whenText(s.days);
      return spokenTitle(it) + (it.time && s.days === 0 ? ", " + it.time : "") + ": " + when;
    });
    var rest = due.length - MAX;
    return hello + " " + (COMING[LANG] || COMING.en) + " " + parts.join(". ") + "." + (rest > 0 ? " +" + rest : "");
  }

  // Livo spricht mit einer Frauenstimme - in jeder Sprache. Das Geschlecht verrät der Browser nicht, nur der Name der Stimme.
  // Namen von Edge (Microsoft … Online (Natural)), Windows, Apple (iPhone/Mac), Chrome (Google …) und Samsung (SMTf = weiblich).
  var FEMALE = new RegExp("\\b(female|woman|frau|smtf\\d*|" +
    "katja|hedda|amala|seraphina|louisa|elke|gisela|klarissa|maja|tanja|anna|helena|petra|marlene|vicki|ingrid|sandy|shelley|flo|grandma|" +
    "aria|jenny|ava|emma|michelle|ana|libby|maisie|sonia|natasha|clara|zira|hazel|susan|samantha|karen|moira|tessa|fiona|victoria|allison|zoe|serena|kathy|nicky|catherine|emily|lekha|neerja|" +
    "athina|melina|" +
    "elvira|ximena|dalia|laura|sabina|monica|mónica|paulina|marisol|paloma|elena|lucia|lucía|triana|estrella|irene|nuria|" +
    "denise|eloise|éloïse|vivienne|hortense|julie|amelie|amélie|audrey|marie|aurelie|aurélie|sylvie|brigitte|celeste|coralie|celine|céline|" +
    "elsa|isabella|alice|federica|paola|fiamma|irma|palmira|pierina|" +
    "colette|fenna|claire|ellen|dena|hanna|" +
    "zofia|agnieszka|zosia|ewa|" +
    "raquel|francisca|thalita|helia|maria|joana|luciana|catarina|fernanda|brenda|elza|manuela|leila|yara|giovanna|" +
    "emel|yelda|filiz|seda)\\b");
  var MALE = new RegExp("\\b(male|man|mann|smtm\\d*|" +
    "conrad|florian|killian|stefan|markus|yannick|viktor|ralf|ralph|bernd|christoph|kasper|klaus|hans|" +
    "guy|andrew|brian|christopher|eric|roger|steffan|ryan|thomas|david|mark|george|daniel|alex|fred|tom|aaron|arthur|gordon|lee|oliver|rishi|evan|nathan|reed|rocko|grandpa|albert|junior|eddy|william|liam|james|tony|jason|ethan|prabhat|" +
    "nestoras|nikos|stefanos|" +
    "alvaro|álvaro|jorge|pablo|raul|raúl|juan|diego|carlos|arnau|dario|elias|saul|gerardo|jose|josé|" +
    "henri|remy|rémy|paul|nicolas|alain|jerome|jérôme|maurice|yves|gerard|fabrice|antoine|jean|" +
    "giuseppe|cosimo|luca|benigno|calimero|gianni|lisandro|rinaldo|" +
    "maarten|frank|xander|arnaud|" +
    "marek|adam|krzysztof|jacek|" +
    "duarte|antonio|antónio|felipe|filipe|donato|fabio|julio|nicolau|valerio|humberto|luciano|" +
    "ahmet|tolga|cem)\\b");
  // Chromes eigene Stimmen heißen nur nach der Sprache; diese sind weiblich.
  var GOOGLE_FEMALE = /^google (deutsch|us english|français|italiano|nederlands|polski|português do brasil|español de estados unidos)$/;

  // Frauenstimme zählt mehr als alles andere (±100); darunter die natürlichste Stimme der Sprache:
  // Neural/Natural (Edge), Premium/Enhanced/Siri (Apple), Google (Chrome), "Compact" (klingt blechern) zählt weniger.
  // Gibt es auf dem Gerät nur eine Männerstimme, spricht Livo trotzdem - lieber als gar nicht.
  function pickVoice() {
    var voices = window.speechSynthesis.getVoices() || [];
    var want = String(LOCALE || LANG).toLowerCase(), best = null, bestScore = -Infinity;
    voices.forEach(function (v) {
      var lang = v.lang.toLowerCase().replace("_", "-");
      if (lang.indexOf(LANG) !== 0) return;
      var n = v.name.toLowerCase(), score = lang === want ? 10 : 5;
      if (FEMALE.test(n) || GOOGLE_FEMALE.test(n)) score += 100;
      else if (MALE.test(n)) score -= 100;
      if (/neural|natural|online/.test(n)) score += 30;
      if (/premium|enhanced|siri/.test(n)) score += 25;
      if (/google/.test(n)) score += 20;
      if (/compact/.test(n)) score -= 10;
      if (!v.localService) score += 3;
      if (score > bestScore) { best = v; bestScore = score; }
    });
    return best;
  }

  function paint() {
    if (!curBtn) return;
    var on = canSpeak && window.speechSynthesis.speaking;
    curBtn.classList.toggle("on", on);
    curBtn.classList.toggle("wait", waiting && !on);
    curBtn.setAttribute("aria-pressed", on ? "true" : "false");
  }

  // onBlocked: wird gerufen, wenn der Browser das Sprechen ohne Tipp verweigert
  function speak(onBlocked) {
    var synth = window.speechSynthesis, started = false, text = greetingText();
    synth.cancel();
    var u = new SpeechSynthesisUtterance(text);
    u.lang = LOCALE || LANG;
    var v = pickVoice();
    if (v) u.voice = v;
    u.rate = 0.95; // etwas ruhiger klingt natürlicher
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
      speak(null);
    }, true);
  }

  function autoSpeak() {
    if (tried || !canSpeak || !dueItems().length) return; // ohne anstehende Fristen bleibt Livo still
    tried = true;
    speak(waitForTap);
  }

  var SVG_MIC = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
  var SVG_SPK = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';

  // Mikrofon + Lautsprecher oben rechts im Kasten "Deine Fristen auf einen Blick" (todayHTML in app.js)
  function showGreeting() {
    var head = document.querySelector("#list .todaybox-head");
    if (!head || !items.length || (typeof canEdit === "function" && !canEdit())) return;
    var ctl = document.createElement("span");
    ctl.className = "livo-greet-ctl";
    ctl.innerHTML = '<span class="livo-greet-txt">' + esc(greetingText()) + "</span>" + // nur für Bildschirmleser, optisch versteckt
      '<button type="button" class="livo-greet-mic" aria-label="Hey Livo">' + SVG_MIC + "</button>" +
      (canSpeak ? '<button type="button" class="livo-greet-btn" aria-pressed="false" aria-label="Livo">' + SVG_SPK + "</button>" : "");
    head.appendChild(ctl);
    var btn = ctl.querySelector(".livo-greet-btn"), mic = ctl.querySelector(".livo-greet-mic");
    curBtn = btn;
    if (btn) btn.addEventListener("click", function () {
      var synth = window.speechSynthesis;
      waiting = false;
      if (synth.speaking) { synth.cancel(); paint(); return; }
      speak(null);
    });
    mic.addEventListener("click", function () {
      if (canSpeak) window.speechSynthesis.cancel(); // Livo hört zu - nicht gleichzeitig sprechen
      if (typeof canEdit === "function" && !canEdit()) return showPlus();
      showVoice();
    });
    paint();
    autoSpeak();
  }

  // render() baut die Liste jedes Mal neu auf - danach Mikrofon und Lautsprecher wieder einsetzen
  var baseRender = render;
  render = function () { baseRender(); showGreeting(); };
})();
