// heylivo: Reisefragen an "Frag Livo" (seit 20.12.2026) - ohne KI, in allen 10 Sprachen.
//   "Wann geht heute die Sonne unter?", "Sonnenaufgang morgen in Athen"      -> auf dem Gerät gerechnet (Ort wie beim Wetter)
//   "Wann kann ich am besten in New York anrufen?"                          -> auf dem Gerät gerechnet (Zeitzonen des Browsers)
//   "Wie viel sind 50 Dollar in Euro?", "Wie steht der Dollar?"              -> Referenzkurse der EZB (Supabase-Funktion "rates");
//      geholt wird immer die ganze Liste, der Betrag bleibt auf dem Gerät
// livoAnswer (greeting.js) ruft livoTravel(text, s) zuerst: null = nicht gemeint, sonst { now, later: Promise auf { text, src, href } }.
// Nutzt livoPlaces (weather.js), livoDates (datefacts.js), livoKit (greeting.js). In index.html NACH weather.js laden.

(function () {
  // sun = Frage nach der Sonne (up/down: nur Auf- bzw. Untergang), call = beste Anrufzeit, much/rate = Frage nach Betrag bzw. Kurs.
  // stop = Wörter, die kein Ort sind. Texte: {a} deine Zeit, {b} Zeit dort, {d} Datum.
  var V = {
    de: {
      sun: /sonnen(auf|unter)gang|sonne (\S+ ){0,5}(auf|unter|aufgeht|untergeht)(\s|$)|(wird|ist|bleibt) es (\S+ ){0,3}(hell|dunkel)(\s|$)|es (\S+ ){0,3}(hell|dunkel) wird/, up: /aufgang|aufgeht|(^|\s)auf(\s|$)|(^|\s)hell/, down: /untergang|untergeht|(^|\s)unter(\s|$)|dunkel/, both: /wie lange/,
      rise: "Sonnenaufgang", set: "Sonnenuntergang", noRise: "Die Sonne geht an diesem Tag nicht auf", noSet: "Die Sonne geht an diesem Tag nicht unter",
      stop: "sonnenaufgang sonnenuntergang sonne geht auf unter aufgeht untergeht hell dunkel bleibt lange genau uhr kann anrufen telefonieren erreichen besten beste zeit",
      call: /(wann|um wie ?viel uhr|uhrzeit|beste\S* zeit\S*|gute zeit) (\S+ )*(anrufe|anrufen|anzurufen|telefonieren|erreichen|erreiche|anruf|rufe? (\S+ )*an)(\s|$)|(kann|soll) ich jetzt (\S+ )*anrufen/, best: "Am besten rufst du {a} deiner Zeit an, dort ist es dann {b}.", same: "Dort ist es genauso spät wie bei dir.",
      much: /wie ?viel|was (sind|ist|kosten|kostet)|umrechn|umgerechnet|(^|\s)in /, rate: /kurs|steht (der|die)|umtausch/,
      is: "{x} sind rund {y}.", is1: "{x} ist rund {y}.", day: "Kurs vom {d}.", src: "Referenzkurse: EZB", wait: "Ich schaue nach dem Kurs …", off: "Die Wechselkurse sind gerade nicht erreichbar. Versuch es bitte gleich noch einmal.", no: "Für diese Währung habe ich leider keinen Kurs.", krone: "Welche Kronen meinst du? Sag zum Beispiel „dänische Kronen“ oder „schwedische Kronen“."
    },
    en: {
      sun: /sun ?(rise|set)|sun (\S+ ){0,3}(rise|rises|set|sets|up|down)(\s|$)|get(s|ting)? (dark|light)(\s|$)|daylight/, up: /sun ?rise|(^|\s)(rises?|up|light)(\s|$)/, down: /sun ?set|(^|\s)(sets?|down|dark)(\s|$)/, both: /how long|daylight/,
      rise: "sunrise", set: "sunset", noRise: "The sun doesn't rise on that day", noSet: "The sun doesn't set on that day",
      stop: "sunrise sunset sun rise rises set sets up down go goes come comes get gets getting dark light daylight does long time best good call phone ring reach can should",
      call: /(when|what time|best time|good time) (\S+ )*(call|phone|ring|reach)(\s|$)|(call|phone) (\S+ )*now(\s|$)/, best: "The best time to call is {a} your time. That's {b} there.", same: "It's the same time there as where you are.",
      much: /how (much|many)|what (is|are)|what's|convert|(^|\s)(in|to) /, rate: /exchange rate|(^|\s)rate(\s|$)/,
      is: "{x} are about {y}.", is1: "{x} is about {y}.", day: "Rate as of {d}.", src: "Reference rates: ECB", wait: "Checking the exchange rate …", off: "The exchange rates aren't available right now. Please try again in a moment.", no: "Sorry, I don't have a rate for that currency.", krone: "Which crowns do you mean? Say “Danish krone” or “Swedish krona”, for example."
    },
    el: {
      sun: /(ανατολη|δυση) (του )?ηλιου|ηλιοβασιλεμα|(ανατελλει|δυει|βασιλευει|ανατειλει|δυσει) (\S+ ){0,3}ηλιοσ|ηλιοσ (\S+ ){0,3}(ανατελλει|δυει|βασιλευει)|νυχτωνει|σκοτεινιαζει|ξημερωνει/, up: /ανατολ|ανατελλ|ανατειλ|ξημερων/, down: /(^|\s)δυση|δυει|δυσει|βασιλ|νυχτων|σκοτειν/, both: /ποσο διαρκει/,
      rise: "ανατολή του ήλιου", set: "δύση του ήλιου", noRise: "Ο ήλιος δεν ανατέλλει εκείνη τη μέρα", noSet: "Ο ήλιος δεν δύει εκείνη τη μέρα",
      stop: "ανατολη δυση ηλιου ηλιοσ ηλιοβασιλεμα ανατελλει δυει βασιλευει ανατειλει δυσει νυχτωνει σκοτεινιαζει ξημερωνει ωρα μπορω τηλεφωνησω καλεσω παρω τηλεφωνο καλυτερη",
      call: /(ποτε|τι ωρα|καλυτερη ωρα) (\S+ )*(τηλεφων\S*|καλεσω|καλεσει)(\s|$)/, best: "Η καλύτερη ώρα για να τηλεφωνήσεις είναι {a} δική σου ώρα, δηλαδή {b} εκεί.", same: "Εκεί έχουν την ίδια ώρα με εσένα.",
      much: /ποσ(ο|α|εσ|οι)|(^|\s)σε /, rate: /ισοτιμια|συναλλαγ/,
      is: "{x} είναι περίπου {y}.", is1: "{x} είναι περίπου {y}.", day: "Ισοτιμία με ημερομηνία {d}.", src: "Ισοτιμίες αναφοράς: ΕΚΤ", wait: "Κοιτάζω την ισοτιμία …", off: "Οι ισοτιμίες δεν είναι διαθέσιμες αυτή τη στιγμή. Δοκίμασε ξανά σε λίγο.", no: "Δυστυχώς δεν έχω ισοτιμία για αυτό το νόμισμα.", krone: "Ποιες κορώνες εννοείς; Πες για παράδειγμα «δανικές κορώνες» ή «σουηδικές κορώνες»."
    },
    es: {
      sun: /amanec|anochec|atardec|puesta de(l)? sol|salida del sol|(sale|saldra|pone|pondra) (\S+ )?sol(\s|$)|sol (\S+ )?(se pone|sale)|oscurec/, up: /amanec|(^|\s)(sale|salida|saldra)(\s|$)/, down: /anochec|atardec|puesta|pone|pondra|oscurec/, both: /cuantas horas de (luz|sol)/,
      rise: "salida del sol", set: "puesta de sol", noRise: "El sol no sale ese día", noSet: "El sol no se pone ese día",
      stop: "amanece amanecer amanecera anochece anochecer atardecer atardece puesta salida sol sale saldra pone pondra se oscurece hora puedo llamar mejor momento telefonear",
      call: /(cuando|a que hora|mejor hora|mejor momento) (\S+ )*(llamar|llamo|telefonear)(\s|$)/, best: "Lo mejor es llamar {a}, hora tuya, es decir, {b} allí.", same: "Allí es la misma hora que donde estás.",
      much: /cuant[oa]s?|convert|(^|\s)(en|a) /, rate: /cambio|cotiz|tipo de/,
      is: "{x} son unos {y}.", is1: "{x} es aproximadamente {y}.", day: "Cambio del {d}.", src: "Tipos de referencia: BCE", wait: "Estoy mirando el cambio …", off: "Los tipos de cambio no están disponibles ahora. Inténtalo de nuevo en un momento.", no: "Lo siento, no tengo el cambio de esa moneda.", krone: "¿Qué coronas? Di, por ejemplo, “coronas danesas” o “coronas suecas”."
    },
    fr: {
      sun: /(lever|coucher) (du|de) soleil|soleil (se |va )?(\S+ )?(leve|couche|lever|coucher|leve-t-il|couche-t-il)(\s|$)|(leve|couche) le soleil|(fait|fera)(-t-il|-il)? (\S+ )?(jour|nuit)(\s|$)|nuit tombe|tombe la nuit/, up: /(^|\s)lev|(^|\s)jour(\s|$)/, down: /couch|nuit/, both: /combien de temps/,
      rise: "lever du soleil", set: "coucher du soleil", noRise: "Le soleil ne se lève pas ce jour-là", noSet: "Le soleil ne se couche pas ce jour-là",
      stop: "lever coucher soleil se leve couche leve-t-il couche-t-il jour nuit tombe heure puis-je peut-on appeler telephoner joindre meilleure meilleur moment je puis peux",
      call: /(quand|a quelle heure|meilleure heure|meilleur moment) (\S+ )*(appeler|telephoner|joindre)(\s|$)/, best: "Le mieux est d'appeler {a} à votre heure, soit {b} là-bas.", same: "Là-bas, il est la même heure que chez vous.",
      much: /combien|convert|(^|\s)en /, rate: /taux|cours|change(\s|$)/,
      is: "{x}, cela fait environ {y}.", is1: "{x}, cela fait environ {y}.", day: "Cours du {d}.", src: "Taux de référence : BCE", wait: "Je regarde le cours …", off: "Les taux de change ne sont pas disponibles pour le moment. Réessayez dans un instant.", no: "Je n'ai malheureusement pas de cours pour cette monnaie.", krone: "Quelles couronnes ? Dites par exemple « couronnes danoises » ou « couronnes suédoises »."
    },
    it: {
      sun: /(^|[\s'])alba(\s|$)|tramont|(sorge|sorgera) (\S+ )?sole|sole (\S+ )?(sorge|tramonta|cala)|(fa|diventa) (buio|giorno|notte)(\s|$)/, sunNot: /(^|\s)(a|ad|di|per) alba(\s|$)/, up: /alba|sorg|giorno/, down: /tramont|cala|buio|notte/, both: /quante ore di (luce|sole)/,
      rise: "alba", set: "tramonto", noRise: "Quel giorno il sole non sorge", noSet: "Quel giorno il sole non tramonta",
      stop: "alba l'alba tramonto tramonta sole sorge sorgera cala buio giorno notte ora posso chiamare telefonare migliore meglio momento",
      call: /(quando|a che ora|ora migliore|momento migliore) (\S+ )*(chiamare|telefonare)(\s|$)/, best: "Il momento migliore per chiamare è {a}, ora tua, cioè {b} lì.", same: "Lì è la stessa ora che da te.",
      much: /quant[oiae]|convert|(^|\s)in /, rate: /cambio|quotazione|tasso/,
      is: "{x} sono circa {y}.", is1: "{x} è circa {y}.", day: "Cambio del {d}.", src: "Tassi di riferimento: BCE", wait: "Guardo il cambio …", off: "I tassi di cambio non sono disponibili in questo momento. Riprova tra poco.", no: "Purtroppo non ho il cambio per questa valuta.", krone: "Quali corone intendi? Di' per esempio “corone danesi” o “corone svedesi”."
    },
    nl: {
      sun: /zonsopgang|zonsopkomst|zonsondergang|zon (\S+ ){0,4}(op|onder|opkomt|ondergaat)(\s|$)|(wordt|is|blijft) het (\S+ ){0,3}(donker|licht)(\s|$)/, up: /opgang|opkom|(^|\s)op(\s|$)|licht/, down: /onder|donker/, both: /hoe lang/,
      rise: "zonsopkomst", set: "zonsondergang", noRise: "De zon komt die dag niet op", noSet: "De zon gaat die dag niet onder",
      stop: "zonsopgang zonsopkomst zonsondergang zon op onder opkomt ondergaat komt donker licht blijft lang laat kan bellen opbellen beste tijd moment",
      call: /(wanneer|hoe laat|beste (tijd|moment)) (\S+ )*(bellen|opbellen|bel)(\s|$)/, best: "Je kunt het beste bellen {a} jouw tijd. Daar is dat {b}.", same: "Daar is het even laat als bij jou.",
      much: /hoeveel|omreken|wat (is|zijn|kost)|(^|\s)(in|naar) /, rate: /koers/,
      is: "{x} is ongeveer {y}.", is1: "{x} is ongeveer {y}.", day: "Koers van {d}.", src: "Referentiekoersen: ECB", wait: "Ik kijk naar de koers …", off: "De wisselkoersen zijn nu niet beschikbaar. Probeer het zo nog eens.", no: "Voor deze munt heb ik helaas geen koers.", krone: "Welke kronen bedoel je? Zeg bijvoorbeeld “Deense kronen” of “Zweedse kronen”."
    },
    pl: {
      sun: /(wschod|zachod)\S* slonca|slonce (\S+ ){0,2}(wschodzi|zachodzi|wzejdzie|zajdzie)|(wschodzi|zachodzi|wzejdzie|zajdzie) (\S+ )?slonce|(robi|zrobi) sie (\S+ )?(ciemno|jasno)/, up: /wschod|wzejd|jasno/, down: /zachod|zajdzie|ciemno/, both: /jak dlugo/,
      rise: "wschód słońca", set: "zachód słońca", noRise: "Tego dnia słońce nie wschodzi", noSet: "Tego dnia słońce nie zachodzi",
      stop: "wschod zachod slonca slonce wschodzi zachodzi wzejdzie zajdzie robi zrobi sie ciemno jasno ktorej o moge zadzwonic dzwonic najlepiej najlepsza pora godzina kiedy",
      call: /(kiedy|o ktorej|najlepsza (pora|godzina)) (\S+ )*(zadzwonic|dzwonic)(\s|$)/, best: "Najlepiej zadzwonić {a} twojego czasu, czyli {b} czasu miejscowego.", there: "Tam jest teraz {t}.", same: "Tam jest ta sama godzina co u ciebie.",
      much: /(^|\s)ile(\s|$)|przelicz|(^|\s)(na|w) /, rate: /kurs/,
      is: "{x} to mniej więcej {y}.", is1: "{x} to mniej więcej {y}.", day: "Kurs z {d}.", src: "Kursy referencyjne: EBC", wait: "Sprawdzam kurs …", off: "Kursy walut są teraz niedostępne. Spróbuj ponownie za chwilę.", no: "Niestety nie mam kursu tej waluty.", krone: "O jakie korony chodzi? Powiedz na przykład „korony duńskie” albo „korony szwedzkie”."
    },
    pt: {
      sun: /nascer do sol|por do sol|por-do-sol|sol (\S+ )?(nasce|poe|se poe|poe-se)|(nasce|poe-se|se poe|poe) (\S+ )?sol(\s|$)|anoitec|amanhec|escurec/, up: /nasc|amanhec/, down: /por.do.sol|poe|anoitec|escurec/, both: /quantas horas de (luz|sol)/,
      rise: "nascer do sol", set: "pôr do sol", noRise: "O sol não nasce nesse dia", noSet: "O sol não se põe nesse dia",
      stop: "nascer por do sol por-do-sol nasce poe poe-se se anoitece amanhece escurece amanhecer anoitecer horas posso ligar telefonar melhor hora altura para",
      call: /(quando|a que horas|melhor (hora|altura)) (\S+ )*(ligar|telefonar)(\s|$)/, best: "A melhor altura para ligar é {a}, na sua hora, ou seja, {b} lá.", same: "Lá é a mesma hora que aí.",
      much: /quant[oa]s?|convert|(^|\s)em /, rate: /cambio|cotacao|taxa/,
      is: "{x} são cerca de {y}.", is1: "{x} é cerca de {y}.", day: "Câmbio de {d}.", src: "Taxas de referência: BCE", wait: "Estou a ver o câmbio …", off: "As taxas de câmbio não estão disponíveis neste momento. Tente novamente daqui a pouco.", no: "Infelizmente não tenho o câmbio dessa moeda.", krone: "Que coroas? Diga, por exemplo, “coroas dinamarquesas” ou “coroas suecas”."
    },
    tr: {
      sun: /gunes\S* (\S+ ){0,3}(bat|dog)\S*|gun (batim|dogum)(i|u)\S*|hava (\S+ ){0,3}(karar|aydinlan)\S*/, up: /(^|\s)dog|aydinlan/, down: /(^|\s)bat|karar/, both: /kac saat (gunes|aydinlik)/,
      rise: "gün doğumu", set: "gün batımı", noRise: "O gün güneş doğmuyor", noSet: "O gün güneş batmıyor",
      stop: "gunes gunesin batiyor batacak batar dogar doguyor dogacak batimi dogumu gun hava karariyor kararacak kararir aydinlaniyor aydinlanir saat kacta zaman aramak arayabilirim en iyi",
      call: /(ne zaman|saat kacta|en iyi (saat|zaman)) (\S+ )*(ara\S+|telefon)(\s|$)|aramak icin en iyi/, best: "Aramak için en uygun zaman: senin saatinle {a}, oranın saatiyle {b}.", there: "Orada şu anda {t}.", same: "Orada saat seninkiyle aynı.",
      much: /(^|\s)(kac|ne kadar)(\s|$)/, rate: /(^|\s)kur\S*(\s|$)|doviz/,
      is: "{x} yaklaşık {y}.", is1: "{x} yaklaşık {y}.", day: "Kur tarihi: {d}.", src: "Referans kurlar: ECB", wait: "Kura bakıyorum …", off: "Döviz kurları şu anda alınamıyor. Lütfen birazdan tekrar dene.", no: "Maalesef bu para birimi için kurum yok.", krone: "Hangi kron? Örneğin “Danimarka kronu” ya da “İsveç kronu” de."
    }
  };

  var W, K, L, X; // livoPlaces, livoKit, Texte hier, Texte von weather.js
  function fill(s, v) { return K.fill(s, v); }

  // ---------- Sonne ----------
  // Auf- und Untergang in ms (Formeln der US-Wetterbehörde NOAA, auf die Minute genau); ohne set: { day: true = Polartag, false = Polarnacht }
  function sunTimes(y, m, d, lat, lon) {
    var R = Math.PI / 180, sin = Math.sin, cos = Math.cos, base = Date.UTC(y, m - 1, d), none = null;
    function event(side) { // side 1 = Aufgang, -1 = Untergang; beginnt am Mittag und nähert sich in vier Schritten
      var ms = base + (720 - 4 * lon) * 6e4;
      for (var i = 0; i < 4; i++) {
        var T = (ms / 864e5 + 2440587.5 - 2451545) / 36525, L0 = 280.46646 + T * (36000.76983 + T * 0.0003032), M = (357.52911 + T * 35999.05029) * R, e = 0.016708634 - T * 0.000042037;
        var C = (1.914602 - T * 0.004817) * sin(M) + 0.019993 * sin(2 * M) + 0.000289 * sin(3 * M), om = (125.04 - 1934.136 * T) * R;
        var lam = (L0 + C - 0.00569 - 0.00478 * sin(om)) * R, eps = (23.439291 - 0.0130042 * T + 0.00256 * cos(om)) * R, dec = Math.asin(sin(eps) * sin(lam)), l = L0 * R, v = Math.pow(Math.tan(eps / 2), 2);
        var eot = 4 / R * (v * sin(2 * l) - 2 * e * sin(M) + 4 * e * v * sin(M) * cos(2 * l) - 0.5 * v * v * sin(4 * l) - 1.25 * e * e * sin(2 * M));
        var c = (sin(-0.833 * R) - sin(lat * R) * sin(dec)) / (cos(lat * R) * cos(dec));
        if (c > 1 || c < -1) { none = { day: c < -1 }; return 0; }
        ms = base + (720 - 4 * (lon + side * Math.acos(c) / R) - eot) * 6e4;
      }
      return ms;
    }
    var rise = event(1), set = none ? 0 : event(-1);
    return none || { rise: rise, set: set };
  }
  function clockAt(ms, tz) { // auf die Minute gerundet, in der Zeit des Ortes
    var at = K.atText(new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(Math.round(ms / 6e4) * 6e4)));
    return LANG === "de" && /:\d\d$/.test(at) ? at + " Uhr" : at;
  }
  function sun(text, q) {
    var up = L.up.test(q), down = L.down.test(q), d = livoDates.date(text), n = d ? Math.round((d - today()) / 864e5) : 0;
    if (L.both.test(q) || up === down) up = down = true;
    return { now: X.wait, later: W.at(text, L.stop, function (p) {
      var t0 = fromISO(W.localOf(p.tz)(Date.now()).d), day = addDays(t0, n), s = sunTimes(day.getFullYear(), day.getMonth() + 1, day.getDate(), p.lat, p.lon);
      var head = K.cap(p.n + ", " + (n === -1 ? K.dayText(day, true) : W.label(n)) + K.colon() + " ");
      if (!s.set) return Promise.resolve({ text: head + (s.day ? L.noSet : L.noRise) + "." });
      var parts = [up ? L.rise + " " + clockAt(s.rise, p.tz) : "", down ? L.set + " " + clockAt(s.set, p.tz) : ""].filter(Boolean);
      return Promise.resolve({ text: head + K.listText(parts) + "." });
    }).catch(W.fail) };
  }

  // ---------- Beste Anrufzeit: dort 9 bis 21 Uhr, hier 8 bis 22 Uhr ----------
  function two(n) { return (n < 10 ? "0" : "") + n; }
  function hm(min) { min = (min + 1440) % 1440; return two(Math.floor(min / 60)) + ":" + two(min % 60); }
  function callText(zone, now) {
    var here = new Date(), c = livoDates.zoneClock(zone), diff = c.h * 60 + c.m - here.getHours() * 60 - here.getMinutes();
    diff = Math.round((diff + 2880) % 1440 / 15) * 15 % 1440; // so viel später (Minuten) ist es dort
    if (!diff) return now + " " + L.same;
    var best = null, from = -1;
    for (var t = 480; t <= 1320; t += 15) {
      var there = (t + diff) % 1440, ok = t < 1320 && there >= 540 && there < 1260;
      if (ok && from < 0) from = t;
      if (!ok && from >= 0) { if (!best || t - from > best[1] - best[0]) best = [from, t]; from = -1; }
    }
    if (!best) return now;
    return now + " " + fill(L.best, { a: K.spanOf(hm(best[0]), hm(best[1])), b: K.spanOf(hm(best[0] + diff), hm(best[1] + diff)) });
  }
  function call(text, s, q) {
    var z = livoDates.zone(text, q), own = K.whenHits(s) || [];
    function mine(word) { var k = K.plain(word); return own.some(function (it) { return K.plain(K.title(it)).indexOf(k) >= 0; }); } // Frist "Hotel Athen anrufen"
    // Polnisch und Türkisch beugen den Ort ("do Japonii", "Japonya'yı"): "Tam jest teraz 19:00."
    function nowThere(zone, name) { var c = livoDates.zoneClock(zone), t = livoDates.clock(c.h, c.m).replace(/\.$/, ""); return L.there ? fill(L.there, { t: t }) : name + K.colon() + " " + t + "."; }
    if (z && z.now) return mine(z.word) ? null : { now: X.wait, later: Promise.resolve({ text: callText(z.zone, L.there && !/^(W|We|Na) /.test(z.now) ? nowThere(z.zone) : z.now) }) };
    var list = W.phrasesIn(text, L.stop).filter(function (x) { return x.prep || LANG === "tr"; });
    var to = LANG === "es" && /\sa ([^?¿!.,]+)/.exec(text); // "llamar a Cuba"; bei "a María" bleibt es bei den Fristen
    if (to && W.isIsle(to[1])) list.unshift({ t: to[1], prep: 1 });
    if (!list.length) return null;
    return { now: X.wait, later: W.firstOf(list).then(function (f) {
      if (!f || mine(f.said)) return null; // "Wann muss ich bei der Schule anrufen?" - eine Frist
      return { text: callText(f.p.tz, nowThere(f.p.tz, f.p.n)) };
    }).catch(W.fail) };
  }

  // ---------- Währungen ----------
  // Namen in allen 10 Sprachen, Genaueres zuerst ("australische Dollar" vor "Dollar"). "?" = Kronen ohne Land,
  // "-" = kein Kurs bei der EZB (Rubel, Dirham, ägyptische Pfund …).
  var DOL = "(?:dollar\\S*|dolar\\S*|δολαρι\\S*)", KRO = "(?:kronen?|kronor|krona|kroner|kronu?|crowns?|coronas?|couronnes?|corone|corona|koron[aey]?|korun\\S*|κορωνεσ|κορωνα|coroas?|kuron\\S*)";
  var POU = "(?:pfund\\S*|pounds?|libras?|livres?|sterlin\\S*|pond|ponden|funt\\S*|λιρ\\S*|lira\\S*|lire)", PES = "(?:pesos?|πεσο|pesow|pesolar)", RUP = "(?:rup\\S*|roupies?|ρουπι\\S*)";
  function nat(adj, noun) { return "(?:" + adj + ")\\S* " + noun + "|" + noun + " (?:de |d'|do |della |της |των )?(?:" + adj + ")\\S*"; }
  var MONEY = [
    ["-", "rubeln?|rubels|rubli|rubla|roubles?|rubles?|rublos?|rublo|ρουβλι\\S*|roebels?|ruble\\S*|dirham\\S*|dirhem\\S*|ντιραμ|dinar\\S*|δηναρι\\S*|" + nat("agypt|egypt|egip|egiz|αιγυπτ|misir", POU) + "|" + nat("argentin|αργεντιν|arjantin|chilen|kolumb|colomb", PES)],
    ["AUD", nat("austral|avustral|αυστραλ", DOL) + "|aud"], ["CAD", nat("canad|kanad|καναδ", DOL) + "|cad"],
    ["NZD", nat("neuseel|new zealand|neozel|neo-zel|neo zel|neozeland|nieuw-zeel|nowozel|yeni zelanda|νεοζηλανδ|nuova zelanda|nueva zelanda", DOL) + "|nzd"],
    ["SGD", nat("singap|singal|cingap|σιγκαπ", DOL) + "|sgd"], ["HKD", nat("hongkong|hong kong|hong-kong|χονγκ κονγκ", DOL) + "|hkd"],
    ["USD", nat("us|u s|amerik|americ|american|estadounid|abd|αμερικ|usa", DOL) + "|us-dollar\\S*|" + DOL + "|usd"],
    ["DKK", nat("danis|dane|dano|deens|dunsk|dinamarq|danimarka|δανικ|δανια", KRO) + "|dkk"], ["SEK", nat("schwed|swed|suec|sued|sved|zweed|szwedz|isvec|σουηδ", KRO) + "|sek"],
    ["NOK", nat("norw|norueg|norveg|noors|noorse|norvec|νορβηγ", KRO) + "|nok"], ["ISK", nat("island|iceland|islandes|ijsland|islandz|izlanda|ισλανδ", KRO) + "|isk"],
    ["CZK", nat("tschech|czech|chec|tcheq|cec|tsjech|czesk|cek|τσεχ", KRO) + "|czk"], ["?", KRO],
    ["GBP", nat("brit|engl|angl|ingl|ingiliz|αγγλ|βρεταν", POU) + "|(?:libras? |livres? |lir[ae] |λιρ\\S* |pounds? |pfund |pond |funt\\S* )?(?:sterling\\S*|sterlin\\S*|szterling\\S*|esterlin\\S*|στερλιν\\S*)|gbp"],
    ["TRY", nat("turk|turc|turq|tureck|turch|τουρκ", "(?:lir\\S*|livres?|λιρ\\S*)") + "|lira|liras|lire|lirasi|lirow|liry|lir|λιρεσ|λιρα|tl"],
    ["GBP", "pfund|pounds?|libras?|pond|ponden|funt\\S*"],
    ["CHF", nat("schweiz|swiss|suiz|suiss|svizz|zwitser|szwajcar|suic|isvicre|ελβετ", "(?:frank\\S*|franc\\S*|franch\\S*|frang\\S*|φραγκ\\S*)") + "|franken|francs?|francos?|franchi|franco|frankow|frank|frangi|φραγκ\\S*|chf"],
    ["JPY", "yens?|yenes|jen|jeny|jenow|γιεν|ienes?|yeni?|jpy"], ["CNY", "yuan\\S*|yuanes|renminbi|γουαν|juanow|juany|cny"], ["IDR", nat("indones|ινδονησ|endonez", RUP) + "|rupiah|idr"], ["INR", RUP + "|inr"],
    ["KRW", "won|wons|wony|wonow|γουον|krw"], ["THB", "baht\\S*|bahts|batow|μπατ|thb"], ["PHP", nat("philipp|filip|filipp|φιλιππ", PES) + "|php"], ["MXN", nat("mex|meks|μεξ", PES) + "|" + PES + "|mxn"],
    ["BRL", "real|reais|reales|reals|reali|realow|ρεαλ|brl"], ["ZAR", "rands?|randow|ραντ|zar"], ["HUF", "forint\\S*|φιορινι\\S*|fiorin\\S*|florint\\S*|florins?|huf"],
    ["PLN", "zlot\\S*|ζλοτι|sloty|pln|zl"], ["RON", "leu|lei|leje|lejow|λεου|λει|ron"], ["ILS", "schekel\\S*|shekel\\S*|sheqel\\S*|siclos?|sjekel\\S*|szekl\\S*|σεκελ|sekel|shekalim|ils"], ["MYR", "ringgit\\S*|myr"],
    ["EUR", "euro|euros|eur|ευρω|avro\\S*"]
  ].map(function (c) { return [c[0], new RegExp("(^|\\s)(" + c[1] + ")(?=\\s|$)", "g")]; });
  var HUND = { hundert: 100, einhundert: 100, tausend: 1000, eintausend: 1000, hundred: 100, thousand: 1000, "εκατο": 100, "χιλια": 1000, "χιλιεσ": 1000, cien: 100, mil: 1000, cent: 100, mille: 1000, cento: 100, honderd: 100, duizend: 1000, sto: 100, tysiac: 1000, cem: 100, yuz: 100, bin: 1000,
    "χιλιαδεσ": 1000, mila: 1000, tysiace: 1000, tysiecy: 1000, million: 1e6, millionen: 1e6, millions: 1e6, millon: 1e6, millones: 1e6, milione: 1e6, milioni: 1e6, miljoen: 1e6, milion: 1e6, miliony: 1e6, milionow: 1e6, milhao: 1e6, milhoes: 1e6, milyon: 1e6, "εκατομμυριο": 1e6, "εκατομμυρια": 1e6 };
  // "50", "fünf", "hundert", "5 tausend", "1 Million" vor der Währung; null = kein Betrag
  function amountOf(words) {
    var w = words.pop() || "", p = words.pop() || "", m = HUND[w];
    if (w === "de" || w === "d'" || w === "di") return amountOf(words.concat(p)); // "1 millón de dólares"
    return m ? m * (one(p) || 1) : one(w);
  }
  function one(w) {
    if (/^\d+(\.\d+)?$/.test(w)) return +w;
    var lex = typeof LEX !== "undefined" && LEX[LANG] || {}, c = lex.counts || lex.nums || {}, hit = null;
    Object.keys(c).forEach(function (k) { if (K.plain(k).replace(/ı/g, "i").replace(/ς/g, "σ") === w) hit = c[k]; }); // Zahlwörter ohne Akzente: "funf"
    return hit;
  }
  // Text mit lesbaren Beträgen: "$50" -> "50 usd", "1.000,50 €" -> "1000.50 eur"
  function moneyText(text) {
    var tx = K.plain(String(text)).replace(/ı/g, "i").replace(/ς/g, "σ").replace(/[’`´]/g, "'").replace(/\u00a0/g, " ");
    tx = tx.replace(/(?:us)?([$€£¥₺])\s?(\d[\d.,]*\d|\d)/g, "$2 $1").replace(/\$/g, " usd ").replace(/€/g, " eur ").replace(/£/g, " gbp ").replace(/¥/g, " jpy ").replace(/₺/g, " tl ");
    tx = tx.replace(/\d+(?:[.,\s]\d{3})+(?!\d)(?:[.,]\d{1,2}(?!\d))?|\d+[.,]\d+/g, function (n) {
      n = n.replace(/\s/g, "");
      var m = /^(.*\d)[.,](\d{1,2})$/.exec(n), one = /^\d+[.,]\d+$/.test(n), dot = n.indexOf(".") >= 0;
      if (m) return m[1].replace(/[.,]/g, "") + "." + m[2];      // die letzten 1-2 Ziffern nach Punkt oder Komma sind Cent
      if (one && !/[.,]\d{3}$/.test(n)) return n.replace(",", "."); // 1,2345
      return n.replace(/[.,]/g, "");                              // Tausenderpunkt
    }).replace(/(\d)([a-zα-ω])/g, "$1 $2");
    return " " + tx.replace(/[!¡¿?;:"„“”«»()]/g, " ").replace(/[.,](?=\s|$)/g, " ").replace(/\s+/g, " ").trim() + " ";
  }
  function mentions(tx) { // [{ c: Währung, at, n: Betrag davor oder null }] in der Reihenfolge im Satz
    var out = [], used = tx;
    MONEY.forEach(function (cur) {
      used = used.replace(cur[1], function (all, sp, word, at) {
        out.push({ c: cur[0], at: at, n: amountOf(tx.slice(0, at + sp.length).trim().split(" ")) });
        return sp + word.replace(/\S/g, "#");
      });
    });
    return out.sort(function (a, b) { return a.at - b.at; });
  }
  function homeMoney() {
    var c = (typeof holidayCountry === "function" && holidayCountry()) || (typeof HOLIDAY_DEFAULT !== "undefined" && HOLIDAY_DEFAULT[LANG]) || "";
    return { GB: "GBP", US: "USD", CH: "CHF", PL: "PLN", TR: "TRY" }[c] || "EUR";
  }
  function money(v, cur, exact) {
    var o = { style: "currency", currency: cur, currencyDisplay: "name" };
    if (LANG === "tr") o = {}; // Browser schreiben dort "$50 ABD doları"; die Namen haben im Türkischen keine Mehrzahl
    if (Math.abs(v - Math.round(v)) < 1e-9 || (v >= 1000 && !exact)) { o.minimumFractionDigits = 0; o.maximumFractionDigits = 0; }
    else if (v >= 0.1) { o.minimumFractionDigits = 2; o.maximumFractionDigits = 2; }
    else o.maximumSignificantDigits = 2;
    if (LANG === "tr") return new Intl.NumberFormat(LOCALE || LANG, o).format(v) + " " + new Intl.DisplayNames([LOCALE || LANG], { type: "currency" }).of(cur);
    return new Intl.NumberFormat(LOCALE || LANG, o).format(v).replace(/ [A-ZÄÖÜ]\S*ische[nrs]? /, function (w) { return LANG === "de" ? w.toLowerCase() : w; }); // "dänische Kronen"
  }
  var ratesJob = null;
  function rates() {
    if (window.livoRatesTest) return Promise.resolve(window.livoRatesTest);
    if (ratesJob && Date.now() - ratesJob.at < 18e5) return ratesJob.p;
    var ctl = typeof AbortController === "function" ? new AbortController() : null, timer = setTimeout(function () { if (ctl) ctl.abort(); }, 12000);
    var p = fetch(SUPABASE_URL + "/functions/v1/rates", ctl ? { signal: ctl.signal } : {}).then(function (r) {
      if (!r.ok) throw new Error("rates " + r.status);
      return r.json();
    });
    ratesJob = { at: Date.now(), p: p };
    p.then(function () { clearTimeout(timer); }, function () { clearTimeout(timer); ratesJob = null; });
    return p;
  }
  function currency(text, s) {
    var tx = moneyText(text), m = mentions(tx);
    if (!m.length) return null;
    var amount = m.filter(function (x) { return x.n !== null; })[0], src = amount || m[0], dst = m.filter(function (x) { return x.c !== src.c; })[0];
    var home = homeMoney(), asksRate = L.rate.test(tx), much = L.much.test(tx);
    if (!dst && K.when().q.test(s)) return null;                                  // "Wann zahle ich die 50 Dollar?"
    if (!asksRate && !(much && (dst || (amount && src.c !== home)))) return null; // "50 Euro" allein ist keine Frage nach dem Kurs
    var to = dst ? dst.c : src.c !== home ? home : src.c === "EUR" ? "USD" : "EUR", n = src.n === null ? 1 : src.n;
    if (src.c === "?" || to === "?") return { now: L.wait, later: Promise.resolve({ text: L.krone }) };
    if (src.c === "-" || to === "-") return { now: L.wait, later: Promise.resolve({ text: L.no }) };
    return { now: L.wait, later: rates().then(function (j) {
      var a = src.c === "EUR" ? 1 : j.r[src.c], b = to === "EUR" ? 1 : j.r[to];
      if (!a || !b) return { text: L.no };
      return { text: K.cap(fill(n === 1 ? L.is1 : L.is, { x: money(n, src.c, true), y: money(n / a * b, to) })) + " " + fill(L.day, { d: K.dayText(fromISO(j.d)) }), src: L.src,
        href: "https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html" };
    }).catch(function () { return { text: L.off }; }) };
  }

  // ---------- Einstieg ----------
  window.livoTravel = function (text, s) {
    W = window.livoPlaces; K = window.livoKit; L = V[LANG]; X = W && W.use();
    if (!K || !L || !X || typeof livoDates === "undefined") return null;
    var q = s.replace(/ı/g, "i").replace(/ς/g, "σ"), r;
    if (L.sun.test(q) && !(L.sunNot && L.sunNot.test(q)) && !K.birthdayAsked(s)) r = sun(text, q);
    else if (L.call.test(q)) r = call(text, s, q);
    else r = currency(text, s);
    if (r) W.clear(); // eine frühere Rückfrage nach dem Ort verfällt
    return r;
  };
  window.livoTravelTools = { sunTimes: sunTimes, mentions: function (t) { K = window.livoKit; return mentions(moneyText(t)); }, moneyText: function (t) { K = window.livoKit; return moneyText(t); } }; // für Tests
})();
