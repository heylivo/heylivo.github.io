// heylivo – Fristen in Supabase. Ohne Anmeldung bekommt jeder Browser ein
// anonymes Konto; die Datenbank (RLS) zeigt jedem nur seine eigenen Fristen.
// "Konto sichern" und "Anmelden" (E-Mail-Adresse + Code) stehen in account.js.
// Alle Texte kommen aus i18n.js (t()), die Vorlagen-Texte aus templates.js.
// URL-Parameter zum Testen: ?demo=1 zeigt Beispiel-Fristen (wird nicht gespeichert),
// &show=add | voice | form:<vorlage> | item | account | signin | howto öffnet direkt das passende Blatt,
// &say=<Satz> verarbeitet einen Satz so, als wäre er gesprochen worden, &lang=en usw.
// ?add=<Titel>&d=<JJJJ-MM-TT>[&h=&he=&s=&rm=&rd=&nv=&l=&tpl=] = geteilte Frist übernehmen (shareLink).

var SUPABASE_URL = "https://fkhngrvqxlpqxpllrnoj.supabase.co";
var SUPABASE_KEY = "sb_publishable_Ya83flK2efxCxi1WecSCwA_wbC_njXD"; // öffentlicher Schlüssel, darf im Code stehen
var TRIAL_DAYS = 30; // Testphase ab der ersten Frist, danach nur mit Livo Plus (prüft auch die Datenbank)

var params = new URLSearchParams(location.search);
var DEMO = params.get("demo") === "1";
// Über welchen Knopf der Startseite (nur "testen-de" oder "testen-en") - für den Wochenbericht, danach aus der Adresse nehmen
var KNOPF = /^testen-(de|en)$/.test(params.get("knopf") || "") ? params.get("knopf") : "";
if (params.has("knopf")) {
  try {
    var cleanUrl = new URL(location.href);
    cleanUrl.searchParams.delete("knopf");
    history.replaceState(history.state, "", cleanUrl.pathname + cleanUrl.search + cleanUrl.hash);
  } catch (e) {}
}
var sb = DEMO ? null : window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
var items = [];
var plusUntil = null;
var trialStarted = null; // "JJJJ-MM-TT" oder null = Testphase noch nicht begonnen
var userId = "";         // Konto dieses Browsers - geht beim Kauf als client_reference_id an Stripe (userEmail: account.js)
// Stripe-Zahlungslink für Livo Plus (11,99 € inkl. MwSt., 1 Jahr, ohne Verlängerung).
// Leer = Kauf noch nicht freigeschaltet ("kommt bald"). Der Webhook stripe-webhook schaltet frei.
var PLUS_LINK = "https://buy.stripe.com/aFaaEY2IJfXO6Vv3Fz7g400";
// Android-App aus dem Play Store (Trusted Web Activity, Paket com.heylivo.reminders, Start-URL /app/?von=play):
// Dort darf Livo Plus nicht über Stripe verkauft werden (Zahlungsrichtlinie von Google Play) - also kein Kauf.
// Erkennung beim Start: ?von=play (liest ref.js) oder Chrome meldet die App als verweisende Seite.
// Gilt danach für diesen Tab (sessionStorage) - im normalen Chrome bleibt der Kauf sichtbar.
var PLAY = (function () {
  var play = (window.heylivoSource && window.heylivoSource() === "play") ||
    document.referrer.indexOf("android-app://com.heylivo.") === 0; // jedes eigene Paket com.heylivo.*
  try {
    if (play) sessionStorage.setItem("heylivoPlay", "1");
    else play = sessionStorage.getItem("heylivoPlay") === "1";
  } catch (e) { /* ohne Speicher zählt nur der Start selbst */ }
  return play;
})();

/* ---------- Speicher ---------- */
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

var TIME_ZONE = (function () { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/Berlin"; } catch (e) { return "Europe/Berlin"; } })();
// Wer im Urlaub eine Frist ändert, meint weiter die Uhrzeit von zu Hause: die Frist behält ihre Zeitzone. Erst wenn das
// Gerät 21 Tage am Stück in einer anderen Zeitzone war (Umzug), gilt beim Ändern die neue. Merkt sich nur Zeitzone und Tag.
var ZONE_DAYS = 21;
var zoneSettled = (function () {
  try {
    var z = JSON.parse(localStorage.getItem("livo.zone") || "null"), now = Date.now();
    if (!z || z.z !== TIME_ZONE || !(z.t <= now)) { z = { z: TIME_ZONE, t: now }; localStorage.setItem("livo.zone", JSON.stringify(z)); }
    return now - z.t >= ZONE_DAYS * 864e5;
  } catch (e) { return false; }
})();
// Neue Frist oder erstmals mit Uhrzeit: Zeitzone des Geräts
function zoneOf(it) { return it.tz && !zoneSettled && (it.hadTime || !it.time) ? it.tz : TIME_ZONE; }

var NOTE_MAX = 500;
function toRow(it) {
  fixRepeat(it);
  var row = {
    tpl: it.tpl || "eigene", title: it.title, due: it.due, due_time: it.time || null,
    // Endzeit (Spalte aus 0012_time_end.sql) nur zusammen mit einer Uhrzeit
    due_time_end: it.time && it.timeEnd ? it.timeEnd : null,
    every_months: it.every || 0, every_days: it.everyDays || 0, from_done: it.from === "done", lead_days: it.lead, renew: !!it.renew,
    remind_min: it.time && it.remindMin ? it.remindMin : null, tz: zoneOf(it),
    // Notiz (Spalte aus 0020_note.sql)
    note: it.note ? it.note.slice(0, NOTE_MAX) : null
  };
  // Letzter Tag eines Zeitraums (Spalte aus 0018_due_end.sql) - nur bei Urlaubstagen, damit alle anderen
  // Fristen auch ohne die Spalte gespeichert werden können
  if (it.end) row.due_end = it.end;
  // Tag im Monat und letztes Mal (Spalten aus 0027_month_end.sql) - nur, wenn die Frist sie hat oder hatte
  if (it.monthDay || it.until || it.hadRep) { row.month_day = it.monthDay || null; row.repeat_until = it.until || null; }
  return row;
}
function fromRow(r) {
  return {
    id: r.id, tpl: r.tpl, title: r.title, due: r.due, time: r.due_time ? r.due_time.slice(0, 5) : "",
    timeEnd: r.due_time && r.due_time_end ? r.due_time_end.slice(0, 5) : "",
    every: r.every_months, everyDays: r.every_days || 0, from: r.from_done ? "done" : "due", lead: r.lead_days, renew: r.renew,
    remindMin: r.remind_min || 0, end: r.due_end || "", note: r.note || "",
    monthDay: r.month_day || 0, until: r.repeat_until || "", hadRep: !!(r.month_day || r.repeat_until),
    tz: r.tz || "", hadTime: !!r.due_time
  };
}
async function signIn() {
  var s = await sb.auth.getSession();
  if (s.data.session) { setUser(s.data.session.user); return; }
  // Neues Konto: Herkunft des Besuchs (ref.js: Website-Link ?von=…, verweisende Seite, In-App-Browser)
  // nur als Stichwort, z. B. "instagram" - für den Wochenbericht; "direkt" = unbekannt
  var src = (window.heylivoSource && window.heylivoSource()) || "direkt";
  var data = { src: src };
  if (KNOPF) data.knopf = KNOPF; // Startseite, Knopf "30 Tage kostenlos testen"
  var r = await sb.auth.signInAnonymously({ options: { data: data } });
  if (r.error) throw r.error;
  setUser(r.data.user);
}
async function loadAll() {
  var r = await sb.from("deadlines").select("*").order("due");
  if (r.error) throw r.error;
  items = r.data.map(fromRow);
  var p = await sb.from("plans").select("plus_until").maybeSingle();
  plusUntil = p.data ? p.data.plus_until : null;
  var u = await sb.from("usage").select("trial_started").maybeSingle();
  trialStarted = u.data ? u.data.trial_started : null;
}
async function addItem(it) {
  var saved = it;
  fixRepeat(it);
  if (DEMO) { it.id = uid(); items.push(it); }
  else {
    var r = await sb.from("deadlines").insert(toRow(it)).select().single();
    if (r.error) throw r.error;
    saved = fromRow(r.data);
    items.push(saved);
    if (!trialStarted) trialStarted = toISO(today()); // die erste Frist startet die Testphase
  }
  // Geschenk wartet auf die erste Frist: erst nach dem Speichern-Ablauf (Meldung, Fenster zu) einlösen
  if (giftPending) { giftPending = false; setTimeout(giftAfterFirst, 0); }
  return saved;
}
async function updateItem(it) {
  fixRepeat(it);
  if (DEMO) return;
  var row = toRow(it), r = await sb.from("deadlines").update(row).eq("id", it.id);
  if (r.error) throw r.error;
  it.tz = row.tz; it.hadTime = !!row.due_time; it.hadRep = !!(it.monthDay || it.until);
}
async function deleteItem(id) {
  if (!DEMO) {
    var r = await sb.from("deadlines").delete().eq("id", id);
    if (r.error) throw r.error;
  }
  items = items.filter(function (x) { return x.id !== id; });
}
function isPlus() { return !!plusUntil && plusUntil >= toISO(today()); }
// Tage bis zum Ende der Testphase (0 = endet heute, negativ = vorbei, null = noch nicht begonnen)
function trialDaysLeft() {
  return trialStarted ? diffDays(today(), addDays(fromISO(trialStarted), TRIAL_DAYS)) : null;
}
function canEdit() {
  if (DEMO || isPlus()) return true;
  var left = trialDaysLeft();
  return left === null || left >= 0;
}
function errText(e) {
  return e && e.message === "trial_over" ? t("err.trial", { n: TRIAL_DAYS }) : t("err.save");
}

/* ---------- Datum: immer lokale Mitternacht, gespeichert als JJJJ-MM-TT ---------- */
function pad(n) { return (n < 10 ? "0" : "") + n; }
function today() { var d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
function toISO(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
function fromISO(s) { var p = String(s).split("-"); return new Date(+p[0], +p[1] - 1, +(p[2] || 1)); }
// Datum in allen Sprachen gleich: TT.MM.JJJJ (Wunsch des Nutzers - keine Schrägstriche wie 11/18/2026)
function fmt(d) { return pad(d.getDate()) + "." + pad(d.getMonth() + 1) + "." + d.getFullYear(); }
function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
function addMonths(d, n, day) {
  // 31.01. + 1 Monat = 28./29.02., nicht 03.03.; day = gemeinter Tag: 28.02. + 1 Monat = 31.03. bei "immer am Monatsende"
  var first = new Date(d.getFullYear(), d.getMonth() + n, 1);
  var last = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  return new Date(first.getFullYear(), first.getMonth(), Math.min(day || d.getDate(), last));
}
function endOfMonth(ym) { var p = String(ym).split("-"); return new Date(+p[0], +p[1], 0); }
function nextYearly(month, day) {
  var t0 = today(), d = new Date(t0.getFullYear(), month - 1, day);
  return d < t0 ? new Date(t0.getFullYear() + 1, month - 1, day) : d;
}
function diffDays(a, b) { return Math.round((b - a) / 86400000); }
function isDate(d) { return d instanceof Date && !isNaN(d.getTime()); }

/* ---------- Status und Texte ---------- */
function status(it) {
  var days = diffDays(today(), fromISO(it.due));
  // Zeitraum (Urlaubstage): läuft vom ersten bis zum letzten Tag, vorbei erst danach
  if (it.end && days < 0) {
    var left = diffDays(today(), fromISO(it.end));
    return left >= 0 ? { key: "now", days: 0, running: true } : { key: "late", days: left };
  }
  if (days < 0) return { key: "late", days: days };
  if (days <= it.lead) return { key: "now", days: days };
  return { key: "later", days: days };
}
function pillText(s) { return s.running ? t("when.running") : whenText(s.days); }
function whenText(days) {
  if (days === 0) return t("when.today");
  if (days === 1) return t("when.tomorrow");
  if (days === -1) return t("when.yesterday");
  if (days < 0) return t("when.overdue", { n: -days });
  if (days <= 60) return t("when.days", { n: days });
  var m = Math.round(days / 30.44);
  if (m < 24) return t("when.months", { n: m });
  return t("when.years", { n: Math.round(days / 365.25) });
}
// Wiederholung als Text; it hat every (Monate) oder everyDays (Tage)
function everyText(it) {
  var d = it.everyDays || 0, m = it.every || 0;
  if (it.until && it.due && repeats(it)) return t("every.until", { x: everyText({ every: m, everyDays: d, monthDay: it.monthDay }), d: fmt(fromISO(it.until)), n: timesLeft(it) });
  if (m && it.monthDay === 31) return t("every.end", { x: everyText({ every: m }) });
  if (d) {
    if (d === 1 || d === 7) return t("every.d" + d);
    return d % 7 === 0 ? t("every.weeks", { n: d / 7 }) : t("every.days", { n: d });
  }
  if (!m || m === 1 || m === 12) return t("every." + (m || 0));
  if (m % 12 === 0) return t("every.years", { n: m / 12 });
  return t("every.months", { n: m });
}
function repeats(it) { return (it.every || 0) > 0 || (it.everyDays || 0) > 0; }
function nextRepeat(d, it) { return it.everyDays > 0 ? addDays(d, it.everyDays) : addMonths(d, it.every, it.from === "done" || !it.due ? 0 : it.monthDay || fromISO(it.due).getDate()); }
// Tag im Monat (31 = immer der letzte) und letztes Mal passend zum Datum halten - vor jedem Speichern
function fixRepeat(it) {
  if (!repeats(it) || it.end) it.until = "";
  if (!(it.every > 0) || it.from === "done" || it.end || !it.due) { it.monthDay = 0; return it; }
  var d = fromISO(it.due), dd = d.getDate(), last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  if (!(it.monthDay >= 29 && dd === Math.min(it.monthDay, last))) it.monthDay = dd >= 29 ? dd : 0;
  if (it.until && it.until < it.due) it.until = it.due;
  return it;
}
// Datum beim n-ten Mal ("10-mal": das erste Mal zählt mit) und wie oft es noch kommt
function untilOf(it, n) { for (var d = fromISO(it.due), i = 1; i < n; i++) d = nextRepeat(d, it); return toISO(d); }
function timesLeft(it) { for (var d = fromISO(it.due), n = 1; n < 1000; n++) { d = nextRepeat(d, it); if (toISO(d) > it.until) break; } return n; }
// Das nächste Mal nach "Erledigt" - null, wenn es das letzte war
function nextTime(it) {
  if (!repeats(it)) return null;
  var d = nextRepeat(it.from === "done" ? today() : fromISO(it.due), it);
  while (d <= today()) d = nextRepeat(d, it);
  return it.until && toISO(d) > it.until ? null : d;
}
// Arbeitstage eines Zeitraums: ohne Samstag, Sonntag und die Feiertage des gewählten Landes (Jahr im Blick)
function workDays(it) {
  var a = fromISO(it.due), b = fromISO(it.end), hol = holidayMap(a.getFullYear(), b.getFullYear()), n = 0;
  for (var d = a; d <= b; d = addDays(d, 1)) if (d.getDay() % 6 && !hol[toISO(d)]) n++;
  return n;
}
function dueText(it) {
  if (it.end) {
    var n = workDays(it);
    return fmt(fromISO(it.due)) + " – " + fmt(fromISO(it.end)) + " · " + (n === 1 ? t("range.day1") : t("range.days", { n: n }));
  }
  return fmt(fromISO(it.due)) + (it.time ? ", " + it.time + (it.timeEnd ? "–" + it.timeEnd : "") + t("time.suffix") : "");
}
// Letzte Erinnerung kurz vor Ablauf - gleiche Regel wie lastDays in send-reminders:
// bei langem Vorlauf (ab 30 Tagen) 7 Tage vorher, ab 3 Tagen 1 Tag vorher, sonst keine
function lastDays(lead) { return lead >= 30 ? 7 : lead >= 3 ? 1 : 0; }
function lastHTML(it) {
  var n = lastDays(it.lead), at = n ? addDays(fromISO(it.due), -n) : null;
  if (!at || at < today() || it.lead <= n) return "";
  return '<dt>' + t("dl.last") + '</dt><dd>' + esc(t("dl.remindVal", { n: n, x: fmt(at) })) + '</dd>';
}
function remindText(it) {
  var r = addDays(fromISO(it.due), -it.lead);
  return r <= today() ? t("remind.now") : t("remind.from", { date: fmt(r) });
}
function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c];
  });
}

/* ---------- Nachschlagen ---------- */
function find(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
// Symbol einer Kategorie in ihrer Farbe (tone in templates.js -> .t-c / .t-b / .t-p in style.css)
function catIco(c) { return ico(c.icon, "t-" + c.tone); }
function catOf(it) { var tp = find(TEMPLATES, it.tpl); return find(CATEGORIES, tp ? tp.cat : "own"); }
// Eigenes Symbol einer Vorlage (Geschenk), sonst das ihrer Kategorie - immer in der Farbe der Kategorie
function iconOf(it) { var tp = find(TEMPLATES, it.tpl), c = catOf(it); return ico(tp && tp.icon ? tp.icon : c.icon, "t-" + c.tone); }
// Kästchen hinter dem Symbol: helle Fläche in der Farbe der Kategorie
function icoBox(it) { return '<span class="ico t-' + catOf(it).tone + '">' + iconOf(it) + '</span>'; }
function sortedItems() {
  return items.slice().sort(function (a, b) { return a.due < b.due ? -1 : a.due > b.due ? 1 : 0; });
}

/* ---------- Liste ---------- */
// "Hey Livo": Kasten mit echtem Eingabefeld - tippen und Enter, oder rechts daneben aufs Mikrofon.
// Sobald Text im Feld steht, wird das Mikrofon zum Pfeil (abschicken).
function voicebarHTML() {
  return '<div class="hero"><div class="hero-head"><b>Hey Livo 👋</b><small>' + esc(t("hero.sub")) + '</small></div>' +
    '<form class="hero-form" id="heroForm" autocomplete="off"><div class="hero-pill"><span class="hero-spark" aria-hidden="true">✨</span>' +
    '<input id="heroSay" name="say" type="text" enterkeyhint="send" placeholder="' + esc(t("hero.ph")) + '" aria-label="Hey Livo"></div>' +
    '<button type="button" class="hero-go" data-act="heroGo" aria-label="Hey Livo">' +
    '<svg class="i-mic" viewBox="0 0 24 24"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v4"/></svg>' +
    '<svg class="i-send" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></form></div>';
}
// "Schon gewusst?" über der Liste: jeden Tag ein neuer Text, für alle am selben Tag derselbe (tips/<Sprache>.json).
// × schließt die Karte nur für heute (merkt sich nur dieser Browser). Die Texte kommen nach dem Öffnen, die App wartet nie darauf;
// klappt das Laden nicht, steht dort der bisherige Tipp. ?d= holt am neuen Tag auch neu ergänzte Texte.
var tipData = null, tipFailed = false, tipClosedOn = "";
try { tipClosedOn = localStorage.getItem("livo.tip2") || ""; } catch (e) {}
// Tag -> Text. Im ersten Durchlauf gilt die Reihenfolge der Datei, jeder weitere mischt neu; innerhalb eines Durchlaufs kommt kein Text doppelt.
function tipIndex(n, len) {
  var i = ((n % len) + len) % len, round = Math.floor(n / len);
  if (round <= 0) return i;
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  var step = (round * 97 + 1) % len;
  while (gcd(step, len) !== 1) step = (step + 1) % len;
  return (i * step + round * 31) % len;
}
function tipText() {
  if (!tipData) return tipFailed ? t("tip.text") : "";
  var n = Math.round((fromISO(toISO(today())) - fromISO(tipData.start)) / 86400000);
  return tipData.tips[tipIndex(n, tipData.tips.length)];
}
function tipHTML() {
  if (window.livoMenue && livoMenue.on()) return ""; // am Handy weggelassen: Start zeigt gleich die Fristen
  var text = tipText();
  return !text || tipClosedOn === toISO(today()) ? "" : '<div class="tipbox"><span class="tipbox-ico" aria-hidden="true">' + ico("lightbulb") + '</span>' +
    '<div><b>' + esc(t("tip.title")) + '</b><small>' + esc(text) + '</small></div>' +
    '<button type="button" class="tipbox-x" data-act="tipClose" aria-label="' + esc(t("cancel")) + '">×</button></div>';
}
// Nur die Karte einsetzen, nicht alles neu aufbauen: Sonst ginge verloren, was gerade bei "Hey Livo" getippt wird.
function tipReady() {
  var list = document.getElementById("list");
  if (items.length && !list.querySelector(".loading, .offline, .tipbox")) list.insertAdjacentHTML("afterbegin", tipHTML());
}
function loadTip() {
  fetch("tips/" + LANG + ".json?d=" + toISO(today())).then(function (r) {
    if (!r.ok) throw new Error("tips");
    return r.json();
  }).then(function (d) {
    if (!d.start || !d.tips || !d.tips.length) throw new Error("tips");
    tipData = d;
  }).catch(function () { tipFailed = true; }).then(tipReady);
}
// Im Browser von Instagram/Facebook gibt es keine Erinnerungen (kein Push) - Hinweis, heylivo in Chrome bzw. Safari zu öffnen.
// Android: Knopf mit intent://-Link zu Chrome. iPhone: Anleitung über "⋯" (dort gibt es keinen Link, der Safari öffnet).
// Liegt schon etwas in diesem Browser (Fristen, Plus), zuerst Konto sichern - sonst bleibt es hier.
// Mit × für diese Sitzung aus. Ansehen ohne Instagram: ?demo=1&inapp=android bzw. ios
var UA = navigator.userAgent;
var IN_APP = params.get("inapp") ? "Instagram" : /Instagram/.test(UA) ? "Instagram" : /FBAN|FBAV|FB_IAB/.test(UA) ? "Facebook" : "";
var IN_APP_ANDROID = params.get("inapp") ? params.get("inapp") === "android" : /Android/.test(UA);
var inappClosed = false;
try { inappClosed = sessionStorage.getItem("livo.inapp") === "x"; } catch (e) {}
function chromeLink() {
  // Herkunft mitgeben (ref.js hat ?von= schon aus der Adresse genommen) - sonst zählt der Besuch in Chrome nicht mehr zur Werbung
  var q = new URLSearchParams(location.search), src = window.heylivoSource ? heylivoSource() : "";
  if (src && src !== "play" && !q.has("von")) q.set("von", src);
  if (KNOPF) q.set("knopf", KNOPF);
  var search = q.toString();
  var url = location.host + location.pathname + (search ? "?" + search : "");
  return "intent://" + url + "#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=" + encodeURIComponent("https://" + url) + ";end";
}
function inappHTML() {
  if (!IN_APP || inappClosed) return "";
  var keep = !DEMO && !userEmail && (items.length || isPlus());
  var after = keep ? '<small>' + t("inapp.secureFirst") + ' <button type="button" class="linkbtn" data-act="account">' + t("acc.secure") + '</button></small>'
    : userEmail ? '<small>' + t("inapp.signinThere", { email: "<b>" + esc(userEmail) + "</b>" }) + '</small>' : "";
  var how = IN_APP_ANDROID ? '<a class="btn inapp-btn" href="' + esc(chromeLink()) + '">' + t("inapp.btn") + '</a>'
    : '<small>' + t("inapp.ios") + '</small>';
  return '<div class="tipbox inapp"><span class="tipbox-ico" aria-hidden="true">' + ico("bell") + '</span>' +
    '<div><b>' + esc(t("inapp.title")) + '</b><small>' + t("inapp.text", { app: IN_APP }) + '</small>' + how + after + '</div>' +
    '<button type="button" class="tipbox-x" data-act="inappClose" aria-label="' + esc(t("cancel")) + '">×</button></div>';
}

// Eingabe im Kasten: Text verstehen lassen, ohne Text die Spracheingabe öffnen
function heroGo() {
  var input = document.getElementById("heroSay"), txt = input ? input.value.trim() : "";
  if (!canEdit()) return showPlus();
  if (!txt) return showVoice();
  input.value = "";
  input.closest(".hero-form").classList.remove("typed");
  understand(txt, false);
}
document.addEventListener("submit", function (e) { if (e.target.id === "heroForm") { e.preventDefault(); heroGo(); } });
document.addEventListener("input", function (e) {
  if (e.target.id === "heroSay") e.target.closest(".hero-form").classList.toggle("typed", !!e.target.value.trim());
});

// "Deine Fristen auf einen Blick": Karten für überfällig, in den nächsten 7 Tagen fällig und Tage bis zur nächsten Frist.
// Ist nichts überfällig und in den nächsten 7 Tagen nichts fällig, steht statt zweier Nullen grün "Alles im Griff!".
var TODAY_SVG = {
  late: '<path d="M12 6v7M12 17.5v.5"/>',
  ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  week: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  next: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
};
function todayHTML(all) {
  var late = 0, week = 0, next = null;
  all.forEach(function (it) {
    var d = status(it).days;
    if (d < 0) late++;
    else { if (d <= 7) week++; if (next === null || d < next) next = d; }
  });
  // big: die Zahl, bei "Alles im Griff!" die Überschrift (schon maskiert)
  function card(cls, icon, big, label, act) {
    return '<' + (act ? 'button type="button" data-act="' + act + '"' : 'div') + ' class="tcard ' + cls + '">' +
      '<span class="tico" aria-hidden="true"><svg viewBox="0 0 24 24">' + TODAY_SVG[icon] + '</svg></span>' +
      '<b class="tnum">' + big + '</b><span class="tlab">' + esc(label) + '</span></' + (act ? 'button' : 'div') + '>';
  }
  var cards = !late && !week ? card("t-good", "ok", esc(t("today.good")), t("today.goodText"), "") :
    card(late ? "t-late" : "t-ok", late ? "late" : "ok", late, t("today.late"), "") +
    card("t-week", "week", week, t("today.week"), week ? "todayWeek" : "");
  if (next !== null) cards += card("t-next", "next", next, next === 0 ? t("today.nextToday") : t("today.next"), "");
  // "Frag Livo" links neben dem Lautsprecher (den setzt greeting.js dahinter), in denselben Farben
  return '<div class="todaybox"><div class="todaybox-head has-ask">' + ico("sun") + '<b>' + esc(t("today.title")) + '</b>' +
    '<span class="livo-ask"><button type="button" class="livo-greet-btn livo-ask-btn" data-act="ask" aria-label="' + esc(t("info.ask")) + '" title="' + esc(t("info.ask")) + '">' + QA_ICON + '</button>' +
    '<span class="livo-lbl" aria-hidden="true">' + esc(t("info.ask")) + '</span></span></div>' +
    '<div class="tstats">' + cards + '</div></div>';
}

// Symbole unter "Hey Livo" (scrollen mit): Konto, Kalender, Erinnerungen, Livo Plus - Linien-Symbole wie das Mikrofon,
// damit sie auf jedem Gerät gleich aussehen, mit kleiner Beschriftung darunter.
// Ein Tipp auf ein Symbol zeigt darunter seinen Text; ein zweiter Tipp blendet ihn aus.
// Offen ist zuerst, was Aufmerksamkeit braucht (Testphase vorbei, Konto nicht gesichert, Erinnerungen aus),
// sonst die Zeile zu Livo Plus bzw. zur Testphase.
var INFO_SVG = {
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  unlock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.6-1.8"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  bell: '<path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  belloff: '<path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0M3 3l18 18"/>'
};
var infoTab = "";
function infoParts() {
  var left = trialDaysLeft(), plusOn = isPlus(), push = pushHTML(), parts = [];
  parts.push({ id: "acc", svg: userEmail ? "lock" : "unlock", warn: !userEmail, html: accountLineHTML() });
  parts.push({ id: "cal", svg: "cal", html: esc(t("info.calText")) + ' <button type="button" class="linkbtn" data-act="calendar">Google, iPhone, Outlook</button>' });
  if (push) parts.push({ id: "push", svg: pushState === "on" ? "bell" : "belloff", warn: pushState !== "on", html: push });
  // Plus: Schild "PLUS" - grün mit Haken (aktiv), blau (Testphase), rot (Testphase vorbei)
  parts.push({ id: "plus", plus: plusOn ? "on" : left !== null && left < 0 ? "over" : "trial",
    warn: !plusOn && left !== null && left < 0, html: statusHTML() });
  return parts;
}
function infoHTML() {
  var parts = infoParts(), tab = infoTab;
  // Solange niemand getippt hat, wird die Auswahl jedes Mal neu bestimmt (Konto und Plus laden erst nach dem ersten Anzeigen)
  if (!tab) {
    var first = find(parts, "plus").warn ? find(parts, "plus") : parts.filter(function (p) { return p.warn; })[0];
    tab = (first || find(parts, "plus")).id;
  }
  var open = tab === "none" ? null : find(parts, tab);
  return '<div class="infobar" role="tablist">' + parts.map(function (p) {
    var ico = p.plus ? '<span class="plus-pill ' + p.plus + '">PLUS</span>'
      : '<svg viewBox="0 0 24 24">' + INFO_SVG[p.svg] + '</svg>';
    return '<button type="button" class="info-item" role="tab" data-act="info" data-id="' + p.id + '" aria-selected="' + (open === p) + '">' +
      '<span class="info-ico' + (p.warn ? " warn" : "") + '">' + ico + '</span><span class="info-lbl">' + esc(t("info." + p.id)) + '</span></button>';
  }).join("") + '</div>' + (open ? '<div class="infotext">' + open.html + '</div>' : "");
}
function setInfoTab(id) {
  var shown = document.querySelector('.info-item[aria-selected="true"]');
  infoTab = shown && shown.getAttribute("data-id") === id ? "none" : id;
  document.getElementById("status").innerHTML = infoHTML();
}

// Zeile unter "Hey Livo": Stand der Testphase oder von Livo Plus
function statusHTML() {
  if (DEMO) return "";
  // Mit Plus: Verlängern (im Plus-Fenster; ein neuer Kauf zählt ab dem alten Ende). Das Kalender-Abo hat ein eigenes Symbol.
  if (isPlus()) return '<p class="quota">' + t("status.plus", { date: fmt(fromISO(plusUntil)) }) +
    (PLAY ? "" : ' · <button type="button" class="linkbtn" data-act="plus">' + t("plus.extendShort") + '</button>') + '</p>';
  // Kaufen geht jederzeit - auch schon, bevor die erste Frist die Testphase startet
  var buy = ' · <button type="button" class="linkbtn" data-act="plus">Livo Plus</button>';
  var left = trialDaysLeft();
  if (left === null) return '<p class="quota">' + t("status.trialStart", { n: TRIAL_DAYS }) + buy + '</p>';
  if (left >= 0) {
    return '<p class="quota">' + t("status.trial") + " " + (left === 0 ? t("status.today") : left === 1 ? t("status.left1") : t("status.left", { n: left })) +
      buy + '</p>';
  }
  return '<button type="button" class="expired" data-act="plus">' + t("status.expired") + '</button>';
}

// Bleibt die App über Mitternacht offen, stimmen das Datum neben "Alles im Blick" und "morgen fällig" beim nächsten Hinsehen wieder
var renderedDay = "";
document.addEventListener("visibilitychange", function () {
  if (!document.hidden && renderedDay && renderedDay !== fmt(new Date())) render();
});
function render() {
  renderedDay = fmt(new Date());
  var list = document.getElementById("list"), controls = document.getElementById("controls"), stat = document.getElementById("status");
  renderNote();
  document.getElementById("inapp").innerHTML = inappHTML();
  // Ohne Fristen stehen Vorlagen und Eingabe schon groß auf der Seite: der runde Knopf würde "Alle Vorlagen ansehen" verdecken
  document.body.classList.toggle("noitems", !items.length);
  if (!items.length) { controls.innerHTML = stat.innerHTML = ""; list.innerHTML = emptyHTML(); if (window.livoMenue) livoMenue.painted(); return; }
  var all = sortedItems();
  var now = all.filter(function (it) { return status(it).key !== "later"; });
  var later = all.filter(function (it) { return status(it).key === "later"; });
  // Oben fest (wandert beim Scrollen nicht mit) ist nur "Hey Livo". Konto, Kalender, Erinnerungen und Plus/Testphase
  // stehen darunter als Symbole mit ausklappbarem Text und scrollen mit: fest oben belegten sie am Handy
  // mit großer Schrift mehr als den halben Bildschirm.
  controls.innerHTML = canEdit() ? voicebarHTML() : "";
  // Demo: nichts gespeichert, kein Konto, kein Plus - keine Symbole (zum Ansehen der Gestaltung: &icons=1,
  // dann auch die Glocke "Erinnern" wie bei ausgeschalteten Erinnerungen)
  if (DEMO && params.get("icons") && !pushState) pushState = "off";
  // Handy: Konto, Kalender, Erinnerungen und Plus stehen im Menü unter "Mehr", hier nur eine kurze Zeile, wenn etwas fehlt
  var phone = window.livoMenue && livoMenue.on();
  stat.innerHTML = phone ? livoMenue.note() : DEMO && !params.get("icons") ? "" : infoHTML();
  var html = tipHTML() + todayHTML(all) + (now.length
    ? '<h2 class="sec sec-now">' + t("sec.now") + ' <span>' + now.length + '</span></h2>' + now.map(card).join("")
    : '<div class="allgood">' + t("allgood") + '</div>');
  // Ohne "Alles im Blick" trotzdem der Knopf "Jahr im Blick"
  html += later.length ? laterHTML(later) : '<div class="sec-row"><div class="filterrow">' + yearBtnHTML() + '</div></div>';
  list.innerHTML = html;
  if (window.livoMenue) livoMenue.painted();
}

// Filter für "Alles im Blick": alle / fällig in den nächsten 7 bzw. 30 Tagen (ab heute gezählt).
// "Jetzt kümmern" wird nie gefiltert - Überfälliges darf nicht verschwinden. Die Wahl merkt sich der Browser.
var FILTER_DAYS = { all: 0, week: 7, month: 30 };
var listFilter = "all";
try { listFilter = FILTER_DAYS[localStorage.getItem("livo.filter")] != null ? localStorage.getItem("livo.filter") : "all"; } catch (e) {}
function laterHTML(later) {
  // Erst ab 3 Fristen - bei weniger lohnt sich kein Filter
  var useFilter = later.length >= 3, days = useFilter ? FILTER_DAYS[listFilter] : 0;
  var shown = days ? later.filter(function (it) { return status(it).days <= days; }) : later;
  var filter = !useFilter ? "" : '<div class="filter" role="group" aria-label="' + esc(t("filter.label")) + '">' +
    Object.keys(FILTER_DAYS).map(function (f) {
      return '<button type="button" data-act="filter" data-id="' + f + '" aria-pressed="' + (f === listFilter) + '">' + t("filter." + f) + '</button>';
    }).join("") + '</div>';
  return '<div class="sec-row"><h2 class="sec">' + t("sec.later") + ' <span class="sec-date">' + fmt(new Date()) + '</span></h2><div class="filterrow">' + filter + yearBtnHTML() + '</div></div>' +
    (shown.length ? shown.map(card).join("") : '<p class="filter-none">' + t("filter.none", { n: days }) + '</p>');
}
function yearBtnHTML() {
  // Nur das Kalender-Symbol, im selben Kasten wie die Symbole oben (Konto, Kalender …)
  return '<button type="button" class="yearbtn info-ico" data-act="year" aria-label="' + esc(t("year.title")) + '" title="' + esc(t("year.title")) + '">' +
    '<svg viewBox="0 0 24 24">' + INFO_SVG.cal + '</svg></button>';
}

/* ---------- Jahr im Blick ---------- */
// 12 Monate ab diesem Monat (mit ‹ › um je 12 Monate weiter). Tage mit Fristen sind farbig, freie Tage weiß;
// wiederkehrende Fristen erscheinen an jedem Termin. Ein Tipp auf einen Tag zeigt unten seine Fristen
// bzw. bei einem freien Tag "+ Frist an diesem Tag eintragen".
var yearShift = 0;
function occurrences(from, to) {
  var map = {};
  items.forEach(function (it) {
    // Zeitraum: jeder Tag vom ersten bis zum letzten
    if (it.end) {
      for (var x = fromISO(it.due), last = fromISO(it.end); x <= last && x <= to; x = addDays(x, 1)) {
        if (x >= from) (map[toISO(x)] = map[toISO(x)] || []).push(it);
      }
      return;
    }
    for (var d = fromISO(it.due), n = 0; d <= to && n < 400 && (!n || !it.until || toISO(d) <= it.until); n++) {
      if (d >= from) (map[toISO(d)] = map[toISO(d)] || []).push(it);
      if (!repeats(it)) break;
      d = nextRepeat(d, it);
    }
  });
  return map;
}
// Unten im Kalender, solange kein Tag gewählt ist: hier schließt OK den Kalender
function yearHintHTML() {
  return '<p class="muted">' + esc(t("year.hint")) + '</p><button type="button" class="btn light" data-act="close">OK</button>';
}
// OK bei einem gewählten Tag: nur den Tag schließen, der Kalender bleibt offen
function closeYearDay() {
  document.querySelectorAll(".yd.sel").forEach(function (b) { b.classList.remove("sel"); });
  document.getElementById("ydetail").innerHTML = yearHintHTML();
}
function showYear() {
  var t0 = today(), todayIso = toISO(t0);
  // Testphase vorbei, kein Plus: Kalender nur verschwommen, darüber die Zahl der kommenden Fristen und das
  // Plus-Angebot. Die Fristen selbst stehen weiter lesbar in der Liste (so versprochen in App und Mails).
  var locked = !canEdit(), upcoming = 0;
  if (locked) yearShift = 0;
  var start = addMonths(new Date(t0.getFullYear(), t0.getMonth(), 1), yearShift), end = addDays(addMonths(start, 12), -1);
  var occ = occurrences(start, end), hol = holidayMap(start.getFullYear(), end.getFullYear());
  var monthFmt = new Intl.DateTimeFormat(LOCALE, { month: "long", year: "numeric" });
  var shortFmt = new Intl.DateTimeFormat(LOCALE, { month: "short", year: "numeric" });
  var wdFmt = new Intl.DateTimeFormat(LOCALE, { weekday: "narrow" });
  // Wochentage ab Montag (5.1.2026 ist ein Montag)
  var wds = [0, 1, 2, 3, 4, 5, 6].map(function (i) { return '<span>' + esc(wdFmt.format(new Date(2026, 0, 5 + i))) + '</span>'; }).join("");
  var months = "", hasVac = false;
  for (var m = 0; m < 12; m++) {
    var first = addMonths(start, m), days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    var cells = "", count = 0, free = 0;
    for (var e = 0; e < (first.getDay() + 6) % 7; e++) cells += '<span></span>';
    for (var day = 1; day <= days; day++) {
      var iso = toISO(new Date(first.getFullYear(), first.getMonth(), day)), list = occ[iso] || [];
      // ein Zeitraum zählt einmal (an seinem ersten Tag im Monat), nicht an jedem Tag
      var counted = list.filter(function (it) { return !it.end || iso === it.due || day === 1; }).length;
      count += counted;
      if (iso >= todayIso) upcoming += counted;
      if (!list.length && iso >= todayIso) free++;
      // Urlaubstage (Zeitraum) sind keine Frist: eigene Farbe (lila), solange an dem Tag sonst nichts steht.
      // Sonst zählt der Rest: nur Termine mit Uhrzeit = teilweise belegt (hellblau), sonst ganztägig belegt (blau)
      var other = list.filter(function (it) { return !it.end; });
      var vac = list.length > 0 && !other.length;
      if (vac) hasVac = true;
      var partly = other.length && other.every(function (it) { return it.time; });
      // vergangene Urlaubstage sind nicht "überfällig"
      var late = iso < todayIso && other.length > 0;
      var cls = "yd" + (list.length ? (late ? " late" : vac ? " vac" : partly ? " part" : " due") : "") + (iso === todayIso ? " today" : "") + (iso < todayIso && !list.length ? " past" : "") + (hol[iso] ? " hol" : "");
      cells += '<button type="button" class="' + cls + '" data-act="yday" data-id="' + iso + '"' + (hol[iso] ? ' title="' + esc(hol[iso]) + '"' : "") + '>' + day + '</button>';
    }
    months += '<div class="ymonth"><h4>' + esc(monthFmt.format(first)) + '</h4>' +
      '<p class="ysum">' + (count ? t("year.count", { n: count }) + " · " : "") + t("year.free", { n: free }) + '</p>' +
      '<div class="ygrid ywd">' + wds + '</div><div class="ygrid">' + cells + '</div></div>';
  }
  var range = '<b>' + esc(shortFmt.format(start)) + ' – ' + esc(shortFmt.format(end)) + '</b>';
  openSheet('<h3>' + esc(t("year.title")) + '</h3>' +
    (locked ? '<div class="ynav"><span></span>' + range + '<span></span></div>'
      : '<div class="ynav"><button type="button" class="linkbtn plain" data-act="ynav" data-id="-12" aria-label="‹">‹</button>' + range +
        '<button type="button" class="linkbtn plain" data-act="ynav" data-id="12" aria-label="›">›</button></div>') +
    // Feiertage: Land wählbar (Standard = Land der App-Sprache), nicht im gesperrten Kalender
    (locked ? "" : '<label class="yholpick"><span>' + esc(t("year.holFor")) + '</span><select id="yhol">' +
      [["", t("year.holNone")]].concat(holidayCountries()).map(function (c) {
        return '<option value="' + c[0] + '"' + (c[0] === holidayCountry() ? " selected" : "") + '>' + esc(c[1]) + '</option>';
      }).join("") + '</select></label>') +
    // Punkt und Wort bleiben zusammen (sonst rutscht beim Umbruch z. B. der Ring von "heute" in die Zeile davor)
    '<p class="ylegend">' + [["due", "year.legendDue"], ["part", "year.legendPart"], ["late", "year.legendLate"], ["today", "year.legendToday"], ["", "year.legendFree"]].concat(hasVac ? [["vac", "year.legendVac"]] : [], HOLIDAYS[holidayCountry()] ? [["hol", "year.legendHol"]] : []).map(function (l) {
      return '<span class="ylg"><span class="yd ' + l[0] + '"></span>' + esc(t(l[1])) + '</span>';
    }).join("") + '</p>' +
    (locked
      ? '<div class="ylock"><div class="ymonths" inert aria-hidden="true">' + months + '</div>' +
        '<div class="ylockbox"><h4>' + ico("lock") + ' ' + esc(t("year.lockTitle")) + '</h4>' +
        '<p>' + (upcoming ? t("year.lockText", { c: t("year.count", { n: upcoming }) }) : esc(t("year.lockEmpty"))) + '</p>' +
        '<button type="button" class="btn" data-act="plus">' + esc(t("year.lockBtn")) + '</button></div></div>' +
        '<div class="ydetail" id="ydetail"><button type="button" class="btn light" data-act="close">OK</button></div>'
      : '<div class="ymonths">' + months + '</div>' +
        '<div class="ydetail" id="ydetail">' + yearHintHTML() + '</div>'));
  sheet.classList.add("kal"); // am Handy oben Platz lassen, damit sich der Kalender leicht schließen lässt
  if (window.livoMenue) livoMenue.root("cal");
  showYear.occ = occ;
  showYear.hol = hol;
  var pick = document.getElementById("yhol");
  if (pick) pick.addEventListener("change", function () { setHolidayCountry(pick.value); showYear(); });
}
// Freie Zeiten eines Tages zwischen 08:00 und 20:00: Termine mit Uhrzeit belegen ihre Zeit
// (ohne Endzeit eine Stunde), ganztägige Fristen belegen keine Uhrzeit. Lücken unter 15 Minuten zählen nicht.
var DAY_FROM = "08:00", DAY_TO = "20:00";
function minutes(hm) { return +hm.slice(0, 2) * 60 + +hm.slice(3, 5); }
function hhmm(m) { return pad(Math.floor(m / 60)) + ":" + pad(m % 60); }
function freeSlots(list) {
  var busy = list.filter(function (it) { return it.time; }).map(function (it) {
    var a = minutes(it.time), b = it.timeEnd ? minutes(it.timeEnd) : a + 60;
    return [a, Math.max(b, a + 1)];
  }).sort(function (x, y) { return x[0] - y[0]; });
  var free = [], at = minutes(DAY_FROM), end = minutes(DAY_TO);
  busy.forEach(function (b) {
    if (b[0] - at >= 15 && at < end) free.push([at, Math.min(b[0], end)]);
    at = Math.max(at, b[1]);
  });
  if (end - at >= 15) free.push([at, end]);
  return free.map(function (f) { return [hhmm(f[0]), hhmm(f[1])]; });
}
function showYearDay(iso) {
  var box = document.getElementById("ydetail"), list = (showYear.occ || {})[iso] || [];
  var timed = list.filter(function (it) { return it.time; }), slots = freeSlots(list);
  document.querySelectorAll(".yd.sel").forEach(function (b) { b.classList.remove("sel"); });
  var btn = document.querySelector('.yd[data-id="' + iso + '"]');
  if (btn) btn.classList.add("sel");
  var wd = new Intl.DateTimeFormat(LOCALE, { weekday: "long" }).format(fromISO(iso));
  var hol = (showYear.hol || {})[iso];
  box.innerHTML = '<p class="ydate"><b>' + esc(wd.charAt(0).toLocaleUpperCase(LOCALE) + wd.slice(1) + ", " + fmt(fromISO(iso))) + '</b></p>' +
    (hol ? '<p class="yhol">' + esc(t("year.holiday", { name: hol })) + '</p>' : "") +
    // Fristen des Tages nach Uhrzeit (ganztägige zuerst); "+ Frist an diesem Tag" an jedem Tag ab heute,
    // auch an belegten - ein Termin belegt nur seine Uhrzeit, nicht den ganzen Tag
    (list.length ? list.slice().sort(function (a, b) { return (a.time || "") < (b.time || "") ? -1 : (a.time || "") > (b.time || "") ? 1 : 0; }).map(card).join("")
      : '<p class="muted">' + esc(t("year.dayFree")) + '</p>') +
    // freie Zeiten nur an Tagen mit Terminen mit Uhrzeit (sonst ist der ganze Tag frei)
    (timed.length ? (slots.length
      ? '<ul class="yslots">' + slots.map(function (f) { return '<li>' + esc(t("year.freeSlot", { from: f[0], to: f[1] })) + '</li>'; }).join("") + '</ul>'
      : '<p class="muted">' + esc(t("year.noSlot", { from: DAY_FROM, to: DAY_TO })) + '</p>') : "") +
    (canEdit() && iso >= toISO(today()) ? '<button type="button" class="btn" data-act="yadd" data-id="' + iso + '" data-time="' + (timed.length && slots.length ? slots[0][0] : "") + '">' + esc(t("year.add")) + '</button>' : "") +
    '<button type="button" class="btn light" data-act="ydayok">OK</button>';
  box.scrollTop = 0;
  // Der angetippte Tag soll über dem Kasten sichtbar bleiben
  var under = btn ? btn.getBoundingClientRect().bottom + 8 - box.getBoundingClientRect().top : 0;
  if (under > 0) sheet.scrollTop += under;
}
// Neue eigene Frist mit dem gewählten Tag als Datum
// "+ Frist an diesem Tag": erst die ganze Auswahl, die gewählte Vorlage bekommt dann den Tag (und an einem
// Tag mit Terminen die erste freie Uhrzeit). Gilt, bis das Fenster geschlossen wird.
var dayPick = null;
function addOnDay(iso, time) {
  showPicker();
  dayPick = { iso: iso, time: time || "" };
}
// Den gewählten Tag nur eintragen, wo das Datumsfeld wirklich der Fälligkeitstag ist
// (nicht bei Vertragsbeginn, letzter Kontrolle, Abreise …) - geprüft mit der Rechnung der Vorlage selbst
function prefillDay(tp, form) {
  var p = dayPick, v = {};
  tp.fields.forEach(function (f) { v[f.key] = f.type === "date" ? p.iso : f.value != null ? String(f.value) : ""; });
  var dateField = tp.fields.filter(function (f) { return f.type === "date"; })[0], r = null;
  try { r = dateField && tp.compute(v); } catch (e) { r = null; }
  if (r && r.due && toISO(r.due) === p.iso) form.elements[dateField.key].value = p.iso;
  if (p.time) form.elements.time.value = p.time;
  Array.prototype.forEach.call(form.elements, function (el) {
    if (el.name) ["input", "change"].forEach(function (ev) { el.dispatchEvent(new Event(ev, { bubbles: true })); });
  });
}

function setFilter(f) {
  listFilter = FILTER_DAYS[f] != null ? f : "all";
  try { localStorage.setItem("livo.filter", listFilter); } catch (e) {}
  render();
}
function card(it) {
  var s = status(it);
  // Auf jeder Karte das Fälligkeitsdatum mit Uhrzeit (die Erinnerung steht in der Frist selbst)
  var sub = it.end ? dueText(it) : t("card.due", { x: dueText(it) });
  if (it.tpl === "meine" && MY_CAT.cat) sub = MY_CAT.cat + " · " + sub; // eigene Kategorie, z. B. "George Kalender"
  return '<button type="button" class="card st-' + s.key + '" data-open="' + it.id + '">' +
    icoBox(it) +
    '<span class="txt"><b>' + esc(localTitle(it)) + '</b><small>' + esc(sub) + '</small></span>' +
    '<span class="pill">' + esc(pillText(s)) + '</span><span class="chev" aria-hidden="true">›</span></button>';
}
function emptyHTML() {
  var quick = ["personalausweis", "tuev", "kfzversicherung", "zahnarzt", "rechnung", "versicherung", "arzttermin"];
  var shown = quick.map(function (id) { return find(TEMPLATES, id); }).filter(function (tp) { return !tp.only || tp.only === LANG; }).slice(0, 6);
  return '<div class="empty"><h1>' + t("empty.title") + '</h1>' +
    '<p>' + t("empty.sub") + '</p>' + voicebarHTML() + statusHTML() +
    '<div class="chips">' +
    shown.map(function (tp) { return '<button type="button" class="chip" data-tpl="' + tp.id + '">' + esc(tplTitle(tp)) + '</button>'; }).join("") +
    '</div><button type="button" class="btn light" data-act="add">' + t("empty.all") + '</button></div>';
}

/* ---------- Blatt von unten ---------- */
var sheet = document.getElementById("sheet");
var sheetBg = document.getElementById("sheetBg");
function openSheet(html) {
  stopListening();
  askMode = false;
  sheet.innerHTML = '<div class="grab"></div>' + html;
  sheet.classList.remove("gefragt", "halb", "kal");
  sheet.hidden = false;
  sheetBg.hidden = false;
  document.body.classList.add("lock");
  sheet.scrollTop = 0;
  if (window.livoMenue) livoMenue.opened(); // am Handy: ganze Seite über dem Menü (menue.js)
}
function closeSheet() {
  stopListening();
  // "Frag Livo" / "Hey Livo" zu (dort gibt es das Mikrofon): Livo verstummt
  if (document.getElementById("micBtn") && typeof livoStop === "function") livoStop();
  if (window.livoName) livoName.close(); // die Frage nach dem Namen gilt nur, solange das Fenster offen ist
  askMode = false;
  dayPick = null;
  pushNext = null;
  sheet.hidden = true;
  sheetBg.hidden = true;
  document.body.classList.remove("lock");
  if (window.livoMenue) livoMenue.closed();
}

function showPicker() {
  var html = '<h3>' + t("picker.title") + '</h3>' +
    '<button type="button" class="btn light" data-act="voice">' + ico("mic") + " " + t("picker.voice") + '</button>';
  var visible = visibleTemplates();
  function tplBtn(tp) { return '<button type="button" class="tpl" data-tpl="' + tp.id + '">' + esc(tplTitle(tp)) + '</button>'; }
  function catHead(c) {
    return '<div class="cat">' + catIco(c) + " " + esc(catName(c)) +
      (c.id === "mine" ? ' <button type="button" class="catedit" data-act="mycat" aria-label="' + esc(t("mycat.rename")) + '" title="' + esc(t("mycat.rename")) + '">' + ico("pencil") + '</button>' : "") + '</div>';
  }
  CATEGORIES.forEach(function (c) {
    var list = visible.filter(function (tp) { return tp.cat === c.id || tp.also === c.id; });
    if (!list.length || c.id === "mine") return;
    if (c.id === "own") {
      // "Eigene" und die eigene Kategorie nebeneinander: links "Eigene Frist", rechts z. B. "George" (Stern) mit ihrer
      // Unterkategorie - Überschriften und Knöpfe je auf einer Linie. Noch keine eigene Kategorie: rechts "+ anlegen"
      var mine = find(CATEGORIES, "mine"), mineTpl = find(TEMPLATES, "meine");
      html += MY_CAT.cat
        ? '<div class="tpls catpair">' + catHead(c) + catHead(mine) + tplBtn(list[0]) + tplBtn(mineTpl) + '</div>'
        : catHead(c) + '<div class="tpls">' + tplBtn(list[0]) + '<button type="button" class="tpl newcat" data-act="mycat">+ ' + esc(t("mycat.new")) + '</button></div>';
      return;
    }
    html += catHead(c) + '<div class="tpls">' + list.map(tplBtn).join("") + '</div>';
  });
  openSheet(html + '<button type="button" class="btn light" data-act="close">' + t("cancel") + '</button>');
  if (window.livoMenue) livoMenue.root("neu");
  sheet.classList.add("halb"); // nur zwei Drittel hoch: darüber bleibt viel Platz zum Schließen
}

// Eigene Kategorie anlegen oder umbenennen: genau eine Kategorie mit einer Unterkategorie
function showMyCat() {
  openSheet('<h3>' + ico("star") + ' ' + t(MY_CAT.cat ? "mycat.rename" : "mycat.new") + '</h3><form id="frm" novalidate>' +
    '<p class="hint">' + esc(t("mycat.hint")) + '</p>' +
    '<label class="field"><span>' + t("mycat.cat") + '</span><input name="cat" maxlength="40" value="' + esc(MY_CAT.cat) + '" placeholder="' + esc(t("mycat.catPh")) + '"></label>' +
    '<label class="field"><span>' + t("mycat.sub") + '</span><input name="sub" maxlength="40" value="' + esc(MY_CAT.sub) + '" placeholder="' + esc(t("mycat.subPh")) + '"></label>' +
    '<p class="err" id="err"></p>' +
    '<button class="btn" type="submit">' + t("save") + '</button>' +
    '<button class="btn light" type="button" data-act="add">' + t("back") + '</button></form>');
  var form = document.getElementById("frm");
  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    var cat = form.elements.cat.value.trim().slice(0, 40), sub = form.elements.sub.value.trim().slice(0, 40);
    if (!cat || !sub) { document.getElementById("err").textContent = t("mycat.err"); return; }
    var btn = form.querySelector("[type=submit]");
    btn.disabled = true;
    try {
      await saveMyCat(cat, sub);
    } catch (err) {
      btn.disabled = false;
      document.getElementById("err").textContent = t("err.save");
      return;
    }
    render(); // Karten zeigen den neuen Namen
    showPicker();
    toast(t("saved.plain"));
  });
}

/* ---------- Spracheingabe: "Hey Livo" ---------- */
var Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
var rec = null;
var listening = null;       // laufende Aufnahme: { finish }
var SILENCE_MS = 2500;      // so lange still = der Satz ist fertig
var ASK_SILENCE_MS = 1500;  // "Frag Livo": eine Frage ist schneller fertig (bei "Hey Livo" überlegt man oft vor dem Datum)
var FIRST_WORD_MS = 8000;   // so lange warten wir, bis jemand anfängt zu sprechen

function stopListening() {
  listening = null;
  if (rec) { var r = rec; rec = null; try { r.abort(); } catch (e) {} }
}

// Ein runder Knopf in der Mitte, pulsiert, solange Livo zuhört.
// "Hey Livo" (Mikrofon) trägt nur Termine ein. "Frag Livo" (Q&A-Symbol neben Plus, showVoice(true))
// beantwortet Fragen zu den Fristen (livoAnswer in greeting.js); ein Stichwort ("Zahnarzt") sucht die passende Frist.
function paintMics() {
  var mic = document.getElementById("micBtn");
  if (mic) mic.classList.toggle("on", !!listening);
}
// Symbol "Frag Livo": Sprechblase mit Fragezeichen (am 18.12.2026 statt "Q&A" gewählt - ohne Sprache verständlich,
// auch klein gut lesbar). Linie wie Lautsprecher und Kalender, Farbe = currentColor (auf dem Livo-Verlauf weiß).
// Überall dasselbe: Knopf im Kasten "Auf einen Blick", großer runder Knopf und Überschrift im Fenster.
var QA_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  '<path d="M12 3c5 0 9 3.6 9 8.2s-4 8.2-9 8.2c-1.3 0-2.6-.25-3.7-.7L3 20.5l1.5-4.3C3.6 14.8 3 13.1 3 11.2 3 6.6 7 3 12 3z"/>' +
  '<path d="M9.6 9.3a2.5 2.5 0 1 1 3.6 2.3c-.8.4-1.2.9-1.2 1.8v.3"/><path d="M12 16.4h.01" stroke-width="2.6"/></svg>';
// Livo selbst (28.12.2026, Entwurf B): das heylivo-H in einer weißen Sprechblase - in der Überschrift (mit Strichen) und neben Livos Antworten.
// Der Sprechknopf zeigt ein Mikrofon (= du sprichst), QA_ICON bleibt auf dem Knopf "Frag Livo" der Startseite.
function livoLogo(rays) {
  return '<svg class="livo-logo' + (rays ? " big" : "") + '" viewBox="' + (rays ? "0 0 66 50" : "1 3 54 47") + '" aria-hidden="true"><defs>' +
    '<linearGradient id="lgA" x1="0" y1="0" x2=".4" y2="1"><stop stop-color="#04c8fb"/><stop offset="1" stop-color="#3550fb"/></linearGradient>' +
    '<linearGradient id="lgB" x1="0" y1=".3" x2="1" y2=".7"><stop stop-color="#2540ee"/><stop offset="1" stop-color="#46a3f7"/></linearGradient>' +
    '<linearGradient id="lgC" x1=".5" y1="0" x2=".5" y2="1"><stop stop-color="#8f3cf5"/><stop offset="1" stop-color="#5a14f0"/></linearGradient></defs>' +
    '<path d="M28 5C42 5 53 13.5 53 25S42 45 28 45c-3.6 0-7-.5-10-1.6C14.5 46 9.5 48 5 48c2.6-2.5 4-5.5 4.2-8.6C5.3 35.8 3 30.7 3 25 3 13.5 14 5 28 5z" fill="#fff"/>' +
    '<g transform="translate(28 25) scale(.049) translate(-628 -487)"><rect x="397" y="222" width="145" height="529" rx="72.5" fill="url(#lgA)"/><rect x="720" y="322" width="138" height="429" rx="69" fill="url(#lgC)"/>' +
    '<path d="M542 368c4 20 20 30 38 38l205 92c46 22 50 82 14 112l-76 58c2-30-8-46-34-58l-114-54c-18-8-30-16-33-28z" fill="url(#lgB)"/></g>' +
    (rays ? '<g fill="none" stroke-width="3" stroke-linecap="round"><path d="M50 9l3-6" stroke="#3062f9"/><path d="M55 14l6-3" stroke="#6a3cf5"/><path d="M57 20h6" stroke="#8a3cf5"/></g>' : "") + '</svg>';
}
var askMode = false;   // true, solange das Fenster "Frag Livo" offen ist
var askedAloud = false; // letzte Frage gesprochen (nicht getippt): dann hört Livo nach seiner Antwort von selbst wieder zu (livoAgain)
var askedHere = false; // true, sobald in diesem Fenster eine Frage gestellt wurde (dann nach dem Hinweistext nicht mehr von selbst zuhören)
function showVoice(ask) {
  var btn = Recognition
    ? '<button type="button" class="mic' + (ask ? ' qa' : '') + '" id="micBtn" aria-label="' + esc(t(ask ? "info.ask" : "voice.speak")) + '">' +
      (ask ? QA_ICON : ico("mic")) + '</button>'
    : '<p class="hint">' + esc(t("voice.unsupported")) + '</p>';
  // "Frag Livo" mit Vornamen (name.js): beim ersten Mal fragt Livo danach, sonst "Hallo George! …"
  var named = ask && window.livoName, nameAsk = named && livoName.open();
  var intro = ask ? (named ? livoName.intro() : t("ask.intro")) : (window.livoName ? livoName.greet(t("voice.intro")) : t("voice.intro")); // "Hey Livo" auch mit Namen
  var input = '<input name="say" type="text" placeholder="' + esc(nameAsk ? livoName.ph() : t("voice.type")) + '" autocomplete="' + (nameAsk ? "given-name" : "off") + '">';
  if (ask) {
    // "Frag Livo" als Gespräch mit Sprechblasen (22.12.2026, Entwurf _docs/sprechblasen-entwurf.png): Überschrift,
    // Verlauf (#chat), kleine Statuszeile, unten kleiner Sprechknopf (behält id="micBtn"), Eingabe, OK, Abbrechen.
    // Ohne Spracherkennung im Browser: kein Sprechknopf, der Hinweis steht in der Statuszeile.
    // Oben winkt die Figur (figur.js); nach der ersten Frage (Klasse "gefragt") bleibt nur ihr Kopf in der Überschrift
    openSheet('<div class="ask-fig">' + livoFigur(true, true) + '</div><h3 class="ask-h">' + livoFigur(false, true) + ' ' + esc(t("info.ask")) + '</h3>' +
      '<div class="chat" id="chat" role="log" aria-live="polite"></div>' +
      '<p class="chat-status" id="chatStatus" aria-live="polite">' + (Recognition ? "" : esc(t("voice.unsupported"))) + '</p>' +
      '<form class="sayform chatform" id="sayForm">' +
      (Recognition ? '<button type="button" class="mic-s" id="micBtn" aria-label="' + esc(t("voice.speak")) + '">' + ico("mic") + '</button>' : "") +
      input + '<button class="btn" type="submit">OK</button></form>' +
      '<button type="button" class="btn light" data-act="close">' + t("cancel") + '</button>');
  } else {
    // "Hey Livo": Text über dem großen Mikrofon, darunter #heard - unverändert
    openSheet('<h3>' + ico("mic") + ' Hey Livo</h3><p class="muted">' + esc(intro) + '</p>' + btn +
      '<p class="heard" id="heard"></p>' +
      '<form class="sayform" id="sayForm">' + input +
      '<button class="btn" type="submit">OK</button></form>' +
      '<button type="button" class="btn light" data-act="close">' + t("cancel") + '</button>');
  }

  if (ask && window.livoMenue) livoMenue.root("ask");
  askMode = !!ask;
  askedHere = askedAloud = false;
  if (ask) {
    livoMiene(sheet);
    chatLivo(intro); // erste Livo-Blase: der Hinweistext (bzw. die Frage nach dem Namen), wird gleich vorgelesen
    // immer zur neuesten Nachricht - auch wenn greeting.js eine Antwort später in #heard schreibt (Wetter, Reise, Tag)
    if (window.MutationObserver) new MutationObserver(chatScroll).observe(document.getElementById("chat"), { childList: true, subtree: true, characterData: true });
  }
  // Server-Stimme schon aufwecken, während man spricht - sonst kommt die erste Antwort mit der Browser-Stimme
  if (ask && typeof livoWarm === "function") livoWarm();
  // Reihenfolge fürs langsame Handy: erst Fragenkatalog und Länderwissen (die meisten Antworten), dann alles andere nacheinander
  if (ask) {
    var laden = [
      function () { return window.livoRegion && livoRegion.load(LANG); }, // Bundesstaaten, Provinzen, Herkunft von Speisen (region.js)
      function () { return window.livoWelt && livoWelt.load(LANG); }, // Personen, Flüsse, Filme ... (welt.js)
      function () { return window.livoWortschatz && livoWortschatz.load(LANG); }, // deutscher Wortschatz (wortschatz.js)
      function () { return window.livoMl && livoMl.load(); } // Bedeutungssuche (ml.js)
    ], weiter = function () { var f = laden.shift(); if (f) Promise.resolve(f()).then(weiter, weiter); };
    Promise.all([window.livoKatalog && livoKatalog.load(), window.livoLand && livoLand.load()]).then(weiter, weiter);
  }
  if (ask && window.livoWissen) livoWissen.load(); // Wissensdatenbank laden (wissen.js), höchstens alle 12 Stunden neu
  pendingSaid = "";
  document.getElementById("sayForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var txt = e.target.elements.say.value.trim();
    if (!txt) return;
    stopListening(); // getippt statt gesprochen: sonst überschreibt "Ich habe nichts gehört" später die Antwort
    paintMics();
    if (askMode) e.target.elements.say.value = ""; // "Frag Livo": die Frage steht jetzt als Blase im Verlauf
    understand(txt, false);
  });
  // Wer ins Feld tippt, will schreiben: nicht weiter zuhören, sonst wird ein Geräusch zur Frage
  if (ask) ["focus", "input"].forEach(function (n) {
    document.querySelector("#sayForm input[name=say]").addEventListener(n, function () { if (listening) { stopListening(); chatDropDraft(); chatStatus(""); paintMics(); } });
  });
  var mic = document.getElementById("micBtn");
  if (mic) {
    // Tippen während der Aufnahme = "ich bin fertig", sonst neu zuhören (spricht Livo gerade, verstummt sie)
    mic.addEventListener("click", function () {
      if (typeof livoStop === "function") livoStop();
      if (listening) { listening.quiet = true; listening.finish(); } else listen(); // ohne etwas gesagt zu haben: einfach still beenden
    });
    // Erst den Hinweistext vorlesen (greeting.js), dann zuhören - sonst hört das Mikrofon Livo selbst.
    // Gilt für "Frag Livo" und "Hey Livo"; das Fenster muss dann noch offen sein.
    if (typeof livoSay === "function") {
      livoSay(intro, function () {
        if (!sheet.hidden && document.getElementById("micBtn") === mic && !listening && !askedHere) listen();
      });
    } else listen();
  }
}

/* ---------- "Frag Livo" als Gespräch: Sprechblasen ---------- */
// Livo links (hellblau, runder Avatar mit QA_ICON), Nutzer rechts (Verlauf). Die neueste Livo-Blase trägt id="heard":
// greeting.js schreibt späte Antworten (Wetter, Reise, Tag) in document.getElementById("heard"), sie landen so in der
// richtigen Blase. Was beim Zuhören verstanden wird, steht in einer vorläufigen, blassen Nutzer-Blase; "Ich höre zu …",
// "nichts gehört" und "kein Mikrofon" stehen klein in der Statuszeile, nie in einer Livo-Blase.
// Der Verlauf lebt nur im Fenster: Schließen (neues openSheet) verwirft ihn, gespeichert wird nichts.
function chatScroll() { var c = document.getElementById("chat"); if (c) c.scrollTop = c.scrollHeight; }
function chatRow(who, text) {
  var c = document.getElementById("chat");
  if (!c) return null;
  var row = document.createElement("div"), b = document.createElement("div");
  row.className = "row " + who;
  if (who === "livo") {
    var av = document.createElement("span");
    av.className = "av"; av.setAttribute("aria-hidden", "true"); av.innerHTML = livoFigur(false, true);
    row.appendChild(av);
  }
  b.className = "b";
  b.textContent = text || "";
  row.appendChild(b);
  c.appendChild(row);
  chatScroll();
  return b;
}
// neue Livo-Blase = die aktuelle (#heard); die vorige gibt die id ab
function chatLivo(text) {
  var old = document.getElementById("heard");
  if (old) old.removeAttribute("id");
  // nur die neueste Livo-Blase bewegt sich (figur.js)
  [].forEach.call(document.querySelectorAll("#chat .livo-fig.jetzt"), function (f) { f.classList.remove("jetzt"); });
  var b = chatRow("livo", text);
  if (b) b.id = "heard";
  return b;
}
// Nutzer-Blase: draft = vorläufig beim Zuhören (blass). Ohne draft wird die vorläufige fest oder eine neue angelegt.
function chatMe(text, draft) {
  var c = document.getElementById("chat"), b = c && c.querySelector(".row.me.draft .b");
  if (!c) return null;
  if (!b) {
    b = chatRow("me", "");
    if (draft) b.parentNode.className += " draft";
  }
  b.textContent = text;
  if (!draft) b.parentNode.className = "row me";
  sheet.classList.add("gefragt");
  chatScroll();
  return b;
}
function chatDropDraft() {
  var d = document.querySelector("#chat .row.me.draft");
  if (d) d.parentNode.removeChild(d);
}
function chatStatus(text) { var s = document.getElementById("chatStatus"); if (s) s.textContent = text || ""; }

// Ein gesprochener Satz ohne Datum wartet hier auf die Ergänzung ("… am 3. November")
var pendingSaid = "";

function joinText(a, b) { return a && b ? a + " " + b : a || b; }

// Die Spracherkennung schreibt "Was kann die ab" statt "Was kann die App" (Nutzer, 26.12.2026). Nur nach passenden Wörtern und nur, wenn der Satz
// dort endet oder so weitergeht: "Wann läuft die ab?" und "Kann die ab Montag kommen?" bleiben, wie sie sind.
function heardApp(text) {
  return text.replace(/(^|\s)((?:kann|macht|tut|bringt|kostet|funktioniert|heißt|ist|mit|in|von|für|über|zu|bei)\s+(?:die|der|diese[rn]?|deine[rn]?|meine[rn]?|eure[rn]?))\s+abb?(?=\s*[?!.,]?\s*$|\s+(?:alles|denn|eigentlich|so|noch|überhaupt|machen|tun|kosten|kostenlos|nutzen|benutzen|löschen|installieren|heylivo|livo|hey)(?=\s|[?!.,]|$))/gi, "$1$2 App");
}
// Ergebnisse einer Runde zu einem Text. Chrome auf Android wiederholt in jedem
// Ergebnis den bisherigen Text, Chrome am PC nicht - beides ergibt denselben Satz.
function collect(results) {
  var text = "";
  for (var i = 0; i < results.length; i++) {
    var s = results[i][0].transcript.trim();
    if (!s) continue;
    var ls = s.toLowerCase(), lx = text.toLowerCase();
    if (lx && ls.indexOf(lx) === 0) text = s;
    else if (lx.indexOf(ls) === -1) text = joinText(text, s);
  }
  return heardApp(text);
}

// "Frag Livo" (chat): Zwischentext in die vorläufige Nutzer-Blase, Status in die Statuszeile - nie in #heard (das ist dort
// Livos Antwort). Fragt Livo nach ("Welcher Ort?"), steht die Frage schon in der Blase, prompt wird nicht wiederholt.
// "Hey Livo": wie bisher alles in #heard.
// Gespräch (28.12.2026): Nach einer gesprochenen Frage hört Livo wieder zu, sobald er zu Ende gesprochen hat (greeting.js speak). Sagt niemand
// etwas, hört er nach FIRST_WORD_MS still auf. Tippen auf den Knopf beendet es. Nach getippten Fragen und nach "Tschüss" nicht.
function livoAgain() {
  var mic = document.getElementById("micBtn");
  function free() { return askMode && askedAloud && mic && document.getElementById("micBtn") === mic && !sheet.hidden && !listening && !document.hidden; }
  if (!free() || window.livoBye) return;
  setTimeout(function () { if (free()) listen("", true); }, 300); // der letzte Ton klingt noch nach
}
function listen(prompt, again) {
  var mic = document.getElementById("micBtn"), heard = document.getElementById("heard"), chat = askMode && document.getElementById("chat");
  var quiet = askMode ? ASK_SILENCE_MS : SILENCE_MS;
  var session = { quiet: !!again }, base = "", current = "", lastHeard = 0, started = Date.now(), finishing = false, denied = false, timer = null;
  listening = session;
  function arm(ms) {
    clearTimeout(timer);
    timer = setTimeout(function () { if (listening === session) session.finish(); }, ms);
  }
  session.finish = function () {
    finishing = true;
    clearTimeout(timer);
    if (rec) { try { rec.stop(); } catch (e) {} }
  };
  function round() {
    var r = new Recognition();
    r.lang = LOCALE;
    r.interimResults = true;
    r.continuous = true;
    r.onresult = function (e) {
      current = collect(e.results);
      lastHeard = Date.now();
      var said = joinText(pendingSaid, joinText(base, current));
      if (chat) { if (said) { chatStatus(""); chatMe(said, true); } }
      else heard.textContent = quote(said);
      arm(quiet);
    };
    r.onerror = function (e) {
      if (rec !== r) return; // schon abgebrochen
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        finishing = true;
        denied = true;
        if (chat) { chatDropDraft(); chatStatus(t("voice.denied")); }
        else heard.textContent = t("voice.denied");
      }
    };
    r.onend = function () {
      if (rec !== r || listening !== session) return;   // abgebrochen (Blatt geschlossen)
      base = joinText(base, current);
      current = "";
      // Der Browser hört bei jeder kleinen Pause von selbst auf. Wer gerade noch
      // gesprochen hat (oder noch gar nicht angefangen hat), ist nicht fertig: weiter zuhören.
      if (!finishing && Date.now() - started < 60000 && (!base || Date.now() - lastHeard < quiet)) {
        try { round(); return; } catch (err) { /* dann eben hier beenden */ }
      }
      rec = null;
      listening = null;
      clearTimeout(timer);
      paintMics();
      if (base) understand(base, true);
      else if (!denied) {
        if (chat) { chatDropDraft(); chatStatus(session.quiet ? "" : t("voice.nothing")); }
        else heard.textContent = t("voice.nothing");
      }
    };
    rec = r;
    r.start();
  }
  paintMics();
  if (chat) chatStatus(t("voice.listening"));
  else heard.textContent = prompt || t("voice.listening");
  arm(FIRST_WORD_MS);
  try { round(); } catch (e) { rec = null; listening = null; paintMics(); if (chat) chatStatus(""); }
}

// Kleine Knöpfe unter einer Rückfrage von "Der mitdenkt" (mitdenkt.js): [[Beschriftung, was damit gesagt wird]]. Nur unter der neuesten Rückfrage.
function livoKnopfReihe(blase, liste) {
  [].forEach.call(document.querySelectorAll("#chat .ask-ja"), function (x) { x.parentNode.removeChild(x); });
  if (!blase || !liste || !liste.length) return;
  var reihe = document.createElement("span");
  reihe.className = "ask-ja";
  liste.forEach(function (k, i) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "btn" + (i || liste.length > 3 ? " light" : ""); b.textContent = k[0];
    b.addEventListener("click", function () {
      var laut = askedAloud;
      if (typeof livoStop === "function") livoStop();
      stopListening(); chatDropDraft(); paintMics();
      understand(k[1], laut);
    });
    reihe.appendChild(b);
  });
  blase.appendChild(reihe);
  chatScroll();
}
function understand(text, spoken, waited) {
  if (askMode) { text = heardApp(text); if (window.livoAlltag) text = livoAlltag.klar(text); } // auch getippt oder über das Mikrofon der Tastatur, und wenn die App in einer anderen Sprache steht
  var full = pendingSaid ? pendingSaid + " " + text : text;
  // Fenster "Frag Livo": immer als Frage beantworten (als Text und gesprochen). "Hey Livo" trägt nur Termine ein.
  if (askMode) {
    askedHere = true;
    askedAloud = !!spoken; window.livoBye = 0;
    // Gespräch: die Frage als Nutzer-Blase (die vorläufige vom Zuhören wird fest), darunter eine neue Livo-Blase, die
    // schon vor livoAnswer #heard ist - späte Antworten (w.later in greeting.js) landen so genau dort
    var chat = document.getElementById("chat"), prev = document.getElementById("heard");
    // Sehr schnell gefragt, der Fragenkatalog lädt noch: kurz warten (höchstens 9 Sekunden) statt "weiß ich nicht"
    if (!waited && chat && window.livoKatalog && livoKatalog.pending()) {
      var sure = false, go = function () {
        if (sure) return;
        sure = true;
        if (askMode && !sheet.hidden && document.getElementById("chat") === chat) understand(text, spoken, true);
      };
      chatMe(full, true); chatStatus("…");
      livoKatalog.load().then(go, go); setTimeout(go, 9000);
      return;
    }
    // Bedeutungssuche (ml.js): die Frage vorab auf dem Gerät rechnen (meist unter 0,2 Sekunden, höchstens 1,5)
    if (chat && waited !== "ml" && window.livoMl && livoMl.ready() && !(window.livoKatalog && livoKatalog.fast(full))) {
      chatMe(full, true); chatStatus("…");
      livoMl.ask(full).then(function () { if (askMode && !sheet.hidden && document.getElementById("chat") === chat) understand(text, spoken, "ml"); });
      return;
    }
    if (chat) { chatStatus(""); chatMe(full); }
    var heard = chat ? chatLivo("") : prev;
    window.livoGo = null;
    livoKnopfReihe(null);
    var answer = typeof livoAnswer === "function" ? livoAnswer(full, true, spoken) : "";
    if (chat && !answer && heard && !heard.textContent) { // keine Antwort: leere Blase weg, die vorige bleibt die aktuelle
      heard.parentNode.parentNode.removeChild(heard.parentNode);
      if (prev) prev.id = "heard";
      heard = prev;
    }
    if (answer) { if (heard) heard.textContent = answer; else toast(answer); }
    // Name gesetzt, geändert oder gelöscht (name.js): alte Blasen bleiben, wie sie sind - nur das Eingabefeld anpassen
    if (window.livoName && !livoName.asking()) {
      var say = document.querySelector("#sayForm input[name=say]");
      if (say) { say.placeholder = t("voice.type"); say.autocomplete = "off"; }
    }
    // Nur nach "Warum?" (greeting.js): klein "Wikipedia" darunter, verlinkt auf den Artikel - die Lizenz
    // (CC BY-SA) verlangt Nennung und Link je Text. Voller Name ("Quelle: Wikipedia – Reisepass") als Titel für Bildschirmleser.
    var src = window.livoSource;
    if (answer && heard && src && src.label) {
      var a = document.createElement(src.href ? "a" : "span");
      a.className = "ask-src"; a.textContent = src.short || src.label; a.title = src.label; a.setAttribute("aria-label", src.label);
      if (src.href) { a.href = src.href; a.target = "_blank"; a.rel = "noopener"; }
      heard.appendChild(a);
    }
    // Gerechnetes Datum (notice.js): "Erinnerung eintragen" öffnet das Formular mit Titel und Datum
    var offer = window.livoOffer;
    function openOffer() {
      if (!canEdit()) return showPlus();
      if (offer.show) return showItem(offer.show); // "Lösche den Friseur" (satz.js)
      if (offer.edit) return showEdit(offer.edit, false, offer.set); // "Verschiebe den Zahnarzt auf Dienstag" (satz.js)
      if (offer.draft) return showDraft(offer.draft, offer.said || full); // "Erinnere mich morgen an den Müll" (satz.js)
      showDraft({ tpl: "eigene", title: offer.title, due: offer.due, time: "", every: offer.every || 0, everyDays: offer.everyDays || 0, from: "due", lead: offer.lead == null ? 7 : offer.lead, renew: false }, full);
    }
    // Kurze Antwort "Ja" auf "Soll ich eine Erinnerung eintragen?" (greeting.js setzt livoGo): Formular gleich öffnen.
    // Gespeichert wird weiter erst, wenn der Nutzer dort tippt.
    if (window.livoGo === "open" && offer) { window.livoGo = null; openOffer(); return; }
    window.livoGo = null;
    if (answer && heard && offer) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "btn ask-add"; b.textContent = offer.label;
      b.addEventListener("click", openOffer);
      heard.appendChild(b);
    }
    var knoepfe = window.livoKnoepfe; window.livoKnoepfe = null;
    if (answer && heard && knoepfe && knoepfe.length) { livoKnopfReihe(heard, knoepfe); return; }
    if (answer && heard && chat && window.livoThumb) { livoThumb(heard); chatScroll(); } // Daumen runter (lernen.js)
    return;
  }
  var d = draftFrom(full);
  // Gesprochen, aber noch ohne Datum (oft eine Pause vor dem Datum): nachfragen und weiter zuhören
  if (!d.due && spoken && !pendingSaid && document.getElementById("micBtn")) {
    pendingSaid = full;
    listen(t("voice.when", { said: quote(full) }));
    return;
  }
  pendingSaid = "";
  showDraft(d, full);
}

/* ---------- Formular für eine Frist (Bestätigen, Bearbeiten, Erneuern) ---------- */
function opt() { return ' <i>' + t("optional") + '</i>'; }
function leadHTML(val) {
  return '<label class="field"><span>' + t("form.lead") + '</span>' +
    '<input name="lead" type="number" min="0" max="365" inputmode="numeric" value="' + val + '"></label>';
}
function readLead(form, def) {
  var n = parseInt(form.elements.lead.value, 10);
  return isNaN(n) || n < 0 ? def : n;
}
// Uhrzeit und "kurz vorher erinnern" - die Auswahl erscheint erst, wenn eine Uhrzeit drin ist.
// remindMin: undefined = neue Frist (Vorschlag 15 Min.), 0 = ausdrücklich keine.
var SOON_VALUES = [5, 15, 30, 60, 120, 0];
var SOON_DEFAULT = 15;
function soonText(min) {
  if (!min) return t("soon.no");
  if (min === 60) return t("soon.hour");
  return min > 60 ? t("soon.hours", { n: min / 60 }) : t("soon.min", { n: min });
}
// Freiwillige Notiz zu jeder Frist. Bleibt in der App: nicht in Erinnerungen, Teilen-Links und Kalender.
function noteHTML(note) {
  return '<label class="field"><span>' + t("form.note") + opt() + '</span><textarea name="note" rows="2" maxlength="' + NOTE_MAX + '" placeholder="' + esc(t("form.notePh")) + '">' + esc(note || "") + '</textarea></label>';
}
// Eigenes Textfeld statt type="time": Die Android-Uhrzeitauswahl versteckt bei Samsung im
// Tastatur-Modus den Knopf "Set". Man tippt "2030" auf der Zahlentastatur, daraus wird 20:30.
function timeHTML(time, remindMin, timeEnd) {
  var selected = remindMin == null ? SOON_DEFAULT : remindMin;
  return '<label class="field"><span>' + t("form.time") + opt() + '</span><input name="time" type="text" inputmode="numeric" autocomplete="off" maxlength="5" placeholder="' + esc(t("form.timePh")) + '" value="' + esc(time || "") + '"></label>' +
    // Endzeit ("bis"), erscheint erst mit einer Uhrzeit
    '<label class="field" id="timeEndField"' + (time ? "" : " hidden") + '><span>' + t("form.timeEnd") + opt() + '</span><input name="timeEnd" type="text" inputmode="numeric" autocomplete="off" maxlength="5" placeholder="' + esc(t("form.timeEndPh")) + '" value="' + esc(timeEnd || "") + '"></label>' +
    '<label class="field" id="soonField"' + (time ? "" : " hidden") + '><span>' + t("form.soon") + '</span><select name="soon">' +
    SOON_VALUES.map(function (v) {
      return '<option value="' + v + '"' + (v === selected ? " selected" : "") + '>' + esc(soonText(v)) + '</option>';
    }).join("") + '</select></label>';
}
// "2030", "20:30", "20.30", "20 30" -> "20:30"; "930" -> "09:30"; "9" -> "09:00".
// Leer -> "", ungültig -> null.
function parseTime(value) {
  var v = value.trim();
  if (!v) return "";
  var m = v.match(/^(\d{1,2})[:.,\s]?(\d{2})?$/);
  if (!m) return null;
  var h = parseInt(m[1], 10), mi = parseInt(m[2] || "0", 10);
  if (h > 23 || mi > 59) return null;
  return (h < 10 ? "0" : "") + h + ":" + (mi < 10 ? "0" : "") + mi;
}
function wireTime(form) {
  var input = form.elements.time;
  [input, form.elements.timeEnd].forEach(function (el) {
    if (!el) return;
    el.addEventListener("input", function () {
      // Nach vier Ziffern gleich den Doppelpunkt setzen
      if (/^\d{4}$/.test(el.value) && parseTime(el.value)) el.value = parseTime(el.value);
      document.getElementById("soonField").hidden = !input.value.trim();
      document.getElementById("timeEndField").hidden = !input.value.trim();
    });
    el.addEventListener("blur", function () {
      var v = parseTime(el.value);
      if (v) el.value = v;
    });
  });
}
// Endzeit aus dem Formular: "" (keine), "HH:MM" oder null (mit Fehlermeldung) - muss nach der Uhrzeit liegen
function readTimeEnd(form) {
  var start = parseTime(form.elements.time.value), el = form.elements.timeEnd;
  if (!start || !el) return "";
  var v = parseTime(el.value);
  if (v === "") return "";
  if (v === null) { document.getElementById("err").textContent = t("form.errTime"); return null; }
  if (v <= start) { document.getElementById("err").textContent = t("form.errTimeEnd"); return null; }
  return v;
}
// Uhrzeit aus dem Formular; null (mit Fehlermeldung), wenn sie nicht stimmt
function readTime(form) {
  var v = parseTime(form.elements.time.value);
  if (v === null) document.getElementById("err").textContent = t("form.errTime");
  return v;
}
function readSoon(form) {
  return parseTime(form.elements.time.value) ? (parseInt(form.elements.soon.value, 10) || 0) : 0;
}

// Wiederholung: feste Auswahl plus "Benutzerdefiniert …" = alle N Tage, Wochen, Monate oder Jahre
var REPEAT_UNITS = ["d", "w", "m", "y"];
function repeatHTML(r, label) {
  var v = repeatValue(r), custom = REPEAT_OPTIONS.indexOf(v) < 0, n = 1, unit = "w";
  if (custom) {
    // eigene Angabe vorbelegen: Tage als Wochen, wenn es aufgeht, Monate als Jahre
    if (r.everyDays) { unit = r.everyDays % 7 === 0 ? "w" : "d"; n = unit === "w" ? r.everyDays / 7 : r.everyDays; }
    else { unit = r.every % 12 === 0 ? "y" : "m"; n = unit === "y" ? r.every / 12 : r.every; }
  }
  return '<label class="field"><span>' + esc(label || t("form.every")) + '</span><select name="every">' +
    REPEAT_OPTIONS.map(function (o) {
      return '<option value="' + o + '"' + (o === v ? " selected" : "") + '>' + esc(repeatOptionText(o)) + '</option>';
    }).join("") + '<option value="custom"' + (custom ? " selected" : "") + '>' + esc(t("everyopt.custom")) + '</option></select></label>' +
    '<div class="field" id="repeatCustom"' + (custom ? "" : " hidden") + '><span>' + t("form.everyCustom") + '</span><div class="row2">' +
    '<input name="everyN" type="number" min="1" max="999" inputmode="numeric" value="' + n + '">' +
    '<select name="everyUnit">' + REPEAT_UNITS.map(function (u) {
      return '<option value="' + u + '"' + (u === unit ? " selected" : "") + '>' + esc(t("unit." + u)) + '</option>';
    }).join("") + '</select></div></div>' +
    '<div id="repeatMore" hidden><label class="field check" id="monthEnd" hidden><input name="monthEnd" type="checkbox"' + (r.monthDay === 31 ? " checked" : "") + '><span>' + esc(t("form.monthEnd")) + '</span></label>' +
    '<label class="field"><span>' + esc(t("form.times")) + '</span><input name="times" type="number" min="1" max="400" inputmode="numeric" placeholder="' + esc(t("form.timesPh")) + '" value="' + (r.until && r.due ? timesLeft(r) : "") + '"></label></div>';
}
// "Wie oft insgesamt?" bei jeder Wiederholung; "Immer am letzten Tag des Monats" nur, wenn das Datum der letzte Tag
// eines kürzeren Monats ist (28.02., 30.04.) - am 31. ist es immer der letzte Tag
function showRepeatMore(form, due) {
  var box = document.getElementById("repeatMore"), rep = box && readRepeat(form, true);
  if (!box) return;
  var d = due ? fromISO(due) : null, last = d && isDate(d) && addDays(d, 1).getDate() === 1;
  box.hidden = !rep || !repeats(rep);
  document.getElementById("monthEnd").hidden = !(rep && rep.every && last && d.getDate() < 31);
}
// it hat schon Datum und Wiederholung
function readRepeatMore(form, it) {
  if (!form.elements.times) return;
  if (!document.getElementById("monthEnd").hidden) { if (form.elements.monthEnd.checked) it.monthDay = 31; else if (it.monthDay === 31) it.monthDay = 0; }
  it.until = "";
  fixRepeat(it);
  var n = Math.min(parseInt(form.elements.times.value, 10) || 0, 400);
  if (n > 0 && repeats(it) && !it.end) it.until = untilOf(it, n);
}
// "14 Tage vorher" passt nicht zu "jede Woche" - die Erinnerung käme sofort nach dem Anlegen.
// Bei Wiederholung in Tagen höchstens 1 Tag Vorlauf je Woche Abstand (jeden Tag: am Tag selbst).
function leadCap(r) { return r && r.everyDays > 0 ? Math.floor(r.everyDays / 7) : Infinity; }
function wireRepeat(form) {
  if (!form.elements.everyN) return; // Vorlage ohne Wiederholungs-Auswahl
  function fitLead() {
    var cap = leadCap(readRepeat(form, true)), lead = form.elements.lead;
    if (lead && parseInt(lead.value, 10) > cap) lead.value = cap;
  }
  form.elements.every.addEventListener("change", function () {
    document.getElementById("repeatCustom").hidden = form.elements.every.value !== "custom";
    fitLead();
  });
  function more() { if (form.elements.due) showRepeatMore(form, form.elements.due.value); }
  form.addEventListener("input", more);
  form.addEventListener("change", more);
  more();
  form.elements.everyN.addEventListener("input", fitLead);
  form.elements.everyUnit.addEventListener("change", fitLead);
}
// { every, everyDays } aus dem Formular; null, wenn die eigene Angabe keine Zahl ab 1 ist
// (mit Fehlermeldung, außer quiet - beim Tippen in der Vorschau)
function readRepeat(form, quiet) {
  var v = form.elements.every.value;
  if (v !== "custom") return parseRepeatValue(v);
  var n = parseInt(form.elements.everyN.value, 10), u = form.elements.everyUnit.value;
  if (!(n >= 1)) {
    if (!quiet) document.getElementById("err").textContent = t("form.errEvery");
    return null;
  }
  if (u === "d" || u === "w") return { every: 0, everyDays: Math.min(n * (u === "w" ? 7 : 1), 3650) };
  return { every: Math.min(n * (u === "y" ? 12 : 1), 240), everyDays: 0 };
}

/* ---------- Überschneidung: zur selben Zeit steht schon etwas ---------- */
// Andere Fristen mit Uhrzeit am selben Tag, deren Zeiten sich überschneiden (ohne Endzeit zählt 1 Stunde).
// Wiederholungen in Tagen (jeden Tag, jede Woche …) zählen an jedem ihrer Tage. Nur ein Hinweis, speichern geht trotzdem.
function minutesOf(hm) { return parseInt(hm.slice(0, 2), 10) * 60 + parseInt(hm.slice(3, 5), 10); }
function onDay(o, day) {
  if (o.due === day) return true;
  if (!(o.everyDays > 0) || o.end || (o.until && day > o.until)) return false;
  var diff = Math.round((fromISO(day) - fromISO(o.due)) / 86400000);
  return diff > 0 && diff % o.everyDays === 0;
}
function clashHTML(it) {
  if (!it || !it.time || !it.due || it.end) return "";
  var a = minutesOf(it.time), b = it.timeEnd ? minutesOf(it.timeEnd) : a + 60;
  if (b <= a) b = a + 60;
  var list = items.filter(function (o) {
    if (o.id === it.id || !o.time || !onDay(o, it.due)) return false;
    var c = minutesOf(o.time), d = o.timeEnd ? minutesOf(o.timeEnd) : c + 60;
    return a < d && c < b;
  });
  if (!list.length) return "";
  return '<p class="clash">' + esc(t("clash", { list: list.map(function (o) { return quote(localTitle(o)) + " (" + o.time + ")"; }).join(", ") })) + '</p>';
}
// Bestätigen und Bearbeiten: Hinweis beim Tippen aktualisieren
function wireClash(form, base) {
  function update() {
    var end = parseTime(form.elements.timeEnd.value);
    document.getElementById("clash").innerHTML = clashHTML({
      id: base.id, due: form.elements.due.value, end: form.elements.end ? form.elements.end.value : "",
      time: parseTime(form.elements.time.value) || "", timeEnd: end || ""
    });
  }
  form.addEventListener("input", update);
  update();
}

function itemFormHTML(it, opts) {
  return '<form id="frm" novalidate>' + (opts.intro || "") +
    '<label class="field"><span>' + t("form.what") + '</span><input name="title" type="text" value="' + esc(localTitle(it)) + '"></label>' +
    '<label class="field"><span>' + (it.end ? t("form.from") : opts.dateLabel || t("form.due")) + '</span><input name="due" type="date" value="' + esc(it.due) + '"></label>' +
    // Zeitraum: letzter Tag statt Uhrzeit
    (it.end ? '<label class="field"><span>' + t("form.until") + '</span><input name="end" type="date" value="' + esc(it.end) + '"></label>' : "") +
    noteHTML(it.note) +
    (it.end ? '<div hidden>' + timeHTML("", undefined) + '</div>' : timeHTML(it.time, it.remindMin, it.timeEnd)) +
    // ein Zeitraum wiederholt sich nicht (beim Erledigen würde sonst nur der erste Tag weiterrücken)
    (it.end ? '<div hidden>' + repeatHTML(it) + '</div>' : repeatHTML(it)) +
    leadHTML(it.lead) +
    '<div id="clash"></div><p class="err" id="err"></p><button class="btn" type="submit">' + t("save") + '</button>' + (opts.back || "") + '</form>';
}
// Liest das Formular in "it" ein; false, wenn Titel oder Datum fehlen
function readItemForm(form, it) {
  var title = form.elements.title.value.trim(), due = form.elements.due.value;
  if (!title || !due || !isDate(fromISO(due))) {
    document.getElementById("err").textContent = t("form.err");
    return false;
  }
  var end = form.elements.end ? form.elements.end.value : "";
  if (form.elements.end && (!end || !isDate(fromISO(end)) || end < due)) {
    document.getElementById("err").textContent = t("form.errUntil");
    return false;
  }
  var time = readTime(form);
  if (time === null) return false;
  var timeEnd = readTimeEnd(form);
  if (timeEnd === null) return false;
  var rep = readRepeat(form);
  if (!rep) return false;
  // Das Feld zeigt den Titel in der App-Sprache; unverändert gelassen bleibt der gespeicherte Titel, wie er war
  if (title !== localTitle(it)) it.title = title;
  it.due = due;
  if (end) it.end = end;
  it.time = time;
  it.timeEnd = time ? timeEnd : "";
  it.remindMin = readSoon(form);
  it.every = rep.every;
  it.everyDays = rep.everyDays;
  readRepeatMore(form, it);
  it.lead = readLead(form, it.lead);
  it.note = form.elements.note.value.trim();
  return true;
}

function showDraft(d, said) {
  var tp = find(TEMPLATES, d.tpl), hint = tplHint(tp);
  openSheet('<h3>' + catIco(find(CATEGORIES, tp.cat)) + ' ' + t("draft.title") + '</h3>' +
    '<p class="said">' + esc(quote(said)) + '</p>' +
    itemFormHTML(d, {
      intro: (d.due ? "" : '<p class="err">' + t("draft.noDate") + '</p>') + (hint ? '<p class="hint">' + esc(hint) + '</p>' : ""),
      back: '<button class="btn light" type="button" data-act="voice">' + t("draft.again") + '</button>'
    }));
  var form = document.getElementById("frm");
  wireTime(form);
  wireRepeat(form);
  wireClash(form, d);
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!readItemForm(form, d)) return;
    saving(form, addItem(d), t("saved", { x: remindText(d) }), true);
  });
}

// Wartet auf das Speichern; bei Erfolg Blatt zu, sonst Fehler im Formular.
// share: neue Frist - die Meldung bekommt den Knopf "Teilen" (WhatsApp, Viber …)
// what: Ziel, Name usw. aus dem Formular der Vorlage (für den Titel eines Vorschlags)
async function saving(form, promise, okText, share, what) {
  var btn = form.querySelector("[type=submit]");
  btn.disabled = true;
  btn.textContent = t("saving");
  try {
    var saved = await promise;
    // Neue Frist: passt ein nächster Schritt dazu, fragt Livo gleich nach ("Livo denkt mit").
    // Ein Fehler dabei darf das Speichern nicht als gescheitert melden.
    var next = [];
    try { if (share && saved) next = followFor(saved, what); } catch (e) { next = []; }
    render();
    if (!share || !saved) { closeSheet(); return toast(okText); }
    // ok: "Erinnerung ab …" nur versprechen, wenn Livo sich auch melden kann
    var go = function () {
      var text = remindersOff() ? t("saved.plain") + " " + t("toast.pushOffDone") : okText;
      if (next.length) return showFollow(saved, next, text);
      closeSheet();
      toast(text, saved.id);
    };
    if (askPush(saved, go)) return;
    go();
  } catch (err) {
    document.getElementById("err").textContent = errText(err);
    btn.disabled = false;
    btn.textContent = t("save");
  }
}

/* ---------- Livo denkt mit: Vorschläge nach dem Speichern ---------- */
// Nach einer neuen Frist aus diesen Vorlagen schlägt Livo den nächsten Schritt vor:
// gift / checkin = eine zweite Frist zum Antippen, doc = Reisepass oder Ausweis eintragen
// (nur, solange noch keiner eingetragen ist). Nicht beim Bearbeiten, Erneuern oder bei geteilten Fristen.
var FOLLOW = { geburtstag: ["gift"], hochzeitstag: ["gift"], reise: ["checkin", "doc"] };
var GIFT_DAYS = 5;    // das Geschenk ist 5 Tage vor dem Tag fällig (Erinnerung: lead der Vorlage davor)
var followNow = null; // { item, list, ok } - die gerade gezeigten Vorschläge
function followFor(it, what) {
  var out = [];
  (FOLLOW[it.tpl] || []).forEach(function (key) {
    if (key === "doc") {
      if (!items.some(function (x) { return x.tpl === "reisepass" || x.tpl === "personalausweis" || x.tpl === "kinderpass"; })) out.push({ key: key });
      return;
    }
    var f = followItem(key, it, what);
    if (f) out.push({ key: key, item: f });
  });
  return out;
}
// Die vorgeschlagene Frist - oder null, wenn ihr Tag schon vorbei ist oder es sie schon gibt
function followItem(key, it, what) {
  var tp = find(TEMPLATES, key === "gift" ? "geschenk" : "checkin"), f;
  if (key === "gift") {
    if (it.everyDays) return null; // nur zu jährlichen oder einmaligen Tagen
    f = { title: tplName(tp, { what: it.title }), due: toISO(addDays(fromISO(it.due), -GIFT_DAYS)), every: it.every || 0 };
  } else {
    // Aus Hey Livo kommt nur der Titel; ohne Ziel ("Reise / Urlaub") heißt es einfach "Online-Check-in"
    if (what == null) what = it.title === tplName(find(TEMPLATES, it.tpl), {}) ? "" : it.title;
    f = { title: tplName(tp, { what: what }), due: it.due, every: 0 };
  }
  f.tpl = tp.id; f.lead = tp.lead; f.everyDays = 0; f.time = ""; f.from = "due"; f.renew = false; f.note = "";
  if (f.due < toISO(today())) return null;
  if (items.some(function (x) { return x.tpl === f.tpl && (x.due === f.due || x.title === f.title); })) return null;
  return f;
}
function followCardHTML(s, i) {
  if (s.key === "doc") {
    return '<div class="fcard"><p>' + esc(t("follow.doc")) + '</p><div class="fbtns">' +
      ["reisepass", "personalausweis"].map(function (id) {
        return '<button type="button" class="btn light" data-act="followTpl" data-id="' + id + '">+ ' + esc(tplTitle(find(TEMPLATES, id))) + '</button>';
      }).join("") + '</div></div>';
  }
  var f = s.item;
  return '<div class="fcard"><p>' + esc(t("follow." + s.key)) + '</p>' +
    '<div class="fitem">' + icoBox(f) + '<div><b>' + esc(f.title) + '</b><small>' +
    t("preview", { due: esc(dueText(f)), remind: esc(remindText(f)), every: esc(everyText(f)) }) + '</small></div></div>' +
    '<button type="button" class="btn" data-act="follow" data-id="' + i + '">' + t("follow.add") + '</button></div>';
}
function showFollow(it, list, okText) {
  followNow = { item: it, list: list, ok: okText };
  document.getElementById("toast").hidden = true; // eine alte Meldung darf die Vorschläge nicht verdecken
  openSheet('<h3>' + t("saved.plain") + '</h3>' +
    '<p class="fsaved">' + esc(localTitle(it)) + " · " + esc(t("dl.remind")) + " " + esc(remindText(it)) + '</p>' +
    '<div class="follow-head">' + ico("lightbulb") + ' ' + esc(t("follow.head")) + '</div>' +
    list.map(followCardHTML).join("") +
    '<button type="button" class="btn light" data-act="followDone">' + t("follow.done") + '</button>');
}
async function addFollow(btn, i) {
  var s = followNow && followNow.list[+i];
  if (!s || !s.item || s.added) return;
  btn.disabled = true;
  try { await addItem(s.item); } catch (e) { btn.disabled = false; toast(errText(e)); return; }
  s.added = true;
  btn.outerHTML = '<p class="fdone">' + t("follow.added") + '</p>';
  render();
}
function followDone() {
  var f = followNow;
  followNow = null;
  closeSheet();
  if (f) toast(f.ok, f.item.id);
}

/* ---------- Neue Frist aus einer Vorlage ---------- */
function fieldHTML(tp, f) {
  var v = f.value != null ? f.value : "", ph = fieldPh(tp, f);
  var input;
  if (f.type === "repeat") return repeatHTML(parseRepeatValue(v), fieldLabel(tp, f));
  if (f.type === "select") {
    input = '<select name="' + f.key + '">' + f.options.map(function (o) {
      return '<option value="' + o[0] + '"' + (String(o[0]) === String(v) ? " selected" : "") + '>' + esc(o[1]) + '</option>';
    }).join("") + '</select>';
  } else if (f.type === "months" || f.type === "days") {
    input = '<input name="' + f.key + '" type="number" min="1" max="' + (f.type === "days" ? 365 : 120) + '" inputmode="numeric" value="' + esc(v) + '">';
  } else {
    input = '<input name="' + f.key + '" type="' + f.type + '" value="' + esc(v) + '"' + (ph ? ' placeholder="' + esc(ph) + '"' : "") + '>';
  }
  return '<label class="field"><span>' + esc(fieldLabel(tp, f)) + (f.optional ? opt() : "") + '</span>' + input + '</label>';
}
function readValues(form, tp) {
  var v = {};
  tp.fields.forEach(function (f) {
    v[f.key] = f.type === "repeat" ? readRepeat(form, true) : (form.elements[f.key].value || "").trim();
  });
  return v;
}
// Liefert die fertige Frist oder null, wenn Pflichtfelder fehlen oder das Datum ungültig ist
function build(tp, v, lead) {
  if (tp.fields.some(function (f) { return !f.optional && !v[f.key]; })) return null;
  var r = tp.compute(v);
  if (!isDate(r.due)) return null;
  // Zeitraum: der letzte Tag darf nicht vor dem ersten liegen
  if (r.end && (!isDate(r.end) || r.end < r.due)) return null;
  return { tpl: tp.id, title: tplName(tp, v), due: toISO(r.due), end: r.end ? toISO(r.end) : "", time: "", every: r.every || 0, everyDays: r.everyDays || 0, from: tp.from || "due", lead: lead, renew: !!tp.renew };
}

// Ratgeber-Seite zur Vorlage (es gibt sie nur auf Deutsch und Englisch)
var GUIDE_PAGES = {
  de: { personalausweis: "../personalausweis-abgelaufen/", tuev: "../tuev-ueberzogen/", kfzversicherung: "../kfz-versicherung-wechseln/" },
  en: { aufenthaltstitel: "../en/deadlines-germany/", tuev: "../en/deadlines-germany/" }
};
function guideLinkHTML(tp) {
  var url = tp && GUIDE_PAGES[LANG] && GUIDE_PAGES[LANG][tp.id];
  return url ? '<a class="guidelink" href="' + url + '" target="_blank" rel="noopener">' + esc(t("guide.more")) + '</a>' : "";
}

function showNew(tid) {
  var tp = find(TEMPLATES, tid);
  if (!tp) return;
  var hint = tplHint(tp);
  openSheet('<h3>' + catIco(find(CATEGORIES, tp.cat)) + " " + esc(tplTitle(tp)) + '</h3><form id="frm" novalidate>' +
    (hint ? '<p class="hint">' + esc(hint) + '</p>' : "") + guideLinkHTML(tp) +
    tp.fields.map(function (f) { return fieldHTML(tp, f); }).join("") +
    noteHTML("") +
    // Zeitraum (Urlaubstage): ganze Tage, keine Uhrzeit
    (tp.range ? '<div hidden>' + timeHTML("", undefined) + '</div>' : timeHTML("", undefined)) +
    leadHTML(tp.lead) +
    '<div class="preview" id="pv"></div><div id="clash"></div><p class="err" id="err"></p>' +
    '<button class="btn" type="submit">' + t("save") + '</button>' +
    '<button class="btn light" type="button" data-act="add">' + t("back") + '</button></form>');

  var form = document.getElementById("frm");
  wireTime(form);
  wireRepeat(form);
  // Frist aus den Feldern der Vorlage plus der (freiwilligen) Uhrzeit
  function current() {
    var it = build(tp, readValues(form, tp), readLead(form, tp.lead));
    if (it) {
      it.time = parseTime(form.elements.time.value) || "";
      var end = parseTime(form.elements.timeEnd.value);
      it.timeEnd = it.time && end && end > it.time ? end : "";
      it.remindMin = readSoon(form);
      it.note = form.elements.note.value.trim();
      showRepeatMore(form, it.end ? "" : it.due);
      readRepeatMore(form, it);
    }
    return it;
  }
  function update() {
    var it = current();
    var pv = it ? t("preview", { due: esc(dueText(it)), remind: esc(remindText(it)), every: esc(everyText(it)) }) : t("preview.empty");
    // Zeitraum: "Zeitraum 21.12. – 06.01. …" statt "Fällig am …"
    if (it && it.end) pv = esc(t("dl.range")) + " " + pv.slice(pv.indexOf("<b>"));
    document.getElementById("pv").innerHTML = pv;
    document.getElementById("clash").innerHTML = clashHTML(it);
  }
  form.addEventListener("input", update);
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (form.elements.everyN && !readRepeat(form)) return;
    var it = current();
    if (!it) { document.getElementById("err").textContent = t("form.errFields"); return; }
    if (readTime(form) === null || readTimeEnd(form) === null) return;
    var v = readValues(form, tp);
    saving(form, addItem(it), t("saved", { x: remindText(it) }), true, v.what || v.who || "");
  });
  if (dayPick) prefillDay(tp, form);
  update();
}

/* ---------- Eine Frist ansehen, erledigen, bearbeiten ---------- */
function showItem(id) {
  var it = find(items, id);
  if (!it) return;
  var s = status(it), tp = find(TEMPLATES, it.tpl), hint = tp ? tplHint(tp) : "";
  var main = nextTime(it) ? t("done.next") : it.renew ? t("done.renew") : t("done");
  openSheet('<div class="st-' + s.key + '"><div class="d-head">' + icoBox(it) + '<div><h3>' + esc(localTitle(it)) + '</h3>' +
    '<span class="pill">' + esc(pillText(s)) + '</span></div></div>' +
    '<dl><dt>' + t(it.end ? "dl.range" : "dl.due") + '</dt><dd>' + esc(dueText(it)) + '</dd>' +
    '<dt>' + t("dl.remind") + '</dt><dd>' + esc(it.lead ? t("dl.remindVal", { n: it.lead, x: remindText(it) }) : t("dl.remindDay") + " (" + remindText(it) + ")") + '</dd>' +
    lastHTML(it) +
    (it.time && it.remindMin ? '<dt>' + t("dl.soon") + '</dt><dd>' + esc(soonText(it.remindMin)) + '</dd>' : "") +
    '<dt>' + t("dl.every") + '</dt><dd>' + esc(everyText(it)) + '</dd>' +
    (it.note ? '<dt>' + t("form.note") + '</dt><dd class="dd-note">' + esc(it.note) + '</dd>' : "") + '</dl>' +
    (hint ? '<p class="hint">' + esc(hint) + '</p>' : "") + guideLinkHTML(tp) +
    (canEdit()
      ? '<button type="button" class="btn" data-act="done" data-id="' + it.id + '">' + main + '</button>' +
        '<button type="button" class="btn light" data-act="edit" data-id="' + it.id + '">' + t("edit") + '</button>'
      : '<button type="button" class="btn" data-act="plus">' + t("plus.toEdit") + '</button>') +
    '<button type="button" class="btn light" data-act="share" data-id="' + it.id + '">' + t("share") + '</button>' +
    '<button type="button" class="btn danger" data-act="del" data-id="' + it.id + '">' + t("delete") + '</button></div>');
}

async function markDone(id) {
  var it = find(items, id);
  if (!it) return;
  try {
    var next = nextTime(it);
    if (next) {
      var old = it.due;
      fixRepeat(it); // den Tag im Monat merken, bevor das Datum weiterrückt
      it.due = toISO(next);
      try { await updateItem(it); } catch (e) { it.due = old; throw e; }
      closeSheet(); render();
      toast(t("toast.doneNext", { date: fmt(next) }));
    } else if (it.renew) {
      showEdit(id, true);
    } else {
      await deleteItem(id);
      closeSheet(); render();
      toast(t("toast.done"));
    }
  } catch (e) {
    toast(errText(e));
  }
}

function showEdit(id, renewing, set) { // set = neue Werte als Vorschlag, z. B. { due: "2026-12-29" }
  var it = find(items, id);
  if (!it) return;
  var view = renewing ? Object.assign({}, it, { due: "" }) : set ? Object.assign({}, it, set) : it;
  openSheet('<h3>' + (renewing ? t("edit.renewTitle") : t("edit")) + '</h3>' +
    itemFormHTML(view, {
      intro: renewing ? '<p class="hint">' + esc(t("edit.renewHint")) + '</p>' : "",
      dateLabel: renewing ? t("edit.renewLabel") : t("form.due"),
      back: '<button class="btn light" type="button" data-open="' + it.id + '">' + t("back") + '</button>'
    }));
  var form = document.getElementById("frm");
  wireTime(form);
  wireRepeat(form);
  wireClash(form, it);
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var before = Object.assign({}, it);
    if (!readItemForm(form, it)) return;
    saving(form, updateItem(it).catch(function (err) { Object.assign(it, before); throw err; }), t("saved.plain"));
  });
}

async function removeItem(id) {
  var it = find(items, id);
  if (!it) return;
  if (!confirm(t("confirm.delete", { title: localTitle(it) }))) return;
  try {
    await deleteItem(id);
    closeSheet(); render();
  } catch (e) {
    toast(errText(e));
  }
}

// Text in die Zwischenablage; geht das nicht, zum Abschreiben anzeigen
async function copyText(text, okText) {
  try {
    await navigator.clipboard.writeText(text);
    toast(okText);
  } catch (e) {
    window.prompt("", text);
  }
}

// Eine Frist teilen: WhatsApp, Viber oder das Teilen-Menü des Geräts (SMS, Mail …).
// Jeder darf teilen, auch nach der Testphase - jeder Link ist kostenlose Werbung.
// Der Link trägt die Frist selbst (?add=Titel&d=Datum …, nichts wird gespeichert); wer ihn antippt,
// übernimmt sie mit einem Tipp (showIncoming). von=whatsapp | viber | teilen landet im Wochenbericht.
function shareLink(it, via) {
  var q = "add=" + encodeURIComponent(it.title) + "&d=" + it.due;
  if (it.time) q += "&h=" + it.time + (it.timeEnd ? "&he=" + it.timeEnd : "") + (it.remindMin ? "&s=" + it.remindMin : "");
  if (it.every) q += "&rm=" + it.every;
  if (it.everyDays) q += "&rd=" + it.everyDays;
  if (it.monthDay) q += "&md=" + it.monthDay;
  if (it.until) q += "&ru=" + it.until;
  if (it.renew) q += "&nv=1";
  return "https://heylivo.com/app/?" + q + "&l=" + it.lead + (it.tpl && it.tpl !== "eigene" && it.tpl !== "meine" ? "&tpl=" + it.tpl : "") + "&von=" + via;
}
function shareText(it, via) {
  return "📅 " + localTitle(it) + " – " + t("card.due", { x: dueText(it) }) + "\n\n" + t("share.save") + "\n" + shareLink(it, via);
}
function showShare(id) {
  var it = find(items, id);
  if (!it) return;
  document.getElementById("toast").hidden = true; // auch aus der Meldung nach dem Speichern
  openSheet('<h3>' + t("share.title") + '</h3>' +
    '<p class="hint">' + esc(t("share.text")) + '</p>' +
    '<a class="btn wa" href="https://wa.me/?text=' + encodeURIComponent(shareText(it, "whatsapp")) + '" target="_blank" rel="noopener">WhatsApp</a>' +
    '<a class="btn viber" href="viber://forward?text=' + encodeURIComponent(shareText(it, "viber")) + '">Viber</a>' +
    '<button type="button" class="btn light" data-act="shareOther" data-id="' + it.id + '">' + t("share.other") + '</button>' +
    '<button class="btn light" type="button" data-open="' + it.id + '">' + t("back") + '</button>');
}
async function shareItem(id) {
  var it = find(items, id);
  if (!it) return;
  var text = shareText(it, "teilen");
  if (navigator.share) {
    try {
      await navigator.share({ text: text });
      return;
    } catch (e) {
      if (e && e.name === "AbortError") return; // selbst abgebrochen
    }
  }
  copyText(text, t("toast.shareCopied"));
}

/* ---------- Geteilte Frist übernehmen (Link aus WhatsApp, Viber …) ---------- */
// Alles kommt aus dem Link - deshalb jeden Wert prüfen; die Datenbank prüft beim Speichern noch einmal.
var incoming = null;
function readIncoming() {
  function g(k) { return params.get(k) || ""; }
  function num(k, max) { var n = parseInt(g(k), 10); return n > 0 && n <= max ? n : 0; }
  function hm(k) { return /^([01]\d|2[0-3]):[0-5]\d$/.test(g(k)) ? g(k) : ""; }
  history.replaceState(null, "", location.pathname); // ein Neuladen fragt nicht noch einmal
  var title = g("add").trim().slice(0, 120), due = g("d"), time = hm("h");
  if (!title || !/^\d{4}-\d\d-\d\d$/.test(due) || toISO(fromISO(due)) !== due) return null;
  var lead = parseInt(g("l"), 10), it = {
    tpl: find(TEMPLATES, g("tpl")) ? g("tpl") : "eigene", title: title, due: due, time: time,
    timeEnd: time && hm("he") > time ? hm("he") : "", every: num("rm", 240), everyDays: num("rd", 3650), from: "due",
    lead: lead >= 0 && lead <= 365 ? lead : 14, renew: g("nv") === "1", remindMin: time ? num("s", 1440) : 0
  };
  if (it.every && it.everyDays) it.everyDays = 0;
  it.monthDay = num("md", 31); it.until = /^\d{4}-\d\d-\d\d$/.test(g("ru")) && g("ru") >= due ? g("ru") : "";
  fixRepeat(it);
  // Wiederholt sich die Frist und liegt schon zurück: der nächste Termin ab heute
  if (repeats(it)) { var d = fromISO(due); while (d < today() && (!it.until || toISO(nextRepeat(d, it)) <= it.until)) d = nextRepeat(d, it); it.due = toISO(d); }
  return it;
}
function showIncoming(it) {
  incoming = it;
  if (!it) return;
  var have = items.some(function (x) { return x.title === it.title && x.due === it.due && (x.time || "") === it.time; });
  var past = it.due < toISO(today());
  openSheet('<p class="muted">' + esc(t("in.title")) + '</p>' +
    '<div class="d-head">' + icoBox(it) + '<div><h3>' + esc(localTitle(it)) + '</h3></div></div>' +
    '<dl><dt>' + t("dl.due") + '</dt><dd>' + esc(dueText(it)) + '</dd>' +
    (past ? "" : '<dt>' + t("dl.remind") + '</dt><dd>' + esc(t("dl.remindVal", { n: it.lead, x: remindText(it) })) + '</dd>') +
    (repeats(it) ? '<dt>' + t("dl.every") + '</dt><dd>' + esc(everyText(it)) + '</dd>' : "") + '</dl>' +
    (past || have
      ? '<p class="hint">' + esc(t(past ? "in.past" : "in.have")) + '</p><button type="button" class="btn" data-act="close">OK</button>'
      : '<button type="button" class="btn" data-act="inAdd">' + t("in.btn") + '</button>' +
        '<button type="button" class="btn light" data-act="close">' + t("in.no") + '</button>'));
}
/* ---------- "Soll Livo dich erinnern?" ---------- */
// Nach dem Speichern, solange die Erinnerungen auf diesem Gerät aus sind: einmal groß fragen, danach nur noch die Glocke
var pushNext = null; // was nach der Antwort kommt (Vorschläge oder Meldung)
function remindersOff() { return ["off", "blocked", "ios-install", "unsupported"].indexOf(pushState) >= 0 && !userEmail; }
function askPush(it, next) {
  if (["off", "ios-install"].indexOf(pushState) < 0) return false;
  try {
    if (localStorage.getItem("heylivoPushAsked")) return false;
    localStorage.setItem("heylivoPushAsked", "1");
  } catch (e) { return false; } // ohne Speicher käme die Frage jedes Mal
  document.getElementById("toast").hidden = true;
  openSheet('<h3>' + ico("bell") + ' ' + esc(t("push.ask")) + '</h3>' +
    '<p class="fsaved">' + t("saved.plain") + ' ' + esc(localTitle(it)) + '</p>' +
    (pushState === "ios-install" ? '<div class="pushinfo">' + t("push.ios") + '</div>'
      : '<p class="hint">' + esc(t("in.push")) + '</p><button type="button" class="btn" data-act="push">' + t("push.card") + '</button>') +
    '<button type="button" class="btn light" data-act="pushLater">' + t(pushState === "ios-install" ? "follow.done" : "gift.later") + '</button>');
  pushNext = next;
  return true;
}

async function addIncoming(btn) {
  var it = incoming;
  if (!it) return;
  if (!canEdit()) return showPlus();
  btn.disabled = true;
  try { await addItem(it); } catch (e) { btn.disabled = false; toast(errText(e)); return; }
  incoming = null;
  render();
  if (pushState !== "off") { closeSheet(); return toast(t("saved", { x: remindText(it) })); }
  // Erinnerungen sind noch aus: gleich hier einschalten lassen, sonst meldet sich Livo nie
  openSheet('<h3>' + t("saved.plain") + '</h3><p class="hint">' + esc(t("in.push")) + '</p>' +
    '<button type="button" class="btn" data-act="push">' + t("push.card") + '</button>' +
    '<button type="button" class="btn light" data-act="close">' + t("gift.later") + '</button>');
}

/* ---------- Kalender-Abo (Livo Plus, Edge Function "calendar") ---------- */
// Ein geheimer Link pro Konto; Google, Apple und Outlook holen darüber die Fristen ab.
// Im Demo zeigen die Knöpfe auf den Beispiel-Kalender.
var calFeedUrl = "";
function calendarHTML() {
  return '<div class="calbox" id="calBox"><h4>' + ico("calendar") + ' ' + esc(t("cal.title")) + '</h4>' +
    '<p class="muted">' + esc(t("cal.intro")) + '</p>' +
    '<div id="calLinks"><p class="muted">' + esc(t("loading")) + '</p></div></div>';
}
// Holt den Link (renew = neuer Link, der alte geht dann nicht mehr) und zeigt die Abo-Knöpfe
async function loadCalendar(renew) {
  try {
    var token = DEMO ? "demo-" + LANG : "";
    if (!token) {
      var r = await sb.rpc("calendar_feed", { feed_lang: LANG, renew: !!renew });
      if (r.error) throw r.error;
      token = r.data;
    }
    calFeedUrl = SUPABASE_URL + "/functions/v1/calendar/" + token + ".ics";
  } catch (e) {
    var failed = document.getElementById("calLinks");
    if (failed) failed.innerHTML = '<p class="err">' + esc(t("cal.error")) + '</p>';
    return false;
  }
  var box = document.getElementById("calLinks");
  if (!box) return true; // Fenster inzwischen zu
  var webcal = calFeedUrl.replace(/^https:/, "webcal:");
  box.innerHTML = '<div class="calgrid">' +
    '<a class="btn light" target="_blank" rel="noopener" href="' + esc("https://calendar.google.com/calendar/r?cid=" + encodeURIComponent(webcal)) + '">' + esc(t("cal.google")) + '</a>' +
    '<a class="btn light" href="' + esc(webcal) + '">' + esc(t("cal.apple")) + '</a>' +
    '<a class="btn light" target="_blank" rel="noopener" href="' + esc("https://outlook.live.com/calendar/0/addfromweb?url=" + encodeURIComponent(calFeedUrl) + "&name=heylivo") + '">' + esc(t("cal.outlook")) + '</a>' +
    '<button type="button" class="btn light" data-act="calcopy">' + esc(t("cal.copy")) + '</button></div>' +
    '<p class="hint">' + esc(t("cal.note")) + '</p>' +
    (DEMO ? "" : '<button type="button" class="linkbtn" data-act="calreset">' + esc(t("cal.reset")) + '</button>');
  return true;
}
async function resetCalendar() {
  if (!confirm(t("cal.resetConfirm"))) return;
  if (await loadCalendar(true)) toast(t("cal.resetDone"));
}

// Livo Plus: Angebot, und nach der Testphase der Hinweis statt Formular.
// Kaufen nur mit gesichertem Konto - sonst wäre Plus mit den Browserdaten weg.
// Mit Plus (und im Demo) steht hier auch das Kalender-Abo; focus "calendar" springt dorthin.
function showPlus(focus) {
  var over = !canEdit(), calendar = isPlus() || DEMO;
  var buyUrl = PLUS_LINK && userId && !DEMO && !PLAY
    ? PLUS_LINK + "?client_reference_id=" + encodeURIComponent(userId) + "&prefilled_email=" + encodeURIComponent(userEmail) + "&locale=" + LANG : "";
  openSheet('<h3>' + (over ? t("plus.over", { n: TRIAL_DAYS }) : isPlus() ? t("plus.active") : "Livo Plus") + '</h3>' +
    (isPlus() ? '<p class="muted">' + t("plus.until", { date: fmt(fromISO(plusUntil)) }) + '</p>' : "") +
    (calendar ? calendarHTML() : "") +
    '<p class="hint">' + t("plus.offer") + '<br>✓ ' + t("plus.cal") + '</p>' +
    (over ? '<p class="muted">' + t("plus.kept") + '</p>' : "") +
    (buyUrl && !userEmail
      ? '<p class="hint">' + t("plus.secureFirst") + '</p>' +
        '<button type="button" class="btn" data-act="account" data-then="plus">' + t("acc.secure") + '</button>'
      : buyUrl
      ? '<a class="btn" href="' + esc(buyUrl) + '">' + (isPlus() ? t("plus.extend") : t("plus.buy")) + '</a>' +
        '<p class="legal">' + t("plus.legal") + '</p>'
      : PLAY && isPlus() ? "" // in der Play-App: kein Kauf, mit Plus auch kein "kommt bald"
      : '<button type="button" class="btn" disabled>' + t("plus.soon") + '</button>') +
    '<button type="button" class="btn light" data-act="close">OK</button>');
  if (calendar) {
    loadCalendar(false);
    if (focus === "calendar" && !sheet.classList.contains("page")) document.getElementById("calBox").scrollIntoView({ block: "start" });
  }
}

// Rückkehr von Stripe (?plus=danke): kurz warten, bis der Webhook Plus eingetragen hat
async function afterPurchase() {
  history.replaceState(null, "", location.pathname);
  toast(t("toast.thanks"));
  for (var i = 0; i < 10 && !isPlus(); i++) {
    await new Promise(function (resolve) { setTimeout(resolve, 2000); });
    try { await loadAll(); } catch (e) { /* nächster Versuch */ }
  }
  render();
  toast(isPlus() ? t("toast.plusActive", { date: fmt(fromISO(plusUntil)) }) : t("toast.plusPending"));
}

/* ---------- Gratis-Aktion: Livo Plus geschenkt (Link ?gift=<Code> aus der Instagram-DM) ---------- */
// Ein Tipp schaltet Plus für ein Jahr frei - Datenbank-Funktion redeem_gift (0015), ohne Stripe und ohne Preis.
// Danach der Hinweis, das Konto zu sichern: sonst hängt das Geschenk nur an diesem Browser
// (bei Instagram oft der eingebaute Browser der App).
var giftCode = "";
var giftPending = false; // "Erste Frist eintragen" im Geschenk-Fenster: nach der nächsten neuen Frist einlösen
// Beim Öffnen des Links: Wer noch keine Frist hat, trägt erst eine ein - dann kommt das Geschenk von selbst.
// Messung 11.11.: Aus ~100 Besuchern der Gratis-Werbung hat niemand eine Frist angelegt, nur 3 haben eingelöst.
// Im Browser von Facebook/Instagram auf Android zuerst nach Chrome (dort gibt es Erinnerungen; Code und Herkunft
// gehen im Link mit). "Ohne Frist einlösen" bleibt - die Teilnahmebedingungen versprechen einen Tipp.
// Ansehen: ?demo=1&empty=1&gift=X bzw. zusätzlich &inapp=android
function showGiftStart() {
  if (IN_APP && IN_APP_ANDROID && !inappClosed) return showGiftChrome();
  if (!items.length) return showGiftWait();
  showGift();
}
function showGiftChrome() {
  openSheet('<h3>' + t("gift.wait") + '</h3>' +
    '<p class="hint">' + t("gift.chrome") + '</p>' +
    '<a class="btn" href="' + esc(chromeLink()) + '">' + t("inapp.btn") + '</a>' +
    '<button type="button" class="btn light" data-act="giftHere">' + t("gift.here") + '</button>');
}
function showGiftWait() {
  openSheet('<h3>' + t("gift.wait") + '</h3>' +
    '<p class="hint">' + t("gift.waitText") + '</p>' +
    '<button type="button" class="btn" data-act="giftFirst">' + t("gift.first") + '</button>' +
    '<p class="legal"><button type="button" class="linkbtn" data-act="giftRedeem">' + t("gift.direct") + '</button> · ' +
    '<a href="' + (LANG === "de" ? "../aktion" : "../en/giveaway") + '" target="_blank" rel="noopener">' + t("gift.terms") + '</a></p>' +
    '<button type="button" class="btn light" data-act="close">' + t("gift.later") + '</button>');
}
function showGift(msg) {
  openSheet('<h3>' + t("gift.title") + '</h3>' +
    '<p class="hint">' + t("gift.text") + '</p>' +
    (msg ? '<p class="err">' + esc(msg) + '</p>' : "") +
    '<button type="button" class="btn" data-act="giftRedeem">' + t("gift.btn") + '</button>' +
    '<p class="legal"><a href="' + (LANG === "de" ? "../aktion" : "../en/giveaway") + '" target="_blank" rel="noopener">' + t("gift.terms") + '</a></p>' +
    '<button type="button" class="btn light" data-act="close">' + t("gift.later") + '</button>');
}
function showGiftDone(already) {
  // Noch keine Frist: Zuerst dorthin führen, ohne Frist bringt das Gratis-Jahr nichts (Wochenbericht 09.11.: 15 Besucher aus der Werbung, keine Frist).
  // "Konto sichern" bleibt direkt darunter, der Hinweis dazu steht danach weiter in der Leiste unter "Konto".
  var first = !items.length;
  openSheet('<h3>' + (already ? t("gift.already") : t("gift.title")) + '</h3>' +
    (plusUntil ? '<p class="hint">' + t("gift.done", { date: fmt(fromISO(plusUntil)) }) + '</p>' : "") +
    (first ? '<button type="button" class="btn" data-act="add">' + t("gift.first") + '</button>' : "") +
    (userEmail
      ? '<button type="button" class="btn' + (first ? " light" : "") + '" data-act="close">' + (first ? t("gift.later") : "OK") + '</button>'
      : '<p class="muted">' + t("gift.secure") + '</p>' +
        '<button type="button" class="btn' + (first ? " light" : "") + '" data-act="account">' + t("acc.secure") + '</button>' +
        '<button type="button" class="btn light" data-act="close">' + t("gift.later") + '</button>'));
}
// Antwort von redeem_gift, oder null bei einem Netzfehler
async function redeemCode() {
  if (DEMO) return { ok: true, plus_until: toISO(addMonths(today(), 12)) };
  var r = await sb.rpc("redeem_gift", { p_code: giftCode });
  return r.error ? null : (r.data || {});
}
function giftApplied(res) {
  if (res.plus_until) plusUntil = res.plus_until;
  history.replaceState(null, "", location.pathname);
  render();
}
function giftError(res) {
  return t(res.error === "used_up" ? "gift.errUsed" : res.error === "expired" ? "gift.errExpired" : "gift.errInvalid");
}
async function redeemGift(btn) {
  btn.disabled = true;
  var res = await redeemCode();
  if (!res) { btn.disabled = false; toast(t("toast.retry")); return; }
  if (res.ok || res.error === "already") { giftApplied(res); return showGiftDone(!res.ok); }
  showGift(giftError(res));
}
// Nach der ersten Frist (giftPending): einlösen und zeigen. Läuft nach dem Speichern (setTimeout in addItem) -
// ist dann noch ein Fenster offen ("Livo denkt mit"), reicht eine kurze Meldung.
async function giftAfterFirst() {
  var res = await redeemCode();
  if (!res) return toast(t("toast.retry"));
  if (!(res.ok || res.error === "already")) return showGift(giftError(res));
  giftApplied(res);
  if (sheet.hidden) showGiftDone(!res.ok);
  else toast(t("gift.done", { date: fmt(fromISO(plusUntil)) }));
}

/* ---------- Kurze Meldung ---------- */
// shareId: Knopf "Teilen" für diese Frist - die Meldung bleibt dann länger stehen, damit man ihn erwischt
var toastTimer;
function toast(msg, shareId) {
  var el = document.getElementById("toast");
  el.className = "toast" + (shareId ? " withbtn" : "");
  el.innerHTML = '<span>' + esc(msg) + '</span>' + (shareId ? '<button type="button" class="toastbtn" data-act="share" data-id="' + esc(shareId) + '">' + t("share") + '</button>' : "");
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { el.hidden = true; }, shareId ? 6000 : 2800);
}

/* ---------- Klicks ---------- */
document.addEventListener("click", function (e) {
  var el = e.target.closest("[data-act],[data-open],[data-tpl]");
  if (!el) return;
  if (el.hasAttribute("data-open")) return showItem(el.getAttribute("data-open"));
  var act = el.getAttribute("data-act"), id = el.getAttribute("data-id");
  // Anlegen und Ändern nur in der Testphase oder mit Livo Plus (Löschen und Ansehen immer)
  var changes = el.hasAttribute("data-tpl") || act === "add" || act === "voice" || act === "done" || act === "edit" || act === "follow" || act === "followTpl";
  if (act === "calendar") return showPlus("calendar");
  if (act === "plus" || (changes && !canEdit())) return showPlus();
  if (el.hasAttribute("data-tpl")) return showNew(el.getAttribute("data-tpl"));
  // Erinnerungen einschalten: über die Karte oder direkt über das Glockensymbol, wenn sie aus sind
  if (act === "push" || (act === "info" && id === "push" && pushState === "off")) {
    if (act === "info") infoTab = "push";
    el.disabled = true;
    var after = pushNext;
    if (sheet.contains(el)) closeSheet(); // Knopf im Fenster nach dem Speichern
    enablePush().then(function (ok) {
      render();
      if (after) after(); // Vorschläge zur neuen Frist - die Meldung darunter kommt trotzdem
      toast(ok ? t("toast.pushOn") : pushState === "blocked" ? t("toast.pushBlocked") : t("toast.pushOff"));
    }, function () {
      render();
      if (after) after();
      toast(t("toast.retry"));
    });
    return;
  }
  // Ausschalten über die Glocke (wenn sie an sind) oder den Link darunter - immer mit Rückfrage
  if (act === "pushoff" || (act === "info" && id === "push" && pushState === "on")) {
    if (act === "info") infoTab = "push";
    // Abbrechen: an bleibt an, unter der Glocke steht dann "Erinnerungen sind an"
    if (!confirm(t("push.offConfirm"))) { if (act === "info") document.getElementById("status").innerHTML = infoHTML(); return; }
    el.disabled = true;
    disablePush().then(function (ok) {
      render();
      toast(ok ? t("toast.pushOffDone") : t("toast.retry"));
    });
    return;
  }
  // Handy: diese drei sind Reiter im Menü unten (menue.js)
  var page = { add: "neu", ask: "ask", year: "cal", giftFirst: "neu" }[act];
  if (page && window.livoMenue && livoMenue.on()) { if (act === "giftFirst") giftPending = true; return livoMenue.go(page); }
  if (act === "add") showPicker();
  else if (act === "voice") showVoice();
  else if (act === "ask") showVoice(true);
  else if (act === "close") closeSheet();
  else if (act === "pushLater") { var later = pushNext; closeSheet(); if (later) later(); }
  else if (act === "done") markDone(id);
  else if (act === "edit") showEdit(id, false);
  else if (act === "del") removeItem(id);
  else if (act === "share") showShare(id);
  else if (act === "follow") addFollow(el, id);
  else if (act === "followTpl") showNew(id);
  else if (act === "followDone") followDone();
  else if (act === "shareOther") shareItem(id);
  else if (act === "mycat") showMyCat();
  else if (act === "heroGo") heroGo();
  else if (act === "inappClose") { inappClosed = true; try { sessionStorage.setItem("livo.inapp", "x"); } catch (e) {} render(); }
  else if (act === "tipClose") { tipClosedOn = toISO(today()); try { localStorage.setItem("livo.tip2", tipClosedOn); } catch (e) {} var tipBox = document.querySelector(".tipbox"); if (tipBox) tipBox.remove(); }
  else if (act === "todayWeek") { setFilter("week"); var sec = document.querySelector(".sec-row"); if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" }); }
  else if (act === "inAdd") addIncoming(el);
  else if (act === "calcopy") copyText(calFeedUrl, t("toast.linkCopied"));
  else if (act === "calreset") resetCalendar();
  else if (act === "howto") showHowto();
  else if (act === "filter") setFilter(id);
  else if (act === "info") setInfoTab(id);
  else if (act === "year") { yearShift = 0; showYear(); }
  else if (act === "ynav") { yearShift += +id; showYear(); }
  else if (act === "yday") showYearDay(id);
  else if (act === "ydayok") closeYearDay();
  else if (act === "yadd") addOnDay(id, el.getAttribute("data-time"));
  else if (act === "account" || act === "signin") {
    // data-then="plus": nach dem Sichern bzw. Anmelden geht das Kauf-Fenster wieder auf
    var then = el.getAttribute("data-then") || (accFlow && el.closest("#sheet") ? accFlow.then : "");
    showAccount(act === "signin" ? "signin" : "");
    if (accFlow) accFlow.then = then;
  }
  else if (act === "giftRedeem") redeemGift(el);
  else if (act === "giftFirst") { giftPending = true; showPicker(); }
  else if (act === "giftHere") { if (items.length) showGift(); else showGiftWait(); }
  else if (act === "resend") sendCode(el, true);
  else if (act === "otherEmail") otherEmail();
  else if (act === "signout") signOutHere();
});
sheetBg.addEventListener("click", closeSheet);
document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeSheet(); });

/* ---------- Beispiel-Fristen zum Ausprobieren ---------- */
function seedDemo() {
  var t0 = today();
  function add(tid, v) {
    var tp = find(TEMPLATES, tid);
    if (tp.only && tp.only !== LANG) return;
    var it = build(tp, v, tp.lead);
    it.id = uid();
    items.push(it);
  }
  items = [];
  add("rechnung", { what: demoWord("bill"), date: toISO(addDays(t0, 2)) });
  add("personalausweis", { date: toISO(addDays(t0, 58)) });
  add("inspektion", { date: toISO(addDays(t0, -4)) });
  add("handy", { what: demoWord("phone"), start: toISO(addMonths(t0, -23)), term: "24" });
  add("kfzversicherung", {});
  add("zahnarzt", { date: toISO(addMonths(t0, -5)) });
  add("tuev", { month: toISO(addMonths(t0, 7)).slice(0, 7) });
  add("steuer", {});
  add("reisepass", { date: toISO(addMonths(t0, 26)) });
}

/* ---------- Sprache oben rechts: eigenes Aufklappmenü mit Scroll-Liste ---------- */
function setupLanguage() {
  var btn = document.getElementById("langBtn"), list = document.getElementById("langList");
  if (!btn || !list) return;
  btn.setAttribute("aria-label", t("lang"));
  document.getElementById("langCode").textContent = LANG.toUpperCase();
  list.innerHTML = Object.keys(LANGS).map(function (code) {
    // Nur das Kürzel (DE, EL, EN …); der Name steht im Tooltip und für Bildschirmleser
    return '<li role="option"' + (code === LANG ? ' aria-selected="true"' : "") + '><button type="button" data-lang="' + code + '" lang="' + code + '"' +
      ' title="' + esc(LANGS[code]) + '" aria-label="' + esc(LANGS[code]) + '">' + code.toUpperCase() + '</button></li>';
  }).join("");
  function open(yes) {
    list.hidden = !yes;
    btn.setAttribute("aria-expanded", yes ? "true" : "false");
    // aktuelle Sprache gleich sichtbar machen (ohne die Seite zu verschieben)
    var cur = yes && list.querySelector("[aria-selected] button");
    if (cur) list.scrollTop = Math.max(0, cur.offsetTop - list.clientHeight / 2 + cur.offsetHeight / 2);
  }
  btn.addEventListener("click", function () { open(list.hidden); });
  list.addEventListener("click", function (e) {
    var b = e.target.closest("[data-lang]");
    if (!b) return;
    if (b.getAttribute("data-lang") === LANG) open(false);
    else setLang(b.getAttribute("data-lang"));
  });
  document.addEventListener("click", function (e) { if (!list.hidden && !e.target.closest("#langDd")) open(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") open(false); });
  document.getElementById("fabText").textContent = t("add");
  // "← Startseite" oben in der Mitte - das Logo führt auch dorthin, aber das sieht man nicht.
  // In der Play-App beides nicht: Die Website nennt Preis und Stripe-Kauf (Zahlungsrichtlinie von Google Play).
  var brandLink = document.getElementById("brand"), homeLink = document.getElementById("homeLink");
  if (PLAY) {
    brandLink.removeAttribute("href");
    homeLink.style.display = "none"; // .homelink setzt display:flex, "hidden" allein reicht nicht
  } else {
    brandLink.href = homeLink.href = LANG === "de" ? "../" : "../en/";
  }
  document.getElementById("homeText").textContent = t("home");
  // Ratgeber und Rechtliches unten: Deutsch auf die deutschen Seiten, alle anderen Sprachen auf die englischen
  var links = document.getElementById("appLinks"), de = LANG === "de";
  if (links) links.innerHTML = [
    [de ? "../ratgeber/" : "../en/deadlines-germany/", "legal.guides"],
    [de ? "../impressum.html" : "../en/imprint.html", "legal.imprint"],
    [de ? "../datenschutz.html" : "../en/privacy.html", "legal.privacy"],
    [de ? "../agb.html" : "../en/terms.html", "legal.terms"]
  ].map(function (l) { return '<a href="' + l[0] + '">' + esc(t(l[1])) + '</a>'; }).join("") +
    // Facebook, Instagram, TikTok, YouTube und Pinterest (öffnen außerhalb der App)
    '<span class="social"><a href="https://www.facebook.com/heylivo" target="_blank" rel="noopener" aria-label="Facebook" title="Facebook"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg></a><a href="https://www.instagram.com/heylivo.app/" target="_blank" rel="noopener" aria-label="Instagram" title="Instagram"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.3" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.4" cy="6.6" r="1.2" fill="currentColor"/></svg></a>' +
    '<a href="https://www.tiktok.com/@heylivo" target="_blank" rel="noopener" aria-label="TikTok" title="TikTok"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.53.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/></svg></a><a href="https://www.youtube.com/@heylivoapp" target="_blank" rel="noopener" aria-label="YouTube" title="YouTube"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg></a><a href="https://www.pinterest.com/heylivo/" target="_blank" rel="noopener" aria-label="Pinterest" title="Pinterest"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.162-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.099.12.112.225.085.345-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.401.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.354-.629-2.758-1.379l-.749 2.848c-.269 1.045-1.004 2.352-1.498 3.146 1.123.345 2.306.535 3.55.535 6.607 0 11.985-5.365 11.985-11.987C23.97 5.39 18.592.026 11.985.026L12.017 0z"/></svg></a></span>';
}

/* ---------- Start ---------- */
async function start() {
  var list = document.getElementById("list");
  setupLanguage();
  loadTip();
  if (DEMO) {
    if (params.get("empty") !== "1") seedDemo(); // &empty=1: Demo wie beim ersten Besuch, ohne Beispiel-Fristen
  } else {
    list.innerHTML = '<p class="loading">' + t("loading") + '</p>';
    try {
      await signIn();
      await loadAll();
    } catch (e) {
      list.innerHTML = '<p class="offline">' + t("offline") + '</p>';
      return;
    }
    try { localStorage.removeItem("livo.items.v1"); } catch (e) {} // Fristen aus dem ersten Prototyp
  }
  render();
  // Erinnerungen im Hintergrund vorbereiten - die Liste wartet nie darauf
  if (!DEMO) initPush().then(render, render);
  if (!DEMO && params.get("plus") === "danke") afterPurchase();
  if (params.get("filter")) setFilter(params.get("filter")); // zum Testen: &filter=week | month | all
  var show = params.get("show") || "";
  giftCode = (params.get("gift") || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 30);
  if (giftCode) showGiftStart(); // Gratis-Aktion: ?gift=<Code> aus der DM, dem Facebook-Beitrag oder der Werbung
  else if (params.get("add")) showIncoming(readIncoming()); // geteilte Frist (WhatsApp, Viber …)
  else if (params.get("say")) understand(params.get("say"));
  else if (window.livoMenue && livoMenue.on() && (show === "add" || show === "year")) livoMenue.go(show === "add" ? "neu" : "cal");
  else if (show === "add") showPicker();
  else if (show === "voice") showVoice();
  else if (show.indexOf("form:") === 0) showNew(show.slice(5));
  else if (show === "item" && items.length) showItem(sortedItems()[0].id);
  else if (show === "account") showAccount();
  else if (show === "signin") showAccount("signin");
  else if (show === "howto") showHowto();
  else if (show === "year") showYear();
  else if (show === "plus") showPlus(); // "Jetzt starten" bei Livo Plus auf der Website
}
start();
