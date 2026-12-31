// heylivo: Kalenderfragen an "Frag Livo" - gerechnet auf dem Gerät, ohne Internet und ohne KI, in allen 10 Sprachen.
// Seit 19.12.2026. Neben den Fragen zu den Fristen (greeting.js) beantwortet Livo:
//  - Datum und Wochentag: "Welches Datum ist heute?", "Welcher Wochentag ist der 24. Dezember?", "Welcher Tag ist in 90 Tagen?"
//  - Rechnen mit Daten: "Was ist 3 Monate vor dem 31. Dezember?", "Welches Datum war vor 30 Tagen?",
//    "Wie viele Tage liegen zwischen dem 1. März und dem 15. Juli?", "Wie viele Tage noch bis zum 1. März?"
//  - Kalenderwoche: "Welche Kalenderwoche haben wir?", "Wann ist KW 12?"
//  - Feiertage (Land wie in "Jahr im Blick"): "Ist morgen ein Feiertag?", "Wann ist der nächste Feiertag?", "Welche Feiertage sind im Mai?"
//  - Besondere Tage (KNOWN): "Wann ist Ostern?", "Wie viele Tage noch bis Weihnachten?", "Wann ist Muttertag?"
//  - Uhrzeit, auch anderswo: "Wie spät ist es?", "Wie spät ist es in New York?" (Zeitzonen kennt der Browser)
//  - Zeitumstellung: "Wann wird die Uhr umgestellt?" (gerechnet für die Zeitzone des Geräts)
//  - Monatslänge, Schaltjahr: "Wie viele Tage hat der Februar?", "Ist 2028 ein Schaltjahr?"
// livoAnswer (greeting.js) fragt zuerst livoFacts(text, s): Text = Antwort (wird gesprochen), null = keine Kalenderfrage
// (dann wie bisher), { text } = Frage zu den Fristen an einem besonderen Tag ("Was steht an Weihnachten an?", "Habe ich an
// Heiligabend Zeit?"): der Tag wird als Datum eingesetzt und die Frage wie gewohnt beantwortet.
// Erkannt wird auf dem vereinfachten Text q (klein, ohne Akzente; "ı" -> "i", "ς" -> "σ"). Rechnen mit Daten liest den Text
// wie die Spracheingabe (extract, LEX in voice.js).
// Nutzt livoKit (greeting.js), extract/prepare/lowerOf/foldText/alt/altKeys (voice.js), holidayMap/holidayCountry/
// HOLIDAY_DEFAULT/HOLIDAYS/easterSunday/nthWeekday (holidays.js), today/addDays/addMonths/toISO/fromISO (app.js).
// Muss in index.html NACH greeting.js geladen werden.

(function () {
  function p2(n) { return (n < 10 ? "0" : "") + n; }

  // ---------- Texte und Muster je Sprache ----------
  // time = Frage nach der Uhrzeit, tfill = Füllwörter darin ("jetzt", "bitte"), preps = Wörter vor einem Ort ("in der"),
  // prepTok = Ort folgt, aber unbekannt. clock = Uhrzeit kurz, verbal = als Satzteil ("son las …"; sonst wie clock).
  // dst = Zeitumstellung (dstFwd/dstBack: nach Sommer- bzw. Winterzeit gefragt). leap = Schaltjahr, mlen = Monatslänge,
  // kw = Kalenderwoche, hol = Feiertag (holMany = mehrere, holNext = der nächste), until = "wie viele Tage (bis)",
  // betweenRe = zwei Daten (auf dem Text der Spracheingabe), dateq = Frage nach Datum/Wochentag.
  // after/before/agoPre/agoPost/units = Rechnen ("14 Tage nach …", "vor 30 Tagen"), on = Datum mit Wochentag im Satz.
  var T = {
    de: {
      time: /wie spat|wie ?viel uhr|welche uhrzeit (ist es|haben wir)|(aktuelle|genaue) uhrzeit|^uhrzeit/,
      tfill: "jetzt gerade eigentlich genau bitte livo hey hallo denn aktuell momentan es ist mal hier bei uns da sag mir haben wir",
      preps: ["in der", "in den", "im", "in", "auf"], prepTok: "in im auf", // "auf Bali", "auf Kreta"
      clock: function (h, m) { return h + (m ? ":" + p2(m) : "") + " Uhr"; },
      now: "Es ist {t}.", place: "{P} ist es jetzt {t}.", placeDay: "{P} ist es jetzt {wd}, {t}.",
      unknown: "Diesen Ort kenne ich leider nicht. Frag mich zum Beispiel nach New York, London oder Tokio.",
      dst: /zeitumstellung|sommerzeit|winterzeit|normalzeit|uhr(en)? (wird |werden )?(um|zuruck|vor)gestellt|uhr(en)? (um|zuruck|vor)stellen|stell\S* (wir |man )?die uhr(en)? (um|vor|zuruck)/,
      dstFwd: /sommerzeit|vorgestellt|vorstellen|(^|\s)vor(\s|$)/, dstBack: /winterzeit|normalzeit|zuruck/,
      dstT: { fwd: "Die Uhr wird {on} vorgestellt: von {a} auf {b}.", back: "Die Uhr wird {on} zurückgestellt: von {a} auf {b}.", none: "In deiner Zeitzone wird die Uhr nicht umgestellt." },
      leap: /schaltjahr/, leapT: { yes: "Ja, {y} ist ein Schaltjahr – der Februar hat 29 Tage.", no: "Nein, {y} ist kein Schaltjahr. Das nächste ist {y2}." },
      mlen: /wie ?viele tage hat/, mlenT: "{m} hat {n} Tage.", ylenT: "Das Jahr {y} hat {n} Tage.",
      kw: /kalenderwoche|(^|\s)kw ?\d|(^|\s)kw(\s|$)|welche woche (ist|haben wir)|wievielte woche/, kwNum: /(kalenderwoche|kw) ?(\d{1,2})/,
      kwT: { now: "Wir haben Kalenderwoche {n}, {span}.", date: "Der {d} liegt in Kalenderwoche {n}.", of: "Kalenderwoche {n}: {span}." },
      hol: /feiertag/, holMany: /feiertage/, holNext: /nachste|kommende/,
      holT: { yesDate: "Ja, {rel} ist ein Feiertag: {name}.", yesName: "Ja, {rel} ist ein Feiertag, {on}.", no: "Nein, {rel} ist kein landesweiter Feiertag.",
        next: "Der nächste Feiertag ist {name}, {rel}, {on}.", today: "Heute ist ein Feiertag: {name}.", head: "Feiertage, {p}", headNext: "Die nächsten Feiertage",
        none: "keine", more: "{n} weitere", relDate: "der {d}", relToday: "heute", relTomorrow: "morgen" },
      until: /wie ?viele (tage|wochen)|wie lange (noch|bis|dauert es)|wie lang noch|in wie ?vielen tagen|tage (noch )?bis/,
      betweenRe: [/zwischen (.+?) und (.+)/, /(?:vom|von|ab) (.+?) bis (?:zum |zur )?(.+)/],
      untilT: "Bis {d} sind es noch {n} Tage.", agoT: "{D} war vor {n} Tagen.",
      betweenT: "Vom {a} bis zum {b} sind es {n} {days}.", between1T: "Vom {a} bis zum {b} ist es 1 Tag.",
      dateq: /datum|wochentag|welche[nmr]? tag|was fur ein tag|(der|den) wievielte|welchen tag haben wir/,
      dateT: { today: "Heute ist {f}.", tomorrow: "Morgen ist {f}.", yesterday: "Gestern war {f}.", is: "Das ist {f}.", was: "Das war {f}.",
        wd: "Der {d} ist ein {wd}.", wdWas: "Der {d} war ein {wd}." },
      knownT: { is: "{name} ist {rel}, {on}.", far: "{name} ist {on}.", was: "{name} war {on}.", today: "Heute ist {mid}!", noDate: "Dafür habe ich leider noch kein Datum." },
      on: function (f) { return "am " + f; }, days: function (n) { return n === 1 ? "Tag" : "Tage"; },
      after: ["nach dem", "nach", "ab dem", "ab"], before: ["vor dem", "vor"], agoPre: ["vor"], agoPost: [],
      units: { d: ["tage", "tagen", "tag"], w: ["wochen", "woche"], m: ["monate", "monaten", "monat"], y: ["jahre", "jahren", "jahr"] },
      nowW: /heute|jetzt/, orthTag: "orthodox", arts: ["der", "die", "das"], adv: { erst: 1, zweit: 2, dritt: 3, viert: 4 }
    },
    en: {
      time: /what time is it|what'?s the time|what is the time|(current|local) time|time is it|tell me the time|time now/,
      tfill: "now right currently exactly please livo hey hi tell me it is here the at moment",
      preps: ["in the", "in"], prepTok: "in at",
      clock: function (h, m) { return (h % 12 || 12) + (m ? ":" + p2(m) : "") + " " + (h < 12 ? "a.m." : "p.m."); },
      now: "It's {t}.", place: "{P} it's {t}.", placeDay: "{P} it's {t} on {wd}.",
      unknown: "Sorry, I don't know that place. Try New York, London or Tokyo, for example.",
      dst: /daylight sav|clocks? (go|goes|change|changes|spring|fall|move|moves)|time change|change the clocks?|summer time|winter time|(^|\s)(dst|bst)(\s|$)/,
      dstFwd: /forward|spring|summer|start/, dstBack: /(^|\s)back|winter|(^|\s)end/,
      dstT: { fwd: "The clocks go forward {on}, from {a} to {b}.", back: "The clocks go back {on}, from {a} to {b}.", none: "The clocks don't change in your time zone." },
      leap: /leap year/, leapT: { yes: "Yes, {y} is a leap year – February has 29 days.", no: "No, {y} is not a leap year. The next one is {y2}." },
      mlen: /how many days (are there )?in|how many days (does|has)/, mlenT: "{m} has {n} days.", ylenT: "{y} has {n} days.",
      kw: /week number|calendar week|(which|what) week (of the year|is it|are we|is)/, kwNum: /(week|week number|calendar week) (\d{1,2})/,
      kwT: { now: "It's week {n}, {span}.", date: "{D} is in week {n}.", of: "Week {n}: {span}." },
      hol: /(public|bank|national) holiday|holidays?(\s|$)/, holNot: /(my|our|your) holiday|holiday (trip|booking|flight|home|let|rental)/,
      holMany: /holidays/, holNext: /next|upcoming/,
      holT: { yesDate: "Yes, {rel} is a public holiday: {name}.", yesName: "Yes, {rel} is a public holiday, {on}.", no: "No, {rel} is not a nationwide public holiday.",
        next: "The next public holiday is {name}, {rel}, {on}.", today: "Today is a public holiday: {name}.", head: "Public holidays, {p}", headNext: "The next public holidays",
        none: "none", more: "{n} more", relDate: "{d}", relToday: "today", relTomorrow: "tomorrow" },
      until: /how many (days|weeks)|how long (until|till|before|to go|is it (until|till))|days (until|till|left|to go)/,
      betweenRe: [/between (.+?) and (.+)/, /from (.+?) (?:to|until|till) (.+)/],
      untilT: "{n} days to go until {d}.", agoT: "{D} was {n} days ago.",
      betweenT: "There are {n} {days} between {a} and {b}.", between1T: "There is 1 day between {a} and {b}.",
      dateq: /what'?s the date|what is the date|what date|which date|today'?s date|the date today|what day (is it|is today|of the week|is|was|will)|which day (is it|of the week|is)|day of the week|what day does/,
      dateT: { today: "Today is {f}.", tomorrow: "Tomorrow is {f}.", yesterday: "Yesterday was {f}.", is: "That's {f}.", was: "That was {f}.",
        wd: "{D} is a {wd}.", wdWas: "{D} was a {wd}." },
      knownT: { is: "{name} is {rel}, {on}.", far: "{name} is {on}.", was: "{name} was {on}.", today: "Today is {mid}!", noDate: "Sorry, I don't have a date for that yet." },
      on: function (f) { return "on " + f; }, days: function (n) { return n === 1 ? "day" : "days"; },
      after: ["after", "from"], before: ["before", "prior to"], agoPre: [], agoPost: ["ago"],
      units: { d: ["days", "day"], w: ["weeks", "week"], m: ["months", "month"], y: ["years", "year"] },
      nowW: /today|now/, orthTag: "Orthodox", arts: ["the"], adv: { first: 1, second: 2, third: 3, fourth: 4 }
    },
    el: {
      time: /τι ωρα (ειναι|εχουμε|εχει)|ποια ειναι η ωρα|η ωρα τωρα/,
      tfill: "τωρα ακριβωσ παρακαλω livo λιβο γεια μου πεσ εδω ειναι",
      preps: ["στουσ", "στισ", "στην", "στον", "στη", "στο", "στα"], prepTok: "στη στην στο στον στισ στα στουσ σε",
      clock: function (h, m) { return livoKit.atText(p2(h) + ":" + p2(m)).replace(/^στ(ις|η) /, ""); },
      now: "Η ώρα είναι {t}.", place: "{P} η ώρα είναι {t}.", placeDay: "{P} είναι {wd} και η ώρα είναι {t}.",
      unknown: "Δυστυχώς δεν ξέρω αυτό το μέρος. Ρώτα με για παράδειγμα για Νέα Υόρκη, Λονδίνο ή Τόκιο.",
      dst: /αλλαγη (τησ )?ωρασ|αλλαζει η ωρα|αλλαζουμε (την )?ωρα|θερινη ωρα|χειμερινη ωρα|(γυριζουμε|πανε|παμε) (τα )?ρολογια|ρολογια (μπροστα|πισω)/,
      dstFwd: /θεριν|μπροστα/, dstBack: /χειμεριν|πισω/,
      dstT: { fwd: "Τα ρολόγια πάνε μία ώρα μπροστά {on}, από τις {a} στις {b}.", back: "Τα ρολόγια πάνε μία ώρα πίσω {on}, από τις {a} στις {b}.", none: "Στη ζώνη ώρας σου η ώρα δεν αλλάζει." },
      leap: /δισεκτ/, leapT: { yes: "Ναι, το {y} είναι δίσεκτο – ο Φεβρουάριος έχει 29 μέρες.", no: "Όχι, το {y} δεν είναι δίσεκτο. Το επόμενο είναι το {y2}." },
      mlen: /ποσεσ (μερεσ|ημερεσ) εχει/, mlenT: "Ο {m} έχει {n} μέρες.", ylenT: "Το {y} έχει {n} μέρες.",
      kw: /αριθμο\S* εβδομαδασ|ημερολογιακη εβδομαδα|ποια εβδομαδα (του ετουσ|του χρονου|ειναι|εχουμε|ειμαστε)|εβδομαδα του (ετουσ|χρονου)/, kwNum: /εβδομαδα (\d{1,2})/,
      kwT: { now: "Είμαστε στην εβδομάδα {n} του έτους, {span}.", date: "Η {d} είναι στην εβδομάδα {n} του έτους.", of: "Εβδομάδα {n}: {span}." },
      hol: /αργι/, holMany: /αργιεσ/, holNext: /επομεν/,
      holT: { yesDate: "Ναι, {rel} είναι αργία: {name}.", yesName: "Ναι, {rel} είναι αργία, {on}.", no: "Όχι, {rel} δεν είναι επίσημη αργία.",
        next: "Η επόμενη αργία είναι {name}, {rel}, {on}.", today: "Σήμερα είναι αργία: {name}.", head: "Αργίες, {p}", headNext: "Οι επόμενες αργίες",
        none: "καμία", more: "άλλες {n}", relDate: "η {d}", relToday: "σήμερα", relTomorrow: "αύριο" },
      until: /ποσεσ (μερεσ|ημερεσ|εβδομαδεσ)|σε ποσεσ (μερεσ|ημερεσ)|ποσο (μενει|καιρο εχει)|ποσεσ μενουν/,
      betweenRe: [/(?:αναμεσα|μεταξυ) (?:σε |στην |στη |στισ |στο )?(.+?) και (.+)/, /απο (.+?) (?:μεχρι|εωσ|ωσ) (.+)/],
      untilT: "Μέχρι {d} μένουν {n} μέρες.", agoT: "{D} ήταν πριν από {n} μέρες.",
      betweenT: "Από {a} έως {b} είναι {n} {days}.",
      dateq: /τι ημερομηνια|ποια ημερομηνια|ημερομηνια (εχουμε|ειναι)|τι μερα (ειναι|εχουμε|πεφτει|ηταν|θα ειναι)|ποια μερα (ειναι|πεφτει|ηταν)|ποσεσ (του μηνα|εχει ο μηνασ|εχουμε)|ημερα τησ εβδομαδασ/,
      dateT: { today: "Σήμερα είναι {f}.", tomorrow: "Αύριο είναι {f}.", yesterday: "Χθες ήταν {f}.", is: "Είναι {f}.", was: "Ήταν {f}.",
        wd: "Η {d} είναι {wd}.", wdWas: "Η {d} ήταν {wd}." },
      knownT: { is: "{name} είναι {rel}, {on}.", far: "{name} είναι {on}.", was: "{name} ήταν {on}.", today: "{name} είναι σήμερα!", noDate: "Δυστυχώς δεν έχω ακόμα ημερομηνία γι' αυτό." },
      // "το Σάββατο", "τη Δευτέρα" (ohne -ν vor δ), sonst "την Κυριακή / Τρίτη / Τετάρτη / Πέμπτη / Παρασκευή"
      on: function (f) { return (/^σάββατο/i.test(f) ? "το " : /^δευτέρα/i.test(f) ? "τη " : "την ") + f; }, days: function (n) { return n === 1 ? "μέρα" : "μέρες"; },
      after: ["μετά από", "μετά την", "μετά τις", "μετά το", "μετά"], before: ["πριν από", "πριν την", "πριν τις", "πριν το", "πριν"], agoPre: ["πριν από", "πριν"], agoPost: [],
      units: { d: ["μέρες", "ημέρες", "μέρα", "ημέρα"], w: ["εβδομάδες", "εβδομάδα", "βδομάδες", "βδομάδα"], m: ["μήνες", "μήνα", "μήνας"], y: ["χρόνια", "χρόνο", "χρόνος", "έτη", "έτος"] },
      nowW: /σημερα|τωρα/, orthTag: "", arts: ["η", "ο", "το", "τα", "οι"], adv: {}
    },
    es: {
      time: /que hora (es|son)|la hora (actual|exacta)|hora actual|que horas son/,
      tfill: "ahora mismo exactamente por favor livo hey oye dime es son aqui ya",
      preps: ["en el", "en la", "en"], prepTok: "en",
      clock: function (h, m) { return livoKit.atText(p2(h) + ":" + p2(m)).replace(/^a /, ""); },
      verbal: function (h, m) {
        return livoKit.atText(p2(h) + ":" + p2(m)).replace(/^a las /, "son las ").replace(/^a la una/, "es la una").replace(/^a medianoche/, "es medianoche");
      },
      now: "{V}.", place: "{P} {v}.", placeDay: "{P} es {wd} y {v}.",
      unknown: "Lo siento, no conozco ese lugar. Prueba, por ejemplo, con Nueva York, Londres o Tokio.",
      dst: /cambio de hora|cambia la hora|cambiar (la hora|el reloj|los relojes)|horario de (verano|invierno)|hora de (verano|invierno)|se (adelanta|atrasa)n? (la hora|los relojes|el reloj)/,
      dstFwd: /verano|adelant/, dstBack: /invierno|atras/,
      dstT: { fwd: "Los relojes se adelantan {on}: de {a} a {b}.", back: "Los relojes se atrasan {on}: de {a} a {b}.", none: "En tu zona horaria no se cambia la hora." },
      leap: /bisiest/, leapT: { yes: "Sí, {y} es bisiesto: febrero tiene 29 días.", no: "No, {y} no es bisiesto. El próximo es {y2}." },
      mlen: /cuantos dias tiene/, mlenT: "{m} tiene {n} días.", ylenT: "{y} tiene {n} días.",
      kw: /numero de (la )?semana|semana del ano|que semana (es|estamos|del ano)|en que semana (estamos|cae)/, kwNum: /semana (?:numero )?(\d{1,2})/,
      kwT: { now: "Estamos en la semana {n} del año, {span}.", date: "El {d} cae en la semana {n} del año.", of: "Semana {n}: {span}." },
      hol: /festivo|feriado/, holMany: /festivos|feriados/, holNext: /proxim|siguiente/,
      holT: { yesDate: "Sí, {rel} es festivo: {name}.", yesName: "Sí, {rel} es festivo, {on}.", no: "No, {rel} no es festivo nacional.",
        next: "El próximo festivo es {name}, {rel}, {on}.", today: "Hoy es festivo: {name}.", head: "Festivos, {p}", headNext: "Los próximos festivos",
        none: "ninguno", more: "{n} más", relDate: "el {d}", relToday: "hoy", relTomorrow: "mañana" },
      until: /cuantos dias|cuantas semanas|cuanto (falta|queda)|cuanto tiempo (falta|queda)|en cuantos dias|dentro de cuantos dias/,
      betweenRe: [/entre (?:el )?(.+?) y (?:el )?(.+)/, /(?:del|desde el|desde) (.+?) (?:al|hasta el|hasta) (.+)/],
      untilT: "Faltan {n} días para el {d}.", agoT: "El {d} fue hace {n} días.",
      betweenT: "Entre el {a} y el {b} hay {n} {days}.",
      dateq: /que fecha|cual es la fecha|fecha de hoy|que dia (es|sera|cae|fue|era|de la semana)|dia de la semana|a cuantos estamos/,
      dateT: { today: "Hoy es {f}.", tomorrow: "Mañana es {f}.", yesterday: "Ayer fue {f}.", is: "Es el {f}.", was: "Fue el {f}.",
        wd: "El {d} es {wd}.", wdWas: "El {d} fue {wd}." },
      knownT: { is: "{name} es {rel}, {on}.", far: "{name} es {on}.", was: "{name} fue {on}.", today: "¡Hoy es {mid}!", noDate: "Lo siento, todavía no tengo fecha para eso." },
      on: function (f) { return "el " + f; }, days: function (n) { return n === 1 ? "día" : "días"; },
      after: ["después del", "después de", "tras el", "tras"], before: ["antes del", "antes de"], agoPre: ["hace"], agoPost: [],
      units: { d: ["días", "día"], w: ["semanas", "semana"], m: ["meses", "mes"], y: ["años", "año"] },
      nowW: /hoy|ahora/, orthTag: "ortodoxa", arts: ["el", "la", "los", "las"], adv: { primer: 1, segund: 2, tercer: 3, cuart: 4 }
    },
    fr: {
      time: /quelle heure (est-il|il est|est il)|l.heure (actuelle|qu.il est|exacte)|heure qu.il est/,
      tfill: "maintenant actuellement exactement s'il te plait vous plait livo hey dis-moi dis moi est-il il est ici",
      preps: ["aux", "au", "a", "en"], prepTok: "a au aux en",
      clock: function (h, m) { return h + " h" + (m ? " " + p2(m) : ""); },
      now: "Il est {t}.", place: "{P}, il est {t}.", placeDay: "{P}, on est {wd} et il est {t}.",
      unknown: "Je ne connais malheureusement pas cet endroit. Essayez par exemple New York, Londres ou Tokyo.",
      dst: /changement d.heure|change(r)? d.heure|heure d.(ete|hiver)|(avance|recule)(r)? (l.heure|les montres|les horloges)/,
      dstFwd: /ete|avanc/, dstBack: /hiver|recul/,
      dstT: { fwd: "On avance l'heure {on} : de {a} à {b}.", back: "On recule l'heure {on} : de {a} à {b}.", none: "Dans votre fuseau horaire, l'heure ne change pas." },
      leap: /bissextile/, leapT: { yes: "Oui, {y} est une année bissextile : février compte 29 jours.", no: "Non, {y} n'est pas une année bissextile. La prochaine est {y2}." },
      mlen: /combien de jours (y a-t-il )?(en|dans|a|compte)|combien de jours compte/, mlenT: "{m} compte {n} jours.", ylenT: "L'année {y} compte {n} jours.",
      kw: /numero de (la )?semaine|semaine numero|quelle semaine (sommes|est|de l.annee|on est)|semaine de l.annee/, kwNum: /semaine (?:numero |n )?(\d{1,2})/,
      kwT: { now: "Nous sommes en semaine {n}, {span}.", date: "Le {d} tombe en semaine {n}.", of: "Semaine {n} : {span}." },
      hol: /ferie/, holMany: /jours feries/, holNext: /prochain/,
      holT: { yesDate: "Oui, {rel} est un jour férié : {name}.", yesName: "Oui, {rel} est un jour férié, {on}.", no: "Non, {rel} n'est pas un jour férié national.",
        next: "Le prochain jour férié est {name}, {rel}, {on}.", today: "Aujourd'hui est un jour férié : {name}.", head: "Jours fériés, {p}", headNext: "Les prochains jours fériés",
        none: "aucun", more: "{n} autres", relDate: "le {d}", relToday: "aujourd'hui", relTomorrow: "demain" },
      until: /combien de (jours|semaines)|dans combien de|combien de temps (avant|jusqu|reste)/,
      betweenRe: [/entre (?:le )?(.+?) et (?:le )?(.+)/, /(?:du|depuis le) (.+?) (?:au|jusqu' au) (.+)/],
      untilT: "Il reste {n} jours avant le {d}.", agoT: "Le {d}, c'était il y a {n} jours.",
      betweenT: "Entre le {a} et le {b}, il y a {n} {days}.",
      dateq: /quelle date|quel jour (sommes|est|on est|tombe|sera|etait|de la semaine)|jour de la semaine|date d.aujourd|on est le combien|quelle est la date|le combien/,
      dateT: { today: "Aujourd'hui, nous sommes le {f}.", tomorrow: "Demain, nous serons le {f}.", yesterday: "Hier, nous étions le {f}.", is: "C'est le {f}.", was: "C'était le {f}.",
        wd: "Le {d} est un {wd}.", wdWas: "Le {d} était un {wd}." },
      knownT: { is: "{name} est {rel}, {on}.", far: "{name} est {on}.", was: "{name} était {on}.", today: "Aujourd'hui, c'est {mid} !", noDate: "Je n'ai malheureusement pas encore de date pour cela." },
      on: function (f) { return "le " + f; }, days: function (n) { return n === 1 ? "jour" : "jours"; },
      after: ["après le", "après"], before: ["avant le", "avant"], agoPre: ["il y a"], agoPost: [],
      units: { d: ["jours", "jour"], w: ["semaines", "semaine"], m: ["mois"], y: ["années", "année", "ans", "an"] },
      nowW: /aujourd|maintenant/, orthTag: "orthodoxe", arts: ["le", "la", "les", "l'"], adv: { premier: 1, deuxi: 2, second: 2, troisi: 3, quatri: 4 }
    },
    it: {
      time: /che ore sono|che ora e|che ora sono|l.ora (attuale|esatta)|ora esatta/,
      tfill: "adesso ora esattamente per favore livo ehi dimmi sono e qui",
      preps: ["nella", "negli", "nel", "ad", "in", "a"], prepTok: "a in ad nel nella negli",
      clock: function (h, m) { return h + ":" + p2(m); },
      verbal: function (h, m) {
        return h === 1 ? "è l'una" + (m ? " e " + m : "") : h === 0 ? "è mezzanotte" + (m ? " e " + m : "") : "sono le " + h + (m ? ":" + p2(m) : "");
      },
      now: "{V}.", place: "{P} {v}.", placeDay: "{P} è {wd} e {v}.",
      unknown: "Purtroppo non conosco questo posto. Prova per esempio con New York, Londra o Tokyo.",
      dst: /cambio (dell.)?ora|cambia l.ora|ora legale|ora solare|spostare (le lancette|l.orologio)|lancette (avanti|indietro)/,
      dstFwd: /legale|avanti/, dstBack: /solare|indietro/,
      dstT: { fwd: "Le lancette vanno avanti di un'ora {on}: dalle {a} alle {b}.", back: "Le lancette vanno indietro di un'ora {on}: dalle {a} alle {b}.", none: "Nel tuo fuso orario l'ora non cambia." },
      leap: /bisestile/, leapT: { yes: "Sì, il {y} è bisestile: febbraio ha 29 giorni.", no: "No, il {y} non è bisestile. Il prossimo è il {y2}." },
      mlen: /quanti giorni (ha|ci sono (a|in))/, mlenT: "{m} ha {n} giorni.", ylenT: "Il {y} ha {n} giorni.",
      kw: /numero (della )?settimana|settimana numero|che settimana (e|siamo|dell.anno)|settimana dell.anno|in che settimana/, kwNum: /settimana (?:numero |n )?(\d{1,2})/,
      kwT: { now: "Siamo nella settimana {n} dell'anno, {span}.", date: "{A}{d} è nella settimana {n} dell'anno.", of: "Settimana {n}: {span}." },
      hol: /festivit|giorn\S* festiv|(^|\s)festiv|(?:^|\s)(?:primo|\d{1,2}) [a-z]+ (?:e|sara) festa$/, holMany: /quali|le festivita|giorni festivi|festivi(\s|$)/, holNext: /prossim/,
      holT: { yesDate: "Sì, {rel} è un giorno festivo: {name}.", yesName: "Sì, {rel} è un giorno festivo, {on}.", no: "No, {rel} non è un giorno festivo nazionale.",
        next: "La prossima festività è {name}, {rel}, {on}.", today: "Oggi è un giorno festivo: {name}.", head: "Festività, {p}", headNext: "Le prossime festività",
        none: "nessuna", more: "altre {n}", relDate: "{art}{d}", relToday: "oggi", relTomorrow: "domani" },
      until: /quanti giorni|quante settimane|quanto manca|tra quanti giorni|fra quanti giorni/,
      betweenRe: [/(?:tra|fra) (?:il |l' ?)?(.+?) e (?:il |l' ?)?(.+)/, /dal(?:l' ?)? (.+?) al(?:l' ?)? (.+)/],
      untilT: "Mancano {n} giorni a {d}.", agoT: "{A}{d} era {n} giorni fa.",
      betweenT: "Tra {aa}{a} e {bb}{b} ci sono {n} giorni.", between1T: "Tra {aa}{a} e {bb}{b} c'è 1 giorno.",
      dateq: /che data|quale data|che giorno (e|sara|cade|era|della settimana)|giorno della settimana|quanti ne abbiamo|la data di oggi/,
      dateT: { today: "Oggi è {f}.", tomorrow: "Domani è {f}.", yesterday: "Ieri era {f}.", is: "È {f}.", was: "Era {f}.",
        wd: "{A}{d} è {wd}.", wdWas: "{A}{d} era {wd}." },
      knownT: { is: "{name} è {rel}, {on}.", far: "{name} è {on}.", was: "{name} era {on}.", today: "Oggi è {mid}!", noDate: "Purtroppo non ho ancora una data per questo." },
      on: function (f) { return f; }, days: function (n) { return n === 1 ? "giorno" : "giorni"; },
      after: ["dopo il", "dopo l'", "dopo"], before: ["prima del", "prima dell'", "prima di"], agoPre: [], agoPost: ["fa"],
      units: { d: ["giorni", "giorno"], w: ["settimane", "settimana"], m: ["mesi", "mese"], y: ["anni", "anno"] },
      nowW: /oggi|adesso/, orthTag: "ortodossa", arts: ["il", "la", "lo", "l'", "i", "gli", "le"], adv: { prim: 1, second: 2, terz: 3, quart: 4 }
    },
    nl: {
      time: /hoe laat is het|hoe laat zijn we|wat is de tijd|huidige tijd|hoe laat (nu|in)/,
      tfill: "nu precies alsjeblieft alstublieft livo hey hoi zeg eens is het hier daar",
      preps: ["in"], prepTok: "in",
      clock: function (h, m) { return h + (m ? ":" + p2(m) : "") + " uur"; },
      now: "Het is {t}.", place: "{P} is het nu {t}.", placeDay: "{P} is het nu {wd}, {t}.",
      unknown: "Die plaats ken ik helaas niet. Vraag bijvoorbeeld naar New York, Londen of Tokio.",
      dst: /(klok|klokken) (verzet|vooruit|achteruit|gaat|gaan|om|verzetten|wordt|worden)|zomertijd|wintertijd|tijdsverandering|tijdswissel|wisseling van de tijd/,
      dstFwd: /zomertijd|vooruit/, dstBack: /wintertijd|achteruit/,
      dstT: { fwd: "De klok gaat {on} een uur vooruit: van {a} naar {b}.", back: "De klok gaat {on} een uur achteruit: van {a} naar {b}.", none: "In jouw tijdzone verandert de klok niet." },
      leap: /schrikkeljaar/, leapT: { yes: "Ja, {y} is een schrikkeljaar: februari heeft 29 dagen.", no: "Nee, {y} is geen schrikkeljaar. Het volgende is {y2}." },
      mlen: /hoeveel dagen (heeft|telt|zitten er in)/, mlenT: "{m} heeft {n} dagen.", ylenT: "{y} heeft {n} dagen.",
      kw: /weeknummer|welke week (is het|zitten we|van het jaar|zijn we)|week van het jaar|in welke week/, kwNum: /week ?(?:nummer )?(\d{1,2})/,
      kwT: { now: "Het is week {n}, {span}.", date: "{D} valt in week {n}.", of: "Week {n}: {span}." },
      hol: /feestdag/, holMany: /feestdagen/, holNext: /volgende|eerstvolgende|komende/,
      holT: { yesDate: "Ja, {rel} is een feestdag: {name}.", yesName: "Ja, {rel} is een feestdag, {on}.", no: "Nee, {rel} is geen nationale feestdag.",
        next: "De volgende feestdag is {name}, {rel}, {on}.", today: "Vandaag is het een feestdag: {name}.", head: "Feestdagen, {p}", headNext: "De volgende feestdagen",
        none: "geen", more: "nog {n}", relDate: "{d}", relToday: "vandaag", relTomorrow: "morgen" },
      until: /hoeveel (dagen|weken)|hoe lang (nog|tot|duurt het)|over hoeveel dagen|nog hoeveel dagen/,
      betweenRe: [/tussen (.+?) en (.+)/, /van (.+?) tot (?:en met )?(.+)/],
      untilT: "Nog {n} dagen tot {d}.", agoT: "{D} was {n} dagen geleden.",
      betweenT: "Tussen {a} en {b} zitten {n} dagen.", between1T: "Tussen {a} en {b} zit 1 dag.",
      dateq: /welke datum|wat is de datum|datum van vandaag|welke dag (is het|valt|is|was|wordt)|wat voor dag|dag van de week|de hoeveelste/,
      dateT: { today: "Vandaag is het {f}.", tomorrow: "Morgen is het {f}.", yesterday: "Gisteren was het {f}.", is: "Dat is {f}.", was: "Dat was {f}.",
        wd: "{D} is een {wd}.", wdWas: "{D} was een {wd}." },
      knownT: { is: "{name} is {rel}, {on}.", far: "{name} is {on}.", was: "{name} was {on}.", today: "Vandaag is het {mid}!", noDate: "Daarvoor heb ik helaas nog geen datum." },
      on: function (f) { return "op " + f; }, days: function (n) { return n === 1 ? "dag" : "dagen"; },
      after: ["na"], before: ["voor"], agoPre: [], agoPost: ["geleden"],
      units: { d: ["dagen", "dag"], w: ["weken", "week"], m: ["maanden", "maand"], y: ["jaren", "jaar"] },
      nowW: /vandaag|(^|\s)nu(\s|$)/, orthTag: "orthodox", arts: ["de", "het"], adv: { eerste: 1, tweede: 2, derde: 3, vierde: 4 }
    },
    pl: {
      time: /ktora (jest )?godzina|jaka (jest )?godzina|godzina teraz|ktora godz/,
      tfill: "teraz dokladnie prosze livo hej powiedz jest tu tutaj mi",
      preps: ["we", "w"], prepTok: "w we",
      clock: function (h, m) { return h + ":" + p2(m); },
      now: "Jest {t}.", place: "{P} jest {t}.", placeDay: "{P} jest {wd}, godzina {t}.",
      unknown: "Niestety nie znam tego miejsca. Zapytaj na przykład o Nowy Jork, Londyn albo Tokio.",
      dst: /zmian\S* czasu|zmieniamy czas|przestawi\S* (zegar\S*|czas)|czas (letni|zimowy)|zmiana na czas/,
      dstFwd: /letni|do przodu/, dstBack: /zimowy|do tylu/,
      dstT: { fwd: "Zegarki przestawiamy o godzinę do przodu {on}: z {a} na {b}.", back: "Zegarki przestawiamy o godzinę do tyłu {on}: z {a} na {b}.", none: "W twojej strefie czasowej czas się nie zmienia." },
      leap: /przestepn/, leapT: { yes: "Tak, {y} to rok przestępny – luty ma 29 dni.", no: "Nie, {y} nie jest rokiem przestępnym. Następny będzie {y2}." },
      mlen: /ile dni ma/, mlenT: "{m} ma {n} dni.", ylenT: "Rok {y} ma {n} dni.",
      kw: /numer tygodnia|ktory (mamy |jest )?tydzien|tydzien roku|w ktorym tygodniu/, kwNum: /tydzien (?:numer |nr )?(\d{1,2})/,
      kwT: { now: "Mamy {n}. tydzień roku, {span}.", date: "{D} to {n}. tydzień roku.", of: "Tydzień {n}: {span}." },
      hol: /(^|\s)swieto(\s|$)|swieta (w|panstwowe|ustawowe)|jakie (sa )?swieta|dzien wolny|dniem wolnym|dni wolne|dni wolnych|ustawowo wolny/,
      holMany: /swieta (w|panstwowe|ustawowe)|jakie (sa )?swieta|dni wolne|dni wolnych/, holNext: /najblizsz|nastepn/,
      holT: { yesDate: "Tak, {rel} to dzień wolny od pracy: {name}.", yesName: "Tak, {rel} to dzień wolny od pracy, {on}.", no: "Nie, {rel} to nie jest dzień ustawowo wolny od pracy.",
        next: "Najbliższe święto to {name}, {rel}, {on}.", today: "Dziś jest dzień wolny od pracy: {name}.", head: "Święta, {p}", headNext: "Najbliższe święta",
        none: "brak", more: "{n} innych", relDate: "{d}", relToday: "dziś", relTomorrow: "jutro" },
      until: /ile (dni|tygodni)|ile (zostalo|pozostalo)|za ile dni|jak dlugo (do|jeszcze)/,
      betweenRe: [/miedzy (.+?) a (.+)/, /od (.+?) do (.+)/],
      untilT: "{D} – za {n} dni.", agoT: "{D} – {n} dni temu.",
      betweenT: "Od {a} do {b} jest {n} {days}.",
      dateq: /jaka (jest )?(dzisiaj |dzis )?data|ktorego (dzis|dzisiaj|jest|mamy)|jaki (jest |mamy |to )?(dzisiaj |dzis |jutro )?dzien|dzien tygodnia|w jaki dzien/,
      dateT: { today: "Dziś jest {f}.", tomorrow: "Jutro jest {f}.", yesterday: "Wczoraj: {f}.", is: "To {f}.", was: "{F}.",
        wd: "{D} to {wd}.", wdWas: "{D}: {wd}." },
      knownT: { is: "{name} – {rel}, {on}.", far: "{name} – {on}.", was: "{name} – {on}.", today: "Dziś: {name}!", noDate: "Niestety nie mam jeszcze daty dla tego dnia." },
      on: function (f) { return f.replace(/^(\S+?)(,|\s)/, function (_, w, sep) { return (PL_ACC[w.toLowerCase()] || w) + sep; }); },
      days: function (n) { return n === 1 ? "dzień" : "dni"; },
      after: ["po"], before: ["przed"], agoPre: [], agoPost: ["temu"],
      units: { d: ["dni", "dzień", "dnia"], w: ["tygodni", "tygodnie", "tydzień", "tygodnia"], m: ["miesięcy", "miesiące", "miesiąc", "miesiąca"], y: ["lat", "lata", "rok", "roku"] },
      nowW: /dzis|teraz/, orthTag: "prawosławna", arts: [], adv: { pierwsz: 1, drug: 2, trzec: 3, czwart: 4 }
    },
    pt: {
      time: /que horas sao|que horas e|que hora e|hora (atual|certa)|horas sao/,
      tfill: "agora exatamente por favor livo ola diz-me diz me sao e aqui ja",
      preps: ["nos", "nas", "em", "no", "na"], prepTok: "em no na nos nas",
      clock: function (h, m) { return h + ":" + p2(m); },
      // "é meia-noite e 9", "é uma e 5", "são 9:09"
      verbal: function (h, m) {
        if (h === 0) return "é meia-noite" + (m ? " e " + m : "");
        if (h === 1) return "é uma" + (m ? " e " + m : " hora");
        return "são " + (m ? h + ":" + p2(m) : h + " horas");
      },
      now: "{V}.", place: "{P} {v}.", placeDay: "{P} é {wd} e {v}.",
      unknown: "Infelizmente não conheço esse lugar. Experimente, por exemplo, Nova Iorque, Londres ou Tóquio.",
      dst: /mudanca (da|de) hora|muda(r)? a hora|horario de (verao|inverno)|hora de (verao|inverno)|(adiantar|atrasar) (os )?relogios|relogios (adiantam|atrasam|mudam)/,
      dstFwd: /verao|adiant/, dstBack: /inverno|atras/,
      dstT: { fwd: "Os relógios adiantam uma hora {on}: das {a} para as {b}.", back: "Os relógios atrasam uma hora {on}: das {a} para as {b}.", none: "No seu fuso horário a hora não muda." },
      leap: /bissext/, leapT: { yes: "Sim, {y} é bissexto: fevereiro tem 29 dias.", no: "Não, {y} não é bissexto. O próximo é {y2}." },
      mlen: /quantos dias tem/, mlenT: "{m} tem {n} dias.", ylenT: "{y} tem {n} dias.",
      kw: /numero da semana|semana do ano|que semana (e|estamos|do ano)|em que semana/, kwNum: /semana (?:numero |n )?(\d{1,2})/,
      kwT: { now: "Estamos na semana {n} do ano, {span}.", date: "O dia {d} é na semana {n} do ano.", of: "Semana {n}: {span}." },
      hol: /feriado/, holMany: /feriados/, holNext: /proxim/,
      holT: { yesDate: "Sim, {rel} é feriado: {name}.", yesName: "Sim, {rel} é feriado, {on}.", no: "Não, {rel} não é feriado nacional.",
        next: "O próximo feriado é {name}, {rel}, {on}.", today: "Hoje é feriado: {name}.", head: "Feriados, {p}", headNext: "Os próximos feriados",
        none: "nenhum", more: "mais {n}", relDate: "o dia {d}", relToday: "hoje", relTomorrow: "amanhã" },
      until: /quantos dias|quantas semanas|quanto (falta|tempo falta)|daqui a quantos dias|dentro de quantos dias/,
      betweenRe: [/entre (?:o dia |o )?(.+?) e (?:o dia |o )?(.+)/, /(?:desde|de) (.+?) (?:a|ate) (.+)/],
      untilT: "Faltam {n} dias para {d}.", agoT: "O dia {d} foi há {n} dias.",
      betweenT: "Entre {a} e {b} há {n} {days}.",
      dateq: /que data|qual (e )?a data|data de hoje|que dia (e|sera|calha|cai|foi|da semana)|dia da semana|a quantos estamos/,
      dateT: { today: "Hoje é {f}.", tomorrow: "Amanhã é {f}.", yesterday: "Ontem foi {f}.", is: "É {f}.", was: "Foi {f}.",
        wd: "O dia {d} é {wd}.", wdWas: "O dia {d} foi {wd}." },
      knownT: { is: "{name} é {rel}, {on}.", far: "{name} é {on}.", was: "{name} foi {on}.", today: "Hoje é {mid}!", noDate: "Infelizmente ainda não tenho data para isso." },
      on: function (f) { return (/^(sábado|domingo)/i.test(f) ? "no " : "na ") + f; }, days: function (n) { return n === 1 ? "dia" : "dias"; },
      after: ["depois de", "depois do", "depois da", "após o", "após"], before: ["antes de", "antes do", "antes da"], agoPre: ["há"], agoPost: [],
      units: { d: ["dias", "dia"], w: ["semanas", "semana"], m: ["meses", "mês"], y: ["anos", "ano"] },
      nowW: /hoje|agora/, orthTag: "ortodoxa", arts: ["o", "a", "os", "as"], adv: { primeir: 1, segund: 2, terceir: 3, quart: 4 }
    },
    tr: {
      time: /saat kac(\s|$)|saat ne(\s|$)|su an saat|simdi saat|saat simdi/,
      tfill: "simdi su an tam lutfen livo hey bana soyle acaba",
      preps: [], prepTok: "",
      clock: function (h, m) { return h + ":" + p2(m); },
      now: "Saat {t}.", place: "{P} saat {t}.", placeDay: "{P} {wd}, saat {t}.",
      unknown: "Maalesef bu yeri bilmiyorum. Örneğin New York, Londra ya da Tokyo'yu sorabilirsin.",
      dst: /saatler( \S+){0,3} (ileri|geri)|(ileri|geri) al[iı]n|saat degisikligi|yaz saati|kis saati|saatler ne zaman degis/,
      dstFwd: /ileri|yaz saati/, dstBack: /geri|kis saati/,
      dstT: { fwd: "Saatler {on} bir saat ileri alınıyor: saat {a}, {b} oluyor.", back: "Saatler {on} bir saat geri alınıyor: saat {a}, {b} oluyor.", none: "Senin saat diliminde saatler değişmiyor." },
      leap: /artik yil/, leapT: { yes: "Evet, {y} artık yıl: şubat 29 gün çekiyor.", no: "Hayır, {y} artık yıl değil. Bir sonraki {y2}." },
      mlen: /kac gun (ceker|var|surer)|kac gundur|kac gun(\s|$)/, mlenT: "{m}: {n} gün.", ylenT: "{y} yılı {n} gün çeker.",
      kw: /kacinci hafta|hafta numaras|yilin kacinci/, kwNum: /(\d{1,2}) ?hafta/,
      kwT: { now: "Yılın {n}. haftasındayız, {span}.", date: "{D} yılın {n}. haftasında.", of: "{n}. hafta: {span}." },
      hol: /resmi tatil|bayram|tatil gunu/, holMany: /tatiller|bayramlar|hangi (resmi )?tatil/, holNext: /sonraki|(^|\s)ilk|yaklasan|gelecek/,
      holT: { yesDate: "Evet, {rel} resmî tatil: {name}.", yesName: "Evet, {rel} resmî tatil, {on}.", no: "Hayır, {rel} resmî tatil değil.",
        next: "Sıradaki resmî tatil {name}, {rel}, {on}.", today: "Bugün resmî tatil: {name}.", head: "Resmî tatiller, {p}", headNext: "Sıradaki resmî tatiller",
        none: "yok", more: "{n} tane daha", relDate: "{d}", relToday: "bugün", relTomorrow: "yarın" },
      until: /kac gun kal|kac gun var|ne kadar (kaldi|var)|kac hafta (kal|var)|kac gun sonra/,
      betweenRe: [/(.+?) ile (.+?) aras/],
      untilT: "{d} tarihine {n} gün var.", agoT: "{D} {n} gün önceydi.",
      betweenT: "{A2} ile {b} arasında {n} gün var.",
      dateq: /tarih|hangi gun|haftanin hangi gunu|ayin kaci|bugun ayin|gunlerden ne/,
      dateT: { today: "Bugün {f}.", tomorrow: "Yarın {f}.", yesterday: "Dün: {f}.", is: "{F}.", was: "{F}.",
        wd: "{D} {wd} gününe denk geliyor.", wdWas: "{D} {wd} gününe denk geldi." },
      knownT: { is: "{name} {rel}, {on}.", far: "{name}: {on}.", was: "{name}: {on}.", today: "Bugün {name}!", noDate: "Maalesef bunun için henüz bir tarihim yok." },
      on: function (f) { return f + " günü"; }, days: function () { return "gün"; },
      after: ["sonra"], before: ["önce"], agoPre: [], agoPost: ["önce"],
      units: { d: ["gün"], w: ["hafta"], m: ["ay"], y: ["yıl", "sene"] },
      nowW: /bugun|simdi/, orthTag: "Ortodoks", arts: [], adv: {}
    }
  };
  // Füllwörter in "Wie viele Tage noch bis zum TÜV?" - sonst findet "bis" zufällig eine andere Frist
  var UNTIL_STOP = {
    de: "noch bis zum zur dem den der die das tage tag wochen sind es", en: "until till left to go the days day before is it there are",
    el: "μεχρι μενουν μενει το τον την τα τισ μερεσ", es: "para el la los las faltan quedan hasta dias", fr: "avant le la les jusqu reste il jours",
    it: "a al alla allo mancano fino giorni", nl: "nog tot de het dagen", pl: "do zostalo pozostalo dni", pt: "para o a os as faltam ate dias", tr: "kaldi var gun kac"
  };
  var PL_ACC = { "poniedziałek": "w poniedziałek", "wtorek": "we wtorek", "środa": "w środę", "czwartek": "w czwartek",
    "piątek": "w piątek", "sobota": "w sobotę", "niedziela": "w niedzielę" };
  // Orthodoxes Ostern ausdrücklich gefragt ("orthodoxes Ostern", "Greek Easter"); auf Griechisch ist es immer gemeint
  var ORTHO = /orthodox|ortodo|prawoslawn|ortodoks|griech|greek|grecqu|griego|griega|greca|greco|grieks|greck|grego|grega/;

  // ---------- Orte für die Uhrzeit (alle Sprachen gemischt; Wortanfang, Endungen erlaubt: "w Nowym Jorku", "Londra'da") ----------
  var E = "(?=[\\s'?!.,;:]|$)"; // kurze Namen nur als ganzes Wort
  var PLACES = [
    ["America/New_York", "new york|nueva york|nova york|nova iorque|nowy jork|nowym jorku|nowego jorku|νεα υορκη|νεασ υορκησ|usa|u s a|vereinigten? staaten|amerika|america|united states|estados unidos|etats-unis|etats unis|stati uniti|verenigde staten|stan\\S* zjednoczon|ηπα|αμερικη|abd" + E + "|boston|βοστωνη|washington|ουασινγκτον|miami|μαιαμι|florida|φλοριντα|philadelphia|atlanta"],
    ["America/Chicago", "chicago|chicagu|σικαγο|sikago|texas|teksas|τεξασ|houston|dallas"],
    ["America/Denver", "denver|colorado"],
    ["America/Los_Angeles", "los angeles|λοσ αντζελεσ|kalifornien|californi|kaliforni|καλιφορνια|san francisco|sao francisco|san francisco|σαν φρανσισκο|seattle|las vegas|λασ βεγκασ"],
    ["America/Toronto", "toronto|τοροντο|kanad|canada|καναδα|montreal|μοντρεαλ|ottawa"],
    ["America/Mexico_City", "mexiko|mexico|messico|meksyk|μεξικο|meksika|ciudad de mexico|cidade do mexico"],
    ["America/Sao_Paulo", "sao paulo|san paolo|σαο παολο|brasil|brazil|bresil|brazyli|βραζιλια|brezilya|rio de janeiro"],
    ["America/Argentina/Buenos_Aires", "buenos aires|μπουενοσ αιρεσ|argentin|αργεντινη|arjantin"],
    ["Europe/London", "london|londres|londra|londyn|londen|λονδινο|england|inghilterra|angleterre|inglaterra|angli|engeland|αγγλια|ingiltere|grossbritannien|großbritannien|great britain|britain|uk" + E + "|united kingdom|regno unito|royaume-uni|royaume uni|reino unido|wielk\\S* brytani|verenigd koninkrijk|ηνωμενο βασιλειο|βρετανια|birlesik krallik|schottland|scotland|escocia|ecosse|scozia|szkocj|schotland|σκωτια|iskocya|manchester|liverpool|edinburgh"],
    ["Europe/Dublin", "dublin|δουβλινο|irland|ireland|irlanda|irlande|ierland|ιρλανδια"],
    ["Europe/Lisbon", "lissabon|lisbon|lisboa|lisbonne|lisbona|lizbon|λισαβονα|portugal|portogallo|portugali|πορτογαλια|portekiz|porto" + E],
    ["Europe/Madrid", "madrid|madryt|madryc|μαδριτη|spanien|spain|espana|espagne|spagna|hiszpani|spanje|ισπανια|ispanya|espanha|barcelon|βαρκελωνη|mallorca|malaga|sevilla|valencia"],
    ["Europe/Paris", "paris|parigi|paryz|parijs|παρισι|frankreich|france|francia|francj|frankrijk|γαλλια|fransa|franca" + E],
    ["Europe/Brussels", "brussel|bruxelles|bruselas|bruxelas|bruksel|βρυξελλεσ|belgi|βελγιο|belcika|belgica"],
    ["Europe/Amsterdam", "amsterdam|amesterdao|αμστερνταμ|niederlande|netherlands|nederland|pays-bas|pays bas|paises bajos|paesi bassi|holandi|holland|olanda|ολλανδια|hollanda|holanda|paises baixos|rotterdam"],
    ["Europe/Berlin", "berlin|berlijn|berlim|βερολινο|deutschland|germany|alemania|allemagne|germania|niemcz|niemcy|duitsland|γερμανια|almanya|alemanha|munchen|munich|monaco di baviera|hamburg|frankfurt|koln|cologne|stuttgart|dusseldorf"],
    ["Europe/Vienna", "wien|wenen|vienna|vienne|viena|wieden|wiedn|βιεννη|viyana|osterreich|austri|autriche|oostenrijk|αυστρια|avusturya|salzburg"],
    ["Europe/Zurich", "zurich|zurigo|zurique|zurych|ζυριχη|zurih|schweiz|switzerland|suiza|suisse|svizzera|szwajcari|zwitserland|ελβετια|isvicre|suica|genf|geneva|geneve|ginevra|bern" + E + "|basel"],
    ["Europe/Rome", "rom" + E + "|rome|roma" + E + "|rzym|ρωμη|italien|italy|italia|italie|wlosz|wloch|ιταλια|italya|mailand|milan|milano|mediolan|neapel|napoli|naples"],
    ["Europe/Warsaw", "warschau|warsaw|varsovi|varsavia|warszaw|βαρσοβια|varsova|polen|poland|polonia|pologne|polsce|polska|polonya|πολωνια|krakau|krakow|cracovia|gdansk|danzig|breslau|wroclaw"],
    ["Europe/Prague", "prag" + E + "|praag|prague|praga|pradze|πραγα|tschechien|czech|chequia|tchequie|cechia|czechach|czechy|tsjechie|τσεχια|cekya"],
    ["Europe/Budapest", "budapest|budapeszt|βουδαπεστη|ungarn|hungary|hungria|hongrie|ungheria|wegrzech|wegry|hongarije|ουγγαρια|macaristan"],
    ["Europe/Oslo", "norweg|norway|noruega|norvege|norvegia|noorwegen|νορβηγια|norvec|oslo"],
    ["Europe/Stockholm", "schweden|sweden|suecia|suede|svezia|szwecj|zweden|σουηδια|isvec|stockholm|sztokholm|estocolmo|stoccolma|στοκχολμη"],
    ["Europe/Copenhagen", "danemark|denmark|dinamarca|danimarca|dani(a|i)" + E + "|denemarken|δανια|danimarka|kopenhag|copenhag|copenaghen|κοπεγχαγη"],
    ["Europe/Helsinki", "finnland|finland|finlandi|finlande|φινλανδια|helsinki|ελσινκι"],
    ["Europe/Bucharest", "ruman|romania|roumanie|rumuni|roemenie|ρουμανια|romanya|romenia|bukarest|bucharest|bucarest|bukareszt|βουκουρεστι|buku?res"],
    ["Europe/Sofia", "bulgari|bulgarie|βουλγαρια|sofia" + E + "|σοφια|sofya"],
    ["Europe/Belgrade", "serbi|servie|σερβια|sirbistan|servia|belgrad|βελιγραδι"],
    ["Europe/Zagreb", "kroatie|kroatien|croatia|croacia|croatie|croazia|chorwacj|κροατια|hirvatistan|zagreb|ζαγκρεμπ"],
    ["Europe/Tirane", "albani|αλβανια|arnavutluk|tirana|τιρανα"],
    ["Europe/Athens", "athen|aten|atina|αθηνα|griechenland|greece|grecia|grece|grecj|griekenland|ελλαδα|yunanistan|thessaloniki|θεσσαλονικη|saloniki|selanik|kreta|crete|creta|κρητη|rhodos|rhodes|ροδο"],
    ["Asia/Nicosia", "nikosia|nicosia|nicosie|nikozj|lefkosa|λευκωσια|zypern|cyprus|chipre|chypre|cipro|cypr|κυπρο|kibris|limassol|λεμεσο"],
    ["Europe/Istanbul", "istanbul|istambul|istanboel|estambul|stambul|κωνσταντινουπολη|ιστανμπουλ|turkei|turkey|turquia|turquie|turchia|turcj|turkije|τουρκια|turkiye|ankara|izmir|antalya|αγκυρα|σμυρνη"],
    ["Europe/Moscow", "moskau|moscow|moscu|moscou|moscovo|moskou|mosca|moskw|μοσχα|moskova|russland|russia|rusia|russie|rosj|rusland|ρωσια|rusya|sankt petersburg|st petersburg"],
    ["Europe/Kiev", "kiew|kyiv|kiev|kijow|κιεβο|ukrain|ucrania|ucraina|oekraine|ουκρανια|ukrayna"],
    ["Asia/Baku", "aserbaidschan|azerbaijan|azerbaiyan|azerbaidjan|azerbaigian|azerbejdzan|azerbeidzjan|αζερμπαιτζαν|azerbaycan|azerbaijao|baku" + E],
    ["Africa/Casablanca", "marokko|morocco|marruecos|maroc|marocco|marok|μαροκο|marrocos|fas" + E + "|casablanca|rabat|marrakesch|marrakech|marrakesh"],
    ["Africa/Cairo", "kairo|cairo|caire|kair" + E + "|kairze|καιρο|kahire|agypten|egypt|egipt|egypte|egitto|αιγυπτο|misir|egito"],
    ["Asia/Dubai", "dubai|dubaj|ντουμπαι|emirat|emirad|εμιρατα|emirlik|abu dhabi"],
    ["Asia/Kolkata", "indien|india|inde" + E + "|indii|indiach|indie" + E + "|ινδια|hindistan|delhi|neu-delhi|nova deli|δελχι|mumbai|bombay|bangalore"],
    ["Asia/Bangkok", "bangkok|banguecoque|μπανγκοκ|thailand|tailandia|thailande|tajlandi|ταυλανδη|tayland|phuket|πουκετ"],
    ["Asia/Singapore", "singapur|singapore|singapour|cingapura|σιγκαπουρη"],
    ["Asia/Jakarta", "indonesi|indonezj|ινδονησια|endonezya|jakarta"],
    ["Asia/Makassar", "bali" + E + "|μπαλι"],
    ["Pacific/Honolulu", "hawai" + E + "|hawaii|χαβαη|havai|havaii|honolulu"],
    ["Asia/Hong_Kong", "hongkong|hong kong|χονγκ κονγκ"],
    ["Asia/Shanghai", "peking|beijing|pekin|pechino|pequim|πεκινο|china|chine|cina" + E + "|chinach|chiny|κινα|cin" + E + "|shanghai|szanghaj|σαγκαη"],
    ["Asia/Tokyo", "tokio|tokyo|toquio|τοκιο|japan|japon|giappone|japao|ιαπωνια|osaka|kyoto"],
    ["Asia/Seoul", "seoul|seul|σεουλ|sudkorea|sud-korea|south korea|corea del sur|coree du sud|corea del sud|korei poludniowej|korea poludniowa|zuid-korea|νοτια κορεα|guney kore|coreia do sul|korea" + E + "|corea" + E + "|coree" + E],
    ["Australia/Sydney", "sydney|sidney|σιδνει|australi|αυστραλια|avustralya|canberra"],
    ["Australia/Melbourne", "melbourne|μελβουρνη"],
    ["Australia/Perth", "perth"],
    ["Pacific/Auckland", "auckland|οκλαντ|neuseeland|new zealand|nueva zelanda|nouvelle-zelande|nouvelle zelande|nuova zelanda|now\\S* zelandi|nieuw-zeeland|nieuw zeeland|νεα ζηλανδια|yeni zelanda|nova zelandia|wellington"],
    ["America/Paramaribo", "suriname|surinam|σουριναμ|paramaribo"],
    ["Africa/Johannesburg", "johannesburg|joanesburgo|γιοχανεσμπουργκ|sudafrika|south africa|sudafrica|afrique du sud|rpa" + E + "|zuid-afrika|νοτια αφρικη|guney afrika|africa do sul|kapstadt|kaapstad|cape town|ciudad del cabo|cidade do cabo|citta del capo"]
  ];
  // Weitere Städte aus der Zeitzonen-Liste des Browsers ("Lima", "Denver", "Helsinki"); diese Namen sind auch Wörter
  var TZ_SKIP = { nome: 1, regina: 1, easter: 1, troll: 1, palmer: 1, davis: 1, casey: 1, vostok: 1, mawson: 1, eucla: 1, creston: 1, monaco: 1 };
  var tzExtra = null;
  function tzList() {
    if (tzExtra) return tzExtra;
    tzExtra = [];
    try {
      (Intl.supportedValuesOf ? Intl.supportedValuesOf("timeZone") : []).forEach(function (z) {
        var key = livoKit.plain(z.split("/").pop().replace(/_/g, " "));
        if (key.length >= 4 && !TZ_SKIP[key] && /^[a-z ]+$/.test(key)) tzExtra.push([z, key]);
      });
    } catch (e) {}
    return tzExtra;
  }

  // ---------- Besondere Tage ----------
  // d(y, c) = Datum im Jahr y (c.orth = orthodoxes Ostern, c.c = Land, c.n = welcher Advent); ez = hängt an Ostern.
  // re = Muster je Sprache (auf q), n = Name im Satz (am Satzanfang; mit Artikel, wo die Sprache ihn braucht).
  // Reihenfolge zählt: Heiligabend vor Weihnachten, Ostermontag vor Ostern, Pfingstmontag vor Pfingsten,
  // Mariä Himmelfahrt vor Christi Himmelfahrt, Silvester vor Neujahr.
  function fx(m, d) { return function (y) { return new Date(y, m - 1, d); }; }
  function ez(off) { return function (y, c) { var e = easterSunday(y, c.orth); return new Date(e.getFullYear(), e.getMonth(), e.getDate() + off); }; }
  function bayram(name) {
    return function (y) {
      var list = (typeof HOLIDAYS !== "undefined" && HOLIDAYS.TR && HOLIDAYS.TR.dates && HOLIDAYS.TR.dates[name]) || [];
      for (var i = 0; i < list.length; i++) {
        if (+list[i].slice(0, 4) !== y) continue;
        if (i === 0 || toISO(addDays(fromISO(list[i]), -1)) !== list[i - 1]) return fromISO(list[i]); // erster Tag
      }
      return null;
    };
  }
  function mothers(y, c) {
    var C = c.c;
    if (C === "ES" || C === "PT") return nthWeekday(y, 4, 1, 0);
    if (C === "PL") return new Date(y, 4, 26);
    if (C === "GB") return ez(-21)(y, { orth: false });
    if (C === "FR") {
      var d = nthWeekday(y, 4, -1, 0), pent = ez(49)(y, { orth: false });
      return d.getTime() === pent.getTime() ? nthWeekday(y, 5, 1, 0) : d;
    }
    return nthWeekday(y, 4, 2, 0);
  }
  function fathers(y, c) {
    var C = c.c;
    if (C === "DE") return ez(39)(y, { orth: false });
    if (C === "AT") return nthWeekday(y, 5, 2, 0);
    if (C === "CH") return nthWeekday(y, 5, 1, 0);
    if (C === "IT" || C === "ES" || C === "PT") return new Date(y, 2, 19);
    if (C === "PL") return new Date(y, 5, 23);
    return nthWeekday(y, 5, 3, 0);
  }
  function advent(y, c) { var x = new Date(y, 11, 25); return addDays(x, -((x.getDay() || 7) + 21) + 7 * ((c.n || 1) - 1)); }
  var KNOWN = [
    { d: fx(12, 24), re: { de: "heilig(abend|en abend)|weihnachtsabend", en: "christmas eve", el: "παραμονη (των )?χριστουγενν", es: "nochebuena|vispera de navidad",
        fr: "veille de noel|reveillon de noel", it: "vigilia di natale", nl: "kerstavond", pl: "wigili", pt: "vespera de natal|consoada", tr: "noel arifesi" },
      n: { de: "Heiligabend", en: "Christmas Eve", el: "Η παραμονή των Χριστουγέννων", es: "Nochebuena", fr: "Le réveillon de Noël", it: "La Vigilia di Natale",
        nl: "Kerstavond", pl: "Wigilia", pt: "A Consoada", tr: "Noel arifesi" } },
    { d: fx(12, 26), re: { de: "zweite[nr]? weihnachts(feier)?tag|2 weihnachts(feier)?tag|stephanstag|stefanitag", en: "boxing day|st stephen", el: "συναξη (τησ )?θεοτοκου|δευτερη μερα (των )?χριστουγενν",
        es: "san esteban", fr: "saint.etienne", it: "santo stefano", nl: "tweede kerstdag", pl: "drugi dzien (swiat|bozego)" },
      n: { de: "Der 2. Weihnachtstag", en: "Boxing Day", el: "Η Σύναξη της Θεοτόκου", es: "San Esteban", fr: "La Saint-Étienne", it: "Santo Stefano",
        nl: "Tweede Kerstdag", pl: "Drugi dzień świąt" } },
    { d: fx(12, 25), re: { de: "weihnacht|erste[nr]? weihnachtstag", en: "christmas|xmas", el: "χριστουγενν", es: "navidad", fr: "noel", it: "natale",
        nl: "kerst", pl: "boze narodzenie|bozego narodzenia|swieta bozego|gwiazdk|do swiat", pt: "natal", tr: "noel" },
      n: { de: "Weihnachten", en: "Christmas", el: "Τα Χριστούγεννα", es: "Navidad", fr: "Noël", it: "Natale", nl: "Kerstmis", pl: "Boże Narodzenie", pt: "O Natal", tr: "Noel" } },
    { d: fx(12, 31), re: { de: "silvester", en: "new year'?s eve|new years eve", el: "παραμονη (τησ )?πρωτοχρονι", es: "nochevieja", fr: "saint.sylvestre|reveillon du (nouvel an|jour de l.an)",
        it: "san silvestro|ultimo dell.anno|vigilia di capodanno", nl: "oudejaars|oud en nieuw", pl: "sylwest", pt: "passagem de ano|vespera de ano novo|reveillon", tr: "yilbasi gecesi|yeni yil gecesi" },
      n: { de: "Silvester", en: "New Year's Eve", el: "Η παραμονή της Πρωτοχρονιάς", es: "Nochevieja", fr: "La Saint-Sylvestre", it: "San Silvestro",
        nl: "Oudejaarsavond", pl: "Sylwester", pt: "A passagem de ano", tr: "Yılbaşı gecesi" } },
    { d: fx(1, 1), re: { de: "neujahr", en: "new year'?s day|new years day|new year'?s$|new year$", el: "πρωτοχρονι", es: "ano nuevo", fr: "nouvel an|jour de l.an",
        it: "capodanno", nl: "nieuwjaar", pl: "nowy rok|nowego roku", pt: "ano novo", tr: "yilbasi|yeni yil" },
      n: { de: "Neujahr", en: "New Year's Day", el: "Η Πρωτοχρονιά", es: "Año Nuevo", fr: "Le jour de l'An", it: "Capodanno", nl: "Nieuwjaarsdag",
        pl: "Nowy Rok", pt: "O Ano Novo", tr: "Yılbaşı" } },
    { d: fx(1, 6), re: { de: "heilige(n)? drei konige|dreikonig", en: "epiphany", el: "θεοφανει|(^|\\s)φωτα", es: "dia de reyes|reyes magos|epifania", fr: "epiphanie",
        it: "epifania|befana", nl: "driekoningen", pl: "trzech krol", pt: "dia de reis|epifania" },
      n: { de: "Heilige Drei Könige", en: "Epiphany", el: "Τα Θεοφάνεια", es: "El Día de Reyes", fr: "L'Épiphanie", it: "L'Epifania", nl: "Driekoningen",
        pl: "Święto Trzech Króli", pt: "O Dia de Reis" } },
    { d: fx(2, 14), re: { de: "valentin", en: "valentine", el: "βαλεντιν", es: "san valentin", fr: "saint.valentin", it: "san valentino", nl: "valentijn", pl: "walentyn",
        pt: "sao valentim|dia dos namorados", tr: "sevgililer gunu" },
      n: { de: "Der Valentinstag", en: "Valentine's Day", el: "Η γιορτή του Αγίου Βαλεντίνου", es: "San Valentín", fr: "La Saint-Valentin", it: "San Valentino",
        nl: "Valentijnsdag", pl: "Walentynki", pt: "O Dia dos Namorados", tr: "Sevgililer Günü" } },
    { d: ez(-52), ez: 1, re: { de: "weiberfastnacht", pl: "tlusty czwartek" }, n: { de: "Weiberfastnacht", pl: "Tłusty czwartek" } },
    { d: ez(-47), ez: 1, re: { de: "faschingsdienstag|fastnachtsdienstag|veilchendienstag", en: "shrove tuesday|pancake day|mardi gras|carnival", es: "martes de carnaval|carnaval",
        fr: "mardi gras|carnaval", it: "martedi grasso|carnevale", pl: "ostatki", pt: "terca-feira de carnaval|terca feira de carnaval|entrudo|carnaval" },
      n: { de: "Der Faschingsdienstag", en: "Shrove Tuesday", es: "El martes de Carnaval", fr: "Mardi gras", it: "Il martedì grasso", pl: "Ostatki", pt: "O Carnaval" } },
    { d: ez(-48), ez: 1, re: { de: "rosenmontag|karneval|fasching|fastnacht", nl: "carnaval" }, n: { de: "Der Rosenmontag", nl: "Carnaval (maandag)" } },
    { d: ez(-48), ez: 1, orth: 1, re: { el: "καθαρα δευτερα|αποκρι" }, n: { el: "Η Καθαρά Δευτέρα" } },
    { d: ez(-46), ez: 1, re: { de: "aschermittwoch", en: "ash wednesday", es: "miercoles de ceniza", fr: "mercredi des cendres", it: "mercoledi delle ceneri", nl: "aswoensdag",
        pl: "popielec|srod\\S* popielcow", pt: "quarta-feira de cinzas|quarta feira de cinzas" },
      n: { de: "Aschermittwoch", en: "Ash Wednesday", es: "El Miércoles de Ceniza", fr: "Le mercredi des Cendres", it: "Il mercoledì delle Ceneri", nl: "Aswoensdag",
        pl: "Popielec", pt: "A Quarta-feira de Cinzas" } },
    // Palmsonntag = Beginn der Karwoche ("¿Cuándo es Semana Santa?")
    { d: ez(-7), ez: 1, re: { de: "palmsonntag|karwoche", en: "palm sunday|holy week", el: "κυριακη των βαιων|βαιων|μεγαλη εβδομαδα", es: "domingo de ramos|semana santa",
        fr: "rameaux|semaine sainte", it: "domenica delle palme|settimana santa", nl: "palmzondag|goede week|stille week", pl: "niedziela palmowa|wielki tydzien",
        pt: "domingo de ramos|semana santa" },
      n: { de: "Der Palmsonntag", en: "Palm Sunday", el: "Η Κυριακή των Βαΐων", es: "El Domingo de Ramos", fr: "Le dimanche des Rameaux", it: "La Domenica delle Palme",
        nl: "Palmzondag", pl: "Niedziela Palmowa", pt: "O Domingo de Ramos" } },
    { d: ez(-3), ez: 1, re: { de: "grundonnerstag", en: "maundy thursday|holy thursday", el: "μεγαλη πεμπτη", es: "jueves santo", fr: "jeudi saint", it: "giovedi santo",
        nl: "witte donderdag", pl: "wielki czwartek", pt: "quinta-feira santa|quinta feira santa" },
      n: { de: "Gründonnerstag", en: "Maundy Thursday", el: "Η Μεγάλη Πέμπτη", es: "El Jueves Santo", fr: "Le jeudi saint", it: "Il Giovedì Santo", nl: "Witte Donderdag",
        pl: "Wielki Czwartek", pt: "A Quinta-feira Santa" } },
    { d: ez(-2), ez: 1, re: { de: "karfreitag", en: "good friday", el: "μεγαλη παρασκευη", es: "viernes santo", fr: "vendredi saint", it: "venerdi santo", nl: "goede vrijdag",
        pl: "wielki piatek", pt: "sexta-feira santa|sexta feira santa" },
      n: { de: "Karfreitag", en: "Good Friday", el: "Η Μεγάλη Παρασκευή", es: "El Viernes Santo", fr: "Le vendredi saint", it: "Il Venerdì Santo", nl: "Goede Vrijdag",
        pl: "Wielki Piątek", pt: "A Sexta-feira Santa" } },
    { d: ez(1), ez: 1, re: { de: "ostermontag", en: "easter monday", el: "δευτερα του πασχα|λαμπροδευτερα", es: "lunes de pascua", fr: "lundi de paques", it: "pasquetta|lunedi dell.angelo",
        nl: "tweede paasdag|paasmaandag", pl: "poniedzialek wielkanocny|lany poniedzialek|smigus" },
      n: { de: "Der Ostermontag", en: "Easter Monday", el: "Η Δευτέρα του Πάσχα", es: "El Lunes de Pascua", fr: "Le lundi de Pâques", it: "La Pasquetta",
        nl: "Tweede Paasdag", pl: "Poniedziałek Wielkanocny" } },
    { d: ez(0), ez: 1, re: { de: "ostern|oster(sonntag|fest|tag)", en: "easter", el: "πασχα|λαμπρη", es: "pascua|domingo de resurreccion", fr: "paques", it: "pasqua",
        nl: "pasen|paaszondag|eerste paasdag", pl: "wielkan", pt: "pascoa", tr: "paskalya" },
      n: { de: "Ostern", en: "Easter", el: "Το Πάσχα", es: "La Pascua", fr: "Pâques", it: "Pasqua", nl: "Pasen", pl: "Wielkanoc", pt: "A Páscoa", tr: "Paskalya" } },
    { d: fx(8, 15), re: { de: "maria himmelfahrt|mariae himmelfahrt", en: "assumption", el: "δεκαπενταυγουστο|κοιμηση (τησ )?θεοτοκου", es: "asuncion", fr: "assomption",
        it: "ferragosto|assunzione", nl: "maria.tenhemelopneming|maria hemelvaart", pl: "wniebowziec|matki boskiej zielnej", pt: "assuncao" },
      n: { de: "Mariä Himmelfahrt", en: "Assumption Day", el: "Ο Δεκαπενταύγουστος", es: "La Asunción", fr: "L'Assomption", it: "Ferragosto",
        nl: "Maria-Tenhemelopneming", pl: "Wniebowzięcie NMP", pt: "A Assunção" } },
    { d: ez(39), ez: 1, re: { de: "himmelfahrt", en: "ascension", el: "αναληψη", es: "ascension", fr: "ascension", it: "ascensione", nl: "hemelvaart", pl: "wniebowstapien",
        pt: "ascensao" },
      n: { de: "Christi Himmelfahrt", en: "Ascension Day", el: "Η Ανάληψη", es: "La Ascensión", fr: "L'Ascension", it: "L'Ascensione", nl: "Hemelvaartsdag",
        pl: "Wniebowstąpienie", pt: "A Ascensão" } },
    { d: ez(50), ez: 1, re: { de: "pfingstmontag", en: "whit monday", el: "αγιου πνευματ|αγιο πνευμα", es: "lunes de pentecostes", fr: "lundi de pentecote",
        it: "lunedi di pentecoste", nl: "tweede pinksterdag|pinkstermaandag" },
      n: { de: "Der Pfingstmontag", en: "Whit Monday", el: "Του Αγίου Πνεύματος", es: "El Lunes de Pentecostés", fr: "Le lundi de Pentecôte",
        it: "Il Lunedì di Pentecoste", nl: "Tweede Pinksterdag" } },
    { d: ez(49), ez: 1, re: { de: "pfingst", en: "pentecost|whitsun|whit sunday", el: "πεντηκοστη", es: "pentecostes", fr: "pentecote", it: "pentecoste", nl: "pinkster",
        pl: "zielone swiatki|zeslanie ducha", pt: "pentecostes" },
      n: { de: "Pfingsten", en: "Pentecost", el: "Η Πεντηκοστή", es: "Pentecostés", fr: "La Pentecôte", it: "La Pentecoste", nl: "Pinksteren",
        pl: "Zielone Świątki", pt: "O Pentecostes" } },
    { d: ez(60), ez: 1, re: { de: "fronleichnam", en: "corpus christi", es: "corpus", fr: "fete.dieu", it: "corpus domini", nl: "sacramentsdag", pl: "boze cialo|bozego ciala",
        pt: "corpo de deus" },
      n: { de: "Fronleichnam", en: "Corpus Christi", es: "El Corpus Christi", fr: "La Fête-Dieu", it: "Il Corpus Domini", nl: "Sacramentsdag",
        pl: "Boże Ciało", pt: "O Corpo de Deus" } },
    { d: mothers, re: { de: "muttertag", en: "mother'?s day|mothers day|mothering sunday", el: "γιορτη (τησ )?μητερασ|ημερα (τησ )?μητερασ", es: "dia de la madre",
        fr: "fete des meres", it: "festa della mamma", nl: "moederdag", pl: "dzien matki", pt: "dia da mae", tr: "anneler gunu" },
      n: { de: "Der Muttertag", en: "Mother's Day", el: "Η Γιορτή της Μητέρας", es: "El Día de la Madre", fr: "La fête des Mères", it: "La Festa della mamma",
        nl: "Moederdag", pl: "Dzień Matki", pt: "O Dia da Mãe", tr: "Anneler Günü" } },
    { d: fathers, re: { de: "vatertag", en: "father'?s day|fathers day", el: "γιορτη (του )?πατερα|ημερα (του )?πατερα", es: "dia del padre", fr: "fete des peres",
        it: "festa del papa", nl: "vaderdag", pl: "dzien ojca", pt: "dia do pai", tr: "babalar gunu" },
      n: { de: "Der Vatertag", en: "Father's Day", el: "Η Γιορτή του Πατέρα", es: "El Día del Padre", fr: "La fête des Pères", it: "La Festa del papà",
        nl: "Vaderdag", pl: "Dzień Ojca", pt: "O Dia do Pai", tr: "Babalar Günü" } },
    { d: advent, adv: 1, re: { de: "advent", en: "advent", es: "adviento", fr: "(^|\\s)l.avent|(^|\\s)avent", it: "avvento", nl: "advent", pl: "adwent", pt: "advento" },
      n: { de: ["Der 1. Advent", "Der 2. Advent", "Der 3. Advent", "Der 4. Advent"],
        en: ["The first Sunday of Advent", "The second Sunday of Advent", "The third Sunday of Advent", "The fourth Sunday of Advent"],
        es: ["El primer domingo de Adviento", "El segundo domingo de Adviento", "El tercer domingo de Adviento", "El cuarto domingo de Adviento"],
        fr: ["Le premier dimanche de l'Avent", "Le deuxième dimanche de l'Avent", "Le troisième dimanche de l'Avent", "Le quatrième dimanche de l'Avent"],
        it: ["La prima domenica di Avvento", "La seconda domenica di Avvento", "La terza domenica di Avvento", "La quarta domenica di Avvento"],
        nl: ["De eerste adventszondag", "De tweede adventszondag", "De derde adventszondag", "De vierde adventszondag"],
        pl: ["Pierwsza niedziela Adwentu", "Druga niedziela Adwentu", "Trzecia niedziela Adwentu", "Czwarta niedziela Adwentu"],
        pt: ["O primeiro domingo do Advento", "O segundo domingo do Advento", "O terceiro domingo do Advento", "O quarto domingo do Advento"] } },
    { d: fx(10, 31), re: { de: "halloween", en: "halloween", el: "χαλοουιν|halloween", es: "halloween", fr: "halloween", it: "halloween", nl: "halloween", pl: "halloween",
        pt: "halloween|dia das bruxas", tr: "cadilar bayrami|halloween" },
      n: { de: "Halloween", en: "Halloween", el: "Το Χάλοουιν", es: "Halloween", fr: "Halloween", it: "Halloween", nl: "Halloween", pl: "Halloween", pt: "O Halloween", tr: "Cadılar Bayramı" } },
    { d: fx(10, 31), re: { de: "reformationstag" }, n: { de: "Der Reformationstag" } },
    { d: fx(11, 1), re: { de: "allerheiligen", en: "all saints", es: "todos los santos", fr: "toussaint", it: "ognissanti|tutti i santi", nl: "allerheiligen", pl: "wszystkich swietych",
        pt: "todos os santos" },
      n: { de: "Allerheiligen", en: "All Saints' Day", es: "Todos los Santos", fr: "La Toussaint", it: "Ognissanti", nl: "Allerheiligen", pl: "Wszystkich Świętych",
        pt: "O Dia de Todos os Santos" } },
    { d: fx(11, 11), re: { de: "martinstag|sankt martin|st martin" }, n: { de: "Der Martinstag" } },
    { d: function (y) { return new Date(y, 11, LANG === "nl" ? 5 : 6); }, re: { de: "nikolaus", en: "(saint|st) nicholas", el: "αγιου νικολαου|αγιοσ νικολαοσ", es: "san nicolas",
        fr: "saint.nicolas", it: "san nicola", nl: "sinterklaas|pakjesavond", pl: "mikolajk|swietego mikolaja|sw mikolaja", pt: "sao nicolau" },
      n: { de: "Der Nikolaustag", en: "St Nicholas' Day", el: "Η γιορτή του Αγίου Νικολάου", es: "San Nicolás", fr: "La Saint-Nicolas", it: "San Nicola",
        nl: "Sinterklaasavond", pl: "Mikołajki", pt: "O Dia de São Nicolau" } },
    { d: fx(5, 1), re: { de: "tag der arbeit|maifeiertag", en: "may day", el: "πρωτομαγια", es: "dia del trabaj", fr: "fete du travail", it: "festa (del|dei) lavor",
        nl: "dag van de arbeid", pl: "swieto pracy", pt: "dia do trabalhador", tr: "emek ve dayanisma|isci bayrami" },
      n: { de: "Der Tag der Arbeit", en: "May Day", el: "Η Πρωτομαγιά", es: "El Día del Trabajo", fr: "La fête du Travail", it: "La Festa dei lavoratori",
        nl: "De Dag van de Arbeid", pl: "Święto Pracy", pt: "O Dia do Trabalhador", tr: "Emek ve Dayanışma Günü" } },
    { d: function (y) { return nthWeekday(y, 10, 4, 4); }, re: { de: "thanksgiving", en: "thanksgiving", el: "thanksgiving|ημερα των ευχαριστιων", es: "accion de gracias|thanksgiving",
        fr: "thanksgiving|action de grace", it: "ringraziamento|thanksgiving", nl: "thanksgiving", pl: "dziekczynieni|thanksgiving", pt: "acao de gracas|thanksgiving", tr: "sukran gunu|thanksgiving" },
      n: { de: "Thanksgiving", en: "Thanksgiving", el: "Η Ημέρα των Ευχαριστιών", es: "Acción de Gracias", fr: "Thanksgiving", it: "Il Giorno del Ringraziamento",
        nl: "Thanksgiving", pl: "Święto Dziękczynienia", pt: "O Dia de Ação de Graças", tr: "Şükran Günü" } },
    // Griechenland
    { d: fx(3, 25), re: { el: "εθνικη εορτη|ευαγγελισμ|25η μαρτιου|25ησ μαρτιου" }, n: { el: "Η 25η Μαρτίου" } },
    { d: fx(10, 28), re: { el: "επετειο\\S* του οχι|του οχι|28η οκτωβριου|28ησ οκτωβριου" }, n: { el: "Η επέτειος του «Όχι»" } },
    // Türkei (auch für türkische Familien in anderen Ländern)
    { d: bayram("Ramazan Bayramı"), re: { de: "zuckerfest|ramadanfest|ramazan bayram", en: "eid al.fitr|eid ul.fitr|eid fitr", tr: "ramazan bayram|seker bayram" },
      n: { de: "Das Zuckerfest", en: "Eid al-Fitr", tr: "Ramazan Bayramı" } },
    { d: bayram("Kurban Bayramı"), re: { de: "opferfest|kurban bayram", en: "eid al.adha|eid ul.adha|eid adha", tr: "kurban bayram" },
      n: { de: "Das Opferfest", en: "Eid al-Adha", tr: "Kurban Bayramı" } },
    { d: fx(10, 29), re: { tr: "cumhuriyet bayram" }, n: { tr: "Cumhuriyet Bayramı" } },
    { d: fx(8, 30), re: { tr: "zafer bayram" }, n: { tr: "Zafer Bayramı" } },
    { d: fx(4, 23), re: { tr: "cocuk bayram|ulusal egemenlik|23 nisan" }, n: { tr: "23 Nisan Ulusal Egemenlik ve Çocuk Bayramı" } },
    { d: fx(5, 19), re: { tr: "genclik ve spor|19 mayis" }, n: { tr: "19 Mayıs Atatürk'ü Anma, Gençlik ve Spor Bayramı" } }
  ];
  var knownRe = {};
  function knownFind(q) {
    if (!knownRe[LANG]) knownRe[LANG] = KNOWN.map(function (k) { return k.re[LANG] ? new RegExp(k.re[LANG]) : null; });
    for (var i = 0; i < KNOWN.length; i++) { var re = knownRe[LANG][i], m = re && re.exec(q); if (m) return { k: KNOWN[i], re: re }; }
    return null;
  }

  // ---------- kleine Helfer ----------
  var X, K, S;                     // Texte der Sprache, livoKit, gesprochene Wörter (heute, morgen, in N Tagen)
  function fill(s, v) { return K.fill(s, v); }
  function cap(s) { return K.cap(s); }
  function t0() { return today(); }
  function daysTo(d) { return Math.round((d - t0()) / 864e5); }
  function norm(str) {
    return K.plain(String(str).replace(/[’`´]/g, "'")).replace(/[.,!¡¿?;:"„“”«»()]/g, " ").replace(/\s+/g, " ").trim()
      .replace(/ı/g, "i").replace(/ς/g, "σ");
  }
  function lex() { return typeof LEX !== "undefined" ? LEX[LANG] || LEX.en : null; }
  // Text, wie ihn die Spracheingabe liest (klein, bei manchen Sprachen ohne Akzente)
  function lowText(text) { var L = lex(); return L ? " " + lowerOf(prepare(String(text), L), L) + " " : " " + String(text).toLowerCase() + " "; }
  function lw(w) { var L = lex(); return L ? lowerOf(w, L) : w.toLowerCase(); }
  function fmt(d, o) { return new Intl.DateTimeFormat(LOCALE || LANG, o).format(d); }
  function full(d) { return fmt(d, { weekday: "long", day: "numeric", month: "long", year: "numeric" }); }
  function weekday(d) { return fmt(d, { weekday: "long" }); }
  function itArt(d) { var n = d.getDate(); return n === 8 || n === 11 ? "l'" : "il "; }
  function rel(n) { return n === 0 ? S.today : n === 1 ? S.tomorrow : fill(S.days, { n: n }); }
  function onDay(d) { return X.on(K.dayText(d, true)); }
  // Name mitten im Satz: Artikel klein ("der 4. Advent", "the fourth Sunday of Advent")
  function mid(name) {
    var w = name.split(" ")[0].toLowerCase(), art = X.arts.indexOf(w) >= 0 || (/^l'/i.test(name) && X.arts.indexOf("l'") >= 0);
    return art ? name.charAt(0).toLowerCase() + name.slice(1) : name;
  }
  // Heißt eine eigene Frist so ("Weihnachtsgeschenke kaufen", "Weihnachten bei Oma")? Dann ist sie gemeint, nicht der Feiertag.
  function ownItem(q, re) {
    var m = re.exec(q);
    if (!m || typeof sortedItems !== "function") return false;
    var st = m.index, en = m.index + m[0].length;
    while (st > 0 && q.charAt(st - 1) !== " ") st--;
    while (en < q.length && q.charAt(en) !== " ") en++;
    var word = q.slice(st, en).trim();
    return !!word && sortedItems().some(function (it) { return (" " + norm(K.title(it)) + " ").indexOf(word) >= 0; });
  }
  // Datum aus einem Text: ein besonderer Tag ("Weihnachten") oder wie die Spracheingabe es liest ("1. März", "morgen")
  function dateIn(str) {
    var q = norm(str), kn = knownFind(q);
    if (kn) { var c = ctxFor(kn.k, q), d = knownDate(kn.k, q, c); if (d) return { d: d, noYear: !/(^|\s)(19|20)\d\d(\s|$)/.test(q) }; }
    var x = null;
    try { x = extract(String(str)); } catch (e) {}
    var dd = x && x.date && isFinite(x.date) ? x.date : null;
    return dd ? { d: dd, noYear: !!x.noYear } : null;
  }
  // Ohne Jahreszahl und schon vorbei: das nächste Mal (wie beim Anlegen einer Frist)
  function ahead(r) {
    if (r && r.noYear && r.d < t0()) { var d = new Date(r.d); d.setFullYear(d.getFullYear() + 1); return { d: d, noYear: true }; }
    return r;
  }
  function yearIn(q) { var m = /(^|\s)((19|20)\d\d)(\s|$)/.exec(q); return m ? +m[2] : 0; }

  // ---------- Besondere Tage: Datum und Antwort ----------
  function ctxFor(k, q) {
    var c = { c: (typeof holidayCountry === "function" && holidayCountry()) || (typeof HOLIDAY_DEFAULT !== "undefined" && HOLIDAY_DEFAULT[LANG]) || "",
      orth: !!k.orth || (LANG === "el" ? !/καθολικ|δυτικ/.test(q) : ORTHO.test(q)), n: 1 };
    if (k.adv) {
      var m = /(^|\s)([1-4])(\s|$)/.exec(q);
      if (m) c.n = +m[2];
      else Object.keys(X.adv).forEach(function (stem) { if (new RegExp("(^|\\s)" + stem).test(q)) c.n = X.adv[stem]; });
    }
    return c;
  }
  function knownDate(k, q, c) {
    function at(y) { try { var d = k.d(y, c); return d && isFinite(d) ? d : null; } catch (e) { return null; } }
    var y = yearIn(q);
    if (y) return at(y);
    var y0 = t0().getFullYear(), d = at(y0);
    if (!d || d < t0()) d = at(y0 + 1);
    return d;
  }
  function knownName(k, c) {
    var n = k.n[LANG];
    if (Array.isArray(n)) n = n[(c.n || 1) - 1];
    if (k.ez && !k.orth && c.orth && LANG !== "el" && X.orthTag) n += " (" + X.orthTag + ")";
    return n;
  }
  // "Weihnachten ist in 6 Tagen, am Freitag, 25. Dezember." - auch für Fristen ("Wie viele Tage noch bis zum TÜV?")
  function daySentence(name, d) {
    var n = daysTo(d), KT = X.knownT;
    if (n === 0) return cap(fill(KT.today, { name: name, mid: mid(name) }));
    if (n < 0) return cap(fill(KT.was, { name: name, on: onDay(d) }));
    if (n > 400) return cap(fill(KT.far, { name: name, on: onDay(d) }));
    return cap(fill(KT.is, { name: name, rel: rel(n), on: onDay(d) }));
  }
  // Feiertag aus der Liste des Landes beim Namen genannt ("Tag der Deutschen Einheit", "Cumhuriyet Bayramı", "Memorial Day")
  var GENERIC = { day: 1, days: 1, jour: 1, dzien: 1, gunu: 1, giorno: 1, dag: 1, feast: 1, holiday: 1, national: 1, nationale: 1, nacional: 1,
    nazionale: 1, fiesta: 1, festa: 1, swieto: 1, substitute: 1 };
  function mapFind(q) {
    if (typeof holidayMap !== "function") return null;
    var c = (typeof holidayCountry === "function" && holidayCountry()) || HOLIDAY_DEFAULT[LANG] || "", y = yearIn(q), y0 = t0().getFullYear();
    var m = holidayMap(y || y0, y || y0 + 1, c), keys = Object.keys(m).sort();
    for (var i = 0; i < keys.length; i++) {
      var d = fromISO(keys[i]);
      if (!y && d < t0()) continue;
      var names = m[keys[i]].split(" · ");
      for (var j = 0; j < names.length; j++) {
        // Der ganze Name ("fête nationale", "Tag der Arbeit") - oder mindestens zwei eigene Wörter daraus ("Martin Luther
        // King Day"). Ein einzelnes Wort reicht nicht: "Qui fête son anniversaire ?" ist nicht die Fête nationale,
        // "contratto di lavoro" nicht die Festa del Lavoro, "this year" nicht New Year's Day.
        var nm = norm(names[j]).replace(/[\d']+/g, " ").replace(/\s+/g, " ").trim(); // ohne Jahreszahl ("Armistice 1918")
        var toks = nm.split(/[^\p{L}]+/u).filter(function (w) { return w.length >= 4 && !GENERIC[w]; });
        var whole = nm.length >= 4 && (" " + q.replace(/'/g, " ") + " ").indexOf(" " + nm + " ") >= 0; // "l'Armistice"
        if (whole || (toks.length >= 2 && toks.every(function (w) { return q.indexOf(w) >= 0; }))) return { name: names[j], d: d };
      }
    }
    return null;
  }

  // ---------- Uhrzeit ----------
  function placeFind(q) {
    for (var i = 0; i < PLACES.length; i++) {
      var re = new RegExp("(^|\\s)(?:" + PLACES[i][1] + ")"), m = re.exec(q);
      if (m) return { zone: PLACES[i][0], re: re };
    }
    var list = tzList();
    for (var j = 0; j < list.length; j++) {
      var re2 = new RegExp("(^|\\s)" + list[j][1] + E);
      if (re2.test(q)) return { zone: list[j][0], re: re2 };
    }
    return null;
  }
  // Den Ort so, wie er gefragt wurde, samt Wort davor: "in der Türkei", "w Nowym Jorku", "στη Νέα Υόρκη", "Londra'da"
  function placePhrase(text, re) {
    var tx = String(text).replace(/[’`´]/g, "'"), fo = foldText(tx).replace(/ς/g, "σ"), m = re.exec(fo);
    if (!m) return null;
    var start = m.index + m[1].length, end = m.index + m[0].length;
    while (end < tx.length && !/[\s?¿!.,;:]/.test(tx.charAt(end))) end++;
    var before = fo.slice(0, start), pre = null;
    for (var i = 0; i < X.preps.length && !pre; i++) {
      var pm = new RegExp("(^|\\s)" + X.preps[i] + "\\s+$").exec(before);
      if (pm) pre = pm.index + pm[1].length;
    }
    // Türkisch steckt das "in" in der Endung: "New York'ta", "Londra'da"
    // Klein getippt ("in athen", "in new york"): den Ort in der Antwort groß schreiben
    var place = tx.slice(start, end);
    if (place === place.toLowerCase()) place = place.replace(/[^\s-]+/g, function (w) {
      return /^(de|do|da|del|di|des|du|of|the|e|y|et|und|and)$/.test(w) ? w : w.charAt(0).toLocaleUpperCase(LANG) + w.slice(1);
    });
    var phrase = (pre != null ? tx.slice(pre, start) : "") + place;
    return { phrase: phrase, withPrep: pre != null || (LANG === "tr" && /'\S+$/.test(phrase)) };
  }
  function clockParts(zone) {
    var now = new Date(), o = { hour: "2-digit", minute: "2-digit", hourCycle: "h23" };
    if (zone) o.timeZone = zone;
    var hm = new Intl.DateTimeFormat("en-GB", o).format(now).split(":");
    var dayO = { year: "numeric", month: "2-digit", day: "2-digit" };
    var here = new Intl.DateTimeFormat("en-CA", dayO).format(now);
    if (zone) dayO.timeZone = zone;
    var there = new Intl.DateTimeFormat("en-CA", dayO).format(now);
    var wd = "";
    if (here !== there) { var wo = { weekday: "long" }; if (zone) wo.timeZone = zone; wd = new Intl.DateTimeFormat(LOCALE || LANG, wo).format(now); }
    return { h: +hm[0] % 24, m: +hm[1], wd: wd };
  }
  function timeVars(h, m) { var t = X.clock(h, m), v = X.verbal ? X.verbal(h, m) : t; return { t: t, v: v, V: cap(v) }; }
  // "In New York ist es jetzt 4:20 Uhr."
  function nowAt(text, place) {
    var c;
    try { c = clockParts(place.zone); } catch (e) { return null; }
    var v = timeVars(c.h, c.m), ph = placePhrase(text, place.re);
    if (ph && ph.withPrep) { v.P = cap(ph.phrase); v.wd = c.wd; return fill(c.wd ? X.placeDay : X.place, v); }
    var name = ph ? cap(ph.phrase) : "";
    return (name ? name + ": " : "") + (c.wd ? cap(c.wd) + ", " : "") + v.t + ".";
  }
  function timeAnswer(text, q) {
    var core = X.time.exec(q);
    if (!core) return null;
    var end = core.index + core[0].length;
    var place = placeFind(q);
    if (place) return nowAt(text, place);
    // Rest nach der Frage (Türkisch: davor, "Lima'da saat kaç?") ohne Füllwörter: leer = Uhrzeit hier; beginnt er mit einem
    // Wort wie "in" = unbekannter Ort; sonst keine Uhrzeitfrage ("Um wie viel Uhr ist der Termin?", "A che ora è …?")
    var fillW = {};
    X.tfill.split(" ").forEach(function (w) { fillW[w] = 1; });
    var rest = (LANG === "tr" ? q.slice(0, core.index) : q.slice(end)).split(" ").filter(function (w) { return w && !fillW[w]; });
    if (!rest.length) { var h = clockParts(""), tv = timeVars(h.h, h.m); return fill(X.now, tv); }
    var preps = X.prepTok ? X.prepTok.split(" ") : [];
    if (preps.indexOf(rest[0]) >= 0 || (LANG === "tr" && rest.some(function (w) { return /'|(da|de|ta|te)$/.test(w); }))) return X.unknown;
    return itemAnswer(rest.join(" ")); // "Um wie viel Uhr ist der Zahnarzt?" - die Frist, sonst wie bisher
  }
  // Frage nach einer Frist in anderen Worten ("An welchem Tag ist mein Zahnarzttermin?"): wie "Wann ist …?" beantworten
  function itemAnswer(rest) {
    var hits = K.whenHits(rest);
    return hits && hits.length ? K.whenAnswer(rest) : null;
  }

  // ---------- Zeitumstellung (Zeitzone des Geräts) ----------
  function nextShift(want) {
    var base = t0(), prev = new Date(base.getFullYear(), base.getMonth(), base.getDate(), 12).getTimezoneOffset();
    for (var i = 1; i <= 800; i++) {
      var noon = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i, 12), off = noon.getTimezoneOffset();
      if (off === prev) continue;
      var dir = off < prev ? 1 : -1;
      if (!want || want === dir) {
        // genauen Zeitpunkt in Viertelstunden suchen
        var t = noon.getTime() - 864e5, oldOff = prev;
        while (t < noon.getTime() && new Date(t).getTimezoneOffset() === oldOff) t += 9e5;
        var a = new Date(t - oldOff * 6e4), b = new Date(t - off * 6e4); // Wanduhr vorher / nachher (als UTC gelesen)
        return { day: new Date(noon.getFullYear(), noon.getMonth(), noon.getDate()), dir: dir,
          a: [a.getUTCHours(), a.getUTCMinutes()], b: [b.getUTCHours(), b.getUTCMinutes()] };
      }
      prev = off;
    }
    return null;
  }
  function dstAnswer(q) {
    var want = X.dstFwd.test(q) ? 1 : X.dstBack.test(q) ? -1 : 0, sh;
    // "Wann endet die Sommerzeit?" fragt nach dem anderen Tag
    if (/(^| )(ende[nt]?|end|ends|over|finish\S*|τελειων\S*|ληγει|terminan?|acaban?|fini\S*|finit|termine|fin|eindigt?|eindigen|stopt|konczy\S*|koniec|termina|bit(iyor|er|ecek|is)\S*|sona)( |$)/.test(q)) want = /winter|χειμερ|invierno|hiver|solare|zimow|inverno|kis saati/.test(q) ? 1 : -1;
    sh = nextShift(want);
    if (!sh) return X.dstT.none;
    return cap(fill(sh.dir > 0 ? X.dstT.fwd : X.dstT.back, { on: onDay(sh.day), a: X.clock(sh.a[0], sh.a[1]), b: X.clock(sh.b[0], sh.b[1]) }));
  }

  // ---------- Schaltjahr, Monatslänge ----------
  function isLeap(y) { return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0; }
  function leapAnswer(q) {
    var Q = K.qx(), y = yearIn(q) || t0().getFullYear() + (Q.nextYear.test(q) ? 1 : 0);
    var next = !yearIn(q) && /nachst|naechst|next|επομεν|proxim|prochain|prossim|volgende|nastepn|sonraki/.test(K.plain ? K.plain(q) : q.normalize("NFD").replace(/[\u0300-\u036f]/g, "")); // "Wann ist das nächste Schaltjahr?": ohne "Nein" davor
    if (next) y = t0().getFullYear();
    if (isLeap(y) && !next) return fill(X.leapT.yes, { y: y });
    var y2 = y + 1;
    while (!isLeap(y2)) y2++;
    if (next) return fill(X.leapT.no.split(". ").pop(), { y2: y2 });
    return fill(X.leapT.no, { y: y, y2: y2 });
  }
  function mlenAnswer(text, s, q) {
    var ym = K.askedMonth(text, s);
    if (ym) {
      var n = new Date(ym.y, ym.m, 0).getDate(), withY = yearIn(q) || ym.m === 2;
      return cap(fill(X.mlenT, { m: cap(K.monthName(ym.y, ym.m)) + (withY ? " " + ym.y : ""), n: n }));
    }
    var y = yearIn(q);
    return y ? cap(fill(X.ylenT, { y: y, n: isLeap(y) ? 366 : 365 })) : null;
  }

  // ---------- Kalenderwoche (ISO 8601: Montag bis Sonntag, Woche 1 enthält den 4. Januar) ----------
  function isoWeek(d) {
    var th = addDays(d, 3 - (d.getDay() + 6) % 7), y = th.getFullYear(), j4 = new Date(y, 0, 4);
    return { y: y, w: 1 + Math.round((th - addDays(j4, 3 - (j4.getDay() + 6) % 7)) / 6048e5) };
  }
  function weekStart(y, w) { var j4 = new Date(y, 0, 4); return addDays(j4, -((j4.getDay() + 6) % 7) + 7 * (w - 1)); }
  function spanY(a, b, withYear) {
    var o = { day: "numeric", month: "long" };
    if (withYear || a.getFullYear() !== b.getFullYear()) o.year = "numeric";
    var f = new Intl.DateTimeFormat(LOCALE || LANG, o);
    try { return f.formatRange(a, b); } catch (e) { return f.format(a) + " – " + f.format(b); }
  }
  function kwAnswer(text, q) {
    var y0 = t0().getFullYear(), num = X.kwNum.exec(q), n = num ? +num[num.length - 1] : 0;
    if (n >= 1 && n <= 53) {
      var cur = isoWeek(t0()), y = yearIn(q) || (n < cur.w && cur.y === y0 ? y0 + 1 : cur.y);
      if (n > isoWeek(new Date(y, 11, 28)).w) return null;
      var a = weekStart(y, n), b = addDays(a, 6);
      return cap(fill(X.kwT.of, { n: n, span: spanY(a, b, b.getFullYear() !== y0) }));
    }
    var r = ahead(dateIn(text));
    if (r && daysTo(r.d) !== 0) {
      var wk = isoWeek(r.d);
      return cap(fill(X.kwT.date, { n: wk.w, d: K.dayText(r.d), D: cap(K.dayText(r.d)), A: cap(itArt(r.d)) }));
    }
    var w0 = isoWeek(t0()), s0 = weekStart(w0.y, w0.w);
    return cap(fill(X.kwT.now, { n: w0.w, span: spanY(s0, addDays(s0, 6)) }));
  }

  // ---------- Feiertage (Land aus "Jahr im Blick", sonst das der App-Sprache) ----------
  function holCountry() { return (typeof holidayCountry === "function" && holidayCountry()) || HOLIDAY_DEFAULT[LANG] || ""; }
  // Feiertage von from bis to, gleiche Namen an Folgetagen zusammengefasst (Ramazan Bayramı, 3 Tage)
  function holList(from, to) {
    var m = holidayMap(from.getFullYear(), to.getFullYear(), holCountry()), out = [];
    Object.keys(m).sort().forEach(function (iso) {
      var d = fromISO(iso);
      if (d < from || d > to) return;
      var last = out[out.length - 1];
      if (last && last.name === m[iso] && toISO(addDays(last.to, 1)) === iso) last.to = d;
      else out.push({ d: d, to: d, name: m[iso] });
    });
    return out;
  }
  function holListText(head, list, oneYear) {
    var H = X.holT;
    if (!list.length) return head + K.colon() + " " + H.none + ".";
    var shown = K.shownOf(list.length), on = K.on();
    var parts = list.slice(0, shown).map(function (e) {
      return e.name + " " + (e.to > e.d ? K.spanText(e.d, e.to) : fill(on, { d: K.dayText(e.d, false, oneYear) }));
    });
    if (list.length > shown) parts.push(fill(H.more, { n: list.length - shown }));
    var body = K.listText(parts);
    return head + K.colon() + " " + body + (/[.!?]$/.test(body) ? "" : ".");
  }
  function holAnswer(text, s, q, kn) {
    var H = X.holT, now = t0(), y0 = now.getFullYear(), Q = K.qx();
    if (typeof holidayMap !== "function") return null;
    if (X.holMany.test(q)) {
      var ym = K.askedMonth(text, s), y = yearIn(q) || (Q.nextYear.test(q) ? y0 + 1 : Q.rest.test(q) ? y0 : 0);
      if (ym) {
        var from = new Date(ym.y, ym.m - 1, 1), to = new Date(ym.y, ym.m, 0);
        if (from < now) from = now;
        return holListText(fill(H.head, { p: cap(K.monthName(ym.y, ym.m)) + (ym.y !== y0 ? " " + ym.y : "") }), holList(from, to), ym.y !== y0);
      }
      if (y) {
        var f2 = y === y0 ? now : new Date(y, 0, 1);
        return holListText(fill(H.head, { p: y }), holList(f2, new Date(y, 11, 31)), y !== y0);
      }
      return holListText(H.headNext, holList(now, addDays(now, 366)), false);
    }
    // Ist ein bestimmter Tag ein Feiertag?
    var day = null, subj = "", named = false;
    if (kn) { var c = ctxFor(kn.k, q); day = knownDate(kn.k, q, c); subj = mid(knownName(kn.k, c)); named = true; }
    else if (!X.holNext.test(q)) {
      var r = ahead(dateIn(text));
      if (r) {
        day = r.d;
        var n = daysTo(day);
        subj = n === 0 ? H.relToday : n === 1 ? H.relTomorrow : fill(H.relDate, { d: K.dayText(day), art: itArt(day) });
      }
    }
    if (day) {
      var name = holidayMap(day.getFullYear(), day.getFullYear(), holCountry())[toISO(day)];
      if (!name) return cap(fill(H.no, { rel: subj }));
      return cap(named ? fill(H.yesName, { rel: subj, on: onDay(day) }) : fill(H.yesDate, { rel: subj, name: name }));
    }
    // der nächste Feiertag
    var next = holList(now, addDays(now, 400))[0];
    if (!next) return null;
    if (daysTo(next.d) === 0) return fill(H.today, { name: next.name });
    return cap(fill(H.next, { name: next.name, rel: rel(daysTo(next.d)), on: onDay(next.d) }));
  }

  // ---------- Rechnen mit Daten ----------
  function numUnitRe() {
    var L = lex(), counts = L ? (L.counts || L.nums) : {}, U = X.units;
    var units = [].concat(U.d, U.w, U.m, U.y).map(lw);
    return { NUM: "(\\d{1,4}" + (Object.keys(counts).length ? "|" + altKeys(counts) : "") + ")", UNIT: "(" + alt(units) + ")", counts: counts };
  }
  function amount(x, counts) { return /\d/.test(x) ? +x : counts[x] || 0; }
  function shift(d, n, unit) {
    var U = X.units;
    if (U.d.map(lw).indexOf(unit) >= 0) return addDays(d, n);
    if (U.w.map(lw).indexOf(unit) >= 0) return addDays(d, 7 * n);
    if (U.m.map(lw).indexOf(unit) >= 0) return addMonths(d, n);
    return addMonths(d, 12 * n);
  }
  function words(list) { return list.length ? alt(list.map(lw)) : null; }
  // "14 Tage nach dem 3. Januar", "3 Monate vor dem 31. Dezember", "vor 30 Tagen", "3 Ocak'tan 14 gün sonra"
  function arith(text, dq) {
    var low = lowText(text), R = numUnitRe(), m, AF = words(X.after), BE = words(X.before);
    function base(str) {
      var r = ahead(dateIn(str));
      if (r) return r.d;
      return X.nowW.test(norm(str)) ? t0() : null;
    }
    if (LANG === "tr") {
      m = low.match(new RegExp(" " + R.NUM + " " + R.UNIT + " (" + AF + "|" + BE + ")(?= )"));
      if (m) {
        var sign = new RegExp("^(" + BE + ")$").test(m[3]) ? -1 : 1, b0 = base(low.slice(0, m.index));
        if (b0) return shift(b0, sign * amount(m[1], R.counts), m[2]);
        if (sign < 0 && dq) return shift(t0(), -amount(m[1], R.counts), m[2]);
      }
      return null;
    }
    m = low.match(new RegExp(" " + R.NUM + " " + R.UNIT + " (" + AF + "|" + BE + ")(?= )"));
    if (m) {
      var neg = new RegExp("^(" + BE + ")$").test(m[3]), b = base(low.slice(m.index + m[0].length));
      if (b) return shift(b, (neg ? -1 : 1) * amount(m[1], R.counts), m[2]);
    }
    if (!dq) return null;
    var ago = X.agoPre.length ? low.match(new RegExp(" (?:" + words(X.agoPre) + ") " + R.NUM + " " + R.UNIT + "(?= )")) : null;
    if (ago) return shift(t0(), -amount(ago[1], R.counts), ago[2]);
    ago = X.agoPost.length ? low.match(new RegExp(" " + R.NUM + " " + R.UNIT + " (?:" + words(X.agoPost) + ")(?= )")) : null;
    if (ago) return shift(t0(), -amount(ago[1], R.counts), ago[2]);
    return null;
  }
  // "Heute ist Samstag, 19. Dezember 2026." / "Das ist Donnerstag, 18. März 2027." / "Der 24. Dezember ist ein Donnerstag."
  function dateSentence(d, named) {
    var n = daysTo(d), D = X.dateT, f = full(d);
    if (n === 0) return cap(fill(D.today, { f: f }));
    if (n === 1) return cap(fill(D.tomorrow, { f: f }));
    if (n === -1) return cap(fill(D.yesterday, { f: f }));
    if (named) {
      var dt = K.dayText(d);
      return cap(fill(n < 0 ? D.wdWas : D.wd, { d: dt, D: cap(dt), wd: weekday(d), A: cap(itArt(d)) }));
    }
    return cap(fill(n < 0 ? D.was : D.is, { f: f, F: cap(f) }));
  }
  // Datum ausdrücklich genannt (Monat oder Zahlen) statt "morgen" / "in 90 Tagen"
  function namedDate(text) {
    var L = lex();
    if (/\d{1,2} ?[.\/] ?\d{1,2}/.test(text)) return true;
    if (!L) return false;
    return new RegExp(" (?:" + altKeys(L.months) + ")" + (L.suffix || "") + "[ .,]").test(lowText(text));
  }
  function twoDates(text) {
    var low = lowText(text);
    for (var i = 0; i < X.betweenRe.length; i++) {
      var m = X.betweenRe[i].exec(low);
      if (!m) continue;
      var a = dateIn(m[1]), b = dateIn(m[2]);
      if (!a || !b) continue;
      if (b.noYear && a.noYear && b.d < a.d) b = { d: new Date(b.d.getFullYear() + 1, b.d.getMonth(), b.d.getDate()) };
      var n = Math.round((b.d - a.d) / 864e5);
      if (n < 0) { var x = a; a = b; b = x; n = -n; }
      if (n) return { a: a.d, b: b.d, n: n };
    }
    return null;
  }
  function between(text) {
    var r = twoDates(text);
    if (!r) return null;
    var at = K.dayText(r.a), bt = K.dayText(r.b);
    return cap(fill(r.n === 1 && X.between1T ? X.between1T : X.betweenT,
      { n: r.n, days: X.days(r.n), a: at, b: bt, A2: cap(at), aa: itArt(r.a), bb: itArt(r.b) }));
  }
  function untilDate(d) {
    var n = daysTo(d);
    if (n >= -1 && n <= 1) return dateSentence(d, false);
    var dt = K.dayText(d, n > 0);
    return cap(fill(n > 0 ? X.untilT : X.agoT, { n: Math.abs(n), d: dt, D: cap(dt), A: cap(itArt(d)) }));
  }

  // Für die anderen Fragen (weather.js, day.js, plan.js, travel.js)
  function ready() { X = T[LANG]; K = window.livoKit; if (!X || !K) return false; S = K.say(); return true; }
  window.livoDates = {
    // Datum in einer Frage ("am Samstag", "an Weihnachten", "übermorgen"), null = keines genannt
    date: function (text) { var r = ready() ? ahead(dateIn(text)) : null; return r ? r.d : null; },
    range: function (text) { return ready() ? twoDates(text) : null; },        // "zwischen dem 1. März und dem 15. April": { a, b, n }
    year: function (q) { return yearIn(q); },
    // "Und danach?" nach "Wann ist der nächste Feiertag?": der Feiertag nach dem, der in der letzten Antwort steht
    nachFeiertag: function (said) {
      if (!ready()) return "";
      var a = holList(new Date(), addDays(new Date(), 400)), at = -1, n;
      a.forEach(function (h, i) { if (at < 0 && String(said).toLowerCase().indexOf(h.name.toLowerCase()) >= 0) at = i; });
      n = at >= 0 && a[at + 1];
      return n ? cap(n.name + ": " + rel(daysTo(n.d)) + ", " + onDay(n.d) + ".") : "";
    },
    span: function (a, b, withYear) { return spanY(a, b, withYear); },
    // Ort mit eigener Uhrzeit ("in New York", "in Japan"): { zone, word: Ort allein, now: "In New York ist es jetzt 4:20 Uhr." }
    zone: function (text, q) {
      if (!ready()) return null;
      var place = placeFind(q), m = place && place.re.exec(q);
      return place ? { zone: place.zone, word: m[0].trim(), now: nowAt(text, place) } : null;
    },
    // Für wo.js: "Wie spät ist es in Bremen?" - der Satz, wenn dieser Ort hier fehlt; dann die Uhrzeit mit gefundener Zeitzone
    lost: function (text) {
      if (!ready()) return null;
      var q = K.simple(text).replace(/ı/g, "i").replace(/ς/g, "σ");
      return X.time.test(q) && timeAnswer(text, q) === X.unknown ? X.unknown : null;
    },
    nowIn: function (text, zone, said) {
      return ready() ? String(nowAt(text, { zone: zone, re: new RegExp("(^|\\s)" + foldText(said).replace(/ς/g, "σ").replace(/[.*+?^${}()|[\]\\]/g, "\\$&")) }) || "").replace(/\.\.(\s|$)/g, ".$1") : null;
    },
    clock: function (h, m) { return ready() ? X.clock(h, m) : ""; },
    zoneClock: function (zone) { return ready() ? clockParts(zone) : null; }
  };

  // ---------- Einstieg ----------
  // Antwort ohne doppelten Punkt ("… 9:44 a.m.")
  window.livoFacts = function (text, s) {
    if (LANG === "de" && /^was ist (?:heute|denn heute|heute denn) fur ein (?:wochen)?tag$/.test(s)) { text = "Welcher Tag ist heute?"; s = "welcher tag ist heute"; }
    if (/(^| )(?:(?:nach|uber|vor) dem (?:datum|ablaufdatum)|nach ablauf des datums)( |$)/.test(s) && !/\d/.test(s)) return null; // "Sind Eier nach dem Datum noch gut?" fragt nicht nach heute
    // "Wann ist der deutsche Nationalfeiertag?" = 3. Oktober
    if (LANG === "de" && /^wann (?:ist|war) (?:der )?(?:(?:nachste )?deutsche nationalfeiertag|nationalfeiertag (?:in|von) deutschland)$/.test(s)) { text = "Wann ist der Tag der Deutschen Einheit?"; s = "wann ist der tag der deutschen einheit"; }
    var ahead = LANG === "de" && /^heute in (\S+) (tagen|wochen|monaten)(?: ist| haben wir)?(?: dann)? welche[rn]? (?:wochen)?tag$/.exec(s); // "Heute in 100 Tagen ist welcher Tag?"
    if (ahead) { text = "Welcher Tag ist in " + ahead[1] + " " + ahead[2] + "?"; s = "welcher tag ist in " + ahead[1] + " " + ahead[2]; }
    var r = answer(text, s);
    return typeof r === "string" ? r.replace(/\.\.(\s|$)/g, ".$1") : r;
  };
  // "Wie viele Stunden noch bis Mitternacht?", "How long until 6 pm?": ask = Frage, to = "bis", mid/noon = Wörter, w = Stunde(n), Minute(n)
  var REST = {
    de: { ask: /wie ?viele? (stunden|minuten|zeit)|wie lange? (noch|bis|ist es|dauert es)|in wie ?vielen (stunden|minuten)/, to: "bis(?: um)?", mid: "mitternacht", noon: "mittag", w: ["Stunde", "Stunden", "Minute", "Minuten"], and: " und ", say: "Bis {t} sind es noch {d}.", tm: "Mitternacht", tn: "zum Mittag um 12 Uhr" },
    en: { ask: /how many (hours|minutes)|how long|how much time/, to: "until|till|to|before", mid: "midnight", noon: "noon|midday", w: ["hour", "hours", "minute", "minutes"], and: " and ", say: "{D} until {t}.", tm: "midnight", tn: "noon" },
    el: { ask: /ποσεσ ωρεσ|ποσα λεπτα|ποση ωρα|ποσοσ χρονοσ|ποσο (μενει|εχει|θελει)/, to: "μεχρι|ωσ|για|εωσ", mid: "(?:τα )?μεσανυχτα", noon: "(?:το )?μεσημερι", art: "(?:τισ |στισ )", w: ["ώρα", "ώρες", "λεπτό", "λεπτά"], and: " και ", say: "Μέχρι {t} μένουν {d}.", tm: "τα μεσάνυχτα", tn: "το μεσημέρι στις 12", th: "τις {h}" },
    es: { ask: /cuantas horas|cuantos minutos|cuanto (tiempo )?(falta|queda)|cuanto tiempo/, to: "hasta|para|a", mid: "(?:la )?medianoche", noon: "(?:el )?mediodia", art: "(?:las |la )", w: ["hora", "horas", "minuto", "minutos"], and: " y ", say: "Faltan {d} para {t}.", tm: "la medianoche", tn: "el mediodía", th: "las {h}" },
    fr: { ask: /combien d.?heures|combien de (minutes|temps)/, to: "avant|jusqu.?a|d.?ici|est.il|sera.t.il", mid: "minuit", noon: "midi", w: ["heure", "heures", "minute", "minutes"], and: " et ", say: "Il reste {d} avant {t}.", tm: "minuit", tn: "midi" },
    it: { ask: /quante ore|quanti minuti|quanto (tempo )?manca|quanto tempo/, to: "a|alle|alla|fino a|fino alle", mid: "mezzanotte", noon: "mezzogiorno", art: "(?:le )", w: ["ora", "ore", "minuto", "minuti"], and: " e ", say: "Mancano {d} {t}.", tm: "a mezzanotte", tn: "a mezzogiorno", th: "alle {h}" },
    nl: { ask: /hoeveel (uur|uren|minuten|tijd)|hoe lang/, to: "tot|voor", mid: "middernacht", noon: "(?:de )?middag", w: ["uur", "uur", "minuut", "minuten"], and: " en ", say: "Het is nog {d} tot {t}.", tm: "middernacht", tn: "12 uur 's middags" },
    pl: { ask: /ile (godzin|minut|czasu|zostalo|jeszcze)|za ile|jak dlugo/, to: "do", mid: "polnocy", noon: "poludnia", art: "(?:godziny )", w: ["godzina", "godziny", "minuta", "minuty", "godzin", "minut"], and: " i ", say: "Do {t} zostało: {d}.", tm: "północy", tn: "południa" },
    pt: { ask: /quantas horas|quantos minutos|quanto (tempo )?falta|quanto tempo/, to: "para|ate", mid: "(?:a )?meia.noite", noon: "(?:o )?meio.dia", art: "(?:as |a )", w: ["hora", "horas", "minuto", "minutos"], and: " e ", say: "Faltam {d} para {t}.", tm: "a meia-noite", tn: "o meio-dia", th: "as {h}" },
    tr: { ask: /kac (saat|dakika)|ne kadar (kaldi|var|zaman)/, mid: "gece yarisina", noon: "oglene|ogleye", w: ["saat", "saat", "dakika", "dakika"], and: " ", say: "{t} {d} var.", tm: "Gece yarısına", tn: "Öğleye", th: "Saat {h} için" }
  };
  // "Wie viele Stunden noch bis Neujahr?": bis zum 1. Januar, 0 Uhr. [Frage nach Stunden oder Minuten, Neujahr, Text dafür]
  var NEWY = {
    de: [/stunden|minuten/, /neujahr|(neue|naechste|nachste|nächste)[ns]? jahr|jahreswechsel|silvester/, "Neujahr"],
    en: [/hours|minutes/, /new year/, "New Year"],
    el: [/ωρεσ|λεπτα/, /πρωτοχρονια|νεο ετοσ|νεα χρονια|(καινουργιοσ|καινουριοσ|νεοσ) χρονοσ|νεου ετουσ/, "την Πρωτοχρονιά"],
    es: [/horas|minutos/, /ano nuevo|nochevieja|nuevo ano|fin de ano/, "Año Nuevo"],
    fr: [/heures|minutes/, /nouvel an|nouvelle annee|jour de l.?an/, "le Nouvel An"],
    it: [/ore|minuti/, /capodanno|anno nuovo|nuovo anno/, "a Capodanno"],
    nl: [/uur|uren|minuten/, /nieuwjaar|nieuwe jaar|jaarwisseling|oud en nieuw/, "Nieuwjaar"],
    pl: [/godzin|minut/, /now(ego|y) roku?|sylwestr/, "Nowego Roku"],
    pt: [/horas|minutos/, /ano novo|passagem de ano|fim de ano|novo ano|reveillon/, "o Ano Novo"],
    tr: [/saat|dakika/, /yilbasi|yeni yil/, "Yılbaşına"]
  };
  function restAnswer(q) {
    var R = REST[LANG], N = NEWY[LANG], ny = N && N[0].test(q) && N[1].test(q) && !/\d/.test(q);
    if (!R || !R.ask.test(q)) return null;
    var s = q.replace(/[?!¿]/g, " ").replace(/\s+/g, " ").trim(), pre = R.to ? "(?:^| )(?:" + R.to + ") " : "(?:^| )", end = R.to ? "$" : "(?: |$)";
    var h = -1, m = 0, spot = "";
    if (ny) { h = 24; }
    else if (new RegExp(pre + "(?:" + R.mid + ")" + end).test(s)) { h = 24; spot = "tm"; }
    else if (new RegExp(pre + "(?:" + R.noon + ")" + end).test(s)) { h = 12; spot = "tn"; }
    else {
      var x = new RegExp(pre + (R.art ? R.art + "?" : "") + (LANG === "tr" ? "(?:saat )?(\\d{1,2})(?:[:. ](\\d{2}))?['’ ]?(?:y?[ea])?()" : "(\\d{1,2})(?:(?:[:.h ]| uhr | h )(\\d{2}))?( ?(?:uhr|uur|h|heures?|horas?|ore|o.?clock|a\\.? ?m\\.?|p\\.? ?m\\.?))?") + end).exec(s);
      if (!x || +x[1] > 24 || +(x[2] || 0) > 59) return null;
      if (LANG === "de" || LANG === "nl") if (!x[2] && !x[3]) return null; // "bis 18" allein ist kein klarer Zeitpunkt
      h = +x[1]; m = +(x[2] || 0);
      if (/p/.test(x[3] || "") && h < 12) h += 12; else if (/a/.test(x[3] || "") && LANG === "en" && h === 12) h = 24;
    }
    var now = new Date(), cur = now.getHours() * 60 + now.getMinutes(), goal = h * 60 + m;
    if (goal <= cur && h < 12 && !/a/.test((x && x[3]) || "") && goal + 720 > cur) goal += 720; // um 13 Uhr gefragt: "bis 8 Uhr" = 20 Uhr
    var left = goal - cur; if (left <= 0) left += 1440;
    if (ny) left = Math.ceil((new Date(now.getFullYear() + 1, 0, 1) - now) / 6e4);
    var hh = Math.floor(left / 60), mm = left % 60, H = Math.floor(goal / 60) % 24;
    var unit = function (n, i) { var few = R.w.length > 4 && !(n % 10 > 1 && n % 10 < 5 && !(n % 100 > 11 && n % 100 < 15)); return n + " " + (n === 1 ? R.w[i] : few ? R.w[4 + i / 2] : R.w[i + 1]); };
    var d = [hh ? unit(hh, 0) : "", mm || !hh ? unit(mm, 2) : ""].filter(Boolean).join(R.and);
    var hm = H + ":" + p2(goal % 60), when = ny ? N[2] : spot ? R[spot] : R.th ? fill(R.th, { h: hm }) : LANG === "pl" ? hm : X.clock(H, goal % 60);
    return fill(R.say, { t: when, d: d, D: d }).replace(/^(Falt|Manc)a[nm]o? (?=1 (hora|ora|minuto)( (para|a|alle) |$))/, function (z, a) { return a === "Manc" ? "Manca " : "Falta "; });
  }
  window.livoHolQ = function (s) { return !!T[LANG] && /\d|primo/.test(s) && T[LANG].hol.test(s); }; // "Ist der 1. Mai ein Feiertag?"
  window.livoRest = function (s) { // Frage nach der Zeit bis zu einer Uhrzeit oder einem bekannten Tag?
    X = T[LANG]; K = window.livoKit;
    if (!X || !K) return false;
    var q = s.replace(/ı/g, "i").replace(/ς/g, "σ");
    return !!restAnswer(q) || X.until.test(q) && !!knownFind(q);
  };
  // "Und was ist mit Ostern?", "What about Easter?": da ist doch das Datum gemeint
  var ABOUT = /^(und |and |και |y |et |e |en |a |i |ve )?(was ist mit|wie ist es mit|wie sieht es mit|wie steht es mit|what about|how about|και|τι γινεται με|que tal|et pour|e per|en hoe zit het met|hoe zit het met|a co z|co z|e quanto a|peki)( |$)/;
  function answer(text, s) {
    X = T[LANG]; K = window.livoKit;
    if (!X || !K) return null;
    S = K.say();
    // q für die Muster hier, s für die aus greeting.js (Fragewörter, freie Zeit)
    var q = s.replace(/ı/g, "i").replace(/ς/g, "σ"), W = K.when();
    if (!q) return null;

    var left = restAnswer(q); if (left) return left;
    if (X.time.test(q)) { var tm = timeAnswer(text, q); if (tm) return tm; }
    if (X.dst.test(q)) return dstAnswer(q);
    if (X.leap.test(q) && !/^(?:was (?:ist|bedeutet)|what (?:is|does)|τι (?:ειναι|σημαινει)|que (?:es|significa)|qu.?est|que signifie|c.?est quoi|(?:che )?cos.?(?:a )?(?:e|significa)|wat (?:is|betekent)|co (?:to|znaczy)|o que (?:e|significa)|warum|why|γιατι|por que|porque|pourquoi|perche|waarom|dlaczego|neden)(?: |$)|(?:nedir|ne demek)$/.test(q.replace(/[?¿!;.,]/g, "").trim())) return leapAnswer(q); // "Was ist ein Schaltjahr?" steht im Katalog
    var until = X.until.test(q);
    if (X.mlen.test(q) && !(LANG === "tr" && until)) { var ml = mlenAnswer(text, s, q); if (ml) return ml; }
    if (X.kw.test(q)) { var kw = kwAnswer(text, q); if (kw) return kw; }

    var kn = knownFind(q), dq = X.dateq.test(q);
    if (kn && ownItem(q, kn.re)) return null; // eigene Frist mit dem Namen: wie bisher beantworten
    // "Wann ist der griechische Nationalfeiertag?" meint einen Tag in einem anderen Land, nicht den nächsten Feiertag (30.12.2026)
    if (/nationalfeiertag|national (holiday|day)|εθνικ\S* (εορτ|γιορτ|επετει)|fiesta nacional|fete nationale|festa nazionale|nationale feestdag|swiet\S* narodow|feriado nacional|milli bayram/.test(q) && !X.holNext.test(q)) {
      var home = { de: "DE", en: "GB", el: "GR", es: "ES", fr: "FR", it: "IT", nl: "NL", pl: "PL", pt: "PT", tr: "TR" }[LANG], land = null;
      try { land = livoLand.inText(livoWoAdj(text) || text); land = land && land.list[0]; } catch (e) { land = null; }
      if (land && land.iso && land.iso !== home) return null;
    }
    if (X.hol.test(q) && !(X.holNot && X.holNot.test(q))) {
      // "Wann ist der Feiertag Fronleichnam?" / "Kurban Bayramı ne zaman?" - nach dem Datum gefragt, nicht ob Feiertag
      if (!(kn && (W.q.test(s) || until))) { var ha = holAnswer(text, s, q, kn); if (ha) return ha; }
    }
    if (until) { var bw = between(text); if (bw) return bw; }
    var ar = arith(text, dq);
    if (ar) return dateSentence(ar, false);

    // Besondere Tage: "Wann ist Ostern?" - oder eine Frage zu den Fristen an dem Tag ("Was steht an Weihnachten an?")
    var found = kn ? null : mapFind(q);
    if (kn || found) {
      var c = kn ? ctxFor(kn.k, q) : null, d = kn ? knownDate(kn.k, q, c) : found.d, name = kn ? knownName(kn.k, c) : found.name;
      if (!d) return X.knownT.noDate;
      var A = K.ask(), F = K.free();
      var listQ = !W.q.test(s) && !until && !dq && ((F.q.test(s) && !F.not.test(s)) || A.strong.test(s) || A.weak.test(s));
      // Der Tag kommt nur vor, gefragt ist etwas anderes: "Wie beruhige ich meine Katze an Silvester?", "Neujahrswünsche für WhatsApp"
      if (!listQ && !W.q.test(s) && !until && !dq && !ABOUT.test(q)) {
        var hm = kn ? kn.re.exec(q) : null, tail = hm ? /^[\p{L}]*/u.exec(q.slice(hm.index + hm[0].length))[0] : "";
        var others = (hm ? q.slice(0, hm.index) + " " + q.slice(hm.index + hm[0].length + tail.length) : norm(name).split(" ").reduce(function (x, w) { return x.replace(w, " "); }, q)).split(" ").filter(function (w) { return /\p{L}/u.test(w); });
        if (others.length > 2 || (LANG === "de" || LANG === "nl") && tail.length > 3) return null;
      }
      if (!listQ) return daySentence(name, d);
      if (kn) {
        var tx = String(text).replace(/[’`´]/g, "'"), fo = foldText(tx).replace(/ς/g, "σ"), mm = kn.re.exec(fo);
        if (mm) return { text: tx.slice(0, mm.index) + " " + p2(d.getDate()) + "." + p2(d.getMonth() + 1) + "." + d.getFullYear() + " " + tx.slice(mm.index + mm[0].length) };
      }
      return null;
    }

    if (until) {
      var r = ahead(dateIn(text));
      if (r) return untilDate(r.d);
      var stop = {};
      (UNTIL_STOP[LANG] || "").split(" ").forEach(function (w) { stop[w] = 1; });
      var hits2 = K.whenHits(q.replace(X.until, " ").split(" ").filter(function (w) { return w && !stop[w]; }).join(" "));
      if (hits2 && hits2.length) { var it = hits2[0]; return daySentence(K.title(it), fromISO(it.due)); }
      if (K.birthdayAsked(s)) return K.birthdayNone(); // "Wie viele Tage noch bis zu Irenes Geburtstag?" - nicht eingetragen
      return null;
    }
    if (dq) {
      var r2 = ahead(dateIn(text));
      if (r2) return dateSentence(r2.d, namedDate(text));
      var rest = q.replace(X.dateq, " ");
      var hits3 = K.whenHits(rest);
      if ((hits3 && hits3.length) || K.birthdayAsked(rest)) return K.whenAnswer(rest); // "An welchem Tag ist mein Zahnarzttermin?"
      return dateSentence(t0(), false);
    }
    return null;
  }
})();
