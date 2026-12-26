// heylivo: Aufzählungen in "Frag Livo" (seit 26.12.2026) - ohne KI, in allen 10 Sprachen.
//   "Kannst du mir die Monate eines Jahres nennen?", "Welche Obstsorten gibt es?", "Nenn mir die Planeten", "Kennst du ein griechisches Rezept?"
//   "Was kommt nach Dienstag?", "Welcher Monat kommt vor Mai?", "Welcher ist der siebte Monat?"
// Jede Art zu fragen (f) passt mit jedem Thema. Bleibt ein fremdes Wort übrig, ist es eine andere Frage ("Welches Obst wächst im Mai?").
// Je Thema eine Zeile: Schlüssel = Wörter = Antwort. * = beliebige Endung, _ = Leerzeichen. "+" vor der Antwort = nur Beispiele ("Zum Beispiel …").
// Zahl als Antwort = Eintrag im Katalog. Ohne Antwort: gemeinsame Liste ALL (Namen, die überall gleich heißen).
// Rezepte: r_… = Gerichte; dazu die erste Anleitung aus RID, die es im Katalog der Sprache gibt.
// In index.html NACH absicht.js laden.
(function () {
  var ALL = {
    cheese: "+Gouda, Edamer, Emmentaler, Camembert, Brie, Mozzarella, Parmesan, Feta, Gorgonzola, Halloumi",
    pasta: "+Spaghetti, Penne, Fusilli, Farfalle, Tagliatelle, Rigatoni, Makkaroni, Linguine, Ravioli, Tortellini",
    coffee: "+Espresso, Cappuccino, Latte Macchiato, Café au Lait, Americano, Flat White, Mokka, Cold Brew",
    cars: "+Volkswagen, BMW, Mercedes-Benz, Audi, Opel, Porsche, Toyota, Ford, Renault, Peugeot, Fiat, Volvo, Hyundai, Kia, Tesla",
    planets: "1302", continents: "1312",
    r_gr: "Moussaka, Tzatziki, Gyros, Souvlaki, Pastitsio", r_it: "Lasagne, Risotto, Spaghetti Carbonara, Pizza, Tiramisu", r_tr: "Köfte, Menemen, Börek, Pide, Lahmacun",
    r_es: "Paella, Gazpacho, Tortilla, Churros", r_fr: "Quiche Lorraine, Ratatouille, Crêpes, Mousse au Chocolat", r_mx: "Tacos, Burritos, Guacamole, Quesadillas", r_in: "Curry, Dal, Naan, Biryani", r_as: "Sushi, Pad Thai, Ramen"
  };
  var RID = { r_any: [444, 447, 1171, 1169], r_gr: [1752, 1175, 1753, 1754], r_it: [1163, 1750, 1734], r_tr: [1755, 1758, 1776], r_es: [1751], r_fr: [1761, 1775], r_mx: [1173], r_in: [1169], r_as: [1759, 1760], r_de: [1167, 1166], r_pot: [452, 451, 1170], r_mince: [1166, 1164], r_pasta: [1163, 1164, 1165], r_rice: [1750, 1760], r_chick: [471, 1169], r_kids: [447, 444], r_veg: [1171, 1758, 1776] };
  var D = {
    de: {
      f: "mensch menschen korper lebenswichtige welche welcher welches welchen was wie heissen heisst sind ist gibt gibts es alle alles die der das den dem des ein eine einen einer eines paar einige mir uns bitte nenne nenn nennen nennst sag sage sagen aufzahlen zahl zahle auf zahlen kannst kennst kennt du livo hey konnen weisst man so denn fur mit aus von im in zur zum arten sorten verschiedene namen liste moglich existieren uberhaupt reihenfolge jahr jahres jahre woche hat haben und gute gutes guten einfache einfaches leckere leckeres schnelles schnelle typisch typische typisches mal gib gebe geben etwas idee ideen zeig machen kochen koche ich heute abend essen kuche gericht gerichte rezept rezepte welt",
      eg: "Zum Beispiel {x}.", ask: "Frag mich zum Beispiel: „{q}“", next: "Nach {a} kommt {b}.", prev: "Vor {a} kommt {b}.", nth: "Der {n}. Monat ist {b}.", after: "nach", before: "vor", mw: "monat", ord: "erste* zweite* dritte* vierte* funfte* sechste* siebte* achte* neunte* zehnte* elfte* zwolfte*", df: "tag wochentag monat kommt folgt ist danach davor direkt",
      rw: "rezept* gericht* kochen koche kuche essen abendessen mittagessen",
      l: `mon = monat monate monaten monatsnamen
week = wochentag* tage
season = jahreszeit* = Frühling, Sommer, Herbst und Winter
planets = planet*
continents = kontinent* erdteil*
states = bundesland* bundeslander* = Baden-Württemberg, Bayern, Berlin, Brandenburg, Bremen, Hamburg, Hessen, Mecklenburg-Vorpommern, Niedersachsen, Nordrhein-Westfalen, Rheinland-Pfalz, Saarland, Sachsen, Sachsen-Anhalt, Schleswig-Holstein und Thüringen
fruit = obst obstsorte* fruchte fruchtsorten = +Äpfel, Birnen, Bananen, Orangen, Kirschen, Pflaumen, Trauben, Erdbeeren, Kiwis, Melonen
veg = gemuse gemusesorte* = +Karotten, Kartoffeln, Paprika, Gurken, Zucchini, Brokkoli, Spinat, Lauch, Kohl, Auberginen
sport = sport sportart* = +Fußball, Tennis, Schwimmen, Laufen, Radfahren, Handball, Basketball, Volleyball, Turnen, Skifahren
instr = instrument* musikinstrument* = +Klavier, Gitarre, Geige, Cello, Flöte, Trompete, Saxofon, Schlagzeug, Harfe, Akkordeon
jobs = beruf* = +Ärztin, Lehrer, Koch, Elektrikerin, Polizist, Bäckerin, Pfleger, Mechatronikerin, Architekt, Verkäuferin
compass = himmelsrichtung* = Norden, Osten, Süden und Westen. Merksatz: Nie ohne Seife waschen
vit = vitamin* = 13 Stück: A, C, D, E, K und acht B-Vitamine, nämlich B1, B2, B3, B5, B6, B7, B9 und B12
organ = organ* = +Herz, Lunge, Leber, Nieren, Magen, Darm, Gehirn, Haut, Milz, Bauchspeicheldrüse
cheese = kase kasesorte*
pasta = nudelsorte* nudelart* pastasorte*
coffee = kaffeesorte* kaffeeart* kaffeegetranke
cars = automarke* autohersteller
trees = baum baume baumart* = +Eiche, Buche, Birke, Ahorn, Linde, Kastanie, Fichte, Kiefer, Tanne, Weide
metals = metall* = +Eisen, Kupfer, Aluminium, Gold, Silber, Blei, Zink, Zinn, Nickel, Titan
gems = edelstein* = +Diamant, Rubin, Saphir, Smaragd, Amethyst, Topas, Opal, Aquamarin, Turmalin, Granat
pets = haustier* = +Hund, Katze, Kaninchen, Meerschweinchen, Hamster, Wellensittich, Fische, Schildkröte
animals = tier tiere tierart* = +Hund, Katze, Pferd, Kuh, Elefant, Löwe, Adler, Delfin, Schlange, Frosch
fingers = finger fingern hand = Daumen, Zeigefinger, Mittelfinger, Ringfinger und kleiner Finger
school = schulfach* schulfacher* = +Deutsch, Mathematik, Englisch, Biologie, Geschichte, Erdkunde, Physik, Chemie, Kunst, Musik, Sport
rainbow = regenbogen* regenbogenfarben farben_*_regenbogen* farben_*_*_regenbogen* = Rot, Orange, Gelb, Grün, Blau, Indigo und Violett
colors = farbe farben = +Rot, Gelb, Blau, Grün, Orange, Lila, Rosa, Braun, Schwarz, Weiß, Grau
count = bis_zehn bis_10 = Eins, zwei, drei, vier, fünf, sechs, sieben, acht, neun, zehn
even = gerade_zahlen gerade_zahl = Alle Zahlen, die man ohne Rest durch zwei teilen kann: 0, 2, 4, 6, 8, 10 und so weiter
drinks = getrank* = +Wasser, Tee, Kaffee, Saft, Milch, Limonade, Kakao, Bier, Wein
spices = gewurz* krauter = +Salz, Pfeffer, Paprika, Curry, Zimt, Muskat, Kümmel, Basilikum, Oregano, Rosmarin
flowers = blume blumen blumenart* = +Rose, Tulpe, Sonnenblume, Lilie, Nelke, Narzisse, Gänseblümchen, Veilchen, Orchidee
r_gr = griechisch* griechenland
r_it = italienisch* italien
r_tr = turkisch* turkei
r_es = spanisch* spanien
r_fr = franzosisch* frankreich
r_mx = mexikanisch* mexiko
r_in = indisch* indien
r_as = asiatisch* asien japanisch* thailandisch* chinesisch*
r_de = deutsch* deutschland = Gulasch, Rinderrouladen, Kartoffelpuffer, Königsberger Klopse, Käsespätzle
r_pot = kartoffel kartoffeln = Bratkartoffeln, Kartoffelpüree, Kartoffelsuppe, Kartoffelsalat, Kartoffelpuffer
r_mince = hackfleisch hack = Frikadellen, Bolognese, Lasagne, Chili con Carne, gefüllte Paprika
r_pasta = nudel nudeln pasta spaghetti = Nudeln mit Tomatensoße, Lasagne, Carbonara, Nudelauflauf, Nudelsalat
r_rice = reis = Risotto, gebratener Reis, Paella, Reispfanne mit Gemüse, Milchreis
r_chick = hahnchen* huhn hahnchenbrust = Hühnersuppe, Curry mit Hähnchen, Hähnchen aus dem Ofen, Hähnchenpfanne mit Gemüse
r_kids = kind kinder kindern = Pfannkuchen, Nudeln mit Tomatensoße, Fischstäbchen mit Kartoffelpüree, Pizza
r_veg = vegetarisch* vegan* ohne_fleisch = Linsensuppe, Gemüsecurry, Falafel, Ofengemüse, Shakshuka
r_any = - = Omelett, Pfannkuchen, Linsensuppe, Nudeln mit Tomatensoße, Curry`
    },
    en: {
      f: "human body person which what are is there the a an of in and all some any me us please name names list tell say give show can could you do know livo hey different kinds types sorts kind type exist year week have has does for with from how called to good easy quick simple tasty nice typical traditional something idea ideas make cook i should tonight today dinner lunch eat food cuisine dish dishes recipe recipes world order count up",
      eg: "For example {x}.", ask: "Ask me, for example: “{q}”", next: "After {a} comes {b}.", prev: "Before {a} comes {b}.", nth: "Month number {n} is {b}.", after: "after follows", before: "before", mw: "month", ord: "first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth", df: "day weekday month comes come follows is right",
      rw: "recipe* dish* cook* cuisine food dinner lunch meal eat",
      l: `mon = month months
week = weekdays weekday days
season = season seasons = Spring, summer, autumn and winter
planets = planet planets
continents = continent continents
states = german_states = Baden-Württemberg, Bavaria, Berlin, Brandenburg, Bremen, Hamburg, Hesse, Lower Saxony, Mecklenburg-Western Pomerania, North Rhine-Westphalia, Rhineland-Palatinate, Saarland, Saxony, Saxony-Anhalt, Schleswig-Holstein and Thuringia
fruit = fruit fruits = +apples, pears, bananas, oranges, cherries, plums, grapes, strawberries, kiwis, melons
veg = vegetable vegetables veggies = +carrots, potatoes, peppers, cucumbers, courgettes, broccoli, spinach, leeks, cabbage, aubergines
sport = sport sports = +football, tennis, swimming, running, cycling, handball, basketball, volleyball, gymnastics, skiing
instr = instrument instruments musical_instruments = +piano, guitar, violin, cello, flute, trumpet, saxophone, drums, harp, accordion
jobs = job jobs profession* occupations = +doctor, teacher, cook, electrician, police officer, baker, nurse, mechanic, architect, shop assistant
compass = compass_directions cardinal_directions cardinal_points compass_points = North, east, south and west
vit = vitamin* = There are 13: A, C, D, E, K and eight B vitamins, namely B1, B2, B3, B5, B6, B7, B9 and B12
organ = organ organs = +heart, lungs, liver, kidneys, stomach, intestines, brain, skin, spleen, pancreas
cheese = cheese cheeses
pasta = pasta_shapes pasta_types types_of_pasta kinds_of_pasta
coffee = types_of_coffee kinds_of_coffee coffee_drinks coffees
cars = car_brands car_makes car_manufacturers
trees = tree trees = +oak, beech, birch, maple, lime, chestnut, spruce, pine, fir, willow
metals = metal metals = +iron, copper, aluminium, gold, silver, lead, zinc, tin, nickel, titanium
gems = gemstone* precious_stones gems = +diamond, ruby, sapphire, emerald, amethyst, topaz, opal, aquamarine, tourmaline, garnet
pets = pet pets = +dog, cat, rabbit, guinea pig, hamster, budgie, fish, tortoise
animals = animal animals = +dog, cat, horse, cow, elephant, lion, eagle, dolphin, snake, frog
fingers = finger fingers hand = Thumb, index finger, middle finger, ring finger and little finger
school = school_subjects = +English, maths, biology, history, geography, physics, chemistry, art, music, PE
rainbow = rainbow colours_*_*_rainbow colors_*_*_rainbow rainbow_colours rainbow_colors = Red, orange, yellow, green, blue, indigo and violet
colors = colour colours color colors = +red, yellow, blue, green, orange, purple, pink, brown, black, white, grey
count = to_ten to_10 = One, two, three, four, five, six, seven, eight, nine, ten
even = even_numbers even_number = All numbers you can divide by two with nothing left over: 0, 2, 4, 6, 8, 10 and so on
drinks = drink drinks = +water, tea, coffee, juice, milk, lemonade, hot chocolate, beer, wine
spices = spice spices herbs = +salt, pepper, paprika, curry, cinnamon, nutmeg, cumin, basil, oregano, rosemary
flowers = flower flowers = +rose, tulip, sunflower, lily, carnation, daffodil, daisy, violet, orchid
r_gr = greek greece
r_it = italian italy
r_tr = turkish turkey
r_es = spanish spain
r_fr = french france
r_mx = mexican mexico
r_in = indian india
r_as = asian asia japanese thai chinese
r_de = german germany = Goulash, beef roulades, potato pancakes, meatballs in caper sauce, cheese spaetzle
r_pot = potato potatoes = Fried potatoes, mashed potatoes, potato soup, potato salad, potato pancakes
r_mince = mince minced_meat ground_beef minced_beef = Meatballs, Bolognese, lasagne, chili con carne, stuffed peppers
r_pasta = pasta noodles spaghetti = Pasta with tomato sauce, lasagne, carbonara, pasta bake, pasta salad
r_rice = rice = Risotto, fried rice, paella, rice with vegetables, rice pudding
r_chick = chicken = Chicken soup, chicken curry, roast chicken, chicken with vegetables
r_kids = kid kids child children = Pancakes, pasta with tomato sauce, fish fingers with mash, pizza
r_veg = vegetarian vegan without_meat = Lentil soup, vegetable curry, falafel, roast vegetables, shakshuka
r_any = - = Omelette, pancakes, lentil soup, pasta with tomato sauce, curry`
    },
    el: {
      f: "ανθρωποσ ανθρωπου ανθρωπινου ποιοι ποιεσ ποια ποιο ποιοσ ποιουσ τι πωσ λεγονται λεγεται ειναι υπαρχουν υπαρχει οι ο η τα το τουσ τισ του τησ των ενα ενασ μια ολα ολοι ολεσ ολουσ μερικα μερικουσ μερικεσ μου μασ παρακαλω πεσ πειτε λεσ πεισ ονομασε ονομασεισ μπορεισ να ξερεισ γνωριζεισ εχει εχουν livo hey ειδη ειδοσ ονοματα λιστα σειρα χρονου χρονια εβδομαδασ εβδομαδα και με για απο στη στην στο στον σε καλη καλο καλεσ ευκολη ευκολο γρηγορη γρηγορο νοστιμη τυπικο τυπικα παραδοσιακο παραδοσιακα κατι ιδεα ιδεεσ δωσε δωσεισ δειξε φτιαξω μαγειρεψω σημερα βραδυ συνταγη συνταγεσ φαγητο φαγητα πιατο πιατα κουζινα κοσμο κοσμου μετρα μετρησε θα τρωνε",
      eg: "Για παράδειγμα {x}.", ask: "Ρώτησέ με για παράδειγμα: «{q}»", next: "Επόμενο: {b}.", prev: "Προηγούμενο: {b}.", nth: "Ο μήνας αριθμός {n} είναι ο {b}.", after: "μετα", before: "πριν", mw: "μηνασ", ord: "πρωτοσ δευτεροσ τριτοσ τεταρτοσ πεμπτοσ εκτοσ εβδομοσ ογδοοσ ενατοσ δεκατοσ ενδεκατοσ δωδεκατοσ", df: "μερα ημερα μηνασ ερχεται ειναι την τον τη απο ακριβωσ",
      rw: "συνταγ* φαγητ* πιατ* κουζινα μαγειρ* τρωνε φαω",
      l: `mon = μηνεσ μηνων
week = μερεσ ημερεσ
season = εποχεσ εποχη = Άνοιξη, καλοκαίρι, φθινόπωρο και χειμώνας
planets = πλανητ*
continents = ηπειρο*
fruit = φρουτο φρουτα = +μήλα, αχλάδια, μπανάνες, πορτοκάλια, κεράσια, δαμάσκηνα, σταφύλια, φράουλες, ακτινίδια, πεπόνια
veg = λαχανικο λαχανικα = +καρότα, πατάτες, πιπεριές, αγγούρια, κολοκυθάκια, μπρόκολο, σπανάκι, πράσα, λάχανο, μελιτζάνες
sport = αθλημα αθληματα σπορ = +ποδόσφαιρο, τένις, κολύμβηση, τρέξιμο, ποδηλασία, χάντμπολ, μπάσκετ, βόλεϊ, γυμναστική, σκι
instr = οργανα_μουσικησ μουσικα_οργανα μουσικο_οργανο = +πιάνο, κιθάρα, βιολί, τσέλο, φλάουτο, τρομπέτα, σαξόφωνο, ντραμς, άρπα, μπουζούκι
jobs = επαγγελμα επαγγελματα = +γιατρός, δάσκαλος, μάγειρας, ηλεκτρολόγος, αστυνομικός, φούρναρης, νοσοκόμα, μηχανικός, αρχιτέκτονας, πωλήτρια
compass = σημεια_*_οριζοντα = Βορράς, ανατολή, νότος και δύση
vit = βιταμιν* = Είναι 13: A, C, D, E, K και οκτώ βιταμίνες του συμπλέγματος B, δηλαδή B1, B2, B3, B5, B6, B7, B9 και B12
organ = οργανα_*_σωματοσ οργανα_*_*_σωματοσ = +καρδιά, πνεύμονες, συκώτι, νεφρά, στομάχι, έντερο, εγκέφαλος, δέρμα, σπλήνα, πάγκρεας
cheese = τυρι τυρια = +φέτα, κασέρι, γραβιέρα, κεφαλοτύρι, μανούρι, χαλούμι, γκούντα, μοτσαρέλα, παρμεζάνα
pasta = ζυμαρικα_ειδη ειδη_ζυμαρικων
coffee = καφεδεσ ειδη_καφε = +ελληνικός, φραπέ, φρέντο εσπρέσο, φρέντο καπουτσίνο, εσπρέσο, καπουτσίνο, φίλτρου
cars = μαρκεσ_αυτοκινητων
trees = δεντρο δεντρα = +βελανιδιά, οξιά, σημύδα, σφεντάμι, φλαμουριά, καστανιά, πεύκο, έλατο, ελιά, πλάτανος
metals = μεταλλο μεταλλα = +σίδηρος, χαλκός, αλουμίνιο, χρυσός, ασήμι, μόλυβδος, ψευδάργυρος, κασσίτερος, νικέλιο, τιτάνιο
gems = πολυτιμοι_λιθοι πολυτιμουσ_λιθουσ πολυτιμεσ_πετρεσ = +διαμάντι, ρουμπίνι, ζαφείρι, σμαράγδι, αμέθυστος, τοπάζι, οπάλιο, ακουαμαρίνα, γρανάτης
pets = κατοικιδι* = +σκύλος, γάτα, κουνέλι, ινδικό χοιρίδιο, χάμστερ, παπαγαλάκι, ψάρια, χελώνα
animals = ζωο ζωα = +σκύλος, γάτα, άλογο, αγελάδα, ελέφαντας, λιοντάρι, αετός, δελφίνι, φίδι, βάτραχος
fingers = δαχτυλα δακτυλα χεριου = Αντίχειρας, δείκτης, μέσος, παράμεσος και μικρό δάχτυλο
school = μαθηματα_*_σχολειου μαθηματα_σχολειου σχολικα_μαθηματα = +γλώσσα, μαθηματικά, αγγλικά, βιολογία, ιστορία, γεωγραφία, φυσική, χημεία, μουσική, γυμναστική
rainbow = χρωματα_*_ουρανιου_τοξου ουρανιο_τοξο = Κόκκινο, πορτοκαλί, κίτρινο, πράσινο, μπλε, λουλακί και βιολετί
colors = χρωμα χρωματα = +κόκκινο, κίτρινο, μπλε, πράσινο, πορτοκαλί, μοβ, ροζ, καφέ, μαύρο, άσπρο, γκρι
count = μεχρι_το_δεκα ωσ_το_δεκα μεχρι_το_10 ωσ_το_10 = Ένα, δύο, τρία, τέσσερα, πέντε, έξι, επτά, οκτώ, εννέα, δέκα
even = ζυγοι_αριθμοι αρτιοι_αριθμοι = Όλοι οι αριθμοί που διαιρούνται ακριβώς με το δύο: 0, 2, 4, 6, 8, 10 και ούτω καθεξής
drinks = ποτο ποτα ροφημα ροφηματα = +νερό, τσάι, καφές, χυμός, γάλα, λεμονάδα, κακάο, μπίρα, κρασί
spices = μπαχαρικ* μυρωδικα = +αλάτι, πιπέρι, πάπρικα, κάρι, κανέλα, μοσχοκάρυδο, κύμινο, βασιλικός, ρίγανη, δεντρολίβανο
flowers = λουλουδι λουλουδια = +τριαντάφυλλο, τουλίπα, ηλίανθος, κρίνος, γαρίφαλο, νάρκισσος, μαργαρίτα, βιολέτα, ορχιδέα
r_gr = ελληνικ* ελλαδα = Μουσακάς, παστίτσιο, γεμιστά, γιουβέτσι, φασολάδα, τζατζίκι
r_it = ιταλικ* ιταλια = Λαζάνια, ριζότο, καρμπονάρα, πίτσα, τιραμισού
r_tr = τουρκικ* τουρκια = Κεφτέδες, μενεμέν, μπουρέκι, πιντέ, λαχματζούν
r_es = ισπανικ* ισπανια = Παέγια, γκασπάτσο, τορτίγια, τσούρος
r_fr = γαλλικ* γαλλια = Κις λορέν, ρατατούιγ, κρέπες, μους σοκολάτας
r_mx = μεξικανικ* μεξικο = Τάκος, μπουρίτο, γουακαμόλε, κεσαντίγιας
r_in = ινδικ* ινδια = Κάρι, νταλ, ναν, μπιριάνι
r_as = ασιατικ* ασια ιαπωνικ* ταιλανδεζικ* κινεζικ* = Σούσι, παντ τάι, ράμεν, τηγανητό ρύζι
r_de = γερμανικ* γερμανια = Γκούλας, σνίτσελ, πατατοκεφτέδες, λουκάνικα με λάχανο
r_pot = πατατα πατατεσ = Πατάτες φούρνου, πουρές, πατατοσαλάτα, πατατόσουπα
r_mince = κιμα κιμασ = Μπιφτέκια, μακαρόνια με κιμά, λαζάνια, παστίτσιο, γεμιστά
r_pasta = μακαρονια ζυμαρικα = Μακαρόνια με σάλτσα ντομάτας, λαζάνια, καρμπονάρα, παστίτσιο
r_rice = ρυζι = Ριζότο, σπανακόρυζο, γεμιστά, παέγια, ρυζόγαλο
r_chick = κοτοπουλο = Κοτόσουπα, κοτόπουλο με κάρι, κοτόπουλο στον φούρνο με πατάτες
r_kids = παιδι παιδια = Τηγανίτες, μακαρόνια με σάλτσα, κεφτεδάκια με πουρέ, πίτσα
r_veg = χορτοφαγικ* vegan νηστισιμ* χωρισ_κρεασ = Φακές, φασολάδα, μπριάμ, φαλάφελ, λαχανικά στον φούρνο
r_any = - = Ομελέτα, τηγανίτες, φακές, μακαρόνια με σάλτσα ντομάτας, κάρι`
    },
    es: {
      f: "cuerpo humano que cuales cual como se llaman llama son es hay existen los las el la lo un una unos unas todos todas algunos algunas algun alguna me nos por favor di dime decir decirme nombra nombrame nombrar puedes sabes conoces tienes livo hey tipos tipo clases nombres lista orden ano semana tiene del de en y a para con buena bueno facil rapida rapido rico rica tipico tipica tipicos algo idea ideas dame dar muestra cocinar cocino hago hacer puedo hoy cenar cena receta recetas comida comidas plato platos cocina mundo cuenta contar come diferentes",
      eg: "Por ejemplo {x}.", ask: "Pregúntame, por ejemplo: “{q}”", next: "Después de {a} viene {b}.", prev: "Antes de {a} viene {b}.", nth: "El mes número {n} es {b}.", after: "despues sigue", before: "antes", mw: "mes", ord: "primer* segundo tercer* cuarto quinto sexto septimo octavo noveno decimo undecimo duodecimo", df: "dia mes viene va es justo",
      rw: "receta* plato* cocin* comida* cena cenar come",
      l: `mon = mes meses
week = dias
season = estacion estaciones = Primavera, verano, otoño e invierno
planets = planeta*
continents = continente*
fruit = fruta frutas = +manzanas, peras, plátanos, naranjas, cerezas, ciruelas, uvas, fresas, kiwis, melones
veg = verdura verduras hortalizas = +zanahorias, patatas, pimientos, pepinos, calabacines, brócoli, espinacas, puerros, col, berenjenas
sport = deporte deportes = +fútbol, tenis, natación, atletismo, ciclismo, balonmano, baloncesto, voleibol, gimnasia, esquí
instr = instrumento* instrumentos_musicales = +piano, guitarra, violín, violonchelo, flauta, trompeta, saxofón, batería, arpa, acordeón
jobs = profesion profesiones oficios trabajos = +médica, profesor, cocinero, electricista, policía, panadera, enfermero, mecánica, arquitecto, dependienta
compass = puntos_cardinales = Norte, este, sur y oeste
vit = vitamina* = Son 13: A, C, D, E, K y ocho vitaminas B, es decir, B1, B2, B3, B5, B6, B7, B9 y B12
organ = organos organo organos_del_cuerpo organos_del_cuerpo_humano = +corazón, pulmones, hígado, riñones, estómago, intestinos, cerebro, piel, bazo, páncreas
cheese = queso quesos = +manchego, cabrales, mozzarella, parmesano, gouda, brie, camembert, feta
pasta = tipos_de_pasta
coffee = tipos_de_cafe cafes
cars = marcas_de_coche* marcas_de_auto* marcas_de_carro*
trees = arbol arboles = +roble, haya, abedul, arce, tilo, castaño, pino, abeto, olivo, sauce
metals = metal metales = +hierro, cobre, aluminio, oro, plata, plomo, zinc, estaño, níquel, titanio
gems = piedras_preciosas gemas = +diamante, rubí, zafiro, esmeralda, amatista, topacio, ópalo, aguamarina, turmalina, granate
pets = mascota mascotas = +perro, gato, conejo, cobaya, hámster, periquito, peces, tortuga
animals = animal animales = +perro, gato, caballo, vaca, elefante, león, águila, delfín, serpiente, rana
fingers = dedo dedos mano = Pulgar, índice, corazón, anular y meñique
school = asignaturas materias_escolares asignaturas_escolares = +lengua, matemáticas, inglés, biología, historia, geografía, física, química, arte, música
rainbow = colores_del_arcoiris colores_del_arco_iris arcoiris colores_*_*_arcoiris = Rojo, naranja, amarillo, verde, azul, añil y violeta
colors = color colores = +rojo, amarillo, azul, verde, naranja, morado, rosa, marrón, negro, blanco, gris
count = hasta_diez hasta_10 = Uno, dos, tres, cuatro, cinco, seis, siete, ocho, nueve, diez
even = numeros_pares numero_par = Todos los números que se dividen entre dos sin resto: 0, 2, 4, 6, 8, 10, etcétera
drinks = bebida bebidas = +agua, té, café, zumo, leche, limonada, chocolate caliente, cerveza, vino
spices = especia especias hierbas = +sal, pimienta, pimentón, curry, canela, nuez moscada, comino, albahaca, orégano, romero
flowers = flor flores = +rosa, tulipán, girasol, lirio, clavel, narciso, margarita, violeta, orquídea
r_gr = grieg* grecia = Musaka, tzatziki, gyros, souvlaki, ensalada griega
r_it = italian* italia = Lasaña, risotto, carbonara, pizza, tiramisú
r_tr = turc* turquia
r_es = espanol* espana = Paella, tortilla de patatas, gazpacho, croquetas
r_fr = frances* francia
r_mx = mexican* mexico
r_in = indi* india
r_as = asiatic* asia japones* tailandes* chin*
r_de = aleman* alemania = Gulash, rollitos de ternera, tortitas de patata, ensalada de patata
r_pot = patata patatas papas = Tortilla de patatas, puré, patatas al horno, ensalada de patata, sopa de patata
r_mince = carne_picada carne_molida = Albóndigas, boloñesa, lasaña, chili con carne, pimientos rellenos
r_pasta = pasta espaguetis macarrones = Pasta con tomate, lasaña, carbonara, pasta al horno, ensalada de pasta
r_rice = arroz = Risotto, arroz frito, paella, arroz con verduras, arroz con leche
r_chick = pollo = Sopa de pollo, curry de pollo, pollo al horno, pollo con verduras
r_kids = nino ninos = Tortitas, pasta con tomate, palitos de pescado con puré, pizza
r_veg = vegetarian* vegan* sin_carne = Sopa de lentejas, curry de verduras, falafel, verduras al horno, shakshuka
r_any = - = Tortilla, tortitas, sopa de lentejas, pasta con tomate, curry`
    },
    fr: {
      f: "corps humain quels quelles quel quelle qu'est-ce est sont il y a y-a-t-il existe existent existe-t-il que qui quoi comment s'appellent les la le l l' un une des de du d d' dans en et au aux pour avec tous toutes tout quelques me moi nous s'il vous plait te cite citez citer nomme nommez nommer dis dites dire donne donnez donner donne-moi donnez-moi dis-moi dites-moi cite-moi citez-moi peux-tu pouvez-vous connais-tu connaissez-vous tu connais livo hey types type sortes sorte noms liste ordre annee semaine bonne bon facile rapide delicieux typique typiques traditionnel quelque chose idee idees montre faire cuisiner je peux ce soir aujourd'hui diner recette recettes plat plats cuisine manger mange-t-on mange on monde compte comptez compter jusqu'a c'est quoi differents differentes",
      eg: "Par exemple {x}.", ask: "Demandez-moi par exemple : « {q} »", next: "Après {a} vient {b}.", prev: "Avant {a} vient {b}.", nth: "Le mois numéro {n} est {b}.", after: "apres", before: "avant", mw: "mois", ord: "premier deuxieme troisieme quatrieme cinquieme sixieme septieme huitieme neuvieme dixieme onzieme douzieme", df: "jour mois vient est juste",
      rw: "recette* plat plats cuisin* diner manger mange",
      l: `mon = mois
week = jours
season = saison saisons = Printemps, été, automne et hiver
planets = planete*
continents = continent*
fruit = fruit fruits = +pommes, poires, bananes, oranges, cerises, prunes, raisins, fraises, kiwis, melons
veg = legume legumes = +carottes, pommes de terre, poivrons, concombres, courgettes, brocoli, épinards, poireaux, chou, aubergines
sport = sport sports = +football, tennis, natation, course à pied, cyclisme, handball, basket, volley, gymnastique, ski
instr = instrument instruments instruments_de_musique = +piano, guitare, violon, violoncelle, flûte, trompette, saxophone, batterie, harpe, accordéon
jobs = metier metiers professions profession = +médecin, professeur, cuisinier, électricienne, policier, boulangère, infirmier, mécanicienne, architecte, vendeuse
compass = points_cardinaux = Nord, est, sud et ouest
vit = vitamine* = Il y en a 13 : A, C, D, E, K et huit vitamines B, soit B1, B2, B3, B5, B6, B7, B9 et B12
organ = organe organes organes_du_corps organes_du_corps_humain = +cœur, poumons, foie, reins, estomac, intestins, cerveau, peau, rate, pancréas
cheese = fromage fromages = +camembert, brie, comté, roquefort, reblochon, chèvre, munster, cantal, emmental
pasta = types_de_pates sortes_de_pates
coffee = types_de_cafe sortes_de_cafe cafes
cars = marques_de_voiture*
trees = arbre arbres = +chêne, hêtre, bouleau, érable, tilleul, châtaignier, épicéa, pin, sapin, saule
metals = metal metaux = +fer, cuivre, aluminium, or, argent, plomb, zinc, étain, nickel, titane
gems = pierres_precieuses = +diamant, rubis, saphir, émeraude, améthyste, topaze, opale, aigue-marine, tourmaline, grenat
pets = animaux_de_compagnie animaux_domestiques = +chien, chat, lapin, cochon d'Inde, hamster, perruche, poissons, tortue
animals = animal animaux = +chien, chat, cheval, vache, éléphant, lion, aigle, dauphin, serpent, grenouille
fingers = doigt doigts main = Pouce, index, majeur, annulaire et auriculaire
school = matieres_scolaires matieres_a_l'ecole = +français, mathématiques, anglais, biologie, histoire, géographie, physique, chimie, arts, musique
rainbow = couleurs_de_l'arc-en-ciel arc-en-ciel couleurs_*_arc-en-ciel = Rouge, orange, jaune, vert, bleu, indigo et violet
colors = couleur couleurs = +rouge, jaune, bleu, vert, orange, violet, rose, marron, noir, blanc, gris
count = jusqu'a_dix jusqu'a_10 = Un, deux, trois, quatre, cinq, six, sept, huit, neuf, dix
even = nombres_pairs nombre_pair = Tous les nombres qu'on divise par deux sans reste : 0, 2, 4, 6, 8, 10 et ainsi de suite
drinks = boisson boissons = +eau, thé, café, jus, lait, limonade, chocolat chaud, bière, vin
spices = epice epices herbes = +sel, poivre, paprika, curry, cannelle, muscade, cumin, basilic, origan, romarin
flowers = fleur fleurs = +rose, tulipe, tournesol, lys, œillet, jonquille, marguerite, violette, orchidée
r_gr = grec grecs grecque* grece = Moussaka, tzatziki, gyros, souvlaki, salade grecque
r_it = italien* italie = Lasagnes, risotto, carbonara, pizza, tiramisu
r_tr = turc turcs turque* turquie
r_es = espagnol* espagne
r_fr = francais* france = Quiche lorraine, ratatouille, crêpes, bœuf bourguignon, mousse au chocolat
r_mx = mexicain* mexique
r_in = indien* inde
r_as = asiatique* asie japonais* thai* chinois*
r_de = allemand* allemagne = Goulasch, paupiettes de bœuf, galettes de pommes de terre, salade de pommes de terre
r_pot = pomme_de_terre pommes_de_terre patates = Gratin dauphinois, purée, pommes de terre sautées, soupe, salade de pommes de terre
r_mince = viande_hachee = Boulettes, bolognaise, lasagnes, chili con carne, poivrons farcis
r_pasta = pates spaghettis = Pâtes à la sauce tomate, lasagnes, carbonara, gratin de pâtes, salade de pâtes
r_rice = riz = Risotto, riz sauté, paella, riz aux légumes, riz au lait
r_chick = poulet = Soupe de poulet, curry de poulet, poulet rôti, poulet aux légumes
r_kids = enfant enfants = Crêpes, pâtes à la sauce tomate, poisson pané avec purée, pizza
r_veg = vegetarien* vegan* vegetalien* sans_viande = Soupe de lentilles, curry de légumes, falafels, légumes au four, chakchouka
r_any = - = Omelette, crêpes, soupe de lentilles, pâtes à la sauce tomate, curry`
    },
    it: {
      f: "corpo umano uomo quali quale qual che cosa come si chiamano chiama sono e ci esistono c'e i gli le il lo la l' un uno una dei delle degli del della dell' di da d' in nel nell' nella tutti tutte alcuni alcune qualche mi ci per favore dimmi dire dirmi nomina nominami elenca elencami elencare puoi sai conosci livo hey tipi tipo nomi lista ordine anno settimana ha a con buona buono facile veloce gustosa gustoso tipico tipici tipica tradizionale qualcosa idea idee dammi mostrami cucinare cucino preparare faccio fare posso oggi stasera cena ricetta ricette piatto piatti cucina mangia mangiare mondo conta contare fino diversi",
      eg: "Per esempio {x}.", ask: "Chiedimi per esempio: “{q}”", next: "Dopo {a} viene {b}.", prev: "Prima di {a} viene {b}.", nth: "Il mese numero {n} è {b}.", after: "dopo", before: "prima", mw: "mese", ord: "primo secondo terzo quarto quinto sesto settimo ottavo nono decimo undicesimo dodicesimo", df: "giorno mese viene e subito",
      rw: "ricett* piatt* cucin* mangia* cena",
      l: `mon = mesi mese
week = giorni
season = stagione stagioni = Primavera, estate, autunno e inverno
planets = pianet*
continents = continent*
fruit = frutta frutto frutti = +mele, pere, banane, arance, ciliegie, prugne, uva, fragole, kiwi, meloni
veg = verdura verdure ortaggi = +carote, patate, peperoni, cetrioli, zucchine, broccoli, spinaci, porri, cavolo, melanzane
sport = sport = +calcio, tennis, nuoto, corsa, ciclismo, pallamano, pallacanestro, pallavolo, ginnastica, sci
instr = strumenti strumento strumenti_musicali = +pianoforte, chitarra, violino, violoncello, flauto, tromba, sassofono, batteria, arpa, fisarmonica
jobs = lavori mestieri professioni = +medico, insegnante, cuoco, elettricista, poliziotto, fornaia, infermiere, meccanica, architetto, commessa
compass = punti_cardinali = Nord, est, sud e ovest
vit = vitamin* = Sono 13: A, C, D, E, K e otto vitamine B, cioè B1, B2, B3, B5, B6, B7, B9 e B12
organ = organi organo organi_del_corpo organi_del_corpo_umano = +cuore, polmoni, fegato, reni, stomaco, intestino, cervello, pelle, milza, pancreas
cheese = formaggio formaggi = +mozzarella, parmigiano, pecorino, gorgonzola, provolone, taleggio, asiago, fontina
pasta = tipi_di_pasta formati_di_pasta
coffee = tipi_di_caffe = +espresso, macchiato, cappuccino, caffè lungo, ristretto, marocchino, caffè d'orzo
cars = marche_di_auto marche_di_macchine case_automobilistiche
trees = albero alberi = +quercia, faggio, betulla, acero, tiglio, castagno, abete, pino, ulivo, salice
metals = metallo metalli = +ferro, rame, alluminio, oro, argento, piombo, zinco, stagno, nichel, titanio
gems = pietre_preziose gemme = +diamante, rubino, zaffiro, smeraldo, ametista, topazio, opale, acquamarina, tormalina, granato
pets = animali_domestici animale_domestico = +cane, gatto, coniglio, porcellino d'India, criceto, pappagallino, pesci, tartaruga
animals = animale animali = +cane, gatto, cavallo, mucca, elefante, leone, aquila, delfino, serpente, rana
fingers = dita dito mano = Pollice, indice, medio, anulare e mignolo
school = materie_scolastiche materie = +italiano, matematica, inglese, biologia, storia, geografia, fisica, chimica, arte, musica
rainbow = colori_dell'arcobaleno arcobaleno colori_*_arcobaleno = Rosso, arancione, giallo, verde, blu, indaco e violetto
colors = colore colori = +rosso, giallo, blu, verde, arancione, viola, rosa, marrone, nero, bianco, grigio
count = fino_a_dieci fino_a_10 = Uno, due, tre, quattro, cinque, sei, sette, otto, nove, dieci
even = numeri_pari numero_pari = Tutti i numeri che si dividono per due senza resto: 0, 2, 4, 6, 8, 10 e così via
drinks = bevanda bevande = +acqua, tè, caffè, succo, latte, limonata, cioccolata calda, birra, vino
spices = spezie spezia erbe = +sale, pepe, paprica, curry, cannella, noce moscata, cumino, basilico, origano, rosmarino
flowers = fiore fiori = +rosa, tulipano, girasole, giglio, garofano, narciso, margherita, viola, orchidea
r_gr = grec* = Moussaka, tzatziki, gyros, souvlaki, insalata greca
r_it = italian* italia = Lasagne, risotto, carbonara, parmigiana, tiramisù
r_tr = turc* turchia
r_es = spagnol* spagna
r_fr = frances* francia
r_mx = messican* messico
r_in = indian* india
r_as = asiatic* asia giappones* thailandes* cines*
r_de = tedesc* germania = Gulasch, involtini di manzo, frittelle di patate, insalata di patate
r_pot = patata patate = Patate al forno, purè, zuppa di patate, insalata di patate, gnocchi
r_mince = carne_macinata macinato carne_trita = Polpette, ragù alla bolognese, lasagne, chili con carne, peperoni ripieni
r_pasta = pasta spaghetti = Pasta al pomodoro, lasagne, carbonara, pasta al forno, insalata di pasta
r_rice = riso = Risotto, riso saltato, paella, riso con verdure, arancini
r_chick = pollo = Brodo di pollo, pollo al curry, pollo al forno, pollo con verdure
r_kids = bambino bambini = Pancake, pasta al pomodoro, bastoncini di pesce con purè, pizza
r_veg = vegetarian* vegan* senza_carne = Zuppa di lenticchie, curry di verdure, falafel, verdure al forno, shakshuka
r_any = - = Frittata, pancake, zuppa di lenticchie, pasta al pomodoro, curry`
    },
    nl: {
      f: "mens menselijk lichaam welke welk wat hoe heten heet zijn is er bestaan bestaat de het een van in en alle enkele paar mij me ons alsjeblieft alstublieft noem noemen opnoemen noem_op op zeg zeggen vertel kun kan je jij u ken kent weet livo hey soorten soort namen lijst volgorde jaar week heeft hebben voor met uit goed goede makkelijk makkelijke snel snelle lekker lekkere typisch typische traditioneel iets idee ideeen geef geven laat zien koken maken maak ik vandaag vanavond avondeten recept recepten gerecht gerechten keuken eten eet men wereld tel tellen tot verschillende allemaal kook",
      eg: "Bijvoorbeeld {x}.", ask: "Vraag me bijvoorbeeld: “{q}”", next: "Na {a} komt {b}.", prev: "Voor {a} komt {b}.", nth: "Maand nummer {n} is {b}.", after: "na", before: "voor", mw: "maand", ord: "eerste tweede derde vierde vijfde zesde zevende achtste negende tiende elfde twaalfde", df: "dag maand komt is precies",
      rw: "recept* gerecht* koken kook keuken eten eet avondeten",
      l: `mon = maand maanden
week = dagen weekdagen
season = seizoen seizoenen jaargetijden = Lente, zomer, herfst en winter
planets = planeet planeten
continents = continent* werelddelen werelddeel
fruit = fruit fruitsoorten vruchten = +appels, peren, bananen, sinaasappels, kersen, pruimen, druiven, aardbeien, kiwi's, meloenen
veg = groente groenten groentesoorten = +wortels, aardappels, paprika, komkommer, courgette, broccoli, spinazie, prei, kool, aubergine
sport = sport sporten = +voetbal, tennis, zwemmen, hardlopen, wielrennen, handbal, basketbal, volleybal, turnen, schaatsen
instr = instrument instrumenten muziekinstrumenten = +piano, gitaar, viool, cello, fluit, trompet, saxofoon, drums, harp, accordeon
jobs = beroep beroepen = +arts, leraar, kok, elektricien, politieagent, bakker, verpleegkundige, monteur, architect, verkoper
compass = windrichting* windstreken = Noord, oost, zuid en west
vit = vitamine* = Er zijn er 13: A, C, D, E, K en acht B-vitamines, namelijk B1, B2, B3, B5, B6, B7, B9 en B12
organ = orgaan organen = +hart, longen, lever, nieren, maag, darmen, hersenen, huid, milt, alvleesklier
cheese = kaas kazen kaassoorten = +Goudse, Edammer, Leidse, geitenkaas, brie, camembert, mozzarella, Parmezaan, feta
pasta = pastasoorten
coffee = koffiesoorten = +espresso, cappuccino, latte macchiato, koffie verkeerd, americano, flat white
cars = automerk automerken
trees = boom bomen boomsoorten = +eik, beuk, berk, esdoorn, linde, kastanje, spar, den, wilg, populier
metals = metaal metalen = +ijzer, koper, aluminium, goud, zilver, lood, zink, tin, nikkel, titanium
gems = edelsteen edelstenen = +diamant, robijn, saffier, smaragd, amethist, topaas, opaal, aquamarijn, toermalijn, granaat
pets = huisdier huisdieren = +hond, kat, konijn, cavia, hamster, parkiet, vissen, schildpad
animals = dier dieren diersoorten = +hond, kat, paard, koe, olifant, leeuw, adelaar, dolfijn, slang, kikker
fingers = vinger vingers hand = Duim, wijsvinger, middelvinger, ringvinger en pink
school = schoolvak* = +Nederlands, wiskunde, Engels, biologie, geschiedenis, aardrijkskunde, natuurkunde, scheikunde, muziek, gym
rainbow = kleuren_*_*_regenboog regenboog regenboogkleuren = Rood, oranje, geel, groen, blauw, indigo en violet
colors = kleur kleuren = +rood, geel, blauw, groen, oranje, paars, roze, bruin, zwart, wit, grijs
count = tot_tien tot_10 = Een, twee, drie, vier, vijf, zes, zeven, acht, negen, tien
even = even_getallen even_getal = Alle getallen die je zonder rest door twee kunt delen: 0, 2, 4, 6, 8, 10 enzovoort
drinks = drank drankjes dranken = +water, thee, koffie, sap, melk, limonade, chocolademelk, bier, wijn
spices = kruiden specerijen = +zout, peper, paprika, kerrie, kaneel, nootmuskaat, komijn, basilicum, oregano, rozemarijn
flowers = bloem bloemen bloemsoorten = +roos, tulp, zonnebloem, lelie, anjer, narcis, madeliefje, viooltje, orchidee
r_gr = griek* = Moussaka, tzatziki, gyros, souvlaki, Griekse salade
r_it = italiaans* italie = Lasagne, risotto, carbonara, pizza, tiramisu
r_tr = turks* turkije
r_es = spaans* spanje
r_fr = frans* frankrijk
r_mx = mexicaans* mexico
r_in = indiaas* india
r_as = aziatisch* azie japans* thais* chinees* chinese*
r_de = duits* duitsland = Goulash, runderrollade, aardappelkoekjes, aardappelsalade
r_pot = aardappel aardappelen aardappels = Gebakken aardappels, puree, aardappelsoep, aardappelsalade, stamppot
r_mince = gehakt = Gehaktballen, bolognese, lasagne, chili con carne, gevulde paprika
r_pasta = pasta spaghetti = Pasta met tomatensaus, lasagne, carbonara, pasta uit de oven, pastasalade
r_rice = rijst = Risotto, gebakken rijst, paella, rijst met groente, rijstepap
r_chick = kip kipfilet = Kippensoep, kipcurry, kip uit de oven, kip met groente
r_kids = kind kinderen = Pannenkoeken, pasta met tomatensaus, vissticks met puree, pizza
r_veg = vegetarisch* vegan* veganistisch* zonder_vlees = Linzensoep, groentecurry, falafel, groente uit de oven, shakshuka
r_any = - = Omelet, pannenkoeken, linzensoep, pasta met tomatensaus, curry`
    },
    pl: {
      f: "czlowiek czlowieka jakie jaki jaka jakich co sa jest istnieja jak nazywaja sie nazywa wszystkie wszystkich kilka mi nam prosze wymien wymienic wymienisz podaj podac powiedz mozesz czy znasz wiesz livo hey rodzaje rodzaj typy nazwy lista kolejnosc roku rok tygodniu tygodnia tydzien ma maja w na z i do dla od dobry dobre latwy latwe szybki szybkie smaczny smaczne typowe typowy tradycyjne cos pomysl pomysly daj pokaz ugotowac gotowac zrobic moge mam dzis dzisiaj obiad kolacje kolacja przepis przepisy danie dania potrawy potrawa kuchnia kuchni jesc je swiecie policz rozne",
      eg: "Na przykład {x}.", ask: "Zapytaj mnie na przykład: „{q}”", next: "Następny w kolejności: {b}.", prev: "Poprzedni w kolejności: {b}.", nth: "Miesiąc numer {n} to {b}.", after: "po nastepuje", before: "przed", mw: "miesiac", ord: "pierwszy drugi trzeci czwarty piaty szosty siodmy osmy dziewiaty dziesiaty jedenasty dwunasty", df: "dzien miesiac jest przychodzi nastepuje",
      rw: "przepis* dani* potraw* kuchni* gotowac ugotowac obiad kolacj* jesc",
      l: `mon = miesiace miesiac miesiecy
week = dni
season = pory_roku pora_roku por_roku = Wiosna, lato, jesień i zima
planets = planet*
continents = kontynent*
fruit = owoc owoce = +jabłka, gruszki, banany, pomarańcze, wiśnie, śliwki, winogrona, truskawki, kiwi, melony
veg = warzywo warzywa = +marchew, ziemniaki, papryka, ogórki, cukinia, brokuły, szpinak, por, kapusta, bakłażan
sport = sport sporty dyscypliny_sportu = +piłka nożna, tenis, pływanie, bieganie, kolarstwo, piłka ręczna, koszykówka, siatkówka, gimnastyka, narciarstwo
instr = instrument instrumenty instrumenty_muzyczne = +fortepian, gitara, skrzypce, wiolonczela, flet, trąbka, saksofon, perkusja, harfa, akordeon
jobs = zawod zawody = +lekarka, nauczyciel, kucharz, elektryk, policjant, piekarz, pielęgniarka, mechanik, architekt, sprzedawczyni
compass = strony_swiata kierunki_swiata = Północ, wschód, południe i zachód
vit = witamin* = Jest ich 13: A, C, D, E, K i osiem witamin z grupy B, czyli B1, B2, B3, B5, B6, B7, B9 i B12
organ = narzady organy narzady_czlowieka = +serce, płuca, wątroba, nerki, żołądek, jelita, mózg, skóra, śledziona, trzustka
cheese = ser sery = +oscypek, twaróg, gouda, edamski, camembert, brie, mozzarella, parmezan, feta
pasta = rodzaje_makaronu makarony
coffee = rodzaje_kawy kawy
cars = marki_samochodow marki_aut
trees = drzewo drzewa = +dąb, buk, brzoza, klon, lipa, kasztanowiec, świerk, sosna, jodła, wierzba
metals = metal metale = +żelazo, miedź, aluminium, złoto, srebro, ołów, cynk, cyna, nikiel, tytan
gems = kamienie_szlachetne = +diament, rubin, szafir, szmaragd, ametyst, topaz, opal, akwamaryn, turmalin, granat
pets = zwierzeta_domowe zwierze_domowe = +pies, kot, królik, świnka morska, chomik, papużka, rybki, żółw
animals = zwierze zwierzeta = +pies, kot, koń, krowa, słoń, lew, orzeł, delfin, wąż, żaba
fingers = palce palcow palec dloni reki = Kciuk, palec wskazujący, środkowy, serdeczny i mały
school = przedmioty_szkolne przedmioty_w_szkole = +polski, matematyka, angielski, biologia, historia, geografia, fizyka, chemia, plastyka, muzyka
rainbow = kolory_teczy tecza teczy = Czerwony, pomarańczowy, żółty, zielony, niebieski, indygo i fioletowy
colors = kolor kolory = +czerwony, żółty, niebieski, zielony, pomarańczowy, fioletowy, różowy, brązowy, czarny, biały, szary
count = do_dziesieciu do_10 = Jeden, dwa, trzy, cztery, pięć, sześć, siedem, osiem, dziewięć, dziesięć
even = liczby_parzyste liczba_parzysta = Wszystkie liczby, które dzielą się przez dwa bez reszty: 0, 2, 4, 6, 8, 10 i tak dalej
drinks = napoj napoje = +woda, herbata, kawa, sok, mleko, lemoniada, kakao, piwo, wino
spices = przyprawa przyprawy ziola = +sól, pieprz, papryka, curry, cynamon, gałka muszkatołowa, kminek, bazylia, oregano, rozmaryn
flowers = kwiat kwiaty = +róża, tulipan, słonecznik, lilia, goździk, żonkil, stokrotka, fiołek, storczyk
r_gr = greck* grecji grecja = Musaka, tzatziki, gyros, souvlaki, sałatka grecka
r_it = wlosk* wloch* = Lasagne, risotto, carbonara, pizza, tiramisu
r_tr = tureck* turcj*
r_es = hiszpansk* hiszpani*
r_fr = francusk* francj*
r_mx = meksykansk* meksyk*
r_in = indyjsk* indi*
r_as = azjatyck* azj* japonsk* tajsk* chinsk*
r_de = niemieck* niemcz* = Gulasz, rolady wołowe, placki ziemniaczane, sałatka ziemniaczana
r_pot = ziemniak* = Placki ziemniaczane, purée, zupa ziemniaczana, sałatka ziemniaczana, ziemniaki z piekarnika
r_mince = miesem_mielonym mieso_mielone miesa_mielonego mielone = Kotlety mielone, bolognese, lasagne, chili con carne, faszerowana papryka
r_pasta = makaron* spaghetti = Makaron z sosem pomidorowym, lasagne, carbonara, zapiekanka makaronowa, sałatka makaronowa
r_rice = ryz ryzem ryzu = Risotto, ryż smażony, paella, ryż z warzywami, ryż na mleku
r_chick = kurczak* = Rosół, curry z kurczakiem, pieczony kurczak, kurczak z warzywami
r_kids = dziecka dzieci dziecko = Naleśniki, makaron z sosem pomidorowym, paluszki rybne z purée, pizza
r_veg = wegetarian* wegansk* bez_miesa = Zupa z soczewicy, curry warzywne, falafel, pieczone warzywa, szakszuka
r_any = - = Omlet, naleśniki, zupa z soczewicy, makaron z sosem pomidorowym, curry`
    },
    pt: {
      f: "corpo humano quais qual que o os a as como se chamam chama sao e ha existem um uma uns umas todos todas alguns algumas algum alguma me nos por favor diz diga dizer diz-me diga-me dizer-me nomeia nomeie enumera enumere podes pode sabes sabe conheces conhece livo hey tipos tipo nomes lista ordem ano semana tem do da dos das de em no na para com bom boa facil rapida rapido saboroso tipico tipica tipicos tradicional algo ideia ideias da-me de-me mostra mostre cozinhar cozinho fazer faco posso hoje jantar receita receitas prato pratos comida cozinha come mundo conta conte contar ate diferentes",
      eg: "Por exemplo {x}.", ask: "Pergunte-me, por exemplo: “{q}”", next: "Depois de {a} vem {b}.", prev: "Antes de {a} vem {b}.", nth: "O mês número {n} é {b}.", after: "depois segue", before: "antes", mw: "mes", ord: "primeiro segundo terceiro quarto quinto sexto setimo oitavo nono decimo undecimo duodecimo", df: "dia mes vem e logo",
      rw: "receita* prato* comida cozinh* jantar come",
      l: `mon = mes meses
week = dias
season = estacao estacoes estacoes_do_ano = Primavera, verão, outono e inverno
planets = planeta*
continents = continente*
fruit = fruta frutas frutos = +maçãs, peras, bananas, laranjas, cerejas, ameixas, uvas, morangos, kiwis, melões
veg = legume legumes hortalicas vegetais = +cenouras, batatas, pimentos, pepinos, courgettes, brócolos, espinafres, alho-francês, couve, beringelas
sport = desporto desportos esportes = +futebol, ténis, natação, corrida, ciclismo, andebol, basquetebol, voleibol, ginástica, surf
instr = instrumento* instrumentos_musicais = +piano, guitarra, violino, violoncelo, flauta, trompete, saxofone, bateria, harpa, acordeão
jobs = profissao profissoes = +médica, professor, cozinheiro, eletricista, polícia, padeira, enfermeiro, mecânica, arquiteto, vendedora
compass = pontos_cardeais = Norte, este, sul e oeste
vit = vitamina* = São 13: A, C, D, E, K e oito vitaminas B, ou seja, B1, B2, B3, B5, B6, B7, B9 e B12
organ = orgao orgaos orgaos_do_corpo orgaos_do_corpo_humano = +coração, pulmões, fígado, rins, estômago, intestinos, cérebro, pele, baço, pâncreas
cheese = queijo queijos = +queijo da Serra, Azeitão, São Jorge, mozzarella, parmesão, gouda, brie, camembert, feta
pasta = tipos_de_massa
coffee = tipos_de_cafe cafes
cars = marcas_de_carro* marcas_de_automove*
trees = arvore arvores = +carvalho, faia, bétula, bordo, tília, castanheiro, pinheiro, abeto, oliveira, sobreiro
metals = metal metais = +ferro, cobre, alumínio, ouro, prata, chumbo, zinco, estanho, níquel, titânio
gems = pedras_preciosas = +diamante, rubi, safira, esmeralda, ametista, topázio, opala, água-marinha, turmalina, granada
pets = animais_de_estimacao animal_de_estimacao = +cão, gato, coelho, porquinho-da-índia, hamster, periquito, peixes, tartaruga
animals = animal animais = +cão, gato, cavalo, vaca, elefante, leão, águia, golfinho, cobra, rã
fingers = dedo dedos mao = Polegar, indicador, médio, anelar e mindinho
school = disciplinas_escolares disciplinas_da_escola disciplinas = +português, matemática, inglês, biologia, história, geografia, física, química, artes, música
rainbow = cores_do_arco-iris arco-iris cores_do_arco_iris = Vermelho, laranja, amarelo, verde, azul, anil e violeta
colors = cor cores = +vermelho, amarelo, azul, verde, laranja, roxo, rosa, castanho, preto, branco, cinzento
count = ate_dez ate_10 = Um, dois, três, quatro, cinco, seis, sete, oito, nove, dez
even = numeros_pares numero_par = Todos os números que se dividem por dois sem resto: 0, 2, 4, 6, 8, 10 e assim por diante
drinks = bebida bebidas = +água, chá, café, sumo, leite, limonada, chocolate quente, cerveja, vinho
spices = especiaria especiarias ervas = +sal, pimenta, colorau, caril, canela, noz-moscada, cominhos, manjericão, orégãos, alecrim
flowers = flor flores = +rosa, tulipa, girassol, lírio, cravo, narciso, margarida, violeta, orquídea
r_gr = greg* grecia = Moussaka, tzatziki, gyros, souvlaki, salada grega
r_it = italian* italia = Lasanha, risoto, carbonara, pizza, tiramisu
r_tr = turc* turquia
r_es = espanh* espanha
r_fr = frances* franca
r_mx = mexican* mexico
r_in = indian* india
r_as = asiatic* asia japones* tailandes* chines*
r_de = alema* alemao alemanha = Goulash, rolinhos de vaca, panquecas de batata, salada de batata
r_pot = batata batatas = Batatas assadas, puré, sopa de batata, salada de batata, batatas a murro
r_mince = carne_picada = Almôndegas, bolonhesa, lasanha, chili com carne, pimentos recheados
r_pasta = massa esparguete = Massa com molho de tomate, lasanha, carbonara, massa no forno, salada de massa
r_rice = arroz = Risoto, arroz de tomate, paelha, arroz com legumes, arroz doce
r_chick = frango galinha = Canja, caril de frango, frango assado, frango com legumes
r_kids = crianca criancas = Panquecas, massa com molho de tomate, douradinhos com puré, pizza
r_veg = vegetarian* vegan* sem_carne = Sopa de lentilhas, caril de legumes, falafel, legumes no forno, shakshuka
r_any = - = Omelete, panquecas, sopa de lentilhas, massa com molho de tomate, caril`
    },
    tr: {
      f: "insan insanin insanda vucudunda hangi hangileri ne neler nedir nelerdir var vardir mi misin adlari isimleri adi ismi bana bize lutfen say sayar sayabilir soyle soyler soyleyebilir listele listeler biliyor musun biliyorsun livo hey tum butun birkac bazi bir cesit cesitleri cesidi tur turleri turu yilin yil haftanin hafta sirasi sirayla olan ve icin ile kolay hizli lezzetli guzel tipik geleneksel baska fikir fikri fikirleri ver verir verebilir oner onerir onerebilir goster yapabilirim yapayim pisirebilirim pisireyim bugun aksam yemegi yemek yemekleri yemegi tarif tarifi tarifleri mutfagi mutfagindan yenir dunyada dunyadaki kadar olarak onerisi",
      eg: "Örneğin {x}.", ask: "Bana örneğin şunu sor: “{q}”", next: "Sıradaki: {b}.", prev: "Bir önceki: {b}.", nth: "{n}. ay {b}.", after: "sonra sonraki", before: "once onceki", mw: "ay", ord: "birinci ikinci ucuncu dorduncu besinci altinci yedinci sekizinci dokuzuncu onuncu on_birinci on_ikinci", df: "gun ay gelir hangi hangisi gunu ayi hemen",
      rw: "tarif* yemek* yemeg* mutfa* pisir* yenir",
      l: `mon = aylar aylari aylarin aylarini
week = gunler gunleri gunlerini
season = mevsim* = İlkbahar, yaz, sonbahar ve kış
planets = gezegen*
continents = kita kitalar kitalari
fruit = meyve meyveler meyveleri = +elma, armut, muz, portakal, kiraz, erik, üzüm, çilek, kivi, kavun
veg = sebze sebzeler sebzeleri = +havuç, patates, biber, salatalık, kabak, brokoli, ıspanak, pırasa, lahana, patlıcan
sport = spor sporlar sporlari spor_dallari = +futbol, tenis, yüzme, koşu, bisiklet, hentbol, basketbol, voleybol, jimnastik, kayak
instr = enstruman* calgi* muzik_aletleri = +piyano, gitar, keman, çello, flüt, trompet, saksafon, davul, arp, bağlama
jobs = meslek* = +doktor, öğretmen, aşçı, elektrikçi, polis, fırıncı, hemşire, tamirci, mimar, satıcı
compass = yonler yonleri ana_yonler = Kuzey, doğu, güney ve batı
vit = vitamin* = 13 tane: A, C, D, E, K ve sekiz B vitamini, yani B1, B2, B3, B5, B6, B7, B9 ve B12
organ = organlar organlari organlarimiz = +kalp, akciğer, karaciğer, böbrek, mide, bağırsak, beyin, deri, dalak, pankreas
cheese = peynir peynirler peynirleri = +beyaz peynir, kaşar, tulum, lor, hellim, ezine, gouda, mozzarella, parmesan
pasta = makarna_cesitleri makarna_turleri
coffee = kahve_cesitleri kahve_turleri = +Türk kahvesi, espresso, cappuccino, latte macchiato, americano, filtre kahve
cars = araba_markalari otomobil_markalari
trees = agac agaclar agaclari = +meşe, kayın, huş, akçaağaç, ıhlamur, kestane, ladin, çam, köknar, söğüt
metals = metal metaller metalleri = +demir, bakır, alüminyum, altın, gümüş, kurşun, çinko, kalay, nikel, titanyum
gems = degerli_taslar degerli_taslari = +elmas, yakut, safir, zümrüt, ametist, topaz, opal, akuamarin, turmalin, granat
pets = evcil_hayvan* = +köpek, kedi, tavşan, kobay, hamster, muhabbet kuşu, balık, kaplumbağa
animals = hayvan hayvanlar hayvanlari = +köpek, kedi, at, inek, fil, aslan, kartal, yunus, yılan, kurbağa
fingers = parmak* elin eldeki = Başparmak, işaret parmağı, orta parmak, yüzük parmağı ve serçe parmak
school = okul_dersleri dersler = +Türkçe, matematik, İngilizce, biyoloji, tarih, coğrafya, fizik, kimya, resim, müzik
rainbow = gokkusagi* gokkusaginin_renkleri = Kırmızı, turuncu, sarı, yeşil, mavi, lacivert ve mor
colors = renk renkler renkleri = +kırmızı, sarı, mavi, yeşil, turuncu, mor, pembe, kahverengi, siyah, beyaz, gri
count = ona_kadar 10'a_kadar = Bir, iki, üç, dört, beş, altı, yedi, sekiz, dokuz, on
even = cift_sayilar cift_sayi = İkiye kalansız bölünen bütün sayılar: 0, 2, 4, 6, 8, 10 ve devamı
drinks = icecek* = +su, çay, kahve, meyve suyu, süt, limonata, ayran, bira, şarap
spices = baharat* = +tuz, karabiber, pul biber, köri, tarçın, muskat, kimyon, fesleğen, kekik, biberiye
flowers = cicek cicekler cicekleri = +gül, lale, ayçiçeği, zambak, karanfil, nergis, papatya, menekşe, orkide
r_gr = yunan* = Musakka, cacık, gyros, souvlaki, Yunan salatası
r_it = italyan* italya = Lazanya, risotto, carbonara, pizza, tiramisu
r_tr = turk* turkiye = Köfte, menemen, karnıyarık, mercimek çorbası, börek
r_es = ispanyol* ispanya
r_fr = fransiz* fransa
r_mx = meksika*
r_in = hint* hindistan
r_as = asya* japon* tayland* cin
r_de = alman* almanya = Gulaş, sığır rulosu, patates mücveri, patates salatası
r_pot = patates patatesli patatesle = Fırında patates, patates püresi, patates çorbası, patates salatası
r_mince = kiyma kiymali kiymayla = Köfte, bolonez, lazanya, karnıyarık, biber dolması
r_pasta = makarna makarnali makarnayla spagetti = Domates soslu makarna, lazanya, carbonara, fırında makarna, makarna salatası
r_rice = pirinc pirincle pirincli = Pilav, risotto, kızarmış pilav, dolma, sütlaç
r_chick = tavuk tavuklu tavukla = Tavuk çorbası, körili tavuk, fırında tavuk, sebzeli tavuk
r_kids = cocuk cocuklar cocuklara = Krep, domates soslu makarna, köfte ve püre, pizza
r_veg = vejetaryen vegan etsiz = Mercimek çorbası, sebzeli köri, falafel, fırında sebze, menemen
r_any = - = Omlet, krep, mercimek çorbası, domates soslu makarna, köfte`
    }
  };
  var LOC = { de: "de-DE", en: "en-GB", el: "el-GR", es: "es-ES", fr: "fr-FR", it: "it-IT", nl: "nl-NL", pl: "pl-PL", pt: "pt-PT", tr: "tr-TR" };
  var made = {};
  function cap(s) { return s.charAt(0).toLocaleUpperCase(LOC[LANG]) + s.slice(1); }
  // Griechisch: Das Gerät nennt Monate nur im Genitiv ("Ιουλίου")
  var EL = "Ιανουάριος Φεβρουάριος Μάρτιος Απρίλιος Μάιος Ιούνιος Ιούλιος Αύγουστος Σεπτέμβριος Οκτώβριος Νοέμβριος Δεκέμβριος".split(" ");
  function names(kind) { // Monate (Januar …) und Wochentage (Montag …) aus dem Gerät
    if (LANG === "el" && kind === "mon") return EL.slice();
    var o = kind === "mon" ? { month: "long", timeZone: "UTC" } : { weekday: "long", timeZone: "UTC" }, f = new Intl.DateTimeFormat(LOC[LANG], o), r = [];
    for (var i = 0; i < (kind === "mon" ? 12 : 7); i++) r.push(f.format(new Date(kind === "mon" ? Date.UTC(2024, i, 15) : Date.UTC(2024, 0, 1 + i)))); // 1.1.2024 war ein Montag
    return r;
  }
  function src(list) {
    return list.trim().split(/\s+/).map(function (w) { return w.replace(/[.+?()[\]{}|\\^$]/g, "\\$&").replace(/\*/g, "\\S*").replace(/_/g, " "); }).sort(function (a, b) { return b.split(" ").length - a.split(" ").length || b.length - a.length; }).join("|");
  }
  function rx(list) { return new RegExp("(^|\\s)(?:" + src(list) + ")(?=\\s|$)", "g"); }
  function use(norm) {
    if (!made[LANG]) {
      var d = D[LANG], m = made[LANG] = { d: d, fill: {}, t: [] };
      d.f.split(/\s+/).forEach(function (w) { m.fill[w] = 1; });
      d.l.split("\n").forEach(function (z) { var p = z.split(" = "); if (p.length > 1 || / =$/.test(z)) m.t.push({ k: p[0].trim(), rx: p[1].trim() === "-" ? null : rx(p[1]), a: p.slice(2).join(" = ").trim() || ALL[p[0].trim()] || "" }); });
      m.rw = rx(d.rw); m.after = rx(d.after); m.before = rx(d.before); m.mw = rx(d.mw); m.df = {};
      (d.df + " " + d.f).split(/\s+/).forEach(function (w) { m.df[w] = 1; });
      m.ord = d.ord.split(/\s+/).map(function (w) { return rx(w); });
      m.near = ["mon", "week"].map(function (k) {
        return names(k).map(function (n, i) { var p = norm(n); return { i: i, n: n, len: p.length, rx: new RegExp("(^|\\s)" + (p.length < 5 ? p : p.slice(0, Math.max(4, p.length - 2))).replace(/[-.]/g, "\\$&") + (p.length < 5 ? "\\S{0,3}" : "\\S*") + "(?=\\s|$)", "g") }; }).sort(function (a, b) { return b.len - a.len; });
      });
    }
    return made[LANG];
  }
  function has(r, q) { r.lastIndex = 0; return r.test(q); }
  function rest(q, fill) { return q.split(/\s+/).some(function (w) { return w && !fill[w]; }); }

  // s = simple(text), plain = greeting.js plain, entry(nr) = Eintrag im Katalog. Ergebnis: { t } oder { nr }, null = keine Aufzählung
  window.livoListe = function (s, plain, entry) {
    var kit = window.livoHelpKit; if (!D[LANG] || !kit) return null;
    var norm = function (x) { return kit.norm(plain(x)); }, m = use(norm), d = m.d;
    var q = kit.norm(s).replace(/ß/g, "ss").replace(/[^\p{L}\d'\s-]+/gu, " ").replace(/\s+/g, " ").trim(), n = q.split(" ").length, i, x, w;
    if (!q || q.length > 90 || n > 12 || kit.use().why.test(q)) return null;
    if (LANG === "fr" || LANG === "it") q = q.replace(/(^|\s)(?:l|d|dell|nell)'(?=\S)/g, "$1").replace(/\s+/g, " ");
    // "Was kommt nach Dienstag?", "Welcher Monat kommt vor Mai?"
    var after = has(m.after, q), before = has(m.before, q);
    if (after !== before && n > 2) for (i = 0; i < 2; i++) {
      x = m.near[i].filter(function (z) { return has(z.rx, q); })[0];
      if (x && m.near[1 - i].some(function (z) { return z.len > x.len && has(z.rx, q); })) continue;
      if (!x || rest(q.replace(x.rx, " ").replace(m.after, " ").replace(m.before, " "), m.df)) continue;
      var L = names(i ? "week" : "mon"), size = L.length;
      return { t: window.livoKit.fill(after ? d.next : d.prev, { a: x.n, b: L[(x.i + (after ? 1 : size - 1)) % size] }) };
    }
    // "Welcher Monat ist der siebte?", "Wie heißt der 7. Monat?"
    if (n > 2 && has(m.mw, q)) { // nicht "3 Monate", "in 3 Monaten"
      var nr = 0, num = (LANG === "fr" ? /(?:^|\s)(\d{1,2})(?:e|eme)(?=\s|$)/ : /(?:^|\s)(\d{1,2})(?=\s|$)/).exec(q);
      w = q.replace(m.mw, " ");
      if (num) { nr = +num[1]; w = w.replace(num[0], " "); } else for (i = 11; i >= 0 && !nr; i--) if (has(m.ord[i], w)) { nr = i + 1; w = w.replace(m.ord[i], " "); }
      if (nr > 0 && nr < 13 && !rest(w, m.df)) return { t: window.livoKit.fill(d.nth, { n: nr, b: names("mon")[nr - 1] }) };
    }
    var cook = has(m.rw, q);
    for (i = 0; i < m.t.length; i++) {
      x = m.t[i];
      var food = x.k.indexOf("r_") === 0;
      if (food ? !cook : cook) continue;
      if (x.rx && !has(x.rx, q)) continue;
      w = x.rx ? q.replace(x.rx, " ").replace(x.rx, " ") : q;
      if (x.k === "week" && /(^|\s)(jahr\S*|years?|χρον\S*|ετουσ|anos?|ans?|annees?|anno|jaar|rok\S*|yil\S*)(\s|$)/.test(q)) continue; // "Tage im Jahr"
      if (food && /^(wie|how|come|πωσ|jak|como|comment|hoe)(\s|$)|(^|\s)nasil(\s|$)/.test(q)) continue; // "Wie koche ich Reis?" fragt nach der Anleitung
      if (rest(food ? w.replace(m.rw, " ") : w, m.fill)) continue;
      if (!food && n < 2) continue; // einzelnes Wort: erst die eigenen Fristen
      if (x.k === "r_any" && !/(^|\s)(rezepte?n?|recipes?|συνταγ(η|εσ)|recetas?|recettes?|ricett[ae]|recept(en)?|przepis[yu]?|receitas?|tarif(i|ler|leri)?)(\s|$)/.test(q)) continue;
      if (x.k === "mon" || x.k === "week") { var N = names(x.k), last = N.pop(); return { k: x.k, t: cap(N.join(", ")) + ", " + last + "." }; }
      if (/^\d+$/.test(x.a)) return { nr: +x.a };
      if (!x.a) return null;
      if (food) {
        var e = null, low = x.a !== ALL[x.k] && LANG !== "de" ? x.a.charAt(0).toLocaleLowerCase(LOC[LANG]) + x.a.slice(1) : x.a;
        (RID[x.k] || []).some(function (id) { return (e = entry(id)); }); return { k: x.k, t: window.livoKit.fill(d.eg, { x: low }) + (e ? " " + window.livoKit.fill(d.ask, { q: e.f[0] }) : "") };
      }
      return { k: x.k, t: x.a.charAt(0) === "+" ? window.livoKit.fill(d.eg, { x: x.a.slice(1) }) : x.a + "." };
    }
    return null;
  };
})();
