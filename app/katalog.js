// heylivo: Fragenkatalog in "Frag Livo" (seit 24.12.2026) - ohne Datenbank, die Suche läuft auf dem Gerät: erst Regeln (hier), dann Bedeutungssuche (ml.js).
//   "Wie oft sollte man die Waschmaschine reinigen?" -> Antwort + Knopf "Erinnerung eintragen" (jeden Monat)
//   "Ist heylivo kostenlos?"                        -> Fragen zu heylivo selbst (Gruppe "heylivo"), vor Bedienung und Kündigung
// Einträge: app/fragen/<Sprache>/<Gruppe>.json, gebaut und geprüft mit automation/fragen/bauen.mjs - dort ändern, nie hier.
//   { i: Nr, f: [Frage, weitere Formulierungen], a: Antwort, e: [Titel, Rhythmus], q: Quelle, u: Link, l: Land }
//   Rhythmus: m1 = jeden Monat, m12 = jedes Jahr, d7 = jede Woche, y10-01 = jedes Jahr am 1. Oktober, i7 = einmal in 7 Tagen,
//   l28 = 28 Tage vor einem Datum, das der Nutzer im Formular einträgt
// Geladen wird erst beim Öffnen von "Frag Livo", jede Gruppe für sich. Fehlt eine Gruppe, geht alles andere weiter.
//
// Suche: seltene Wörter zählen mehr als häufige ("Schokolade" mehr als "Hund"), und Wörter, die der Katalog nicht kennt,
// zählen voll dagegen. Darum bekommt "Darf mein Hund Zwiebeln essen?" nicht die Antwort zur Schokolade.
// Lieber keine Antwort als eine falsche: Sind zwei Einträge fast gleich gut, antwortet Livo nicht aus dem Katalog.
// Läuft auch in Node (automation/fragen/bauen.mjs testet damit). In index.html NACH wissen.js laden.

(function (root) {
  var GROUPS = ["heylivo", "termine", "haushalt", "kochen", "auto", "geld", "gesundheit", "haustiere", "reisen", "familie", "garten", "technik", "behoerden", "masse", "wissen"];
  var VERSION = 192; // hochzählen, wenn sich Einträge ändern (sonst nimmt der Browser die alten)
  var SURE = 0.74, LATE = 0.66, APP = 0.6, GAP = 0.06, MAYBE = 0.55;
  // Je Sprache: stop = Wörter ohne Inhalt, end = Endungen, type = Art der Frage, mine = persönliche Frage.
  // Nur Sprachen, die hier stehen, haben einen Katalog.
  var L = {
    de: {
      stop: "mus kan bis ab was wer wie wo wann warum wieso weshalb welche welcher welches welchen welchem wieviel viel viele lange oft haufig ist sind war waren wird werden wurde hat habe haben hast hatte kann kannst konnen konnte muss musst mussen darf durfen soll sollte sollten sollen soll gibt gibts es ein eine einen einem einer eines der die das den dem des dies diese dieser und oder mit von vom zu zum zur bei beim im in ins am an auf aus fur uber um nach vor als so ich du er sie wir ihr mir mich dir dich man mein meine meinen meinem meiner meines dein deine sich noch auch schon denn eigentlich genau bitte livo hey sag sage mal etwa ungefahr richtig besten am eher immer nur ja nein da dann dafur damit tun machen mache macht pro jede jeden jedes alle damit wenn ob nicht mehr sein bekomme brauche braucht brauchen brauch gut gute ideal ideale alt jahr jahre jahren tag tage tagen taglich stunde stunden minute minuten vorher halt halten haltbar haltbarkeit dauer dauert app heylivo kommen komme kommt stelle nehmen nehme will mochte wollen",
      // schwache Wörter: zählen nur ein Drittel (sagen wenig über das Thema)
      weak: "essen fressen trinken aufziehen monat monaten fertig hilft hilfe schlimm neu neue neuen neues geben gegeben benutzen finden schnell lassen bleiben gehen geht heute person kopf kuche wohnzimmer zimmer haus zuhause",
      // Alltagswörter: Sie zählen nur ein Viertel, unbekannte fast gar nicht ("Der Wasserhahn in der Küche tropft ständig"). Nur Verben,
      // Eigenschaften und Füllwörter - nie Hauptwörter, denn ein unbekanntes Hauptwort heißt meist: andere Frage
      common: "abgegangen abgehen alles andere anders anfangen angeblich ansonsten arg aufhoren ausserdem bald beachten bei beide beste bestimmt bin bisher bisschen blod blode brachte bringe bringen bringt daheim dabei danach daran davon dazu denken denke denkt deshalb deutlich doof draussen drin drinnen echt einfach einige einmal endlich erst erstes etwas extra fallt fast fest finde findet frage fragen fuhlt funktioniert gar ganz ganze ganzen gegangen gehoren gehort gekommen gekriegt gelassen gemacht gerade gern gerne geschafft gesehen gestern gewesen geworden gewohnlich glaube glauben gleich gross grosse grossen hassliche hasslich hier hilf hin hinbekommen hinkriegen hole holen hore ihn ihm ihnen inzwischen irgendwas irgendwie irgendwo jemand kaputt kenne kennt klappt kleine kleinen klein komisch komische komplett konnt kriege kriegen kriegt kurz lasse lasst leicht leider letzte lieber liegen liegt los machst manchmal merke merkt merken moglich moglichst momentan nach nachste natuerlich naturlich nehmt nett nie niemand normal normalerweise nun ob obwohl oben ordentlich packen passiert passieren plotzlich probiert problem rausbekommen raus regelmassig rein richtige richtigen ruhig sache sachen schaffe schaffen schlecht schlechte schlimme schnellsten schon schone schwer sehe sehen seit selber selbst setzen sinnvoll sogar sollst sonst spat standig staendig stehen steht stark starke stark stellen stimmt sorgen suche suchen super tatsachlich tipp tipps toll total trotz trotzdem trick tricks uberall uberhaupt ubel ubler uble ubrig umgehen uns unser unsere unserem unseren unten unterwegs verhindern vermeiden versuche versucht verstehe viele vielleicht voll vollig vorher vorne wahrscheinlich weg wegbekommen weiter weiss weisst weit wenig weniger werde wichtig wichtige wieder wirklich wissen wohl wollte womit worauf woran wurde wurden zeig zeige ziemlich zurzeit zusammen zwischen angeschnitten angeschnittene angeschnittener geschnittene geschnittener offene offener offenen offenes geoffnet geoffnete geoffneter frische frischer frisches frischen restliche restlichen vorgestern gehe gib gilt helfen immer jetzt klar lasst leben meisten mag meinst mogen musste nicht nichts noch notig nur oft ohne passt passen paar sowas sowieso so standig tut unbedingt ungern voran wegen wem wen wessen wohin woher wozu wurdest",
      // gleiche Bedeutung (Wortstämme): das erste Wort steht für alle
      same: ["ei eier", "kost bezahl zahl teuer preis", "gratis kostenlos umsonst", "handy telefon smartphone iphonehandy", "computer laptop pc notebook", "wechsel austausch tausch erneuer ersetz",
        "reinig putz sauber saubermach", "pruf uberpruf kontrollier kontroll check", "erinner benachrichtig push", "losch entfern", "auftau tau", "konto account", "quitt kassenbo bon kassenzettel", "gegoss giess", "stink gestank riech geruch muffel", "umzug umzieh umgezog", "ersatz alternativ", "nutz benutz verwend", "gestohlen geklaut", "katz kater kitten", "geldbeutel geldborse portemonnaie portmonee brieftasche", "arbeitgeber chef chefin boss", "gehalt lohn", "gekundigt gefeuert entlassen", "job arbeitsstelle arbeitsplatz",
        "toilette klo wc", "katzenklo katzentoilette", "fernseher tv", "fahrrad rad bike", "sofa couch", "mohre karotte", "mull abfall", "lauch porree", "brotchen semmel", "hackfleisch hack", "kind sohn tochter", "plastik kunststoff", "zug bahn", "rechnung faktura", "schmerz weh"],
      end: /(ungen|ung|ern|en|er|es|em|et|st|e|n|s|t)$/,
      type: {
        often: /(^| )(wie (oft|haufig|regelmassig)|in welchen abstanden|welchem abstand)( |$)/,
        keep: /(^| )(haltbar|haltbarkeit|halt|halten|aufheben|aufbewahren)( |$)/, // "Wie lange hält …?", nicht "Wie lange kochen …?"
        long: /(^| )(wie lang|wie lange|wie viele (minuten|stunden)|dauert|dauer)( |$)/,
        mins: /(^| )(wie viele (minuten|stunden)|wie lange (kocht|kochen|koche|braucht|backt|backen|muss|mussen|dauert))( |$)/,
        bad: /(^| )(noch gut|noch essbar|noch geniessbar|schlecht( geworden)?|verdorben|abgelaufen|verschimmelt|schimmelt|schimmeln)( |$)|^(kann|darf) .* noch (essen|trinken|verwenden|benutzen)$/, // "Ist der Joghurt noch gut?"
        when: /(^| )(wann|wie fruh|wie zeitig|bis wann|ab wann|welche[nmr]? (monat|jahreszeit|zeitpunkt)|beste zeit)( |$)/,
        much: /(^| )(wie viel|wieviel|wie viele|wieviele|menge)( |$)/,
        warm: /(^| )(grad|temperatur|warm|heiss|kalt)( |$)/,
        cost: /(^| )(kostet|kosten|teuer|preis)( |$)/,
        where: /(^| )(wo|woher(?! weiss)|wohin)( |$)/,
        size: /(^| )wie (alt|gross|schwer|hoch|weit|tief|schnell)( |$)/,
        who: /(^| )(wer|wem|wen)( |$)/,
        may: /(^| )(darf|durfen|giftig|erlaubt)( |$)/
      },
      mine: /(^| )(mein|meine|meinen|meinem|meiner|meines|habe ich|hab ich)( |$)/,
      // "Wann ist Zahnarzt?", "Wann muss ich zum Flughafen?" meint die eigenen Fristen oder den Kalender
      // Anleitung oder Erlaubnis: "Wie reinige ich mein Handy?" fragt trotz "mein" nicht nach einer eigenen Frist
      howto: /^(wie (?!lang|viel|oft|spat|alt|haufig)|warum |wieso |weshalb |was (mache|tue|muss|kann|soll|hilft|tun) |kann |darf |muss |soll |welche )|(^| )was (tun|mache ich|soll ich machen|kann ich tun)$/,
      fact: / (beste zeit|moglich|schlecht|verdorben|reif|verjahrt|raus|erste zahn)( |$)/, // "Wann ist Reis schlecht?" ist trotz "Wann ist" keine eigene Frist
      back: /kundig|widerruf|zuruck|umtausch|retour|ruckgabe|stornier/, // sonst antwortet notice.js
      own: /^wer .*(heute|morgen|gerade|diese woche)( |$)|^wann (heirate|arbeite|fliege|fahre|gehe|treffe|verreise) (ich|wir)( |$)|^wann (ist|sind|war|habe|hab|hatte|muss ich (zum|zur|in|nach)|kommt|(geht|fahrt|startet|fliegt|lauft|endet) (mein|meine|unser|unsere))( |$)|^wie viel\S* .*hab(e)? ich noch$|^wie alt (ist|sind|bin|war) (mein|meine|unser|unsere|ich)( |$)|^wie (viel|viele|lange|lang)( .*)? (noch )?bis (zu|zum|zur|mein|meine|meinem|meiner)( |$)/, app: /(^| )(livo|heylivo|app)( |$)/,
      never: /^tag der (deutschen einheit|arbeit)$|^wann (wird|werden|kommt|ist) .*(mull|sack|tonne|papier)|(^| )feiertage?( .*)? (sind|gibt|hat|ist) (im|es|in|am|heute|morgen)( |$)|^welche feiertage|^wie heiss(t|en) (mein|unser)|visum gultig|^(und )?in \S+( \S+)?$|(^| )(wie spat|wie ?viel uhr|uhrzeit|zeitverschiebung|wie (ist|wird) (das|es) (wetter|warm|kalt)|regnet es (heute|morgen|in)|wie (warm|kalt) (ist|wird))( |$)|^wie (wird|werde) (man|ich) \S+$|^(bis )?wann .*(^| )mein\S* .*kundig/, // "Wie wird man Arzt?"
      asks: /^(wie|was|wann|wo|woher|wohin|warum|wieso|welche[rnms]?|wer|darf|durfen|kann|konnen|muss|mussen|soll|sollte|ist|sind|gibt|hilft|braucht|brauche) ./, // nur auf Fragen zurückfragen
      next: /^((und|oder|aber)( (was ist mit|wie ist es (mit|bei)|wie sieht es (mit|bei)|bei|fur|mit))?|was ist mit|wie ist es (mit|bei)|wie sieht es (mit|bei))( |$)|^(?=wie |wann )/ // Nachfrage: "Und bei Katzen?"
    },
    en: {
      stop: "until till by from what who whom whose how where when why which much many long often is are was were be been being will would has have had do does did can could must should may might shall there it its a an the this that these those and or with of to at in into on onto out off over for about around after before than as so i you he she we they me my mine your yours his her our their us them one also yet still already actually exactly please livo hey tell say once roughly right best better rather always only yes no not then done doing make makes making per each every all if more need needs needed good ideal old year years day days hour hours minute minutes keep keeps last lasts kept take takes took get gets got getting want wants app heylivo come comes re ve ll some any use up",
      weak: "eat eating drink month months ready help helps bad new give find quickly fast let stay go goes going today person people kitchen living room house home",
      common: "anything something else different start apparently stop soon bring brings think why clearly outside inside really simply sometimes finally first last extra quite whole gone belong like likely loved did done seen yesterday became usually believe same big large ugly here fetch hear them meanwhile somehow somewhere someone broken know works small little strange totally short leave leaves unfortunately leaning lying loose maybe notice possibly most now next naturally nice never nobody normal normally though top properly pack happen happens happened suddenly tried trying problem regularly correct quiet thing things manage worse beautiful hard see since self set sensible nevertheless late constantly stands strong place put worry search looking great actual tip tips total despite super advice idea ideas way ways",
      same: ["cost pay price expensive cheap fee", "free gratis", "phone mobile cell smartphone cellphone", "computer laptop pc notebook", "change replace swap renew exchange", "clean wash scrub", "check inspect test", "remind notify notification push", "delete remove erase", "thaw defrost", "account login", "receipt bill", "smell stink odour odor", "move moving relocate", "substitute alternative instead", "stolen nicked", "cat kitten kitty", "wallet purse", "boss employer manager", "salary wage pay", "fired dismissed sacked", "job work workplace",
        "toilet loo wc bathroom", "tv television telly", "bike bicycle cycle", "sofa couch", "rubbish trash garbage waste bin", "kid child son daughter children", "train railway", "ache pain hurt sore", "doctor gp physician", "flat apartment", "courgette zucchini", "aubergine eggplant", "vacation holiday trip", "gram gramm g", "centimetre centimeter cm", "metre meter", "litre liter", "millilitre milliliter ml", "kilometre kilometer km", "resume cv", "colour color"],
      end: /(ings|ing|ies|ed|es|s|ly|e|y)$/,
      type: {
        often: /(^| )(how (often|frequently|many times)|how regularly)( |$)/,
        keep: /(^| )(shelf life|keep|keeps|last|lasts|stored|store|good for)( |$)/,
        long: /(^| )(how long|how many (minutes|hours)|duration)( |$)/,
        mins: /(^| )(how many (minutes|hours)|how long (do|does|should|to|must) .*(cook|boil|bake|roast|take|fry))( |$)/,
        bad: /(^| )(still good|still ok|still safe|gone off|gone bad|spoiled|spoilt|expired|mouldy|moldy)( |$)|^can (i|you) still (eat|drink|use) /,
        when: /(^| )(when|how early|how soon|what time|which month|best time|how far in advance)( |$)/,
        much: /(^| )(how much|how many|amount)( |$)/,
        warm: /(^| )(degrees|temperature|warm|hot|cold)( |$)/,
        cost: /(^| )(cost|costs|expensive|price|charge)( |$)/,
        where: /(^| )where( |$)/,
        size: /(^| )how (old|big|tall|heavy|high|far|deep|fast)( |$)/,
        who: /(^| )(who|whom|whose)( |$)/,
        may: /(^| )(may|allowed|toxic|poisonous|legal)( |$)/
      },
      mine: /(^| )(my|mine|our|do i have|have i got)( |$)/,
      howto: /^(how (do|can|should|to) |why |what (do|can|should) i |can i |may i |should i |do i need |which )|(^| )what (to do|can i do|should i do|do i do)$/,
      fact: /^when (is|are|does|do|did|was|were) (?!(my|our|i (?!have to )|we) )/, plain: /(^| )should i( |$)|^(who|what|why|how do) /, // exact(): word for word in the catalogue, so "When is strawberry season?" is no own deadline
      back: /cancel|return|refund|withdraw|exchange/,
      own: /^who .*(today|tomorrow|right now|this week)( |$)|^when (am|do|did|will) (i|we)( |$)|^when (is|are|was|were|does|do|did|will) (the |my |our )?|^how (many|much) .*(do i have|have i) left$|^how old (is|are|am|was) (my|our|i)( |$)|^how (many|much|long)( .*)? (until|till|to go)( |$)/,
      app: /(^| )(livo|heylivo|app)( |$)/,
      never: /^(labou?r|independence|memorial|boxing) day$|(^| )(bank|public) holidays?( |$)|^(and )?in \S+( \S+)?$|(^| )(what time is it|time zone|time difference|how (is|will) (the weather|it)|\d+ (times|plus|minus|divided|x|percent of)|what s the weather|will it rain|is it raining|how (warm|cold|hot) (is|will))( |$)|^what s the time/,
      asks: /^(how|what|when|where|why|which|who|may|can|could|must|should|is|are|do|does|need|will) ./,
      next: /^((and|or|but)( (what|how) about| with| for| in)?|(what|how) about)( |$)|^(?=how |when )/
    },
    el: {
      stop: "τι ποιοσ ποια ποιο ποιοι ποιεσ ποιον ποιαν πωσ που ποτε γιατι ποσο ποσα ποσεσ ποσοι ποσοσ ποση ειναι ειμαι εισαι ηταν εχω εχει εχεισ εχουν εχουμε υπαρχει υπαρχουν μπορω μπορει μπορεισ μπορουμε πρεπει χρειαζεται χρειαζομαι θελω θελει θα να μη μην δεν δε ο η το οι τα του τησ των τον την τη τισ τουσ στο στη στην στον στα στισ στουσ ενα ενασ μια μιαν εναν ενοσ μιασ και η κι με σε για απο ωσ μεχρι μετα πριν κατα περι προσ χωρισ πανω κατω μεσα αν οταν οπωσ σαν εγω εσυ αυτο αυτη αυτοσ αυτα αυτεσ αυτοι αυτον αυτην εκεινο μου σου του μασ σασ τουσ με σε ακομα ηδη μονο παντα πολυ πιο περιπου παρακαλω livo λιβο hey πεσ πεισ μια φορα τωρα οχι ναι τοτε κανω κανει κανεισ κανουμε κανουν γινεται γινονται γινει σωστα καλυτερα καλα καθε ολα ολο ολη χρονο χρονια μερα μερεσ ωρα ωρεσ λεπτα κραταει κρατανε κρατα διαρκει διαρκουν παιρνω παιρνει παιρνουν ερχεται app εφαρμογη heylivo καποιοσ κανεισ",
      weak: "τρωω φαω φαει πινω μηνα μηνεσ ετοιμο βοηθαει βοηθει κακο νεο νεα δινω βρισκω γρηγορα σημερα ατομο ατομα κουζινα δωματιο σπιτι",
      common: "κατι αλλο διαφορετικο αρχιζω ξεκιναω φαινεται σταματαω συντομα φερνω σκεφτομαι ξεκαθαρα εξω πραγματικα απλα απλωσ μερικεσ φορεσ τελικα πρωτα τελευταια αρκετα ολοκληρο ανηκει συνηθωσ πιστευω ιδιο ιδια μεγαλο μεγαλη ασχημο εδω εκει ακουω στο μεταξυ καπου χαλασε χαλασμενο ξερω δουλευει μικρο μικρη λιγο περιεργο φευγω δυστυχωσ ισωσ προσεχω περισσοτερο φυσικα ωραιο ποτε κανενασ κανονικα συμβαινει συνεβη ξαφνικα προσπαθω προβλημα τακτικα ησυχο πραγμα πραγματα χειροτερο ομορφο δυσκολο βλεπω ομωσ αργα συνεχεια δυνατα θεση βαζω ανησυχω ψαχνω συμβουλη συμβουλεσ ιδεα ιδεεσ τροποσ σουπερ παρα",
      same: ["κοστιζει κοστοσ τιμη πληρωνω ακριβο φθηνο χρεωση", "δωρεαν τζαμπα", "κινητο τηλεφωνο smartphone", "υπολογιστησ laptop λαπτοπ pc", "αλλαζω αντικαθιστω ανανεωνω", "καθαριζω πλενω καθαρισμα πλυσιμο", "ελεγχω ελεγχοσ", "υπενθυμιση ειδοποιηση", "διαγραφω σβηνω διαγραφη", "ξεπαγωνω αποψυξη", "λογαριασμοσ συνδεση", "αποδειξη τιμολογιο", "μυριζει βρωμαει μυρωδια", "μετακομιση μετακομιζω", "ταξιδι διακοπεσ", "δουλεια εργασια", "μισθοσ αμοιβη", "τουαλετα wc λεκανη", "τηλεοραση tv", "ποδηλατο", "καναπεσ", "σκουπιδια απορριμματα", "παιδι παιδια γιοσ κορη", "ποναει πονοσ", "γιατροσ ιατροσ", "αυτοκινητο αμαξι", "αστυνομια", "internet ιντερνετ wifi", "μαθαινω εκμαθηση", "κλεινω κρατηση"],
      end: /(ματων|ματοσ|ματα|ουσαν|ουμε|ουν|ετε|εισ|ουσ|εων|εωσ|ιου|ιων|ων|οσ|ου|οι|εσ|ασ|ησ|ισ|ει|αω|αει|μα|α|η|ο|ε|ι|υ|ω|σ|ν)$/,
      type: {
        often: /(^| )(καθε ποτε|ποσο συχνα|ποσεσ φορεσ)( |$)/,
        keep: /(^| )(κραταει|κρατανε|διατηρειται|διατηρουνται|διατηρω|διαρκεια ζωησ|αποθηκευω|φυλαω)( |$)/,
        long: /(^| )(ποση ωρα|ποσο καιρο|ποσο διαρκει|ποσα λεπτα|ποσεσ ωρεσ|διαρκεια)( |$)/,
        mins: /(^| )(ποσα λεπτα|ποση ωρα .*(βραζ|ψην|μαγειρ|τηγαν))/,
        bad: /(^| )(χαλασε|χαλασμεν\S*|χαλαει|ληξει|ληγμεν\S*|μουχλ\S*|τρωγεται ακομα)( |$)/,
        when: /(^| )(ποτε|τι ωρα|ποιον μηνα|ποσο πριν|ποσο νωρισ)( |$)/,
        much: /(^| )(ποσο|ποσα|ποσεσ|ποσοι|ποσοτητα)( |$)/,
        warm: /(^| )(βαθμουσ|βαθμοι|βαθμων|θερμοκρασια|ζεστ\S*|κρυ\S*)( |$)/,
        cost: /(^| )(κοστιζει|κοστιζουν|τιμη|κοστοσ|πληρωνω|ακριβ\S*|ποσο κανει)( |$)/,
        where: /(^| )που (ειναι|βρισκ|βαζ|πετ|πα|αγοραζ|φυλα|υπαρχ|μενει|ζ)/,
        size: /(^| )(ποσο (μεγαλ\S*|ψηλ\S*|βαρ\S*|μακρια|βαθ\S*|γρηγορα)|τι ηλικια|ποσων χρονων)( |$)/,
        who: /(^| )(ποιοσ|ποιοι|ποιον)( |$)/,
        may: /(^| )(επιτρεπεται|απαγορευεται|δηλητηριωδ\S*|τοξικ\S*|νομιμο)( |$)/
      },
      mine: /(^| )(μου|μασ|δικο μου|εχω)( |$)/,
      howto: /^(πωσ |γιατι |τι (κανω|να|πρεπει|φοραω|γραφω|λεω|χρειαζ|βαζω) ?|μπορω |επιτρεπεται |πρεπει να |ποι\S+ )/,
      fact: /^ποτε (ειναι|εγινε|ηταν|αρχιζει|πεφτει|χτιστηκε|τελειωσε|βυθιστηκε) (?!.* (μου|μασ)( |$))/, plain: /^(ποιοσ|τι|γιατι|πωσ|καθε ποτε|πρεπει) /,
      back: /ακυρ|επιστρ|υπαναχωρ|αλλαγη/,
      own: /^ποιοσ .*(σημερα|αυριο|τωρα)( |$)|^ποτε (εχω|πρεπει να|παω|ειχα|θα)( |$)|^ποτε (ειναι|ληγει|ληγουν|τελειωνει|αρχιζει|ηταν) |^ποσ(ο|εσ|α) .*(μου (μενει|μενουν)|απομενουν)$|^ποσων χρονων (ειναι|ειμαι)( |$)|^ποσ(ο|εσ|α)( .*)? (μεχρι|ωσ)( |$)/,
      app: /(^| )(livo|heylivo|λιβο|εφαρμογη)( |$)/,
      never: /(^| )αργι(α|εσ|ων)( |$)|^(και )?(σε|στο|στη|στην|στον|στα|στισ) \S+( \S+)?$|(^| )(τι ωρα ειναι|διαφορα ωρασ|ζωνη ωρασ|τι καιρο|πωσ (ειναι|θα ειναι) ο καιροσ|βρεχει|θα βρεξει|χιονιζει|ποσ(ο|α|οι|εσ) (κανει|ειναι) \d+)( |$)/,
      asks: /^(πωσ|τι|ποτε|που|γιατι|ποι\S+|μπορ\S+|πρεπει|ειναι|εχει|υπαρχ\S+|κανει|χρειαζ\S+|ποσ\S+|επιτρεπ\S+|καθε ποτε) ./,
      next: /^((και|η|αλλα)( (τι γινεται με|με|για|σε|στα|στισ|στουσ))?|τι γινεται με)( |$)|^(?=πωσ |ποτε )/
    },
    es: {
      stop: "que quien quienes cual cuales como cuando donde porque por cuanto cuanta cuantos cuantas es son era ser esta estan estoy estar fue hay ha han he haber tengo tiene tienen tener puedo puede pueden podemos poder debo debe deben deberia hay necesito necesita necesitan hace hacen hacer hago quiero quiere el la los las lo un una unos unas al del de y e o u con sin para pero en a ante desde hasta entre sobre segun si no ni tan muy mas menos yo tu el ella nosotros ellos me te se le les nos mi mis tu tus su sus esto esta este estos estas eso esa ese aqui alli ya todavia aun solo siempre nunca bien mejor correctamente exactamente aproximadamente por favor livo hey dime oye vez veces ahora entonces cada todo toda todos todas ano anos dia dias hora horas minuto minutos dura duran durar tiempo mantiene conserva sirve ir va voy pongo poner app heylivo",
      weak: "comer como come beber mes meses listo ayuda ayudan malo dar encontrar rapido hoy persona personas cocina habitacion casa",
      common: "aguanta aguantan quedado quedo queda quedan lleva llevan demasiado demasiada creo llena lleno mucho mucha muchos muchas siento noto parar mujer marido novio novia esposa esposo algo otro otra diferente empezar parece pronto traer pensar claramente fuera realmente simplemente a veces finalmente primero ultimo bastante entero pertenece normalmente creer mismo misma grande feo oir mientras alguno saber funciona pequeno poco raro lamentablemente quizas atencion naturalmente bonito nadie normal pasar pasa paso repente intento problema regularmente tranquilo cosa cosas peor hermoso dificil ver tarde constantemente fuerte preocupa buscar consejo consejos idea ideas manera forma super total quitar",
      same: ["tos tose toser", "ronca roncar ronco ronquido ronquidos", "tripa barriga vientre", "vomito vomita vomitar vomitado", "torcido doblado", "cuesta costar coste precio pagar caro barato tarifa", "gratis gratuito", "movil telefono celular smartphone", "ordenador computadora portatil pc laptop", "cambiar sustituir renovar reemplazar", "limpiar lavar limpieza lavado", "comprobar revisar control", "recordatorio notificacion aviso", "borrar eliminar quitar", "descongelar", "cuenta sesion", "recibo factura ticket", "huele oler olor apesta", "mudanza mudarse mudo", "viaje vacaciones viajar", "trabajo empleo puesto", "sueldo salario nomina", "despedido despido", "bano vater inodoro wc", "television tele tv", "bici bicicleta", "sofa", "basura residuos", "nino nina hijo hija ninos ninas hijos hijas bebe", "duele dolor doler duelen dolores", "medico doctor", "piso apartamento vivienda", "coche auto carro", "internet wifi", "jefe empresa", "patatas papas patata papa", "judias alubias frijoles", "melocoton durazno", "calabacin calabacines", "nevera frigorifico refrigerador", "congelar congelador congelado", "aprender", "atar anudar nudo", "hinchado hinchada hinchazon", "picadura pica picado", "cancelar rescindir baja"],
      end: /(aciones|acion|ando|iendo|adas|ados|idas|idos|ada|ado|ida|ido|amos|emos|imos|ces|es|ar|er|ir|an|en|as|os|a|o|e|s|z)$/,
      type: {
        often: /(^| )(cada cuanto|con que frecuencia|cuantas veces|cada cuantos)( |$)/,
        keep: /(^| )(dura|duran|conserva|conservan|conservo|guardo|guardar|aguanta|aguantan|almacen\S*|caduca)( |$)/,
        long: /(^| )(cuanto (tiempo|dura|duran|tarda|tardan)|cuant(os|as) (minutos|horas)|duracion)( |$)/,
        mins: /(^| )(cuant(os|as) (minutos|horas)|cuanto tiempo .*(cocer|cuece|cuezo|hornear|asar|freir|hervir))/,
        bad: /(^| )(estropead\S*|caducad\S*|malo|mala|mal estado|moho|pasad\S*|todavia se puede comer)( |$)/,
        when: /(^| )(cuando|a que hora|que mes|con cuanta antelacion|con cuanto tiempo|mejor momento)( |$)/,
        much: /(^| )(cuant(o|a|os|as)|cantidad)( |$)/,
        warm: /(^| )(grados|temperatura|calor|caliente|frio)( |$)/,
        cost: /(^| )(cuesta|cuestan|precio|coste|caro|pagar|vale)( |$)/,
        where: /(^| )(donde|adonde)( |$)/,
        size: /(^| )(que (tan )?(altura|edad|tamano|distancia|longitud|profundidad|velocidad)|(como|cuanto) (de )?(grande|alto|alta|lejos|largo|larga|profundo|rapido|mide|pesa)|cuantos anos)( |$)/,
        who: /(^| )(quien|quienes)( |$)/,
        may: /(^| )(permitido|prohibido|toxic\S*|venenos\S*|legal)( |$)/
      },
      mine: /(^| )(mi|mis|nuestr\S*|tengo)( |$)/,
      howto: /^(como |por que |que (hago|puedo|debo|se |necesito|ayuda|hay que|escribo|digo|pongo) ?|puedo |se puede |tengo que |debo |cual es )/,
      fact: /^cuando (es|son|fue|empieza|cae|termino|se) (?!(mi|mis|nuestr\S*) )/, plain: /^(quien|que|por que|como|cada cuanto|hay que) /,
      back: /cancel|devol|reembols|desist|cambi/,
      own: /^quien .*(hoy|manana|ahora)( |$)|^cuando (tengo|tenia|tuve|voy|debo|he|toca|me toca)( |$)|^cuando (es|son|caduca|vence|termina|empieza|acaba|era) |^cuant(o|a|os|as) .*(me queda|me quedan|faltan?)( |$)|^cuantos anos (tiene|tengo)( |$)|^cuant(o|os|as)( .*)? (hasta|para que)( |$)/,
      app: /(^| )(livo|heylivo|app|aplicacion)( |$)/,
      never: /(^| )(festivos?|feriados?)( |$)|^(y )?en \S+( \S+)?$|(^| )(que hora es|diferencia horaria|zona horaria|que tiempo hace|va a llover|llueve|nieva|cuant(o|a) (es|son|hace) \d+)( |$)/,
      asks: /^(como|que|cuando|donde|por que|cual|cuales|quien|puedo|puede|se|debo|hay|es|son|tengo|cuant\S+|cada cuanto|necesito|con que) ./,
      next: /^((y|o|pero)( (que pasa con|con|para|en|si))?|que (tal|pasa) con)( |$)|^(?=como |cuando )/
    },
    fr: {
      stop: "que qu qui quoi quel quelle quels quelles comment quand ou pourquoi car combien est ce sont etait etre suis es sommes etes c s n d l j t m ete a ont ai as avez avons avoir eu il elle on y puis peut peux peuvent pouvez pouvons pouvoir dois doit doivent devez devons devrais devrait faut fallait besoin fait font faire fais faites veux voudrais veut vouloir le la les un une des du de et si avec sans pour par mais en au aux dans sur sous chez avant depuis jusqu jusque entre selon non ni ne pas tres plus moins aussi je tu nous vous ils elles me te se lui leur nos mon ma mes ton ta tes son sa ses notre votre vos cet cette ces cela ca ceci ici la deja encore toujours jamais bien mieux correctement exactement environ svp plait livo hey dis fois maintenant alors chaque tout toute tous toutes an ans annee jour jours heure heures minute minutes dure durent durer temps longtemps garde gardent sert va vais aller mets mettre met app heylivo soi puisje est il elle",
      weak: "manger mange boire mois pret aide aident mauvais donner trouver vite rapide aujourd hui personne personnes cuisine chambre maison",
      common: "tient tiennent reste restent rester porte trop crois plein pleine beaucoup sens arrete arreter femme mari copain copine epouse epoux quelque chose autre autres different commencer commence semble bientot apporter penser clairement vraiment simplement parfois enfin premier dernier assez entier appartient normalement normal croire meme grand grande laid entendre pendant certain savoir sais fonctionne petit petite peu bizarre malheureusement peut-etre attention naturellement joli personne passer passe arrive soudain essayer probleme regulierement tranquille choses pire beau difficile voir tard constamment fort inquiete chercher conseil conseils astuce astuces idee idees maniere facon forme super total enlever truc rien coup besoin envie gros grosse",
      same: ["toux tousse tousser", "ronfle ronfler ronflement ronflements", "ventre estomac bidon", "vomi vomit vomir vomissement vomissements", "tordu plie", "coute couter cout prix payer cher tarif", "gratuit gratuitement gratis", "portable telephone smartphone mobile gsm", "ordinateur pc laptop ordi", "changer remplacer renouveler change", "nettoyer laver nettoyage lavage nettoie lave", "verifier controler controle verification", "rappel notification alerte rappels notifications", "effacer supprimer", "decongeler decongelation", "compte session", "ticket facture recu quittance", "sent sentir odeur pue puer", "demenagement demenager demenage", "voyage vacances voyager", "travail emploi boulot job", "salaire paie paye", "licencie licenciement vire", "toilettes wc toilette cuvette", "television tele tv", "velo bicyclette", "canape sofa divan", "dechets ordures poubelle poubelles", "enfant fils fille enfants bebe filles gamin", "mal douleur douleurs douloureux", "medecin docteur", "appartement logement appart", "voiture auto vehicule bagnole", "internet wifi", "chef patron employeur entreprise", "patates patate", "frigo refrigerateur frigidaire", "congeler congelateur congele congelee congelation surgeler", "apprendre", "attacher nouer noeud", "gonfle gonflee enfle enflee gonflement", "piqure pique piquee piqures", "resilier resiliation annuler annulation", "four cuisiniere", "casse cassee brise abime", "taches tache", "chat chats chatte chaton", "chien chiens chienne chiot"],
      end: /(issements|issement|ations|ation|ements|ement|issent|issez|ions|iez|antes|ants|ante|ant|euses|euse|eurs|eur|ees|ee|er|ez|ir|es|ent|e|s|x|i|a|u)$/,
      type: {
        often: /(^| )(tous les combien|a quelle frequence|combien de fois)( |$)/,
        keep: /(^| )(se (garde|gardent|conserve|conservent|perime)|conserver|conserve|conservation|garder|stocker|ranger|perime|combien de jours|tient|tiennent)( |$)/,
        long: /(^| )(combien de (temps|minutes|heures)|duree|dure|durent|met(tent)? a)( |$)/,
        mins: /(^| )(combien de (minutes|heures)|combien de temps .*(cuire|cuit|cuisson|bouillir|rotir|frire|four))/,
        bad: /(^| )(perime\S*|pourri\S*|mauvais etat|moisi\S*|moisissure|passe|abime\S*|encore bons?|encore bonnes?|encore mangeables?)( |$)/,
        when: /(^| )(quand|a quelle heure|quel mois|a quel moment|combien de temps (a l avance|avant)|meilleur moment)( |$)/,
        much: /(^| )(combien|quantite|quelle quantite)( |$)/,
        warm: /(^| )(degres|temperature|chaud|chaude|froid|froide|chaleur)( |$)/,
        cost: /(^| )(coute|coutent|prix|cout|cher|chere|payer|tarif)( |$)/,
        where: /(^| )(ou (est|sont|se|puis|trouver|mettre|ranger|jeter|aller|acheter|faire|poser|placer|va|vont|vit|vivent|pleut)|a quel endroit|d ou)( |$)/,
        size: /(^| )(quelle (est la )?(hauteur|taille|distance|longueur|profondeur|vitesse|largeur)|quel age|mesure|pese|pesent)( |$)/,
        who: /(^| )(qui (est|a|sont|etait|etaient|peut|doit|paie|chante|sera))( |$)/,
        may: /(^| )(permis|autorise|autorisee|interdit|interdite|toxique|toxiques|legal|veneneux|veneneuse)( |$)/
      },
      mine: /(^| )(mon|ma|mes|notre|nos|j ai)( |$)/,
      howto: /^(comment |pourquoi |que (faire|dois|puis|faut|peut|mettre|ecrire|dire|signifie) ?|qu (est ce|y) |puis je |peut on |est ce que |dois je |faut il |je peux |je dois |quel est |quelle est )/,
      fact: /^(quand|en quelle annee) (est|sont|etait|commence|tombe|finit|se|a|ont|s) (?!(mon|ma|mes|notre|nos) )/, plain: /^(qui|que|qu|pourquoi|comment|tous les combien|a quelle frequence|faut il) /,
      back: /resili|annul|rembours|retract|echang|retour/,
      own: /^qui .*(aujourd hui|demain|maintenant)( |$)|^quand (ai je|avais je|dois je|vais je|est ce que je|j ai|je)( |$)|^quand (est|sont|expire|finit|se termine|commence|etait) |^combien .*(il me reste|me reste t il|reste t il|encore)( |$)(?!acceptable)|^quel age a( |$)|^combien( .*)? (jusqu|avant)( |$)(?!\S+(er|ir|re) )/,
      app: /(^| )(livo|heylivo|app|appli|application)( |$)/,
      never: /(^| )(jours? feries?|ferie)( |$)|^(et )?(en|a|au) \S+( \S+)?$|(^| )(quelle heure est il|decalage horaire|fuseau horaire|quel temps fait il|va t il pleuvoir|il pleut|il neige|combien (font|fait) \d+)( |$)/,
      asks: /^(comment|que|qu|quand|ou|pourquoi|quel\S*|qui|puis je|peut on|est ce|dois je|faut il|y a t il|combien|tous les combien|a quel\S*|avec quoi|je peux|je dois|j ai|c est) ./,
      next: /^((et|ou|mais)( (pour|dans|avec|si|chez|au|en))?|qu en est il)( |$)|^(?=comment |quand )/
    },
    it: {
      stop: "che chi cosa cos come quando dove dov perche per quanto quanta quanti quante quant quale quali qual e sono era erano essere sei siamo stato stata sta stanno stai sto c ci ho hai ha hanno abbiamo avere avuto aver posso puo puoi possono possiamo potrei potrebbe devo deve devi devono dobbiamo dovrei dovrebbe bisogna serve servono necessario fa fanno fare faccio fai fatto voglio vuole vorrei volere il lo la i gli le un uno una dei delle degli del dello della dell di d da dal dalla dai dalle in nel nella nei nelle nell a al allo alla ai agli alle all con senza su sul sulla sui sulle fra tra o ed ma se non ne piu meno molto anche ancora gia sempre mai bene meglio correttamente esattamente circa io tu lui lei noi voi loro mi ti si vi me te mio mia miei mie tuo tua tuoi tue suo sua suoi sue nostro nostra questo questa questi queste quello quella quelli quelle quel qui li la favore livo hey ehi dimmi volta volte adesso ora allora poi ogni tutto tutta tutti tutte anno anni giorno giorni ore minuto minuti dura durano durare tempo mantiene conserva va vado andare vanno metto mettere app heylivo prima dopo",
      weak: "mangiare mangio bere mese mesi pronto aiuta aiutano aiuto cattivo buono dare trovare veloce velocemente oggi persona persone cucina camera casa",
      common: "qualcosa altro altra altri diverso cominciare iniziare inizio sembra presto portare pensare chiaramente fuori davvero veramente semplicemente finalmente primo ultimo abbastanza intero intera appartiene normalmente normale credere stesso stessa grande grandi brutto sentire mentre qualche alcuni sapere so funziona piccolo piccola poco strano purtroppo forse attenzione naturalmente bello bella nessuno passare passa improvvisamente provare problema regolarmente tranquillo cose peggio difficile vedere tardi continuamente forte preoccupa cercare consiglio consigli idea idee modo forma super totale togliere niente bisogno voglia subito rimane rimangono resta restano smette smettere troppo pieno piena tanto tanta marito moglie amico amica fidanzato fidanzata quasi insieme",
      same: ["tosse tossire tossisce", "russa russare russo", "pancia stomaco addome", "vomito vomitare vomita", "costa costare costo costano prezzo pagare caro tariffa", "gratis gratuito gratuitamente", "cellulare telefono telefonino smartphone", "computer pc portatile laptop", "cambiare sostituire cambio rinnovare", "pulire lavare pulizia lavaggio pulisco lavo", "controllare controllo verificare", "promemoria notifica avviso notifiche", "cancellare eliminare", "scongelare scongelo", "account profilo", "fattura ricevuta scontrino bolletta", "odore puzza puzzano puzzare odora", "trasloco traslocare cambio casa", "viaggio vacanza vacanze viaggiare ferie", "lavoro impiego posto", "stipendio paga salario busta", "licenziato licenziamento", "bagno wc water gabinetto toilette", "televisione tele tv televisore", "bici bicicletta", "divano sofa", "rifiuti spazzatura immondizia pattumiera", "bambino bambina bambini figlio figlia figli bimbo bimba neonato bebe", "male dolore dolori doloroso fa male", "medico dottore dottoressa", "appartamento alloggio", "auto macchina automobile vettura", "internet wifi rete", "capo datore azienda ditta", "patate patata", "frigo frigorifero", "congelare freezer congelatore surgelare congelato congelati surgelati", "disdire disdetta recesso annullare", "rotto rotta rotti", "gonfio gonfia gonfiore", "puntura punto punge pungere", "macchia macchie", "gatto gatti gatta gattino", "cane cani cagna cagnolino", "muffa ammuffito ammuffita ammuffiti ammuffite"],
      end: /(azioni|azione|amento|amenti|imento|ando|endo|ate|ati|ata|ato|ute|uti|uta|uto|ite|iti|ita|ito|iamo|are|ere|ire|ano|ono|chi|che|ghi|ghe|ci|gi|a|o|e|i)$/,
      type: {
        often: /(^| )(ogni quanto|ogni quanti|con che frequenza|quante volte)( |$)/,
        keep: /(^| )(si conserva|si conservano|conservo|conservare|conservazione|tenere|scade|scadono|si mantiene|si mantengono|quanti giorni|dura|durano)( |$)/,
        long: /(^| )(quanto (tempo|dura|durano|ci mette|ci vuole)|quant[ie] (minuti|ore)|durata)( |$)/,
        mins: /(^| )(quant[ie] (minuti|ore)|quanto tempo .*(cuocere|cuoce|cuociono|bollire|forno|friggere)|quanto (cuoce|cuociono))/,
        bad: /(^| )(scadut\S*|andat[oaie] a male|marci\S*|muffa|ammuffit\S*|avariat\S*|ancora buon\S*|si puo ancora mangiare)( |$)/,
        when: /(^| )(quando|a che ora|in che mese|in quale mese|quanto tempo prima|quanto prima|momento migliore)( |$)/,
        much: /(^| )(quanto|quanta|quanti|quante|quantita)( |$)/,
        warm: /(^| )(gradi|temperatura|caldo|calda|freddo|fredda|calore)( |$)/,
        cost: /(^| )(costa|costano|prezzo|costo|caro|cara|pagare|tariffa)( |$)/,
        where: /(^| )(dove|dov)( |$)/,
        size: /(^| )(quant e (alto|alta|grande|lungo|lunga|profondo|veloce|largo)|quanto (alto|alta|grande|lungo|distante|veloce)|quanti anni ha|pesa|misura)( |$)/,
        who: /(^| )(chi (e|ha|sono|era|puo|deve|paga|canta))( |$)/,
        may: /(^| )(permesso|consentito|vietato|vietata|legale|illegale|velenos\S*|tossic\S*)( |$)/
      },
      mine: /(^| )(mio|mia|miei|mie|nostro|nostra|ho)( |$)/,
      howto: /^(come |perche |cosa (devo|posso|si|bisogna|fare|metto|scrivo|significa|dico) ?|che cosa |che (significa|vuol) |posso |si puo |si possono |devo |bisogna |qual e |cos e |che cos e )/,
      fact: /^(quando|in che anno|in quale anno) (e|sono|era|inizia|comincia|cade|finisce|si|ha|hanno|c) (?!(il mio|la mia|i miei|le mie|mio|mia|nostro|nostra) )/, plain: /^(chi|cosa|che|perche|come|ogni quanto|con che frequenza|bisogna) /,
      back: /disdi|annull|rimbors|recess|cambi|reso|restitu/,
      own: /^chi .*(oggi|domani|adesso)( |$)|^quando (ho|avevo|devo|vado|parto|avro)( |$)|^quando (e|sono|scade|scadono|finisce|termina|inizia|comincia|era) |^quanto .*(mi resta|mi rimane|manca|mancano)( |$)|^quant(i|e) .*(mancano|mi restano|mi rimangono)( |$)|^quanti anni ha( |$)/,
      app: /(^| )(livo|heylivo|app|applicazione)( |$)/,
      never: /(^| )(festivo|festivi|giorno festivo)( |$)|^(e )?(in|a|al) \S+( \S+)?$|(^| )(che ore sono|che ora e|fuso orario|che tempo fa|piove|nevica|quanto fa \d+)( |$)/,
      asks: /^(come|cosa|cos|che|quando|dove|dov|perche|qual\S*|chi|posso|si puo|si possono|devo|bisogna|c e|ci sono|quant\S*|ogni quanto|a che|con cosa|ho|e) ./,
      next: /^((e|o|ma)( (per|con|se|a|in|nel|nella|da|al))?|che ne dici di)( |$)|^(?=come |quando )/
    },
    nl: {
      stop: "wat wie hoe waar waarom wanneer welk welke hoeveel hoelang vaak lang veel weinig is zijn was waren wordt worden werd ben bent heb hebt heeft hebben had kan kun kunt kunnen mag mogen moet moeten moest zal zou zullen wil wilt willen er het een de den der des dit dat deze die en of met van voor tot te ten ter bij in op aan af uit over om na als dan zo ik je jij u hij zij ze we wij jullie ons onze me mij mijn jouw jou uw haar hem hun zich nog ook al toch eigenlijk precies alsjeblieft alstublieft livo hey hoi zeg eens even ongeveer goed juist best beste meest eerder altijd alleen maar ja nee niet geen daar hier doe doen doet gedaan maak maken maakt gemaakt per elk elke ieder iedere alle alles meer minder krijg krijgt krijgen nodig heeft oud jaar jaren dag dagen uur uren minuut minuten duurt duren blijft blijven gaat gaan ga app heylivo door naar tegen sinds vanaf nu dus want",
      weak: "eten eet drinken drink maand maanden klaar helpt helpen hulp erg slecht nieuw nieuwe geven geef vinden vind snel laten laat vandaag persoon mens mensen keuken kamer huis thuis",
      common: "iets ander andere anders beginnen begint begin blijkbaar binnenkort brengen denken denk duidelijk buiten binnen echt gewoon soms eindelijk eerst eerste laatste genoeg heel hele hoort waarschijnlijk normaal normale geloof hetzelfde groot grote lelijk horen terwijl ergens iemand kapot weet weten werkt werken klein kleine beetje raar helaas misschien natuurlijk mooi mooie nooit niemand plotseling opeens geprobeerd proberen probleem regelmatig rustig ding dingen erger moeilijk zien zie laat steeds sterk zorgen zoeken zoek tip tips totaal ondanks super advies idee ideeen manier vorm echt weg halen haal zin meteen blijf stoppen stopt vol volle bijna samen man vrouw vriend vriendin zomaar elkaar",
      same: ["kost kosten kostprijs betalen betaal duur prijs tarief", "gratis kosteloos", "mobiel telefoon gsm smartphone mobieltje", "computer pc laptop", "vervangen wisselen verwisselen vernieuwen ruilen vervang", "schoonmaken poetsen reinigen reinig schoon schoonmaak wassen was", "controleren nakijken checken controle", "herinnering melding meldingen notificatie", "wissen verwijderen verwijder", "ontdooien ontdooi", "account konto", "bon kassabon bonnetje", "geur stank stinkt stinken ruikt ruiken", "verhuizing verhuizen verhuis", "gestolen gejat", "kat poes kater kitten", "portemonnee beurs portefeuille", "baas werkgever chef", "salaris loon", "ontslagen ontslag", "baan werk werkplek", "wc toilet plee", "tv televisie", "fiets rijwiel", "bank sofa", "afval vuilnis vuil", "kind kinderen zoon dochter kindje", "baby zuigeling pasgeborene", "pijn zeer", "dokter huisarts arts", "woning appartement flat", "vakantie reis", "auto wagen", "internet wifi", "aardappel aardappelen aardappels", "tomaat tomaten", "wortel wortels wortelen", "koelkast ijskast", "vriezer diepvries invriezen ingevroren bevriezen", "opzeggen opzegging annuleren", "zwelling gezwollen opgezwollen", "steek gestoken prik", "vlek vlekken", "schimmel beschimmeld beschimmelde schimmelt", "hond honden puppy", "ei eieren eitje", "bewaren bewaar"],
      end: /(ingen|ing|tjes|tje|jes|je|eren|den|en|es|er|st|d|t|s|e|n)$/,
      type: {
        often: /(^| )(hoe vaak|hoe regelmatig|om de hoeveel)( |$)/,
        keep: /(^| )(houdbaar|houdbaarheid|bewaren|bewaar|bewaar je|goed blijven|goed blijft)( |$)/,
        long: /(^| )(hoe lang|hoelang|hoeveel (minuten|uur|uren)|duur|duurt)( |$)/,
        mins: /(^| )(hoeveel (minuten|uur|uren)|(hoe lang|hoelang) .*(koken|kookt|kook|bakken|bak|oven|frituren|garen))( |$)/,
        bad: /(^| )(nog goed|nog eetbaar|bedorven|over datum|verlopen|beschimmeld\S*|schimmel|rot|nog eten)( |$)/,
        when: /(^| )(wanneer|hoe laat|welke maand|hoe vroeg|hoe lang van tevoren|beste tijd)( |$)/,
        much: /(^| )(hoeveel|hoeveelheid)( |$)/,
        warm: /(^| )(graden|temperatuur|warm|heet|koud)( |$)/,
        cost: /(^| )(kost|kosten|prijs|duur|betalen|tarief)( |$)/,
        where: /(^| )(waar|waarheen|waarvandaan)( |$)/,
        size: /(^| )hoe (oud|groot|zwaar|hoog|ver|diep|snel)( |$)/,
        who: /(^| )(wie|wiens)( |$)/,
        may: /(^| )(mag|mogen|toegestaan|verboden|giftig|legaal)( |$)/
      },
      mine: /(^| )(mijn|m n|onze|ons|heb ik)( |$)/,
      howto: /^(hoe (?!lang|laat|vaak|oud|veel)|waarom |wat (doe|moet|kan|mag|helpt|zet|schrijf|betekent|neem|trek) |kan |kun |mag |moet |welke? )|(^| )wat (te doen|doe ik|moet ik doen|kan ik doen)$/,
      fact: /^(wanneer|in welk jaar) (is|zijn|begint|valt|eindigt|heeft|hebben|was|waren) (?!(mijn|onze|ons|ik|we|wij) )/, plain: /^(wie|wat|waarom|hoe|hoe vaak|moet) /,
      back: /opzeg|annul|terugg|herroep|ruilen|retour|terugstur/,
      own: /^wie .*(vandaag|morgen|nu|deze week)( |$)|^wanneer (heb|had|moet|ga|vertrek|vlieg|werk) (ik|we|wij)( |$)|^wanneer (is|zijn|verloopt|verlopen|eindigt|loopt|begint|was|komt) |^hoeveel .*(heb ik|hebben we) (nog|over)|^hoeveel \S+ (nog|tot) |^hoe oud (is|zijn|was|ben) (mijn|onze|ik)( |$)|^hoe lang .*(nog|tot)( |$)/,
      app: /(^| )(livo|heylivo|app)( |$)/,
      never: /(^| )(feestdag|feestdagen|vrije dag)( |$)|^(en )?(in|op) \S+( \S+)?$|(^| )(hoe laat is het|tijdzone|tijdverschil|wat voor weer|hoe (is|wordt) het weer|regent het|gaat het regenen|hoe (warm|koud) (is|wordt)|hoeveel is \d+)( |$)/,
      asks: /^(hoe|wat|wanneer|waar|waarom|welke?|wie|mag|kan|kun|moet|is|zijn|heeft|helpt|hoeveel|hoelang) ./,
      next: /^((en|of|maar)( (hoe zit het met|wat is er met|bij|voor|met|in|op))?|hoe zit het met|wat dacht je van)( |$)|^(?=hoe |wanneer )/
    },
    pl: {
      stop: "co kto jak gdzie skad dokad kiedy dlaczego czemu czym czego komu kogo jaki jaka jakie jakiego jakiej jakim jakich ktory ktora ktore ktorego ktorej ktorym ktorych ile iloma czy jest sa byl byla bylo byly bylem bylam byc bedzie beda bede jestem jestes ma maja mam masz mamy mial miala moze moga moge mozesz mozemy mozna musze musi musisz musimy trzeba nalezy powinienem powinnam powinien powinna powinno powinny chce chcesz chcialbym chcialabym wolno sie siebie sobie soba w we z ze za na do od ode o u dla przy po pod nad przed przez bez miedzy i a oraz lub albo ani ale wiec bo zeby aby gdy jesli jezeli jako niz tak nie ja ty on ona ono my wy oni one mi mnie mna ciebie cie ci tobie toba jego jej ich im go mu nam nas nami wam was moj moja moje mojego mojej mojemu moim moich moimi mojemu twoj twoja twoje twojego nasz nasza nasze naszego naszej to ta te ten tego tej temu tym tych tymi ta tam tu tutaj ten jeszcze juz tez takze tylko zawsze bardzo dosc najlepiej najlepszy najlepsza najlepsze dobrze lepiej dokladnie okolo mniej wiecej wiecej wlasciwie prosze livo hej czesc powiedz raz teraz robic robi robie zrobic zrobie zrobi robi zrobilem zrobilam kazdy kazda kazde wszystko wszystkie wszystkich rok roku lat lata dzien dni dnia godzina godziny godzin minuta minuty minut trwa trwaja zostaje dostac dostane dostaje potrzebuje potrzeba potrzebny potrzebna potrzebne potrzebuja app aplikacja heylivo co wtedy no",
      weak: "pozbyc pozbede pozbylem jesc jem je zjesc pic miesiac miesiace miesiecy miesiacu gotowy gotowe pomaga pomoc pomoze zle nowy nowa nowe dac daje znalezc szybko dzis dzisiaj osoba osob osobe ludzie ludzi kuchnia kuchni pokoj dom domu domowy",
      common: "cos inny inna inne inaczej zaczac zaczyna widocznie wkrotce przyniesc myslec mysle wyraznie zewnatrz naprawde zwyczajnie czasem czasami wreszcie najpierw pierwszy ostatni ostatnia dosyc wystarczy caly cala cale prawdopodobnie normalny normalne wierze samo duzy duza duze brzydki slyszec gdzies ktos zepsuty zepsul zepsula zepsulo wiem wiedziec dziala dzialac maly mala male troche dziwny dziwne niestety oczywiscie ladny ladne nigdy nikt nagle probowac probowalem problem problemu regularnie spokojnie rzecz rzeczy gorzej trudno widziec widze pozno ciagle mocno zadbac szukac szukam rada rady porada pomysl pomysly sposob forma calkiem wlozyc sens natychmiast przestac przestaje pelny pelna prawie razem mezczyzna kobieta przyjaciel przyjaciolka odrazu strasznie",
      same: ["kosztuje koszt koszty kosztowac cena ceny zaplacic place drogi drogo oplata", "darmowy bezplatny gratis darmo bezplatnie", "telefon komorka smartfon smartphone komorke komorki", "komputer laptop pc", "wymienic wymiana wymieniac zmienic zmieniac zmiana", "czyscic wyczyscic czyszczenie czyszcze myc umyc mycie sprzatac posprzatac prac wyprac pranie", "sprawdzic sprawdzac kontrola sprawdzam", "przypomnienie przypomnienia powiadomienie powiadomienia przypomniec", "usunac usuwac skasowac kasowac usuniecie", "rozmrozic rozmrazac rozmrazanie", "konto konta", "paragon rachunek kwit", "smierdzi smrod zapach pachnie smierdza", "przeprowadzka przeprowadzic przeprowadzam", "skradziony ukradli kradziez ukradziony skradli", "kot kota koty kotu kotem kotka kociak", "pies psa psy psu psem psow piesek szczeniak", "portfel portmonetka", "szef pracodawca", "pensja wyplata zarobki", "zwolnienie zwolniony", "praca prace pracy robota", "toaleta wc ubikacja kibel sedes", "telewizor tv telewizja", "rower roweru", "kanapa sofa", "smieci odpady", "dziecko dzieci dziecka dziecku dzieciom syn corka", "niemowle noworodek niemowlaka niemowlecia bobas", "bol boli bola", "lekarz lekarza doktor", "mieszkanie mieszkania", "urlop wakacje podroz", "auto samochod samochodu auta", "internet wifi", "ziemniak ziemniaki kartofle", "lodowka lodowce lodowki", "zamrazarka zamrazalnik zamrazarce", "zamrozic mrozic zamrazac mrozenie zamrozenie", "wypowiedziec wypowiedzenie rezygnacja zrezygnowac", "opuchlizna opuchniety spuchniety spuchlo", "ukasic ukaszenie uzadlic uzadlenie uzadlila ugryzl ugryzla", "plama plamy plame", "plesn plesni splesnialy splesniala", "jajko jajka jajek jajko jajeczko", "przechowywac przechowuje przechowywanie trzymac", "pralka pralki pralce pralke", "zmywarka zmywarki zmywarce", "upiec piec pieczenie pieke", "ugotowac gotowac gotowanie gotuje", "swieto swieta swiat", "swieca swiece", "noga nogi noge nodze", "reka rece reki rak", "ucho uszy ucha", "oko oczy oka", "zab zeby zeba zebow", "kleszcz kleszcza", "chleb chleba", "kwiat kwiaty kwiatow", "dach dachu", "drzewo drzewa", "ksiezyc ksiezyca", "ryba ryby rybe", "mieso miesa miesem", "przepis przepisy", "zgubic zgubilem zgubilam zgubiony", "schudnac odchudzac odchudzanie", "zatkany zatkana zatkal zatkala zatkalo zapchany"],
      end: function (w) { // polnische Beugung: "kawa, kawy, kawę" -> "kaw", "lodówce" -> "lodowk"
        var m, r = /(?:owaniem|owania|owanie|owaniu|owalem|owalam|ujemy|ujesz|owac|owal|owala|owali|owane|owany|owana|owanych|uje|uja|aniem|ania|anie|aniu|eniem|enia|enie|eniu|alem|alam|ilem|ilam|ylem|ylam|asz|esz|isz|ysz|amy|emy|imy|acie|ecie|icie|aja|aje|ac|ec|ic|yc|ala|alo|ila|ilo|ili|yla|ylo|iami|iach|iego|iemu|ami|ach|owi|owie|ego|emu|ymi|imi|ych|ich|iej|iow|iom|iem|ej|ow|om|em|ym|im|ie|ia|iu|ii|io|a|e|i|o|u|y)$/;
        if (w.length < 4) return w;
        if ((m = /^(..+)ek$/.exec(w)) && w.length > 4) return m[1] + "k";
        for (var i = 1; i < 8; i++) { m = w.slice(i + 2); if (m && r.test(m) && r.exec(m)[0] === m) { w = w.slice(0, i + 2) + (/^i/.test(m) ? "'" : ""); break; } }
        return w.replace(/(..)ci?'$/, "$1t").replace(/'/, "").replace(/dz$/, "d").replace(/rz$/, "r").replace(/sz$/, "s").replace(/cz$/, "k").replace(/c$/, "k");
      },
      type: {
        often: /(^| )(jak czesto|co ile|ile razy)( |$)/,
        keep: /(^| )(waznosc|trwalosc|przechowywac|przechowuje|przechowac|trzymac|swiez\S*|wytrzyma|mozna trzymac)( |$)/,
        long: /(^| )(jak dlugo|ile (minut|godzin|czasu)|ile trwa|ile sie (gotuje|piecze)|ile gotowac|ile piec)( |$)/,
        mins: /(^| )(ile minut|ile godzin|(jak dlugo|ile) .*(gotowac|gotuje|gotuja|piec|piecze|pieka|smazyc|smaza|dusic))( |$)/,
        bad: /(^| )(jeszcze dobr\S*|zepsut\S*|po terminie|przeterminowan\S*|splesnial\S*|plesn\S*|popsut\S*|nadaje sie|nadaja sie|jeszcze zjesc)( |$)/,
        when: /(^| )(kiedy|o ktorej|w ktorym miesiacu|w jakim miesiacu|jak wczesnie|na ile przed|ile wczesniej|najlepsza pora)( |$)/,
        much: /(^| )(ile|ilosc|jaka ilosc)( |$)/,
        warm: /(^| )(stopni\S*|temperatur\S*|cieplo|goraco|zimno)( |$)/,
        cost: /(^| )(kosztuje|kosztuja|koszt\S*|cena|ceny|drogi\S*|zaplacic|place|oplata)( |$)/,
        where: /(^| )(gdzie|dokad|skad)( |$)/,
        size: /(^| )(jak (star\S*|duz\S*|ciezk\S*|wysok\S*|daleko|gleboki\S*|szybk\S*)|ile (ma lat|wazy|mierzy))( |$)/,
        who: /(^| )(kto|kogo|czyj\S*)( |$)/,
        may: /(^| )(czy mozna|czy moge|czy wolno|wolno|dozwolon\S*|zabronion\S*|trujac\S*|szkodliw\S*|legaln\S*)( |$)/
      },
      mine: /(^| )(moj|moja|moje|mojego|mojej|moim|moich|nasz|nasza|nasze|mam)( |$)/,
      howto: /^(jak (?!dlugo|czesto|star|duz|daleko|pozno)|dlaczego |czemu |co (robic|zrobic|moge|mam|pomaga|oznacza|ubrac|napisac|wziac|powinienem|powinnam) |czy (moge|mozna|musze|trzeba|wolno) |czym |gdzie |jaki\S* )|(^| )co (robic|mam robic|zrobic)$/,
      fact: /^(kiedy|w ktorym roku) (jest|sa|zaczyna|konczy|wypada|byl|byla|bylo|byly|powstal\S*|upadl) (?!.*(^| )(moj|moja|moje|nasz|nasza|nasze)( |$))|^ile lat (ma|maja) (?!moj|nasz)/, plain: /^(kto|co|dlaczego|jak|jak czesto|czy) /,
      back: /wypowied|rezygn|odwol|zwrot|anul|odstap|wymien/,
      own: /^kto .*(dzis|dzisiaj|jutro|teraz|w tym tygodniu)( |$)|^kiedy (mam|musze|mialem|mialam|jade|lece|pracuje|ide|wyjezdzam)( |$)|^kiedy (jest|sa|wygasa|wygasaja|konczy|zaczyna|bylo|byl|byla|uplywa|mija) |^ile .*(mi zostalo|jeszcze mam|zostalo mi)|^ile (dni|tygodni|miesiecy|godzin|minut|czasu|nocy|dnia) (jeszcze|do|zostalo|pozostalo) |^ile lat (ma|mam) (moj|moja|moje|nasz)?|^jak dlugo .*(jeszcze|do)( |$)/,
      app: /(^| )(livo|heylivo|aplikacj\S*)( |$)/,
      never: /(^| )(dzien wolny|dni wolne|dni ustawowo|dzien ustawowo)( |$)|^(a |i )?(w|we|na) \S+( \S+)?$|(^| )(ktora (jest )?godzina|strefa czasowa|roznica czasu|jaka (jest |bedzie )?pogoda|czy (pada|bedzie padac)|bedzie padac|jak (cieplo|zimno) (jest|bedzie)|ile (to|jest|to jest) \d+)( |$)/,
      asks: /^(jak|co|kiedy|gdzie|dlaczego|czemu|jaki\S*|ktor\S*|kto|czy|ile|czym|skad|po co) ./,
      next: /^((a|i|albo|ale)( (co z|w|na|dla|z|przy|do))?|co z|a co z)( |$)|^(?=jak |kiedy )/
    },
    pt: {
      stop: "que quem qual quais como quando onde aonde porque por quanto quanta quantos quantas e sao era ser esta estao estou estar foi ha tenho tem temos ter posso pode podem podemos poder devo deve devem deveria preciso precisa precisam faz fazem fazer faco quero quer a o as os um uma uns umas ao aos do da dos das de no na nos nas num numa dum duma ou com sem para pelo pela pelos pelas mas em ate desde entre sobre segundo se nao nem tao muito mais menos eu tu voce ele ela eles elas me te lhe lhes meu minha meus minhas seu sua seus suas teu tua isto este estes estas isso esse essa aquele aquela aqui ali ja ainda so sempre nunca bem melhor corretamente exatamente aproximadamente favor livo hey diga vez vezes agora entao cada todo toda todos todas ano anos dia dias hora horas minuto minutos dura duram durar tempo mantem conserva serve ir vai vou por ponho app heylivo cerca la lo",
      weak: "comer como come beber mes meses pronto ajuda ajudam ajudar mau dar encontrar rapido hoje pessoa pessoas cozinha quarto casa",
      common: "algo outro outra diferente comecar parece cedo trazer pensar claramente fora realmente simplesmente finalmente primeiro ultimo bastante inteiro pertence normalmente acreditar mesmo mesma grande feio ouvir enquanto algum alguma saber funciona pequeno pouco estranho infelizmente talvez atencao naturalmente bonito ninguem normal passar passa passo repente tento tentar problema regularmente calmo coisa coisas pior lindo dificil ver tarde constantemente forte preocupa procurar conselho conselhos dica dicas ideia ideias maneira forma super total tirar",
      same: ["custa custar custo custam preco pagar caro barato tarifa", "gratis gratuito", "telemovel telefone celular smartphone", "computador portatil pc laptop", "mudar trocar substituir renovar", "limpar lavar limpeza lavagem", "verificar rever controlar", "lembrete notificacao aviso", "apagar eliminar remover", "conta sessao", "recibo fatura talao", "cheira cheiro fede", "mudanca", "viagem ferias viajar", "trabalho emprego posto", "salario ordenado vencimento", "despedido despedimento demissao", "sanita retrete wc banheiro", "televisao tele tv", "bicicleta bici", "lixo residuos", "crianca filho filha criancas bebe filhos", "doi dor doer doem dores", "medico doutor", "apartamento habitacao", "carro automovel", "internet wifi", "chefe empresa patrao", "batatas batata", "feijao feijoes", "frigorifico geladeira", "congelar congelador congelado", "aprender", "cancelar rescindir"],
      end: /(acoes|acao|ando|endo|indo|adas|ados|idas|idos|ada|ado|ida|ido|amos|emos|imos|oes|aes|ais|eis|ens|res|ar|er|ir|am|em|ao|as|os|es|a|o|e|s|r)$/,
      type: {
        often: /(^| )(com que frequencia|quantas vezes|de quanto em quanto tempo|de quant[oa]s em quant[oa]s)( |$)/,
        keep: /(^| )(dura|duram|conserva|conservam|conservo|guardo|guardar|aguenta|aguentam|armazen\S*|caduca|validade)( |$)/,
        long: /(^| )(quanto (tempo|dura|duram|demora|demoram)|quant(os|as) (minutos|horas)|duracao)( |$)/,
        mins: /(^| )(quant(os|as) (minutos|horas)|quanto tempo .*(cozer|coze|cozo|cozem|assar|fritar|ferver|forno))/,
        bad: /(^| )(estragad\S*|fora de prazo|fora do prazo|bolor|mofo|passad\S*|ainda (esta|estao) bo\S*|ainda se pode comer)( |$)/,
        when: /(^| )(quando|a que horas|que mes|em que mes|com quanta antecedencia|com quanto tempo|melhor altura)( |$)/,
        much: /(^| )(quant(o|a|os|as)|quantidade)( |$)/,
        warm: /(^| )(graus|temperatura|calor|quente|frio)( |$)/,
        cost: /(^| )(custa|custam|preco|custo|caro|pagar|vale)( |$)/,
        where: /(^| )(onde|aonde)( |$)/,
        size: /(^| )(que (altura|idade|tamanho|distancia|comprimento|profundidade|velocidade)|qual (e )?(a|o) (altura|tamanho|distancia|comprimento|profundidade|velocidade)|quanto (mede|pesa)|quantos anos)( |$)/,
        who: /(^| )(quem)( |$)/,
        may: /(^| )(permitido|proibido|toxic\S*|venenos\S*|legal)( |$)/
      },
      mine: /(^| )(meu|minha|meus|minhas|noss\S*|tenho)( |$)/,
      howto: /^(como |porque |por que |o que (faco|posso|devo|se |preciso|ajuda|e preciso|escrevo|digo|ponho) ?|posso |pode se |tenho (que|de) |devo |qual e )/,
      fact: /^quando (e|sao|foi|comeca|calha|acabou|terminou|se) (?!((o|a|os|as) )?(meu|minha|meus|minhas|noss\S*) )/, plain: /^(quem|o que|que|porque|por que|como|com que frequencia|e preciso) /,
      back: /cancel|devol|reembols|desist|troc/,
      own: /^quem .*(hoje|amanha|agora)( |$)|^quando (tenho|tinha|tive|vou|devo)( |$)|^quando (e|sao|caduca|expira|vence|termina|comeca|acaba|era|foi) |^quant(o|a|os|as) (tempo |dias |semanas |meses |horas |noites )?.*(me resta|me restam|faltam?)( |$)|^quantos anos (tem|tenho|faz)( |$)|^quant(o|os|as) (tempo|dias|semanas|meses|horas|noites)( .*)? (ate|para)( |$)/,
      app: /(^| )(livo|heylivo|app|aplicacao)( |$)/,
      never: /(^| )(feriados?)( |$)|^(e )?(em|no|na) \S+( \S+)?$|(^| )(que horas sao|diferenca horaria|fuso horario|que tempo faz|vai chover|chove|neva|quant(o|a) (e|sao|da) \d+)( |$)/,
      asks: /^(como|o que|que|quando|onde|porque|por que|qual|quais|quem|posso|pode|devo|ha|e|sao|tenho|quant\S+|com que|preciso|a que) ./,
      next: /^((e|ou|mas)( (com|para|em|se|no|na))?|que tal|e quanto a)( |$)|^(?=como |quando )/
    },
    tr: {
      stop: "ne nasil neden nicin niye hangi hangisi hangileri kac kaci kacta kaca nerede nerden nereden nereye zaman zamanda zamanlarda kadar sik siklikla siklikta mi mu miyim muyum misin musun midir mudur bir bu su o ve veya ya da de ta te ki dan den tan ten ile icin gibi ama fakat eger ben sen biz siz onlar benim senin onun bizim sizin onlarin bana sana ona bize size beni seni onu bizi bende sende bunu bunun buna var yok degil olan olarak olur olurum oldu olmali olmasi oluyor olsun olacak olunur en cok daha az her hic sonra once beri artik simdi hala zaten sadece bile gerek gerekir gerekiyor gerekli lazim etmek eder edilir ediyor etmeli etmeliyim ederim edebilirim edebilir yap yapilir yapmali yapmaliyim yaparim yapabilirim yapmak yapiyorum yapayim yapar yapmam yapabilir yapacagim dogru iyi tam yaklasik lutfen livo hey heylivo app soyle diye sey nin nun in un yi yu ye na ni nu ne si su im um gun gunde gunu saat saatte dakika yil yilda ayda haftada surer sure suresi dayanir kere defa kez ara arada olabilir peki acaba bunlar gereken en iyisi",
      weak: "yemek yemeli yenir yiyebilir icmek icilir ay aylar hazir yardim yardimci kotu yeni ver vermek bul bulmak hizli bugun insan kisi insanlar mutfak mutfakta oda ev evde evi",
      common: "bazi baska digeri farkli baslamak baslar gorunuyor yakinda getirmek dusunmek net disarida gercekten basitce bazen nihayet ilk birinci son yeterince butun tamam galiba normalde inanmak ayni buyuk cirkin duymak sirada biri bozuldu bozuk bilmek calisiyor calismiyor kucuk biraz garip maalesef belki tabii guzel kimse normal birden denedim denemek sorun duzenli sakin seyler daha kotu zor gormek gec surekli guclu dert aramak tavsiye oneri oneriler fikir fikirler yol sekil tamamen cikarmak istiyorum ister isterim istemiyor",
      same: ["fiyat fiyati ucret ucreti tutar maliyet maliyeti pahali ucuz", "ucretsiz bedava", "telefon telefonu cep akilli", "bilgisayar laptop pc dizustu", "degistirmek degistirilir degistir degisim yenilemek yenilenir", "temizlemek temizlenir temizlik temizlerim yikamak yikanir yikarim", "kontrol denetim", "hatirlatma bildirim uyari", "silmek silinir sil kaldir kaldirmak", "hesap hesabi", "fis makbuz", "koku kokuyor kokusu koku", "tasinma tasinmak tasiniyorum", "tatil seyahat gezi", "is isyeri", "maas ucretim aylik", "tuvalet klozet wc", "televizyon tv", "bisiklet bisikletim", "cop atik", "cocuk cocugum cocugu oglum kizim", "agri agriyor agrisi agriyan agrir", "doktor hekim", "daire apartman konut", "araba arabam arac otomobil arabami", "internet wifi", "patron isveren", "buzdolabi dolap dolapta", "dondurmak dondurulur donmus dondurucu dondurucuda buzluk buzlukta buzluga", "ogrenmek ogrenirim ogrenilir", "bebek bebegim bebegimin", "kedi kedim kedimin", "kopek kopegim kopegimin", "esim karim kocam"],
      end: function (w) { // türkische Endungen: "kedim, kedinin, kedilere" -> "ked", "buzdolabında" -> "buzdolap"
        var r3 = /(larimiz|lerimiz|lariniz|leriniz|larinin|lerinin|larinda|lerinde|larindan|lerinden|larina|lerine|larini|lerini|larim|lerim|larin|lerin|larda|lerde|lardan|lerden|lara|lere|lari|leri|lar|ler|imizin|umuzun|imiz|umuz|iniz|unuz|sinin|sunun|sinda|sinde|sunda|sunde|sindan|sinden|sina|sine|sini|sunu|imin|umun|inin|unun|inda|inde|unda|unde|indan|inden|undan|unden|nin|nun|dan|den|tan|ten|im|um|in|un|yi|yu|ya|ye|si|su|da|de|i|u|a|e)$/;
        var r4 = /(abilirim|ebilirim|abilir|ebilir|iyorum|uyorum|iyoruz|iyorsun|iyorlar|iyor|uyor|maliyim|meliyim|mali|meli|mayan|meyen|madan|meden|mak|mek|masi|mesi|mam|mem|maz|mez|digi|dugu|tigi|tugu|diginda|diysa|mis|mus|misim|mistir|dim|dum|tim|tum|di|du|ti|tu|dir|dur|tir|tur|ilir|ulur|inir|unur|anir|enir|irim|urum|arim|erim|ince|unca|arken|erken|ken|ip|up|ali|eli|an|en|ar|er|ir|ur|ma|me|ta|te|na|ne|nda|nde|ndan|nden|li|lu|siz|suz|ca|ce)$/;
        for (var k = 0; k < 4; k++) {
          var m = r4.exec(w), n = r3.exec(w), a = m && w.length - m[0].length >= 4 ? m[0].length : 0, b = n && w.length - n[0].length >= 3 ? n[0].length : 0;
          if (!a && !b) break;
          w = w.slice(0, w.length - Math.max(a, b));
        }
        return w.replace(/g$/, "k").replace(/b$/, "p").replace(/d$/, "t").slice(0, 5);
      },
      type: {
        often: /(^| )(ne siklik\S*|ne kadar sik|(gunde|haftada|ayda|yilda|senede|gun|hafta) kac (kez|kere|defa|gun)|kac (gunde|haftada|ayda|yilda|senede|saatte) bir|kac (kez|kere|defa))( |$)/,
        keep: /(^| )(dayan\S*|sakla\S*|bozulmadan|raf omru|muhafaza|tazeligini|son kullanma)( |$)/,
        long: /(^| )(ne kadar (sure\S*|zaman\S*)|kac (dakika\S*|saat|gun|hafta|ay|yil)(?! (bir|kac|once))|sure|suresi|surer)( |$)/,
        mins: /(^| )(kac (dakika|saat)\S*|ne kadar (sure\S* )?(pis\S*|haslan\S*|kayna\S*|kizar\S*))( |$)/,
        bad: /(^| )(bozul\S*|bozuk|bayat\S*|kuf\S*|tarihi gec\S*|hala (iyi|yenir)|cur\S*)( |$)/,
        when: /(^| )(ne zaman\S*|hangi (ay\S*|mevsim\S*)|ne kadar once\S*|kac (gun|hafta|ay) once\S*|saat kacta)( |$)/,
        much: /(^| )(ne kadar(?! (sure\S*|zaman\S*|sik|once\S*|dayan\S*|buyuk|uzun|yuksek|agir|uzak|derin|hizli))|kac|miktar\S*)( |$)/,
        warm: /(^| )(derece\S*|sicaklik\S*|sicak|soguk|isi)( |$)/,
        cost: /(^| )(ne kadara|kaca|fiyat\S*|ucret(i|ler\S*)?|pahali|ucuz|maliyet\S*|kac (para|lira|euro)|mal olur|tutar)( |$)/,
        where: /(^| )(nerede\S*|nereye|nereden|nerden|nerde)( |$)/,
        size: /(^| )(ne kadar (buyuk|uzun|yuksek|agir|uzak|derin|hizli)|kac (yasinda|metre\S*|kilometre\S*|kilo)|boyu|yuksekligi|uzunlugu|agirligi)( |$)/,
        who: /(^| )(kim|kimin|kimdir|kimler)( |$)/,
        may: /(^| )(yasak\S*|zehirli\S*|izin|izinli|serbest|yasal|zararli)( |$)/
      },
      mine: /(^| )(benim|bizim|benimki)( |$)/,
      howto: /(^| )(nasil|neden|nicin|niye|ne (yap\S*|iyi gelir|ise yarar|demek|yazilir|giyilir)|mi|mu|miyim|muyum|hangi)( |$)/,
      fact: /ne zaman .*(il|ul|in|un|an|en)(ir|ur|di|du)( .*)?$|ne zaman (kuruldu|bitti|basladi|yikildi|batti|oldu|cikti|kutlanir)( |$)|kac yil yasar/, plain: /^(kim|neden|nicin|niye) |(^| )(nedir|ne demek)( |$)/,
      back: /iptal|iade|cay\S*|degis/,
      own: /(^| )(bugun|yarin|su an|simdi) .*kim|(^| )kim .*(bugun|yarin|su an|simdi)( |$)|ne zaman(dir|di)?$|^\S+ ne zaman(?! (\S+ )*\S+(ir|ur|ar|er|mali|meli|maliyim|meliyim)$)( |$)|ne zaman (var|gidiyor\S*|gidecegim|gelecek|geliyor|bitiyor|doluyor|basliyor|sona eriyor|gitmem lazim)( |$)|^(?!(bir )?(yilda|ayda|haftada|gunde|yil|ay|hafta|gun) )(.* )?(kac|ne kadar) (gun\S*|hafta\S*|ay\S*|saat\S*|zaman\S*|sure\S*) (kaldi|var|kalmis)( |$)|(im|um|imiz|umuz) (kac yasinda|ne zaman)( |$)/,
      app: /(^| )(livo\S*|heylivo\S*|uygulama\S*|app)( |$)/,
      never: /(^| )dun(ku)? .*(kazan|yen|gol|mac)|(^| )(resmi tatil\S*|bayram ne zaman|tatil gun\S*)( |$)|^\S+ (da|de|ta|te)$|(^| )(saat kac|saat farki|hava nasil|hava kac|yagmur (yagacak|yagiyor)|yagacak mi|\d+ (kac|ne) (eder|yapar))( |$)/,
      asks: /(^| )(ne|nasil|neden|nicin|niye|kim\S*|hangi\S*|kac\S*|nere\S*|mi|mu|miyim|muyum|midir|mudur|nedir)( |$)/,
      next: /^(peki( ya)?|ya)( |$)|^(?=nasil |ne zaman |ne siklikla )/
    }
  };
  var data = {}; // Sprache -> { list, words, n }
  var job = {};

  function lang() { return typeof LANG !== "undefined" ? LANG : "de"; }
  function simple(t) {
    t = String(t || "").toLowerCase();
    if (/^[a-z0-9 ]*$/.test(t)) return t.replace(/ +/g, " ").trim(); // schon einfach: spart beim Laden viel Zeit
    return t.replace(/[äöü]/gi, function (c) { return { "ä": "a", "ö": "o", "ü": "u" }[c.toLowerCase()]; })
      .normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/ß/g, "ss").replace(/ł/g, "l").replace(/ς/g, "σ").replace(/œ/g, "oe").replace(/ı/g, "i")
      .replace(/[^\p{L}\d]+/gu, " ").trim();
  }
  var same = {}, stemmed = {};
  function cut(w, l) {
    var e = L[l].end, x = w; if (typeof e === "function") return e(w);
    for (var k = 0; k < 2; k++) { var y = x.replace(e, ""); if (y.length < 4) break; x = y; }
    return x;
  }
  function stem(w, l) {
    if (!same[l]) { same[l] = Object.create(null); L[l].same.forEach(function (g) { g = g.split(" "); g.forEach(function (x) { same[l][cut(x, l)] = g[0]; }); }); }
    var c = stemmed[l] || (stemmed[l] = Object.create(null)); // merken: dieselben Wörter kommen beim Laden tausendfach vor
    if (c[w]) return c[w];
    var x = cut(w, l);
    return (c[w] = same[l][x] || x);
  }
  var stops = {};
  function stopOf(l) {
    if (!stops[l]) { stops[l] = {}; L[l].stop.split(" ").forEach(function (w) { stops[l][w] = 1; }); }
    return stops[l];
  }
  function words(t, l, s) {
    var st = stopOf(l), seen = Object.create(null);
    return (s || simple(t)).split(" ").filter(function (w) { return w.length > 1 && !st[w]; }).filter(function (w) {
      var x = stem(w, l);
      return seen[x] ? false : (seen[x] = 1);
    });
  }
  function typesOf(t, l, s) {
    if (!s) s = simple(t);
    var T = L[l].type, out = {}, any = false;
    Object.keys(T).forEach(function (k) { if (T[k].test(s)) { out[k] = 1; any = true; } });
    if (out.keep) delete out.long;
    return any ? out : null;
  }

  // Einträge für die Suche vorbereiten
  // later: in kleinen Stücken (je höchstens 12 ms), damit das Handy beim Laden nie hängt; ohne later sofort fertig (Tests)
  function build(l, rows, later) {
    var d = { l: l, list: [], exact: Object.create(null), df: Object.create(null), n: rows.length };
    function add(r) {
      var all = {}, types = {};
      var forms = r.f.map(function (f) {
        var s = simple(f), w = words(f, l, s).map(function (x) { return stem(x, l); }), t = typesOf(f, l, s);
        d.exact[s] = r;
        // "Wieviel Tage hat ein Jahr?" ist wörtlich "Wie viele Tage …" (Nutzer, 30.12.2026)
        if (l === "de" && /(^| )wie viele? /.test(s)) { var v1 = s.replace(/(^| )wie viele? /, "$1wieviel "), v2 = s.replace(/(^| )wie viele? /, "$1wie viel "), v3 = s.replace(/(^| )wie viele? /, "$1wie viele "); [v1, v2, v3].forEach(function (v) { if (!d.exact[v]) d.exact[v] = r; }); }
        w.forEach(function (x) { all[x] = 1; });
        if (t) Object.keys(t).forEach(function (k) { types[k] = 1; });
        w.t = t;
        return w;
      });
      Object.keys(all).forEach(function (x) { d.df[x] = (d.df[x] || 0) + 1; });
      d.list.push({ r: r, forms: forms, all: all, types: types });
      var i = d.list.length - 1;
      Object.keys(all).forEach(function (x) { (d.index[x] = d.index[x] || []).push(i); });
    }
    d.index = Object.create(null);
    if (!later) { rows.forEach(add); return d; }
    var at = 0;
    (function part() {
      var t0 = Date.now();
      while (at < rows.length && Date.now() - t0 < 12) add(rows[at++]);
      if (at < rows.length) setTimeout(part, 0); else later(d);
    })();
  }
  var weaks = {};
  var commons = {};
  function weight(d, x) {
    var l = d.l;
    if (!commons[l]) { commons[l] = Object.create(null); (L[l].common || "").split(" ").forEach(function (w) { commons[l][stem(w, l)] = 1; }); }
    if (commons[l][x]) return (d.df[x] ? 0.25 * Math.log(1 + Math.max(d.n, 200) / d.df[x]) : 0.1 * Math.log(1 + Math.max(d.n, 200)));
    if (!weaks[l]) { weaks[l] = Object.create(null); L[l].weak.split(" ").forEach(function (w) { weaks[l][stem(w, l)] = 1; }); }
    return (weaks[l][x] ? 0.33 : 1) * Math.log(1 + Math.max(d.n, 200) / (d.df[x] || 1));
  }
  function near(a, b) { // höchstens ein Buchstabe anders, zu viel, zu wenig oder vertauscht
    if (Math.abs(a.length - b.length) > 1 || a === b) return a === b;
    var i = 0, p = a.length - 1, q = b.length - 1;
    while (i < a.length && a[i] === b[i]) i++;
    while (p >= i && q >= i && a[p] === b[q]) { p--; q--; }
    return (p - i < 1 && q - i < 1) || (p - i === 1 && q - i === 1 && a[i] === b[q] && a[p] === b[i]);
  }
  // Wörter der Frage: bekannte bleiben, "Backofenreinigung" -> "Backofen" + "Reinigung", Tippfehler -> das bekannte Wort
  function queryWords(t, l, d) {
    var out = [];
    function add(x) { if (out.indexOf(x) < 0) out.push(x); }
    words(t, l).forEach(function (w) {
      var x = stem(w, l);
      if (d.index[x]) return add(x);
      for (var i = 4; i <= w.length - 4; i++) {
        var a = w.slice(0, i), b = stem(w.slice(i), l), c = [stem(a, l), stem(a.replace(/[sn]$/, ""), l)].filter(function (y) { return d.index[y]; })[0];
        if (c && d.index[b]) { add(c); add(b); return; }
      }
      if (x.length >= 6) {
        var hit = Object.keys(d.index).filter(function (y) { return y.length >= 6 && y[0] === x[0] && near(x, y); }); // "Bolognese" ist nicht "Cologne"
        if (hit.length === 1) return add(hit[0]);
      }
      add(x);
    });
    return out;
  }
  // Die besten Einträge: [{ e, s }], s = 0 … 1
  function rank(text, l, d, group) {
    var q = queryWords(text, l, d), T = typesOf(text, l), sumQ = 0, cand = {}, out = [], kinds = T && Object.keys(T);
    if (!q.length) return out;
    var strong = q.filter(function (x) { return weight(d, x) > 0.4 * weight(d, ""); }).length; // ohne schwache Wörter
    q.forEach(function (x) { sumQ += weight(d, x); (d.index[x] || []).forEach(function (i) { cand[i] = 1; }); });
    Object.keys(cand).forEach(function (i) {
      var e = d.list[i], top = 0, fit = 0, cov = 0;
      if (group ? e.r.g !== group : e.r.g === "heylivo") return;
      q.forEach(function (x) { if (e.all[x] === 1) cov += weight(d, x); });
      cov /= sumQ;
      e.forms.forEach(function (f) {
        var both = 0, sumF = 0;
        f.forEach(function (x) { var w = weight(d, x); sumF += w; if (q.indexOf(x) >= 0) both += w; });
        var s = sumF ? 2 * both / (sumQ + sumF) : 0;
        // nur ein Inhaltswort: dann muss auch die Art der Frage passen ("Eier: wie viele Minuten?" / "Eier: Haltbarkeit")
        if (q.length < 2 && T && !Object.keys(T).some(function (k) { return f.t && f.t[k]; })) s -= 0.35;
        if (s > top) top = s;
        if (kinds && s > fit && f.t && kinds.every(function (k) { return f.t[k]; })) fit = s; // dieselbe Frageart in genau dieser Formulierung
      });
      // nur ein Inhaltswort ("Wie lange hält ein Kühlschrank?"): eine Formulierung muss genau dazu passen
      var s = q.length < 2 ? top : 0.65 * top + 0.35 * cov;
      // Ein wichtiges Wort der Frage kommt im Eintrag gar nicht vor ("Wie viel Wasser trinkt ein Hund am Tag?")
      // - besonders, wenn es Thema eines anderen Eintrags ist ("Hund")
      if (cov < 0.75) s -= q.some(function (x) { return d.index[x] && e.all[x] !== 1; }) ? 0.15 : 0.08;
      // "Wie oft …?" und "Wie lange …?" sind verschiedene Fragen
      if (T && Object.keys(e.types).length && ((T.cost && !e.types.cost) || !Object.keys(T).some(function (k) { return e.types[k]; }))) s -= T.where || T.cost || T.who || T.size ? 0.35 : 0.15; // "Wo …?" und "Was kostet …?" erst recht
      else if (T && !Object.keys(e.types).length ) s -= T.keep || T.long || T.cost || T.where || T.who || T.size ? 0.2 : 0.08; // Anleitung ohne Angabe zur Dauer: "Wie lange sind gekochte Kartoffeln haltbar?"
      if (kinds) s -= 0.25 * (top - fit) * (fit ? 1 : 0.4);
      out.push({ e: e.r, s: s, n: strong, all: e.all });
    });
    return out.sort(function (a, b) { return b.s - a.s; });
  }
  function find(text, o) {
    var h = hit(text, o), fixed = h ? "" : spell(text);
    if (fixed) h = hit(fixed, o);
    return h && (o.group || covers(fixed || text, h.e)) ? h.e : null;
  }
  // Gegenprobe (26.12.2026): Kommt jedes wichtige Wort der Frage im Eintrag vor? "Was hilft bei niedrigem Blutzucker?" ist nicht
  // "Was hilft bei niedrigem Blutdruck?" - dann antwortet Livo nicht, sondern fragt höchstens nach ("Meinst du: …?").
  // Es zählen nur Wörter, die im Katalog vorkommen; steht das Wort in der Antwort, ist es auch gut.
  function covers(text, r) {
    var l = lang(), d = data[l], e, a;
    if (!d || r.g === "heylivo" || d.exact[simple(text)] === r) return true;
    if (!d.nr) { d.nr = {}; d.list.forEach(function (y) { d.nr[y.r.i] = y; }); }
    e = d.nr[r.i];
    if (!e) return true;
    // Nur ein Tausch zählt: In der ähnlichsten Formulierung steht genau ein anderes wichtiges Wort an dieser Stelle. Zusätze
    // ("ein Stück Lachs braten", "Eine Person reagiert auf der Straße nicht") bekommen ihre Antwort weiter.
    function big(x) { return d.index[x] && weight(d, x) >= 0.5 * weight(d, ""); }
    var q = queryWords(text, l, d), extra = q.filter(function (x) { return big(x) && e.all[x] !== 1; }), top = 0, swap = false;
    if (extra.length !== 1) return true;
    e.forms.forEach(function (f) {
      var both = f.filter(function (x) { return q.indexOf(x) >= 0; }).length, rest = f.filter(function (x) { return q.indexOf(x) < 0; }), v = 2 * both / (f.length + q.length);
      if (both && v >= top) { swap = (v > top || swap) && rest.length === 1 && !!big(rest[0]) && f.length === q.length; top = v; }
    });
    if (!swap) return true;
    a = {}; words(r.a, l).forEach(function (w) { a[stem(w, l)] = 1; });
    return a[extra[0]] === 1;
  }
  // Tippfehler: "Wie lange helt Reis im Külschrank" -> "wie lange halt reis im kuhlschrank". Nur Wörter, die nirgends im
  // Katalog stehen. Kurze Wörter (4-5 Buchstaben) nur zu Füllwörtern und nur, wenn alle Konsonanten gleich bleiben
  // ("Hase" wird nie zu "habe"); ab 8 Buchstaben dürfen zwei Buchstaben anders sein.
  var vocab = {};
  function bones(w) { return w.replace(/[aeiouyαεηιοωυ]/g, "").replace(/(.)\1/g, "$1"); }
  function far(a, b) { // Abstand der Wörter (Buchstaben anders, zu viel, zu wenig, vertauscht), höchstens 3
    if (Math.abs(a.length - b.length) > 2) return 3;
    var p = null, c = [], i, j;
    for (j = 0; j <= b.length; j++) c[j] = j;
    for (i = 1; i <= a.length; i++) {
      var n = [i];
      for (j = 1; j <= b.length; j++) {
        n[j] = Math.min(c[j] + 1, n[j - 1] + 1, c[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (p && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) n[j] = Math.min(n[j], p[j - 2] + 1);
      }
      p = c; c = n;
    }
    return c[b.length];
  }
  var letters = {}; // Sprache -> Anfangsbuchstabe -> Wörter
  function vocabOf(l, d) { // alle Wörter des Katalogs mit Häufigkeit
    var v = vocab[l];
    if (v) return v;
    v = vocab[l] = Object.create(null);
    Object.keys(d.exact).forEach(function (f) { f.split(" ").forEach(function (w) { v[w] = (v[w] || 0) + 1; }); });
    (L[l].stop + " " + L[l].weak + " " + (L[l].common || "")).split(" ").forEach(function (w) { v[w] = v[w] || 1; });
    return v;
  }
  function spell(text) {
    var l = lang(), d = data[l], s = simple(text);
    if (!d) return "";
    var v = vocabOf(l, d), by = letters[l];
    if (!by) { by = letters[l] = Object.create(null); Object.keys(v).forEach(function (x) { if (x.length > 2) (by[x[0]] = by[x[0]] || []).push(x); }); }
    var st = stopOf(l), out = s.split(" ").map(function (w) {
      if (w.length < 3 || v[w] || d.index[stem(w, l)] || /\d/.test(w)) return w;
      var best = "", top = 9, tie = false;
      (by[w[0]] || []).forEach(function (x) {
        if (x.length - w.length > 2 || w.length - x.length > 2) return;
        if (w.length < 6 && !(st[x] && (bones(x) === bones(w) || (w.length > 3 && x.length === w.length + 1))) && !(w.length === 5 && x.length === 6 && v[x] > 4)) return; // "frige" -> "fridge"
        var k = far(w, x);
        if (k > (w.length >= 8 && x.length >= 7 ? 2 : 1) || k > top) return;
        if (k < top || v[x] > v[best] * 3) { best = x; tie = false; }
        else if (stem(x, l) !== stem(best, l) && v[best] <= v[x] * 3) tie = true;
        top = k;
      });
      return best && !tie ? best : w;
    }).join(" ");
    return out === s ? "" : out;
  }
  function hit(text, o) {
    var l = lang(), d = data[l];
    if (!d) return null;
    var s = simple(text), x = d.exact[s];
    // "Wann ist die U7?" zuerst in den eigenen Fristen suchen, erst zum Schluss (LATE) allgemein antworten
    if (x && o.min > LATE && !o.group && L[l].own.test(s)) return null;
    // "Vitamin D", "Blut spenden": nur Stichwörter - auch dann erst die eigenen Fristen, danach (LATE) die Antwort
    if (x && o.min > LATE && !o.group && x.g !== "heylivo" && s.split(" ").length < 3 && !typesOf(text, l)) return null;
    if (x) return (x.g === "heylivo") === (o.group === "heylivo") ? { e: x, s: 1 } : null; // wörtlich dieselbe Frage
    if (o.min > LATE && !o.group && s.split(" ").length < 3 && !typesOf(text, l)) return null; // "Weihnachtsgeschenke kaufen": auch ähnliche Stichwörter erst in den eigenen Fristen
    if (!o.group && (L[l].own.test(s) || L[l].never.test(s))) return null;
    var r = rank(text, l, d, o.group), a = r[0], b = r[1], named = L[l].app.test(s);
    if (!a || a.s < (o.group && named ? APP : o.min)) return null;
    // "Was kostet das?" ohne heylivo, Livo oder App: nicht raten
    // ein einzelnes Wort ("Zahnarzt") ist eine Suche in den eigenen Fristen - als ganze Frage ("Was kommt in einen Pizzateig?") zählt es am Schluss
    if (a.n < 2 && (o.group ? !named || (!typesOf(text, l) && s.split(" ").length < 4) : !typesOf(text, l) && !(o.min <= LATE && a.s >= 0.85 && s.split(" ").length > 3 && !(L[l].asks.test(s) && L[l].mine.test(s))))) return null;
    if (b && a.s - b.s < GAP && (a.s < 0.97 || b.s >= 0.97)) return null;
    return a;
  }

  // Nachfrage zur letzten Antwort: "Darf mein Hund Zwiebeln essen?" - "Und Trauben?" / "Und bei Katzen?" / "Und wie oft?"
  // Das neue Wort ersetzt der Reihe nach jedes Wort der letzten Frage; genommen wird nur ein sicherer Treffer mit dem neuen Wort.
  // Ein Tier ersetzt nur ein Tier: "Und meine Katze?" nach Hund + Schokolade fragt nie nach Hundefutter (Gift - muss stimmen)
  function isPet(w) { return /^(hund|katze|kater|kaninchen|hamster|welpe|dogs?$|cats?$|pupp|kitten|rabbit|σκυλ|γατ|κουνελ|perr|gat[oa]|gatt|conej|chien|chat(s|te|ton)?$|lapin|can[ei]$|conigli|hond|kat(ten)?$|poes|konijn|pies$|ps[aiyo]|kot(y|a|em|ow|ki)?$|krolik|cao$|caes$|cadel|coelh|kope[kg]|kedi|tavsan)/.test(w); }
  function next(text) {
    var l = lang(), d = data[l], last = root.livoLast, s = simple(text), m = d && L[l].next.exec(s), tp = root.livoTopic, back;
    // Dazwischen etwas nicht verstanden: Das Thema davor gilt weiter (rueckfrage.js)
    if (m && last && /^help:(miss|no)$/.test(last.kind) && tp && tp.entry && tp.entry.k === "k" && tp.entry.l === l && (back = byNr(tp.entry.i))) { last = tp; told = back.r; }
    if (!m || !told || !last || !/^(katalog|about)$/.test(last.kind) || Date.now() - last.at > 600000) return null;
    var rest = s.slice(m[0].length).trim(), fresh = words(rest, l), T = typesOf(rest, l), best = null, most = 0;
    if (!rest || rest.split(" ").length > 6 || (!m[0] && (!T || fresh.length))) return null;
    if (!fresh.length && !T) return null;
    var stems = queryWords(rest, l, d), group = told.g === "heylivo" ? "heylivo" : "", keep = words(told.f[0], l).map(function (x) { return stem(x, l); });
    if (stems.some(function (x) { return !d.index[x]; })) return null;
    function share(e) { // Anteil der alten Frage, der im neuen Eintrag wieder vorkommt
      var a = 0, b = 0;
      keep.forEach(function (x) { var w = weight(d, x); b += w; if (e.all[x] === 1 && stems.indexOf(x) < 0) a += w; });
      return b ? a / b : 0;
    }
    told.f.slice(0, 6).forEach(function (f) {
      var old = words(f, l), tries = [], full = " " + simple(f) + " ";
      if (T) { // neue Frageart: "Und wie lange im Gefrierfach?"
        tries.push(rest + " " + old.join(" "));
        if (fresh.length) old.forEach(function (w) { tries.push(rest + " " + old.filter(function (x) { return x !== w; }).join(" ")); });
      } else (fresh.some(isPet) && old.some(isPet) ? old.filter(isPet) : old).forEach(function (w) { tries.push(full.replace(" " + w + " ", " " + rest + " ").trim()); });
      if (!T) tries.push(full.trim() + " " + rest);
      tries.forEach(function (q) {
        var h = hit(q, { min: SURE, group: group });
        if (!h || (T && h.e === told)) return;
        var e = d.list.filter(function (y) { return y.r === h.e; })[0];
        if (stems.every(function (x) { return e.all[x] === 1; }) && (group || share(e) > 0.34) && // das Thema bleibt: "Zahnarzt" -> "Und mit Kindern?"
          (!T || Object.keys(T).some(function (k) { return e.types[k]; }))) {
          var head = words(h.e.f[0], l).map(function (x) { return stem(x, l); }), sum = share(e) + Math.min(h.s, 1) + (stems.every(function (x) { return head.some(function (y) { return y.indexOf(x) === 0 || x.indexOf(y) === 0; }); }) ? 0.5 : 0); // "Und meine Katze?" nach Hund + Schokolade: Schokolade muss bleiben, nicht "Katze + Hundefutter"
          if (!best || sum > most) { best = h; most = sum; }
        }
      });
    });
    return best && best.e;
  }
  // "È pericoloso?", "É perigoso?": "ist", nicht "und" - auch ohne Akzent getippt
  function isBe(t) { return /^(it|pt)$/.test(lang()) && /^\s*(?:[èé](?![\p{L}])|e'|e (?:pericolos|velenos|tossic|dannos|nociv|grave|perigos|venenos|toxic|prejudicia))/iu.test(String(t).normalize("NFC")); }
  // Fast getroffen: die Frage, die gemeint sein könnte ("Meinst du: …?") - oder ""
  function guess(text) {
    var l = lang(), d = data[l], s = simple(text);
    if (!d || L[l].own.test(s) || L[l].mine.test(s) || !L[l].asks.test(s)) return "";
    var q = queryWords(text, l, d), r = rank(text, l, d).concat(L[l].app.test(s) ? rank(text, l, d, "heylivo") : []).sort(function (a, b) { return b.s - a.s; });
    r = r.filter(function (x) { return x.s >= MAYBE && (x.n > 1 || (x.n && typesOf(text, l))) && q.every(function (w) { return x.all[w] === 1 || !d.index[w] || weight(d, w) < 0.4 * weight(d, ""); }); }); // kein bekanntes Wort darf fehlen ("Schlaf" + "Hund")
    return r.length ? r[0].e.f[0] : "";
  }

  // "wie lange Reis kochen muss" - "Wie lange kocht Reis?": eine Formulierung mit genau denselben Inhaltswörtern (auch gebeugt)
  // und derselben Frageart. Nur für vor.js, wenn sonst nichts passt.
  function close(text) {
    var l = lang(), d = data[l], s = simple(text), T = d && typesOf(text, l), q = d ? words(text, l) : [], best = null, twice = false;
    if (!d || q.length < 2 || q.length > 6 || L[l].own.test(s) || L[l].never.test(s) || L[l].mine.test(s)) return null;
    function same(a, b) { var i = 0, m = Math.min(a.length, b.length); if (a === b || stem(a, l) === stem(b, l)) return true; while (i < m && a[i] === b[i]) i++; return i > 3 && i >= m - 1 && Math.max(a.length, b.length) - i < 4; }
    // Schnell (30.12.2026): nur Einträge mit einem Wort, das gleich beginnt oder denselben Stamm hat - vorher alle, auf dem Handy über 1 Sekunde
    if (!d.start) { d.start = Object.create(null); Object.keys(d.index).forEach(function (x) { var k = x.slice(0, 3); (d.start[k] = d.start[k] || []).push(x); }); }
    var few = null;
    q.forEach(function (z) {
      var o = Object.create(null), n = 0, st = stem(z, l), ks = [z.slice(0, 3), st.slice(0, 3)];
      (ks[0] === ks[1] ? [ks[0]] : ks).forEach(function (k) { (d.start[k] || []).forEach(function (x) { d.index[x].forEach(function (i) { if (!o[i]) { o[i] = 1; n++; } }); }); });
      if (!few || n < few.n) few = { o: o, n: n };
    });
    Object.keys(few.o).map(Number).sort(function (a, b) { return a - b; }).forEach(function (i) {
      var y = d.list[i];
      if (y.r.g === "heylivo" || best === y.r) return;
      if (T ? !Object.keys(T).some(function (k) { return y.types[k]; }) : Object.keys(y.types).length > 0 && q.length < 3) return;
      if (!y.r.f.some(function (f) { var w = words(f, l); return w.length === q.length && w.every(function (x) { return q.some(function (z) { return same(x, z); }); }) && q.every(function (z) { return w.some(function (x) { return same(x, z); }); }); })) return;
      if (best) twice = true; else best = y.r;
    });
    return best && !twice && unitOk(text, best) ? best : null;
  }

  // Bedeutungssuche (ml.js): hits = [[Nr, Ähnlichkeit]] vom Modell. Ähnlich heißt nicht gleich ("Was kostet ein Kilo Kartoffeln?" /
  // "Wie viel wiegt eine Kartoffel?"), darum: sure = Modell und Wörter sind sich einig -> Antwort; sonst nur "Meinst du: …?"
  // { e: Eintrag, sure: true/false } oder null. Persönliche Fragen ("Wann ist mein Zahnarzttermin?") nie.
  var ML_SURE = 0.72, ML_EARLY = 0.76, ML_WORDS = 0.5, ML_GAP = 0.05, ML_MAYBE = 0.64, ML_LOW = 0.55, ML_NEAR = 0.66;
  function meant(text, hits) {
    var l = lang(), d = data[l], s = simple(text), T = d && typesOf(text, l), my;
    if (!d || !hits || !hits.length || s.split(" ").length < 2 || L[l].own.test(s) || L[l].never.test(s)) return null;
    my = L[l].mine.test(s);
    if (my && T && (T.when || T.long)) return null;
    if (!d.nr) { d.nr = {}; d.list.forEach(function (y) { d.nr[y.r.i] = y; }); }
    var h = hits.filter(function (x) { return d.nr[x[0]]; }), a = h[0], b = h[1]; // Antworten für andere Länder fehlen in d.list
    if (!a || a[1] < ML_LOW) return null;
    var e = d.nr[a[0]], w = 0, top = 0, fits = !T || !Object.keys(e.types).length || Object.keys(T).some(function (k) { return e.types[k]; });
    rank(text, l, d).concat(rank(text, l, d, "heylivo")).forEach(function (x) { if (x.e === e.r) w = x.s; else if (x.s > top) top = x.s; });
    // Nur nachfragen, wenn auch Wörter passen ("Wie lange fliegt man nach Berlin?" ist nicht "Wie weit ist der Mars?")
    if (a[1] < ML_MAYBE && (w < 0.2 || (b && a[1] - b[1] < 0.04))) return null; // schwach, aber mit klarem Abstand zur zweiten Frage
    if (a[1] >= ML_MAYBE && a[1] < 0.77 && w < (a[1] < 0.7 ? 0.32 : 0.2)) return null;
    if (my && !T && a[1] >= 0.78 && w >= 0.45 && s.split(" ").length > 3) my = false; // "Mein Handy ist ins Wasser gefallen" ist keine Frage nach einer Frist
    return { e: e.r, s: a[1], w: w, sure: !my && fits && !(T && T.cost && !e.types.cost) && a[1] >= (T && T.cost ? 0.8 : ML_SURE) && w >= ML_WORDS && w >= top && a[1] - (b ? b[1] : 0) >= ML_GAP };
  }

  // Gegenprobe (25.12.2026): Passt die Antwort zur Art der Frage? "Wie hoch / schwer / schnell / alt …?" braucht eine Zahl mit der
  // richtigen Einheit in der Antwort - "Wie hoch ist der Turm von Pisa?" ist nicht "Warum ist der Turm von Pisa schief?"
  var UNIT = {
    kg: [/(^| )(schwer|heavy|weigh\S*|βαρ\S*|ζυγιζ\S*|pesa\S*|pesan\S*|lourd\S*|pese|zwaar|weegt|ciezk\S*|wazy|agir\S*)( |$)/, /\d[^.]*?( |^)?(kg|kilo\S*|κιλ\S*|gram\S*|γραμμ\S*|ton\S*|τον\S*|pound\S*|libras?)/i],
    m: [/(^| )(hoch|tief|tall|high|deep|ψηλ\S*|βαθ\S*|alto|alta|haut\S*|hondo|honda|profond\S*|profund\S*|hoog|diep|wysok\S*|glebok\S*|yuksek\S*|derin\S*)( |$)/, /\d[^.]*?(meter|metre|metr|metro|mètre|metra|μέτρ|χιλιόμ|kilom|quil|cm|zentim|centim|mil|feet|foot| km| m[ .,])/i],
    v: [/(^| )(schnell|fast|γρηγορ\S*|rapid\S*|vite|veloc\S*|snel|szybk\S*|hizli\S*)( |$)/, /\d[^.]*?(km|kilom|χιλιόμ|χλμ|quil|mil|mph)/i]
  };
  // "Unterschied zwischen Frosch und Kröte", "Was ist größer, Mars oder Erde?": beide Dinge müssen im Eintrag vorkommen
  // "Wo leben Fische?" ist nicht "Wo lagere ich Fisch?" (29.12.2026): Wer nach dem Lebensraum fragt, bekommt nur einen Eintrag, der davon handelt
  var LIVE = /(?:^| )(?:wo (?:leb|wohn|haus)\S*|where (?:do|does|are|is) .*(?:live|living|found)|που (?:ζ|μεν)\S*|donde (?:viv|habit)\S*|ou (?:viv\S*|vit|habit\S*)|dove (?:viv|abit)\S*|waar (?:le[ev]|won|woon)\S*|gdzie (?:zyj|mieszk)\S*|onde (?:viv|mor|habit)\S*|nerede yas\S*)/;
  var LIFE = /(?:^| )(?:leb\S*|wohn\S*|\S*lebensraum|heimat|heimisch\S*|gibt es|live\S*|living|habitat\S*|found|ζ(?:ει|ουν|ω)\S*|μεν\S*|κατοικ\S*|viv\S*|vit|habit\S*|abit\S*|leven|leeft|leefgebied|won\S*|woont|zyj\S*|mieszk\S*|mor\S*|yas\S*)(?= |$)/;
  function pairOk(text, r) {
    if (LIVE.test(simple(text)) && !r.f.some(function (f) { return LIFE.test(simple(f)); })) return false;
    var s = simple(text), m = /(?:^| )(?:zwischen|between|μεταξυ|αναμεσα σε|entre|tra|fra|tussen|miedzy) (.+?) (?:und|and|και|y|e|et|en|a|i) (.+)$/.exec(s) || /^(?:was|wer|welche\S*|what|who|which) (?:ist|is) \S+er (.+?) (?:oder|or) (.+)$/.exec(s), all;
    if (!m) return true;
    // eine Formulierung des Eintrags muss beide nennen (und bei "größer als" auch danach fragen)
    var cmp = /^\S+ (?:ist|is) (\S+er) /.exec(s);
    return r.f.concat(r.a).some(function (f, i) {
      all = simple(f);
      if (i === r.f.length && !cmp) return false; // nur die Antwort nennt beide: "Unterschied" braucht eine passende Frage
      return (!cmp || all.indexOf(cmp[1].slice(0, 4)) >= 0) && [m[1], m[2]].every(function (x) { return x.split(" ").some(function (w) { return w.length > 2 && !/^(der|die|das|dem|den|ein\S*|the|una?|une|les|las|los|het|een)$/.test(w) && all.indexOf(w.slice(0, Math.max(3, Math.min(6, w.length - 1)))) >= 0; }); });
    });
  }
  function unitOk(text, r) {
    var s = simple(text), T = typesOf(text, lang()), k;
    if (!T || !T.size) return true;
    for (k in UNIT) if (UNIT[k][0].test(s)) {
      if (r.f.some(function (f) { return UNIT[k][0].test(simple(f)); })) return true; // genau danach gefragt
      return UNIT[k][1].test(r.a);
    }
    return true;
  }
  // Geht es klar um heylivo selbst ("die App", "Livo", "hier … Termine")? Dann nie "Das weiß ich nicht" (26.12.2026): die ähnlichste
  // Antwort über heylivo, sonst "So funktioniert es". 0 = eindeutig, 1 = Termin, Frist … - nur in Fragen, die nicht nach eigenen Einträgen fragen
  var HOME = {
    de: [/(^| )(heylivo|livo|(die|der|diese|dieser|deine|deiner|eure|eurer) app)( |$)/, /(^| )(termin|termine|terminen|frist|fristen|erinnerung|erinnerungen|eintrag|eintrage)( |$)/],
    en: [/(^| )(heylivo|livo|(the|this|your) app)( |$)/, /(^| )(appointments?|deadlines?|reminders?|entry|entries)( |$)/],
    el: [/(^| )(heylivo|livo|λιβο|(η|την|τησ|αυτη την|στην) εφαρμογη)( |$)/, /(^| )(ραντεβου|προθεσμια|προθεσμιεσ|υπενθυμιση|υπενθυμισεισ|καταχωριση)( |$)/],
    es: [/(^| )(heylivo|livo|(la|esta|tu) (app|aplicacion))( |$)/, /(^| )(citas?|plazos?|recordatorios?|avisos?)( |$)/],
    fr: [/(^| )(heylivo|livo|(l|cette|votre|ton) (app|appli|application))( |$)/, /(^| )(rendez vous|rdv|echeances?|rappels?)( |$)/],
    it: [/(^| )(heylivo|livo|(l|la|questa|tua) (app|applicazione))( |$)/, /(^| )(appuntament[oi]|scadenz[ae]|promemoria)( |$)/],
    nl: [/(^| )(heylivo|livo|(de|deze|jullie) app)( |$)/, /(^| )(afspraak|afspraken|deadlines?|herinnering|herinneringen)( |$)/],
    pl: [/(^| )(heylivo|livo|(ta|tej|te|ta) aplikacj\S*|^aplikacj\S*)( |$)/, /(^| )(termin|terminy|terminow|przypomnieni\S*|wpis|wpisy)( |$)/],
    pt: [/(^| )(heylivo|livo|(a|esta|sua|na|da) (app|aplicacao))( |$)/, /(^| )(compromissos?|prazos?|lembretes?|marcacao|marcacoes)( |$)/],
    tr: [/(^| )(heylivo\S*|livo\S*|(bu )?uygulama(yi|da|dan|nin)?)( |$)/, /(^| )(randevu\S*|hatirlatma\S*|hatirlatici\S*)( |$)/]
  };
  function home(text) {
    var l = lang(), d = data[l], s = simple(text), R = HOME[l], best = null;
    if (!d || !R || s.split(" ").length < 3) return null;
    var clear = R[0].test(s);
    if (!clear && !(R[1].test(s) && L[l].asks.test(s + " ") && !L[l].mine.test(s) && !L[l].own.test(s))) return null;
    function ok(e) { return e && e.g === "heylivo" && free(e) ? e : null; }
    var m = root.livoMl && livoMl.get(text);
    if (m) m.hits.some(function (h) { return h[1] >= 0.45 && (best = ok((byNr(h[0]) || {}).r)); });
    if (!best) { var r = rank(text, l, d, "heylivo")[0]; if (r && r.s >= 0.35) best = ok(r.e); }
    if (!best && clear) best = ok((byNr(2) || {}).r);
    return best;
  }
  // "Meinst du: …?" nur, wenn es wirklich nahe liegt: sehr ähnlich, oder ähnlich und die Wörter passen auch
  function byMl(text) { var r = byMl0(text); return r && unitOk(text, r.e) && (r.sure || r.s >= ML_NEAR || r.w >= ML_WORDS) ? r : null; }
  // "Wann geht die Sonne auf?" fragt nach der Uhrzeit (travel.js), nicht nach der Sonne selbst (30.12.2026)
  var SUNTIME = /(?:^| )(?:wann|wie spat|um wie viel uhr|when|what time|ποτε|τι ωρα|cuando|a que hora|quand|a quelle heure|quando|a che ora|wanneer|hoe laat|kiedy|o ktorej|a que horas|ne zaman|saat kacta)(?= |$).*(?:sonne |sun |ηλιο|sol |sole |soleil|zon |slonce|gunes)|gunes .*(?:ne zaman|kacta)/;
  function byMl0(text) { if (SUNTIME.test(simple(text) + " ")) return null; var m = root.livoMl && livoMl.get(text); return m ? meant(text, m.hits) : null; }
  function dbMl(text) { return root.livoMl && root.livoWissen && livoWissen.meant ? livoWissen.meant(text, ML_MAYBE) : null; }

  function country() {
    try { var c = typeof holidayCountry === "function" ? holidayCountry() : ""; if (c) return c; } catch (e) {}
    return typeof HOLIDAY_DEFAULT !== "undefined" ? HOLIDAY_DEFAULT[lang()] || "" : "";
  }
  function put(l, rows, done) {
    // Frage in einer anderen Sprache als die App: das Land dieser Sprache, sonst fehlen die Einträge für Deutschland, wenn jemand in
    // der griechischen App auf Deutsch fragt
    var c = l !== lang() && typeof HOLIDAY_DEFAULT !== "undefined" ? HOLIDAY_DEFAULT[l] || "" : country();
    build(l, rows.filter(function (r) { return !r.l || !c || r.l === c; }), function (d) { data[l] = d; done(); });
  }
  function load() {
    var l = lang();
    if (!L[l] || job[l] || typeof fetch !== "function") return job[l] || null;
    var miss = 0;
    if (!ban) { ban = {}; fetch("fragen/sperre.json?d=" + new Date().toISOString().slice(0, 10)).then(function (r) { return r.ok ? r.json() : {}; }).then(function (j) { ban = j || {}; }).catch(function () {}); }
    return (job[l] = Promise.all(GROUPS.map(function (g) {
      return fetch("fragen/" + l + "/" + g + ".json?v=" + VERSION).then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
        .then(function (a) { a.forEach(function (x) { x.g = g; }); return a; }).catch(function () { miss++; return []; });
    })).then(function (all) {
      if (miss) job[l] = null; // beim nächsten Öffnen noch einmal versuchen
      return new Promise(function (ok) { put(l, [].concat.apply([], all), ok); }).then(function (x) { if (root.livoKlang && lang() === l) setTimeout(root.livoKlang.prepare, 1500); return x; });
    }));
  }

  // Rhythmus -> Vorgabe für das Formular (app.js)
  function plan(code) {
    var m = /^([mdiyl])(\d+)(?:-(\d+))?$/.exec(code || ""), t = today(), n, due;
    if (!m) return null;
    n = +m[2];
    if (m[1] === "m") return { due: toISO(addMonths(t, n)), every: n, everyDays: 0, lead: n >= 6 ? 7 : 1 };
    if (m[1] === "d") return { due: toISO(addDays(t, n)), every: 0, everyDays: n, lead: 0 };
    if (m[1] === "i") return { due: toISO(addDays(t, n)), every: 0, everyDays: 0, lead: 0 };
    if (m[1] === "l") return { due: "", every: 0, everyDays: 0, lead: n };
    due = new Date(t.getFullYear(), n - 1, +m[3]);
    if (due < t) due = new Date(t.getFullYear() + 1, n - 1, +m[3]);
    return { due: toISO(due), every: 12, everyDays: 0, lead: 7 };
  }
  var told = null, WHY = { de: ["So steht es auf heylivo.com.", "Das steht hier: {q}.", "Das ist eine allgemeine Empfehlung."], en: ["That's what it says on heylivo.com.", "You'll find it here: {q}.", "That's general advice."], el: ["Έτσι γράφει το heylivo.com.", "Το γράφει εδώ: {q}.", "Είναι μια γενική συμβουλή."], es: ["Así lo pone en heylivo.com.", "Lo pone aquí: {q}.", "Es un consejo general."], fr: ["C’est écrit sur heylivo.com.", "C’est écrit ici : {q}.", "C’est un conseil général."], it: ["È scritto su heylivo.com.", "È scritto qui: {q}.", "È un consiglio generale."], nl: ["Dat staat op heylivo.com.", "Dat staat hier: {q}.", "Dat is een algemene tip."], pl: ["To jest na heylivo.com.", "To jest tutaj: {q}.", "To ogólna wskazówka."], pt: ["É o que diz heylivo.com.", "Está escrito aqui: {q}.", "É um conselho geral."], tr: ["heylivo.com'da böyle yazıyor.", "Burada yazıyor: {q}.", "Bu genel bir tavsiye."] };
  var IF_SAY = 0.6, IF_HEALTH = 0.64;
  var IFQ = { de: "Wenn du „{q}“ meinst: {a}", en: "If you mean “{q}”: {a}", el: "Αν εννοείς «{q}»: {a}", es: "Si te refieres a «{q}»: {a}", fr: "Si vous voulez dire «\u00a0{q}\u00a0» : {a}", it: "Se intendi «{q}»: {a}", nl: "Als je ‘{q}’ bedoelt: {a}", pl: "Jeśli chodzi ci o „{q}”: {a}", pt: "Se quis dizer «{q}»: {a}", tr: "«{q}» demek istiyorsan: {a}" };
  var MEAN = { de: ["Da bin ich mir nicht sicher. Meinst du: „{q}“", "Sonst merke ich mir deine Frage und lerne dazu."], en: ["I'm not quite sure. Do you mean: “{q}”", "Otherwise I'll remember your question and keep learning."], el: ["Δεν είμαι σίγουρο. Μήπως εννοείς: «{q}»", "Αλλιώς κρατάω την ερώτησή σου και μαθαίνω."], es: ["No estoy seguro. ¿Te refieres a: «{q}»", "Si no, me guardo tu pregunta y sigo aprendiendo."], fr: ["Je ne suis pas sûr. Voulez-vous dire : « {q} »", "Sinon, je retiens votre question et je continue d’apprendre."], it: ["Non sono sicuro. Intendi: «{q}»", "Altrimenti mi segno la tua domanda e continuo a imparare."], nl: ["Ik weet het niet zeker. Bedoel je: ‘{q}’", "Anders onthoud ik je vraag en leer ik verder."], pl: ["Nie jestem pewien. Czy chodzi ci o: „{q}”", "W przeciwnym razie zapamiętam twoje pytanie i będę się uczyć."], pt: ["Não tenho a certeza. Quis dizer: «{q}»", "Se não, guardo a sua pergunta e continuo a aprender."], tr: ["Emin değilim. Şunu mu demek istedin: «{q}»", "Değilse sorunu not ediyorum ve öğrenmeye devam ediyorum."] };
  // Hat der Nutzer diese Antwort zu dieser Frage abgelehnt (lernen.js)?
  // Worum geht es im Eintrag? Das Wort, das in den meisten seiner Formulierungen steht ("Reis", nicht "kochen")
  function topic(e) {
    var l = lang(), d = data[l], n = Object.create(null), f = e.r.f.map(function (x) { return words(x, l).map(function (w) { return stem(w, l); }); }), best = "";
    f.forEach(function (x) { x.forEach(function (w) { n[w] = (n[w] || 0) + 1; }); });
    f[0].forEach(function (w) { if (d.index[w] && (!best || n[w] > n[best] || (n[w] === n[best] && weight(d, w) > weight(d, best)))) best = w; });
    return best;
  }
  function byNr(i) { var d = data[lang()]; return d && d.list.filter(function (y) { return y.r.i === i; })[0]; }
  // "Warum hat man Schluckauf?" ist nicht "Was hilft gegen Schluckauf?" (30.12.2026): Wer nach dem Grund fragt, bekommt nur einen Eintrag,
  // der danach fragt oder einen Grund nennt. Wörtlich im Katalog gilt immer; in der Rückfrage (guess) auch.
  var ASKWHY = /^(?:(?:und|aber|and|but|και|y|et|e|en|a|ve) )?(?:warum|wieso|weshalb|why|how come|γιατι|por que|pourquoi|perche|waarom|dlaczego|czemu|porque|neden|nicin|niye)(?= )/,
    CAUSE = /(?:^|[^\p{L}])(?:weil|darum|deshalb|deswegen|daher|dadurch|damit|wegen|denn|liegt|lieg[et]n|kommt von|sorgt|sorgen|because|so that|that's why|that is why|due to|caused?|causes|so it|so they|so the|comes from|makes|γιατί|επειδή|γι' αυτό|γι’ αυτό|έτσι|ώστε|λόγω|φταίει|οφείλεται|porque|por eso|así|debido|para que|causa|se debe|parce|car|donc|c'est pourquoi|ainsi|pour que|à cause|vient de|dû|due|perché|quindi|così|per questo|perciò|dipende|colpa|omdat|daardoor|daarom|want|zodat|door|komt|bo|ponieważ|dlatego|więc|dzięki|przez|aby|żeby|bierze|assim|por isso|deve-se|para|çünkü|bu yüzden|böylece|için|nedeni|yüzünden|sayesinde|olduğundan|diye)(?!\p{L})/iu;
  var guessing = false;
  // "Wie viel Vitamin D brauche ich?" nie mit Vitamin C beantworten (30.12.2026): der Buchstabe muss im Eintrag vorkommen
  function vita(t) {
    var o = [], R = /(?:vitamin\S*|witamin\S*|βιταμιν\S*) ([a-ekα-ε]\d{0,2})(?= |$)|(?:^| )([a-ek]\d{0,2}) vitamin/g, m;
    while ((m = R.exec(simple(t)))) o.push(m[1] || m[2]);
    return o;
  }
  function vitBad(q, r) {
    var a = vita(q), b;
    if (!a.length) return false;
    b = vita(r.f.join(" . ") + " . " + r.a);
    return b.length > 0 && !a.some(function (x) { return b.indexOf(x) >= 0; });
  }
  function whyBad(q, r) {
    var s = simple(q), d = data[lang()];
    if (guessing || !ASKWHY.test(s) || (d && d.exact[s] === r)) return false;
    return !r.f.some(function (f) { return ASKWHY.test(simple(f)); }) && !CAUSE.test(r.a);
  }
  function free(r) { return r && ((askedNow && (whyBad(askedNow, r) || vitBad(askedNow, r))) || (root.livoLern && livoLern.blocked("k", r.i)) || barred(r) || (askedNow && root.livoAlltag && livoAlltag.odd(askedNow, r.f, r.a)) || (askedNow && root.livoWoOther && livoWoOther(askedNow, r.f, r.a))) ? null : r; } // odd: "größer als" kommt im Eintrag nicht vor
  // Von vielen abgelehnt (automation/wissen/livo_wissen.mjs schreibt fragen/sperre.json): { de: [["frage", 39]] }
  var ban = null, askedNow = "";
  function barred(r) {
    var l = lang(), a = ban && ban[l], q = askedNow && words(askedNow, l).map(function (w) { return stem(w, l); });
    function same(t) { var w = words(t, l).map(function (x) { return stem(x, l); }); return w.length === q.length && w.every(function (x) { return q.indexOf(x) >= 0; }); }
    // Die eigenen Fragen des Eintrags bleiben immer frei: "Welche Schokolade darf ein Hund essen?" darf "Darf mein Hund Schokolade essen?" nicht mitsperren
    return !!a && !!q && a.some(function (b) { return b[1] === r.i && same(b[0]); }) && !r.f.some(same);
  }
  function give(r) {
    told = r;
    root.livoEntry = r.i ? { k: "k", i: r.i, l: lang(), q: r.f[0] } : null;
    root.livoSource = r.q ? { label: "Quelle: " + r.q, short: r.q, href: r.u || "" } : null;
    var p = r.e ? plan(r.e[1]) : null;
    if (p) { p.title = r.e[0]; p.label = typeof livoAddLabel === "function" ? livoAddLabel() : "+"; root.livoOffer = p; }
    return root.livoMenue ? root.livoMenue.answer(r.i, r.a) : r.a;
  }

  // P(Antwort | Frage) (wahl.js, 26.12.2026): Merkmale je Kandidat [{ e, x: [Zahlen] }] - Reihenfolge nie ändern, die Gewichte hängen daran
  function traits(text, hits) {
    var l = lang(), d = data[l], s = simple(text), T = d && typesOf(text, l), out = {}, list = [];
    if (!d) return list;
    if (!d.nr) { d.nr = {}; d.list.forEach(function (y) { d.nr[y.r.i] = y; }); }
    var r = rank(text, l, d), q = queryWords(text, l, d), sum = 0, low = hits && hits.length ? hits[hits.length - 1][1] : 0;
    q.forEach(function (x) { sum += weight(d, x); });
    function add(i) { if (d.nr[i] && d.nr[i].r.g !== "heylivo" && !out[i]) { out[i] = { y: d.nr[i], w: 0, m: low }; list.push(out[i]); } return out[i]; }
    r.slice(0, 4).forEach(function (x) { add(x.e.i); });
    (hits || []).forEach(function (h) { var o = add(h[0]); if (o) o.m = h[1]; });
    r.forEach(function (x) { if (out[x.e.i]) out[x.e.i].w = Math.max(0, x.s); });
    return list.map(function (o) {
      var e = o.y, w2 = 0, m2 = 0, cov = 0, K = Object.keys(e.types), fit = !T || !K.length ? 0 : K.some(function (k) { return T[k]; }) ? 1 : -1;
      list.forEach(function (z) { if (z !== o) { w2 = Math.max(w2, z.w); m2 = Math.max(m2, z.m); } });
      q.forEach(function (x) { if (e.all[x] === 1) cov += weight(d, x); });
      cov = sum ? cov / sum : 0;
      return { e: e.r, x: [1, o.w, o.m, Math.max(0, o.w - w2), Math.max(0, o.m - m2), o.w * o.m, cov, cov > 0.99 ? 1 : 0, fit > 0 ? 1 : 0, fit < 0 ? 1 : 0, covers(text, e.r) ? 1 : 0, q.length > 1 ? 1 : 0, Math.max(0, o.m - 0.7), Math.max(0, o.w - 0.7), unitOk(text, e.r) && pairOk(text, e.r) ? 0 : 1] };
    });
  }
  // Die wahrscheinlichste Antwort { e, p } oder null. Persönliche Fragen ("Wann läuft mein Ausweis ab?") nie.
  // Zusätzlich müssen Wörter (P_WORD) und Bedeutung (P_MEAN) passen, sonst kommen alberne Vorschläge ("Splitter entfernen" - "Stricken").
  // Gemessen an 750 Fragen gegen den Katalog davor (grenz.mjs): 17 neue Treffer, 1 daneben. Bei Gesundheit gilt 0,85.
  var P_SAY = 0.7, P_HEALTH = 0.85, P_ASK = 0.3, P_WORD = 0.3, P_MEAN = 0.6;
  function likely(text) {
    var l = lang(), s = simple(text), m = root.livoMl && livoMl.get(text), T, c, near = {}, low, p, b = 0;
    if (!root.livoWahl || !data[l] || !m || !m.near || !m.near.length || s.split(" ").length < 3 || L[l].own.test(s) || L[l].never.test(s)) return null;
    T = typesOf(text, l);
    if (L[l].mine.test(s) && T && (T.when || T.long)) return null;
    m.near.forEach(function (n) { near[n[0]] = n; });
    low = m.near[m.near.length - 1];
    c = traits(text, m.hits).map(function (o) { var n = near[o.e.i] || [0, low[1], low[2], 0]; return { e: o.e, bad: o.x[14], x: o.x.concat(Math.max(0, n[1]), n[2], n[3]) }; });
    if (!c.length) return null;
    function best(j, not) { return c.reduce(function (a, o) { return o === not ? a : Math.max(a, o.x[j]); }, 0); }
    var word = best(1), mean = best(15);
    c.forEach(function (o) { o.y = o.x.concat(o.x[15] - best(15, o), o.x[17] - best(17, o), o.x[1] >= word ? 1 : 0, o.x[15] >= mean ? 1 : 0, o.x[1] >= word && o.x[15] >= mean ? 1 : 0); });
    p = livoWahl(c.map(function (o) { return o.y; }));
    var raw = p.slice();
    if (root.livoKontext) { // Bayes: mal Vorwissen (Thema des Gesprächs, oft gefragte Themen), dann wieder auf 1 bringen - "keine passt" bleibt gleich stark
      var none = 1 - p.reduce(function (a, x) { return a + x; }, 0), sum = 0;
      p = p.map(function (x, i) { return x * livoKontext.prior(c[i].e.g); });
      sum = p.reduce(function (a, x) { return a + x; }, none);
      p = p.map(function (x) { return x / sum; });
    }
    p.forEach(function (x, i) { if (x > p[b]) b = i; });
    // Preise und Fragen mit einem wichtigen Wort, das im Eintrag fehlt ("Taschengeld … Student"): höchstens nachfragen
    var known = 0, all = 0; queryWords(text, l, data[l]).forEach(function (x) { var g = data[l].index[x] ? weight(data[l], x) : weight(data[l], ""); all += g; if (data[l].nr[c[b].e.i].all[x] === 1) known += g; });
    known = all ? known / all : 0;
    if (c[b].bad || c[b].x[1] < P_WORD || c[b].x[15] < P_MEAN) return null;
    return free(c[b].e) ? { e: c[b].e, p: p[b], say: !(T && T.cost) && covers(text, c[b].e) && known >= (raw[b] < P_SAY ? 0.9 : 0.6) && /* nur dank Vorwissen sicher genug: dann müssen alle wichtigen Wörter passen */ p[b] >= (c[b].e.g === "gesundheit" ? P_HEALTH : P_SAY), ask: raw[b] >= P_ASK } : null;
  }
  // Bewertung mehrerer Kandidaten (urteil): S Bedeutung, K Wörter, R wichtigstes Wort vorhanden, L Anteil an den Nächsten, F Fragetyp, V Widerspruch
  function merk(text) {
    var l = lang(), d = data[l], m = root.livoMl && livoMl.get(text), T, q, sum = 0, top = 0;
    if (!d || !m || !m.near || !m.near.length) return [];
    if (!d.nr) { d.nr = {}; d.list.forEach(function (y) { d.nr[y.r.i] = y; }); }
    T = typesOf(text, l); q = queryWords(text, l, d);
    q.forEach(function (x) { var g = weight(d, d.index[x] ? x : ""); sum += g; top = Math.max(top, g); });
    return m.near.slice(0, 5).filter(function (n) { return d.nr[n[0]]; }).map(function (n) {
      var e = d.nr[n[0]], k = 0, r = 1, K = Object.keys(e.types), miss = [];
      q.forEach(function (x) { var g = weight(d, d.index[x] ? x : ""); if (e.all[x]) k += g * (e.all[x] === 1 ? 1 : 0.7); else { miss.push(x); if (g >= top * 0.98) r = 0; } });
      return { i: n[0], e: e.r, S: n[1], S2: n[2], L: n[3], K: sum ? k / sum : 0, R: r, F: !T || !K.length ? 0 : K.some(function (x) { return T[x]; }) ? 1 : -1, V: unitOk(text, e.r) && pairOk(text, e.r) ? 0 : 1, C: covers(text, e.r) ? 1 : 0, miss: miss };
    });
  }
  // Urteil über den besten Kandidaten (30.12.2026): Q = Summe der Teilwerte, ein Widerspruch schließt ganz aus (kein Punktabzug).
  // Gewichte und Schwellen an frei formulierten Fragen gemessen (frag-livo-werkzeug/wuerfel). strict = gegen eine andere fertige Antwort.
  var Q_SAY = 0.62, Q_HEALTH = 0.66, Q_AGAINST = 0.64;
  function urteil(text, strict) {
    var l = lang(), s = simple(text), x = L[l] && s.split(" ").length > 2 && merk(text)[0], T, q;
    if (!x || x.e.g === "heylivo" || L[l].never.test(s)) return null;
    T = typesOf(text, l) || {};
    if ((T.when || T.long) && (strict || L[l].mine.test(s) || L[l].own.test(s))) return null; // eigene Fristen gehen vor
    if (L[l].own.test(s) && strict) return null;
    if (x.V || x.F < 0 || !x.C || (T.cost && x.F < 1)) return null; // anderes Ding, andere Frageart
    if (!x.R && x.K < 0.63 && !(x.S >= 0.8 && x.L >= 0.8)) return null; // das wichtigste Wort fehlt: "Pferd" ist nicht "Hund"
    q = 0.45 * x.S + 0.25 * x.K + 0.3 * x.L;
    return q >= (strict ? Q_AGAINST : x.e.g === "gesundheit" ? Q_HEALTH : Q_SAY) && free(x.e) ? { e: x.e, q: q } : null;
  }
  root.livoKatalog = {
    merk: merk,
    urteil: function (text, strict) { var u = urteil(text, strict); return u ? give(u.e) : null; },
    near: near,
    known: function (w) { var l = lang(), d = data[l]; return !!(d && vocabOf(l, d)[w]); }, // richtig geschrieben: "Passwort" ist kein Tippfehler von "Passport"
    load: load,
    now: function (q) { askedNow = q; }, // die Frage, um die es gerade geht (greeting.js)
    pending: function () { var l = lang(); return !!job[l] && !data[l]; }, // lädt gerade noch (app.js wartet dann kurz)
    // Fragen zu heylivo selbst - vor Bedienung, Kündigung und Fristen
    app: function (text) { var r = find(text, { min: SURE, group: "heylivo" }); return free(r) ? give(r) : null; },
    // Alltagsfragen vor der Fristensuche. Persönliche Fragen ("Wann ist mein Zahnarzttermin?") nur, wenn nach "wie oft",
    // "wie viel" oder "darf" gefragt ist ("Wie oft muss ich meine Heizung entlüften?")
    // Wörtlich eine Frage aus dem Katalog (ab 4 Wörtern): vor Bedienung, Kündigung und eigenen Fristen. Nur "Wann kann ich
    // meinen Handyvertrag kündigen?" fragt nach dem eigenen Vertrag.
    exact: function (text) {
      var l = lang(), d = data[l], s = simple(text), x = d && free(d.exact[s]), T = x && typesOf(text, l), y = d && root.livoLern ? livoLern.learned(text) : 0;
      if (y) { y = d.list.filter(function (z) { return z.r.i === y; })[0]; if (y) return give(y.r); } // "Meinst du …?" hat der Nutzer schon bestätigt
      if (!x || x.g === "heylivo" || L[l].never.test(s) || (L[l].own.test(s) && !L[l].fact.test(s))) return null;
      if (s.split(" ").length < (L[l].back.test(s) ? 3 : 4)) return null; // Stichwörter suchen zuerst in den eigenen Fristen
      return T && (T.when || T.long) && !(L[l].plain && L[l].plain.test(s)) && L[l].mine.test(s.replace("habe ich", "")) ? null : give(x);
    },
    // Stichwort oder Frage, die wörtlich dasteht ("fisch einfrieren", "auto verkaufen"); ob eher eine eigene Frist gemeint ist, prüft greeting.js
    stich: function (text) {
      var l = lang(), d = data[l], s = simple(text), x = d && free(d.exact[s]);
      return !x || x.g === "heylivo" || s.length < 3 || L[l].never.test(s) ? null : { mine: L[l].mine.test(s), back: L[l].back.test(s), give: function () { return give(x); } };
    },
    entry: function (i) { var d = data[lang()], x = d && d.list.filter(function (z) { return z.r.i === i; })[0]; return x ? x.r : null; },
    nr: function (i) { var d = data[lang()], x = d && d.list.filter(function (z) { return z.r.i === i; })[0]; return x ? give(x.r) : null; }, // Eintrag nach Nummer (absicht.js)
    sure: function (text) { if (SUNTIME.test(simple(text) + " ") && !this.said(text)) return null;
      var l = lang(), T = L[l] && typesOf(text, l);
      var how = L[l] && L[l].howto.test(simple(text));
      if (L[l] && L[l].mine.test(simple(text)) && !how && !(T && (T.often || T.much || T.may))) return null;
      var r = find(text, { min: how && !(T && (T.often || T.much || T.may)) && L[l].mine.test(simple(text)) ? 0.85 : SURE });
      return free(r) && unitOk(text, r) && pairOk(text, r) ? give(r) : null;
    },
    // "Wann …?" (greeting.js): fit = wie gut die eigenen Fristen passen (0 … 1). Wörtlich im Katalog: Antwort, wenn keine
    // eigene Frist mindestens zur Hälfte passt; nur ähnlich: wenn gar keine passt und der Treffer sicher ist
    wann: function (text, fit) {
      var l = lang(), d = data[l], s = simple(text), x = d && d.exact[s];
      if (!d || fit >= 0.5 || L[l].never.test(s)) return null;
      if (x) return s.split(" ").length > 2 && free(x) ? give(x) : null;
      if (fit || L[l].mine.test(s) || !typesOf(text, l)) return null;
      var r = rank(text, l, d), a = r[0], b = r[1];
      return a && free(a.e) && covers(text, a.e) && a.n > 1 && a.s >= SURE && !(b && a.s - b.s < GAP) ? give(a.e) : null;
    },
    // Stichwort -> Hauptfrage des Eintrags, wenn sie auf das Muster passt (greeting.js: "Rezept Apfelstrudel" -> "Wie mache ich Apfelstrudel?")
    haupt: function (w, re) { var d = data[lang()], x = d && free(d.exact[simple(w)]); return x && re.test(simple(x.f[0])) ? x.f[0] : ""; },
    // Allgemeine Fragen, die sonst beim Wetter oder bei den Sonnenzeiten landen: "Warum regnet es?" (4277), "Wo geht die Sonne auf?" (5454), "Wie funktioniert das Internet?" (5477, nicht der eigene Vertrag)
    immer: function (text) { var d = data[lang()], x = d && free(d.exact[simple(text)]); return x && /^(?:1365|1367|3844|4277|5454|5477|548[4-8])$/.test(x.i) ? give(x) : null; },
    hauptNr: function (text) { var d = data[lang()], s = simple(text), x = d && d.exact[s]; x = x && x.f ? x : x && x.r; return x && x.f && simple(x.f[0]) === s ? x.i : 0; }, // Nummer, wenn das die Hauptfrage eines Eintrags ist
    said: function (text) { var d = data[lang()]; return !!(d && d.exact[simple(text)]); }, // steht genau so im Katalog
    // für vor.js: beginnt der Text wie eine Frage, Anteil der Allerweltswörter einer Sprache, Tippfehler berichtigt
    asks: function (text, l) { l = l || lang(); return !!L[l] && L[l].asks.test(simple(text) + " "); },
    stopShare: function (l, text) { var w = simple(text).split(" "), st = L[l] ? stopOf(l) : {}, n = 0; w.forEach(function (x) { if (st[x]) n++; }); return w.length ? n / w.length : 0; },
    fixed: function (text) { return spell(text); },
    // für klang.js
    rows: function () { var d = data[lang()]; return d ? d.list.map(function (y) { return y.r; }) : null; }, far: far,
    // für rueckfrage.js
    isNext: function (t) { return !!L[lang()] && !isBe(t) && L[lang()].next.test(simple(t)); },
    plain: function (t) { return simple(t); },
    content: function (t) { return words(t, lang()); },
    repeat: function (i) { var e = byNr(i); return e ? give(e.r) : ""; },
    follow: function (i, t, stay) { // stay: Das Thema muss bleiben ("Ist das gefährlich?" nach Schokolade nie mit Trauben beantworten)
      var e = byNr(i), a = told, last = root.livoLast, r;
      if (!e) return "";
      told = e.r; root.livoLast = { kind: "katalog", at: Date.now() };
      try { r = free(next(t)); } finally { told = a; root.livoLast = last; }
      return r && r !== e.r && (!stay || byNr(r.i).all[topic(e)] === 1) ? give(r) : "";
    },
    // Anschlussfrage nur unter den Einträgen zum selben Thema suchen (thema.js, 30.12.2026): "Wie lange dauert das?" nach "Wie koche ich Reis?".
    // about = Wörter des Themas, text = die neue Frage, drop = Wörter, die nichts über das Neue sagen, strict = kein Fürwort in der Frage:
    // dann muss eine Formulierung genau aus Thema und neuer Frage bestehen. Antwort oder ""
    ueber: function (about, text, drop, strict, i) {
      var was = askedNow; askedNow = text + " " + about; // die Prüfungen sehen die ganze Frage, nicht nur "Warum gebaut?"
      try { return this.ueber0(about, text, drop, strict, i); } finally { askedNow = was; }
    },
    ueber0: function (about, text, drop, strict, i) {
      var l = lang(), d = data[l], T, kinds, tw, q, big = 0, seen = Object.create(null), best = null, top = 0, st = {}, s0;
      if (!d) return "";
      T = typesOf(text, l); kinds = T && Object.keys(T);
      tw = words(about, l).map(function (w) { return stem(w, l); }).filter(function (x, n, a) { return a.indexOf(x) === n && d.index[x]; });
      tw.forEach(function (x) { big = Math.max(big, weight(d, x)); });
      tw = tw.filter(function (x) { return weight(d, x) >= 0.5 * big; });
      if (!tw.length || big < 0.4 * weight(d, "")) return "";
      q = words(simple(text).split(" ").filter(function (w) { return !drop.test(w); }).join(" "), l).map(function (w) { return stem(w, l); }).filter(function (x) { return tw.indexOf(x) < 0; });
      if (!q.length && (!kinds || (strict && simple(text).split(" ").length > 4))) return ""; // "Wie viele Tage hat ein Jahr?" ist keine Folgefrage
      if (q.length > 3) return "";
      tw.forEach(function (x) { d.index[x].forEach(function (n) { seen[n] = 1; }); });
      var SZ = L[l].type.size; function size(x) { var m = SZ && SZ.exec(x); return m ? m[0].trim().split(" ").pop().slice(0, 4) : ""; } s0 = size(simple(text)); // "Wie alt" ist nicht "Wie groß"
      var raw = simple(text).split(" ").filter(function (x) { return x.length > 4; });
      Object.keys(seen).forEach(function (n) {
        var y = d.list[n]; if (y.r.g === "heylivo" || !free(y.r)) return;
        y.forms.forEach(function (f, at) {
          var has = f.filter(function (x) { return tw.indexOf(x) >= 0; }), rest = f.filter(function (x) { return tw.indexOf(x) < 0 && q.indexOf(x) < 0; }), a = 0, b = 0, s;
          if (!has.length || q.some(function (x) { return f.indexOf(x) < 0; }) || (kinds && !(f.t ? kinds.every(function (k) { return f.t[k]; }) : q.length))) return;
          if (s0 && f.t && f.t.size && size(simple(y.r.f[at])) !== s0) return;
          if (strict && rest.length) return;
          has.concat(q).forEach(function (x) { a += weight(d, x); }); rest.forEach(function (x) { b += weight(d, x); });
          s = a / (a + b) + 0.08 * has.length + (at ? 0 : 0.03) - (has.some(function (x) { return weight(d, x) === big; }) ? 0 : 0.3) - (y.r.i === i && !q.length ? (kinds ? 0.15 : 0.3) : 0);
          if (raw.length && (s += 0.06 * raw.filter(function (x) { return (" " + simple(y.r.f[at]) + " ").indexOf(" " + x + " ") >= 0; }).length)) { } // "dauert" zählt sonst nicht
          if (a / (a + b) >= (strict ? 0.7 : 0.62) && s > top) { top = s; best = y.r; }
        });
      });
      return best ? give(best) : "";
    },
    gib: function (i) { var y = byNr(i); return y ? give(y.r) : ""; }, // diese Antwort, z. B. noch einmal
    // Kommt ein Wort des Themas in diesem Eintrag vor?
    touches: function (i, about) { var l = lang(), y = byNr(i), a; if (!y) return true; a = " " + simple(y.r.f.join(" ") + " " + y.r.a) + " "; return words(about, l).some(function (w) { var x = stem(w, l); return y.all[x] === 1 || (x.length > 3 && a.indexOf(" " + x) >= 0); }); },
    // Steht das Neue schon in der letzten Antwort ("Wann wird gewählt?" - "… gewählt wird im Frühjahr")? Alle neuen Wörter müssen darin vorkommen
    drin: function (i, text, drop, about) {
      var l = lang(), y = byNr(i), a, q;
      if (!y || y.r.g === "heylivo") return "";
      if (ASKWHY.test(simple(text)) && !CAUSE.test(y.r.a)) return ""; // "Warum wurde sie gebaut?" nie mit einem Datum
      a = " " + simple(y.r.a) + " ";
      q = words(simple(text).split(" ").filter(function (w) { return !drop.test(w); }).join(" "), l).map(function (w) { var x = stem(w, l); return x.length < 3 ? w : x; });
      q = q.filter(function (x) { return !(about && words(about, l).some(function (w) { return stem(w, l) === x; })); });
      if (!q.length) { var lg = simple(text).split(" ").filter(function (w) { return w.length > 5 && !/^(welche|warum|wieso|when|where|donde|cuando|quando|quand|combien|wanneer|waarom|dlaczego|gdzie|nerede|kiedy)/.test(w); }); if (lg.length && lg.every(function (w) { return a.indexOf(" " + w) >= 0; })) return give(y.r); }
      if (!q.length) return typesOf(text, l) && typesOf(text, l).when && /\d{4}/.test(a) ? give(y.r) : ""; // "Wann war das?"
      return q.every(function (x) { return a.indexOf(" " + x) >= 0 || (l === "de" && x.length > 3 && a.indexOf(x + " ") >= 0); }) ? give(y.r) : "";
    },
    // Gemeinsames Thema? Ein Inhaltswort der ersten Frage kommt im anderen Eintrag vor
    akin: function (i, j) { var l = lang(), a = byNr(i), b = byNr(j); return !!a && !!b && words(a.r.f[0], l).some(function (w) { return b.all[stem(w, l)] === 1; }); },
    // Nächste Antwort zum selben Thema: ihre Hauptfrage enthält das wichtigste Wort der letzten Frage
    related: function (i, said) {
      var l = lang(), d = data[l], e = byNr(i);
      if (!e) return null;
      var st = words(e.r.f[0], l).map(function (w) { return stem(w, l); }).filter(function (x) { return d.index[x]; }), x = topic(e), best = null, top = 0;
      if (x) {
        d.list.forEach(function (y) {
          if (y.r === e.r || y.r.g !== e.r.g || y.r.g === "heylivo" || said.indexOf(y.r.i) >= 0 || !free(y.r)) return;
          var w = words(y.r.f[0], l).map(function (z) { return stem(z, l); });
          if (w.indexOf(x) < 0) return;
          var s = 1 + st.filter(function (z) { return w.indexOf(z) >= 0; }).length - 0.1 * w.length;
          if (s > top) { top = s; best = y.r; }
        });
      }
      if (!best) return null;
      return { i: best.i, q: best.f[0], a: give(best) };
    },
    count: function (t) { return words(t, lang()).length; }, // Inhaltswörter
    isStop: function (w) { return !!(L[lang()] && stopOf(lang())[w]); },
    close: function (text) { var r = close(text); return free(r) && pairOk(text, r) ? give(r) : null; }, // gleiche Inhaltswörter in anderer Form oder Reihenfolge
    // Fragt der Satz nach eigenen Dingen ("mein", "habe ich", "Wann ist …")?
    personal: function (text) { var l = lang(), s = simple(text); return !L[l] || L[l].mine.test(s) || L[l].own.test(s); },
    has: function (text) { var d = data[lang()], s = simple(text), x = d && d.exact[s]; return !!x && x.g !== "heylivo" && s.split(" ").length > 2; },
    // Ganz am Ende, wenn sonst niemand antwortet: etwas großzügiger
    late: function (text) { var r = find(text, { min: LATE }); return free(r) && unitOk(text, r) && pairOk(text, r) ? give(r) : null; },
    // Antworten die Regeln schon sicher? Dann wartet app.js nicht auf die Bedeutungssuche
    fast: function (text) {
      if (root.livoVor && livoVor.parts(text)) return false; // zwei Fragen: beide vorab rechnen
      var a = told, b = root.livoSource, c = root.livoOffer, K = root.livoKatalog, r = false;
      try { r = !!(K.exact(text) || K.app(text) || K.sure(text)); } catch (e) {}
      told = a; root.livoSource = b; root.livoOffer = c;
      return r;
    },
    // Zwei zufällige Fragen einer Gruppe (themen.js)
    some: function (g) {
      var d = data[lang()], a = d ? d.list.filter(function (y) { return y.r.g === g && y.r.f[0].length < 60; }) : [], n = Math.floor(Math.random() * a.length), m = a.length;
      return m > 1 ? [a[n].r.f[0], a[(n + 1 + Math.floor(Math.random() * (m - 1))) % m].r.f[0]] : [];
    },
    // Anfang einer Frage ("was hilft gegen Schimmel" -> "… in der Wohnung"): die kürzeste passende Frage, für die Fragemuster in vor.js
    begins: function (text) {
      var d = data[lang()], n = simple(text) + " ", best = "";
      if (!d || n.split(" ").length < 5) return "";
      Object.keys(d.exact).forEach(function (k) { if (k.lastIndexOf(n, 0) === 0 && (!best || k.length < best.length) && free(d.exact[k])) best = k; });
      return best;
    },
    // wörtlich eine Frage über heylivo selbst: gleich antworten, vor Ortssuche, "Hey Livo" und den eigenen Fristen
    own: function (text) { var l = lang(), n = simple(text), r = data[l] && data[l].exact[n]; return r && r.g === "heylivo" && free(r) ? give(r) : null; },
    home: function (text) { var r = home(text); return r ? give(r) : null; },
    // Die Bedeutungssuche (ml.js, app.js hat die Frage vorab gerechnet)
    ml: function (text) { var r = byMl(text), w; if (r && free(r.e) && r.sure && pairOk(text, r.e) && covers(text, r.e)) return give(r.e); w = likely(text); return w && w.say ? give(w.e) : null; }, // zuerst die Regeln, dann P(Antwort | Frage)
    likely: likely,
    early: function (text) { var r = byMl(text); return r && free(r.e) && r.sure && pairOk(text, r.e) && covers(text, r.e) && r.s >= ML_EARLY && simple(text).split(" ").length > 3 ? give(r.e) : null; }, // vor den eigenen Fristen: strenger
    near1: function (text) { var w = likely(text); return !!(byMl(text) || dbMl(text) || (w && w.ask)); }, // gibt es etwas Ähnliches? (greeting.js: statt "keine Frist gefunden")
    // "Und bei Katzen?" nach einer Antwort aus dem Katalog
    next: function (text) { if (isBe(text)) return null; var r = next(text); return free(r) ? give(r) : root.livoKatalog.older(text) || null; },
    // ... oder zu einem Thema davor (kontext.js): "Und meine Katze?" nach Kartoffeln, davor Hund und Schokolade. Nur mit einem neuen Hauptwort
    older: function (text) {
      var l = lang(), s = simple(text), m = L[l] && L[l].next.exec(s), r = "";
      if (!root.livoKontext || !data[l] || !m || !m[0] || !words(s.slice(m[0].length), l).length) return "";
      livoKontext.older(l).some(function (i) { return (r = root.livoKatalog.follow(i, text)); });
      return r;
    },
    // Nichts gefunden, aber etwas Ähnliches: { t: "… Meinst du: …?", q: Frage für "Ja" }
    guess: function (text, noted) { guessing = true; try { return root.livoKatalog.guess1(text, noted); } finally { guessing = false; } },
    guess1: function (text, noted) {
      var m = byMl(text), w = dbMl(text), M = MEAN[lang()];
      if (m && !free(m.e)) m = null;
      var by = guess(text), best = m || by ? null : likely(text); // erst die Regeln, dann die wahrscheinlichste Frage
      var g = w && (!m || w.s > m.s) ? w.q : m ? m.e.f[0] : by || (best && best.ask ? best.e.f[0] : ""), no = g && data[lang()] && data[lang()].exact[simple(g)];
      if (no && !free(no)) g = "";
      // Liegt es nahe genug, kommt die Antwort gleich mit (Nutzer, 30.12.2026: "zu viele Hürden"): "Wenn du … meinst: …"
      var e = g && data[lang()] && data[lang()].exact[simple(g)], k = e && IFQ[lang()] ? merk(text).filter(function (x) { return x.e === e; })[0] : null, T = typesOf(text, lang());
      if (k && !k.V && !(T && T.cost) && k.F >= 0 && k.S >= (e.g === "gesundheit" ? IF_HEALTH : IF_SAY) && e.g !== "heylivo") return { t: IFQ[lang()].replace("{q}", g).replace("{a}", e.a), q: g, a: 1 };
      return g && M ? { t: M[0].replace("{q}", g) + (noted ? " " + M[1] : ""), q: g } : null;
    },
    // "Warum?" / "Woher weißt du das?" (talk.js): die Quelle der letzten Antwort
    why: function () { return told ? (told.g === "heylivo" ? WHY[lang()][0] : WHY[lang()][told.q ? 1 : 2].replace("{q}", told.q)) : ""; },
    // für automation/fragen/bauen.mjs
    _: { stem: stem, simple: simple, stop: stopOf, index: function (l) { return data[l] && data[l].index; }, put: function (l, rows) { data[l] = build(l, rows); }, rank: function (t, l, g) { return rank(t, l, data[l], g); }, find: function (t, o) { return find(t, o); }, guess: guess, meant: meant, next: next, tell: function (r) { told = r; }, groups: GROUPS, SURE: SURE, LATE: LATE }
  };
})(typeof window !== "undefined" ? window : globalThis);
