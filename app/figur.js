// heylivo: die Figur Livo in "Frag Livo" (29.12.2026, 30.12.2026 blaues Maskottchen mit H-Logo: C:/Projekte/frag-livo-werkzeug/maskot).
// livo-h.webp = ganze Figur, livo-h-kopf.webp = nur der Kopf (neben den Antworten); beide ohne Gesicht. Das Gesicht zeichnet diese Datei
// darüber, in den Maßen des großen Bildes (1100 x 1000): froh, hoert, denkt, spricht. Sichtbar ist froh; die Figur mit der Klasse
// "jetzt" (oben groß und neben der neuesten Antwort) zeigt, was Livo gerade macht: data-livo am Fenster, siehe livoMiene, style.css.
// livo.webp und livo-kopf.webp (alter Roboter) bleiben für Handys, die noch die alte figur.js gespeichert haben; neues Bild = neuer Name.
(function () {
  var DARK = "#1b1259";
  function auge(x, y) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="41" ry="43" fill="' + DARK + '"/><circle cx="' + (x + 11) + '" cy="' + (y - 19) + '" r="13" fill="#fff"/>'; }
  function augen(dx, dy) { return '<g class="auge"><ellipse cx="677" cy="433" rx="45" ry="45" fill="#fff"/>' + auge(430 + dx, 409 + dy + 31) + auge(668 + dx, 402 + dy + 31) + '</g>'; }
  var MUND = '<path d="M498 470q8-8 22-4q36 9 73-3q18-5 22 6c0 40-26 66-59 66c-32 0-58-26-58-65z" fill="' + DARK + '"/><path d="M516 514c10-22 71-24 85-2c-10 15-26 23-45 23c-17 0-31-8-40-21z" fill="#dd84e6"/>';
  var FACES =
    '<g class="f froh">' + augen(0, 0) + MUND + '</g>' +
    '<g class="f hoert">' + augen(0, 0) + '<path d="M516 482q40 36 80 0" fill="none" stroke="' + DARK + '" stroke-width="14" stroke-linecap="round"/></g>' +
    '<g class="f denkt">' + augen(6, -12) + '<g fill="' + DARK + '"><circle cx="514" cy="496" r="13"/><circle cx="556" cy="496" r="13"/><circle cx="598" cy="496" r="13"/></g></g>' +
    '<g class="f spricht">' + augen(0, 0) + '<g class="mund">' + MUND + '</g></g>';
  window.livoFigur = function (big, now) {
    return '<span class="livo-fig' + (big ? " ganz" : "") + (now ? " jetzt" : "") + '" aria-hidden="true"><img src="' + (big ? "livo-h" : "livo-h-kopf") + '.webp?v=1" alt="" draggable="false">' +
      '<svg viewBox="' + (big ? "0 0 1100 1000" : "220 71 680 680") + '">' + FACES + '</svg></span>';
  };
  // Was macht Livo gerade? Zuhören (app.js listening), Suchen (Frage wird gerechnet oder die Stimme lädt), Sprechen (greeting.js livoSpricht)
  window.livoMiene = function (box) {
    var id = setInterval(function () {
      if (box.hidden || !document.getElementById("chat")) { clearInterval(id); box.removeAttribute("data-livo"); return; }
      var s = window.livoSpricht ? livoSpricht() : "", st = document.getElementById("chatStatus");
      if (typeof listening !== "undefined" && listening) s = "hoert";
      else if (!s && st && st.textContent === "…") s = "denkt";
      if ((box.getAttribute("data-livo") || "") !== s) box.setAttribute("data-livo", s);
    }, 120);
  };
})();
