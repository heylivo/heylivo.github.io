// heylivo: Menü unten am Handy (02.01.2027) - Start, Kalender, Neu, Frag Livo, Mehr. Gilt nur bis 600 px Breite, am Computer bleibt alles wie vorher.
// Die Fenster der App (openSheet in app.js) werden hier zu ganzen Seiten zwischen Kopfzeile und Menü:
//   tab = gewählter Knopf. Auf "start" öffnen sich Fenster weiter von unten (Frist ansehen, "Hey Livo" …),
//   in den anderen Reitern bekommt das Fenster die Klasse "page"; r-cal, r-neu, r-ask, r-mehr = Hauptseite des Reiters, alles andere hat oben "Zurück".
//   Nach closeSheet(): aus Kalender und Mehr zurück auf deren Hauptseite, aus Neu und Frag Livo auf Start.
// app.js ruft opened(), closed(), root(), painted() und note(); help.js, absicht.js und katalog.js holen mit help() und answer() die Wegbeschreibungen fürs Menü.
(function () {
  // de: du · el: εσύ · fr und pt: Sie-Form wie in der übrigen App. "Mehr" ist im Menü in allen Sprachen nur das Zeichen mit drei Punkten, das Wort steht als Überschrift auf der Seite (französisch "Menu": "Plus" wäre verwechselbar mit Livo Plus)
  var T = {
    de: { start: "Start", neu: "Neu", mehr: "Mehr", erin: "Erinnerungen", erinSub: "Meldungen auf dein Handy", on: "An", off: "Aus", verb: "Kalender verbinden", lang: "App in 10 Sprachen", guide: "Tipps zu Ausweis, TÜV und mehr", site: "Website", siteSub: "heylivo.com öffnen",
      bell: "Tippe oben rechts auf die Glocke.", bellOn: "Tippe dafür oben rechts auf die Glocke und schalte die Erinnerungen ein.", langWay: "Tippe unten auf die drei Punkte und dann auf „{l}“.", set: "Das findest du unten hinter den drei Punkten: Konto, Erinnerungen, Kalender verbinden, Livo Plus und Sprache.",
      a33: "Mit Livo Plus: Tippe unten auf die drei Punkte, dann auf „{v}“ und wähle Google, iPhone oder Outlook. Neue Fristen kommen automatisch dazu.", a14: "Tippe unten auf die drei Punkte, dann auf „Livo Plus“ und sichere zuerst dein Konto mit deiner E-Mail-Adresse. Bezahlt wird sicher über Stripe." },
    en: { start: "Home", neu: "New", mehr: "More", erin: "Reminders", erinSub: "Messages to your phone", on: "On", off: "Off", verb: "Connect calendar", lang: "App in 10 languages", guide: "Deadlines in Germany explained", site: "Website", siteSub: "Open heylivo.com",
      bell: "Tap the bell at the top right.", bellOn: "For that, tap the bell at the top right and turn on reminders.", langWay: "Tap the three dots at the bottom, then “{l}”.", set: "You'll find that under the three dots at the bottom: account, reminders, connect calendar, Livo Plus and language.",
      a33: "With Livo Plus: tap the three dots at the bottom, then “{v}”, and choose Google, iPhone or Outlook. New deadlines are added automatically.", a14: "Tap the three dots at the bottom, then “Livo Plus”, and secure your account with your email address first. Payment runs safely through Stripe." },
    el: { start: "Αρχική", neu: "Νέα", mehr: "Περισσότερα", erin: "Υπενθυμίσεις", erinSub: "Μηνύματα στο κινητό σου", on: "Ενεργές", off: "Ανενεργές", verb: "Σύνδεση ημερολογίου", lang: "Εφαρμογή σε 10 γλώσσες", guide: "Προθεσμίες στη Γερμανία (αγγλικά)", site: "Ιστοσελίδα", siteSub: "Άνοιγμα heylivo.com",
      bell: "Πάτησε το καμπανάκι πάνω δεξιά.", bellOn: "Για αυτό πάτησε το καμπανάκι πάνω δεξιά και άνοιξε τις υπενθυμίσεις.", langWay: "Πάτησε κάτω τις τρεις τελείες και μετά το «{l}».", set: "Θα τα βρεις κάτω στις τρεις τελείες: λογαριασμός, υπενθυμίσεις, σύνδεση ημερολογίου, Livo Plus και γλώσσα.",
      a33: "Με το Livo Plus: πάτησε κάτω τις τρεις τελείες, μετά το «{v}» και διάλεξε Google, iPhone ή Outlook. Οι νέες προθεσμίες προστίθενται αυτόματα.", a14: "Πάτησε κάτω τις τρεις τελείες, μετά το «Livo Plus» και πρώτα ασφάλισε τον λογαριασμό σου με το email σου. Η πληρωμή γίνεται με ασφάλεια μέσω Stripe." },
    es: { start: "Inicio", neu: "Nuevo", mehr: "Más", erin: "Avisos", erinSub: "Mensajes en tu móvil", on: "Activados", off: "Desactivados", verb: "Conectar calendario", lang: "App en 10 idiomas", guide: "Plazos en Alemania (en inglés)", site: "Sitio web", siteSub: "Abrir heylivo.com",
      bell: "Toca la campana arriba a la derecha.", bellOn: "Para eso, toca la campana arriba a la derecha y activa los avisos.", langWay: "Toca los tres puntos de abajo y después «{l}».", set: "Lo encuentras abajo en los tres puntos: cuenta, avisos, conectar calendario, Livo Plus e idioma.",
      a33: "Con Livo Plus: toca los tres puntos de abajo, después «{v}» y elige Google, iPhone u Outlook. Los plazos nuevos se añaden solos.", a14: "Toca los tres puntos de abajo, después «Livo Plus» y asegura primero tu cuenta con tu correo. El pago es seguro a través de Stripe." },
    fr: { start: "Accueil", neu: "Nouveau", mehr: "Menu", erin: "Rappels", erinSub: "Messages sur votre portable", on: "Activés", off: "Désactivés", verb: "Connecter le calendrier", lang: "Appli en 10 langues", guide: "Échéances en Allemagne (en anglais)", site: "Site web", siteSub: "Ouvrir heylivo.com",
      bell: "Touchez la cloche en haut à droite.", bellOn: "Pour cela, touchez la cloche en haut à droite et activez les rappels.", langWay: "Touchez les trois points en bas, puis « {l} ».", set: "Vous trouvez tout en bas, sous les trois points : compte, rappels, connexion du calendrier, Livo Plus et langue.",
      a33: "Avec Livo Plus : touchez les trois points en bas, puis « {v} », et choisissez Google, iPhone ou Outlook. Les nouvelles échéances s’ajoutent toutes seules.", a14: "Touchez les trois points en bas, puis « Livo Plus », et sécurisez d’abord votre compte avec votre adresse e-mail. Le paiement est sûr, via Stripe." },
    it: { start: "Home", neu: "Nuovo", mehr: "Altro", erin: "Promemoria", erinSub: "Messaggi sul tuo telefono", on: "Attivi", off: "Disattivati", verb: "Collega calendario", lang: "App in 10 lingue", guide: "Scadenze in Germania (in inglese)", site: "Sito web", siteSub: "Apri heylivo.com",
      bell: "Tocca la campanella in alto a destra.", bellOn: "Per questo tocca la campanella in alto a destra e attiva i promemoria.", langWay: "Tocca i tre puntini in basso e poi «{l}».", set: "Trovi tutto in basso, nei tre puntini: account, promemoria, collega calendario, Livo Plus e lingua.",
      a33: "Con Livo Plus: tocca i tre puntini in basso, poi «{v}» e scegli Google, iPhone o Outlook. Le nuove scadenze si aggiungono da sole.", a14: "Tocca i tre puntini in basso, poi «Livo Plus» e prima proteggi il tuo account con il tuo indirizzo e-mail. Il pagamento è sicuro, tramite Stripe." },
    nl: { start: "Home", neu: "Nieuw", mehr: "Meer", erin: "Herinneringen", erinSub: "Berichten op je telefoon", on: "Aan", off: "Uit", verb: "Agenda koppelen", lang: "App in 10 talen", guide: "Deadlines in Duitsland (Engels)", site: "Website", siteSub: "heylivo.com openen",
      bell: "Tik rechtsboven op het belletje.", bellOn: "Tik daarvoor rechtsboven op het belletje en zet de herinneringen aan.", langWay: "Tik onderaan op de drie puntjes en dan op “{l}”.", set: "Dat vind je onderaan bij de drie puntjes: account, herinneringen, agenda koppelen, Livo Plus en taal.",
      a33: "Met Livo Plus: tik onderaan op de drie puntjes, dan op “{v}” en kies Google, iPhone of Outlook. Nieuwe deadlines komen er vanzelf bij.", a14: "Tik onderaan op de drie puntjes, dan op “Livo Plus” en beveilig eerst je account met je e-mailadres. Je betaalt veilig via Stripe." },
    pl: { start: "Start", neu: "Nowy", mehr: "Więcej", erin: "Przypomnienia", erinSub: "Wiadomości na twój telefon", on: "Włączone", off: "Wyłączone", verb: "Połącz kalendarz", lang: "Aplikacja w 10 językach", guide: "Terminy w Niemczech (po angielsku)", site: "Strona internetowa", siteSub: "Otwórz heylivo.com",
      bell: "Dotknij dzwonka w prawym górnym rogu.", bellOn: "W tym celu dotknij dzwonka w prawym górnym rogu i włącz przypomnienia.", langWay: "Dotknij na dole trzech kropek, a potem „{l}”.", set: "Znajdziesz to na dole pod trzema kropkami: konto, przypomnienia, połączenie kalendarza, Livo Plus i język.",
      a33: "Z Livo Plus: dotknij na dole trzech kropek, potem „{v}” i wybierz Google, iPhone lub Outlook. Nowe terminy dochodzą same.", a14: "Dotknij na dole trzech kropek, potem „Livo Plus” i najpierw zabezpiecz konto swoim adresem e-mail. Płacisz bezpiecznie przez Stripe." },
    pt: { start: "Início", neu: "Novo", mehr: "Mais", erin: "Lembretes", erinSub: "Mensagens no seu telemóvel", on: "Ligados", off: "Desligados", verb: "Ligar calendário", lang: "App em 10 idiomas", guide: "Prazos na Alemanha (em inglês)", site: "Site", siteSub: "Abrir heylivo.com",
      bell: "Toque no sino no canto superior direito.", bellOn: "Para isso, toque no sino no canto superior direito e ligue os lembretes.", langWay: "Toque nos três pontos em baixo e depois em «{l}».", set: "Encontra isso em baixo, nos três pontos: conta, lembretes, ligar calendário, Livo Plus e idioma.",
      a33: "Com o Livo Plus: toque nos três pontos em baixo, depois em «{v}» e escolha Google, iPhone ou Outlook. Os prazos novos entram sozinhos.", a14: "Toque nos três pontos em baixo, depois em «Livo Plus» e proteja primeiro a sua conta com o seu email. O pagamento é feito com segurança através da Stripe." },
    tr: { start: "Ana sayfa", neu: "Yeni", mehr: "Diğer", erin: "Hatırlatmalar", erinSub: "Telefonuna mesaj", on: "Açık", off: "Kapalı", verb: "Takvimi bağla", lang: "10 dilde uygulama", guide: "Almanya’da süreler (İngilizce)", site: "Web sitesi", siteSub: "heylivo.com’u aç",
      bell: "Sağ üstteki zile dokun.", bellOn: "Bunun için sağ üstteki zile dokun ve hatırlatmaları aç.", langWay: "Altta üç noktaya, sonra “{l}” satırına dokun.", set: "Bunları alttaki üç noktada bulursun: hesap, hatırlatmalar, takvimi bağlama, Livo Plus ve dil.",
      a33: "Livo Plus ile: altta üç noktaya, sonra “{v}” satırına dokun ve Google, iPhone ya da Outlook’u seç. Yeni tarihler kendiliğinden eklenir.", a14: "Altta üç noktaya, sonra “Livo Plus” satırına dokun ve önce hesabını e-postanla güvenceye al. Ödeme Stripe üzerinden güvenle yapılır." }
  }[LANG];
  var SVG = {
    cal: '<path d="M8 2v4M16 2v4M3 10h18"/><rect x="3" y="4" width="18" height="18" rx="2"/>',
    mehr: '<circle cx="4" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="20" cy="12" r="2"/>', neu: '<path d="M5 12h14M12 5v14"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20"/>',
    book: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
    site: '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    how: '<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-2.9 3-2.9 3M12 17h.01"/>'
  };
  function svg(k) { return '<svg class="lu" viewBox="0 0 24 24" aria-hidden="true">' + SVG[k] + '</svg>'; }
  function fill(s) { return s.replace("{l}", t("lang")).replace("{v}", T.verb); }

  var mq = matchMedia("(max-width: 600px)"), tab = "start", sub = "", root = "", busy = false, pushed = false, painted = false;
  function on() { return mq.matches; }

  /* ---------- Leiste ---------- */
  var nav = document.createElement("nav"), bell = document.createElement("button");
  nav.className = "mnav";
  nav.setAttribute("aria-label", T.mehr);
  var ask = t("info.ask"), askShort = ask.length > 11 ? "Livo" : ask;
  nav.innerHTML = [["start", ico("house"), T.start], ["cal", svg("cal"), t("info.cal")], ["neu", svg("neu"), T.neu], ["ask", QA_ICON, askShort], ["mehr", svg("mehr"), T.mehr]].map(function (b) {
    return '<button type="button" class="mnav-b b-' + b[0] + '" data-menu="' + b[0] + '"' + (b[0] === "neu" ? ' aria-label="' + esc(t("add")) + '"' : b[0] === "ask" ? ' aria-label="' + esc(ask) + '"' : b[0] === "mehr" ? ' aria-label="' + esc(T.mehr) + '"' : "") + '>' +
      '<i>' + b[1] + '</i>' + (b[0] === "mehr" ? "" : '<span>' + esc(b[2]) + '</span>') + '</button>';
  }).join("");
  bell.type = "button";
  bell.className = "mbell";
  bell.setAttribute("data-menu", "bell");
  document.querySelector(".topbar").appendChild(bell);
  document.body.appendChild(nav);

  // Nur warnen, wenn es etwas zu erinnern gibt und der Stand schon bekannt ist (pushState kommt erst nach dem Laden)
  function pushOff() { return !!pushState && pushState !== "on" && items.length > 0 && canEdit(); }
  function mark() {
    document.body.classList.toggle("inpage", on() && tab !== "start");
    Array.prototype.forEach.call(nav.children, function (b) {
      if (b.getAttribute("data-menu") === tab) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
    });
    var off = pushOff();
    bell.className = "mbell" + (off ? " off" : "");
    bell.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + INFO_SVG[off ? "belloff" : "bell"] + '</svg>';
    var label = T.erin + (pushState ? ": " + (pushState === "on" ? T.on : T.off) : "");
    bell.setAttribute("aria-label", label);
    bell.title = label;
    // Roter Punkt auf "Mehr": Konto noch nicht gesichert
    nav.lastChild.classList.toggle("dot", !DEMO && painted && items.length > 0 && !userEmail);
  }

  /* ---------- Seiten ---------- */
  function row(icon, title, text, attr, right, cls) {
    return '<button type="button" class="mrow" ' + attr + '><i>' + icon + '</i><span><b>' + esc(title) + '</b>' + (text ? '<small>' + text + '</small>' : "") + '</span>' +
      (right ? '<em class="' + (cls || "") + '">' + esc(right) + '</em>' : "") + '<span class="chev" aria-hidden="true">›</span></button>';
  }
  function link(icon, title, text, href) {
    return '<a class="mrow" href="' + esc(href) + '"><i>' + icon + '</i><span><b>' + esc(title) + '</b><small>' + esc(text) + '</small></span><span class="chev" aria-hidden="true">›</span></a>';
  }
  function plusText() {
    if (DEMO) return "";
    if (isPlus()) return esc(t("status.plus", { date: fmt(fromISO(plusUntil)) }));
    var left = trialDaysLeft();
    if (left === null || left < 0) return "";
    return esc(t("status.trial")) + " " + (left === 0 ? t("status.today") : left === 1 ? t("status.left1") : t("status.left", { n: left }));
  }
  function moreHTML() {
    var demo = 'data-menu="demo"', de = LANG === "de", legal = document.getElementById("appLinks").cloneNode(true);
    if (legal.firstElementChild) legal.firstElementChild.remove(); // "Ratgeber" steht oben als eigene Zeile
    return '<h3>' + esc(T.mehr) + '</h3><div class="mgroup">' +
      row(ico("lock"), t("info.acc"), esc(userEmail || t("acc.secure")), DEMO ? demo : 'data-act="account"', !DEMO && !userEmail && items.length ? "!" : "", "warn") +
      row(ico("bell"), T.erin, esc(T.erinSub), DEMO && !pushState ? demo : 'data-menu="push"', pushState ? (pushState === "on" ? T.on : T.off) : "", pushState === "on" ? "good" : "warn") +
      row(ico("star"), "Livo Plus", plusText(), 'data-act="plus"') +
      row(svg("cal"), T.verb, "Google, iPhone, Outlook", 'data-act="calendar"') +
      row(svg("globe"), t("lang"), esc(T.lang), 'data-menu="lang"', LANGS[LANG]) + '</div><div class="mgroup">' +
      row(svg("how"), t("note.how"), "", 'data-act="howto"') +
      link(svg("book"), t("legal.guides"), T.guide, de ? "../ratgeber/" : "../en/deadlines-germany/") +
      // In der Play-App keine Website: Sie nennt Preis und Stripe-Kauf (wie das Logo in setupLanguage)
      (PLAY ? "" : link(svg("site"), T.site, T.siteSub, de ? "../" : "../en/")) + '</div><div class="applinks">' + legal.innerHTML + '</div>';
  }
  function showMore() { openSheet(moreHTML()); setRoot("mehr"); }
  function pushPage() {
    return '<h3>' + ico("bell") + ' ' + esc(T.erin) + '</h3>' + (pushHTML(true) || statusHTML() || '<p class="muted">' + esc(t("note.demo")) + '</p>');
  }
  function showPush() { sub = "push"; openSheet(pushPage()); }
  function showLang() {
    sub = "lang";
    openSheet('<h3>' + esc(t("lang")) + '</h3><div class="mgroup mlang">' + Object.keys(LANGS).map(function (c) {
      return '<button type="button" class="mrow" lang="' + c + '" data-menu="setlang" data-id="' + c + '"' + (c === LANG ? ' aria-current="true"' : "") + '><span><b>' + esc(LANGS[c]) + '</b></span>' +
        (c === LANG ? '<svg class="lu" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>' : "") + '</button>';
    }).join("") + '</div>');
  }

  // Alles zu (auch Mikrofon und Stimme), dann den Reiter öffnen
  function shut() { busy = true; closeSheet(); busy = false; root = sub = ""; }
  function home() { shut(); tab = "start"; mark(); }
  function go(id, keep) {
    shut();
    tab = id;
    mark();
    if (id === "cal") { if (!keep) yearShift = 0; showYear(); }
    else if (id === "neu") { if (canEdit()) showPicker(); else showPlus(); }
    else if (id === "ask") showVoice(true);
    else if (id === "mehr") showMore();
  }
  function back() {
    // Nach dem Speichern ("Soll Livo dich erinnern?", "Livo denkt mit") heißt Zurück: weiter wie mit "Später" bzw. "Fertig"
    if (pushNext) { var later = pushNext; closeSheet(); return later(); }
    if (sheet.querySelector('[data-act="followDone"]')) return followDone();
    if (tab === "cal" || tab === "mehr" || (tab === "neu" && canEdit() && !root)) go(tab, true);
    else home();
  }
  function setRoot(id) {
    if (!on() || tab !== id) return;
    root = id;
    sub = "";
    sheet.classList.add("r-" + id);
    var b = sheet.querySelector(".pback");
    if (b) b.remove();
  }

  /* ---------- Aufrufe aus app.js ---------- */
  function opened() {
    root = "";
    sheet.classList.remove("page", "r-cal", "r-neu", "r-ask", "r-mehr");
    if (!on()) return;
    // Zurück-Taste am Handy schließt das Fenster bzw. führt zu Start, statt die App zu verlassen
    if (!pushed) { pushed = true; try { history.pushState({ livo: 1 }, ""); } catch (e) {} }
    if (tab === "start") return;
    sheet.classList.add("page");
    var b = document.createElement("button");
    b.type = "button";
    b.className = "pback";
    b.setAttribute("data-menu", "back");
    b.innerHTML = '<span aria-hidden="true">‹</span> ' + esc(t("back"));
    sheet.insertBefore(b, sheet.firstChild);
  }
  function closed() {
    var wasRoot = root;
    if (busy || tab === "start") return;
    if (on() && !wasRoot && (tab === "cal" || tab === "mehr")) go(tab, true); else home();
  }
  window.addEventListener("popstate", function () {
    if (!pushed) return;
    pushed = false;
    if (!on() || sheet.hidden) return;
    if (tab === "start") closeSheet();
    else if (root) home();
    else back();
  });
  // Nach jedem render(): Glocke und Punkt stimmen, offene Seiten "Mehr" und "Erinnerungen" zeigen den neuen Stand
  function paint() {
    painted = true;
    if (tab === "mehr" && !sheet.hidden) {
      var at = sheet.scrollTop;
      if (root === "mehr") { showMore(); sheet.scrollTop = at; }
      else if (sub === "push" && sheet.querySelector(".pushcard,.pushinfo,.quota")) showPush();
    }
    mark();
  }
  // Auf Start nur, was wirklich wichtig ist: Testphase vorbei, Konto nicht gesichert, sonst Erinnerungen aus
  function note() {
    if (DEMO && !params.get("icons")) return "";
    var left = trialDaysLeft();
    if (!isPlus() && left !== null && left < 0) return statusHTML();
    if (!userEmail) return '<div class="mnote">' + ico("lock") + '<span>' + t("note.beta").replace(/^B[eê]ta\s*:\s*/, "") + ' <button type="button" class="linkbtn" data-act="account">' + t("acc.secure") + '</button></span></div>';
    return pushState === "off" ? pushHTML() : "";
  }

  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-menu]"), id = el && el.getAttribute("data-menu");
    if (!id) return;
    if (id === "start") { if (tab === "start" && sheet.hidden) scrollTo({ top: 0, behavior: "smooth" }); home(); }
    else if (id === "back") back();
    else if (id === "bell" || id === "push") {
      if (DEMO && !pushState) return toast(t("note.demo"));
      if (tab !== "mehr") { shut(); tab = "mehr"; mark(); }
      showPush();
    }
    else if (id === "lang") showLang();
    else if (id === "setlang") { var c = el.getAttribute("data-id"); if (c === LANG) back(); else setLang(c); }
    else if (id === "demo") toast(t("note.demo"));
    else if (!(id === "ask" && root === "ask")) go(id); // im Gespräch nicht von vorn anfangen
  });

  /* ---------- Breite und Tastatur ---------- */
  function resized() {
    if (tab !== "start") home();
    if (painted) render(); else mark();
  }
  if (mq.addEventListener) mq.addEventListener("change", resized);
  // Tastatur offen: Seite nur so hoch wie der sichtbare Teil, Menü weg - sonst läge das Textfeld von "Frag Livo" dahinter
  var vv = window.visualViewport;
  function keyboard() {
    var f = document.activeElement, typing = f && /^(INPUT|TEXTAREA)$/.test(f.tagName) && !/^(checkbox|radio)$/.test(f.type);
    var open = on() && vv.scale < 1.05 && !!typing && innerHeight - vv.height > 120;
    document.body.classList.toggle("kbd", open);
    if (!open) return;
    document.documentElement.style.setProperty("--vv-top", vv.offsetTop + "px");
    document.documentElement.style.setProperty("--vv-h", vv.height + "px");
    if (tab === "ask") { var c = document.getElementById("chat"); if (c) c.scrollTop = c.scrollHeight; }
    else if (tab !== "start" && sheet.contains(f)) f.scrollIntoView({ block: "nearest" });
  }
  if (vv) { vv.addEventListener("resize", keyboard); vv.addEventListener("scroll", keyboard); document.addEventListener("focusout", function () { setTimeout(keyboard, 60); }); }

  window.livoMenue = {
    on: on, go: go, opened: opened, closed: closed, root: setRoot, painted: paint, note: note,
    // Wegbeschreibungen: k = rem | lang | msg, s = bisheriger Text. Nur der Satz mit dem Weg ändert sich
    help: function (k, s) {
      if (!on()) return s;
      if (k === "rem") return s.replace(/^.*?\.\s/, T.bell + " ");
      if (k === "lang") return s.replace(/^.*?\.\s/, fill(T.langWay) + " ");
      if (k === "msg") return s.replace(/\.\s[^.]*\.$/, ". " + T.bellOn);
      return s;
    },
    // Katalog-Einträge über die App: 6 Sprache, 14 Plus kaufen, 33 Kalender, 4052 Einstellungen; überall "Erinnerung hinzufügen" -> "Neu"
    answer: function (i, a) {
      if (!on()) return a;
      if (i === 6) return a.replace(/\.\s[^.]*\.$/, ". " + fill(T.langWay));
      if (i === 14) return fill(T.a14);
      if (i === 33) return fill(T.a33);
      if (i === 4052) return fill(T.set);
      return i >= 4000 && i < 4100 ? a.split(t("add")).join(T.neu) : a;
    }
  };
  mark();
  // In der Demo zeigt app.js die Liste schon, bevor diese Datei geladen ist: einmal neu zeichnen, ?show=add / year als Seite öffnen
  if (renderedDay) {
    render();
    var show = params.get("show");
    if (on() && (show === "add" || show === "year")) go(show === "add" ? "neu" : "cal");
  }
})();
