// heylivo: anonymer Tageszähler für "Frag Livo" (seit 27.12.2026): Wie viele Fragen beantwortet Livo?
//   ja = beantwortet, unsicher = "Meinst du: …?", nein = nicht gewusst, runter = Daumen runter, bestaetigt = "Ja" auf "Meinst du …?"
// Gezählt wird mit livo_zaehlen() (supabase/0026_livo_zaehler.sql): eine Zeile je Tag und Sprache, ohne Fragetext und ohne Konto.
// Gespräch ("Hallo", "Danke", "Nochmal") zählt nicht, die Demo auch nicht. Fehlt die Funktion in Supabase, passiert nichts.
// Aufruf am Ende von livoAnswer (greeting.js) und nach einer Rückmeldung (lernen.js). In index.html NACH wissen.js laden.
(function (root) {
  var open = null, timer = null, last = "";
  function lang() { return typeof LANG === "string" ? LANG : "de"; }
  function send(was, l) {
    try { var db = root.livoWissen && livoWissen.db && livoWissen.db(); if (db) db.rpc("livo_zaehlen", { sprache: l || lang(), was: was }).then(function () {}, function () {}); } catch (e) {}
  }
  function kindOf(o) {
    if (o.guess || (root.livoLast === o.a && root.livoGuess)) return "unsicher";
    return /^help:(miss|no|none)$/.test(o.a.kind) || (o.none && String(o.a.t).indexOf(o.none) === 0) || /…$/.test(o.a.t) ? "nein" : "ja";
  }
  function done() { var o = open; clearInterval(timer); open = null; if (o) root.livoZaehler.send(last = kindOf(o), o.l); }
  root.livoZaehler = {
    send: send,
    // kind = woher die Antwort kommt, none = "Dazu habe ich keine Frist gefunden." in der Sprache der App
    frage: function (kind, none) {
      var a = root.livoLast;
      if (!a || !a.t || /^(talk|act|keep|help:(thanks|hello|hi|bye))$/.test(kind)) return;
      if (last === "unsicher" && String(a.q).trim().split(/\s+/).length < 2) { last = ""; return; } // "Ja" auf "Meinst du …?" zählt als bestaetigt (lernen.js), nicht als neue Frage
      if (open) done(); // die Frage davor war noch unterwegs
      open = { a: a, guess: !!root.livoGuess, none: none, l: lang(), n: 0 };
      if (!/…$/.test(a.t)) return done();
      timer = setInterval(function () { if (open && (!/…$/.test(open.a.t) || ++open.n > 25)) done(); }, 1000); // Wetter, Orte: kommt gleich nach
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
