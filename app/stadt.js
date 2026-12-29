// heylivo: Wasser und Häfen in Städten für "Frag Livo" (seit 26.12.2026) - auf dem Gerät:
//   "Hat Hamburg einen Hafen?", "Gibt es in Zürich einen See?", "Welcher Fluss fließt durch Köln?", "Liegt Bremen am Meer?"
// Es muss immer der GANZE Satz passen (Stadt + Frage + Füllwörter), sonst null und es geht weiter wie bisher.
// "?" in der Tabelle = nicht eindeutig: dann antwortet Livo hier nicht.
(function (root) {
  var ORDER = "de en el es fr it nl pl pt tr".split(" ");
  // Name je Sprache | Hafen (1 = ja, 2 = Binnenhafen, 0 = nein) | Meer (0 = nein) | Flüsse | Seen
  var CITY = [
    ["Hamburg|Hamburg|Αμβούργο|Hamburgo|Hambourg|Amburgo|Hamburg|Hamburg|Hamburgo|Hamburg", "1", "0", "elbe alster", "Außenalster"],
    ["Berlin|Berlin|Βερολίνο|Berlín|Berlin|Berlino|Berlijn|Berlin|Berlim|Berlin", "2", "0", "spree havel", "Wannsee, Müggelsee"],
    ["München|Munich|Μόναχο|Múnich|Munich|Monaco di Baviera|München|Monachium|Munique|Münih", "0", "0", "isar", "Olympiasee"],
    ["Köln|Cologne|Κολωνία|Colonia|Cologne|Colonia|Keulen|Kolonia|Colónia|Köln", "2", "0", "rhein", "Fühlinger See"],
    ["Frankfurt|Frankfurt|Φρανκφούρτη|Fráncfort|Francfort|Francoforte|Frankfurt|Frankfurt|Frankfurt|Frankfurt", "2", "0", "main", "?"],
    ["Stuttgart|Stuttgart|Στουτγάρδη|Stuttgart|Stuttgart|Stoccarda|Stuttgart|Stuttgart|Estugarda|Stuttgart", "2", "0", "neckar", "Max-Eyth-See"],
    ["Düsseldorf|Düsseldorf|Ντίσελντορφ|Düsseldorf|Düsseldorf|Düsseldorf|Düsseldorf|Düsseldorf|Düsseldorf|Düsseldorf", "2", "0", "rhein", "Unterbacher See"],
    ["Bremen|Bremen|Βρέμη|Bremen|Brême|Brema|Bremen|Brema|Bremen|Bremen", "1", "0", "weser", "Werdersee"],
    ["Hannover|Hanover|Ανόβερο|Hannover|Hanovre|Hannover|Hannover|Hanower|Hanôver|Hannover", "2", "0", "leine", "Maschsee"],
    ["Leipzig|Leipzig|Λειψία|Leipzig|Leipzig|Lipsia|Leipzig|Lipsk|Leipzig|Leipzig", "?", "0", "?", "Cospudener See"],
    ["Dresden|Dresden|Δρέσδη|Dresde|Dresde|Dresda|Dresden|Drezno|Dresden|Dresden", "2", "0", "elbe", "?"],
    ["Nürnberg|Nuremberg|Νυρεμβέργη|Núremberg|Nuremberg|Norimberga|Neurenberg|Norymberga|Nuremberga|Nürnberg", "2", "0", "pegnitz", "Dutzendteich, Wöhrder See"],
    ["Kiel|Kiel|Κίελο|Kiel|Kiel|Kiel|Kiel|Kilonia|Kiel|Kiel", "1", "ost", "?", "?"],
    ["Lübeck|Lübeck|Λύμπεκ|Lübeck|Lübeck|Lubecca|Lübeck|Lubeka|Lübeck|Lübeck", "1", "ost", "trave", "?"],
    ["Rostock|Rostock|Ρόστοκ|Rostock|Rostock|Rostock|Rostock|Rostock|Rostock|Rostock", "1", "ost", "warnow", "?"],
    ["Konstanz|Konstanz|Κωνσταντία|Constanza|Constance|Costanza|Konstanz|Konstancja|Constança|Konstanz", "1", "0", "rhein", "bodensee"],
    ["Wien|Vienna|Βιέννη|Viena|Vienne|Vienna|Wenen|Wiedeń|Viena|Viyana", "2", "0", "donau", "?"],
    ["Zürich|Zurich|Ζυρίχη|Zúrich|Zurich|Zurigo|Zürich|Zurych|Zurique|Zürih", "?", "0", "limmat", "zuerichsee"],
    ["Basel|Basel|Βασιλεία|Basilea|Bâle|Basilea|Bazel|Bazylea|Basileia|Basel", "2", "0", "rhein", "?"],
    ["Genf|Geneva|Γενεύη|Ginebra|Genève|Ginevra|Genève|Genewa|Genebra|Cenevre", "?", "0", "rhone", "genfersee"],
    ["Prag|Prague|Πράγα|Praga|Prague|Praga|Praag|Praga|Praga|Prag", "?", "0", "moldau", "?"],
    ["Budapest|Budapest|Βουδαπέστη|Budapest|Budapest|Budapest|Boedapest|Budapeszt|Budapeste|Budapeşte", "2", "0", "donau", "?"],
    ["Warschau|Warsaw|Βαρσοβία|Varsovia|Varsovie|Varsavia|Warschau|Warszawa|Varsóvia|Varşova", "?", "0", "weichsel", "?"],
    ["Danzig|Gdansk|Γκντανσκ|Gdansk|Gdansk|Danzica|Gdansk|Gdańsk|Gdansk|Gdansk", "1", "ost", "?", "?"],
    ["Paris|Paris|Παρίσι|París|Paris|Parigi|Parijs|Paryż|Paris|Paris", "2", "0", "seine", "?"],
    ["Marseille|Marseille|Μασσαλία|Marsella|Marseille|Marsiglia|Marseille|Marsylia|Marselha|Marsilya", "1", "mittel", "?", "?"],
    ["Nizza|Nice|Νίκαια|Niza|Nice|Nizza|Nice|Nicea|Nice|Nice", "1", "mittel", "?", "?"],
    ["London|London|Λονδίνο|Londres|Londres|Londra|Londen|Londyn|Londres|Londra", "1", "0", "themse", "Serpentine"],
    ["Amsterdam|Amsterdam|Άμστερνταμ|Ámsterdam|Amsterdam|Amsterdam|Amsterdam|Amsterdam|Amesterdão|Amsterdam", "1", "0", "amstel", "Sloterplas"],
    ["Rotterdam|Rotterdam|Ρότερνταμ|Róterdam|Rotterdam|Rotterdam|Rotterdam|Rotterdam|Roterdão|Rotterdam", "1", "?", "maas", "?"],
    ["Rom|Rome|Ρώμη|Roma|Rome|Roma|Rome|Rzym|Roma|Roma", "?", "?", "tiber", "?"],
    ["Venedig|Venice|Βενετία|Venecia|Venise|Venezia|Venetië|Wenecja|Veneza|Venedik", "1", "adria", "?", "?"],
    ["Neapel|Naples|Νάπολη|Nápoles|Naples|Napoli|Napels|Neapol|Nápoles|Napoli", "1", "mittel", "?", "?"],
    ["Genua|Genoa|Γένοβα|Génova|Gênes|Genova|Genua|Genua|Génova|Cenova", "1", "mittel", "?", "?"],
    ["Florenz|Florence|Φλωρεντία|Florencia|Florence|Firenze|Florence|Florencja|Florença|Floransa", "0", "0", "arno", "?"],
    ["Mailand|Milan|Μιλάνο|Milán|Milan|Milano|Milaan|Mediolan|Milão|Milano", "?", "0", "?", "?"],
    ["Madrid|Madrid|Μαδρίτη|Madrid|Madrid|Madrid|Madrid|Madryt|Madrid|Madrid", "0", "0", "manzanares", "?"],
    ["Barcelona|Barcelona|Βαρκελώνη|Barcelona|Barcelone|Barcellona|Barcelona|Barcelona|Barcelona|Barselona", "1", "mittel", "?", "?"],
    ["Valencia|Valencia|Βαλένθια|Valencia|Valence|Valencia|Valencia|Walencja|Valência|Valensiya", "1", "mittel", "?", "?"],
    ["Sevilla|Seville|Σεβίλλη|Sevilla|Séville|Siviglia|Sevilla|Sewilla|Sevilha|Sevilla", "2", "0", "guadalquivir", "?"],
    ["Lissabon|Lisbon|Λισαβόνα|Lisboa|Lisbonne|Lisbona|Lissabon|Lizbona|Lisboa|Lizbon", "1", "?", "tejo", "?"],
    ["Athen|Athens|Αθήνα|Atenas|Athènes|Atene|Athene|Ateny|Atenas|Atina", "piraeus", "?", "?", "?"],
    ["Thessaloniki|Thessaloniki|Θεσσαλονίκη|Salónica|Thessalonique|Salonicco|Thessaloniki|Saloniki|Salonica|Selanik", "1", "aegaeis", "?", "?"],
    ["Istanbul|Istanbul|Κωνσταντινούπολη|Estambul|Istanbul|Istanbul|Istanbul|Stambuł|Istambul|İstanbul", "1", "marmara", "?", "?"],
    ["New York|New York|Νέα Υόρκη|Nueva York|New York|New York|New York|Nowy Jork|Nova Iorque|New York", "1", "atlantik", "hudson eastriver", "?"]
  ];
  // Namen mit Artikel (erster Fall) in jeder Sprache
  var NAME = {
    elbe: "die Elbe|the Elbe|ο Έλβας|el Elba|l'Elbe|l'Elba|de Elbe|Łaba|o Elba|Elbe",
    alster: "die Alster|the Alster|ο Άλστερ|el Alster|l'Alster|l'Alster|de Alster|Alster|o Alster|Alster",
    spree: "die Spree|the Spree|ο Σπρέε|el Spree|la Spree|la Sprea|de Spree|Sprewa|o Spree|Spree",
    havel: "die Havel|the Havel|ο Χάφελ|el Havel|la Havel|l'Havel|de Havel|Hawela|o Havel|Havel",
    isar: "die Isar|the Isar|ο Ίζαρ|el Isar|l'Isar|l'Isar|de Isar|Izara|o Isar|Isar",
    rhein: "der Rhein|the Rhine|ο Ρήνος|el Rin|le Rhin|il Reno|de Rijn|Ren|o Reno|Ren",
    main: "der Main|the Main|ο Μάιν|el Meno|le Main|il Meno|de Main|Men|o Meno|Main",
    neckar: "der Neckar|the Neckar|ο Νέκαρ|el Neckar|le Neckar|il Neckar|de Neckar|Neckar|o Neckar|Neckar",
    weser: "die Weser|the Weser|ο Βέζερ|el Weser|la Weser|il Weser|de Wezer|Wezera|o Weser|Weser",
    leine: "die Leine|the Leine|ο Λάινε|el Leine|la Leine|la Leine|de Leine|Leine|o Leine|Leine",
    pegnitz: "die Pegnitz|the Pegnitz|ο Πέγκνιτς|el Pegnitz|la Pegnitz|il Pegnitz|de Pegnitz|Pegnitz|o Pegnitz|Pegnitz",
    trave: "die Trave|the Trave|ο Τράβε|el Trave|la Trave|il Trave|de Trave|Trawa|o Trave|Trave",
    warnow: "die Warnow|the Warnow|ο Βάρνοφ|el Warnow|la Warnow|il Warnow|de Warnow|Warnow|o Warnow|Warnow",
    donau: "die Donau|the Danube|ο Δούναβης|el Danubio|le Danube|il Danubio|de Donau|Dunaj|o Danúbio|Tuna",
    limmat: "die Limmat|the Limmat|ο Λίματ|el Limmat|la Limmat|la Limmat|de Limmat|Limmat|o Limmat|Limmat",
    rhone: "die Rhone|the Rhône|ο Ροδανός|el Ródano|le Rhône|il Rodano|de Rhône|Rodan|o Ródano|Rhône",
    moldau: "die Moldau|the Vltava|ο Μολδάβας|el Moldava|la Vltava|la Moldava|de Moldau|Wełtawa|o Moldava|Vltava",
    weichsel: "die Weichsel|the Vistula|ο Βιστούλας|el Vístula|la Vistule|la Vistola|de Wisła|Wisła|o Vístula|Vistül",
    seine: "die Seine|the Seine|ο Σηκουάνας|el Sena|la Seine|la Senna|de Seine|Sekwana|o Sena|Sen",
    themse: "die Themse|the Thames|ο Τάμεσης|el Támesis|la Tamise|il Tamigi|de Theems|Tamiza|o Tamisa|Thames",
    amstel: "die Amstel|the Amstel|ο Άμστελ|el Amstel|l'Amstel|l'Amstel|de Amstel|Amstel|o Amstel|Amstel",
    maas: "die Neue Maas|the Nieuwe Maas|ο Νέος Μάας|el Nuevo Mosa|la Nouvelle Meuse|la Nuova Mosa|de Nieuwe Maas|Nowa Moza|o Novo Mosa|Nieuwe Maas",
    tiber: "der Tiber|the Tiber|ο Τίβερης|el Tíber|le Tibre|il Tevere|de Tiber|Tyber|o Tibre|Tiber",
    arno: "der Arno|the Arno|ο Άρνος|el Arno|l'Arno|l'Arno|de Arno|Arno|o Arno|Arno",
    manzanares: "der Manzanares|the Manzanares|ο Μανθανάρες|el Manzanares|le Manzanares|il Manzanarre|de Manzanares|Manzanares|o Manzanares|Manzanares",
    guadalquivir: "der Guadalquivir|the Guadalquivir|ο Γουαδαλκιβίρ|el Guadalquivir|le Guadalquivir|il Guadalquivir|de Guadalquivir|Gwadalkiwir|o Guadalquivir|Guadalquivir",
    tejo: "der Tejo|the Tagus|ο Τάγος|el Tajo|le Tage|il Tago|de Taag|Tag|o Tejo|Tejo",
    hudson: "der Hudson River|the Hudson River|ο Χάντσον|el Hudson|l'Hudson|l'Hudson|de Hudson|Hudson|o Hudson|Hudson",
    eastriver: "der East River|the East River|ο Ιστ Ρίβερ|el East River|l'East River|l'East River|de East River|East River|o East River|East River",
    bodensee: "der Bodensee|Lake Constance|η λίμνη της Κωνσταντίας|el lago de Constanza|le lac de Constance|il lago di Costanza|het Bodenmeer|Jezioro Bodeńskie|o lago de Constança|Konstanz Gölü",
    zuerichsee: "der Zürichsee|Lake Zurich|η λίμνη της Ζυρίχης|el lago de Zúrich|le lac de Zurich|il lago di Zurigo|het Meer van Zürich|Jezioro Zuryskie|o lago de Zurique|Zürih Gölü",
    genfersee: "der Genfer See|Lake Geneva|η λίμνη της Γενεύης|el lago Lemán|le lac Léman|il lago di Ginevra|het Meer van Genève|Jezioro Genewskie|o lago Léman|Cenevre Gölü",
    ost: "die Ostsee|the Baltic Sea|η Βαλτική Θάλασσα|el mar Báltico|la mer Baltique|il Mar Baltico|de Oostzee|Morze Bałtyckie|o mar Báltico|Baltık Denizi",
    mittel: "das Mittelmeer|the Mediterranean Sea|η Μεσόγειος|el mar Mediterráneo|la mer Méditerranée|il Mar Mediterraneo|de Middellandse Zee|Morze Śródziemne|o mar Mediterrâneo|Akdeniz",
    adria: "die Adria|the Adriatic Sea|η Αδριατική|el mar Adriático|la mer Adriatique|il Mar Adriatico|de Adriatische Zee|Morze Adriatyckie|o mar Adriático|Adriyatik Denizi",
    aegaeis: "die Ägäis|the Aegean Sea|το Αιγαίο|el mar Egeo|la mer Égée|il Mar Egeo|de Egeïsche Zee|Morze Egejskie|o mar Egeu|Ege Denizi",
    marmara: "das Marmarameer|the Sea of Marmara|η θάλασσα του Μαρμαρά|el mar de Mármara|la mer de Marmara|il Mar di Marmara|de Zee van Marmara|Morze Marmara|o mar de Mármara|Marmara Denizi",
    atlantik: "der Atlantik|the Atlantic Ocean|ο Ατλαντικός|el océano Atlántico|l'océan Atlantique|l'Oceano Atlantico|de Atlantische Oceaan|Ocean Atlantycki|o oceano Atlântico|Atlas Okyanusu",
    piraeus: "Piräus|Piraeus|Πειραιάς|El Pireo|Le Pirée|Il Pireo|Piraeus|Pireus|Pireu|Pire"
  };
  // p Hafen, l See, r Fluss, s Meer (Suchmuster ohne Akzente); w = Füllwörter; wh = "welcher …": Antwort ohne "Ja"
  var T = {
    de: { p: "hafen|seehafen|binnenhafen", l: "see|seen|badesee", r: "fluss|flusse|fliesst|fliessen", s: "meer|kuste|ozean", wh: "welche\\w*|wie",
      w: "hat hatte besitzt haben ein eine einen einem eigenen grossen einer gibt es in der die das den dem von im am an durch bei liegt ist die stadt da dort denn eigentlich auch direkt welcher welche welchen welchem wie heisst und oder nahe",
      and: " und ", yes: "Ja, ", p1: "Ja, {c} hat einen Hafen.", px: "Ja, {c} hat einen Hafen: {x}.", p2: "Ja, {c} hat einen Binnenhafen.", p0: "Nein, {c} hat keinen Hafen.", l1: "zum Beispiel {x}.", r1: "Durch {c} fließt {x}.", r2: "Durch {c} fließen {x}.", s1: "Ja, {c} liegt am Meer: {x}.", s0: "Nein, {c} liegt nicht direkt am Meer." },
    en: { p: "ports?|harbou?rs?", l: "lakes?", r: "rivers?", s: "sea|coast|ocean|seaside", wh: "which|what",
      w: "does do has have a an any is there in at on by near the of city which what flows runs flow run through located lie lies situated name whats s own big are next to",
      and: " and ", yes: "Yes, ", p1: "Yes, {c} has a port.", px: "Yes, {c} has a port: {x}.", p2: "Yes, {c} has an inland port.", p0: "No, {c} doesn't have a port.", l1: "for example {x}.", r1: "{X} flows through {c}.", r2: "{X} flow through {c}.", s1: "Yes, {c} is on the sea: {x}.", s0: "No, {c} isn't directly on the sea." },
    el: { p: "λιμανι|λιμανια", l: "λιμνη|λιμνεσ", r: "ποταμι|ποταμια|ποταμοσ|ποταμο", s: "θαλασσα|παραλια|ακτη", wh: "ποι\\S*",
      w: "εχει ενα μια ενασ εναν υπαρχει υπαρχουν η ο το οι τα στο στη στην στον τησ του την τον μεσα απο διασχιζει περναει περνα ρεει βρισκεται ειναι κοντα διπλα σε πολη ποιο ποιοσ ποια ποιον δικο μεγαλο λεγεται πωσ",
      and: " και ", yes: "Ναι, ", p1: "{c}: ναι, έχει λιμάνι.", px: "{c}: ναι, έχει λιμάνι. Είναι ο {x}.", p2: "{c}: ναι, έχει ποτάμιο λιμάνι.", p0: "{c}: όχι, δεν έχει λιμάνι.", l1: "για παράδειγμα {x}.", r1: "{c}: από εδώ περνάει {x}.", r2: "{c}: από εδώ περνούν {x}.", s1: "{c}: ναι, είναι δίπλα στη θάλασσα. Είναι {x}.", s0: "{c}: όχι, δεν είναι ακριβώς δίπλα στη θάλασσα." },
    es: { p: "puertos?", l: "lagos?", r: "rios?", s: "mar|costa|oceano", wh: "que|cual",
      w: "tiene hay un una algun en el la los de del al junto a esta que cual pasa por atraviesa ciudad se encuentra cerca propio gran es cruza como llama",
      and: " y ", yes: "Sí, ", p1: "Sí, {c} tiene puerto.", px: "Sí, {c} tiene puerto: {x}.", p2: "Sí, {c} tiene un puerto fluvial.", p0: "No, {c} no tiene puerto.", l1: "por ejemplo {x}.", r1: "Por {c} pasa {x}.", r2: "Por {c} pasan {x}.", s1: "Sí, {c} está junto al mar: {x}.", s0: "No, {c} no está directamente junto al mar." },
    fr: { p: "ports?", l: "lacs?", r: "fleuves?|rivieres?", s: "mer|cote|ocean", wh: "quel\\w*",
      w: "est ce que qu y a t il elle un une des de du la le les l d au bord en dans ville quel quelle quels traverse passe par coule se trouve situe situee possede pres grand propre sur",
      and: " et ", yes: "Oui, ", p1: "Oui, {c} a un port.", px: "Oui, {c} a un port : {x}.", p2: "Oui, {c} a un port fluvial.", p0: "Non, {c} n'a pas de port.", l1: "par exemple {x}.", r1: "À {c} coule {x}.", r2: "À {c} coulent {x}.", s1: "Oui, {c} est au bord de la mer : {x}.", s0: "Non, {c} n'est pas directement au bord de la mer." },
    it: { p: "porto|porti", l: "lago|laghi", r: "fiume|fiumi", s: "mare|costa|oceano", wh: "qual\\w*|che",
      w: "ha c e ci sono un uno una il lo la i di a ad in sul al del della si trova che quale quali qual passa per attraversa scorre citta vicino proprio grande attraverso da",
      and: " e ", yes: "Sì, ", p1: "Sì, {c} ha un porto.", px: "Sì, {c} ha un porto: {x}.", p2: "Sì, {c} ha un porto fluviale.", p0: "No, {c} non ha un porto.", l1: "per esempio {x}.", r1: "A {c} scorre {x}.", r2: "A {c} scorrono {x}.", s1: "Sì, {c} è sul mare: {x}.", s0: "No, {c} non è direttamente sul mare." },
    nl: { p: "havens?|zeehaven|binnenhaven", l: "meer|meren", r: "rivier|rivieren", s: "zee|kust|oceaan", wh: "welke|wat|hoe",
      w: "heeft is er een in de het van aan ligt welke wat stroomt door loopt stad bij hebben eigen grote zijn hoe",
      and: " en ", yes: "Ja, ", p1: "Ja, {c} heeft een haven.", px: "Ja, {c} heeft een haven: {x}.", p2: "Ja, {c} heeft een binnenhaven.", p0: "Nee, {c} heeft geen haven.", l1: "bijvoorbeeld {x}.", r1: "Door {c} stroomt {x}.", r2: "Door {c} stromen {x}.", s1: "Ja, {c} ligt aan zee: {x}.", s0: "Nee, {c} ligt niet direct aan zee." },
    pl: { p: "port|portu|porty", l: "jezioro|jeziora|jezior", r: "rzeka|rzeki|rzeke|rzeka", s: "morze|morzem|morza|wybrzezu", wh: "jak\\w*",
      w: "czy ma w we jest sa nad przez plynie przeplywa lezy jaka jakie jakas jakies jaki swoj wlasny duzy miasto miescie miasta blisko sie nazywa",
      and: " i ", yes: "Tak, ", p1: "Tak, {c} ma port.", px: "Tak, {c} ma port: {x}.", p2: "Tak, {c} ma port rzeczny.", p0: "Nie, {c} nie ma portu.", l1: "na przykład {x}.", r1: "{c}: płynie tu {x}.", r2: "{c}: płyną tu {x}.", s1: "Tak, {c} leży nad morzem: {x}.", s0: "Nie, {c} nie leży bezpośrednio nad morzem." },
    pt: { p: "portos?", l: "lagos?", r: "rios?", s: "mar|costa|oceano|praia", wh: "que|qual",
      w: "tem ha existe um uma algum em no na o a os de do da ao junto fica que qual passa por pela pelo atravessa cidade perto esta situada proprio grande e se chama corre",
      and: " e ", yes: "Sim, ", p1: "Sim, {c} tem um porto.", px: "Sim, {c} tem um porto: {x}.", p2: "Sim, {c} tem um porto fluvial.", p0: "Não, {c} não tem porto.", l1: "por exemplo {x}.", r1: "Por {c} passa {x}.", r2: "Por {c} passam {x}.", s1: "Sim, {c} fica junto ao mar: {x}.", s0: "Não, {c} não fica mesmo junto ao mar." },
    tr: { p: "liman\\w*", l: "gol|golu|goller|golleri", r: "nehir|nehri|irmak|irmagi|nehirler", s: "deniz\\w*|sahil\\w*|kiyisi\\w*", wh: "hangi\\w*",
      w: "var mi mu mudur midir bir hangi hangisi geciyor gecer akar icinden sehri sehrinin sehrinde kenarinda kiyisinda da de ta te in un nin nun dan den tan ten ya ye a e i u si adi ne",
      and: " ve ", yes: "Evet, ", p1: "Evet, {c} bir liman şehridir.", px: "{c}: evet, limanı var: {x}.", p2: "{c}: evet, nehir limanı var.", p0: "{c}: hayır, limanı yok.", l1: "örneğin {x}.", r1: "{c}: buradan {x} geçer.", r2: "{c}: buradan {x} geçer.", s1: "{c}: evet, deniz kıyısında: {x}.", s0: "{c}: hayır, doğrudan deniz kıyısında değil." }
  };
  function norm(s) {
    return String(s).toLowerCase().replace(/ß/g, "ss").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i").replace(/ł/g, "l").replace(/ς/g, "σ").replace(/[^\p{L}\d]+/gu, " ").trim();
  }
  function up(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  var cache = {};
  function names(l) { // [Muster, Stadt], längste Namen zuerst
    if (cache[l]) return cache[l];
    var k = ORDER.indexOf(l), out = [];
    CITY.forEach(function (c) {
      var n = c[0].split("|"), own = norm(n[k]), forms = {};
      forms[own] = 1; forms[norm(n[0])] = 1; forms[norm(n[1])] = 1;
      if (l === "it" && own === "monaco di baviera") forms.monaco = 1;
      Object.keys(forms).forEach(function (f) {
        // Polnisch: "w Hamburgu", "przez Kolonię", "w Warszawie"; Türkisch: "Hamburgda"
        var end = l === "pl" && f.length > 4 && f === own ? f.replace(/(?:[aoey]|ia)$/, "") + "\\w{0,3}" : l === "tr" ? f + "(?:d[ae]n?|t[ae]n?|n?[iu]n|y?[ae]|[iu])?" : f;
        out.push([new RegExp("(^| )(?:" + end + ")(?= |$)"), c, f.length]);
      });
    });
    return cache[l] = out.sort(function (a, b) { return b[2] - a[2]; });
  }
  root.livoStadt = function (text, lang) {
    var l = lang || (typeof LANG === "string" ? LANG : "de"), X = T[l], k = ORDER.indexOf(l), s = norm(text), hit = null, m, id = "", rest;
    if (!X || !s || s.length > 90) return null;
    s = s.replace(/ am main(?= |$)/, " ").trim();
    names(l).some(function (n) { m = n[0].exec(s); if (m) { hit = n[1]; rest = s.slice(0, m.index) + " " + s.slice(m.index + m[0].length); } return !!m; });
    if (!hit) return null;
    ["p", "l", "r", "s"].forEach(function (x) { var r = new RegExp("(^| )(?:" + X[x] + ")(?= |$)", "g"); if (r.test(rest)) { id = id ? "?" : x; rest = rest.replace(r, " "); } });
    if (!id || id === "?") return null;
    var fill = {}; X.w.split(" ").forEach(function (w) { fill[w] = 1; });
    var words = rest.split(" ").filter(Boolean);
    if (words.some(function (w) { return !fill[w]; })) return null;
    var c = hit[0].split("|")[k], v = hit[{ p: 1, s: 2, r: 3, l: 4 }[id]], wh = new RegExp("(^| )(?:" + X.wh + ")(?= |$)").test(s.replace(/est ce que?/, " "));
    if (v === "?") return null;
    function name(x) { return NAME[x] ? NAME[x].split("|")[k] : x; }
    function say(t, x) { var o = t.replace("{c}", c).replace("{X}", up(x || "")).replace("{x}", x || ""); return l === "fr" ? o.replace(/ ([:?!;])/g, "\u00a0$1") : o; }
    if (id === "p") return v === "1" || v === "2" || v === "0" ? say(X["p" + v]) : say(X.px, name(v));
    if (id === "s") return v === "0" ? say(X.s0) : say(X.s1, name(v));
    var list = id === "l" ? (NAME[v] ? [name(v)] : v.split(", ")) : v.split(" ").map(name);
    var x = list.join(X.and);
    if (id === "r") return up(say(list.length > 1 ? X.r2 : X.r1, x));
    // Ein See ohne Artikel in der Tabelle: nur der Name ("zum Beispiel: Maschsee")
    var tail = NAME[v] ? say(X.l1, x) : say(X.l1, x).replace(" " + x, (l === "fr" ? "\u00a0: " : ": ") + x);
    return wh ? up(tail) : X.yes + tail;
  };

  // "Welche Währung hat Johannesburg?", "Vorwahl von Porto", "Brauche ich in Kapstadt einen Adapter?": Ort suchen (weather.js,
  // app/orte), dann für sein Land antworten (laender.js). Kleine Orte nicht: "Papa" ist auch eine Stadt in Ungarn.
  var LOOK = { de: "Ich schaue nach …", en: "Let me check …", el: "Κοιτάζω …", es: "Lo miro …", fr: "Je regarde …", it: "Controllo …", nl: "Ik kijk het na …", pl: "Sprawdzam …", pt: "Estou a ver …", tr: "Bakıyorum …" };
  root.livoOrtLand = function (text) {
    var W = root.livoPlaces, N = root.livoLand;
    if (!W || !N || !N.cities || !W.use()) return null;
    var list = N.cities(text);
    if (!list.length) return null;
    function next(i) {
      if (i >= list.length) return Promise.resolve(null);
      return W.firstOf([{ t: list[i].t }]).then(function (f) {
        var p = f && f.p, land = "", r;
        if (!p || (p.pop !== undefined && p.pop < (typeof HOLIDAY_DEFAULT !== "undefined" && p.cc === HOLIDAY_DEFAULT[LANG] ? 10 : 50))) return next(i + 1);
        r = N.inLand(list[i].rest, p.cc);
        if (!r) return next(i + 1);
        try { land = new Intl.DisplayNames([LANG], { type: "region" }).of(p.cc); } catch (e) {}
        return { text: (land && norm(land) !== norm(p.n) ? p.n + " – " + land + ". " : "") + r };
      });
    }
    return { now: LOOK[LANG], later: next(0).catch(function () { return null; }) };
  };
})(typeof window !== "undefined" ? window : globalThis);
