// heylivo: die Figur Livo in "Frag Livo" (29.12.2026, Foto vom Nutzer, ausgeschnitten: C:/Projekte/frag-livo-werkzeug/neufigur).
// livo.webp = ganze Figur, livo-kopf.webp = nur der Kopf (neben den Antworten); beide ohne Gesicht. Das Gesicht zeichnet diese Datei
// darüber, in den Maßen des großen Bildes (1254 x 1254): froh, hoert, denkt, spricht. Sichtbar ist froh; die Figur mit der Klasse
// "jetzt" (oben groß und neben der neuesten Antwort) zeigt, was Livo gerade macht: data-livo am Fenster, siehe livoMiene, style.css.
(function () {
  var EYE = 'fill="#04f6fa"', MOUTH = 'fill="#ff64c3"';
  function offen(x1, y1, x2, y2) { return '<g class="auge"><ellipse cx="' + x1 + '" cy="' + y1 + '" rx="30" ry="42" ' + EYE + '/><ellipse cx="' + x2 + '" cy="' + y2 + '" rx="30" ry="42" ' + EYE + '/></g>'; }
  var FACES =
    '<g class="f froh"><ellipse cx="516" cy="451" rx="36" ry="51" transform="rotate(-6 516 451)" ' + EYE + '/><ellipse cx="763" cy="419" rx="25" ry="48" transform="rotate(-6 763 419)" ' + EYE + '/>' +
    '<path d="M617 547q42 -16 84 -14q6 0 5 7c-6 24 -24 34 -46 35c-24 1 -44 -8 -48 -22q-1 -5 5 -6z" ' + MOUTH + '/></g>' +
    '<g class="f hoert">' + offen(508, 446, 768, 424) + '<path d="M606 532q46 34 88-8" fill="none" stroke="#ff64c3" stroke-width="24" stroke-linecap="round"/></g>' +
    '<g class="f denkt">' + offen(530, 424, 790, 402) + '<g ' + MOUTH + '><circle cx="598" cy="548" r="17"/><circle cx="652" cy="543" r="17"/><circle cx="706" cy="538" r="17"/></g></g>' +
    '<g class="f spricht">' + offen(508, 440, 768, 418) + '<ellipse class="mund" cx="652" cy="544" rx="46" ry="36" ' + MOUTH + '/></g>';
  window.livoFigur = function (big, now) {
    return '<span class="livo-fig' + (big ? " ganz" : "") + (now ? " jetzt" : "") + '" aria-hidden="true"><img src="' + (big ? "livo" : "livo-kopf") + '.webp?v=3" alt="" draggable="false">' +
      '<svg viewBox="' + (big ? "0 0 1254 1254" : "176 30 835 730") + '">' + '<g transform="translate(66 0)">' + FACES + '</g></svg></span>';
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
