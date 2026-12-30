// heylivo: Themen-Gedächtnis für "Frag Livo" (seit 30.12.2026, 10 Sprachen) - auf dem Gerät, nichts wird gesendet.
//   "Wie koche ich Reis?" - "Wie viel Wasser brauche ich?" - "Wie lange dauert das?" - "Kann ich ihn aufwärmen?"
// Bezieht sich die neue Frage auf das Thema von eben (Fürwort wie "er", "das", "dort" oder ein unvollständiger Satz), sucht Livo zuerst
// nur unter den Antworten zu diesem Thema (livoKatalog.ueber), dann mit eingesetztem Namen (Länder, Tiere, Personen), dann in der letzten
// Antwort selbst. Nichts gefunden: null, und es geht weiter wie bisher. In index.html NACH katalog.js und rueckfrage.js laden.
// Test: ge_<sprache>.txt im Werkzeugordner (Gespräche im Browser)
(function (root) {
  // p = Fürwörter, drop = sagt nichts über das Neue, ask = so beginnt eine Frage, of = Bindewort vor dem Namen, at = "dort", no = nie eine Anschlussfrage
  var L = {
    de: { p: /^kostet das (was|etwas)$|(^| )(er|sie|ihn|ihm|ihnen|dort|dorthin|dabei|davon|dafur|dagegen|darin|daraus|damit|dazu|darauf)( |$)|(^| )(das|die|da|es|ihr|der|den)$|(^| )(das|die|da|es) (alle|alles|denn|auch|eigentlich|so|jedes|immer|gefahrlich|giftig|gesund|schlimm|schwer|schwierig|passiert|machen|man|sein|normal|erlaubt|verboten|teuer|noch|dann|genau|ungefahr|uberhaupt|einfrieren|aufwarmen)( |$)/,
      drop: /^(er|sie|es|ihn|ihm|ihr|ihnen|das|die|der|den|dort|dorthin|da|dabei|davon|dafur|dagegen|darin|daraus|damit|dazu|darauf|denn|eigentlich|alle|alles|passiert|gilt|insel|land|stadt|tier|sache|nur|so|merke|woran|dass|mal|ungefahr|genau|spricht|reicht|oben|erster)$/,
      ask: /^(und |aber )?(was|wer|wie|wieviel|wo|wohin|woher|wann|warum|wieso|weshalb|womit|woran|woraus|wofur|welche[rsnm]?|seit|ab|bis|in|mit|kann|darf|muss|soll|ist|sind|war|hat|haben|gibt|gibts|brauche|braucht|reicht|kostet|geht|zahlt|macht)( |$)/, of: "von ", at: "in ", dort: /(^| )(dort|da|dorthin)(?= |$)/, no: /(^| )(uhr|wie spat|wetter|regnet|regnen|schneit|heute|morgen|termine?|fristen?|livo|heylivo|app)( |$)/ },
    en: { p: /(^| )(it|its|he|she|him|they|them|their|those|these)( |$)|(^| )(that|this|there|her|one|ones)$|(^| )(that|this) (take|cost|happen|mean|work|safe|bad|dangerous|normal|allowed)( |$)/,
      drop: /^(it|its|he|she|him|her|they|them|their|that|this|there|those|these|one|ones|take|happen|happens|really|exactly|about|do|does|did|get|need|island|country|city|animal|which|speak|tell)$/,
      ask: /^(and |but )?(what|who|how|where|when|why|which|since|can|could|may|must|should|do|does|did|is|are|was|were|has|have|will|whats|whos)( |$)/, of: "of ", at: "in ", dort: /(^| )there(?= |$)/, no: /(^| )(time is it|weather|rain|mean by|today|tomorrow|appointments?|deadlines?|livo|heylivo|app)( |$)/ },
    el: { p: /(^| )(εκει|αυτοσ|αυτη|αυτο|αυτα|αυτοι|αυτεσ|αυτον|αυτην|τουσ)( |$)/, drop: /^(εκει|αυτοσ|αυτη|αυτο|αυτα|αυτοι|αυτεσ|αυτον|αυτην|τον|την|το|τα|του|τησ|τουσ|ακριβωσ|περιπου|γινεται|γινονται|παιρνει|νησι|χωρα|πολη|ζωο|ισχυει|μιλανε)$/,
      ask: /^(και |αλλα )?(τι|ποιοσ|ποια|ποιο|ποιοι|ποιεσ|ποιουσ|πωσ|ποσο|ποση|ποσα|ποσοι|ποσεσ|που|ποτε|γιατι|απο|μεχρι|μπορω|μπορει|πρεπει|ειναι|ηταν|εχει|εχουν|υπαρχει|υπαρχουν|χρειαζεται|κανει|σε)( |$)/, of: "", at: "", dort: /(^| )εκει(?= |$)/, no: /(^| )(ωρα ειναι|καιροσ|βρεχει|βρεξει|σημερα|αυριο|ραντεβου|προθεσμι\S*|livo|heylivo|εφαρμογη)( |$)/ },
    es: { p: /(^| )(alli|ahi|eso|esto|ella|ellos|ellas|ese|esa)( |$)|(^| )(lo|la|los|las|se) (puedo|puede|pueden|debo|guardo|congelo|caliento)( |$)|(^| )el$/, drop: /^(alli|ahi|eso|esto|el|ella|ellos|ellas|ese|esa|lo|la|los|las|se|tarda|pasa|exactamente|isla|pais|ciudad|animal|necesito|hace|habla|hablan|puede|puedo)$/,
      ask: /^(y |pero )?(que|quien|quienes|como|cuanto|cuanta|cuantos|cuantas|donde|cuando|por|cual|cuales|desde|a|en|con|puedo|puede|pueden|debo|es|son|era|hay|tiene|tienen|hace|se|esta)( |$)/, of: "de ", at: "en ", dort: /(^| )(alli|ahi)(?= |$)/, no: /(^| )(hora es|tiempo hace|llueve|llover|hoy|manana|citas?|plazos?|livo|heylivo|app|aplicacion)( |$)/ },
    fr: { p: /(^| )(ils|elles|elle|la bas|cela|ca|lui)( |$)|(?!.*(il y a|y a t il|fait il|quelle heure|pleut))(^| )(il|y|en)( |$)/, drop: /^(il|ils|elle|elles|y|en|la|le|les|bas|cela|ca|c|t|lui|leur|prend|passe|exactement|ile|pays|ville|animal|dure|faut|parle|on|peut|peux)$/,
      ask: /^(et |mais )?(que|qu|quoi|qui|comment|combien|ou|quand|pourquoi|quel|quelle|quels|quelles|depuis|a|en|avec|est|sont|peut|puis|peux|dois|faut|y|c|lequel|laquelle|lesquels|on|il|elle|ils|elles|ca)( |$)/, of: "de ", at: "en ", dort: /(^| )(la bas|y)(?= |$)/, no: /(^| )(heure est|temps fait|pleut|pleuvoir|aujourd|demain|rendez|echeances?|livo|heylivo|app|application)( |$)/ },
    it: { p: /(^| )(li|esso|essa|lui|lei|loro|questo|quello|cio)( |$)|(^| )(lo|la|li|le|ci|si) (posso|puo|possono|devo|congelo|scaldo|vive|vivono)( |$)/, drop: /^(li|la|lo|le|gli|ci|si|esso|essa|lui|lei|loro|questo|quello|cio|serve|succede|esattamente|isola|paese|citta|animale|vuole|parla|parlano|posso|puo|devo)$/,
      ask: /^(e |ma )?(che|chi|cosa|come|quanto|quanta|quanti|quante|dove|quando|perche|qual|quale|quali|da|a|in|con|posso|puo|devo|e|sono|era|ha|hanno|c|ci|si|lo|la|esiste)( |$)/, of: "di ", at: "in ", dort: /(^| )li(?= |$)/, no: /(^| )(ora e|ore sono|tempo fa|piove|piovera|oggi|domani|appuntament\S*|scadenz\S*|livo|heylivo|app)( |$)/ },
    nl: { p: /(^| )(hij|zij|ze|hem|haar|daar|ervan|erin|ertegen|daarvan|daarmee|daarvoor|daartegen|ermee)( |$)|(^| )(dat|die|het|dit)$|(^| )(dat|het|dit) (kosten|duren|zijn|gevaarlijk|giftig|erg|normaal|allemaal|eigenlijk|precies|invriezen|opwarmen)( |$)/, drop: /^(hij|zij|ze|hem|haar|het|dat|die|dit|daar|er|ervan|erin|ertegen|daarvan|daarmee|daarvoor|daartegen|ermee|duurt|duren|precies|eigenlijk|allemaal|eiland|land|stad|dier|gebeurt|geldt|spreekt|spreken|nodig|merk)$/,
      ask: /^(en |maar )?(wat|wie|hoe|hoeveel|waar|wanneer|waarom|welke?|sinds|vanaf|vanaf|tot|in|met|kan|mag|moet|is|zijn|was|heeft|hebben|kost|duurt|waarvan|waaraan)( |$)/, of: "van ", at: "in ", dort: /(^| )daar(?= |$)/, no: /(^| )(laat is|weer wordt|regent|regenen|vandaag|morgen|afspra\S*|termijn\S*|deadlines?|livo|heylivo|app)( |$)/ },
    pl: { p: /(^| )(on|ona|ono|oni|one|go|jego|jej|ich|tam|tego|tym|nim|nia|nich)( |$)|(^| )to$|(^| )to (trwa|kosztuje|jest|niebezpieczne|normalne)( |$)/, drop: /^(on|ona|ono|oni|one|go|jego|jej|ich|tam|to|tego|tym|nim|nia|nich|trwa|dokladnie|wyspa|kraj|miasto|zwierze|dzieje|sie|potrzebuje|mowi|mozna|moge)$/,
      ask: /^(a |i |ale )?(co|kto|jak|jaki|jaka|jakie|ile|gdzie|kiedy|dlaczego|czemu|ktory|ktora|ktore|od|do|w|z|czy|mozna|moge|musze|jest|sa|skad)( |$)/, of: "", at: "", dort: /(^| )tam(?= |$)/, no: /(^| )(co to jest|co to sa|ktora godzina|pogoda|pada|padac|dzis|dzisiaj|jutro|wizyt\S*|termin\S*|livo|heylivo|aplikacj\S*)( |$)/ },
    pt: { p: /(^| )(ele|ela|eles|elas|isso|isto|ali|dele|dela|neles?|nelas?)( |$)|(^| )la$/, drop: /^(ele|ela|eles|elas|isso|isto|la|ali|dele|dela|demora|acontece|exatamente|ilha|pais|cidade|animal|preciso|fala|falam|se|posso|pode)$/,
      ask: /^(e |mas )?(que|quem|como|quanto|quanta|quantos|quantas|onde|quando|porque|por|qual|quais|desde|a|em|com|o|posso|pode|devo|e|sao|era|ha|tem|esta)( |$)/, of: "de ", at: "em ", dort: /(^| )(la|ali)(?= |$)/, no: /(^| )(horas sao|tempo faz|chove|chover|hoje|amanha|consultas?|prazos?|livo|heylivo|app|aplicacao)( |$)/ },
    tr: { p: /(^| )(o|onu|onun|ona|orada|oranin|orasi|bu|bunu|bunun|buna|onlar|onlari|onlarin)( |$)/, drop: /^(o|onu|onun|ona|orada|oranin|orasi|bu|bunu|bunun|buna|onlar|onlari|onlarin|surer|suruyor|olur|oluyor|tam|olarak|ada|ulke|sehir|hayvan|gerekir|lazim|konusulur)$/,
      ask: /(^| )(ne|neler|kim|kac|nasil|nerede|nereye|neden|nicin|niye|hangi|hangisi|hangileri|mi|mu|midir|mudur|var|ne kadar)( |$)/, of: "", at: "", dort: /(^| )(orada|oranin)(?= |$)/, no: /(^| )(saat kac|hava|yagmur|bugun|yarin|randevu\S*|livo|heylivo|uygulama\S*)( |$)/ }
  };
  // Fürwort als Satzgegenstand (wird durch den Namen ersetzt), sonst kommt der Name ans Ende
  var SUBJ = { de: /(^| )(er|sie|es|das|ihn)(?= |$)/, en: /(^| )(it|he|she|they|that)(?= |$)/, fr: /(^| )(il|elle|ils|elles)(?= |$)/, nl: /(^| )(hij|zij|ze|het|dat)(?= |$)/, pt: /(^| )(ele|ela|eles|elas)(?= |$)/, pl: /(^| )(on|ona|ono)(?= |$)/, it: /(^| )(esso|essa|lui|lei)(?= |$)/, es: /(^| )(el|ella)$/, el: /(^| )(αυτοσ|αυτη|αυτο)(?= |$)/, tr: /(^| )(o|onun|bu)(?= |$)/ };
  // "Was ist der höchste Berg?", "Wer hat … gemalt?": das Neue steht in der Antwort
  var NAMEQ = { de: /^(was|wer|welche[rs]?|wie heisst) (.* )?(der|die|das) \S+ste[nr]?( |$)|^wer (hat|war|ist) /, en: /(^| )(most|\S+est)( |$)|^who /, el: /(^| )(πιο|μεγαλυτερ\S*|ψηλοτερ\S*)( |$)|^ποι(οσ|α) /, es: /(^| )mas( |$)|^quien /, fr: /(^| )plus( |$)|^qui /, it: /(^| )piu( |$)|^chi /, nl: /^(wat|wie|welke?) .*\S+ste( |$)|^wie /, pl: /(^| )naj\S+( |$)|^kto /, pt: /(^| )(mais|maior)( |$)|^quem /, tr: /(^| )en ( |\S)|(^| )kim( |$)/ };
  var IN = { de: ["auf ", "in ", "am ", "im "], en: ["in ", "on "], el: ["στην ", "στη ", "στο ", "στον "], es: ["en "], fr: ["en ", "à ", "au ", "aux "], it: ["a ", "in ", "al "], nl: ["op ", "in "], pt: ["em ", "na ", "no "], tr: ["+'da", "+'de", "+'ta", "+'te", "+da", "+de"] };
  // Fragen, deren Antwort schon dasteht: "Wie hoch ist er?" nach "Der Mount Everest mit 8849 Metern", "Seit wann ist er Präsident?"
  var SIZEQ = /^(wie (hoch|lang|gross|breit|tief|weit|schwer) (ist|sind|war|wird)|how (high|tall|long|big|deep|wide|heavy) (is|are|was)|ποσο (ψηλ|μεγαλ|μακρ|βαθ|βαρ)\S* (ειναι|ηταν)|(cuanto|que) (mide|media|pesa|altura tiene|largo es)|combien (mesure|pese)|quelle (est|etait) sa (taille|hauteur|longueur)|quanto (e|era) (alt|lung|grand|profond)\S*|hoe (hoog|lang|groot|diep|zwaar) (is|was|zijn)|jak (jest |byl\S* )?(wysok|dlug|duz|glebok)\S*|que (altura|comprimento|tamanho) (tem|tinha)|quanto mede|kac metre|ne kadar (yuksek|uzun|buyuk|derin))( |$)/;
  var UNIT = /\d[\d.,\s\u00a0\u202f’']*\s?(m|km|meters?|metern?|metres?|metros?|metri|metr\p{L}*|mètres?|kilomet\S*|μέτρα|χιλιόμετρα|chilometri|quil\S+metros|kil\S+metros|metre|metredir)(?![\p{L}])/iu;
  var SINCEQ = /^(seit wann|since when|how long has|απο ποτε|desde cuando|desde quando|depuis quand|da quando|sinds wanneer|od kiedy|ne zamandan)( |$)/, SINCEA = /(^| )(seit|since|από|desde|depuis|da|sinds|od|\d{4}[’'](den|dan|ten|tan)) .*\d{4}|\d{4}[’'](den|dan|ten|tan) beri/i;
  // App-Fragen ohne das Wort App: "Kostet das was?", "Auf welchem Handy geht das?" nach "Was kann die App?"
  var APPQ = /(^| )(app|livo|heylivo|application|applicazione|εφαρμογη|aplicacion|aplikacj\S*|aplicacao|uygulama\S*|applicatie)( |$)/;
  var COSTQ = /(^| )(kost|kostet?|kosten|kostenlos|gratis|cost|costs|pay|free|κοστιζ\S*|δωρεαν|πληρωνω|cuesta|pagar|gratuit\S*|coute|payant\S*|costa|pagare|betalen|kosztuje|darmow\S*|darmo|platn\S*|custa|ucretli|ucretsiz|bedava|parali)( |$)/;
  var PHONEQ = /(^| )(handys?|smartphones?|iphone|android|phones?|κινητ\S*|τηλεφων\S*|movil\S*|telephones?|telefon\S*|telefoons?|mobiel\S*|telemove\S*|portable)( |$)/, RUNQ = /(^| )(lauft|geht|funktionier\S*|works?|runs?|δουλευ\S*|λειτουργ\S*|funciona\S*|marche|fonctionne|funziona\S*|werkt|dziala\S*|calis\S*)( |$)/;
  // "Was hilft dagegen?"
  var HELPQ = { de: [/^(und )?was (hilft|kann ich|kann man|tun|soll ich)( dagegen| da| dabei)?( tun| machen)?$/, "was hilft gegen {n}", "was hilft bei {n}", "was tun bei {n}", "was tun gegen {n}"], en: [/^(and )?what (helps|can i do|should i do|to do)( with it| against it| about it| for it)?$/, "what helps with {n}", "what helps with a {n}", "what helps against {n}"], el: [/^(και )?τι (βοηθαει|βοηθα|κανω|να κανω)( γι αυτο| για αυτο)?$/, "τι βοηθάει στον {n}", "τι βοηθάει στην {n}", "τι κάνω για {n}"], es: [/^(y )?que (ayuda|hago|puedo hacer)( contra eso| para eso)?$/, "qué ayuda contra {n}", "qué ayuda con {n}"], fr: [/^(et )?(qu est ce qui aide|que faire|que puis je faire)( contre ca)?$/, "que faire contre {n}", "que faire en cas de {n}"], it: [/^(e )?(cosa|che cosa) (aiuta|posso fare|faccio)( contro)?$/, "cosa aiuta contro {n}", "cosa fare con {n}"], nl: [/^(en )?wat (helpt|kan ik doen|moet ik doen)( daartegen| ertegen| eraan)?( doen)?$/, "wat helpt tegen {n}", "wat helpt bij {n}"], pl: [/^(a )?co (pomaga|robic|moge zrobic)( na to| z tym)?$/, "co pomaga na {n}"], pt: [/^(e )?(o )?que (ajuda|faco|posso fazer)( contra isso)?$/, "o que ajuda contra {n}", "o que ajuda com {n}"], tr: [/^(peki )?(buna |ona )?ne (iyi gelir|yapmaliyim|yapabilirim)$/, "{n} için ne iyi gelir"] };
  // Feste Anschlüsse über die Eintragsnummer (gilt in allen Sprachen): [Themen, Frage, Antwort]
  var DAUERT = /^(wie lange (dauert|braucht|muss|kocht)( (das|es|er|man|sie|der|die))?( kochen)?( dann)?|how long (does|will) (it|that|this) take|how long do i (cook|boil) it|ποσ(ο|η) (καιρο|ωρα|χρονο) (παιρνει|θελει|κανει|χρειαζεται)|cuanto (tiempo )?(tarda|se tarda|tardan|lleva)|combien de temps (ca|cela) (prend|dure)|ca prend combien de temps|quanto (tempo )?ci (vuole|mette|mettono)|hoe lang duurt (het|dat)|(jak dlugo|ile) (to|sie) (trwa|czeka)|quanto (tempo )?(demora|leva)|ne kadar surer)( (denn|genau|eigentlich|ungefahr|dann|insgesamt|exactly|normally|usually|normalmente|exactamente|ακριβωσ|περιπου|exactement|environ|esattamente|circa|precies|ongeveer|dokladnie|mniej wiecej|exatamente|mais ou menos|yaklasik))?$/;
  var WIEVIELWASSER = /^(wie ?viel wasser|how much water|ποσο νερο|cuanta agua|combien d eau|quanta acqua|hoeveel water|ile wody|quanta agua|ne kadar su)( |$)/;
  var GROESSTE = /^(welche[rs]? (ist|war) (der|die|das) (grosste|langste)|which (one )?is (the )?(biggest|largest|longest)|ποι(ο|α|οσ) ειναι (το|η|ο) μεγαλυτερ\S*|cual es (el|la) mas (grande|larg[oa])|(laquelle|lequel) est (la|le) plus (grande?|long|longue)|qual e (il|la|o|a) (piu grande|maior|piu lung[oa])|welke is (de|het) (grootste|langste)|ktor[ya] jest najwieksz[ya]|en buyugu hangisi|hangisi en buyuk)( (denn|genau|eigentlich|ungefahr|dann|insgesamt|exactly|normally|usually|normalmente|exactamente|ακριβωσ|περιπου|exactement|environ|esattamente|circa|precies|ongeveer|dokladnie|mniej wiecej|exatamente|mais ou menos|yaklasik))?$/;
  var GEFAHR = /(^| )(gefahrlich|giftig|dangerous|poisonous|venomous|επικινδυν\S*|δηλητηριωδ\S*|peligros\S*|venenos\S*|dangereu\S*|venimeu\S*|pericolos\S*|velenos\S*|gevaarlijk|giftig|niebezpieczn\S*|jadowit\S*|perigos\S*|tehlikeli|zehirli)( |$)/;
  var FRISST = /^(und |and |και |y |et |e |en |a )?(was (frisst|fressen|essen) (sie|es|er)|what (does it|do they) eat|τι τρω(ει|νε)|que comen?|que (mange t (elle|il)|mangent (elles|ils))|(che )?cosa mangia(no)?|wat (eet|eten) (ze|zij|hij)|co (jedza|je)|(o )?que comem?|ne yer(ler)?)$/;
  var WARUMAUS = /^(und |and |και |y |et |e |en |a )?(warum|why|γιατι|por que|pourquoi|perche|waarom|dlaczego|porque|neden) .*(aus|erupt\S*|εκρηγν\S*|erupcion|explota|eruption|erutta\S*|uit|wybuch\S*|erupcao|explode\S*|patlar\S*)$/;
  var DANACH = /^(und |ja |ok |and |και |y |et |e |en |a |i |peki )?(danach|der danach|dann|was kommt danach|der nachste|after that|then|the next one|what comes after( that)?|μετα|υστερα|το επομενο|μετα απο αυτο|despues|luego|el siguiente|apres|ensuite|le suivant|dopo|poi|il prossimo|daarna|dan|de volgende|potem|pozniej|nastepn[yaei]|depois|a seguir|o seguinte|sonra|ondan sonra|sonraki|bir sonraki)$/;
  var ARZT = /(^| )(arzt|doktor|doctor|gp|γιατρο\S*|medico|medecin|docteur|dokter|huisarts|lekarz\S*|doktora?)( |$)/;
  var LOESCH = /(^| )(losch\S*|delete|remove|διαγρα\S*|σβη\S*|borr\S*|elimin\S*|supprim\S*|effac\S*|cancell\S*|verwijder\S*|wis|usun\S*|skasowac|apag\S*|sil\S*)( |$)/,
    AENDER = /(^| )(andern?|bearbeit\S*|verschieb\S*|change|edit|move|αλλαζ\S*|αλλαξ\S*|cambi\S*|modific\S*|modifi\S*|chang\S*|wijzig\S*|zmieni\S*|altera\S*|mud\S*|degistir\S*)( |$)/,
    TERMQ = /(^| )(termine?|appointments?|ραντεβου|citas?|rendez vous|appuntament[oi]|afspra\S+|termin\S*|wizyt\S*|compromissos?|consultas?|randevu\S*)( |$)/, termQ = "";
  // [löschen, ändern], wo es dafür keinen Katalogeintrag gibt (help.js antwortet)
  var APPT = { en: ["how do i delete an appointment", "how do i change an appointment"], el: ["πώς διαγράφω ένα ραντεβού", "πώς αλλάζω ένα ραντεβού"], es: ["cómo elimino una cita", "cómo cambio una cita"], fr: ["comment supprimer un rendez-vous", "comment modifier un rendez-vous"], it: ["come elimino un appuntamento", "come modifico un appuntamento"],
    nl: ["hoe verwijder ik een afspraak", "hoe wijzig ik een afspraak"], pl: ["jak usunąć termin", "jak zmienić termin"], pt: ["como elimino um compromisso", "como altero um compromisso"], tr: ["randevuyu nasıl silerim", "randevuyu nasıl değiştiririm"] };
  var KLEINSTE = /^(und |and |και |y |et |e |en |a )?(welche[rs]? (ist|war) |which (one )?is |ποι(ο|α|οσ) ειναι |cual es |laquelle est |lequel est |qual e |welke is |ktor[ya] jest )?((der|die|das) kleinste|(the )?smallest( one)?|(ο|η|το) μικροτερ\S*|(el|la) mas pequen[oa]|(la|le) plus petite?|(il|la) piu piccol[oa]|(o|a) mais pequen[oa]|(o|a) menor|(de|het) kleinste|najmniejsz[ya]|en kucugu( hangisi)?)$/;
  var WARUMGEBAUT = /^(warum|why|γιατι|por que|pourquoi|perche|waarom|dlaczego|porque|neden|nicin) .*(gebaut|built|build|χτιστ\S*|constru\S*|costrui\S*|gebouwd|zbudowan\S*|yapildi)$/, WASKOSTET = /^(was kostet (das|er|es)|what does (it|that) cost|how much is it|ucreti ne kadar|kac para|ne kadar tutar)$/;
  var PAAR = [[[1302, 1454], KLEINSTE, 1454], [[1328, 5527], WARUMGEBAUT, 5526], [[138, 134], WASKOSTET, 4020], [[283], /(^| )(reis|rice|ρυζι|arroz|riz|riso|rijst|ryz\S*|pirinc\S*)( |$)/, 5556], [[283], DAUERT, 5556], [[283, 5556], /^(wie lange (soll|muss) (ich|es|das) (warten|trocknen)|how long (should|do) i (wait|leave it)|ποση ωρα (να )?περιμενω|cuanto (tiempo )?(espero|tengo que esperar)|combien de temps (dois je )?attendre|quanto (tempo )?(devo )?aspett\S+|hoe lang moet ik wachten|jak dlugo (mam )?czekac|quanto tempo (devo )?esper\S+|ne kadar beklemeliyim)$/, 5556],
    [[135], /^(und )?(wann|wie lange|bis wann) .*ummelden$/, 3363], [[251, 1080], /^(und )?(wie lange|bis wann) /, 5558], [[699], /(^| )grund( |$)/, 5559], [[197, 198], /(^| )zu spat( |$)/, 4103], [[1365], /^(und )?(warum|wie viele farben) /, 1365], [[1548], /^(wie ?viele? (menschen|einwohner|leute)|how many (people|inhabitants)|ποσοι (ανθρωποι|κατοικοι)|cuant(a gente|as personas|os habitantes)|combien (de personnes|d habitants|de gens)|quant[ei] (persone|abitanti)|hoeveel (mensen|inwoners)|ilu (ludzi|mieszkancow)|quant[ao]s (pessoas|habitantes)|(orada )?kac kisi)( .*)?( dort| da| there| sie| it| εκει| alli| tiene| vivent| a t elle| li| ha| daar| tam| la| tem| yasiyor)$/, 1548], [[708], DAUERT, 708], [[705], ARZT, 705], [[708], ARZT, 708], [[2172], ARZT, 2172], [[708], /(^| )(ansteckend|contagious|catching|κολλητικ\S*|κολλαει|contagi\S*|besmettelijk|zarazliw\S*|bulasici|bulasir)( |$)/, 5555], [[705], DAUERT, 705], [[1516, 5478, 5554], WARUMAUS, 5553], [[1516, 5478, 5553], GROESSTE, 5554], [[1420, 2542, 5506, 5551, 5552], GEFAHR, 5551], [[1420, 2542, 5506, 5551, 4914], FRISST, 5552],
    [[4060, 4059, 4058], LOESCH, 4058], [[4060, 4058], AENDER, 4059], [[273], /^(warum|why|γιατι|por que|pourquoi|perche|waarom|dlaczego|porque|neden) .*(blut|flower|bloom|λουλουδ|ανθ|flor|fleur|fior|bloem|kwiat|cicek)/, 5532], [[138, 4020, 113, 134], DAUERT, 134], [[339, 40, 173], DAUERT, 339], [[339, 40], WIEVIELWASSER, 40], [[1565], GROESSTE, 5536], [[1354], GROESSTE, 1355],
    [[52, 157, 159], /^(und |and |και |y |et |e |en |a )(bei )?(kaffee|coffee|καφε\S*|cafe|(le |du )?cafe|(il )?caffe|koffie|kaw\S+|kahve)$/, 157], [[52, 157, 159], /^(und |and |και |y |et |e |en |a )(bei )?(blut|blood|αιμα|sangre|(le |du )?sang|(il )?sangue|bloed|krew|sangue|kan)$/, 159]];
  var appQ = "", appAt = 0;
  // Rechnen und Übersetzen: "Und von 200?", "Und 30 Prozent?" nach "20 Prozent von 80", "Und bitte?" nach "Danke auf Griechisch"
  var UND = /^(?:und|and|και|y|et|e|en|a|ya|peki)\s+/i, PROZENT = /%|prozent|percent|per cent|τοις εκατό|por ciento|pour cent|procent|por cento|yüzde/i;
  function weiter(l, S, text) {
    var x = String(text).trim().replace(/[?!.;¿]+$/, "").replace(/^¿/, ""), z = x.match(/\d+(?:[.,]\d+)?/g), v = String(S.q).match(/\d+(?:[.,]\d+)?/g), m, n;
    if (S.k !== "calc" || !UND.test(x)) return "";
    x = x.replace(UND, "");
    if (PROZENT.test(S.q) && v && v.length === 2 && z && z.length === 1 && x.split(" ").length < 5) {
      n = PROZENT.test(x) ? 0 : 1; if (l === "tr" && /^\D*\d+\D+yüzde/i.test(S.q)) n = 1 - n; m = -1;
      return String(S.q).replace(/\d+(?:[.,]\d+)?/g, function (d) { m++; return m === n ? z[0] : d; });
    }
    if (!z && x.split(" ").length < 4 && (m = /^\S{0,12}\s?[„“"«]([^“”"»]{2,40})[“”"»]/.exec(String(S.t).replace(/^\s*/, " "))) && (n = String(S.q).toLowerCase().indexOf(m[1].toLowerCase())) >= 0) return S.q.slice(0, n) + x + S.q.slice(n + m[1].length);
    return "";
  }
  function kurz(text, probe) {
    var l = typeof LANG !== "undefined" ? LANG : "de", K = root.livoKatalog, s, S, a = root.livoLast, now = Date.now(), e, r, n, H, i;
    if (!K || !K.gib || !L[l]) return null;
    s = norm(text); if (!s || s.split(" ").length > 8) return null;
    if (a && a.q && now - a.at < MAX) {
      if (/^(help|about)/.test(a.kind) && TERMQ.test(norm(a.q))) termQ = a.q; else if (a.q !== termQ) termQ = "";
      if (termQ && !TERMQ.test(s) && s.split(" ").length < 6 && !(K.said(text) && K.count(text) > 2) && (i = LOESCH.test(s) ? 4058 : AENDER.test(s) ? 4059 : 0) && (r = K.gib(i) || (APPT[l] && probe(APPT[l][i - 4058], /^help:(del|change)$/)))) { termQ = text; return { t: r, k: "about" }; } // "Und wie lösche ich ihn?" nach "Wie trage ich einen Termin ein?"
      if (APPQ.test(norm(a.q))) { appQ = a.q; appAt = now; } else if (a.q !== appQ) appQ = "";
      if (appQ && now - appAt < MAX && !APPQ.test(s)) {
        i = PHONEQ.test(s) && RUNQ.test(s) && /(^| )(welche\S*|which|what|ποι\S+|que|quels?|quali?|quale|welke?|jaki\S*|hangi)( |$)/.test(s) ? 5549 : COSTQ.test(s) && K.count(s.replace(/(^| )(anything|something|algo|alguma coisa|quelque chose|qualcosa|κατι|cos|iets|etwas|was|auch|do i|have to)(?= |$)/g, " ")) < 2 ? 7 : 0;
        if (i && (r = K.gib(i))) { appQ = text; return { t: r, k: "katalog" }; }
      }
    }
    S = read(l); if (!S) return null;
    if (S.k === "fact" && DANACH.test(s) && root.livoDates && livoDates.nachFeiertag && (r = livoDates.nachFeiertag(S.t))) { S.t = r; return done(S, text, r, "fact"); }
    if ((n = weiter(l, S, text)) && (r = probe(n, /^calc$/))) { S.q = n; S.t = r; return done(S, text, r, "calc"); }
    e = S.i ? K.entry(S.i2 || S.i) : null; s = bare(s);
    if (e && UND.test(text) && (n = bare(s)).length > 3 && n !== norm(text) && n.split(" ").length < 4 && (" " + norm(e.a) + " ").indexOf(" " + n + " ") >= 0) return done(S, text, K.gib(S.i2 || S.i), "katalog"); // "Y por favor" steht schon in der Antwort
    if (e && /\d{4}/.test(e.a) && /^(wann (war|ist|passierte|geschah) das|when (was|did) (that|it)( happen)?|ποτε (ηταν|εγινε)( αυτο)?|cuando fue( eso)?|c etait quand|quand (etait ce|etait c|c etait)|quando (e stato|foi)( isso)?|wanneer was dat|kiedy to bylo|ne zamandi)( (denn|genau|eigentlich|exactly|again))?$/.test(s)) return done(S, text, K.gib(S.i2 || S.i), "katalog");
    for (i = 0; i < PAAR.length; i++) if ((PAAR[i][0].indexOf(S.i) >= 0 || PAAR[i][0].indexOf(S.i2) >= 0) && PAAR[i][1].test(s) && s.split(" ").length < 8 && !(K.said(text) && K.count(text) > 2) && (PAAR[i][1] !== WIEVIELWASSER || K.count(s) < 2) && (r = K.gib(PAAR[i][2]))) return done(S, text, r, "katalog");
    if (S.i === 1315 && /(^| )(wer|who|ποιοσ|quien|qui|chi|wie|kto|quem|kim)( |$)/.test(s) && /(^| )(erste\S*|first|πρωτ\S*|primer\S*|premier\S*|primo|eerst\S*|pierwsz\S*|ilk)( |$)/.test(s) && (r = K.gib(5523))) return done(S, text, r, "katalog"); // zuerst auf dem Everest
    if (e && /\d{2,4}/.test(e.a) && /^(wann (hat|haben) (er|sie|es) gelebt|wann lebten? (er|sie)|when did (he|she|they) live|ποτε (ζουσε|εζησε)|cuando vivio|quand a t (il|elle) vecu|quando (visse|e vissut[oa]|viveu)|wanneer leefden? (hij|ze|zij)|kiedy zyl[a]?|ne zaman yasadi)$/.test(s)) return done(S, text, K.gib(S.i2 || S.i), "katalog");
    if (e && (!K.said(text) || /presid|prezyd|προεδρ|kanzler|chance|kancler|minist|premier|baskan| amt|office/.test(s)) && SINCEQ.test(s) && SINCEA.test(e.a) && !(place(text)) && K.count(text) < 3) return done(S, text, K.gib(S.i2 || S.i), "katalog");
    e = S.i ? K.entry(S.i) : null;
    if (e && S.x && SIZEQ.test(s) && s.split(" ").length < 6 && !K.count(s.replace(SIZEQ, " ").split(" ").filter(function (x) { return !L[l].drop.test(x); }).join(" ")) && UNIT.test(e.a)) return done(S, text, K.gib(S.i), "katalog");
    if ((H = HELPQ[l]) && H[0].test(s) && S.k === "katalog") {
      n = [S.n].concat(String(S.q).replace(/[?!.;¿]/g, "").split(" ").slice(-1), String(S.q).replace(/[?!.;¿]/g, "").split(" ").slice(-2).join(" ")).filter(Boolean);
      for (i = 0; i < n.length; i++) for (e = 1; e < H.length; e++) if (K.said(r = H[e].replace("{n}", n[i])) && (r = probe(r, /^katalog$/))) return done(S, text, r, "katalog");
    }
    return null;
  }
  var WHICH = /^(welche[rs]? (ist|war|sind)|which (one|is|are)|ποι(ο|οσ|α) ειναι (ο|η|το) (πιο|μεγαλ|μικρ)\S*|cual es (el|la) mas|laquelle|lequel|qual e (il|la|o|a) (piu|mais|maior|menor)|welke (is|zijn)|ktor[ya] jest|hangisi)( |$)/;
  var MAX = 300000, state = null; // { q: Frage zum Thema, n: Name, x: Name aus der Antwort, o: Land, i: Eintrag, l, at }
  function norm(t) { return root.livoKatalog.plain(t); }
  function place(t) { try { var x = root.livoLand && livoLand.inText(t); return x && x.list && x.list.length === 1 ? x.list[0] : null; } catch (e) { return null; } }
  // Erster Name in der Antwort: "Der Mount Everest im Himalaya …" -> "Mount Everest", "Meist wird der Nil genannt" -> "Nil", "Jupiter." -> "Jupiter"
  function name(t) {
    var w = String(t).split(/(?<=[.!?:])\s/)[0].replace(/(^|\s)[LlDd]['’](?=\p{Lu})/gu, "$1").replace(/[.,!?:;()„“”«»"]/g, " ").split(/\s+/).filter(Boolean), out = [], i, art = /^(der|die|das|the|el|la|il|lo|le|l|de|het|o|a|os|as|ο|η|το|w|den)$/i;
    if (w.length < 3 && /^\p{Lu}/u.test(w[0])) return w.join(" ");
    for (i = 0; i < w.length; i++) {
      if (/^\p{Lu}\p{L}/u.test(w[i]) && !art.test(w[i]) && (i || /^\p{Lu}/u.test(w[1] || ""))) out.push(w[i]); else if (out.length) break;
    }
    return out.slice(0, 3).join(" ");
  }
  // Das Thema aus der letzten Antwort lesen; nach "Das weiß ich nicht" gilt das Thema davor weiter
  function read(l) {
    var a = root.livoLast && !/^(help:|keep)/.test(root.livoLast.kind) ? root.livoLast : root.livoTopic || root.livoLast, now = Date.now(), o;
    if (state && (state.l !== l || now - state.at > MAX)) state = null;
    if (!a || !a.q || now - a.at > MAX || /^(help:|keep)/.test(a.kind)) return state;
    if (state && state.seen === a.at) return state;
    if (state && state.last === a.q && Math.abs(state.at - a.at) < 3000) { state.seen = a.at; state.x2 = ""; return state; } // Antwort auf eine Anschlussfrage: Thema bleibt
    if (/^(talk|act)$/.test(a.kind)) return (state = null);
    if (state && a.kind !== "item" && !place(a.q) && (L[l].p.test(norm(a.q)) || WHICH.test(norm(a.q)))) { state.seen = a.at; return state; } // "Wie alt wird er?", "Laquelle est la plus grande ?": Thema bleibt
    o = place(a.q) || (/^(land|calc)$/.test(a.kind) ? place(a.t) : null);
    state = { l: l, at: a.at, seen: a.at, q: a.q, t: a.t, k: a.kind, n: (root.livoWorum && (function () { try { return livoWorum(a.q, l) || ""; } catch (e) { return ""; } })()) || "", x: /^(katalog|calc|land|wissen)$/.test(a.kind) && NAMEQ[l].test(norm(a.q)) ? name(a.t) : "", o: o, i: a.entry && a.entry.k === "k" ? a.entry.i : 0, last: "" };
    return state;
  }
  function about(S, K) { return [S.n, S.q].concat(S.i && K.entry(S.i) ? [K.entry(S.i).f[0]] : []).filter(Boolean).join(" "); }
  function ready(text) {
    var l = typeof LANG !== "undefined" ? LANG : "de", X = L[l], K = root.livoKatalog, s, S, pro, said, w;
    if (!X || !K || !K.ueber) return null;
    s = norm(text); S = read(l);
    if (!S || !s || X.no.test(s) || !X.ask.test(s)) return null;
    w = s.split(" ").length; pro = X.p.test(s) || !!(KLIT[l] && KLIT[l].test(s)); said = K.said(text);
    if (w > 9 || (!pro && w > 6) || K.personal(text) || (said && pro && K.count(s.split(" ").filter(function (x) { return !X.drop.test(x); }).join(" ")) > 1)) return null;
    return { l: l, X: X, K: K, s: s, S: S, pro: pro, said: said && !pro, about: about(S, K) };
  }
  function done(S, text, t, k) { S.at = Date.now(); S.last = text; S.seen = 0; if (root.livoEntry && k === "katalog") S.i2 = root.livoEntry.i; return { t: t, k: k }; }
  // "puedo recalentarlo", "posso riscaldarlo", "posso aquecê-lo": das angehängte Fürwort abtrennen; "kaç para" = "ücreti ne kadar"
  function klitik(l, t) {
    var s = norm(t), n = l === "es" ? s.replace(/([aei]r)(l[oa]s?)(?= |$)/g, "$1 $2") : l === "it" ? s.replace(/([aei]r)(l[oaie])(?= |$)/g, "$1e $2") : l === "pt" ? s.replace(/([aei]) (l[oa]s?)(?= |$)/g, "$1r $2") : l === "tr" ? s.replace(/^kac para( tutar| eder)?$/, "ücreti ne kadar") : s;
    return n !== s ? n : "";
  }
  var KLIT = { es: /[aei]r l[oa]s?( |$)/, it: /[aei]re l[oaie]( |$)/, pt: /[aei]r l[oa]s?( |$)/ };
  function bare(s) { return s.replace(/^(und|aber|and|but|και|αλλα|y|pero|et|mais|ma|en|maar|a|ale|e|mas|peki) (?=\S+ \S)/, ""); }
  root.livoFaden = {
    // Vor der normalen Suche: { t, k } oder null. typed = wie getippt; wurde schon ein Name eingesetzt (bezug.js), sucht Livo normal
    antwort: function (text, typed, probe) {
      var R, r, q, S, K, X, l;
      try { if (root.livoBuendnis && (r = root.livoBuendnis(typed || text))) return { t: r, k: "calc" }; } catch (e) { r = null; } // "Combien de pays dans l'UE ?" nach einer Frage zu Spanien
      if ((r = kurz(typed || text, probe))) return r;
      l = typeof LANG !== "undefined" ? LANG : "de"; q = klitik(l, typed || text); if (q) { typed = text = q; }
      if (typed && typed !== text && root.livoBezug && root.livoBezug(typed) !== typed) { // "Wie alt ist er?" -> "Wie alt ist Emmanuel Macron?" (bezug.js)
        r = probe(text, root.livoLast && root.livoLast.kind === "item" ? /^(calc|land|wissen|item)$/ : /^(calc|land|wissen)$/) || (root.livoKatalog && root.livoKatalog.said(text) ? probe(text, /^katalog$/) : "");
        if (r) { read(typeof LANG !== "undefined" ? LANG : "de"); return state ? done(state, typed, r, "calc") : { t: r, k: "calc" }; }
        text = typed;
      }
      if (!(R = ready(text))) return null;
      S = R.S; K = R.K; X = R.X;
      if (R.said) return null; // steht selbst wörtlich im Katalog: eine neue, vollständige Frage (30.12.2026)
      if (S.x && X.dort.test(R.s) && place(S.x) === null && (r = probe(R.l === "tr" ? S.x + " " + bare(R.s).replace(X.dort, "$1") : bare(R.s).replace(X.dort, "$1" + X.at + S.x), /^(calc|land|wissen)$/)) && norm(r).indexOf(norm(S.x)) >= 0) return done(S, text, r, "calc"); // "Wie viele Menschen leben dort?" nach der größten Stadt
      if (S.x && R.pro && (r = K.ueber(S.x, text, X.drop, false, S.i))) return done(S, text, r, "katalog");
      if (S.x && R.pro && !/^(wann|when|ποτε|cuando|quand|quando|wanneer|kiedy|ne zaman) /.test(R.s + " ")) { // "Wie hoch ist er?" nach "Was ist der höchste Berg?"
        q = SUBJ[R.l] && SUBJ[R.l].test(R.s) ? bare(R.s).replace(SUBJ[R.l], "$1" + S.x) : R.l === "tr" ? S.x + " " + bare(R.s) : bare(R.s) + " " + S.x;
        r = probe(q, /^(katalog|calc|land|wissen)$/);
        if (r && (norm(r).indexOf(norm(S.x)) >= 0 || (root.livoEntry && K.touches(root.livoEntry.i, S.x)))) return done(S, text, r, "calc");
      }
      // "Was kann man dort machen?": Ort einsetzen, wenn die Frage dann wörtlich im Katalog steht
      if (X.dort.test(R.s) && (S.n || S.o)) {
        q = (IN[R.l] || []).map(function (v) { var n = S.n || S.o.n; return v.charAt(0) === "+" ? bare(R.s).replace(X.dort, "$1" + n + v.slice(1)) : bare(R.s).replace(X.dort, "$1" + v + n); }).filter(function (v) { return K.said(v); })[0];
        if (q && (r = probe(q, /^katalog$/))) return done(S, text, r, "katalog");
      }
      if ((r = K.ueber(S.n || R.about, text, X.drop, !R.pro, S.i)) || (S.n && (r = K.ueber(R.about, text, X.drop, !R.pro, S.i)))) return done(S, text, r, "katalog");
      // "Wann war das?" und "Wie viele Eier?": steht oft schon in der letzten Antwort
      if (S.i && (/^(wie ?viele? |how (much|many) |ποσ[αεοη]\S* |cuant\S+ |combien d|quant\S+ |hoeveel |ile |kac )/.test(bare(R.s)) || !K.count(text)) && (r = (S.i2 && K.drin(S.i2, text, X.drop, R.about)) || K.drin(S.i, text, X.drop, R.about))) return done(S, text, r, "katalog");
      if (S.k === "about" && R.pro && (r = K.app(bare(R.s) + " heylivo") || K.home(bare(R.s) + " heylivo"))) return done(S, text, r, "about");
      // Land oder Ort einsetzen: "Welche Sprache spricht man dort?", "Wie ist die Vorwahl?"
      if (S.o && !place(text.replace(/(^| )man(?= |$)/i, " "))) {
        q = X.dort.test(R.s) ? R.s.replace(X.dort, "$1" + X.at + (S.o.n || S.o.dat)) : R.l === "tr" ? (S.o.n || S.o.dat) + " " + bare(R.s) : bare(R.s) + " " + X.of + (S.o.n || S.o.dat);
        r = probe(q, /^(land)$/); if (r) return done(S, text, r, "land");
      }
      return null;
    },
    // Nach der normalen Suche, wenn sie nichts gefunden hat: steht es in der letzten Antwort? Geht es um die App?
    spaet: function (text, probe) {
      var R = ready(text), r, S;
      if (!R || R.said) return null;
      S = R.S;
      if ((r = (S.i2 && R.K.drin(S.i2, text, R.X.drop, R.about)) || (S.i && R.K.drin(S.i, text, R.X.drop, R.about)))) return done(S, text, r, "katalog");
      return null;
    },
    // Antwort aus einem Eintrag, der mit dem Thema von eben nichts zu tun hat, obwohl ein Fürwort darauf zeigt
    fremd: function (text, entry) {
      var R = ready(text);
      return !!R && R.pro && !!entry && entry.k === "k" && !R.K.said(text) && R.K.count(text) < 3 && !R.K.touches(entry.i, R.about + " " + R.S.x);
    },
    // "Wenn du „Warum fallen im Herbst die Blätter?“ meinst …" nach einer Frage zum Regenbogen: der Vorschlag hat kein Wort mit dem Thema gemeinsam
    fremdRat: function (text, antwort) {
      var R = ready(text), m = /[„“«"‘]\s?([^“”»"’]{8,120}\?)/.exec(String(antwort)), a;
      if (!R || !R.pro || !m) return false;
      a = " " + norm(antwort);
      return !norm(R.about + " " + R.S.x).split(" ").some(function (w) { return w.length > 3 && !R.X.ask.test(w) && a.indexOf(" " + w.slice(0, Math.max(4, w.length - 2))) >= 0; });
    },
    zustand: function () { return state; }, clear: function () { state = null; }
  };
})(typeof window !== "undefined" ? window : globalThis);
