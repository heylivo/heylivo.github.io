// heylivo: einfaches Wissen aus Tabellen für "Frag Livo" (seit 30.12.2026, Deutsch, Englisch, Griechisch) - auf dem Gerät:
//   Tiere: "Wie viele Beine hat eine Biene?", "Können Schweine schwimmen?", "Legen Fledermäuse Eier?", "Ist ein Wal ein Säugetier?"
//   Farben: "Welche Farbe hat eine Banane?"   Anzahl: "Wie viele Räder hat ein Auto?"
//   Kalender: "Ist heute Sonntag?", "Welches Jahr haben wir?", "Wann ist Vollmond?", "Wann beginnt der Sommer?", "Wann ist der längste Tag?"
// Es muss immer der ganze Satz passen, sonst null. Test: automation/fragen/dinge.test.mjs
(function (root) {
  // Einzahl/Mehrzahl de | en | el (Mehrzahl mit Artikel) | Beine | Eier (1 ja, 0 nein, 2 meist) | fliegen | schwimmen | Klasse; ? = keine Antwort
  var ANIMALS = `Hund/Hunde|dog/dogs|σκύλος/οι σκύλοι|4|0|0|1|m
Katze/Katzen|cat/cats|γάτα/οι γάτες|4|0|0|1|m
Pferd/Pferde|horse/horses|άλογο/τα άλογα|4|0|0|1|m
Kuh/Kühe|cow/cows|αγελάδα/οι αγελάδες|4|0|0|1|m
Schwein/Schweine|pig/pigs|γουρούνι/τα γουρούνια|4|0|0|1|m
Schaf/Schafe|sheep/sheep|πρόβατο/τα πρόβατα|4|0|0|1|m
Ziege/Ziegen|goat/goats|κατσίκα/οι κατσίκες|4|0|0|1|m
Esel/Esel|donkey/donkeys|γάιδαρος/οι γάιδαροι|4|0|0|1|m
Hase/Hasen|hare/hares|λαγός/οι λαγοί|4|0|0|1|m
Kaninchen/Kaninchen|rabbit/rabbits|κουνέλι/τα κουνέλια|4|0|0|1|m
Hamster/Hamster|hamster/hamsters|χάμστερ/τα χάμστερ|4|0|0|?|m
Maus/Mäuse|mouse/mice|ποντίκι/τα ποντίκια|4|0|0|1|m
Ratte/Ratten|rat/rats|αρουραίος/οι αρουραίοι|4|0|0|1|m
Igel/Igel|hedgehog/hedgehogs|σκαντζόχοιρος/οι σκαντζόχοιροι|4|0|0|1|m
Fuchs/Füchse|fox/foxes|αλεπού/οι αλεπούδες|4|0|0|1|m
Wolf/Wölfe|wolf/wolves|λύκος/οι λύκοι|4|0|0|1|m
Bär/Bären|bear/bears|αρκούδα/οι αρκούδες|4|0|0|1|m
Löwe/Löwen|lion/lions|λιοντάρι/τα λιοντάρια|4|0|0|1|m
Tiger/Tiger|tiger/tigers|τίγρη/οι τίγρεις|4|0|0|1|m
Elefant/Elefanten|elephant/elephants|ελέφαντας/οι ελέφαντες|4|0|0|1|m
Giraffe/Giraffen|giraffe/giraffes|καμηλοπάρδαλη/οι καμηλοπαρδάλεις|4|0|0|?|m
Zebra/Zebras|zebra/zebras|ζέβρα/οι ζέβρες|4|0|0|1|m
Nilpferd/Nilpferde|hippo/hippos|ιπποπόταμος/οι ιπποπόταμοι|4|0|0|?|m
Kamel/Kamele|camel/camels|καμήλα/οι καμήλες|4|0|0|1|m
Eichhörnchen/Eichhörnchen|squirrel/squirrels|σκίουρος/οι σκίουροι|4|0|0|1|m
Reh/Rehe|deer/deer|ελάφι/τα ελάφια|4|0|0|1|m
Fledermaus/Fledermäuse|bat/bats|νυχτερίδα/οι νυχτερίδες|2|0|1|?|m
Känguru/Kängurus|kangaroo/kangaroos|καγκουρό/τα καγκουρό|4|0|0|1|m
Schnabeltier/Schnabeltiere|platypus/platypuses|πλατύπους/οι πλατύποδες|4|1|0|1|m
Wal/Wale|whale/whales|φάλαινα/οι φάλαινες|0|0|0|1|m
Delfin/Delfine|dolphin/dolphins|δελφίνι/τα δελφίνια|0|0|0|1|m
Robbe/Robben|seal/seals|φώκια/οι φώκιες|?|0|0|1|m
Eisbär/Eisbären|polar bear/polar bears|πολική αρκούδα/οι πολικές αρκούδες|4|0|0|1|m
Panda/Pandas|panda/pandas|πάντα/τα πάντα|4|0|0|1|m
Nashorn/Nashörner|rhino/rhinos|ρινόκερος/οι ρινόκεροι|4|0|0|?|m
Leopard/Leoparden|leopard/leopards|λεοπάρδαλη/οι λεοπαρδάλεις|4|0|0|1|m
Gepard/Geparde|cheetah/cheetahs|τσίτα/οι τσίτες|4|0|0|1|m
Gorilla/Gorillas|gorilla/gorillas|γορίλας/οι γορίλες|?|0|0|0|m
Schimpanse/Schimpansen|chimpanzee/chimpanzees|χιμπατζής/οι χιμπατζήδες|?|0|0|0|m
Affe/Affen|monkey/monkeys|μαϊμού/οι μαϊμούδες|?|0|0|?|m
Koala/Koalas|koala/koalas|κοάλα/τα κοάλα|4|0|0|1|m
Waschbär/Waschbären|raccoon/raccoons|ρακούν/τα ρακούν|4|0|0|1|m
Dachs/Dachse|badger/badgers|ασβός/οι ασβοί|4|0|0|1|m
Maulwurf/Maulwürfe|mole/moles|τυφλοπόντικας/οι τυφλοπόντικες|4|0|0|1|m
Wildschwein/Wildschweine|wild boar/wild boars|αγριογούρουνο/τα αγριογούρουνα|4|0|0|1|m
Hirsch/Hirsche|stag/stags|κόκκινο ελάφι/τα κόκκινα ελάφια|4|0|0|1|m
Elch/Elche|moose/moose|άλκη/οι άλκες|4|0|0|1|m
Rentier/Rentiere|reindeer/reindeer|τάρανδος/οι τάρανδοι|4|0|0|1|m
Otter/Otter|otter/otters|βίδρα/οι βίδρες|4|0|0|1|m
Biber/Biber|beaver/beavers|κάστορας/οι κάστορες|4|0|0|1|m
Luchs/Luchse|lynx/lynxes|λύγκας/οι λύγκες|4|0|0|1|m
Meerschweinchen/Meerschweinchen|guinea pig/guinea pigs|ινδικό χοιρίδιο/τα ινδικά χοιρίδια|4|0|0|?|m
Faultier/Faultiere|sloth/sloths|βραδύποδας/οι βραδύποδες|4|0|0|1|m
Lama/Lamas|llama/llamas|λάμα/τα λάμα|4|0|0|?|m
Flamingo/Flamingos|flamingo/flamingos|φλαμίνγκο/τα φλαμίνγκο|2|1|1|1|b
Pfau/Pfauen|peacock/peacocks|παγόνι/τα παγόνια|2|1|3|?|b
Rabe/Raben|raven/ravens|κόρακας/οι κόρακες|2|1|1|?|b
Krähe/Krähen|crow/crows|κουρούνα/οι κουρούνες|2|1|1|?|b
Spatz/Spatzen|sparrow/sparrows|σπουργίτι/τα σπουργίτια|2|1|1|?|b
Amsel/Amseln|blackbird/blackbirds|κοτσύφι/τα κοτσύφια|2|1|1|?|b
Specht/Spechte|woodpecker/woodpeckers|δρυοκολάπτης/οι δρυοκολάπτες|2|1|1|?|b
Schwalbe/Schwalben|swallow/swallows|χελιδόνι/τα χελιδόνια|2|1|1|?|b
Möwe/Möwen|seagull/seagulls|γλάρος/οι γλάροι|2|1|1|1|b
Kolibri/Kolibris|hummingbird/hummingbirds|κολιμπρί/τα κολιμπρί|2|1|1|?|b
Oktopus/Oktopusse|octopus/octopuses|χταπόδι/τα χταπόδια|?|1|0|1|o
Qualle/Quallen|jellyfish/jellyfish|μέδουσα/οι μέδουσες|0|?|0|1|o
Seepferdchen/Seepferdchen|seahorse/seahorses|ιππόκαμπος/οι ιππόκαμποι|0|1|0|1|f
Lachs/Lachse|salmon/salmon|σολομός/οι σολομοί|0|1|0|1|f
Seestern/Seesterne|starfish/starfish|αστερίας/οι αστερίες|?|1|0|0|o
Libelle/Libellen|dragonfly/dragonflies|λιβελούλα/οι λιβελούλες|6|1|1|?|i
Heuschrecke/Heuschrecken|grasshopper/grasshoppers|ακρίδα/οι ακρίδες|6|1|2|?|i
Chamäleon/Chamäleons|chameleon/chameleons|χαμαιλέοντας/οι χαμαιλέοντες|4|2|0|?|r
Vogel/Vögel|bird/birds|πουλί/τα πουλιά|2|1|2|?|b
Huhn/Hühner|chicken/chickens|κότα/οι κότες|2|1|3|?|b
Ente/Enten|duck/ducks|πάπια/οι πάπιες|2|1|1|1|b
Gans/Gänse|goose/geese|χήνα/οι χήνες|2|1|1|1|b
Schwan/Schwäne|swan/swans|κύκνος/οι κύκνοι|2|1|1|1|b
Pinguin/Pinguine|penguin/penguins|πιγκουίνος/οι πιγκουίνοι|2|1|0|1|b
Strauß/Strauße|ostrich/ostriches|στρουθοκάμηλος/οι στρουθοκάμηλοι|2|1|0|?|b
Eule/Eulen|owl/owls|κουκουβάγια/οι κουκουβάγιες|2|1|1|?|b
Adler/Adler|eagle/eagles|αετός/οι αετοί|2|1|1|?|b
Taube/Tauben|pigeon/pigeons|περιστέρι/τα περιστέρια|2|1|1|?|b
Papagei/Papageien|parrot/parrots|παπαγάλος/οι παπαγάλοι|2|1|1|?|b
Storch/Störche|stork/storks|πελαργός/οι πελαργοί|2|1|1|?|b
Schlange/Schlangen|snake/snakes|φίδι/τα φίδια|0|2|0|1|r
Schildkröte/Schildkröten|turtle/turtles|χελώνα/οι χελώνες|4|1|0|?|r
Krokodil/Krokodile|crocodile/crocodiles|κροκόδειλος/οι κροκόδειλοι|4|1|0|1|r
Eidechse/Eidechsen|lizard/lizards|σαύρα/οι σαύρες|4|2|0|?|r
Frosch/Frösche|frog/frogs|βάτραχος/οι βάτραχοι|4|1|0|1|a
Fisch/Fische|fish/fish|ψάρι/τα ψάρια|0|2|0|1|f
Hai/Haie|shark/sharks|καρχαρίας/οι καρχαρίες|0|?|0|1|f
Biene/Bienen|bee/bees|μέλισσα/οι μέλισσες|6|1|1|0|i
Wespe/Wespen|wasp/wasps|σφήκα/οι σφήκες|6|1|1|0|i
Ameise/Ameisen|ant/ants|μυρμήγκι/τα μυρμήγκια|6|1|3|?|i
Fliege/Fliegen|fly/flies|μύγα/οι μύγες|6|1|1|0|i
Mücke/Mücken|mosquito/mosquitoes|κουνούπι/τα κουνούπια|6|1|1|0|i
Käfer/Käfer|beetle/beetles|σκαθάρι/τα σκαθάρια|6|1|?|?|i
Schmetterling/Schmetterlinge|butterfly/butterflies|πεταλούδα/οι πεταλούδες|6|1|1|0|i
Marienkäfer/Marienkäfer|ladybird/ladybirds|πασχαλίτσα/οι πασχαλίτσες|6|1|1|0|i
Insekt/Insekten|insect/insects|έντομο/τα έντομα|6|1|2|?|i
Spinne/Spinnen|spider/spiders|αράχνη/οι αράχνες|8|1|0|?|s
Skorpion/Skorpione|scorpion/scorpions|σκορπιός/οι σκορπιοί|8|0|0|?|s
Krebs/Krebse|crab/crabs|καβούρι/τα καβούρια|10|1|0|?|c
Schnecke/Schnecken|snail/snails|σαλιγκάρι/τα σαλιγκάρια|0|1|0|?|o
Regenwurm/Regenwürmer|earthworm/earthworms|σκουλήκι/τα σκουλήκια|0|?|0|?|o`;
  var CLS = { de: { m: "Säugetiere", b: "Vögel", r: "Reptilien", a: "Amphibien", f: "Fische", i: "Insekten", s: "Spinnentiere", c: "Krebstiere" }, en: { m: "mammals", b: "birds", r: "reptiles", a: "amphibians", f: "fish", i: "insects", s: "arachnids", c: "crustaceans" }, el: { m: "θηλαστικά", b: "πουλιά", r: "ερπετά", a: "αμφίβια", f: "ψάρια", i: "έντομα", s: "αραχνοειδή", c: "καρκινοειδή" } };
  var CLSQ = { de: { m: "saugetiere?", b: "vogel", r: "reptil(?:ien)?", a: "amphibi\\S*", f: "fische?", i: "insekt(?:en)?" }, en: { m: "mammals?", b: "birds?", r: "reptiles?", a: "amphibians?", f: "fish", i: "insects?" }, el: { m: "θηλαστικ[οα]", b: "πουλια?", r: "ερπετ[οα]", a: "αμφιβι[οα]", f: "ψαρια?", i: "εντομ[οα]" } };
  // Ding de (Einzahl mit Artikel/weitere Formen) | en | el | Farbe de | en | el
  var COLORS = `Bananen=banane|Bananas=banana|Οι μπανάνες=μπανανα|gelb, unreif sind sie grün|yellow, and green before they are ripe|κίτρινες, άγουρες είναι πράσινες
Zitronen=zitrone|Lemons=lemon|Τα λεμόνια=λεμονι|gelb|yellow|κίτρινα
Orangen=orange,apfelsine,apfelsinen|Oranges=orange|Τα πορτοκάλια=πορτοκαλι|orange|orange|πορτοκαλί
Tomaten=tomate|Tomatoes=tomato|Οι ντομάτες=ντοματα|meist rot, es gibt auch gelbe, grüne und fast schwarze|mostly red, but some are yellow, green or almost black|συνήθως κόκκινες
Erdbeeren=erdbeere|Strawberries=strawberry|Οι φράουλες=φραουλα|rot|red|κόκκινες
Kirschen=kirsche|Cherries=cherry|Τα κεράσια=κερασι|rot, einige Sorten auch gelb|red, and some kinds are yellow|κόκκινα
Äpfel=apfel|Apples=apple|Τα μήλα=μηλο|rot, grün oder gelb, je nach Sorte|red, green or yellow, depending on the kind|κόκκινα, πράσινα ή κίτρινα, ανάλογα με την ποικιλία
Gurken=gurke|Cucumbers=cucumber|Τα αγγούρια=αγγουρι|grün|green|πράσινα
Karotten=karotte,mohre,mohren|Carrots=carrot|Τα καρότα=καροτο|orange, es gibt auch gelbe und violette|orange, but some are yellow or purple|πορτοκαλί
Auberginen=aubergine|Aubergines=aubergine,eggplant,eggplants|Οι μελιτζάνες=μελιτζανα|meist dunkelviolett|mostly dark purple|συνήθως μοβ
Gras=gras,der rasen,wiese,rasen|Grass=grass|Το γρασίδι=γρασιδι,χορταρι|grün, wegen des Blattgrüns|green, because of the green pigment in its leaves|πράσινο
Blätter=blatt|Leaves=leaf|Τα φύλλα=φυλλο|grün, im Herbst gelb, orange und rot|green, and yellow, orange and red in autumn|πράσινα, το φθινόπωρο κίτρινα και κόκκινα
Himmel=himmel|sky=sky|Ο ουρανός=ουρανοσ|tagsüber blau, beim Sonnenuntergang oft orange und rot|blue during the day, and often orange and red at sunset|μπλε την ημέρα, στο ηλιοβασίλεμα συχνά πορτοκαλί και κόκκινος
Sonne=sonne|sun=sun|Ο ήλιος=ηλιοσ|eigentlich weiß. Durch die Luft sehen wir sie gelb, abends rot|actually white. Through the air we see it as yellow, and red in the evening|στην πραγματικότητα λευκός. Μέσα από τον αέρα τον βλέπουμε κίτρινο
Schnee=schnee|Snow=snow|Το χιόνι=χιονι|weiß|white|λευκό
Milch=milch|Milk=milk|Το γάλα=γαλα|weiß|white|λευκό
Blut=blut|Blood=blood|Το αίμα=αιμα|rot|red|κόκκινο
Elefanten=elefant|Elephants=elephant|Οι ελέφαντες=ελεφαντασ|grau|grey|γκρι
Flamingos=flamingo|Flamingos=flamingo|Τα φλαμίνγκο=φλαμινγκο|rosa, die Farbe kommt aus ihrem Futter|pink, and the colour comes from their food|ροζ, το χρώμα έρχεται από την τροφή τους
Eisbären=eisbar|Polar bears=polar bear|Οι πολικές αρκούδες=πολικη αρκουδα|weiß, ihre Haut darunter ist schwarz|white, but the skin underneath is black|λευκές, αλλά το δέρμα τους είναι μαύρο
Frösche=frosch|Frogs=frog|Οι βάτραχοι=βατραχοσ|oft grün oder braun|often green or brown|συχνά πράσινοι ή καφέ
Zebras=zebra|Zebras=zebra|Οι ζέβρες=ζεβρα|schwarz und weiß gestreift|striped black and white|ασπρόμαυρες
Gold=gold|Gold=gold|Ο χρυσός=χρυσοσ|glänzend gelb|shiny yellow|γυαλιστερός κίτρινος
Mars=mars|Mars=mars|Ο Άρης=αρησ|rötlich, wegen des Eisens in seinem Staub|reddish, because of the iron in its dust|κοκκινωπός, λόγω του σιδήρου στη σκόνη του
Mond=mond|moon=moon|Το φεγγάρι=φεγγαρι|grau. Am Himmel sieht er weiß oder gelblich aus|grey. In the sky it looks white or yellowish|γκρι. Στον ουρανό φαίνεται λευκό ή κιτρινωπό
Kaffee=kaffee|Coffee=coffee|Ο καφές=καφεσ|dunkelbraun|dark brown|σκούρος καφέ
Schokolade=schokolade|Chocolate=chocolate|Η σοκολάτα=σοκολατα|braun, weiße Schokolade ist cremefarben|brown, and white chocolate is cream|καφέ, η λευκή είναι κρεμ`;
  // "Wie viele X hat Y?" - [X-Muster, Y-Muster, Antwort]
  var COUNT = {
    de: [["rader|reifen", "auto|pkw|wagen", "Ein Auto hat vier Räder."], ["rader|reifen", "fahrrad|rad|motorrad|roller", "Zwei."], ["rader|reifen", "dreirad", "Drei."], ["saiten", "gitarre", "Meist sechs."], ["saiten", "geige|violine|cello|bass|bratsche", "Meist vier."], ["cent", "euro", "Ein Euro hat 100 Cent."], ["jahreszeiten", "jahr|", "Vier: Frühling, Sommer, Herbst und Winter."], ["karten", "kartenspiel|skatspiel|kartendeck|skat", "Ein Skatblatt hat 32 Karten, ein Pokerblatt 52."], ["finger", "mensch|hand|ich|man|wir", "Zehn, mit den Daumen, an jeder Hand fünf."], ["zehen", "mensch|fuss|ich|man|wir", "Zehn, an jedem Fuß fünf."], ["ohren|augen|arme|beine|hande|fusse|knie", "mensch|ich|man|wir", "Zwei."], ["tasten", "klavier", "88: 52 weiße und 36 schwarze."], ["felder", "schachbrett", "64, auf jeder Seite acht."], ["figuren", "schachspiel|schach|schachspieler|spieler", "Jeder Spieler hat 16, zusammen sind es 32."], ["sinne", "mensch|wir|ich", "Klassisch fünf: Sehen, Hören, Riechen, Schmecken und Fühlen. Dazu kommt zum Beispiel der Gleichgewichtssinn."], ["arme|fangarme|beine", "oktopus|krake|kraken|tintenfisch", "Ein Oktopus hat acht Arme."], ["herzen", "oktopus|krake|kraken|mensch|ich", "Der Mensch hat eins, ein Oktopus hat drei."], ["farben", "regenbogen", "Meist zählt man sieben: Rot, Orange, Gelb, Grün, Blau, Indigo und Violett."], ["augen", "biene|bienen|wespe", "Fünf: zwei große an den Seiten und drei kleine oben auf dem Kopf."], ["seiten", "wurfel|spielwurfel", "Ein Würfel hat 6 Seiten."]],
    en: [["wheels|tyres|tires", "car", "A car has four wheels."], ["wheels|tyres|tires", "bike|bicycle|motorbike", "Two."], ["strings", "guitar", "Usually six."], ["strings", "violin|cello", "Usually four."], ["cents", "euro|dollar", "100 cents."], ["seasons", "year|there", "Four: spring, summer, autumn and winter."], ["cards", "deck|deck of cards|pack of cards", "A standard deck has 52 cards, without the jokers."], ["fingers", "person|human|i|we|hand", "Ten, counting the thumbs, five on each hand."], ["toes", "person|human|i|we|foot", "Ten, five on each foot."], ["keys", "piano", "88: 52 white and 36 black."], ["squares", "chessboard|chess board", "64, eight on each side."], ["arms|legs|tentacles", "octopus", "An octopus has eight arms."], ["colours|colors", "rainbow", "Usually seven: red, orange, yellow, green, blue, indigo and violet."], ["senses", "person|human|we", "Five by tradition: sight, hearing, smell, taste and touch."], ["eyes", "bee|bees", "Five: two big ones at the sides and three small ones on top of the head."]],
    el: [["ροδεσ|τροχουσ", "αυτοκινητο", "Τέσσερις."], ["ροδεσ|τροχουσ", "ποδηλατο|μοτοσικλετα", "Δύο."], ["χορδεσ", "κιθαρα", "Συνήθως έξι."], ["λεπτα", "ευρω", "Ένα ευρώ έχει 100 λεπτά."], ["εποχεσ", "χρονοσ|χρονια|", "Τέσσερις: άνοιξη, καλοκαίρι, φθινόπωρο και χειμώνας."], ["δαχτυλα", "ανθρωποσ|χερι|εγω|", "Δέκα στα χέρια, πέντε σε κάθε χέρι, και δέκα στα πόδια."], ["ποδια|πλοκαμια", "χταποδι", "Το χταπόδι έχει οκτώ πλοκάμια."], ["χρωματα", "ουρανιο τοξο", "Συνήθως μετράμε επτά: κόκκινο, πορτοκαλί, κίτρινο, πράσινο, μπλε, λουλακί και βιολετί."]]
  };
  var NUM = { de: ["keine", "ein", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn"], en: ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"], el: ["", "ένα", "δύο", "τρία", "τέσσερα", "πέντε", "έξι", "επτά", "οκτώ", "εννέα", "δέκα"] };
  var Q = {
    de: {
      art: "(?:der|die|das|den|dem|ein|eine|einen|einer|mein|meine|normale[rs]?|eigentlich) ",
      legs: [/^wie viele? (?:beine|pfoten|fusse) (?:hat|haben) (.+)$/, /^(?:hat|haben) (.+) beine$/], eggs: /^(?:legt|legen) (.+) eier$/, fly: /^(?:kann|konnen) (.+) fliegen$/, swim: /^(?:kann|konnen) (.+) schwimmen$/, cls: "^(?:ist|sind|zahlt|zahlen|gehort|gehoren) (.+?)(?: zu den| ein| eine)? (X)$", color: /^(?:welche|was fur eine?) farbe[n]? (?:hat|haben) (.+)$/, count: /^wie ?viele? (\S+) (?:hat|haben|habe|gibt es|sind)(?: (?:in|im))?(?: (.+))?$/,
      T: { legs: "{A} haben {n} Beine.", noeggs: "Nein, {A} legen keine Eier. {K}", eggs: "Ja, {A} legen Eier.", eggs2: "Die meisten {A} legen Eier, einige bringen lebende Junge zur Welt.", live: "Sie bringen lebende Junge zur Welt.", fly: "Ja, {A} können fliegen.", fly0: "Nein, {A} können nicht fliegen.", fly2: "Die meisten {A} können fliegen, aber nicht alle.", fly3: ["Nur kurz und nicht weit. {A} flattern höchstens ein Stück.", "Nur Königinnen und Männchen, und nur für kurze Zeit. Arbeiterinnen haben keine Flügel."], swim: "Ja, {A} können schwimmen.", swim0: "Nein, {A} können nicht richtig schwimmen.", cls: "{y}{A} sind {c}.", yes: "Ja, ", no: "Nein, ", color: "{A} ist {c}.", colors: "{A} sind {c}." }
    },
    en: {
      art: "(?:the|a|an|my) ",
      legs: [/^how many (?:legs|feet|paws) (?:does|do|has|have) (.+?)(?: have| got)?$/, /^(?:does|do) (.+) have legs$/], eggs: /^(?:does|do) (.+) lay eggs$/, fly: /^(?:can) (.+) fly$/, swim: /^(?:can) (.+) swim$/, cls: "^(?:is|are) (.+?)(?: a| an)? (X)$", color: /^(?:what|which) colou?rs? (?:is|are|does|do) (.+?)(?: have)?$/, count: /^how many (\S+) (?:does|do|are|has|have|in)(?: (?:there )?in)?(?: (.+?))?(?: have| got)?$/,
      T: { legs: "{A} have {n} legs.", noeggs: "No, {A} don't lay eggs. {K}", eggs: "Yes, {A} lay eggs.", eggs2: "Most {A} lay eggs, but some give birth to live young.", live: "They give birth to live young.", fly: "Yes, {A} can fly.", fly0: "No, {A} can't fly.", fly2: "Most {A} can fly, but not all of them.", fly3: ["Only briefly and not far. {A} flutter a short way at most.", "Only queens and males, and only for a short time. Workers have no wings."], swim: "Yes, {A} can swim.", swim0: "No, {A} can't really swim.", cls: "{y}{A} are {c}.", yes: "Yes, ", no: "No, ", color: "The {A} is {c}.", colors: "{A} are {c}." }
    },
    el: {
      art: "(?:ο|η|το|οι|τα|ενασ|μια|ενα|τον|την|μου) ",
      legs: [/^ποσα ποδια (?:εχει|εχουν) (.+)$/, /^(?:εχει|εχουν) (.+) ποδια$/], eggs: /^(?:γενναει|γεννανε|γεννουν|κανει|κανουν) (.+) αυγα$/, fly: /^(?:μπορει|μπορουν) (.+) να (?:πεταξει|πεταξουν|πετανε|πεταει)$|^(?:πετανε|πετουν|πεταει) (.+)$/, swim: /^(?:μπορει|μπορουν) (.+) να (?:κολυμπησει|κολυμπησουν)$|^(?:κολυμπανε|κολυμπουν|κολυμπαει) (.+)$/, cls: "^ειναι (.+?)(?: ενα)? (X)$|^ειναι (X) (.+)$", color: /^(?:τι|ποιο) χρωμα (?:εχει|εχουν|ειναι) (.+)$/, count: /^(?:ποσ\S+) (\S+) (?:εχει|εχουν|εχω|υπαρχουν|ειναι)(?: (.+))?$/,
      T: { legs: "{A} έχουν {n} πόδια.", nolegs: "{A} δεν έχουν πόδια.", noeggs: "Όχι, {A} δεν γεννούν αυγά. {K}", eggs: "Ναι, {A} γεννούν αυγά.", eggs2: "Τα περισσότερα είδη γεννούν αυγά, κάποια γεννούν ζωντανά μικρά.", live: "Γεννούν ζωντανά μικρά.", fly: "Ναι, {A} πετάνε.", fly0: "Όχι, {A} δεν πετάνε.", fly2: "Τα περισσότερα είδη πετάνε, αλλά όχι όλα.", fly3: ["Μόνο λίγο και όχι μακριά.", "Μόνο οι βασίλισσες και τα αρσενικά, και μόνο για λίγο. Οι εργάτριες δεν έχουν φτερά."], swim: "Ναι, {A} μπορούν να κολυμπήσουν.", swim0: "Όχι, {A} δεν μπορούν να κολυμπήσουν πραγματικά.", cls: "{y}{A} είναι {c}.", yes: "Ναι, ", no: "Όχι, ", color: "{A} είναι {c}.", colors: "{A} είναι {c}." }
    }
  };
  // ---------- Kalender ----------
  var CAL = {
    de: { isDay: /^(?:ist|haben wir) (heute|morgen|ubermorgen) (?:schon |ein |eigentlich )?(sonntag|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend)$/, days: "sonntag montag dienstag mittwoch donnerstag freitag samstag", off: { heute: 0, morgen: 1, ubermorgen: 2 }, dayT: "{y}{r} ist {d}.", year: /^(?:welches|was fur ein) jahr (?:haben wir|ist|ist es|ist jetzt|ist gerade|schreiben wir)(?: jetzt| gerade| heute)?$/, yearT: "Wir haben das Jahr {y}.", month: /^(?:welcher|welchen|was fur ein) monat (?:ist|haben wir|ist es)(?: jetzt| gerade| heute)?$/, monthT: "Es ist {m}.", yest: /^(?:welcher|was fur ein|welchen) (?:wochen)?tag war (gestern|vorgestern)$/, yestT: "{g} war {d}.", len: /^wie viele tage hat (dieses|das|das nachste|nachstes) jahr$/, lenT: "Das Jahr {y} hat {n} Tage.",
      moon: /^wann (?:ist|haben wir) (?:der |das )?(?:nachste[rn]? |wieder )?(vollmond|neumond)$/, moonT: "{m} ist am {d}, {n}.", names: { vollmond: "Der nächste Vollmond", neumond: "Der nächste Neumond" }, season: /^wann (?:beginnt|fangt|ist|startet)(?: der| in diesem jahr der)? (?:meteorologische |kalendarische )?(fruhling|fruhjahr|sommer|herbst|winter)s?(?:anfang|beginn)?(?: an)?$/, sIdx: { fruhling: 0, fruhjahr: 0, sommer: 1, herbst: 2, winter: 3 }, sName: ["Der Frühling", "Der Sommer", "Der Herbst", "Der Winter"], seasonT: "{s} beginnt am {d}, {n}.", long: /^wann ist (?:der|dieses jahr der|die) (langste|kurzeste) (tag|nacht)(?: des jahres| im jahr| dieses jahr)?$/, longT: "Am {d}, {n}.", lw: "langste", nw: "nacht", inn: ["heute", "morgen", "in {n} Tagen"] },
    en: { isDay: /^is (?:it )?(today|tomorrow)(?: a)? (sunday|monday|tuesday|wednesday|thursday|friday|saturday)$/, days: "sunday monday tuesday wednesday thursday friday saturday", off: { today: 0, tomorrow: 1 }, dayT: "{y}{r} is {d}.", year: /^(?:what|which) year is it(?: now)?$/, yearT: "It's {y}.", month: /^(?:what|which) month is it(?: now)?$/, monthT: "It's {m}.", yest: /^(?:what|which) day was (yesterday)$/, yestT: "{g} was {d}.", len: /^how many days (?:does|are in|has) (this) year(?: have)?$/, lenT: "The year {y} has {n} days.",
      moon: /^when is the (?:next )?(full moon|new moon)$/, moonT: "{m} is on {d}, {n}.", names: { "full moon": "The next full moon", "new moon": "The next new moon" }, season: /^when (?:does|is) (?:the )?(?:first day of |start of )?(spring|summer|autumn|fall|winter)(?: start| begin| starts| begins)?$/, sIdx: { spring: 0, summer: 1, autumn: 2, fall: 2, winter: 3 }, sName: ["Spring", "Summer", "Autumn", "Winter"], seasonT: "{s} begins on {d}, {n}.", long: /^when is the (longest|shortest) (day|night)(?: of the year| this year)?$/, longT: "On {d}, {n}.", lw: "longest", nw: "night", inn: ["today", "tomorrow", "in {n} days"] },
    el: { isDay: /^ειναι (?:σημερα |αυριο )?(σημερα|αυριο)? ?(κυριακη|δευτερα|τριτη|τεταρτη|πεμπτη|παρασκευη|σαββατο)(?: (σημερα|αυριο))?$/, days: "κυριακη δευτερα τριτη τεταρτη πεμπτη παρασκευη σαββατο", off: { σημερα: 0, αυριο: 1 }, dayT: "{y}{r} είναι {d}.", year: /^(?:τι|ποιο) (?:ετοσ|χρονο|χρονια) (?:εχουμε|ειναι)(?: τωρα)?$/, yearT: "Έχουμε το {y}.", month: /^(?:τι|ποιον|ποιοσ) μηνα?σ? (?:εχουμε|ειναι)(?: τωρα)?$/, monthT: "Είναι {m}.", yest: /^τι μερα ηταν (χθεσ|χτεσ)$/, yestT: "{g} ήταν {d}.", len: /^ποσεσ μερεσ εχει (φετοσ|αυτοσ ο χρονοσ)$/, lenT: "Το {y} έχει {n} μέρες.",
      moon: /^ποτε (?:ειναι|εχει|εχουμε) (?:η )?(?:επομενη )?(πανσεληνοσ?|νεα σεληνη)$/, moonT: "{m}: {d}, {n}.", names: { πανσεληνοσ: "Η επόμενη πανσέληνος", "νεα σεληνη": "Η επόμενη νέα σελήνη" }, season: /^ποτε (?:αρχιζει|ξεκιναει|ξεκινα|μπαινει) (?:η |το |ο )?(ανοιξη|καλοκαιρι|φθινοπωρο|χειμωνασ)$/, sIdx: { ανοιξη: 0, καλοκαιρι: 1, φθινοπωρο: 2, χειμωνασ: 3 }, sName: ["Η άνοιξη", "Το καλοκαίρι", "Το φθινόπωρο", "Ο χειμώνας"], seasonT: "{s} αρχίζει: {d}, {n}.", long: /^ποτε ειναι η (μεγαλυτερη|μικροτερη) (μερα|νυχτα)(?: του χρονου)?$/, longT: "{d}, {n}.", lw: "μεγαλυτερη", nw: "νυχτα", inn: ["σήμερα", "αύριο", "σε {n} μέρες"] }
  };
  var DAY = 864e5, RAD = Math.PI / 180;
  function fromJD(jd) { return new Date((jd - 2440587.5) * DAY - 70e3); } // Erdzeit -> Weltzeit, gut eine Minute
  // Voll- (0,5) und Neumond (0) nach Meeus, Kapitel 49, auf wenige Minuten genau
  function moon(k) {
    var T = k / 1236.85, E = 1 - 0.002516 * T, M = (2.5534 + 29.1053567 * k) * RAD, P = (201.5643 + 385.81693528 * k) * RAD, F = (160.7108 + 390.67050284 * k) * RAD, O = (124.7746 - 1.56375588 * k) * RAD, full = k % 1 !== 0, s = Math.sin;
    var j = 2451550.09766 + 29.530588861 * k + 0.00015437 * T * T;
    j += (full ? -0.40614 : -0.4072) * s(P) + (full ? 0.17302 : 0.17241) * E * s(M) + (full ? 0.01614 : 0.01608) * s(2 * P) + (full ? 0.01043 : 0.01039) * s(2 * F) + (full ? 0.00734 : 0.00739) * E * s(P - M) - (full ? 0.00515 : 0.00514) * E * s(P + M) + 0.00209 * E * E * s(2 * M) - 0.00111 * s(P - 2 * F) - 0.00057 * s(P + 2 * F) + 0.00056 * E * s(2 * P + M) - 0.00042 * s(3 * P) + 0.00042 * E * s(M + 2 * F) + 0.00038 * E * s(M - 2 * F) - 0.00024 * E * s(2 * P - M) - 0.00017 * s(O);
    return fromJD(j);
  }
  function nextMoon(now, full) { var k = Math.floor((now - Date.UTC(2000, 0, 6, 18)) / DAY / 29.530588861) - 1 + (full ? 0.5 : 0), d; do { d = moon(k++); } while (d < now); return d; }
  // Frühlings-, Sommer-, Herbst-, Winteranfang (Meeus, Kapitel 27)
  function season(y, i) {
    var Y = (y - 2000) / 1000, c = [[2451623.80984, 365242.37404, 0.05169, -0.00411, -0.00057], [2451716.56767, 365241.62603, 0.00325, 0.00888, -0.0003], [2451810.21715, 365242.01767, -0.11575, 0.00337, 0.00078], [2451900.05952, 365242.74049, -0.06223, -0.00823, 0.00032]][i];
    var j = c[0] + Y * (c[1] + Y * (c[2] + Y * (c[3] + Y * c[4]))), T = (j - 2451545) / 36525, W = (35999.373 * T - 2.47) * RAD, L = 1 + 0.0334 * Math.cos(W) + 0.0007 * Math.cos(2 * W), S = 0;
    [[485, 324.96, 1934.136], [203, 337.23, 32964.467], [199, 342.08, 20.186], [182, 27.85, 445267.112], [156, 73.14, 45036.886], [136, 171.52, 22518.443], [77, 222.54, 65928.934], [74, 296.72, 3034.906], [70, 243.58, 9037.513], [58, 119.81, 33718.147], [52, 297.17, 150.678], [50, 21.02, 2281.226]].forEach(function (x) { S += x[0] * Math.cos((x[1] + x[2] * T) * RAD); });
    return fromJD(j + 0.00001 * S / L);
  }
  root.livoHimmel = { mond: nextMoon, anfang: season }; // für Tests
  function norm(t) { return String(t || "").toLowerCase().replace(/ß/g, "ss").replace(/ς/g, "σ").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9α-ω]+/g, " ").replace(/\s+/g, " ").trim(); }
  function up(x) { return x.charAt(0).toUpperCase() + x.slice(1); }
  var IDX = { de: 0, en: 1, el: 2 }, zoo = null, paint = null;
  function animal(l, x) {
    if (!zoo) zoo = ANIMALS.split("\n").map(function (r) { var c = r.split("|"); return { n: c.slice(0, 3).map(function (y) { return y.split("/"); }), legs: c[3], eggs: c[4], fly: c[5], swim: c[6], cls: c[7] }; });
    x = x.replace(new RegExp("^(?:" + Q[l].art + ")+"), "");
    return zoo.filter(function (a) { var n = a.n[IDX[l]]; return norm(n[0]) === x || norm(n[1]).replace(/^(?:οι|τα) /, "") === x; })[0] || null;
  }
  // Futter | Lebensraum | Gegend | Alter in Jahren - zu ANIMALS über die deutsche Einzahl; leer = keine Antwort (Haustiere stehen genauer im Katalog)
  var FOOD = { fl: "Fleisch|meat|κρέας", kt: "kleine Tiere|small animals|μικρά ζώα", gt: "große Tiere wie Hirsche|large animals such as deer|μεγάλα ζώα όπως ελάφια", fi: "Fische|fish|ψάρια", in: "Insekten|insects|έντομα", wu: "Würmer|worms|σκουλήκια", sn: "Schnecken|snails|σαλιγκάρια", gr: "Gras|grass|χόρτα", kr: "Kräuter|herbs|βότανα", bl: "Blätter|leaves|φύλλα", kn: "Knospen|buds|μπουμπούκια", fr: "Früchte|fruit|φρούτα", be: "Beeren|berries|μούρα", nu: "Nüsse|nuts|καρύδια", ei: "Eicheln|acorns|βελανίδια", sa: "Samen|seeds|σπόρους", ko: "Körner|grain|σιτηρά", wz: "Wurzeln|roots|ρίζες", ri: "Rinde|bark|φλούδες δέντρων", he: "Heu|hay|σανό", ma: "Mäuse|mice|ποντίκια", vo: "Vögel|birds|πουλιά", kb: "Krebse|crabs|καβούρια", mu: "Muscheln|mussels|μύδια", kk: "kleine Krebse|small shrimps|μικρές γαρίδες", pk: "Plankton|plankton|πλαγκτόν", kl: "Krill|krill|κριλ", ti: "Tintenfische|squid|καλαμάρια", ne: "Nektar|nectar|νέκταρ", wp: "Wasserpflanzen|water plants|υδρόβια φυτά", al: "Algen|algae|φύκια", bb: "fast nur Bambus|almost only bamboo|σχεδόν μόνο μπαμπού", eu: "fast nur Blätter vom Eukalyptus|almost only eucalyptus leaves|σχεδόν μόνο φύλλα ευκαλύπτου", ro: "vor allem Robben|mainly seals|κυρίως φώκιες", fo: "Frösche|frogs|βατράχια", re: "Essensreste|food scraps|αποφάγια", fg: "Flechten|lichens|λειχήνες", aa: "tote Tiere|dead animals|ψόφια ζώα", bs: "Blattläuse|aphids|μελίγκρες", sl: "Süßes|sweet things|γλυκά", po: "Pollen|pollen|γύρη", ge: "Gemüse|vegetables|λαχανικά", ad: "Antilopen, Zebras und Büffel|antelopes, zebras and buffalo|αντιλόπες, ζέβρες και βουβάλια", an: "vor allem kleine Antilopen|mainly small antelopes|κυρίως μικρές αντιλόπες" };
  var HOME = { wa: "in Wäldern|in forests|σε δάση", fe: "auf Feldern|in fields|σε χωράφια", be: "in den Bergen|in the mountains|στα βουνά", st: "in Städten|in cities|σε πόλεις", sv: "in Savannen|in savannas|σε σαβάνες", ws: "in Wüsten|in deserts|σε ερήμους", me: "im Meer|in the sea|στη θάλασσα", ku: "an Küsten|on coasts|σε ακτές", fl: "an Flüssen oder Seen|around rivers or lakes|σε ποτάμια ή λίμνες", fs: "in Flüssen|in rivers|σε ποτάμια", rw: "in warmen Regenwäldern|in warm rainforests|σε ζεστά τροπικά δάση", er: "unter der Erde|under the ground|κάτω από τη γη", ho: "auf Bauernhöfen|on farms|σε φάρμες", ga: "in Gärten|in gardens|σε κήπους", ha: "in der Nähe von Menschen|close to people|κοντά στους ανθρώπους", gs: "in Grasland|in grassland|σε ανοιχτές πεδιάδες", ei: "auf dem Eis und an der Küste|on the ice and along the coast|στους πάγους και στις ακτές", mb: "am Boden warmer und kühler Meere|on the floor of warm and cool seas|στον βυθό της θάλασσας", sg: "in flachem Wasser zwischen Seegras|in shallow water among seagrass|σε ρηχά νερά ανάμεσα σε φύκια" };
  var AREA = { eu: "Europa|Europe|στην Ευρώπη", as: "Asien|Asia|στην Ασία", af: "Afrika|Africa|στην Αφρική", na: "Nordamerika|North America|στη Βόρεια Αμερική", sa: "Südamerika|South America|στη Νότια Αμερική", ma: "Mittel- und Südamerika|Central and South America|στην Κεντρική και Νότια Αμερική", au: "Australien|Australia|στην Αυστραλία", ch: "China|China|στην Κίνα", in: "Indien|India|στην Ινδία", ak: "der Arktis|the Arctic|στην Αρκτική", nd: "Nordeuropa|northern Europe|στη Βόρεια Ευρώπη", am: "Amerika|the Americas|στην Αμερική" };
  var ZOO = `Pferd|gr,he,ko|ho||25-30
Kuh||ho||
Schaf|gr,kr,he|ho,be||10-12
Ziege|gr,bl,kr,ri|ho,be||12-15
Esel|gr,he,ri|ho||25-40
Schwein||ho||15-20
Hase|gr,kr,kn,ri|fe|eu,as,af|4-8
Maus|ko,sa,fr,in|fe,ha||1-3
Ratte|ko,sa,fr,re|st,ha||2-3
Igel|in,wu,sn|ga,wa|eu,as,af|3-7
Fuchs|ma,vo,in,be,aa|wa,fe,st|eu,as,na|3-5
Wolf|gt,kt|wa,be|eu,as,na|8-13
Bär||||20-30
Löwe|ad|sv|af|10-14
Tiger||wa,rw|as|10-15
Elefant|gr,bl,fr,ri|sv,wa|af,as|60-70
Giraffe|bl,kn|sv|af|20-25
Zebra|gr|sv|af|20-25
Nilpferd|gr|fl|af|40-50
Kamel|gr,bl,ri|ws|as,af|30-40
Eichhörnchen||wa,ga,st|eu,as,na|3-7
Reh|gr,kr,bl,kn|wa,fe|eu,as|8-12
Fledermaus|in,fr,ne|wa,st||5-20
Känguru|gr,kr,bl|gs,wa|au|10-20
Schnabeltier|wu,in|fl|au|10-15
Wal|kl,fi,ti|me||
Delfin|fi,ti|me||30-50
Robbe|fi,kb,ti|me,ku||25-35
Eisbär|ro|ei|ak|20-25
Panda|bb|be,wa|ch|15-20
Nashorn|gr,bl,ri|sv,gs|af,as|35-50
Leopard|gt,kt|sv,wa,be|af,as|12-17
Gepard|an|sv|af|10-12
Gorilla|bl,fr,ri|rw|af|35-40
Schimpanse|fr,bl,nu,in,kt|rw,wa|af|40-50
Koala|eu|wa|au|10-15
Waschbär|be,nu,in,ei,kt,re|wa,st|na,eu|2-5
Dachs|wu,in,be,wz|wa|eu,as|5-14
Maulwurf|wu,in|er|eu,as,na|3-6
Wildschwein|ei,wz,wu,in,ko|wa,fe|eu,as|8-10
Hirsch|gr,kr,bl,ri|wa,be|eu,as|10-15
Elch|bl,ri,wp|wa,fl|nd,as,na|15-20
Rentier|fg,gr,bl|gs,wa|ak,nd,na|10-15
Otter|fi,kb,fo|fl|eu,as,am|8-15
Biber|ri,bl,wz|fl|eu,as,na|10-15
Luchs|gt,kt|wa,be|eu,as,na|10-17
Meerschweinchen||gs,be|sa|5-8
Faultier|bl,kn|rw|ma|20-30
Lama|gr,kr,bl|be|sa|15-20
Flamingo|al,kk|ku,fl|af,as,eu,am|20-40
Pfau|sa,in,kt|wa,fe|in|15-20
Rabe|aa,in,fr,sa,kt|wa,be|eu,as,na|10-20
Krähe|in,wu,sa,fr,aa,re|fe,st|eu,as,na|
Spatz|sa,ko,in|st,ho|eu,as|2-5
Amsel|wu,in,be|ga,wa|eu,as|2-5
Specht|in,sa,nu|wa,ga||5-10
Schwalbe|in|ho,ha||3-6
Möwe|fi,kb,mu,re|ku,st||10-20
Kolibri|ne,in|wa,ga|am|3-5
Huhn|ko,sa,in,wu,gr|ho||5-10
Ente||fl||5-15
Gans|gr,kr,ko|fl,ho||15-25
Schwan|wp,gr|fl||15-20
Pinguin|fi,kl,ti|ku,me||15-20
Strauß|gr,bl,sa,in|sv,ws|af|30-40
Eule|ma,vo,in|||
Adler|kt,vo,fi,aa|be,wa,ku||20-30
Taube|ko,sa,fr|st,wa||3-6
Papagei|sa,nu,fr,be|rw|ma,af,as,au|
Storch|fo,ma,in,wu,fi|fe|eu,af|20-30
Schlange|ma,vo,fo,kt|||
Schildkröte|gr,kr,wp,kt|||
Krokodil|fi,vo,kt|||50-70
Eidechse|in,wu,sn|ga,fe,be||4-8
Frosch||fl,wa,ga||5-10
Hai|fi,ti|||
Biene|ne,po|ga,fe,wa||
Wespe|in,sl,fr|ga,wa||
Ameise|in,sa,sl|er,wa,ga||
Fliege|re,sl,aa|ha,ho||
Schmetterling|ne|fe,ga||
Marienkäfer|bs|ga,fe||1-3
Spinne|in|wa,ga,ha||
Skorpion|in,kt|ws,wa||2-8
Krebs|al,mu,wu,aa|me,ku||
Regenwurm||er||2-8
Oktopus|kb,mu,fi|mb||1-3
Qualle|pk,fi|me||
Seepferdchen|pk,kk|sg||1-5
Lachs|in,kk,fi|me,fs||3-8
Seestern|mu,sn|mb||
Libelle|in|fl||
Heuschrecke|gr,bl|fe,gs||
Chamäleon|in|wa,rw|af|3-8`;
  var ASK = {
    de: { eat: [/^was (?:fressen|frisst|essen|isst)(?: denn)? (.+?)(?: gern| gerne| am liebsten| so| alles)?$/, /^wovon (?:leben|lebt|ernahren sich|ernahrt sich) (.+)$/], home: [/^wo (?:leben|lebt|wohnen|wohnt|gibt es|findet man) (.+)$/, /^in welche[nmr] (?:land|landern|gegend|gegenden) (?:leben|lebt|gibt es) (.+)$/], age: [/^wie (?:alt|lange) (?:wird|werden|lebt|leben|konnen|kann) (.+?)(?: werden| leben)?$/], and: " und ", E: "{A} fressen {f}.", H: "{A} leben {h}", R: ", vor allem in ", R0: " in ", Y: "{A} werden meist etwa {x} bis {y} Jahre alt." },
    en: { eat: [/^what (?:do|does) (.+?) (?:like to )?eat$/], home: [/^where (?:do|does|can you find|are there) (.+?)(?: live)?$/], age: [/^how long (?:do|does|can) (.+?) live$/, /^how old (?:do|does|can) (.+?) (?:get|become|live to be)$/, /^(?:what is the )?lifespan of (.+)$/], and: " and ", E: "{A} eat {f}.", H: "{A} live {h}", R: ", mainly in ", R0: " in ", Y: "{A} usually live for about {x} to {y} years." },
    el: { eat: [/^τι (?:τρωνε|τρωει|τρων) (.+)$/], home: [/^που (?:ζουν|ζει|μενουν|μενει|υπαρχουν|βρισκουμε) (.+)$/], age: [/^ποσα χρονια (?:ζουν|ζει) (.+)$/, /^ποσο (?:ζουν|ζει) (.+)$/], and: " και ", E: "{A} τρώνε {f}.", H: "{A} ζουν {h}", R: ", κυρίως ", R0: " ", Y: "{A} ζουν συνήθως περίπου {x} με {y} χρόνια." }
  };
  var facts = null;
  function life(l, s) {
    var X = ASK[l], kinds = ["eat", "home", "age"], i, j, m, a, r, i18 = IDX[l];
    function say(codes, tab) { var w = codes.split(",").map(function (c) { return tab[c].split("|")[i18]; }); return w.length < 2 ? w[0] : w.slice(0, -1).join(", ") + X.and + w[w.length - 1]; }
    for (i = 0; i < 3; i++) for (j = 0; j < X[kinds[i]].length; j++) if ((m = X[kinds[i]][j].exec(s)) && (a = animal(l, m[1]))) {
      if (!facts) { facts = {}; ZOO.split("\n").forEach(function (x) { var c = x.split("|"); facts[c[0]] = c.slice(1); }); }
      if (!(r = facts[a.n[0][0]])) return null;
      var A = up(a.n[i18][1]);
      if (i === 0) return r[0] ? X.E.replace("{A}", A).replace("{f}", say(r[0], FOOD)) : null;
      if (i === 2) return r[3] ? X.Y.replace("{A}", A).replace("{x}", r[3].split("-")[0]).replace("{y}", r[3].split("-")[1]) : null;
      return r[1] ? X.H.replace("{A}", A).replace("{h}", say(r[1], HOME)) + (r[2] ? (r[2].indexOf(",") < 0 && l !== "el" ? X.R0 : X.R) + say(r[2], AREA) : "") + "." : null;
    }
    return null;
  }
  function calendar(l, s, now) {
    var X = CAL[l], loc = { de: "de-DE", en: "en-GB", el: "el-GR" }[l], m, d, i, day;
    var at = function (n) { return new Date(now.getFullYear(), now.getMonth(), now.getDate() + n, 12); }, wd = function (x) { return new Intl.DateTimeFormat(loc, { weekday: "long" }).format(x); };
    var long = function (x) { return new Intl.DateTimeFormat(loc, { weekday: "long", day: "numeric", month: "long", year: x.getFullYear() === now.getFullYear() ? undefined : "numeric" }).format(x); };
    var till = function (x) { var n = Math.round((new Date(x.getFullYear(), x.getMonth(), x.getDate(), 12) - at(0)) / DAY); return X.inn[Math.min(n, 2)].replace("{n}", n); };
    var next = function (i) { var x = season(now.getFullYear(), i); return new Date(x.getFullYear(), x.getMonth(), x.getDate(), 23, 59) < now ? season(now.getFullYear() + 1, i) : x; };
    if ((m = X.isDay.exec(s))) { var rel = l === "el" ? m[1] || m[3] || (/αυριο/.test(s) ? "αυριο" : "σημερα") : m[1], w = X.days.split(" ").indexOf(m[2] === "sonnabend" ? "samstag" : m[2]); d = at(X.off[rel]); var r = { heute: "heute", morgen: "morgen", ubermorgen: "übermorgen", today: "today", tomorrow: "tomorrow", σημερα: "σήμερα", αυριο: "αύριο" }[rel]; return X.dayT.replace("{y}", { de: ["Nein, ", "Ja, "], en: ["No, ", "Yes, "], el: ["Όχι, ", "Ναι, "] }[l][d.getDay() === w ? 1 : 0]).replace("{r}", r).replace("{d}", wd(d)); }
    if (X.year.test(s)) return X.yearT.replace("{y}", now.getFullYear());
    if (X.month.test(s)) return X.monthT.replace("{m}", l === "el" ? new Intl.DateTimeFormat(loc, { month: "long" }).format(now) : new Intl.DateTimeFormat(loc, { month: "long" }).format(now));
    if ((m = X.yest.exec(s))) return X.yestT.replace("{g}", { gestern: "Gestern", vorgestern: "Vorgestern", yesterday: "Yesterday", χθεσ: "Χθες", χτεσ: "Χτες" }[m[1]]).replace("{d}", wd(at(m[1] === "vorgestern" ? -2 : -1)));
    if ((m = X.len.exec(s))) { i = now.getFullYear() + (/nachste/.test(m[1]) ? 1 : 0); return X.lenT.replace("{y}", i).replace("{n}", new Date(i, 1, 29).getMonth() === 1 ? 366 : 365); }
    if ((m = X.moon.exec(s))) { d = nextMoon(now, /^(vollmond|full moon|πανσεληνοσ?)$/.test(m[1])); return X.moonT.replace("{m}", X.names[m[1]] || X.names[m[1] + "σ"]).replace("{d}", long(d)).replace("{n}", till(d)); }
    if ((m = X.season.exec(s))) { i = X.sIdx[m[1]]; d = next(i); return X.seasonT.replace("{s}", X.sName[i]).replace("{d}", long(d)).replace("{n}", till(d)); }
    if ((m = X.long.exec(s))) { i = (m[1] === X.lw) === (m[2] !== X.nw) ? 1 : 3; d = next(i); return up(X.longT.replace("{d}", long(d)).replace("{n}", till(d))); }
    return null;
  }
  // für dinge7.js (die anderen sieben Sprachen)
  root.livoZoo = { namen: ANIMALS.split("\n"), list: ANIMALS.split("\n").map(function (r) { var c = r.split("|"); return { de: c[0].split("/")[0], legs: c[3], eggs: c[4], fly: c[5], swim: c[6], cls: c[7] }; }), facts: {} };
  ZOO.split("\n").forEach(function (r) { var c = r.split("|"); root.livoZoo.facts[c[0]] = c.slice(1); });
  root.livoDinge = function (text, at) {
    var l = typeof LANG !== "undefined" ? LANG : "de", X = Q[l], s = norm(text), m, a, i, v, k;
    if (!X || !s || s.length > 90) return null;
    s = s.replace(/^(?:hey livo|livo|sag mal) /, "").replace(/ (?:eigentlich|denn|bitte|please)(?= |$)/g, "");
    if ((v = calendar(l, s, at || new Date()))) return v;
    if ((v = life(l, s))) return v;
    var T = X.T, put = function (t, n) { return up(t.replace("{A}", n).replace("{K}", T.live)); }, first = function (m) { return m[1] || m[2]; }, name = function (a) { return a.n[IDX[l]][1]; };
    for (i = 0; i < X.legs.length; i++) if ((m = X.legs[i].exec(s)) && (a = animal(l, m[1]))) return a.legs === "?" ? null : a.legs === "0" && T.nolegs ? put(T.nolegs, name(a)) : a.n[0][0] === "Krebs" ? put(T.legs, name(a)).replace("{n}", NUM[l][10]) : put(T.legs, name(a)).replace("{n}", NUM[l][+a.legs]);
    if ((m = X.eggs.exec(s)) && (a = animal(l, first(m)))) return a.eggs === "?" ? null : put(a.eggs === "0" ? T.noeggs : a.eggs === "2" ? T.eggs2 : T.eggs, name(a));
    if ((m = X.fly.exec(s)) && (a = animal(l, first(m)))) return a.fly === "?" ? null : a.fly === "3" ? put(T.fly3[a.cls === "i" ? 1 : 0], name(a)) : put(T[a.fly === "1" ? "fly" : "fly" + a.fly], name(a));
    if ((m = X.swim.exec(s)) && (a = animal(l, first(m)))) return a.swim === "?" ? null : put(a.swim === "1" ? T.swim : T.swim0, name(a));
    for (k in CLSQ[l]) if ((m = new RegExp(X.cls.replace(/X/g, CLSQ[l][k])).exec(s))) {
      a = animal(l, m[1] && m[2] ? m[1] : m[4] || m[1]); if (!a || !CLS[l][a.cls]) return null;
      return up(T.cls.replace("{y}", a.cls === k ? T.yes : T.no).replace("{A}", name(a)).replace("{c}", CLS[l][a.cls]));
    }
    if ((m = X.color.exec(s))) {
      if (!paint) paint = COLORS.split("\n").map(function (r) { return r.split("|"); });
      var thing = m[1].replace(new RegExp("^(?:" + X.art + ")+"), "");
      a = paint.filter(function (r) { var p = r[IDX[l]].split("="); return norm(p[0]).replace(/^(?:οι|τα|το|η|ο) /, "") === thing || p[1].split(",").indexOf(thing) >= 0; })[0];
      if (a) {
        var p = a[IDX[l]].split("=")[0], one = l === "de" ? /^(Gras|Himmel|Sonne|Schnee|Milch|Blut|Gold|Mars|Mond|Kaffee|Schokolade)$/.test(p) : l === "en" ? /^(Grass|sky|sun|Snow|Milk|Blood|Gold|Mars|moon|Coffee|Chocolate)$/.test(p) : true;
        if (l === "de") p = { Himmel: "Der Himmel", Sonne: "Die Sonne", Mond: "Der Mond", Mars: "Der Mars" }[p] || p;
        return up((one ? T.color : T.colors).replace("The {A}", /^(sky|sun|moon)$/.test(p) ? "The {A}" : "{A}").replace("{A}", p).replace("{c}", a[3 + IDX[l]]));
      }
    }
    if ((m = X.count.exec(s))) {
      var y = (m[2] || "").replace(new RegExp("^(?:" + X.art + ")+"), "");
      for (i = 0; i < COUNT[l].length; i++) { var c = COUNT[l][i]; if (new RegExp("^(?:" + c[0] + ")$").test(m[1]) && new RegExp("^(?:" + c[1] + ")$").test(y)) return c[2]; }
    }
    return null;
  };
})(typeof window !== "undefined" ? window : globalThis);
