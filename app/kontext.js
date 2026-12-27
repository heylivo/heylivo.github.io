// heylivo: Vorwissen und Gesprächsthema für "Frag Livo" (seit 27.12.2026). Alles bleibt auf dem Gerät, nichts wird gesendet.
//   Bayes:   P(Antwort | Frage, Vorwissen) ~ P(Antwort | Frage) * Vorwissen(Antwort) - Vorwissen = worüber auf diesem Gerät oft gefragt wird
//   Kontext: C = L * C + (1 - L) * neu - das Thema der letzten Antworten zählt mit und verblasst mit jeder Frage und mit der Zeit
//   Mehrere Themen: "Und meine Katze?" passt nicht zur letzten Frage (Kartoffeln)? Dann zur Frage davor (Hund und Schokolade).
// Wirkt nur in likely (katalog.js), also erst, wenn die Regeln nichts finden, und verschiebt nur zwischen Antworten, die ohnehin passen.
// Gemessen an 3.581 versteckten Fragen (frag-livo-werkzeug/neu24/pag/bayes.mjs): bleibt das Gespräch beim Thema, 62 mehr richtig und
// 11 mehr falsch; springt es, ändert sich fast nichts. Gespeichert werden nur Zählungen je Themengruppe ("kochen": 12), keine Fragen.
// In index.html VOR katalog.js laden.
(function (root) {
  var KEY = "livo.themen", L = 0.5, HALF = 10 * 60000, KEEP = 30 * 60000, CTX = 1.5, OFTEN = 0.5, MAX = 1.3;
  var C = {}, at = 0, stack = [], own = null;
  function demo() { return typeof DEMO !== "undefined" && DEMO; }
  function counts() {
    if (!own) { try { own = demo() ? {} : JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) {} if (!own || typeof own !== "object") own = {}; }
    return own;
  }
  function fade() { return at ? Math.pow(0.5, (Date.now() - at) / HALF) : 0; }
  root.livoKontext = {
    // Eine Antwort aus dem Katalog wurde gegeben: Nummer, Gruppe, Sprache
    note: function (i, g, l) {
      if (!i || !g || g === "heylivo") return;
      var f = fade(), n = counts(), sum = 0;
      Object.keys(C).forEach(function (k) { C[k] *= f * L; if (C[k] < 0.02) delete C[k]; });
      C[g] = (C[g] || 0) + (1 - L); at = Date.now();
      stack = stack.filter(function (x) { return x.i !== i && Date.now() - x.at < KEEP; }).concat({ i: i, l: l, at: at }).slice(-5);
      n[g] = (n[g] || 0) + 1;
      Object.keys(n).forEach(function (k) { sum += n[k]; });
      if (sum > 200) Object.keys(n).forEach(function (k) { n[k] = Math.round(n[k] / 2); }); // Altes zählt mit der Zeit weniger
      if (!demo()) try { localStorage.setItem(KEY, JSON.stringify(n)); } catch (e) {}
    },
    // Faktor für eine Gruppe, mindestens 1. "Oft gefragt" zählt erst ab zehn Antworten
    prior: function (g) {
      var n = counts(), sum = 0, x = CTX * (C[g] || 0) * fade();
      Object.keys(n).forEach(function (k) { sum += n[k]; });
      if (sum >= 10) x += OFTEN * (n[g] || 0) / sum;
      return Math.exp(Math.min(MAX, x));
    },
    // Themen vor dem letzten, das neueste zuerst
    older: function (l) { return stack.slice(0, -1).filter(function (x) { return x.l === l && Date.now() - x.at < KEEP; }).reverse().map(function (x) { return x.i; }); },
    clear: function () { C = {}; at = 0; stack = []; }
  };
})(typeof window !== "undefined" ? window : globalThis);
