// heylivo: "Frag Livo" lernt aus Rückmeldungen (seit 26.12.2026).
//   Daumen runter unter einer Wissensantwort oder "Das war falsch": Livo gibt diese Antwort auf diese Frage nicht mehr (auf diesem Gerät).
//   "Meinst du: …?" - "Ja": Beim nächsten Mal antwortet Livo gleich.
// Dazu geht die Rückmeldung ohne Konto-Bezug an livo_fragen, gekürzt wie jede gemeldete Frage (wissen.js): "[-k39] frage" oder
// "[+k39] frage" (k = Nummer im Fragenkatalog, w = Nummer in livo_wissen). Persönliche Fragen bleiben auf dem Gerät.
// Der nächtliche Ablauf (automation/wissen/livo_wissen.mjs) wertet sie aus und löscht sie. In index.html NACH wissen.js laden.
(function (root) {
  var KEY = "livo.lern", MAX = 200, now = "", timer = {}, d = null;
  var TXT = { // [Knopf, Dank]
    de: ["Antwort passt nicht", "Danke! Diese Antwort gebe ich dir hier nicht mehr."],
    en: ["Answer doesn't fit", "Thanks! I won't give you this answer here again."],
    el: ["Η απάντηση δεν ταιριάζει", "Ευχαριστώ! Δεν θα σου ξαναδώσω αυτή την απάντηση εδώ."],
    es: ["La respuesta no encaja", "¡Gracias! No volveré a darte esta respuesta aquí."],
    fr: ["La réponse ne convient pas", "Merci ! Je ne vous donnerai plus cette réponse ici."],
    it: ["La risposta non va bene", "Grazie! Qui non ti darò più questa risposta."],
    nl: ["Antwoord past niet", "Bedankt! Dit antwoord geef ik je hier niet meer."],
    pl: ["Odpowiedź nie pasuje", "Dziękuję! Nie podam ci tu więcej tej odpowiedzi."],
    pt: ["A resposta não serve", "Obrigado! Não volto a dar-lhe esta resposta aqui."],
    tr: ["Cevap uymuyor", "Teşekkürler! Burada bu cevabı bir daha vermeyeceğim."]
  };
  function lang() { return typeof LANG !== "undefined" ? LANG : "de"; }
  function key(q) { return root.livoWissen ? livoWissen.simple(q).replace(/[?;.!¿¡]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 200) : ""; }
  function all() {
    if (!d) { try { d = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {} if (!d || !d.no || !d.yes) d = { no: {}, yes: {} }; }
    return d;
  }
  function save() {
    ["no", "yes"].forEach(function (n) { var k = Object.keys(d[n]); k.slice(0, Math.max(0, k.length - MAX)).forEach(function (x) { delete d[n][x]; }); }); // die ältesten weg
    try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {}
  }
  function id(e) { return e.l + ":" + e.k + e.i; }
  // Erst nach ein paar Sekunden senden - wer gleich noch einmal tippt, nimmt es zurück
  function send(sign, q, e) {
    var k = key(q) + id(e);
    clearTimeout(timer[k]);
    timer[k] = setTimeout(function () { try { livoWissen.report("[" + sign + e.k + e.i + "] ", q, e.l); if (root.livoZaehler) livoZaehler.send(sign === "-" ? "runter" : "bestaetigt", e.l); } catch (x) {} }, 5000);
  }
  root.livoLern = {
    ask: function (q) { now = key(q); }, // die Frage, um die es gerade geht (greeting.js)
    // Diese Antwort hat der Nutzer zu dieser Frage abgelehnt
    blocked: function (k, i) { var n = now && all().no[now]; return !!n && n.indexOf(lang() + ":" + k + i) >= 0; },
    // Nummer im Katalog, die der Nutzer zu dieser Frage bestätigt hat, sonst 0
    learned: function (q) { var y = key(q) === now && now ? all().yes[now] : "", m = /^(..):k(\d+)$/.exec(y || ""); return m && m[1] === lang() ? +m[2] : 0; },
    no: function (q, e) {
      var k = key(q), a = all();
      if (!k || !e) return;
      if (a.yes[k] === id(e)) delete a.yes[k];
      a.no[k] = (a.no[k] || []).filter(function (x) { return x !== id(e); }).concat(id(e)).slice(-5);
      save(); send("-", q, e);
    },
    undo: function (q, e) {
      var k = key(q), a = all();
      clearTimeout(timer[k + id(e)]);
      a.no[k] = (a.no[k] || []).filter(function (x) { return x !== id(e); });
      if (!a.no[k].length) delete a.no[k];
      save();
    },
    yes: function (q, e) {
      var k = key(q), a = all();
      if (!k || !e || e.k !== "k" || k === key(e.q)) return;
      a.yes[k] = id(e); save(); send("+", q, e);
    },
    // "Das war falsch" (talk.js): gilt für die letzte Antwort
    wrong: function () { var l = root.livoLast; if (l && l.entry && Date.now() - l.at < 600000) root.livoLern.no(l.q, l.entry); },
    text: function () { return TXT[lang()] || TXT.en; }
  };

  // Kleiner Daumen runter in der Blase einer Wissensantwort (app.js; greeting.js bei späten Antworten)
  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 14V2"/><path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z"/></svg>';
  root.livoThumb = function (box) {
    var l = root.livoLast, e = l && l.entry, old = box && box.querySelector(".ask-no");
    if (!box || old || !e || !/^(katalog|wissen|about)$/.test(l.kind) || !document.getElementById("chat") || /…$/.test(l.t)) return;
    var X = TXT[e.l] || TXT.en, w = document.createElement("span"), b = document.createElement("button"), s = document.createElement("span"), q = l.q, on = false;
    w.className = "ask-no"; b.type = "button"; b.innerHTML = ICON; b.title = X[0];
    b.setAttribute("aria-label", X[0]); b.setAttribute("aria-pressed", "false"); s.setAttribute("role", "status");
    b.addEventListener("click", function () {
      on = !on;
      b.setAttribute("aria-pressed", String(on)); s.textContent = on ? X[1] : "";
      root.livoLern[on ? "no" : "undo"](q, e);
      if (on && typeof chatScroll === "function" && box.id === "heard") chatScroll();
    });
    w.appendChild(s); w.appendChild(b); box.appendChild(w);
  };
})(typeof window !== "undefined" ? window : globalThis);
