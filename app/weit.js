// heylivo: Entfernungen in "Frag Livo" (seit 25.12.2026): "Wie weit ist Hamburg von Rhodos entfernt?", "Wie viele km sind es von
// Berlin nach Athen?", "Wie weit ist der Äquator von Rhodos weg?" - Luftlinie, auf dem Gerät gerechnet mit den Orten aus
// app/orte (weather.js, GeoNames). livoWeit(text, s) -> null (keine solche Frage) oder { now, later } (greeting.js);
// later liefert null, wenn keine zwei Orte gefunden wurden: Dann geht die Frage normal weiter ("Wie weit ist der Mond entfernt?").
// Seit 25.12.2026 auch Flugzeit, Fahrzeit und "Hat Hamburg einen Flughafen?" (Tabelle F).
// q = Frage nach einer Entfernung, stop = Wörter, die kein Ort sind, to = danach steht das Ziel (nur ein Ort genannt),
// eq/np/sp = Äquator, Nordpol, Südpol: [Muster, Name im Satz]. In index.html NACH weather.js laden.
(function () {
  var T = {
    de: { q: /(^| )(wie weit|entfernt|entfernung|abstand|distanz|luftlinie|wie ?viele? (km|kilometer|meilen))( |$)/, to: "nach bis zum zur zu",
      stop: "hat hast habe ein eine wie weit wieviel wieviele viel viele km kilometer kilometern meilen ist is sind es von vom nach bis zu zum zur der die das den dem und nun denn eigentlich entfernt entfernung abstand distanz luftlinie zwischen weg liegt liegen auseinander voneinander in aus ab etwa ungefahr circa ca bitte sag mir mal kannst du sagen betragt gross hoch man fahrt fahren fliegt fliegen muss stadt insel hier",
      eq: ["aquator", "dem Äquator"], np: ["nordpol", "dem Nordpol"], sp: ["sudpol", "dem Südpol"], and: "und",
      wait: "Ich rechne nach …", a: "Zwischen {a} und {b} liegen rund {n} Kilometer Luftlinie. Der Weg dorthin ist länger.", two: "Nenn mir bitte zwei Städte oder Inseln, zum Beispiel: „Wie weit ist es von Hamburg nach Rhodos?“" },
    en: { q: /(^| )(how far|distance|how many (km|kilomet\S*|miles))( |$)/, to: "to",
      stop: "does do has have an one how far many much km kilometers kilometres kilometer kilometre miles is are it there the from to between and away of in by a what whats what's distance apart please tell me can you say about approximately roughly drive driving fly flying as crow flies city island here",
      eq: ["equator", "the equator"], np: ["north pole", "the North Pole"], sp: ["south pole", "the South Pole"],
      wait: "Let me work that out …", a: "It's about {n} kilometres ({m} miles) from {a} to {b} as the crow flies. The actual route is longer.", two: "Please name two cities or islands, for example: “How far is it from London to Rhodes?”" },
    el: { q: /(^| )(ποσο (μακρια|απεχ\S*)|απεχ\S*|αποσταση|ποσα (χλμ|χιλιομετρα|χμ))( |$)/, to: "μεχρι ωσ προσ για",
      stop: "ενα μια ποσο ποσα ποια ποσοσ μακρια απεχει απεχουν αποσταση χλμ χμ χιλιομετρα ειναι εχει η ο το οι τα τη την τησ του τον στη στην στο στον στα στουσ απο μεχρι ωσ προσ για και μεταξυ αναμεσα σε πεσ μου μπορεισ να πεισ περιπου πολη νησι εδω",
      eq: ["ισημεριν\\S*", "ισημερινός"], np: ["βορει\\S* πολ\\S*", "Βόρειος Πόλος"], sp: ["νοτι\\S* πολ\\S*", "Νότιος Πόλος"],
      wait: "Το υπολογίζω …", a: "{a} – {b}: περίπου {n} χιλιόμετρα σε ευθεία γραμμή. Η πραγματική διαδρομή είναι μεγαλύτερη.", two: "Πες μου δύο πόλεις ή νησιά, για παράδειγμα: «Πόσο απέχει η Αθήνα από τη Ρόδο;»" },
    es: { q: /(^| )(a que distancia|que distancia|distancia|como de lejos|que tan lejos|cuantos (km|kilometros))( |$)/, to: "a hasta",
      stop: "un una tiene a que distancia como de lejos tan cuantos cuanto cuantas km kilometros esta estan hay es son el la los las del al desde hasta entre y en por favor dime puedes decirme aproximadamente mas o menos se separa separan ciudad isla aqui",
      eq: ["ecuador", "el ecuador"], np: ["polo norte", "el polo norte"], sp: ["polo sur", "el polo sur"],
      wait: "Lo calculo …", a: "Entre {a} y {b} hay unos {n} kilómetros en línea recta. El recorrido real es más largo.", two: "Dime dos ciudades o islas, por ejemplo: “¿A qué distancia está Madrid de Rodas?”" },
    fr: { q: /(^| )(a quelle distance|quelle est la distance|quelle distance|distance|combien de (km|kilometres))( |$)/, to: "a jusqu'a",
      stop: "un une a-t-elle a quelle est la le les l d distance se trouve trouvent situe combien de du des km kilometres y a-t-il a-t il t entre et depuis jusqu'a jusqu au aux separe separent en par s'il vous te plait dis dites moi environ peu pres loin ville ile ici sont ce qu'il",
      eq: ["equateur", "l'équateur"], np: ["pole nord", "le pôle Nord"], sp: ["pole sud", "le pôle Sud"],
      wait: "Je calcule …", a: "Entre {a} et {b}, il y a environ {n} kilomètres à vol d'oiseau. Le trajet réel est plus long.", two: "Citez deux villes ou îles, par exemple : « Quelle est la distance entre Paris et Rhodes ? »" },
    it: { q: /(^| )(quanto (dista|distano|e lontan\S*|e distante)|a che distanza|che distanza|distanza|quanti (km|chilometri))( |$)/, to: "a fino",
      stop: "un una ha quanto quanti dista distano lontano lontana lontani distante distanza e a che c'e ci sono km chilometri da dal dalla dallo dall di del della il la lo l i gli le tra fra al alla fino in per favore dimmi puoi dirmi circa piu o meno separa separano citta isola qui si trova qual",
      eq: ["equatore", "l'equatore"], np: ["polo nord", "il Polo Nord"], sp: ["polo sud", "il Polo Sud"],
      wait: "Faccio il calcolo …", a: "Tra {a} e {b} ci sono circa {n} chilometri in linea d'aria. Il percorso reale è più lungo.", two: "Dimmi due città o isole, per esempio: “Quanto dista Roma da Rodi?”" },
    nl: { q: /(^| )(hoe ver|afstand|hoeveel (km|kilometer))( |$)/, to: "naar tot",
      stop: "heeft een hoe ver hoeveel km kilometer kilometers is zijn het er de van vanaf naar tot tussen en ligt liggen af vandaan afstand weg uit elkaar in wat alsjeblieft zeg me kun je zeggen ongeveer circa stad eiland hier",
      eq: ["evenaar|equator", "de evenaar"], np: ["noordpool", "de Noordpool"], sp: ["zuidpool", "de Zuidpool"],
      wait: "Ik reken het uit …", a: "Tussen {a} en {b} ligt ongeveer {n} kilometer hemelsbreed. De echte route is langer.", two: "Noem twee steden of eilanden, bijvoorbeeld: “Hoe ver is het van Amsterdam naar Rhodos?”" },
    pl: { q: /(^| )(jak daleko|odleglosc|ile (km|kilometrow))( |$)/, to: "do na",
      stop: "ma jeden jedna jak daleko jaka jest sa od do z ze na w i a odleglosc miedzy pomiedzy ile km kilometrow kilometry lezy leza powiedz mi mozesz powiedziec okolo mniej wiecej prosze stad miasto miasta wyspa wyspy tu dzieli",
      eq: ["rownik\\S*", "równik"], np: ["biegun\\S* polnocn\\S*", "biegun północny"], sp: ["biegun\\S* poludniow\\S*", "biegun południowy"],
      wait: "Już liczę …", a: "{a} – {b}: około {n} kilometrów w linii prostej. Rzeczywista trasa jest dłuższa.", two: "Podaj dwa miasta lub wyspy, na przykład: „Jak daleko jest z Warszawy na Rodos?”" },
    pt: { q: /(^| )(a que distancia|que distancia|qual a distancia|qual e a distancia|distancia|quantos (km|quilometros))( |$)/, to: "a ate para",
      stop: "para um uma tem a que qual e distancia fica ficam esta estao quantos km quilometros sao ha de do da dos das o os as ao entre ate desde em por favor diga diz me pode podes dizer cerca mais ou menos longe separa separam cidade ilha aqui",
      eq: ["(?:linha do )?equador", "o equador"], np: ["polo norte", "o Polo Norte"], sp: ["polo sul", "o Polo Sul"],
      wait: "Estou a calcular …", a: "Entre {a} e {b} são cerca de {n} quilómetros em linha reta. O percurso real é mais longo.", two: "Diga-me duas cidades ou ilhas, por exemplo: “A que distância fica Lisboa de Rodes?”" },
    tr: { q: /(^| )(kac (km|kilometre)|ne kadar uzak\S*|mesafe\S*|uzaklik\S*|uzakligi)( |$)/, to: "",
      stop: "bir mi mu kac km kilometre ne kadar uzak uzakta uzaklikta uzakligi uzaklik mesafe mesafesi arasi arasinda arasindaki ile ve nedir var bana soyle lutfen yaklasik sehir sehri adasi ada buradan",
      eq: ["ekvator\\S*", "Ekvator"], np: ["kuzey kutb\\S*", "Kuzey Kutbu"], sp: ["guney kutb\\S*", "Güney Kutbu"],
      wait: "Hesaplıyorum …", a: "{a} – {b}: kuş uçuşu yaklaşık {n} kilometre. Gerçek yol daha uzundur.", two: "Bana iki şehir veya ada söyle, örneğin: “İstanbul Rodos arası kaç km?”" }
  };
  // Flugzeit (f), Fahrzeit (d) und Flughafen (h); st = dazu weitere Wörter, die kein Ort sind.
  // fly = Antwort zur Flugzeit, car = Fahrzeit, one/more/far = Flughafen am Ort, mehrere, erst in einer anderen Stadt
  var F = {
    de: { f: /(flugzeit|flugdauer|wie lang\S* .*(flug|flieg\S*|flugzeug)( |$)|wie viele? stunden .*(flug|flieg\S*)( |$))/, d: /(fahrzeit|fahrtzeit|fahrtdauer|wie lang\S* .*(fahr\S*|auto|zug|bus)( |$))/, h: /(^| )(hat|gibt|wie heisst|welche\S*|nachste\S*|besitzt) .*flughafen( |$)|flughafen .*(nahe|nachste\S*)( |$)/,
      st: "ich wie lange lang brauche braucht brauchen man wir dauert dauern dauer ein eine einen einem mit per flug fluge flugzeug fliege fliegt fliegen flieger flugzeit flugdauer hin direktflug stunden zeit fahre fahrt fahren fahrzeit fahrtzeit fahrtdauer auto zug bus bahn hat gibt eigenen eigener welcher welchen welche flughafen flughafens heisst nachste nachsten nachster nahe umgebung besitzt wo dort auch ob stadt insel hier bei beim im",
      fly: "Ein Direktflug von {a} nach {b} dauert ungefähr {t}. Ob es gerade einen gibt, siehst du bei den Airlines.", car: "Zwischen {a} und {b} liegen rund {n} Kilometer Luftlinie, der Weg ist länger. Die genaue Fahrzeit zeigt dir eine Karten-App.",
      one: "Ja. Der Flughafen {h} liegt etwa {n} Kilometer von {a} entfernt.", more: "Ja. In der Nähe von {a} gibt es mehrere Flughäfen: {h}.", far: "In {a} selbst kenne ich keinen. Der nächste Flughafen mit Linienflügen ist {h}, rund {n} Kilometer Luftlinie entfernt." },
    en: { f: /(flight time|flight duration|how (long|many hours) .*(flight|fly|flying|plane)( |$)|how long .*(flight|fly|flying))/, d: /(driving time|travel time|how long .*(drive|driving|car|train|bus)( |$))/, h: /(^| )(does|has|have|is there|are there|which|what|nearest|closest) .*airports?( |$)|airport .*(near|nearest|closest)( |$)/,
      st: "i long hours hour take takes flight flights time duration by plane for on direct driving travel car train bus i we you need does has have there which airport airports nearest closest near next an any own called name where s",
      fly: "A direct flight from {a} to {b} takes about {t}. The airlines can tell you whether there is one right now.", car: "It's about {n} kilometres ({m} miles) from {a} to {b} as the crow flies; the road is longer. A maps app shows you the exact travel time.",
      one: "Yes. The airport {h} is about {n} kilometres from {a}.", more: "Yes. There are several airports near {a}: {h}.", far: "I don't know of one in {a} itself. The nearest airport with scheduled flights is {h}, about {n} kilometres away as the crow flies." },
    el: { f: /(διαρκεια (τησ )?πτησησ|ποση ωρα .*(πτηση\S*|πετα\S*|αεροπλανο)|ποσεσ ωρεσ .*(πτηση\S*|πετα\S*|αεροπλανο)|ποσο (διαρκει|κραταει) .*πτηση)/, d: /(ποση ωρα|ποσεσ ωρεσ) .*(αυτοκινητο|τρενο|λεωφορειο|οδηγ\S*|δρομοσ)/, h: /(^| )(εχει|υπαρχει|ποιο\S*|κοντινοτερο\S*|πλησιεστερο) .*αεροδρομι\S*( |$)|αεροδρομιο (εχει|υπαρχει|κοντα)/,
      st: "ποση ωρα ποσεσ ωρεσ διαρκεια διαρκει κραταει πτηση πτησησ πεταω πετασ πεταει αεροπλανο αυτοκινητο τρενο λεωφορειο οδηγηση δρομοσ δρομο κανει κανω θελω χρειαζομαι χρειαζεται απευθειασ μια ενα υπαρχει υπαρχουν ποιο αεροδρομιο αεροδρομια κοντινοτερο πλησιεστερο πιο κοντινο κοντα δικο εχουν που λεγεται",
      fly: "{a} – {b}: μια απευθείας πτήση διαρκεί περίπου {t}. Αν υπάρχει τώρα, θα το δεις στις αεροπορικές εταιρείες.", car: "{a} – {b}: περίπου {n} χιλιόμετρα σε ευθεία γραμμή, η διαδρομή είναι μεγαλύτερη. Την ακριβή ώρα σου τη δείχνει μια εφαρμογή χαρτών.",
      one: "Ναι. Αεροδρόμιο {h}, περίπου {n} χιλιόμετρα απόσταση ({a}).", more: "Ναι, υπάρχουν πολλά αεροδρόμια κοντά ({a}): {h}.", far: "{a}: δεν ξέρω κάποιο αεροδρόμιο εκεί. Το πιο κοντινό με τακτικές πτήσεις: {h}, περίπου {n} χιλιόμετρα σε ευθεία γραμμή." },
    es: { f: /(tiempo de vuelo|duracion del vuelo|(cuanto|cuantas horas) .*(vuelo|volar|avion)( |$))/, d: /(cuanto|cuantas horas) .*(coche|carro|tren|autobus|conducir|conduciendo)( |$)/, h: /(^| )(tiene|hay|cual|que) .*aeropuerto\S*( |$)|aeropuerto (mas cercano|cerca)/,
      st: "yo cuanto cuantas horas tiempo dura duracion tarda tardo tarda se vuelo vuelos volar volando avion directo coche carro tren autobus conducir conduciendo tiene hay cual aeropuerto aeropuertos cercano cerca mas propio un una donde necesito lleva",
      fly: "Un vuelo directo entre {a} y {b} dura aproximadamente {t}. Las aerolíneas te dicen si ahora hay uno.", car: "Entre {a} y {b} hay unos {n} kilómetros en línea recta; el recorrido es más largo. Una app de mapas te muestra el tiempo exacto.",
      one: "Sí. El aeropuerto {h} está a unos {n} kilómetros de {a}.", more: "Sí. Cerca de {a} hay varios aeropuertos: {h}.", far: "No conozco ninguno en {a}. El aeropuerto con vuelos regulares más cercano es {h}, a unos {n} kilómetros en línea recta." },
    fr: { f: /(temps de vol|duree du vol|duree de vol|combien (de temps|d'heures) .*(vol|avion|voler)( |$)|combien (de temps )?dure .*vol( |$))/, d: /combien (de temps|d'heures) .*(voiture|train|bus|route|conduire)( |$)/, h: /(^| )(y a-t-il|y a t il|il y a|a-t-elle|a|quel\S*|possede) .*aeroport\S*( |$)|aeroport (le plus proche|pres)/,
      st: "est-ce que temps vol vols voler duree dure durent heures d'heures avion direct voiture train bus route conduire faut faut-il pour dans met prend un une y-a-t-il elle il t-il t-elle a-t-elle quel quelle aeroport aeroports plus proche proches pres propre possede on",
      fly: "Un vol direct entre {a} et {b} dure environ {t}. Les compagnies aériennes indiquent s'il y en a un en ce moment.", car: "Entre {a} et {b}, il y a environ {n} kilomètres à vol d'oiseau ; la route est plus longue. Une application de cartes donne la durée exacte.",
      one: "Oui. L'aéroport {h} se trouve à environ {n} kilomètres ({a}).", more: "Oui, il y a plusieurs aéroports à proximité ({a}) : {h}.", far: "{a} : je n'y connais pas d'aéroport. Le plus proche avec des vols réguliers est {h}, à environ {n} kilomètres à vol d'oiseau." },
    it: { f: /(tempo di volo|durata del volo|(quanto|quante ore) .*(volo|volare|aereo)( |$))/, d: /(quanto|quante ore) .*(auto|macchina|treno|autobus|guidare)( |$)/, h: /(^| )(ha|c'e|ci sono|qual|quale|quali) .*aeroport\S*( |$)|aeroporto (piu vicino|vicino)/,
      st: "tempo volo voli volare volando durata dura durano ore ci vuole vogliono si mette aereo diretto auto macchina treno autobus guidare ha un una quale quali aeroporto aeroporti vicino vicini proprio dov'e serve servono quante",
      fly: "Un volo diretto tra {a} e {b} dura circa {t}. Le compagnie aeree ti dicono se ora ce n'è uno.", car: "Tra {a} e {b} ci sono circa {n} chilometri in linea d'aria; la strada è più lunga. Un'app di mappe ti mostra il tempo esatto.",
      one: "Sì. L'aeroporto {h} si trova a circa {n} chilometri da {a}.", more: "Sì. Vicino a {a} ci sono diversi aeroporti: {h}.", far: "Non ne conosco uno a {a}. L'aeroporto con voli di linea più vicino è {h}, a circa {n} chilometri in linea d'aria." },
    nl: { f: /(vliegtijd|vluchtduur|(hoe lang|hoeveel uur) .*(vlucht|vliegen|vlieg|vliegtuig)( |$))/, d: /(rijtijd|reistijd|(hoe lang|hoeveel uur) .*(auto|trein|bus|rijden|rij)( |$))/, h: /(^| )(heeft|is er|welke?|wat is|dichtstbijzijnde) .*(vliegveld|luchthaven)( |$)|(vliegveld|luchthaven) .*(dichtbij|buurt)( |$)/,
      st: "lang uur duurt duur vlucht vliegen vlieg vliegt vliegtijd vluchtduur vliegtuig met per directe rechtstreekse auto trein bus rijden rij rijtijd reistijd doe doet ik erover over heeft een eigen welk welke vliegveld luchthaven dichtstbijzijnde dichtbij buurt bij waar men",
      fly: "Een directe vlucht van {a} naar {b} duurt ongeveer {t}. Of er nu een is, zie je bij de luchtvaartmaatschappijen.", car: "Tussen {a} en {b} ligt ongeveer {n} kilometer hemelsbreed; de weg is langer. Een kaarten-app toont je de precieze reistijd.",
      one: "Ja. De luchthaven {h} ligt ongeveer {n} kilometer van {a}.", more: "Ja. In de buurt van {a} zijn meerdere luchthavens: {h}.", far: "In {a} zelf ken ik er geen. De dichtstbijzijnde luchthaven met lijnvluchten is {h}, ongeveer {n} kilometer hemelsbreed." },
    pl: { f: /(czas lotu|(jak dlugo|ile) .*(lot|leci\S*|lotu|samolot\S*)( |$))/, d: /(jak dlugo|ile (czasu|godzin|sie)) .*(jedzie|jechac|samochod\S*|autem|pociag\S*|autobus\S*)( |$)/, h: /(^| )(ma|jest|jakie|jaki|czy|najblizsze) .*lotnisk\S*( |$)|lotnisko .*(najblizej|blisko)( |$)/,
      st: "czas czasu lot lotu lotow dlugo trwa leci sie lecieć leciec samolotem samolot bezposredni jedzie jechac samochodem autem pociagiem autobusem godzin ma czy jakie jaki najblizsze najblizej blisko lotnisko lotniska wlasne swoje gdzie",
      fly: "{a} – {b}: lot bezpośredni trwa około {t}. Czy teraz taki jest, sprawdzisz u linii lotniczych.", car: "{a} – {b}: około {n} kilometrów w linii prostej, droga jest dłuższa. Dokładny czas pokaże ci aplikacja z mapami.",
      one: "Tak. Lotnisko {h}, około {n} kilometrów od centrum ({a}).", more: "Tak, w pobliżu jest kilka lotnisk ({a}): {h}.", far: "{a}: nie znam tam lotniska. Najbliższe z regularnymi lotami: {h}, około {n} kilometrów w linii prostej." },
    pt: { f: /(tempo de voo|duracao do voo|(quanto tempo|quantas horas|quanto) .*(voo|voar|aviao)( |$))/, d: /(quanto tempo|quantas horas|quanto) .*(carro|comboio|trem|autocarro|onibus|conduzir)( |$)/, h: /(^| )(tem|ha|qual|quais) .*aeroporto\S*( |$)|aeroporto (mais proximo|perto)/,
      st: "demora tempo voo voos voar aviao duracao dura demora leva horas quantas quanto direto carro comboio trem autocarro onibus conduzir tem ha um uma aeroporto aeroportos proximo proprio perto onde se na no para preciso",
      fly: "Um voo direto entre {a} e {b} dura cerca de {t}. As companhias aéreas indicam se existe um neste momento.", car: "Entre {a} e {b} são cerca de {n} quilómetros em linha reta; a estrada é mais longa. Uma app de mapas mostra o tempo exato.",
      one: "Sim. O aeroporto {h} fica a cerca de {n} quilómetros ({a}).", more: "Sim, há vários aeroportos por perto ({a}): {h}.", far: "{a}: não conheço lá nenhum aeroporto. O mais próximo com voos regulares é {h}, a cerca de {n} quilómetros em linha reta." },
    tr: { f: /(ucus suresi|(ucus\S*|ucak\S*) .*(ne kadar|kac saat)|(ne kadar|kac saat) .*(ucus|ucak\S*)( |$))/, d: /((araba\S*|otobus\S*|tren\S*|arac\S*) .*(ne kadar|kac saat)|(ne kadar|kac saat) .*(araba\S*|otobus\S*|tren\S*))/, h: /(havaalani|havalimani) .*(var|hangi\S*|nerede|neresi)|en yakin (havaalani|havalimani)/,
      st: "ucus ucusu suresi ucak ucakla ucakta surer suruyor sure saat saatte arabayla araba otobusle otobus trenle tren gidilir direkt bir mi mu hangisi hangi neresi nerede en yakin havaalani havalimani havaalanina kendi yol yolculuk",
      fly: "{a} – {b}: direkt uçuş yaklaşık {t} sürer. Şu anda var mı, havayollarından öğrenebilirsin.", car: "{a} – {b}: kuş uçuşu yaklaşık {n} kilometre, yol daha uzundur. Kesin süreyi bir harita uygulaması gösterir.",
      one: "Evet. Havalimanı: {h}, yaklaşık {n} kilometre uzakta ({a}).", more: "Evet, yakında birden fazla havalimanı var ({a}): {h}.", far: "{a}: orada bir havalimanı bilmiyorum. Tarifeli uçuşu olan en yakın havalimanı: {h}, kuş uçuşu yaklaşık {n} kilometre." }
  };
  var WAIT = { de: "Ich schaue nach …", en: "Let me check …", el: "Κοιτάζω …", es: "Lo miro …", fr: "Je regarde …", it: "Controllo …", nl: "Ik kijk het na …", pl: "Sprawdzam …", pt: "Estou a ver …", tr: "Bakıyorum …" };
  var WHICH = /(^| )(welche\S*|wie heisst|nachste\S*|which|what|nearest|closest|ποιο\S*|κοντινοτερο|πλησιεστερο|que|cual|quel\S*|quale?|quali|welke?|jaki\S*|najblizsze|quais|hangi\S*|en yakin)( |$)/;
  var ports = null;
  // Städtenamen, die in der Flughafenliste englisch stehen: de el es fr it nl pl pt tr
  var CITY_N = { Munich: "München|Μόναχο|Múnich|Munich|Monaco di Baviera|München|Monachium|Munique|Münih", Cologne: "Köln|Κολωνία|Colonia|Cologne|Colonia|Keulen|Kolonia|Colónia|Köln", Nuremberg: "Nürnberg|Νυρεμβέργη|Núremberg|Nuremberg|Norimberga|Neurenberg|Norymberga|Nuremberga|Nürnberg", Vienna: "Wien|Βιέννη|Viena|Vienne|Vienna|Wenen|Wiedeń|Viena|Viyana", Athens: "Athen|Αθήνα|Atenas|Athènes|Atene|Athene|Ateny|Atenas|Atina", Thessaloniki: "Thessaloniki|Θεσσαλονίκη|Salónica|Thessalonique|Salonicco|Thessaloniki|Saloniki|Salónica|Selanik",
    Rome: "Rom|Ρώμη|Roma|Rome|Roma|Rome|Rzym|Roma|Roma", Milan: "Mailand|Μιλάνο|Milán|Milan|Milano|Milaan|Mediolan|Milão|Milano", Florence: "Florenz|Φλωρεντία|Florencia|Florence|Firenze|Florence|Florencja|Florença|Floransa", Venice: "Venedig|Βενετία|Venecia|Venise|Venezia|Venetië|Wenecja|Veneza|Venedik", Naples: "Neapel|Νάπολη|Nápoles|Naples|Napoli|Napels|Neapol|Nápoles|Napoli", Turin: "Turin|Τορίνο|Turín|Turin|Torino|Turijn|Turyn|Turim|Torino", Genoa: "Genua|Γένοβα|Génova|Gênes|Genova|Genua|Genua|Génova|Cenova",
    Lisbon: "Lissabon|Λισαβόνα|Lisboa|Lisbonne|Lisbona|Lissabon|Lizbona|Lisboa|Lizbon", Seville: "Sevilla|Σεβίλλη|Sevilla|Séville|Siviglia|Sevilla|Sewilla|Sevilha|Sevilla", Geneva: "Genf|Γενεύη|Ginebra|Genève|Ginevra|Genève|Genewa|Genebra|Cenevre", Zurich: "Zürich|Ζυρίχη|Zúrich|Zurich|Zurigo|Zürich|Zurych|Zurique|Zürih", Brussels: "Brüssel|Βρυξέλλες|Bruselas|Bruxelles|Bruxelles|Brussel|Bruksela|Bruxelas|Brüksel", Copenhagen: "Kopenhagen|Κοπεγχάγη|Copenhague|Copenhague|Copenaghen|Kopenhagen|Kopenhaga|Copenhaga|Kopenhag",
    Prague: "Prag|Πράγα|Praga|Prague|Praga|Praag|Praga|Praga|Prag", Warsaw: "Warschau|Βαρσοβία|Varsovia|Varsovie|Varsavia|Warschau|Warszawa|Varsóvia|Varşova", Hannover: "Hannover|Ανόβερο|Hannover|Hanovre|Hannover|Hannover|Hanower|Hanôver|Hannover", Hamburg: "Hamburg|Αμβούργο|Hamburgo|Hambourg|Amburgo|Hamburg|Hamburg|Hamburgo|Hamburg", Belgrade: "Belgrad|Βελιγράδι|Belgrado|Belgrade|Belgrado|Belgrado|Belgrad|Belgrado|Belgrad", Bucharest: "Bukarest|Βουκουρέστι|Bucarest|Bucarest|Bucarest|Boekarest|Bukareszt|Bucareste|Bükreş" };
  function cityName(n) { n = { Firenze: "Florence", "Köln": "Cologne", "Spata-Artemida": "Athens" }[n] || n; if (LANG === "en") return CITY_N[n] ? n : ""; var i = "de el es fr it nl pl pt tr".split(" ").indexOf(LANG); return CITY_N[n] && i >= 0 ? CITY_N[n].split("|")[i] : ""; }
  function airports() { // app/flughafen.json (OurAirports, gemeinfrei): [Kürzel, Stadt, Breite, Länge, Größe 0-2, Name der großen]
    if (!ports) ports = fetch("flughafen.json?v=1").then(function (r) { if (!r.ok) throw 0; return r.json(); }).catch(function () { ports = null; throw 0; });
    return ports;
  }
  var AB = { de: ["Berlin", 52.52, 13.4], en: ["London", 51.51, -0.13], el: ["Αθήνα", 37.98, 23.73], es: ["Madrid", 40.42, -3.7], fr: ["Paris", 48.86, 2.35], it: ["Roma", 41.9, 12.5], nl: ["Amsterdam", 52.37, 4.9], pl: ["Warszawa", 52.23, 21.01], pt: ["Lisboa", 38.72, -9.14], tr: ["İstanbul", 41.01, 28.98] };
  function flightTime(n) { // rund 830 km/h und eine halbe Stunde für Start und Landung, auf Viertelstunden
    var q = Math.max(3, Math.round((n / 830 + 0.5) * 4)), h = Math.floor(q / 4), m = q % 4 * 15, out = [];
    function u(x, unit) { return new Intl.NumberFormat(LOCALE || LANG, { style: "unit", unit: unit, unitDisplay: "long" }).format(x); }
    if (h) out.push(u(h, "hour")); if (m) out.push(u(m, "minute"));
    return typeof Intl.ListFormat === "function" ? new Intl.ListFormat(LOCALE || LANG, { type: "conjunction" }).format(out) : out.join(" ");
  }
  // Flughafen zu einem Ort: große und mittlere in der Nähe; ganz kleine nur direkt am Ort (Inseln)
  function airportOf(p, wide, E, W) {
    return airports().then(function (all) {
      var l = all.map(function (a) { return { c: a[0], n: a[1], s: a[4], l: a[5] || a[1], d: km(p, { lat: a[2] / 100, lon: a[3] / 100 }), lat: a[2] / 100, lon: a[3] / 100 }; }).sort(function (a, b) { return a.d - b.d; });
      var r = wide ? 70 : 32, near = l.filter(function (a) { return a.d <= (a.s ? r : 25); }), big = near.filter(function (a) { return a.s === 2; });
      if (big.length && near[0].d > 5) near = big.filter(function (a) { return near.indexOf(a) >= 0; }); else if (near.length > 1) near = near.filter(function (a) { return a.s || a === near[0]; });
      var h = near[0] || l.filter(function (a) { return a.s; })[0];
      if (near.length > 1) return { text: window.livoKit.fill(E.more, { a: p.n, h: near.slice(0, 5).map(function (a) { return (W.isleName(a.n) || a.l) + " (" + a.c + ")"; }).join(", ") }) };
      return W.firstOf([{ t: h.n }]).then(function (f) { // Name in der Sprache der App ("München")
        var ok = f && km(f.p, h) < 60, name = W.isleName(h.n) || cityName(h.n) || (ok && !wide && km(f.p, p) < 3 ? p.n : ok && !(h.s === 2 && h.l.indexOf(h.n) < 0) ? f.p.n : h.l);
        return { text: window.livoKit.fill(near.length ? E.one : E.far, { a: p.n, h: name + " (" + h.c + ")", n: num(Math.max(1, h.d)) }) };
      });
    });
  }
  // Himmelskörper, Marathon, Meile und Flüsse kennt der Fragenkatalog
  var SKY = /(^| )(mond|sonne|mars|venus|jupiter|saturn|sterne?|weltall|iss|moon|sun|stars?|space|φεγγαρι|σεληνη|ηλιοσ?|αρησ?|luna|sol|estrella\S*|lune|soleil|etoiles?|sole|stell[ae]|maan|zon|ster\S*|ksiezyc\S*|slon\S*|gwiazd\S*|lua|estrelas?|ay|ay'a|ayin|gunes\S*|yildiz\S*|mart[ae]|marsa|marathon\S*|marat\S*|seemeilen?|meile|milla|milha|mila|mil|mile|mijl|mille|lichtjahr\S*|isik|seddi|rhein|elbe|donau)( |$)/;
  var CITY = { SG: 1, LU: 1, MC: 1, VA: 1, SM: 1, DJ: 1, KW: 1, PA: 1, GT: 1, MX: 1, HK: 1, MO: 1, GI: 1 }, lands = {};

  var HUB = { TR: "Istanbul|Istanbul|Κωνσταντινούπολη|Estambul|Istanbul|Istanbul|Istanbul|Stambuł|Istambul|İstanbul", US: "New York|New York|Νέα Υόρκη|Nueva York|New York|New York|New York|Nowy Jork|Nova Iorque|New York", AU: "Sydney|Sydney|Σίδνεϊ|Sídney|Sydney|Sydney|Sydney|Sydney|Sydney|Sidney", BR: "Rio de Janeiro|Rio de Janeiro|Ρίο ντε Τζανέιρο|Río de Janeiro|Rio de Janeiro|Rio de Janeiro|Rio de Janeiro|Rio de Janeiro|Rio de Janeiro|Rio de Janeiro", CA: "Toronto|Toronto|Τορόντο|Toronto|Toronto|Toronto|Toronto|Toronto|Toronto|Toronto", CH: "Zürich|Zurich|Ζυρίχη|Zúrich|Zurich|Zurigo|Zürich|Zurych|Zurique|Zürih", ZA: "Kapstadt|Cape Town|Κέιπ Τάουν|Ciudad del Cabo|Le Cap|Città del Capo|Kaapstad|Kapsztad|Cidade do Cabo|Cape Town", AE: "Dubai|Dubai|Ντουμπάι|Dubái|Dubaï|Dubai|Dubai|Dubaj|Dubai|Dubai", IL: "Tel Aviv|Tel Aviv|Τελ Αβίβ|Tel Aviv|Tel Aviv|Tel Aviv|Tel Aviv|Tel Awiw|Tel Aviv|Tel Aviv" };
  function countries(key) { // Ländernamen in der Sprache der App
    if (!lands[LANG]) {
      var o = lands[LANG] = {};
      try { var n = new Intl.DisplayNames([LANG], { type: "region" }), A = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"; for (var i = 0; i < 676; i++) { var c = A[Math.floor(i / 26)] + A[i % 26], x = n.of(c); if (x && x !== c && !CITY[c]) o[key(x)] = 1; } } catch (e) {}
    }
    return lands[LANG];
  }
  function km(a, b) { // Großkreis, Erdradius 6371 km
    var r = Math.PI / 180, x = Math.sin((b.lat - a.lat) * r / 2), y = Math.sin((b.lon - a.lon) * r / 2);
    return 12742 * Math.asin(Math.sqrt(x * x + Math.cos(a.lat * r) * Math.cos(b.lat * r) * y * y));
  }
  function num(n) { return new Intl.NumberFormat(LOCALE || LANG, { useGrouping: "always" }).format(n >= 100 ? Math.round(n / 10) * 10 : Math.max(1, Math.round(n))); }

  // "Wie viel Abstand muss ich beim Autofahren halten?" ist keine Frage nach zwei Orten
  var KEEP = /(^| )(sicherheitsabstand|abstand (halten|einhalten)|abstand\b.*\b(halten|einhalten|vordermann|autofahren|autobahn)|(keep|safe|following|stopping|braking) .*distance|distance .*(keep|behind|in front|safe)|(αποσταση ασφαλειασ|αποσταση .*(κρατ\S*|προπορευ\S*))|distancia (de seguridad|de frenado|debo|hay que|tengo que).*|distance de (securite|freinage).*|distance .*(garder|respecter|laisser).*|distanza di (sicurezza|frenata).*|distanza .*(tenere|mantenere|rispettare).*|(veilige|volg|rem)\s?afstand|afstand .*(houden|bewaren).*|odleglosc .*(zachowac|trzymac|utrzymac|bezpieczn\S*|poprzedz\S*).*|bezpieczn\S* odleglosc|distancia de (seguranca|travagem).*|distancia .*(manter|guardar|mantener|guardar).*|takip mesafe\S*|mesafe\S* .*(birak\S*|koru\S*|olmali).*)( |$)/;
  window.livoWeit = function (text, s) {
    var L = T[LANG], W = window.livoPlaces, G = window.livoWeatherTools;
    if (!L || !W || !G || !W.use()) return null;
    var bare = function (w) { return window.livoKit.plain(w).replace(/ı/g, "i").replace(/ς/g, "σ").replace(/ß/g, "ss"); };
    var q = bare(s).replace(/[-–]/g, " ").replace(/\s+/g, " ").trim();
    var E = F[LANG], mode = L.q.test(q) ? "km" : E.h.test(q) ? "port" : E.f.test(q) ? "fly" : E.d.test(q) ? "car" : "";
    if (!mode || SKY.test(q) || (mode === "km" && KEEP.test(q))) return null;
    if (mode === "fly" && /(^| )(kost\S*|teuer|cost\S*|much|expensive|κοστιζ\S*|κανουν|cuesta\S*|coute\S*|coutent|prix|precio\S*|prezz\S*|cust\S*|caro|preco\S*|cena|fiyat\S*|para tutar)( |$)/.test(q)) return null; // "Was kostet ein Flug nach Bali?"
    var stop = {}, to = {}, fix = null, raw = String(text).replace(/[’`´]/g, "'");
    (L.stop + (mode === "km" ? "" : " " + E.st)).split(" ").forEach(function (w) { stop[w] = 1; }); L.to.split(" ").forEach(function (w) { to[w] = 1; });
    var tok = raw.split(/[\s–,]+/).map(function (w) {
      w = w.replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu, "");
      return LANG === "tr" ? w.split("'")[0] : /^(fr|it)$/.test(LANG) ? w.replace(/^(?:d|l|dell|all|dall|nell|sull|jusqu)'/i, "") : w;
    }).filter(Boolean);
    // "der Äquator", "north pole": feste Stelle auf der Karte
    [["eq", 0], ["np", 90], ["sp", -90]].forEach(function (p) {
      var line = tok.map(bare).join(" "), m = new RegExp("(^| )(?:" + L[p[0]][0] + ")(?= |$)").exec(line);
      if (!m || fix) return;
      var at = line.slice(0, m.index).split(" ").filter(Boolean).length;
      fix = { n: L[p[0]][1], lat: p[1] };
      tok.splice(at, m[0].trim().split(" ").length, "");
    });
    // Was nach den Füllwörtern übrig bleibt, sind die Orte
    var seg = [], open = false;
    tok.forEach(function (w, i) {
      if (!w || stop[bare(w)] || /^\d/.test(w)) { open = false; return; }
      if (open) seg[seg.length - 1].b = i + 1; else seg.push({ a: i, b: i + 1, to: i && to[bare(tok[i - 1])] });
      open = true;
    });
    if (!seg.length || seg.length > 4 || seg.some(function (x) { return x.b - x.a > 5; })) return null;
    function part(a, b) { return tok.slice(a, b).join(" "); }
    var none = false, C = countries(G.ortKey);
    function find(phrase) {
      // "Wie lange fliegt man in die Türkei?": bis zur Stadt, in der die meisten Fernflüge landen, sonst bis zur Hauptstadt
      var N = mode === "fly" && !W.isIsle(phrase) && window.livoLand, h = null, o = null, c = "";
      try { h = N && N.inText && !CITY[(((N.inText(phrase) || {}).list || [])[0] || {}).iso] ? N.inText(phrase) : null; o = h && h.list && h.list.length === 1 ? h.list[0] : null; } catch (e) { o = null; }
      if (o) { c = HUB[o.iso] ? HUB[o.iso].split("|") : 0; c = c ? c[c.length > 1 ? "de en el es fr it nl pl pt tr".split(" ").indexOf(LANG) : 0] : o.cap; }
      if (o && typeof c === "string" && c && bare(c) !== bare(phrase)) return W.firstOf([{ t: c }]).then(function (f) { if (!f) none = true; return f && f.p; });
      if (C[G.ortKey(phrase)] && !W.isIsle(phrase)) { none = true; return Promise.resolve(null); }
      return W.firstOf([{ t: phrase }]).then(function (f) {
        // Endungen: "rodostan", "hamburga", "z Hamburga", "z Warszawy" - gibt es die Grundform am selben Ort, gilt ihr Name
        var forms = LANG === "tr" ? [phrase.replace(/(?:[dt][ae]n|[dt][ae]|y[ae]|n[iıuü]n|[ae])$/i, "")] :
          LANG === "pl" ? [phrase.replace(/[yi]$/, "a")].concat((" " + tok.join(" ")).toLowerCase().search(new RegExp(" (?:z|ze|do|od) " + phrase.toLowerCase().replace(/[^\p{L} ]/gu, "."))) >= 0 ? [phrase.replace(/owa$/, "ów"), phrase.replace(/a$/, "")] : []) : []; // "z Krakowa", aber "Warszawa"
        forms = forms.filter(function (x) { return x !== phrase && x.length > 2; });
        if (!forms.length || (f && LANG === "tr")) return f && f.p;
        return forms.reduce(function (p, x) { return p.then(function (r) { return r || W.firstOf([{ t: x }]).then(function (g) { return g && (!f || km(g.p, f.p) < 5) ? g.p : null; }); }); }, Promise.resolve(null)).then(function (g) { return g || (f && f.p); });
      });
    }
    function both(list) { // die erste Aufteilung, bei der beide Orte bekannt sind
      if (!list.length) return Promise.resolve(null);
      return Promise.all(list[0].map(find)).then(function (r) { return r.every(Boolean) ? r : both(list.slice(1)); });
    }
    if (mode === "port") {
      if (fix || seg.length > 2) return null;
      var isle = false, names = seg.map(function (g) { return part(g.a, g.b); });
      return { now: WAIT[LANG], later: names.reduce(function (p, n) { return p.then(function (r) { return r || find(n).then(function (f) { isle = f && W.isIsle(n); return f; }); }); }, Promise.resolve(null))
        .then(function (p) { return p ? airportOf(p, isle, E, W) : null; }).then(function (r) { // "Welcher Flughafen …": ohne "Ja"
          if (r && WHICH.test(q.replace(/est ce que?/, " "))) r.text = r.text.replace(/^(?:Ja|Yes|Ναι|Sí|Oui|Sì|Tak|Sim|Evet)[.,] ?(.)/, function (m, c) { return c.toUpperCase(); });
          return r;
        }).catch(function () { return null; }) };
    }
    var tries = [], i, x = seg[0], y = seg[1], z = seg[2], end = seg[seg.length - 1];
    if (fix) tries.push([part(x.a, end.b)]);
    else if (seg.length === 1) for (i = x.a + 1; i < x.b; i++) tries.push([part(x.a, i), part(i, x.b)]); // "Entfernung Berlin München"
    else {
      if (!z) tries.push([part(x.a, x.b), part(y.a, y.b)]);
      else tries.push([part(x.a, y.b), part(z.a, end.b)], [part(x.a, x.b), part(y.a, end.b)]); // "Rio de Janeiro"
    }
    // Flugzeit ohne Startort und ohne gemerkten Ort: ab der Hauptstadt der Sprache, der Name steht in der Antwort
    var home = W.home() || (mode === "fly" && AB[LANG] ? { n: AB[LANG][0], lat: AB[LANG][1], lon: AB[LANG][2] } : null), one = !fix && seg.length === 1 && (x.to || mode === "fly") ? part(x.a, x.b) : "";
    if (!tries.length && !one) return null;
    // "Lot do Nowego Jorku": erst der ganze Name nach "nach", sonst wird daraus "Nowe - Jork"
    var later = (one && x.to && home && one.indexOf(" ") > 0 ? find(one).then(function (p) { return p ? [home, p] : both(tries); }) : both(tries)).then(function (r) {
      if (r || !one) return r;
      return find(one).then(function (p) { if (!p) return null; if (!home) { none = true; return null; } if (mode === "fly" && AB[LANG] && Math.abs(home.lat - p.lat) + Math.abs(home.lon - p.lon) < .5) home = { n: AB[LANG][0], lat: AB[LANG][1], lon: AB[LANG][2] }; return [home, p]; });
    }).then(function (r) {
      if (!r) return none ? { text: L.two } : null;
      var a = r[0], b = fix ? { n: fix.n, lat: fix.lat, lon: a.lon } : r[1], n = km(a, b);
      if (n < 1) return null;
      if (!fix) window.livoWay = { a: a.n, b: b.n, at: Date.now() }; // "Und wie lange fliegt man dorthin?" (vor.js)
      var out = window.livoKit.fill(mode === "fly" && !fix && n > 150 ? E.fly : mode === "car" && !fix ? E.car : L.a, { a: a.n, b: b.n, n: num(n), m: num(n / 1.609344), t: flightTime(n) });
      return { text: LANG === "es" ? out.replace(/ y (?=I|Hi)/, " e ") : out };
    }).catch(function () { return null; });
    return { now: L.wait, later: later };
  };
  // Fragt der Satz nach km, Flugzeit (fly), Fahrzeit (car) oder Flughafen (port)? (vor.js)
  window.livoWeitMode = function (s) { var L = T[LANG], E = F[LANG]; return !L || KEEP.test(s) ? "" : L.q.test(s) ? "km" : E.h.test(s) ? "port" : E.f.test(s) ? "fly" : E.d.test(s) ? "car" : ""; };
  window.livoWeitTexts = function () { return T; }; // für Tests
})();
