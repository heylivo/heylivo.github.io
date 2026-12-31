// heylivo: Anschlussfragen mit "er", "sie", "es" in "Frag Livo" (seit 30.12.2026). Rechnet nur auf dem Gerät, speichert nichts.
//   "Was ist die Mona Lisa?" -> "Wo hängt sie?"  wird zu  "wo hängt die mona lisa"
//   "Was fressen Igel?"      -> "Wie alt werden sie?"  wird zu  "wie alt werden igel"
// subj holt aus der letzten Frage, worum es ging; follow setzt es in die neue Frage ein. Passt etwas nicht sicher, bleibt die Frage,
// wie sie ist. Gilt nur drei Minuten und nur nach einer Wissensantwort (livoLast.kind) - "Wann hat Oma Geburtstag? Wie alt wird sie?"
// bleibt bei den eigenen Terminen. Test: automation/fragen/bezug.test.mjs. In index.html VOR alltag.js (klar ruft livoBezug).
(function (root) {
  var KIND = /^(?:katalog|wissen|calc|land)$/, KEEP = 180000, M = null; // M = zuletzt eingesetzter Name: "Wann ist er geboren?" -> "Und wo?" -> "Wann ist er gestorben?"
  function low(t) { return String(t || "").toLowerCase().replace(/[’`´]/g, "'").replace(/[.,!¡¿?;:"„“”«»()]/g, " ").replace(/\s+/g, " ").trim(); }
  function re(s) { return new RegExp(s, "u"); }
  // q = Anfang bis zum Verb, danach kommt der Name; cut = ab hier gehört nichts mehr dazu; tail = Wörter am Ende, die nicht dazugehören;
  // no = damit ist es kein Name; fu = Anschlussfragen: Muster -> neue Frage ({x} = Name, $1 = Fundstelle)
  var L = {
    de: {
      q: "^(?:(?:und|sag mir|weißt du) )?(?:was|wer|wo|wann|wieso|warum|woher|wohin|womit|wie|wie viele? \\S+|wieviele? \\S+|wie (?:alt|groß|hoch|lang|lange|schwer|schnell|weit|tief|breit|teuer|viel|heiß|warm|oft|gefährlich)|seit wann|welche[rsn]? \\S+|in welche[rmn] \\S+) (?:ist|sind|war|waren|hat|haben|hatte|steht|stehen|liegt|liegen|hängt|hängen|lebt|leben|wohnt|wächst|wachsen|frisst|fressen|isst|essen|trinken|trinkt|wiegt|wiegen|kostet|kosten|schläft|schlafen|wird|werden|wurde|wurden|starb|kommt|kommen|macht|machen|funktioniert|funktionieren|fliegt|fliegen|schwimmt|schwimmen|bedeutet|gehört|kann|können|dauert) ",
      q2: "^(?:kann|können|ist|sind|hat|haben) ", cut: " (?:in|im|am|an|auf|aus|bei|mit|ohne|für|nach|pro|zu|zur|zum|von|vom|unter|über|als|wenn|oder|und|so|eigentlich|heute|jetzt|alles|alle|meistens?|überhaupt) .*$| (?:auf|unter|weg|entfernt|ab|an|aus)$",
      tail: " (?:(?:ge|be|ver|er|ent|auf|ein)\\S+(?:t|en)|fliegen|schwimmen|laufen|schlafen|leben|essen|fressen|trinken|gemalt|gelebt|drin|enthalten|tot|jetzt|eigentlich|alt|groß|schwer|gefährlich|giftig|gesund|alles)$", no: "(?:^| )(?:ich|du|wir|ihr|sie|er|es|ihn|ihm|man|mein\\S*|dein\\S*|uns\\S*|das|der|die|heute|morgen|gestern|los|hier|dort|da|zu viel|viele?)$|^(?:mein|dein|unser|heylivo|livo|zu |so |es |man |ich |du |mir |dir )",
      fu: [["^(?:und )?((?:wo|wann|warum|wieso|woher|wie|seit wann|was|wie viele? \\S+|wieviele? \\S+|wie (?:alt|groß|hoch|lang|lange|schwer|schnell|weit|tief|breit|teuer|viel|heiß|gefährlich|oft)|welche[rsn]? \\S+|in welche[rmn] \\S+) (?:ist|sind|war|waren|hat|haben|steht|stehen|liegt|liegen|hängt|lebt|leben|lebte|wohnt|wächst|wachsen|frisst|fressen|isst|essen|trinken|trinkt|wiegt|wiegen|kostet|kosten|schläft|schlafen|wird|werden|wurde|wurden|starb|fliegt|fliegen|schwimmt|macht|machen|kam|heißt)) (er|sie|es)(?: denn| eigentlich)?((?: \\S+){0,3})$", "$1 {x}$3", 2],
        ["^(?:und )?((?:wer|warum|wann|wo|wie|womit) (?:hat|haben|wurde)) (ihn|sie|es)(?: denn| eigentlich)?((?: \\S+){1,3})$", "$1 {a}$3", 2],
        ["^(?:und )?(kann|können|ist|sind|hat|haben|leben|lebt|fressen|frisst|dürfen|darf) (er|sie|es)((?: \\S+){1,4})$", "$1 {x}$3", 2],
        ["^(?:und )?wer (malte|baute|erfand|schrieb|entdeckte) (ihn|sie|es)$", "wer $1 {a}", 2],
        ["^(?:und )?kann (?:man|ich) (?:darauf|dort|da) (leben|wohnen)$", "kann man auf {d} $1"],
        ["^(?:und )?wie viel davon (brauche|braucht|soll|darf) (ich|man)((?: \\S+){0,3})$", "wie viel {n} $1 $2$3"], ["^(?:und )?wie viel (brauche|braucht|soll|darf) (ich|man) davon((?: \\S+){0,3})$", "wie viel {n} $1 $2$3"],
        ["^(?:und )?(?:wo|worin) (?:ist|steckt) (?:es|das|er|sie)(?: denn)? (?:drin|enthalten)$", "wo ist {x} drin"]]
    },
    en: {
      q: "^(?:(?:and|do you know|tell me) )?(?:what|who|where|when|why|how|how (?:tall|high|big|old|long|far|heavy|deep|fast|large|much|many \\S+|dangerous)|what \\S+|which \\S+)(?:'s | (?:is|are|was|were|do|does|did|has|have|can|painted|invented|built|wrote|made|discovered) )",
      q2: "^(?:can|are|is|do|does) ", cut: " (?:in|on|at|from|with|without|for|per|to|by|than|when|if|or|and|away|made of|so|usually|really|every) .*$| (?:away|off|up|down)$",
      tail: " (?:eat|eats|live|sleep|weigh|cost|born|die|died|made|built|painted|invented|come|work|mean|fly|swim|grow|get|look|like|do|drink|last|take|need|have|old|tall|big|dangerous|float|happen)$", no: "(?:^| )(?:i|you|we|it|they|he|she|this|that|there|my|your|me|today|tomorrow|now)$|^(?:my|your|our|heylivo|livo|it |i |you |there |a day|to )",
      fu: [["^(?:and )?((?:where|when|why|how|what|who|how (?:tall|high|big|old|long|far|heavy|deep|fast|large|much|many \\S+|dangerous)) (?:is|are|was|were|do|does|did|can|has|have)) (it|he|she|they|him|her|them)((?: \\S+){0,3})$", "$1 {x}$3", 2],
        ["^(?:and )?((?:who|when) (?:painted|invented|built|wrote|made|discovered|designed)) (it|him|her|them)$", "$1 {x}", 2], ["^(?:and )?(where|how old|how big|how tall)(?:'s|s) (it|he|she)$", "$1 is {x}", 2],
        ["^(?:and )?(can|are|is|do|does) (it|he|she|they)((?: \\S+){1,3})$", "$1 {x}$3", 2]]
    },
    nl: {
      q: "^(?:(?:en|weet je|zeg me) )?(?:wat|wie|waar|wanneer|waarom|hoe|hoe (?:oud|groot|hoog|lang|zwaar|snel|ver|diep|duur)|hoeveel(?: \\S+)?|welke? \\S+) (?:is|zijn|was|waren|heeft|hebben|staat|staan|ligt|liggen|hangt|leeft|leven|woont|groeit|groeien|eet|eten|drinken|weegt|wegen|kost|kosten|slaapt|slapen|wordt|worden|werd|stierf|vliegt|vliegen|schilderde|bouwde|schreef|kan|kunnen|betekent) ",
      q2: "^(?:kan|kunnen|is|zijn|heeft|hebben) ", cut: " (?:in|op|aan|bij|met|zonder|voor|naar|per|van|uit|als|of|en|dan|nu|vandaag|eigenlijk) .*$| (?:weg|ver)$", tail: " (?:ge\\S+|uitgevonden|ontdekt|vliegen|zwemmen|leven|slapen|eten|oud|groot|gevaarlijk|giftig|eigenlijk)$", no: "(?:^| )(?:ik|je|jij|u|we|wij|ze|zij|hij|het|er|men|dit|dat|vandaag|morgen|nu)$|^(?:mijn|jouw|je |ik |er |het weer|heylivo|livo)",
      fu: [["^(?:en )?((?:waar|wanneer|waarom|hoe|wat|hoe (?:oud|groot|hoog|lang|zwaar|snel|ver|diep|duur)|hoeveel(?: \\S+)?) (?:is|zijn|was|waren|heeft|hebben|staat|staan|ligt|liggen|hangt|leeft|leven|woont|groeit|groeien|eet|eten|drinken|weegt|wegen|kost|kosten|slaapt|slapen|wordt|worden|werd|stierf)) (hij|ze|zij|het)((?: \\S+){0,3})$", "$1 {x}$3", 2], ["^(?:en )?(wie (?:heeft|hebben)) (hem|haar|het|ze)((?: \\S+){1,2})$", "$1 {x}$3", 2], ["^(?:en )?(wie (?:schilderde|bouwde|schreef|maakte)) (hem|haar|het)$", "$1 {x}", 2], ["^(?:en )?(kan|kunnen|is|zijn|heeft|hebben) (hij|ze|zij|het)((?: \\S+){1,3})$", "$1 {x}$3", 2]]
    },
    es: {
      q: "^(?:y )?(?:qué|quién|quiénes|dónde|cuándo|por qué|cómo|cuál|a qué distancia|cuánto|cuánta|cuánt[oa]s(?: \\S+)?|cuánto tiempo|qué (?:altura|edad|tamaño)|de qué \\S+) (?:es|son|fue|era|está|están|queda|vive|viven|come|comen|pesa|pesan|mide|miden|tiene|tienen|cuesta|cuestan|duerme|duermen|nació|murió|pintó|inventó|construyó|escribió|descubrió|crece|crecen|significa) ", q2: "^(?:es|son|pueden?|tienen?) ",
      cut: " (?:en|de los|con|sin|para|por|al|a|como|o|y|si|hoy|normalmente) .*$", tail: " (?:volar|nadar|vuelan|peligros\\S+|venenos\\S+)$", no: "^(?:mi |tu |su |yo|me |te |se |un año|el tiempo$|heylivo|livo|hoy)|^(?:el|la|esto|eso|él|ella)$",
      fu: [["^(?:y )?(dónde (?:está|están|queda|vive|viven|cuelga|crece|crecen|nació|murió)|cuándo (?:nació|murió)|cuántos años (?:tiene|tienen|viven|vive)|cuánto (?:pesan?|miden?|cuestan?|viven?|duermen?)|cuánto tiempo (?:viven?|duermen?)|qué comen?|qué (?:altura|edad|tamaño) tienen?|cuántos habitantes tiene|por qué es famos[oa])$", "$1 {x}"], ["^(?:y )?quién l[oa]s? (pintó|inventó|construyó|escribió|descubrió|hizo)$", "quién $1 {x}"], ["^(?:y )?(pueden? (?:volar|nadar)|es peligros[oa]|son peligros[oa]s)$", "$1 {x}"]]
    },
    pt: {
      q: "^(?:e )?(?:o que|que|quem|onde|quando|porque|porque é que|como|qual|a que distância|quanto|quant[oa]s(?: \\S+)?|quanto tempo|que (?:altura|idade|tamanho)) (?:é|são|foi|era|está|estão|fica|ficam|vive|vivem|come|comem|pesa|pesam|mede|medem|tem|têm|custa|custam|dorme|dormem|nasceu|morreu|pintou|inventou|construiu|escreveu|descobriu|cresce|crescem|significa) ", q2: "^(?:é|são|pode|podem|tem|têm) ",
      cut: " (?:em|no|na|com|sem|para|por|como|ou|e|se|hoje|normalmente) .*$", tail: " (?:voar|nadar|voam|perigos\\S+|venenos\\S+)$", no: "^(?:o meu |a minha |meu |minha |eu|me |se |um ano|o tempo$|heylivo|livo|hoje)|^(?:o|a|isto|isso|ele|ela)$",
      fu: [["^(?:e )?(onde (?:está|estão|fica|ficam|vive|vivem|cresce|crescem|nasceu|morreu)|quando (?:nasceu|morreu)|quantos anos (?:tem|têm|vivem?)|quanto (?:pesam?|medem?|mede|custam?|vivem?|dormem?)|quanto tempo (?:vivem?|dormem?)|o que comem?|que (?:altura|idade|tamanho) (?:tem|têm)|quantos habitantes tem)(?: el[ea]s?)?$", "$1 {x}"], ["^(?:e )?quem [oa]s? (pintou|inventou|construiu|escreveu|descobriu|fez)$", "quem $1 {x}"], ["^(?:e )?(podem? (?:voar|nadar)|é perigos[oa]|são perigos[oa]s)$", "$1 {x}"]]
    },
    it: {
      q: "^(?:e )?(?:che cos'è |cos'è |cosa è |chi è (?:stato |stata )?|chi era |chi fu |dov'è |com'è |(?:che cosa|cosa|chi|dove|quando|perché|come|quanto|quanti \\S+|quante \\S+|quanto tempo) (?:è|sono|era|sta|si trova|vive|vivono|mangia|mangiano|pesa|pesano|ha|hanno|costa|costano|cuoce|cuociono|dura|durano|dorme|dormono|cresce|crescono|significa|ha dipinto|ha inventato|ha costruito|ha scritto|ha scoperto|è nat[oa]|è mort[oa]|è alt[oa]|è grande|è lontan[oa]|è lung[oa]) )", q2: "^(?:è|sono|può|possono|ha|hanno) ",
      cut: " (?:in|a|con|senza|per|come|o|e|se|oggi|di solito) .*$", tail: " (?:volare|nuotare|volano|pericolos\\S+|velenos\\S+)$", no: "^(?:il mio |la mia |mio |mia |io|mi |ti |si |un anno|il tempo$|heylivo|livo|oggi)|^(?:il|la|questo|lui|lei)$",
      fu: [["^(?:e )?(dov'è|dove si trova|dove (?:vive|vivono|sta|cresce|crescono)|(?:quando|dove) è (?:nat|mort)[oa]|quanti anni (?:ha|hanno|vivono)|quanto (?:pesa|pesano|costa|costano|vive|vivono|dorme|dormono|è alt[oa]|è grande)|quanto tempo (?:vive|vivono|dormono)|(?:che cosa|cosa) mangiano?|cosa mangia|quanti abitanti ha)$", "$1 {x}"], ["^(?:e )?chi l'?\\s?ha (dipint|inventat|costruit|scritt|scopert)[oa]$", "chi ha $1o {x}"], ["^(?:e )?(può volare|possono volare|sa volare|sanno volare|è pericolos[oa]|sono pericolos[ie])$", "$1 {x}"]]
    },
    fr: {
      q: "^(?:et )?(?:qu'est-ce que |qu'est-ce qu'|c'est quoi |où (?:est|se trouve|vivent|vit|pousse|poussent) |quand (?:est né|est née|est mort|est morte) |qui (?:est|était|a peint|a inventé|a construit|a écrit|a découvert) |que (?:mange|mangent) |quel âge a |combien (?:pèse|pèsent|coûte|coûtent|mesure|de temps (?:vivent|vit|cuit|cuisent|cuire|dure|durent)) |quelle est la (?:taille|hauteur) (?:de )?|combien de \\S+ a |pourquoi |comment (?:est|fonctionne) |à quelle distance est )", q2: "^(?:est-ce que |les? )",
      cut: " (?:en|dans|avec|sans|pour|par|comme|ou|et|si|aujourd'hui|chaque) .*$", tail: " (?:voler|nager|volent|volent-ils|dangereu\\S+|venimeu\\S+)$", no: "^(?:mon |ma |mes |je|tu |vous|il |elle |on |un an|le temps$|heylivo|livo|ça|cela)|^(?:le|la|les|ce)$",
      fu: [["^(?:et )?où (est|vivent|vit|se trouve)[ -](?:t-)?(?:il|elle|ils|elles)$", "où $1 {x}"], ["^(?:et )?(?:il|elle|ils|elles) (est|vit|vivent|se trouve) où$", "où $1 {x}"], ["^(?:et )?quel âge a-t-(?:il|elle)$", "quel âge a {x}"], ["^(?:et )?(?:il|elle) a quel âge$", "quel âge a {x}"], ["^(?:et )?(quand|où) est-(?:il|elle) (née?|morte?)$", "$1 est $2 {x}"], ["^(?:et )?qui l'a (peint|inventé|construit|écrit|découvert)e?$", "qui a $1 {x}"], ["^(?:et )?que mangent-(?:ils|elles)$", "que mangent {x}"], ["^(?:et )?combien de temps vivent-(?:ils|elles)$", "combien de temps vivent {x}"], ["^(?:et )?combien (pèse|mesure|coûte)-t-(?:il|elle)$", "combien $1 {x}"], ["^(?:et )?combien pèsent-(?:ils|elles)$", "combien pèsent {x}"], ["^(?:et )?(?:peuvent|savent)-(?:ils|elles) voler$", "{x} peuvent voler"]]
    },
    pl: {
      q: "^(?:a )?(?:co to jest |co to są |co to |kim (?:był|była|jest) |kto (?:to (?:był|była|jest) |to |namalował |wynalazł |zbudował |napisał |odkrył )|gdzie (?:jest|są|żyją|żyje|stoi|wisi|rośnie|leży) |co (?:jedzą|je) |ile (?:lat ma|lat mają|waży|ważą|żyją|żyje|kosztuje|śpią) |jak (?:długo żyją|długo żyje|wysoka jest|wysoki jest|wysokie jest|duży jest|duża jest|daleko jest|stara jest|stary jest) |dlaczego |kiedy (?:urodził się|urodziła się|zmarł|zmarła) )", q2: "^czy ",
      cut: " (?:w|we|na|z|ze|do|od|po|dla|bez|jak|lub|i|czy|jeśli|dziś) .*$", tail: " (?:latają|lata|latać|pływa|pływają|jest \\S+|są \\S+)$", no: "^(?:mój |moja |moje |ja|mi |ty |się |heylivo|livo|dziś|rok$)|^(?:to|on|ona|ono)$",
      fu: [["^(?:a )?(gdzie (?:jest|są|żyją|żyje|stoi|wisi|rośnie|leży)|co (?:jedzą|je)|ile (?:lat ma|lat mają|waży|ważą|żyją|żyje|kosztuje|śpią)|jak długo (?:żyją|żyje|śpią)|jak (?:wysok[aie]|duż[yae]|star[yae]) jest|kiedy (?:się )?urodziła?(?: się)?|kiedy (?:zmarła?|umarła?)|gdzie (?:się )?urodziła?(?: się)?)(?: on[aio]?)?$", "$1 {x}"], ["^(?:a )?ile ma lat$", "ile lat ma {x}"], ["^(?:a )?kto (?:go|ją|je) (namalował|wynalazł|zbudował|napisał|odkrył)$", "kto $1 {x}"], ["^(?:a )?czy (?:one |on |ona )?(umieją latać|latają|umie latać|lata|są groźne|jest groźn[yae])$", "czy {x} $1"]]
    },
    el: {
      q: "^(?:και )?(?:τι (?:είναι|τρώει|τρώνε)|ποιος (?:είναι|ήταν|ζωγράφισε|εφηύρε|έχτισε|έγραψε|ανακάλυψε)|ποια (?:είναι|ήταν)|πού (?:είναι|βρίσκεται|ζουν|ζει|φυτρώνει)|πόσο (?:ζουν|ζει|ζυγίζει|ζυγίζουν|κοστίζει|ψηλός είναι|ψηλή είναι|ψηλό είναι|μεγάλο είναι|μεγάλη είναι|μεγάλος είναι|μακριά είναι|χρονών είναι)|πόσα χρόνια (?:ζουν|ζει)|πότε (?:γεννήθηκε|πέθανε)|γιατί) ", q2: "^(?:πετάνε|πετάει|είναι) ",
      cut: " (?:σε|στο|στον|στην|στη|στα|από|με|χωρίς|για|όταν|ή|και|αν|σήμερα) .*$", tail: " (?:επικίνδυν\\S+|δηλητηριώδ\\S+)$", no: "^(?:το κινητό μου|εγώ|εσύ|ο καιρός|heylivo|livo|σήμερα)|(?:^| )(?:μου|σου)$|^(?:το|η|ο|αυτό|αυτή|αυτός)$",
      fu: [["^(?:και )?(πού (?:είναι|βρίσκεται|ζουν|ζει|φυτρώνει|γεννήθηκε|πέθανε)|πότε (?:γεννήθηκε|πέθανε)|τι (?:τρώει|τρώνε)|πόσο (?:ζουν|ζει|ζυγίζει|ζυγίζουν|κοστίζει|(?:ψηλ|μεγάλ)\\S+ είναι|χρονών είναι)|πόσα χρόνια (?:ζουν|ζει)|πόσους κατοίκους έχει)$", "$1 {x}"], ["^(?:και )?(ποιος) (?:τον|την|το) (ζωγράφισε|εφηύρε|έχτισε|έγραψε|ανακάλυψε|έφτιαξε)$", "$1 $2 {x}"], ["^(?:και )?(πετάνε|πετάει|είναι επικίνδυν\\S+)$", "$1 {x}"]]
    },
    tr: {
      q: "", tq: "^(?:peki )?(.+?) (?:nedir|kimdir|kimdi|kim|ne yer|ne içer|ne yapar|nerede\\S*|nerededir|kaç \\S+(?: \\S+)?|ne kadar\\S*(?: \\S+){0,2}|ne zaman \\S+|neden \\S+|nasıl \\S+|hangi \\S+(?: \\S+)?)$", cut: "$^", tail: "$^", no: "^(?:bu|şu|o|ben|sen|benim|bana|bugün|yarın|saat|hava|heylivo|livo|en \\S+)$|(?:im|ım|um|üm)$",
      fu: [["^(?:peki )?(?:o |onlar )?(nerede|nerede yaşar|nerede yaşarlar|kaç yaşında|ne yer|ne yerler|ne zaman (?:doğdu|öldü)|nerede doğdu|kaç kilo|ne kadar yaşar|kaç yıl yaşar|ne kadar uyur|uçar mı|uçabilir mi|tehlikeli mi)$", "{x} $1"], ["^(?:peki )?(?:onu )?kim (yaptı|çizdi|icat etti|yazdı|keşfetti)$", "{x} kim $1"]]
    }
  };
  // Worum ging es? "was ist die mona lisa" -> "die mona lisa"
  var subj = root.livoWorum = function (text, l) {
    var X = L[l], s = low(text), x, m;
    if (!X) return "";
    if (X.tq) { m = re(X.tq).exec(s); x = m ? m[1] : ""; }
    else { x = s.replace(re(X.q), ""); if (x === s) x = s.replace(re(X.q2), ""); if (x === s) return ""; }
    x = (" " + x).replace(re(X.cut), "").trim();
    for (var i = 0; i < 2; i++) x = x.replace(re(X.tail), "").trim();
    if (l === "de") x = x.replace(/^(?:man|eigentlich|denn) /, "");
    return !x || /\d/.test(x) || x.split(" ").length > 4 || re(X.no).test(x) ? "" : x;
  };
  // Passt das Fürwort zum Namen? "sie" nie für "der mond", "er" nie für "die sonne"
  function fits(l, p, x) {
    if (l !== "de") return true;
    if (/^(?:er|ihn|der)$/.test(p)) return !/^(?:die|das|eine) /.test(x);
    if (/^(?:es)$/.test(p)) return !/^(?:die|der|den|eine) /.test(x);
    return !/^(?:der|den|das|ein|einen) /.test(x);
  }
  // "Was ist die Hauptstadt von Italien?" -> "Wie viele Einwohner hat sie?": die Stadt steht in der Antwort. [Frage, neue Frage]
  var CAPT = /hauptstadt|capital|hoofdstad|stolica|πρωτεύουσα|başkent/i, CITY = {
    de: ["^(?:und )?wie ?viele (?:einwohner|menschen|leute) (?:hat|leben|wohnen|gibt es)(?: denn)? (?:sie|es|die stadt|dort|da|diese stadt)$", "wie viele einwohner hat {x}"],
    en: ["^(?:and )?(?:how many (?:people|inhabitants) (?:live there|live in it|does it have|are there)|what(?:'s| is) (?:the|its) population)$", "what is the population of {x}"],
    el: ["^(?:και )?(?:πόσους κατοίκους έχει|πόσοι (?:άνθρωποι )?(?:ζουν|μένουν) εκεί|τι πληθυσμό έχει)$", "πόσους κατοίκους έχει {x}"],
    es: ["^(?:y )?(?:cuántos habitantes tiene|cuánta gente vive (?:allí|ahí)|qué población tiene)$", "cuántos habitantes tiene {x}"],
    fr: ["^(?:et )?(?:combien d'habitants (?:a-t-elle|y a-t-il|elle a)|elle a combien d'habitants|combien de gens y habitent)$", "combien d'habitants a {x}"],
    it: ["^(?:e )?(?:quanti abitanti (?:ha|ci sono)|quante persone ci (?:vivono|abitano))$", "quanti abitanti ha {x}"],
    nl: ["^(?:en )?(?:hoeveel (?:inwoners|mensen) (?:heeft|wonen|zijn) (?:het|ze|die stad|er|daar))$", "hoeveel inwoners heeft {x}"],
    pl: ["^(?:a )?(?:ilu ma mieszkańców|ile ma mieszkańców|ilu mieszkańców ma|ile osób tam mieszka|ilu ludzi tam mieszka)$", "ilu mieszkańców ma {x}"],
    pt: ["^(?:e )?(?:quantos habitantes tem|quantas pessoas (?:vivem|moram) lá)(?: ela)?$", "quantos habitantes tem {x}"],
    tr: ["^(?:peki )?(?:nüfusu (?:kaç|ne kadar)|kaç kişi yaşıyor|orada kaç kişi yaşıyor)$", "{x} nüfusu kaç"]
  };
  // "Wie alt wird ein Hund?" -> "Und eine Katze?": gleiche Frage mit dem neuen Namen, nur wenn sie so im Katalog steht.
  // "Wie sagt man danke auf Spanisch?" -> "Und auf Griechisch?"
  var AND = { de: "und", en: "and|what about", el: "και", es: "y", fr: "et", it: "e", nl: "en", pl: "a|i", pt: "e", tr: "peki(?: ya)?" };
  function swap(l, a, s) {
    var m = re("^(?:" + AND[l] + ") ((?:\\S+ ){0,3}\\S+)$").exec(s), base = low(M && M.l === l && low(a.q) === M.typed ? M.out : a.q), x, out;
    if (!m) return "";
    if (/^(?:auf|in|em) \S+$/.test(m[1]) && /(?:^| )(?:sagt|heißt|say|said|diz|dizer)(?: |-)/.test(base) && / (?:auf|in|em) \S+$/.test(base)) out = base.replace(/ (?:auf|in|em) \S+$/, " " + m[1]);
    else {
      x = subj(base, l);
      out = x && base.indexOf(x) >= 0 ? base.replace(x, m[1]) : "";
      if (!out || !root.livoKatalog || !root.livoKatalog.said || !root.livoKatalog.said(out)) return "";
    }
    M = { typed: s, out: out, x: m[1], l: l };
    return out + "?";
  }
  // ---------- Ort, Tag und Person aus der letzten Antwort (seit 31.12.2026) ----------
  // "Hauptstadt von Italien?" -> "Wie weit ist das von Berlin?" -> "Und wie ist das Wetter dort?": der Ort bleibt, solange danach gefragt wird
  var P = null, WO = {
    de: [["^(?:und )?wie weit (?:ist|liegt) (?:das|es|sie|die stadt)(?: denn)? (?:entfernt |weg )?von (.+?)(?: weg| entfernt)?$", "wie weit ist {x} von $1"], ["^(?:und )?((?:wie (?:ist|wird) (?:denn )?das wetter|wie (?:warm|kalt) ist es|regnet es|wie spät ist es|wie viel uhr ist es)(?: jetzt| gerade| heute| morgen)?) (?:dort|da)$", "$1 in {x}"]],
    en: [["^(?:and )?how far (?:is|away is) (?:it|that|the city)(?: away)? from (.+)$", "how far is {x} from $1"], ["^(?:and )?((?:what's|what is|how's|how is) the weather(?: like)?(?: now| today| tomorrow)?|what time is it(?: now)?|is it (?:cold|warm|hot|raining)|will it rain) (?:over )?there$", "$1 in {x}"]],
    el: [["^(?:και )?πόσο (?:απέχει|μακριά είναι)(?: αυτό)? από (.+)$", "πόσο απέχει {x} από $1"], ["^(?:και )?(?:τι καιρό κάνει|πώς είναι ο καιρός) εκεί$", "τι καιρό κάνει {x}"], ["^(?:και )?τι ώρα είναι εκεί$", "τι ώρα είναι {x}"]],
    es: [["^(?:y )?(?:a qué distancia (?:está|queda)|cómo de lejos está)(?: eso)? de (.+)$", "a qué distancia está {x} de $1"], ["^(?:y )?(qué tiempo hace(?: hoy)?|cómo está el tiempo|qué hora es|qué temperatura hace|llueve) (?:allí|ahí|allá)$", "$1 en {x}"]],
    fr: [["^(?:et )?(?:(?:c'est|elle est|ça fait) à quelle distance|à quelle distance est-(?:ce|elle)|c'est loin) de (.+)$", "à quelle distance est {x} de $1"], ["^(?:et )?(quel temps fait-il|quelle heure est-il|il fait combien|il pleut) (?:là-bas|là)$", "$1 à {x}"]],
    it: [["^(?:e )?(?:quanto (?:dista|è lontan[oa])|a che distanza (?:è|si trova)) da (.+)$", "quanto dista {x} da $1"], ["^(?:e )?(che tempo fa|com'è il tempo|che ore sono|che ora è|piove) (?:lì|là)$", "$1 a {x}"]],
    nl: [["^(?:en )?hoe ver is (?:dat|het|ze|die stad) (?:van|vanaf) (.+)$", "hoe ver is {x} van $1"], ["^(?:en )?(wat voor weer is het|hoe is het weer|hoe laat is het|hoe warm is het|regent het)(?: nu)? daar$", "$1 in {x}"]],
    pl: [["^(?:a )?jak daleko (?:to jest|jest to|jest|to) (?:z|ze|od) (.+)$", "jak daleko jest {x} z $1"], ["^(?:a )?(?:jaka (?:tam jest|jest tam|jest) pogoda(?: tam)?)$", "pogoda {x}"], ["^(?:a )?która (?:tam jest|jest tam) godzina(?: tam)?$", "która godzina {x}"]],
    pt: [["^(?:e )?a que distância (?:fica|está)(?: isso)? d[eoa] (.+)$", "a que distância fica {x} de $1"], ["^(?:e )?(como está o tempo|que tempo faz|que horas são|chove) (?:lá|aí|ali)$", "$1 em {x}"]],
    tr: [["^(?:peki )?(?:orası )?(\\S+?'?(?:ya|ye|dan|den|tan|ten|a|e)) ne kadar (?:uzak|uzakta)$", "{x} $1 ne kadar uzak"], ["^(?:peki )?(?:orada hava|hava orada) nasıl$", "{x} hava nasıl"], ["^(?:peki )?(?:orada saat|saat orada) kaç$", "{x} saat kaç"]]
  };
  function capital(a) {
    var m = CAPT.test(a.t || "") && a.kind === "land" && /(?: ist| is|:|–)(?: [^:]*? (?:es|est|è|é|is|to)(?= ))? ?(?:başkent )?([^:.–]+)\.$/.exec(a.t);
    return m && m[1].trim().split(" ").length < 4 ? m[1].trim() : "";
  }
  function place(l, a, s) {
    var c = capital(a), W = WO[l], i, m, out = "";
    if (c) P = { x: c, l: l, q: low(a.q) };
    if (!P || P.l !== l || !(P.q === low(a.q) || (P.q === s && P.von === low(a.q)))) return ""; // von: dieselbe Frage kommt zweimal an (Bedeutungssuche, dann Antwort)
    for (i = 0; i < W.length && !out; i++) if ((m = re(W[i][0]).exec(s))) out = W[i][1].replace("$1", m[1] || "").replace("{x}", P.x);
    if (!out && re(CITY[l][0]).test(s)) out = CITY[l][1].replace("{x}", P.x);
    if (out && P.q !== s) { P.von = low(a.q); P.q = s; }
    return out ? out + "?" : "";
  }
  // "Welcher Tag ist heute?" -> "Und in zwei Wochen?"; ganze Fragen ("Welcher Tag ist in zwei Wochen?") gehen denselben Weg.
  // [Frage nach dem Tag, Spanne voraus, Spanne zurück, Tageswort, dazu die drei sicheren Fragen]
  var D = null, TAG = {
    de: ["(?:welche[rsn]? (?:wochen)?tag|welches datum|(?:der|den) wievielten?|was für ein (?:wochen)?tag|was ist heute für ein (?:wochen)?tag)", "in \\S+ (?:tag|tagen|wochen?|monate?n?|jahre?n?)", "vor \\S+ (?:tag|tagen|wochen?|monate?n?|jahre?n?)", "morgen|übermorgen|gestern|vorgestern", "welches datum ist {s}", "welches datum war {s}", "welcher tag ist {s}"],
    en: ["(?:what|which) (?:day|date)|what(?:'s| is) (?:the date|today's date)", "in \\S+ (?:days?|weeks?|months?|years?)", "\\S+ (?:days?|weeks?|months?|years?) ago", "tomorrow|yesterday", "what is the date {s}", "what date was {s}", "what day is {s}"],
    el: ["(?:τι|ποια) (?:μέρα|ημέρα|ημερομηνία)|πόσες του μηνός", "σε \\S+ (?:μέρ|ημέρ|εβδομάδ|μήν|χρόνι)\\S+", "πριν (?:από )?\\S+ (?:μέρ|ημέρ|εβδομάδ|μήν|χρόνι)\\S+", "αύριο|μεθαύριο|χθες|χτες", "τι ημερομηνία είναι {s}", "τι ημερομηνία ήταν {s}", "τι μέρα είναι {s}"],
    es: ["(?:qué (?:día|fecha)|a qué día|a cuántos)", "(?:en|dentro de) \\S+ (?:días?|semanas?|mes(?:es)?|años?)", "hace \\S+ (?:días?|semanas?|mes(?:es)?|años?)", "mañana|pasado mañana|ayer", "qué día es {s}", "qué día fue {s}", "qué día es {s}"],
    fr: ["(?:quel jour(?: on (?:sera|est))?|quelle date|on est quel jour)", "dans \\S+ (?:jours?|semaines?|mois|ans?)", "il y a \\S+ (?:jours?|semaines?|mois|ans?)", "demain|après-demain|hier", "quel jour sommes-nous {s}", "quel jour était-ce {s}", "quel jour sommes-nous {s}"],
    it: ["(?:che (?:giorno|data)|quanti ne abbiamo)", "(?:tra|fra) \\S+ (?:giorn[oi]|settiman[ae]|mes[ei]|ann[oi])", "\\S+ (?:giorn[oi]|settiman[ae]|mes[ei]|ann[oi]) fa", "domani|dopodomani|ieri", "che data è {s}", "che data era {s}", "che giorno è {s}"],
    nl: ["(?:welke (?:dag|datum)|wat voor dag)", "over \\S+ (?:dag(?:en)?|week|weken|maand(?:en)?|jaar)", "\\S+ (?:dag(?:en)?|week|weken|maand(?:en)?|jaar) geleden", "morgen|overmorgen|gisteren", "welke datum is het {s}", "welke datum was het {s}", "welke dag is het {s}"],
    pl: ["(?:jaki (?:mamy |jest |dziś |dzisiaj )?dzień|jaka (?:jest )?data|który (?:dziś|dzisiaj|jest))", "za \\S+ (?:dni|dzień|tygodni\\S*|tydzień|miesi\\S+|lat|lata|rok)", "\\S+ (?:dni|dzień|tygodni\\S*|tydzień|miesi\\S+|lat|lata|rok) temu", "jutro|pojutrze|wczoraj", "jaki dzień będzie {s}", "jaki dzień był {s}", "jaki dzień jest {s}"],
    pt: ["(?:que (?:dia|data)|a quantos)", "(?:em|daqui a|dentro de) \\S+ (?:dias?|semanas?|mês|meses|anos?)", "há \\S+ (?:dias?|semanas?|mês|meses|anos?)", "amanhã|depois de amanhã|ontem", "que data é {s}", "que data foi {s}", "que dia é {s}"],
    tr: ["(?:(?:bugün |yarın )?(?:günlerden ne|hangi gün|ayın kaçı)|bugün(?:ün tarihi)? ne)", "\\S+ (?:gün|hafta|ay|yıl) sonra", "\\S+ (?:gün|hafta|ay|yıl) önce", "yarın|dün", "{s} günlerden ne", "{s} günlerden neydi", "{s} hangi gün"]
  };
  function tag(l, a, s) {
    var X = TAG[l], und = "^(?:(?:" + AND[l] + "|ya) )?", m, k, span, i, out;
    var day = a && a.q && (re("^(?:" + X[0] + ")(?: |$)").test(low(a.q)) || (D && D.l === l && D.q === low(a.q))) && !(a.at && Date.now() - a.at > KEEP);
    // "Welcher Tag ist in 10 Tagen?" - "Und in 20?": die Einheit kommt aus der Frage davor
    if (day && re(und + "(?:in|σε|dentro de|en|dans|tra|fra|over|za|daqui a|em)? ?\\d+(?: sonra)?$").test(s)) { m = re("(?:" + X[1] + ")").exec(low(a.q)); if (m) s = m[0].replace(/^(\S+(?: de| a)?) \S+ |^\S+ /, function (z, p) { var c = /\d+/.exec(s)[0]; return l === "tr" ? c + " " : p + " " + c + " "; }); }
    for (i = 1; i < 4 && !out; i++) {
      span = "((?:" + X[i] + "))";
      m = day ? re(und + span + "$").exec(s) : null;
      if (!m && i < 3 && l !== "tr") m = re("^(?:" + X[0] + ")(?: (?:ist|war|haben wir|hatten wir|wird|es|is|was|will|it|be|the date|είναι|ήταν|έχουμε|θα|es|fue|será|estamos|sommes-nous|serons-nous|étions-nous|on est|è|era|sarà|het|jest|będzie|był|é|foi|será))* " + span + "$").exec(s);
      if (m) { k = m[1]; if (l === "es") k = k.replace(/^en /, "dentro de "); if (l === "pt") k = k.replace(/^(?:em|dentro de) /, "daqui a ").replace(" dez ", " 10 ").replace(/^(daqui a) uma? /, "$1 1 "); if (l === "it") k = k.replace(/^fra /, "tra "); out = X[3 + i].replace("{s}", k); }
    }
    var G = { de: ["gestern|vorgestern", "welcher tag war "], en: ["yesterday", "what day was "], el: ["χθες|χτες", "τι μέρα ήταν "], es: ["ayer", "qué día fue "], fr: ["hier", "quel jour était-ce "], it: ["ieri", "che giorno era "], nl: ["gisteren", "welke dag was het "], pl: ["wczoraj", "jaki dzień był "], pt: ["ontem", "que dia foi "], tr: ["dün", "günlerden neydi"] }[l];
    if (out && m && i === 4 && re("^(?:" + G[0] + ")$").test(m[1])) out = l === "tr" ? m[1] + " " + G[1] : G[1] + m[1];
    if (out) D = { l: l, q: s };
    return out ? out + "?" : "";
  }
  // "Wer hat Harry Potter geschrieben?" -> "Wann ist sie geboren?": der Name steht am Anfang der Antwort. Nur bei Fragen nach Urheber oder Amt
  var WER = /^(?:und |and |et |y |e |en |a |και )?(?:wer|who|wie|qui|quién|quem|chi|kto|ποιος|ποια)(?: |'s )|(?: |^)kim(?: |$)/, AMT = /geschrieben|schrieb|gemalt|malte|erfunden|erfand|entdeckt|gebaut|komponiert|gegründet|kanzler|präsident|könig|papst|premier|minister|wrote|painted|invented|discovered|built|composed|founded|president|king|queen|pope|chancellor|έγραψε|ζωγράφισε|εφηύρε|ανακάλυψε|πρωθυπουργ|πρόεδρος|πρόεδρο|βασιλι|πάπας|escribió|pintó|inventó|descubrió|president|rey|reina|papa|écrit|peint|inventé|découvert|président|roi|reine|pape|scritto|dipinto|inventato|scoperto|presidente|regina|schreef|geschreven|schilderde|geschilderd|uitgevonden|ontdekt|koning|paus|napisał|namalował|wynalazł|odkrył|prezydent|król|papież|escreveu|pintou|inventou|descobriu|rei|rainha|yazdı|çizdi|yaptı|icat|keşfetti|cumhurbaşkan|başbakan|kral|papa/;
  var LEB = /gebor|gestorb|gestorven|stierf|leeft|starb|alt|lebte|gelebt|kommt|born|die|died|old|from|live|γεννήθηκε|πέθανε|χρονών|ετών|nació|murió|años|née?|mort|âge|nat[oa]|anni|overleden|oud|urodził|zmarł|lat|nasceu|morreu|anos|doğdu|öldü|yaşında/;
  function person(a, s, l) {
    var q = low(a.q), T = "(?:\\p{Lu}\\p{L}{0,2}\\.|\\p{Lu}\\p{L}*(?:[-'’]\\p{L}+)*|van|von|de|da|der|den|del|di|la|le|el)";
    if (!WER.test(q) || !AMT.test(q) || !LEB.test(s)) return "";
    var t = String(a.t || "").trim(), N = re("^(?:(?:Der|Die|The|El|La|Le|Il|O|A|Ο|Η|Ze|Es war|Das war|Es ist) )?(" + T + "(?: " + T + "){1,4})(?=[.,(:;]|\\s+[\\p{Ll}\\d–(]|$)");
    var m = N.exec(t), w = /^[^.]*?(?::| door) (?:[^.:]{0,20} door )?(?=\p{Lu})(.*)$/u.exec(t); // "Mona Lisa – ressamı: Leonardo da Vinci, …"
    if (m && w && q.indexOf(low(m[1].split(" ")[0])) >= 0) m = N.exec(w[1]);
    m = m ? m[1].replace(/\.$/, "").replace(/ (?:di|van|von|del?|da) (?:Fratelli|D66|PSD).*$/, "") : "";
    return l !== "de" && / Rowling$/.test(m) ? "J. K. Rowling" : m.replace(/^Τζόαν Κ\. /, "Τζόαν ");
  }
  root.livoBezug = function (text, last, lang) {
    var l = lang || (typeof LANG === "string" ? LANG : "de"), X = L[l], a = last || root.livoLast, s = low(text), i, m, f, x;
    var again = a && a.q && M && M.l === l && (low(a.q) === M.typed || low(a.q) === M.out) ? M.x : "";
    if (X) { var tg = tag(l, a, s); if (tg) return tg; if (a && a.q && !(a.at && Date.now() - a.at > KEEP)) { var pl = place(l, a, s); if (pl) return pl; } }
    if (l === "pl" && a && a.q && a.kind !== "own" && /^kiedy (?:jest|są|będzie) /.test(low(a.q)) && (m = /^a ((?:\S+ ){0,2}\S+)$/.exec(s))) return "kiedy jest " + m[1] + "?"; // "Kiedy jest Wielkanoc?" -> "A Boże Narodzenie?"
    if (!X || !a || !a.q || !(KIND.test(a.kind || "") || (again && /^help/.test(a.kind || ""))) || (a.at && Date.now() - a.at > KEEP) || s.split(" ").length > 9) return text;
    if (!last && root.livoKatalog && root.livoKatalog.said && root.livoKatalog.said(text)) return text; // steht so im Katalog: keine Anschlussfrage
    var sw = swap(l, a, s);
    if (sw) return sw;
    // Uhrzeit, Wetter, Datum: "Wie spät ist es?", "Ist es kalt?" - kein Bezug
    if (/(?:^| )(?:spät|kalt|warm|dunkel|hell|nachts|draußen|dark|light|night|donker|licht|gibt|regnet|uhr|wetter|draußen|glatt|time|raining|cold|warm|hot|weather|sunny|outside|laat|koud|regen|weer|buiten)(?: |$)/.test(s) || /^(?:wie weit|how far|hoe ver) (?:ist|is) (?:es|it|het)/.test(s)) return text;
    for (i = 0; i < X.fu.length; i++) {
      f = X.fu[i]; m = re(f[0]).exec(s);
      if (!m) continue;
      x = again || person(a, s, l);
      if (!x && WER.test(low(a.q)) && AMT.test(low(a.q)) && /gebor|gestorb|born|die\b|γεννήθηκε|πέθανε|nació|murió|née?$|morte?$|nat[oa]$|mort[oa]$|gestorven|urodził|zmarł|nasceu|morreu|doğdu|öldü/.test(s)) return text; // mehrere Erfinder: "das Telefon" ist nicht geboren
      x = x || subj(a.q, l);
      if (!x || (f[2] && !fits(l, m[f[2]], x))) return text;
      var bare = x.replace(/^(?:der|die|das|den|ein|eine|einen) /, ""), acc = x.replace(/^der /, "den ").replace(/^ein /, "einen "), dat = x.replace(/^(?:der|das|den) /, "dem ").replace(/^die /, "der ").replace(/^ein /, "einem ").replace(/^eine /, "einer ");
      var out = f[1].replace(/\$(\d)/g, function (z, n) { return m[n] || ""; }).replace("{x}", x).replace("{a}", acc).replace("{d}", dat).replace("{n}", bare).replace(/\s+/g, " ").trim() + "?";
      M = { typed: s, out: low(out), x: x, l: l };
      return out;
    }
    return text;
  };
})(typeof window !== "undefined" ? window : globalThis);
