/* heylivo: anonymer Zähler der Startseite (DE und EN) für den Wochenbericht.
   Zählt nur "Startseite geöffnet" und die Klicks auf die Knöpfe zur App, als Tagessumme je Sprache
   (web_zaehlen in supabase/0028_web_zaehler.sql). Kein Cookie (credentials: "omit"), kein Speicher im Browser,
   keine Kennung, keine Herkunft. Besuche, nicht Personen: Wer morgen wiederkommt, zählt noch einmal.
   Nicht gezählt: Neuladen, Zurück, der Wechsel DE/EN, Programme (Bots) und alles außerhalb von heylivo.com. */
(function () {
  var URL_ = "https://fkhngrvqxlpqxpllrnoj.supabase.co/rest/v1/rpc/web_zaehlen?apikey=sb_publishable_Ya83flK2efxCxi1WecSCwA_wbC_njXD";
  var BOT = /bot|crawl|spider|slurp|headless|lighthouse|python|puppeteer|playwright|phantom|facebookexternalhit|preview|x11; linux/i;
  if (!/^(www\.)?heylivo\.com$/.test(location.hostname) || navigator.webdriver || BOT.test(navigator.userAgent)) return;
  var lang = document.documentElement.lang === "en" ? "en" : "de";

  function count(was) {
    // Formular-Daten statt JSON: keine Vorab-Anfrage nötig, so kommt der Klick auch beim Verlassen der Seite an
    try {
      fetch(URL_, { method: "POST", body: new URLSearchParams({ sprache: lang, was: was }), credentials: "omit", referrerPolicy: "no-referrer", keepalive: true })
        .then(function () {}, function () {});
    } catch (e) {}
  }

  function isVisit() {
    var nav = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
    if (nav && (nav.type === "reload" || nav.type === "back_forward")) return false;
    try {
      var from = new URL(document.referrer);
      if (from.hostname === location.hostname && /^\/(en\/)?(index\.html)?$/.test(from.pathname)) return false;
    } catch (e) {} // ohne verweisende Seite
    return true;
  }
  // Erst zählen, wenn die Seite wirklich zu sehen ist (nicht beim Vorladen im Hintergrund)
  function visit() {
    if (document.visibilityState !== "visible") return;
    document.removeEventListener("visibilitychange", visit);
    count("besuch");
  }
  if (isVisit()) { document.addEventListener("visibilitychange", visit); visit(); }

  function onClick(e) {
    if (e.type === "auxclick" && e.button !== 1) return; // mittlere Maustaste = neuer Tab
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    var u = new URL(a.href, location.href);
    if (u.origin !== location.origin || u.pathname !== "/app/") return;
    count(u.searchParams.get("demo") ? "demo" : u.searchParams.get("knopf") ? "testen" : "oeffnen");
  }
  document.addEventListener("click", onClick);
  document.addEventListener("auxclick", onClick);
})();
