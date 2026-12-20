// heylivo: Planen mit "Frag Livo" (seit 20.12.2026) - gerechnet auf dem Gerät, ohne Internet und ohne KI, in allen 10 Sprachen.
//   "Wann sind 2027 Brückentage?", "Wann ist der nächste Brückentag?", "Wie nehme ich 2027 am besten Urlaub?",
//   "Wann ist das nächste lange Wochenende?"
//   "Wie viele Arbeitstage sind es bis zum Urlaub / bis Weihnachten?", "Wie viele Arbeitstage hat der Januar?"
//   "Wann habe ich das nächste freie Wochenende?", "An welchem Tag habe ich diese Woche Zeit?", "Wann habe ich abends frei?"
// Feiertage: das Land aus "Jahr im Blick" (holidays.js), nur die landesweiten - das sagt Livo dazu.
// livoAnswer (greeting.js) fragt livoPlan(text, s) vor den Kalenderfragen (datefacts.js): Text = Antwort, null = nicht gemeint.
// Nutzt livoKit, livoDates, holidayMap, occurrences. In index.html NACH datefacts.js laden.

(function () {
  // Muster auf dem vereinfachten Text q. bridge = Brückentage, best = Urlaub geschickt legen, long = lange Wochenenden,
  // wd = Arbeitstage (til = "bis …"), wh = Frage nach dem Tag ("wann", "welcher"), m/a/e = vormittags, nachmittags, abends.
  // Texte: {p} Jahr, {d} Tag, {h} Feiertag, {n} freie Tage am Stück, {k} Urlaubstage, {s} Zeitraum, {w} Wort für Arbeitstage.
  var P = {
    de: {
      bridge: /bruckentag/, best: /(am besten|optimal|clever|geschickt|schlau) (\S+ )*(urlaub\S*|frei)(\s|$)|(urlaub\S*|frei) (\S+ )*(am besten|optimal|clever|geschickt|schlau)(\s|$)/, long: /(lange[snr]?|verlangerte[snr]?) wochenende/,
      head: "Brückentage {p}", next: "Die nächsten Brückentage", next1: "Der nächste Brückentag", hBest: "Viel frei mit wenig Urlaub, {p}", hBest0: "Viel frei mit wenig Urlaub",
      hLong: "Lange Wochenenden {p}", nLong: "Die nächsten langen Wochenenden", nLong1: "Das nächste lange Wochenende",
      day: "{d} ({h}, {n} Tage am Stück)", run0: "{s} ({n} Tage)", run: "{s} ({n} Tage frei mit {k})", leave: ["1 Urlaubstag", "{k} Urlaubstagen"], none: "keine", note: "Gerechnet mit den landesweiten Feiertagen.",
      wd: /arbeitstag|werktag/, til: /(^|\s)bis(\s|$)/, w: ["Arbeitstag", "Arbeitstage"], tilT: "Bis {d}: noch {n} {w}{i}.", incl: ", heute mitgezählt", wdNote: "Ohne Wochenenden und landesweite Feiertage.",
      wdStop: "wie viele viel arbeitstage arbeitstag werktage sind es noch bis zum zur dem der den habe ich hat",
      wh: /(^|\s)(wann|welche[mnrs]?)(\s|$)/, m: /vormittag|morgens/, a: /nachmittag/, e: /abend/,
      all: "ganz frei", parts: ["vormittags frei", "nachmittags frei", "abends frei"], noDay: "kein Tag", nextW: "Dein nächstes freies Wochenende: {s}.", nextD: "Dein nächster freier Tag: {d}.", noW: "In den nächsten 12 Monaten ist kein Wochenende ganz frei."
    },
    en: {
      bridge: /bridg(e|ing) days?/, best: /how (should|do|can) i (\S+ )*(vacation|annual leave|leave days|pto)(\s|$)|(best|smart\S*|optimal\S*|make the most|maximi[sz]e) (\S+ )*(vacation|annual leave|leave days|time off|days off|pto)(\s|$)|(vacation|annual leave|leave days|time off|days off|pto) (\S+ )*(best|smartly|optimally)(\s|$)/, long: /long weekend/,
      head: "Bridge days {p}", next: "The next bridge days", next1: "The next bridge day", hBest: "Lots of time off for little leave, {p}", hBest0: "Lots of time off for little leave",
      hLong: "Long weekends {p}", nLong: "The next long weekends", nLong1: "The next long weekend",
      day: "{d} ({h}, {n} days in a row)", run0: "{s} ({n} days)", run: "{s} ({n} days off with {k})", leave: ["1 day of leave", "{k} days of leave"], none: "none", note: "Based on nationwide public holidays.",
      wd: /(working|work|business) days?|workdays?/, til: /(^|\s)(until|till|before|to go|left)(\s|$)/, w: ["working day", "working days"], tilT: "Until {d}: {n} {w} left{i}.", incl: ", counting today", wdNote: "Not counting weekends and nationwide public holidays.",
      wdStop: "how many working work business days day workdays are is there left until till before to go my the do i have does",
      wh: /(^|\s)(when|when's|which|what day|what days)(\s|$)/, m: /morning/, a: /afternoon/, e: /evening|(^|\s)nights?(\s|$)/,
      all: "completely free", parts: ["free in the morning", "free in the afternoon", "free in the evening"], noDay: "no day", nextW: "Your next free weekend: {s}.", nextD: "Your next free day: {d}.", noW: "No weekend is completely free in the next 12 months."
    },
    el: {
      bridge: /γεφυρ/, best: /(καλυτερα|καλυτερη|συμφερει|εξυπνα) (\S+ )*αδει\S*|αδει\S* (\S+ )*(καλυτερα|συμφερει|εξυπνα)(\s|$)/, long: /τριημερ|τετραημερ|μεγαλ\S* σαββατοκυριακ/,
      head: "Μέρες-γέφυρες {p}", next: "Οι επόμενες μέρες-γέφυρες", next1: "Η επόμενη μέρα-γέφυρα", hBest: "Πολλές ελεύθερες μέρες με λίγη άδεια, {p}", hBest0: "Πολλές ελεύθερες μέρες με λίγη άδεια",
      hLong: "Μεγάλα Σαββατοκύριακα {p}", nLong: "Τα επόμενα μεγάλα Σαββατοκύριακα", nLong1: "Το επόμενο μεγάλο Σαββατοκύριακο",
      day: "{d} ({h}, {n} μέρες στη σειρά)", run0: "{s} ({n} μέρες)", run: "{s} ({n} ελεύθερες μέρες με {k})", leave: ["1 μέρα άδειας", "{k} μέρες άδειας"], none: "δεν υπάρχουν", note: "Με βάση τις αργίες που ισχύουν σε όλη τη χώρα.",
      wd: /εργασιμ/, til: /(^|\s)(μεχρι|εωσ|ωσ|μενουν|απομενουν)(\s|$)/, w: ["εργάσιμη μέρα", "εργάσιμες μέρες"], tilT: "Μέχρι {d}: ακόμα {n} {w}{i}.", incl: ", μαζί με τη σημερινή", wdNote: "Χωρίς Σαββατοκύριακα και αργίες.",
      wdStop: "ποσεσ εργασιμεσ μερεσ ημερεσ μενουν απομενουν ειναι εχω εχει μεχρι εωσ ωσ τισ τα το την τη τον ο η μου ακομα",
      wh: /(^|\s)(ποτε|ποια|ποιο|ποιεσ)(\s|$)/, m: /πρωι/, a: /απογευμα/, e: /βραδ(υ|ια)/,
      all: "εντελώς ελεύθερες μέρες", parts: ["ελεύθερα πρωινά", "ελεύθερα απογεύματα", "ελεύθερα βράδια"], noDay: "δεν υπάρχουν", nextW: "Το επόμενο ελεύθερο Σαββατοκύριακό σου: {s}.", nextD: "Η επόμενη ελεύθερη μέρα σου: {d}.", noW: "Τους επόμενους 12 μήνες κανένα Σαββατοκύριακο δεν είναι εντελώς ελεύθερο."
    },
    es: {
      bridge: /(^|\s)(puentes?|dias? puente)(\s|$)/, best: /(mejor|optim\S*|aprovechar) (\S+ )*vacaciones|vacaciones (\S+ )*(mejor|aprovech\S*)(\s|$)/, long: /fin(es)? de semana largos?/,
      head: "Puentes {p}", next: "Los próximos puentes", next1: "El próximo puente", hBest: "Muchos días libres con pocas vacaciones, {p}", hBest0: "Muchos días libres con pocas vacaciones",
      hLong: "Fines de semana largos {p}", nLong: "Los próximos fines de semana largos", nLong1: "El próximo fin de semana largo",
      day: "{d} ({h}, {n} días seguidos)", run0: "{s} ({n} días)", run: "{s} ({n} días libres con {k})", leave: ["1 día de vacaciones", "{k} días de vacaciones"], none: "ninguno", note: "Según los festivos de todo el país.",
      wd: /dias? (laborables?|habiles?|de trabajo)/, til: /(^|\s)(hasta|para|faltan|quedan)(\s|$)/, w: ["día laborable", "días laborables"], tilT: "Hasta {d}: {n} {w}{i}.", incl: ", contando hoy", wdNote: "Sin fines de semana ni festivos nacionales.",
      wdStop: "cuantos dias dia laborables laborable habiles habil de trabajo hay tengo tiene faltan quedan hasta para el la los las mi mis",
      wh: /(^|\s)(cuando|que dias?|cual|que tardes?|que noches?)(\s|$)/, m: /por la manana|(^|\s)mananas(\s|$)/, a: /(^|\s)tardes?(\s|$)/, e: /(^|\s)noches?(\s|$)/,
      all: "días completamente libres", parts: ["mañanas libres", "tardes libres", "noches libres"], noDay: "no hay", nextW: "Tu próximo fin de semana libre: {s}.", nextD: "Tu próximo día libre: {d}.", noW: "En los próximos 12 meses no hay ningún fin de semana completamente libre."
    },
    fr: {
      bridge: /(^|\s)(ponts?|jours? de pont)(\s|$)/, best: /(mieux|meilleur\S*|optimis\S*) (\S+ )*(conges?|vacances)(\s|$)|(conges?|vacances) (\S+ )*(mieux|optimis\S*)(\s|$)/, long: /(week-ends?|weekends?) (prolonges?|de \S+ jours)|longs? (week-ends?|weekends?)/,
      head: "Ponts {p}", next: "Les prochains ponts", next1: "Le prochain pont", hBest: "Beaucoup de repos avec peu de congés, {p}", hBest0: "Beaucoup de repos avec peu de congés",
      hLong: "Week-ends prolongés {p}", nLong: "Les prochains week-ends prolongés", nLong1: "Le prochain week-end prolongé",
      day: "{d} ({h}, {n} jours de suite)", run0: "{s} ({n} jours)", run: "{s} ({n} jours de repos avec {k})", leave: ["1 jour de congé", "{k} jours de congé"], none: "aucun", note: "Selon les jours fériés nationaux.",
      wd: /jours? (ouvres?|ouvrables?|de travail|travailles?)/, til: /(^|\s)(jusqu\S*|avant|reste|reste-t-il|restent|d'ici)(\s|$)/, w: ["jour ouvré", "jours ouvrés"], tilT: "D'ici {d} : encore {n} {w}{i}.", incl: ", aujourd'hui compris", wdNote: "Sans les week-ends ni les jours fériés nationaux.",
      wdStop: "combien de jours jour ouvres ouvre ouvrables travail travailles y a t il a-t-il reste reste-t-il restent avant jusqu'a jusqu'au jusqu'aux d'ici le la les mon ma mes en",
      wh: /(^|\s)(quand|quels?|quelles?)(\s|$)/, m: /(^|\s)matin(s|ees?)?(\s|$)/, a: /apres-midi/, e: /(^|\s)soir(s|ees?)?(\s|$)/,
      all: "jours entièrement libres", parts: ["matinées libres", "après-midi libres", "soirées libres"], noDay: "aucun", noDayF: "aucune", nextW: "Votre prochain week-end libre : {s}.", nextD: "Votre prochain jour libre : {d}.", noW: "Aucun week-end n'est entièrement libre dans les 12 prochains mois."
    },
    it: {
      bridge: /(^|\s)pont[ei](\s|$)/, best: /(meglio|migliore|sfrutt\S*) (\S+ )*ferie(\s|$)|(^|\s)ferie (\S+ )*(meglio|migliore|sfrutt\S*)(\s|$)/, long: /(weekend|week-end|fine settimana) lungh?[oi]/,
      head: "Ponti {p}", next: "I prossimi ponti", next1: "Il prossimo ponte", hBest: "Tanti giorni liberi con poche ferie, {p}", hBest0: "Tanti giorni liberi con poche ferie",
      hLong: "Weekend lunghi {p}", nLong: "I prossimi weekend lunghi", nLong1: "Il prossimo weekend lungo",
      day: "{d} ({h}, {n} giorni di fila)", run0: "{s} ({n} giorni)", run: "{s} ({n} giorni liberi con {k})", leave: ["1 giorno di ferie", "{k} giorni di ferie"], none: "nessuno", note: "In base alle festività nazionali.",
      wd: /giorn[oi] (lavorativ[oi]|di lavoro|feriali)/, til: /(^|\s)(fino|mancano|prima|restano)(\s|$)/, w: ["giorno lavorativo", "giorni lavorativi"], tilT: "Fino a {d}: ancora {n} {w}{i}.", incl: ", oggi compreso", wdNote: "Senza weekend e festività nazionali.",
      wdStop: "quanti giorni giorno lavorativi lavorativo feriali di lavoro ci sono mancano restano ha ho fino prima a al alla alle all' il la le mie mio mia",
      wh: /(^|\s)(quando|quale|quali|che giorn[oi]|in che giorn[oi])(\s|$)/, m: /mattin/, a: /pomerigg/, e: /(^|\s)(sera|sere|serate?)(\s|$)/,
      all: "giorni completamente liberi", parts: ["mattine libere", "pomeriggi liberi", "serate libere"], noDay: "nessuno", noDayF: "nessuna", nextW: "Il tuo prossimo weekend libero: {s}.", nextD: "Il tuo prossimo giorno libero: {d}.", noW: "Nei prossimi 12 mesi nessun weekend è completamente libero."
    },
    nl: {
      bridge: /brugdag/, best: /(beste?|slim|slimste|optimaal) (\S+ )*(vakantie\S*|verlof\S*|vrije dagen|vrij)(\s|$)|(vakantie\S*|verlof\S*|vrije dagen|vrij) (\S+ )*(best|slim|slimste|optimaal)(\s|$)/, long: /lange? (weekend|weekenden|weekeinde)/,
      head: "Brugdagen {p}", next: "De volgende brugdagen", next1: "De volgende brugdag", hBest: "Veel vrij met weinig vakantiedagen, {p}", hBest0: "Veel vrij met weinig vakantiedagen",
      hLong: "Lange weekenden {p}", nLong: "De volgende lange weekenden", nLong1: "Het volgende lange weekend",
      day: "{d} ({h}, {n} dagen achter elkaar)", run0: "{s} ({n} dagen)", run: "{s} ({n} dagen vrij met {k})", leave: ["1 vakantiedag", "{k} vakantiedagen"], none: "geen", note: "Berekend met de landelijke feestdagen.",
      wd: /werkdag/, til: /(^|\s)(tot|voor)(\s|$)/, w: ["werkdag", "werkdagen"], tilT: "Tot {d}: nog {n} {w}{i}.", incl: ", vandaag meegeteld", wdNote: "Zonder weekenden en landelijke feestdagen.",
      wdStop: "hoeveel werkdagen werkdag zijn er nog tot voor het de mijn heb ik heeft in is",
      wh: /(^|\s)(wanneer|welke?)(\s|$)/, m: /ochtend/, a: /middag/, e: /avond/,
      all: "helemaal vrij", parts: ["'s ochtends vrij", "'s middags vrij", "'s avonds vrij"], noDay: "geen dag", nextW: "Je volgende vrije weekend: {s}.", nextD: "Je volgende vrije dag: {d}.", noW: "In de komende 12 maanden is geen weekend helemaal vrij."
    },
    pl: {
      bridge: /(^|\s)(mostk\S*|mostek|pomost\S*)(\s|$)|(warto|oplaca sie) (\S+ )*wolne/, best: /(najlepiej|sprytnie|optymalnie|korzystnie) (\S+ )*urlop\S*|urlop\S* (\S+ )*(najlepiej|sprytnie|optymalnie|korzystnie)(\s|$)/, long: /dlug\S* weekend/,
      head: "Dni, w które warto wziąć wolne, {p}", next: "Dni, w które warto wziąć wolne", next1: "Najbliższy dzień, w który warto wziąć wolne", hBest: "Dużo wolnego za mało urlopu, {p}", hBest0: "Dużo wolnego za mało urlopu",
      hLong: "Długie weekendy {p}", nLong: "Najbliższe długie weekendy", nLong1: "Najbliższy długi weekend",
      day: "{d} ({h}, {n} dni z rzędu)", run0: "{s} ({n} dni)", run: "{s} ({n} dni wolnego za {k})", leave: ["1 dzień urlopu", "{k} dni urlopu"], none: "brak", note: "Na podstawie świąt ogólnopolskich.",
      wd: /dni\S* robocz|dzien robocz/, til: /(^|\s)(do|zostalo|pozostalo)(\s|$)/, w: ["dzień roboczy", "dni robocze", "dni roboczych"], tilT: "Do {d}: jeszcze {n} {w}{i}.", incl: ", licząc dzisiaj", wdNote: "Bez weekendów i świąt ogólnopolskich.",
      wdStop: "ile dni roboczych robocze roboczy jest ma mam zostalo pozostalo do jeszcze mojego mojej moich w",
      wh: /(^|\s)(kiedy|ktor\S*|jaki\S*)(\s|$)/, m: /(^|\s)(rano|poranek|poranki|przed poludniem)(\s|$)/, a: /po poludniu|popoludni/, e: /wieczor/,
      all: "całkiem wolne dni", parts: ["wolne przedpołudnia", "wolne popołudnia", "wolne wieczory"], noDay: "brak", nextW: "Twój najbliższy wolny weekend: {s}.", nextD: "Twój najbliższy wolny dzień: {d}.", noW: "W ciągu najbliższych 12 miesięcy żaden weekend nie jest całkiem wolny."
    },
    pt: {
      bridge: /(^|\s)pontes?(\s|$)/, best: /(melhor|otim\S*|aproveitar) (\S+ )*ferias(\s|$)|(^|\s)ferias (\S+ )*(melhor|aproveitar)(\s|$)/, long: /fi(m|ns) de semana (prolongad|long|comprid|grande)/,
      head: "Pontes {p}", next: "As próximas pontes", next1: "A próxima ponte", hBest: "Muitos dias livres com poucas férias, {p}", hBest0: "Muitos dias livres com poucas férias",
      hLong: "Fins de semana prolongados {p}", nLong: "Os próximos fins de semana prolongados", nLong1: "O próximo fim de semana prolongado",
      day: "{d} ({h}, {n} dias seguidos)", run0: "{s} ({n} dias)", run: "{s} ({n} dias livres com {k})", leave: ["1 dia de férias", "{k} dias de férias"], none: "não há", note: "Com base nos feriados nacionais.",
      wd: /dias? (uteis|util|de trabalho)/, til: /(^|\s)(ate|faltam|para)(\s|$)/, w: ["dia útil", "dias úteis"], tilT: "Até {d}: ainda {n} {w}{i}.", incl: ", contando hoje", wdNote: "Sem fins de semana nem feriados nacionais.",
      wdStop: "quantos dias dia uteis util de trabalho ha faltam tem tenho ate ao as aos a o para meu minha minhas meus",
      wh: /(^|\s)(quando|que dias?|qual|quais|que tardes?|que noites?)(\s|$)/, m: /(^|\s)(de manha|da manha|manhas)(\s|$)/, a: /(^|\s)tardes?(\s|$)/, e: /(^|\s)noites?(\s|$)/,
      all: "dias totalmente livres", parts: ["manhãs livres", "tardes livres", "noites livres"], noDay: "não há", nextW: "O seu próximo fim de semana livre: {s}.", nextD: "O seu próximo dia livre: {d}.", noW: "Nos próximos 12 meses nenhum fim de semana está totalmente livre."
    },
    tr: {
      bridge: /kopru (gun|izn|izin|tatil)/, best: /(en iyi|en verimli|akillica) (\S+ )*(izin\S*|izni\S*)(\s|$)|(izin\S*|izni\S*) (\S+ )*(en iyi|en verimli|akillica|birlestir\S*)(\s|$)/, long: /uzun hafta son/,
      head: "Köprü günleri {p}", next: "Sıradaki köprü günleri", next1: "Sıradaki köprü günü", hBest: "Az izinle çok tatil, {p}", hBest0: "Az izinle çok tatil",
      hLong: "Uzun hafta sonları {p}", nLong: "Sıradaki uzun hafta sonları", nLong1: "Sıradaki uzun hafta sonu",
      day: "{d} ({h}, üst üste {n} gün)", run0: "{s} ({n} gün)", run: "{s} ({k} izinle {n} gün tatil)", leave: ["1 gün", "{k} gün"], none: "yok", note: "Resmî tatillere göre hesaplandı.",
      wd: /is gunu|is gun/, til: /kadar|kaldi|kaliyor|(ina|ine|una|une|ya|ye) kac is gun/, w: ["iş günü", "iş günü"], tilT: "{d} tarihine kadar: {n} {w}{i}.", tilI: "{d} için: {n} {w}{i}.", incl: ", bugün dâhil", wdNote: "Hafta sonları ve resmî tatiller hariç.",
      wdStop: "kac is gunu gun var kaldi kaliyor kadar benim ne",
      wh: /ne zaman|(^|\s)hangi(\s|$)/, m: /sabah/, a: /ogleden sonra/, e: /aksam/,
      all: "tamamen boş günler", parts: ["sabahı boş günler", "öğleden sonrası boş günler", "akşamı boş günler"], noDay: "yok", nextW: "Sıradaki boş hafta sonun: {s}.", nextD: "Sıradaki boş günün: {d}.", noW: "Önümüzdeki 12 ayda tamamen boş bir hafta sonu yok."
    }
  };

  var L, K;
  function fill(s, v) { return K.fill(s, v); }
  function cap(s) { return K.cap(s); }
  function nowY() { return today().getFullYear(); }
  function lastDay(y) { return new Date(y, 11, 31); }

  // ---------- freie Tage des Landes ----------
  var hol = {};
  function readHolidays(a, b) {
    var c = (typeof holidayCountry === "function" && holidayCountry()) || (typeof HOLIDAY_DEFAULT !== "undefined" && HOLIDAY_DEFAULT[LANG]) || "";
    hol = typeof holidayMap === "function" ? holidayMap(a.getFullYear() - 1, b.getFullYear() + 1, c) : {};
  }
  function off(d) { return d.getDay() % 6 === 0 || !!hol[toISO(d)]; }
  // Freie Tage am Stück rund um a..b (a..b gilt als frei genommen)
  function around(a, b) {
    while (off(addDays(a, -1))) a = addDays(a, -1);
    while (off(addDays(b, 1))) b = addDays(b, 1);
    return { a: a, b: b, n: diffDays(a, b) + 1 };
  }
  // Feiertage an einem Wochentag in a..b: höchstens zwei Namen
  function holNames(a, b) {
    var out = [];
    for (var d = a; d <= b; d = addDays(d, 1)) if (d.getDay() % 6 && hol[toISO(d)]) {
      var n = hol[toISO(d)].split(" · ")[0];
      if (out.indexOf(n) < 0) out.push(n);
    }
    return out.slice(0, 2).join(", ");
  }
  function firstWork(from, to) { // Brücken: alle Lücken von k Arbeitstagen zwischen freien Tagen, mit Feiertag an einem Wochentag
    var out = [];
    for (var d = from; d <= to; d = addDays(d, 1)) {
      if (off(d) || !off(addDays(d, -1))) continue;
      var b = d, k = 1;
      while (!off(addDays(b, 1)) && k < 6) { b = addDays(b, 1); k++; }
      if (k > 4) continue;
      var r = around(d, b), h = holNames(r.a, r.b);
      if (h) out.push({ from: d, k: k, a: r.a, b: r.b, n: r.n, h: h });
    }
    return out;
  }
  function spanT(a, b, withYear) { return livoDates.span(a, b, withYear); }
  function period(text, q, s) { // gefragter Monat oder gefragtes Jahr (y = Überschrift), sonst die nächsten 12 Monate
    var Q = K.qx(), t0 = today(), ym = K.askedMonth(text, s), y = livoDates.year(q) || (Q.nextYear.test(s) ? nowY() + 1 : Q.rest.test(s) ? nowY() : 0);
    if (ym) return { y: K.monthName(ym.y, ym.m) + " " + ym.y, from: new Date(ym.y, ym.m - 1, 1), to: new Date(ym.y, ym.m, 0) };
    return { y: y, from: y && y !== nowY() ? new Date(y, 0, 1) : t0, to: y ? lastDay(y) : addDays(t0, 365) };
  }
  function joined(head, list) { return head + K.colon() + " " + (list.length ? K.listText(list) : L.none) + ". " + L.note; }
  function one(q, many) { return K.ask().next.test(q) && !many.test(q) || /(^|\s)(nachste|nachster|nachstes|next|επομεν(η|ο)|proximo|proxima|prochain|prochaine|prossimo|prossima|volgende|nastepny|najblizszy|siradaki|bir sonraki)(\s|$)/.test(q) && !many.test(q); }
  var MANY = /tage(\s|$)|days|wochenenden|weekends|μερεσ|γεφυρεσ|τριημερα|σαββατοκυριακα|puentes|fines|ponts|week-ends|ponti|lunghi|dagen|weekenden|mostki|weekendy|pontes|fins|gunleri|sonlari/;

  function bridges(text, q, s) {
    var p = period(text, q, s);
    readHolidays(p.from, p.to);
    var list = firstWork(p.from, p.to).filter(function (x) { return x.k === 1; }), single = !p.y && one(q, MANY);
    var head = p.y ? fill(L.head, { p: p.y }) : single && list.length ? L.next1 : L.next, sameY = !!p.y;
    if (single) list = list.slice(0, 1);
    return joined(head, list.slice(0, 6).map(function (x) { return fill(L.day, { d: K.dayText(x.from, true, sameY), h: x.h, n: x.n }); }));
  }
  // Urlaub geschickt legen: die Lücken mit den meisten freien Tagen je Urlaubstag, ohne Überschneidung, höchstens vier
  function bestLeave(text, q, s) {
    var p = period(text, q, s), pick = [];
    readHolidays(p.from, p.to);
    firstWork(p.from, p.to).filter(function (x) { return x.n / x.k >= 2; })
      .sort(function (x, y) { return y.n / y.k - x.n / x.k || y.n - x.n; })
      .forEach(function (x) { if (pick.length < 4 && !pick.some(function (y) { return x.a <= y.b && y.a <= x.b; })) pick.push(x); });
    pick.sort(function (x, y) { return x.a - y.a; });
    return joined(p.y ? fill(L.hBest, { p: p.y }) : L.hBest0, pick.map(function (x) { return runText(x, !p.y); }));
  }
  function runText(x, withYear) {
    return fill(x.k ? L.run : L.run0, { s: spanT(x.a, x.b, withYear && x.b.getFullYear() !== nowY()), n: x.n, k: fill(L.leave[x.k === 1 ? 0 : 1], { k: x.k }) });
  }
  // Lange Wochenenden: mindestens 3 freie Tage mit Samstag und Sonntag - ohne Urlaub oder mit einem Brückentag
  function longWeekends(text, q, s) {
    var p = period(text, q, s), list = [];
    readHolidays(p.from, p.to);
    for (var d = p.from; d <= p.to; d = addDays(d, 1)) {
      if (!off(d)) continue;
      var r = around(d, d), h = holNames(r.a, r.b);
      if (r.n >= 3 && h) list.push({ a: r.a, b: r.b, n: r.n, k: 0 });
      d = r.b;
    }
    firstWork(p.from, p.to).forEach(function (x) { if (x.k === 1) { list = list.filter(function (y) { return y.b < x.a || y.a > x.b; }); list.push(x); } });
    list.sort(function (x, y) { return x.a - y.a; });
    var single = !p.y && one(q, MANY);
    if (single) list = list.slice(0, 1);
    return joined(p.y ? fill(L.hLong, { p: p.y }) : single && list.length ? L.nLong1 : L.nLong, list.slice(0, p.y ? 8 : 4).map(function (x) { return runText(x, !p.y); }));
  }

  // ---------- Arbeitstage ----------
  // Datum nach "bis" mit Artikel: "hasta el 25 de diciembre", "fino all'8 dicembre", "μέχρι τις 25 Δεκεμβρίου"
  function theDay(d) {
    var n = d.getDate(), a = { es: "el ", fr: "au ", it: n === 8 || n === 11 ? "all'" : "al ", el: n === 1 ? "την " : "τις " }[LANG];
    return (a || "") + K.dayText(d);
  }
  function countWork(a, b) { var n = 0; for (var d = a; d <= b; d = addDays(d, 1)) if (!off(d)) n++; return n; }
  function wWord(n) { return L.w[n === 1 ? 0 : L.w.length === 3 && !(n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)) ? 2 : 1]; }
  function periodWork(label, a, b) { return cap(label) + K.colon() + " " + countWork(a, b) + " " + wWord(countWork(a, b)) + ". " + L.wdNote; }
  function workdays(text, s, q) {
    var t0 = today(), Q = K.qx(), r = livoDates.range(text), ym = K.askedMonth(text, s), y = livoDates.year(q) || (Q.nextYear.test(s) ? nowY() + 1 : 0);
    readHolidays(t0, addDays(t0, 366 * 2));
    if (r) { readHolidays(r.a, r.b); return periodWork(spanT(r.a, r.b, r.b.getFullYear() !== nowY()), r.a, r.b); }
    function until(name, d, inclusive) { // bis zum Tag davor; heute zählt mit, wenn es ein Arbeitstag ist
      readHolidays(t0, d);
      var n = countWork(t0, inclusive ? d : addDays(d, -1));
      return cap(fill(L.tilT.replace(LANG === "it" && /^al/.test(name) ? "Fino a " : "\u0000", "Fino "), { d: name, n: n, w: wWord(n), i: off(t0) ? "" : L.incl })) + " " + L.wdNote;
    }
    if (Q.rest.test(s) && !ym) return until(theDay(lastDay(nowY())), lastDay(nowY()), true);
    if (Q.until.test(s) && ym) { var e = new Date(ym.y, ym.m, 0); return until(theDay(e), e, true); }
    if (L.til.test(q)) {
      var no = {}, d = livoDates.date(text);
      L.wdStop.split(" ").forEach(function (w) { no[w] = 1; });
      if (d) return d < t0 ? null : until(theDay(d), d, false);
      var hits = K.whenHits(q.split(" ").filter(function (w) { return w && !no[w]; }).join(" ")), it = (hits || []).filter(function (x) { return fromISO(x.due) >= t0; })[0];
      if (it) return until((LANG === "pl" ? "„" + K.title(it) + "”" : K.title(it)) + " (" + K.dayText(fromISO(it.due)) + ")", fromISO(it.due), false);
      if (!ym) return null;
    }
    if (ym) { readHolidays(new Date(ym.y, 0, 1), lastDay(ym.y)); return periodWork(K.monthName(ym.y, ym.m) + " " + ym.y, new Date(ym.y, ym.m - 1, 1), new Date(ym.y, ym.m, 0)); }
    if (y) { readHolidays(new Date(y, 0, 1), lastDay(y)); return periodWork(String(y), new Date(y, 0, 1), lastDay(y)); }
    var mo = K.monday(t0), lab = K.labels();
    if (Q.nextWeek.test(s)) { var m1 = addDays(mo, 7); return periodWork(lab.nextWeek + ", " + K.spanText(m1, addDays(m1, 6)), m1, addDays(m1, 6)); }
    if (K.ask().week.test(s)) return periodWork(K.ranges().week.replace(/\s*:$/, "") + ", " + K.spanText(mo, addDays(mo, 6)), mo, addDays(mo, 6));
    return null;
  }

  // ---------- freie Tage und Wochenenden im eigenen Kalender ----------
  // Belegt = ein Termin mit Uhrzeit oder ein laufender Zeitraum (Urlaub, Reise); ganztägige Fristen belegen keine Zeit
  function busy(list, part) {
    return (list || []).some(function (it) {
      if (it.end) return true;
      if (!it.time) return false;
      if (!part) return true;
      var a = minutes(it.time), b = it.timeEnd ? minutes(it.timeEnd) : a + 60;
      return a < part[1] && Math.max(b, a + 1) > part[0];
    });
  }
  function freeDays(text, s, q) {
    var F = K.free(), A = K.ask(), Q = K.qx(), t0 = today(), lab = K.labels();
    if (!(F.q.test(s) || /next (free day|day off)/.test(q)) || F.not.test(s) || !L.wh.test(q)) return null;
    var ex = null;
    try { ex = extract(String(text)); } catch (e) {}
    if (ex && ex.time) return null; // "Wann habe ich um 18 Uhr Zeit?": wie bisher
    if (Q.weekend.test(s)) { // das nächste ganz freie Wochenende
      // "Wann habe ich am Wochenende Zeit?" fragt nach den Stunden am nächsten Wochenende: wie bisher
      if (/(am|dieses|this|the|χρονο το|αυτο το|στο|este|en el|ce|le|questo|nel|dit|in het|ten|w|no|neste|bu) (wochenende|weekend|week-end|σαββατοκυριακο|fin de semana|fim de semana|fine settimana|hafta sonu)/.test(q)) return null;
      var wm = K.askedMonth(text, s), sat = addDays(K.monday(t0), 5);
      if (wm && new Date(wm.y, wm.m - 1, 1) > t0) { sat = new Date(wm.y, wm.m - 1, 1); sat = addDays(sat, 6 - sat.getDay()); }
      var occ = occurrences(t0, addDays(sat, 372));
      if (sat < t0) sat = addDays(sat, 7);
      for (var i = 0; i < 52; i++, sat = addDays(sat, 7)) {
        var sun = addDays(sat, 1);
        if (!busy(occ[toISO(sat)]) && !busy(occ[toISO(sun)])) return fill(L.nextW, { s: spanT(sat, sun, sun.getFullYear() !== nowY()) });
      }
      return L.noW;
    }
    // ein bestimmter Tag ("am 17. Januar", "nächste Woche Dienstag"): wie bisher. Zeiträume liest date() als ihren letzten Tag.
    var ym = K.askedMonth(text, s), day = livoDates.date(text), w1 = Q.nextWeek.test(s) && !Q.weekAfter.test(s);
    if (ym && !ym.rel && (/(^|\s)\d{1,2}(\s|$)/.test(s) || (day && day.getMonth() + 1 === ym.m && day.getDate() < 28))) return null;
    if (w1 && day && diffDays(t0, day) !== 7) return null;
    var names = typeof LEX !== "undefined" && LEX[LANG] && LEX[LANG].weekdays || {}, low = String(text).toLowerCase().split(/[^\p{L}]+/u);
    if (low.some(function (w) { return w && names.hasOwnProperty(w); })) return null; // "nächste Woche Dienstag"
    if (!ym && !w1 && !Q.weekAfter.test(s) && !Q.nextDays.test(s) && (day || A.today.test(s) || (A.tomorrow.test(s) && !L.m.test(q)))) return null;
    var part = L.m.test(q) ? 0 : L.a.test(q) ? 1 : L.e.test(q) ? 2 : -1, mins = part < 0 ? null : [[480, 720], [780, 1080], [1080, 1320]][part];
    var from = t0, to = addDays(t0, 6), head = lab.next7, m;
    if (Q.weekAfter.test(s)) { from = addDays(K.monday(t0), 14); to = addDays(from, 6); head = lab.weekAfter; }
    else if (w1) { from = addDays(K.monday(t0), 7); to = addDays(from, 6); head = lab.nextWeek; }
    else if (ym) { from = new Date(ym.y, ym.m - 1, 1); if (from < t0) from = t0; to = new Date(ym.y, ym.m, 0); head = cap(K.monthName(ym.y, ym.m)) + (ym.y !== nowY() ? " " + ym.y : ""); }
    else if (A.week.test(s)) { to = addDays(K.monday(t0), 6); head = K.ranges().week.replace(/\s*:$/, ""); }
    else if ((m = Q.nextDays.exec(s)) && K.numberOf(m[m.length - 1])) { to = addDays(t0, Math.min(31, K.numberOf(m[m.length - 1]))); head = fill(lab.nextDays, { n: K.numberOf(m[m.length - 1]) }); }
    else if (part < 0 && one(q, MANY)) { // der nächste freie Tag
      var occ2 = occurrences(t0, addDays(t0, 90));
      for (var d2 = t0, j = 0; j < 90; j++, d2 = addDays(d2, 1)) if (!busy(occ2[toISO(d2)])) return fill(L.nextD, { d: label(d2) });
      return null;
    }
    var map = occurrences(from, to), runs = [];
    for (var d = from; d <= to; d = addDays(d, 1)) {
      if (busy(map[toISO(d)], mins)) continue;
      var last = runs[runs.length - 1];
      if (last && toISO(addDays(last.b, 1)) === toISO(d)) last.b = d; else runs.push({ a: d, b: d });
    }
    var parts = [], far = diffDays(t0, to) > 8; // bis zu einer guten Woche die Wochentage nennen, sonst Zeiträume
    runs.forEach(function (r) {
      if (far && diffDays(r.a, r.b) > 1) { parts.push(K.spanText(r.a, r.b)); return; }
      for (var x = r.a; x <= r.b; x = addDays(x, 1)) parts.push(far ? K.dayText(x, true, true) : label(x));
    });
    if (parts.length > 8) parts = parts.slice(0, 8);
    var none = part >= 0 && L.noDayF && part !== 1 ? L.noDayF : L.noDay;
    return cap(head) + ", " + (part < 0 ? L.all : L.parts[part]) + K.colon() + " " + (parts.length ? K.listText(parts) : none) + ".";
  }
  function label(d) {
    var n = diffDays(today(), d), S = K.say();
    return n === 0 ? S.today : n === 1 ? S.tomorrow : n < 7 ? new Intl.DateTimeFormat(LOCALE || LANG, { weekday: "long" }).format(d) : K.dayText(d, true);
  }

  // ---------- Einstieg ----------
  window.livoPlan = function (text, s) {
    K = window.livoKit; L = P[LANG];
    if (!K || !L || typeof livoDates === "undefined") return null;
    var q = s.replace(/ı/g, "i").replace(/ς/g, "σ").replace(/(^|\s)(20\d\d)'\S+/, "$1$2"), r = null; // türkisch "2027'de"
    if (L.wd.test(q) && K.qx().count.test(s)) r = workdays(text, s, q);
    else if (L.bridge.test(q)) r = bridges(text, q, s);
    else if (L.long.test(q)) r = longWeekends(text, q, s);
    else if (L.best.test(q)) r = bestLeave(text, q, s);
    else r = freeDays(text, s, q);
    return r ? r.replace(/\.\.(\s|$)/g, ".$1").replace(/(^|[\s–(])0(\d)(?=[\s–])/g, "$1$2") : null; // italienisch "01–06 gennaio"
  };
})();
