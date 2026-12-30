// Frag Livo: ausgesprochene Zahlen in Ziffern (seit 30.12.2026), für rechnen.js: "zehn Prozent von achtzig" -> "10 Prozent von 80",
// "a hundred divided by four" -> "100 divided by 4". Je Sprache werden die Wörter für 13 bis 999, glatte Hunderter bis 9.900 und
// glatte Tausender bis 100.000 einmal gebildet und dann das längste passende Stück im Satz ersetzt. Kleine Zahlen (2 bis 12) kennt rechnen.js
// selbst; sie werden hier nur ersetzt, wenn im Satz noch eine zweite Zahl steht. Test: automation/fragen/zahlwort.test.mjs
(function (root) {
  "use strict";
  function sp(s) { return s.split(" "); }
  function norm(w) { return w.toLowerCase().replace(/ß/g, "ss").replace(/ł/g, "l").replace(/ı/g, "i").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ς/g, "σ"); }
  // Jede Funktion gibt für n (1 bis 99) alle Schreibweisen zurück, h für die Hunderter (1 bis 9), t für "tausend"
  function comb(a, b, mid) { var r = []; a.forEach(function (x) { b.forEach(function (y) { mid.forEach(function (m) { r.push(x + m + y); }); }); }); return r; }
  function alts(list) { return sp(list).map(function (x) { return x.replace(/_/g, " ").split("|"); }); }
  function plain(low, tens, mid, one) { // low = 1 bis 19, tens = 20 bis 90, mid = zwischen Zehner und Einer
    var A = alts(low), T = alts(tens);
    return function (n) {
      if (n < 20) return A[n - 1];
      var t = T[Math.floor(n / 10) - 2], o = n % 10;
      return o ? comb(t, (one && o === 1 ? one : A[o - 1]), mid) : t;
    };
  }
  var L = {
    de: (function () {
      var A = alts("ein|eins zwei drei vier funf sechs sieben acht neun zehn elf zwolf dreizehn vierzehn funfzehn sechzehn siebzehn achtzehn neunzehn"), T = alts("zwanzig dreissig vierzig funfzig sechzig siebzig achtzig neunzig");
      return { n: function (n) { return n < 20 ? A[n - 1] : n % 10 ? comb([A[n % 10 - 1][0]], T[Math.floor(n / 10) - 2], ["und"]) : T[Math.floor(n / 10) - 2]; },
        h: function (h) { return h === 1 ? ["hundert", "einhundert"] : [A[h - 1][0] + "hundert"]; }, hm: ["", "und"], t: function (w) { return [w + "tausend"]; } };
    })(),
    nl: (function () {
      var A = alts("een twee drie vier vijf zes zeven acht negen tien elf twaalf dertien veertien vijftien zestien zeventien achttien negentien"), T = alts("twintig dertig veertig vijftig zestig zeventig tachtig negentig");
      return { n: function (n) { return n < 20 ? A[n - 1] : n % 10 ? comb(A[n % 10 - 1], T[Math.floor(n / 10) - 2], ["en"]) : T[Math.floor(n / 10) - 2]; },
        h: function (h) { return h === 1 ? ["honderd"] : [A[h - 1][0] + "honderd"]; }, hm: ["", "en", " ", " en "], t: function (w) { return [w + "duizend"]; } };
    })(),
    en: { n: plain("one|a two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen", "twenty thirty forty|fourty fifty sixty seventy eighty ninety", [" "], ["one"]), hw: " hundred", hm: [" and ", " "], t: function (w) { return [w + " thousand"]; } },
    el: { n: plain("ενα|μια δυο τρια|τρεισ τεσσερα|τεσσερισ πεντε εξι επτα|εφτα οκτω|οχτω εννεα|εννια δεκα εντεκα|ενδεκα δωδεκα δεκατρια|δεκατρεισ δεκατεσσερα|δεκατεσσερισ δεκαπεντε δεκαεξι|δεκαξι δεκαεπτα|δεκαεφτα δεκαοκτω|δεκαοχτω δεκαεννεα|δεκαεννια", "εικοσι τριαντα σαραντα πενηντα εξηντα εβδομηντα ογδοντα ενενηντα", [" ", ""]),
      hs: "εκατον|εκατο διακοσια|διακοσιεσ|διακοσιοι τριακοσια|τριακοσιεσ|τριακοσιοι τετρακοσια|τετρακοσιεσ|τετρακοσιοι πεντακοσια|πεντακοσιεσ|πεντακοσιοι εξακοσια|εξακοσιεσ|εξακοσιοι επτακοσια|εφτακοσια|επτακοσιεσ|εφτακοσιεσ οκτακοσια|οχτακοσια|οκτακοσιεσ|οχτακοσιεσ εννιακοσια|εννιακοσιεσ", hm: [" "], t: function (w) { return [w + " χιλιαδεσ"]; } },
    es: (function () {
      var p = plain("uno|un|una dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciseis diecisiete dieciocho diecinueve", "veinte treinta cuarenta cincuenta sesenta setenta ochenta noventa", [" y "]);
      return { n: function (n) { return n > 20 && n < 30 ? p(n - 20).map(function (x) { return "veinti" + x; }) : p(n); },
        hs: "ciento|cien doscientos|doscientas trescientos|trescientas cuatrocientos|cuatrocientas quinientos|quinientas seiscientos|seiscientas setecientos|setecientas ochocientos|ochocientas novecientos|novecientas", hm: [" "], t: function (w) { return [w + " mil"]; } };
    })(),
    fr: (function () {
      var A = alts("un|une deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize dix_sept dix_huit dix_neuf"), T = alts("vingt trente quarante cinquante soixante septante huitante nonante");
      function n(x) {
        if (x < 20) return A[x - 1];
        var d = Math.floor(x / 10), o = x % 10, r = o ? comb(T[d - 2], A[o - 1], o === 1 ? [" et ", " "] : [" "]) : T[d - 2].slice();
        if (d === 7) r = r.concat(comb(["soixante"], A[9 + o], o === 1 ? [" et ", " "] : [" "]));
        if (d === 8) r = r.concat(o ? comb(["quatre vingt"], A[o - 1], [" "]) : ["quatre vingts", "quatre vingt"]);
        if (d === 9) r = r.concat(comb(["quatre vingt"], A[9 + o], [" "]));
        return r;
      }
      return { n: n, h: function (h) { return h === 1 ? ["cent"] : [A[h - 1][0] + " cents", A[h - 1][0] + " cent"]; }, hm: [" "], t: function (w) { return [w + " mille"]; } };
    })(),
    it: (function () {
      var A = alts("uno|un|una due tre quattro cinque sei sette otto nove dieci undici dodici tredici quattordici quindici sedici diciassette diciotto diciannove"), T = alts("venti trenta quaranta cinquanta sessanta settanta ottanta novanta");
      function n(x) {
        if (x < 20) return A[x - 1];
        var t = T[Math.floor(x / 10) - 2][0], o = x % 10;
        return !o ? [t] : (o === 1 || o === 8 ? [t.slice(0, -1) + A[o - 1][0]] : [t + A[o - 1][0]]).concat(o === 1 ? [t.slice(0, -1) + "un"] : []);
      }
      return { n: n, h: function (h) { return h === 1 ? ["cento"] : [A[h - 1][0] + "cento"]; }, hm: [""], t: function (w) { return [w + "mila"]; } };
    })(),
    pl: { n: plain("jeden|jedna|jedno|jednego dwa|dwie|dwoch trzy|trzech cztery|czterech piec|pieciu szesc|szesciu siedem|siedmiu osiem|osmiu dziewiec|dziewieciu dziesiec|dziesieciu jedenascie|jedenastu dwanascie|dwunastu trzynascie|trzynastu czternascie|czternastu pietnascie|pietnastu szesnascie|szesnastu siedemnascie|siedemnastu osiemnascie|osiemnastu dziewietnascie|dziewietnastu",
        "dwadziescia|dwudziestu trzydziesci|trzydziestu czterdziesci|czterdziestu piecdziesiat|piecdziesieciu szescdziesiat|szescdziesieciu siedemdziesiat|siedemdziesieciu osiemdziesiat|osiemdziesieciu dziewiecdziesiat|dziewiecdziesieciu", [" "]),
      hs: "sto|stu dwiescie|dwustu trzysta|trzystu czterysta|czterystu piecset|pieciuset szescset|szesciuset siedemset|siedmiuset osiemset|osmiuset dziewiecset|dziewieciuset", hm: [" "], t: function (w) { return [w + " tysiecy", w + " tysiace"]; } },
    pt: { n: plain("um|uma dois|duas tres quatro cinco seis sete oito nove dez onze doze treze catorze|quatorze quinze dezasseis|dezesseis dezassete|dezessete dezoito dezanove|dezenove", "vinte trinta quarenta cinquenta sessenta setenta oitenta noventa", [" e "]),
      hs: "cento|cem duzentos|duzentas trezentos|trezentas quatrocentos|quatrocentas quinhentos|quinhentas seiscentos|seiscentas setecentos|setecentas oitocentos|oitocentas novecentos|novecentas", hm: [" e "], t: function (w) { return [w + " mil"]; } },
    tr: { n: plain("bir iki uc dort bes alti yedi sekiz dokuz on on_bir on_iki on_uc on_dort on_bes on_alti on_yedi on_sekiz on_dokuz", "yirmi otuz kirk elli altmis yetmis seksen doksan", [" ", ""]), hs: "yuz iki_yuz uc_yuz dort_yuz bes_yuz alti_yuz yedi_yuz sekiz_yuz dokuz_yuz", hm: [" "], t: function (w) { return [w + " bin"]; } }
  };
  var cache = {};
  function table(l) {
    if (cache[l]) return cache[l];
    var X = L[l], M = Object.create(null), max = 1, n, h;
    function put(list, v) { list.forEach(function (w) { if (!(w in M)) { M[w] = v; max = Math.max(max, w.split(" ").length); } }); }
    var H = X.hs ? alts(X.hs) : null, hund = function (k) { return H ? H[k - 1] : X.h ? X.h(k) : X.n(k).map(function (w) { return w + X.hw; }); };
    for (n = 2; n < 100; n++) put(X.n(n), n);
    for (h = 1; h < 10; h++) {
      put(hund(h), h * 100);
      for (n = 1; n < 100; n++) put(comb(hund(h), X.n(n), X.hm), h * 100 + n);
    }
    for (n = 1; n <= 100; n++) put([].concat.apply([], (n < 100 ? X.n(n) : hund(1)).map(X.t)), n * 1000);
    return (cache[l] = { m: M, max: max });
  }
  var SUF = /(?:nin|nun|in|un|si|su|yi|yu|ye|ya|i|u|e|a)$/; // Türkisch: "seksenin yüzde onu"
  root.livoZahlwort = function (text, l) {
    if (!L[l] || !/\p{L}/u.test(text)) return text;
    var T = table(l), parts = String(text).split(/([^\p{L}\p{M}\d]+)/u), hits = [], total = 0, i, k;
    for (i = 0; i < parts.length; i += 2) {
      if (/^\d+$/.test(parts[i])) { total++; continue; }
      if (!parts[i]) continue;
      var best = 0, val = 0, end = "";
      for (k = Math.min(T.max, (parts.length - i + 1) / 2); k >= 1 && !best; k--) {
        var ok = true, w = [];
        for (var j = 0; j < k; j++) { if (j && !/^[ \-\u2011]$/.test(parts[i + 2 * j - 1])) { ok = false; break; } w.push(norm(parts[i + 2 * j])); }
        if (!ok) continue;
        var key = w.join(" "), prev = i ? norm(parts[i - 2]) : "";
        if (key in T.m) { best = k; val = T.m[key]; }
        else if (l === "tr" && SUF.test(key)) {
          var cut = [/(?:nin|nun)$/, /(?:in|un|si|su|yi|yu|ye|ya)$/, /[iuea]$/].map(function (r) { return key.replace(r, ""); }).filter(function (x) { return x !== key && x in T.m && (x.length > 2 || prev === "yuzde"); })[0];
          if (cut) { best = k; val = T.m[cut]; end = "'in"; } // wie "90'ın yarısı"
        }
        // "por ciento", "per cento", "pour cent" ist Prozent und keine Hundert
        if (best && /^(?:por|per|pour|τοισ)$/.test(prev) && /^(?:ciento|cento|cent|εκατο)/.test(key)) best = 0, k = 0;
      }
      if (best) { hits.push([i, best, val, end]); total++; i += 2 * (best - 1); }
    }
    if (!hits.length) return text;
    hits.reverse().forEach(function (h) {
      if (total < 2 && h[2] < 13) return;
      parts.splice(h[0], 2 * h[1] - 1, String(h[2]) + h[3]);
    });
    return parts.join("");
  };
})(typeof window !== "undefined" ? window : globalThis);
