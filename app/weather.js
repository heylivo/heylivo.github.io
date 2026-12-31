// heylivo: Wetter in "Frag Livo" (seit 20.12.2026) - ohne KI und ohne GPS, in allen 10 Sprachen.
//   "Wird es heute regnen?", "Wie wird das Wetter am Samstag in Athen?", "Brauche ich morgen einen Schirm?", "Wetter Köln"
//   "Köln, morgen: bewölkt, 3 bis 8 Grad, ab 14 Uhr Regen. Nimm einen Schirm mit."
// Ort: in der Frage genannt - oder der gemerkte Ort ("livo.weather.place", nur auf diesem Gerät). Beim ersten Mal fragt
// Livo danach; ändern mit "Mein Ort ist Berlin". Die Ortsnamen stehen in app/orte/ (GeoNames, gebaut mit
// automation/make_orte.mjs); geladen wird nur die eine kleine Datei mit dem gefragten Anfang.
// Wetter: Supabase-Funktion "weather" (MET Norway, rund 9 Tage). Dorthin gehen nur die gerundeten Koordinaten des Ortes.
// livoAnswer (greeting.js) ruft livoWeather(text, s): null = keine Wetterfrage, sonst { now: Text sofort, later: Promise auf
// { text, src: Quelle zum Anzeigen, listen: 1 = nach der Rückfrage gleich zuhören } }.
// Nutzt livoKit (greeting.js), livoDates (datefacts.js), LEX/lowerOf (voice.js). In index.html NACH datefacts.js laden.

(function () {
  // q = Wetterfrage (auf dem vereinfachten Text: klein, ohne Akzente, "ı" -> "i", "ς" -> "σ"), not = doch nicht ("Habe ich Zeit?" auf
  // Spanisch), rain/umb/snow = Ja-Nein-Frage, now = jetzt, set = Ort merken, preps = Wörter vor einem Ort, stop = kein Ort.
  // sky = [sonnig, klar (nachts), meist sonnig, wechselnd, bewölkt, neblig]. from/around = "ab / gegen 14 Uhr …".
  var T = {
    de: {
      q: /wetter|(^|[\s'])(regen|regnet|regnen|regne|regnerisch|schirm|regenschirm|schneit|schneien|schnee|gewitter|gewittert|sonnig|windig|sturmisch|bewolkt|nebel|neblig|frost)(\s|$)|wie (warm|kalt|heiss)|(^|[\s'])(wird|ist) es (\S+ ){0,3}(warm|kalt|heiss)(\s|$)|temperatur|wie ?viel grad|scheint (\S+ ){0,3}sonne/,
      umb: /schirm/, rain: /regnet|regnen|(^|\s)regen(\s|$)|regnerisch/, snow: /schnei|schnee/, now: /(^|[\s'])(jetzt|gerade|momentan|aktuell)(\s|$)/,
      set: /^(?:mein(?:e)? (?:ort|stadt|wohnort)|ich wohne|ich bin(?= (?:in|auf|bei) ))(?: ist| heisst| in| auf)* (.+)$/, preps: "in im auf bei an",
      stop: "wie was wird werden ist es das der die den dem ein eine einen heute morgen ubermorgen abend nachmittag vormittag mittag nacht fruh jetzt gerade aktuell brauche brauch ich man muss soll mitnehmen nehmen mit und oder bitte livo hey hallo draussen warm kalt heiss sonne scheint scheinen wochenende woche nachste nachsten nachstes kommende kommenden diese diesen dieses am im um uhr bis tage tagen tag grad viel vorhersage denn mal sag mir gibt sein so fur von aussehen aus sieht noch wann wieder",
      sky: ["sonnig", "klar", "meist sonnig", "wechselnd bewölkt", "bewölkt", "neblig"], range: "{a} bis {b} Grad", one: "{a} Grad", minus: "minus ",
      rainN: "Regen", snowN: "Schnee", sleetN: "Schneeregen", thunderN: "Gewitter", from: "ab {t} Uhr {r}", around: "gegen {t} Uhr {r}", dry: "trocken", windy: "windig", storm: "stürmisch", nowW: "jetzt",
      rainYes: "Ja, es ist Regen vorhergesagt.", rainNo: "Nein, kein Regen in Sicht.", snowYes: "Ja, es ist Schnee vorhergesagt.", snowNo: "Nein, kein Schnee in Sicht.",
      umbYes: "Ja, nimm einen Schirm mit.", umbNo: "Nein, einen Schirm brauchst du nicht.", tip: "Nimm einen Schirm mit.",
      ask: "Für welchen Ort? Sag oder tipp zum Beispiel „Köln“. Ich merke ihn mir auf diesem Gerät.", saved: "Gemerkt: {p}.",
      unknown: "Diesen Ort finde ich nicht. Versuch es bitte mit der nächsten größeren Stadt.", far: "So weit reicht die Vorhersage nicht. Das Wetter kenne ich für etwa 9 Tage.",
      off: "Das Wetter ist gerade nicht erreichbar. Versuch es bitte gleich noch einmal.", wait: "Ich schaue nach dem Wetter …", src: "Wetterdaten"
    },
    en: {
      q: /weather|forecast|(^|[\s'])(rain|rains|raining|rainy|umbrella|snow|snows|snowing|sunny|windy|cloudy|foggy|thunderstorms?)(\s|$)|how (hot|cold|warm)|temperature|how many degrees|(^|[\s'])(be|is it) (hot|cold|warm)(\s|$)/,
      umb: /umbrella/, rain: /(^|\s)rain/, snow: /(^|\s)snow/, now: /(^|[\s'])(now|right now|currently)(\s|$)/,
      set: /^(?:my (?:place|town|city|location)|i live|(?:i am|i'm)(?= in ))(?: is| in| on)* (.+)$/, preps: "in at on for",
      stop: "what what's whats how will would is it be the a an today tomorrow tonight morning afternoon evening night now right currently do does i we need take bring should to and or please livo hey hi outside hot cold warm like going gonna there weekend week next this coming day days after at on in for degrees many much get me tell of my with again when",
      sky: ["sunny", "clear", "mostly sunny", "partly cloudy", "cloudy", "foggy"], range: "{a} to {b} degrees", one: "{a} degrees", one1: "{a} degree", minus: "minus ",
      rainN: "rain", snowN: "snow", sleetN: "sleet", thunderN: "thunderstorms", from: "{r} from {t}", around: "{r} around {t}", dry: "dry", windy: "windy", storm: "stormy", nowW: "now",
      rainYes: "Yes, rain is forecast.", rainNo: "No, no rain in sight.", snowYes: "Yes, snow is forecast.", snowNo: "No, no snow in sight.",
      umbYes: "Yes, take an umbrella.", umbNo: "No, you don't need an umbrella.", tip: "Take an umbrella.",
      ask: "For which place? Say or type “London”, for example. I'll remember it on this device.", saved: "Saved: {p}.",
      unknown: "I can't find that place. Please try the nearest larger town.", far: "The forecast doesn't reach that far. I know the weather for about 9 days.",
      off: "The weather isn't available right now. Please try again in a moment.", wait: "Checking the weather …", src: "Weather data"
    },
    el: {
      q: /καιρ(οσ|ο|ου)(\s|$)|βρε(χ|ξ)|βροχ|ομπρελ|χιον|λιακαδα|ηλιο(σ)?(\s|$)|θερμοκρασι|ποσουσ βαθμουσ|(^|[\s'])(κρυο|ζεστη)(\s|$)|καταιγιδ|συννεφ/, not: /ποσ(ο|ον) καιρο/,
      umb: /ομπρελ/, rain: /βρε(χ|ξ)|βροχ/, snow: /χιον/, now: /(^|\s)τωρα(\s|$)/,
      set: /^(?:η πολη μου|το μεροσ μου|μενω|ειμαι(?= (?:σε|στη|στην|στο|στον|στα|στισ|στουσ) ))(?: ειναι| σε| στη| στην| στο| στον| στα| στισ| στουσ| η| ο| το| τα| οι)* (.+)$/, preps: "σε στη στην στο στον στα στισ στουσ",
      stop: "τι πωσ ποιοσ ποια ποσο ποσουσ βαθμουσ θα ειναι εχει κανει κανεισ ο η το τα τη την τον οι του τησ των σημερα αυριο μεθαυριο αποψε πρωι μεσημερι απογευμα βραδυ νυχτα τωρα χρειαζομαι χρειαστω να παρω μαζι μου και παρακαλω livo λιβο γεια εξω κρυο ζεστη ηλιο ηλιοσ σαββατοκυριακο εβδομαδα επομενη αυτη αυτο μερα μερεσ για με σε πεσ ξανα ποτε",
      sky: ["ηλιοφάνεια", "ξαστεριά", "κυρίως ηλιοφάνεια", "λίγα σύννεφα", "συννεφιά", "ομίχλη"], range: "{a} έως {b} βαθμοί", one: "{a} βαθμοί", one1: "{a} βαθμός", minus: "μείον ",
      rainN: "βροχή", snowN: "χιόνι", sleetN: "χιονόνερο", thunderN: "καταιγίδες", from: "{r} από {t}", around: "{r} κατά {t}", dry: "χωρίς βροχή", windy: "δυνατός αέρας", storm: "πολύ δυνατός αέρας", nowW: "τώρα",
      rainYes: "Ναι, προβλέπεται βροχή.", rainNo: "Όχι, δεν προβλέπεται βροχή.", snowYes: "Ναι, προβλέπεται χιόνι.", snowNo: "Όχι, δεν προβλέπεται χιόνι.",
      umbYes: "Ναι, πάρε ομπρέλα.", umbNo: "Όχι, δεν χρειάζεσαι ομπρέλα.", tip: "Πάρε ομπρέλα.",
      ask: "Για ποιο μέρος; Πες ή γράψε για παράδειγμα «Αθήνα». Θα το θυμάμαι σε αυτή τη συσκευή.", saved: "Αποθηκεύτηκε: {p}.",
      unknown: "Δεν βρίσκω αυτό το μέρος. Δοκίμασε την πλησιέστερη μεγαλύτερη πόλη.", far: "Η πρόγνωση δεν φτάνει τόσο μακριά. Ξέρω τον καιρό για περίπου 9 μέρες.",
      off: "Ο καιρός δεν είναι διαθέσιμος αυτή τη στιγμή. Δοκίμασε ξανά σε λίγο.", wait: "Κοιτάζω τον καιρό …", src: "Δεδομένα καιρού"
    },
    es: {
      q: /que tiempo|^tiempo (en|para) |el tiempo (en|para|de|hoy|manana|este|el|esta)|como (esta|estara|sera) el tiempo|pronostico|(^|[\s'])(lluvia|llueve|llover|llovera|paraguas|nieve|nieva|nevar|nevara|soleado|nublado|tormentas?)(\s|$)|temperatura|cuantos grados|(hace|hara|va a hacer) (\S+ )?(frio|calor|sol)(\s|$)/, not: /(^|[\s'])(tengo|tenemos|tienes) tiempo|tiempo libre|cuanto tiempo/,
      umb: /paraguas/, rain: /lluvia|lluev|llover/, snow: /(^|[\s'])(nieve|nieva|nevar)/, now: /(^|\s)ahora(\s|$)/,
      set: /^(?:mi (?:ciudad|lugar|pueblo)|vivo|estoy(?= en ))(?: es| en)* (.+)$/, preps: "en para",
      stop: "que como cual hace hara va a hacer hay habra el la los las un una hoy manana pasado noche tarde mediodia ahora necesito necesitare llevar debo me tengo y o por favor livo hey oye fuera frio calor sol fin de semana proxima proximo esta este dia dias sera estara esta tiempo del en para al cuantos grados dime otra vez cuando",
      sky: ["soleado", "despejado", "mayormente soleado", "parcialmente nublado", "nublado", "con niebla"], range: "de {a} a {b} grados", one: "{a} grados", one1: "{a} grado", minus: "menos ",
      rainN: "lluvia", snowN: "nieve", sleetN: "aguanieve", thunderN: "tormentas", from: "{r} desde {t}", around: "{r} hacia {t}", dry: "sin lluvia", windy: "con viento", storm: "con viento muy fuerte", nowW: "ahora",
      rainYes: "Sí, se espera lluvia.", rainNo: "No, no se espera lluvia.", snowYes: "Sí, se espera nieve.", snowNo: "No, no se espera nieve.",
      umbYes: "Sí, lleva paraguas.", umbNo: "No, no necesitas paraguas.", tip: "Lleva paraguas.",
      ask: "¿Para qué lugar? Di o escribe, por ejemplo, “Madrid”. Lo recordaré en este dispositivo.", saved: "Guardado: {p}.",
      unknown: "No encuentro ese lugar. Prueba con la ciudad grande más cercana.", far: "El pronóstico no llega tan lejos. Conozco el tiempo para unos 9 días.",
      off: "El tiempo no está disponible ahora. Inténtalo de nuevo en un momento.", wait: "Estoy mirando el tiempo …", src: "Datos del tiempo"
    },
    fr: {
      q: /meteo|quel temps|temps (fait-il|fera|qu.il)|(^|[\s'])(pluie|pleut|pleuvoir|pleuvra|pleuvra-t-il|parapluie|neige|neigera|neiger|orages?|ensoleille|nuageux)(\s|$)|temperature|combien de degres|(fait|fera|fera-t-il|fait-il|faire) (\S+ )?(froid|chaud|beau)(\s|$)/,
      umb: /parapluie/, rain: /(^|[\s'])(pluie|pleut|pleuv)/, snow: /neig/, now: /maintenant|actuellement|en ce moment/,
      set: /^(?:ma ville|mon lieu|j'habite|je suis(?= (?:a|au|aux|en) ))(?: est| a| au| aux| en)* (.+)$/, preps: "a au aux en sur pour",
      stop: "quel quelle quels est ce que qu'il qu'est-ce qu'est il elle fait fera fera-t-il fait-il faire va-t-il va temps le la les un une du de des aujourd'hui demain apres-demain soir matin midi apres-midi nuit maintenant actuellement moment ai-je j'ai besoin d'un dois-je prendre faut-il mon et ou s'il te plait vous livo hey dehors froid chaud beau week-end weekend semaine prochaine prochain cette ce jour jours combien degres pour en a au dis-moi quand encore comment sera",
      sky: ["ensoleillé", "clair", "plutôt ensoleillé", "partiellement nuageux", "nuageux", "brumeux"], range: "{a} à {b} degrés", one: "{a} degrés", one1: "{a} degré", minus: "moins ",
      rainN: "pluie", snowN: "neige", sleetN: "neige fondue", thunderN: "orages", from: "{r} à partir de {t}", around: "{r} vers {t}", dry: "sans pluie", windy: "venteux", storm: "vent très fort", nowW: "maintenant",
      rainYes: "Oui, de la pluie est prévue.", rainNo: "Non, pas de pluie prévue.", snowYes: "Oui, de la neige est prévue.", snowNo: "Non, pas de neige prévue.",
      umbYes: "Oui, prenez un parapluie.", umbNo: "Non, vous n'avez pas besoin de parapluie.", tip: "Prenez un parapluie.",
      ask: "Pour quel lieu ? Dites ou écrivez par exemple « Paris ». Je le retiens sur cet appareil.", saved: "Enregistré : {p}.",
      unknown: "Je ne trouve pas ce lieu. Essayez la grande ville la plus proche.", far: "Les prévisions ne vont pas si loin. Je connais le temps pour environ 9 jours.",
      off: "La météo n'est pas disponible pour le moment. Réessayez dans un instant.", wait: "Je regarde la météo …", src: "Données météo"
    },
    it: {
      q: /che tempo|(^|\s)meteo(\s|$)|previsioni|(^|[\s'])(piove|piovera|pioggia|piovere|ombrello|neve|nevica|nevichera|nevicare|temporal[ei]|soleggiato|nuvoloso)(\s|$)|temperatura|quanti gradi|(^|[\s'])(fa|fara) (freddo|caldo)/, not: /ho tempo|tempo libero|quanto tempo/,
      umb: /ombrello/, rain: /piov|pioggia/, snow: /(^|[\s'])(neve|nevic)/, now: /(^|[\s'])(adesso|ora)(\s|$)/,
      set: /^(?:la mia citta|il mio luogo|abito|vivo|sono(?= (?:a|ad|in) ))(?: e| a| ad| in)* (.+)$/, preps: "a ad in per alle all sull",
      stop: "che come cosa fa fara sara e il la lo le gli i un una oggi domani dopodomani stasera stamattina mattina pomeriggio sera notte adesso ora mi serve servira devo prendere portare l'ombrello ho bisogno di dell'ombrello per favore livo ehi fuori freddo caldo sole fine settimana weekend prossima prossimo questa questo giorno giorni quanti gradi ci per a in del nel tempo dimmi quando ancora",
      sky: ["soleggiato", "sereno", "prevalentemente soleggiato", "parzialmente nuvoloso", "nuvoloso", "nebbioso"], range: "da {a} a {b} gradi", one: "{a} gradi", one1: "{a} grado", minus: "meno ",
      rainN: "pioggia", snowN: "neve", sleetN: "nevischio", thunderN: "temporali", from: "{r} dalle {t}", around: "{r} verso le {t}", dry: "senza pioggia", windy: "ventoso", storm: "vento molto forte", nowW: "adesso",
      rainYes: "Sì, è prevista pioggia.", rainNo: "No, non è prevista pioggia.", snowYes: "Sì, è prevista neve.", snowNo: "No, non è prevista neve.",
      umbYes: "Sì, prendi l'ombrello.", umbNo: "No, l'ombrello non serve.", tip: "Prendi l'ombrello.",
      ask: "Per quale luogo? Di' o scrivi per esempio “Roma”. Lo ricorderò su questo dispositivo.", saved: "Salvato: {p}.",
      unknown: "Non trovo questo luogo. Prova con la città più grande vicina.", far: "Le previsioni non arrivano così lontano. Conosco il tempo per circa 9 giorni.",
      off: "Il meteo non è disponibile in questo momento. Riprova tra poco.", wait: "Guardo il meteo …", src: "Dati meteo"
    },
    nl: {
      q: /^weer (in|op|voor) |(^|[\s'])(het weer|weerbericht|weersverwachting|regen|regent|regenen|regenachtig|paraplu|sneeuw|sneeuwt|sneeuwen|zonnig|onweer|onweert|mistig|bewolkt)(\s|$)|wat voor weer|hoe (warm|koud|heet)|temperatuur|hoeveel graden|(^|\s)wordt het (\S+ ){0,3}(warm|koud|heet)/,
      umb: /paraplu/, rain: /(^|\s)regen/, snow: /sneeuw/, now: /(^|[\s'])(nu|momenteel)(\s|$)/,
      set: /^(?:mijn (?:plaats|stad|woonplaats)|ik woon|ik ben(?= (?:in|op) ))(?: is| in| op)* (.+)$/, preps: "in op bij voor",
      stop: "hoe wat wordt is het de een vandaag morgen overmorgen vanavond vanmiddag vanochtend avond middag ochtend nacht nu momenteel gaat heb ik nodig moet mee meenemen en of alsjeblieft livo hey hoi buiten warm koud heet zon schijnt weekend week volgende komende deze dit dag dagen graden hoeveel er voor weer in op bij van zeg wanneer",
      sky: ["zonnig", "helder", "overwegend zonnig", "half bewolkt", "bewolkt", "mistig"], range: "{a} tot {b} graden", one: "{a} graden", one1: "{a} graad", minus: "min ",
      rainN: "regen", snowN: "sneeuw", sleetN: "natte sneeuw", thunderN: "onweer", from: "vanaf {t} {r}", around: "rond {t} {r}", dry: "droog", windy: "veel wind", storm: "stormachtig", nowW: "nu",
      rainYes: "Ja, er wordt regen verwacht.", rainNo: "Nee, er wordt geen regen verwacht.", snowYes: "Ja, er wordt sneeuw verwacht.", snowNo: "Nee, er wordt geen sneeuw verwacht.",
      umbYes: "Ja, neem een paraplu mee.", umbNo: "Nee, je hebt geen paraplu nodig.", tip: "Neem een paraplu mee.",
      ask: "Voor welke plaats? Zeg of typ bijvoorbeeld “Utrecht”. Ik onthoud het op dit apparaat.", saved: "Opgeslagen: {p}.",
      unknown: "Die plaats vind ik niet. Probeer de dichtstbijzijnde grotere stad.", far: "Zo ver reikt de verwachting niet. Ik ken het weer voor ongeveer 9 dagen.",
      off: "Het weer is nu niet beschikbaar. Probeer het zo nog eens.", wait: "Ik kijk naar het weer …", src: "Weergegevens"
    },
    pl: {
      q: /pogod|(^|[\s'])(deszcz|deszczu|pada|padac|padalo|popada|parasol|parasola|parasolka|parasolke|snieg|sniegu|burza|burze|slonecznie|mgla)(\s|$)|temperatur|ile stopni|(^|[\s'])(jest|bedzie) (\S+ ){0,2}(zimno|cieplo|goraco)/,
      umb: /parasol/, rain: /deszcz|(^|[\s'])(pada|padac|popada)(\s|$)/, snow: /snieg/, now: /(^|\s)teraz(\s|$)/,
      set: /^(?:moje miasto|moja miejscowosc|mieszkam|jestem(?= (?:w|we|na) ))(?: to| jest| w| we| na)* (.+)$/, preps: "w we na dla",
      stop: "jaka jaki jak co czy bedzie jest ma dzis dzisiaj jutro pojutrze wieczorem rano po poludniu noc noca teraz potrzebuje potrzebny wziac zabrac mam musze i lub prosze livo hej na dworze zimno cieplo goraco slonce weekend weekendzie tydzien tygodniu przyszlym tym dzien dni ile stopni w we dla do padac pogoda pogode powiedz kiedy znow",
      sky: ["słonecznie", "bezchmurnie", "przeważnie słonecznie", "częściowe zachmurzenie", "pochmurno", "mgliście"], range: "od {a} do {b} stopni", one: "{a} stopni", one1: "{a} stopień", few: "{a} stopnie", minus: "minus ",
      rainN: "deszcz", snowN: "śnieg", sleetN: "deszcz ze śniegiem", thunderN: "burze", from: "{r} od {t}", around: "{r} około {t}", dry: "bez deszczu", windy: "wietrznie", storm: "bardzo silny wiatr", nowW: "teraz",
      rainYes: "Tak, zapowiada się deszcz.", rainNo: "Nie, nie zapowiada się deszcz.", snowYes: "Tak, zapowiada się śnieg.", snowNo: "Nie, nie zapowiada się śnieg.",
      umbYes: "Tak, weź parasol.", umbNo: "Nie, parasol nie będzie potrzebny.", tip: "Weź parasol.",
      ask: "Dla jakiej miejscowości? Powiedz lub wpisz na przykład „Kraków”. Zapamiętam ją na tym urządzeniu.", saved: "Zapamiętane: {p}.",
      unknown: "Nie znajduję tej miejscowości. Spróbuj z najbliższym większym miastem.", far: "Prognoza nie sięga tak daleko. Znam pogodę na około 9 dni.",
      off: "Pogoda jest teraz niedostępna. Spróbuj ponownie za chwilę.", wait: "Sprawdzam pogodę …", src: "Dane pogodowe"
    },
    pt: {
      q: /que tempo|como (esta|vai estar|estara|sera) o tempo|o tempo (em|no|na|para|hoje|amanha)|previsao|meteorolog|(^|[\s'])(chuva|chove|chover|chovera|guarda-chuva|neve|neva|nevar|trovoadas?|nublado)(\s|$)|temperatura|quantos graus|(^|[\s'])(esta|vai estar|estara|faz|fara) (frio|calor|sol)(\s|$)/, not: /tenho tempo|tempo livre|quanto tempo/,
      umb: /guarda-chuva/, rain: /chuva|chov/, snow: /(^|[\s'])(neve|neva)/, now: /(^|\s)agora(\s|$)/,
      set: /^(?:a minha cidade|a minha localidade|o meu lugar|moro|vivo|estou(?= (?:em|no|na|nos|nas) ))(?: e| em| no| na| nos| nas)* (.+)$/, preps: "em no na nos nas para",
      stop: "que como qual vai estar esta estara sera faz fara fazer o a os as um uma hoje amanha depois de noite tarde manha agora preciso precisarei levar devo do da e ou por favor livo ola la fora frio calor sol fim semana proxima proximo este dia dias quantos graus tempo em no na para diz quando outra vez",
      sky: ["sol", "céu limpo", "sol com poucas nuvens", "parcialmente nublado", "nublado", "nevoeiro"], range: "{a} a {b} graus", one: "{a} graus", one1: "{a} grau", minus: "menos ",
      rainN: "chuva", snowN: "neve", sleetN: "chuva com neve", thunderN: "trovoadas", from: "{r} a partir das {t}", around: "{r} por volta das {t}", dry: "sem chuva", windy: "ventoso", storm: "vento muito forte", nowW: "agora",
      rainYes: "Sim, está prevista chuva.", rainNo: "Não, não está prevista chuva.", snowYes: "Sim, está prevista neve.", snowNo: "Não, não está prevista neve.",
      umbYes: "Sim, leve guarda-chuva.", umbNo: "Não, não precisa de guarda-chuva.", tip: "Leve guarda-chuva.",
      ask: "Para que localidade? Diga ou escreva, por exemplo, “Lisboa”. Vou lembrar-me dela neste dispositivo.", saved: "Guardado: {p}.",
      unknown: "Não encontro essa localidade. Experimente a cidade maior mais próxima.", far: "A previsão não chega tão longe. Conheço o tempo para cerca de 9 dias.",
      off: "O tempo não está disponível neste momento. Tente novamente daqui a pouco.", wait: "Estou a ver o tempo …", src: "Dados meteorológicos"
    },
    tr: {
      q: /hava (durumu|nasil|kac|tahmini|bugun|yarin|olacak|soguk|sicak)|(^|[\s'])(yagmur|yagacak|yagar|yagiyor|semsiye|semsiyeye|kar yag\S*|firtina|gunesli|bulutlu)(\s|$)|hava durumu|sicaklik|kac derece/,
      umb: /semsiye/, rain: /yagmur/, snow: /(^|\s)kar(\s|$)/, now: /(^|[\s'])(simdi|su an)(\s|$)/,
      set: /^(?:benim )?(?:sehrim|yerim|yasadigim yer)(?: su)? (.+)$/, preps: "",
      stop: "hava durumu nasil kac derece olacak mi mu bugun yarin obur gun aksam sabah ogleden sonra gece simdi su an bana semsiye semsiyeye ihtiyacim var gerekir lazim almali miyim yagmur yagacak yagar yagiyor kar ve veya lutfen livo hey disarida soguk sicak gunes gunesli hafta sonu haftaya gelecek bu gunu gun icin ne zaman soyle yine icinde",
      sky: ["güneşli", "açık", "çoğunlukla güneşli", "parçalı bulutlu", "bulutlu", "sisli"], range: "{a} ile {b} derece arası", one: "{a} derece", minus: "eksi ",
      rainN: "yağmur", snowN: "kar", sleetN: "karla karışık yağmur", thunderN: "gök gürültülü fırtına", from: "saat {t} sonrası {r}", around: "saat {t} civarı {r}", dry: "yağış yok", windy: "rüzgârlı", storm: "çok kuvvetli rüzgâr", nowW: "şimdi",
      rainYes: "Evet, yağmur bekleniyor.", rainNo: "Hayır, yağmur beklenmiyor.", snowYes: "Evet, kar bekleniyor.", snowNo: "Hayır, kar beklenmiyor.",
      umbYes: "Evet, şemsiyeni al.", umbNo: "Hayır, şemsiyeye gerek yok.", tip: "Şemsiyeni al.",
      ask: "Hangi yer için? Örneğin “Ankara” de ya da yaz. Bu cihazda hatırlarım.", saved: "Kaydedildi: {p}.",
      unknown: "Bu yeri bulamıyorum. Lütfen en yakın büyük şehri dene.", far: "Tahmin o kadar uzağa gitmiyor. Havayı yaklaşık 9 gün için biliyorum.",
      off: "Hava durumu şu anda alınamıyor. Lütfen birazdan tekrar dene.", wait: "Hava durumuna bakıyorum …", src: "Hava verileri"
    }
  };
  // Polnische Ortsnamen, die sich stärker beugen ("we Wiedniu", "w Pradze", "w Nowym Jorku")
  var PL_IRR = { warszawie: "warszawa", wiedniu: "wieden", pradze: "praga", "nowym jorku": "nowy jork", "nowego jorku": "nowy jork", rydze: "ryga", hadze: "haga", lodzi: "lodz", atenach: "ateny",
    "zielonej gorze": "zielona gora", "jeleniej gorze": "jelenia gora", "nowym saczu": "nowy sacz", "nowym targu": "nowy targ", "bielsku bialej": "bielsko biala" };

  var X, K, pending = null;        // pending = Frage, zu der Livo gerade nach dem Ort gefragt hat
  var KEY = "livo.weather.place", shards = {}, data = {};

  function fill(s, v) { return K.fill(s, v); }
  // MUSS gleich bleiben wie in automation/make_orte.mjs
  function ortKey(s) {
    return String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
      .replace(/ß/g, "ss").replace(/ł/g, "l").replace(/ı/g, "i").replace(/ς/g, "σ").replace(/ø/g, "o").replace(/đ|ð/g, "d")
      .replace(/æ/g, "ae").replace(/œ/g, "oe").replace(/þ/g, "th").replace(/[^a-zα-ω]+/g, " ").trim();
  }
  function shardOf(key) { return Array.from(key.replace(/ /g, "").slice(0, 2)).map(function (c) { return c.codePointAt(0).toString(16); }).join("-"); }
  function wordSet(str) { var o = {}; str.split(" ").forEach(function (w) { if (w) o[w] = 1; }); return o; }

  // ---------- Ort ----------
  function shard(name) {
    if (!shards[name]) shards[name] = fetch("orte/" + name + ".json?v=1").then(function (r) {
      if (r.status === 404) return { z: [], o: [], p: {} };
      if (!r.ok) throw new Error("orte " + r.status);
      return r.json();
    }).catch(function (e) { delete shards[name]; throw e; });
    return shards[name];
  }
  function named(d, key) { var n = Object.prototype.hasOwnProperty.call(d.p, key) ? d.p[key] : null; return n === null ? null : [].concat(n).map(function (i) { return d.o[i]; }); }
  function home() {
    var p = place();
    return (p && p.cc) || (typeof holidayCountry === "function" && holidayCountry()) || (typeof HOLIDAY_DEFAULT !== "undefined" && HOLIDAY_DEFAULT[LANG]) || "";
  }
  function place() {
    try { var p = JSON.parse(localStorage.getItem(KEY)); return p && typeof p.lat === "number" && typeof p.lon === "number" && p.tz && p.n ? p : null; } catch (e) { return null; }
  }
  function remember(p) { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) {} }
  function title(s) { return s.replace(/(^|[\s-])(\p{L})/gu, function (_, a, b) { return a + b.toLocaleUpperCase(LOCALE || LANG); }); }
  // Bei mehreren Orten gleichen Namens: der größte, einer im eigenen Land zählt dreifach, mit genau diesem Namen achtfach ("Brest" in Frankreich)
  function choose(list, d, shown) {
    var h = home(), best = list.slice().sort(function (a, b) { return score(b) - score(a); })[0];
    function score(o) { return (o[4] + 1) * (o[3] === "GR" && o[5] === "Athens" ? 9 : 1) * (o[3] === h ? (shown && ortKey(o[5]) === ortKey(shown) ? 8 : 3) : 1) / (1 + list.indexOf(o) * 0.5); }
    return { n: shown || best[5], lat: best[0] / 100, lon: best[1] / 100, tz: d.z[best[2]], cc: best[3], pop: best[4] };
  }
  // Inseln (inseln.js): Es gilt das Wetter im Hauptort. "Insel Kreta", "l'île d'Elbe", "Capri Adası'nda" ebenso wie "Kreta"
  var ISLES = null, ISLE_TOWN = { ithaca: "US", madera: "US", guadalupe: "MX" }; // wer dort wohnt, meint die gleichnamige Stadt
  var ISLE_A = /^(?:(?:die|der|den|the|la|las|el|le|les|il|lo|as|os|a|o|η|τη|την|το|στη|στην|στο) )?(?:inseln?|islas?|iles?|isole?|ilhas?|eiland|eilanden|isle|islands?|wysp[aey]|wyspie|wyspach|νησι|νησου?σ?|νησια)(?: (?:von|of|de|del|di|do|da|d|van|του|τησ))? (?=.)/;
  var ISLE_Z = / (?:islands?|eiland|adasi|adalari|adasinda|adalarinda)$/;
  function isle(key) {
    if (!ISLES) { ISLES = {}; (typeof LIVO_ISLANDS !== "undefined" ? LIVO_ISLANDS : []).forEach(function (r) { r[5].split("|").forEach(function (k) { ISLES[k] = r; }); }); }
    var tries, short = key.replace(/^(?:all|dall|dell|sull|nell|l|d) /, ""), bare = short.replace(ISLE_A, "").replace(ISLE_Z, "");
    tries = [key, short, bare];
    if (LANG === "el") [key, bare].forEach(function (k) { tries.push(k + "σ", k.replace(/([αη])σ$/, "$1"), k.replace(/ου$/, "οσ")); }); // "στη Ρόδο", "της Κρήτης", "της Νάξου"
    if (LANG === "tr") [key, bare].forEach(function (k) { tries.push(k.replace(/[dt][ae]$/, ""), k.replace(/n?[dt][ae]$/, "")); }); // "Giritte"
    if (LANG === "pl") [key, bare].forEach(function (k) { tries.push(k.replace(/[eyi]$/, "a"), k.replace(/u$/, "")); }); // "na Kretę", "na Cypru"
    for (var i = 0; i < tries.length; i++) if (Object.prototype.hasOwnProperty.call(ISLES, tries[i]) && !(LANG === "en" && tries[i] === "island")) return { key: tries[i], r: ISLES[tries[i]], sure: i < 3 };
    return null;
  }
  // In den Sprachen mit Endungen immer der Name der Insel, sonst so, wie gefragt wurde ("Santorini" statt "Santorin")
  function isleAt(hit, said) {
    var r = hit.r, l = Object.keys(r[4]).filter(function (k) { return k.split(" ").indexOf(LANG) >= 0; })[0], name = l ? r[4][l] : "";
    return { n: name && (/^(pl|el|tr)$/.test(LANG) || ortKey(name) === hit.key) ? name : said || name, lat: r[0] / 100, lon: r[1] / 100, tz: r[2], cc: r[3] };
  }
  // Ort zu einem Namen; Promise auf { n, lat, lon, tz, cc } oder null
  function lookup(phrase) {
    var key = ortKey(phrase), said = phrase === phrase.toLowerCase() ? title(phrase) : phrase;
    if (key.replace(/ /g, "").length < 2) return Promise.resolve(null);
    var isl = isle(key);
    if (isl) return shard(shardOf(key)).then(function (d) {
      var at = ISLE_TOWN[key], town = (named(d, key) || []).filter(function (o) { return !isl.sure || (o[3] === at && at === home()); });
      return town.length ? choose(town, d, said) : isleAt(isl, said);
    });
    if (LANG === "pl" && PL_IRR[key]) { key = PL_IRR[key]; said = ""; }
    return shard(shardOf(key)).then(function (d) {
      var hit = named(d, key);
      if (hit) return choose(hit, d, said || title(key));
      if (LANG === "el" && named(d, key + "σ")) return choose(named(d, key + "σ"), d, said + "ς"); // "στον Βόλο" -> "Βόλος"
      if (LANG === "el" && /[αη]σ$/.test(key) && named(d, key.slice(0, -1))) return choose(named(d, key.slice(0, -1)), d, said.slice(0, -1)); // "της Αθήνας"
      if (LANG === "tr") for (var i = 2; i < 4; i++) { var stem = /n?[dt][ae]$/.test(key) ? key.slice(0, -i) : ""; if (stem.length > 1 && (i < 3 || /n..$/.test(key)) && named(d, stem)) return choose(named(d, stem), d, said.slice(0, stem.length)); } // "Ankarada", "Berlinde"
      if (LANG === "pl" && key.length >= 5) { // "w Krakowie", "w Warszawie", "w Gdańsku": gleicher Anfang, andere Endung
        var best = null, bs = 0;
        Object.keys(d.p).forEach(function (k) {
          if (Math.abs(k.length - key.length) > 3 || k.split(" ").length !== key.split(" ").length) return;
          var i = 0; while (i < k.length && k[i] === key[i]) i++;
          if (i < 4 || i < Math.max(k.length, key.length) - 3 || k.length - i > 2) return;
          var first = named(d, k)[0], sc = i * 10 + Math.log10(first[4] + 1) * 4 + (first[3] === "PL" ? 8 : 0);
          if (sc > bs) { bs = sc; best = k; }
        });
        if (best) { var o = choose(named(d, best), d, ""); if (ortKey(o.n) !== best) o.n = title(best); return o; } // "Kraków", aber "Warszawa" statt "Warsaw"
      }
      return null;
    });
  }
  function firstOf(phrases) {
    if (!phrases.length) return Promise.resolve(null);
    return lookup(phrases[0].t).then(function (p) { return p ? { p: p, said: phrases[0].t } : firstOf(phrases.slice(1)); });
  }
  // Mögliche Orte in der Frage: zuerst, was hinter "in / auf / στη / w …" steht (längste Fassung zuerst: "Frankfurt am Main"
  // vor "Frankfurt"), sonst alles, was übrig bleibt ("Wetter Köln morgen"). prep = es war klar ein Ort gemeint.
  function phrasesIn(text, extra) {
    var stop = wordSet(X.stop + " " + (extra || "")), preps = wordSet(X.preps), L = typeof LEX !== "undefined" ? LEX[LANG] || {} : {}, dates = {};
    [L.weekdays, L.months, L.counts || L.nums].forEach(function (o) { Object.keys(o || {}).forEach(function (w) { dates[ortKey(w)] = 1; }); });
    text = String(text).replace(/[’`´]/g, "'");
    if (LANG === "it") text = text.replace(/(^|\s)(all|sull)'(?!alba|una|aperto|ora|improvviso|esterno|interno|inizio|ultimo)/gi, "$1$2 "); // "all'Elba", "sull'isola d'Elba"
    var tok = text.split(/\s+/).map(function (w) { return w.replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu, ""); }).filter(Boolean);
    function bare(w) { return K.plain(w).replace(/ı/g, "i").replace(/ς/g, "σ"); }
    var b = tok.map(bare);
    function blocked(i) { var w = b[i]; return !!stop[w] || !!dates[ortKey(w)] || /\d/.test(w) || X.q.test(w) || !ortKey(w); }
    var out = [], i, j;
    if (LANG === "tr") for (i = 0; i < tok.length; i++) if (/'/.test(tok[i]) && !blocked(i)) { // "New York'ta", "İzmir'de"
      for (j = Math.max(0, i - 3); j <= i; j++) if (!b.slice(j, i).some(function (_, k) { return blocked(j + k); })) out.push({ t: tok.slice(j, i).concat(tok[i].split("'")[0]).join(" "), prep: 1 });
      break;
    }
    // Verbindungswörter im Namen ("Frankfurt am Main", "Palma de Mallorca") und Artikel davor ("Den Haag", "Las Palmas", "Le Havre")
    function link(k) { return k + 1 < tok.length && !blocked(k + 1) && /^(am|an|der|im|in|de|del|la|les|sur|di|do|da|den|aan|nad|upon|on|of|the|ob|τησ|του)$/.test(b[k]); }
    function article(k) { return k + 1 < tok.length && !blocked(k + 1) && /^(den|het|the|la|las|los|el|le|les|il|l|o|a|os|as)$/.test(b[k]); }
    function span(k) { var end = k; while (end < tok.length && end < k + 6 && (!blocked(end) || link(end))) end++; return end; }
    for (i = 0; i < tok.length - 1; i++) if (preps[b[i]] && (!blocked(i + 1) || article(i + 1))) {
      var from = i + 1, art = blocked(from), end = span(art ? from + 1 : from);
      for (j = end; j > from + (art ? 1 : 0); j--) {
        out.push({ t: tok.slice(from, j).join(" "), prep: 1 });
        if (art) out.push({ t: tok.slice(from + 1, j).join(" "), prep: 1 });
      }
    }
    if (!out.length) {
      for (i = 0; i < tok.length && (blocked(i) || preps[b[i]]); i++);
      var stopAt = i < tok.length ? span(i) : i, more = tok.some(function (_, k) { return k >= stopAt && !blocked(k) && !preps[b[k]]; });
      // In einem ganzen Satz steht ein Ort groß: "Wann hört der Regen auf?" fragt nicht nach einem Ort namens "Hört"
      var small = tok.length > 3 && /\p{Lu}/u.test(text) && tok.slice(i, stopAt).every(function (w) { return !/^\p{Lu}/u.test(w); });
      if (i < stopAt && !more && !small) out.push({ t: tok.slice(i, stopAt).join(" "), prep: 0 });
    }
    return out;
  }

  // ---------- Vorhersage ----------
  // [Zeit, Grad, Wind, Symbol 1 h, mm 1 h, Symbol 6 h, mm 6 h, max 6 h, min 6 h]
  function load(p) {
    var id = p.lat.toFixed(2) + "," + p.lon.toFixed(2), hit = data[id];
    if (hit && Date.now() - hit.at < 18e5) return Promise.resolve(hit.s);
    if (typeof DEMO !== "undefined" && DEMO) return window.livoWeatherTest ? Promise.resolve(window.livoWeatherTest) : Promise.reject(new Error("demo"));
    return sb.auth.getSession().then(function (s) {
      var token = s.data.session && s.data.session.access_token;
      if (!token) throw new Error("weather: nicht angemeldet");
      var ctl = typeof AbortController === "function" ? new AbortController() : null, timer = setTimeout(function () { if (ctl) ctl.abort(); }, 12000);
      return fetch(SUPABASE_URL + "/functions/v1/weather", { method: "POST", signal: ctl ? ctl.signal : undefined,
        headers: { "Content-Type": "application/json", apikey: SUPABASE_KEY, Authorization: "Bearer " + token },
        body: JSON.stringify({ lat: +p.lat.toFixed(2), lon: +p.lon.toFixed(2) }) })
        .then(function (r) { clearTimeout(timer); if (!r.ok) throw new Error("weather " + r.status); return r.json(); });
    }).then(function (j) { data[id] = { at: Date.now(), s: j.s }; return j.s; });
  }
  function localOf(tz) {
    var f = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" });
    return function (ms) { var o = {}; f.formatToParts(new Date(ms)).forEach(function (x) { o[x.type] = x.value; }); return { d: o.year + "-" + o.month + "-" + o.day, h: +o.hour % 24 }; };
  }
  function kindOf(sym) { return /thunder/.test(sym) ? "thunderN" : /sleet/.test(sym) ? "sleetN" : /snow/.test(sym) ? "snowN" : "rainN"; }
  function skyOf(sym) {
    if (/^clearsky/.test(sym)) return 0;
    if (/^fair/.test(sym)) return 2;
    if (/^partlycloudy|showers/.test(sym)) return 3;
    return /^fog/.test(sym) ? 5 : 4;
  }
  function most(list) { var n = {}, best = list[0]; list.forEach(function (x) { n[x] = (n[x] || 0) + 1; if (n[x] > n[best]) best = x; }); return best; }
  // Ein Tag (off = 0 heute am gefragten Ort, 1 morgen …): { lo, hi, sky, wet, kind, h0, wind } oder null (nicht mehr in der Vorhersage)
  function dayOf(series, tz, off) {
    var loc = localOf(tz), now = Date.now(), t0 = loc(now).d, want = toISO(addDays(fromISO(t0), off));
    var day = series.map(function (e) { var l = loc(e[0] * 1000); return { e: e, d: l.d, h: l.h }; }).filter(function (x) { return x.d === want && (off > 0 || x.e[0] * 1000 > now - 36e5); });
    if (!day.length) return null;
    var hours = day.filter(function (x) { return x.e[3]; }), fine = hours.length >= (off ? 10 : 1), part, wets;
    if (fine) {
      part = off ? hours.filter(function (x) { return x.h >= 6; }) : hours;
      if (!part.length) part = hours;
      wets = part.filter(function (x) { return x.e[4] >= 0.2 || /thunder/.test(x.e[3]); });
      if (wets.reduce(function (n, x) { return n + x.e[4]; }, 0) < 0.3 && !wets.some(function (x) { return /thunder/.test(x.e[3]); })) wets = [];
    } else { // weiter weg gibt es nur 6-Stunden-Blöcke, ohne Uhrzeit
      part = day.filter(function (x) { return x.e[5] && (x.h >= 4 || day.length < 3); });
      if (!part.length) part = day.filter(function (x) { return x.e[5]; });
      if (!part.length || (off && day.length < 2)) return null;
      wets = part.filter(function (x) { return x.e[6] >= 0.5 || /thunder/.test(x.e[5]); });
    }
    var sym = function (x) { return fine ? x.e[3] : x.e[5]; }, temps = [];
    part.forEach(function (x) { temps.push(x.e[1]); if (!fine) temps.push(x.e[7], x.e[8]); });
    temps = temps.filter(function (x) { return typeof x === "number"; });
    var light = part.filter(function (x) { return x.h >= 8 && x.h < 19; }), dry = (light.length ? light : part).filter(function (x) { return wets.indexOf(x) < 0; });
    var sky = most((dry.length ? dry : part).map(function (x) { return skyOf(sym(x)); }));
    var night = part.every(function (x) { return !/_day/.test(sym(x)) && (x.h >= 18 || x.h < 6); });
    return { lo: Math.round(Math.min.apply(null, temps)), hi: Math.round(Math.max.apply(null, temps)), sky: night && (sky === 0 || sky === 2) ? 1 : sky,
      wet: wets.length, kind: wets.length ? most(wets.map(function (x) { return kindOf(sym(x)); })) : "", wind: Math.max.apply(null, part.map(function (x) { return x.e[2] || 0; })),
      h0: fine && wets.length && wets[0] !== part[0] && wets.length < part.length * 0.7 ? wets[0].h : -1, few: wets.length <= 2 };
  }
  function deg(n) { return n < 0 ? X.minus + -n : String(n); }
  function temps(lo, hi) {
    if (lo !== hi) return fill(X.range, { a: deg(lo), b: deg(hi) });
    var n = Math.abs(lo), few = n % 10 >= 2 && n % 10 <= 4 && (n < 10 || n > 20); // polnisch: 1 stopień, 2 stopnie, 5 stopni
    return fill((n === 1 && X.one1) || (few && X.few) || X.one, { a: deg(lo) });
  }
  function windText(w) { return w >= 17.2 ? X.storm : w >= 10.8 ? X.windy : ""; }
  function wetText(x) {
    if (!x.wet) return X.dry;
    return x.h0 < 0 ? X[x.kind] : fill(x.few ? X.around : X.from, { t: K.clock((x.h0 < 10 ? "0" : "") + x.h0 + ":00"), r: X[x.kind] });
  }
  function daySentence(p, label, x) {
    return K.cap(p.n + ", " + label + K.colon() + " " + [X.sky[x.sky], temps(x.lo, x.hi), wetText(x), windText(x.wind)].filter(Boolean).join(", ") + ".");
  }
  function nowSentence(p, series) {
    var now = Date.now(), e = series.filter(function (x) { return x[3] && x[0] * 1000 > now - 36e5; })[0];
    if (!e) return null;
    var sky = skyOf(e[3]), wet = e[4] >= 0.1;
    if (/_night/.test(e[3]) && (sky === 0 || sky === 2)) sky = 1;
    return K.cap(p.n + ", " + X.nowW + K.colon() + " " + [X.sky[sky], temps(Math.round(e[1]), Math.round(e[1])), wet ? X[kindOf(e[3])] : "", windText(e[2])].filter(Boolean).join(", ") + ".");
  }
  // Welche Tage? [Abstand in Tagen, …]; null = liegt in der Vergangenheit
  function daysAsked(text, s) {
    var Q = K.qx(), t0 = today(), wd = (t0.getDay() + 6) % 7; // 0 = Montag
    if (Q.weekend.test(s)) return wd === 6 ? [0] : wd === 5 ? [0, 1] : [5 - wd, 6 - wd];
    var d = window.livoDates ? livoDates.date(text) : null;
    if (d) { var n = Math.round((d - t0) / 864e5); return n < 0 ? null : [n]; }
    return Q.nextDays.test(s) || K.ask().week.test(s) ? [0, 1, 2] : [0];
  }
  function label(n) { var S = K.say(); return n === 0 ? S.today : n === 1 ? S.tomorrow : K.dayText(addDays(today(), n), true); }

  function answer(p, text, s, q) {
    return load(p).then(function (series) {
      if (X.now.test(q) && !X.umb.test(q)) { var n = nowSentence(p, series); if (n) return { text: n, src: 1 }; }
      var days = daysAsked(text, s);
      if (!days) return { text: X.far };
      var got = days.map(function (d) { return { n: d, x: dayOf(series, p.tz, d) }; }).filter(function (d) { return d.x; });
      if (!got.length) return { text: X.far };
      var rain = got.some(function (d) { return d.x.wet && d.x.kind !== "snowN"; }), snow = got.some(function (d) { return d.x.kind === "snowN" || d.x.kind === "sleetN"; });
      var lines = got.map(function (d) { return daySentence(p, label(d.n), d.x); });
      if (X.umb.test(q)) lines.unshift(rain || snow ? X.umbYes : X.umbNo);
      else if (X.snow.test(q)) lines.unshift(snow ? X.snowYes : X.snowNo);
      else if (X.rain.test(q)) lines.unshift(rain ? X.rainYes : X.rainNo);
      else if (rain) lines.push(X.tip);
      return { text: lines.join(" "), src: 1 };
    });
  }

  // "Soll man einen Schirm dabeihaben, wenn es regnet?" fragt allgemein, nicht nach der Vorhersage (26.12.2026)
  var IF_RAIN = /(^|\s)(?:(?:wenn?|falls|sobald) (?:es )?(?:mal |stark |viel |draussen )?(?:regnet|schneit|gewittert|sturmt|regen)|(?:when|if|whenever) (?:it )?(?:is |s |it's )?(?:rains|raining|snows|snowing|pouring)|(?:αν|οταν|εαν) (?:βρεχει|χιονιζει)|(?:si|cuando) (?:llueve|nieva)|(?:s'il|quand il|lorsqu'il|si il) (?:pleut|neige)|(?:se|quando) (?:piove|nevica|chove|chover|neva|nevar|esta a chover)|(?:als|wanneer) het (?:regent|sneeuwt)|(?:jesli|jezeli|gdy|kiedy|jak) (?:pada|leje|sniezy)|(?:yagmur|kar) (?:yagarsa|yaginca|yagdiginda|yagarken))(?=\s|$)/;
  function isWeather(q) {
    return X.q.test(q) && !IF_RAIN.test(q) && !(X.not && X.not.test(q)) && !/(^|\s)(dr|doktor|doctor|dottor\S*|docteur|herr|frau|mr|mrs|ms|signor|signora)\s/.test(q); // "… bei Dr. Regen"
  }

  // Ort und Vorhersage für die Fragen in day.js (Tagesüberblick, Termin, Frost, trockene Tage) und travel.js (Sonne)
  window.livoPlaces = {
    asksIn: function (l, s) { return !!T[l] && T[l].q.test(s.replace(/ı/g, "i").replace(/ς/g, "σ")); }, // Wetterfrage in Sprache l? (vor.js)
    use: function () { X = T[LANG]; K = window.livoKit; return X && K ? X : null; }, // zuerst aufrufen
    isWeather: isWeather, isIsle: function (t) { return !!isle(ortKey(t)); }, isleName: function (t) { var i = isle(ortKey(t)); return i ? isleAt(i, "").n : ""; }, home: place, firstOf: firstOf,
    every: function (t) { var key = ortKey(t); return shard(shardOf(key)).then(function (d) { return (named(d, key) || []).map(function (o) { return { cc: o[3], pop: o[4] }; }); }); }, // alle Orte dieses Namens (wo.js)
     phrasesIn: phrasesIn, load: load, dayOf: dayOf, localOf: localOf, fail: fail,
    temps: temps, wetText: wetText, windText: windText, kindOf: kindOf, skyOf: skyOf, most: most, label: label, daysAsked: daysAsked, daySentence: daySentence,
    clear: function () { pending = null; },
    // Ort der Frage (sonst der gemerkte, sonst fragt Livo danach) und damit weiter: fn(Ort) -> Promise auf { text, src }
    // extra = Wörter der Frage, die kein Ort sind; skip(Wort) = true: ist kein Ort ("beim Friseur")
    at: function (text, extra, fn, skip) {
      var list = phrasesIn(text, extra).filter(function (x) { return !(skip && skip(x.t)); });
      return firstOf(list).then(function (f) {
        if (f) return fn(f.p);
        if (list.some(function (x) { return x.prep; })) return { text: X.unknown };
        var p = place();
        if (p) return fn(p);
        pending = { fn: fn, at: Date.now() };
        return { text: X.ask, listen: 1 };
      });
    }
  };

  // ---------- Einstieg ----------
  window.livoWeather = function (text, s) {
    X = T[LANG]; K = window.livoKit;
    if (!X || !K) return null;
    var q = s.replace(/ı/g, "i").replace(/ς/g, "σ"), is = isWeather(q);
    if (is && K.when().q.test(s)) { var own = K.whenHits(s); if (own && own.length) is = false; } // "Wann hole ich den Schirm ab?"
    var set = X.set.exec(q), wait = pending && Date.now() - pending.at < 18e4 ? pending : null, later = null;
    // Themenwechsel (26.12.2026): "Für welchen Ort?" - "Wann ist der nächste Feiertag?" ist eine neue Frage, kein Ort
    if (wait && !set && !is && s.split(" ").length > 2 && window.livoKatalog && livoKatalog.asks && (livoKatalog.asks(text) || livoKatalog.has(text)) && !(phrasesIn(text) || []).some(function (x) { return x.prep; })) wait = null;
    pending = null;
    if (is) {
      var list = phrasesIn(text);
      later = firstOf(list).then(function (f) {
        // Datum ohne den Ortsnamen lesen, damit ein Ort nie als Datum gilt
        if (f) return answer(f.p, text.replace(f.said, " "), s, q);
        if (list.some(function (x) { return x.prep; })) return { text: X.unknown };
        var p = place();
        if (p) return answer(p, text, s, q);
        pending = { text: text, s: s, q: q, at: Date.now() };
        return { text: X.ask, listen: 1 };
      });
    } else if (set || wait) {
      // Antwort auf "Für welchen Ort?" oder "Mein Ort ist Berlin". Der Rest des Originaltexts, mit Akzenten
      var words = String(text).replace(/[’`´]/g, "'").trim().split(/\s+/), n = set ? set[1].split(" ").length : words.length;
      var raw = words.slice(-n).join(" ").replace(/^[^\p{L}]+|[^\p{L}]+$/gu, "");
      if (!set && words.length > 5) return null; // eine andere, längere Frage
      var inner = phrasesIn(raw).filter(function (x) { return x.prep; });
      later = firstOf([{ t: raw }].concat(inner)).then(function (f) {
        if (!f && wait && words.length > 2) return { none: 1 }; // "Erinnere mich an den Müll": kein Ort, also eine andere Frage
        if (!f) { if (wait) pending = { text: wait.text, s: wait.s, q: wait.q, fn: wait.fn, at: Date.now() }; return { text: X.unknown, listen: wait ? 1 : 0 }; }
        remember(f.p);
        var country = ""; try { country = new Intl.DisplayNames([LOCALE || LANG], { type: "region" }).of(f.p.cc); } catch (e) {}
        if (ortKey(country) === ortKey(f.p.n)) country = ""; // "Gemerkt: Malta."
        var ok = fill(X.saved, { p: f.p.n + (country ? ", " + country : "") });
        return wait ? (wait.fn ? wait.fn(f.p) : answer(f.p, wait.text, wait.s, wait.q)).then(function (r) { return { text: ok + " " + r.text, src: r.src }; }) : { text: ok };
      });
      // "Ich bin am Samstag frei?" passt auf "Ich bin …": ohne gefundenen Ort ist es eine andere Frage
      if (set && !wait) return { now: X.wait, later: later.then(function (r) { return r.text === X.unknown ? null : r; }).catch(fail) };
    }
    if (!later) return null;
    var src = X.src + ": MET Norway";
    return { now: X.wait, later: later.catch(fail).then(function (r) { if (r.none) return null; if (r.src) r.src = src; r.text = r.text.replace(/\.\.(\s|$)/g, ".$1"); return r; }) }; // "… from 2 p.m." ohne zweiten Punkt
  };
  function fail() { return { text: X.off }; }
  window.livoWeatherTools = { ortKey: ortKey, shardOf: shardOf, dayOf: dayOf, phrasesIn: function (t) { X = T[LANG]; K = window.livoKit; return phrasesIn(t); } }; // für Tests
})();
