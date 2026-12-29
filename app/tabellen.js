// heylivo: feste Tabellen für "Frag Livo" in 10 Sprachen (seit 30.12.2026) - auf dem Gerät:
//   "Wer wurde 1990 Weltmeister?", "Wo war die EM 2004?", "Wo waren die Olympischen Spiele 1972?",
//   "Wann ist der Nationalfeiertag von Italien?", "Welches Autokennzeichen hat Kroatien?", "Welche Internetendung hat die Schweiz?"
// Ländernamen: laender.js, Eigenschaftswörter: wo.js. Hängt sich vor livoDinge (dinge.js, dinge7.js). Test: automation/fragen/tabellen.test.mjs
(function (root) {
  // Jahr:Gastgeber:Sieger (ISO; EN = England, SU/YU/CS = frühere Staaten)
  var WM = "1930:UY:UY 1934:IT:IT 1938:FR:IT 1950:BR:UY 1954:CH:DE 1958:SE:BR 1962:CL:BR 1966:EN:EN 1970:MX:BR 1974:DE:DE 1978:AR:AR 1982:ES:IT 1986:MX:AR 1990:IT:DE 1994:US:BR 1998:FR:FR 2002:JP+KR:BR 2006:DE:IT 2010:ZA:ES 2014:BR:DE 2018:RU:FR 2022:QA:AR 2026:US+CA+MX:ES 2030:ES+PT+MA: 2034:SA:";
  var EM = "1960:FR:SU 1964:ES:ES 1968:IT:IT 1972:BE:DE 1976:YU:CS 1980:IT:DE 1984:FR:FR 1988:DE:NL 1992:SE:DK 1996:EN:DE 2000:BE+NL:FR 2004:PT:GR 2008:AT+CH:ES 2012:PL+UA:ES 2016:FR:PT 2020::IT 2021::IT 2024:DE:ES";
  // Jahr:Nummer der Stadt in CITY
  var SUM = "1896:0 1900:1 1904:2 1908:3 1912:4 1920:5 1924:1 1928:6 1932:7 1936:8 1948:3 1952:9 1956:10 1960:11 1964:12 1968:13 1972:14 1976:15 1980:16 1984:7 1988:17 1992:18 1996:19 2000:20 2004:0 2008:21 2012:3 2016:22 2020:12 2021:12 2024:1 2028:7 2032:23";
  var WIN = "1924:24 1928:25 1932:26 1936:27 1948:25 1952:28 1956:29 1960:30 1964:31 1968:32 1972:33 1976:31 1980:26 1984:34 1988:35 1992:36 1994:37 1998:38 2002:39 2006:40 2010:41 2014:42 2018:43 2022:21 2026:44";
  var BASE = "Athen|Paris|St. Louis|London|Stockholm|Antwerpen|Amsterdam|Los Angeles|Berlin|Helsinki|Melbourne|Rom|Tokio|Mexiko-Stadt|München|Montreal|Moskau|Seoul|Barcelona|Atlanta|Sydney|Peking|Rio de Janeiro|Brisbane|Chamonix|St. Moritz|Lake Placid|Garmisch-Partenkirchen|Oslo|Cortina d’Ampezzo|Squaw Valley|Innsbruck|Grenoble|Sapporo|Sarajevo|Calgary|Albertville|Lillehammer|Nagano|Salt Lake City|Turin|Vancouver|Sotschi|Pyeongchang|Mailand, Cortina d’Ampezzo".split("|");
  var CITY = { de: "",
    en: "0 Athens|5 Antwerp|11 Rome|12 Tokyo|13 Mexico City|14 Munich|16 Moscow|21 Beijing|42 Sochi|44 Milan, Cortina d’Ampezzo",
    el: "0 Αθήνα|1 Παρίσι|2 Σεντ Λούις|3 Λονδίνο|4 Στοκχόλμη|5 Αμβέρσα|6 Άμστερνταμ|7 Λος Άντζελες|8 Βερολίνο|9 Ελσίνκι|10 Μελβούρνη|11 Ρώμη|12 Τόκιο|13 Πόλη του Μεξικού|14 Μόναχο|15 Μόντρεαλ|16 Μόσχα|17 Σεούλ|18 Βαρκελώνη|19 Ατλάντα|20 Σίδνεϊ|21 Πεκίνο|22 Ρίο ντε Τζανέιρο|23 Μπρίσμπεϊν|24 Σαμονί|25 Σεντ Μόριτς|26 Λέικ Πλάσιντ|27 Γκάρμις-Παρτενκίρχεν|28 Όσλο|29 Κορτίνα ντ’ Αμπέτσο|30 Σκουό Βάλεϊ|31 Ίνσμπρουκ|32 Γκρενόμπλ|33 Σαπόρο|34 Σαράγεβο|35 Κάλγκαρι|36 Αλμπερβίλ|37 Λιλεχάμερ|38 Ναγκάνο|39 Σολτ Λέικ Σίτι|40 Τορίνο|41 Βανκούβερ|42 Σότσι|43 Πιονγκτσάνγκ|44 Μιλάνο, Κορτίνα ντ’ Αμπέτσο",
    es: "0 Atenas|1 París|2 San Luis|3 Londres|4 Estocolmo|5 Amberes|6 Ámsterdam|7 Los Ángeles|8 Berlín|11 Roma|13 Ciudad de México|14 Múnich|16 Moscú|17 Seúl|20 Sídney|21 Pekín|22 Río de Janeiro|40 Turín|42 Sochi|44 Milán, Cortina d’Ampezzo",
    fr: "0 Athènes|2 Saint-Louis|3 Londres|5 Anvers|11 Rome|12 Tokyo|13 Mexico|14 Munich|15 Montréal|16 Moscou|17 Séoul|18 Barcelone|21 Pékin|25 Saint-Moritz|42 Sotchi|44 Milan, Cortina d’Ampezzo",
    it: "0 Atene|1 Parigi|2 Saint Louis|3 Londra|4 Stoccolma|5 Anversa|8 Berlino|11 Roma|12 Tokyo|13 Città del Messico|14 Monaco di Baviera|16 Mosca|17 Seul|18 Barcellona|21 Pechino|40 Torino|42 Soči|44 Milano, Cortina d’Ampezzo",
    nl: "0 Athene|1 Parijs|3 Londen|8 Berlijn|11 Rome|13 Mexico-Stad|16 Moskou|21 Beijing|42 Sotsji|44 Milaan, Cortina d’Ampezzo",
    pl: "0 Ateny|1 Paryż|2 Saint Louis|3 Londyn|4 Sztokholm|5 Antwerpia|11 Rzym|13 Meksyk|14 Monachium|16 Moskwa|17 Seul|21 Pekin|25 Sankt Moritz|40 Turyn|42 Soczi|43 Pjongczang|44 Mediolan, Cortina d’Ampezzo",
    pt: "0 Atenas|2 Saint Louis|3 Londres|4 Estocolmo|5 Antuérpia|6 Amesterdão|8 Berlim|9 Helsínquia|11 Roma|12 Tóquio|13 Cidade do México|14 Munique|16 Moscovo|17 Seul|21 Pequim|40 Turim|42 Sochi|44 Milão, Cortina d’Ampezzo",
    tr: "0 Atina|3 Londra|5 Anvers|11 Roma|12 Tokyo|13 Meksiko|14 Münih|16 Moskova|17 Seul|18 Barselona|21 Pekin|34 Saraybosna|40 Torino|42 Soçi|44 Milano, Cortina d’Ampezzo" };
  // England, Sowjetunion, Jugoslawien, Tschechoslowakei
  var OLD = { de: "England|Sowjetunion|Jugoslawien|Tschechoslowakei", en: "England|Soviet Union|Yugoslavia|Czechoslovakia", el: "Αγγλία|Σοβιετική Ένωση|Γιουγκοσλαβία|Τσεχοσλοβακία", es: "Inglaterra|Unión Soviética|Yugoslavia|Checoslovaquia",
    fr: "Angleterre|Union soviétique|Yougoslavie|Tchécoslovaquie", it: "Inghilterra|Unione Sovietica|Jugoslavia|Cecoslovacchia", nl: "Engeland|Sovjet-Unie|Joegoslavië|Tsjecho-Slowakije", pl: "Anglia|Związek Radziecki|Jugosławia|Czechosłowacja", pt: "Inglaterra|União Soviética|Jugoslávia|Checoslováquia", tr: "İngiltere|Sovyetler Birliği|Yugoslavya|Çekoslovakya" };
  var DAY = "AT26.10 CH1.8 DE3.10 FR14.7 IT2.6 ES12.10 PT10.6 TR29.10 PL11.11 NL27.4 BE21.7 LU23.6 DK5.6 SE6.6 NO17.5 FI6.12 IS17.6 IE17.3 CZ28.10 SK1.9 HU20.8 RO1.12 BG3.3 HR30.5 SI25.6 RS15.2 AL28.11 CY1.10 MT21.9 EE24.2 LV18.11 LT16.2 UA24.8 RU12.6 US4.7 CA1.7 MX16.9 BR7.9 AR25.5 CL18.9 CO20.7 PE28.7 AU26.1 NZ6.2 CN1.10 JP23.2 IN26.1 KR15.8 TH5.12 VN2.9 ID17.8 EG23.7 MA30.7 TN20.3 ZA27.4 KE12.12 NG1.10 SA23.9 AE2.12 QA18.12";
  var PLATE = "AT:A BE:B BG:BG CH:CH CY:CY CZ:CZ DE:D DK:DK ES:E EE:EST FR:F FI:FIN GR:GR HU:H HR:HR IT:I IE:IRL IS:IS LU:L LT:LT LV:LV MT:M MD:MD MC:MC NO:N NL:NL PT:P PL:PL RO:RO RU:RUS SE:S SK:SK SI:SLO RS:SRB TR:TR UA:UA GB:UK US:USA AL:AL AD:AND BA:BIH BY:BY LI:FL ME:MNE MK:NMK SM:RSM VA:V GE:GE AM:AM AZ:AZ KZ:KZ IL:IL EG:ET MA:MA TN:TN IN:IND JP:J AU:AUS NZ:NZ ZA:ZA CA:CDN MX:MEX BR:BR AR:RA CL:RCH CO:CO PE:PE CU:C TH:T KR:ROK";
  // typische Gerichte (Namen in allen Sprachen gleich oder fast gleich)
  var DISH = "IT:Pizza, Risotto, Lasagne|ES:Paella, Tortilla, Gazpacho|FR:Quiche Lorraine, Ratatouille, Coq au Vin|PT:Bacalhau à Brás, Caldo Verde|TR:Döner Kebab, Lahmacun, Mantı|PL:Pierogi, Bigos, Żurek|AT:Wiener Schnitzel, Tafelspitz|CH:Fondue, Raclette, Rösti|HU:Gulyás (Gulasch), Lángos|GB:Fish and Chips, Shepherd’s Pie|US:Hamburger, Mac and Cheese|MX:Tacos, Mole, Guacamole|JP:Sushi, Ramen, Tempura|IN:Curry, Biryani, Dal|TH:Pad Thai, Tom Yam|VN:Pho, Bánh mì|KR:Kimchi, Bibimbap|BR:Feijoada, Pão de Queijo|AR:Asado, Empanadas|PE:Ceviche, Lomo Saltado|MA:Tajine, Couscous|TN:Couscous, Brik|EG:Koshari, Ful Medames|LB:Tabouleh, Hummus, Kibbeh|IL:Falafel, Hummus, Shakshuka|UA:Borschtsch, Varenyky|RU:Pelmeni, Borschtsch|GE:Khachapuri, Khinkali|SE:Köttbullar, Smörgåsbord|DK:Smørrebrød|NO:Fårikål|BE:Waterzooi, Moules-frites|NL:Stamppot, Erwtensoep|RO:Sarmale, Mămăligă|RS:Ćevapčići, Pljeskavica|BA:Ćevapčići, Burek|HR:Peka, Crni rižot|ID:Nasi Goreng, Satay|IE:Irish Stew|CU:Ropa Vieja|ET:Injera, Doro Wat|SN:Thieboudienne|ZA:Bobotie, Biltong|GR:Moussaka, Souvlaki, Pastitsio|DE:Sauerbraten, Bratwurst, Maultaschen|CY:Halloumi, Sheftalia|MT:Pastizzi";
  var OTHER = /handball|basket|volley|voley|hoki|hockey|hokej|χοκει|μπασκετ|βολει|χαντμπολ|balonmano|pallamano|piłka reczn|pilk\S* reczn|rugby|ragbi|tennis|darts|formel|formula|formule|frauen|women|γυναικων|femenin|feminin|femminil|vrouwen|dames|kobiet|kadin|u ?\d\d |schwimm|ski |boxen|club|klub|vereins/;
  var ICH = /(?:^| )(?:ich|mein\S*|my|i|μου|mi|mis|mon|mes|mio|mia|mijn|ik|moj\S*|meu|minha|benim|plakam)(?= |$)/; // eigene Sachen, keine Wissensfrage
  // wm, em, ol(ympia), wi(nter), wo (Austragungsort), no (andere Frage), day, car, net, q (Fragewort für car/net); Sätze: w = Weltmeister, e = Europameister, h = Gastgeber, s / i = Sommer / Winter, d = Nationalfeiertag, k = Autokennzeichen, n = Internetendung
  var X = {
    de: { dish: "nationalgericht\\S*|nationalessen|typische[ns]? (?:gerichte?|essen)|typisch(?:es)? essen", g: "Typisch für {c}: {v}.", wm: "weltmeister\\S*|wm|fussball ?wm", em: "europameister\\S*|em|fussball ?em", ol: "olymp\\S*", wi: "winter\\S*", wo: "wo|welche[rn] stadt|welchem land|gastgeber\\S*|austrag\\S*|ausrichter|fand|fanden", no: "wann|wie viele?|wie oft|tore|torschutze\\S*|finale|endspiel", day: "nationalfeiertag\\S*", car: "autokennzeichen|landerkennzeichen|landeskennzeichen|kennzeichen|nationalitatskennzeichen", net: "internetendung|internet endung|domain ?endung|domain|landerdomain|top level domain", q: "welche\\S*|was|wie",
      w: "Fußball-Weltmeister {y}: {c}.", e: "Fußball-Europameister {y}: {c}.", h: "Gastgeber: {h}.", s: "Olympische Sommerspiele {y}: {o}.", i: "Olympische Winterspiele {y}: {o}.", d: "{c}: der Nationalfeiertag ist am {t}.", k: "{c}: {v} ist das Kennzeichen am Auto.", n: "{c}: {v}" },
    en: { dish: "national dish(?:es)?|typical (?:dish(?:es)?|food)|traditional (?:dish(?:es)?|food)", g: "Typical of {c}: {v}.", wm: "world cup|world champions?", em: "euros?|european championship|european champions?", ol: "olymp\\S*", wi: "winter", wo: "where|which city|what city|hosts?|hosted|held", no: "when|how many|how often|goals?|scorer|final", day: "national (?:day|holiday)", car: "(?:car|vehicle|plate|licen[cs]e plate|number plate) (?:country )?code|country code on (?:cars?|plates?)|number plates?|licen[cs]e plates?", net: "domain(?: ending)?|internet ending|web ending|top level domain", q: "which|what|whats",
      w: "Football world champion {y}: {c}.", e: "European football champion {y}: {c}.", h: "Host: {h}.", s: "{y} Summer Olympics: {o}.", i: "{y} Winter Olympics: {o}.", d: "{c}: the national day is {t}.", k: "{c}: the car country code is {v}.", n: "{c}: {v}" },
    el: { dish: "εθνικο (?:φαγητο|πιατο)|παραδοσιακ\\S* (?:φαγητ\\S*|πιατ\\S*)|τυπικ\\S* (?:φαγητ\\S*|πιατ\\S*)", g: "{c}, τυπικά φαγητά: {v}.", wm: "μουντιαλ|παγκοσμι\\S* (?:κυπελλ\\S*|πρωταθλ\\S*)", em: "euro|ευρωπαϊκο|ευρωπαικο πρωταθλημα|πρωταθλητρια ευρωπησ|γιουρο", ol: "ολυμπια\\S*", wi: "χειμεριν\\S*", wo: "που|ποια πολη|διοργαν\\S*", no: "ποτε|ποσ\\S*|γκολ|τελικ\\S*", day: "εθνικη (?:εορτη|γιορτη)|εθνικησ εορτησ", car: "διακριτικο\\S*(?: σημα)?|πινακιδ\\S*|σημα (?:στα )?αυτοκινητ\\S*", net: "καταληξη|domain", q: "ποι\\S*|τι",
      w: "Παγκόσμιος πρωταθλητής ποδοσφαίρου {y}: {c}.", e: "Πρωταθλητής Ευρώπης στο ποδόσφαιρο {y}: {c}.", h: "Διοργανωτής: {h}.", s: "Θερινοί Ολυμπιακοί Αγώνες {y}: {o}.", i: "Χειμερινοί Ολυμπιακοί Αγώνες {y}: {o}.", d: "{c}: η εθνική εορτή είναι στις {t}.", k: "{c}: το διακριτικό στα αυτοκίνητα είναι {v}.", n: "{c}: {v}" },
    es: { dish: "(?:plato|comida)s? (?:nacional|tipic[oa]|tradicional)(?:es)?s?", g: "{c}, platos típicos: {v}.", wm: "mundial\\S*|copa del mundo|campeon\\S* del mundo", em: "eurocopa|campeon\\S* de europa|euro", ol: "olimp\\S*", wi: "invierno", wo: "donde|que ciudad|sede|organiz\\S*|celebra\\S*", no: "cuando|cuant\\S*|goles|goleador|final", day: "(?:fiesta|dia|feriado) nacional", car: "matriculas?|distintivo|placas?", net: "dominio\\S*|extension", q: "que|cual",
      w: "Campeón del mundo de fútbol {y}: {c}.", e: "Campeón de Europa de fútbol {y}: {c}.", h: "Sede: {h}.", s: "Juegos Olímpicos de verano {y}: {o}.", i: "Juegos Olímpicos de invierno {y}: {o}.", d: "{c}: la fiesta nacional es el {t}.", k: "{c}: el distintivo en los coches es {v}.", n: "{c}: {v}" },
    fr: { dish: "(?:plats?|cuisine) (?:national|nationaux|typiques?|traditionnel(?:le)?s?)|specialites?", g: "{c}, plats typiques : {v}.", wm: "coupe du monde|champion\\S* du monde|mondial", em: "euro|champion\\S* d.europe|championnat d.europe", ol: "olymp\\S*|jo", wi: "hiver", wo: "ou|quelle ville|organis\\S*|pays hote", no: "quand|combien|buts?|buteur|finale", day: "fete nationale", car: "plaques?(?: d.immatriculation)?|immatriculation|sigle automobile|code automobile", net: "domaine|extension(?: internet)?", q: "quel\\S*|c.est quoi",
      w: "Champion du monde de football {y} : {c}.", e: "Champion d’Europe de football {y} : {c}.", h: "Pays hôte : {h}.", s: "Jeux olympiques d’été {y} : {o}.", i: "Jeux olympiques d’hiver {y} : {o}.", d: "{c} : la fête nationale est le {t}.", k: "{c} : le code sur les voitures est {v}.", n: "{c} : {v}" },
    it: { dish: "piatt[oi] (?:nazional[ei]|tipic[oi]|tradizional[ei])|cib[oi] tipic[oi]", g: "{c}, piatti tipici: {v}.", wm: "mondial\\S*|campion\\S* del mondo|coppa del mondo", em: "europei|campion\\S* d.europa|euro", ol: "olimp\\S*", wi: "invernal\\S*", wo: "dove|quale citta|ospit\\S*|organizz\\S*", no: "quando|quant\\S*|gol|capocannoniere|finale", day: "festa nazionale", car: "targhe?|sigla automobilistica|sigla", net: "dominio\\S*|estensione", q: "che|qual\\S*|quale",
      w: "Campione del mondo di calcio {y}: {c}.", e: "Campione d’Europa di calcio {y}: {c}.", h: "Paese ospitante: {h}.", s: "Olimpiadi estive {y}: {o}.", i: "Olimpiadi invernali {y}: {o}.", d: "{c}: la festa nazionale è il {t}.", k: "{c}: la sigla sulle auto è {v}.", n: "{c}: {v}" },
    nl: { dish: "nationale? gerecht(?:en)?|(?:typisch|traditionee?l)e? (?:gerecht(?:en)?|eten)", g: "Typisch voor {c}: {v}.", wm: "wk|wereldkampioen\\S*", em: "ek|europees kampioen\\S*", ol: "olymp\\S*", wi: "winter\\S*", wo: "waar|welke stad|gastland|gehouden|organis\\S*", no: "wanneer|hoeveel|hoe vaak|doelpunten|finale|topscorer", day: "nationale (?:feest)?dag", car: "kenteken\\S*|landcode|autocode", net: "domein\\S*|domeinnaam|extensie|internetextensie", q: "welk\\S*|wat",
      w: "Wereldkampioen voetbal {y}: {c}.", e: "Europees kampioen voetbal {y}: {c}.", h: "Gastland: {h}.", s: "Olympische Zomerspelen {y}: {o}.", i: "Olympische Winterspelen {y}: {o}.", d: "{c}: de nationale feestdag is op {t}.", k: "{c}: de landcode op auto’s is {v}.", n: "{c}: {v}" },
    pl: { dish: "(?:narodowe|typowe|tradycyjne) (?:danie|dania|potrawy)|(?:narodowa|typowa) potrawa|potrawa narodowa|danie narodowe", g: "{c}, typowe potrawy: {v}.", wm: "mundial\\S*|mistrz\\S* swiata|ms", em: "euro|mistrz\\S* europy|me", ol: "olimp\\S*|igrzysk\\S*", wi: "zimow\\S*", wo: "gdzie|jakim miescie|ktorym miescie|organiz\\S*|gospodarz\\S*", no: "kiedy|ile|goli|bramek|krol strzelcow|finale?", day: "swiet\\S* narodow\\S*", car: "tablic\\S*|rejestracj\\S*|oznaczenie samochod\\S*|kod samochod\\S*|symbol samochod\\S*", net: "domen\\S*|koncowka internetowa", q: "jak\\S*|co",
      w: "Mistrz świata w piłce nożnej {y}: {c}.", e: "Mistrz Europy w piłce nożnej {y}: {c}.", h: "Gospodarz: {h}.", s: "Letnie igrzyska olimpijskie {y}: {o}.", i: "Zimowe igrzyska olimpijskie {y}: {o}.", d: "{c}: święto narodowe jest {t}.", k: "{c}: oznaczenie na samochodach to {v}.", n: "{c}: {v}" },
    pt: { dish: "(?:prato|comida)s? (?:nacional|nacionais|tipic[oa]s?|tradiciona(?:l|is))", g: "{c}, pratos típicos: {v}.", wm: "mundial|copa do mundo|campe\\S* do mundo|campeonato do mundo", em: "europeu|campe\\S* da europa|euro", ol: "olimp\\S*", wi: "inverno", wo: "onde|que cidade|sede|organiz\\S*|anfitri\\S*", no: "quando|quant\\S*|golos|marcador|final", day: "(?:feriado|dia|festa) nacional", car: "matriculas?|codigo automovel|sigla", net: "dominio\\S*|extensao", q: "que|qual",
      w: "Campeão do mundo de futebol {y}: {c}.", e: "Campeão da Europa de futebol {y}: {c}.", h: "Anfitrião: {h}.", s: "Jogos Olímpicos de verão {y}: {o}.", i: "Jogos Olímpicos de inverno {y}: {o}.", d: "{c}: o dia nacional é a {t}.", k: "{c}: a sigla nos carros é {v}.", n: "{c}: {v}" },
    tr: { dish: "(?:milli|ulusal|geleneksel|meshur|unlu) yeme[kg]\\S*", g: "{c}, geleneksel yemekler: {v}.", wm: "dunya (?:kupas|sampiyon)\\S*", em: "avrupa (?:sampiyon|futbol sampiyon)\\S*|euro", ol: "olimpiyat\\S*", wi: "kis", wo: "nerede\\S*|hangi sehir\\S*|ev sahib\\S*|duzenlen\\S*|yapildi", no: "ne zaman|kac|gol\\S*|final\\S*", day: "milli (?:bayram|gun)\\S*|ulusal (?:bayram|gun)\\S*", car: "plaka\\S*|arac kodu", net: "alan adi\\S*|internet uzanti\\S*|uzanti\\S*|domain", q: "ne|nedir|hangi\\S*|kac",
      w: "{y} futbol dünya şampiyonu: {c}.", e: "{y} futbol Avrupa şampiyonu: {c}.", h: "Ev sahibi: {h}.", s: "{y} Yaz Olimpiyatları: {o}.", i: "{y} Kış Olimpiyatları: {o}.", d: "{c}: millî bayram {t}.", k: "{c}: araçlardaki ülke kodu {v}.", n: "{c}: {v}" }
  };
  var LOC = { de: "de-DE", en: "en-GB", el: "el-GR", es: "es-ES", fr: "fr-FR", it: "it-IT", nl: "nl-NL", pl: "pl-PL", pt: "pt-PT", tr: "tr-TR" };
  var L = "de";
  function norm(t) { return String(t || "").toLowerCase().replace(/ß/g, "ss").replace(/ł/g, "l").replace(/ı/g, "i").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ς/g, "σ").replace(/['’`]/g, " ").replace(/[^\p{L}\d.@+ ]+/gu, " ").replace(/\.(?=\s|$)/g, " ").replace(/\s+/g, " ").trim(); }
  function has(re, s) { return new RegExp("(?:^| )(?:" + re + ")(?= |$)").test(s); }
  function row(t, y) { var m = new RegExp("(?:^| )" + y + ":(\\S*)").exec(t); return m && m[1].split(":"); }
  function land(iso) { var i = ["EN", "SU", "YU", "CS"].indexOf(iso), o; if (i >= 0) return OLD[L].split("|")[i]; o = root.livoLand && livoLand.byIso(iso); return o ? o.n || o.dat : ""; }
  function names(x) { var a = x.split("+").map(land); return a.every(Boolean) ? a.join(", ") : ""; }
  function city(i) { var m = new RegExp("(?:^|\\|)" + i + " ([^|]+)").exec(CITY[L]); return m ? m[1] : BASE[i]; }
  function sport(s, C) {
    var m = /(?:^| )(18|19|20)(\d\d)(?= |$)/.exec(s), y, r, wo, a;
    if (!m || OTHER.test(s) || has(C.no, s)) return null;
    y = m[1] + m[2]; wo = has(C.wo, s);
    if (has(C.ol, s)) {
      if (has(C.wi, s)) return (r = row(WIN, y)) ? C.i.replace("{y}", y).replace("{o}", city(+r[0])) : null;
      if ((r = row(SUM, y))) return C.s.replace("{y}", y).replace("{o}", city(+r[0]));
      return (r = row(WIN, y)) && +y >= 1994 ? C.i.replace("{y}", y).replace("{o}", city(+r[0])) : null;
    }
    r = has(C.wm, s) ? "w" : has(C.em, s) ? "e" : ""; if (!r) return null;
    a = row(r === "w" ? WM : EM, y); if (!a) return null;
    var c = a[1] && land(a[1]), h = a[0] && names(a[0]);
    if (wo) return h ? C.h.replace("{h}", h) : null;
    return c ? C[r].replace("{y}", y).replace("{c}", c) + (h && h !== c ? " " + C.h.replace("{h}", h) : "") : null;
  }
  function country(text) {
    if (!root.livoLand || !livoLand.inText) return null;
    var t = (root.livoWoAdj && livoWoAdj(text)) || text, r = livoLand.inText(t);
    return r && r.list && r.list.length === 1 ? r.list[0] : null;
  }
  function staat(text, s, C) {
    var o, m, d;
    if (s.split(" ").length > 11 || ICH.test(s)) return null;
    if (has(C.day, s)) {
      o = country(text); m = o && new RegExp("(?:^| )" + o.iso + "(\\d+)\\.(\\d+)").exec(DAY); if (!m) return null;
      d = new Date(2027, +m[2] - 1, +m[1]).toLocaleDateString(LOC[L], { day: "numeric", month: "long" });
      return C.d.replace("{c}", land(o.iso)).replace("{t}", d);
    }
    if (has(C.dish, s)) { o = country(L === "pl" ? text.replace(/(^|\s)dani[ea](?=\s)/g, " ") : text); // "danie" ist das Gericht, nicht Dänemark
      m = o && new RegExp("(?:^|\\|)" + o.iso + ":([^|]+)").exec(DISH); return m ? C.g.replace("{c}", land(o.iso)).replace("{v}", m[1]) : null; }
    if (!has(C.q, s)) return null;
    if (has(C.car, s)) { o = country(text); m = o && new RegExp("(?:^| )" + o.iso + ":(\\S+)").exec(PLATE); return m ? C.k.replace("{c}", land(o.iso)).replace("{v}", m[1]) : null; }
    if (has(C.net, s)) { o = country(text); return o && o.iso && o.iso !== "XK" ? C.n.replace("{c}", land(o.iso)).replace("{v}", "." + (o.iso === "GB" ? "uk" : o.iso.toLowerCase())) : null; }
    return null;
  }
  root.livoTabellen = function (text) {
    L = typeof LANG !== "undefined" ? LANG : "de";
    var C = X[L], s = norm(text);
    if (!C || !s || s.length > 120) return null;
    return sport(s, C) || staat(text, s, C);
  };
  root.livoTabellen._ = { WM: WM, EM: EM, SUM: SUM, WIN: WIN, DAY: DAY, PLATE: PLATE, DISH: DISH };
  var dinge = root.livoDinge;
  if (dinge) root.livoDinge = function (text, at) { var r = null; try { r = root.livoTabellen(text); } catch (e) { r = null; } return r || dinge(text, at); };
})(typeof window !== "undefined" ? window : globalThis);
