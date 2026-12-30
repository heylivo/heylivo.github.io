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
  // Weitere feste Anschlüsse (30.12.2026, zweite Runde): leben auf dem Mars, Katzen, Backofen, Tomatensoße, Nudeln, Napoleon, Schlaf, Sekunden, Milch
  var LEBEN = /^((kann|konnte|konnen) (man|wir|ich|menschen) (dort|da) (leben|wohnen|uberleben)|(can|could) (you|we|i|people|humans) (live|survive) (there|on it)|(μπορουμε|μπορω|μπορει (καποιοσ|κανεισ|ο ανθρωποσ)|μπορουν οι ανθρωποι) να (ζησ\S*|ζω|ζουμε) εκει|(se puede|podemos|podriamos|puede uno) vivir (alli|ahi|en el)|(peut on|on peut|pourrait on) (y )?(vivre|habiter)( la bas)?|(si puo|possiamo|si potrebbe) vivere (li|la)|(ci )?si puo vivere|(kun|kan|kunnen|zou) (je|men|we|mensen|wij) (daar|er) (ook )?(leven|wonen|overleven)|(czy )?(mozna|da sie|moglibysmy) tam (zyc|mieszkac)|(pode se|podemos|da para|e possivel) viver (la|ali|nele)|orada (yasanir|yasanabilir|yasayabilir|yasayabilir miyiz|yasam olur)( mi| miyiz)?)$/;
  var REISE = /^((und )?wie lange (dauert|ist) (die|der|eine) (reise|flug|anreise)( dorthin| dahin)?|how long (does|is|would) the (trip|flight|journey)( take| there)*|ποσο (διαρκει|κραταει) (το ταξιδι|η πτηση)|cuanto (dura|tarda) (el|un) (viaje|vuelo)|combien de temps (dure|prend) (le (voyage|trajet|vol))|quanto dura il (viaggio|volo)|hoe ?lang duurt (de (reis|vlucht)|het reizen)|(ile|jak dlugo) trwa (podroz|lot)|quanto (tempo )?(dura|demora|leva) (a viagem|o voo)|(yolculuk|ucus) ne kadar surer)$/;
  var ALTER = /^(wie (alt (werden|wird)|lange (leben|lebt)) (sie|er|es)|how (old do they get|long do they live|old does (it|he|she) get)|ποσα χρονια ζ(ουν|ει)|ποσο ζ(ουν|ει)|cuant(os anos|o( tiempo)?) viven?|combien (de temps|d annees) (vivent (ils|elles)|vit (il|elle))|(ils|elles) vivent combien de temps|quant[oi]( anni)? viv(ono|e)|hoe (oud (worden|wordt)|lang leven) (ze|zij|hij)|ile( lat)? zyj[ae]|jak dlugo zyj[ae]|quantos anos vivem?|quanto( tempo)? vivem?|kac (yil|sene) yasar(lar)?|ne kadar yasar(lar)?)$/;
  var SCHLAF = /^(wie (lange|viel) (schlafen|schlaft) (sie|er|es)|how (long|much) (do they|does (it|he|she)) sleep|ποσ(ο|εσ ωρεσ) κοιμ(ουνται|αται)|cuant(o|as horas) duermen?|combien (de temps |d heures )?(dorment (ils|elles)|dort (il|elle))|quant(o|e ore) dorm(ono|e)|hoe ?(lang|veel) slap(en|t) (ze|zij|hij)|(ile|jak dlugo) spi(a)?|quant(o|as horas) dormem?|(ne kadar|kac saat) uyur(lar)?)$/;
  var WIEOFT = /^(wie oft (soll|muss|sollte|macht) (ich|man)( das| ihn| sie| es)?( \S+)?|how often (should|do|must) (i|you) (\S+ (that|it|this|them|him|her))|(καθε ποτε|ποσο συχνα) (πρεπει )?(να )?(το|τον|την|τα|τισ) \S+|cada cuanto( tiempo)?( hay que| se debe| debo| tengo que)? \S+[aei]r ?l[oa]s?|(a quelle frequence|tous les combien) (faut il|dois je|doit on) (le |la |les )?\S+|ogni quanto( tempo)? (devo|si deve|bisogna) \S+rl[oaie]|hoe vaak moet (ik|je) (dat|het|hem|ze|die) \S+|jak czesto (trzeba|nalezy|powinn\S+) (to|go|ja|je) \S+|(de quanto em quanto tempo|com que frequencia)( e que)? (devo|se deve) \S+ l[oa]s?|ne siklikla (yapmaliyim|temizlemeliyim|yapilmali|yikamaliyim|degistirmeliyim))$/;
  var FROST = /(^| )(einfrier\S*|freeze|frozen|καταψυ\S*|congel\S*|surgel\S*|invriezen|invries|zamroz\S*|mrozic|dondur\S*)( |$)/;
  var GARZEIT = /^(wie lange (kocht|muss|soll|kochelt|braucht) (sie|das|es|die|der)( kochen| kocheln| garen)?|how long (does|should|must) it (cook|simmer|boil)( for)?|(ποση ωρα|ποσο) (βραζει|ψηνεται|μαγειρευεται|θελει)|cuanto( tiempo)? (se )?(cuece|cocina|hierve|coccion)|combien de temps (cuit|doit cuire|mijote)( elle| il| ca)?|(quanto( tempo)?|per quanto) (deve )?(cuocere|cuoce|bollire)|hoe ?lang (moet|kookt|laat ik) (het|de saus|ze|hem|dat)( koken| pruttelen| sudderen)?|(jak dlugo|ile) (to )?(sie )?(gotuje|gotowac|dusi)( sie)?|quanto tempo (coze|cozinha|ferve|deve cozer)|(ne kadar|kac dakika) (pisirilir|piser|kaynar))$/;
  var SALZ = /^(wie ?viel salz|how much salt|ποσο αλατι|cuanta sal|combien de sel|quanto sale|hoeveel zout|ile soli|quanto sal|ne kadar tuz)( .*)?$/;
  var PROKOPF = /^(wie ?viel|how much|how many|ποσ(ο|α|η)|cuant[oa]s?|combien|quant[oaie]|hoeveel|ile|quant[oa]s?|ne kadar|kac gram)?( gramm| grams| γραμμαρια| gramos| de grammes| grammi| gram| gramow| gramas)? ?(pro person|pro kopf|per person|each|(ανα|για καθε|το) ατομο|por persona|por cabeza|par personne|a persona|a testa|per persoon|na osobe|na glowe|por pessoa|kisi basi)( ne kadar| kac gram)?$/;
  var GEBOREN = /^(wo (ist|wurde) (er|sie) geboren|(where was (he|she) born|where (is|was) (he|she) from)|που γεννηθηκε|donde nacio|(ou est (il|elle) nee?)|dove (e|era) nat[oa]|waar (is|werd) (hij|ze|zij) geboren|gdzie (on )?(sie )?urodzil[a]?( sie)?|onde (e que )?nasceu( ele)?|nerede (dogdu|dogmus))$/;
  var TOD = /^(wann (ist|starb) (er|sie)( gestorben)?|when did (he|she) die|ποτε πεθανε|cuando murio|quand est (il|elle) morte?|quando (e )?mort[oa]|wanneer (is|stierf) (hij|ze|zij)( gestorven| overleden)?|kiedy (on )?(umarl[a]?|zmarl[a]?)|quando morreu|ne zaman oldu)$/;
  var ERWACHSEN = /^(und |and |και |y |et |e |en |a |peki )?((ein|der|fur|bei) ?(einen? )?erwachsene[rn]?|erwachsene|(an |for an? )?adults?|(ενασ|οι|για) ?(εναν )?(ενηλικ\S*|μεγαλ\S*)|(un |los )?adultos?|(un |les )?adultes?|(un |gli )?adult[oi]|(een )?volwassenen?|doros(ly|lego|li)|(um |os )?adultos?|(bir )?yetiskin(ler)?)$/;
  var ESTUNDE = /^(und |and |και |y |et |e |en |a |peki )?((in|dans|σε|en|in|em|w) )?(einer? stunde|(an )?hour|μια ωρα|una hora|une heure|(un )?ora|(un|een) uur|godzin(a|ie|e)|uma hora|(bir )?saat)$/;
  var ETAG = /^(und |and |και |y |et |e |en |a |peki )?((in|dans|σε|en|in|em|w) )?((an?|einem?|ein) (day|tag)|a day|day|μια (μερα|ημερα)|un dia|un jour|(un )?giorno|een dag|(dzien|doba|dniu|dobie|dobe)|um dia|(bir )?gun)$/;
  var EPFUND = /^(und |and |και |y |et |e |en |a |peki )?((in|dans|σε|en|in|em|w) )?(ein(em)? pfund|a pound|μια λιβρα|una libra|une livre|una libbra|een pond|funt|funcie|uma libra|bir (pound|libre))$/;
  var SCHLECHT = /^((woran (erkenne|merke)|wie (erkenne|merke)) ich .*(schlecht|verdorben|sauer)( ist| wird)?|how (do|can) i (know|tell) .*(bad|off|spoiled)|πωσ (καταλαβαινω|ξερω) .*χαλασ\S*|como se si .*(mal[ao]|estropead\S*|pasad\S*)|comment (savoir|voir) s .*(mauvais|tourne|perime|avarie)e?|come (capisco|so) se .*(male|scadut\S*)|hoe (merk|weet|zie) ik .*(bedorven|slecht|zuur)( is)?|(po czym|jak) (poznac|sprawdzic) .*(zepsu\S*|zle)|como sei se .*(estragad\S*|mau)|bozuldugunu nasil anlarim)$/;
  PAAR.push([[1473, 4287, 5479, 5560], LEBEN, 5560], [[1473, 4287, 5560], REISE, 5479], [[949, 1423, 1427], ALTER, 949], [[949, 1423, 1427], SCHLAF, 1423], [[390, 5562], WIEOFT, 5562], [[406], WIEOFT, 85], [[2422], WIEOFT, 127], [[1154], WIEOFT, 154], [[3897], WIEOFT, 155], [[3025], WIEOFT, 51], [[5324], WIEOFT, 1062], [[5167], WIEOFT, 68], [[384], /(^| )(trockner|dryer|στεγνωτηριο|secadora|seche linge|asciugatrice|droger|suszar\S*|secar|maquina de secar|kurutma\S*)( |$)/, 384], [[453, 5561], FROST, 5561], [[453], GARZEIT, 453], [[338, 41, 43, 490], SALZ, 43], [[338, 41, 43, 490], PROKOPF, 41], [[1520, 4634], TOD, 4634], [[1520, 4634], GEBOREN, 1520], [[122, 1076, 250, 5233], ERWACHSEN, 64], [[5444, 318, 1359], ESTUNDE, 318], [[5444, 318, 1359], ETAG, 1359], [[315, 5450], EPFUND, 75], [[90, 1045], SCHLECHT, 90], [[90, 1045], FROST, 1045]);
  // "Und Tee?", "Et de sang ?", "Peki güneş?": nur das neue Hauptwort, der Rest der Frage bleibt
  function ux(words) { return new RegExp("^(?:(?:und|and|και|y|et|e|en|a|peki|oder|or) )?(?:(?:what about|how about|was ist mit|und was ist mit|wie ist es mit|qu en est il|che ne dici|co z|en hoe zit het met|ya) )?(?:(?:bei|in|im|mit|von|auf|gegen|zum|zur|de|du|d|di|da|dal|con|with|of|from|for|w|z|na|zit er in|dans|nel|nella|στο|στον|στην|για|απο|em|no|do|der|die|das|den|dem|ein|eine|einen|the|el|la|las|los|le|les|l|il|lo|i|gli|het|o|a|os|as|ο|η|το|τη|την|τον|τα|van|tegen|un|une|een|uma|um|una|uno|an|ενασ|ενα|μια|bir) )*(?:" + words + ")(?: (?:dann|then|icin|flecken|stains?))?$"); }
  var TEE = ux("schwarztee|(schwarzer |gruner )?tee|(black |green )?tea|τσαι|te|the|cha|thee|herbat[aey]|cay|cayda|cayin"), FETT = ux("fett\\S*|ol|grease|oil|λιπ\\S*|λαδι\\S*|grasa|aceite|gras|graisse|huile|grasso|unto|olio|vet|vetvlek\\S*|olie|tluszcz\\S*|olej\\S*|gordura|azeite|oleo|yag|yag lekesi"), BLUT = ux("blut\\S*|blood|αιμα\\S*|sangre|sang|sangue|bloed\\S*|krew|krwi|kan|kan lekesi"), KAFFEE = ux("kaffee\\S*|coffee|καφε\\S*|cafe|caffe|koffie\\S*|kaw[aye]|kahve|kahve lekesi"), TRAUBE = ux("(wein)?trauben|rosinen|grapes?|raisins?|σταφυλι\\S*|σταφιδ\\S*|uvas?|pasas|raisin|uvetta|druiven|rozijnen|winogron\\S*|rodzynk\\S*|passas|uzum|kuru uzum"), ZWIEBEL = ux("zwiebeln?|onions?|κρεμμυδι\\S*|cebollas?|oignons?|cipoll[ae]|uien|ui|cebul[aeię]|cebolas?|sogan"), KNOCHEN = ux("knochen|bones?|κοκαλ\\S*|huesos?|os|oss[oai]|botten|kosci|ossos?|kemik"), SONNE = ux("sonne|sun|ηλιοσ|ηλιο|sol|soleil|sole|zon|slonce|gunes"), MOND = ux("mond|moon|φεγγαρι|σεληνη|luna|lune|maan|ksiezyc|lua|ay"), ERDE = ux("erde|earth|γη|tierra|terre|terra|aarde|ziemia|dunya"), BIRNE = ux("gluhbirne|gluhlampe|(light )?bulb|λαμπα|λαμπτηρα\\S*|bombilla|ampoule|lampadina|gloeilamp|zarowk[aei]|lampada|ampulu?|elektrik ampulunu"), TELEFON = ux("telefon|telephone|phone|τηλεφωνο|telefono|telefoon|telefone|telefonu"), ALL = ux("universum|weltall|universe|συμπαν|universo|univers|heelal|wszechswiat|evren");
  var TEUER = /^(was|wie viel|wie teuer) (kostet|ist|kosten) (das|er|es|der|sie|die|ein neuer|so einer)( denn| ungefahr)?$|^(what (does|will|do) (it|that|one|they) cost|how much (is|does|do) (it|that|one|they)( cost)?|ποσο (κοστιζ\S*|κανει|εχει)( αυτο)?|cuanto (cuesta|vale|es)n?( eso)?|combien (ca|cela|coute t il|il)? ?(coute|coutent)?( t il)?|(ca|il) coute combien|quanto (costa|viene|custa|e|fica)( isso)?|(wat|hoeveel) kost (het|dat|hij|die)( dan)?|ile (to )?kosztuj[ae]( to)?|ucreti ne kadar|kac para|ne kadar tutar|fiyati ne kadar)$/;
  var DAUERT2 = /^(cuanto (tiempo )?(tarda|se tarda|lleva|dura)|quanto (tempo )?(ci vuole|ci mette|dura|demora|leva)|(το|αυτο) ποσο κανει|ne kadar surer|kac gun surer)$/;
  var DANN = /^((und )?was (mache|soll|tue|muss) ich (dann|da|jetzt)( machen| tun)?|(and )?what (should|do|can) i do (then|now|if he does|if (it|he) (did|ate it))|(και )?τι (να )?κανω (τοτε|τωρα)|(y )?que hago (entonces|ahora)|(et )?que (dois je )?faire (alors|maintenant|dans ce cas)|(e )?cosa (faccio|devo fare) (allora|adesso|in quel caso)|(en )?wat moet ik (dan|nu) doen|(i |a )?co (wtedy|teraz) (zrobic|robic)|(e )?o que (faco|devo fazer) (entao|agora|nesse caso)|(peki )?o zaman ne yapmaliyim|(peki )?ne yapmaliyim)$/;
  var ERSTER = /^(wer (war|ist) (als erste\S*|der erste|zuerst) (dort|da|dort oben|oben)|wer war (zuerst|als erste\S*) (dort|da)|who (was|went) (the )?(first)( (man|person|one|human))?( (there|on it|up there))?|who (got|went) there first|ποιοσ (πηγε|πατησε|ηταν)( εκει)? (ο )?πρωτοσ( εκει)?|quien (llego|estuvo|fue|piso)( alli)?( el)? primer\S*( alli| en llegar| en pisarla)?|qui (y est alle|a marche|etait)( dessus)?( en| le)? premier( dessus)?|chi (ci )?(e|era) (arrivato|andato|stato|il)( li)?( per)? primo( li)?|wie (was|stond|is) (daar|er) (als|het) eerste?( geweest)?|kto (byl|stanal) tam pierwszy|quem (la |ali )?(chegou|foi|esteve|pisou)( la| o)? primeiro( la)?|oraya ilk kim (gitti|ayak basti|cikti))$/;
  var WANNDAS = /^(wann( war| ist)?( das| passiert| gewesen)*|when( was| did)?( (that|it|this))?( happen)?|ποτε( (ηταν|εγινε))?( αυτο)?|cuando( (fue|paso|ocurrio))?( eso)?|(c etait )?quand( (etait ce|ca|c etait))?|quando( (e successo|e stato|e accaduto|foi|aconteceu))?( isso)?|wanneer( (was|gebeurde))?( dat| het)?|kiedy( (to|bylo|to bylo|sie to stalo))?|ne zaman(di| oldu)?)$/;
  var SPAET = /^(bis (wann|wie viel uhr) (darf|kann|soll) (ich|man) (ihn|das|kaffee|den)( noch)? trinken|wie spat (darf|kann) (ich|man) (ihn|den|das)( noch)? trinken|(how late|until when|what time) (can|should) i (drink|have|stop drinking) it|μεχρι (ποτε|τι ωρα) (μπορω να|να) τον πινω|hasta (que hora|cuando) (puedo|se puede) (tomarlo|beberlo)|jusqu a (quelle heure|quand) (peut on|puis je|on peut) (en|le) boire|fino a (che ora|quando) (posso|si puo) berlo|tot (hoe laat|wanneer) (kan|mag) ik (het|hem|koffie) drinken|do (ktorej|kiedy) mozna ja pic|ate (que horas|quando) posso bebe lo|(saat )?kaca kadar icebilirim)$/;
  var WOHIN = /^(wo(hin)? (stelle?|soll|stell) ich (sie|ihn|es|die)( am besten)?( hin| hinstellen)?|wo steh(t|en) (sie|er) am besten|where (should|do) i (put|place|keep) (them|it)|που (να )?(τισ|την|το|τα) (βαζω|βαλω)|donde (las?|los?) (pongo|coloco)|ou (les?|la) (mettre|placer|poser)|dove (le|la|lo|li) (metto|posiziono)|waar (zet|plaats) ik (ze|hem|die)( neer)?|gdzie (je|ja|go) (postawic|ustawic)|onde (as?|os?) (ponho|coloco)|(onu |onlari )?nereye koymaliyim)$/;
  var GELB = /(^| )(gelb\S*|yellow|κιτριν\S*|amarill\S*|jauni\S*|jaunes?|ingialli\S*|gialle?|geel|gele|zolkna|zolkn\S*|zolte|amarel\S*|sarar\S*|sari)( |$)/;
  var TEMPO = /^((und )?wie schnell( geht das| nehme ich ab)?|how (fast|quickly)( (will|can) i lose it)?|ποσο γρηγορα|(a que ritmo|como de rapido)|a quelle vitesse|(a quel )?rythme|quanto (in fretta|velocemente)|hoe snel( gaat dat)?|jak szybko|(a que ritmo|com que rapidez)|ne kadar hizli)$/;
  var ESSEN = /^(was (soll|darf|kann) ich (dann |da )?essen|what (should|can) i eat|τι (να |πρεπει να )?(τρωω|φαω)|que (debo|puedo|tengo que) comer|que (dois je |puis je )?manger|cosa (devo|posso) mangiare|wat (moet|kan|mag) ik eten|co (jesc|mam jesc|moge jesc)|o que (devo|posso) comer|ne yemeliyim)$/;
  var LAGERN = /^(wie (lagere|bewahre) ich (sie|ihn|es)( (richtig|am besten))?( auf)?|how (do|should) i (store|keep) (them|it)|πωσ (να )?(τισ|τα|το|την) (αποθηκευω|φυλαω|διατηρω|αποθηκευσω)|como l[oa]s? (guardo|conservo)|comment (les?|la) (conserver|garder|stocker)|come l[oaei] (conservo|tengo)|hoe bewaar ik (ze|het|die)|jak (je|ja|go) przechowywac|como [oa]s? (guardo|conservo)|(onlari |onu )?nasil (saklarim|saklamaliyim))$/;
  PAAR.push([[165, 451, 5509, 171], FROST, 1046], [[165, 451, 5509, 1046], LAGERN, 171], [[704], ARZT, 5563], [[2148, 2843], ARZT, 5563], [[1303, 5474], ERSTER, 5449], [[5449], WANNDAS, 5449], [[4366, 134, 5115, 138, 113, 4139], TEUER, 4020], [[4366, 4020, 5115], DAUERT, 134], [[4366, 4020, 5115, 134], DAUERT2, 134], [[110], DANN, 110], [[111], DANN, 111], [[110, 218, 960], TRAUBE, 111], [[110, 111, 960], ZWIEBEL, 218], [[110, 111, 218], KNOCHEN, 960], [[5188], TEE, 5188], [[5188, 734, 4157, 5564], SPAET, 5564], [[273, 575, 5532], WOHIN, 5567], [[273, 575, 5532, 5567, 123], GELB, 432], [[52, 157, 159], FETT, 158], [[52, 157, 158], BLUT, 159], [[52, 158, 159], KAFFEE, 157], [[1922], TEMPO, 1922], [[1922], ESSEN, 1922], [[1333, 1349], WANNDAS, 0], [[1333], BIRNE, 1349], [[1349], TELEFON, 1333], [[1309, 5565, 1456], SONNE, 3253], [[1309, 3253, 1456], MOND, 5565], [[5565, 3253, 1456], ERDE, 1309], [[1309, 5565, 3253], ALL, 1456], [[1303], SONNE, 1304], [[1304], MOND, 1303]);
  var WOLIEGT = /^(wo (liegt|ist)|where is|που (ειναι|βρισκεται)|donde esta|ou (est|se trouve)|dove (e|si trova)|waar (ligt|is)|gdzie (lezy|jest)|onde (fica|e))( |$)|( nerede|neresi)$/;
  var SEH2 = { test: function (x) { return SEHEN.test(x); } };
  var KATZE = ux("katze|cat|γατα|gat[ao]|chat|kat|kot|kedi"), HUND = ux("hund|dog|σκυλο\S*|perro|chien|cane|hond|pies|cao|cachorro|kopek"), HART = ux("hart\\S*|hard( boiled| egg)?|σφιχτ\\S*|dur[oa]?|(un )?(oeuf|uf) dur|sod[oe]|hard ei|na twardo|bem cozid\\S*|kati");
  var RAUS = /^(wie oft (muss|soll) (er|sie|ein hund|man) (raus|gassi|vor die tur)( gehen)?|how often (does|should) (it|he|she) (need to )?go out|καθε ποτε (πρεπει να|να) βγαινει|cada cuanto (tiene que|debe) salir|(combien de fois|a quelle frequence) doit il sortir|(quante volte|ogni quanto) deve uscire|hoe vaak moet (hij|ze) (naar buiten|uit)|jak czesto musi wychodzic|(quantas vezes|com que frequencia) tem de sair|ne siklikla disari cikmali)$/;
  var ARBEIT = /(^| )(arbeiten|arbeit|zur arbeit|work|δουλεια|trabajar|trabajo|travailler|travail|lavoro|lavorare|werken|werk|pracy|trabalhar|trabalho|ise|calisabilir)( |$)/;
  var EIER = /^(wie viele eier|how many eggs|ποσα αυγα|cuantos huevos|combien d (oe|)ufs?|combien d oeufs|quante uova|hoeveel eieren|ile jajek|quantos ovos|kac yumurta)( .*)?$/, MEHL = /^(wie viel mehl|how much flour|ποσο αλευρι|cuanta harina|combien de farine|quanta farina|hoeveel (bloem|meel)|ile maki|quanta farinha|ne kadar un)( .*)?$/, MILCH = /^(und |and |και |y |et |e |en |a |peki )?((geht das )?(auch )?ohne milch|without milk|χωρισ γαλα|sin leche|sans lait|senza latte|zonder melk|bez mleka|sem leite|sutsuz)$/;
  var WOGIBT = /^(wo gibt es (die|sie|welche)|where (are they|can you find them|are there any)|που υπαρχουν|donde (hay|estan)|ou (y en a t il|sont ils)|dove (ce ne sono|sono|si trovano)|waar (zijn (die|ze)|vind je ze)|gdzie (sa|wystepuja)|onde (ha|ficam|existem)|nerede (var|bulunur))$/;
  var WOMIT = /^(womit( am besten| geht das( am besten)?| mache ich das)?|(with what|what with|what do i use)|με τι|con que|avec quoi|con (che )?cosa|waarmee|czym|com que|neyle|ne ile)$/, OFT = /^(wie oft|how often|(καθε ποτε|ποσο συχνα)|cada cuanto|(a quelle frequence|quelle frequence|tous les combien)|ogni quanto|hoe vaak|jak czesto|(de )?quanto em quanto tempo|com que frequencia|ne siklikla)$/;
  var GESUND = /^(ist (das|die|der|er|sie) (gesund|ungesund)|(is it|are they) (healthy|good for (me|you))|(ειναι υγιειν\S*|κανει καλο)|(es|son) san[oa]s?|c est (sain|bon pour la sante)|(e san[oa]|fa bene)|(is (dat|het)|zijn ze) gezond|czy to (jest )?zdrowe|e saudavel|faz bem|saglikli mi)$/;
  var HALTBAR = /^(wie lange (halten|sind) (sie|die)( haltbar)?|how long (do they|will they) (keep|last)|ποσο (κρατανε|κρατουν|διατηρουνται)|cuanto (duran|aguantan)|combien de temps se (gardent|conservent)( ils| elles)?|quanto (durano|si conservano)|hoe lang (blijven ze goed|zijn ze houdbaar)|jak dlugo sa dobre|quanto tempo duram|ne kadar dayanir)$/;
  var KLEINER = ux("kleinste|shortest|smallest|κοντοτερ\\S*|mas baj[oa]|mas pequen[oa]|plus petite?|piu bass[oa]|kleinste|najnizsz\\S*|najmniejsz\\S*|mais baix[oa]|en kisa(si)?|en kucugu"), GROESSER = ux("grosste|tallest|ψηλοτερ\\S*|mas alt[oa]|plus grande?|piu alt[oa]|langste|najwyzsz\\S*|mais alt[oa]|en uzun(u)?"), AUSLAND = ux("ausland|abroad|εξωτερικο|extranjero|etranger|estero|buitenland|zagranice|za granice|estrangeiro|yurt disina"), LEBENSM = ux("lebensmittel\\S*|food|τροφιμα|alimentos|alimentation|alimentari|eten|zywnosc|alimentos|gida");
  PAAR.push([[229], KATZE, 964], [[964], HUND, 229], [[229, 222, 964], RAUS, 222], [[1563], SEH2, 2509], [[708, 5555], ARBEIT, 5572], [[447, 5548, 5572], EIER, 447], [[447, 5548], MEHL, 447], [[447, 5548], MILCH, 5548], [[1516, 5478, 5553, 5554, 5569], WOGIBT, 5478], [[1516, 5478, 5553, 5554, 5569], GEFAHR, 5569], [[406, 85], WOMIT, 406], [[406, 85], OFT, 85], [[390, 5562], OFT, 5562], [[4345], GESUND, 5570], [[3691], GESUND, 5571], [[39, 4348, 4194, 169, 5531], HART, 0], [[39, 4348, 4194, 5531], HALTBAR, 169], [[1460, 5568], KLEINER, 5568], [[1460, 5568], GROESSER, 1460], [[701], AUSLAND, 701], [[1488, 5074], LEBENSM, 1488]);
  // "Wann ist Ostern?" - "Ist das ein Feiertag?"
  var FEIER = { de: [/^ist (das|der|es)( dann)? (ein |gesetzlicher )*feiertag$|^(hab|habe|haben) (ich|wir) (da|dann) frei$/, "ist {n} ein feiertag"], en: [/^is (it|that) a (public |bank )?holiday$/, "is {n} a public holiday"], el: [/^(ειναι )?(αυτο )?(επισημη )?αργια$/, "είναι αργία {n}"], es: [/^es (dia )?festivo$/, "es festivo {n}"], fr: [/^(c est|est ce) un jour ferie$/, "est-ce que {n} est un jour férié"], it: [/^e (un giorno )?festivo$/, "è festivo {n}"], nl: [/^is (dat|het) een (vrije dag|feestdag)$/, "is {n} een feestdag"], pl: [/^czy to (jest )?(dzien wolny|swieto)( od pracy)?$/, "czy {n} to dzień wolny"], pt: [/^e feriado$/, "{n} é feriado"], tr: [/^resmi tatil mi$/, "{n} resmi tatil mi"] };
  function feier(l, s, probe) {
    var a = root.livoLast, F = FEIER[l], m, r;
    if (!F || !a || a.kind !== "fact" || !F[0].test(s)) return "";
    m = /^(?:der |die |das |the |la |le |el |il |lo |a |o |η |ο |το |het |de )?([\p{Lu}][^\d–,.:!]{2,30}?)(?: ist| is| είναι| es| est| è| é|,? –| \d)(?= |\d|$)/u.exec(String(a.t)); if (!m) return "";
    r = probe(F[1].replace("{n}", m[1].trim()), /^fact$/);
    return r && norm(r).indexOf(norm(m[1]).slice(0, 5)) >= 0 ? r : "";
  }
  // Muster mit eingesetztem Namen: Einwohner, Sehenswürdigkeiten, Erbauer, Höhe. {n} = Thema von eben
  var EINW = /^(wie ?viele? (menschen|einwohner|leute)|how many (people|inhabitants)|ποσοι (ανθρωποι|κατοικοι)|cuant(a gente|as personas|os habitantes)|combien (de personnes|d habitants|de gens)|quant[ei] (persone|abitanti)|hoeveel (mensen|inwoners)|ilu (ludzi|mieszkancow)|quant[ao]s (pessoas|habitantes)|(orada )?kac (kisi|insan))( |$)/;
  var SEHEN = /^((was (kann|konnte|soll|muss) (man|ich) (dort|da) (sehen|machen|unternehmen|besichtigen|anschauen))|what (can|should) (i|you|we) (see|do|visit) there|what is there to (see|do)|τι (μπορω|αξιζει|εχει|υπαρχει)? ?(να )?(δω|κανω|κανει κανεισ|επισκεφτω)( εκει)?|que (puedo|se puede|hay para|hay que) (ver|hacer|visitar) (alli|ahi)|que (peut on|puis je|faut il) y (voir|faire|visiter)|(che )?cosa (posso|si puo|c e da) (vedere|fare|visitare)( li)?|wat (kan|kun|moet|valt) (ik|je|men|er) (daar )?(te )?(zien|doen|bezoeken)|co (mozna|warto) tam (zobaczyc|robic|zwiedzic)|(o )?que (posso|se pode|ha para) (ver|fazer|visitar)( la| ali)?|orada (ne|neler) (gorebilirim|yapabilirim|yapilir|gorulur|gezilir))$/;
  var BAUER = /^(wer hat (ihn|sie|es|das|den) (gebaut|erbaut)|who built (it|that|this)|ποιοσ (τον|την|το) εχτισε|quien l[oa] construyo|qui l a (construite?|batie?)|chi l ha costruit[oa]|wie heeft (hem|het|haar|dat) gebouwd|kto (go|ja|to) zbudowal|quem [oa] construiu|(bunu |onu )?kim (yapti|insa etti))$/;
  var HOCH = /^(wie hoch ist (er|sie|es|das)|how (high|tall) is (it|that)|ποσο ψηλ\S* ειναι|cuanto mide|(quelle est )?sa hauteur|quanto e alt[oa]|hoe hoog is (hij|het|ze)|jak jest wysok\S*|que altura tem|quanto mede|yuksekligi ne kadar|ne kadar yuksek)$/;
  PAAR.push([[5472, 1320, 4293], BAUER, 5472], [[5472, 1320, 4293], HOCH, 1320]);
  var MUSTER = {
    de: [[EINW, "wie viele einwohner hat {n}"], [SEHEN, "was kann man in {n} machen"], [BAUER, "wer hat {n} gebaut", "wer hat den {n} gebaut", "wer hat die {n} gebaut", "wer hat das {n} gebaut"], [HOCH, "wie hoch ist {n}", "wie hoch ist der {n}", "wie hoch ist die {n}"]],
    en: [[EINW, "how many people live in {n}", "population of {n}"], [SEHEN, "what can i do in {n}"], [BAUER, "who built the {n}", "who built {n}"], [HOCH, "how tall is the {n}", "how tall is {n}"]],
    el: [[EINW, "πόσοι ζουν στην {n}", "πληθυσμός {n}ς", "πόσους κατοίκους έχει η {n}", "πόσους κατοίκους έχει το {n}"], [SEHEN, "τι να κάνω στην {n}", "τι να κάνω στη {n}", "τι να κάνω στο {n}", "τι να κάνω στον {n}"], [HOCH, "πόσο ψηλός είναι ο {n}"]],
    es: [[EINW, "cuántos habitantes tiene {n}", "cuánta gente vive en {n}"], [SEHEN, "qué ver en {n}", "qué se puede hacer en {n}"], [BAUER, "quién construyó {n}", "quién construyó la {n}", "quién construyó el {n}"], [HOCH, "cuánto mide {n}", "cuánto mide la {n}", "cuánto mide el {n}"]],
    fr: [[EINW, "combien d'habitants a {n}", "combien de gens vivent à {n}"], [SEHEN, "que faire à {n}", "que voir à {n}"], [BAUER, "qui a construit {n}", "qui a construit la {n}", "qui a construit le {n}"], [HOCH, "quelle est la hauteur de {n}", "quelle est la hauteur de la {n}"]],
    it: [[EINW, "quanti abitanti ha {n}", "quante persone vivono ad {n}", "quante persone vivono a {n}"], [SEHEN, "cosa vedere ad {n}", "cosa vedere a {n}", "cosa vedere in {n}"], [BAUER, "chi ha costruito {n}", "chi ha costruito la {n}", "chi ha costruito il {n}"], [HOCH, "quanto è alta {n}", "quanto è alta la {n}", "quanto è alto il {n}"]],
    nl: [[EINW, "hoeveel mensen wonen in {n}", "hoeveel inwoners heeft {n}"], [SEHEN, "wat kun je doen in {n}"], [BAUER, "wie heeft de {n} gebouwd", "wie heeft {n} gebouwd"], [HOCH, "hoe hoog is de {n}", "hoe hoog is {n}"]],
    pl: [[EINW, "ilu mieszkańców ma {n}", "ilu mieszkańców mają {n}"], [HOCH, "jak wysoka jest {n}", "jak wysoki jest {n}"]],
    pt: [[EINW, "quantas pessoas vivem em {n}", "quantos habitantes tem {n}"], [SEHEN, "o que fazer em {n}", "o que se pode fazer em {n}", "o que ver em {n}"], [BAUER, "quem construiu {n}", "quem construiu a {n}", "quem construiu o {n}"], [HOCH, "quanto mede {n}", "quanto mede a {n}", "quanto mede o {n}"]],
    tr: [[EINW, "{n}'da kaç kişi yaşıyor", "{n} nüfusu"], [SEHEN, "{n}'da ne yapılır", "{n}'de ne yapılır", "{n}'ta ne yapılır", "{n}'te ne yapılır", "{n} gezilecek yerler"], [BAUER, "{n} kim yaptı"], [HOCH, "{n} kaç metre"]]
  };
  var HAUPT = /^((was|wie heisst|welches) (ist )?(die|ihre|seine) hauptstadt|what is (the|its) capital|whats the capital|(ποια ειναι )?η πρωτευουσα( τησ)?|(cual es )?(la|su) capital|(quelle est )?(la|sa) capitale|(qual e )?(la|sua|la sua) capitale|(wat is )?de hoofdstad|(jaka jest )?stolica|(qual e )?a (sua )?capital|baskenti (neresi|ne))$/;
  var HAUPTQ = { de: "hauptstadt von {n}", en: "capital of {n}", el: "πρωτεύουσα {n}", es: "capital de {n}", fr: "capitale {n}", it: "capitale {n}", nl: "hoofdstad van {n}", pl: "stolica {n}", pt: "capital {n}", tr: "{n} başkenti" };
  // Steht außer der Frage selbst noch etwas Neues darin ("Kann man Tomaten einfrieren?", "Wie viele Einwohner hat München?")? Dann ist es keine Anschlussfrage
  var LEBT = /(^| )(leb(en|t)|wohn(en|t)|hat|liv(e|es|ing)|ζουν|εχει|μενουν|viven?|vive|tiene|vivent|habitent|vit|a t (elle|il)|vivono|abitano|ha|wonen|leven|heeft|mieszka|zyje|ma|vivem|moram|tem|yasiyor|yasar|var|there|dort|da|εκει|alli|ahi|y|li|daar|er|tam|la|ali|orada|in|it|the|city|stadt|land|es|sie|er|diesem|dieser|in|a|ca|circa|denn|eigentlich|man|ich)(?= |$)/g;
  var FUELL = /^(auch|noch|dann|man|kann|darf|also|too|then|you|could|may|και|μπορω|επισησ|tambien|puedo|puede|aussi|peut|puis|anche|posso|puo|ook|kan|mag|men|tez|mozna|moge|sie|jest|tambem|pode|dondurabilir|miyim|olur|mi|they|them|ihn|ihm|las|los|les|loro)$/;
  function nurDas(l, K, s, r) { var x = s.replace(r, " ").replace(LEBT, " ").replace(LEBT, " ").split(" ").filter(function (w) { return w.length > 2 && !FUELL.test(w) && !L[l].drop.test(w) && !L[l].ask.test(w); }).join(" "); return !x || !K.count(x); }
  function staat(l, S, K, s, probe, text) { // "Welche Sprache spricht man in Brasilien?" - "Was ist die Hauptstadt?" - "Wie viele Menschen leben dort?"
    var n = S.o && (S.o.n || S.o.dat), r, q = HAUPT.test(s) ? [HAUPTQ[l]] : EINW.test(s) && nurDas(l, K, s, EINW) ? (MUSTER[l][0] || []).slice(1) : [], i;
    if (!n || (S.n && place(S.n) === null && norm(S.q).indexOf(norm(n)) < 0)) return null;
    for (i = 0; i < q.length; i++) if ((r = probe(q[i].replace("{n}", n), /^(land|calc|wissen|katalog)$/)) && norm(r).indexOf(norm(n).slice(0, 5)) >= 0) return done(S, text, r, "land");
    return null;
  }
  function muster(l, S, K, s, text, probe) {
    var M = MUSTER[l] || [], i, j, q, r, n, m;
    if (K.said(text) && K.count(text) > 2) return null;
    m = /^(\p{Lu}[^–\n.:]{2,40}?) (?:–|to stolica) /u.exec(String(S.t)); n = String(S.n || (m && m[1]) || S.x || "").replace(/^(ο|η|το|οι|τα|the|der|die|das|la|le|les|el|il|lo|de|het|o|a) /i, ""); if (!n) return null;
    if (norm(text).indexOf(norm(n)) >= 0) return null;
    for (i = 0; i < M.length; i++) if (M[i][0].test(s) && (M[i][0] !== EINW || nurDas(l, K, s, EINW))) {
      for (j = 1; j < M[i].length; j++) { q = M[i][j].replace("{n}", n); if (K.said(q) && (r = probe(q, /^(katalog|calc|land|wissen)$/))) return done(S, text, r, "katalog"); }
      if (M[i][0] === EINW) for (j = 1; j < M[i].length; j++) { r = probe(M[i][j].replace("{n}", n), /^(calc|land|wissen)$/); if (r && /\d/.test(r) && norm(r).indexOf(norm(n)) >= 0) return done(S, text, r, "calc"); }
    }
    return null;
  }
  var KONTO = /(^| )(konto|account|heylivo\S*|cuenta|compte|conta|konta|hesab\S*|λογαριασμ\S*)( |$)/;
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
      if (termQ && !TERMQ.test(s) && !KONTO.test(s) && s.split(" ").length < 7 && !(K.said(text) && K.count(text) > 2) && (i = LOESCH.test(s) ? 4058 : AENDER.test(s) ? 4059 : 0) && (r = K.gib(i) || (APPT[l] && probe(APPT[l][i - 4058], /^help:(del|change)$/)))) { termQ = text; return { t: r, k: "about" }; } // "Und wie lösche ich ihn?" nach "Wie trage ich einen Termin ein?"
      if (APPQ.test(norm(a.q))) { appQ = a.q; appAt = now; } else if (a.q !== appQ) appQ = "";
      if (appQ && now - appAt < MAX && !APPQ.test(s)) {
        i = PHONEQ.test(s) && RUNQ.test(s) && /(^| )(welche\S*|which|what|ποι\S+|que|quels?|quali?|quale|welke?|jaki\S*|hangi)( |$)/.test(s) ? 5549 : COSTQ.test(s) && K.count(s.replace(/(^| )(anything|something|algo|alguma coisa|quelque chose|qualcosa|κατι|cos|iets|etwas|was|auch|do i|have to)(?= |$)/g, " ")) < 2 ? 7 : 0;
        if (i && (r = K.gib(i))) { appQ = text; return { t: r, k: "katalog" }; }
      }
    }
    S = read(l); if (!S) return null;
    if (S.k === "fact" && DANACH.test(s) && root.livoDates && livoDates.nachFeiertag && (r = livoDates.nachFeiertag(S.t))) { S.t = r; return done(S, text, r, "fact"); }
    if ((r = feier(l, s, probe))) return { t: r, k: "fact" };
    if ((r = wort(l, S, text, probe))) return r;
    if ((n = weiter(l, S, text)) && (r = probe(n, /^calc$/))) { S.q = n; S.t = r; return done(S, text, r, "calc"); }
    e = S.i ? K.entry(S.i2 || S.i) : null; H = s; s = bare(s); var s0 = H; H = null;
    if (e && UND.test(text) && (n = bare(s)).length > 3 && n !== norm(text) && n.split(" ").length < 4 && (" " + norm(e.a) + " ").indexOf(" " + n + " ") >= 0) return done(S, text, K.gib(S.i2 || S.i), "katalog"); // "Y por favor" steht schon in der Antwort
    if (e && /\d{4}/.test(e.a) && /^(wann (war|ist|passierte|geschah) das|when (was|did) (that|it)( happen)?|ποτε (ηταν|εγινε)( αυτο)?|cuando fue( eso)?|c etait quand|quand (etait ce|etait c|c etait)|quando (e stato|foi)( isso)?|wanneer was dat|kiedy to bylo|ne zamandi)( (denn|genau|eigentlich|exactly|again))?$/.test(s)) return done(S, text, K.gib(S.i2 || S.i), "katalog");
    for (i = 0; i < PAAR.length; i++) if ((PAAR[i][0].indexOf(S.i) >= 0 || PAAR[i][0].indexOf(S.i2) >= 0) && (PAAR[i][1].test(s) || PAAR[i][1].test(s0)) && !(PAAR[i][1] === LOESCH && KONTO.test(s)) && s.split(" ").length < 9 && !(K.said(text) && K.count(text) > 2) && (PAAR[i][1] !== WIEVIELWASSER || K.count(s) < 2) && (PAAR[i][1] !== FROST || nurDas(l, K, s, FROST)) && (r = K.gib(PAAR[i][2] || S.i2 || S.i))) return done(S, text, r, "katalog");
    if ((r = staat(l, S, K, s, probe, text) || muster(l, S, K, s, text, probe))) return r;
    if (S.i === 1315 && /(^| )(wer|who|ποιοσ|quien|qui|chi|wie|kto|quem|kim)( |$)/.test(s) && /(^| )(erste\S*|first|πρωτ\S*|primer\S*|premier\S*|primo|eerst\S*|pierwsz\S*|ilk)( |$)/.test(s) && (r = K.gib(5523))) return done(S, text, r, "katalog"); // zuerst auf dem Everest
    if (e && /\d{2,4}/.test(e.a) && /^(wann (hat|haben) (er|sie|es) gelebt|wann lebten? (er|sie)|when did (he|she|they) live|ποτε (ζουσε|εζησε)|cuando vivio|quand a t (il|elle) vecu|quando (visse|e vissut[oa]|viveu)|wanneer leefden? (hij|ze|zij)|kiedy zyl[a]?|ne zaman yasadi)$/.test(s)) return done(S, text, K.gib(S.i2 || S.i), "katalog");
    if (e && (!K.said(text) || /presid|prezyd|προεδρ|kanzler|chance|kancler|minist|premier|baskan| amt|office/.test(s)) && SINCEQ.test(s) && SINCEA.test(e.a) && !(place(text)) && K.count(text) < 3) return done(S, text, K.gib(S.i2 || S.i), "katalog");
    e = S.i ? K.entry(S.i) : null;
    if (e && S.x && SIZEQ.test(s) && !K.said(text) && s.split(" ").length < 6 && !K.count(s.replace(SIZEQ, " ").split(" ").filter(function (x) { return !L[l].drop.test(x); }).join(" ")) && UNIT.test(e.a)) return done(S, text, K.gib(S.i), "katalog");
    if ((H = HELPQ[l]) && H[0].test(s) && S.k === "katalog") {
      n = [S.n].concat(String(S.q).replace(/[?!.;¿]/g, "").split(" ").slice(-1), String(S.q).replace(/[?!.;¿]/g, "").split(" ").slice(-2).join(" ")).filter(Boolean);
      for (i = 0; i < n.length; i++) for (e = 1; e < H.length; e++) if (K.said(r = H[e].replace("{n}", n[i])) && (r = probe(r, /^katalog$/))) return done(S, text, r, "katalog");
    }
    return null;
  }
  // "Was heißt danke auf Griechisch?" - "Und bitte?" - "Und guten Morgen?": das neue Wort an die Stelle von "danke" setzen
  var DANKE = { de: /dankeschön|danke/i, en: /thank you|thanks/i, el: /ευχαριστώ|ευχαριστω/i, es: /gracias/i, fr: /merci/i, it: /grazie/i, nl: /dank ?je ?wel|dank ?u ?wel|bedankt|dank ?je/i, pl: /dziękuję|dziekuje/i, pt: /obrigad[oa]/i, tr: /teşekkür ?(?:ler|ederim)|teşekkürü?/i };
  function wort(l, S, text, probe) {
    var x = String(text).trim().replace(/[?!.;¿]+/g, ""), q = String(S.q), r;
    if (!UND.test(x) || !DANKE[l].test(q) || q.split(" ").length < 4) return null;
    x = x.replace(UND, "").toLowerCase(); if (x.split(" ").length > 4 || /\d/.test(x)) return null;
    r = probe(q.replace(DANKE[l], x), /^(calc|katalog)$/);
    return r ? done(S, text, r, "calc") : null;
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
    if (state && a.kind !== "item" && !place(a.q) && (L[l].p.test(norm(a.q).replace(/(^| )(que )?faut il(?= |$)/, " ")) && root.livoKatalog.count(a.q) < 3 || WHICH.test(norm(a.q)))) { state.seen = a.at; return state; } // "Wie alt wird er?", "Laquelle est la plus grande ?": Thema bleibt
    o = place(a.q) || (/^(land|calc)$/.test(a.kind) || (a.kind === "katalog" && WOLIEGT.test(norm(a.q))) ? place(a.t) : null);
    state = { l: l, at: a.at, seen: a.at, q: a.q, t: a.t, k: a.kind, n: (root.livoWorum && (function () { try { return livoWorum(a.q, l) || ""; } catch (e) { return ""; } })()) || "", x: /^(katalog|calc|land|wissen)$/.test(a.kind) && NAMEQ[l].test(norm(a.q)) ? name(a.t) : "", o: o, i: a.entry && a.entry.k === "k" ? a.entry.i : 0, last: "" };
    return state;
  }
  function about(S, K) { return [S.n, S.q].concat(S.i && K.entry(S.i) ? [K.entry(S.i).f[0]] : []).filter(Boolean).join(" "); }
  function ready(text) {
    var l = typeof LANG !== "undefined" ? LANG : "de", X = L[l], K = root.livoKatalog, s, S, pro, said, w;
    if (!X || !K || !K.ueber) return null;
    s = norm(text); S = read(l);
    if (!S || !s || X.no.test(s) || !X.ask.test(s)) return null;
    w = s.split(" ").length; said = K.said(text); pro = X.p.test(l === "fr" ? s.replace(/(^| )faut il(?= |$)/, " ") : s) || !!(!said && KLIT[l] && KLIT[l].test(s));
    if (w > 9 || (!pro && w > 6) || (said && w > 5) || K.personal(text) || (said && pro && K.count(s.split(" ").filter(function (x) { return !X.drop.test(x); }).join(" ")) > 1)) return null;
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
      l = typeof LANG !== "undefined" ? LANG : "de"; q = root.livoKatalog && root.livoKatalog.said(typed || text) ? "" : klitik(l, typed || text); if (q) { typed = text = q; }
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
      if (entry && entry.i === 751 && LEBEN.test(norm(text))) return true; // "Kun je daar leven?" ist keine Notlage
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
