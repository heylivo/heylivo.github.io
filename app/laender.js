// heylivo: Länderwissen für "Frag Livo" (seit 24.12.2026) - auf dem Gerät, ohne KI.
//   "Hauptstadt von Spanien", "Wovon ist Wien die Hauptstadt?", "Womit bezahlt man in der Schweiz?", "Vorwahl Griechenland",
//   "Welches Land hat die Vorwahl +43?", "Wie viele Einwohner hat Italien?", "Wie groß ist Portugal?", "Welche Sprache spricht man in Brasilien?",
//   "Notruf in den USA", "Fährt man in England links?", "Brauche ich in Thailand einen Adapter?", "Ist die Schweiz in der EU?",
//   "Hauptstadt von Bayern", "Wofür steht das Kennzeichen HN?", "Größtes Land in Afrika" und die Nachfrage "Und Italien?" / "Und die Währung?"
// Es muss immer der GANZE Satz passen (Land + Frage + Füllwörter) - bleibt ein Wort übrig, null, und es geht weiter wie bisher.
// Daten: app/laender/<sprache>.json, gebaut aus Wikidata, Weltbank (Einwohner) und Wikipedia (Kennzeichen) mit automation/laender/
// Zeile: [ISO, Name, andere Namen, Dativ mit Artikel, "auf"?, Hauptstadt, Zusatz, Währung, Code, Vorwahl, Einwohner, km², Kontinent, Fahrseite, Stecker, Sprachen, Notruf, EU?]
(function (root) {
  var VERSION = 3;
  var L = {
    de: {
      loc: "de-DE",
      fill: "wie|was|wo|welche|welcher|welches|welchem|welchen|ist|sind|hat|haben|besitzt|der|die|das|den|dem|des|ein|eine|einen|von|vom|fur|in|im|nach|aus|auf|man|es|gibt|lautet|heisst|nummer|mir|sag|sage|nenn|nenne|kannst|du|bitte|eigentlich|denn|mal|dort|da|gerade|aktuell|offizielle|ich|livo|hey|weisst|zu|land|muss|hoch|und|noch|genau|ungefahr|etwa",
      intents: [
        ["cap", /\b(?:hauptstadt|regierungssitz)\b/],
        ["em", /\b(?:notruf|notrufnummer|notfallnummer|notrufnummern)\b|\bnummer (?:der|von der) polizei\b|\bpolizei nummer\b/],
        ["tel", /\b(?:landesvorwahl|landervorwahl|telefonvorwahl|vorwahl)\b/],
        ["eu", /\b(?:mitglied |teil )?(?:in |von )?der (?:eu|europaischen union)\b|\beu (?:land|mitglied|staat)\b|\bgehort zur (?:eu|europaischen union)\b|\bgehort (?=.*zur (?:eu|europaischen union)\b)/],
        ["cur", /\b(?:landeswahrung|wahrung|zahlungsmittel)\b|\b(?:womit|mit was|wie|welches geld|welchem geld|mit welchem geld) (?:be)?zahlt? (?:man|ich)?\b|\b(?:womit|mit was) (?:kann|muss) (?:man|ich)\b(?=.*\b(?:be)?zahlen\b)|\bden euro\b|\bmit euro (?:be)?zahlen\b|\bwelches geld\b/],
        ["pop", /\b(?:einwohnerzahl|bevolkerung|einwohner)\b|\bmenschen (?:leben|wohnen|gibt)\b|\bleben\b(?=.*\bmenschen\b)/],
        ["area", /\bwie gross\b|\b(?:flache|quadratkilometer)\b/],
        ["side", /\b(?:linksverkehr|rechtsverkehr|strassenseite|seite)\b|\b(?:links|rechts)\b/],
        ["plug", /\b(?:steckdosen?|stecker|steckdosenadapter|reiseadapter|reisestecker|adapter)\b/],
        ["lang", /\b(?:amtssprachen?|landessprache|sprachen?)\b/],
        ["cont", /\b(?:kontinent|erdteil)\b|\bwo (?:liegt|liegen|ist|sind|befindet sich)\b|\b(?:liegt|liegen)\b(?=.*\b(?:europa|asien|afrika|ozeanien|sudamerika|nordamerika)\b)/]
      ],
      extra: { cur: "bezahlt|zahlt|bezahlen|zahlen|bezahle|zahle|geld|kann|womit|schon|mit", pop: "viel|viele|leben|wohnen|menschen|anzahl|zahl", area: "gross|quadratkilometer|viele|viel|flache", side: "fahrt|fahren|faehrt|verkehr|auto|strasse|seite|links|rechts|oder|herrscht|autos|welche",
        plug: "brauche|braucht|benotige|passen|passt|deutsche|deutscher|deutschen|reise|strom|typ|urlaub|unsere|steckdosen|stecker|adapter|bei", lang: "spricht|sprechen|gesprochen|wird|werden|redet|leute|viele|viel", cont: "liegt|liegen|befindet|sich|europa|asien|afrika|ozeanien|sudamerika|nordamerika|kontinent|welt|uberhaupt",
        eu: "mitglied|staat|gehort|europaischen|union|zur|eu|teil|schon|noch|nicht", tel: "telefon|international|internationale|anrufen|telefonnummer", em: "polizei|krankenwagen|feuerwehr|rettung|rettungsdienst|notarzt|ruft|rufe|rufen|wahle|wahlt|ambulanz", cap: "stadt" },
      capOf: /^(?:in welchem land liegt|zu welchem land gehort|in welchem land ist|wo liegt|wo ist|wovon ist|von welchem land ist|welches land hat die hauptstadt|welches land hat als hauptstadt|von was ist|in welchem bundesland liegt|welches bundesland hat die hauptstadt) (.+?)(?: die hauptstadt| hauptstadt)?$|^(.+) ist (?:die )?hauptstadt (?:von )?(?:welchem land|wem|was|wo)$/,
      telOf: /^(?=.*\b(?:vorwahl|anruf|angerufen|nummer|land)\b)(?:.* )?(?:\+|00) ?(\d{1,4})(?: .*)?$|^vorwahl (\d{2,4})$/,
      telBad: /\b(mein\w*|erinner\w*|morgen|heute|speicher\w*|notier\w*|uhr)\b/,
      plate: /^(?:(?:wofur|fur was|was|wo|woher|zu welcher stadt|welche stadt|welcher ort|welcher kreis|aus welcher stadt)\b.*)?\b(?:auto|kfz )?(?:kennzeichen|nummernschild)(?: mit)? ([a-zäöü]{1,3})(?: (?:steht|her|gehort|ist|kommt|das|fur|hat|bedeutet|zu|was|welche|stadt))*$|^(?:wofur|fur was) steht ([a-zäöü]{1,3}) (?:auf|beim|am) (?:dem |einem )?(?:auto|kfz )?(?:kennzeichen|nummernschild|auto)$|^was bedeutet ([a-zäöü]{1,3}) (?:auf|beim|am) (?:dem |einem )?(?:auto|kfz )?(?:kennzeichen|nummernschild|auto)$/,
      plateOf: /^(?:welches|was fur ein|wie ist das|wie lautet das)? ?(?:auto|kfz )?(?:kennzeichen|nummernschild) (?:hat|haben|ist|von|fur|aus) (?:autos (?:aus|in) )?(?:der |die |stadt |landkreis )*(.+)$/,
      top: /^(?:was ist |welches ist |welches land ist |wie heisst |nenn mir |welches )?(?:das |dem )?(grosstes?|kleinstes?|am grossten|am kleinsten|bevolkerungsreichste)(?: land| staat)?(?: (?:der|auf der|von der|in|von|im) (?:ganzen )?(welt|erde|europa|asien|afrika|sudamerika|nordamerika|ozeanien|der eu|deutschland))?$|^(?:welches|in welchem) land (?:hat die|hat|leben die) (meisten) (?:einwohner|menschen|leute)(?: (?:der|in|von) (welt|europa|asien|afrika|sudamerika|nordamerika|ozeanien|der eu))?$/,
      count: /^(?:wie viele|wieviele) (lander|staaten|bundeslander|eu lander|mitglieder)(?: (?:gibt es|sind|hat|gehoren))?(?: (?:in|zu|zur|auf|die|der))*(?: (?:der )?(welt|erde|eu|europaischen union|deutschland))?(?: gibt es| mitglied)?$/,
      list: /^(?:welche|alle|nenn mir die|nenne die|was sind die|wie heissen die) (?:16 )?(bundeslander|lander|eu lander|staaten)(?: (?:gibt es|sind|liegen|gehoren|hat|der|in|zur|zu|von))*(?: (?:der )?(deutschland|eu|europaischen union|sudamerika))?(?: gibt es| mitglied)?$/,
      follow: /^(?:und |oder )?(?:wie ist es |wie sieht es |was ist )?(?:mit |bei |fur |von |in |im |vom |auf )?/,
      cont: { europa: "Europa", asien: "Asien", afrika: "Afrika", sudamerika: "Südamerika", nordamerika: "Nordamerika", ozeanien: "Ozeanien" }
    }
  };
  // Andere Sprachen: q = Stichworte je Frage, fill/extra = Füllwörter, flex = [so viele Buchstaben am Ende weg, so viele dürfen folgen] für gebeugte Ländernamen,
  // say = Sätze ({c} Land, {C} am Satzanfang). Daten: app/laender/<sprache>.json aus automation/laender/andere.mjs. Kennzeichen und Bundesländer gibt es nur auf Deutsch.
  var MORE = {
    en: {
      loc: "en-GB", and: " and ", flex: [0, 0], big: ["billion", "billion", "million", "million"],
      fill: "what|which|who|where|how|is|are|s|do|does|did|you|people|they|we|i|the|a|an|of|for|from|in|to|on|at|it|its|there|has|have|got|tell|me|please|can|name|know|by|and|or|country|state|livo|hey|currently|now|today|exactly|about|roughly|official|use|used|call|called|if|be",
      q: {
        cap: "capital(?: city)?|seat of government", em: "emergency (?:number|numbers|call|phone number)|(?:police|ambulance|fire brigade|fire department) number|number (?:for|of) the (?:police|ambulance|fire brigade)|call the (?:police|ambulance)|call an ambulance",
        tel: "(?:dialling|dialing|calling|country|area|phone|telephone|international) (?:phone |calling |dialling |dialing )?code|(?:phone |country )?prefix", eu: "(?:member (?:state )?(?:of|in) |part of |belong to |in )?(?:the )?(?:eu|european union)(?: member| country| state)*",
        cur: "currency|currencies|money|(?:pay with|pay in|pay)(?: euros?)?|euros?", pop: "population|inhabitants|how many people|people live|number of people", area: "how (?:big|large)|size|area|square (?:kilometres|kilometers|miles)", side: "(?:drive|driving|drives|traffic)(?: on)?(?: the)?(?: (?:left|right))?(?: or(?: the)? (?:left|right))?(?: hand)?(?: side)?|side of the road",
        plug: "(?:power |plug |travel |socket )?(?:adapters?|adaptors?|plugs?|sockets?|power outlets?)", lang: "languages?|(?:speak|spoken)", cont: "continent|where(?: exactly)? (?:is|are)|part of (?:europe|asia|africa)|(?:in|located in) (?:europe|asia|africa|south america|north america)"
      },
      extra: { cap: "city", em: "emergency|dial|ring|call|number", tel: "code|dial|telephone|phone|number", eu: "member|still|already|part", cur: "pay|with|kind|accept|euro|take|need|sort", pop: "many|live|lives|living|number", area: "km2|many|big|large|square|size", side: "side|road|left|right|cars|which|hand|street|should",
        plug: "need|type|kind|power|will|my|fit|european|work|types", lang: "speak|spoken|languages|language|many", cont: "located|continent|situated|lie|part|world|map|find" },
      top: { rx: "(?:country|countries|state|nation)", big: "largest|biggest", small: "smallest", most: "most (?:people|populous|populated|inhabitants)|(?:largest|biggest|highest) population" }, world: "world|earth|whole|with|by|area|live",
      count: /^how many countries (?:are there|are there in the world|are in the world|exist|exist in the world|does the world have)$/, euCount: /^how many (?:countries|members|member states) (?:are (?:there )?in the (?:eu|european union)|(?:does|has) the (?:eu|european union)(?: have)?)$/, euList: /^(?:which|what|all|name the|list the|what are the)?(?: 27)? ?(?:countries|eu countries|members|member states)(?: (?:are|belong))?(?: (?:in|to|of) the (?:eu|european union))?$/,
      cont: { europe: "eu", asia: "as", africa: "af", "south america": "sa", "north america": "na", oceania: "oc" },
      inC: { eu: "in Europe", as: "in Asia", af: "in Africa", na: "in North America", sa: "in South America", oc: "in Oceania", K: "in the Caribbean and counts as North America", "": "in the world", EU: "in the EU" },
      say: {
        cap: "The capital of {c} is {x}.", capOf: "{x} is the capital of {c}.", disputed: " The city's status is internationally disputed.", seat: " The government sits in {x}.", seats: { NL: "The Hague", BO: "La Paz", ZA: "Pretoria, Cape Town and Bloemfontein" },
        cur: "The currency of {c} is the {x} ({k}).", eur: "You pay with the euro in {c}.", tel: "The dialling code for {c} is {x} or 00{y}.", telOf: "The code {x} belongs to {l}.", pop: "About {x} people live in {c}.", area: "{C} covers about {x} square kilometres ({y} square miles).",
        lang: "The official language of {c}: {l}.", langs: "The official languages of {c}: {l}.", em: "The emergency number in {c} is {x}.", emOr: " or ", emPR: "In {c} you reach the police on {p} and an ambulance on {a}.", emNo: "I don't know the emergency number in {c} for certain. On a mobile 112 often works. Best ask at your hotel when you arrive.",
        l: "In {c} people drive on the left. As a pedestrian look right first.", r: "In {c} people drive on the right.", ok: "In {c} the usual European plugs with two round pins fit.", nein: "In {c} European plugs with two round pins don't fit, you need a travel adapter.", teils: "In {c} European plugs only fit partly. Take a travel adapter to be safe.",
        cont: "{C} is {x}.", cont2: "{C} is {x} and with a smaller part {y}.", euY: "Yes, {c} is a member of the EU.", euN: "No, {c} is not a member of the EU.",
        big: "The largest country {w} is {c}, with about {x} square kilometres.", small: "The smallest country {w} is {c}, with about {x} square kilometres.", most: "The country with the most people {w} is {c}: about {x}.",
        count: "The United Nations has 193 countries. With the Vatican and Palestine, 195 are often counted.", euCount: "The EU has 27 member countries.", euList: "The EU countries are {l}."
      }
    },
    el: {
      loc: "el-GR", and: " και ", flex: [1, 3, 4], big: ["δισεκατομμύριο", "δισεκατομμύρια", "εκατομμύριο", "εκατομμύρια"],
      fill: "ποια|ποιο|ποιοσ|ποιεσ|ποιουσ|ποιον|τι|που|πωσ|ποσο|ειναι|εχει|εχουν|ο|η|το|οι|τα|του|τησ|των|τον|την|τη|τισ|τουσ|σε|στο|στη|στην|στον|στα|στισ|στουσ|με|για|απο|και|να|μου|πεσ|ενα|μια|χωρα|χωρασ|κρατοσ|livo|λιβο|hey|παρακαλω|σημερα|ακριβωσ|περιπου|λεγεται|ξερεισ|υπαρχει|εκει|επισημη|επισημο|θα",
      q: {
        cap: "πρωτευουσα(?:σ)?", em: "(?:αριθμοσ|αριθμο|τηλεφωνο|νουμερο) (?:εκτακτησ αναγκησ|αναγκησ|αστυνομιασ|ασθενοφορου)|εκτακτη αναγκη|εκτακτησ αναγκησ",
        tel: "(?:τηλεφωνικοσ |διεθνησ )?(?:κωδικοσ|κωδικο)(?: κλησησ| χωρασ| τηλεφωνου)?|προθεμα", eu: "(?:μελοσ |μεσα |ανηκει )*(?:τησ |στην |στη )?(?:εε|ευρωπαικη ενωση|ευρωπαικησ ενωσησ)", cur: "νομισμα|νομισματα|λεφτα|(?:πληρωνω|πληρωνουν|πληρωνουμε|πληρωνεισ)(?: με)?(?: ευρω)?|ευρω",
        pop: "πληθυσμοσ|πληθυσμο|κατοικοι|κατοικουσ|ποσοι (?:ανθρωποι )?(?:μενουν|ζουν)|ποσο κοσμο", area: "ποσο μεγαλ(?:η|ο|οσ|α|εσ)|εκταση|τετραγωνικα χιλιομετρα", side: "οδηγουν(?: (?:αριστερα|δεξια))?(?: η (?:αριστερα|δεξια))?|οδηγω (?:αριστερα|δεξια)|(?:αριστερα|δεξια)",
        plug: "ανταπτορα|ανταπτορασ|πριζα|πριζεσ|φισ|μετασχηματιστη", lang: "γλωσσα|γλωσσεσ|μιλανε|μιλουν|μιλαει", cont: "ηπειρο|ηπειροσ|που (?:ειναι|βρισκεται|βρισκονται|πεφτει)|(?:στην )?(?:ευρωπη|ασια|αφρικη)"
      },
      extra: { cap: "πολη", em: "καλω|παιρνω|αριθμοσ|αριθμο|τηλεφωνο|αστυνομια|ασθενοφορο|καλεσω|παρω", tel: "τηλεφωνο|κωδικοσ|κωδικο|αριθμοσ|καλω|παρω", eu: "μελοσ|μεσα|ακομα|ανηκει", cur: "πληρωνω|πληρωνουν|ευρω|χρησιμοποιουν|χρησιμοποιει|μπορω|πληρωσω|ισχυει", pop: "κατοικουσ|κατοικοι|ποσουσ|ποσοι|ανθρωποι|ζουν|μενουν", area: "μεγαλη|εκταση|τετραγωνικα|χιλιομετρα|ποσα", side: "δρομο|αριστερα|δεξια|οδηγουν|αυτοκινητα|πλευρα|ποια|οδηγω|η",
        plug: "χρειαζομαι|ταξιδι|τυπο|ρευμα|εχουν|χρειαζεται|κανει|δικο", lang: "μιλανε|μιλουν|ποιεσ|γλωσσεσ|γλωσσα", cont: "ανηκει|βρισκεται|ηπειρο|χαρτη|βρισκονται|κοσμο" },
      top: { rx: "χωρα|χωρεσ|κρατοσ", big: "(?:πιο )?μεγαλυτερη|πιο μεγαλη|μεγαλυτερο", small: "μικροτερη|πιο μικρη|μικροτερο", most: "(?:τουσ )?περισσοτερουσ (?:κατοικουσ|ανθρωπουσ)|μεγαλυτερο πληθυσμο|πιο πολλουσ (?:κατοικουσ|ανθρωπουσ)" }, world: "κοσμου|κοσμο|γησ|γη|ολου|σε|εκταση",
      count: /^ποσεσ χωρεσ (?:υπαρχουν|εχει|υπαρχουν στον|εχει ο)(?: στον)?(?: κοσμο| κοσμοσ)?$/, euCount: /^ποσ(?:εσ χωρεσ|α μελη|α κρατη) (?:εχει|ειναι|ανηκουν|υπαρχουν)(?: (?:η|στην|στη))? (?:εε|ευρωπαικη ενωση)$/, euList: /^(?:ποιεσ (?:ειναι )?(?:οι )?)?χωρεσ(?: (?:ειναι|ανηκουν))? (?:τησ |στην |στη )?(?:εε|ευρωπαικησ ενωσησ|ευρωπαικη ενωση)$/,
      cont: { "ευρωπησ": "eu", "ευρωπη": "eu", "ασιασ": "as", "ασια": "as", "αφρικησ": "af", "αφρικη": "af", "νοτιασ αμερικησ": "sa", "νοτια αμερικη": "sa", "βορειασ αμερικησ": "na", "βορεια αμερικη": "na", "ωκεανιασ": "oc", "ωκεανια": "oc" },
      inC: { eu: "στην Ευρώπη", as: "στην Ασία", af: "στην Αφρική", na: "στη Βόρεια Αμερική", sa: "στη Νότια Αμερική", oc: "στην Ωκεανία", K: "στην Καραϊβική και ανήκει στη Βόρεια Αμερική", "": "στον κόσμο", EU: "στην ΕΕ" },
      say: {
        cap: "{C} – πρωτεύουσα: {x}.", capOf: "{x}: είναι πρωτεύουσα στη χώρα {c}.", disputed: " Το καθεστώς της πόλης αμφισβητείται διεθνώς.", seat: " Έδρα της κυβέρνησης: {x}.", seats: { NL: "Χάγη", BO: "Λα Πας", ZA: "Πρετόρια, Κέιπ Τάουν και Μπλουμφοντέιν" },
        cur: "{C} – νόμισμα: {x} ({k}).", eur: "{C}: πληρώνεις με ευρώ.", tel: "{C} – κωδικός κλήσης: {x} ή 00{y}.", telOf: "Κωδικός {x}: {l}.", pop: "{C}: περίπου {x} κάτοικοι.", area: "{C} – έκταση: περίπου {x} τετραγωνικά χιλιόμετρα.",
        lang: "{C} – επίσημη γλώσσα: {l}.", langs: "{C} – επίσημες γλώσσες: {l}.", em: "{C} – αριθμός έκτακτης ανάγκης: {x}.", emOr: " ή ", emPR: "{C} – αστυνομία: {p}, ασθενοφόρο: {a}.", emNo: "{C}: τον αριθμό έκτακτης ανάγκης δεν τον ξέρω με σιγουριά. Από κινητό συχνά δουλεύει το 112. Ρώτα καλύτερα στο ξενοδοχείο μόλις φτάσεις.",
        l: "{C}: οδηγούν αριστερά. Όταν περπατάς, κοίτα πρώτα δεξιά.", r: "{C}: οδηγούν δεξιά.", ok: "{C}: τα δικά μας φις ταιριάζουν, δεν χρειάζεσαι αντάπτορα.", nein: "{C}: τα δικά μας φις δεν ταιριάζουν, χρειάζεσαι αντάπτορα.", teils: "{C}: τα δικά μας φις ταιριάζουν μόνο εν μέρει. Πάρε για σιγουριά έναν αντάπτορα.",
        cont: "{C}: βρίσκεται {x}.", cont2: "{C}: βρίσκεται {x} και με ένα μικρότερο κομμάτι {y}.", euY: "Ναι, είναι μέλος της ΕΕ: {c}.", euN: "Όχι, δεν είναι μέλος της ΕΕ: {c}.",
        big: "Η μεγαλύτερη χώρα {w}: {c}, με περίπου {x} τετραγωνικά χιλιόμετρα.", small: "Η μικρότερη χώρα {w}: {c}, με περίπου {x} τετραγωνικά χιλιόμετρα.", most: "Η χώρα με τους περισσότερους κατοίκους {w}: {c}, περίπου {x}.",
        count: "Τα Ηνωμένα Έθνη έχουν 193 χώρες. Μαζί με το Βατικανό και την Παλαιστίνη συχνά μετράμε 195.", euCount: "Η ΕΕ έχει 27 χώρες.", euList: "Οι χώρες της ΕΕ: {l}."
      }
    },
    es: {
      loc: "es-ES", and: " y ", flex: [0, 0], big: ["mil millones", "mil millones", "millón", "millones"],
      fill: "que|cual|cuales|quien|donde|como|cuanto|cuantos|cuantas|es|son|esta|estan|tiene|tienen|hay|el|la|los|las|lo|un|una|de|del|en|a|al|para|por|con|se|me|dime|puedes|decirme|livo|hey|por favor|favor|ahora|hoy|exactamente|mas o menos|aproximadamente|oficial|pais|estado|llama|sabes|y|o|si|tengo|usan|usa|ser",
      q: {
        cap: "capital(?:es)?", em: "(?:numero|telefono) (?:de |para )?(?:emergencias?|la policia|policia|la ambulancia|ambulancia)|emergencias?|(?:llamo|llamar) a (?:la policia|una ambulancia|la ambulancia)",
        tel: "prefijo(?: telefonico| internacional)?|(?:codigo|indicativo) (?:telefonico|de pais|de llamada|internacional)", eu: "(?:miembro de |parte de |pertenece a |en )?(?:la )?(?:ue|union europea)", cur: "moneda|monedas|dinero|(?:pago|paga|pagan|pagar|se paga)(?: con| en)?(?: euros?)?|euros?",
        pop: "habitantes|poblacion|cuant(?:a|as) (?:gente|personas) (?:vive|viven)|(?:gente|personas) (?:vive|viven)", area: "(?:como de |que tan )?grande|tamano|superficie|extension|kilometros cuadrados", side: "(?:conduce|conducen|conducir|circula|circulan|conduzco)(?: por)?(?: la)?(?: (?:izquierda|derecha))?(?: o(?: por)?(?: la)? (?:izquierda|derecha))?|lado de la carretera",
        plug: "adaptador(?:es)?|enchufes?|toma de corriente", lang: "idiomas?|lenguas?|(?:habla|hablan)", cont: "continente|donde (?:esta|estan|queda|quedan|se encuentra)|(?:en )?(?:europa|asia|africa|america del sur|america del norte)"
      },
      extra: { cap: "ciudad", em: "numero|llamo|llamar|telefono|emergencia", tel: "telefono|llamar|numero|telefonico|codigo|marcar", eu: "miembro|sigue|ya|parte|pertenece", cur: "pagar|paga|pagan|pago|euro|aceptan|utilizan", pop: "cuantos|cuanta|viven|vive|numero|personas", area: "km2|cuantos|kilometros|cuadrados|mide", side: "lado|carretera|izquierda|derecha|coches|calle",
        plug: "necesito|tipo|corriente|mi|sirve|sirven|hace|falta|llevar|europeo", lang: "habla|hablan|idiomas|idioma", cont: "encuentra|continente|situado|queda|mundo|mapa" },
      top: { rx: "pais|paises|estado", big: "mas grande|mayor", small: "mas pequeno|menor", most: "(?:con )?(?:mas (?:habitantes|poblacion|gente)|mas poblado)" }, world: "mundo|tierra|todo|superficie|con",
      count: /^cuantos paises (?:hay|existen|tiene)(?: (?:en )?el mundo)?$/, euCount: /^cuantos (?:paises|miembros|estados miembros) (?:tiene|hay en|estan en|forman|pertenecen a) la (?:ue|union europea)$/, euList: /^(?:que |cuales son los |los )?paises (?:miembros )?(?:de la|(?:estan |hay )?en la|pertenecen a la|forman la) (?:ue|union europea)$/,
      cont: { europa: "eu", asia: "as", africa: "af", "america del sur": "sa", sudamerica: "sa", "america del norte": "na", norteamerica: "na", oceania: "oc" },
      inC: { eu: "de Europa", as: "de Asia", af: "de África", na: "de América del Norte", sa: "de América del Sur", oc: "de Oceanía", K: "en el Caribe y se cuenta como América del Norte", "": "del mundo", EU: "de la UE" },
      say: {
        cap: "{C}: la capital es {x}.", capOf: "{x} es la capital de este país: {c}.", disputed: " El estatus de la ciudad está en disputa internacional.", seat: " El gobierno tiene su sede en {x}.", seats: { NL: "La Haya", BO: "La Paz", ZA: "Pretoria, Ciudad del Cabo y Bloemfontein" },
        cur: "{C}: la moneda es {x} ({k}).", eur: "{C}: se paga con el euro.", tel: "{C}: el prefijo es {x} o 00{y}.", telOf: "El prefijo {x} es de {l}.", pop: "{C} – habitantes: unos {x}.", area: "{C}: unos {x} kilómetros cuadrados de superficie.",
        lang: "{C}: el idioma oficial es {l}.", langs: "{C}: los idiomas oficiales son {l}.", em: "{C}: el número de emergencias es {x}.", emOr: " o ", emPR: "{C}: la policía es el {p} y la ambulancia el {a}.", emNo: "{C}: no sé con seguridad el número de emergencias. Desde el móvil suele funcionar el 112. Pregunta mejor en el hotel al llegar.",
        l: "{C}: se conduce por la izquierda. A pie, mira primero a la derecha.", r: "{C}: se conduce por la derecha.", ok: "{C}: los enchufes europeos de dos clavijas redondas sirven, no necesitas adaptador.", nein: "{C}: los enchufes europeos de dos clavijas redondas no sirven, necesitas un adaptador.", teils: "{C}: los enchufes europeos solo sirven en parte. Llévate un adaptador por si acaso.",
        cont: "{C}: país {x}.", cont2: "{C}: país {x} y, con una parte más pequeña, {y}.", euY: "Sí, es miembro de la UE: {c}.", euN: "No, no es miembro de la UE: {c}.",
        big: "El país más grande {w}: {c}, con unos {x} kilómetros cuadrados.", small: "El país más pequeño {w}: {c}, con unos {x} kilómetros cuadrados.", most: "El país con más habitantes {w}: {c}, unos {x}.",
        count: "Naciones Unidas tiene 193 países. Con el Vaticano y Palestina se suelen contar 195.", euCount: "La UE tiene 27 países.", euList: "Los países de la UE son {l}."
      }
    },
    fr: {
      loc: "fr-FR", and: " et ", flex: [0, 0], big: ["milliard", "milliards", "million", "millions"],
      fill: "que|qu|quel|quelle|quels|quelles|qui|ou|comment|combien|est|ce|sont|c|s|se|a|t|il|elle|on|y|ont|le|la|les|l|un|une|des|du|de|d|en|au|aux|pour|par|avec|moi|dis|peux|tu|vous|pouvez|dire|livo|hey|plait|te|stp|svp|maintenant|aujourd|hui|exactement|environ|officielle|officiel|pays|etat|appelle|sais|et|ou|si|j|ai|je|trouve|utilise|dans|sur",
      q: {
        cap: "capitales?", em: "(?:numero|telephone) (?:d |de |de la )?(?:urgences?|police|l ambulance|ambulance|secours)|urgences?|appel(?:er|le|le t on)? (?:la police|une ambulance|l ambulance|les secours)",
        tel: "indicatif(?: telephonique| international)?|prefixe(?: telephonique| international)?|code (?:telephonique|pays)", eu: "(?:membre de |partie de |dans )?(?:l )?(?:ue|union europeenne)", cur: "monnaie|devise|quel argent|(?:paie|paye|payer|paient|payent)(?: t on)?(?: avec| en)?(?: des| l)?(?: euros?)?|euros?",
        pop: "habitants|population|combien de (?:gens|personnes) (?:vivent|habitent)|(?:gens|personnes) (?:vivent|habitent)", area: "grand|grande|taille|superficie|surface|etendue|kilometres carres", side: "(?:conduit|conduire|roule|rouler|conduis)(?: t on| on)?(?: a)?(?: (?:gauche|droite))?(?: ou(?: a)? (?:gauche|droite))?",
        plug: "adaptateurs?|prises?(?: electriques?)?|prises? de courant", lang: "langues?|(?:parle|parlent)", cont: "continent|ou (?:se trouve(?:nt)?|se situe|est|sont)(?: t)?(?: il| elle)?|(?:en )?(?:europe|asie|afrique|amerique du sud|amerique du nord)"
      },
      extra: { cap: "ville", em: "numero|appelle|appeler|telephone|urgence|composer|j", tel: "telephone|appeler|numero|telephonique|code|composer", eu: "membre|toujours|encore|deja|partie|fait|appartient", cur: "payer|paie|paye|euro|accepte|besoin|utilisent", pop: "vivent|habitent|nombre|gens|personnes|compte", area: "km2|kilometres|carres|mesure|fait", side: "cote|route|gauche|droite|voitures|quel",
        plug: "besoin|faut|me|type|courant|mon|fonctionne|vont|va|europeennes|francaises|emporter|types", lang: "parle|parlent|langues|langue", cont: "trouve|continent|situe|situee|monde|carte" },
      top: { rx: "pays|etat|etats", big: "plus grand|plus vaste", small: "plus petit", most: "(?:le )?plus (?:d )?(?:habitants|peuple|de population|de gens)" }, world: "monde|terre|tout|superficie|avec|compte",
      count: /^combien (?:de |y a t il de |existe t il de )pays (?:y a t il|existe t il|il y a|existent)?(?: ?(?:dans le|au) monde)?$/, euCount: /^combien (?:de |y a t il de )(?:pays|membres|etats membres) (?:y a t il dans|il y a dans|compte|dans|a|sont dans|font partie de) l (?:ue|union europeenne)$/, euList: /^(?:quels sont les |quels |les )?pays (?:membres )?(?:de l|(?:sont )?dans l|font partie de l) (?:ue|union europeenne)$/,
      cont: { europe: "eu", asie: "as", afrique: "af", "amerique du sud": "sa", "amerique du nord": "na", oceanie: "oc" },
      inC: { eu: "d’Europe", as: "d’Asie", af: "d’Afrique", na: "d’Amérique du Nord", sa: "d’Amérique du Sud", oc: "d’Océanie", K: "des Caraïbes, compté avec l’Amérique du Nord", "": "du monde", EU: "de l’UE" },
      say: {
        cap: "{C} : la capitale est {x}.", capOf: "{x} est la capitale de ce pays : {c}.", disputed: " Le statut de la ville est contesté au niveau international.", seat: " Le gouvernement siège à {x}.", seats: { NL: "La Haye", BO: "La Paz", ZA: "Pretoria, Le Cap et Bloemfontein" },
        cur: "{C} : la monnaie est {x} ({k}).", eur: "{C} : on paie en euros.", tel: "{C} : l’indicatif est {x} ou 00{y}.", telOf: "L’indicatif {x} correspond à ce pays : {l}.", pop: "{C} – habitants : environ {x}.", area: "{C} : environ {x} kilomètres carrés de superficie.",
        lang: "{C} : la langue officielle est {l}.", langs: "{C} : les langues officielles sont {l}.", em: "{C} : le numéro d’urgence est le {x}.", emOr: " ou le ", emPR: "{C} : la police est au {p} et l’ambulance au {a}.", emNo: "{C} : je ne connais pas le numéro d’urgence avec certitude. Avec un portable, le 112 marche souvent. Demandez à l’hôtel dès votre arrivée.",
        l: "{C} : on roule à gauche. À pied, regardez d’abord à droite.", r: "{C} : on roule à droite.", ok: "{C} : les fiches européennes à deux broches rondes conviennent, pas besoin d’adaptateur.", nein: "{C} : les fiches européennes à deux broches rondes ne conviennent pas, il vous faut un adaptateur.", teils: "{C} : les fiches européennes ne conviennent qu’en partie. Emportez un adaptateur par précaution.",
        cont: "{C} : un pays {x}.", cont2: "{C} : un pays {x} et, pour une plus petite partie, {y}.", euY: "Oui, ce pays est membre de l’UE : {c}.", euN: "Non, ce pays n’est pas membre de l’UE : {c}.",
        big: "Le plus grand pays {w} : {c}, avec environ {x} kilomètres carrés.", small: "Le plus petit pays {w} : {c}, avec environ {x} kilomètres carrés.", most: "Le pays le plus peuplé {w} : {c}, environ {x}.",
        count: "Les Nations unies comptent 193 pays. Avec le Vatican et la Palestine, on arrive en général à 195.", euCount: "L’UE compte 27 pays.", euList: "Les pays de l’UE sont {l}."
      }
    },
    it: {
      loc: "it-IT", and: " e ", flex: [0, 0], big: ["miliardo", "miliardi", "milione", "milioni"],
      fill: "che|chi|qual|quale|quali|cosa|come|quanto|quanta|quanti|quante|quant|e|sono|c|ci|si|ha|hanno|il|lo|la|le|gli|i|l|un|uno|una|dei|delle|degli|del|dello|della|dell|di|d|in|nel|nella|nei|negli|nelle|a|al|alla|per|da|con|mi|dimmi|puoi|dire|livo|hey|favore|adesso|oggi|esattamente|circa|ufficiale|paese|stato|chiama|sai|ed|o|se|ho|io|trova|usa|su|dove|dov|si trova",
      q: {
        cap: "capital[ei]", em: "(?:numero|telefono) (?:di |d |dell |della |per l )?(?:emergenza|emergenze|polizia|ambulanza|soccorso)|emergenz[ae]|chiam(?:are|o) (?:la polizia|un ambulanza|l ambulanza|i soccorsi)",
        tel: "prefisso(?: telefonico| internazionale)?|codice (?:telefonico|paese)", eu: "(?:membro (?:dell|di) |parte dell |nell )?(?:l )?(?:ue|unione europea)", cur: "moneta|valuta|soldi|(?:si paga|pago|pagare|pagano)(?: con| in)?(?: gli| l)?(?: euro)?|euro",
        pop: "abitanti|popolazione|quanta gente (?:vive|abita)|quante persone (?:vivono|abitano)|(?:vivono|abitano)", area: "grande|grandezza|superficie|estensione|chilometri quadrati", side: "(?:si guida|guidare|guido|guidano|si va)(?: a| sulla)?(?: (?:sinistra|destra))?(?: o(?: a)? (?:sinistra|destra))?",
        plug: "adattator[ei]|pres[ae](?: elettric(?:a|he))?|spin[ae]", lang: "lingu[ae]|(?:si parla|parlano|si parlano)", cont: "continente|dove (?:si )?(?:trova|trovano|sta|sono)|dov e|(?:si (?:trova|trovano)|e|sono)(?= *$)|(?:in )?(?:europa|asia|africa|sud america|america del sud|nord america|america del nord)"
      },
      extra: { cap: "citta", em: "numero|chiama|chiamare|telefono|emergenza|comporre|devo", tel: "telefono|chiamare|numero|telefonico|codice|comporre", eu: "membro|sempre|ancora|gia|parte|fa|appartiene", cur: "pagare|paga|euro|accettano|bisogno|usano", pop: "vivono|abitano|numero|gente|persone|conta", area: "km2|chilometri|quadrati|misura|fa", side: "lato|strada|sinistra|destra|auto|quale",
        plug: "bisogno|serve|devo|mi|tipo|corrente|mia|mie|funzionano|vanno|va|europee|italiane|portare|tipi|un", lang: "parla|parlano|lingue|lingua", cont: "trova|continente|situato|situata|mondo|mappa" },
      top: { rx: "paese|stato", big: "piu grande|piu esteso", small: "piu piccolo", most: "(?:piu )(?:abitanti|popoloso|popolato|popolazione|gente)" }, world: "mondo|terra|tutto|superficie|con|conta",
      count: /^quanti (?:paesi|stati) (?:ci sono|esistono|ha|conta)?(?: ?(?:nel|al|il) mondo)?$/, euCount: /^quanti (?:paesi|stati|membri|stati membri) (?:ci sono nell |ha l |conta l |fanno parte dell |sono nell |nell )(?:ue|unione europea)$/, euList: /^(?:quali sono i |quali |i )?(?:paesi|stati) (?:membri )?(?:dell |(?:sono |ci sono )?nell |fanno parte dell )(?:ue|unione europea)$/,
      cont: { europa: "eu", asia: "as", africa: "af", "sud america": "sa", "america del sud": "sa", "nord america": "na", "america del nord": "na", oceania: "oc" },
      inC: { eu: "d’Europa", as: "dell’Asia", af: "dell’Africa", na: "del Nord America", sa: "del Sud America", oc: "dell’Oceania", K: "dei Caraibi, contato con il Nord America", "": "del mondo", EU: "dell’UE" },
      say: {
        cap: "{C}: la capitale è {x}.", capOf: "{x} è la capitale di questo paese: {c}.", disputed: " Lo status della città è contestato a livello internazionale.", seat: " Il governo ha sede a {x}.", seats: { NL: "L’Aia", BO: "La Paz", ZA: "Pretoria, Città del Capo e Bloemfontein" },
        cur: "{C}: la moneta è {x} ({k}).", eur: "{C}: si paga in euro.", tel: "{C}: il prefisso è {x} o 00{y}.", telOf: "Il prefisso {x} è di questo paese: {l}.", pop: "{C} – abitanti: circa {x}.", area: "{C}: circa {x} chilometri quadrati di superficie.",
        lang: "{C}: la lingua ufficiale è {l}.", langs: "{C}: le lingue ufficiali sono {l}.", em: "{C}: il numero di emergenza è {x}.", emOr: " o ", emPR: "{C}: la polizia è al {p} e l’ambulanza al {a}.", emNo: "{C}: non conosco con certezza il numero di emergenza. Dal cellulare il 112 spesso funziona. Chiedi in hotel appena arrivi.",
        l: "{C}: si guida a sinistra. A piedi guarda prima a destra.", r: "{C}: si guida a destra.", ok: "{C}: le spine europee con due poli rotondi vanno bene, non serve un adattatore.", nein: "{C}: le spine europee con due poli rotondi non vanno bene, ti serve un adattatore.", teils: "{C}: le spine europee vanno bene solo in parte. Porta un adattatore per sicurezza.",
        cont: "{C}: un paese {x}.", cont2: "{C}: un paese {x} e, in piccola parte, {y}.", euY: "Sì, questo paese fa parte dell’UE: {c}.", euN: "No, questo paese non fa parte dell’UE: {c}.",
        big: "Il paese più grande {w}: {c}, con circa {x} chilometri quadrati.", small: "Il paese più piccolo {w}: {c}, con circa {x} chilometri quadrati.", most: "Il paese più popoloso {w}: {c}, circa {x}.",
        count: "Le Nazioni Unite contano 193 paesi. Con il Vaticano e la Palestina di solito si arriva a 195.", euCount: "L’UE conta 27 paesi.", euList: "I paesi dell’UE sono {l}."
      }
    },
    nl: {
      loc: "nl-NL", and: " en ", flex: [0, 0], big: ["miljard", "miljard", "miljoen", "miljoen"],
      fill: "wat|welk|welke|wie|waar|hoe|hoeveel|is|zijn|heeft|hebben|heb|heet|de|het|een|van|voor|uit|in|naar|op|er|je|ik|men|mensen|zeg|me|mij|kun|kan|weet|livo|hey|hoi|alsjeblieft|nu|vandaag|eigenlijk|precies|ongeveer|officiele|land|staat|daar|en|of|ze|dan|gebruiken|gebruikt|welk land",
      q: {
        cap: "hoofdstad|hoofdsteden", em: "(?:nood|alarm)nummer|nummer (?:van |voor )(?:de )?(?:politie|ambulance|brandweer)|(?:politie|ambulance) bellen|bel ik (?:de )?(?:politie|ambulance)",
        tel: "landnummer|landcode|netnummer|kengetal|(?:telefoon|internationale )?code", eu: "(?:lid van |onderdeel van |lidstaat van |hoort (?:bij|tot) |zit(?:ten)? (?:in )?)?(?:de )?(?:eu|europese unie)", cur: "munt|munteenheid|valuta|geld|(?:betaal|betaalt|betalen|betaal je)(?: met| in)?(?: euros?| de euro)?|euro",
        pop: "inwoners|bevolking|(?:mensen )?(?:wonen|leven|woont)", area: "groot|grootte|oppervlakte|vierkante kilometers?", side: "(?:rijd|rijdt|rijden|gereden)(?: (?:links|rechts))?(?: of (?:links|rechts))?|(?:links|rechts)(?: of (?:links|rechts))?(?: (?:rijd|rijdt|rijden|gereden))?",
        plug: "(?:reis|wereld)?(?:adapter|stekker)s?|stopcontact(?:en)?|verloopstekker", lang: "ta(?:al|len)|(?:spreekt|spreken|gesproken)", cont: "continent|werelddeel|waar (?:ligt|liggen|is)|ligt(?= *$)|(?:in )?(?:europa|azie|afrika|zuid amerika|noord amerika)"
      },
      extra: { cap: "stad", em: "nummer|bel|bellen|telefoon|nood|moet", tel: "telefoon|bellen|nummer|bel|telefoonnummer|code", eu: "lid|nog|al|steeds|deel|hoort|zit|zitten", cur: "betalen|betaal|betaalt|euro|met|accepteren|waarmee|kun|soort", pop: "wonen|leven|woont|aantal|mensen", area: "km2|vierkante|kilometer|qua|oppervlakte", side: "kant|weg|links|rechts|auto|autos|welke|aan|straat|rijden|je",
        plug: "nodig|moet|mijn|soort|stroom|passen|past|werkt|werken|europese|nederlandse|meenemen|type", lang: "spreken|spreekt|talen|taal|gesproken", cont: "ligt|continent|werelddeel|wereld|kaart" },
      top: { rx: "land|staat", big: "grootste", small: "kleinste", most: "meeste (?:inwoners|mensen)|grootste bevolking" }, world: "wereld|aarde|hele|qua|oppervlakte|met|ter",
      count: /^hoeveel landen (?:zijn er|bestaan er|zijn er op de wereld|zijn er in de wereld|heeft de wereld|telt de wereld)(?: op de wereld| ter wereld)?$/, euCount: /^hoeveel (?:landen|leden|lidstaten) (?:heeft de |telt de |zitten er in de |zitten in de |zijn er in de |horen bij de )(?:eu|europese unie)$/, euList: /^(?:welke |wat zijn de |alle )?(?:landen|lidstaten|eu landen)(?: (?:zitten|zijn|horen|liggen))?(?: er)? ?(?:(?:in|van|bij) de (?:eu|europese unie))?$/,
      cont: { europa: "eu", azie: "as", afrika: "af", "zuid amerika": "sa", "noord amerika": "na", oceanie: "oc" },
      inC: { eu: "in Europa", as: "in Azië", af: "in Afrika", na: "in Noord-Amerika", sa: "in Zuid-Amerika", oc: "in Oceanië", K: "in het Caribisch gebied, geteld bij Noord-Amerika", "": "ter wereld", EU: "in de EU" },
      say: {
        cap: "{C}: de hoofdstad is {x}.", capOf: "{x} is de hoofdstad van dit land: {c}.", disputed: " De status van de stad is internationaal omstreden.", seat: " De regering zit in {x}.", seats: { NL: "Den Haag", BO: "La Paz", ZA: "Pretoria, Kaapstad en Bloemfontein" },
        cur: "{C}: de munt is {x} ({k}).", eur: "{C}: je betaalt met de euro.", tel: "{C}: het landnummer is {x} of 00{y}.", telOf: "Het landnummer {x} hoort bij: {l}.", pop: "{C} – inwoners: ongeveer {x}.", area: "{C}: ongeveer {x} vierkante kilometer groot.",
        lang: "{C}: de officiële taal is {l}.", langs: "{C}: de officiële talen zijn {l}.", em: "{C}: het alarmnummer is {x}.", emOr: " of ", emPR: "{C}: de politie bereik je op {p} en de ambulance op {a}.", emNo: "{C}: het alarmnummer weet ik niet zeker. Mobiel werkt 112 vaak. Vraag het bij aankomst in je hotel.",
        l: "{C}: ze rijden links. Kijk te voet eerst naar rechts.", r: "{C}: ze rijden rechts.", ok: "{C}: Europese stekkers met twee ronde pinnen passen, je hebt geen adapter nodig.", nein: "{C}: Europese stekkers met twee ronde pinnen passen niet, je hebt een adapter nodig.", teils: "{C}: Europese stekkers passen maar deels. Neem voor de zekerheid een adapter mee.",
        cont: "{C}: een land {x}.", cont2: "{C}: een land {x} en voor een klein deel {y}.", euY: "Ja, dit land hoort bij de EU: {c}.", euN: "Nee, dit land hoort niet bij de EU: {c}.",
        big: "Het grootste land {w}: {c}, met ongeveer {x} vierkante kilometer.", small: "Het kleinste land {w}: {c}, met ongeveer {x} vierkante kilometer.", most: "Het land met de meeste inwoners {w}: {c}, ongeveer {x}.",
        count: "De Verenigde Naties tellen 193 landen. Met Vaticaanstad en Palestina kom je meestal op 195.", euCount: "De EU telt 27 landen.", euList: "De EU-landen zijn {l}."
      }
    },
    pl: {
      loc: "pl-PL", and: " i ", and2: "a", flex: [1, 4, 5], big: ["miliard", "mld", "milion", "mln"],
      fill: "co|ilu|jaki|jaka|jakie|jakim|ktory|ktora|ktore|ktorego|ktorym|kto|gdzie|jak|ile|czy|jest|sa|to|ma|maja|sie|nazywa|w|we|z|ze|do|od|na|o|dla|ja|mi|mnie|powiedz|podaj|livo|hej|czesc|prosze|teraz|dzis|wlasciwie|dokladnie|okolo|oficjalny|oficjalna|oficjalne|kraj|kraju|kraje|panstwo|panstwa|tam|i|a|oni|ludzie|sluzy|tym|jakiego|jakiej|jezeli|zna|wiesz",
      q: {
        cap: "stolic(?:a|y|e|ą|i)", em: "(?:numer|numeru|telefon)(?: na| do| pod)? ?(?:alarmowy|alarmowe|policje|policji|pogotowie|pogotowia|ratunkowy|strazy pozarnej|straz pozarna)|(?:wezwac|zadzwonic (?:na|po)|dzwonic na|dzwoni sie na) (?:policje|pogotowie|karetke)",
        tel: "(?:numer )?(?:kierunkowy|kierunkowego|prefiks)(?: numer)?(?: telefoniczny)?", eu: "(?:nalezy |naleza |jest |czlonkiem |czescia )*(?:do |w )?(?:ue|unii europejskiej|unia europejska|unii)", cur: "walut(?:a|y|e)|pieniadz(?:e|em)?|(?:placi|place|placa|zaplacic|placic|zaplace)(?: sie)?(?: w)?(?: euro)?|euro",
        pop: "mieszkancow|mieszkancy|ludnosc|ludnosci|populacja|(?:ludzi |osob )?(?:mieszka|zyje)", area: "duz(?:y|a|e)|wielk(?:i|a|ie)|powierzchnia|powierzchnie|kilometrow kwadratowych", side: "(?:jezdzi|jezdza|prowadzi)(?: sie)?(?: (?:po |z )?(?:lewej|prawej))?(?: (?:czy|albo) (?:po )?(?:lewej|prawej))?|ruch (?:lewostronny|prawostronny)|lewostronny|(?:lewej|prawej)(?: (?:czy|albo) (?:lewej|prawej))?(?: (?:jezdzi|jezdza))?",
        plug: "adapter(?:a|y)?|przejsciowk(?:a|i|e)|gniazd(?:ka|ko|ek|kach)|wtyczk(?:a|i|e)", lang: "jezyk(?:i|iem|a|u|ow)?|(?:mowi|mowia)(?: sie)?|po jakiemu", cont: "kontynen(?:t|cie|tu)|czesci swiata|gdzie (?:lezy|leza|jest|sa|znajduje sie)|lezy(?= *$)|(?:w )?(?:europie|azji|afryce|ameryce poludniowej|ameryce polnocnej)"
      },
      extra: { cap: "miasto|jest|nazwa", em: "numer|telefon|zadzwonic|dzwonic|pod|alarmowy|policja", tel: "telefon|telefonu|zadzwonic|dzwonic|numer|kod|kraju|telefoniczny", eu: "nalezy|naleza|jeszcze|juz|nadal|czlonek|kraj", cur: "placi|zaplacic|placic|euro|mozna|obowiazuje|uzywa|moge|czym|potrzebuje|uzywana|jaka", pop: "mieszka|zyje|liczba|ludzi|osob|liczy|wynosi", area: "km2|kwadratowych|kilometrow|powierzchni|powierzchnia|zajmuje|jaka|wynosi", side: "strona|strone|stronie|ulicy|drogi|jezdni|lewej|prawej|lewa|prawa|po|ktorej|autem|samochodem|obowiazuje|ruch|samochody",
        plug: "potrzebuje|potrzebny|potrzebna|potrzebne|musze|moj|moja|prad|pradu|pasuje|pasuja|dzialaja|polska|polskie|europejskie|wziac|zabrac|typ|rodzaj", lang: "mowi|mowia|jezyk|jezyki|urzedowy|urzedowe|jezykiem|jezykami|uzywa", cont: "lezy|kontynent|kontynencie|czesc|swiata|mapie|znajduje" },
      top: { rx: "kraj(?:u|em)?|panstwo", big: "najwieksz(?:y|e|a|ym)", small: "najmniejsz(?:y|e|a|ym)", most: "najwiecej (?:mieszkancow|ludzi)|najwieksz(?:a|ą) (?:liczbe |liczba )?(?:ludnosc|ludnosci|populacja|mieszkancow)|najludniejsz(?:y|e|ym)" }, world: "swiecie|swiata|ziemi|calym|powierzchni|pod|wzgledem|powierzchnia|mieszka",
      count: /^ile (?:jest )?(?:krajow|panstw)(?: jest| istnieje)?(?: na (?:calym )?(?:swiecie|ziemi))?$/, euCount: /^ile (?:krajow|panstw|czlonkow) (?:ma |liczy |jest w |nalezy do |jest )?(?:ue|unii europejskiej|unia europejska|unii|unia)$|^ile (?:krajow|panstw) (?:jest )?(?:w|do) (?:ue|unii|unii europejskiej)(?: nalezy)?$|^ile (?:ue|unia|unia europejska) ma (?:krajow|panstw)$/, euList: /^(?:jakie |ktore |wszystkie )?(?:kraje|panstwa)(?: (?:sa|naleza|czlonkowskie))? ?(?:(?:w|do) )?(?:ue|unii europejskiej|unii)$/,
      cont: { europie: "eu", europy: "eu", azji: "as", afryki: "af", afryce: "af", "ameryki poludniowej": "sa", "ameryce poludniowej": "sa", "ameryki polnocnej": "na", "ameryce polnocnej": "na", oceanii: "oc" },
      inC: { eu: "w Europie", as: "w Azji", af: "w Afryce", na: "w Ameryce Północnej", sa: "w Ameryce Południowej", oc: "w Oceanii", K: "na Karaibach, zaliczany do Ameryki Północnej", "": "na świecie", EU: "w UE" },
      say: {
        cap: "{C}: stolica to {x}.", capOf: "{x} to stolica tego kraju: {c}.", disputed: " Status tego miasta jest sporny na arenie międzynarodowej.", seat: " Siedziba rządu to {x}.", seats: { NL: "Haga", BO: "La Paz", ZA: "Pretoria, Kapsztad i Bloemfontein" },
        cur: "{C}: waluta to {x} ({k}).", eur: "{C}: płaci się w euro.", tel: "{C}: numer kierunkowy to {x} albo 00{y}.", telOf: "Numer kierunkowy {x} ma: {l}.", pop: "{C} – liczba mieszkańców: około {x}.", area: "{C}: powierzchnia to około {x} km².",
        lang: "{C}: język urzędowy to {l}.", langs: "{C}: języki urzędowe to {l}.", em: "{C}: numer alarmowy to {x}.", emOr: " lub ", emPR: "{C}: policja ma numer {p}, a pogotowie {a}.", emNo: "{C}: nie znam na pewno numeru alarmowego. Z komórki często działa 112. Zapytaj po przyjeździe w hotelu.",
        l: "{C}: jeździ się po lewej stronie. Jako pieszy najpierw spójrz w prawo.", r: "{C}: jeździ się po prawej stronie.", ok: "{C}: europejskie wtyczki z dwoma okrągłymi bolcami pasują, nie potrzebujesz adaptera.", nein: "{C}: europejskie wtyczki z dwoma okrągłymi bolcami nie pasują, potrzebujesz adaptera.", teils: "{C}: europejskie wtyczki pasują tylko częściowo. Na wszelki wypadek weź adapter.",
        cont: "{C}: kraj {x}.", cont2: "{C}: kraj {x}, a w małej części {y}.", euY: "Tak, ten kraj należy do UE: {c}.", euN: "Nie, ten kraj nie należy do UE: {c}.",
        big: "Największy kraj {w}: {c}, około {x} km².", small: "Najmniejszy kraj {w}: {c}, około {x} km².", most: "Najludniejszy kraj {w}: {c}, około {x}.",
        count: "Organizacja Narodów Zjednoczonych liczy 193 kraje. Z Watykanem i Palestyną podaje się zwykle 195.", euCount: "UE liczy 27 krajów.", euList: "Kraje UE to {l}."
      }
    },
    pt: {
      loc: "pt-PT", and: " e ", flex: [0, 0], big: ["mil milhões", "mil milhões", "milhão", "milhões"],
      fill: "que|qual|quais|quem|onde|como|quanto|quantos|quantas|e|sao|esta|estao|tem|ha|o|a|os|as|um|uma|de|do|da|dos|das|em|no|na|nos|nas|ao|para|por|pelo|pela|com|se|me|diga|diz|pode|dizer|livo|hey|por favor|favor|agora|hoje|exatamente|mais ou menos|aproximadamente|cerca|oficial|pais|estado|chama|sabe|ou|tenho|usam|usa|ser|fica",
      q: {
        cap: "capital|capitais", em: "(?:numero|telefone) (?:de |da |para )?(?:emergencias?|a policia|policia|a ambulancia|ambulancia)|emergencias?|(?:ligo|ligar) para (?:a policia|uma ambulancia|a ambulancia)",
        tel: "indicativo(?: telefonico| internacional)?|(?:codigo|prefixo|ddi) ?(?:telefonico|do pais|de pais|internacional)?", eu: "(?:membro da |parte da |pertence a |na )?(?:ue|uniao europeia)", cur: "moeda|moedas|dinheiro|(?:paga se|se paga|pago|paga|pagam|pagar)(?: com| em)?(?: euros?)?|euros?",
        pop: "habitantes|populacao|quant(?:a|as) (?:gente|pessoas) (?:vive|vivem)|(?:gente|pessoas) (?:vive|vivem)", area: "(?:que |quao )?grande|tamanho|superficie|area|extensao|quilometros quadrados", side: "(?:conduz|conduz se|conduzem|conduzir|circula|circula se|conduzo|dirige|guia se)(?: (?:pela|a))?(?: (?:esquerda|direita))?(?: ou(?: (?:pela|a))? (?:esquerda|direita))?|lado da estrada",
        plug: "adaptador(?:es)?|tomadas?|fichas?", lang: "idiomas?|linguas?|(?:fala|falam|fala se|se fala)", cont: "continente|onde (?:esta|fica|ficam|se situa)|(?:na |em )?(?:europa|asia|africa|america do sul|america do norte)"
      },
      extra: { cap: "cidade", em: "numero|ligo|ligar|telefone|emergencia", tel: "telefone|ligar|numero|telefonico|codigo|marcar", eu: "membro|ainda|ja|parte|pertence", cur: "pagar|paga|pagam|pago|euro|aceitam|utilizam", pop: "quantos|quanta|vivem|vive|numero|pessoas", area: "km2|quantos|quilometros|quadrados|mede|tamanho", side: "lado|estrada|esquerda|direita|carros|rua|pela",
        plug: "preciso|tipo|eletrica|corrente|meu|serve|servem|falta|levar|europeu", lang: "fala|falam|idiomas|idioma|lingua", cont: "situa|continente|situado|fica|mundo|mapa" },
      top: { rx: "pais|paises|estado", big: "maior(?: pais)?", small: "menor|mais pequeno", most: "(?:com )?(?:mais (?:habitantes|populacao|gente)|mais populoso|mais povoado)" }, world: "mundo|terra|todo|superficie|com",
      count: /^quantos paises (?:ha|existem|tem)(?: (?:n)?o mundo)?$/, euCount: /^quantos (?:paises|membros|estados membros) (?:tem|ha n|estao n|formam|pertencem )a (?:ue|uniao europeia)$|^quantos (?:paises|membros|estados membros) (?:tem|ha|estao|formam) (?:n)?a (?:ue|uniao europeia)$/, euList: /^(?:que |quais sao os |os )?paises (?:membros )?(?:da|(?:estao |ha )?na|pertencem a|formam a) (?:ue|uniao europeia)$/,
      cont: { europa: "eu", asia: "as", africa: "af", "america do sul": "sa", "america do norte": "na", oceania: "oc" },
      inC: { eu: "da Europa", as: "da Ásia", af: "de África", na: "da América do Norte", sa: "da América do Sul", oc: "da Oceânia", K: "nas Caraíbas, que contam como América do Norte", "": "do mundo", EU: "da UE" },
      say: {
        cap: "{C}: a capital é {x}.", capOf: "{x} é a capital deste país: {c}.", disputed: " O estatuto da cidade é disputado internacionalmente.", seat: " O governo tem sede em {x}.", seats: { NL: "Haia", BO: "La Paz", ZA: "Pretória, Cidade do Cabo e Bloemfontein" },
        cur: "{C}: a moeda é {x} ({k}).", eur: "{C}: paga-se com o euro.", tel: "{C}: o indicativo é {x} ou 00{y}.", telOf: "O indicativo {x} é de {l}.", pop: "{C} – habitantes: cerca de {x}.", area: "{C}: cerca de {x} quilómetros quadrados de superfície.",
        lang: "{C}: a língua oficial é {l}.", langs: "{C}: as línguas oficiais são {l}.", em: "{C}: o número de emergência é {x}.", emOr: " ou ", emPR: "{C}: a polícia é o {p} e a ambulância o {a}.", emNo: "{C}: não sei ao certo o número de emergência. No telemóvel costuma funcionar o 112. Pergunte no hotel à chegada.",
        l: "{C}: conduz-se pela esquerda. A pé, olhe primeiro para a direita.", r: "{C}: conduz-se pela direita.", ok: "{C}: as fichas europeias de dois pinos redondos servem, não precisa de adaptador.", nein: "{C}: as fichas europeias de dois pinos redondos não servem, precisa de um adaptador.", teils: "{C}: as fichas europeias só servem em parte. Leve um adaptador, por precaução.",
        cont: "{C}: país {x}.", cont2: "{C}: país {x} e, com uma parte mais pequena, {y}.", euY: "Sim, é membro da UE: {c}.", euN: "Não, não é membro da UE: {c}.",
        big: "O maior país {w}: {c}, com cerca de {x} quilómetros quadrados.", small: "O país mais pequeno {w}: {c}, com cerca de {x} quilómetros quadrados.", most: "O país com mais habitantes {w}: {c}, cerca de {x}.",
        count: "As Nações Unidas têm 193 países. Com o Vaticano e a Palestina, costumam contar-se 195.", euCount: "A UE tem 27 países.", euList: "Os países da UE são {l}."
      }
    },
    tr: {
      loc: "tr-TR", and: " ve ", and2: "peki|ya", flex: [0, 5, 4], big: ["milyar", "milyar", "milyon", "milyon"],
      fill: "hangi|hangisi|hangisidir|ne|nedir|nelerdir|kac|kactir|nasil|mi|mu|midir|mudur|var|bir|bu|en|ve|ile|icin|da|de|ta|te|dan|den|tan|ten|in|un|nin|nun|ya|ye|yi|yu|na|i|u|a|e|si|su|olan|olarak|olur|su an|simdi|bugun|lutfen|bana|soyle|soyler|misin|livo|hey|tam|yaklasik|ulke\\S*|devlet\\S*|sehir\\S*|sehri\\S*|peki|resmi|acaba|adi|isim|ismi|kadar|biliyor|musun|orada",
      q: {
        cap: "baskent\\S*", em: "(?:acil(?: durum| yardim| cagri)?|polis\\S*|ambulans\\S*|imdat)(?: (?:numara\\S*|telefon\\S*|hatti))?",
        tel: "(?:ulke |telefon |alan |uluslararasi )*kod\\S*", eu: "(?:ab|avrupa birligi\\S*)(?: (?:uyesi|uye|ye uye|ne uye|de|nde|parcasi))?", cur: "para\\S*|euro\\S*|doviz\\S*",
        pop: "nufus\\S*|kac (?:kisi|insan)|(?:kisi|insan) (?:yasiyor|yasar)", area: "yuz ?olcum\\S*|buyuklug\\S*|buyuk|kac kilometrekare|alani", side: "trafik\\S*|(?:sag|sol)dan|direksiyon\\S*",
        plug: "adaptor\\S*|priz\\S*|fis\\S*", lang: "dil\\S*|konusul\\S*", cont: "nerede\\S*|hangi kitada|kitasi|haritada"
      },
      extra: { cap: "neresi|sehir", em: "numara\\S*|telefon\\S*|ara\\S*|cagir\\S*|hatti", tel: "telefon\\S*|numara\\S*|ara\\S*|uluslararasi", eu: "uye\\S*|hala|parca\\S*|nde|dahil|icinde", cur: "birim\\S*|gec\\S*|ode\\S*|kullan\\S*|euro|birimi", pop: "yas\\S*|kisi|insan|milyon|sayisi|nufusu", area: "kilometrekare\\S*|buyuk|kare|yuzolcumu", side: "ak\\S*|sur\\S*|gid\\S*|araba\\S*|arac\\S*|soldan|sagdan|taraf\\S*|yol\\S*|hangi",
        plug: "lazim|gerek\\S*|ihtiyac\\S*|uy\\S*|tip\\S*|tur\\S*|elektrik\\S*|benim|seyahat", lang: "resmi|konus\\S*|ana", cont: "bulun\\S*|yer\\S*|kita\\S*|al\\S*|dunyada" },
      top: { rx: "ulke\\S*|devlet\\S*", big: "en buyuk", small: "en kucuk", most: "en kalabalik|en cok nufus\\S*|nufusu en (?:cok|fazla|buyuk|kalabalik)(?: olan)?|en fazla nufus\\S*" }, world: "dunya\\S*|sahip|yuzolcum\\S*",
      count: /^dunya(?: |)da (?:toplam )?kac ulke (?:var|vardir|bulunuyor)$/, euCount: /^(?:ab|avrupa birligi)(?: ?(?:nin|de|da|nde))? kac (?:ulke|uye|uyesi|ulkesi)(?: (?:var|vardir|bulunuyor|ulke var))?$/, euList: /^(?:(?:ab|avrupa birligi)(?: (?:nin|de|nde|deki|ne|ye))?(?: uye(?:si)?)?(?: olan)? ulke\S*|hangi ulkeler (?:ab|avrupa birligi)(?: (?:de|nde|uyesi|ye uye|ne uye)))(?: (?:hangileri|nelerdir|neler|hangileridir))?$/,
      cont: { "avrupa\\S*": "eu", "asya\\S*": "as", "afrika\\S*": "af", "guney amerika\\S*": "sa", "kuzey amerika\\S*": "na", "okyanusya\\S*": "oc" },
      inC: { eu: "Avrupa'daki", as: "Asya'daki", af: "Afrika'daki", na: "Kuzey Amerika'daki", sa: "Güney Amerika'daki", oc: "Okyanusya'daki", K: "Karayipler'deki (Kuzey Amerika'dan sayılır)", "": "Dünyadaki", EU: "AB'deki" },
      say: {
        cap: "{C}: başkent {x}.", capOf: "{x} şu ülkenin başkenti: {c}.", disputed: " Şehrin statüsü uluslararası alanda tartışmalı.", seat: " Hükümetin merkezi: {x}.", seats: { NL: "Lahey", BO: "La Paz", ZA: "Pretoria, Cape Town ve Bloemfontein" },
        cur: "{C}: para birimi {x} ({k}).", eur: "{C}: ödemeler euro ile yapılır.", tel: "{C}: ülke kodu {x} ya da 00{y}.", telOf: "{x} kodu şu ülkenin: {l}.", pop: "{C}: nüfusu yaklaşık {x}.", area: "{C}: yüzölçümü yaklaşık {x} kilometrekare.",
        lang: "{C}: resmî dil {l}.", langs: "{C}: resmî diller {l}.", em: "{C}: acil durum numarası {x}.", emOr: " veya ", emPR: "{C}: polis {p}, ambulans {a}.", emNo: "{C}: acil durum numarasını kesin bilmiyorum. Cep telefonuyla çoğu zaman 112 çalışır. Varınca otelde sor.",
        l: "{C}: trafik soldan akar. Yürürken önce sağa bak.", r: "{C}: trafik sağdan akar.", ok: "{C}: Avrupa'daki iki yuvarlak uçlu fişler uyar, adaptör gerekmez.", nein: "{C}: Avrupa'daki iki yuvarlak uçlu fişler uymaz, adaptör gerekir.", teils: "{C}: Avrupa fişleri her yerde uymaz. Tedbir olarak bir adaptör götür.",
        cont: "{C}: {x} bir ülke.", cont2: "{C}: {x} bir ülke. Küçük bir bölümü ise {y} topraklarda.", euY: "Evet, AB üyesi: {c}.", euN: "Hayır, AB üyesi değil: {c}.",
        big: "{w} en büyük ülke: {c}, yaklaşık {x} kilometrekare.", small: "{w} en küçük ülke: {c}, yaklaşık {x} kilometrekare.", most: "{w} en kalabalık ülke: {c}, yaklaşık {x} kişi.",
        count: "Birleşmiş Milletler'in 193 üyesi var. Vatikan ve Filistin ile çoğu zaman 195 ülke sayılır.", euCount: "AB'nin 27 üye ülkesi var.", euList: "AB ülkeleri şunlar: {l}."
      }
    }
  };
  var DB = {}, job = {}, mem = null;
  function lang() { return typeof LANG !== "undefined" ? LANG : "de"; }
  function norm(t) {
    return String(t || "").toLowerCase().replace(/ß/g, "ss").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[’'`´ʻ]/g, " ").replace(/(\d)[.](?=\d)/g, "$1").replace(/ı/g, "i").replace(/ł/g, "l").replace(/ς/g, "σ").replace(/[^a-z0-9+а-яα-ω]+/g, " ").replace(/\s+/g, " ").trim();
  }
  function esc(x) { return x.replace(/[+]/g, "\\+"); }
  // Tabelle merken: Namen (längste zuerst), damit "Guinea-Bissau" vor "Guinea" gefunden wird
  function put(l, d) {
    var n = [], caps = {}, places = {};
    d.l.forEach(function (c) {
      var o = { iso: c[0], n: c[1], dat: c[3] || c[1], art: !!c[3], auf: c[4], cap: c[5], note: c[6], cur: c[7], code: c[8], tel: c[9], pop: c[10], area: c[11], cont: c[12].split("|"), side: c[13], plug: c[14], lang: c[15] ? c[15].split(",") : [], em: c[16], eu: c[17] };
      [c[1]].concat(c[2] ? c[2].split("|") : [], c[3] ? [c[3].replace(/^(der|dem|den) /, "")] : []).forEach(function (x) { n.push([norm(x), o]); });
      caps[norm(c[5])] = o;
      d.l[c[0]] = o;
    });
    d.r.forEach(function (r) { n.push([norm(r[0]), d.l[r[1]], r[0]]); });
    d.b.forEach(function (b) {
      var o = { land: 1, n: b[0], dat: b[0] === "Saarland" ? "dem Saarland" : b[0], art: b[0] === "Saarland", neutral: 1, cap: b[1], area: b[2], pop: b[3], cont: [] };
      n.push([norm(b[0]), o]);
      if (b[1] && !caps[norm(b[1])]) caps[norm(b[1])] = o;
    });
    Object.keys(d.k).forEach(function (k) {
      var p = d.k[k];
      [p[0], p[1]].forEach(function (x) { if (x) { x = norm(x); (places[x] = places[x] || []).push(k); } });
    });
    n.sort(function (a, b) { return b[0].length - a[0].length; });
    DB[l] = { names: n, caps: caps, k: d.k, b: d.b, places: places, all: d.l.map(function (c) { return d.l[c[0]]; }) };
  }
  function load() {
    var l = lang();
    if (!(L[l] || MORE[l]) || job[l] || typeof fetch !== "function") return job[l] || null;
    return (job[l] = fetch("laender/" + l + ".json?v=" + VERSION).then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
      .then(function (d) { put(l, d); }).catch(function () { job[l] = null; }));
  }
  // Stadt statt Land (seit 26.12.2026): "Welche Währung hat Johannesburg?" - stadt.js sucht den Ort, FORCE = sein Land und der
  // Satz ohne die Stadt. Nur für Fragen, bei denen Stadt und Land dieselbe Antwort haben (nicht Einwohner, Fläche, Hauptstadt).
  var FORCE = null, CITY_OK = /^(?:cur|tel|lang|em|side|plug|eu|cont)$/;
  function forced(rest, iso) {
    var l = lang(), D = DB[l], o = D && D.all.filter(function (c) { return c.iso === iso; })[0], old = mem, r = null;
    if (!o) return null;
    FORCE = { o: o, rest: norm(rest) };
    try { r = answer(rest); if (r && !(mem && mem.o === o && CITY_OK.test(mem.id))) r = null; } catch (e) { r = null; }
    FORCE = null;
    if (!r) mem = old;
    return r;
  }
  // Welche Wörter könnten eine Stadt sein? Alles, ohne das der Satz eine ganze Länderfrage ist
  function cities(text) {
    var tok = String(text).split(/\s+/).filter(Boolean), out = [], n, i, old = mem;
    if (tok.length < 2 || tok.length > 12) return out;
    for (n = 1; n < 5 && !out.length; n++) for (i = 0; i + n <= tok.length; i++) {
      var rest = tok.slice(0, i).concat(tok.slice(i + n)).join(" ");
      if (rest && forced(rest, "IT")) out.push({ t: tok.slice(i, i + n).join(" ").replace(/^[^\p{L}]+|[^\p{L}]+$/gu, ""), rest: rest });
    }
    mem = old;
    return out.filter(function (x) { return x.t.length > 2; });
  }
  function find(s, D) {
    if (FORCE) return FORCE;
    for (var i = 0; i < D.names.length; i++) {
      var x = D.names[i], m = new RegExp("(^| )" + esc(x[0]) + "(?= |$)").exec(s);
      if (m) return { o: x[1], region: x[2], rest: (s.slice(0, m.index) + " " + s.slice(m.index + m[0].length)).replace(/\s+/g, " ").trim() };
    }
    return null;
  }
  function empty(s, X, id) {
    return !s.replace(new RegExp("(^| )(?:" + X.fill + (id && X.extra[id] ? "|" + X.extra[id] : "") + ")(?= |$)", "g"), " ").replace(new RegExp("(^| )(?:" + X.fill + (id && X.extra[id] ? "|" + X.extra[id] : "") + ")(?= |$)", "g"), " ").trim();
  }
  function intent(s, X) {
    for (var i = 0; i < X.intents.length; i++) {
      var m = X.intents[i][1].exec(s);
      if (m) return { id: X.intents[i][0], rest: (s.slice(0, m.index) + " " + s.slice(m.index + m[0].length)).replace(/\s+/g, " ").trim() };
    }
    return null;
  }
  // Zahlen freundlich: 83.522.129 -> "84 Millionen", 1.361.000 -> "1,4 Millionen", 38.700 -> "39.000"
  function round(n, X) {
    if (n >= 1e9) return (Math.round(n / 1e8) / 10).toLocaleString(X.loc) + " Milliarden";
    if (n >= 1e6) return (n < 1e7 ? Math.round(n / 1e5) / 10 : Math.round(n / 1e6)).toLocaleString(X.loc) + (n < 1.05e6 ? " Million" : " Millionen");
    var p = Math.pow(10, Math.max(0, String(Math.round(n)).length - 2));
    return (Math.round(n / p) * p).toLocaleString(X.loc);
  }
  function km2(n, X) { var p = Math.pow(10, Math.max(0, String(Math.round(n)).length - 3)); return (n < 10 ? n : Math.round(n / p) * p).toLocaleString(X.loc); }
  function up(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function inn(o) { return o.auf ? "auf " + o.dat : /^dem /.test(o.dat) ? "im " + o.dat.slice(4) : "in " + o.dat; }
  function gen(o) { return /^der /.test(o.dat) ? o.dat : /^den /.test(o.dat) ? "der " + o.dat.slice(4) : von(o); } // "der Türkei", "von Spanien", "vom Iran"
  function von(o) { return /^dem /.test(o.dat) ? "vom " + o.dat.slice(4) : "von " + o.dat; }
  function plural(o) { return /^den /.test(o.dat); }
  function nom(o) { return !o.art ? o.n : o.neutral ? "das " + o.n : /^dem /.test(o.dat) ? "der " + o.n : "die " + o.n; }
  function and(a) { return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " und " + a[a.length - 1]; }
  var SAY = {
    de: {
      cap: function (o) { return o.cap ? "Die Hauptstadt " + gen(o) + " ist " + o.cap + "." + (o.note ? " " + o.note : "") : o.n + " ist Stadt und Bundesland zugleich."; },
      cur: function (o) { return !o.cur ? null : o.code === "EUR" ? up(inn(o)) + " bezahlt man mit dem Euro." : "Die Währung " + inn(o) + " heißt " + o.cur + (/\(/.test(o.cur) ? "." : " (" + o.code + ")."); },
      tel: function (o) { return o.tel ? "Die Vorwahl " + gen(o) + " ist " + o.tel + " oder 00" + o.tel.slice(1) + "." + (o.iso === "DE" ? "" : o.iso === "IT" ? " In Italien wählst du die 0 der Ortsvorwahl immer mit." : " Die erste 0 der Ortsvorwahl lässt du dann meist weg.") : null; },
      pop: function (o, X) { return up(inn(o)) + " leben etwa " + round(o.pop, X) + " Menschen."; },
      area: function (o, X) {
        var q = o.area / 357588, t = "Die Fläche " + gen(o) + " beträgt etwa " + km2(o.area, X) + " Quadratkilometer.";
        if (o.land || o.iso === "DE") return t;
        if (q >= 1.5) return t + " Das ist etwa " + (q < 10 ? Math.round(q * 10) / 10 : Math.round(q)).toLocaleString(X.loc) + "-mal so groß wie Deutschland.";
        if (q > 0.7) return t + " Das ist ähnlich groß wie Deutschland.";
        return 1 / q < 200 ? t + " Deutschland ist etwa " + Math.round(1 / q) + "-mal so groß." : t;
      },
      lang: function (o) { return !o.lang.length ? null : o.lang.length === 1 ? "Die Amtssprache " + inn(o) + " ist " + o.lang[0] + "." : "Die Amtssprachen " + inn(o) + " sind " + and(o.lang) + "."; },
      em: function (o) {
        if (!o.em) return o.iso ? "Die Notrufnummer " + inn(o) + " habe ich nicht sicher. Mit dem Handy klappt oft die 112. Frag am besten gleich bei der Ankunft im Hotel danach." : null;
        if (o.iso === "DE") return "Der Notruf in Deutschland ist die 112, die Polizei erreichst du unter 110.";
        var p = /^P(\d+) R(\d+)$/.exec(o.em);
        return p ? up(inn(o)) + " erreichst du die Polizei unter " + p[1] + " und den Rettungsdienst unter " + p[2] + "." : "Der Notruf " + inn(o) + " ist die " + o.em.replace("|", " oder die ") + ".";
      },
      side: function (o) { return o.side ? up(inn(o)) + " fährt man " + (o.side === "l" ? "links. Schau als Fußgänger zuerst nach rechts." : "rechts" + (o.iso === "DE" ? "." : ", wie in Deutschland.")) : null; },
      plug: function (o) {
        if (!o.plug) return null;
        var v = /^(US|CA|JP|TW|MX)$/.test(o.iso) ? " Prüf auch, ob dein Gerät mit der niedrigeren Spannung dort zurechtkommt." : "";
        return o.iso === "DE" ? "In Deutschland passen Schukostecker und flache Eurostecker." : o.plug === "ok" ? up(inn(o)) + " passen deutsche Stecker, du brauchst keinen Adapter." : o.plug === "nein" ? up(inn(o)) + " brauchst du für deutsche Stecker einen Reiseadapter." + v : up(inn(o)) + " passen deutsche Stecker nur teilweise. Nimm sicherheitshalber einen Reiseadapter mit.";
      },
      cont: function (o) {
        if (o.land && !o.cap) return o.n + " ist Stadt und Bundesland in Deutschland.";
        if (o.land) return up(nom(o)) + " ist ein Bundesland in Deutschland.";
        var c = o.cont, k = c[1] === "K";
        return up(nom(o)) + " " + (plural(o) ? "liegen" : "liegt") + (k ? " in der Karibik und zählt zu Nordamerika." : " in " + (c[1] ? c[0] + " und zu einem kleineren Teil in " + c[1] : c[0]) + ".");
      },
      eu: function (o) { return o.land ? null : (o.eu ? "Ja, " : "Nein, ") + nom(o) + (plural(o) ? " sind" : " ist") + (o.eu ? "" : " nicht") + " Mitglied der EU." ; },
      region: function (r, o) { return r + " gehört zu" + (/^der /.test(o.dat) ? "r " + o.dat.slice(4) : /^dem /.test(o.dat) ? "m " + o.dat.slice(4) : " " + o.dat) + ". "; }
    }
  };

  function plates(s, X, D) {
    var m = X.plate.exec(s), k, p;
    if (m) {
      k = (m[1] || m[2] || m[3]).toUpperCase();
      var c = Object.keys(D.k).filter(function (x) { return norm(x) === norm(k); });
      if (!c.length) return null;
      return c.map(function (x) {
        p = D.k[x];
        var land = D.b[p[2]][0];
        return x + " steht für " + p[0] + (p[0] === land ? "" : /^Saarland$/.test(land) ? " im Saarland" : " in " + land) + "." + (p[1] ? " Es gilt für: " + p[1] + "." : "");
      }).slice(0, 2).join(" ");
    }
    if ((m = X.plateOf.exec(s))) {
      p = D.places[m[1]] || D.places["landkreis " + m[1]] || D.places["kreis " + m[1]];
      return p ? "Das Kennzeichen von " + D.k[p[0]][D.places[m[1]] && norm(D.k[p[0]][0]) === m[1] ? 0 : 1] + " ist " + p.slice(0, 4).join(" oder ") + "." : null;
    }
    return null;
  }
  function world(s, X, D) {
    var m = X.top.exec(s), a, w, key;
    if (m) {
      w = m[2] || m[4] || "welt"; key = m[3] || /reich/.test(m[1]) ? "pop" : "area";
      if (w === "deutschland") return null;
      a = D.all.filter(function (o) { return w === "welt" || w === "erde" ? 1 : w === "der eu" ? o.eu : o.cont.indexOf(X.cont[w]) >= 0; });
      a.sort(function (x, y) { return y[key] - x[key]; });
      var o = /klein/.test(m[1] || "") ? a[a.length - 1] : a[0], wo = w === "welt" || w === "erde" ? "der Welt" : w === "der eu" ? "der EU" : "in " + X.cont[w];
      mem = { o: o, id: key, at: Date.now() };
      return key === "pop" ? "Die meisten Einwohner " + wo.replace("der Welt", "weltweit").replace("der EU", "in der EU") + " hat " + nom(o) + ": etwa " + round(o.pop, X) + " Menschen." : "Das " + (/klein/.test(m[1]) ? "kleinste" : "größte") + " Land " + wo + " ist " + nom(o) + " mit etwa " + km2(o.area, X) + " Quadratkilometern." + (w === "europa" && o.iso === "RU" ? " Der größte Teil davon liegt aber in Asien." : "");
    }
    if ((m = X.count.exec(s))) {
      if (m[1] === "bundeslander") return "Deutschland hat 16 Bundesländer.";
      if (m[1] === "mitglieder" && !m[2]) return null;
      if (/eu/.test(m[1] + " " + (m[2] || ""))) return "Die EU hat 27 Mitgliedsländer.";
      return m[2] === "deutschland" ? null : "Es gibt 193 Länder in den Vereinten Nationen. Mit dem Vatikan und Palästina zählt man oft 195.";
    }
    if ((m = X.list.exec(s))) {
      if (m[1] === "bundeslander") return "Die 16 Bundesländer sind " + and(D.b.map(function (b) { return b[0]; })) + ".";
      if (/eu/.test(m[1] + " " + (m[2] || "").replace("europaischen union", "eu"))) return "Zur EU gehören " + and(D.all.filter(function (o) { return o.eu; }).map(nom)) + ".";
      if (m[2] === "sudamerika") return "In Südamerika liegen " + and(D.all.filter(function (o) { return o.cont[0] === "Südamerika"; }).map(nom)) + ".";
    }
    return null;
  }

  // ---------- andere Sprachen ----------
  function rx(x) { return new RegExp("(^| )(?:" + x + ")(?= |$)"); }
  function cut(s, m) { return (s.slice(0, m.index) + " " + s.slice(m.index + m[0].length)).replace(/\s+/g, " ").trim(); }
  function flexed(n, X) { // "Hiszpania" -> auch "Hiszpanii": jedes längere Wort darf am Ende anders lauten
    return n.split(" ").map(function (w) { return w.length < (X.flex[2] || 5) || !X.flex[1] ? esc(w) : esc(w.slice(0, w.length - X.flex[0])) + "[a-zα-ω]{0," + X.flex[1] + "}"; }).join(" ");
  }
  function prep(l, D, X) {
    D.rx = D.names.map(function (x) { return [rx(esc(x[0])), x[1]]; });
    if (X.flex[1]) D.rx = D.rx.concat(D.names.map(function (x) { return [rx(flexed(x[0], X)), x[1]]; })); // erst wörtlich (Ιράν vor Ιράκ), dann gebeugt
    D.caps2 = D.all.map(function (o) { return [norm(o.cap), o]; }).filter(function (x) { return x[0]; }).sort(function (a, b) { return b[0].length - a[0].length; }).map(function (x) { return [rx(flexed(x[0], X) + (x[0] === "washington d c" ? "|washington" : "")), x[1]]; });
    X.qx = Object.keys(X.q).map(function (k) { return [k, new RegExp("(^| )(?:" + X.q[k] + ")(?= |$)")]; });
    D.ready = 1;
  }
  function seek(s, list) {
    for (var i = 0; i < list.length; i++) { var m = list[i][0].exec(s); if (m) return { o: list[i][1], rest: cut(s, m) }; }
    return null;
  }
  function bare(s, X, more) { return s.split(" ").every(function (w) { return !w || rx(X.fill + (more ? "|" + more : "")).test(w); }); }
  function other(text, l, X, D) {
    if (!D.ready) prep(l, D, X);
    var s = norm(text), T = X.say, m, f, i, o, r, w;
    if (!s || s.length > 110) return null;
    var fillIn = function (t, o, v) {
      var c = o ? o.dat : ""; v = v || {}; v.c = c; v.C = up(c);
      return t.replace(/\{(\w+)\}/g, function (a, k) { return v[k] !== undefined ? v[k] : a; });
    };
    var big = function (n) { return n >= 1e9 ? (Math.round(n / 1e8) / 10).toLocaleString(X.loc) + " " + X.big[n < 1.05e9 ? 0 : 1] : n >= 1e6 ? (n < 1e7 ? Math.round(n / 1e5) / 10 : Math.round(n / 1e6)).toLocaleString(X.loc) + " " + X.big[n < 1.05e6 ? 2 : 3] : round(n, X); };
    var list = function (a) { return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + X.and + a[a.length - 1]; };
    if (X.euCount.test(s)) return T.euCount;
    if (X.count.test(s)) return T.count;
    if (X.euList.test(s) && /(^| )(eu|european|ee|εε|ue|ευρωπαικ\S*|europe\S*|unii|uniao|ab|avrupa) ?/.test(s)) return fillIn(T.euList, null, { l: list(D.all.filter(function (o) { return o.eu; }).map(function (o) { return o.dat; })) });
    // Vorwahl -> Land
    if ((m = /(?:^| )(?:\+|00) ?(\d{1,4})(?= |$)/.exec(s)) && (r = cut(s, m)) && bare(r.replace(rx(X.q.tel), " "), X, X.extra.tel)) {
      f = D.all.filter(function (c) { return c.tel === "+" + m[1]; });
      return f.length ? fillIn(T.telOf, null, { x: "+" + m[1], l: list(f.map(function (c) { return c.dat; })) }) : null;
    }
    // größtes, kleinstes, bevölkerungsreichstes Land
    var kind = rx(X.top.most).test(s) ? "most" : rx(X.top.big).test(s) ? "big" : rx(X.top.small).test(s) ? "small" : "";
    if (kind && rx(X.top.rx).test(s)) {
      r = cut(cut(s, rx(X.top[kind]).exec(s)), rx(X.top.rx).exec(cut(s, rx(X.top[kind]).exec(s))) || { index: 0, 0: "" });
      w = "";
      Object.keys(X.cont).sort(function (a, b) { return b.length - a.length; }).forEach(function (k) { if (!w && (m = rx(k).exec(r))) { w = X.cont[k]; r = cut(r, m); } });
      if (!w && (m = rx(X.q.eu).exec(r))) { w = "EU"; r = cut(r, m); }
      if (bare(r, X, X.world)) {
        f = D.all.filter(function (o) { return !w || (w === "EU" ? o.eu : o.cont.indexOf(w) >= 0); }).sort(function (a, b) { return kind === "most" ? b.pop - a.pop : b.area - a.area; });
        o = kind === "small" ? f[f.length - 1] : f[0];
        mem = { o: o, id: kind === "most" ? "pop" : "area", at: Date.now() };
        return fillIn(T[kind], o, { w: X.inC[w], x: kind === "most" ? big(o.pop) : km2(o.area, X) });
      }
    }
    var want = function (t) { for (var j = 0; j < X.qx.length; j++) { var y = X.qx[j][1].exec(t); if (y) return { id: X.qx[j][0], rest: cut(t, y) }; } return null; };
    f = FORCE || seek(s, D.rx);
    i = want(f ? f.rest : s);
    if (!f && i && /^(cap|cont)$/.test(i.id) && (f = seek(s, D.caps2))) {                                      // "Wien ist die Hauptstadt von …?", "Wo liegt Madrid?"
      if (!bare(f.rest.replace(rx(X.q[i.id]), " "), X, X.extra[i.id] + "|" + X.q.cap)) return null;
      mem = { o: f.o, id: "cap", at: Date.now() };
      return up(fillIn(T.capOf, f.o, { x: f.o.cap }));
    }
    var last = root.livoLast, fresh = mem && Date.now() - mem.at < 600000 && last && last.kind === "land";
    if (f && !i && fresh && bare(f.rest, X)) i = { id: mem.id, rest: "" };
    if (!f && i && fresh && new RegExp("^(?:" + X.and.trim() + (X.and2 ? "|" + X.and2 : "") + ") ").test(s)) f = { o: mem.o, rest: s };
    if (!f || !i || !bare(i.rest, X, X.extra[i.id])) return null;
    o = f.o; r = null;
    if (i.id === "cap") r = fillIn(T.cap, o, { x: o.cap }) + (/^(IL|PS)$/.test(o.iso) ? T.disputed : T.seats[o.iso] ? fillIn(T.seat, o, { x: T.seats[o.iso] }) : "");
    if (i.id === "cur" && o.cur) r = o.code === "EUR" ? fillIn(T.eur, o) : fillIn(T.cur, o, { x: o.cur, k: o.code });
    if (i.id === "tel" && o.tel) r = fillIn(T.tel, o, { x: o.tel, y: o.tel.slice(1) });
    if (i.id === "pop") r = fillIn(T.pop, o, { x: big(o.pop) });
    if (i.id === "area") r = fillIn(T.area, o, { x: km2(o.area, X), y: km2(o.area / 2.589988, X) });
    if (i.id === "lang" && o.lang.length) r = fillIn(o.lang.length > 1 ? T.langs : T.lang, o, { l: list(o.lang) });
    if (i.id === "em") { m = /^P(\d+) R(\d+)$/.exec(o.em); r = m ? fillIn(T.emPR, o, { p: m[1], a: m[2] }) : fillIn(o.em ? T.em : T.emNo, o, { x: (o.em || "").replace("|", T.emOr) }); }
    if (i.id === "side" && o.side) r = fillIn(T[o.side], o);
    if (i.id === "plug" && o.plug) r = fillIn(T[o.plug === "flach" ? "teils" : o.plug], o);
    if (i.id === "cont") r = o.cont[1] && o.cont[1] !== "K" ? fillIn(T.cont2, o, { x: X.inC[o.cont[0]], y: X.inC[o.cont[1]] }) : fillIn(T.cont, o, { x: X.inC[o.cont[1] === "K" ? "K" : o.cont[0]] });
    if (i.id === "eu") r = fillIn(o.eu ? T.euY : T.euN, o);
    if (r) mem = { o: o, id: i.id, at: Date.now() };
    return r;
  }

  function answer(text) {
    var l = lang(), X = L[l], D = DB[l], m, f, i, o;
    if (MORE[l] && D) return other(text, l, MORE[l], D);
    if (!X || !D) return null;
    var s = norm(text);
    if (!s || s.length > 110) return null;
    var r = plates(s, X, D) || world(s, X, D);
    if (r) return r;
    if ((m = X.telOf.exec(s)) && !X.telBad.test(s)) {
      var t = "+" + (m[1] || m[2]);
      f = D.all.filter(function (c) { return c.tel === t; });
      if (f.length) return "Die Vorwahl " + t + " gehört zu " + and(f.map(function (c) { return c.dat; })) + ".";
    }
    if ((m = X.capOf.exec(s)) && (o = D.caps[(m[1] || m[2]).replace(/^(?:die hauptstadt|die stadt|stadt) /, "")]) && (/hauptstadt/.test(s) || !find(m[1] || m[2], D))) {
      mem = { o: o, id: "cap", at: Date.now() };
      return o.cap + " ist die Hauptstadt " + gen(o) + ".";
    }
    f = find(s, D);
    i = intent(f ? f.rest : s, X);
    var last = root.livoLast, fresh = mem && Date.now() - mem.at < 600000 && last && last.kind === "land";
    if (f && !i && fresh && empty(f.rest.replace(X.follow, " ").trim(), X)) i = { id: mem.id, rest: "" };       // "Und Italien?"
    if (!f && i && fresh && /^und /.test(s)) f = { o: mem.o, region: mem.region, rest: s };                         // "Und die Währung?"
    if (!f || !i || !empty(i.rest, X, i.id)) return null;
    o = f.o;
    if (f.region && /^(cap|pop|area)$/.test(i.id)) return null;
    if (!SAY[l][i.id]) return null;
    r = i.id === "cont" && f.region ? "" : SAY[l][i.id](o, X);
    if (r === null || r === undefined) return null;
    mem = { o: o, id: i.id, region: f.region, at: Date.now() };
    return (f.region ? SAY[l].region(f.region, o) : "") + r;
  }

  // Für wo.js: Ist dieser Text genau ein Land (oder Bundesland)? "Deutschland", "der Schweiz", "Niemczech" -> Eintrag, sonst null
  var ARTICLE = /^(?:der|die|das|dem|den|the|la|las|los|el|le|les|l|il|lo|gli|i|de|het|a|o|as|os|η|ο|το|τα|οι|τη|την|τον|στη|στην) /;
  function named(t) {
    var l = lang(), D = DB[l], s = norm(t).replace(ARTICLE, ""), f, X = MORE[l];
    if (!D || !s) return null;
    f = D.names.filter(function (x) { return x[0] === s || x[0] === norm(t); })[0];
    if (f) return f[1];
    if (!X) return null;
    if (!D.ready) prep(l, D, X);
    f = seek(s, D.rx);
    return f && !f.rest ? f.o : null;
  }
  // "Mallorca", "Schottland": steht in der Tabelle, ist aber kein eigenes Land
  function region(t) { var D = DB[lang()], s = norm(t).replace(ARTICLE, ""); return !!D && D.names.some(function (x) { return x[0] === s && x[2]; }); }
  function states() { // Bundesländer (nur Deutsch) und die Städte aus den Kennzeichen
    var D = DB[lang()], names = {}, town = {};
    if (!D || !D.b.length) return null;
    if (D.states) return D.states;
    D.b.forEach(function (b) { names[norm(b[0])] = b[0]; if (b[1] && !town[norm(b[1])]) town[norm(b[1])] = b[0]; });
    Object.keys(D.k).forEach(function (k) { var p = D.k[k], n = norm(p[0]); if (!names[n] && !town[n]) town[n] = D.b[p[2]][0]; });
    town.bremerhaven = "Bremen"; town.munchen = "Bayern";
    return (D.states = { names: names, town: town });
  }

  // Alle Länder im Satz, der Reihe nach, und was übrig bleibt (wo.js: Vergleiche, Nachbarländer, Flaggen)
  function inText(t) {
    var l = lang(), D = DB[l], X = MORE[l], s = norm(t), out = [], f, at;
    if (!D) return null;
    if (X && !D.ready) prep(l, D, X);
    for (var i = 0; i < 3; i++) {
      f = X ? seek(s, D.rx) : find(s, D);
      if (!f || !f.o.iso || f.region) break;
      for (at = 0; at < s.length && s[at] === f.rest[at]; at++);
      out.push({ o: f.o, at: at + i * 0.1 }); s = f.rest;
    }
    // Reihenfolge wie im Satz: Stellen neu bestimmen, denn gefunden wird das längste Wort zuerst
    var all = norm(t);
    out.forEach(function (x) { D.names.forEach(function (n) { if (n[1] === x.o) { var k = (" " + all + " ").indexOf(" " + n[0]); if (k >= 0) x.at = k; } }); });
    out.sort(function (a, b) { return a.at - b.at; });
    return { list: out.map(function (x) { return x.o; }), rest: s };
  }
  function byIso(iso) { var D = DB[lang()]; return D ? D.all.filter(function (o) { return o.iso === iso; })[0] || null : null; }
  function capital(o) { // "Die Hauptstadt von Australien ist Canberra."
    var l = lang(), X = MORE[l];
    return X ? up(X.say.cap.replace(/\{c\}|\{C\}/g, function (m) { return m === "{C}" ? up(o.dat) : o.dat; }).replace("{x}", o.cap)) : "Die Hauptstadt " + gen(o) + " ist " + o.cap + ".";
  }
  root.livoLand = { inText: inText, byIso: byIso, capital: capital, of: gen, nom: nom, num: function (n, area) { var X = L[lang()] || MORE[lang()]; return area ? km2(n, X) : n; }, named: named, region: region, states: states, inside: inn, cities: cities, inLand: forced, load: load, put: put, all: function () { var D = DB[lang()]; return D ? D.all : null; }, answer: answer, forget: function () { mem = null; } };
})(typeof window !== "undefined" ? window : globalThis);
