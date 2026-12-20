// heylivo: Tag und Termine mit Wetter in "Frag Livo" (seit 20.12.2026) - ohne KI, in allen 10 Sprachen.
//   "Wie wird mein Tag?"                 -> Termine, Feiertag und Wetter in einer Antwort
//   "Regnet es bei meinem Friseurtermin?" -> das Wetter am Tag und zur Uhrzeit der eigenen Frist
//   "Muss ich morgen Scheiben kratzen?"   -> Frost in der Nacht und am Morgen
//   "Wann ist es diese Woche trocken?", "Wann regnet es?", "Wann schneit es?"
// livoAnswer (greeting.js) ruft livoDay(text, s) vor livoWeather: null = nicht gemeint, sonst wie dort { now, later }.
// Ort und Vorhersage kommen aus weather.js (livoPlaces). In index.html NACH weather.js laden.

(function () {
  // Muster auf dem vereinfachten Text q (klein, ohne Akzente, "ı" -> "i", "ς" -> "σ"). day = Tagesüberblick (dayNot = doch nicht),
  // cue = die Wetterfrage meint eine eigene Frist (mine = Wörter davon, die nichts über die Frist sagen), frost/scrape = Frost
  // (scrape: nur Nacht und Morgen), dry/wet = an welchen Tagen. stop = Wörter dieser Fragen, die kein Ort sind.
  var D = {
    de: {
      day: /(^|\s)mein(en|em)? tag(\s|$)|tages(uberblick|ubersicht)|(wird|sieht|ist|lauft) mein (montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)(\s|$)/,
      cue: /(^|\s)(beim|bei (der|dem|den)|zum|zur|wahrend|mein(e|en|em|er|es)?)(\s|$)|termin|geburtstag|urlaub|reise/, mine: "beim bei zum zur wahrend mein meine meinen meinem meiner meines termin am an im in der die das den dem",
      frost: /(^|\s)(frost|frostig|bodenfrost|nachtfrost|friert|gefriert|minusgrade)(\s|$)|unter null/, scrape: /kratzen|(scheiben?|auto) (\S+ ){0,2}(vereist|zugefroren|gefroren)/,
      dry: /(wann|welche[mnrs]?) (\S+ )*(trocken|trockene[nrms]?|regenfrei|regenfreie[nrs]?|(kein|keinen|ohne) regen|regnet es nicht)(\s|$)|trockene[rn]? tag|(ist|bleibt|wird) es (\S+ ){0,5}trocken(\s|$)/,
      wet: /(wann|welche[mnrs]?) (\S+ )*(regnet|regnen|regen|schneit|schneien|schnee)(\s|$)/,
      stop: "sind ist bleiben werden hort aufhoren sehr trocken trockene trockenen trockener tag tage tagen welche welchen welchem welcher kein keinen ohne regen nicht bleibt geht frost bodenfrost minusgrade null unter scheibe scheiben auto kratzen freikratzen nacht nachte frieren einfrieren vereist zugefroren gefroren friert gefriert mein meine meinen meinem meiner meines beim zum zur wahrend termin fruh nachts",
      hol: "Feiertag: {n}.", hint: "Für das Wetter sag mir einmal deinen Ort, zum Beispiel: „Mein Ort ist Köln“.",
      fYes: "Ja, es gibt Frost.", fMaybe: "Frost ist möglich, es wird nur knapp über null Grad.", fNo: "Nein, kein Frost in Sicht.",
      sYes: "Ja, plan etwas Zeit zum Scheibenkratzen ein.", sMaybe: "Vielleicht, es wird nur knapp über null Grad.", sNo: "Nein, die Scheiben bleiben voraussichtlich frei.",
      night: "bis morgen früh", morn: "{d}, morgens", low: "Tiefstwert {t}",
      dryL: "{p}, trockene Tage: {l}.", wetL: "{p}, Regen: {l}.", snowL: "{p}, Schnee: {l}.",
      allDry: "{p}: Bis zum {d} ist kein Regen in Sicht.", noDry: "{p}: Bis zum {d} ist kein Tag ganz trocken.", noSnow: "{p}: Bis zum {d} ist kein Schnee in Sicht."
    },
    en: {
      day: /(^|\s)my day(\s|$)|day overview|(is|does|will|what's|how's|how is) my (monday|tuesday|wednesday|thursday|friday|saturday|sunday)(\s|$)/, dayNot: /days? off/,
      cue: /(^|\s)(my|during|appointment|for the|at the|holiday|vacation|trip)(\s|$)|birthday/, mine: "my mine during appointment for the at in on a an",
      frost: /(^|\s)(frost|frosty|freeze|freezes|freezing)(\s|$)|below (zero|freezing)/, scrape: /(^|\s)(scrape|scraping|defrost)(\s|$)|ice on (the|my) (car|windshield|windscreen)/,
      dry: /(when|which|what) (\S+ )*(dry|no rain|without rain|not rain|rain free|rain-free)(\s|$)|(^|\s)dry days?(\s|$)|(is|be|stay|stays) (it )?(\S+ )?dry(\s|$)/, dryNot: /dry ?clean/,
      wet: /(when|which days?|what days?) (\S+ )*(rain|raining|rains|snow|snowing|snows)(\s|$)/,
      stop: "are is be will there dry no not without rain rains raining snow snows snowing which days stay stays frost frosty freeze freezes freezing below zero scrape scraping defrost night overnight ice car windshield windscreen my mine during appointment there have",
      hol: "Public holiday: {n}.", hint: "For the weather, tell me your place once, for example: “My city is London”.",
      fYes: "Yes, there will be frost.", fMaybe: "Frost is possible, it will be just above freezing.", fNo: "No, no frost in sight.",
      sYes: "Yes, allow some time to scrape the windows.", sMaybe: "Maybe, it will be just above freezing.", sNo: "No, the windows should stay clear.",
      night: "until tomorrow morning", morn: "{d}, in the morning", low: "low of {t}",
      dryL: "{p}, dry days: {l}.", wetL: "{p}, rain: {l}.", snowL: "{p}, snow: {l}.",
      allDry: "{p}: No rain in sight until {d}.", noDry: "{p}: No completely dry day until {d}.", noSnow: "{p}: No snow in sight until {d}."
    },
    el: {
      day: /(^|\s)η?μερα μου(\s|$)|(δευτερα|τριτη|τεταρτη|πεμπτη|παρασκευη|σαββατο|κυριακη) μου(\s|$)/,
      cue: /(^|\s)(μου|κατα)(\s|$)|ραντεβου|γενεθλι|διαρκεια|διακοπ|ταξιδ/, mine: "μου κατα ραντεβου διαρκεια στο στη στην στον στα για το την τη τον",
      frost: /παγετ|παγωνι|παγω(σει|νει)|(κατω απο|υπο) το μηδεν/, scrape: /(^|\s)(ξυσω|ξυνω|ξεπαγωσω)(\s|$)|παγοσ? (στο|στα) (αυτοκινητο|παρμπριζ|τζαμια)|τζαμια (\S+ )*παγω/,
      dry: /(ποτε|ποια|ποιεσ) (\S+ )*(στεγν\S*|χωρισ βροχη|δεν (θα )?(βρεχει|βρεξει))(\s|$)|στεγνη? μερα|στεγνεσ μερεσ|(μερεσ|μερα) χωρισ βροχη/,
      wet: /(ποτε|ποια|ποιεσ) (\S+ )*(βρεχει|βρεξει|βροχη|χιονι|χιονισει|χιονιζει)(\s|$)/,
      stop: "ειναι εχει εχω θα στεγνη στεγνεσ στεγνο στεγνα χωρισ βροχη δεν βρεχει βρεξει ποια ποιεσ ποτε υπαρχει παγετοσ παγετο παγωνια παγωσει παγωνει κατω απο μηδεν υπο πρεπει ξυσω ξυνω νυχτα νυχτασ βραδυ πρωι παγο παγοσ αυτοκινητο παρμπριζ τζαμια ραντεβου κατα διαρκεια καιροσ",
      hol: "Αργία: {n}.", hint: "Για τον καιρό, πες μου μια φορά το μέρος σου, για παράδειγμα: «Η πόλη μου είναι η Αθήνα».",
      fYes: "Ναι, θα έχει παγετό.", fMaybe: "Μπορεί να έχει παγετό, η θερμοκρασία θα είναι λίγο πάνω από το μηδέν.", fNo: "Όχι, δεν προβλέπεται παγετός.",
      sYes: "Ναι, υπολόγισε λίγο χρόνο για να ξεπαγώσεις τα τζάμια.", sMaybe: "Ίσως, η θερμοκρασία θα είναι λίγο πάνω από το μηδέν.", sNo: "Όχι, τα τζάμια μάλλον δεν θα παγώσουν.",
      night: "μέχρι αύριο το πρωί", morn: "{d}, το πρωί", low: "χαμηλότερη θερμοκρασία {t}",
      dryL: "{p}, μέρες χωρίς βροχή: {l}.", wetL: "{p}, βροχή: {l}.", snowL: "{p}, χιόνι: {l}.",
      allDry: "{p}: Δεν προβλέπεται βροχή μέχρι {d}.", noDry: "{p}: Καμία μέρα εντελώς χωρίς βροχή μέχρι {d}.", noSnow: "{p}: Δεν προβλέπεται χιόνι μέχρι {d}."
    },
    es: {
      day: /(^|\s)mi dia(\s|$)|(sera|va a ser|es|esta) mi (lunes|martes|miercoles|jueves|viernes|sabado|domingo)(\s|$)/, dayNot: /mi dia (libre|de)/,
      cue: /(^|\s)(mi|mis|cita|durante|vacaciones|viaje)(\s|$)|cumple/, mine: "mi mis cita durante en el la los las para de del",
      frost: /(^|\s)(heladas?|helara|hiela|helar|escarcha)(\s|$)|bajo cero/, scrape: /(^|\s)(rascar|raspar)(\s|$)|hielo en el (coche|parabrisas)/,
      dry: /(cuando|que dias?|cuales) (\S+ )*(secos?|sin lluvia|no (llueve|llovera|va a llover))(\s|$)|dias? (secos?|sin lluvia)|(estara|sera|se mantiene|hara) (\S+ )?seco(\s|$)/,
      wet: /(cuando|que dias?) (\S+ )*(llueve|llovera|llover|lluvia|nieva|nevara|nevar|nieve)(\s|$)/,
      stop: "son es esta estan hay seco secos sin lluvia no llueve llovera llover helada heladas helara hiela helar escarcha bajo cero rascar raspar noche madrugada hielo coche parabrisas mi mis cita durante cuando tiempo habra tendre que",
      hol: "Festivo: {n}.", hint: "Para el tiempo, dime una vez tu ciudad, por ejemplo: “Mi ciudad es Madrid”.",
      fYes: "Sí, habrá helada.", fMaybe: "Es posible que hiele, la temperatura estará apenas por encima de cero.", fNo: "No, no se esperan heladas.",
      sYes: "Sí, calcula un poco de tiempo para quitar el hielo de los cristales.", sMaybe: "Quizás, la temperatura estará apenas por encima de cero.", sNo: "No, los cristales no deberían helarse.",
      night: "hasta mañana por la mañana", morn: "{d}, por la mañana", low: "mínima de {t}",
      dryL: "{p}, días sin lluvia: {l}.", wetL: "{p}, lluvia: {l}.", snowL: "{p}, nieve: {l}.",
      allDry: "{p}: No se espera lluvia hasta el {d}.", noDry: "{p}: Hasta el {d} no hay ningún día completamente seco.", noSnow: "{p}: No se espera nieve hasta el {d}."
    },
    fr: {
      day: /(^|\s)ma journee(\s|$)|(sera|est|s'annonce) mon (lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)(\s|$)/,
      cue: /(^|\s)(mon|ma|mes|rendez-vous|pendant|chez|vacances|voyage)(\s|$)|anniversaire/, mine: "mon ma mes rendez-vous pendant chez le la les l' de du des a au pour lors",
      frost: /(^|\s)(gel|gelee|gelees|gele|gelera|geler|gelera-t-il|givre)(\s|$)|(sous|en dessous de) zero/, scrape: /(^|\s)(gratter|degivrer)(\s|$)|glace sur (le|mon) pare-brise/,
      dry: /(quand|quels? jours?) (\S+ )*(secs?|sans pluie|ne pleut pas|ne pleuvra pas|pas pleuvoir)(\s|$)|jours? (secs?|sans pluie)|(fera|fait|restera|sera)(-t-il|-il)? (\S+ )?sec(\s|$)/,
      wet: /(quand|quels? jours?) (\S+ )*(pleut|pleut-il|pleuvra|pleuvra-t-il|pleuvoir|pluie|neige|neige-t-il|neigera|neigera-t-il|neiger)(\s|$)/,
      stop: "sont est il fait fera sera sec secs sans pluie ne pas pleut pleuvra pleuvoir restera gel gelee gelees gele gelera gelera-t-il geler givre sous dessous zero gratter nuit degivrer glace pare-brise vitres mes mon ma rendez-vous pendant chez quand quels y aura aura-t-il du dois",
      hol: "Jour férié : {n}.", hint: "Pour la météo, dites-moi une fois votre ville, par exemple : « Ma ville est Paris ».",
      fYes: "Oui, il va geler.", fMaybe: "Il peut geler, la température sera juste au-dessus de zéro.", fNo: "Non, pas de gel prévu.",
      sYes: "Oui, prévoyez un peu de temps pour dégivrer les vitres.", sMaybe: "Peut-être, la température sera juste au-dessus de zéro.", sNo: "Non, les vitres ne devraient pas geler.",
      night: "jusqu'à demain matin", morn: "{d}, le matin", low: "température minimale {t}",
      dryL: "{p}, jours sans pluie : {l}.", wetL: "{p}, pluie : {l}.", snowL: "{p}, neige : {l}.",
      allDry: "{p} : Pas de pluie prévue jusqu'au {d}.", noDry: "{p} : Aucun jour entièrement sec jusqu'au {d}.", noSnow: "{p} : Pas de neige prévue jusqu'au {d}."
    },
    it: {
      day: /(^|\s)mia giornata(\s|$)|(sara|e|com'e) il mio (lunedi|martedi|mercoledi|giovedi|venerdi|sabato)(\s|$)|la mia domenica(\s|$)/,
      cue: /(^|\s)(mio|mia|miei|mie|appuntamento|durante|dal|dalla|alla|viaggio)(\s|$)|compleann|vacanz/, mine: "mio mia miei mie appuntamento durante dal dalla al alla il la per di del della",
      frost: /(^|[\s'])(gelo|gelata|gelate|gelera|gela|ghiaccera|brina)(\s|$)|sotto (lo )?zero/, scrape: /(^|\s)(raschiare|grattare|sbrinare)(\s|$)|ghiaccio sul (parabrezza|vetro)/,
      dry: /(quando|che giorn[oi]|qual[ei] giorn[oi]|in che giorn[oi]|in quali giorni) (\S+ )*(asciutt[oi]|senza pioggia|non (piove|piovera))(\s|$)|giorn[oi] (asciutt[oi]|senza pioggia)|(sara|resta|restera) (\S+ )?asciutto(\s|$)/,
      wet: /(quando|che giorn[oi]|qual[ei] giorn[oi]|in quali giorni) (\S+ )*(piove|piovera|pioggia|nevica|nevichera|neve)(\s|$)/,
      stop: "sono e asciutto asciutti senza pioggia non piove piovera gelo gelata gelate gelera gela ghiaccera brina sotto zero lo raschiare grattare notte stanotte sbrinare ghiaccio parabrezza vetro vetri mio mia miei mie appuntamento durante dal dalla quando quali sara resta restera ci saranno tempo",
      hol: "Festività: {n}.", hint: "Per il meteo dimmi una volta la tua città, per esempio: “La mia città è Roma”.",
      fYes: "Sì, ci sarà una gelata.", fMaybe: "È possibile una gelata, la temperatura sarà appena sopra lo zero.", fNo: "No, non sono previste gelate.",
      sYes: "Sì, calcola un po' di tempo per togliere il ghiaccio dai vetri.", sMaybe: "Forse, la temperatura sarà appena sopra lo zero.", sNo: "No, i vetri non dovrebbero gelare.",
      night: "fino a domani mattina", morn: "{d}, di mattina", low: "minima di {t}",
      dryL: "{p}, giorni senza pioggia: {l}.", wetL: "{p}, pioggia: {l}.", snowL: "{p}, neve: {l}.",
      allDry: "{p}: Nessuna pioggia prevista fino al {d}.", noDry: "{p}: Nessun giorno del tutto asciutto fino al {d}.", noSnow: "{p}: Nessuna neve prevista fino al {d}."
    },
    nl: {
      day: /(^|\s)mijn dag(\s|$)|(wordt|is|ziet) mijn (maandag|dinsdag|woensdag|donderdag|vrijdag|zaterdag|zondag)(\s|$)/,
      cue: /(^|\s)(mijn|afspraak|tijdens|reis)(\s|$)|verjaar|vakantie/, mine: "mijn afspraak tijdens bij op in de het een voor met",
      frost: /(^|\s)(vorst|nachtvorst|vriest|vriezen|bevriest)(\s|$)|onder nul/, scrape: /krabben|(ruiten|auto) (\S+ ){0,2}(bevroren|bevriezen)/,
      dry: /(wanneer|welke dag(en)?) (\S+ )*(droog|droge|geen regen|zonder regen|niet regent|regent het niet|niet)(\s|$)|droge dag(en)?|(blijft|is|wordt) het (\S+ ){0,5}droog(\s|$)/, dryNeed: /droo?g|regen/,
      wet: /(wanneer|welke dag(en)?) (\S+ )*(regent|regenen|regen|sneeuwt|sneeuwen|sneeuw)(\s|$)/,
      stop: "zijn is wordt droog droge zonder geen niet regen regent blijft welke vorst nachtvorst vriest vriezen bevriest onder nul krabben nacht vannacht ruiten auto bevroren mijn afspraak tijdens wanneer moet",
      hol: "Feestdag: {n}.", hint: "Zeg me voor het weer één keer je woonplaats, bijvoorbeeld: “Mijn stad is Utrecht”.",
      fYes: "Ja, het gaat vriezen.", fMaybe: "Vorst is mogelijk, het wordt maar net boven nul.", fNo: "Nee, er wordt geen vorst verwacht.",
      sYes: "Ja, reken op wat tijd om de ruiten te krabben.", sMaybe: "Misschien, het wordt maar net boven nul.", sNo: "Nee, de ruiten blijven waarschijnlijk vrij.",
      night: "tot morgenochtend", morn: "{d}, 's ochtends", low: "minimum {t}",
      dryL: "{p}, droge dagen: {l}.", wetL: "{p}, regen: {l}.", snowL: "{p}, sneeuw: {l}.",
      allDry: "{p}: Tot en met {d} wordt er geen regen verwacht.", noDry: "{p}: Tot en met {d} is geen dag helemaal droog.", noSnow: "{p}: Tot en met {d} wordt er geen sneeuw verwacht."
    },
    pl: {
      day: /(^|\s)(moj dzien|mojego dnia|moim dniu)(\s|$)|(bedzie|wyglada|wygladal) (moj|moja) (poniedzialek|wtorek|sroda|czwartek|piatek|sobota|niedziela)(\s|$)/,
      cue: /(^|\s)(moj\S*|moim|podczas|wizyt\S*|u)(\s|$)|urodzin|urlop|podroz|wyjazd/, mine: "moj moja moje mojej mojego moich moim podczas wizyty wizycie wizyta u w na do",
      frost: /mroz|(^|\s)(zamarznie|zamarza)(\s|$)|ponizej zera/, scrape: /skroba|(szyby|szyba|auto) (\S+ ){0,2}zamarz/,
      dry: /(kiedy|ktore dni|ktory dzien|w jakie dni|ktorego dnia) (\S+ )*(sucho|suche|suchy|bez deszczu|nie bedzie (padac|deszczu|padalo)|nie pada)(\s|$)|(suchy dzien|suche dni)|dni bez deszczu|(bedzie|jest) (\S+ ){0,3}sucho(\s|$)/,
      wet: /(kiedy|w jakie dni|ktore dni|ktorego dnia) (\S+ )*(pada|padac|padalo|popada|deszcz|snieg)(\s|$)/,
      stop: "sa jest bedzie sucho suche suchy bez deszczu nie pada padac padalo kiedy ktore ktorego dnia jakie mroz mrozu przymrozek przymrozki zamarznie zamarza ponizej zera skrobac nocy noc noca beda bede szyby szyba auto moj moja moje mojej mojego moich moim podczas wizyty wizycie wizyta u deszcz snieg",
      hol: "Święto: {n}.", hint: "Aby podać pogodę, powiedz mi raz swoje miasto, na przykład: „Moje miasto to Kraków”.",
      fYes: "Tak, będzie mróz.", fMaybe: "Możliwy przymrozek, temperatura będzie tuż powyżej zera.", fNo: "Nie, nie zapowiada się mróz.",
      sYes: "Tak, zarezerwuj trochę czasu na skrobanie szyb.", sMaybe: "Może tak, temperatura będzie tuż powyżej zera.", sNo: "Nie, szyby raczej nie zamarzną.",
      night: "do jutra rana", morn: "{d}, rano", low: "najniżej {t}",
      dryL: "{p}, dni bez deszczu: {l}.", wetL: "{p}, deszcz: {l}.", snowL: "{p}, śnieg: {l}.",
      allDry: "{p}: Do {d} nie zapowiada się deszcz.", noDry: "{p}: Do {d} żaden dzień nie będzie całkiem suchy.", noSnow: "{p}: Do {d} nie zapowiada się śnieg."
    },
    pt: {
      day: /(^|\s)meu dia(\s|$)|(sera|vai ser|e|esta) (o meu|a minha) (segunda|terca|quarta|quinta|sexta|sabado|domingo)/, dayNot: /meu dia (livre|de)/,
      cue: /(^|\s)(meu|minha|meus|minhas|consulta|compromisso|durante|ferias|viagem)(\s|$)|aniversario/, mine: "meu minha meus minhas consulta compromisso durante no na nos nas do da de o a para",
      frost: /(^|\s)(geada|geadas|gelar)(\s|$)|abaixo de zero|temperaturas negativas/, scrape: /(^|\s)raspar(\s|$)|gelo no (carro|para-brisas|vidro)/,
      dry: /(quando|que dias?|quais) (\S+ )*(secos?|sem chuva|nao (chove|chovera|vai chover))(\s|$)|dias? (secos?|sem chuva)|(estara|vai estar|fica|vai ficar) (\S+ )?seco(\s|$)/,
      wet: /(quando|que dias?) (\S+ )*(chove|chovera|chover|chuva|neva|nevar|neve)(\s|$)/,
      stop: "sao e estao seco secos sem chuva nao chove chovera chover geada geadas gelar abaixo zero temperaturas negativas raspar noite madrugada gelo carro para-brisas vidro vidros meu minha meus minhas consulta compromisso durante quando havera ha tenho",
      hol: "Feriado: {n}.", hint: "Para o tempo, diga-me uma vez a sua cidade, por exemplo: “A minha cidade é Lisboa”.",
      fYes: "Sim, vai haver geada.", fMaybe: "É possível haver geada, a temperatura ficará pouco acima de zero.", fNo: "Não, não está prevista geada.",
      sYes: "Sim, conte com algum tempo para tirar o gelo dos vidros.", sMaybe: "Talvez, a temperatura ficará pouco acima de zero.", sNo: "Não, os vidros não devem gelar.",
      night: "até amanhã de manhã", morn: "{d}, de manhã", low: "mínima de {t}",
      dryL: "{p}, dias sem chuva: {l}.", wetL: "{p}, chuva: {l}.", snowL: "{p}, neve: {l}.",
      allDry: "{p}: Não está prevista chuva até {d}.", noDry: "{p}: Nenhum dia totalmente seco até {d}.", noSnow: "{p}: Não está prevista neve até {d}."
    },
    tr: {
      day: /(^|\s)gunum(\s|$)|(pazartesim|salim|carsambam|persembem|cumam|cumartesim|pazarim) nasil/, dayNot: /dogum gunum/,
      cue: /randevu|sirasinda|dogum gunu|tatil|seyahat|(^|\s)benim(\s|$)/, mine: "randevu randevum randevumda randevusu randevusunda randevusuna sirasinda benim",
      frost: /(^|\s)(don|donacak|ayaz|kiragi|buzlanma)(\s|$)|sifirin alt/, scrape: /buz (kaz|cozm|temizl)\S*|cam(lar|lari|i|lardaki)? (\S+ )?(buz|don|kazi)\S*/,
      dry: /(ne zaman|hangi gun\S*) (\S+ )*(kuru|yagmursuz|yagmayacak|yagmaz)(\s|$)|yagmursuz gun/,
      wet: /(ne zaman|hangi gun\S*) (\S+ )*(yagmur|yagacak|kar|yagiyor)(\s|$)|(yagmur|kar) (\S+ )*(ne zaman|hangi gun)/,
      stop: "kuru yagmursuz yagmayacak yagmaz hangi gunler gunleri don donacak ayaz kiragi buzlanma buz gece cam kazimam kazimak gerekecek gerekir camlar camlari sifirin altina altinda randevu randevum randevumda sirasinda benim olur",
      hol: "Resmî tatil: {n}.", hint: "Hava durumu için bana bir kez yerini söyle, örneğin: “Şehrim Ankara”.",
      fYes: "Evet, don bekleniyor.", fMaybe: "Don olabilir, sıcaklık sıfırın hemen üstünde olacak.", fNo: "Hayır, don beklenmiyor.",
      sYes: "Evet, camlardaki buzu temizlemek için biraz zaman ayır.", sMaybe: "Belki, sıcaklık sıfırın hemen üstünde olacak.", sNo: "Hayır, camların buzlanması beklenmiyor.",
      night: "yarın sabaha kadar", morn: "{d}, sabah", low: "en düşük {t}",
      dryL: "{p}, yağışsız günler: {l}.", wetL: "{p}, yağmur: {l}.", snowL: "{p}, kar: {l}.",
      allDry: "{p}: {d} tarihine kadar yağmur beklenmiyor.", noDry: "{p}: {d} tarihine kadar tamamen kuru bir gün yok.", noSnow: "{p}: {d} tarihine kadar kar beklenmiyor."
    }
  };

  var W, K, X, L; // livoPlaces, livoKit, Wetter-Texte der Sprache (weather.js), Texte hier

  function fill(s, v) { return K.fill(s, v); }
  function cap(s) { return K.cap(s); }
  function daysTo(d) { return Math.round((d - today()) / 864e5); }
  function wrap(p) { // Quelle nennen, Fehler freundlich melden
    var src = X.src + ": MET Norway";
    return { now: X.wait, later: p.catch(W.fail).then(function (r) { if (r && r.src) r.src = src; return r; }) };
  }
  // "bewölkt, 4 bis 7 Grad, ab 14 Uhr Regen"
  function dayParts(x) { return [X.sky[x.sky], W.temps(x.lo, x.hi), W.wetText(x), W.windText(x.wind)].filter(Boolean).join(", "); }

  // ---------- "Wie wird mein Tag?" ----------
  function dayOverview(text, s) {
    if (/(^|\s)(gestern|yesterday|χθε[σς]|χτε[σς]|ayer|hier|ieri|gisteren|wczoraj|ontem|dun)(\s|$)/.test(s)) return null; // "Wie war mein Tag gestern?"
    var A = K.ask(), d = livoDates.date(text) || (A.tomorrow.test(s) && !/por la manana|de manha/.test(s) ? addDays(today(), 1) : today()), n = daysTo(d);
    if (n < 0) return null;
    var lines = [K.dayReply(d)], hol = typeof holidayMap === "function" ? holidayMap(d.getFullYear(), d.getFullYear())[toISO(d)] : "", p = W.home();
    if (hol) lines.push(fill(L.hol, { n: hol }));
    var isle = W.phrasesIn(text).filter(function (x) { return x.prep && W.isIsle(x.t); }).slice(0, 1); // "Wie wird mein Tag auf Kreta?"
    if (!p && !isle.length) return { now: lines.join(" "), later: Promise.resolve({ text: lines.concat(n < 9 ? L.hint : []).join(" ") }) };
    return wrap(W.firstOf(isle).then(function (f) { p = f ? f.p : p; return W.load(p); }).then(function (series) {
      var x = W.dayOf(series, p.tz, n);
      if (!x) return { text: lines.join(" ") };
      lines.push(cap(p.n + K.colon() + " " + dayParts(x) + "."));
      if (x.wet && x.kind !== "snowN") lines.push(X.tip);
      return { text: lines.join(" "), src: 1 };
    }).catch(function () { return { text: lines.join(" ") }; })); // ohne Wetter sind die Termine trotzdem da
  }

  // ---------- Wetter zur eigenen Frist ----------
  function words(str) { var o = {}; str.split(" ").forEach(function (w) { if (w) o[w] = 1; }); return o; }
  function ownItem(q, s, anyway) {
    if (!anyway && !L.cue.test(q)) return null;
    var no = words(X.stop + " " + L.mine), hits;
    if (K.birthdayAsked(s)) hits = K.whenHits(s);
    else {
      var rest = q.split(" ").filter(function (w) { return w && !no[w] && !X.q.test(w) && !X.umb.test(w) && !X.rain.test(w) && !X.snow.test(w); });
      hits = rest.length ? K.whenHits(rest.join(" ")) : null;
    }
    // die nächste, die noch kommt (Zeitraum wie Urlaub: auch wenn er gerade läuft)
    return (hits || []).filter(function (it) { return status(it).days >= 0; }).sort(function (a, b) { return a.due < b.due ? -1 : 1; })[0] || null;
  }
  function itemWeather(it, text, q) {
    var d = fromISO(it.due), n = Math.max(0, daysTo(d)), title = K.title(it), at = it.time ? " " + K.atText(it.time) : "";
    var head = title + ", " + (n === 0 && it.time ? K.say().today : W.label(n)) + at + K.colon() + " ";
    if (n > 10) return { now: X.wait, later: Promise.resolve({ text: far() }) };
    function far() { return cap(title + K.colon() + " " + fill(K.on(), { d: K.dayText(d) }) + at + ". " + X.far); }
    // "beim Friseur" ist kein Ort
    function skip(w) { var h = K.whenHits(livoKit.simple(w)); return !!(h && h.length); }
    return wrap(W.at(text, L.stop, function (p) {
      return W.load(p).then(function (series) {
        var x = null, parts = "", wet, snow;
        if (it.time) { // Stunde des Termins, für Regen auch die Stunde davor und danach (Weg)
          var loc = W.localOf(p.tz), h0 = +it.time.slice(0, 2), h1 = it.timeEnd ? Math.max(h0, +it.timeEnd.slice(0, 2)) : h0 + 1;
          var near = series.filter(function (e) { var l = e[3] && loc(e[0] * 1000); return l && l.d === toISO(addDays(today(), n)) && l.h >= h0 - 1 && l.h <= h1 + 1; });
          var main = near.filter(function (e) { return loc(e[0] * 1000).h === h0; })[0];
          if (main) {
            var wets = near.filter(function (e) { return e[4] >= 0.1 || /thunder/.test(e[3]); }), sky = W.skyOf(main[3]), deg = Math.round(main[1]);
            if (/_night/.test(main[3]) && (sky === 0 || sky === 2)) sky = 1;
            var kind = wets.length ? W.most(wets.map(function (e) { return W.kindOf(e[3]); })) : "";
            parts = [X.sky[sky], W.temps(deg, deg), kind ? X[kind] : X.dry, W.windText(main[2])].filter(Boolean).join(", ");
            wet = !!kind && kind !== "snowN"; snow = kind === "snowN" || kind === "sleetN";
          }
        }
        if (!parts) {
          x = W.dayOf(series, p.tz, n);
          if (!x) return { text: far() };
          parts = dayParts(x); wet = x.wet && x.kind !== "snowN"; snow = x.wet && (x.kind === "snowN" || x.kind === "sleetN");
        }
        var pre = X.umb.test(q) ? (wet || snow ? X.umbYes : X.umbNo) : X.snow.test(q) ? (snow ? X.snowYes : X.snowNo) : X.rain.test(q) ? (wet ? X.rainYes : X.rainNo) : "";
        return { text: (pre ? pre + " " : "") + cap(head + p.n + ", " + parts + ".") + (!pre && wet ? " " + X.tip : ""), src: 1 };
      });
    }, skip));
  }

  // "Wie wird das Wetter in der Besprechung?", "Regnet es bei meinem Arzttermin?": zuerst als Ort verstehen; gibt es den nicht,
  // ist die eigene Frist gemeint - oder es ist keine dazu eingetragen
  var APPT = /termin(\s|$)|appointment|ραντεβου|(^|\s)cita(\s|$)|rendez-vous|appuntament|afspraak|wizy[tc]|consulta|compromisso|randevu/;
  function placeOrItem(text, s, q) {
    var it = ownItem(q, s, true), w = it || APPT.test(q) ? livoWeather(text, s) : null, unknown = X.unknown;
    return w && { now: w.now, later: w.later.then(function (r) {
      return !r || r.text !== unknown ? r : it ? itemWeather(it, text, q).later : { text: K.when().none };
    }) };
  }

  // ---------- Frost ----------
  function frost(text, s, scrape) {
    var d = livoDates.date(text), n = d ? daysTo(d) : 0;
    if (n < 0) return null;
    return wrap(W.at(text, L.stop, function (p) {
      return W.load(p).then(function (series) {
        var loc = W.localOf(p.tz), now = Date.now(), t0 = fromISO(loc(now).d), want = toISO(addDays(t0, n)), next = toISO(addDays(t0, 1));
        // ohne Tag oder "heute": von jetzt bis morgen 9 Uhr; "morgen Scheiben kratzen": die Nacht und der Morgen des Tages
        var part = series.filter(function (e) {
          var l = loc(e[0] * 1000);
          if (n === 0) return e[0] * 1000 > now - 36e5 && (l.d === want || (l.d === next && l.h <= 9));
          return l.d === want && (!scrape || l.h <= 9);
        });
        var t = [];
        part.forEach(function (e) { t.push(e[1]); if (!e[3] && typeof e[8] === "number") t.push(e[8]); });
        if (!t.length || (n > 0 && part.length < 2)) return { text: X.far };
        var low = Math.round(Math.min.apply(null, t)), k = low <= 0 ? "Yes" : low <= 2 ? "Maybe" : "No";
        var when = n === 0 ? L.night : scrape ? fill(L.morn, { d: W.label(n) }) : W.label(n);
        return { text: L[(scrape ? "s" : "f") + k] + " " + cap(p.n + ", " + when + K.colon() + " " + fill(L.low, { t: W.temps(low, low) }) + "."), src: 1 };
      });
    }));
  }

  // ---------- An welchen Tagen ist es trocken, regnet oder schneit es? ----------
  function weekdayOnly(d) { return new Intl.DateTimeFormat(LOCALE || LANG, { weekday: "long" }).format(d); }
  function whichDays(text, s, q, want) {
    var Q = K.qx(), A = K.ask(), t0 = today(), wd = (t0.getDay() + 6) % 7, from = 0, to = 9, one = null;
    if (Q.weekend.test(s)) { var we = W.daysAsked(text, s); from = we[0]; to = we[we.length - 1]; }
    else if (Q.weekAfter.test(s)) { from = 14 - wd; to = from + 6; }
    else if (Q.nextWeek.test(s)) { from = 7 - wd; to = from + 6; }
    else if (A.week.test(s)) to = wd === 6 ? 7 : 6 - wd; // am Sonntag ist mit "diese Woche" die kommende gemeint
    else { var d = livoDates.date(text); if (d) { one = daysTo(d); if (one < 0) return null; } }
    return wrap(W.at(text, L.stop, function (p) {
      return W.load(p).then(function (series) {
        if (one !== null) { var x1 = W.dayOf(series, p.tz, one); return x1 ? { text: W.daySentence(p, W.label(one), x1), src: 1 } : { text: X.far }; }
        var got = [];
        for (var n = from; n <= to; n++) { var x = W.dayOf(series, p.tz, n); if (x) got.push({ n: n, x: x }); }
        if (!got.length) return { text: X.far };
        var last = K.dayText(addDays(t0, got[got.length - 1].n));
        var hit = got.filter(function (g) {
          if (want === "dry") return !g.x.wet;
          return g.x.wet && (want === "snow" ? g.x.kind === "snowN" || g.x.kind === "sleetN" : g.x.kind !== "snowN");
        });
        var say = { p: p.n, d: last };
        if (want === "dry" && hit.length === got.length) return { text: fill(L.allDry, say), src: 1 };
        if (!hit.length) return { text: fill(want === "dry" ? L.noDry : want === "snow" ? L.noSnow : L.allDry, say), src: 1 };
        say.l = K.listText(hit.map(function (g) {
          return g.n < 2 ? W.label(g.n) : g.n < 7 ? weekdayOnly(addDays(t0, g.n)) : K.dayText(addDays(t0, g.n), true);
        }));
        return { text: fill(want === "dry" ? L.dryL : want === "snow" ? L.snowL : L.wetL, say), src: 1 };
      });
    }));
  }

  // ---------- Einstieg ----------
  window.livoDay = function (text, s) {
    W = window.livoPlaces; K = window.livoKit; L = D[LANG]; X = W && W.use();
    if (!W || !K || !L || !X || typeof livoDates === "undefined") return null;
    var q = s.replace(/ı/g, "i").replace(/ς/g, "σ"), r = null;
    if (L.day.test(q) && !(L.dayNot && L.dayNot.test(q)) && !K.birthdayAsked(s)) r = dayOverview(text, s);
    else {
      // "Wann muss ich den Frostschutz prüfen?" - die eigene Frist, nicht das Wetter
      var own = K.when().q.test(s) && K.whenHits(LANG === "tr" ? s.replace(/(^|\s)kar(?=\s|$)/, " ") : s), mine = own && own.length; // türkisch "kar" (Schnee) ist kein "Kimlik kartı"
      if (mine) return null;
      var weather = W.isWeather(q), it = weather ? ownItem(q, s) : null;
      if (it) r = itemWeather(it, text, q);
      else if (L.scrape.test(q)) r = frost(text, s, true);
      else if (L.dry.test(q) && !(L.dryNot && L.dryNot.test(q)) && !(L.dryNeed && !L.dryNeed.test(q))) r = whichDays(text, s, q, "dry");
      else if (L.wet.test(q) && !/hort |aufhor|(^|\s)stop|σταματ|(^|\s)(deja|parar|parara|arrete|cesse|houdt|przestan\S*|dinecek|duracak)(\s|$)|smett/.test(q)) r = whichDays(text, s, q, X.snow.test(q) ? "snow" : "wet");
      else if (L.frost.test(q)) r = frost(text, s, false);
      else if (weather) r = placeOrItem(text, s, q);
    }
    if (r) W.clear(); // eine frühere Rückfrage nach dem Ort verfällt
    return r;
  };
})();
