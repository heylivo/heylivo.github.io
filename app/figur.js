// heylivo: die Figur Livo in "Frag Livo" (29.12.2026, Bild vom Nutzer, auf dem Pulli das heylivo-Logo).
// livo.webp = ganze Figur, livo-kopf.webp = nur der Kopf (neben den Antworten); beide ohne Gesicht. Das Gesicht zeichnet diese Datei
// darüber, in den Maßen des großen Bildes (1254 x 1254): froh, hoert, denkt, spricht. Sichtbar ist froh; die Figur mit der Klasse
// "jetzt" (oben groß und neben der neuesten Antwort) zeigt, was Livo gerade macht: data-livo am Fenster, siehe livoMiene, style.css.
(function () {
  var EYE = 'fill="#3df0fb"', MOUTH = 'fill="#f2a2fb"';
  function offen(x1, y1, x2, y2) { return '<g class="auge"><ellipse cx="' + x1 + '" cy="' + y1 + '" rx="30" ry="42" ' + EYE + '/><ellipse cx="' + x2 + '" cy="' + y2 + '" rx="30" ry="42" ' + EYE + '/></g>'; }
  var FACES =
    '<g class="f froh"><g fill="none" stroke="#3df0fb" stroke-width="34" stroke-linecap="round"><path d="M444 482C462 412 544 410 567 463"/><path d="M704 450C722 386 800 384 822 441"/></g>' +
    '<path d="M592 508l112-10q14 0 14 12c-6 52-34 80-66 81-36 0-66-24-74-68q-1-14 14-15z" ' + MOUTH + '/></g>' +
    '<g class="f hoert">' + offen(508, 446, 768, 424) + '<path d="M606 532q46 34 88-8" fill="none" stroke="#f2a2fb" stroke-width="24" stroke-linecap="round"/></g>' +
    '<g class="f denkt">' + offen(530, 424, 790, 402) + '<g ' + MOUTH + '><circle cx="598" cy="548" r="17"/><circle cx="652" cy="543" r="17"/><circle cx="706" cy="538" r="17"/></g></g>' +
    '<g class="f spricht">' + offen(508, 440, 768, 418) + '<ellipse class="mund" cx="652" cy="544" rx="46" ry="36" ' + MOUTH + '/></g>';
  // Logo auf dem Pulli: dieselbe Sprechblase wie livoLogo (app.js)
  function shirt() { return typeof livoLogo === "function" ? '<g transform="rotate(4 668 868)">' + livoLogo().replace("<svg ", '<svg x="585" y="796" width="165" height="144" ') + '</g>' : ""; }
  window.livoFigur = function (big, now) {
    return '<span class="livo-fig' + (big ? " ganz" : "") + (now ? " jetzt" : "") + '" aria-hidden="true"><img src="' + (big ? "livo" : "livo-kopf") + '.webp?v=2" alt="" draggable="false">' +
      '<svg viewBox="' + (big ? "0 0 1254 1254" : "170 15 835 730") + '">' + FACES + (big ? shirt() : "") + '</svg></span>';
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
