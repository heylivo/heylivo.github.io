// heylivo: Rechnen mit "Frag Livo" (seit 24.12.2026) - auf dem Gerät, ohne Internet und ohne KI.
//   "Wie viel sind 5 Meilen in Kilometer?", "180 Fahrenheit in Celsius", "Wie viele Minuten sind 3 Stunden?"   -> Einheiten
//   "Was ist 12 mal 15?", "120 Euro geteilt durch 4", "Wurzel aus 144"                                         -> Grundrechnen
//   "20 Prozent von 80", "80 Euro minus 20 Prozent", "Wie viel Prozent sind 20 von 80?"                        -> Prozent
//   "Wie viel Reis für 6 Personen?", "300 g Mehl für 4 Personen, wie viel für 6?", "3 Esslöffel Zucker in Gramm" -> Küche
//   "40 Liter auf 600 km"                                                                                      -> Verbrauch
//   "Wirf eine Münze", "Würfle", "Zahl zwischen 1 und 10"                                                      -> Zufall
// Es muss immer der GANZE Satz passen (nach Abzug der Füllwörter) - sonst null, und es geht weiter wie bisher.
// Ein einfaches "ein/eine" ("Wie viel Gramm hat ein Pfund?") beantwortet zuerst der Fragenkatalog, livoRechnen(text, true) danach.
// Währungen macht travel.js, Datum und Uhrzeit datefacts.js.
// Andere Sprachen (Block MORE): Die Frage wird Wort für Wort in die deutsche Form gebracht (tr, un), gerechnet wird mit denselben Regeln,
// und die Antwort kommt aus den Sätzen der Sprache. Ohne Block passiert nichts.
// Läuft auch in Node (automation/fragen/rechnen.test.mjs). In index.html NACH katalog.js laden.
(function (root) {
  var L = {
    de: {
      dec: ",", loc: "de-DE", and: " und ",
      next: /^(?:und )?(?:dann )?(?:das )?(?:(in|fur) (.+)|(\S+) (?:prozent|%)|((?:plus|minus|mal|geteilt durch|durch|weniger) .+))$/, // Nachfrage: "Und in Meter?", "Und für 8 Personen?", "Und 30 Prozent?", "Mal 3"
      num: { null: 0, zwei: 2, drei: 3, vier: 4, funf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwolf: 12, zwanzig: 20, dreissig: 30, vierzig: 40, funfzig: 50, sechzig: 60, hundert: 100, tausend: 1000, "ein halb": 0.5, halb: 0.5, halbe: 0.5, halber: 0.5, halbes: 0.5, halben: 0.5, eineinhalb: 1.5, anderthalb: 1.5, zweieinhalb: 2.5, dreieinhalb: 3.5, dreiviertel: 0.75, viertel: 0.25 },
      halfOne: /(^| )(?:ein|eine|einen|einem|einer) (halb\S*|viertel|dreiviertel)(?= |$)/g,
      one: "ein|eine|einen|einem|einer|eines",
      fill: "wie|viel|viele|wieviel|wieviele|was|ist|sind|hat|haben|ergibt|ergeben|gibt|macht|machen|entspricht|entsprechen|das|der|die|in|im|zu|umgerechnet|umrechnen|rechne|berechne|rechnen|mir|bitte|mal|kannst|du|um|aus|nach|passen|von|es|denn|genau|ungefahr|etwa|livo|hey|sag|heisst|bedeutet|man|ich|wenn",
      is: "{a} sind {b}.", is1: "{a} ist {b}.", about: "etwa ", equals: "Das ergibt {b}.",
      // Einheit: [Art, Faktor zur Grundeinheit, Einzahl, Mehrzahl, Schreibweisen (vereinfacht)]
      units: [
        ["l", 0.001, "Millimeter", "Millimeter", "mm|millimeter|millimetern"], ["l", 0.01, "Zentimeter", "Zentimeter", "cm|zentimeter|zentimetern|centimeter"], ["l", 0.1, "Dezimeter", "Dezimeter", "dm|dezimeter"],
        ["l", 1, "Meter", "Meter", "m|meter|metern"], ["l", 1000, "Kilometer", "Kilometer", "km|kilometer|kilometern"], ["l", 0.0254, "Zoll", "Zoll", "zoll|inch|inches"],
        ["l", 0.3048, "Fuß", "Fuß", "fuss|feet|foot|ft"], ["l", 0.9144, "Yard", "Yards", "yard|yards"], ["l", 1609.344, "Meile", "Meilen", "meile|meilen|miles|mile"], ["l", 1852, "Seemeile", "Seemeilen", "seemeile|seemeilen"],
        ["g", 0.001, "Milligramm", "Milligramm", "mg|milligramm"], ["g", 1, "Gramm", "Gramm", "g|gr|gramm"], ["g", 1000, "Kilo", "Kilo", "kg|kilo|kilos|kilogramm"], ["g", 1000000, "Tonne", "Tonnen", "tonne|tonnen"],
        ["g", 500, "Pfund", "Pfund", "pfund"], ["g", 50000, "Zentner", "Zentner", "zentner"], ["g", 453.59237, "englisches Pfund", "englische Pfund", "lbs|lb|pounds|englische pfund|amerikanische pfund"], ["g", 28.349523, "Unze", "Unzen", "unze|unzen|oz|ounces"],
        ["v", 1, "Milliliter", "Milliliter", "ml|milliliter|millilitern"], ["v", 10, "Zentiliter", "Zentiliter", "cl|zentiliter"], ["v", 100, "Deziliter", "Deziliter", "dl|deziliter"], ["v", 1000, "Liter", "Liter", "l|liter|litern"],
        ["v", 1000000, "Kubikmeter", "Kubikmeter", "m3|kubikmeter|kubikmetern|kubik"], ["v", 15, "Esslöffel", "Esslöffel", "el|essloffel"], ["v", 5, "Teelöffel", "Teelöffel", "tl|teeloffel"], ["v", 250, "Tasse", "Tassen", "tasse|tassen"], ["v", 3785.411784, "Gallone", "Gallonen", "gallone|gallonen|gallon|gallons"],
        ["a", 0.0001, "Quadratzentimeter", "Quadratzentimeter", "cm2|quadratzentimeter"], ["a", 1, "Quadratmeter", "Quadratmeter", "m2|qm|quadratmeter|quadratmetern"], ["a", 100, "Ar", "Ar", "ar"], ["a", 10000, "Hektar", "Hektar", "ha|hektar"], ["a", 1000000, "Quadratkilometer", "Quadratkilometer", "km2|quadratkilometer"],
        ["t", 1, "Sekunde", "Sekunden", "sekunde|sekunden|sek"], ["t", 60, "Minute", "Minuten", "minute|minuten|min"], ["t", 3600, "Stunde", "Stunden", "stunde|stunden|std"], ["t", 86400, "Tag", "Tage", "tag|tage|tagen"], ["t", 604800, "Woche", "Wochen", "woche|wochen"],
        ["y", 1, "Monat", "Monate", "monat|monate|monaten"], ["y", 12, "Jahr", "Jahre", "jahr|jahre|jahren"],
        ["d", 1, "Megabyte", "Megabyte", "mb|megabyte"], ["d", 1000, "Gigabyte", "Gigabyte", "gb|gigabyte"], ["d", 1000000, "Terabyte", "Terabyte", "tb|terabyte"],
        ["s", 1, "km/h", "km/h", "km h|kmh|stundenkilometer|kilometer pro stunde"], ["s", 1.609344, "Meilen pro Stunde", "Meilen pro Stunde", "mph|meilen pro stunde"], ["s", 3.6, "Meter pro Sekunde", "Meter pro Sekunde", "m s|meter pro sekunde"],
        ["e", 1, "Kalorie", "Kalorien", "kcal|kalorie|kalorien|kilokalorien"], ["e", 0.2390057, "Kilojoule", "Kilojoule", "kj|kilojoule"],
        ["p", 1, "Kilowatt", "Kilowatt", "kw|kilowatt"], ["p", 0.73549875, "PS", "PS", "ps"],
        ["c", 1, "Grad Celsius", "Grad Celsius", "grad celsius|celsius|c"], ["c", 2, "Grad Fahrenheit", "Grad Fahrenheit", "grad fahrenheit|fahrenheit|f"]
      ],
      ops: [[/\b(geteilt durch|dividiert durch|durch)\b/g, "/"], [/\b(multipliziert mit|mal)\b/g, "*"], [/\b(plus|und)\b/g, "+"], [/\b(minus|weniger)\b/g, "-"], [/\bhoch\b/g, "^"], [/\bzum quadrat\b/g, "^2"]],
      root: /^(?:quadrat)?wurzel (?:aus|von) (\S+)$/, rootT: "Die Wurzel aus {a} ist {b}.",
      pre: /^(hey )?(livo )?(bitte )?(wie ?viel (?:ist|sind|ergibt|ergeben|macht|gibt)|was (?:ist|sind|ergibt|ergeben|macht|gibt)|rechne(?: mir)?(?: mal)?(?: aus)?|berechne|teile?|wie (?:teile|rechne|rechnet) (?:ich|man)|wie ?viel) /,
      money: /(?:euro|eur|€)/g, moneyT: "{b} Euro",
      pct: "(?:prozent|%)",
      pctOf: "{p} Prozent von {a} sind {b}.", pctUp: "{a} plus {p} Prozent sind {b}.", pctDown: "{a} minus {p} Prozent sind {b}. Du sparst {c}.", pctIs: "{a} von {b} sind {p} Prozent.",
      pctUpW: "plus|und", pctDownW: "minus|weniger|abzuglich|mit|bei|reduziert um", offW: "(?: rabatt| nachlass| reduziert| weniger)?",
      person: "personen|person|leute|leuten|gaste|gasten|erwachsene|portionen|mann",
      // Menge je Person in Gramm (ml bei Suppe) - dieselben Werte wie im Fragenkatalog (kochen.txt)
      per: {
        reis: [60, 80, "trockener Reis als Beilage"], nudeln: [100, 125, "trockene Nudeln als Hauptgericht"], spaghetti: [100, 125, "trockene Spaghetti als Hauptgericht"], pasta: [100, 125, "trockene Pasta als Hauptgericht"],
        kartoffeln: [200, 250, "Kartoffeln als Beilage"], fleisch: [150, 200, "Fleisch ohne Knochen"], grillfleisch: [250, 300, "Fleisch"], gemuse: [150, 200, "Gemüse als Beilage"],
        nudelsalat: [200, 250, "Nudelsalat"], kartoffelsalat: [200, 250, "Kartoffelsalat"], blattsalat: [50, 75, "Blattsalat als Beilage"], suppe: [400, 500, "Suppe als Hauptgericht", 1]
      }, perT: "Für {n} Personen etwa {a}.",
      scale: "Für {n} Personen brauchst du {a}.",
      spoon: { "e zucker": [13.5, "Zucker"], "e mehl": [10, "Mehl"], "e butter": [13.5, "Butter"], "e ol": [11.5, "Öl"], "t salz": [5.5, "Salz"], "t zucker": [4.5, "Zucker"] }, spoonT: "{a} sind etwa {b} Gramm.",
      fuel: "Das sind etwa {a} Liter auf 100 Kilometer.",
      coin: ["Kopf!", "Zahl!"], coinQ: /^((wirf|werfe?) (mal )?(bitte )?(eine |ne )?(munze)|kopf oder zahl|munze werfen|munzwurf)$/,
      to: " bis ", kilo: " Kilo", gram: " Gramm", litre: " Liter", ml: " Milliliter",
      dieT: "Du hast eine {n} gewürfelt.", dieQ: /^(wurfel|wurfle|wurfeln)( mal| bitte| fur mich)*$|^wirf (einen|den) wurfel$/,
      randT: "Ich nehme die {n}.", randQ: /^(?:(?:sag|nenn|nenne|wahle?|such|gib)(?: mir)? )?(?:mal )?(?:eine? |ne )?(?:zufallige )?(?:zahl|zufallszahl) (?:zwischen|von) (\d+) (?:und|bis) (\d+)(?: aus)?$/
    }
  };

  // un: deutsche Kurzform der Einheit -> [Einzahl, Mehrzahl, Schreibweisen ohne Akzente]; tr: Wort oder Wendung -> deutsche Form ("" = Füllwort)
  // rx: [Regel, Ersatz] vor dem Übersetzen; num: Zahlwörter; cur: [Schreibweisen, Muster der Antwort]
  var MORE = {
    en: {
      dec: ".", loc: "en-GB", and: " and ", is: "{a} is {b}.", is1: "{a} is {b}.", about: "about ", equals: "That makes {b}.",
      num: { zero: 0, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, hundred: 100, thousand: 1000, half: 0.5, quarter: 0.25, dozen: 12 },
      cur: [["euros?|eur|€", "{b} euros"], ["dollars?|usd|\\$", "${b}"], ["gbp|£", "£{b}"]],
      rx: [[/(\d) ?(%|percent|per cent) off$/, "$1 prozent rabatt"], [/(%|percent|per cent) (?:off|discount on|discount off)(?: of)? /, "prozent rabatt auf "], [/(\d) (feet|foot|ft) \d.*$/, "$&"], [/^(?:split|divide|share) (.+) (?:between|by|among) (.+)$/, "$1 durch $2"], [/(between|from) (\d+) (?:and|to) (\d+)$/, "zwischen $2 und $3"], [/(\d)(?:st|nd|rd|th) power/, "$1"], [/^what(?:'s| is) my (?:fuel )?consumption /, "verbrauch "]],
      tr: {
        "what's": "was ist", "what is": "was ist", "what are": "was sind", what: "was", how: "wie", much: "viel", many: "viel", is: "ist", are: "sind", "how much is": "wie viel ist", "how much are": "wie viel sind", "how much does": "wie viel", make: "macht", makes: "macht", equals: "macht", equal: "macht", calculate: "berechne", "work out": "berechne", "work out how much": "wie viel",
        convert: "", converted: "", "convert to": "in", "converted to": "in", have: "", has: "", does: "", do: "", there: "", the: "", it: "", please: "", can: "", you: "", tell: "", me: "", hey: "", about: "", roughly: "", exactly: "", i: "ich", need: "brauche", "do i need": "brauche ich", "should i cook": "koche ich", "do i cook": "koche ich", "should i use": "nehme ich",
        a: "ein", an: "ein", one: "ein", "half a": "0.5", "half an": "0.5", "a half": "0.5", "one and a half": "1.5", "a quarter of an": "0.25", "two and a half": "2.5", "three quarters of an": "0.75", "in": "in", into: "in", to: "in", as: "in", of: "von", "for": "fur", per: "pro", on: "auf", over: "auf", and: "und", then: "dann", that: "das", now: "",
        times: "mal", "multiplied by": "mal", "divided by": "durch", by: "mal", plus: "plus", minus: "minus", less: "minus", "to the power of": "hoch", squared: "zum quadrat", cubed: "hoch 3", "square root of": "wurzel aus", "the square root of": "wurzel aus", "root of": "wurzel aus",
        percent: "prozent", "per cent": "prozent", "what percent": "wie viel prozent", "what percentage": "wie viel prozent", "what percentage of": "wie viel prozent von", "with": "mit", discount: "rabatt", off: "rabatt", "reduced by": "reduziert um",
        people: "personen", persons: "personen", person: "person", guests: "gaste", adults: "erwachsene", portions: "portionen", servings: "portionen",
        rice: "reis", pasta: "nudeln", noodles: "nudeln", spaghetti: "spaghetti", potatoes: "kartoffeln", meat: "fleisch", "barbecue meat": "grillfleisch", "bbq meat": "grillfleisch", vegetables: "gemuse", "pasta salad": "nudelsalat", "potato salad": "kartoffelsalat", salad: "blattsalat", soup: "suppe",
        sugar: "zucker", flour: "mehl", butter: "butter", oil: "ol", salt: "salz", weigh: "wiegen", weighs: "wiegt",
        "flip a coin": "wirf eine munze", "toss a coin": "wirf eine munze", "heads or tails": "kopf oder zahl", "coin flip": "munzwurf", "roll a dice": "wurfel", "roll a die": "wurfel", "roll the dice": "wurfel", "throw a dice": "wurfel", dice: "wurfel",
        pick: "wahle", choose: "wahle", give: "gib", "give me": "gib mir", say: "sag", "random number": "zahl", number: "zahl"
      },
      un: {
        mm: ["millimetre", "millimetres", "mm|millimet(?:re|er)s?"], cm: ["centimetre", "centimetres", "cm|centimet(?:re|er)s?"], dm: ["decimetre", "decimetres", "dm"], m: ["metre", "metres", "m|met(?:re|er)s?"], km: ["kilometre", "kilometres", "km|kms|kilomet(?:re|er)s?"],
        zoll: ["inch", "inches", "inch|inches"], fuss: ["foot", "feet", "foot|feet|ft"], yard: ["yard", "yards", "yards?|yd"], meile: ["mile", "miles", "miles?|mi"], seemeile: ["nautical mile", "nautical miles", "nautical miles?"],
        mg: ["milligram", "milligrams", "mg|milligrams?"], g: ["gram", "grams", "g|gr|grams?|grammes?"], kg: ["kilo", "kilos", "kg|kgs|kilos?|kilograms?"], tonne: ["tonne", "tonnes", "tonnes?|metric tons?"], lbs: ["pound", "pounds", "lbs?|pounds?"], unze: ["ounce", "ounces", "oz|ounces?"],
        ml: ["millilitre", "millilitres", "ml|millilit(?:re|er)s?"], cl: ["centilitre", "centilitres", "cl|centilit(?:re|er)s?"], dl: ["decilitre", "decilitres", "dl"], l: ["litre", "litres", "l|lit(?:re|er)s?"], m3: ["cubic metre", "cubic metres", "m3|cubic met(?:re|er)s?"], el: ["tablespoon", "tablespoons", "tbsp|tablespoons?"], tl: ["teaspoon", "teaspoons", "tsp|teaspoons?"], tasse: ["cup", "cups", "cups?"], gallone: ["US gallon", "US gallons", "(?:us )?gallons?|gal"],
        cm2: ["square centimetre", "square centimetres", "cm2|square centimet(?:re|er)s?"], m2: ["square metre", "square metres", "m2|sqm|square met(?:re|er)s?"], ha: ["hectare", "hectares", "ha|hectares?"], km2: ["square kilometre", "square kilometres", "km2|square kilomet(?:re|er)s?"],
        sekunde: ["second", "seconds", "seconds?|secs?"], minute: ["minute", "minutes", "minutes?|mins?"], stunde: ["hour", "hours", "hours?|hrs?"], tag: ["day", "days", "days?"], woche: ["week", "weeks", "weeks?"], monat: ["month", "months", "months?"], jahr: ["year", "years", "years?"],
        mb: ["megabyte", "megabytes", "mb|megabytes?"], gb: ["gigabyte", "gigabytes", "gb|gigabytes?"], tb: ["terabyte", "terabytes", "tb|terabytes?"], "km h": ["km/h", "km/h", "km h|kmh|kph|km/h|kilomet(?:re|er)s per hour"], mph: ["mph", "mph", "mph|miles per hour"], "m s": ["metres per second", "metres per second", "m/s|met(?:re|er)s per second"],
        kcal: ["calorie", "calories", "kcal|calories?"], kj: ["kilojoule", "kilojoules", "kj|kilojoules?"], kw: ["kilowatt", "kilowatts", "kw|kilowatts?"], ps: ["PS (metric horsepower)", "PS (metric horsepower)", "ps|hp|horsepower|bhp"], "grad celsius": ["degree Celsius", "degrees Celsius", "(?:degrees? |grad )?(?:celsius|centigrade|c)"], "grad fahrenheit": ["degree Fahrenheit", "degrees Fahrenheit", "(?:degrees? |grad )?(?:fahrenheit|f)"]
      },
      rootT: "The square root of {a} is {b}.", pctOf: "{p} percent of {a} is {b}.", pctUp: "{a} plus {p} percent is {b}.", pctDown: "{a} minus {p} percent is {b}. You save {c}.", pctIs: "{a} is {p} percent of {b}.",
      perT: "For {n} people about {a}.", scale: "For {n} people you need {a}.", spoonT: "{a} is about {b} grams.", fuel: "That's about {a} litres per 100 kilometres.",
      per: { reis: "of dry rice as a side dish", nudeln: "of dry pasta as a main course", spaghetti: "of dry spaghetti as a main course", kartoffeln: "of potatoes as a side dish", fleisch: "of meat without bones", grillfleisch: "of meat", gemuse: "of vegetables as a side dish", nudelsalat: "of pasta salad", kartoffelsalat: "of potato salad", blattsalat: "of green salad as a side dish", suppe: "of soup as a main course" },
      spoon: { zucker: "of sugar", mehl: "of flour", butter: "of butter", ol: "of oil", salz: "of salt" },
      to: " to ", kilo: " kilos", gram: " grams", litre: " litres", ml: " millilitres", coin: ["Heads!", "Tails!"], dieT: "You rolled a {n}.", randT: "I'll take {n}."
    },
    el: {
      dec: ",", loc: "el-GR", and: " και ", is: "{a} είναι {b}.", is1: "{a} είναι {b}.", about: "περίπου ", equals: "Κάνει {b}.",
      num: { μηδεν: 0, δυο: 2, τρια: 3, τρεισ: 3, τεσσερα: 4, τεσσερισ: 4, πεντε: 5, εξι: 6, επτα: 7, εφτα: 7, οκτω: 8, οχτω: 8, εννεα: 9, εννια: 9, δεκα: 10, εντεκα: 11, δωδεκα: 12, εικοσι: 20, τριαντα: 30, σαραντα: 40, πενηντα: 50, εξηντα: 60, εκατο: 100, χιλια: 1000, μιση: 0.5, μισο: 0.5, μισοσ: 0.5, ντουζινα: 12 },
      cur: [["ευρω|eur|€", "{b} ευρώ"], ["δολαρια|δολαριο|usd|\\$", "{b} δολάρια"]],
      rx: [[/^(?:(?:ποσο|τι) (?:ειναι|κανει) )?(?:εκπτωση )?(\d+(?:,\d+)?) ?(?:%|τοισ εκατο) (?:εκπτωση )?(?:στα|σε|απο τα|απο) /, "$1 prozent rabatt auf "], [/^(?:τι|ποιο) ποσοστο ειναι (?:το |τα )?/, "wie viel prozent sind "], [/^(?:μοιρασε|διαιρεσε|χωρισε) (?:το |τα )?(.+) (?:σε|με|δια|στα) (?:το )?(.+)$/, "$1 durch $2"], [/(?:απο|αναμεσα σε|μεταξυ)(?: το)? (\d+) (?:μεχρι|ωσ|εωσ|και)(?: το)? (\d+)$/, "zwischen $1 und $2"], [/^με (\d+(?:,\d+)?) λιτρα (.+)$/, "$1 λιτρα $2"]],
      tr: {
        ποσο: "wie viel", ποσα: "wie viel", ποσεσ: "wie viel", ποσοι: "wie viel", τι: "was", ειναι: "sind", κανει: "macht", κανουν: "macht", "ποσο κανει": "wie viel ist", "ποσο κανουν": "wie viel sind", "ποσο ειναι": "wie viel ist", "ποσο ειναι το": "wie viel ist", υπολογισε: "berechne", "υπολογισε μου": "berechne", μετατροπη: "", μετατρεψε: "", εχει: "", εχουν: "", ειχε: "",
        ο: "", η: "", το: "", τα: "", οι: "", μου: "", πεσ: "", παρακαλω: "", περιπου: "", ακριβωσ: "", πωσ: "wie", θα: "", να: "", χρειαζομαι: "brauche ich", χρειαζεται: "brauche ich", χρειαζομαστε: "brauche ich", θελω: "brauche ich", βραζω: "koche ich", βαζω: "nehme ich", μαγειρευω: "koche ich",
        ενα: "ein", μια: "ein", ενασ: "ein", εναν: "ein", "ενα μισο": "0.5", "μιαμιση": "1.5", "ενα και μισο": "1.5", "δυομισι": "2.5", "ενα τεταρτο": "0.25", σε: "in", στα: "in", στο: "in", στη: "in", στην: "in", ωσ: "in", απο: "von", του: "von", των: "von", τησ: "von", για: "fur", ανα: "pro", και: "und", μετα: "dann", ανθρωπουσ: "personen",
        επι: "mal", φορεσ: "mal", "φορεσ το": "mal", δια: "durch", "δια του": "durch", "διαιρεμενο με": "durch", συν: "plus", μειον: "minus", πλην: "minus", "εισ την": "hoch", "υψωμενο στην": "hoch", "στη δυναμη": "hoch", "στο τετραγωνο": "zum quadrat", "ριζα του": "wurzel aus", "τετραγωνικη ριζα του": "wurzel aus", "η ριζα του": "wurzel aus", "η τετραγωνικη ριζα του": "wurzel aus",
        "τοισ εκατο": "prozent", με: "mit", εκπτωση: "rabatt", ατομα: "personen", ατομο: "person", καλεσμενουσ: "gaste", μεριδεσ: "portionen", παιδια: "personen",
        ρυζι: "reis", μακαρονια: "nudeln", ζυμαρικα: "nudeln", σπαγγετι: "spaghetti", πατατεσ: "kartoffeln", κρεασ: "fleisch", λαχανικα: "gemuse", μακαρονοσαλατα: "nudelsalat", πατατοσαλατα: "kartoffelsalat", σαλατα: "blattsalat", σουπα: "suppe",
        ζαχαρη: "zucker", αλευρι: "mehl", βουτυρο: "butter", λαδι: "ol", αλατι: "salz", ζυγιζουν: "wiegen", ζυγιζει: "wiegt",
        "κορωνα η γραμματα": "kopf oder zahl", "κορωνα γραμματα": "kopf oder zahl", "ριξε ενα νομισμα": "wirf eine munze", "ριξε νομισμα": "wirf eine munze", "ριξε ενα ζαρι": "wurfel", "ριξε ζαρι": "wurfel", "ριξε το ζαρι": "wurfel", "ριξε τα ζαρια": "wurfel", ζαρι: "wurfel", διαλεξε: "wahle", δωσε: "gib", "δωσε μου": "gib mir", "πεσ μου": "sag mir", αριθμο: "zahl", "εναν αριθμο": "zahl"
      },
      un: {
        mm: ["χιλιοστό", "χιλιοστά", "mm|χιλιοστο|χιλιοστα"], cm: ["εκατοστό", "εκατοστά", "cm|εκατοστο|εκατοστα|ποντοι"], m: ["μέτρο", "μέτρα", "m|μετρο|μετρα"], km: ["χιλιόμετρο", "χιλιόμετρα", "km|χλμ|χιλιομετρο|χιλιομετρα"], zoll: ["ίντσα", "ίντσες", "ιντσα|ιντσεσ"], fuss: ["πόδι", "πόδια", "ποδι|ποδια|ft"], yard: ["γιάρδα", "γιάρδες", "γιαρδα|γιαρδεσ"], meile: ["μίλι", "μίλια", "μιλι|μιλια"], seemeile: ["ναυτικό μίλι", "ναυτικά μίλια", "ναυτικο μιλι|ναυτικα μιλια"],
        mg: ["μιλιγκράμ", "μιλιγκράμ", "mg|μιλιγκραμ"], g: ["γραμμάριο", "γραμμάρια", "g|γρ|γραμμαριο|γραμμαρια"], kg: ["κιλό", "κιλά", "kg|κιλο|κιλα"], tonne: ["τόνος", "τόνοι", "τονοσ|τονοι|τονουσ"], lbs: ["λίβρα", "λίβρες", "λιβρα|λιβρεσ|lbs?"], unze: ["ουγγιά", "ουγγιές", "ουγγια|ουγγιεσ|oz"],
        ml: ["ml", "ml", "ml|χιλιοστολιτρα|χιλιοστολιτρο"], l: ["λίτρο", "λίτρα", "l|λιτρο|λιτρα"], m3: ["κυβικό μέτρο", "κυβικά μέτρα", "m3|κυβικο(?: μετρο)?|κυβικα(?: μετρα)?"], el: ["κουταλιά της σούπας", "κουταλιές της σούπας", "(?:κουταλια|κουταλιεσ)(?: τησ σουπασ)?"], tl: ["κουταλάκι του γλυκού", "κουταλάκια του γλυκού", "(?:κουταλακι|κουταλακια)(?: του γλυκου)?"], tasse: ["φλιτζάνι", "φλιτζάνια", "φλιτζανι|φλιτζανια|κουπα|κουπεσ"], gallone: ["γαλόνι ΗΠΑ", "γαλόνια ΗΠΑ", "γαλονι|γαλονια"],
        m2: ["τετραγωνικό μέτρο", "τετραγωνικά μέτρα", "m2|τμ|τετραγωνικο(?: μετρο)?|τετραγωνικα(?: μετρα)?"], ha: ["εκτάριο", "εκτάρια", "ha|εκταριο|εκταρια"], km2: ["τετραγωνικό χιλιόμετρο", "τετραγωνικά χιλιόμετρα", "km2|τετραγωνικο χιλιομετρο|τετραγωνικα χιλιομετρα"],
        sekunde: ["δευτερόλεπτο", "δευτερόλεπτα", "δευτερολεπτο|δευτερολεπτα"], minute: ["λεπτό", "λεπτά", "λεπτο|λεπτα"], stunde: ["ώρα", "ώρες", "ωρα|ωρεσ"], tag: ["μέρα", "μέρες", "μερα|μερεσ|ημερα|ημερεσ"], woche: ["εβδομάδα", "εβδομάδες", "εβδομαδα|εβδομαδεσ|βδομαδα|βδομαδεσ"], monat: ["μήνας", "μήνες", "μηνασ|μηνεσ|μηνα"], jahr: ["χρόνος", "χρόνια", "χρονοσ|χρονια|χρονο|ετοσ|ετη"],
        mb: ["megabyte", "megabyte", "mb"], gb: ["gigabyte", "gigabyte", "gb"], tb: ["terabyte", "terabyte", "tb"], "km h": ["χλμ/ώρα", "χλμ/ώρα", "km h|km/h|χλμ/ωρα|χλμ την ωρα|χιλιομετρα την ωρα"], mph: ["μίλια την ώρα", "μίλια την ώρα", "mph|μιλια την ωρα"],
        kcal: ["θερμίδα", "θερμίδες", "kcal|θερμιδεσ|θερμιδα"], kj: ["kilojoule", "kilojoule", "kj"], kw: ["κιλοβάτ", "κιλοβάτ", "kw|κιλοβατ"], ps: ["ίππος", "ίπποι", "ιπποι|ιππουσ|ιπποσ|ps|hp|αλογα"], "grad celsius": ["βαθμός Κελσίου", "βαθμοί Κελσίου", "(?:βαθμοι |βαθμουσ |grad )?(?:κελσιου|celsius|c)"], "grad fahrenheit": ["βαθμός Φαρενάιτ", "βαθμοί Φαρενάιτ", "(?:βαθμοι |βαθμουσ |grad )?(?:φαρεναιτ|fahrenheit|f)"]
      },
      rootT: "Η ρίζα του {a} είναι {b}.", pctOf: "Το {p} τοις εκατό του {a} είναι {b}.", pctUp: "{a} συν {p} τοις εκατό είναι {b}.", pctDown: "{a} μείον {p} τοις εκατό είναι {b}. Κερδίζεις {c}.", pctIs: "Το {a} είναι το {p} τοις εκατό του {b}.",
      perT: "Για {n} άτομα περίπου {a}.", scale: "Για {n} άτομα χρειάζεσαι {a}.", spoonT: "{a} είναι περίπου {b} γραμμάρια.", fuel: "Είναι περίπου {a} λίτρα στα 100 χιλιόμετρα.",
      per: { reis: "ξερό ρύζι για συνοδευτικό", nudeln: "ξερά ζυμαρικά για κυρίως πιάτο", spaghetti: "ξερά σπαγγέτι για κυρίως πιάτο", kartoffeln: "πατάτες για συνοδευτικό", fleisch: "κρέας χωρίς κόκαλα", gemuse: "λαχανικά για συνοδευτικό", nudelsalat: "μακαρονοσαλάτα", kartoffelsalat: "πατατοσαλάτα", blattsalat: "πράσινη σαλάτα για συνοδευτικό", suppe: "σούπα για κυρίως πιάτο" },
      spoon: { zucker: "ζάχαρη", mehl: "αλεύρι", butter: "βούτυρο", ol: "λάδι", salz: "αλάτι" },
      to: " με ", kilo: " κιλά", gram: " γραμμάρια", litre: " λίτρα", ml: " ml", coin: ["Κορώνα!", "Γράμματα!"], dieT: "Έφερες {n}.", randT: "Διαλέγω το {n}."
    },
    es: {
      dec: ",", loc: "es-ES", and: " y ", is: "{a} son {b}.", is1: "{a} es {b}.", about: "aproximadamente ", equals: "Da {b}.",
      num: { cero: 0, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, veinte: 20, treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, cien: 100, mil: 1000, medio: 0.5, media: 0.5, docena: 12 },
      cur: [["euros?|eur|€", "{b} euros"], ["dolares|dolar|usd|\\$", "{b} dólares"]],
      rx: [[/^(?:cuanto (?:es|son) )?(?:un )?(?:descuento del )?(\d+(?:,\d+)?) ?(?:%|por ciento) (?:de descuento |de rebaja )(?:en|de|sobre|a) /, "$1 prozent rabatt auf "], [/^(?:cuanto (?:es|son) )?(?:un )?descuento del (\d+(?:,\d+)?) ?(?:%|por ciento) (?:en|de|sobre|a) /, "$1 prozent rabatt auf "], [/^que (?:porcentaje|tanto por ciento) (?:es|son) (?:el )?(.+?) de (?:los |las )?(.+)$/, "wie viel prozent sind $1 von $2"], [/^(?:cuanto (?:es|son) )?el (\d+(?:,\d+)?) ?(?:%|por ciento) de /, "$1 prozent von "], [/^(?:divide|reparte) (.+) (?:entre|por) (.+)$/, "$1 durch $2"], [/entre (?:el )?(\d+) y (?:el )?(\d+)$/, "zwischen $1 und $2"], [/ entre (\d)/, " durch $1"]],
      tr: {
        cuanto: "wie viel", cuanta: "wie viel", cuantos: "wie viel", cuantas: "wie viel", que: "was", es: "ist", son: "sind", hacen: "macht", da: "macht", dan: "macht", "cuanto es": "wie viel ist", "cuanto son": "wie viel sind", "cuanto da": "wie viel ist", "cuantos son": "wie viel sind", calcula: "berechne", "calcula me": "berechne", calculame: "berechne", convierte: "", convertir: "", pasa: "", hay: "", tiene: "", tienen: "",
        el: "", la: "", los: "", las: "", lo: "", me: "", por_favor: "", "por favor": "", exactamente: "", aproximadamente: "", necesito: "brauche ich", hace_falta: "brauche ich", "hacen falta": "brauche ich", necesitamos: "brauche ich", se_necesita: "brauche ich", cuezo: "koche ich", cocino: "koche ich", pongo: "nehme ich", echo: "nehme ich",
        un: "ein", una: "ein", "uno y medio": "1.5", "una y media": "1.5", "un cuarto de": "0.25", en: "in", a: "in", de: "von", del: "von", para: "fur", y: "und", luego: "dann",
        por: "mal", veces: "mal", "multiplicado por": "mal", "dividido entre": "durch", "dividido por": "durch", mas: "plus", menos: "minus", "elevado a": "hoch", "al cuadrado": "zum quadrat", "al cubo": "hoch 3", "raiz cuadrada de": "wurzel aus", "la raiz cuadrada de": "wurzel aus", "raiz de": "wurzel aus", "la raiz de": "wurzel aus",
        "por ciento": "prozent", con: "mit", descuento: "rabatt", "de descuento": "rabatt",
        personas: "personen", persona: "person", invitados: "gaste", raciones: "portionen", porciones: "portionen", adultos: "erwachsene",
        arroz: "reis", pasta: "nudeln", macarrones: "nudeln", espaguetis: "spaghetti", patatas: "kartoffeln", papas: "kartoffeln", carne: "fleisch", "carne para barbacoa": "grillfleisch", "carne para la barbacoa": "grillfleisch", verdura: "gemuse", verduras: "gemuse", "ensalada de pasta": "nudelsalat", "ensalada de patata": "kartoffelsalat", "ensalada de patatas": "kartoffelsalat", ensalada: "blattsalat", sopa: "suppe",
        azucar: "zucker", harina: "mehl", mantequilla: "butter", aceite: "ol", sal: "salz", pesan: "wiegen", pesa: "wiegt",
        "cara o cruz": "kopf oder zahl", "lanza una moneda": "wirf eine munze", "tira una moneda": "wirf eine munze", "lanza un dado": "wurfel", "tira un dado": "wurfel", "tira el dado": "wurfel", "tira los dados": "wurfel", dado: "wurfel", elige: "wahle", di: "sag", dime: "sag mir", dame: "gib mir", numero: "zahl"
      },
      un: {
        mm: ["milímetro", "milímetros", "mm|milimetros?"], cm: ["centímetro", "centímetros", "cm|centimetros?"], m: ["metro", "metros", "m|metros?"], km: ["kilómetro", "kilómetros", "km|kms|kilometros?"], zoll: ["pulgada", "pulgadas", "pulgadas?"], fuss: ["pie", "pies", "pies?|ft"], yard: ["yarda", "yardas", "yardas?"], meile: ["milla", "millas", "millas?"], seemeile: ["milla náutica", "millas náuticas", "millas? nauticas?"],
        mg: ["miligramo", "miligramos", "mg|miligramos?"], g: ["gramo", "gramos", "g|gr|gramos?"], kg: ["kilo", "kilos", "kg|kilos?|kilogramos?"], tonne: ["tonelada", "toneladas", "toneladas?"], lbs: ["libra", "libras", "libras?|lbs?"], unze: ["onza", "onzas", "onzas?|oz"],
        ml: ["mililitro", "mililitros", "ml|mililitros?"], cl: ["centilitro", "centilitros", "cl|centilitros?"], dl: ["decilitro", "decilitros", "dl"], l: ["litro", "litros", "l|litros?"], m3: ["metro cúbico", "metros cúbicos", "m3|metros? cubicos?"], el: ["cucharada", "cucharadas", "cucharadas?(?: soperas?)?"], tl: ["cucharadita", "cucharaditas", "cucharaditas?"], tasse: ["taza", "tazas", "tazas?"], gallone: ["galón (EE. UU.)", "galones (EE. UU.)", "galon|galones"],
        m2: ["metro cuadrado", "metros cuadrados", "m2|metros? cuadrados?"], ha: ["hectárea", "hectáreas", "ha|hectareas?"], km2: ["kilómetro cuadrado", "kilómetros cuadrados", "km2|kilometros? cuadrados?"],
        sekunde: ["segundo", "segundos", "segundos?"], minute: ["minuto", "minutos", "min|minutos?"], stunde: ["hora", "horas", "horas?"], tag: ["día", "días", "dias?"], woche: ["semana", "semanas", "semanas?"], monat: ["mes", "meses", "mes|meses"], jahr: ["año", "años", "anos?"],
        mb: ["megabyte", "megabytes", "mb|megabytes?"], gb: ["gigabyte", "gigabytes", "gb|gigabytes?"], tb: ["terabyte", "terabytes", "tb|terabytes?"], "km h": ["km/h", "km/h", "km h|kmh|km/h|kilometros por hora"], mph: ["millas por hora", "millas por hora", "mph|millas por hora"], "m s": ["metros por segundo", "metros por segundo", "m/s|metros por segundo"],
        kcal: ["caloría", "calorías", "kcal|calorias?"], kj: ["kilojulio", "kilojulios", "kj|kilojulios?"], kw: ["kilovatio", "kilovatios", "kw|kilovatios?"], ps: ["caballo (CV)", "caballos (CV)", "cv|caballos?|ps|hp"], "grad celsius": ["grado Celsius", "grados Celsius", "(?:grados? |grad )?(?:celsius|centigrados?|c)"], "grad fahrenheit": ["grado Fahrenheit", "grados Fahrenheit", "(?:grados? |grad )?(?:fahrenheit|f)"]
      },
      rootT: "La raíz cuadrada de {a} es {b}.", pctOf: "El {p} por ciento de {a} es {b}.", pctUp: "{a} más el {p} por ciento son {b}.", pctDown: "{a} menos el {p} por ciento son {b}. Ahorras {c}.", pctIs: "{a} es el {p} por ciento de {b}.",
      perT: "Para {n} personas, unos {a}.", scale: "Para {n} personas necesitas {a}.", ofT: "de ", spoonT: "{a} son unos {b} gramos.", fuel: "Son unos {a} litros a los 100 kilómetros.",
      per: { reis: "de arroz seco como guarnición", nudeln: "de pasta seca como plato principal", spaghetti: "de espaguetis secos como plato principal", kartoffeln: "de patatas como guarnición", fleisch: "de carne sin hueso", grillfleisch: "de carne", gemuse: "de verdura como guarnición", nudelsalat: "de ensalada de pasta", kartoffelsalat: "de ensalada de patata", blattsalat: "de ensalada verde como guarnición", suppe: "de sopa como plato principal" },
      spoon: { zucker: "de azúcar", mehl: "de harina", butter: "de mantequilla", ol: "de aceite", salz: "de sal" },
      to: " a ", kilo: " kilos", gram: " gramos", litre: " litros", ml: " ml", coin: ["¡Cara!", "¡Cruz!"], dieT: "Has sacado un {n}.", randT: "Elijo el {n}."
    },
    fr: {
      dec: ",", loc: "fr-FR", and: " et ", is: "{a} font {b}.", is1: "{a} fait {b}.", about: "environ ", equals: "Cela fait {b}.",
      num: { zero: 0, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, onze: 11, douze: 12, vingt: 20, trente: 30, quarante: 40, cinquante: 50, soixante: 60, cent: 100, mille: 1000, demi: 0.5, demie: 0.5, "demi-heure": 0.5, douzaine: 12 },
      cur: [["euros?|eur|€", "{b} euros"], ["dollars?|usd|\\$", "{b} dollars"]],
      rx: [[/^(?:combien (?:font|fait) )?(?:une )?(?:reduction|remise|rabais) de (\d+(?:,\d+)?) ?(?:%|pour ?cent) sur /, "$1 prozent rabatt auf "], [/^(?:combien (?:font|fait) )?(\d+(?:,\d+)?) ?(?:%|pour ?cent) de (?:reduction|remise|rabais) sur /, "$1 prozent rabatt auf "], [/^quel pourcentage (?:represente(?:nt)?|est|font) (.+?) (?:de|sur) (.+)$/, "wie viel prozent sind $1 von $2"], [/^(?:combien (?:font|fait) )?(\d+(?:,\d+)?) ?(?:%|pour ?cent) de /, "$1 prozent von "], [/^(?:divise|partage) (.+) (?:entre|par|en) (.+)$/, "$1 durch $2"], [/entre (\d+) et (\d+)$/, "zwischen $1 und $2"], [/d'oeufs?/, "oeuf"], [/d'huile/g, "de huile"], [/(^| )d'/g, "$1de "], [/(^| )l'/g, "$1la "]],
      tr: {
        combien: "wie viel", "combien de": "wie viel", "combien font": "wie viel sind", "combien fait": "wie viel ist", "quelle quantite de": "wie viel", quoi: "was", que: "was", est: "ist", sont: "sind", font: "sind", fait: "ist", calcule: "berechne", "calcule-moi": "berechne", convertis: "", convertir: "", "y a-t-il": "", "il y a": "", a: "in", ont: "",
        le: "", la: "", les: "", me: "", "s'il te plait": "", "s'il vous plait": "", exactement: "", environ: "", "me faut-il": "brauche ich", "faut-il": "brauche ich", "il faut": "brauche ich", "il me faut": "brauche ich", "ai-je besoin": "brauche ich", "j'ai besoin": "brauche ich", "je cuis": "koche ich", "je fais": "koche ich", "je mets": "nehme ich", "je prends": "nehme ich", "dois-je prevoir": "brauche ich", prevoir: "brauche ich", "faut-il prevoir": "brauche ich",
        un: "ein", une: "ein", "un et demi": "1.5", "une et demie": "1.5", "un quart de": "0.25", en: "in", dans: "in", de: "von", du: "von", des: "von", pour: "fur", et: "und", puis: "dann",
        fois: "mal", "multiplie par": "mal", "divise par": "durch", sur: "durch", plus: "plus", moins: "minus", "a la puissance": "hoch", puissance: "hoch", "au carre": "zum quadrat", "au cube": "hoch 3", "racine carree de": "wurzel aus", "la racine carree de": "wurzel aus", "racine de": "wurzel aus", "la racine de": "wurzel aus",
        "pour cent": "prozent", pourcent: "prozent", avec: "mit", "de reduction": "rabatt", "de remise": "rabatt",
        personnes: "personen", personne: "person", invites: "gaste", portions: "portionen", adultes: "erwachsene",
        riz: "reis", pates: "nudeln", nouilles: "nudeln", spaghettis: "spaghetti", spaghetti: "spaghetti", "pommes de terre": "kartoffeln", patates: "kartoffeln", viande: "fleisch", "viande pour le barbecue": "grillfleisch", "viande pour barbecue": "grillfleisch", "viande a griller": "grillfleisch", legumes: "gemuse", legume: "gemuse", "salade de pates": "nudelsalat", "salade de pommes de terre": "kartoffelsalat", salade: "blattsalat", soupe: "suppe",
        sucre: "zucker", farine: "mehl", beurre: "butter", huile: "ol", sel: "salz", pesent: "wiegen", pese: "wiegt",
        "pile ou face": "kopf oder zahl", "lance une piece": "wirf eine munze", "lancez une piece": "wirf eine munze", "lance un de": "wurfel", "lancez un de": "wurfel", "lance le de": "wurfel", "lance les des": "wurfel", choisis: "wahle", dis: "sag", "dis-moi": "sag mir", "donne-moi": "gib mir", nombre: "zahl", chiffre: "zahl"
      },
      un: {
        mm: ["millimètre", "millimètres", "mm|millimetres?"], cm: ["centimètre", "centimètres", "cm|centimetres?"], m: ["mètre", "mètres", "m|metres?"], km: ["kilomètre", "kilomètres", "km|kms|kilometres?"], zoll: ["pouce", "pouces", "pouces?"], fuss: ["pied", "pieds", "pieds?|ft"], yard: ["yard", "yards", "yards?"], meile: ["mile", "miles", "miles?"], seemeile: ["mille marin", "milles marins", "milles? marins?|milles? nautiques?"],
        mg: ["milligramme", "milligrammes", "mg|milligrammes?"], g: ["gramme", "grammes", "g|gr|grammes?"], kg: ["kilo", "kilos", "kg|kilos?|kilogrammes?"], tonne: ["tonne", "tonnes", "tonnes?"], lbs: ["livre anglaise", "livres anglaises", "livres? anglaises?|lbs?"], unze: ["once", "onces", "onces?|oz"],
        ml: ["millilitre", "millilitres", "ml|millilitres?"], cl: ["centilitre", "centilitres", "cl|centilitres?"], dl: ["décilitre", "décilitres", "dl|decilitres?"], l: ["litre", "litres", "l|litres?"], m3: ["mètre cube", "mètres cubes", "m3|metres? cubes?"], el: ["cuillère à soupe", "cuillères à soupe", "cuill?eres? a soupe|cuillerees? a soupe|cas|c a s"], tl: ["cuillère à café", "cuillères à café", "cuill?eres? a cafe|cuillerees? a cafe|cac|c a c"], tasse: ["tasse", "tasses", "tasses?"], gallone: ["gallon (US)", "gallons (US)", "gallons?"],
        m2: ["mètre carré", "mètres carrés", "m2|metres? carres?"], ha: ["hectare", "hectares", "ha|hectares?"], km2: ["kilomètre carré", "kilomètres carrés", "km2|kilometres? carres?"],
        sekunde: ["seconde", "secondes", "secondes?"], minute: ["minute", "minutes", "min|minutes?"], stunde: ["heure", "heures", "heures?"], tag: ["jour", "jours", "jours?"], woche: ["semaine", "semaines", "semaines?"], monat: ["mois", "mois", "mois"], jahr: ["an", "ans", "ans?|annees?"],
        mb: ["mégaoctet", "mégaoctets", "mo|mb|megaoctets?"], gb: ["gigaoctet", "gigaoctets", "go|gb|gigaoctets?"], tb: ["téraoctet", "téraoctets", "to|tb|teraoctets?"], "km h": ["km/h", "km/h", "km h|kmh|km/h|kilometres? (?:par heure|heure)|kilometres?-heure"], mph: ["miles par heure", "miles par heure", "mph|miles par heure"], "m s": ["mètres par seconde", "mètres par seconde", "m/s|metres par seconde"],
        kcal: ["calorie", "calories", "kcal|calories?"], kj: ["kilojoule", "kilojoules", "kj|kilojoules?"], kw: ["kilowatt", "kilowatts", "kw|kilowatts?"], ps: ["cheval (ch)", "chevaux (ch)", "ch|cv|cheval|chevaux|hp"], "grad celsius": ["degré Celsius", "degrés Celsius", "(?:degres? |grad )?(?:celsius|c)"], "grad fahrenheit": ["degré Fahrenheit", "degrés Fahrenheit", "(?:degres? |grad )?(?:fahrenheit|f)"]
      },
      rootT: "La racine carrée de {a} est {b}.", pctOf: "{p} pour cent de {a} font {b}.", pctUp: "{a} plus {p} pour cent font {b}.", pctDown: "{a} moins {p} pour cent font {b}. Vous économisez {c}.", pctIs: "{a} représente {p} pour cent de {b}.",
      perT: "Pour {n} personnes, environ {a}.", scale: "Pour {n} personnes, il vous faut {a}.", ofT: "de ", spoonT: "{a} font environ {b} grammes.", fuel: "Cela fait environ {a} litres aux 100 kilomètres.",
      per: { reis: "de riz sec en accompagnement", nudeln: "de pâtes sèches en plat principal", spaghetti: "de spaghettis secs en plat principal", kartoffeln: "de pommes de terre en accompagnement", fleisch: "de viande sans os", grillfleisch: "de viande", gemuse: "de légumes en accompagnement", nudelsalat: "de salade de pâtes", kartoffelsalat: "de salade de pommes de terre", blattsalat: "de salade verte en accompagnement", suppe: "de soupe en plat principal" },
      spoon: { zucker: "de sucre", mehl: "de farine", butter: "de beurre", ol: "d’huile", salz: "de sel" },
      to: " à ", kilo: " kilos", gram: " grammes", litre: " litres", ml: " ml", coin: ["Pile !", "Face !"], dieT: "Vous avez fait un {n}.", randT: "Je choisis le {n}."
    },
    it: {
      dec: ",", loc: "it-IT", and: " e ", is: "{a} sono {b}.", is1: "{a} è {b}.", about: "circa ", equals: "Fa {b}.",
      num: { zero: 0, due: 2, tre: 3, quattro: 4, cinque: 5, sei: 6, sette: 7, otto: 8, nove: 9, dieci: 10, undici: 11, dodici: 12, venti: 20, trenta: 30, quaranta: 40, cinquanta: 50, sessanta: 60, cento: 100, mille: 1000, mezzo: 0.5, mezza: 0.5, "mezz'ora": 0.5, dozzina: 12 },
      cur: [["euro|eur|€", "{b} euro"], ["dollari|dollaro|usd|\\$", "{b} dollari"]],
      rx: [[/(\d) per (?=\d)/g, "$1 mal "], [/^(?:quanto (?:fa|e) )?(?:uno |lo )?sconto del(?: |l'|l )(\d+(?:,\d+)?) ?(?:%|per ?cento) su /, "$1 prozent rabatt auf "], [/^(?:quanto (?:fa|e) )?(?:il )?(\d+(?:,\d+)?) ?(?:%|per ?cento) di sconto su /, "$1 prozent rabatt auf "], [/^che percentuale (?:e|sono|rappresenta) (.+?) (?:di|su) (.+)$/, "wie viel prozent sind $1 von $2"], [/^(?:quanto (?:fa|e) )?(?:il |l')?(\d+(?:,\d+)?) ?(?:%|per ?cento) di /, "$1 prozent von "], [/^dividi (.+) (?:per|in|tra|fra) (.+)$/, "$1 durch $2"], [/(?:tra|fra) (\d+) e (\d+)$/, "zwischen $1 und $2"], [/quant'e /, "quanto e "], [/d'olio/g, "di olio"], [/(^| )l'/g, "$1la "]],
      tr: {
        quanto: "wie viel", quanta: "wie viel", quanti: "wie viel", quante: "wie viel", "quanto fa": "wie viel ist", "quanto fanno": "wie viel sind", "quanto e": "wie viel ist", "quanti sono": "wie viel sind", "quante sono": "wie viel sind", cosa: "was", "che cosa": "was", e: "und", sono: "sind", fa: "macht", fanno: "macht", calcola: "berechne", calcolami: "berechne", converti: "", convertire: "", "ci sono": "", "c'e": "", ha: "", hanno: "",
        il: "", lo: "", la: "", i: "", gli: "", le: "", mi: "", "per favore": "", esattamente: "", circa: "", "mi serve": "brauche ich", "mi servono": "brauche ich", serve: "brauche ich", servono: "brauche ich", "ci vuole": "brauche ich", "ci vogliono": "brauche ich", "ho bisogno di": "brauche ich", occorre: "brauche ich", occorrono: "brauche ich", cuocio: "koche ich", cucino: "koche ich", metto: "nehme ich", uso: "nehme ich",
        un: "ein", uno: "ein", una: "ein", "uno e mezzo": "1.5", "una e mezza": "1.5", "un quarto di": "0.25", in: "in", a: "in", di: "von", del: "von", dei: "von", della: "von", per: "fur", poi: "dann",
        volte: "mal", "moltiplicato per": "mal", "diviso per": "durch", diviso: "durch", piu: "plus", meno: "minus", "alla potenza di": "hoch", "al quadrato": "zum quadrat", "al cubo": "hoch 3", "radice quadrata di": "wurzel aus", "la radice quadrata di": "wurzel aus", "radice di": "wurzel aus", "la radice di": "wurzel aus",
        "per cento": "prozent", percento: "prozent", con: "mit", "di sconto": "rabatt", sconto: "rabatt",
        persone: "personen", persona: "person", ospiti: "gaste", invitati: "gaste", porzioni: "portionen", adulti: "erwachsene",
        riso: "reis", pasta: "nudeln", maccheroni: "nudeln", spaghetti: "spaghetti", patate: "kartoffeln", carne: "fleisch", "carne per la grigliata": "grillfleisch", "carne alla griglia": "grillfleisch", "carne per il barbecue": "grillfleisch", verdura: "gemuse", verdure: "gemuse", "insalata di pasta": "nudelsalat", "insalata di patate": "kartoffelsalat", insalata: "blattsalat", zuppa: "suppe", minestra: "suppe",
        zucchero: "zucker", farina: "mehl", burro: "butter", olio: "ol", sale: "salz", pesano: "wiegen", pesa: "wiegt",
        "testa o croce": "kopf oder zahl", "lancia una moneta": "wirf eine munze", "lancia un dado": "wurfel", "tira un dado": "wurfel", "tira il dado": "wurfel", "tira i dadi": "wurfel", scegli: "wahle", dimmi: "sag mir", dammi: "gib mir", numero: "zahl"
      },
      un: {
        mm: ["millimetro", "millimetri", "mm|millimetr[oi]"], cm: ["centimetro", "centimetri", "cm|centimetr[oi]"], m: ["metro", "metri", "m|metr[oi]"], km: ["chilometro", "chilometri", "km|kms|chilometr[oi]"], zoll: ["pollice", "pollici", "pollic[ei]"], fuss: ["piede", "piedi", "pied[ei]|ft"], yard: ["iarda", "iarde", "iard[ae]|yards?"], meile: ["miglio", "miglia", "migli[oa]"], seemeile: ["miglio marino", "miglia marine", "migli[oa] (?:marin[oe]|nautic(?:o|he))"],
        mg: ["milligrammo", "milligrammi", "mg|milligramm[oi]"], g: ["grammo", "grammi", "g|gr|gramm[oi]"], kg: ["chilo", "chili", "kg|chil[oi]|chilogramm[oi]"], tonne: ["tonnellata", "tonnellate", "tonnellat[ae]"], lbs: ["libbra", "libbre", "libbr[ae]|lbs?"], unze: ["oncia", "once", "oncia|once|oz"],
        ml: ["millilitro", "millilitri", "ml|millilitr[oi]"], cl: ["centilitro", "centilitri", "cl|centilitr[oi]"], dl: ["decilitro", "decilitri", "dl|decilitr[oi]"], l: ["litro", "litri", "l|litr[oi]"], m3: ["metro cubo", "metri cubi", "m3|metr[oi] cub[oi]"], el: ["cucchiaio", "cucchiai", "cucchiai?o?(?: da (?:tavola|minestra))?"], tl: ["cucchiaino", "cucchiaini", "cucchiain[oi](?: da (?:te|caffe))?"], tasse: ["tazza", "tazze", "tazz[ae]"], gallone: ["gallone (US)", "galloni (US)", "gallon[ei]"],
        m2: ["metro quadrato", "metri quadrati", "m2|mq|metr[oi] quadr(?:at)?[oi]"], ha: ["ettaro", "ettari", "ha|ettar[oi]"], km2: ["chilometro quadrato", "chilometri quadrati", "km2|chilometr[oi] quadrat[oi]"],
        sekunde: ["secondo", "secondi", "second[oi]"], minute: ["minuto", "minuti", "min|minut[oi]"], stunde: ["ora", "ore", "or[ae]"], tag: ["giorno", "giorni", "giorn[oi]"], woche: ["settimana", "settimane", "settiman[ae]"], monat: ["mese", "mesi", "mes[ei]"], jahr: ["anno", "anni", "ann[oi]"],
        mb: ["megabyte", "megabyte", "mb|mega(?:byte)?"], gb: ["gigabyte", "gigabyte", "gb|giga(?:byte)?"], tb: ["terabyte", "terabyte", "tb|tera(?:byte)?"], "km h": ["km/h", "km/h", "km h|kmh|km/h|chilometr[oi] (?:all'ora|orar[oi]|all ora)"], mph: ["miglia all’ora", "miglia all’ora", "mph|miglia (?:all'ora|orarie|all ora)"], "m s": ["metri al secondo", "metri al secondo", "m/s|metri al secondo"],
        kcal: ["caloria", "calorie", "kcal|calori[ae]"], kj: ["kilojoule", "kilojoule", "kj|kilojoules?"], kw: ["kilowatt", "kilowatt", "kw|kilowatts?|chilowatt"], ps: ["cavallo (CV)", "cavalli (CV)", "cv|cavall[oi]"], "grad celsius": ["grado Celsius", "gradi Celsius", "(?:grad[oi] )?(?:celsius|c|centigradi)"], "grad fahrenheit": ["grado Fahrenheit", "gradi Fahrenheit", "(?:grad[oi] )?(?:fahrenheit|f)"]
      },
      rootT: "La radice quadrata di {a} è {b}.", pctOf: "{p} per cento di {a} fa {b}.", pctUp: "{a} più {p} per cento fa {b}.", pctDown: "{a} meno {p} per cento fa {b}. Risparmi {c}.", pctIs: "{a} è il {p} per cento di {b}.",
      perT: "Per {n} persone, circa {a}.", scale: "Per {n} persone ti servono {a}.", ofT: "di ", spoonT: "{a} sono circa {b} grammi.", fuel: "Sono circa {a} litri ogni 100 chilometri.",
      per: { reis: "di riso secco come contorno", nudeln: "di pasta secca come piatto principale", spaghetti: "di spaghetti secchi come piatto principale", kartoffeln: "di patate come contorno", fleisch: "di carne senza osso", grillfleisch: "di carne", gemuse: "di verdura come contorno", nudelsalat: "di insalata di pasta", kartoffelsalat: "di insalata di patate", blattsalat: "di insalata verde come contorno", suppe: "di zuppa come piatto principale" },
      spoon: { zucker: "di zucchero", mehl: "di farina", butter: "di burro", ol: "d’olio", salz: "di sale" },
      to: " fino a ", kilo: " chili", gram: " grammi", litre: " litri", ml: " ml", coin: ["Testa!", "Croce!"], dieT: "Hai tirato un {n}.", randT: "Scelgo il {n}."
    },
    nl: {
      dec: ",", loc: "nl-NL", and: " en ", is: "{a} is {b}.", is1: "{a} is {b}.", about: "ongeveer ", equals: "Dat is {b}.",
      num: { nul: 0, twee: 2, drie: 3, vier: 4, vijf: 5, zes: 6, zeven: 7, acht: 8, negen: 9, tien: 10, elf: 11, twaalf: 12, twintig: 20, dertig: 30, veertig: 40, vijftig: 50, zestig: 60, honderd: 100, duizend: 1000, half: 0.5, halve: 0.5, dozijn: 12 },
      cur: [["euro'?s?|eur|€", "{b} euro"], ["dollars?|usd|\\$", "{b} dollar"]],
      rx: [[/^(?:hoeveel is |wat is )?(\d+(?:,\d+)?) ?(?:%|procent) korting (?:op|van|over) /, "$1 prozent rabatt auf "], [/^(?:hoeveel is |wat is )?(\d+(?:,\d+)?) ?(?:%|procent) van /, "$1 prozent von "], [/^(?:hoeveel|welk|wat voor) (?:procent|percentage) is (.+?) van (.+)$/, "wie viel prozent sind $1 von $2"], [/^(?:deel|verdeel) (.+) (?:door|over|onder) (.+)$/, "$1 durch $2"], [/(?:tussen|van) (\d+) (?:en|tot) (\d+)$/, "zwischen $1 und $2"]],
      tr: {
        hoeveel: "wie viel", "hoeveel is": "wie viel ist", "hoeveel zijn": "wie viel sind", wat: "was", "wat is": "was ist", en: "und", is: "ist", zijn: "sind", maakt: "macht", bereken: "berechne", "reken uit": "berechne", "omrekenen": "", "reken om": "", omgerekend: "", gaan: "", "gaan er": "", er: "", heeft: "", hebben: "", zitten: "", "zitten er": "", zit: "",
        het: "", de: "", me: "", alsjeblieft: "", precies: "", ongeveer: "", "heb ik nodig": "brauche ich", "heb je nodig": "brauche ich", "heb ik": "brauche ich", nodig: "", "moet ik koken": "koche ich", "kook ik": "koche ich", "neem ik": "nehme ich", "gebruik ik": "nehme ich", moet: "", ik: "ich",
        een: "ein", "anderhalf": "1.5", anderhalve: "1.5", "een half": "0.5", "een halve": "0.5", "een kwart": "0.25", "in": "in", naar: "in", van: "von", voor: "fur", per: "pro", op: "auf", dan: "dann",
        keer: "mal", maal: "mal", "vermenigvuldigd met": "mal", "gedeeld door": "durch", plus: "plus", min: "minus", "tot de macht": "hoch", kwadraat: "zum quadrat", "in het kwadraat": "zum quadrat", "tot de derde": "hoch 3", "wortel van": "wurzel aus", "de wortel van": "wurzel aus", "wortel uit": "wurzel aus", "vierkantswortel van": "wurzel aus", "de vierkantswortel van": "wurzel aus",
        procent: "prozent", met: "mit", korting: "rabatt",
        personen: "personen", persoon: "person", mensen: "personen", gasten: "gaste", porties: "portionen", volwassenen: "erwachsene",
        rijst: "reis", pasta: "nudeln", macaroni: "nudeln", spaghetti: "spaghetti", aardappelen: "kartoffeln", aardappels: "kartoffeln", vlees: "fleisch", barbecuevlees: "grillfleisch", "vlees voor de barbecue": "grillfleisch", groente: "gemuse", groenten: "gemuse", pastasalade: "nudelsalat", aardappelsalade: "kartoffelsalat", sla: "blattsalat", salade: "blattsalat", soep: "suppe",
        suiker: "zucker", meel: "mehl", bloem: "mehl", boter: "butter", olie: "ol", zout: "salz", wegen: "wiegen", weegt: "wiegt",
        "kop of munt": "kopf oder zahl", "gooi een munt": "wirf eine munze", "gooi een muntje op": "wirf eine munze", "gooi een dobbelsteen": "wurfel", "gooi de dobbelsteen": "wurfel", dobbelsteen: "wurfel", kies: "wahle", zeg: "sag mir", "geef me": "gib mir", getal: "zahl", nummer: "zahl"
      },
      un: {
        mm: ["millimeter", "millimeter", "mm|millimeters?"], cm: ["centimeter", "centimeter", "cm|centimeters?"], m: ["meter", "meter", "m|meters?"], km: ["kilometer", "kilometer", "km|kms|kilometers?"], zoll: ["inch", "inch", "inch(?:es)?|duim"], fuss: ["voet", "voet", "voet|ft"], yard: ["yard", "yard", "yards?"], meile: ["mijl", "mijl", "mijl(?:en)?"], seemeile: ["zeemijl", "zeemijl", "zeemijl(?:en)?"],
        mg: ["milligram", "milligram", "mg|milligram"], g: ["gram", "gram", "g|gr|gram"], kg: ["kilo", "kilo", "kg|kilo(?:'?s|gram)?"], tonne: ["ton", "ton", "ton(?:nen)?"], lbs: ["lb", "lbs", "lbs?"], unze: ["ounce", "ounce", "oz|ounces?|ons"],
        ml: ["milliliter", "milliliter", "ml|milliliters?"], cl: ["centiliter", "centiliter", "cl|centiliters?"], dl: ["deciliter", "deciliter", "dl|deciliters?"], l: ["liter", "liter", "l|liters?"], m3: ["kubieke meter", "kubieke meter", "m3|kuub|kubieke meters?"], el: ["eetlepel", "eetlepels", "el|eetlepels?"], tl: ["theelepel", "theelepels", "tl|theelepels?"], tasse: ["kopje", "kopjes", "kopjes?|kop(?:pen)?"], gallone: ["gallon (VS)", "gallon (VS)", "gallons?"],
        m2: ["vierkante meter", "vierkante meter", "m2|vierkante meters?"], ha: ["hectare", "hectare", "ha|hectares?"], km2: ["vierkante kilometer", "vierkante kilometer", "km2|vierkante kilometers?"],
        sekunde: ["seconde", "seconden", "seconden?|sec"], minute: ["minuut", "minuten", "minuut|minuten"], stunde: ["uur", "uur", "uur|uren"], tag: ["dag", "dagen", "dag(?:en)?"], woche: ["week", "weken", "week|weken"], monat: ["maand", "maanden", "maand(?:en)?"], jahr: ["jaar", "jaar", "jaar|jaren"],
        mb: ["megabyte", "megabyte", "mb|mega(?:bytes?)?"], gb: ["gigabyte", "gigabyte", "gb|giga(?:bytes?)?"], tb: ["terabyte", "terabyte", "tb|tera(?:bytes?)?"], "km h": ["km/u", "km/u", "km h|kmh|km/h|km/u|km u|kilometer per uur"], mph: ["mijl per uur", "mijl per uur", "mph|mijl per uur"], "m s": ["meter per seconde", "meter per seconde", "m/s|meter per seconde"],
        kcal: ["calorie", "calorieën", "kcal|calorie(?:en|s)?"], kj: ["kilojoule", "kilojoule", "kj|kilojoules?"], kw: ["kilowatt", "kilowatt", "kw|kilowatts?"], ps: ["pk", "pk", "pk|paardenkracht(?:en)?"], "grad celsius": ["graad Celsius", "graden Celsius", "(?:gra(?:ad|den) )?(?:celsius|c)"], "grad fahrenheit": ["graad Fahrenheit", "graden Fahrenheit", "(?:gra(?:ad|den) )?(?:fahrenheit|f)"]
      },
      rootT: "De wortel van {a} is {b}.", pctOf: "{p} procent van {a} is {b}.", pctUp: "{a} plus {p} procent is {b}.", pctDown: "{a} min {p} procent is {b}. Je bespaart {c}.", pctIs: "{a} is {p} procent van {b}.",
      perT: "Voor {n} personen ongeveer {a}.", scale: "Voor {n} personen heb je {a} nodig.", spoonT: "{a} is ongeveer {b} gram.", fuel: "Dat is ongeveer {a} liter per 100 kilometer.",
      per: { reis: "droge rijst als bijgerecht", nudeln: "droge pasta als hoofdgerecht", spaghetti: "droge spaghetti als hoofdgerecht", kartoffeln: "aardappelen als bijgerecht", fleisch: "vlees zonder bot", grillfleisch: "vlees", gemuse: "groente als bijgerecht", nudelsalat: "pastasalade", kartoffelsalat: "aardappelsalade", blattsalat: "groene salade als bijgerecht", suppe: "soep als hoofdgerecht" },
      spoon: { zucker: "suiker", mehl: "bloem", butter: "boter", ol: "olie", salz: "zout" },
      to: " tot ", kilo: " kilo", gram: " gram", litre: " liter", ml: " ml", coin: ["Kop!", "Munt!"], dieT: "Je hebt een {n} gegooid.", randT: "Ik kies {n}."
    },
    pl: {
      dec: ",", loc: "pl-PL", and: " i ", is: "{a} to {b}.", is1: "{a} to {b}.", about: "około ", equals: "To {b}.",
      num: { zero: 0, dwa: 2, dwie: 2, trzy: 3, cztery: 4, piec: 5, szesc: 6, siedem: 7, osiem: 8, dziewiec: 9, dziesiec: 10, jedenascie: 11, dwanascie: 12, dwadziescia: 20, trzydziesci: 30, czterdziesci: 40, piecdziesiat: 50, szescdziesiat: 60, sto: 100, tysiac: 1000, pol: 0.5, tuzin: 12 },
      cur: [["zlotych|zloty|zlote|zł|zl|pln", "{b} zł"], ["euro|eur|€", "{b} euro"], ["dolarow|dolary|dolar|usd|\\$", "{b} USD"]],
      rx: [[/(^| )na (\d+) (?=osob|osoby|ludzi|gosci)/g, "$1dla $2 "], [/ ile na (\d+)(?= |$)/, " ile dla $1"], [/^(?:ile (?:to|jest)(?: jest)? )?(\d+(?:,\d+)?) ?(?:%|procent) (?:rabatu|znizki|taniej) (?:od|na|z|przy) /, "$1 prozent rabatt auf "], [/^(?:ile (?:to|jest)(?: jest)? )?(\d+(?:,\d+)?) ?(?:%|procent) (?:z|ze|od) /, "$1 prozent von "], [/^(?:ile|jaki) (?:procent|procentem) (?:to|jest|stanowi) (.+?) (?:z|ze|od) (.+)$/, "wie viel prozent sind $1 von $2"], [/^jakim procentem (?:liczby )?(.+?) jest (.+)$/, "wie viel prozent sind $2 von $1"], [/^podziel (.+) (?:przez|na) (.+)$/, "$1 durch $2"], [/(?:miedzy|od) (\d+) (?:a|i|do) (\d+)$/, "zwischen $1 und $2"]],
      tr: {
        ile: "wie viel", "ile to": "wie viel ist", "ile jest": "wie viel ist", "ile to jest": "wie viel ist", "ile bedzie": "wie viel ist", co: "was", "co to jest": "was ist", i: "und", jest: "ist", to: "ist", "to jest": "ist", sa: "sind", daje: "macht", oblicz: "berechne", policz: "berechne", przelicz: "", zamien: "", ma: "", maja: "",
        mi: "", prosze: "", dokladnie: "", okolo: "", potrzebuje: "brauche ich", potrzeba: "brauche ich", trzeba: "brauche ich", "mam ugotowac": "koche ich", ugotowac: "koche ich", gotowac: "koche ich", wziac: "nehme ich", ja: "ich",
        jeden: "ein", jedna: "ein", jedno: "ein", poltora: "1.5", poltorej: "1.5", "cwierc": "0.25", w: "in", we: "in", na: "in", z: "von", ze: "von", od: "von", dla: "fur", "przy": "auf", potem: "dann",
        razy: "mal", "pomnozone przez": "mal", "podzielone przez": "durch", "podzielic przez": "durch", "dzielone przez": "durch", "dzielone na": "durch", plus: "plus", dodac: "plus", minus: "minus", odjac: "minus", "do potegi": "hoch", "do kwadratu": "zum quadrat", "do szescianu": "hoch 3", "pierwiastek z": "wurzel aus", "pierwiastek ze": "wurzel aus", "pierwiastek kwadratowy z": "wurzel aus", "pierwiastek kwadratowy ze": "wurzel aus",
        procent: "prozent", procentow: "prozent", procenty: "prozent", rabatu: "rabatt", znizki: "rabatt", rabat: "rabatt", znizka: "rabatt",
        osob: "personen", osoby: "personen", osoba: "person", osobe: "person", ludzi: "personen", gosci: "gaste", porcji: "portionen", porcje: "portionen", doroslych: "erwachsene",
        ryzu: "reis", ryz: "reis", makaronu: "nudeln", makaron: "nudeln", spaghetti: "spaghetti", ziemniakow: "kartoffeln", ziemniaki: "kartoffeln", kartofli: "kartoffeln", miesa: "fleisch", mieso: "fleisch", "miesa na grilla": "grillfleisch", "miesa na grill": "grillfleisch", warzyw: "gemuse", warzywa: "gemuse", "salatki makaronowej": "nudelsalat", "salatki ziemniaczanej": "kartoffelsalat", salaty: "blattsalat", salatki: "blattsalat", zupy: "suppe", zupa: "suppe",
        cukru: "zucker", cukier: "zucker", maki: "mehl", maka: "mehl", masla: "butter", maslo: "butter", oleju: "ol", olej: "ol", oliwy: "ol", soli: "salz", sol: "salz", waza: "wiegen", wazy: "wiegt",
        "orzel czy reszka": "kopf oder zahl", "orzel reszka": "kopf oder zahl", "rzuc moneta": "wirf eine munze", "rzuc kostka": "wurfel", "rzut kostka": "wurfel", kostka: "wurfel", wybierz: "wahle", podaj: "gib mir", "podaj mi": "gib mir", powiedz: "sag mir", liczbe: "zahl", liczba: "zahl", numer: "zahl"
      },
      un: {
        mm: ["milimetr", "milimetrów", "mm|milimetr(?:y|ow|a|ach)?", "milimetry", "milimetra"], cm: ["centymetr", "centymetrów", "cm|centymetr(?:y|ow|a|ach)?", "centymetry", "centymetra"], m: ["metr", "metrów", "m|metr(?:y|ow|a|ach)?", "metry", "metra"], km: ["kilometr", "kilometrów", "km|kilometr(?:y|ow|a|ach)?", "kilometry", "kilometra"], zoll: ["cal", "cali", "cal(?:e|i|a|ach)?", "cale", "cala"], fuss: ["stopa", "stóp", "stop(?:a|y|ach)?|ft", "stopy", "stopy"], yard: ["jard", "jardów", "jard(?:y|ow|a|ach)?", "jardy", "jarda"], meile: ["mila", "mil", "mil(?:a|e|i|ach)?", "mile", "mili"], seemeile: ["mila morska", "mil morskich", "mil(?:a|e|i)? morsk(?:a|ie|ich|iej)", "mile morskie", "mili morskiej"],
        mg: ["miligram", "miligramów", "mg|miligram(?:y|ow|a|ach)?", "miligramy", "miligrama"], g: ["gram", "gramów", "g|gr|gram(?:y|ow|a|ach)?", "gramy", "grama"], kg: ["kilogram", "kilogramów", "kg|kilo|kilogram(?:y|ow|a|ach)?", "kilogramy", "kilograma"], tonne: ["tona", "ton", "ton(?:a|y|ach)?", "tony", "tony"], lbs: ["funt", "funtów", "funt(?:y|ow|a|ach)?|lbs?", "funty", "funta"], unze: ["uncja", "uncji", "uncj(?:a|e|i|ach)|oz", "uncje", "uncji"],
        ml: ["mililitr", "mililitrów", "ml|mililitr(?:y|ow|a|ach)?", "mililitry", "mililitra"], cl: ["centylitr", "centylitrów", "cl|centylitr(?:y|ow|a|ach)?", "centylitry", "centylitra"], dl: ["decylitr", "decylitrów", "dl|decylitr(?:y|ow|a|ach)?", "decylitry", "decylitra"], l: ["litr", "litrów", "l|litr(?:y|ow|a|ach)?", "litry", "litra"], m3: ["metr sześcienny", "metrów sześciennych", "m3|metr(?:y|ow|a|ach)? szescienn(?:y|e|ych|ego)", "metry sześcienne", "metra sześciennego"], el: ["łyżka", "łyżek", "lyz(?:ka|ki|ek|kach)(?: stolow(?:a|e|ych))?", "łyżki", "łyżki"], tl: ["łyżeczka", "łyżeczek", "lyzecz(?:ka|ki|ek|kach)", "łyżeczki", "łyżeczki"], tasse: ["szklanka", "szklanek", "szklan(?:ka|ki|ek|kach|ke)|filizan(?:ka|ki|ek)", "szklanki", "szklanki"], gallone: ["galon (USA)", "galonów (USA)", "galon(?:y|ow|a|ach)?", "galony (USA)", "galona (USA)"],
        m2: ["metr kwadratowy", "metrów kwadratowych", "m2|metr(?:y|ow|a|ach)? kwadratow(?:y|e|ych|ego)", "metry kwadratowe", "metra kwadratowego"], ha: ["hektar", "hektarów", "ha|hektar(?:y|ow|a|ach)?", "hektary", "hektara"], km2: ["kilometr kwadratowy", "kilometrów kwadratowych", "km2|kilometr(?:y|ow|a|ach)? kwadratow(?:y|e|ych|ego)", "kilometry kwadratowe", "kilometra kwadratowego"],
        sekunde: ["sekunda", "sekund", "sekund(?:a|y|ach)?|sek", "sekundy", "sekundy"], minute: ["minuta", "minut", "minut(?:a|y|ach)?|min", "minuty", "minuty"], stunde: ["godzina", "godzin", "godzin(?:a|y|ach|e)?", "godziny", "godziny"], tag: ["dzień", "dni", "dzien|dni|dniach|dnia", "dni", "dnia"], woche: ["tydzień", "tygodni", "tydzien|tygodni(?:e|a|ach)?", "tygodnie", "tygodnia"], monat: ["miesiąc", "miesięcy", "miesi(?:ac|ace|ecy|aca|acach)", "miesiące", "miesiąca"], jahr: ["rok", "lat", "rok|lata|lat|roku|latach", "lata", "roku"],
        mb: ["megabajt", "megabajtów", "mb|megabajt(?:y|ow|a|ach)?|mega", "megabajty", "megabajta"], gb: ["gigabajt", "gigabajtów", "gb|gigabajt(?:y|ow|a|ach)?|giga", "gigabajty", "gigabajta"], tb: ["terabajt", "terabajtów", "tb|terabajt(?:y|ow|a|ach)?", "terabajty", "terabajta"], "km h": ["km/h", "km/h", "km h|kmh|km/h|kilometr(?:y|ow|a)? na godzine"], mph: ["mila na godzinę", "mil na godzinę", "mph|mil(?:a|e|i)? na godzine", "mile na godzinę", "mili na godzinę"], "m s": ["metr na sekundę", "metrów na sekundę", "m/s|metr(?:y|ow|a)? na sekunde", "metry na sekundę", "metra na sekundę"],
        kcal: ["kaloria", "kalorii", "kcal|kalori(?:a|e|i|ach)", "kalorie", "kalorii"], kj: ["kilodżul", "kilodżuli", "kj|kilodzul(?:e|i|a|ach)?", "kilodżule", "kilodżula"], kw: ["kilowat", "kilowatów", "kw|kilowat(?:y|ow|a|ach)?", "kilowaty", "kilowata"], ps: ["koń mechaniczny", "koni mechanicznych", "km mocy|kon(?:ie|i)? mechaniczn(?:y|e|ych)|kon(?:ie|i)", "konie mechaniczne", "konia mechanicznego"], "grad celsius": ["stopień Celsjusza", "stopni Celsjusza", "(?:(?:stopni(?:e|a|ach)?|stopien|grad) )?(?:celsjusza|celsius|c)", "stopnie Celsjusza", "stopnia Celsjusza"], "grad fahrenheit": ["stopień Fahrenheita", "stopni Fahrenheita", "(?:(?:stopni(?:e|a|ach)?|stopien|grad) )?(?:fahrenheita|fahrenheit|f)", "stopnie Fahrenheita", "stopnia Fahrenheita"]
      },
      rootT: "Pierwiastek z {a} to {b}.", pctOf: "{p} procent z {a} to {b}.", pctUp: "{a} plus {p} procent to {b}.", pctDown: "{a} minus {p} procent to {b}. Oszczędzasz {c}.", pctIs: "{a} to {p} procent z {b}.",
      perT: "Na {n} osób około {a}.", scale: "Na {n} osób potrzebujesz: {a}.", spoonT: "{a} to około {b} g.", fuel: "To około {a} l na 100 kilometrów.",
      per: { reis: "suchego ryżu jako dodatek", nudeln: "suchego makaronu jako danie główne", spaghetti: "suchego spaghetti jako danie główne", kartoffeln: "ziemniaków jako dodatek", fleisch: "mięsa bez kości", grillfleisch: "mięsa", gemuse: "warzyw jako dodatek", nudelsalat: "sałatki makaronowej", kartoffelsalat: "sałatki ziemniaczanej", blattsalat: "zielonej sałaty jako dodatek", suppe: "zupy jako danie główne" },
      spoon: { zucker: "cukru", mehl: "mąki", butter: "masła", ol: "oleju", salz: "soli" },
      to: " do ", kilo: " kg", gram: " g", litre: " l", ml: " ml", coin: ["Orzeł!", "Reszka!"], dieT: "Wypadło: {n}.", randT: "Wybieram {n}."
    },
    pt: {
      dec: ",", loc: "pt-PT", and: " e ", is: "{a} são {b}.", is1: "{a} é {b}.", about: "aproximadamente ", equals: "Dá {b}.",
      num: { zero: 0, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12, vinte: 20, trinta: 30, quarenta: 40, cinquenta: 50, sessenta: 60, cem: 100, mil: 1000, meio: 0.5, meia: 0.5, duzia: 12 },
      cur: [["euros?|eur|€", "{b} euros"], ["dolares|dolar|usd|\\$", "{b} dólares"]],
      rx: [[/^o que (?:e|sao) /, "quanto e "], [/^de (?=quant)/, ""], [/^(?:quanto (?:e|sao) )?(?:um )?(?:desconto de )?(\d+(?:,\d+)?) ?(?:%|por cento) de desconto (?:em|de|sobre|a) /, "$1 prozent rabatt auf "], [/^(?:quanto (?:e|sao) )?(?:um )?desconto de (\d+(?:,\d+)?) ?(?:%|por cento) (?:em|de|sobre|a) /, "$1 prozent rabatt auf "], [/^(?:que|qual) (?:e a )?(?:percentagem|porcentagem) (?:e|sao|de) (.+?) (?:de|em) (.+)$/, "wie viel prozent sind $1 von $2"], [/^(?:quanto (?:e|sao) )?(?:os )?(\d+(?:,\d+)?) ?(?:%|por cento) de /, "$1 prozent von "], [/^(?:divide|divida|dividir) (.+) por (.+)$/, "$1 durch $2"], [/(\d) dividid[oa]s? por (\d)/, "$1 durch $2"], [/(\d) a dividir por (\d)/, "$1 durch $2"], [/entre (?:o )?(\d+) e (?:o )?(\d+)$/, "zwischen $1 und $2"]],
      tr: {
        quanto: "wie viel", quanta: "wie viel", quantos: "wie viel", quantas: "wie viel", que: "was", e: "und", sao: "sind", da: "macht", dao: "macht", "quanto e": "wie viel ist", "quanto sao": "wie viel sind", "quanto da": "wie viel ist", "quantos sao": "wie viel sind", "quantas sao": "wie viel sind", calcula: "berechne", calcule: "berechne", "calcule me": "berechne", converte: "", converta: "", converter: "", passa: "", ha: "", tem: "",
        o: "", a: "", os: "", as: "", me: "", "por favor": "", "se faz favor": "", exatamente: "", aproximadamente: "", preciso: "brauche ich", "preciso de": "brauche ich", "e preciso": "brauche ich", "sao precisos": "brauche ich", "sao precisas": "brauche ich", precisamos: "brauche ich", cozo: "koche ich", cozinho: "koche ich", ponho: "nehme ich", uso: "nehme ich",
        um: "ein", uma: "ein", "um e meio": "1.5", "uma e meia": "1.5", "um quarto de": "0.25", em: "in", de: "von", do: "von", para: "fur", depois: "dann",
        vezes: "mal", "multiplicado por": "mal", "a dividir por": "durch", "dividido por": "durch", mais: "plus", menos: "minus", "elevado a": "hoch", "ao quadrado": "zum quadrat", "ao cubo": "hoch 3", "raiz quadrada de": "wurzel aus", "a raiz quadrada de": "wurzel aus", "raiz de": "wurzel aus", "a raiz de": "wurzel aus",
        "por cento": "prozent", com: "mit", desconto: "rabatt", "de desconto": "rabatt",
        pessoas: "personen", pessoa: "person", convidados: "gaste", porcoes: "portionen", doses: "portionen", adultos: "erwachsene",
        arroz: "reis", massa: "nudeln", macarrao: "nudeln", esparguete: "spaghetti", batatas: "kartoffeln", carne: "fleisch", "carne para churrasco": "grillfleisch", "carne para o churrasco": "grillfleisch", "carne para grelhar": "grillfleisch", legumes: "gemuse", "salada de massa": "nudelsalat", "salada de batata": "kartoffelsalat", salada: "blattsalat", sopa: "suppe",
        acucar: "zucker", farinha: "mehl", manteiga: "butter", azeite: "ol", oleo: "ol", sal: "salz", pesam: "wiegen", pesa: "wiegt",
        "cara ou coroa": "kopf oder zahl", "lanca uma moeda": "wirf eine munze", "atira uma moeda": "wirf eine munze", "lance uma moeda": "wirf eine munze", "atire uma moeda": "wirf eine munze", "lanca um dado": "wurfel", "lanca o dado": "wurfel", "lance um dado": "wurfel", "lance o dado": "wurfel", "lance os dados": "wurfel", dado: "wurfel", escolhe: "wahle", escolha: "wahle", diz: "sag", diga: "sag", "diz me": "sag mir", "diga me": "sag mir", "da me": "gib mir", "de me": "gib mir", numero: "zahl"
      },
      un: {
        mm: ["milímetro", "milímetros", "mm|milimetros?"], cm: ["centímetro", "centímetros", "cm|centimetros?"], m: ["metro", "metros", "m|metros?"], km: ["quilómetro", "quilómetros", "km|kms|quilometros?"], zoll: ["polegada", "polegadas", "polegadas?"], fuss: ["pé", "pés", "pes?|ft"], yard: ["jarda", "jardas", "jardas?"], meile: ["milha", "milhas", "milhas?"], seemeile: ["milha náutica", "milhas náuticas", "milhas? nauticas?"],
        mg: ["miligrama", "miligramas", "mg|miligramas?"], g: ["grama", "gramas", "g|gr|gramas?"], kg: ["quilo", "quilos", "kg|quilos?|quilogramas?"], tonne: ["tonelada", "toneladas", "toneladas?"], lbs: ["libra", "libras", "libras?|lbs?"], unze: ["onça", "onças", "oncas?|oz"],
        ml: ["mililitro", "mililitros", "ml|mililitros?"], cl: ["centilitro", "centilitros", "cl|centilitros?"], dl: ["decilitro", "decilitros", "dl|decilitros?"], l: ["litro", "litros", "l|litros?"], m3: ["metro cúbico", "metros cúbicos", "m3|metros? cubicos?"], el: ["colher de sopa", "colheres de sopa", "colher(?:es)? de sopa"], tl: ["colher de chá", "colheres de chá", "colher(?:es)? de cha"], tasse: ["chávena", "chávenas", "chavenas?|xicaras?"], gallone: ["galão (EUA)", "galões (EUA)", "galao|galoes"],
        m2: ["metro quadrado", "metros quadrados", "m2|metros? quadrados?"], ha: ["hectare", "hectares", "ha|hectares?"], km2: ["quilómetro quadrado", "quilómetros quadrados", "km2|quilometros? quadrados?"],
        sekunde: ["segundo", "segundos", "segundos?"], minute: ["minuto", "minutos", "min|minutos?"], stunde: ["hora", "horas", "horas?"], tag: ["dia", "dias", "dias?"], woche: ["semana", "semanas", "semanas?"], monat: ["mês", "meses", "mes|meses"], jahr: ["ano", "anos", "anos?"],
        mb: ["megabyte", "megabytes", "mb|megabytes?"], gb: ["gigabyte", "gigabytes", "gb|gigabytes?"], tb: ["terabyte", "terabytes", "tb|terabytes?"], "km h": ["km/h", "km/h", "km h|kmh|km/h|quilometros por hora"], mph: ["milhas por hora", "milhas por hora", "mph|milhas por hora"], "m s": ["metros por segundo", "metros por segundo", "m/s|metros por segundo"],
        kcal: ["caloria", "calorias", "kcal|calorias?"], kj: ["quilojoule", "quilojoules", "kj|quilojoules?"], kw: ["quilowatt", "quilowatts", "kw|quilowatts?"], ps: ["cavalo (cv)", "cavalos (cv)", "cv|cavalos?|ps|hp"], "grad celsius": ["grau Celsius", "graus Celsius", "(?:graus? |grad )?(?:celsius|centigrados?|c)"], "grad fahrenheit": ["grau Fahrenheit", "graus Fahrenheit", "(?:graus? |grad )?(?:fahrenheit|f)"]
      },
      rootT: "A raiz quadrada de {a} é {b}.", pctOf: "{p} por cento de {a} são {b}.", pctUp: "{a} mais {p} por cento são {b}.", pctDown: "{a} menos {p} por cento são {b}. Poupa {c}.", pctIs: "{a} são {p} por cento de {b}.",
      perT: "Para {n} pessoas, cerca de {a}.", scale: "Para {n} pessoas precisa de {a}.", ofT: "de ", spoonT: "{a} são cerca de {b} gramas.", fuel: "São cerca de {a} litros aos 100 quilómetros.",
      per: { reis: "de arroz seco como acompanhamento", nudeln: "de massa seca como prato principal", spaghetti: "de esparguete seco como prato principal", kartoffeln: "de batatas como acompanhamento", fleisch: "de carne sem osso", grillfleisch: "de carne", gemuse: "de legumes como acompanhamento", nudelsalat: "de salada de massa", kartoffelsalat: "de salada de batata", blattsalat: "de salada verde como acompanhamento", suppe: "de sopa como prato principal" },
      spoon: { zucker: "de açúcar", mehl: "de farinha", butter: "de manteiga", ol: "de óleo", salz: "de sal" },
      to: " a ", kilo: " quilos", gram: " gramas", litre: " litros", ml: " ml", coin: ["Cara!", "Coroa!"], dieT: "Saiu o {n}.", randT: "Escolho o {n}."
    },
    tr: {
      dec: ",", loc: "tr-TR", and: " ", is: "{a}, {b} eder.", is1: "{a}, {b} eder.", about: "yaklaşık ", equals: "Sonuç: {b}.",
      num: { sifir: 0, iki: 2, uc: 3, dort: 4, bes: 5, alti: 6, yedi: 7, sekiz: 8, dokuz: 9, on: 10, yirmi: 20, otuz: 30, kirk: 40, elli: 50, altmis: 60, yuz: 100, bin: 1000, yarim: 0.5, ceyrek: 0.25, duzine: 12 },
      cur: [["euro(?:nun|yu|ya|dan|da)?|avro|eur|€", "{b} euro"], ["(?:turk )?lira(?:nin|yi|ya|dan|da|si)?|tl|₺", "{b} lira"], ["dolar(?:in|i|a|dan|da)?|usd|\\$", "{b} dolar"]],
      rx: [[/'[a-z]+/g, ""], [/(\d)(?:nin|nun|in|un|si|su|ye|ya|yi|yu|i|u|e|a|den|dan|ten|tan|de|da|te|ta)(?= |$)/g, "$1"], [/(^| )on iki(?= |$)/g, "$112"], [/(^| )on bes(?= |$)/g, "$115"], [/(^| )on(?= (?:bir|uc|dort|alti|yedi|sekiz|dokuz)( |$))/g, "$1§"],
        [/^(?:bana )?(\d+) kisi\S*(?: icin)? (\d\S*) (\S+) (\S+)(?: ise| varsa| gerekiyorsa| lazimsa)? (\d+) kisi\S*(?: icin)? (?:ne kadar|kac \S+)(?: \S+)?$/, "$2 $3 $4 fur $1 personen wie viel fur $5"],
        [/^(\d+) kisi\S*(?: icin)? (?:ne kadar|kac (?:gram|kilo)|kac) (.+?)(?: (?:gerek\S*|lazim|koy\S*|pisir\S*|olur|hazirla\S*|al\S*|yeter))*$/, "wie viel $2 fur $1 personen"], [/^(?:ne kadar|kac (?:gram|kilo)|kac) (.+?)(?: (?:gerek\S*|lazim))? (\d+) kisi\S*(?: icin)?(?: \S+)?$/, "wie viel $1 fur $2 personen"],
        [/(?:%|yuzde) ?(\d+(?:,\d+)?)/, "$1 prozent"], [/^(\d\S*) (\d\S*) (?:un |in |nin )?yuzde (?:kaci|kac|kacidir|kactir)$/, "wie viel prozent sind $1 von $2"],
        [/^(.*\d.*?) (?:kac eder|kac yapar|kac ediyor|kac olur|ne eder|ne yapar|ne kadar eder|ne kadar yapar|ne kadar|kactir|kac|nedir)$/, "wie viel ist $1"],
        [/^(wie viel ist )?(\d\S*(?: (?:euro\S*|lira\S*|tl|dolar\S*))?) (\d\S*) prozent$/, "$3 prozent von $2"], [/^(wie viel ist )?(\d\S*(?: (?:euro\S*|lira\S*|tl|dolar\S*))?)(?: icin| uzerinden)? (\d\S*) prozent (?:indirim\S*|indirimli)(?: \S+)?$/, "$3 prozent rabatt auf $2"], [/^(\d\S*) prozent (?:indirim\S*) (\d\S*(?: (?:euro\S*|lira\S*|tl|dolar\S*))?)$/, "$1 prozent rabatt auf $2"],
        [/^(wie viel ist )?(\d\S*) (?:sayisinin )?karekok\S*$/, "wurzel aus $2"], [/^karekok (\d\S*)$/, "wurzel aus $1"], [/^(wie viel ist )?(\d\S*) karesi$/, "wie viel ist $2 zum quadrat"], [/^(wie viel ist )?(\d\S*) kupu$/, "wie viel ist $2 hoch 3"],
        [/^(\d\S*(?: (?:euro\S*|lira\S*|tl|dolar\S*))?) (\d+) (?:bol|bolersek|bolersem|bolunce|bolunurse)$/, "$1 durch $2"], [/^(wie viel ist )?(\d\S*) (?:ile|ve) (\d\S*) (?:toplami|toplam)$/, "wie viel ist $2 plus $3"], [/^(\d\S*) (\d\S*) (?:cikar|cikarsa|cikarirsam|cikarsam)(?: .*)?$/, "$1 minus $2"],
        [/^(\d+) (?:ile|ve|den|dan) (\d+) aras\S* (?:rastgele )?(?:bir )?(?:rastgele )?(?:sayi|rakam)(?: \S+)?$/, "zahl zwischen $1 und $2"],
        [/^(\d\S*) (yemek kasigi|cay kasigi) (\S+) kac gram(?:dir| eder| yapar| gelir)?$/, "$1 $2 $3 in gramm"], [/^(\d+) km\S* (\d\S*) (?:l|litre)(?: yak\S*)?$/, "$2 l auf $1 km"],
        [/^peki (?:ya )?kac (\S+)(?: eder| yapar)?$/, "und in $1"], [/^peki (?:ya )?(\d+) kisi\S*(?: icin)?$/, "und fur $1 personen"], [/^peki (?:ya )?(\d+) prozent$/, "und $1 prozent"]],
      tr: {
        kac: "wie viel", "kac tane": "wie viel", "ne kadar": "wie viel", eder: "macht", yapar: "macht", olur: "macht", ediyor: "macht", var: "", olarak: "", cevir: "", "cevir misin": "", cevirir: "", hesapla: "", "hesaplar misin": "", lutfen: "", bana: "", yaklasik: "", tam: "", ise: "",
        bir: "ein", "bir bucuk": "1.5", ve: "und", ile: "und", sonra: "dann",
        kere: "mal", carpi: "mal", kez: "mal", defa: "mal", bolu: "durch", arti: "plus", eksi: "minus", uzeri: "hoch",
        indirim: "rabatt",
        kisi: "personen", kisiye: "personen", misafir: "gaste",
        pirinc: "reis", pilav: "reis", "pilavlik pirinc": "reis", makarna: "nudeln", spagetti: "spaghetti", patates: "kartoffeln", et: "fleisch", "mangal eti": "grillfleisch", "mangalda et": "grillfleisch", "izgara eti": "grillfleisch", "mangal icin et": "grillfleisch", sebze: "gemuse", "makarna salatasi": "nudelsalat", "patates salatasi": "kartoffelsalat", salata: "blattsalat", corba: "suppe",
        seker: "zucker", un: "mehl", tereyagi: "butter", yag: "ol", zeytinyagi: "ol", "sivi yag": "ol", tuz: "salz",
        "yazi mi tura mi": "kopf oder zahl", "yazi tura": "kopf oder zahl", "yazi tura at": "kopf oder zahl", "yazi tura atar misin": "kopf oder zahl", "para at": "wirf eine munze", "zar at": "wurfel", "bir zar at": "wurfel", "zar atar misin": "wurfel", zar: "wurfel", sayi: "zahl"
      },
      un: {
        mm: ["milimetre", "milimetre", "mm|milimetre(?:ye|dir)?"], cm: ["santimetre", "santimetre", "cm|santim(?:etre)?(?:ye|dir)?"], m: ["metre", "metre", "m|metre(?:ye|dir)?"], km: ["kilometre", "kilometre", "km|kilometre(?:ye|dir)?"], zoll: ["inç", "inç", "inc(?:i|tir)?|inch"], fuss: ["fit", "fit", "fit|feet|ft|ayak"], yard: ["yarda", "yarda", "yarda|yard"], meile: ["mil", "mil", "mil(?:i|e|dir)?"], seemeile: ["deniz mili", "deniz mili", "deniz mili(?:ni)?"],
        mg: ["miligram", "miligram", "mg|miligram"], g: ["gram", "gram", "g|gr|gram(?:a|dir)?"], kg: ["kilo", "kilo", "kg|kilo(?:gram)?(?:yu|ya|dur)?"], tonne: ["ton", "ton", "ton(?:u|a|dur)?"], lbs: ["libre", "libre", "libre|pound|lbs?"], unze: ["ons", "ons", "ons|oz"],
        ml: ["mililitre", "mililitre", "ml|mililitre(?:ye|dir)?"], cl: ["santilitre", "santilitre", "cl|santilitre"], dl: ["desilitre", "desilitre", "dl|desilitre"], l: ["litre", "litre", "l|lt|litre(?:ye|dir)?"], m3: ["metreküp", "metreküp", "m3|metrekup"], el: ["yemek kaşığı", "yemek kaşığı", "yemek kasigi"], tl: ["çay kaşığı", "çay kaşığı", "cay kasigi"], gallone: ["galon (ABD)", "galon (ABD)", "galon(?:u|dur)?"],
        m2: ["metrekare", "metrekare", "m2|metrekare"], ha: ["hektar", "hektar", "ha|hektar"], km2: ["kilometrekare", "kilometrekare", "km2|kilometrekare"],
        sekunde: ["saniye", "saniye", "sn|saniye(?:dir)?"], minute: ["dakika", "dakika", "dk|dakika(?:yi|dir)?"], stunde: ["saat", "saat", "saat(?:i|e|tir)?"], tag: ["gün", "gün", "gun(?:e|dur)?"], woche: ["hafta", "hafta", "hafta(?:dir)?"], monat: ["ay", "ay", "ay(?:dir)?"], jahr: ["yıl", "yıl", "yil(?:dir)?|sene"],
        mb: ["megabayt", "megabayt", "mb|megabayt|megabyte"], gb: ["gigabayt", "gigabayt", "gb|gigabayt|gigabyte"], tb: ["terabayt", "terabayt", "tb|terabayt|terabyte"], "km h": ["km/sa", "km/sa", "km h|kmh|km/h|km/sa|km/s"], mph: ["mil/saat", "mil/saat", "mph"], "m s": ["metre/saniye", "metre/saniye", "m/s|m/sn"],
        kcal: ["kalori", "kalori", "kcal|kalori(?:dir)?"], kj: ["kilojul", "kilojul", "kj|kilojul"], kw: ["kilovat", "kilovat", "kw|kilovat|kilowatt"], ps: ["beygir", "beygir", "hp|beygir|beygir gucu"], "grad celsius": ["santigrat derece", "santigrat derece", "(?:derece |grad )?(?:celsius|santigrat|selsiyus|c)|santigrat derece"], "grad fahrenheit": ["fahrenhayt", "fahrenhayt", "(?:derece |grad )?(?:fahrenheit|fahrenhayt|f)"]
      },
      rootT: "{a} sayısının karekökü {b}.", pctOf: "{a} üzerinden yüzde {p}: {b}.", pctUp: "{a} artı yüzde {p}: {b}.", pctDown: "{a} eksi yüzde {p}: {b}. Kazancın {c}.", pctIs: "{b} üzerinden {a}: yüzde {p}.",
      perT: "{n} kişi için yaklaşık {a}.", scale: "{n} kişi için {a} gerekir.", ofT: "", spoonT: "{a}, yaklaşık {b} gram gelir.", fuel: "100 kilometrede yaklaşık {a} litre eder.",
      per: { reis: "kuru pirinç, yan yemek olarak", nudeln: "kuru makarna, ana yemek olarak", spaghetti: "kuru spagetti, ana yemek olarak", kartoffeln: "patates, yan yemek olarak", fleisch: "kemiksiz et", grillfleisch: "et", gemuse: "sebze, yan yemek olarak", nudelsalat: "makarna salatası", kartoffelsalat: "patates salatası", blattsalat: "yeşil salata, yan yemek olarak", suppe: "çorba, ana yemek olarak" },
      spoon: { zucker: "şeker", mehl: "un", butter: "tereyağı", ol: "yağ", salz: "tuz" },
      to: " ila ", kilo: " kilo", gram: " gram", litre: " litre", ml: " mililitre", coin: ["Yazı!", "Tura!"], dieT: "{n} geldi.", randT: "{n} diyorum."
    }
  };
  Object.keys(MORE).forEach(function (l) {
    var M = MORE[l], X = Object.create(L.de), map = {}, rx = [], k;
    ["dec", "loc", "and", "is", "is1", "about", "equals", "num", "rx", "rootT", "pctOf", "pctUp", "pctDown", "pctIs", "perT", "scale", "ofT", "spoonT", "fuel", "to", "kilo", "gram", "litre", "ml", "coin", "dieT", "randT"].forEach(function (f) { if (M[f] !== undefined) X[f] = M[f]; });
    X.units = L.de.units.map(function (u) { var g = M.un[u[4].split("|")[0]]; return g ? [u[0], u[1], g[0], g[1], u[4], g[3], g[4]] : null; }).filter(Boolean);
    X.per = {}; for (k in M.per) X.per[k] = [L.de.per[k][0], L.de.per[k][1], M.per[k], L.de.per[k][3]];
    X.spoon = {}; for (k in L.de.spoon) { var w = k.split(" ")[1]; X.spoon[k] = [L.de.spoon[k][0], M.spoon[w]]; }
    X.cur = M.cur.map(function (c) { return [new RegExp("(^|[^\\p{L}])(?:" + c[0] + ")(?![\\p{L}])", "gu"), c[1]]; });
    for (k in M.un) rx.push([M.un[k][2], k]);
    for (k in M.tr) rx.push([k.replace(/[.*+?^${}()|[\]\\\/]/g, "\\$&"), M.tr[k]]);
    rx.sort(function (a, b) { return b[0].split(" ").length - a[0].split(" ").length || b[0].length - a[0].length; });
    X.words = new RegExp("(^| )(?:" + rx.map(function (r) { return "(" + r[0] + ")"; }).join("|") + ")(?= |$)", "g");
    X.wordTo = rx.map(function (r) { return r[1]; });
    L[l] = X;
  });
  // "how many minutes are 3 hours" -> "wie viel minute sind 3 stunde"
  var used = {};
  function german(s, X, raw) {
    used = {};
    if (!X.words) return s;
    s = s.replace(/[’´`]/g, "'");
    (X.rx || []).forEach(function (r) { s = s.replace(r[0], r[1]); });
    s = s.replace(/(\d)(?=\p{L})/gu, "$1 ").replace(/(\d) ?\/ ?(?=\p{L})/gu, "$1 / ").replace(/\bm 2\b/g, "m2").replace(/\bm 3\b/g, "m3");
    return s.replace(X.words, function (m, a) {
      for (var i = 0; i < X.wordTo.length; i++) if (arguments[i + 2] !== undefined) { used[X.wordTo[i]] = m.trim(); return a + X.wordTo[i]; }
      return m;
    }).replace(/\s+/g, " ").trim();
  }
  function lang() { return typeof LANG !== "undefined" ? LANG : "de"; }
  // klein, ohne Akzente; Zahlen, Rechenzeichen und Prozent bleiben stehen
  function norm(t) {
    return String(t || "").toLowerCase().replace(/[¿¡]/g, "").replace(/ß/g, "ss").replace(/ς/g, "σ").replace(/œ/g, "oe").replace(/ł/g, "l").replace(/ı/g, "i").replace(/½/g, " 0.5 ").replace(/¼/g, " 0.25 ").replace(/¾/g, " 0.75 ").replace(/²/g, "2").replace(/³/g, "3").replace(/°/g, " grad ")
      .normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[×✕]/g, "*").replace(/÷/g, "/").replace(/[–—−]/g, "-").replace(/[?!¿¡„“"”;]+/g, " ").replace(/[.,:]+(?=\s|$)/g, " ").replace(/\s+/g, " ").trim();
  }
  // "1.500,5" / "1,500.5" -> 1500.5
  function toNum(s, X) {
    s = String(s);
    var d = X.dec, g = d === "," ? "." : ",";
    if (d === "," && /^\d+\.\d{1,2}$/.test(s)) return +s;                 // "2.5" mit Punkt getippt
    if (d === "." && /^\d+,\d{1,2}$/.test(s)) return +s.replace(",", ".");
    s = s.split(g).join("").replace(d, ".");
    return /^\d+(\.\d+)?$/.test(s) ? +s : NaN;
  }
  function round(n) {
    if (!n) return 0;
    var a = Math.abs(n), k = a >= 1000 ? 0 : a >= 100 ? 1 : a >= 1 ? 2 : 3 - Math.floor(Math.log(a) / Math.LN10);
    var f = Math.pow(10, Math.min(k, 12));
    return Math.round(n * f) / f;
  }
  function show(n, X, exact) {
    var v = exact ? Math.round(n * 1e6) / 1e6 : round(n);
    return v.toLocaleString(X.loc, { maximumFractionDigits: 12 });
  }
  function same(a, b) { return Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a)); }
  var NUM = "\\d+(?:[.,]\\d+)*";

  // Zahlwörter -> Ziffern ("drei" -> 3, "zwei einhalb" nicht)
  function digits(s, X) {
    return s.split(" ").map(function (w) { return Object.prototype.hasOwnProperty.call(X.num, w) ? String(X.num[w]).replace(".", X.dec) : w; }).join(" ");
  }
  var unitRx = {};
  function unitsOf(l) {
    if (unitRx[l]) return unitRx[l];
    var all = [];
    L[l].units.forEach(function (u) { u[4].split("|").forEach(function (n) { all.push([n, u]); }); });
    all.sort(function (a, b) { return b[0].length - a[0].length; });
    return (unitRx[l] = { map: all, rx: new RegExp("(^|[^\\p{L}\\d])((?:" + NUM + ") ?)?(" + all.map(function (x) { return x[0].replace(/ /g, "[ /]"); }).join("|") + ")(?![\\p{L}\\d])", "gu") });
  }
  function name(u, n) { // Polnisch: 1 metr, 2 metry, 5 metrów, 1,5 metra
    if (u[5] && n !== 1) return n % 1 ? u[6] : n % 10 >= 2 && n % 10 <= 4 && !(n % 100 >= 12 && n % 100 <= 14) ? u[5] : u[3];
    return n === 1 ? u[2] : u[3];
  }

  // ---------- Einheiten ----------
  function units(s, X, l, loose) {
    var U = unitsOf(l), found = [], one = false;
    var t = s.replace(new RegExp("(^| )(?:" + X.one + ")(?= )", "g"), function (m, a) { one = true; return a + "1"; });
    if (one && !loose) t = s;
    var rest = t.replace(U.rx, function (m, a, n, w) {
      w = w.replace(/\//g, " ");
      found.push({ u: U.map.filter(function (x) { return x[0] === w; })[0][1], n: n ? toNum(n.trim(), X) : null });
      return a + "§";
    });
    if (found.length !== 2) return null;
    var from = found.filter(function (f) { return f.n !== null; }), to = found.filter(function (f) { return f.n === null; });
    if (from.length !== 1 || !to.length) return null;
    var neg = /(^| )(?:minus |-)§/.test(rest);
    var F = new RegExp("^(?:" + X.fill + "|§|" + (neg ? "minus|-§" : "§") + ")$");
    if (!rest.split(" ").every(function (w) { return !w || F.test(w); })) return null;
    var a = from[0], b = to[0];
    if (a.u === b.u || a.u[0] !== b.u[0] || isNaN(a.n)) return null;
    var n = neg ? -a.n : a.n, v;
    mem = { from: String(n).replace(".", X.dec) + " " + a.u[4].split("|")[0] };
    if (a.u[0] === "c") v = a.u[1] === 1 ? n * 9 / 5 + 32 : (n - 32) * 5 / 9;
    else if (n < 0) return null;
    else v = n * a.u[1] / b.u[1];
    var r = a.u[0] === "c" ? Math.round(v * 10) / 10 : round(v), txt = show(r, X) + " " + name(b.u, r);
    // "90 Minuten in Stunden" -> 1 Stunde und 30 Minuten
    if (a.u[0] === "t" && v > 1 && !same(v, Math.round(v))) {
      var small = X.units.filter(function (u) { return u[0] === "t" && u[1] < b.u[1]; }).pop(), whole = Math.floor(v + 1e-9), part = small && Math.round((v - whole) * b.u[1] / small[1] * 100) / 100;
      if (small && part === Math.round(part)) return X.is.replace("{a}", show(n, X) + " " + name(a.u, n)).replace("{b}", whole + " " + name(b.u, whole) + X.and + part + " " + name(small, part));
    }
    return (n === 1 ? X.is1 : X.is).replace("{a}", show(n, X) + " " + name(a.u, n)).replace("{b}", (same(r, v) ? "" : X.about) + txt);
  }

  // ---------- Grundrechnen ----------
  function calc(src, X) { // + - * / ^ und Klammern; null bei Fehler
    var tok = src.match(new RegExp(NUM + "|[-+*/^()]", "g")) || [], i = 0, bad = false;
    if (tok.join("") !== src.replace(/\s/g, "")) return null;
    function atom() {
      var t = tok[i++], v;
      if (t === "(") { v = sum(); if (tok[i++] !== ")") bad = true; return v; }
      if (t === "-") return -atom();
      v = t === undefined ? NaN : toNum(t, X);
      if (isNaN(v)) bad = true;
      return v;
    }
    function pow() { var v = atom(); if (tok[i] === "^") { i++; v = Math.pow(v, pow()); } return v; }
    function mul() { var v = pow(); while (tok[i] === "*" || tok[i] === "/") { var o = tok[i++], w = pow(); if (o === "/" && !w) bad = true; v = o === "*" ? v * w : v / w; } return v; }
    function sum() { var v = mul(); while (tok[i] === "+" || tok[i] === "-") { var o = tok[i++], w = mul(); v = o === "+" ? v + w : v - w; } return v; }
    var r = sum();
    return bad || i < tok.length || !isFinite(r) || Math.abs(r) > 1e15 ? null : r;
  }
  // Betrag erkennen: gibt den Satz ohne Währung zurück und merkt sich in E.t das Muster der Antwort
  function coins(s, X, E) {
    (X.cur || [[X.money, X.moneyT]]).forEach(function (c) { s = s.replace(c[0], function () { E.t = E.t || c[1]; return X.cur ? arguments[1] + " " : " "; }); });
    return s.replace(/\s+/g, " ").trim();
  }
  function money(n, X, t) { return t.replace("{b}", (Math.round(n * 100) / 100).toLocaleString(X.loc, { minimumFractionDigits: same(n, Math.round(n)) ? 0 : 2, maximumFractionDigits: 2 })); }
  function arith(s, X) {
    var asked = X.pre.test(s + " "), t = (s + " ").replace(X.pre, "").trim(), E = {}, eur, m;
    t = coins(t, X, E); eur = E.t;
    if ((m = X.root.exec(t))) { var q = toNum(m[1], X), w = Math.sqrt(q); return isNaN(w) ? null : X.rootT.replace("{a}", show(q, X)).replace("{b}", (same(round(w), w) ? "" : X.about) + show(w, X)); }
    // "120 Euro durch 4 Personen", "4 Meter mal 5 Meter"
    t = t.replace(new RegExp(" (?:" + X.person + ")$"), "");
    var area = /^(\S+) (?:m|meter) (?:mal|x|\*) (\S+) (?:m|meter)$/.exec(t.replace(/(\d)(m)\b/g, "$1 $2"));
    if (area) { var A = toNum(area[1], X) * toNum(area[2], X); return isNaN(A) ? null : X.equals.replace("{b}", show(A, X) + " " + name(X.units.filter(function (u) { return u[0] === "a" && u[1] === 1; })[0], 2)); }
    var said = t;
    if (!asked && /(^| )und( |$)/.test(t)) return null; // "zwölf und drei" ohne "Was ist" nicht zusammenzählen
    X.ops.forEach(function (o) { t = t.replace(o[0], o[1]); });
    t = t.replace(/(\d) ?x ?(?=\d)/g, "$1*").replace(/(\d) : (?=\d)/g, "$1/").replace(/=\s*$/, "").trim();
    if (!/\d ?[-+*/^] ?[-(]?\d/.test(t) && !/\^/.test(t)) return null;
    if (!/^[\d\s.,+\-*/^()]+$/.test(t)) return null;
    // "24/12", "10-12" und "24.12" sind eher ein Datum - nur mit "Was ist …" oder mit Worten rechnen
    if (!asked && said === t && /^\d+ ?[-/] ?\d+(?: ?[-/] ?\d+)?$/.test(t) && !/ [-/] /.test(t)) return null;
    var r = calc(t, X);
    if (r === null) return null;
    mem = { val: r, eur: eur };
    return X.equals.replace("{b}", eur ? money(r, X, eur) : (same(round(r), r) || Number.isInteger(r) ? "" : X.about) + show(r, X, Number.isInteger(r)));
  }

  // ---------- Prozent ----------
  function percent(s, X) {
    if (!new RegExp(X.pct).test(s)) return null;
    var E = {}, t = coins(s, X, E).replace(/%/g, " % ").replace(/\s+/g, " ").trim(), m, P = X.pct, N = "(" + NUM + ")";
    var v = function (n) { return E.t ? money(n, X, E.t) : show(n, X); };
    t = (t + " ").replace(X.pre, "").trim();
    if ((m = new RegExp("^" + N + " ?" + P + " (?:von|aus) " + N + "$").exec(t))) { var p = toNum(m[1], X), a = toNum(m[2], X); return X.pctOf.replace("{p}", show(p, X)).replace("{a}", v(a)).replace("{b}", v(a * p / 100)); }
    if ((m = new RegExp("^" + N + " (?:" + X.pctUpW + ") " + N + " ?" + P + "$").exec(t)) || (m = new RegExp("^(?:" + X.pctUpW + ") " + N + "$").exec(t))) { var a1 = toNum(m[1], X), p1 = toNum(m[2], X); return X.pctUp.replace("{p}", show(p1, X)).replace("{a}", v(a1)).replace("{b}", v(a1 * (1 + p1 / 100))); }
    var a2, p2;
    if ((m = new RegExp("^" + N + " (?:" + X.pctDownW + ") " + N + " ?" + P + X.offW + "$").exec(t))) { a2 = toNum(m[1], X); p2 = toNum(m[2], X); }
    else if ((m = new RegExp("^" + N + " ?" + P + " (?:rabatt|nachlass) (?:auf|von|bei) " + N + "$").exec(t))) { p2 = toNum(m[1], X); a2 = toNum(m[2], X); }
    if (m) return p2 > 100 ? null : X.pctDown.replace("{p}", show(p2, X)).replace("{a}", v(a2)).replace("{b}", v(a2 * (1 - p2 / 100))).replace("{c}", v(a2 * p2 / 100));
    if ((m = new RegExp("^(?:wie ?viel )?" + P + " (?:sind |ist |macht |von )?" + N + " von " + N + "$").exec(t)) || (m = new RegExp("^" + N + " von " + N + " in " + P + "$").exec(t))) {
      var x = toNum(m[1], X), y = toNum(m[2], X);
      return y ? X.pctIs.replace("{a}", v(x)).replace("{b}", v(y)).replace("{p}", (same(round(100 * x / y), 100 * x / y) ? "" : X.about) + show(100 * x / y, X)) : null;
    }
    return null;
  }

  // ---------- Küche und Auto ----------
  function span(a, b, X, ml) { // 720, 960 -> "720 bis 960 Gramm", 900, 1200 -> "0,9 bis 1,2 Kilo"
    var big = b >= 1000, f = function (x) { return show(big ? Math.round(x / 100) / 10 : Math.round(x), X); };
    return f(a) + X.to + f(b) + (big ? (ml ? X.litre : X.kilo) : ml ? X.ml : X.gram);
  }
  function kitchen(s, X) {
    var m, n, P = "(?:" + X.person + ")";
    // "300 g Mehl für 4 Personen, wie viel für 6?"
    if ((m = new RegExp("^(?:ein |das )?(?:rezept )?(?:mit )?(?:ich brauche )?(" + NUM + ") ?([^\\s\\d]+)?(?: (?:von )?([^\\s\\d]+))? (?:reichen |ist |sind )?fur (\\d+)(?: " + P + ")? (?:und )?(?:wie ?viele? (?:brauche ich |sind das |ist das )?)?(?:fur|auf) (\\d+)(?: " + P + ")?$").exec(s))) {
      var a = toNum(m[1], X), from = +m[4], to = +m[5];
      if (!from || !to) return null;
      n = a * to / from;
      var u = X.units.filter(function (y) { return m[2] && ("|" + y[4] + "|").indexOf("|" + m[2] + "|") >= 0; })[0], what = u ? m[3] : m[2];
      if (!u && m[3]) return null;
      if (X.words && what && /^(ist|sind|mal|plus|minus|durch|in|von|auf|und)$/.test(what)) return null;
      var word = what ? X.words ? source(what) : what.charAt(0).toUpperCase() + what.slice(1) : "";
      word = { Ol: "Öl", Kase: "Käse", Nusse: "Nüsse", Mohren: "Möhren", Apfel: "Äpfel" }[word] || word;
      return X.scale.replace("{n}", to).replace("{a}", (same(round(n), n) ? "" : X.about) + show(n, X) + (u ? " " + name(u, n) : "") + (word ? " " + (u && X.ofT ? X.ofT : "") + word : ""));
    }
    if ((m = new RegExp("^(?:wie ?viel|wie ?viele|wieviele)(?: (?:gramm|kilo|g|kg))? ([a-z]+)(?: (?:brauche|brauch|koche|rechne|nehme|benotige|braucht|kocht|rechnet|nimmt)(?: ich| man)?)?(?: ich| man)? ?fur (\\d+) " + P + "$").exec(s)) && X.per[m[1]]) {
      n = +m[2];
      if (n < 2 || n > 500) return null;
      var f = X.per[m[1]];
      return X.perT.replace("{n}", n).replace("{a}", span(f[0] * n, f[1] * n, X, f[3]) + " " + f[2]);
    }
    if ((m = /^(?:wie ?viel(?: gramm| g)? (?:sind|ist|wiegen|wiegt|haben|hat) )?(\d+(?:[.,]\d+)?) ?(el|essloffel|tl|teeloffel|tasse|tassen) (?:von )?([a-z]+)(?: (?:in|zu) (?:gramm|g))?$/.exec(s)) && (/gramm|(^| )g( |$)|wieg/.test(s))) {
      var k = /^e/.test(m[2]) ? "e" : /^t(l|e)/.test(m[2]) ? "t" : "c", q = X.spoon[k + " " + m[3]];
      n = toNum(m[1], X);
      if (!q) return null;
      return X.spoonT.replace("{a}", show(n, X) + " " + name(X.units.filter(function (y) { return y[4].split("|")[0] === { e: "el", t: "tl", c: "tasse" }[k]; })[0], n) + " " + q[1]).replace("{b}", show(Math.round(n * q[0]), X));
    }
    if ((m = new RegExp("^(?:was ist mein verbrauch (?:bei )?|verbrauch (?:bei )?|wie hoch ist (?:der|mein) verbrauch (?:bei )?)?(" + NUM + ") ?(?:l|liter) (?:auf|fur|bei|und) (" + NUM + ") ?(?:km|kilometer|kilometern)$").exec(s))) {
      var li = toNum(m[1], X), km = toNum(m[2], X);
      return km && li / km < 1 ? X.fuel.replace("{a}", show(Math.round(1000 * li / km) / 10, X)) : null;
    }
    return null;
  }
  function chance(s, X) {
    var m;
    if (X.coinQ.test(s)) return X.coin[Math.random() < 0.5 ? 0 : 1];
    if (X.dieQ.test(s)) return X.dieT.replace("{n}", 1 + Math.floor(Math.random() * 6));
    if ((m = X.randQ.exec(s)) && +m[1] < +m[2]) return X.randT.replace("{n}", +m[1] + Math.floor(Math.random() * (m[2] - m[1] + 1)));
    return null;
  }

  // Nachfrage zur letzten Rechnung: "5 Meilen in Kilometer" - "Und in Meter?"; "12 mal 15" - "Mal 3"; "20 Prozent von 80" - "Und 30 Prozent?"
  var mem = null, lastS = "";
  function follow(s, X) {
    var last = root.livoLast, m = X.next.exec(s);
    if (!m || !last || last.kind !== "calc" || Date.now() - last.at > 600000) return s;
    if (m[1] === "in" && mem && mem.from) return mem.from + " in " + m[2];
    if (m[1] === "fur" && /^\d+/.test(m[2])) return lastS.replace(/fur \d+(?!.*fur \d)/, "fur " + /^\d+/.exec(m[2])[0]);
    if (m[3] && /(prozent|%)/.test(lastS)) return lastS.replace(new RegExp(NUM + "(?= ?(prozent|%))"), m[3]);
    if (m[4] && mem && mem.val !== undefined) return String(mem.val).replace(".", X.dec) + (mem.eur ? (X.cur ? mem.eur.replace("{b}", "").trim() : "euro") + " " : " ").replace(/^(?! )/, " ") + m[4];
    return s;
  }

  // Zutat wieder so schreiben, wie sie in der Frage stand
  function source(w) {
    var src = used[w] || w, x = said.split(/[\s,;.?!]+/).filter(function (t) { return norm(t) === src; })[0];
    return x || src;
  }
  // Textaufgaben (seit 29.12.2026): "Wenn ich 10 Äpfel habe und davon 2 esse, wie viel habe ich übrig?" -> "Es sind 8 Äpfel, denn 10 minus 2 ist 8."
  // Der Satz wird an Komma, "und", "dann" und der Frage geteilt; das Verb neben einer Zahl sagt, was mit ihr passiert. q = Fragewort,
  // sub / add = weniger / mehr, each = "jeder bekommt 4", div = verteilen, cost = Preis, left = "übrig" (ohne Verb: abziehen),
  // sum = "zusammen" (ohne Verb: dazuzählen), ok = Wörter, die nach "wie viele" stehen dürfen. Fragt der Satz nach etwas anderem
  // ("wie viele Kalorien"), rechnet Livo nicht. noun = so sieht die Mehrzahl hinter der Zahl aus (sonst nur die Zahl nennen).
  var STORY = {
    de: { cut: "und|dann|danach", q: "wie ?viele?|was kosten?|was bezahle|was zahle", sub: "ess\\S*|isst|aufess\\S*|gegessen|ausgeb\\S*|ausgegeben|geb\\S* .*(?:aus|ab|weg|her)|(?:geb|schenk)\\S*|(?<!es )gibt(?! mir| es)|gibst(?! mir)|verschenk\\S*|verlier\\S*|verloren|verkauf\\S*|abgeb\\S*|abgegeben|weg\\S*|trink\\S*|getrunken|verbrauch\\S*|klau\\S*|geklaut|stiehlt|gestohlen|friss\\S*|fress\\S*|kaputt\\S*|zerbrech\\S*|zerbrich\\S*|bezahl\\S*|ausgestiegen|aussteig\\S*|steig\\S* .*aus|abgezogen|abzieh\\S*|verfaul\\S*|naschen?|nasche\\S*|platz\\S*",
      add: "bekomm\\S*|krieg\\S*|dazu\\S*|hinzu\\S*|kauf\\S*|gekauft|find\\S*|gefunden|(?:gibt|gibst|schenkt|schenkst) mir|geschenkt|einsteig\\S*|steig\\S* .*ein|pfluck\\S*|sammel\\S*|sammle|gewinn\\S*|verdien\\S*|noch mal|weitere", each: "jede[rsnm]?|je|pro", div: "verteil\\S*|aufteil\\S*|teil\\S*|geteilt", cost: "kostet|kosten", left: "ubrig\\S*|ueber|uber|bleib\\S*|rest", sum: "zusammen|insgesamt|gesamt",
      ok: "habe?|hat|haben|hast|ich|er|sie|wir|du|es|sind|ist|bleiben|bleibt|noch|dann|jetzt|jeder|jedes|jede|bekommt|bekommen|brauche|brauchen|ubrig|uber|ueber|davon|insgesamt|zusammen|gibt|kriegt|muss|geld|stuck|kosten|kostet|mir|nun|am|ende|im|da|denn|fur|uns|rest|zahle|zahlen|bezahlen|alle|von|den|der|die|kaufen", noun: 1, is: "Es sind {b}, denn {a} {o} {c} ist {n}.", ops: "minus plus mal geteilt~durch", rest: "Jeder bekommt {n}, und {r} bleiben übrig.", miss: "Das reicht nicht: Es fehlen {n}.", just: "Es sind {b}." },
    en: { cut: "and|then", q: "how (?:many|much)|what do(?:es)?", sub: "eat|eats|ate|eaten|spend|spends|spent|give|gives|gave|given|lose|loses|lost|sell|sells|sold|drink|drinks|drank|use|uses|used|take away|throw away|break|breaks|get off|leave|leaves|left the", add: "(?:gives?|gave) me|get|gets|got|more|buy|buys|bought|find|finds|found|receive\\S*|earns?|wins?|add|adds|get on|picks?", each: "each|every|per", div: "share\\S*|split|divide\\S*|among|between", cost: "costs?", left: "left|remain\\S*|left over", sum: "altogether|in total|together|in all|total",
      ok: "do|does|i|you|he|she|we|they|have|has|are|is|there|left|over|now|then|each|get|gets|need|one|altogether|in|total|all|together|will|be|money|remain|remaining|still|cost|of|them|for|person|child|does|it|pay", noun: 2, is: "It's {b}, because {a} {o} {c} is {n}.", ops: "minus plus times divided~by", rest: "Everyone gets {n}, with {r} left over.", miss: "That's not enough: {n} short.", just: "It's {b}." },
    el: { cut: "και|μετα", q: "ποσ\\S+", sub: "φα\\S+|τρω\\S+|εφαγ\\S+|ξοδε\\S+|δωσ\\S+|δινω|εδωσα|χασ\\S+|χανω|εχασ\\S+|πουλ\\S+|πι\\S+|ηπια", add: "παρ\\S+|πηρ\\S+|αγορα\\S+|βρω|βρηκα|βρισκω|(?:μου )(?:δωσ\\S+|δινει|δινουν)|κερδι\\S+|ακομα|αλλα", each: "καθε|καθενα\\S*", div: "μοιρ\\S+|χωρι\\S+", cost: "κοστιζ\\S+|κανει|κανουν|εχει τιμη", left: "μεν\\S+|περισσ\\S+|υπολοιπ\\S+", sum: "συνολ\\S+|μαζι",
      ok: "μου|μενουν|μενει|εχω|εχει|εχουμε|τωρα|ακομα|συνολικα|μαζι|παιρνει|καθενασ|ο|η|το|τα|καθε|παιδι|χρειαζομαι|θα|εχουν|κοστιζουν|κανουν|ειναι|λεφτα|χρηματα|εμειναν|περισσευουν|πληρωνω|για|θελω", noun: 0, is: "Είναι {b}, γιατί {a} {o} {c} κάνει {n}.", ops: "μείον συν επί διά", rest: "Ο καθένας παίρνει {n} και περισσεύουν {r}.", miss: "Δεν φτάνουν: λείπουν {n}.", just: "Είναι {b}." },
    es: { cut: "y|luego|despues", q: "cuant[oa]s?", sub: "com\\S+|gast\\S+|(?<!me )(?:doy|da|regal\\S+)|pierd\\S+|perdi|vend\\S+|beb\\S+|quito|quitan|uso", add: "me (?:da|dan|regala|regalan)|compr\\S+|encuentr\\S+|recib\\S+|gan\\S+|mas", each: "cada\\S*|por persona", div: "repart\\S+|divid\\S+", cost: "cuestan?|vale|valen", left: "quedan?|sobran?", sum: "en total|junt[oa]s|total",
      ok: "me|te|le|nos|quedan|queda|tengo|tiene|tenemos|hay|en|total|ahora|recibe|cada|uno|una|necesito|sobran|cuestan|cuesta|dinero|son|juntos|juntas|tocan|a|valen", noun: 2, is: "Son {b}, porque {a} {o} {c} son {n}.", ops: "menos más por entre", rest: "Cada uno recibe {n} y sobran {r}.", miss: "No alcanza: faltan {n}.", just: "Son {b}." },
    fr: { cut: "et|puis|ensuite", q: "combien", sub: "mang\\S+|depens\\S+|(?<!me |m )(?:donne\\S*)|perd\\S*|vend\\S*|boi\\S*|bu|enleve\\S*|utilise\\S*", add: "(?:me|m en|m) donne\\S*|achet\\S+|trouv\\S+|recoi\\S+|gagn\\S+|de plus", each: "chacune?|chaque|par personne", div: "partag\\S+|repart\\S+|divis\\S+", cost: "coute|coutent", left: "reste\\S*", sum: "en tout|au total|ensemble",
      ok: "il|m|en|me|reste|restent|t|ai|je|j|a|elle|avons|nous|chacun|chacune|recoit|faut|tout|au|total|maintenant|coutent|coute|ont|de|d|est|ce|que|qu|dois|payer|argent|y", noun: 2, is: "Cela fait {b}, car {a} {o} {c} font {n}.", ops: "moins plus fois divisé~par", rest: "Chacun reçoit {n} et il en reste {r}.", miss: "Cela ne suffit pas : il manque {n}.", just: "Cela fait {b}." },
    it: { cut: "e|poi|dopo", q: "quant[aoei]", sub: "mangi\\S*|spend\\S*|speso|(?<!mi )(?:do|da|regal\\S+)|perd\\S+|vend\\S+|bevo|beve|tolgo|uso", add: "mi (?:da|danno|regala|regalano)|compr\\S+|trov\\S+|ricev\\S+|guadagn\\S+|altr[ie]", each: "ognun[oa]|ciascun[oa]|ogni|a testa", div: "divid\\S+|distribui\\S+", cost: "costano?|costa", left: "rest\\S+|riman\\S+|avanz\\S+", sum: "in tutto|in totale|insieme",
      ok: "me|ne|mi|restano|resta|rimangono|rimane|ho|ha|abbiamo|ci|sono|in|tutto|totale|insieme|ora|adesso|riceve|ognuno|ognuna|ciascuno|servono|costano|costa|soldi|avanzano|a|testa|pago", noun: 0, is: "Fa {b}, perché {a} {o} {c} fa {n}.", ops: "meno più per diviso", rest: "Ognuno ne riceve {n} e ne restano {r}.", miss: "Non basta: mancano {n}.", just: "Fa {b}." },
    nl: { cut: "en|dan|daarna", q: "hoeveel|wat kosten?", sub: "eet\\S*|opeet|gegeten|geef(?! .*mij)|geeft(?! (?:me|mij))|weggeef|uitgeef|verlies\\S*|verloren|verkoop\\S*|drink\\S*|gebruik\\S*", add: "krijg\\S*|(?:geeft|geef) (?:me|mij)|koop|koopt|gekocht|vind|vindt|erbij|win|verdien\\S*", each: "elk|elke|ieder|iedere|per", div: "verdeel\\S*|verdelen|deel", cost: "kost|kosten", left: "over|overblijv\\S*|blijv\\S*", sum: "samen|in totaal|totaal",
      ok: "heb|heeft|hebben|ik|hij|zij|ze|we|er|zijn|nog|over|dan|nu|krijgt|iedereen|ieder|elk|nodig|samen|in|totaal|blijven|kosten|kost|geld|houd|is|kind|moet|betalen", noun: 3, is: "Het zijn er {n}, want {a} {o} {c} is {n}.", ops: "min plus keer gedeeld~door", rest: "Iedereen krijgt er {n} en er blijven er {r} over.", miss: "Dat is niet genoeg: er ontbreken er {n}.", just: "Het is {b}." },
    pl: { cut: "i|a|potem", q: "ile", sub: "zje\\S+|jem|wyda\\S+|odda\\S+|dam|daje|zgubi\\S+|trace|strac\\S+|sprzeda\\S+|wypij\\S+|zuzy\\S+", add: "dosta\\S+|kupi\\S+|kupuj\\S+|znajd\\S+|znalaz\\S+|zarobi\\S+|jeszcze|dodatkow\\S+", each: "kazd\\S+|po", div: "podziel\\S+|dziel\\S+|rozdziel\\S+", cost: "kosztuj\\S+", left: "zosta\\S+", sum: "razem|lacznie|w sumie",
      ok: "mi|zostanie|zostaje|zostalo|mam|ma|mamy|jest|razem|lacznie|w|sumie|teraz|dostanie|kazdy|kazde|kazda|potrzebuje|kosztuja|kosztuje|pieniedzy|ich|to|zaplace|za", noun: 0, is: "To {n}, bo {a} {o} {c} to {n}.", ops: "minus plus razy podzielone~przez", rest: "Każdy dostanie {n}, a zostanie {r}.", miss: "To za mało: brakuje {n}.", just: "To {b}." },
    pt: { cut: "e|depois", q: "quant[oa]s?", sub: "com\\S+|gast\\S+|(?<!me )(?:dou|da|der|ofereco)|perc\\S+|perd\\S+|vend\\S+|beb\\S+|uso", add: "me (?:da|dao|derem|der)|compr\\S+|encontr\\S+|receb\\S+|ganh\\S+|mais", each: "cada|por pessoa", div: "divid\\S+|repart\\S+|distribu\\S+", cost: "custam?", left: "sobr\\S+|rest\\S+|fic\\S+", sum: "no total|ao todo|junt[oa]s",
      ok: "me|sobram|sobra|restam|resta|tenho|tem|temos|ha|no|total|ao|todo|agora|recebe|cada|um|uma|preciso|custam|custa|dinheiro|sao|fico|com|juntos|juntas|pago", noun: 2, is: "São {b}, porque {a} {o} {c} são {n}.", ops: "menos mais vezes a~dividir~por", rest: "Cada um recebe {n} e sobram {r}.", miss: "Não chega: faltam {n}.", just: "São {b}." },
    tr: { cut: "ve|sonra", q: "kac|ne kadar", sub: "ye\\S+|yiyo\\S+|harca\\S+|ver(?:irsem|dim|iyorum|ip|ir|di)|kaybe\\S+|sat\\S+|ic\\S+", add: "al\\S+|bul\\S+|kazan\\S+|daha|ver(?:irse|irlerse)", each: "her\\S*|biri", div: "bol\\S+|paylas\\S+|dagit\\S+", cost: "tutar|lira|euro|fiyat\\S*", left: "kal\\S+", sum: "toplam\\S*|birlikte",
      ok: "tane|kalir|kaldi|var|olur|toplam|duser|alir|her|birine|gerekir|gerek|tutar|eder|lira|euro|elma|elmam|param|para|kisi|cocuga|adet", noun: 0, is: "Sonuç {n}: {a} {o} {c}, {n} eder.", ops: "eksi artı çarpı bölü", rest: "Herkese {n} düşer, {r} kalır.", miss: "Yetmiyor: {n} eksik.", just: "Sonuç {b}." }
  };
  // Zahlen, die keine Stückzahl sind ("um 8 Uhr", "am 5. Mai"), und Rechenarten, die Livo hier nicht kann
  var NO_STORY = /\d+[.:]\d\d ?uhr|\d ?(?:%|prozent|percent|uhr|o clock|grad)|\d\.? (?:januar|februar|marz|april|mai|juni|juli|august|september|oktober|november|dezember)/;
  function story(text, X, l) {
    var W = STORY[l], w = function (k) { return new RegExp("(^| )(?:" + W[k] + ")(?= |$)"); };
    if (!W || text.length > 200 || !/[?]|\p{L}/u.test(text)) return null;
    // ganze Sätze normieren, Komma nur in Zahlen behalten
    var raw = String(text).replace(/\bEinen?\b/g, "ein"), t = digits(norm(raw.replace(/([,.;:!?])(?=\s|$)/g, " | ").replace(/€/g, " euro ").replace(/(\p{L})['’`´-](?=\p{L})/gu, "$1 ")).replace(/ ?\| ?/g, " | "), X), qm = new RegExp("(^| )(?:" + W.q + ")(?= |$)").exec(t);
    t = t.replace(/(\d)(?=[a-zα-ω])/g, "$1 ");
    qm = new RegExp("(^| )(?:" + W.q + ")(?= |$)").exec(t);
    if (!qm || NO_STORY.test(t)) return null;
    var nums = t.match(new RegExp("(^| )" + NUM + "(?= |$)", "g")) || [];
    if (nums.length < 2 || nums.length > 4) return null;
    var before = t.slice(0, qm.index), ask = t.slice(qm.index).trim(), after = "";
    if (l === "tr") { before = t; ask = t.slice(qm.index).trim(); }
    var IF = { de: "wenn|falls", en: "if|when", el: "αν|οταν", es: "si", fr: "si|quand", it: "se", nl: "als", pl: "jesli|jezeli|gdy", pt: "se" }[l];
    if (IF && !before.replace(/[ |]/g, "") && ask.indexOf(" | ") < 0) ask = ask.replace(new RegExp(" (?=(?:" + IF + ") )"), " | ");
    var at = ask.indexOf(" | "); if (at > 0) { after = ask.slice(at + 3); ask = ask.slice(0, at); } // "Wie viel bleibt, wenn ich 10 habe und 2 esse?"
    ask = ask.replace(/ ?\|/g, "").trim();
    var val = function (s) { return (s.match(new RegExp("(^| )" + NUM + "(?= |$)", "g")) || []).map(function (x) { return toNum(x.trim(), X); }); };
    var parts = (before + " | " + after).split(new RegExp(" ?\\| ?| (?:" + W.cut + ") ")).map(function (x) { return x.trim(); }).filter(Boolean);
    // Ein Preis: "Ein Kaffee kostet 3 Euro, was kosten 4 Kaffee?", "3 Brötchen kosten 2 Euro, was kosten 6?"
    var all = val(t), tail = val(ask), nounOf = function (n) { // Wort hinter der Zahl, wie es geschrieben wurde
      var re = /(\d+(?:[.,]\d+)*)\s*(€|\p{L}+)(?:\s+(\p{Lu}\p{L}+))?/gu, m = null, y, word;
      while (!m && (y = re.exec(String(text)))) if (toNum(y[1], X) === n) m = y.slice(1);
      if (!m) { var words = String(text).split(/\s+/), tk = words.map(function (x) { return digits(norm(x), X); }), i = tk.indexOf(String(n)); m = i >= 0 && !/[,.;?!]$/.test(words[i]) ? [0, words[i + 1], words[i + 2]] : null; }
      if (!m || !m[1]) return "";
      if (/^(€|euro|euros|ευρώ|ευρω)$/i.test(m[1])) return l === "el" ? "ευρώ" : l === "es" || l === "fr" || l === "pt" || l === "en" ? "euros" : l === "tr" ? "euro" : l === "de" ? "Euro" : "euro";
      word = m[1];
      if (l === "de") { word = /^\p{Lu}/u.test(m[1]) ? m[1] : m[2] && /^\p{Lu}/u.test(m[2]) ? m[2] : ""; return word; }
      return W.noun === 2 && /s$/i.test(word) || W.noun === 3 && /(s|en)$/i.test(word) ? word : "";
    };
    var ops = W.ops.split(" ").map(function (x) { return x.replace(/~/g, " "); });
    var say = function (a, op, c, n, noun) {
      if (n < 0) return W.miss.replace("{n}", show(-n, X));
      var cash = /^(euros?|ευρώ)$/i.test(noun) && n % 1 && X.loc, num = cash ? n.toLocaleString(cash, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : show(n, X);
      var b = num + (noun && (n !== 1 || /^euro$/i.test(noun)) ? " " + noun : ""), o = (op === null ? W.just : W.is).replace("{b}", b).replace("{a}", show(a, X)).replace("{o}", ops[op]).replace("{c}", cash && c % 1 ? c.toLocaleString(cash, { minimumFractionDigits: 2 }) : show(c, X)).split("{n}").join(num);
      if (n === 1 && l === "de") o = o.replace(/^Es sind 1(?=[ ,.])/, "Es ist 1");
      return l === "fr" ? o.replace(/ ([:?!;])/g, "\u00a0$1") : o;
    };
    var same3 = function (a, b) { return norm(a).slice(0, 3) === norm(b).slice(0, 3); };
    var words = ask.replace(new RegExp("^(?:" + W.q + ")(?= |$)"), " ").split(" ").filter(function (x) { return x && !/^\d/.test(x); }), ok = new RegExp("^(?:" + W.ok + ")$");
    if (w("cost").test(before) && tail.length === 1 && l !== "tr") {
      var p = parts.filter(function (x) { return w("cost").test(x); }), v = p.length === 1 ? val(p[0]) : [], c = w("cost").exec(p[0] || ""), a1 = v.length === 2 ? v[0] : 1, price = v[v.length - 1];
      if (!v.length || v.length > 2 || all.length !== v.length + 1 || !c || !a1 || !val(p[0].slice(c.index)).length) return null;
      var thing = p[0].slice(0, c.index).replace(new RegExp("(^| )(?:" + NUM + ")(?= |$)"), " ").split(" ").filter(function (x) { return x.length > 2; });
      var other = words.filter(function (x) { return !ok.test(x) && !w("cost").test(x); });
      if (other.length && !other.some(function (x) { return thing.some(function (y) { return same3(x, y); }); })) return null; // "Ein Kilo … 500 Gramm"
      return a1 === 1 ? say(tail[0], 2, price, tail[0] * price, nounOf(price)) : say(0, null, 0, Math.round(tail[0] * price / a1 * 100) / 100, nounOf(price));
    }
    if (tail.length && l !== "tr") { if (tail.length === all.length) { parts = [ask]; } else return null; }
    // "Wie viele …" fragt nach denselben Dingen
    var noun = "", first = parts.filter(function (x) { return val(x).length; })[0];
    if (!first || !tail.length === false && l !== "tr") return null;
    var strange = l === "tr" ? [] : words.filter(function (x) { return !ok.test(x) && !w("left").test(x) && !w("sum").test(x) && !w("sub").test(x) && !w("add").test(x) && !before.split(" ").concat(after.split(" ")).some(function (y) { return y.length > 2 && x.length > 2 && same3(x, y); }); });
    // "Wie viele Äpfel bleiben, wenn ich 10 habe und 2 esse?": das Ding steht nur in der Frage
    var named = "";
    if (strange.length === 1 && !before.replace(/[ |]/g, "") && all.every(function (n) { return !nounOf(n); }) && ask.split(" ").indexOf(strange[0]) < 3) {
      named = String(text).split(/[\s,.;?!¿¡]+/).filter(function (x) { return norm(x) === strange[0]; })[0] || "";
      if (l === "de" ? !/^\p{Lu}/u.test(named) : !W.noun || !/s$/i.test(named)) named = "";
      strange = [];
    }
    if (strange.length) return null;
    var withNum = parts.filter(function (x) { return val(x).length; }), whole = parts.join(" ");
    // verteilen: "12 Kekse auf 4 Kinder verteile"
    if (w("div").test(whole) && all.length === 2) {
      var a = all[0], d = all[1], mid = w("div").exec(t.slice(t.search(/\d/)).replace(/^\d\S*/, "").replace(new RegExp(NUM + ".*$"), "")); // "5 Freunde teilen sich 20 Euro"
      if (mid && !/ (?:auf|durch|unter|an|zwischen|among|between|by|entre|por|en|par|tra|fra|per|in|σε|στα|στουσ|μεταξυ|με|over|onder|door|tussen|miedzy|na|przez|pomiedzy) \d/.test(t)) { a = all[1]; d = all[0]; }
      if (!d || a <= 0) return null;
      noun = nounOf(a);
      if (a % d && !/euro|€|liter/i.test(noun)) return a > d && a % 1 === 0 && d % 1 === 0 ? W.rest.replace("{n}", show(Math.floor(a / d), X)).replace("{r}", show(a % d, X)).replace(/bekommt (\d+), und 1 bleiben/, "bekommt $1, und 1 bleibt") : null;
      return say(a, 3, d, a / d, noun);
    }
    if (w("each").test(whole) && all.length === 2 && !w("left").test(ask) && !w("sub").test(whole)) return say(all[0], 2, all[1], all[0] * all[1], nounOf(w("each").test(withNum[0]) && withNum.length > 1 ? all[0] : all[1]));
    // Schritt für Schritt: 10 haben, 2 essen, 3 kaufen
    if (withNum.some(function (x) { return val(x).length !== 1; }) || withNum.length !== all.length - (l === "tr" ? 0 : 0)) return null;
    if (w("sub").test(withNum[0]) && !w("left").test(ask)) return null;
    var sum = val(withNum[0])[0], start = sum, op = null, lastN = 0, steps = 0, i;
    noun = nounOf(sum) || named;
    for (i = 1; i < withNum.length; i++) {
      lastN = val(withNum[i])[0];
      // "gibt mir" vor "gibt": erst mehr, dann weniger - außer "davon"
      op = w("add").test(withNum[i]) && !(w("sub").test(withNum[i]) && !/ (?:mir|me|mij|μου|mi) /.test(" " + withNum[i] + " ")) ? 1 : w("sub").test(withNum[i]) ? 0 : w("left").test(ask) ? 0 : w("sum").test(ask) ? 1 : null;
      if (op === null) return null;
      var own = nounOf(lastN);
      if (own && noun && lastN !== sum && !same3(own, noun)) { if (!w("sum").test(ask)) return null; noun = ""; } // Äpfel und Birnen
      sum += op ? lastN : -lastN; steps++;
      if (sum < 0) return W.miss.replace("{n}", show(-sum, X));
    }
    return steps === 1 ? say(start, op, lastN, sum, noun) : say(0, null, 0, sum, noun);
  }
  var said = "";
  root.livoRechnen = function (text, loose) {
    var l = lang(), X = L[l];
    if (!X) return null;
    if (root.livoZahlwort) text = root.livoZahlwort(String(text || ""), l); // "zehn Prozent von achtzig"
    var s = norm(text);
    if (s.length > 120) return story(text, X, l);
    if (!s) return null;
    said = String(text);
    s = german(s, X);
    s = digits(s.replace(X.halfOne, "$1$2"), X);
    s = follow(s, X);
    var old = mem;
    mem = null;
    var r = percent(s, X) || units(s, X, l, loose) || arith(s, X) || kitchen(s, X) || chance(s, X);
    if (r) lastS = s; else mem = old;
    return r || story(text, X, l);
  };
})(typeof window !== "undefined" ? window : globalThis);
