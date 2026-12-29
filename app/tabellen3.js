// heylivo: dritte Reihe fester Tabellen für "Frag Livo" in 10 Sprachen (seit 30.12.2026) - auf dem Gerät:
//   Tiere: Gewicht, Tempo, Tragzeit und Brutzeit ("Wie schwer ist ein Nashorn?"), Lebensmittel: Kalorien, Eiweiß, Zucker, Koffein,
//   Stoffe: Schmelzpunkt, Siedepunkt, Dichte ("Bei wie viel Grad schmilzt Gold?"). Es muss der ganze Satz passen, sonst null.
// Braucht dinge.js, dinge7.js und tabellen2.js davor (Namen und Hilfen). Test: automation/fragen/tabellen3.test.mjs
(function (root) {
  var ORDER = "de en el es fr it nl pl pt tr".split(" ");
  // deutsche Einzahl | Gewicht (g, k = Kilo, t = Tonnen) | Tempo km/h | Tragzeit (d, m) oder Brutzeit (b = Tage)
  var TIER = `Hund||50|63d
Katze|3.5–5k|48|65d
Pferd|400–700k|60|11m
Kuh|500–800k|40|9m
Schwein|150–300k|17|115d
Schaf|45–100k|40|5m
Ziege|30–90k||5m
Esel|150–300k|50|12m
Hase|3–5k|70|42d
Kaninchen|1–5k|50|31d
Hamster|20–150g||16–22d
Maus|15–30g|13|20d
Ratte|200–500g|13|22d
Igel|600–1200g||35d
Fuchs|5–10k|50|52d
Wolf|30–50k|60|63d
Bär|100–350k|50|
Löwe|120–230k|80|110d
Tiger|100–260k|60|105d
Elefant|3–6t|40|22m
Giraffe|800–1200k|55|15m
Zebra|200–400k|65|12m
Nilpferd|1.5–3t|30|8m
Kamel|400–700k|65|13m
Eichhörnchen|200–400g||38d
Reh|15–30k|60|
Fledermaus|5–40g||
Känguru|20–90k|60|33d
Schnabeltier|1–2.5k||
Delfin|150–300k|35|12m
Robbe|60–170k||
Eisbär|150–700k|40|
Panda|80–125k||
Nashorn|1–2.5t|50|15–16m
Leopard|30–80k|58|90–105d
Gepard|35–65k|93|93d
Gorilla|70–200k|40|8.5m
Schimpanse|30–60k|40|8m
Koala|5–12k||35d
Waschbär|4–9k|24|63d
Dachs|8–15k|30|
Maulwurf|60–120g||28d
Wildschwein|50–150k|40|115d
Hirsch|100–250k|60|8m
Elch|300–600k|55|8m
Rentier|60–180k|60|7–8m
Otter|6–12k||60d
Biber|18–30k||105d
Luchs|15–30k||70d
Meerschweinchen|700–1200g||68d
Faultier|4–8k|0.2|
Lama|110–200k||11–12m
Flamingo|2–4k|60|29b
Pfau|3–6k||28b
Rabe|800–1500g||20b
Krähe|400–600g||18b
Spatz|25–35g||12b
Amsel|80–120g||13b
Specht|70–100g||11b
Schwalbe|15–25g||15b
Möwe|||24–27b
Kolibri|2–20g||16b
Oktopus|3–10k||
Lachs|3–10k||
Huhn|1.5–4k|14|21b
Ente|800–1400g||28b
Gans|3–8k||30b
Schwan|8–12k||36b
Pinguin|1–40k||33–65b
Strauß|100–150k|70|42b
Adler|3–6k||43b
Taube|250–400g||18b
Storch|2.5–4.5k||33b
Krokodil|200–500k|15|90b
Biene|0.1g|30|
Libelle||50|`;
  // Kilokalorien | Eiweiß | Zucker, je 100 g (* = je 100 ml) | Name in ORDER, / = andere Namen, - = gibt es dort nicht
  var ESSEN = `160|2|0.7|Avocado|avocado|αβοκάντο|aguacate|avocat|avocado|avocado|awokado|abacate|avokado
52|0.3|10|Apfel/Äpfel|apple|μήλο|manzana|pomme|mela|appel|jabłko|maçã|elma
95|1.1|17|Banane|banana|μπανάνα|plátano/banana|banane|banana|banaan/bananen|banan|banana|muz
47|1|9|Orange/Apfelsine|orange|πορτοκάλι|naranja|orange|arancia/arance|sinaasappel|pomarańcza|laranja|portakal
32|0.7|5|Erdbeeren|strawberries/strawberry|φράουλες|fresas|fraises|fragole/fragola|aardbeien/aardbei|truskawki|morangos|çilek
69|0.7|15|Weintrauben/Trauben|grapes|σταφύλια|uvas|raisin/raisins|uva|druiven|winogrona|uvas|üzüm
30|0.6|6|Wassermelone|watermelon|καρπούζι|sandía|pastèque|anguria/cocomero|watermeloen|arbuz|melancia|karpuz
57|0.4|10|Birne|pear|αχλάδι|pera|poire|pera/pere|peer/peren|gruszka|pera|armut
40|0.9|8|Pfirsich|peach|ροδάκινο|melocotón|pêche|pesca/pesche|perzik|brzoskwinia|pêssego|şeftali
63|1|13|Kirschen|cherries/cherry|κεράσια|cerezas|cerises|ciliegie/ciliegia|kersen|czereśnie|cerejas|kiraz
50|0.5|10|Ananas|pineapple|ανανάς|piña|ananas|ananas|ananas|ananas|ananás/abacaxi|ananas
60|0.8|14|Mango|mango|μάνγκο|mango|mangue|mango|mango|mango|manga|mango
61|1.1|9|Kiwi|kiwi|ακτινίδιο|kiwi|kiwi|kiwi|kiwi|kiwi|kiwi|kivi
57|0.7|10|Heidelbeeren/Blaubeeren|blueberries/blueberry|μύρτιλα|arándanos|myrtilles|mirtilli|blauwe bessen/bosbessen|borówki|mirtilos|yaban mersini
52|1.2|4|Himbeeren|raspberries/raspberry|σμέουρα/βατόμουρα|frambuesas|framboises|lamponi|frambozen|maliny|framboesas|ahududu
29|1.1|2.5|Zitrone|lemon|λεμόνι|limón|citron|limone|citroen|cytryna|limão|limon
46|0.7|10|Pflaumen|plums|δαμάσκηνα|ciruelas|prunes|prugne/prugna|pruimen/pruim|śliwki|ameixas|erik
74|0.8|16|Feigen|figs|σύκα|higos|figues|fichi/fico|vijgen/vijg|figi|figos|incir
280|2.5|65|Datteln|dates|χουρμάδες|dátiles|dattes|datteri|dadels|daktyle|tâmaras|hurma
300|3|60|Rosinen|raisins|σταφίδες|pasas/uvas pasas|raisins secs|uvetta/uva passa|rozijnen|rodzynki|passas/uvas passas|kuru üzüm
75|2|1|Kartoffeln (gekocht)|potatoes/potato (boiled)|πατάτες (βραστές)|patatas (cocidas)|pommes de terre (cuites)|patate (lesse)|aardappelen (gekookt)/aardappels|ziemniaki (gotowane)|batatas (cozidas)|patates (haşlanmış)
130|2.7|0|Reis (gekocht)|rice (cooked)|ρύζι (βρασμένο)|arroz (cocido)|riz (cuit)|riso (cotto)|rijst (gekookt)|ryż (gotowany)|arroz (cozido)|pirinç pilavı/pirinç/pilav
155|5.5|0.6|Nudeln (gekocht)/Pasta/Spaghetti|pasta (cooked)/noodles/spaghetti|μακαρόνια (βρασμένα)/ζυμαρικά|pasta (cocida)/espaguetis/macarrones|pâtes (cuites)/spaghettis|pasta (cotta)/spaghetti|pasta (gekookt)/spaghetti|makaron (gotowany)/spaghetti|massa (cozida)/esparguete|makarna (haşlanmış)
240|8||Brot|bread|ψωμί|pan|pain|pane|brood|chleb|pão|ekmek
370|13|1|Haferflocken|oats/oatmeal|βρώμη|avena/copos de avena|flocons d'avoine/avoine|avena/fiocchi d'avena|havermout|płatki owsiane|aveia/flocos de aveia|yulaf/yulaf ezmesi
115|9|2|Linsen (gekocht)|lentils (cooked)|φακές (βρασμένες)|lentejas (cocidas)|lentilles (cuites)|lenticchie (cotte)|linzen (gekookt)|soczewica (gotowana)|lentilhas (cozidas)|mercimek (haşlanmış)
160|9|5|Kichererbsen (gekocht)|chickpeas (cooked)|ρεβίθια (βρασμένα)|garbanzos (cocidos)|pois chiches (cuits)|ceci (cotti)|kikkererwten (gekookt)|ciecierzyca (gotowana)|grão-de-bico (cozido)|nohut (haşlanmış)
18|0.9|3|Tomaten|tomatoes/tomato|ντομάτες|tomates|tomates|pomodori|tomaten/tomaat|pomidory|tomates|domates
15|0.7|2|Gurke|cucumber|αγγούρι|pepino|concombre|cetriolo|komkommer|ogórek|pepino|salatalık
40|0.9|5|Karotten/Möhren|carrots|καρότα|zanahorias|carottes|carote/carota|wortels/wortel|marchewka/marchew|cenouras|havuç
34|2.8|2|Brokkoli|broccoli|μπρόκολο|brócoli|brocoli|broccoli|broccoli|brokuły|brócolos|brokoli
23|2.9|0.4|Spinat|spinach|σπανάκι|espinacas|épinards|spinaci|spinazie|szpinak|espinafres|ıspanak
40|1.1|4|Zwiebeln|onions|κρεμμύδια|cebolla|oignons|cipolle/cipolla|uien/ui|cebula|cebola|soğan
30|1|4|Paprika|bell pepper/peppers|πιπεριά|pimiento|poivron|peperoni/peperone|paprika|papryka|pimento|dolmalık biber/biber
22|3|2|Champignons/Pilze|mushrooms|μανιτάρια|champiñones/setas|champignons|funghi/champignon|champignons|pieczarki|cogumelos|mantar
25|1|3.5|Auberginen|aubergine/eggplant|μελιτζάνα|berenjena|aubergine|melanzane/melanzana|aubergine|bakłażan|beringela|patlıcan
17|1.2|2.5|Zucchini|courgette/zucchini|κολοκυθάκια/κολοκύθι|calabacín|courgette|zucchine/zucchina|courgette|cukinia|curgete|kabak
25|1.9|2|Blumenkohl|cauliflower|κουνουπίδι|coliflor|chou-fleur|cavolfiore|bloemkool|kalafior|couve-flor|karnabahar
26|1|3|Kürbis|pumpkin|κολοκύθα|calabaza|citrouille/potiron|zucca|pompoen|dynia|abóbora|balkabağı
15|1.4|1|Kopfsalat|lettuce|μαρούλι|lechuga|laitue|lattuga|kropsla|sałata|alface|marul
90|3.3|6|Mais|sweetcorn/corn|καλαμπόκι|maíz|maïs|mais|maïs|kukurydza|milho|mısır
80|5.4|6|Erbsen|peas|αρακάς/μπιζέλια|guisantes|petits pois|piselli|erwten|groszek|ervilhas|bezelye
145|1|0.5|Oliven|olives|ελιές|aceitunas|olives|olive|olijven|oliwki|azeitonas|zeytin
150|13|1|Eier/Ei|eggs/egg|αυγά/αυγό|huevos|œufs|uova/uovo|eieren/ei|jajka/jajko/jajek|ovos|yumurta
64|3.3|5|*Vollmilch/Milch|whole milk/milk|πλήρες γάλα/γάλα|leche entera/leche|lait entier/lait|latte intero/latte|volle melk/melk|pełne mleko/mleko|leite gordo/leite|tam yağlı süt/süt
740|0.7|0.6|Butter|butter|βούτυρο|mantequilla|beurre|burro|boter|masło|manteiga|tereyağı
265|15||Feta|feta|φέτα|queso feta/feta|feta|feta|feta|feta|queijo feta/feta|beyaz peynir
250|18|1|Mozzarella|mozzarella|μοτσαρέλα|mozzarella|mozzarella|mozzarella|mozzarella|mozzarella|mozzarella/mozarela|mozzarella
65|3.5|4.5|Naturjoghurt/Joghurt|plain yogurt/yogurt/yoghurt|απλό γιαούρτι/γιαούρτι|yogur natural/yogur|yaourt nature/yaourt|yogurt bianco/yogurt|yoghurt|jogurt naturalny/jogurt|iogurte natural/iogurte|sade yoğurt/yoğurt
67|12|4|Magerquark/Quark|-|-|-|-|-|magere kwark/kwark|chudy twaróg/twaróg|-|-
110|23|0|Hähnchenbrust/Hühnerbrust/Hähnchen|chicken breast|στήθος κοτόπουλου/κοτόπουλο|pechuga de pollo/pollo|blanc de poulet/poulet|petto di pollo/pollo|kipfilet|pierś z kurczaka/kurczak|peito de frango/frango|tavuk göğsü
200|20|0|Lachs|salmon|σολομός|salmón|saumon|salmone|zalm|łosoś|salmão|somon
115|25|0|Thunfisch (Dose, im eigenen Saft)|tuna (canned, in water)|τόνος (κονσέρβα, σε νερό)|atún (al natural)|thon (au naturel)|tonno (al naturale)|tonijn (blik, in water)|tuńczyk (w sosie własnym)|atum (ao natural)|ton balığı (suda)
305|0.4|80|Honig|honey|μέλι|miel|miel|miele|honing|miód|mel|bal
400|0||Zucker|sugar|ζάχαρη|azúcar|sucre|zucchero|suiker|cukier|açúcar|şeker
535|8|50|Milchschokolade/Schokolade|milk chocolate/chocolate|σοκολάτα γάλακτος/σοκολάτα|chocolate con leche/chocolate|chocolat au lait/chocolat|cioccolato al latte/cioccolato/cioccolata|melkchocolade/chocolade|czekolada mleczna/czekolada|chocolate de leite/chocolate|sütlü çikolata/çikolata
205|3.5|21|Vanilleeis/Speiseeis|vanilla ice cream/ice cream|παγωτό βανίλια/παγωτό|helado de vainilla/helado|glace à la vanille/glace|gelato alla vaniglia/gelato|vanille-ijs/ijs|lody waniliowe/lody|gelado de baunilha/gelado|vanilyalı dondurma/dondurma
535|6||Kartoffelchips/Chips|crisps/potato chips|πατατάκια|patatas de bolsa|chips|patatine|chips|chipsy|batatas de pacote|cips
300|3.4|0.5|Pommes/Pommes frites|chips/french fries/fries|τηγανητές πατάτες|patatas fritas|frites|patate fritte/patatine fritte|friet/patat/frietjes|frytki|batatas fritas|patates kızartması
250|11|3.5|Pizza Margherita/Pizza|pizza margherita/pizza|πίτσα μαργαρίτα/πίτσα|pizza margarita/pizza|pizza margherita/pizza|pizza margherita/pizza|pizza margherita/pizza|pizza margherita/pizza|pizza margherita/pizza/piza|margarita pizza/pizza
600|25||Erdnussbutter|peanut butter|φυστικοβούτυρο|crema de cacahuete/mantequilla de cacahuete|beurre de cacahuète|burro di arachidi|pindakaas|masło orzechowe|manteiga de amendoim|fıstık ezmesi
570|26|4|Erdnüsse|peanuts|αράπικα φιστίκια/φιστίκια|cacahuetes|cacahuètes|arachidi|pinda's|orzeszki ziemne|amendoins|yer fıstığı
580|21|4|Mandeln|almonds|αμύγδαλα|almendras|amandes|mandorle|amandelen|migdały|amêndoas|badem
655|15|3|Walnüsse|walnuts|καρύδια|nueces|noix|noci|walnoten|orzechy włoskie|nozes|ceviz
630|15|4|Haselnüsse|hazelnuts|φουντούκια|avellanas|noisettes|nocciole|hazelnoten|orzechy laskowe|avelãs|fındık
885|0|0|Olivenöl|olive oil|ελαιόλαδο|aceite de oliva|huile d'olive|olio d'oliva/olio|olijfolie|oliwa/oliwa z oliwek|azeite|zeytinyağı
42|0|10.6|*Cola|cola/coke|κόλα|cola/refresco de cola|cola/coca|cola/coca cola|cola|cola|cola|kola
43|0.5|0|*Bier|beer|μπίρα|cerveza|bière|birra|bier|piwo|cerveja|bira
83|0|0.6|*trockener Rotwein/Rotwein/Wein|dry red wine/red wine/wine|κόκκινο ξηρό κρασί/κόκκινο κρασί/κρασί|vino tinto seco/vino tinto/vino|vin rouge sec/vin rouge/vin|vino rosso secco/vino rosso/vino|droge rode wijn/rode wijn/wijn|wytrawne czerwone wino/czerwone wino/wino|vinho tinto seco/vinho tinto/vinho|sek kırmızı şarap/kırmızı şarap/şarap
45|0.7|8.5|*Orangensaft|orange juice|χυμός πορτοκάλι|zumo de naranja|jus d'orange|succo d'arancia|sinaasappelsap|sok pomarańczowy|sumo de laranja|portakal suyu
120|13|0.6|Tofu|tofu|τόφου|tofu|tofu|tofu|tofu|tofu|tofu|tofu
100|1.2|22|Ketchup|ketchup|κέτσαπ|kétchup|ketchup|ketchup|ketchup|keczup|ketchup|ketçap
700|1||Mayonnaise|mayonnaise|μαγιονέζα|mayonesa|mayonnaise|maionese|mayonaise|majonez|maionese|mayonez
250|0.4|60|Marmelade|jam|μαρμελάδα|mermelada|confiture|marmellata|jam|dżem|compota/doce|reçel
405|8|11|Croissant|croissant|κρουασάν|cruasán/croissant|croissant|cornetto/croissant|croissant|croissant|croissant|kruvasan
385|12|1|Popcorn (ohne Fett)|popcorn (without fat)|ποπ κορν (χωρίς λάδι)|palomitas (sin aceite)|pop-corn (sans matière grasse)|popcorn (senza grassi)|popcorn (zonder vet)|popcorn (bez tłuszczu)|pipocas (sem gordura)|patlamış mısır (yağsız)`;
  // Fett | Kohlenhydrate | Ballaststoffe je 100 g, Reihenfolge wie ESSEN
  var MEHR_ESSEN = "15|2|7;0.2|12|2.4;0.3|20|2.6;0.1|9|2.4;0.3|5.5|2;0.2|16|0.9;0.2|7|0.4;0.1|12|3.1;0.3|8.5|1.5;0.2|14|2;0.1|12|1.4;0.4|13.5|1.6;0.5|11|3;0.3|12|2.4;0.6|5|6.5;0.3|3|2.8;0.3|10|1.5;0.3|16|2.9;0.4|67|8;0.5|68|5;0.1|15|2;0.3|28|0.4;0.9|30|1.8;1.5|47|5;7|58|10;0.4|16|8;2.6|20|7.6;0.2|2.7|1.2;0.1|2|0.5;0.2|6.5|2.8;0.4|3|2.6;0.4|1|2.2;0.1|7.5|1.7;0.3|5|2;0.3|1|1;0.2|3|3;0.3|2|1;0.3|3|2;0.1|5|1;0.2|1.3|1.3;1.4|16|2.7;0.4|9|5;15|1|3;10.5|1|0;3.5|5|0;82|0.7|0;22|1|0;19|1.5|0;3.5|4.5|0;0.2|4|0;1.5|0|0;13|0|0;1|0|0;0|80|0;0|100|0;30|57|2.5;11|24|0.7;35|50|4;15|37|3.5;9|30|2;50|14|6;49|9|8;50|6|12;65|7|6.5;61|7|9.7;100|0|0;0|10.6|0;0|3|0;0|2|0;0.2|9.5|0.2;7|1.5|1;0.1|24|0.5;76|1.5|0;0.1|61|1;21|44|2.5;4.5|63|14.5".split(";");
  // Koffein in mg | Name mit Menge, davor =Suchwörter
  var KOFFEIN = `80|espresso=ein Espresso (60 ml)|espresso=an espresso (60 ml)|εσπρεσο/εσπρεσσο=ένας εσπρέσο (60 ml)|espresso/expreso=un expreso (60 ml)|expresso/espresso=un expresso (60 ml)|espresso=un espresso (60 ml)|espresso=een espresso (60 ml)|espresso=espresso (60 ml)|expresso/espresso=um expresso (60 ml)|espresso=bir espresso (60 ml)
90|kaffee/filterkaffee=eine Tasse Filterkaffee (200 ml)|coffee/filter coffee=a cup of filter coffee (200 ml)|καφες/καφε/καφεσ φιλτρου=ένα φλιτζάνι καφές φίλτρου (200 ml)|cafe/cafe de filtro=una taza de café de filtro (200 ml)|cafe/cafe filtre=une tasse de café filtre (200 ml)|caffe/caffe americano=una tazza di caffè filtro (200 ml)|koffie/filterkoffie=een kop filterkoffie (200 ml)|kawa/kawie/kawy=filiżanka kawy z ekspresu przelewowego (200 ml)|cafe/cafe de filtro=uma chávena de café de filtro (200 ml)|kahve/filtre kahve=bir fincan filtre kahve (200 ml)
50|schwarzer tee/schwarztee/schwarzem tee/tee=eine Tasse Schwarztee (220 ml)|black tea/tea=a cup of black tea (220 ml)|μαυρο τσαι/τσαι=ένα φλιτζάνι μαύρο τσάι (220 ml)|te negro/te=una taza de té negro (220 ml)|the noir/the=une tasse de thé noir (220 ml)|te nero/te=una tazza di tè nero (220 ml)|zwarte thee/thee=een kop zwarte thee (220 ml)|czarna herbata/czarnej herbacie/herbata/herbacie=filiżanka czarnej herbaty (220 ml)|cha preto/cha=uma chávena de chá preto (220 ml)|siyah cay/cay=bir fincan siyah çay (220 ml)
35|cola/coca cola/dose cola=eine Dose Cola (330 ml)|cola/coke/coca cola/can cola/can coke=a can of cola (330 ml)|κολα/κοκα κολα/κουτακι κολα=ένα κουτάκι κόλα (330 ml)|cola/coca cola/lata cola=una lata de cola (330 ml)|cola/coca/coca cola/canette cola=une canette de cola (330 ml)|cola/coca cola/lattina cola=una lattina di cola (330 ml)|cola/coca cola/blikje cola=een blikje cola (330 ml)|cola/coli/coca coli/puszce coli=puszka coli (330 ml)|cola/coca cola/lata cola=uma lata de cola (330 ml)|kola/coca cola/kutu kola=bir kutu kola (330 ml)
80|energydrink/energy drink/red bull=eine kleine Dose Energydrink (250 ml)|energy drink/red bull=a small can of energy drink (250 ml)|ενεργειακο ποτο/red bull=ένα μικρό κουτάκι ενεργειακό ποτό (250 ml)|bebida energetica/red bull=una lata pequeña de bebida energética (250 ml)|boisson energisante/red bull=une petite canette de boisson énergisante (250 ml)|energy drink/bevanda energetica/red bull=una lattina piccola di energy drink (250 ml)|energydrank/energiedrank/energy drink/red bull=een klein blikje energiedrank (250 ml)|napoj energetyczny/energetyk/energetyku/red bullu=mała puszka napoju energetycznego (250 ml)|bebida energetica/red bull=uma lata pequena de bebida energética (250 ml)|enerji icecegi/red bull=küçük bir kutu enerji içeceği (250 ml)
25|zartbitterschokolade/dunkle schokolade/dunkler schokolade/bitterschokolade=eine halbe Tafel Zartbitterschokolade (50 g)|dark chocolate=half a bar of dark chocolate (50 g)|μαυρη σοκολατα=μισή πλάκα μαύρη σοκολάτα (50 g)|chocolate negro=media tableta de chocolate negro (50 g)|chocolat noir=une demi-tablette de chocolat noir (50 g)|cioccolato fondente=mezza tavoletta di cioccolato fondente (50 g)|pure chocolade/donkere chocolade=een halve reep pure chocolade (50 g)|gorzka czekolada/gorzkiej czekoladzie=pół tabliczki gorzkiej czekolady (50 g)|chocolate preto/chocolate negro=meia tablete de chocolate preto (50 g)|bitter cikolata=yarım tablet bitter çikolata (50 g)`;
  // Element: Schmelzpunkt | Siedepunkt | Dichte in g/cm³ (über die Namen aus tabellen2.js); darunter Stoffe mit eigenem Namen
  var STOFF = { 1: "-259|-253|", 2: "|-269|", 3: "181|1342|0.53", 7: "-210|-196|", 8: "-219|-183|", 10: "-249|-246|", 11: "98|883|0.97", 12: "650|1090|1.7", 13: "660|2519|2.7", 14: "1414|3265|2.3", 16: "115|445|2.1", 17: "-101|-34|", 18: "-189|-186|", 19: "63|759|0.86", 20: "842|1484|1.5", 22: "1668|3287|4.5", 24: "1907|2671|7.2", 25: "1246|2061|7.3", 26: "1538|2861|7.9", 27: "1495|2927|8.9", 28: "1455|2913|8.9", 29: "1085|2562|9", 30: "420|907|7.1", 31: "30||5.9", 35: "-7|59|3.1", 46: "1555|2963|12", 47: "962|2162|10.5", 48: "321|767|8.7", 50: "232|2602|7.3", 53: "114|184|4.9", 74: "3422||19.3", 78: "1768|3825|21.5", 79: "1064|2836|19.3", 80: "-39|357|13.5", 82: "327|1749|11.3", 92: "1135|4131|19.1" };
  var MEHR = `1500||7.9|Stahl|steel|χάλυβας/ατσάλι|acero|acier|acciaio|staal|stal|aço|çelik
950||8.8|Bronze|bronze|μπρούντζος/μπρούτζος|bronce|bronze|bronzo|brons|brąz|bronze|bronz
920||8.5|Messing|brass|ορείχαλκος|latón|laiton|ottone|messing|mosiądz|latão|pirinç
801|1465|2.2|Kochsalz/Salz|table salt/salt|αλάτι|sal|sel|sale|keukenzout/zout|sól|sal|tuz
-114|78|0.79|Alkohol/Ethanol|alcohol/ethanol|οινόπνευμα/αλκοόλ/αλκοόλη|alcohol/etanol|alcool/éthanol|alcol/etanolo|alcohol/ethanol|alkohol/etanol|álcool/etanol|alkol/etanol`;
  // Auslösewörter (rx) und Zusätze je Sprache; Antworten: {A} Tier mit Artikel, {N} Name, {v} Wert
  var X = {
    de: { ft: "fett fettgehalt", kh: "kohlenhydrate kohlenhydraten kohlenhydratgehalt", bs: "ballaststoffe ballaststoffen", F: "rund {v} g Fett je {h}.", KH: "rund {v} g Kohlenhydrate je {h}.", BS: "rund {v} g Ballaststoffe je {h}.", w: "wiegt wiegen wiege schwer schwere gewicht", wx: "viel viele wird werden kilo kilogramm tonnen gramm ausgewachsene[rs]? durchschnittlich normal so",
      s: "schnell schnelle geschwindigkeit tempo", sx: "rennt rennen lauft laufen kann konnen werden wird fliegt fliegen maximal hochstens km h kmh so",
      g: "schwanger trachtig tragzeit schwangerschaft trachtigkeit", b: "brutet bruten brutzeit brutdauer", gx: "lange lang wie tragt eier seine ihre dauer",
      k: "kalorien kcal kilokalorien", p: "eiweiss protein proteine proteingehalt eiweissgehalt", z: "zucker zuckergehalt", kx: "viele viel sind verwertbare gramm steckt stecken enthalt enthalten 100 g gramm je pro ml", kf: "koffein koffeingehalt", kfx: "viel enthalt steckt tasse",
      m: "schmilzt schmelzen schmelzpunkt schmelztemperatur", bo: "siedet kocht sieden siedepunkt verdampft siedetemperatur", mx: "welcher welchem hoch viel grad temperatur flussig wird celsius", d: "dichte", dx: "hoch gross",
      U: "Gramm|Kilo|Tonnen|Tage|Monate", W: "{A} wiegen etwa {v}.", S: "{A} schaffen kurze Zeit bis zu {v} km/h.", G: "{A} sind etwa {v} trächtig.", B: "{A} brüten etwa {v}.", K: "rund {v} Kilokalorien je {h}.", P: "rund {v} g Eiweiß je {h}.", Z: "rund {v} g Zucker je {h}.", lt: "weniger als 1 g", C: "{N} hat etwa {v} mg Koffein.", M: "Schmelzpunkt rund {v} °C.", O: "Siedepunkt rund {v} °C.", D: "Dichte rund {v} g/cm³." },
    en: { ft: "fat", kh: "carbs carbohydrates carbohydrate", bs: "fibre fiber", F: "about {v} g of fat per {h}.", KH: "about {v} g of carbohydrates per {h}.", BS: "about {v} g of fibre per {h}.", w: "weigh weighs weight heavy", wx: "much does do can get average fully grown adult kilos kg tons how be", s: "fast speed", sx: "can run runs fly do does go top maximum how km h mph quickly get",
      g: "pregnant pregnancy gestation", b: "incubate incubation hatch brood sit sits", gx: "long how do does are is period last eggs take to sit on their its s", k: "calories calorie kcal", p: "protein", z: "sugar", kx: "many much how are there does do have contain contains content 100 g grams per ml 100g", kf: "caffeine", kfx: "how much is there in does do cup",
      m: "melt melts melting", bo: "boil boils boiling", mx: "point temperature degrees does do how hot many celsius", d: "density", dx: "high does have dense",
      U: "grams|kilos|tonnes|days|months", W: "{A} weigh about {v}.", S: "{A} can reach up to {v} km/h for a short time.", G: "{A} are pregnant for about {v}.", B: "{A} sit on their eggs for about {v}.", K: "about {v} kilocalories per {h}.", P: "about {v} g of protein per {h}.", Z: "about {v} g of sugar per {h}.", lt: "less than 1 g", C: "{N} has about {v} mg of caffeine.", M: "melting point about {v} °C.", O: "boiling point about {v} °C.", D: "density about {v} g/cm³." },
    el: { ft: "λιπαρα λιποσ", kh: "υδατανθρακεσ", bs: "ινεσ", F: "περίπου {v} g λιπαρά ανά {h}.", KH: "περίπου {v} g υδατάνθρακες ανά {h}.", BS: "περίπου {v} g φυτικές ίνες ανά {h}.", w: "κιλα ζυγιζει ζυγιζουν βαρυσ βαρια βαρυ βαροσ", wx: "ποσο ποσα κιλα τονουσ γραμμαρια ειναι ενηλικοσ μεσο", s: "γρηγορα γρηγοροσ γρηγορη γρηγορο ταχυτητα", sx: "ποσο ποση τρεχει τρεχουν πεταει πιανει φτανει μπορει να τρεξει μεγιστη ειναι",
      g: "εγκυοσ εγκυμοσυνη κυηση κυοφορει κυοφορια", b: "κλωσαει κλωσαν κλωσσαει κλωσσαν επωαση επωαζει", gx: "ποσο ποσουσ μηνεσ μερεσ καιρο κραταει διαρκει τα αυγα τησ του μενει ειναι", k: "θερμιδεσ", p: "πρωτεινη πρωτεινεσ", z: "ζαχαρη ζαχαρα σακχαρα", kx: "φυτικεσ ποσεσ ποσουσ ποση ποσα εχουν εχει περιεχει περιεχουν 100 γρ γραμμαρια g ανα", kf: "καφεινη", kfx: "ποση εχει περιεχει φλιτζανι",
      m: "λιωνει τηξησ τηκεται", bo: "βραζει βρασμου", mx: "ποσουσ ποιοσ σημειο θερμοκρασια βαθμουσ σε ποια", d: "πυκνοτητα", dx: "ποια ποση εχει",
      U: "γραμμάρια|κιλά|τόνους|ημέρες|μήνες", W: "{A} ζυγίζουν περίπου {v}.", S: "{A} φτάνουν για λίγο έως {v} χλμ./ώρα.", G: "{A} κυοφορούν περίπου {v}.", B: "{A} κλωσούν περίπου {v}.", K: "περίπου {v} θερμίδες ανά {h}.", P: "περίπου {v} g πρωτεΐνη ανά {h}.", Z: "περίπου {v} g ζάχαρη ανά {h}.", lt: "λιγότερο από 1 g", C: "{N} έχει περίπου {v} mg καφεΐνη.", M: "σημείο τήξης περίπου {v} °C.", O: "σημείο βρασμού περίπου {v} °C.", D: "πυκνότητα περίπου {v} g/cm³." },
    es: { ft: "grasa grasas", kh: "carbohidratos hidratos", bs: "fibra", F: "unos {v} g de grasa por {h}.", KH: "unos {v} g de hidratos de carbono por {h}.", BS: "unos {v} g de fibra por {h}.", w: "pesa pesan peso pesad[oa]", wx: "cuanto cuantos kilos toneladas gramos adult[oa] promedio medio llega puede pesar", s: "rapid[oa] velocidad veloz", sx: "que corre corren correr puede alcanza vuela maxima tan cual va",
      g: "embarazad[oa] gestacion embarazo prenad[oa]", b: "incuba incuban incubacion empolla empollan", gx: "cuanto tiempo dura esta sus huevos los periodo", k: "calorias kcal", p: "proteinas? ", z: "azucar azucares", kx: "carbono cuantas cuanta cuanto tienen contiene hay 100 g gramos por ml", kf: "cafeina", kfx: "cuanta contiene taza",
      m: "funde derrite fusion fundir", bo: "hierve ebullicion", mx: "cuantos grados temperatura punto se cual que", d: "densidad", dx: "cual tiene",
      U: "gramos|kilos|toneladas|días|meses", W: "{A} pesan alrededor de {v}.", S: "{A} alcanzan por poco tiempo hasta {v} km/h.", G: "{P}: la gestación dura unos {v}.", B: "{A} incuban los huevos unos {v}.", K: "unas {v} kilocalorías por {h}.", P: "unos {v} g de proteína por {h}.", Z: "unos {v} g de azúcar por {h}.", lt: "menos de 1 g", C: "{N} tiene unos {v} mg de cafeína.", M: "punto de fusión: unos {v} °C.", O: "punto de ebullición: unos {v} °C.", D: "densidad: unos {v} g/cm³." },
    fr: { ft: "lipides graisses? matieres?", kh: "glucides", bs: "fibres?", F: "environ {v} g de lipides pour {h}.", KH: "environ {v} g de glucides pour {h}.", BS: "environ {v} g de fibres pour {h}.", w: "pese pesent poids lourde?", wx: "combien quel kilos tonnes grammes adulte moyen peut peser il elle", s: "vite rapide vitesse", sx: "quelle court courent courir peut vole maximale atteint a combien va il elle",
      g: "enceinte gestation grossesse gestante", b: "couve couvent incubation couvaison", gx: "combien temps dure duree ses leurs oeufs pendant quelle reste", k: "calories kcal", p: "proteines?", z: "sucres?", kx: "grasses combien y a t il dans contient contiennent ont 100 g grammes pour par ml", kf: "cafeine", kfx: "combien y a t il dans contient tasse",
      m: "fond fusion fondre", bo: "bout ebullition bouillir", mx: "quelle quel temperature point combien degres", d: "densite masse", dx: "quelle volumique",
      U: "grammes|kilos|tonnes|jours|mois", W: "{A} pèsent environ {v}.", S: "{A} atteignent brièvement jusqu’à {v} km/h.", G: "{P} : la gestation dure environ {v}.", B: "{A} couvent environ {v}.", K: "environ {v} kilocalories pour {h}.", P: "environ {v} g de protéines pour {h}.", Z: "environ {v} g de sucre pour {h}.", lt: "moins de 1 g", C: "{N} contient environ {v} mg de caféine.", M: "point de fusion : environ {v} °C.", O: "point d’ébullition : environ {v} °C.", D: "densité : environ {v} g/cm³." },
    it: { ft: "grassi grasso", kh: "carboidrati", bs: "fibre fibra", F: "circa {v} g di grassi per {h}.", KH: "circa {v} g di carboidrati per {h}.", BS: "circa {v} g di fibre per {h}.", w: "pesa pesano peso pesante", wx: "quanto quanti chili kg tonnellate grammi adult[oa] medio puo pesare", s: "veloce veloci velocita", sx: "quanto corre corrono correre puo vola massima raggiunge va",
      g: "incinta gravidanza gestazione gravida", b: "cova covano cova incubazione", gx: "quanto tempo dura uova le sue resta", k: "calorie kcal", p: "proteine proteina", z: "zucchero zuccheri", kx: "quante quanti quanto hanno contiene contengono ci sono c 100 g grammi per ml", kf: "caffeina", kfx: "quanta contiene c tazza",
      m: "fonde scioglie fusione", bo: "bolle ebollizione", mx: "quanti gradi temperatura punto si che quale", d: "densita", dx: "quale",
      U: "grammi|chili|tonnellate|giorni|mesi", W: "{A} pesano circa {v}.", S: "{A} raggiungono per poco fino a {v} km/h.", G: "{P}: la gestazione dura circa {v}.", B: "{A} covano per circa {v}.", K: "circa {v} chilocalorie per {h}.", P: "circa {v} g di proteine per {h}.", Z: "circa {v} g di zucchero per {h}.", lt: "meno di 1 g", C: "{N} ha circa {v} mg di caffeina.", M: "punto di fusione: circa {v} °C.", O: "punto di ebollizione: circa {v} °C.", D: "densità: circa {v} g/cm³." },
    nl: { ft: "vet vetten", kh: "koolhydraten", bs: "vezels vezel", F: "ongeveer {v} g vet per {h}.", KH: "ongeveer {v} g koolhydraten per {h}.", BS: "ongeveer {v} g vezels per {h}.", w: "weegt wegen zwaar gewicht", wx: "veel hoeveel kilo ton gram wordt worden volwassen gemiddeld", s: "snel snelheid", sx: "hoe rent rennen loopt kan kunnen vliegt maximale maximaal",
      g: "zwanger draagtijd drachtig zwangerschap", b: "broedt broeden broedtijd", gx: "hoe lang duurt eieren zijn haar op", k: "calorieen kcal calorie", p: "eiwit eiwitten proteine", z: "suiker suikers", kx: "hoeveel zitten zit er bevat bevatten 100 g gram per ml", kf: "cafeine", kfx: "hoeveel zit er bevat kop kopje",
      m: "smelt smelten smeltpunt", bo: "kookt koken kookpunt", mx: "hoeveel graden welke temperatuur", d: "dichtheid", dx: "",
      U: "gram|kilo|ton|dagen|maanden", W: "{A} wegen ongeveer {v}.", S: "{A} halen even tot {v} km/u.", G: "{A} zijn ongeveer {v} drachtig.", B: "{A} broeden ongeveer {v}.", K: "ongeveer {v} kilocalorieën per {h}.", P: "ongeveer {v} g eiwit per {h}.", Z: "ongeveer {v} g suiker per {h}.", lt: "minder dan 1 g", C: "{N} bevat ongeveer {v} mg cafeïne.", M: "smeltpunt ongeveer {v} °C.", O: "kookpunt ongeveer {v} °C.", D: "dichtheid ongeveer {v} g/cm³." },
    pl: { ft: "tluszczu tluszcz", kh: "weglowodanow weglowodany", bs: "blonnika blonnik", F: "około {v} g tłuszczu na {h}.", KH: "około {v} g węglowodanów na {h}.", BS: "około {v} g błonnika na {h}.", w: "wazy waza waga ciezki ciezka", wx: "ile kilogramow kilo ton gramow dorosly dorosla przecietnie", s: "szybko szybki szybka predkosc predkoscia", sx: "jak biega biegaja biegnie moze lata leci osiaga maksymalna maksymalnie jaka jest",
      g: "ciaza ciazy", b: "wysiaduje wysiadywanie wysiaduja inkubacja", gx: "ile jak dlugo trwa jaja jest u miesiecy dni", k: "kalorii kalorie kcal", p: "bialka bialko", z: "cukru cukry", kx: "ile maja zawiera zawieraja jest 100 g gramow na gramach ml", kf: "kofeiny kofeina", kfx: "ile zawiera jest filizance filizanka",
      m: "topi topnieje topnienia", bo: "wrze wrzenia", mx: "sie temperatura temperaturze jakiej jaka ilu stopniach punkt", d: "gestosc", dx: "jaka",
      U: "gramów|kilogramów|ton|dni|miesięcy", W: "{A} ważą około {v}.", S: "{A} osiągają na krótko do {v} km/h.", G: "{P}: ciąża trwa około {v}.", B: "{P}: wysiadywanie jaj trwa około {v}.", K: "około {v} kilokalorii na {h}.", P: "około {v} g białka na {h}.", Z: "około {v} g cukru na {h}.", lt: "mniej niż 1 g", C: "{N}: około {v} mg kofeiny.", M: "temperatura topnienia około {v} °C.", O: "temperatura wrzenia około {v} °C.", D: "gęstość około {v} g/cm³." },
    pt: { ft: "gordura gorduras", kh: "carboidratos hidratos", bs: "fibras?", F: "cerca de {v} g de gordura por {h}.", KH: "cerca de {v} g de hidratos de carbono por {h}.", BS: "cerca de {v} g de fibra por {h}.", w: "pesa pesam peso pesad[oa]", wx: "quanto quantos quilos kg toneladas gramas adult[oa] medio pode pesar", s: "rapid[oa] velocidade depressa", sx: "que corre correm correr pode atinge voa maxima qual a",
      g: "gravid[ao] gravidez gestacao", b: "choca chocam incubacao incuba", gx: "quanto tempo dura fica esta os seus ovos", k: "calorias kcal", p: "proteinas?", z: "acucar acucares", kx: "carbono quantas quanta quanto tem contem ha 100 g gramas por ml", kf: "cafeina", kfx: "quanta contem ha chavena",
      m: "derrete funde fusao", bo: "ferve ebulicao", mx: "quantos graus temperatura ponto se que qual", d: "densidade", dx: "qual",
      U: "gramas|quilos|toneladas|dias|meses", W: "{A} pesam cerca de {v}.", S: "{A} atingem por pouco tempo até {v} km/h.", G: "{P}: a gestação dura cerca de {v}.", B: "{A} chocam os ovos cerca de {v}.", K: "cerca de {v} quilocalorias por {h}.", P: "cerca de {v} g de proteína por {h}.", Z: "cerca de {v} g de açúcar por {h}.", lt: "menos de 1 g", C: "{N} tem cerca de {v} mg de cafeína.", M: "ponto de fusão: cerca de {v} °C.", O: "ponto de ebulição: cerca de {v} °C.", D: "densidade: cerca de {v} g/cm³." },
    tr: { ft: "yagi? yag", kh: "karbonhidrati? karbonhidrat", bs: "lifi? lif", F: "{h} için yaklaşık {v} g yağ.", KH: "{h} için yaklaşık {v} g karbonhidrat.", BS: "{h} için yaklaşık {v} g lif.", w: "agirlig\\S* agir agirdir kilo kilodur kilogram", wx: "kac ne kadar ton gram yetiskin ortalama gelir ceker kadardir", s: "hizli hizi hizla hizlidir", sx: "ne kadar kac km kosar kosabilir ucar azami en fazla saatte",
      g: "hamile hamileligi gebelik gebeligi gebe", b: "kulucka kuluckaya kuluckada", gx: "ne kadar kac gun ay surer kalir yatar suresi", k: "kalori kalorisi kcal", p: "proteini? protein", z: "sekeri? sekeri", kx: "kac ne kadar var icerir vardir 100 g gram gramda graminda", kf: "kafein", kfx: "ne kadar kac mg var icerir bir fincan fincanda",
      m: "erir erime", bo: "kaynar kaynama", mx: "kac derecede noktasi sicakligi hangi sicaklikta derece", d: "yogunlugu yogunluk", dx: "ne kadar kac nedir",
      U: "gram|kilo|ton|gün|ay", W: "{A} yaklaşık {v} ağırlığındadır.", S: "{A} kısa süre saatte {v} km hıza ulaşır.", G: "{P}: gebelik yaklaşık {v} sürer.", B: "{P}: kuluçka yaklaşık {v} sürer.", K: "{h} için yaklaşık {v} kilokalori.", P: "{h} için yaklaşık {v} g protein.", Z: "{h} için yaklaşık {v} g şeker.", lt: "1 g’dan az", C: "{N} yaklaşık {v} mg kafein içerir.", M: "erime noktası yaklaşık {v} °C.", O: "kaynama noktası yaklaşık {v} °C.", D: "yoğunluğu yaklaşık {v} g/cm³." }
  };
  var L = "de", ZOO = {}, FOOD = {}, MAT = {}, LOC = { en: "en-GB", pt: "pt-PT" }, H;
  function up(x) { return (L === "tr" ? x.charAt(0).toLocaleUpperCase("tr") : x.charAt(0).toUpperCase()) + x.slice(1); } // toLocaleUpperCase("el") nimmt den Akzent weg
  function num(v) { return String(v).replace(/\d+(?:\.\d+)?/g, function (x) { return (+x).toLocaleString(LOC[L] || L, { useGrouping: "always", maximumFractionDigits: 2 }); }).replace(/^-/, "−"); }
  var RX = {};
  function strip(s, lists) { var k = lists.filter(Boolean).join(" "), re = RX[k] || (RX[k] = H.rx(k)); return s.split(" ").filter(function (w) { return w && !re.test(w); }).join(" "); }
  var END = { de: "e|n|s|en|es|er|ern|r", en: "s|es", el: "α|ασ|η|ησ|ο|ον|ου|οσ|οι|ων|εσ|ουσ|ι|ιου|ια|ιων|εισ|υ|ν", it: "a|e|i|o|he|hi", nl: "s|en|n|ren", pl: "a|e|u|y|i|ia|ie|iu|em|iem|owi|om|ow|ach|ami|ek|ow", tr: "n?[iu]n|[iu]|y[iu]|n?[dt][ae]|l[ae]r|l[ae]r[iu]n|g[iu]|g[iu]n", x: "s|es|x|ns" };
  var UND = { de: "und", en: "and", el: "και", es: "y e", fr: "et", it: "e ed", nl: "en", pl: "i oraz", pt: "e", tr: "ve ile" };
  // Name genau, sonst mit anderer Endung (Mehrzahl, Fälle); nur wenn genau einer passt
  function find(list, rest, lists) {
    if (!rest || rest.length > 40) return null;
    var key = function (n) { return strip(n, lists) || n; }, i, j, n, p, hit = null, best = 0, ende = new RegExp("^(?:" + (END[L] || END.x) + ")?$");
    for (i = 0; i < list.length; i++) if (list[i].n.some(function (n) { return n === rest || key(n) === rest; })) return list[i];
    for (i = 0; i < list.length; i++) for (j = 0; j < list[i].n.length; j++) {
      n = key(list[i].n[j]); for (p = 0; p < n.length && n[p] === rest[p]; p++);
      if (p < 3 || p < n.length - 1 || !ende.test(rest.slice(p))) continue;
      if (p > best) { best = p; hit = list[i]; } else if (p === best && hit !== list[i]) hit = null;
    }
    return hit;
  }
  function zoo() {
    if (ZOO[L]) return ZOO[L];
    var names = L === "de" || L === "en" || L === "el" ? null : root.livoZoo.namen7[L].split(" "), k = ORDER.indexOf(L), facts = {};
    TIER.split("\n").forEach(function (r) { var c = r.split("|"); facts[c[0]] = c; });
    return (ZOO[L] = root.livoZoo.namen.map(function (row, i) {
      var de = row.split("|")[0].split("/")[0], c = facts[de], x = names ? names[i] : row.split("|")[k], f = x.charAt(0) === "*", p = x.replace("*", "").replace(/_/g, " ").split("/"), m = p[1];
      var art = { es: f ? "las " : "los ", fr: "les ", it: f ? "le " : /^(?:[aeiou]|s[^aeiou]|z|gn|ps)/.test(m) ? "gli " : "i ", pt: f ? "as " : "os " }[L] || "";
      return { n: [H.norm(p[0]), H.norm(m.replace(/^(?:οι|τα) /, ""))], full: up(art + m), many: up(m), c: c || ["", "", "", ""] };
    }));
  }
  function food() {
    var k = ORDER.indexOf(L) + 3;
    return FOOD[L] || (FOOD[L] = ESSEN.split("\n").map(function (r, nr) {
      var c = r.replace(/^((?:[^|]*\|){3})\*/, "$1").split("|"), all = c[k].split("/"); if (c[k] === "-") return { n: [] };
      return { n: all.map(function (x) { return H.norm(x.replace(/ \(.*?\)/, "")); }), show: up(all[0]), c: c.slice(0, 3).concat(MEHR_ESSEN[nr].split("|")), h: /^(?:[^|]*\|){3}\*/.test(r) ? "100 ml" : "100 g" };
    }));
  }
  function mat() {
    if (MAT[L]) return MAT[L];
    var E = root.livoTabellen2._.ELEM[L].split(" "), k = ORDER.indexOf(L) + 3, also = root.livoTabellen2._.ALSO[L] || "", list = Object.keys(STOFF).map(function (z) {
      return { n: [H.norm(E[z - 1])].concat(also.split(" ").filter(function (x) { return x.split("=")[1] === z; }).map(function (x) { return x.split("=")[0]; })), show: E[z - 1], c: STOFF[z].split("|") };
    });
    return (MAT[L] = list.concat(MEHR.split("\n").map(function (r) { var c = r.split("|"), a = c[k].split("/"); return { n: a.map(H.norm), show: up(a[0]), c: c }; })));
  }
  function tier(s, C, f) {
    var j = H.has(C.w, s) ? 1 : H.has(C.s, s) ? 2 : H.has(C.g, s) ? 3 : H.has(C.b, s) ? 4 : 0; if (!j) return null;
    var ls = [f, [C.w, C.s, C.g, C.b][j - 1], [C.wx, C.sx, C.gx, C.gx][j - 1]], a = find(zoo(), strip(s, ls), ls); return a ? tierSagen(a, j, C) : null;
  }
  function tierSagen(a, j, C) {
    var v, U = C.U.split("|"), t; if (j > 2) j = /b$/.test(a.c[3]) ? 4 : 3;
    v = a.c[Math.min(j, 3)]; if (!v) return null;
    zug = { f: tierSagen, l: zoo, j: j, at: Date.now(), L: L };
    if (j === 1) { t = v.slice(-1); return H.fill(C.W, { A: a.full, v: num(v.slice(0, -1)) + " " + U["gkt".indexOf(t)] }); }
    if (j === 2) return H.fill(C.S, { A: a.full, v: num(v) });
    t = v.slice(-1);
    return H.fill(t === "b" ? C.B : C.G, { A: a.full, P: a.many, v: num(v.slice(0, -1)) + " " + U[t === "m" ? 4 : 3] });
  }
  var DP = function () { return L === "fr" ? " : " : ": "; };
  function essen(s, C, f) {
    var i, r, a, v, key, ls;
    if (H.has(C.kf, s)) {
      r = strip(s, [f, C.kf, C.kfx]); a = KOFFEIN.split("\n").map(function (x) { var c = x.split("|"), y = c[ORDER.indexOf(L) + 1].split("="); return { n: y[0].split("/"), show: y[1], v: c[0] }; }); a = find(a, r, [f, C.kf, C.kfx]);
      return a ? H.fill(C.C, { N: up(a.show), v: a.v }) : null;
    }
    for (a = 0; a < 6; a++) { i = [0, 1, 3, 4, 5, 2][a]; key = [C.k, C.p, C.z, C.ft, C.kh, C.bs][i]; if (H.has(key, s)) break; } if (a > 5) return null; // Zucker zuletzt: "Wie viel Fett hat Zucker?"
    ls = [f, key, C.kx]; a = find(food(), strip(s, ls), ls); return a ? essenSagen(a, i, C) : null;
  }
  function essenSagen(a, i, C) {
    var v = a.c[i]; if (v === "") return null; zug = { f: essenSagen, l: food, j: i, at: Date.now(), L: L };
    if (i && +v < 1) return a.show + DP() + [0, C.P, C.Z, C.F, C.KH, C.BS][i].replace(/(?:rund|about|περίπου|unos|environ|circa|ongeveer|około|cerca de|yaklaşık) \{v\} g/, C.lt).replace("{h}", a.h);
    return a.show + DP() + H.fill([C.K, C.P, C.Z, C.F, C.KH, C.BS][i], { v: num(v), h: a.h });
  }
  function stoff(s, C, f) {
    var i, key, ls, a; for (i = 0; i < 3; i++) { key = [C.m, C.bo, C.d][i]; if (H.has(key, s)) break; } if (i > 2) return null;
    ls = [f, key, i < 2 ? C.mx : C.dx]; a = find(mat(), strip(s, ls), ls); return a ? stoffSagen(a, i, C) : null;
  }
  function stoffSagen(a, i, C) {
    if (!a.c[i]) return null; zug = { f: stoffSagen, l: mat, j: i, at: Date.now(), L: L };
    return a.show + DP() + H.fill([C.M, C.O, C.D][i], { v: num(a.c[i]) });
  }
  // "Und ein Tiger?" nach "Wie schnell ist ein Löwe?": dieselbe Frage für das andere
  var zug = null, NACH = { de: "^(?:und|was ist mit) ", en: "^(?:and|what about|how about) ", el: "^και ", es: "^(?:y|e) ", fr: "^et ", it: "^e ", nl: "^en ", pl: "^(?:a|i) ", pt: "^e ", tr: "^(?:peki|ya|peki ya) " };
  function weiter(s, C, f) {
    if (!zug || zug.L !== L || Date.now() - zug.at > 600000) return null;
    if (root.livoLast && root.livoLast.t && zug.t && root.livoLast.t.trim() !== zug.t.trim()) return null; // dazwischen kam etwas anderes
    var m = new RegExp(NACH[L]).exec(s); if (!m) return null;
    var a = find(zug.l(), strip(s.slice(m[0].length), [f]), [f]); return a ? zug.f(a, zug.j, C) : null;
  }
  function ask(text, roh) {
    L = typeof LANG !== "undefined" ? LANG : "de"; H = root.livoTabellen2 && root.livoTabellen2._.H;
    var C = X[L], s = H && H.norm(text); if (!C || !s || s.length > 100) return null;
    var g = root.livoTabellen2._.X[L].f, w = weiter(s, C, g); if (w) { zug.t = w; return w; }
    if (new RegExp("(?:^|[^\\p{L}])(?:" + UND[L].replace(" ", "|") + ")(?![\\p{L}])", "iu").test(text)) return null;
    var f = root.livoTabellen2._.X[L].f, r = essen(s, C, f) || tier(s, C, f) || stoff(s, C, f); if (!r || roh) return r; zug.t = r;
    try { if (root.livoKatalog && livoKatalog.said && livoKatalog.said(text)) return null; } catch (e) {} // steht wörtlich im Katalog: dessen Antwort ist ausführlicher
    return r;
  }
  root.livoTabellen3 = function (text) { return ask(text, false); };
  root.livoTabellen3._ = { ask: function (t) { return ask(t, true); }, TIER: TIER, ESSEN: ESSEN, KOFFEIN: KOFFEIN, STOFF: STOFF, MEHR: MEHR, X: X, zoo: function () { return zoo(); }, food: food, mat: mat };
  var dinge = root.livoDinge;
  if (dinge) root.livoDinge = function (text, at) { var r = null; try { r = root.livoTabellen3(text); } catch (e) { r = null; } return r || dinge(text, at); };
})(typeof window !== "undefined" ? window : globalThis);
