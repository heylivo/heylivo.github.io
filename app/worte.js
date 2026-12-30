// heylivo: Fragen zu Wörtern in "Frag Livo" (seit 26.12.2026) - auf dem Gerät, ohne KI, in allen 10 Sprachen.
//   "Wie sagt man guten Morgen auf Türkisch?", "Was heißt gato auf Deutsch?", "Was ist das Gegenteil von heiß?", "Was reimt sich auf Haus?",
//   "Anderes Wort für schön", "Mehrzahl von Kaktus" (Deutsch, Englisch), "Der, die oder das Butter?" (Deutsch), "Wie heißt das Baby vom Hund?",
//   "Welche Farbe entsteht aus Blau und Gelb?"
// W = Wörterbuch: je Zeile ein Begriff in de|en|el|es|fr|it|nl|pl|pt|tr, "/" = weitere Schreibweise (nur zum Erkennen).
//   So kann jede Sprache in jede andere übersetzt werden. Neue Wörter einfach als Zeile anhängen.
// Unbekanntes Wort: Livo sagt ehrlich, dass er es noch nicht weiß, statt etwas Falsches zu antworten.
// In index.html NACH listen.js laden; greeting.js fragt hier direkt nach den Aufzählungen.
(function () {
  var LS = ["de", "en", "el", "es", "fr", "it", "nl", "pl", "pt", "tr"];
  var W = `Hallo|Hello/hi|Γεια σου/γεια|Hola|Bonjour/salut|Ciao|Hallo/hoi|Cześć|Olá|Merhaba/selam
Guten Morgen|Good morning|Καλημέρα|Buenos días|Bonjour|Buongiorno|Goedemorgen|Dzień dobry|Bom dia|Günaydın
Guten Tag|Good afternoon/good day|Καλημέρα/καλό απόγευμα|Buenas tardes|Bonjour|Buongiorno|Goedendag/goedemiddag|Dzień dobry|Boa tarde|İyi günler
Guten Abend|Good evening|Καλησπέρα|Buenas noches|Bonsoir|Buonasera|Goedenavond|Dobry wieczór|Boa noite|İyi akşamlar
Gute Nacht|Good night|Καληνύχτα|Buenas noches|Bonne nuit|Buonanotte|Goedenacht/welterusten|Dobranoc|Boa noite|İyi geceler
Tschüss|Bye/bye bye|Γεια/αντίο|Adiós|Au revoir/salut|Ciao|Doei/dag|Cześć/pa|Tchau/adeus|Hoşça kal/güle güle
Auf Wiedersehen|Goodbye|Αντίο|Adiós/hasta luego|Au revoir|Arrivederci|Tot ziens|Do widzenia|Adeus|Hoşça kalın
Bis bald|See you soon|Τα λέμε σύντομα|Hasta pronto|À bientôt|A presto|Tot snel/tot gauw|Do zobaczenia|Até breve|Görüşürüz
Bitte|Please|Παρακαλώ|Por favor|S'il vous plaît/s'il te plaît|Per favore|Alsjeblieft/alstublieft|Proszę|Por favor/se faz favor|Lütfen
Danke/Dankeschön|Thank you/thanks|Ευχαριστώ|Gracias|Merci|Grazie|Dank je wel/bedankt/dank je|Dziękuję|Obrigado/obrigada|Teşekkür ederim/teşekkürler/sağ ol
Vielen Dank|Thank you very much/many thanks|Ευχαριστώ πολύ|Muchas gracias|Merci beaucoup|Grazie mille|Heel erg bedankt/hartelijk dank|Dziękuję bardzo|Muito obrigado/muito obrigada|Çok teşekkür ederim
Ich habe Hunger|I'm hungry|Πεινάω|Tengo hambre|J'ai faim|Ho fame|Ik heb honger|Jestem głodny|Tenho fome|Acıktım
Ich habe Durst|I'm thirsty|Διψάω|Tengo sed|J'ai soif|Ho sete|Ik heb dorst|Chce mi się pić|Tenho sede|Susadım
Gern geschehen|You're welcome|Παρακαλώ/τίποτα|De nada|De rien/je vous en prie|Prego/di niente|Graag gedaan|Nie ma za co|De nada|Rica ederim/bir şey değil
Ja|Yes|Ναι|Sí|Oui|Sì|Ja|Tak|Sim|Evet
Nein|No|Όχι|No|Non|No|Nee|Nie|Não|Hayır
Vielleicht|Maybe/perhaps|Ίσως|Quizás/tal vez|Peut-être|Forse|Misschien|Może|Talvez|Belki
Entschuldigung|Excuse me/sorry|Συγγνώμη|Perdón/disculpe|Pardon/excusez-moi|Scusi/scusa|Sorry/pardon|Przepraszam|Desculpe/desculpa|Pardon/affedersiniz
Prost/zum Wohl|Cheers|Γεια μας/στην υγειά μας|Salud|Santé|Salute/cin cin|Proost|Na zdrowie|Saúde|Şerefe
Guten Appetit|Enjoy your meal/bon appetit|Καλή όρεξη|Buen provecho/que aproveche|Bon appétit|Buon appetito|Eet smakelijk|Smacznego|Bom apetite|Afiyet olsun
Gesundheit|Bless you|Γείτσες/γεια σου|Salud/jesús|À vos souhaits/à tes souhaits|Salute|Gezondheid|Na zdrowie|Santinho/saúde|Çok yaşa
Alles Gute zum Geburtstag/Herzlichen Glückwunsch zum Geburtstag|Happy birthday|Χρόνια πολλά|Feliz cumpleaños|Joyeux anniversaire/bon anniversaire|Buon compleanno|Gefeliciteerd met je verjaardag/fijne verjaardag|Wszystkiego najlepszego z okazji urodzin/wszystkiego najlepszego|Feliz aniversário/parabéns|Doğum günün kutlu olsun/iyi ki doğdun
Herzlichen Glückwunsch/Glückwunsch|Congratulations|Συγχαρητήρια|Felicidades/enhorabuena|Félicitations|Congratulazioni/auguri|Gefeliciteerd|Gratulacje|Parabéns|Tebrikler
Frohe Weihnachten|Merry Christmas/happy Christmas|Καλά Χριστούγεννα|Feliz Navidad|Joyeux Noël|Buon Natale|Vrolijk kerstfeest/fijne kerst|Wesołych Świąt|Feliz Natal|Mutlu Noeller
Frohes neues Jahr/gutes neues Jahr/Prosit Neujahr|Happy New Year|Καλή χρονιά/ευτυχισμένο το νέο έτος|Feliz Año Nuevo/próspero año nuevo|Bonne année|Buon anno/felice anno nuovo|Gelukkig nieuwjaar|Szczęśliwego Nowego Roku|Feliz Ano Novo|Mutlu yıllar
Frohe Ostern|Happy Easter|Καλό Πάσχα|Felices Pascuas|Joyeuses Pâques|Buona Pasqua|Vrolijk Pasen|Wesołych Świąt Wielkanocnych|Feliz Páscoa|Mutlu Paskalyalar
Ich liebe dich|I love you|Σ' αγαπώ|Te quiero/te amo|Je t'aime|Ti amo/ti voglio bene|Ik hou van je|Kocham cię|Amo-te|Seni seviyorum
Ich vermisse dich|I miss you|Μου λείπεις|Te echo de menos/te extraño|Tu me manques|Mi manchi|Ik mis je|Tęsknię za tobą|Tenho saudades tuas|Seni özledim
Wie geht es dir/wie geht's|How are you|Τι κάνεις|Cómo estás/qué tal|Comment ça va/ça va|Come stai|Hoe gaat het|Jak się masz/co słychać|Como estás/tudo bem|Nasılsın
Ich heiße|My name is|Με λένε|Me llamo|Je m'appelle|Mi chiamo|Ik heet|Nazywam się|Chamo-me|Benim adım
Ich verstehe nicht|I don't understand|Δεν καταλαβαίνω|No entiendo|Je ne comprends pas|Non capisco|Ik begrijp het niet|Nie rozumiem|Não percebo/não entendo|Anlamıyorum
Sprechen Sie Englisch|Do you speak English|Μιλάτε αγγλικά|Habla inglés|Parlez-vous anglais|Parla inglese|Spreekt u Engels|Czy mówi pan po angielsku|Fala inglês|İngilizce biliyor musunuz
Wie viel kostet das/was kostet das|How much is it/how much does it cost|Πόσο κάνει/πόσο κοστίζει|Cuánto cuesta|Combien ça coûte|Quanto costa|Hoeveel kost het/wat kost dat|Ile to kosztuje|Quanto custa|Bu ne kadar/ne kadar
Die Rechnung, bitte/die Rechnung bitte|The bill, please/the check please|Τον λογαριασμό, παρακαλώ|La cuenta, por favor|L'addition, s'il vous plaît|Il conto, per favore|De rekening, alstublieft|Rachunek, proszę/poproszę rachunek|A conta, por favor|Hesap, lütfen
Wo ist die Toilette|Where is the toilet/where is the bathroom|Πού είναι η τουαλέτα|Dónde está el baño|Où sont les toilettes|Dov'è il bagno|Waar is het toilet/waar is de wc|Gdzie jest toaleta|Onde é a casa de banho|Tuvalet nerede
Hilfe|Help|Βοήθεια|Ayuda/socorro|Au secours/à l'aide/aide|Aiuto|Help|Pomocy/pomoc|Socorro/ajuda|İmdat/yardım
Willkommen|Welcome|Καλώς ήρθες/καλώς ορίσατε|Bienvenido/bienvenida|Bienvenue|Benvenuto/benvenuti|Welkom|Witamy|Bem-vindo|Hoş geldiniz/hoş geldin
Gute Besserung|Get well soon|Περαστικά|Que te mejores|Bon rétablissement|Guarisci presto|Beterschap|Szybkiego powrotu do zdrowia|As melhoras|Geçmiş olsun
Viel Glück/viel Erfolg|Good luck|Καλή τύχη/καλή επιτυχία|Buena suerte|Bonne chance|Buona fortuna/in bocca al lupo|Veel succes/veel geluk|Powodzenia|Boa sorte|İyi şanslar/bol şans
Gute Reise|Have a good trip|Καλό ταξίδι|Buen viaje|Bon voyage|Buon viaggio|Goede reis|Szczęśliwej podróży|Boa viagem|İyi yolculuklar
Schönes Wochenende|Have a nice weekend|Καλό Σαββατοκύριακο|Buen fin de semana|Bon week-end|Buon fine settimana|Fijn weekend|Miłego weekendu|Bom fim de semana|İyi hafta sonları
eins|one|ένα|uno|un|uno|een|jeden|um|bir
zwei|two|δύο|dos|deux|due|twee|dwa|dois|iki
drei|three|τρία|tres|trois|tre|drie|trzy|três|üç
vier|four|τέσσερα|cuatro|quatre|quattro|vier|cztery|quatro|dört
fünf|five|πέντε|cinco|cinq|cinque|vijf|pięć|cinco|beş
sechs|six|έξι|seis|six|sei|zes|sześć|seis|altı
sieben|seven|επτά/εφτά|siete|sept|sette|zeven|siedem|sete|yedi
acht|eight|οκτώ/οχτώ|ocho|huit|otto|acht|osiem|oito|sekiz
neun|nine|εννέα/εννιά|nueve|neuf|nove|negen|dziewięć|nove|dokuz
zehn|ten|δέκα|diez|dix|dieci|tien|dziesięć|dez|on
hundert|hundred|εκατό|cien|cent|cento|honderd|sto|cem|yüz
Hund|dog|σκύλος|perro|chien|cane|hond|pies|cão|köpek
Katze|cat|γάτα|gato|chat|gatto|kat|kot|gato|kedi
Pferd|horse|άλογο|caballo|cheval|cavallo|paard|koń|cavalo|at
Kuh|cow|αγελάδα|vaca|vache|mucca|koe|krowa|vaca|inek
Schwein|pig|γουρούνι|cerdo|cochon|maiale|varken|świnia|porco|domuz
Schaf|sheep|πρόβατο|oveja|mouton|pecora|schaap|owca|ovelha|koyun
Huhn|chicken/hen|κότα|gallina|poule|gallina|kip|kura|galinha|tavuk
Vogel|bird|πουλί|pájaro|oiseau|uccello|vogel|ptak|pássaro|kuş
Fisch|fish|ψάρι|pescado/pez|poisson|pesce|vis|ryba|peixe|balık
Maus|mouse|ποντίκι|ratón|souris|topo|muis|mysz|rato|fare
Hase|hare/rabbit|λαγός|liebre|lièvre|lepre|haas|zając|lebre|tavşan
Bär|bear|αρκούδα|oso|ours|orso|beer|niedźwiedź|urso|ayı
Löwe|lion|λιοντάρι|león|lion|leone|leeuw|lew|leão|aslan
Schmetterling|butterfly|πεταλούδα|mariposa|papillon|farfalla|vlinder|motyl|borboleta|kelebek
Biene|bee|μέλισσα|abeja|abeille|ape|bij|pszczoła|abelha|arı
Haus|house|σπίτι|casa|maison|casa|huis|dom|casa|ev
Wohnung|flat/apartment|διαμέρισμα|piso/apartamento|appartement|appartamento|appartement|mieszkanie|apartamento|daire
Zimmer|room|δωμάτιο|habitación|chambre|camera/stanza|kamer|pokój|quarto|oda
Küche|kitchen|κουζίνα|cocina|cuisine|cucina|keuken|kuchnia|cozinha|mutfak
Tür|door|πόρτα|puerta|porte|porta|deur|drzwi|porta|kapı
Fenster|window|παράθυρο|ventana|fenêtre|finestra|raam|okno|janela|pencere
Tisch|table|τραπέζι|mesa|table|tavolo|tafel|stół|mesa|masa
Stuhl|chair|καρέκλα|silla|chaise|sedia|stoel|krzesło|cadeira|sandalye
Bett|bed|κρεβάτι|cama|lit|letto|bed|łóżko|cama|yatak
Schlüssel|key|κλειδί|llave|clé|chiave|sleutel|klucz|chave|anahtar
Baum|tree|δέντρο|árbol|arbre|albero|boom|drzewo|árvore|ağaç
Blume|flower|λουλούδι|flor|fleur|fiore|bloem|kwiat|flor|çiçek
Garten|garden|κήπος|jardín|jardin|giardino|tuin|ogród|jardim|bahçe
Wald|forest/wood|δάσος|bosque|forêt|bosco|bos|las|floresta|orman
Meer|sea|θάλασσα|mar|mer|mare|zee|morze|mar|deniz
Strand|beach|παραλία|playa|plage|spiaggia|strand|plaża|praia|plaj
Berg|mountain|βουνό|montaña|montagne|montagna|berg|góra|montanha|dağ
See|lake|λίμνη|lago|lac|lago|meer|jezioro|lago|göl
Fluss|river|ποτάμι|río|rivière/fleuve|fiume|rivier|rzeka|rio|nehir
Insel|island|νησί|isla|île|isola|eiland|wyspa|ilha|ada
Sonne|sun|ήλιος|sol|soleil|sole|zon|słońce|sol|güneş
Mond|moon|φεγγάρι|luna|lune|luna|maan|księżyc|lua|ay
Stern|star|αστέρι|estrella|étoile|stella|ster|gwiazda|estrela|yıldız
Himmel|sky|ουρανός|cielo|ciel|cielo|hemel|niebo|céu|gökyüzü
Regen|rain|βροχή|lluvia|pluie|pioggia|regen|deszcz|chuva|yağmur
Schnee|snow|χιόνι|nieve|neige|neve|sneeuw|śnieg|neve|kar
Wind|wind|άνεμος|viento|vent|vento|wind|wiatr|vento|rüzgar
Feuer|fire|φωτιά|fuego|feu|fuoco|vuur|ogień|fogo|ateş
Wasser|water|νερό|agua|eau|acqua|water|woda|água|su
Brot|bread|ψωμί|pan|pain|pane|brood|chleb|pão|ekmek
Käse|cheese|τυρί|queso|fromage|formaggio|kaas|ser|queijo|peynir
Milch|milk|γάλα|leche|lait|latte|melk|mleko|leite|süt
Butter|butter|βούτυρο|mantequilla|beurre|burro|boter|masło|manteiga|tereyağı
Ei|egg|αυγό|huevo|œuf/oeuf|uovo|ei|jajko|ovo|yumurta
Fleisch|meat|κρέας|carne|viande|carne|vlees|mięso|carne|et
Salz|salt|αλάτι|sal|sel|sale|zout|sól|sal|tuz
Zucker|sugar|ζάχαρη|azúcar|sucre|zucchero|suiker|cukier|açúcar|şeker
Kaffee|coffee|καφές|café|café|caffè|koffie|kawa|café|kahve
Tee|tea|τσάι|té|thé|tè|thee|herbata|chá|çay
Bier|beer|μπίρα/μπύρα|cerveza|bière|birra|bier|piwo|cerveja|bira
Wein|wine|κρασί|vino|vin|vino|wijn|wino|vinho|şarap
Apfel|apple|μήλο|manzana|pomme|mela|appel|jabłko|maçã|elma
Kartoffel|potato|πατάτα|patata|pomme de terre|patata|aardappel|ziemniak|batata|patates
Tomate|tomato|ντομάτα|tomate|tomate|pomodoro|tomaat|pomidor|tomate|domates
Erdbeere|strawberry|φράουλα|fresa|fraise|fragola|aardbei|truskawka|morango|çilek
Eis|ice cream/ice|παγωτό|helado|glace|gelato|ijs|lody|gelado|dondurma
Kuchen|cake|κέικ|pastel/tarta|gâteau|torta|taart|ciasto|bolo|kek/pasta
Frühstück|breakfast|πρωινό|desayuno|petit déjeuner|colazione|ontbijt|śniadanie|pequeno-almoço|kahvaltı
Mittagessen|lunch|μεσημεριανό|almuerzo/comida|déjeuner|pranzo|lunch|obiad|almoço|öğle yemeği
Abendessen|dinner|βραδινό|cena|dîner|cena|avondeten|kolacja|jantar|akşam yemeği
Mutter|mother|μητέρα|madre|mère|madre|moeder|matka|mãe|anne
Vater|father|πατέρας|padre|père|padre|vader|ojciec|pai|baba
Schwester|sister|αδελφή/αδερφή|hermana|sœur/soeur|sorella|zus|siostra|irmã|kız kardeş
Bruder|brother|αδελφός/αδερφός|hermano|frère|fratello|broer|brat|irmão|erkek kardeş
Oma/Großmutter|grandma/grandmother|γιαγιά|abuela|grand-mère/mamie|nonna|oma|babcia|avó|büyükanne
Opa/Großvater|grandpa/grandfather|παππούς|abuelo|grand-père/papi|nonno|opa|dziadek|avô|büyükbaba/dede
Kind|child|παιδί|niño|enfant|bambino|kind|dziecko|criança|çocuk
Mann|man|άντρας|hombre|homme|uomo|man|mężczyzna|homem|erkek/adam
Frau|woman|γυναίκα|mujer|femme|donna|vrouw|kobieta|mulher|kadın
Freund|friend|φίλος|amigo|ami|amico|vriend|przyjaciel|amigo|arkadaş
Familie|family|οικογένεια|familia|famille|famiglia|familie/gezin|rodzina|família|aile
Liebe|love|αγάπη|amor|amour|amore|liefde|miłość|amor|aşk/sevgi
Herz|heart|καρδιά|corazón|cœur/coeur|cuore|hart|serce|coração|kalp
Kopf|head|κεφάλι|cabeza|tête|testa|hoofd|głowa|cabeça|baş
Hand|hand|χέρι|mano|main|mano|hand|ręka|mão|el
Fuß|foot|πόδι|pie|pied|piede|voet|stopa|pé|ayak
Auge|eye|μάτι|ojo|œil/oeil|occhio|oog|oko|olho|göz
Auto|car|αυτοκίνητο|coche|voiture|macchina/auto|auto|samochód|carro|araba
Fahrrad|bicycle/bike|ποδήλατο|bicicleta|vélo|bicicletta|fiets|rower|bicicleta|bisiklet
Zug|train|τρένο|tren|train|treno|trein|pociąg|comboio|tren
Bus|bus|λεωφορείο|autobús|bus|autobus|bus|autobus|autocarro|otobüs
Flugzeug|plane/airplane|αεροπλάνο|avión|avion|aereo|vliegtuig|samolot|avião|uçak
Schiff|ship|πλοίο|barco|bateau|nave|schip|statek|navio|gemi
Bahnhof|train station/railway station|σταθμός|estación|gare|stazione|station|dworzec|estação|tren garı/istasyon
Flughafen|airport|αεροδρόμιο|aeropuerto|aéroport|aeroporto|vliegveld/luchthaven|lotnisko|aeroporto|havaalanı
Straße|street/road|δρόμος|calle|rue|strada/via|straat|ulica|rua|sokak/cadde
Stadt|city/town|πόλη|ciudad|ville|città|stad|miasto|cidade|şehir
Dorf|village|χωριό|pueblo|village|villaggio/paese|dorp|wieś|aldeia|köy
Hotel|hotel|ξενοδοχείο|hotel|hôtel|albergo/hotel|hotel|hotel|hotel|otel
Urlaub|holiday/vacation|διακοπές|vacaciones|vacances|vacanza/ferie|vakantie|urlop/wakacje|férias|tatil
Arzt|doctor|γιατρός|médico|médecin|medico|dokter/arts|lekarz|médico|doktor
Krankenhaus|hospital|νοσοκομείο|hospital|hôpital|ospedale|ziekenhuis|szpital|hospital|hastane
Apotheke|pharmacy|φαρμακείο|farmacia|pharmacie|farmacia|apotheek|apteka|farmácia|eczane
Polizei|police|αστυνομία|policía|police|polizia|politie|policja|polícia|polis
Schule|school|σχολείο|escuela|école|scuola|school|szkoła|escola|okul
Buch|book|βιβλίο|libro|livre|libro|boek|książka|livro|kitap
Arbeit|work|δουλειά|trabajo|travail|lavoro|werk|praca|trabalho|iş
Geld|money|χρήματα/λεφτά|dinero|argent|soldi/denaro|geld|pieniądze|dinheiro|para
Zeit|time|χρόνος|tiempo|temps|tempo|tijd|czas|tempo|zaman
Tag|day|μέρα|día|jour|giorno|dag|dzień|dia|gün
Nacht|night|νύχτα|noche|nuit|notte|nacht|noc|noite|gece
Woche|week|εβδομάδα|semana|semaine|settimana|week|tydzień|semana|hafta
Monat|month|μήνας|mes|mois|mese|maand|miesiąc|mês|ay
Jahr|year|χρόνος|año|an/année|anno|jaar|rok|ano|yıl
heute|today|σήμερα|hoy|aujourd'hui|oggi|vandaag|dziś/dzisiaj|hoje|bugün
morgen|tomorrow|αύριο|mañana|demain|domani|morgen|jutro|amanhã|yarın
gestern|yesterday|χθες|ayer|hier|ieri|gisteren|wczoraj|ontem|dün
Frühling|spring|άνοιξη|primavera|printemps|primavera|lente|wiosna|primavera|ilkbahar
Sommer|summer|καλοκαίρι|verano|été|estate|zomer|lato|verão|yaz
Herbst|autumn/fall|φθινόπωρο|otoño|automne|autunno|herfst|jesień|outono|sonbahar
Winter|winter|χειμώνας|invierno|hiver|inverno|winter|zima|inverno|kış
Geschenk|present/gift|δώρο|regalo|cadeau|regalo|cadeau|prezent|presente/prenda|hediye
Hochzeit|wedding|γάμος|boda|mariage|matrimonio|bruiloft|ślub/wesele|casamento|düğün
Musik|music|μουσική|música|musique|musica|muziek|muzyka|música|müzik
Glück|happiness/luck|ευτυχία/τύχη|felicidad/suerte|bonheur/chance|felicità/fortuna|geluk|szczęście|felicidade/sorte|mutluluk/şans
Frieden|peace|ειρήνη|paz|paix|pace|vrede|pokój|paz|barış
red:Rot|red|κόκκινο|rojo|rouge|rosso|rood|czerwony|vermelho|kırmızı
blue:Blau|blue|μπλε|azul|bleu|blu|blauw|niebieski|azul|mavi
yellow:Gelb|yellow|κίτρινο|amarillo|jaune|giallo|geel|żółty|amarelo|sarı
green:Grün|green|πράσινο|verde|vert|verde|groen|zielony|verde|yeşil
orange:Orange|orange|πορτοκαλί|naranja|orange|arancione|oranje|pomarańczowy|laranja|turuncu
purple:Lila/violett|purple/violet|μωβ/μοβ|morado/violeta|violet|viola|paars|fioletowy|roxo|mor
pink:Rosa|pink|ροζ|rosa|rose|rosa|roze|różowy|cor-de-rosa/rosa|pembe
brown:Braun|brown|καφέ|marrón|marron|marrone|bruin|brązowy|castanho|kahverengi
black:Schwarz|black|μαύρο|negro|noir|nero|zwart|czarny|preto|siyah
white:Weiß|white|άσπρο/λευκό|blanco|blanc|bianco|wit|biały|branco|beyaz
grey:Grau|grey/gray|γκρι|gris|gris|grigio|grijs|szary|cinzento|gri
big:groß|big/large|μεγάλος/μεγάλο|grande|grand|grande|groot|duży|grande|büyük
small:klein|small/little|μικρός/μικρό|pequeño|petit|piccolo|klein|mały|pequeno|küçük
hot:heiß|hot|καυτός/ζεστός/ζεστό|caliente|chaud|caldo|heet|gorący|quente|sıcak
cold:kalt|cold|κρύος/κρύο|frío|froid|freddo|koud|zimny|frio|soğuk
good:gut|good|καλός/καλό|bueno|bon|buono|goed|dobry|bom|iyi
bad:schlecht|bad|κακός/κακό|malo|mauvais|cattivo|slecht|zły|mau|kötü
new:neu|new|καινούργιος/νέος/καινούργιο|nuevo|nouveau|nuovo|nieuw|nowy|novo|yeni
old:alt|old|παλιός/παλιό|viejo|vieux|vecchio|oud|stary|velho|eski
young:jung|young|νέος|joven|jeune|giovane|jong|młody|jovem|genç
oldp:alt|old|ηλικιωμένος|viejo|vieux|vecchio|oud|stary|velho|yaşlı
fast:schnell|fast/quick|γρήγορος/γρήγορο|rápido|rapide|veloce|snel|szybki|rápido|hızlı
slow:langsam|slow|αργός/αργό|lento|lent|lento|langzaam|wolny|lento|yavaş
long:lang|long|μακρύς/μακρύ|largo|long|lungo|lang|długi|comprido|uzun
short:kurz|short|κοντός/κοντό|corto|court|corto|kort|krótki|curto|kısa
high:hoch|high/tall|ψηλός/ψηλό|alto|haut|alto|hoog|wysoki|alto|yüksek
low:niedrig/tief|low|χαμηλός/χαμηλό|bajo|bas|basso|laag|niski|baixo|alçak
easy:leicht/einfach|easy|εύκολος/εύκολο|fácil|facile|facile|makkelijk/gemakkelijk|łatwy|fácil|kolay
hard:schwer/schwierig|difficult|δύσκολος/δύσκολο|difícil|difficile|difficile|moeilijk|trudny|difícil|zor
heavy:schwer|heavy|βαρύς/βαρύ|pesado|lourd|pesante|zwaar|ciężki|pesado|ağır
light:leicht|light|ελαφρύς/ελαφρύ|ligero|léger|leggero|licht|lekki|leve|hafif
strong:stark|strong|δυνατός/δυνατό|fuerte|fort|forte|sterk|silny|forte|güçlü
weak:schwach|weak|αδύναμος/αδύναμο|débil|faible|debole|zwak|słaby|fraco|zayıf
rich:reich|rich|πλούσιος|rico|riche|ricco|rijk|bogaty|rico|zengin
poor:arm|poor|φτωχός|pobre|pauvre|povero|arm|biedny|pobre|fakir/yoksul
nice:schön|beautiful|όμορφος/όμορφο/ωραίος|bonito/hermoso|beau|bello|mooi|piękny|bonito|güzel
ugly:hässlich|ugly|άσχημος/άσχημο|feo|laid|brutto|lelijk|brzydki|feio|çirkin
happy:glücklich/fröhlich|happy|χαρούμενος/ευτυχισμένος|feliz|heureux|felice|blij/gelukkig|szczęśliwy/wesoły|feliz|mutlu
sad:traurig|sad|λυπημένος|triste|triste|triste|verdrietig|smutny|triste|üzgün
full:voll|full|γεμάτος/γεμάτο|lleno|plein|pieno|vol|pełny|cheio|dolu
empty:leer|empty|άδειος/άδειο|vacío|vide|vuoto|leeg|pusty|vazio|boş
open:offen|open|ανοιχτός/ανοιχτό|abierto|ouvert|aperto|open|otwarty|aberto|açık
closed:geschlossen|closed|κλειστός/κλειστό|cerrado|fermé|chiuso|gesloten/dicht|zamknięty|fechado|kapalı
bright:hell|bright|φωτεινός|claro|clair|chiaro|licht|jasny|claro|aydınlık
dark:dunkel|dark|σκοτεινός/σκοτεινό|oscuro|sombre|scuro|donker|ciemny|escuro|karanlık
loud:laut|loud|δυνατός|ruidoso|bruyant|rumoroso|luid|głośny|barulhento|gürültülü
quiet:leise|quiet|ήσυχος/ήσυχο|silencioso|silencieux|silenzioso|stil/zacht|cichy|silencioso|sessiz
wet:nass|wet|βρεγμένος/βρεγμένο|mojado|mouillé|bagnato|nat|mokry|molhado|ıslak
dry:trocken|dry|στεγνός/ξηρός/στεγνό|seco|sec|asciutto/secco|droog|suchy|seco|kuru
clean:sauber|clean|καθαρός/καθαρό|limpio|propre|pulito|schoon|czysty|limpo|temiz
dirty:schmutzig/dreckig|dirty|βρώμικος/βρώμικο|sucio|sale|sporco|vies/vuil|brudny|sujo|kirli
cheap:billig/günstig|cheap|φτηνός/φτηνό|barato|bon marché|economico|goedkoop|tani|barato|ucuz
dear:teuer|expensive|ακριβός/ακριβό|caro|cher|caro/costoso|duur|drogi|caro|pahalı
sweet:süß|sweet|γλυκός/γλυκό|dulce|sucré/doux|dolce|zoet|słodki|doce|tatlı
sour:sauer|sour|ξινός/ξινό|ácido/agrio|acide|acido|zuur|kwaśny|azedo|ekşi
soft:weich|soft|μαλακός/μαλακό|blando|mou|morbido|zacht|miękki|mole|yumuşak
firm:hart|hard|σκληρός/σκληρό|duro|dur|duro|hard|twardy|duro|sert
thick:dick|thick|χοντρός/παχύς|grueso/gordo|épais/gros|spesso/grosso|dik|gruby|grosso|kalın
thin:dünn|thin|λεπτός/λεπτό|delgado/fino|mince/fin|sottile|dun|cienki|fino|ince
early:früh|early|νωρίς|temprano|tôt|presto|vroeg|wcześnie|cedo|erken
late:spät|late|αργά|tarde|tard|tardi|laat|późno|tarde|geç
right:richtig|right/correct|σωστός/σωστό|correcto|juste/correct|giusto|goed/juist|prawidłowy/dobry|certo|doğru
wrong:falsch|wrong|λάθος/λανθασμένος|incorrecto|faux|sbagliato|fout/verkeerd|błędny/zły|errado|yanlış
left:links|left|αριστερά|izquierda|gauche|sinistra|links|lewo/lewa|esquerda|sol
rightd:rechts|right|δεξιά|derecha|droite|destra|rechts|prawo/prawa|direita|sağ
up:oben|up/above|πάνω|arriba|en haut/haut|su/sopra|boven|na górze/góra|em cima|yukarı
down:unten|down/below|κάτω|abajo|en bas/bas|giù/sotto|beneden/onder|na dole/dół|em baixo|aşağı
inside:drinnen/innen|inside|μέσα|dentro|dedans|dentro|binnen|wewnątrz/w środku|dentro|içeri/içeride
outside:draußen/außen|outside|έξω|fuera|dehors|fuori|buiten|na zewnątrz|fora|dışarı/dışarıda
always:immer|always|πάντα|siempre|toujours|sempre|altijd|zawsze|sempre|her zaman/daima
never:nie/niemals|never|ποτέ|nunca|jamais|mai|nooit|nigdy|nunca|asla/hiçbir zaman
much:viel|much/many/a lot|πολύ|mucho|beaucoup|molto|veel|dużo|muito|çok
little:wenig|a little/few|λίγο|poco|peu|poco|weinig|mało|pouco|az
all:alles|everything|όλα|todo|tout|tutto|alles|wszystko|tudo|her şey
none:nichts|nothing|τίποτα|nada|rien|niente|niets|nic|nada|hiçbir şey
start:Anfang|beginning/start|αρχή|principio/comienzo|début|inizio|begin|początek|início/começo|başlangıç
end:Ende|end|τέλος|final/fin|fin|fine|einde|koniec|fim|son
brave:mutig|brave|θαρραλέος/γενναίος|valiente|courageux|coraggioso|moedig/dapper|odważny|corajoso|cesur
coward:feige|cowardly|δειλός|cobarde|lâche|codardo|laf|tchórzliwy|cobarde|korkak
hungry:hungrig|hungry|πεινασμένος|hambriento|affamé|affamato|hongerig|głodny|esfomeado|aç
sated:satt|full|χορτάτος|saciado|rassasié|sazio|vol|najedzony/syty|satisfeito|tok
sick:krank|ill/sick|άρρωστος|enfermo|malade|malato|ziek|chory|doente|hasta
healthy:gesund|healthy|υγιής|sano|en bonne santé/sain|sano|gezond|zdrowy|saudável|sağlıklı
diligent:fleißig|hard-working|εργατικός|trabajador|travailleur|laborioso|ijverig|pracowity|trabalhador|çalışkan
lazy:faul|lazy|τεμπέλης|perezoso/vago|paresseux|pigro|lui|leniwy|preguiçoso|tembel
near:nah|near|κοντά|cerca|près/proche|vicino|dichtbij|blisko|perto|yakın
far:weit/fern|far|μακριά|lejos|loin|lontano|ver|daleko|longe|uzak
war:Krieg|war|πόλεμος|guerra|guerre|guerra|oorlog|wojna|guerra|savaş
peace:Frieden|peace|ειρήνη|paz|paix|pace|vrede|pokój|paz|barış
lovex:Liebe|love|αγάπη|amor|amour|amore|liefde|miłość|amor|aşk/sevgi
hate:Hass|hate/hatred|μίσος|odio|haine|odio|haat|nienawiść|ódio|nefret
dayx:Tag|day|μέρα|día|jour|giorno|dag|dzień|dia|gündüz
nightx:Nacht|night|νύχτα|noche|nuit|notte|nacht|noc|noite|gece
yesx:ja|yes|ναι|sí|oui|sì|ja|tak|sim|evet
nox:nein|no|όχι|no|non|no|nee|nie|não|hayır`;
  // Gegenteile (Schlüssel aus W); das erste passende Paar gilt
  var OPP = "big small,hot cold,good bad,young oldp,new old,fast slow,long short,high low,easy hard,heavy light,strong weak,rich poor,nice ugly,happy sad,full empty,open closed,bright dark,loud quiet,wet dry,clean dirty,cheap dear,sweet sour,soft firm,thick thin,early late,right wrong,left rightd,up down,inside outside,always never,much little,all none,start end,brave coward,hungry sated,sick healthy,diligent lazy,near far,war peace,lovex hate,dayx nightx,yesx nox,black white";
  // Farben mischen
  var MIX = { "blue yellow": "green", "red yellow": "orange", "blue red": "purple", "red white": "pink", "black white": "grey", "green red": "brown" };
  // Mehr Gegenteile, nur Deutsch
  var OPP_DE = "warm=kühl,Freund=Feind,Sieg=Niederlage,gewinnen=verlieren,kaufen=verkaufen,lachen=weinen,geben=nehmen,schlafen=wachen,ankommen=abfahren,Ankunft=Abfahrt,Eingang=Ausgang,einschalten=ausschalten,anziehen=ausziehen,erlaubt=verboten,Vorteil=Nachteil,positiv=negativ,optimistisch=pessimistisch,Optimist=Pessimist,breit=schmal,eng=weit,scharf=stumpf,spitz=stumpf,rau=glatt,glatt=rau,gerade=krumm,wach=müde,müde=wach,nervös=ruhig,laut=leise,ehrlich=unehrlich,höflich=unhöflich,freundlich=unfreundlich,geduldig=ungeduldig,möglich=unmöglich,wichtig=unwichtig,sicher=unsicher,bekannt=unbekannt,schlau=dumm,klug=dumm,intelligent=dumm,dumm=klug,gleich=verschieden,ähnlich=verschieden,vorher=nachher,vorn=hinten,vorne=hinten,anfangen=aufhören,beginnen=enden,starten=stoppen,finden=verlieren,fragen=antworten,Frage=Antwort,Wahrheit=Lüge,lügen=die Wahrheit sagen,wahr=falsch,Leben=Tod,lebendig=tot,Norden=Süden,Osten=Westen,Sommer=Winter,Frühling=Herbst,Mann=Frau,Junge=Mädchen,Himmel=Hölle,Freude=Trauer,Mut=Angst,Ordnung=Unordnung,modern=altmodisch,aktiv=passiv,Theorie=Praxis,innen=außen,Minimum=Maximum,minimal=maximal,öffnen=schließen,aufmachen=zumachen,einsteigen=aussteigen,hoffnungsvoll=hoffnungslos,vegan=tierisch,roh=gekocht,frisch=alt,sparsam=verschwenderisch,geizig=großzügig,großzügig=geizig,egoistisch=selbstlos,schüchtern=selbstbewusst,interessant=langweilig,langweilig=spannend,spannend=langweilig,lustig=ernst,ernst=lustig,steil=flach,flach=steil,schwanger=nicht schwanger,ledig=verheiratet,verheiratet=ledig,freiwillig=gezwungen,natürlich=künstlich,öffentlich=privat,konkret=abstrakt,einzeln=gemeinsam,allein=zusammen,mehr=weniger,oft=selten,häufig=selten,jemand=niemand,überall=nirgends";
  // Andere Wörter: ganze Gruppe, das gefragte Wort fällt weg
  var SYN = {
    de: "schön hübsch wunderschön attraktiv reizend;wichtig bedeutend wesentlich entscheidend zentral;gut prima toll hervorragend ausgezeichnet;schlecht mies übel miserabel;schnell rasch flott zügig flink;langsam gemächlich träge gemütlich;groß riesig gewaltig enorm;klein winzig gering zierlich;schlau klug intelligent clever gescheit;dumm doof töricht einfältig;glücklich froh fröhlich heiter zufrieden;traurig betrübt niedergeschlagen bedrückt;müde schläfrig erschöpft matt;wütend zornig sauer verärgert aufgebracht;sagen äußern erklären mitteilen meinen;gehen laufen spazieren marschieren schreiten;machen tun erledigen ausführen;essen speisen verzehren futtern;sehen erblicken betrachten schauen;arbeiten schaffen werken tätig_sein;interessant spannend fesselnd aufregend;langweilig öde fade eintönig;lustig witzig komisch amüsant;freundlich nett liebenswürdig herzlich;nett freundlich lieb sympathisch;schwierig schwer kompliziert knifflig;schwer schwierig kompliziert anspruchsvoll;einfach leicht simpel mühelos;leicht einfach mühelos simpel;Haus Gebäude Heim Zuhause;Arbeit Job Beschäftigung Tätigkeit;Geld Kohle Knete Vermögen;Auto Wagen Fahrzeug Pkw;Problem Schwierigkeit Hindernis Hürde;Angst Furcht Panik Sorge;Freund Kumpel Kamerad Gefährte;Kind Sprössling Nachwuchs;oft häufig regelmäßig vielfach;selten kaum gelegentlich;immer stets ständig jederzeit;sofort gleich umgehend unverzüglich;vielleicht eventuell womöglich möglicherweise;aber jedoch allerdings doch;deshalb deswegen daher darum;weil da denn;trotzdem dennoch gleichwohl;außerdem zudem ferner darüber_hinaus;auch ebenfalls ebenso gleichfalls;sehr äußerst überaus höchst;teuer kostspielig hochpreisig;billig günstig preiswert;günstig preiswert billig;kaputt defekt beschädigt;sauber rein gereinigt;schmutzig dreckig verschmutzt;mutig tapfer kühn furchtlos;stark kräftig mächtig;ruhig still leise gelassen;helfen unterstützen beistehen;anfangen beginnen starten loslegen;beenden abschließen aufhören;verstehen begreifen kapieren;zeigen vorführen präsentieren;bekommen erhalten kriegen;wissen Kenntnis Kenntnisse Know-how;toll großartig fantastisch klasse wunderbar;lecker köstlich schmackhaft delikat;kalt eisig frostig kühl;heiß brennend glühend;Idee Einfall Gedanke Eingebung;Ziel Zweck Absicht;Termin Verabredung Zeitpunkt;Reise Fahrt Trip Tour;Streit Zank Konflikt Auseinandersetzung;Chef Vorgesetzter Leiter",
    en: "beautiful pretty lovely gorgeous attractive;important significant essential crucial;good great excellent fine;bad poor awful terrible;happy glad cheerful joyful;sad unhappy sorrowful gloomy;big large huge enormous;small little tiny minor;fast quick rapid swift;slow sluggish unhurried;smart clever intelligent bright;nice kind pleasant friendly;angry furious mad annoyed;tired exhausted sleepy weary;easy simple effortless;difficult hard tricky challenging;funny amusing humorous comical;interesting fascinating engaging intriguing;say state mention express;help assist support aid;begin start commence;but however yet although;also too additionally as_well;very extremely highly really;often frequently regularly;maybe perhaps possibly;job occupation work profession;money cash funds;idea thought notion concept;problem issue difficulty",
    el: "όμορφος ωραίος πανέμορφος;σημαντικός σπουδαίος ουσιώδης;μεγάλος τεράστιος πελώριος;μικρός μικροσκοπικός λιγοστός;γρήγορος ταχύς σβέλτος;έξυπνος ευφυής πανέξυπνος;χαρούμενος ευτυχισμένος εύθυμος;λυπημένος θλιμμένος στενοχωρημένος;δύσκολος ζόρικος περίπλοκος;εύκολος απλός άκοπος;κουρασμένος εξαντλημένος αποκαμωμένος;θυμωμένος οργισμένος εξαγριωμένος;βοηθάω υποστηρίζω συμπαραστέκομαι;αρχίζω ξεκινάω;συχνά τακτικά;ίσως πιθανόν ενδεχομένως;επίσης επιπλέον ακόμα;όμως αλλά ωστόσο",
    es: "bonito hermoso lindo bello;importante esencial fundamental relevante;grande enorme gigante inmenso;pequeño diminuto chico;rápido veloz ágil;lento pausado calmado;inteligente listo astuto;feliz contento alegre;triste apenado afligido;difícil complicado complejo;fácil sencillo simple;cansado agotado fatigado;enfadado enojado furioso;divertido gracioso entretenido;ayudar apoyar colaborar;empezar comenzar iniciar;pero sin_embargo no_obstante;también además asimismo;quizás tal_vez posiblemente;trabajo empleo ocupación",
    fr: "beau joli magnifique superbe;important essentiel crucial majeur;grand énorme immense géant;petit minuscule menu;rapide véloce prompt;lent tranquille mou;intelligent malin brillant astucieux;heureux content joyeux ravi;triste malheureux peiné;difficile compliqué ardu;facile simple aisé;fatigué épuisé exténué;drôle amusant comique;aider soutenir assister;commencer débuter entamer;mais cependant toutefois pourtant;aussi également de_même;peut-être éventuellement probablement;travail emploi métier boulot;voiture auto véhicule",
    it: "bello carino splendido meraviglioso;importante essenziale fondamentale rilevante;grande enorme gigantesco immenso;piccolo minuscolo piccino;veloce rapido svelto;lento calmo pigro;intelligente furbo sveglio;felice contento allegro;triste malinconico afflitto;difficile complicato arduo;facile semplice agevole;stanco esausto affaticato;arrabbiato furioso adirato;divertente buffo spassoso;aiutare sostenere assistere;iniziare cominciare avviare;ma però tuttavia;anche inoltre pure;forse magari probabilmente;lavoro impiego mestiere",
    nl: "mooi prachtig knap fraai;belangrijk essentieel cruciaal wezenlijk;groot enorm reusachtig;klein piepklein gering;snel vlug rap;langzaam traag kalm;slim intelligent knap pienter;blij gelukkig vrolijk;verdrietig bedroefd droevig;moeilijk lastig ingewikkeld;makkelijk eenvoudig simpel;moe uitgeput vermoeid;boos kwaad woedend;grappig leuk komisch;helpen ondersteunen bijstaan;beginnen starten aanvangen;maar echter toch;ook eveneens tevens;misschien wellicht mogelijk;werk baan beroep",
    pl: "piękny ładny śliczny urodziwy;ważny istotny znaczący kluczowy;duży wielki ogromny olbrzymi;mały niewielki malutki drobny;szybki prędki błyskawiczny;wolny powolny ślamazarny;mądry inteligentny bystry;szczęśliwy radosny zadowolony;smutny przygnębiony zmartwiony;trudny ciężki skomplikowany;łatwy prosty nieskomplikowany;zmęczony wyczerpany znużony;zły wściekły rozgniewany;zabawny śmieszny komiczny;pomagać wspierać asystować;zaczynać rozpoczynać startować;ale jednak lecz;też również także;może być_może prawdopodobnie;praca zajęcie zatrudnienie",
    pt: "bonito lindo belo formoso;importante essencial fundamental relevante;grande enorme gigante imenso;pequeno minúsculo reduzido;rápido veloz ágil;lento vagaroso demorado;inteligente esperto astuto;feliz contente alegre;triste infeliz abatido;difícil complicado complexo;fácil simples acessível;cansado exausto fatigado;zangado furioso irritado;divertido engraçado cómico;ajudar apoiar auxiliar;começar iniciar principiar;mas porém contudo todavia;também igualmente além_disso;talvez possivelmente porventura;trabalho emprego ocupação",
    tr: "güzel hoş alımlı;önemli mühim kritik;büyük kocaman iri devasa;küçük ufak minik;hızlı süratli çabuk;yavaş ağır;akıllı zeki uyanık;mutlu neşeli sevinçli;üzgün kederli mahzun;zor güç çetin;kolay basit rahat;yorgun bitkin halsiz;kızgın öfkeli sinirli;komik eğlenceli gülünç;yardım destek katkı;başlamak girişmek koyulmak;ama fakat ancak lakin;belki muhtemelen olasılıkla;iş görev uğraş;cevap yanıt karşılık;hediye armağan;misafir konuk;okul mektep"
  };
  // Reimgruppen
  var RIME = {
    de: "Haus Maus Laus Strauß raus aus Applaus;Hund Mund rund Grund bunt gesund;Katze Tatze Matratze Glatze Fratze;Herz Schmerz Scherz März Erz;Liebe Triebe Hiebe Diebe;Sonne Tonne Wonne Kolonne;Hand Sand Wand Land Strand Band;Tisch Fisch frisch Gemisch;Nacht Macht acht lacht gedacht gemacht;Tag mag lag Vertrag Schlag;Baum Traum Schaum Raum kaum;Hase Nase Vase Blase Phase;Kopf Topf Zopf Knopf Tropf;Rose Hose Dose lose Soße;Geld Welt Feld Zelt Held;Glück Stück zurück;Zeit weit breit Kleid Leid bereit;Leben geben schweben eben neben;Stein klein fein mein Wein sein;Bein Stein Schwein allein;Brot rot Not Boot tot;Buch Tuch Fluch Besuch;Regen Segen legen gegen wegen;Schnee See Tee Klee Fee Idee;Wind Kind sind blind geschwind;Himmel Schimmel Gewimmel;Meer sehr mehr leer schwer her;Mann kann dann wann Bann;Frau blau grau schlau Pfau genau;Kuchen suchen buchen fluchen;Essen vergessen messen gemessen;Bett nett fett Brett Kabarett;Ball Fall Knall Schall überall;Mutter Butter Futter Kutter;Vater Kater Theater;Bruder Ruder Luder;Oma Koma Aroma;Opa Europa;gut Mut Hut Blut tut;schön Föhn;Jahr klar wahr Haar war Paar;Licht nicht Gesicht Gedicht dicht;Schuh Kuh zu Ruh du;Bus Kuss Fluss Schluss muss Nuss;Stern gern fern Kern;Mond wohnt belohnt verschont;Ei zwei drei frei vorbei dabei;Wald bald kalt alt Gestalt;Tür für dafür Gespür;Lachen machen Sachen Drachen wachen;Garten warten starten Karten;Winter dahinter Sprinter;Reise leise Weise Kreise Meise;Bier hier vier Tier mir;Tier hier vier Bier wir;Bauch auch Rauch Schlauch;Dank Bank krank Schrank blank;Mai zwei drei vorbei;Familie Petersilie Lilie",
    en: "cat hat bat mat rat;dog fog log frog;house mouse blouse;day play say way stay;night light right bright sight;love dove glove above;heart start part art smart;tree bee sea free key;sun fun run one done;moon soon spoon tune;star car far bar guitar;rain train plane brain again;time rhyme climb lime;you blue true new shoe;head bed red bread said;good wood could should;money honey funny sunny bunny;ring sing king thing bring;fire wire desire higher;dream cream team steam;heaven seven eleven;book look cook hook;boy toy joy enjoy;girl pearl curl world;fish dish wish;year near hear beer dear;snow go show slow know;life wife knife;friend end send spend;ball tall wall fall call",
    el: "αγάπη χάπι;καρδιά παιδιά φωλιά βραδιά;θάλασσα χάλασα;μέρα αέρα πέρα καλημέρα;ουρανός κεραυνός;φεγγάρι ψάρι λιοντάρι;σπίτι μύτη;νερό καιρό χορό;γάτα πατάτα;χρόνια χιόνια αηδόνια;φιλί πουλί πολύ;μήνας αθήνας",
    es: "amor calor flor color dolor;casa masa pasa taza;corazón canción razón limón;gato pato rato zapato plato;día alegría poesía compañía;noche coche broche;luna cuna fortuna;sol caracol col fútbol;mar cantar bailar soñar;vida comida bebida querida;ratón balón jabón melón;perro cerro hierro;amigo trigo contigo abrigo;cielo hielo pelo suelo;feliz nariz lombriz raíz;mano verano hermano",
    fr: "amour jour toujours tour;chat rat plat repas;maison saison raison chanson;cœur fleur bonheur sœur;soleil réveil merveille;nuit bruit pluie fruit;lune prune dune brune;mer hiver vert désert;vie envie amie pluie;chien bien rien lien;matin jardin câlin lapin;bateau château gâteau cadeau;souris riz paris gris;étoile voile toile;ciel miel arc-en-ciel noël;enfant éléphant vent blanc;main demain pain copain",
    it: "amore cuore fiore dolore colore;gatto matto piatto ratto;sole viole parole;luna fortuna duna;mare amare cantare ballare;stella bella ciambella sorella;vita dita matita salita;giorno forno ritorno contorno;notte botte;bambino giardino vicino pulcino;cielo gelo melo velo;canzone balcone sapone limone;pane cane rane;vento cento lento contento;neve breve lieve",
    nl: "huis muis kruis thuis;kat rat mat dat wat;hond mond rond gezond;hart start apart zwart;zon ton kon bon;maan staan gaan laan;dag lag mag vlag;nacht macht zacht lacht;boom droom stroom room;boek koek zoek broek;zee mee thee twee;tijd spijt altijd;feest geest beest meest;kind wind vind bemind;brood rood groot dood;fiets niets iets;water kater later;vriend verdiend",
    pl: "kot płot lot;dom tom złom;miłość zazdrość radość;noc moc koc;dzień cień leń;serce skierce;słońce końce gońce;las czas raz nas;kwiat świat brat lat;mama dama lama;woda pogoda moda zgoda;rok krok bok wzrok;mysz ryż;pies bies;ryba chyba;głowa krowa sowa rozmowa;ręka piosenka sukienka",
    pt: "amor flor calor cor dor;gato rato pato sapato prato;coração canção mão pão verão;casa asa brasa;dia alegria poesia magia;lua rua tua;mar cantar amar sonhar;vida querida comida bebida;sol caracol futebol lençol;noite açoite;cão mão pão chão;amigo abrigo contigo trigo;estrela janela vela panela;feliz nariz raiz;céu chapéu véu;menino pequenino pepino",
    tr: "aşk meşk;güneş ateş kardeş eş;gece hece bilmece;kedi yedi dedi;taş baş yaş arkadaş;yıldız kız yalnız;deniz temiz beniz;kar nar bahar var;gül bülbül ödül;yol kol bol gol;kalp alp;su bu kuzu;dün gün düğün bütün;ay çay yay saray;ev dev alev;göz söz köz öz;çiçek böcek gerçek;baba çaba araba"
  };
  // Tiere: Name/weitere Formen = Jungtier = was es tut. Nur Deutsch dazu = männlich = weiblich
  var ANI = {
    de: "Hund/hundes/hunden/hunde=der Welpe=bellt=der Rüde=die Hündin;Katze/katzen/kater=das Kätzchen=miaut und schnurrt=der Kater=die Katze oder Kätzin;Pferd/pferdes/pferde/pferden=das Fohlen=wiehert=der Hengst=die Stute;Kuh/kuhe/rind/rindes/kuhen=das Kalb=muht=der Bulle oder Stier=die Kuh;Schwein/schweine/schweines/schweinen=das Ferkel=grunzt und quiekt=der Eber=die Sau;Schaf/schafe/schafes/schafen=das Lamm=blökt=der Widder oder Schafbock=das Mutterschaf;Ziege/ziegen=das Zicklein oder Kitz=meckert=der Ziegenbock=die Geiß;Huhn/huhner/huhnes/henne/huhnern=das Küken=gackert=der Hahn=die Henne;Ente/enten=das Entenküken=schnattert oder quakt=der Erpel=die Ente;Gans/ganse/gansen=das Gössel=schnattert=der Ganter=die Gans;Löwe/lowen=das Löwenjunges=brüllt=der Löwe=die Löwin;Bär/baren=das Bärenjunges=brummt=der Bär=die Bärin;Wolf/wolfe/wolfs/wolfes=der Welpe=heult=der Rüde=die Wölfin;Fuchs/fuchses/fuchse=der Welpe=bellt und keckert=der Rüde=die Fähe;Reh/rehe/rehs/rehes=das Kitz=fiept=der Rehbock=die Ricke;Hirsch/hirsche/hirsches=das Kalb=röhrt=der Hirsch=die Hirschkuh;Esel/esels/eseln=das Fohlen=schreit iah=der Hengst=die Stute;Hase/hasen=der Junghase oder Häschen=fiept, meist ist er still=der Rammler=die Häsin;Frosch/frosche/frosches=die Kaulquappe=quakt=der Frosch=die Fröschin;Elefant/elefanten=das Kalb=trompetet=der Bulle=die Kuh;Biene/bienen=die Larve=summt=die Drohne=die Königin oder Arbeiterin;Schwan/schwane/schwans=das Küken=zischt und trompetet=der Schwan=die Schwänin;Känguru/kangurus=das Joey=grunzt und faucht=der Bock=die Geiß;Eule/eulen=das Küken=ruft und heult=der Kauz oder das Männchen=das Weibchen;Hahn/hahne=das Küken=kräht=der Hahn=die Henne",
    en: "dog/dogs=a puppy=barks;cat/cats=a kitten=meows and purrs;horse/horses=a foal=neighs;cow/cows=a calf=moos;pig/pigs=a piglet=oinks and grunts;sheep=a lamb=baas;goat/goats=a kid=bleats;chicken/hen/chickens/hens=a chick=clucks;duck/ducks=a duckling=quacks;goose/geese=a gosling=honks;lion/lions=a cub=roars;bear/bears=a cub=growls;frog/frogs=a tadpole=croaks;elephant/elephants=a calf=trumpets;kangaroo/kangaroos=a joey=grunts;swan/swans=a cygnet=hisses and trumpets;owl/owls=an owlet=hoots",
    el: "σκύλος/σκύλου/σκύλο/σκυλιά=το κουτάβι=γαβγίζει;γάτα/γάτας/γάτες=το γατάκι=νιαουρίζει;άλογο/αλόγου/άλογα=το πουλάρι=χλιμιντρίζει;αγελάδα/αγελάδας=το μοσχαράκι=μουγκανίζει;γουρούνι/γουρουνιού=το γουρουνάκι=γρυλίζει;πρόβατο/προβάτου/πρόβατα=το αρνάκι=βελάζει;κατσίκα/κατσίκας=το κατσικάκι=βελάζει;κότα/κότας/κότες=το κοτοπουλάκι=κακαρίζει;λιοντάρι/λιονταριού=το λιονταράκι=βρυχάται;βάτραχος/βατράχου=ο γυρίνος=κοάζει",
    es: "perro/perros=el cachorro=ladra;gato/gatos=el gatito=maúlla;caballo/caballos=el potro=relincha;vaca/vacas=el ternero=muge;cerdo/cerdos=el lechón=gruñe;oveja/ovejas=el cordero=bala;cabra/cabras=el cabrito=bala;gallina/gallinas=el pollito=cacarea;pato/patos=el patito=grazna;león/leones=el cachorro=ruge;oso/osos=el osezno=gruñe;rana/ranas=el renacuajo=croa",
    fr: "chien/chiens=le chiot=aboie;chat/chats=le chaton=miaule;cheval/chevaux=le poulain=hennit;vache/vaches=le veau=meugle;cochon/cochons=le porcelet=grogne;mouton/brebis/moutons=l'agneau=bêle;chèvre/chèvres=le chevreau=bêle;poule/poules=le poussin=caquette;canard/canards=le caneton=cancane;lion/lions=le lionceau=rugit;ours=l'ourson=grogne;grenouille/grenouilles=le têtard=coasse;loup/loups=le louveteau=hurle",
    it: "cane/cani=il cucciolo=abbaia;gatto/gatti=il gattino=miagola;cavallo/cavalli=il puledro=nitrisce;mucca/mucche=il vitello=muggisce;maiale/maiali=il maialino=grugnisce;pecora/pecore=l'agnello=bela;capra/capre=il capretto=bela;gallina/galline=il pulcino=chioccia;anatra/anatre=l'anatroccolo=starnazza;leone/leoni=il leoncino=ruggisce;orso/orsi=l'orsetto=ringhia;rana/rane=il girino=gracida",
    nl: "hond/honden=de pup=blaft;kat/katten=het kitten=miauwt;paard/paarden=het veulen=hinnikt;koe/koeien=het kalf=loeit;varken/varkens=de big=knort;schaap/schapen=het lam=blaat;geit/geiten=het lammetje=mekkert;kip/kippen=het kuiken=kakelt;eend/eenden=het eendenkuiken=kwaakt;leeuw/leeuwen=het welpje=brult;beer/beren=het welpje=bromt;kikker/kikkers=het kikkervisje=kwaakt",
    pl: "pies/psa=szczeniak=szczeka;kot/kota=kociak=miauczy;koń/konia=źrebię=rży;krowa/krowy=cielę=muczy;świnia/świni=prosię=chrumka;owca/owcy=jagnię=beczy;koza/kozy=koźlę=meczy;kura/kury=kurczę=gdacze;kaczka/kaczki=kaczątko=kwacze;lew/lwa=lwiątko=ryczy;niedźwiedź/niedźwiedzia=niedźwiadek=mruczy;żaba/żaby=kijanka=kumka",
    pt: "cão/cães/cachorro=o cachorrinho=ladra;gato/gatos=o gatinho=mia;cavalo/cavalos=o potro=relincha;vaca/vacas=o vitelo=muge;porco/porcos=o leitão=grunhe;ovelha/ovelhas=o cordeiro=bale;cabra/cabras=o cabrito=bale;galinha/galinhas=o pintainho=cacareja;pato/patos=o patinho=grasna;leão/leões=a cria de leão=ruge;urso/ursos=a cria de urso=ruge;rã/rãs=o girino=coaxa",
    tr: "köpek/köpeğin=köpek yavrusu (enik)=havlar;kedi/kedinin=kedi yavrusu=miyavlar;at/atın=tay=kişner;inek/ineğin=buzağı=möler;koyun/koyunun=kuzu=meler;keçi/keçinin=oğlak=meler;tavuk/tavuğun=civciv=gıdaklar;ördek/ördeğin=ördek yavrusu=vaklar;aslan/aslanın=aslan yavrusu=kükrer;ayı/ayının=ayı yavrusu=homurdanır;kurbağa/kurbağanın=iribaş=vıraklar"
  };
  // Artikel und Mehrzahl (Deutsch): "der Baum Bäume", ohne Mehrzahl nur "die Butter"
  var NOUN = "der Kaktus Kakteen,der Atlas Atlanten,der Globus Globen,das Museum Museen,das Album Alben,das Datum Daten,das Zentrum Zentren,das Visum Visa,das Praktikum Praktika,das Studium Studien,das Gymnasium Gymnasien,das Ministerium Ministerien,das Aquarium Aquarien,das Stadion Stadien,das Lexikon Lexika,das Thema Themen,die Firma Firmen,das Konto Konten,das Risiko Risiken,die Pizza Pizzas oder Pizzen,die Villa Villen,der Virus Viren,das Virus Viren,der Rhythmus Rhythmen,der Radius Radien,der Organismus Organismen,das Komma Kommas oder Kommata,der Espresso Espressos oder Espressi,der Cappuccino Cappuccinos,die Praxis Praxen,die Basis Basen,die Krise Krisen,das Baby Babys,das Hobby Hobbys,die Party Partys,das Handy Handys,das Auto Autos,das Foto Fotos,das Radio Radios,das Taxi Taxis,das Hotel Hotels,das Restaurant Restaurants,das Büro Büros,das Kino Kinos,das Sofa Sofas,der Opa Opas,die Oma Omas,die E-Mail E-Mails,das Ticket Tickets,der Termin Termine,die Frist Fristen,der Vertrag Verträge,der Baum Bäume,das Haus Häuser,das Kind Kinder,das Buch Bücher,der Mann Männer,die Frau Frauen,das Mädchen Mädchen,der Junge Jungen,der Hund Hunde,die Katze Katzen,die Maus Mäuse,die Kuh Kühe,das Pferd Pferde,das Schaf Schafe,das Schwein Schweine,das Huhn Hühner,der Vogel Vögel,der Fisch Fische,die Gans Gänse,der Wolf Wölfe,der Bär Bären,der Löwe Löwen,der Hase Hasen,der Frosch Frösche,das Tier Tiere,der Apfel Äpfel,die Birne Birnen,die Banane Bananen,die Tomate Tomaten,die Kartoffel Kartoffeln,die Zwiebel Zwiebeln,das Ei Eier,das Brot Brote,das Brötchen Brötchen,der Kuchen Kuchen,die Torte Torten,die Nudel Nudeln,die Nuss Nüsse,der Käse Käse,die Wurst Würste,der Joghurt Joghurts,die Butter,die Milch,das Mehl,der Zucker,das Salz,der Pfeffer,der Reis,der Honig,das Wasser,der Kaffee,der Tee Tees,das Bier Biere,der Wein Weine,der Saft Säfte,das Eis,die Schokolade Schokoladen,das Gemüse,das Obst,die Marmelade Marmeladen,der Ketchup Ketchups,die Nutella,der Tisch Tische,der Stuhl Stühle,das Bett Betten,der Schrank Schränke,die Lampe Lampen,die Tür Türen,das Fenster Fenster,die Wand Wände,das Dach Dächer,der Boden Böden,die Küche Küchen,das Bad Bäder,das Zimmer Zimmer,der Garten Gärten,die Wohnung Wohnungen,der Teppich Teppiche,das Kissen Kissen,die Decke Decken,das Messer Messer,die Gabel Gabeln,der Löffel Löffel,der Teller Teller,die Tasse Tassen,das Glas Gläser,der Topf Töpfe,die Pfanne Pfannen,die Flasche Flaschen,der Schlüssel Schlüssel,die Tasche Taschen,der Koffer Koffer,der Computer Computer,der Laptop Laptops,das Tablet Tablets,die App Apps,das WLAN WLANs,das Internet,der Fernseher Fernseher,das Telefon Telefone,die Uhr Uhren,der Kühlschrank Kühlschränke,die Waschmaschine Waschmaschinen,das Hemd Hemden,die Hose Hosen,das Kleid Kleider,der Rock Röcke,der Schuh Schuhe,die Jacke Jacken,der Mantel Mäntel,der Pullover Pullover,die Socke Socken,das T-Shirt T-Shirts,der Hut Hüte,die Mütze Mützen,der Ring Ringe,die Brille Brillen,die Hand Hände,der Fuß Füße,der Kopf Köpfe,das Auge Augen,das Ohr Ohren,die Nase Nasen,der Mund Münder,der Zahn Zähne,das Herz Herzen,das Bein Beine,der Arm Arme,der Finger Finger,das Haar Haare,der Bauch Bäuche,der Tag Tage,die Nacht Nächte,die Woche Wochen,der Monat Monate,das Jahr Jahre,die Stunde Stunden,die Minute Minuten,die Sonne Sonnen,der Mond Monde,der Stern Sterne,der Regen,der Schnee,der Wind Winde,das Wetter,das Gewitter Gewitter,die Wolke Wolken,das Meer Meere,der See Seen,der Fluss Flüsse,der Berg Berge,der Wald Wälder,die Blume Blumen,das Blatt Blätter,das Gras Gräser,die Stadt Städte,das Dorf Dörfer,das Land Länder,die Straße Straßen,der Platz Plätze,die Brücke Brücken,der Bahnhof Bahnhöfe,der Zug Züge,der Bus Busse,das Flugzeug Flugzeuge,das Fahrrad Fahrräder,das Schiff Schiffe,das Boot Boote,die Schule Schulen,der Lehrer Lehrer,der Arzt Ärzte,die Ärztin Ärztinnen,das Krankenhaus Krankenhäuser,die Arbeit Arbeiten,der Beruf Berufe,das Geld Gelder,der Preis Preise,die Rechnung Rechnungen,der Brief Briefe,das Paket Pakete,das Geschenk Geschenke,das Fest Feste,der Geburtstag Geburtstage,die Hochzeit Hochzeiten,das Spiel Spiele,der Ball Bälle,das Lied Lieder,das Bild Bilder,der Film Filme,die Zeitung Zeitungen,das Wort Wörter oder Worte,der Satz Sätze,der Name Namen,die Zahl Zahlen,die Farbe Farben,die Mutter Mütter,der Vater Väter,die Tochter Töchter,der Sohn Söhne,der Bruder Brüder,die Schwester Schwestern,der Freund Freunde,der Nachbar Nachbarn,der Mensch Menschen,der Hahn Hähne,die Ente Enten,der Fuchs Füchse,das Lamm Lämmer,das Rad Räder,das Loch Löcher,der Traum Träume,das Ergebnis Ergebnisse,das Erlebnis Erlebnisse,der Fehler Fehler,die Antwort Antworten,die Frage Fragen,das Problem Probleme,die Idee Ideen,der Link Links,das Cookie Cookies,der Keks Kekse,der Bonbon Bonbons,das Gummi Gummis,der Radiergummi Radiergummis,der Blog Blogs,das Service Services,der Service Services,das Event Events,die Cola Colas,der Döner Döner,das Sandwich Sandwiches,der Burger Burger,der Mais,der Knoblauch,die Petersilie,die Gurke Gurken,die Paprika Paprikas,der Salat Salate,die Suppe Suppen,das Hähnchen Hähnchen,das Fleisch,der Schinken Schinken,die Sahne,der Quark,der Senf,das Öl Öle,der Essig,die Mango Mangos,die Kiwi Kiwis,die Ananas Ananas,die Erdbeere Erdbeeren,die Kirsche Kirschen,die Zitrone Zitronen,die Orange Orangen,die Traube Trauben,die Melone Melonen";
  var TWICE = { virus: "das Virus, im Alltag auch der Virus", joghurt: "der Joghurt, auch das Joghurt ist richtig", laptop: "der Laptop, auch das Laptop ist richtig", ketchup: "der Ketchup oder das Ketchup", bonbon: "das Bonbon oder der Bonbon", nutella: "die, das oder der Nutella: Alle drei sind erlaubt", paprika: "der Paprika oder die Paprika", keks: "der Keks, in Österreich auch das Keks", gummi: "das Gummi oder der Gummi", blog: "das Blog oder der Blog", cola: "die Cola, im Süden auch das Cola", service: "der Service für Dienste, das Service für Geschirr", radio: "das Radio, im Süden auch der Radio", see: "der See für ein Gewässer im Land, die See für das Meer", cookie: "das Cookie oder der Cookie", "e-mail": "die E-Mail, im Süden auch das E-Mail", doner: "der Döner", event: "das Event oder der Event", butter: "die Butter" };
  var PL_EN = "child=children,man=men,woman=women,foot=feet,tooth=teeth,mouse=mice,goose=geese,person=people,sheep=sheep,fish=fish,deer=deer,ox=oxen,leaf=leaves,life=lives,knife=knives,wife=wives,wolf=wolves,half=halves,shelf=shelves,loaf=loaves,thief=thieves,cactus=cacti or cactuses,fungus=fungi,nucleus=nuclei,analysis=analyses,crisis=crises,phenomenon=phenomena,criterion=criteria,datum=data,medium=media,octopus=octopuses,potato=potatoes,tomato=tomatoes,hero=heroes,photo=photos,piano=pianos,baby=babies,city=cities,country=countries,party=parties,bus=buses,box=boxes,church=churches,dish=dishes,series=series,species=species,index=indexes or indices,house=houses,dog=dogs,cat=cats";

  // Fragewörter je Sprache. to = Sprachen in der Reihenfolge LS, p = "auf/ins", tr = "heißt/sagt man", in = Sprache in der Antwort,
  // f = Füllwörter, opp/syn/ri/pl/mix/baby/snd = Stichwörter, S = Antworten ({a} gefragt, {b} Antwort, {l} Sprache)
  var Q = {
    de: { to: "deutsch* englisch* griechisch* spanisch* franzosisch* italienisch* niederlandisch*|hollandisch* polnisch* portugiesisch* turkisch*", p: "auf ins in", tr: "heisst hiess heissen sagt sage sagen ubersetz* bedeutet lautet schreibt",
      in: "Deutsch Englisch Griechisch Spanisch Französisch Italienisch Niederländisch Polnisch Portugiesisch Türkisch",
      f: "was wie heisst sagt man sage ich ist das der die ein eine einen den dem des es wort worter fur von vom zu zum auf in ins kannst du mir bitte mal nenn nenne sag kennst weisst gibt lautet hat und oder denn livo hey sich ausdruck begriff ubersetze ubersetz ubersetzen ubersetzung bedeutet nennt heissen sagen gehort zu ware wenn finde suche brauche mit statt welche welches welcher welchen hat passiert wunscht wunsche anderes andere anderer noch",
      opp: "gegenteil gegensatz gegenwort gegenteile", syn: "synonym* anderes_wort andere_worter anderer_ausdruck ahnliches_wort ahnliche_worter", ri: "reim reime reimt reimen reimwort reimworter", pl: "mehrzahl plural mehrzahlform pluralform", mix: "misch* gemischt ergibt ergeben entsteht entstehen farbe zusammen* gibt wird", baby: "baby babys junge jungtier jungtiere kind kinder nachwuchs", snd: "gerausch gerausche laut laute macht machen ton tone ruft",
      S: { tr: "„{a}“ heißt auf {l} „{b}“.", tr2: "„{a}“ heißt „{b}“ ({l}).", no: "Bei „{a}“ weiß ich das leider noch nicht.", opp: "Das Gegenteil von „{a}“ ist „{b}“.", syn: "Andere Wörter für „{a}“ sind {b}.", ri: "Auf „{a}“ reimt sich zum Beispiel {b}.", mix: "{a} und {b} ergeben {c}.", baby: "Das Junge heißt {b}.", snd: "{a} {b}.", and: " und " } },
    en: { to: "german english greek spanish french italian dutch polish portuguese turkish", p: "in into to", tr: "say said translat* mean means word call called",
      in: "German English Greek Spanish French Italian Dutch Polish Portuguese Turkish",
      f: "what what's how is are the a an of for do does you i one we say said word words to in into with me tell give can could please livo hey that which there called call it know mean means translate translation another other different another's s",
      opp: "opposite opposites antonym antonyms", syn: "synonym* another_word other_word* different_word", ri: "rhyme rhymes rhyming", pl: "plural", mix: "mix mixed mixing make makes get colour color together become becomes", baby: "baby babies young", snd: "sound sounds noise noises make say",
      S: { tr: "“{a}” in {l} is “{b}”.", tr2: "“{a}” means “{b}” ({l}).", no: "I'm afraid I don't know that for “{a}” yet.", opp: "The opposite of “{a}” is “{b}”.", syn: "Other words for “{a}” are {b}.", ri: "“{a}” rhymes with {b}, for example.", pl: "The plural of “{a}” is “{b}”.", mix: "{a} and {b} make {c}.", baby: "A baby {a} is called {b}.", snd: "The {a} {b}.", and: " and " } },
    el: { to: "γερμανικα αγγλικα ελληνικα ισπανικα γαλλικα ιταλικα ολλανδικα πολωνικα πορτογαλικα τουρκικα", p: "στα", tr: "λενε λεμε λεω λεγεται λεει μεταφρ* σημαινει",
      in: "γερμανικά αγγλικά ελληνικά ισπανικά γαλλικά ιταλικά ολλανδικά πολωνικά πορτογαλικά τουρκικά",
      f: "τι πωσ ποιο ποια ποιοσ ειναι το η ο τα του τησ των λενε λεμε λεω λεγεται λεξη λεξεισ στα στο με για μια ενα πεσ μου μπορεισ να ξερεισ livo hey σημαινει μεταφρασε μεταφραση αλλη αλλεσ τον την ενασ κανει κανουν ποιεσ απο",
      opp: "αντιθετο αντιθετη αντιθετοσ αντωνυμο αντιθετα", syn: "συνωνυμ* αλλη_λεξη αλλεσ_λεξεισ", ri: "ριμα ριμεσ ριμαρει ομοιοκαταληκτει ομοιοκαταληξια", pl: "", mix: "ανακατ* αναμειξ* αναμιξ* χρωμα βγαινει γινεται δινουν κανουν κανει", baby: "μωρο μικρο μωρα", snd: "ηχο ηχοσ κανει φωναζει",
      S: { tr: "«{a}» στα {l} είναι «{b}».", tr2: "Το «{a}» σημαίνει «{b}» ({l}).", no: "Για τη λέξη «{a}» δεν το ξέρω ακόμα, λυπάμαι.", opp: "Το αντίθετο του «{a}» είναι «{b}».", syn: "Άλλες λέξεις για το «{a}»: {b}.", ri: "Με το «{a}» κάνει ρίμα, για παράδειγμα, {b}.", mix: "{a} και {b} κάνουν {c}.", baby: "{a}: το μικρό λέγεται {b}.", snd: "{a}: {b}.", and: " και " } },
    es: { to: "aleman ingles griego espanol|castellano frances italiano neerlandes|holandes polaco portugues turco", p: "en al", tr: "dice dicen digo traduc* significa decir",
      in: "alemán inglés griego español francés italiano neerlandés polaco portugués turco",
      f: "que como cual es son el la los las un una de del se dice dicen digo decir para con en al palabra palabras puedes me dime por favor livo hey significa traduce traducir traduccion otra otras hay sabes cuales lo llama llaman tiene",
      opp: "contrario opuesto antonimo contrarios", syn: "sinonimo* otra_palabra otras_palabras", ri: "rima riman rimas rimar", pl: "", mix: "mezcl* color sale resulta obtiene da dan hacen", baby: "bebe cria crias", snd: "sonido sonidos ruido hace",
      S: { tr: "«{a}» en {l} se dice «{b}».", tr2: "«{a}» significa «{b}» ({l}).", no: "Lo siento, de «{a}» todavía no lo sé.", opp: "Lo contrario de «{a}» es «{b}».", syn: "Otras palabras para «{a}» son {b}.", ri: "Con «{a}» rima, por ejemplo, {b}.", mix: "{a} y {b} dan {c}.", baby: "{a}: la cría se llama {b}.", snd: "{a}: {b}.", and: " y " } },
    fr: { to: "allemand anglais grec espagnol francais italien neerlandais|hollandais polonais portugais turc", p: "en", tr: "dit dire dis tradu* signifie veut",
      in: "allemand anglais grec espagnol français italien néerlandais polonais portugais turc",
      f: "que quel quelle quels quelles qu'est-ce est ce sont comment le la les l' l un une de du d' d des on dit dire dis pour avec en mot mots moi pouvez peux tu vous s'il te plait livo hey signifie veut traduire traduis traduisez traduction autre autres y a-t-il a connaissez qui se appelle s'appelle il au",
      opp: "contraire oppose antonyme contraires", syn: "synonyme* autre_mot autres_mots", ri: "rime riment rimes rimer", pl: "", mix: "melang* couleur donne donnent obtient fait font", baby: "bebe petit petits", snd: "bruit bruits cri son fait",
      S: { tr: "« {a} » se dit « {b} » en {l}.", tr2: "« {a} » veut dire « {b} » ({l}).", no: "Désolé, pour « {a} », je ne le sais pas encore.", opp: "Le contraire de « {a} » est « {b} ».", syn: "D’autres mots pour « {a} » : {b}.", ri: "Avec « {a} » rime par exemple {b}.", mix: "{a} et {b} donnent {c}.", baby: "{a} : le petit s’appelle {b}.", snd: "{a} : il {b}.", and: " et " } },
    it: { to: "tedesco inglese greco spagnolo francese italiano olandese|neerlandese polacco portoghese turco", p: "in", tr: "dice dicono dico dire tradu* significa",
      in: "tedesco inglese greco spagnolo francese italiano olandese polacco portoghese turco",
      f: "che cosa cos'e cos qual quale quali e e' sono da dal come il lo la i gli le un uno una di del della dello dell d' l' si dice dicono dico dire per con in parola parole puoi dimmi mi favore livo hey significa traduci tradurre traduzione altra altre un'altra c'e ci fa chiama",
      opp: "contrario opposto contrari", syn: "sinonim* altra_parola un'altra_parola altre_parole", ri: "rima rime rimano", pl: "", mix: "mescol* mischi* colore ottiene viene danno fanno esce", baby: "cucciolo cuccioli piccolo", snd: "verso versi rumore fa",
      S: { tr: "«{a}» in {l} si dice «{b}».", tr2: "«{a}» significa «{b}» ({l}).", no: "Mi dispiace, per «{a}» non lo so ancora.", opp: "Il contrario di «{a}» è «{b}».", syn: "Altre parole per «{a}» sono {b}.", ri: "Con «{a}» fa rima, per esempio, {b}.", mix: "{a} e {b} danno {c}.", baby: "{a}: il piccolo si chiama {b}.", snd: "{a}: {b}.", and: " e " } },
    nl: { to: "duits* engels* grieks* spaans* frans* italiaans* nederlands* pools* portugees* turks*", p: "in naar", tr: "zeg zegt zeggen vertaal* betekent heet",
      in: "Duits Engels Grieks Spaans Frans Italiaans Nederlands Pools Portugees Turks",
      f: "wat wat's welke welk hoe is zijn het de een van voor je jij ik men zeg zegt zeggen in naar op woord woorden met kun kan mij me alsjeblieft livo hey betekent vertaal vertalen vertaling ander andere noem weet heet noem er op",
      opp: "tegenovergestelde tegendeel tegengestelde", syn: "synoniem* ander_woord andere_woorden", ri: "rijmt rijm rijmen rijmwoord*", pl: "", mix: "meng* kleur krijg* wordt worden maken geeft ontstaat samen geven", baby: "baby jong jongen baby's", snd: "geluid geluiden maakt doet",
      S: { tr: "“{a}” is in het {l} “{b}”.", tr2: "“{a}” betekent “{b}” ({l}).", no: "Van “{a}” weet ik dat helaas nog niet.", opp: "Het tegenovergestelde van “{a}” is “{b}”.", syn: "Andere woorden voor “{a}” zijn {b}.", ri: "Op “{a}” rijmt bijvoorbeeld {b}.", mix: "{a} en {b} geven {c}.", baby: "{a}: het jong heet {b}.", snd: "{a}: {b}.", and: " en " } },
    pl: { to: "niemieck* angielsk* greck* hiszpansk* francusk* wlosk* niderlandzk*|holendersk* polsk* portugalsk* tureck*", p: "po na w", tr: "mowi powiedziec jest przetlumacz* tlumacz* znaczy powiem brzmi",
      in: "niemiecku angielsku grecku hiszpańsku francusku włosku niderlandzku polsku portugalsku turecku",
      f: "co jak jaki jaka jakie jest sa to sie mowi powiedziec na do dla z ze slowo slowa slowem po w mi mozesz podaj powiedz prosze livo hey znaczy przetlumacz tlumaczenie inne inny innego czy znasz od nazywa robi",
      opp: "przeciwienstwo przeciwienstwem przeciwne przeciwny antonim odwrotnosc", syn: "synonim* inne_slowo innego_slowa inne_slowa", ri: "rym rymy rymuje rymuja", pl: "", mix: "zmiesz* miesz* polacz* kolor powstaje wychodzi daje daja", baby: "mlode dziecko maluch", snd: "dzwiek dzwieki odglos odglosy wydaje robi",
      S: { tr: "„{a}” po {l} to „{b}”.", tr2: "„{a}” znaczy „{b}” ({l}).", no: "Niestety, dla słowa „{a}” jeszcze tego nie wiem.", opp: "Przeciwieństwo słowa „{a}” to „{b}”.", syn: "Inne słowa zamiast „{a}” to {b}.", ri: "Do słowa „{a}” rymuje się na przykład {b}.", mix: "{a} i {b} dają {c}.", baby: "{a}: młode to {b}.", snd: "{a}: {b}.", and: " i " } },
    pt: { to: "alemao ingles grego espanhol|castelhano frances italiano neerlandes|holandes polaco|polones portugues turco", p: "em para ao", tr: "diz dizem digo dizer tradu* significa",
      in: "alemão inglês grego espanhol francês italiano neerlandês polaco português turco",
      f: "que qual quais e o a os as um uma de do da dos das se diz dizem digo dizer como para com em ao palavra palavras pode podes me diga diz-me por favor livo hey significa traduz traduzir traducao outra outras ha sao chama faz",
      opp: "contrario oposto antonimo", syn: "sinonimo* outra_palavra outras_palavras", ri: "rima rimam rimas rimar", pl: "", mix: "mistur* cor resulta obtem da dao fazem", baby: "bebe cria crias filhote", snd: "som sons barulho faz",
      S: { tr: "«{a}» em {l} diz-se «{b}».", tr2: "«{a}» significa «{b}» ({l}).", no: "Lamento, de «{a}» ainda não sei.", opp: "O contrário de «{a}» é «{b}».", syn: "Outras palavras para «{a}» são {b}.", ri: "Com «{a}» rima, por exemplo, {b}.", mix: "{a} e {b} dão {c}.", baby: "{a}: a cria chama-se {b}.", snd: "{a}: {b}.", and: " e " } },
    tr: { to: "almanca* ingilizce* yunanca* ispanyolca* fransizca* italyanca* hollandaca*|felemenkce* lehce*|polonyaca* portekizce* turkce*", p: "", tr: "nasil ne denir denilir demek soylenir cevir* karsiligi",
      in: "Almanca İngilizce Yunanca İspanyolca Fransızca İtalyanca Hollandaca Lehçe Portekizce Türkçe",
      f: "ne nedir nasil denir denilir demek soylenir soylerim kelime kelimesi kelimesinin kelimesine sozcugu sozcugunun bir bana lutfen misin livo hey cevir cevirir karsiligi baska icin ile hangi hangileri var mi anlamlisi anlamli kelimeler kelimeleri olan nin nun in un yavrusuna",
      opp: "zit ziddi zitti karsiti tersi zit_anlamlisi karsit_anlamlisi", syn: "es_anlaml* esanlaml* baska_kelime*", ri: "kafiye* kafiyeli uyakli", pl: "", mix: "karis* renk rengi olur cikar elde verir", baby: "yavrusu yavrusuna", snd: "ses sesi cikarir yapar",
      S: { tr: "“{a}” {l} “{b}” demektir.", tr2: "“{a}”, “{b}” demektir ({l}).", no: "Üzgünüm, “{a}” için bunu henüz bilmiyorum.", opp: "“{a}” kelimesinin zıddı “{b}”.", syn: "“{a}” yerine şunları da söyleyebilirsin: {b}.", ri: "“{a}” ile kafiyeli kelimeler: {b}.", mix: "{a} ve {b} karışınca {c} olur.", baby: "{a}: yavrusunun adı {b}.", snd: "{a}: {b}.", and: " ve " } }
  };
  var rows = null, made = {}, K, plain;
  function src(list) { return list.trim().split(/[\s|]+/).map(function (w) { return w.replace(/[.+?()[\]{}\\^$]/g, "\\$&").replace(/\*/g, "\\S*").replace(/_/g, " "); }).sort(function (a, b) { return b.length - a.length; }).join("|"); }
  function rx(list) { return list ? new RegExp("(^|\\s)(?:" + src(list) + ")(?=\\s|$)", "g") : /$^/g; }
  function has(r, q) { r.lastIndex = 0; return r.test(q); }
  function low(x) { return K.norm(plain(x)).replace(/ß/g, "ss").replace(/ı/g, "i").replace(/œ/g, "oe").replace(/[.,!¡¿?;:"„“”«»()]/g, " ").replace(/\s+/g, " ").trim(); }
  function build() {
    if (rows && rows.lang === LANG) return;
    rows = W.split("\n").map(function (z) {
      var m = /^([a-z]+):/.exec(z), c = (m ? z.slice(m[0].length) : z).split("|").map(function (x) { return x.split("/"); });
      return { k: m && m[1], c: c, n: c.map(function (x, l) { var y = x.map(low); return l === 2 && LANG !== "el" ? y.concat(x.map(function (g) { return low(latin(g)); })) : y; }) };
    });
    rows.lang = LANG; // die Vereinfachung hängt von der Sprache ab
    rows.key = {}; rows.forEach(function (r) { if (r.k) rows.key[r.k] = r; });
  }
  function use() {
    if (made[LANG]) return made[LANG];
    var q = Q[LANG], m = made[LANG] = { q: q, fill: {} };
    q.f.split(/\s+/).forEach(function (w) { m.fill[w] = 1; });
    m.to = q.to.split(/\s+/).map(rx);
    ["tr", "opp", "syn", "ri", "pl", "mix", "baby", "snd", "p"].forEach(function (k) { m[k] = rx(q[k]); });
    return m;
  }
  // Griechisch in lateinischen Buchstaben, damit man es lesen kann
  function latin(s) {
    var A = { α: "a", β: "v", γ: "g", δ: "d", ε: "e", ζ: "z", η: "i", θ: "th", ι: "i", κ: "k", λ: "l", μ: "m", ν: "n", ξ: "x", ο: "o", π: "p", ρ: "r", σ: "s", ς: "s", τ: "t", υ: "i", φ: "f", χ: "ch", ψ: "ps", ω: "o" };
    var P = [[/αυ(?=[θκξπσςτφχψ]|$)/g, "af"], [/αυ/g, "av"], [/ευ(?=[θκξπσςτφχψ]|$)/g, "ef"], [/ευ/g, "ev"], [/ου/g, "u"], [/αι/g, "e"], [/(ει|οι|υι)/g, "i"], [/(^| )μπ/g, "$1b"], [/μπ/g, "mb"], [/(^| )ντ/g, "$1d"], [/ντ/g, "nd"], [/(^| )γκ/g, "$1g"], [/(γγ|γκ)/g, "ng"], [/τζ/g, "tz"]];
    // Betonung behalten: á, é, í, ó, ú
    var t = s.toLowerCase().normalize("NFD").replace(/\u0308/g, "").replace(/([αεο])([υι])\u0301/g, "$1$2\u0002").replace(/([αεηιουω])\u0301/g, "$1\u0001");
    var hit = t.replace(/\u0001|\u0002/g, "");
    P.forEach(function (p) { t = t.replace(new RegExp(p[0].source.replace(/\(\?=\[θ[^)]*\)/, "(?=\\u0002?(?:[θκξπσςτφχψ]|$))"), "g"), p[1]); });
    t = t.replace(/[α-ως]/g, function (c) { return A[c] || c; }).replace(/([aeiou])([a-z]?)\u0002/g, "$1\u0301$2").replace(/([aeiou])\u0001/g, "$1\u0301").replace(/\u0001|\u0002/g, "").normalize("NFC");
    return hit ? t.charAt(0) === s.charAt(0).toLowerCase() ? t : (s.charAt(0) !== s.charAt(0).toLowerCase() ? t.charAt(0).toUpperCase() + t.slice(1) : t) : t;
  }
  // Wort oder Wendung suchen: der längste Teil, um den herum nur Füllwörter stehen. Ergebnis: { a, b } = Wortstellen
  var STEM = { el: /(?:ουσ|ου|οσ|ησ|οι|ων|ο|η|α|ε)$/, pl: /(?:ego|emu|ych|ym|ej|a|y|i|e)$/, tr: /(?:nin|nun|in|un)$/, es: /(?:os|as|o|a|es)$/, it: /[oaie]$/, pt: /(?:os|as|o|a|es)$/, fr: /(?:es|e|s)$/, nl: /e$/ };
  function pick(tok, fill, ok) {
    for (var len = tok.length; len > 0; len--) for (var a = tok.length - len; a >= 0; a--) {
      var out = tok.slice(0, a).concat(tok.slice(a + len));
      if (out.some(function (w) { return !fill[w.n]; })) continue;
      var n = tok.slice(a, a + len).map(function (w) { return w.n; }).join(" "), r = ok(n);
      if (r) return { r: r, n: n, raw: tok.slice(a, a + len).map(function (w) { return w.t; }).join(" ") };
    }
    return null;
  }
  function core(tok, fill) { // übrig, wenn vorn und hinten die Füllwörter weg sind
    var a = 0, b = tok.length;
    while (a < b && fill[tok[a].n]) a++;
    while (b > a && fill[tok[b - 1].n]) b--;
    return tok.slice(a, b);
  }
  function cutTok(tok, r) { // Wörter eines Stichworts (auch zwei Wörter lang) entfernen
    var q = tok.map(function (w) { return w.n; }).join(" "), at = 0, bad = {};
    r.lastIndex = 0;
    q.replace(r, function (m, g, i) { var s = i + (g || "").length, e = i + m.length; for (var k = s; k < e; k++) bad[k] = 1; return m; });
    return tok.filter(function (w) { var k = at; at += w.n.length + 1; return !bad[k]; });
  }
  function up(s) { return (LANG === "tr" ? s.charAt(0).toLocaleUpperCase("tr") : s.charAt(0).toUpperCase()) + s.slice(1); }
  function join(a, and) { return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + and + a[a.length - 1]; }
  function groups(text) { return text.split(";").map(function (g) { return g.split(" ").map(function (w) { return w.replace(/_/g, " "); }); }); }
  function others(list, n) { // andere Wörter der Gruppe: zuerst eine, in der das Wort vorn steht
    var g = groups(list), hit = g.filter(function (x) { return low(x[0]) === n; })[0] || g.filter(function (x) { return x.some(function (w) { return low(w) === n; }); })[0];
    if (!hit) return null;
    var r = hit.filter(function (w) { return low(w) !== n; });
    return r.length ? r : null;
  }

  // text = Frage wie getippt, s = simple(text), pl = plain aus greeting.js. Ergebnis: { t, k } oder null
  window.livoWorte = function (text, s, pl) {
    K = window.livoHelpKit; plain = pl;
    if (!K || !Q[LANG]) return null;
    var raw = String(text).replace(/[’`´]/g, "'").replace(/[.,!¡¿?;:"„“”«»()]/g, " ").replace(/\s+/g, " ").trim();
    if (LANG === "fr" || LANG === "it") raw = raw.replace(/(^|\s)(l|d|dell|all)'(?=\S)/gi, "$1");
    if (LANG === "fr") raw = raw.replace(/-(on|t-on|tu|vous)(?=\s|$)/gi, " $1").replace(/ t-on /g, " on ");
    if (LANG === "pt") raw = raw.replace(/diz-se/gi, "diz se");
    if (!raw || raw.length > 90) return null;
    var tok = raw.split(" ").map(function (t) { return { t: t, n: low(t) }; }).filter(function (w) { return w.n; });
    if (!tok.length || tok.length > 13) return null;
    if (LANG === "de") tok = [].concat.apply([], tok.map(function (w) { var c = /^(hunde|katzen|pferde|schweine|schaf|ziegen|enten|gänse|löwen|bären|hasen|elefanten|kuh|esel|vogel)(baby|babys|junges)$/i.exec(w.t); return c ? [{ t: "Baby", n: "baby" }, { t: c[1], n: low(c[1]) }] : [w]; }));
    var m = use(), S = m.q.S, q = tok.map(function (w) { return w.n; }).join(" "), i, j, x, hit, fill = m.fill, me = LS.indexOf(LANG);
    var say = function (k, o) { return { k: k, t: window.livoKit.fill(S[k], o) }; };
    var no = function (c, key) { if (key && c.length) { var a = tok.indexOf(c[0]), b = 0; tok.forEach(function (w, n) { if (key.source.length > 9 && (has(key, w.n) || has(key, w.n + " " + (tok[n + 1] || {}).n))) b = b || n + 1; }); if (LANG !== "tr" && (!b || b - 1 > a) || c.some(function (w, n) { return tok[a + n] !== w; })) return null; } return c.length && c.length < 4 && c.every(function (w) { return /\p{L}/u.test(w.t); }) ? { k: "none", t: window.livoKit.fill(S.no, { a: c.map(function (w) { return w.t; }).join(" ") }) } : null; };

    // Übersetzen: "Wie sagt man guten Morgen auf Türkisch?", "Hund auf Griechisch", "Was heißt gato auf Deutsch?"
    for (i = 0; i < 10; i++) if (has(m.to[i], q)) {
      var at = -1; tok.forEach(function (w, n) { if (has(m.to[i], w.n)) at = n; });
      if (LANG === "nl" && at > 1 && tok[at - 1].n === "het") { tok.splice(at - 1, 1); at--; }
      var pre = at > 0 && has(m.p, tok[at - 1].n), verb = has(m.tr, q);
      if (LANG !== "tr" && !pre) break;
            x = tok.filter(function (w, n) { return n !== at && !(pre && n === at - 1); });
      build();
      var from = me, find = function (l) { return function (n) { return rows.filter(function (r) { return !(r.k && /x$|^oldp$|^rightd$/.test(r.k)) && r.n[l].indexOf(n) >= 0; })[0]; }; };
      if (i !== me) hit = pick(x, fill, find(me));
      else for (j = 0; j < 10 && !hit; j++) if (j !== me) { hit = pick(x, fill, find(j)); from = j; }
      if (hit) {
        var b = hit.r.c[i][0], b0 = b, a = i === me ? hit.raw : hit.r.c[me].filter(function (w) { return low(w) === hit.n; })[0] || hit.raw;
        if (i === 2 && LANG !== "el") b += LANG === "de" || LANG === "pl" ? "“ (" + latin(b) + ")" : "";
        var r = say("tr", { a: a, b: b, l: m.q.in.split(" ")[i] });
        if (i === 2 && LANG === "de") r.t = r.t.replace(")“.", ").");
        else if (i === 2 && LANG === "pl") r.t = r.t.replace("“ (", "” (").replace(")”.", ").");
        else if (i === 2 && LANG !== "el") r.t = r.t.replace(/\.$/, "") + " (" + latin(b) + ").";
        r.b = b0;
        return r;
      }
      return i !== me && verb ? no(core(x, fill)) : null;
    }
    // "Was bedeutet merci?": ein fremdes Wort ohne Sprache dahinter
    if (has(m.tr, q) && tok.length < 5) {
      build();
      var c1 = core(tok, fill), w1 = c1.map(function (w) { return w.n; }).join(" ");
      if (w1.length > 3 && !rows.some(function (r) { return r.n[me].indexOf(w1) >= 0; })) for (j = 0; j < 10; j++) {
        hit = j !== me && rows.filter(function (r) { return r.n[j].indexOf(w1) >= 0; })[0];
        if (hit) return { k: "tr", b: hit.c[me][0], t: window.livoKit.fill(S.tr2 || "„{a}“ = „{b}“ ({l}).", { a: c1.map(function (w) { return w.t; }).join(" "), b: hit.c[me][0], l: (LANG === "pl" ? "po " : "") + m.q.in.split(" ")[j] }) };
      }
      hit = null;
    }
    // Gegenteil
    if (has(m.opp, q)) {
      build(); x = cutTok(tok, m.opp);
      hit = pick(x, fill, function (n) {
        var de = LANG === "de" && OPP_DE.split(",").map(function (z) { return z.split("="); }), r = null;
        OPP.split(",").some(function (z) { var p = z.split(" ").map(function (k) { return rows.key[k]; }); return [0, 1].some(function (s) { return p[s].n[me].indexOf(n) >= 0 && (r = (LANG === "el" && p[1 - s].c[me].filter(function (w) { return low(w).slice(-1) === n.slice(-1); })[0]) || p[1 - s].c[me][0]); }); });
        if (!r && de) { r = (de.filter(function (z) { return low(z[0]) === n; })[0] || [])[1] || (de.filter(function (z) { return low(z[1]) === n; })[0] || [])[0]; }
        // gebeugt gefragt: "το αντίθετο του ζεστού", "przeciwieństwo gorącego", "sıcağın zıttı"
        var st = STEM[LANG] && function (w) { return w.replace(STEM[LANG], "").replace(LANG === "tr" ? /g$/ : /$^/, "k"); }, ns = st && n.length > 3 && st(n);
        if (!r && ns && ns.length > 2) OPP.split(",").some(function (z) { var p = z.split(" ").map(function (k) { return rows.key[k]; }); return [0, 1].some(function (s) { return p[s].n[me].some(function (w) { return st(w) === ns; }) && (r = p[1 - s].c[me][0]); }); });
        return r;
      });
      return hit ? say("opp", { a: hit.raw, b: hit.r }) : no(core(x, fill), m.opp);
    }
    // Reim
    if (has(m.ri, q)) {
      x = cutTok(tok, m.ri);
      hit = pick(x, fill, function (n) { return others(RIME[LANG], n); });
      return hit ? say("ri", { a: hit.raw, b: join(hit.r.slice(0, 5), S.and) }) : no(core(x, fill), m.ri);
    }
    // Anderes Wort
    if (has(m.syn, q)) {
      x = cutTok(tok, m.syn);
      hit = pick(x, fill, function (n) { return others(SYN[LANG], n); });
      if (hit) return say("syn", { a: hit.raw, b: join(hit.r.slice(0, 4), S.and) });
      return no(core(x, fill), m.syn);
    }
    // Mehrzahl (Deutsch, Englisch) und Artikel (Deutsch)
    var nouns = function (n) { return NOUN.split(",").map(function (z) { var p = /^(\S+) (\S+)(?: (.+))?$/.exec(z); return { art: p[1], w: p[2], pl: p[3] }; }).filter(function (o) { return low(o.w) === n; })[0]; };
    if (LANG === "de" && has(m.pl, q)) {
      x = cutTok(tok, m.pl);
      hit = pick(x, fill, nouns);
      if (!hit) return no(core(x, fill));
      return { k: "pl", t: hit.r.pl ? "Die Mehrzahl von „" + hit.r.w + "“ ist „die " + hit.r.pl.replace(" oder ", "“ oder „die ") + "“." : "„" + hit.r.w + "“ hat keine übliche Mehrzahl." };
    }
    if (LANG === "en" && has(m.pl, q)) {
      x = cutTok(tok, m.pl);
      hit = pick(x, fill, function (n) { return (PL_EN.split(",").map(function (z) { return z.split("="); }).filter(function (z) { return z[0] === n; })[0] || [])[1]; });
      return hit ? say("pl", { a: hit.raw, b: hit.r.replace(" or ", "” or “") }) : no(core(x, fill));
    }
    if (LANG === "de" && ((q = q.replace(/(der|die|das) (\S+) oder (der|die|das) \2$/, "$1 oder $3 $2"), /(^| )(der|die|das) (oder )?(der|die|das) (oder )?((der|die|das) )?\S+$/.test(q)) || /^(welcher|welchen|was ist der|wie ist der) artikel /.test(q))) {
      x = tok.filter(function (w, k) { return !/^(artikel|richtig)$/.test(w.n) && !tok.some(function (y, l) { return l < k && y.n === w.n && !fill[w.n]; }); });
      hit = pick(x, fill, nouns);
      if (!hit) return no(core(x, fill));
      if (TWICE[hit.n]) return { k: "art", t: "Es heißt " + TWICE[hit.n] + "." };
      return { k: "art", t: "Es heißt „" + hit.r.art + " " + hit.r.w + "“" + (hit.r.pl ? ", in der Mehrzahl „die " + hit.r.pl.split(" oder ")[0] + "“." : ".") };
    }
    // Farben mischen: zwei Farben und ein Wort wie "ergibt", sonst nur Füllwörter
    if (has(m.mix, q)) {
      build();
      var cols = [], rest = tok.filter(function (w) {
        var c = "red blue yellow green white black".split(" ").filter(function (k) { return rows.key[k].n[me].some(function (n) { return n === w.n || LANG === "pl" && n.length > 4 && w.n.indexOf(n.slice(0, -1)) === 0; }); })[0];
        if (c) cols.push(c);
        return !c && !fill[w.n] && !has(m.mix, w.n) && !/^(und|and|και|y|et|e|en|i|ve|mit|aus|wenn|farben|colour|color|you|kleuren|colori|couleurs|colores|cores|kolory|z|con|avec|com|ile|αν|με|si|se|als|gdy|cuando|quand|quando|m'|ne|was|when|if)$/.test(w.n);
      });
      if (cols.length === 2 && !rest.length && (x = MIX[cols.slice().sort().join(" ")])) {
        var nm = function (k) { return rows.key[k].c[me][0]; };
        return say("mix", { a: up(nm(cols[0])), b: nm(cols[1]), c: nm(x) });
      }
    }
    // Tiere: Jungtier, Geräusch, (Deutsch) Männchen und Weibchen
    var sex = LANG === "de" && /(^| )(mannlich\S*|mannchen|weiblich\S*|weibchen)( |$)/.exec(q), baby = has(m.baby, q), snd = !baby && has(m.snd, q);
    if (sex || baby || snd) {
      x = cutTok(tok, sex ? /(^|\s)(?:mannlich\S*|mannchen|weiblich\S*|weibchen)(?=\s|$)/g : baby ? m.baby : m.snd);
      hit = pick(x, fill, function (n) { return ANI[LANG].split(";").map(function (z) { return z.split("="); }).filter(function (z) { return z[0].split("/").some(function (w) { return low(w) === n; }); })[0]; });
      if (hit && (tok.length > 2 || sex)) {
        var name = LANG === "en" ? hit.r[0].split("/")[0] : up(hit.r[0].split("/")[0]), bare = function (x) { return LANG === "de" ? x.replace(/^(der|die|das) /, "").replace(/ oder (der|die|das) /g, " oder ") : x; };
        if (LANG === "de" && snd) name = (/^(Katze|Kuh|Ziege|Ente|Gans|Biene|Eule)$/.test(name) ? "Die " : /^(Pferd|Schwein|Schaf|Huhn|Reh|Känguru)$/.test(name) ? "Das " : "Der ") + name;
        if (sex) return { k: "ani", t: "Das " + (/^mann/.test(sex[2]) ? "Männchen heißt " : "Weibchen heißt ") + bare(hit.r[/^mann/.test(sex[2]) ? 3 : 4]) + "." };
        return say(baby ? "baby" : "snd", { a: name, b: baby ? bare(hit.r[1]) : hit.r[2] });
      }
    }
    return null;
  };
})();
