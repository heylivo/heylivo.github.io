// heylivo: "Frag Livo" versteht nach Klang (seit 26.12.2026): "Commant enlever …", "Was hilft gegen eine Afthe?", "Why do I need slepe?"
// Rechnet nur auf dem Gerät mit den Fragen aus dem Fragenkatalog (katalog.js). Jedes Wort bekommt einen Schlüssel, der nur vom Klang
// abhängt (v = f, ie = i, doppelte Buchstaben = einer, stumme Buchstaben weg …).
//   phrase(text)  klingt der ganze Satz genau wie eine Frage im Katalog? -> diese Frage. Leerzeichen zählen nicht ("Reise pass")
//   words(text)   sonst nur die Wörter, die es im Katalog nicht gibt: das Wort, das genauso klingt -> der berichtigte Satz
// Gibt es zwei Möglichkeiten, wird nicht geraten. RULES = [Muster, Ersatz] der Reihe nach, auf ein kleingeschriebenes Wort mit Akzenten;
// danach fallen übrige Akzente weg und doppelte Zeichen zusammen. Großbuchstaben im Ersatz = eigener Laut. In index.html NACH katalog.js laden.
(function () {
  var RULES = {
    de: [[/ß/g, "s"], [/äu/g, "eu"], [/ä/g, "e"], [/ph/g, "f"], [/v/g, "f"], [/th/g, "t"], [/dt/g, "t"], [/chs|cks|ks/g, "x"], [/ck/g, "k"], [/sch/g, "S"], [/tz|ts/g, "z"], [/c(?=[eiy])/g, "z"], [/ch/g, "X"], [/c/g, "k"], [/qu/g, "kw"], [/ai|ay|ey/g, "ei"], [/ie/g, "i"], [/([aeiouöü])h/g, "$1"], [/y/g, "ü"], [/ü/g, "Y"], [/ö/g, "O"], [/d$/, "t"], [/b$/, "p"], [/g$/, "k"]],
    en: [[/^kn/, "n"], [/^wr/, "r"], [/^wh/, "w"], [/ph/g, "f"], [/tion|sion|shun/g, "Sn"], [/eigh/g, "ai"], [/igh/g, "Y"], [/i([^aeiouy])e$/, "Y$1"], [/gh/g, ""], [/tch|ch/g, "C"], [/sh/g, "S"], [/ck/g, "k"], [/c(?=[eiy])/g, "s"], [/c/g, "k"], [/qu/g, "kw"], [/x/g, "ks"], [/dge?/g, "d"], [/z/g, "s"], [/[ae]([iy])/g, "A"], [/ee|ea|ie/g, "i"], [/oo|ou|ow|ew/g, "U"], [/[aeiou]r/g, "R"], [/(?:le|el|al)$/, "L"], [/y$/, "i"], [/y/g, "i"], [/e(?=s?$)/, ""]],
    el: [[/ού|ου/g, "U"], [/αύ|αυ/g, "αV"], [/εύ|ευ/g, "εV"], [/αί|αι/g, "ε"], [/εί|ει|οί|οι|υι/g, "ι"], [/[ηήυύϋΰϊΐ]/g, "ι"], [/[ωώ]/g, "ο"], [/ξ/g, "κσ"], [/ψ/g, "πσ"], [/γγ/g, "γκ"], [/ς/g, "σ"]],
    es: [[/ch/g, "C"], [/h/g, ""], [/v/g, "b"], [/ll/g, "y"], [/qu/g, "k"], [/gu(?=[ei])/g, "G"], [/g(?=[eiéí])/g, "j"], [/c(?=[eiéí])/g, "s"], [/c/g, "k"], [/z/g, "s"], [/x/g, "s"], [/ñ/g, "N"]],
    fr: [[/^h/, ""], [/eaux?|aux?|ô/g, "o"], [/ph/g, "f"], [/ch/g, "S"], [/h/g, ""], [/œu|oeu|eu/g, "E"], [/o[uùû]/g, "U"], [/oi/g, "wa"], [/qu/g, "k"], [/gn/g, "N"], [/(?:ain|ein|in|im|un)(?![aeiouyéèên])/g, "I"], [/(?:en|em|an|am)(?![aeiouyéèênm])/g, "A"], [/(?:on|om)(?![aeiouyéèênm])/g, "O"], [/ç/g, "s"], [/c(?=[eiyéèê])/g, "s"], [/c/g, "k"], [/g(?=[eiyéèê])/g, "j"], [/ez$|er$|ée?s?$|et$/, "e"], [/ai|ei|[éèêë]/g, "e"], [/y/g, "i"], [/([aeiouEUAO])s(?=[aeiouEUAO])/g, "$1z"], [/(.)e?[stxdpz]*$/, "$1"], [/(.)e$/, "$1"]],
    it: [[/ch/g, "k"], [/gh/g, "G"], [/h/g, ""], [/q/g, "k"], [/gli/g, "li"], [/gn/g, "N"], [/c+(?=[ei])/g, "C"], [/g+(?=[ei])/g, "J"], [/c/g, "k"], [/G/g, "g"]],
    nl: [[/ij|ei|y/g, "Y"], [/ou|au/g, "W"], [/ch/g, "g"], [/v/g, "f"], [/z/g, "s"], [/ie/g, "i"], [/ph/g, "f"], [/th/g, "t"], [/ck/g, "k"], [/c(?=[ei])/g, "s"], [/c/g, "k"], [/x/g, "ks"], [/d/g, "t"], [/b$/, "p"]],
    pl: [[/ó/g, "u"], [/rz/g, "ż"], [/ch/g, "h"], [/ą/g, "on"], [/ę/g, "en"], [/ł/g, "l"], [/om(?=[bp])/g, "on"], [/em(?=[bp])/g, "en"], [/w/g, "f"], [/dz$/, "c"], [/[zż]$/, "s"], [/d$/, "t"], [/b$/, "p"], [/g$/, "k"]],
    pt: [[/ss|ç/g, "S"], [/ch/g, "x"], [/lh/g, "L"], [/nh/g, "N"], [/h/g, ""], [/ão|am$/g, "A"], [/qu(?=[eiéí])/g, "k"], [/gu(?=[eiéí])/g, "G"], [/g(?=[eiéí])/g, "j"], [/c(?=[eiéí])/g, "S"], [/[cq]/g, "k"], [/[zsS]/g, "s"], [/ou/g, "o"], [/o/g, "u"], [/ó|ô/g, "u"], [/e$/, "i"]],
    tr: [[/ğ/g, ""], [/iy(?=[^aeiouıöü]|$)/g, "i"], [/d/g, "t"], [/b/g, "p"], [/[âî]/g, function (m) { return m === "â" ? "a" : "i"; }], [/ı/g, "i"], [/v/g, "w"]]
  };
  var data = {}; // je Sprache: { n, by: Schlüssel des Satzes -> Frage (false = zwei Möglichkeiten), word: Schlüssel -> { Wort: Anzahl }, has: Wort -> 1, keys: Wort -> Schlüssel }
  function K() { return window.livoKatalog; }
  function split(t) { return String(t || "").normalize("NFC").toLocaleLowerCase(LANG).replace(/[’`´]/g, "'").split(/[^\p{L}\p{M}\d]+/u).filter(Boolean); }
  function key(w, l) {
    if (/\d/.test(w)) return w;
    var r = w; RULES[l].forEach(function (x) { r = r.replace(x[0], x[1]); });
    return r.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/(.)\1+/g, "$1") || w;
  }
  // Schlüssel aller Fragen: in kleinen Stücken nach dem Laden (prepare), damit das Handy nicht hängt; wer vorher fragt, wartet kurz
  function start(l) {
    var rows = K() && K().rows ? K().rows() : null;
    if (!RULES[l] || !rows || !rows.length) return null;
    var d = data[l];
    return d && d.rows.length === rows.length ? d : (data[l] = { rows: rows, at: 0, by: new Map(), word: new Map(), has: new Map() });
  }
  function some(d, l, ms) {
    var t0 = Date.now();
    while (d.at < d.rows.length && (!ms || Date.now() - t0 < ms)) {
      var r = d.rows[d.at++];
      r.f.forEach(function (f) {
        var ws = split(f), s = "";
        ws.forEach(function (w) {
          var h = d.has.get(w);
          if (!h) { h = { k: key(w, l), n: 0 }; d.has.set(w, h); if (!d.word.has(h.k)) d.word.set(h.k, []); d.word.get(h.k).push(w); }
          h.n++; s += h.k;
        });
        if (ws.length < 3) return;
        var old = d.by.get(s);
        if (old === undefined) d.by.set(s, { f: f, r: r }); else if (old && old.r !== r) d.by.set(s, false);
      });
    }
    return d.at >= d.rows.length;
  }
  function ready() { var l = LANG, d = start(l); if (d && d.at < d.rows.length) some(d, l, 0); return d; }
  window.livoKlang = {
    prepare: function () { var l = LANG, d = start(l); if (d) (function go() { if (!some(d, l, 8)) setTimeout(go, 30); })(); },
    phrase: function (text) {
      var ws = split(text), d = ws.length > 2 && ready(), x;
      if (!d) return "";
      x = d.by.get(ws.map(function (w) { return key(w, LANG); }).join(""));
      return x ? x.f : "";
    },
    words: function (text) {
      var d = ready(), l = LANG, changed = false;
      if (!d) return "";
      var out = String(text).normalize("NFC").replace(/[\p{L}\p{M}]+/gu, function (o) {
        var w = o.toLocaleLowerCase(l);
        if (w.length < 4 || d.has.has(w) || K().known(K().plain(w))) return o;
        var c = (d.word.get(key(w, l)) || []).filter(function (x) { return x.length > 2; }).map(function (x) { return { w: x, k: K().far(K().plain(x), K().plain(w)), n: d.has.get(x).n }; }).sort(function (a, b) { return a.k - b.k || b.n - a.n; });
        if (!c.length || (c[1] && c[1].k === c[0].k && c[0].n < 3 * c[1].n)) return o;
        changed = true;
        return c[0].w;
      });
      return changed ? out : "";
    },
    key: key
  };
})();
