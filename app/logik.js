// heylivo: kleine Denkaufgaben für "Frag Livo" (seit 30.12.2026, Deutsch, Englisch, Griechisch) - auf dem Gerät:
//   "Was ist die Hälfte von 50?", "Ist 13 eine Primzahl?", "Was ist größer, 5 oder 8?", "Ich bin 1980 geboren, wie alt bin ich?",
//   "Wie lange ist es von 8 Uhr bis 16:30?", "Ein Pullover kostet 50 Euro und ist 20 Prozent reduziert", "Wie viele Ecken hat ein Würfel?"
// Es muss immer der ganze Satz passen, sonst null und es geht weiter wie bisher. Test: automation/fragen/logik.test.mjs
(function (root) {
  var WORDS = {
    de: "null eins zwei drei vier fünf sechs sieben acht neun zehn elf zwölf", en: "zero one two three four five six seven eight nine ten eleven twelve", el: "μηδέν ένα δύο τρία τέσσερα πέντε έξι επτά οκτώ εννέα δέκα έντεκα δώδεκα"
  };
  var LOC = { de: "de-DE", en: "en-GB", el: "el-GR" };
  var T = {
    de: {
      part: [[/^(?:was ist |wie viel ist |wie ?viel sind |wieviel ist )?(?:die )?halfte von N$/, 0.5, "Die Hälfte von {a} ist {b}."], [/^(?:was ist |wie viel ist )?(?:das )?doppelte von N$/, 2, "Das Doppelte von {a} ist {b}."], [/^(?:was ist |wie viel ist )?(?:das )?dreifache von N$/, 3, "Das Dreifache von {a} ist {b}."], [/^(?:was ist |wie viel ist )?ein drittel von N$/, 1 / 3, "Ein Drittel von {a} ist {b}."], [/^(?:was ist |wie viel ist )?ein viertel von N$/, 0.25, "Ein Viertel von {a} ist {b}."], [/^(?:was ist |wie viel ist |wie viel sind )?(?:3|drei) ?viertel von N$/, 0.75, "Drei Viertel von {a} sind {b}."], [/^(?:was ist |wie viel ist |wie viel sind )?(?:2|zwei) ?drittel von N$/, 2 / 3, "Zwei Drittel von {a} sind {b}."]],
      even: /^ist (?:die )?(?:zahl )?N (?:eine )?(gerade|ungerade)(?: zahl)?$/, evenT: ["{a} ist eine gerade Zahl.", "{a} ist eine ungerade Zahl."], odd: "ungerade", yes: "Ja, ", no: "Nein, ",
      prime: /^ist (?:die )?(?:zahl )?N (?:eine )?primzahl$/, primeY: "{a} ist eine Primzahl. Man kann sie nur durch 1 und durch sich selbst teilen.", primeN: "{a} kann man zum Beispiel durch {b} teilen.", prime1: "die 1 zählt nicht als Primzahl.",
      big: /^(?:was|welche zahl|welche) ist (grosser|mehr|kleiner|weniger) N oder N$/, small: /kleiner|weniger/, bigT: ["{a} ist größer als {b}.", "{a} ist kleiner als {b}."],
      born: [/^(?:ich bin|ich wurde|wenn ich) (?:im jahr )?Y geboren(?: bin| wurde)?(?: und)? wie alt (?:bin|werde|ware) ich(?: jetzt| heute| dieses jahr)?$/, /^wie alt (?:bin|werde) ich(?: jetzt| dieses jahr)? wenn ich (?:im jahr )?Y geboren (?:bin|wurde)$/], bornO: [/^wie alt ist (?:jemand |man )?(?:mit |der |vom )?jahrgang Y$/, /^wie alt ist (?:jemand|man|einer|eine person|ein mensch)(?: der| die| wenn man| wenn er)? (?:im jahr )?Y geboren(?: ist| wurde| wurd| bin)?$/, /^(?:jemand mit )?(?:jahrgang|geboren) Y wie alt(?: ist das| ist man| bin ich)?$/],
      ageT: "Du bist {a}, wenn du dieses Jahr schon Geburtstag hattest, sonst {b}.", ageO: "{a} Jahre, wenn der Geburtstag in diesem Jahr schon war, sonst {b}.",
      span: /^(?:wie lange ist es|wie viele stunden sind es|wie viele stunden sind|wie viel zeit ist|wie lange ist|wie viele stunden ist) (?:von|zwischen) C (?:bis|und) C$/, spanT: "Von {a} bis {b} sind es {c}.", u: " Uhr", h: ["Stunde", "Stunden"], m: ["Minute", "Minuten"], and: " und ",
      plus: [/^(?:wenn ich |ich )?(?:gehe |schlafe |fange |starte |beginne )?(?:um )?C .*?N stunden(?: lang)?(?: schlafe| schlafen| arbeite| arbeiten| fahre| fahren| brauche| unterwegs bin)? (?:wann|um wie viel uhr|um wieviel uhr|wie spat ist es|wie viel uhr ist es)(?: .*)?$/, /^(?:wie spat|wie viel uhr) ist es N stunden nach C$/, /^was ist C plus N stunden$/], plusT: "Um {c}.",
      sale: [/^(?:.{0,40} )?(?:kostet|kosten|kostete) N euro (?:und |mit )?(?:ist |sind |wird |minus )?(?:um )?N (?:prozent|%) (?:reduziert|rabatt|billiger|gunstiger|nachlass|runtergesetzt|ermassigt)(?: .*)?$/], sale2: [/^(?:wie viel |wieviel |was )?(?:sind |ist |kostet |kosten )?N euro (?:minus|mit|bei|abzuglich) N (?:prozent|%)(?: rabatt| nachlass| skonto)?$/, /^(?:wie viel |was )(?:sind |ist |kosten? )N (?:prozent|%) rabatt (?:auf|von) N euro$/], saleT: "Mit {p} Prozent Rabatt sind es noch {b} Euro. Du sparst {s} Euro.",
      tip: /^(?:wie viel |wieviel |was )?(?:sind |ist )?N (?:prozent|%) (?:trinkgeld|steuer|steuern|rabatt|zinsen|provision|mehrwertsteuer|skonto) (?:von|auf|bei|fur) N(?: euro)?$/, tipT: "{p} Prozent von {a} Euro sind {b} Euro.",
      fuel: [/^(?:wie ?viel|was) koste[tn] (?:es )?wenn (?:1|ein|eine) \S+ N euro kostet und ich N \S+ (?:tanke|kaufe|nehme|brauche|bestelle)$/], fuelT: "Das kostet {b} Euro, denn {a} mal {c} ist {b}.",
      timer: /^(?:erinner[en]? mich|weck[e]? mich|sag mir bescheid|melde dich|stell[e]? (?:mir )?(?:bitte )?(?:einen |den )?(?:timer|wecker|kurzzeitmesser))(?: bitte)?(?: mal)? (?:.*(?:in|auf|fur|von) N (?:minuten?|sekunden?|min)(?: .*)?|(?:auf|fur|um|morgen|heute) .*)$|^(?:kannst|konntest) du mich .*wecken$/, timerNot: /^erinner[en]? mich (?!.* (?:minuten?|sekunden?|min)(?: |$))/, timerT: "Einen Wecker oder Timer habe ich leider nicht, dafür ist die Uhr in deinem Handy da. Ich erinnere dich an Termine und Fristen.",
      cross: /^(?:was|wie|wie hoch) ist die quersumme (?:von|aus) N$/, crossT: "Die Quersumme von {a} ist {b}.",
      root: /^(?:was|wie viel|wie hoch) ist die (?:quadrat)?wurzel (?:aus|von) N$/, rootT: "Die Wurzel aus {a} ist {b}.",
      share: /^(?:wir sind )?N (?:personen|leute|freunde|kinder|freundinnen|menschen|kollegen)(?: und)? teilen(?: uns| sich)? (?:die |eine |die rechnung von |eine rechnung von |die kosten von )?N euro wie ?viel (?:zahlt|bezahlt|muss|bekommt|kriegt|hat|ist das|sind das)(?: dann)?(?: jeder| jede| pro person| fur jeden| pro kopf)(?: zahlen| bezahlen)?$/, shareT: "Jeder {b} Euro, denn {a} geteilt durch {n} ist {b}.",
      leave: /^(?:ich brauche|der weg dauert|die fahrt dauert|ich fahre) N (minuten|stunden?)(?: und| ich)*(?: ich)? (?:muss|will|soll|mochte)(?: ich)? um C (?:da|dort|im buro|bei der arbeit|am bahnhof|am flughafen|in der schule) sein wann (?:muss|soll|sollte) ich (?:los|losfahren|losgehen|starten|aufbrechen|weg)$/, hour: /stund|hour|ωρ/, leaveT: "Spätestens um {c}. Plane am besten 10 Minuten Reserve ein.",
      pack: /^(?:(?:ich |wir )?(?:habe|haben|kaufe|kaufen) |es gibt |da sind |in )?N \S+ (?:mit|sind|haben|zu)? ?(?:je|jeweils|jede[rs]?)? ?N (\S+)(?: drin)? wie ?viele? (\S+) (?:sind|habe|haben|gibt|macht).*$/, packT: "Es sind {c} {w}, denn {a} mal {b} ist {c}.",
      far: /^.{0,40}?(?:fahrt|fahre|fahren|fliegt|lauft|laufe|geht|gehe|rennt) (?:mit |immer )?N (?:km|kilometer|kmh)(?: pro stunde| in der stunde| die stunde| h| je stunde)? wie weit (?:kommt|komme|kommen|fahrt|fahre|ist|bin) .*?in N stunden?$/, farT: "{c} Kilometer, denn {a} mal {b} ist {c}.",
      form: /^(?:wie ?viele) (ecken|kanten|seiten|flachen) hat (?:ein|eine|der|die|das) (\S+)$/, formT: ["{A} hat {n} {w}.", { ecken: "Ecken", kanten: "Kanten", seiten: "Seiten", flachen: "Flächen" }]
    },
    en: {
      part: [[/^(?:what is |what s |how much is )?half of N$/, 0.5, "Half of {a} is {b}."], [/^(?:what is |what s |how much is )?(?:the )?double (?:of )?N$/, 2, "Double {a} is {b}."], [/^(?:what is |what s |how much is )?(?:a |one )?third of N$/, 1 / 3, "A third of {a} is {b}."], [/^(?:what is |what s |how much is )?(?:a |one )?quarter of N$/, 0.25, "A quarter of {a} is {b}."], [/^(?:what is |what s |how much is )?(?:3|three) quarters of N$/, 0.75, "Three quarters of {a} is {b}."], [/^(?:what is |what s |how much is )?(?:2|two) thirds of N$/, 2 / 3, "Two thirds of {a} is {b}."]],
      even: /^is (?:the number )?N (?:an )?(even|odd)(?: number)?$/, evenT: ["{a} is an even number.", "{a} is an odd number."], odd: "odd", yes: "Yes, ", no: "No, ",
      prime: /^is (?:the number )?N (?:a )?prime(?: number)?$/, primeY: "{a} is a prime number. It can only be divided by 1 and by itself.", primeN: "{a} can be divided by {b}, for example.", prime1: "1 does not count as a prime number.",
      big: /^(?:what is|which is|what s|which number is) (bigger|larger|more|smaller|less) N or N$/, small: /smaller|less/, bigT: ["{a} is bigger than {b}.", "{a} is smaller than {b}."],
      born: [/^(?:i was|if i was) born in Y (?:how old am i|what is my age)(?: now)?$/, /^how old am i if i was born in Y$/], bornO: [/^how old is (?:someone|a person|somebody)(?: who was)? born in Y$/],
      ageT: "You are {a} if you've already had your birthday this year, otherwise {b}.", ageO: "{a} if the birthday has already been this year, otherwise {b}.",
      span: /^(?:how long is it|how many hours is it|how many hours are there|how many hours) (?:from|between) C (?:to|until|till|and) C$/, spanT: "From {a} to {b} it's {c}.", u: "", h: ["hour", "hours"], m: ["minute", "minutes"], and: " and ",
      plus: [/^(?:if i )?(?:go to bed |go to sleep |start |leave )(?:at )?C and (?:sleep |work |drive )(?:for )?N hours (?:when|what time)(?: .*)?$/, /^what time is it N hours after C$/], plusT: "At {c}.",
      sale: [/^(?:.{0,40} )?costs? N (?:euros?|pounds?|dollars?) (?:and is |and it s |with )?N (?:percent|%) (?:off|discount|reduced)(?: .*)?$/], sale2: [/^(?:what is |how much is )?N (?:percent|%) off N(?: euros?| pounds?| dollars?)?$/], sale2x: 1, saleT: "With {p} percent off it's {b}. You save {s}.",
      tip: /^(?:what is |how much is )?(?:a )?N (?:percent|%) (?:tip|tax|discount|commission|interest) (?:of|on|for) N(?: euros?| pounds?| dollars?)?$/, tipT: "{p} percent of {a} is {b}.",
      timer: /^(?:remind me|wake me(?: up)?|let me know|set (?:me )?(?:a |an |the )?(?:timer|alarm)) (?:.*(?:in|for) N (?:minutes?|seconds?|mins?)(?: .*)?|(?:at|for|tomorrow|today) .*)$|^(?:can|could) you wake me .*$/, timerNot: /^(?:remind me|let me know) (?!.* (?:minutes?|seconds?|mins?)(?: |$))/, timerT: "I don't have an alarm or a timer, sorry. The clock on your phone does that. I remind you of appointments and deadlines.",
      leave: /^(?:i need|it takes|it takes me|the trip takes) N (minutes|hours?)(?: and| to get there)*(?: i)? (?:have to|must|need to|want to)(?: be)? (?:there |be there |at work )?(?:at|by) C (?:when|what time) (?:do i have to|should i|must i) (?:leave|go|start)$/, hour: /hour/, leaveT: "At {c} at the latest. Allow 10 minutes to spare.",
      pack: /^(?:i have |we have |i buy |there are )?N \S+ (?:with|have|of) N (\S+)(?: each| in each)? how many (\S+) (?:are|do|is|have).*$/, packT: "It's {c} {w}, because {a} times {b} is {c}.",
      far: /^.{0,40}?(?:drives?|goes|go|travels?|runs?|walks?|flies|driving)(?: at)? N (?:km|kilomet(?:er|re)s?|miles?|mph|kmh)(?: per hour| an hour| h)? how far .*?in N hours?$/, farT: "{c}, because {a} times {b} is {c}.",
      form: /^how many (corners|edges|sides|faces) does (?:a|an) (\S+) have$/, formT: ["A {A} has {n} {w}.", null]
    },
    el: {
      part: [[/^(?:ποσο ειναι |ποιο ειναι |τι ειναι )?(?:το )?(?:μισο|μισα) του N$/, 0.5, "Το μισό του {a} είναι {b}."], [/^(?:ποσο ειναι |ποιο ειναι |τι ειναι )?(?:το )?διπλασιο του N$/, 2, "Το διπλάσιο του {a} είναι {b}."], [/^(?:ποσο ειναι |ποιο ειναι )?(?:το )?(?:1|ενα) τεταρτο του N$/, 0.25, "Το ένα τέταρτο του {a} είναι {b}."]],
      even: /^ειναι (?:το |ο )?(?:αριθμοσ )?N (?:αριθμοσ )?(αρτιοσ|ζυγοσ|ζυγο|περιττοσ|μονοσ|μονο)(?: αριθμοσ)?$/, evenT: ["Το {a} είναι ζυγός αριθμός.", "Το {a} είναι μονός αριθμός."], odd: /περιττ|μον/, yes: "Ναι. ", no: "Όχι. ",
      prime: /^ειναι (?:το |ο )?N πρωτοσ αριθμοσ$/, primeY: "Το {a} είναι πρώτος αριθμός. Διαιρείται μόνο με το 1 και τον εαυτό του.", primeN: "Το {a} διαιρείται για παράδειγμα με το {b}.", prime1: "Το 1 δεν θεωρείται πρώτος αριθμός.",
      big: /^(?:ποιο|τι) ειναι (μεγαλυτερο|μικροτερο)(?: το)? N η(?: το)? N$/, small: /μικρ/, bigT: ["Το {a} είναι μεγαλύτερο από το {b}.", "Το {a} είναι μικρότερο από το {b}."],
      born: [/^(?:αν )?(?:γεννηθηκα|εχω γεννηθει) το Y ποσο(?: χρονων)? ειμαι(?: τωρα)?$/, /^ποσο χρονων ειμαι αν γεννηθηκα το Y$/], bornO: [/^ποσο χρονων ειναι καποιοσ που γεννηθηκε το Y$/],
      ageT: "Είσαι {a}, αν είχες ήδη γενέθλια φέτος, αλλιώς {b}.", ageO: "{a}, αν έχουν περάσει ήδη τα γενέθλια φέτος, αλλιώς {b}.",
      span: /^ποσεσ ωρεσ ειναι απο (?:τισ )?C (?:μεχρι|εωσ|ωσ) (?:τισ )?C$/, spanT: "Από {a} μέχρι {b} είναι {c}.", u: "", h: ["ώρα", "ώρες"], m: ["λεπτό", "λεπτά"], and: " και ", plus: [], timer: /^(?:θυμισε μου|υπενθυμισε μου|ξυπνα με|ξυπνησε με|βαλε (?:μου )?(?:ξυπνητηρι|χρονομετρο|αντιστροφη μετρηση)) (?:.*σε N λεπτα?(?: .*)?|(?:για|στισ|αυριο|σημερα) .*)$|^μπορεισ να με ξυπνησεισ.*$/, timerNot: /^(?:θυμισε|υπενθυμισε) μου (?!.* λεπτα?(?: |$))/, timerT: "Δυστυχώς δεν έχω ξυπνητήρι ή χρονόμετρο, γι' αυτό υπάρχει το ρολόι στο κινητό σου. Σου θυμίζω ραντεβού και προθεσμίες.", share: /^N (?:ατομα|φιλοι|παιδια|ανθρωποι) μοιραζονται N ευρω ποσα? (?:πληρωνει|δινει|παιρνει) (?:ο )?καθενασ?$/, shareT: "Ο καθένας {b} ευρώ, γιατί {a} διά {n} κάνει {b}.", sale: [/^(?:.{0,40} )?(?:κοστιζει|κανει) N ευρω (?:και εχει |με )N (?:τοισ εκατο|%)(?: εκπτωση)?(?: .*)?$/], sale2: [/^N ευρω με N (?:τοισ εκατο|%) εκπτωση$/], saleT: "Με έκπτωση {p} τοις εκατό κάνει {b} ευρώ. Γλιτώνεις {s} ευρώ."
    }
  };
  // Ecken, Kanten, Flächen: [Formen je Sprache, Ecken, Kanten/Seiten, Flächen]
  var FORM = [["wurfel|cube", 8, 12, 6, "Ein Würfel", "cube"], ["quader|cuboid", 8, 12, 6, "Ein Quader", "cuboid"], ["dreieck|triangle", 3, 3, 0, "Ein Dreieck", "triangle"], ["viereck|quadrat|rechteck|square|rectangle|raute|trapez", 4, 4, 0, 0, 0], ["funfeck|pentagon", 5, 5, 0, "Ein Fünfeck", "pentagon"], ["sechseck|hexagon", 6, 6, 0, "Ein Sechseck", "hexagon"], ["achteck|octagon", 8, 8, 0, "Ein Achteck", "octagon"], ["pyramide|pyramid", 5, 8, 5, "Eine Pyramide mit viereckigem Boden", "pyramid with a square base"], ["kreis|circle", 0, 0, 0, "Ein Kreis", "circle"], ["kugel|sphere|ball", 0, 0, 0, "Eine Kugel", "sphere"]];
  function norm(t) {
    return String(t || "").toLowerCase().replace(/ß/g, "ss").replace(/ς/g, "σ").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/(\d)[.](?=\d{3}(?!\d))/g, "$1").replace(/%/g, " % ").replace(/€/g, " euro ").replace(/[^a-z0-9α-ω%.:,]+/g, " ").replace(/[.,:]+(?=\s|$)/g, " ").replace(/\s+/g, " ").trim();
  }
  var used = {};
  function rx(r) { // N Zahl, Y Jahr, C Uhrzeit ("8 uhr", "16 uhr 30", "16:30")
    var k = r.source;
    return used[k] || (used[k] = new RegExp(k.replace(/C/g, "(\\d{1,2}(?:(?::|\\.| uhr )\\d{2})?(?: uhr)?(?: ?[ap]m)?)").replace(/N/g, "(\\d+(?:[.,]\\d+)?)").replace(/Y/g, "(1[89]\\d\\d|20\\d\\d)")));
  }
  function first(list, s) { for (var i = 0, m; i < (list || []).length; i++) if ((m = rx(list[i]).exec(s))) return m; return null; }
  function num(x, l) { return +(l === "en" ? x.replace(/,/g, "") : x.replace(",", ".")); }
  function show(n, l, cash) { n = Math.round(n * 100) / 100; return n.toLocaleString(LOC[l], cash && n % 1 ? { minimumFractionDigits: 2 } : {}); }
  function clock(x) { var m = /^(\d{1,2})(?:(?::|\.| uhr )(\d{2}))?(?: uhr)?(?: ?([ap])m)?$/.exec(x), h; if (!m) return null; h = +m[1]; if (m[3] === "p" && h < 12) h += 12; if (m[3] === "a" && h === 12) h = 0; return h > 24 || +(m[2] || 0) > 59 ? null : h * 60 + +(m[2] || 0); }
  function time(min, X, l) { min = ((min % 1440) + 1440) % 1440; var h = Math.floor(min / 60), m = min % 60; return l === "de" ? h + (m ? ":" + ("0" + m).slice(-2) : "") + " Uhr" : l === "en" ? (h % 12 || 12) + (m ? ":" + ("0" + m).slice(-2) : "") + (h < 12 ? " a.m." : " p.m.") : h + ":" + ("0" + m).slice(-2); }
  root.livoLogik = function (text) {
    var l = typeof LANG !== "undefined" ? LANG : "de", X = T[l], s = norm(root.livoZahlwort ? root.livoZahlwort(String(text || ""), l) : text), m, a, b, i, d;
    if (!X || !s || s.length > 160) return null;
    var words = norm(WORDS[l]).split(" ");
    s = s.split(" ").map(function (w) { var k = words.indexOf(w); return k > 1 ? String(k) : w; }).join(" ").replace(/^(?:hey livo|livo|sag mal|bitte) /, "").replace(/ (?:bitte|eigentlich|denn|please)(?= |$)/g, "");
    for (i = 0; i < X.part.length; i++) if ((m = rx(X.part[i][0]).exec(s))) { a = num(m[1], l); return X.part[i][2].replace("{a}", show(a, l)).replace("{b}", show(a * X.part[i][1], l)); }
    if ((m = rx(X.even).exec(s))) { a = num(m[1], l); if (a % 1) return null; b = a % 2; d = X.odd instanceof RegExp ? X.odd.test(m[2]) : m[2] === X.odd; return (!!b === d ? X.yes : X.no) + X.evenT[b].replace("{a}", show(a, l)); }
    if ((m = rx(X.prime).exec(s))) {
      a = num(m[1], l); if (a % 1 || a > 1e6) return null; if (a < 2) return X.no + X.prime1;
      for (i = 2; i * i <= a; i++) if (a % i === 0) return X.no + X.primeN.replace("{a}", show(a, l)).replace("{b}", i);
      return X.yes + X.primeY.replace("{a}", show(a, l));
    }
    if ((m = rx(X.big).exec(s))) { a = num(m[2], l); b = num(m[3], l); if (a === b) return null; d = X.small.test(m[1]) ? 1 : 0; if (d ? a > b : a < b) { i = a; a = b; b = i; } return X.bigT[d].replace("{a}", show(a, l)).replace("{b}", show(b, l)); }
    if ((m = first(X.born, s)) || (d = first(X.bornO, s))) { a = new Date().getFullYear() - +(m || d)[1]; if (a < 1 || a > 125) return null; return (m ? X.ageT : X.ageO).replace("{a}", a).replace("{b}", a - 1); }
    if ((m = rx(X.span).exec(s))) {
      a = clock(m[1]); b = clock(m[2]); if (a === null || b === null || a === b) return null;
      d = ((b - a) % 1440 + 1440) % 1440; var h = Math.floor(d / 60), mi = d % 60, t = [];
      if (h) t.push(h + " " + X.h[h === 1 ? 0 : 1]); if (mi) t.push(mi + " " + X.m[mi === 1 ? 0 : 1]);
      return X.spanT.replace("{a}", l === "de" ? time(a, X, l).replace(" Uhr", "") : time(a, X, l)).replace("{b}", time(b, X, l)).replace("{c}", t.join(X.and));
    }
    if ((m = first(X.plus, s))) {
      var c1 = clock(m[1]), sw = c1 === null || / (?:stunden nach|hours after) /.test(s); a = sw ? clock(m[2]) : c1; b = num(sw ? m[1] : m[2], l);
      return a === null || !(b > 0 && b <= 24) ? null : (X.plusT.replace("{c}", time(a + Math.round(b * 60), X, l))).replace(/\.\.$/, ".");
    }
    if (X.timer && rx(X.timer).test(s) && !X.timerNot.test(s)) return X.timerT;
    if (X.cross && (m = rx(X.cross).exec(s)) && /^\d+$/.test(m[1])) return X.crossT.replace("{a}", m[1]).replace("{b}", m[1].split("").reduce(function (p, q) { return p + +q; }, 0));
    if (X.root && (m = rx(X.root).exec(s))) { a = num(m[1], l); return X.rootT.replace("{a}", show(a, l)).replace("{b}", show(Math.sqrt(a), l)); }
    if (X.share && (m = rx(X.share).exec(s)) && (b = num(m[1], l)) > 0) { a = num(m[2], l); return X.shareT.replace("{a}", show(a, l)).replace("{n}", show(b, l)).replace(/\{b\}/g, show(a / b, l, 1)); }
    if (X.leave && (m = rx(X.leave).exec(s)) && (b = clock(m[3])) !== null) { a = num(m[1], l) * (X.hour.test(m[2]) ? 60 : 1); return a > 720 ? null : X.leaveT.replace("{c}", time(b - Math.round(a), X, l)).replace(/\.\. /, ". "); }
    if (X.pack && (m = rx(X.pack).exec(s)) && m[3].replace(/e?n$/, "").replace(/e$/, "") === m[4].replace(/e?n$/, "").replace(/e$/, "")) { a = num(m[1], l); b = num(m[2], l); d = (String(text).match(new RegExp("\\S*", "g")).filter(function (w) { return norm(w) === m[4]; })[0]) || m[4]; return X.packT.replace("{a}", show(a, l)).replace("{b}", show(b, l)).replace(/\{c\}/g, show(a * b, l)).replace("{w}", d.replace(/[?.,!]+$/, "")); }
    if (X.far && (m = rx(X.far).exec(s))) { a = num(m[1], l); b = num(m[2], l); return X.farT.replace("{a}", show(a, l)).replace("{b}", show(b, l)).replace(/\{c\}/g, show(a * b, l)); }
    if ((m = first(X.sale, s)) || (d = first(X.sale2, s))) {
      if (m) { a = num(m[1], l); b = num(m[2], l); } else { a = num(d[1], l); b = num(d[2], l); if (/^\D*[\d.,]+ (?:prozent|percent|%)/.test(s)) { i = a; a = b; b = i; } }
      return b >= 100 ? null : X.saleT.replace("{p}", show(b, l)).replace("{b}", show(a * (1 - b / 100), l, 1)).replace("{s}", show(a * b / 100, l, 1));
    }
    if (X.tip && (m = rx(X.tip).exec(s))) return X.tipT.replace("{p}", show(num(m[1], l), l)).replace("{a}", show(num(m[2], l), l, 1)).replace("{b}", show(num(m[1], l) * num(m[2], l) / 100, l, 1));
    if (X.fuel && (m = first(X.fuel, s))) { a = num(m[2], l); b = num(m[1], l); return X.fuelT.split("{b}").join(show(a * b, l, 1)).replace("{a}", show(a, l)).replace("{c}", show(b, l, 1)); }
    if (X.form && (m = X.form.exec(s))) {
      var f = FORM.filter(function (y) { return y[0].split("|").indexOf(m[2]) >= 0; })[0], w = m[1], n;
      if (!f) return null;
      n = /ecken|corners/.test(w) ? f[1] : /flachen|faces/.test(w) ? f[3] : /seiten|sides/.test(w) && f[3] ? f[3] : f[2];
      if (!n && f[1]) return null;
      var nm = f[l === "de" ? 4 : 5] || (l === "de" ? "Ein " + m[2].charAt(0).toUpperCase() + m[2].slice(1) : m[2]);
      return n ? X.formT[0].replace("{A}", nm).replace("{n}", n).replace("{w}", l === "de" ? X.formT[1][w] : w) : l === "de" ? nm + " hat keine " + X.formT[1][w] + "." : "A " + nm + " has no " + w + ".";
    }
    return null;
  };
})(typeof window !== "undefined" ? window : globalThis);
