// heylivo: Titel, die nicht im Wörterbuch stehen (WORDS in templates.js), über DeepL übersetzen.
// localWord() fragt hier nur nach, wenn die Frist in einer anderen Sprache angelegt wurde als die App
// gerade zeigt - wer die Sprache nie wechselt, schickt nie etwas an DeepL.
// Ablauf: unbekannter Text -> sofort unverändert anzeigen, im Hintergrund gesammelt an die
// Supabase-Funktion "translate" (supabase/functions/translate) -> Ergebnis im Browser speichern -> neu zeichnen.
// Jeder Text wird pro Sprache nur einmal geholt. Ist DeepL nicht erreichbar, bleibt es beim Wörterbuch,
// und in dieser Sitzung wird nicht erneut gefragt.
// Muss NACH templates.js und VOR app.js geladen werden; nutzt sb, DEMO und render aus app.js erst beim Aufruf.

var TR_KEY = "livo.tr1", TR_MAX = 400, TR_BATCH = 25;
var trCache = (function () {
  try { var c = JSON.parse(localStorage.getItem(TR_KEY) || "{}"); return c && typeof c === "object" ? c : {}; } catch (e) { return {}; }
})();
var trWanted = {}, trAsked = {}, trTimer = null, trBusy = false, trWaiters = [];

// Wartet, bis keine Übersetzung mehr unterwegs ist (höchstens maxMs) - die Ansage (greeting.js) soll beim ersten
// Öffnen schon "Μαθήματα κολύμβησης" sagen und nicht das noch unübersetzte "Schwimmkurs".
function trIdleNow() { return !trBusy && !trTimer && !Object.keys(trWanted).length; }
function trIdle(maxMs) {
  if (trIdleNow()) return Promise.resolve();
  return new Promise(function (res) {
    var done = false;
    function fin() { if (!done) { done = true; res(); } }
    trWaiters.push(fin);
    setTimeout(fin, maxMs || 2000);
  });
}
function trWake() {
  if (!trIdleNow()) return;
  var w = trWaiters; trWaiters = [];
  w.forEach(function (f) { f(); });
}

// Übersetzung aus dem Speicher - oder den Text unverändert zurückgeben und im Hintergrund holen
function autoTranslate(s) {
  var c = trCache[LANG];
  if (c && Object.prototype.hasOwnProperty.call(c, s)) return c[s];
  if (typeof sb === "undefined" || !sb || (typeof DEMO !== "undefined" && DEMO)) return s;
  if (s.length > 200 || !/\p{L}{2}/u.test(s)) return s; // Zahlen, Kürzel aus einem Buchstaben: nichts zu übersetzen
  var k = LANG + "\u0001" + s;
  if (!trAsked[k]) {
    trAsked[k] = 1;
    trWanted[s] = LANG;
    if (!trTimer && !trBusy) trTimer = setTimeout(trFlush, 300);
  }
  return s;
}

async function trFlush() {
  trTimer = null;
  var lang = LANG, texts = Object.keys(trWanted).filter(function (s) { return trWanted[s] === lang; }).slice(0, TR_BATCH);
  Object.keys(trWanted).forEach(function (s) { if (trWanted[s] !== lang || texts.indexOf(s) > -1) delete trWanted[s]; });
  if (!texts.length) return trWake();
  trBusy = true;
  try {
    var r = await sb.functions.invoke("translate", { body: { texts: texts, target: lang } });
    var out = r && r.data && r.data.translations;
    if (r.error || !Array.isArray(out)) throw r.error || new Error("translate");
    var c = trCache[lang] = trCache[lang] || {}, changed = false;
    texts.forEach(function (s, i) {
      var x = typeof out[i] === "string" ? out[i].trim() : "";
      if (!x) return;
      c[s] = x;
      if (x !== s) changed = true;
    });
    trSave();
    if (changed && lang === LANG && typeof render === "function") render();
  } catch (e) {
    // nicht erreichbar oder Grenze erreicht: Wörterbuch genügt, beim nächsten Öffnen der App neu versuchen
  }
  trBusy = false;
  if (Object.keys(trWanted).length) trTimer = setTimeout(trFlush, 300);
  else trWake();
}

function trSave() {
  for (var L in trCache) {
    var keys = Object.keys(trCache[L]);
    for (var i = 0; i < keys.length - TR_MAX; i++) delete trCache[L][keys[i]]; // älteste zuerst raus
  }
  try { localStorage.setItem(TR_KEY, JSON.stringify(trCache)); } catch (e) {}
}
