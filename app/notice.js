// heylivo: Kündigen, Widerrufen, Zurückgeben und Stornieren mit "Frag Livo" (seit 21.12.2026) - gerechnet auf dem Gerät,
// ohne Internet und ohne KI, in allen 10 Sprachen.
//   "Bis wann muss ich meinen Handyvertrag kündigen?"        -> eigene Fristen (Versicherung, Handy, Strom, Abo, Rückgabe, Storno)
//   "Vertrag endet am 31. März, 3 Monate Kündigungsfrist?"   -> spätestens am 31. Dezember (Ende minus Frist)
//   "Wenn ich heute kündige, 3 Monate Frist?"                -> der Vertrag endet heute plus Frist
//   "Ich habe heute online bestellt, bis wann widerrufen?"   -> 14 Tage ab Erhalt der Ware (EU, Türkei)
// Gerechnete Daten bieten "Erinnerung eintragen" an (livoOffer, app.js). Bei Verträgen sagt Livo nur, was sicher ist:
// Die Kündigungsfrist von Handy, Strom und Abo ist nicht gespeichert, also "meist 1 bis 3 Monate vorher".
// livoAnswer (greeting.js) fragt livoNotice(text, s) gleich nach den Fragen zur Bedienung: { t, add } oder null.
// Nutzt livoKit (greeting.js), livoDates (datefacts.js), extract (voice.js). In index.html NACH datefacts.js laden.

(function () {
  // Muster auf dem vereinfachten Text (klein, ohne Akzente). c = kündigen, w = widerrufen/zurückgeben, b = Buchung stornieren,
  // end = Vertragsende genannt, now = "heute kündigen", got = Ware erhalten, um/uw/ud = Monat/Woche/Tag, one/nums = Zahlwörter,
  // stop = Wörter, die nichts über den Vertrag sagen. Texte: {end}/{last}/{d} mit "am" ("am 31. März"), {endD}/{lastD}/{dD} ohne,
  // {n} Frist, {on} "heute" / "am 3. Januar", {t} Titel, {r} ", in 45 Tagen".
  var N = {
    de: {
      c: /kundig|kundigung|vertrag\S* (beenden|loswerden)|rauskomm/, w: /widerruf|zuruck ?(geben|schicken|senden)|ruckgabe|^(?!.*(fuhrerschein|geld|wahrung|euro)).*umtausch|retour/, b: /stornier|storno/,
      end: /endet|(^|\s)ende(\s|$)|lauft\S* (\S+ )*ab(\s|$)|ablauf|auslauf/, now: /(heute|jetzt|sofort) (\S+ )*kundig|kundig\S* (\S+ )*(heute|jetzt|sofort)/, got: /erhalten|bekommen|geliefert|zugestellt|angekommen/,
      um: /^monat(e|en|s)?$/, uw: /^wochen?$/, ud: /^tag(e|en)?$/, one: "ein eine einen einem einer", nums: "zwei:2 drei:3 vier:4 sechs:6 zwolf:12 vierzehn:14 dreissig:30",
      stop: "kundigen kundige kundigt kundigung kundigungsfrist frist widerrufen widerruf zuruckgeben zuruckschicken ruckgabe stornieren storno muss musste kann konnte ich bis wann wie lange spatestens noch mein meine meinen meinem meiner den die das der dem vertrag vertrage heute jetzt online bestellt gekauft erhalten ware welche welcher welches was wer",
      m: ["1 Monat", "{k} Monate"], wk: ["1 Woche", "{k} Wochen"], dy: ["1 Tag", "{k} Tage"],
      calcEnd: "Endet der Vertrag {end} und beträgt die Kündigungsfrist {n}, muss die Kündigung spätestens {last} beim Anbieter sein.",
      calcNow: "Kündigst du heute und beträgt die Kündigungsfrist {n}, endet der Vertrag {end}.",
      need: "Sag mir das Vertragsende und die Kündigungsfrist, zum Beispiel: „Vertrag endet am 31. März, Kündigungsfrist 3 Monate.“",
      wd: "Bei Online-Käufen in der EU kannst du in der Regel 14 Tage ab Erhalt der Ware widerrufen.",
      wdGot: "Hast du die Ware {on} erhalten, kannst du spätestens {last} widerrufen.", wdToday: "Kommt die Ware heute an, kannst du spätestens {last} widerrufen.",
      ins: "{t}: Die Kündigung muss spätestens {d} beim Versicherer sein{r}.",
      term: "{t}: Die Mindestlaufzeit endet {d}{r}. Die Kündigung muss meist 1 bis 3 Monate vorher beim Anbieter sein – die genaue Frist steht im Vertrag.",
      ret: "{t}: Zurückgeben kannst du spätestens {d}{r}.", sto: "{t}: Kostenlos stornieren kannst du spätestens {d}{r}.",
      past: " – der Tag ist schon vorbei",
      none: "Dazu habe ich keinen Vertrag gefunden. Frag mich zum Beispiel: „Vertrag endet am 31. März, 3 Monate Kündigungsfrist – bis wann kündigen?“",
      add: "Erinnerung eintragen", tCancel: "Vertrag kündigen", tWd: "Widerruf Online-Kauf"
    },
    en: {
      c: /cancel|terminate|notice period|give notice|(months?|weeks?|days?)'? notice|notice of \S+ (months?|weeks?|days?)|get out of (my|the|a) (contract|plan|subscription)/, w: /withdraw|return (it|them|the|my|this)|send (it|them) back|returns? window/, b: /(cancel|cancellation) (\S+ )*(booking|reservation|hotel|flight|trip)|free cancellation/,
      end: /ends?(\s|$)|ending|expires?|runs? out|end date/, now: /cancel (\S+ )*(today|now)|(today|now) (\S+ )*cancel/, got: /received|arrived|delivered|got (it|them)/,
      um: /^months?$/, uw: /^weeks?$/, ud: /^days?$/, one: "a an one", nums: "two:2 three:3 four:4 six:6 twelve:12 fourteen:14 thirty:30",
      stop: "cancel cancelling canceling cancellation terminate notice period give withdraw withdrawal return returns send back when until by latest have do does must can could need the a my contract contracts plan subscription today now online ordered bought received goods it them which what whats",
      m: ["1 month", "{k} months"], wk: ["1 week", "{k} weeks"], dy: ["1 day", "{k} days"],
      calcEnd: "If the contract ends {end} with {n} notice, your cancellation must reach the provider {last} at the latest.",
      calcNow: "If you cancel today with {n} notice, the contract ends {end}.",
      need: "Tell me the end date and the notice period, for example: “Contract ends on 31 March, 3 months notice.”",
      wd: "For online purchases in the EU you can usually withdraw within 14 days of receiving the goods.",
      wdGot: "If you received them {on}, you have until {lastD}.", wdToday: "If they arrive today, you have until {lastD}.",
      ins: "{t}: your cancellation must reach the insurer {d} at the latest{r}.",
      term: "{t}: the minimum term ends {d}{r}. You usually have to cancel 1 to 3 months before – the exact notice period is in your contract.",
      ret: "{t}: you can return it until {dD}{r}.", sto: "{t}: free cancellation until {dD}{r}.",
      past: " – that day has passed",
      none: "I couldn't find a matching contract. Try asking: “Contract ends on 31 March, 3 months notice – when do I have to cancel?”",
      add: "Add reminder", tCancel: "Cancel contract", tWd: "Withdraw online purchase"
    },
    el: {
      c: /ακυρω|καταγγελ|διακοπ\S* (\S+ )*συμβολαι|λυση (\S+ )*συμβολαι|(μην|εβδομαδ|ημερ)\S* (\S+ )?προειδοποιησ|προειδοποιησ\S* (\S+ ){0,2}(μην|εβδομαδ|ημερ)/, w: /υπαναχωρ|επιστροφ|επιστρεψ|να (το |τα )?γυρισ/, b: /ακυρωσ\S* (\S+ )*(κρατησ|ξενοδοχει|πτησ)|δωρεαν ακυρωσ/,
      end: /ληγει|ληξη|τελειωνει|(^|\s)τελος(\s|$)/, now: /(σημερα|τωρα) (\S+ )*(ακυρω|καταγγ)|(ακυρω|καταγγ)\S* (\S+ )*(σημερα|τωρα)/, got: /παρελαβ|ηρθε|ηρθαν|παραδοθ/,
      um: /^μην(α|ες|ας|ων)$/, uw: /^(ε?βδομαδ(α|ες|ων))$/, ud: /^η?μερ(α|ες|ων)$/, one: "ενα ενας μια μιας", nums: "δυο:2 τρεις:3 τρια:3 τεσσερις:4 εξι:6 δωδεκα:12 δεκατεσσερις:14 τριαντα:30",
      stop: "προειδοποιηση προειδοποιησης ακυρωση ακυρωσω ακυρωνω καταγγελια καταγγειλω καταγγελιας προθεσμια προθεσμιας υπαναχωρηση επιστροφη επιστρεψω μεχρι ποτε πρεπει να μπορω το τη την του της τον μου ο η συμβολαιο συμβολαια σημερα τωρα online παρηγγειλα αγορασα παρελαβα ποια ποιες ποιο ποιος ποιους τι",
      m: ["1 μήνας", "{k} μήνες"], wk: ["1 εβδομάδα", "{k} εβδομάδες"], dy: ["1 ημέρα", "{k} ημέρες"],
      calcEnd: "Αν το συμβόλαιο λήγει {end} και η προθεσμία καταγγελίας είναι {n}, η καταγγελία πρέπει να φτάσει στον πάροχο το αργότερο {last}.",
      calcNow: "Αν κάνεις καταγγελία σήμερα και η προθεσμία είναι {n}, το συμβόλαιο λήγει {end}.",
      need: "Πες μου πότε λήγει το συμβόλαιο και την προθεσμία καταγγελίας, π.χ.: «Το συμβόλαιο λήγει στις 31 Μαρτίου, προθεσμία 3 μήνες».",
      wd: "Στις αγορές online στην ΕΕ συνήθως έχεις 14 ημέρες από την παραλαβή για να υπαναχωρήσεις.",
      wdGot: "Αν τα παρέλαβες {on}, μπορείς να υπαναχωρήσεις το αργότερο {last}.", wdToday: "Αν φτάσουν σήμερα, μπορείς να υπαναχωρήσεις το αργότερο {last}.",
      ins: "{t}: η καταγγελία πρέπει να φτάσει στην ασφαλιστική το αργότερο {d}{r}.",
      term: "{t}: η ελάχιστη διάρκεια λήγει {d}{r}. Συνήθως πρέπει να κάνεις καταγγελία 1 έως 3 μήνες νωρίτερα – η ακριβής προθεσμία είναι στο συμβόλαιο.",
      ret: "{t}: μπορείς να το επιστρέψεις το αργότερο {d}{r}.", sto: "{t}: δωρεάν ακύρωση το αργότερο {d}{r}.",
      past: " – η μέρα αυτή έχει ήδη περάσει",
      none: "Δεν βρήκα σχετικό συμβόλαιο. Ρώτα με για παράδειγμα: «Το συμβόλαιο λήγει στις 31 Μαρτίου, προθεσμία 3 μήνες – μέχρι πότε να κάνω καταγγελία;»",
      add: "Πρόσθεσε υπενθύμιση", tCancel: "Καταγγελία συμβολαίου", tWd: "Υπαναχώρηση από αγορά online"
    },
    es: {
      c: /cancelar|dar(me|se)? de baja|rescindir|preaviso|plazo (de )?(cancelacion|rescision|baja)/, w: /desistimiento|desistir|devolver|devolucion|devuelvo/, b: /cancel\S* (\S+ )*(reserva|hotel|vuelo)|cancelacion gratuita/,
      end: /vence|termina|finaliza|acaba|caduca/, now: /(hoy|ahora) (\S+ )*(cancel|baja)|(cancelo|me doy de baja) (\S+ )*(hoy|ahora)/, got: /recibi|recibido|llego|llegaron|entregad/,
      um: /^mes(es)?$/, uw: /^semanas?$/, ud: /^dias?$/, one: "un una uno", nums: "dos:2 tres:3 cuatro:4 seis:6 doce:12 catorce:14 treinta:30",
      stop: "cancelar cancelo cancelacion baja dar darme rescindir preaviso plazo desistir desistimiento devolver devolucion hasta cuando debo tengo que puedo como muy tarde el la los las mi mis del de contrato contratos hoy ahora online pedi compre recibi que cuales cual",
      m: ["1 mes", "{k} meses"], wk: ["1 semana", "{k} semanas"], dy: ["1 día", "{k} días"],
      calcEnd: "Si el contrato vence {end} y el preaviso es de {n}, la baja debe llegar a la empresa como muy tarde {last}.",
      calcNow: "Si cancelas hoy con un preaviso de {n}, el contrato termina {end}.",
      need: "Dime la fecha de fin y el preaviso, por ejemplo: «El contrato vence el 31 de marzo, preaviso de 3 meses».",
      wd: "En las compras online en la UE normalmente puedes desistir en un plazo de 14 días desde la entrega.",
      wdGot: "Si lo recibiste {on}, puedes desistir hasta {last}.", wdToday: "Si llega hoy, puedes desistir hasta {last}.",
      ins: "{t}: la baja debe llegar a la aseguradora como muy tarde {d}{r}.",
      term: "{t}: la permanencia termina {d}{r}. Normalmente hay que cancelar entre 1 y 3 meses antes – el plazo exacto está en tu contrato.",
      ret: "{t}: puedes devolverlo hasta {d}{r}.", sto: "{t}: cancelación gratuita hasta {d}{r}.",
      past: " – ese día ya ha pasado",
      none: "No he encontrado ningún contrato. Pregúntame por ejemplo: «El contrato vence el 31 de marzo, preaviso de 3 meses – ¿hasta cuándo puedo cancelar?»",
      add: "Añadir recordatorio", tCancel: "Cancelar contrato", tWd: "Desistir de compra online"
    },
    fr: {
      c: /resili|preavis|mettre fin (a|au) (mon |le )?contrat/, w: /retractation|retracter|retourner|renvoyer|(^|\s)retour(\s|$)/, b: /annul\S* (\S+ )*(reservation|hotel|vol)|annulation gratuite/,
      end: /se termine|termine|prend fin|expire|echeance|fin du contrat/, now: /(aujourd.?hui|maintenant) (\S+ )*resili|resili\S* (\S+ )*(aujourd.?hui|maintenant)/, got: /recu|livre|arrive/,
      um: /^mois$/, uw: /^semaines?$/, ud: /^jours?$/, one: "un une", nums: "deux:2 trois:3 quatre:4 six:6 douze:12 quatorze:14 trente:30",
      stop: "resilier resiliation resilie preavis delai retractation retracter retourner renvoyer retour jusqu quand dois je peux au plus tard le la les mon ma mes du de contrat contrats aujourd hui maintenant en ligne commande achete recu quels quelles quel quelle que",
      m: ["1 mois", "{k} mois"], wk: ["1 semaine", "{k} semaines"], dy: ["1 jour", "{k} jours"],
      calcEnd: "Si le contrat se termine {end} avec un préavis de {n}, votre résiliation doit parvenir au fournisseur au plus tard {last}.",
      calcNow: "Si vous résiliez aujourd'hui avec un préavis de {n}, le contrat prend fin {end}.",
      need: "Indiquez-moi la date de fin et le préavis, par exemple : « Contrat se termine le 31 mars, préavis de 3 mois. »",
      wd: "Pour les achats en ligne dans l'UE, vous disposez en général de 14 jours après la livraison pour vous rétracter.",
      wdGot: "Si vous l'avez reçu {on}, vous avez jusqu'au {lastD}.", wdToday: "S'il arrive aujourd'hui, vous avez jusqu'au {lastD}.",
      ins: "{t} : la résiliation doit parvenir à l'assureur au plus tard {d}{r}.",
      term: "{t} : la durée minimale se termine {d}{r}. Il faut généralement résilier 1 à 3 mois avant – le préavis exact figure dans votre contrat.",
      ret: "{t} : retour possible jusqu'au {dD}{r}.", sto: "{t} : annulation gratuite jusqu'au {dD}{r}.",
      past: " – ce jour est déjà passé",
      none: "Je n'ai pas trouvé de contrat correspondant. Demandez-moi par exemple : « Contrat se termine le 31 mars, préavis de 3 mois – jusqu'à quand résilier ? »",
      add: "Ajouter un rappel", tCancel: "Résilier le contrat", tWd: "Rétractation achat en ligne"
    },
    it: {
      c: /disdett|disdire|disdico|recedere dal contratto|preavviso/, w: /recesso|recedere|restitu|(^|\s)reso(\s|$)|rimandare indietro/, b: /(cancell|annull)\S* (\S+ )*(prenotazione|hotel|volo)|cancellazione gratuita/,
      end: /scade|scadenza|termina|finisce/, now: /(oggi|ora|adesso) (\S+ )*disdi|disdi\S* (\S+ )*(oggi|ora|adesso)/, got: /ricevut|arrivat|consegnat/,
      um: /^mes[ei]$/, uw: /^settiman[ae]$/, ud: /^giorn[oi]$/, one: "un uno una", nums: "due:2 tre:3 quattro:4 sei:6 dodici:12 quattordici:14 trenta:30",
      stop: "disdetta disdire disdico preavviso recesso recedere restituire reso entro quando devo posso al piu tardi il la lo i gli le mio mia miei mie del della contratto contratti oggi ora adesso online ordinato comprato ricevuto quali quale che cosa",
      m: ["1 mese", "{k} mesi"], wk: ["1 settimana", "{k} settimane"], dy: ["1 giorno", "{k} giorni"],
      calcEnd: "Se il contratto scade {end} con un preavviso di {n}, la disdetta deve arrivare al fornitore entro {last}.",
      calcNow: "Se disdici oggi con un preavviso di {n}, il contratto termina {end}.",
      need: "Dimmi la scadenza e il preavviso, per esempio: “Il contratto scade il 31 marzo, preavviso 3 mesi.”",
      wd: "Per gli acquisti online nell'UE di solito puoi recedere entro 14 giorni dalla consegna.",
      wdGot: "Se l'hai ricevuto {on}, puoi recedere entro {last}.", wdToday: "Se arriva oggi, puoi recedere entro {last}.",
      ins: "{t}: la disdetta deve arrivare all'assicurazione entro {d}{r}.",
      term: "{t}: il vincolo termina {d}{r}. Di solito bisogna disdire da 1 a 3 mesi prima – il preavviso esatto è nel contratto.",
      ret: "{t}: puoi restituirlo entro {d}{r}.", sto: "{t}: cancellazione gratuita entro {d}{r}.",
      past: " – quel giorno è già passato",
      none: "Non ho trovato un contratto adatto. Chiedimi per esempio: “Il contratto scade il 31 marzo, preavviso 3 mesi – entro quando devo disdire?”",
      add: "Aggiungi promemoria", tCancel: "Disdetta contratto", tWd: "Recesso acquisto online"
    },
    nl: {
      c: /opzeg|opzegtermijn|stopzetten|beeindig/, w: /herroep|terug ?(sturen|brengen|geven)|retour/, b: /annuleer\S* (\S+ )*(boeking|reservering|hotel|vlucht)|gratis annuleren/,
      end: /loopt af|afloop|eindigt|(^|\s)einde(\s|$)/, now: /(vandaag|nu) (\S+ )*opzeg|opzeg\S* (\S+ )*(vandaag|nu)/, got: /ontvangen|bezorgd|aangekomen|binnen/,
      um: /^maand(en)?$/, uw: /^(week|weken)$/, ud: /^dag(en)?$/, one: "een", nums: "twee:2 drie:3 vier:4 zes:6 twaalf:12 veertien:14 dertig:30",
      stop: "opzeggen opzegging opzegtermijn zeg op herroepen herroeping terugsturen retour tot wanneer moet kan ik uiterlijk mijn de het het een contract contracten abonnement vandaag nu online besteld gekocht ontvangen welke wat",
      m: ["1 maand", "{k} maanden"], wk: ["1 week", "{k} weken"], dy: ["1 dag", "{k} dagen"],
      calcEnd: "Loopt het contract af {end} met een opzegtermijn van {n}, dan moet je opzegging uiterlijk {last} bij de aanbieder zijn.",
      calcNow: "Zeg je vandaag op met een opzegtermijn van {n}, dan eindigt het contract {end}.",
      need: "Noem de einddatum en de opzegtermijn, bijvoorbeeld: “Contract loopt af op 31 maart, opzegtermijn 3 maanden.”",
      wd: "Bij online aankopen in de EU kun je meestal binnen 14 dagen na ontvangst herroepen.",
      wdGot: "Heb je het {on} ontvangen, dan kan dat tot en met {lastD}.", wdToday: "Komt het vandaag aan, dan kan dat tot en met {lastD}.",
      ins: "{t}: je opzegging moet uiterlijk {d} bij de verzekeraar zijn{r}.",
      term: "{t}: de minimale looptijd eindigt {d}{r}. Meestal moet je 1 tot 3 maanden vooraf opzeggen – de precieze termijn staat in je contract.",
      ret: "{t}: terugsturen kan tot en met {dD}{r}.", sto: "{t}: gratis annuleren tot en met {dD}{r}.",
      past: " – die dag is al voorbij",
      none: "Ik heb geen passend contract gevonden. Vraag bijvoorbeeld: “Contract loopt af op 31 maart, opzegtermijn 3 maanden – wanneer moet ik opzeggen?”",
      add: "Herinnering toevoegen", tCancel: "Contract opzeggen", tWd: "Online aankoop herroepen"
    },
    pl: {
      c: /wypowiedz|wypowiedzen|rezygn|zerwac umow|rozwiazac umow/, w: /odstapi|odstapien|zwroc|zwrot|odesla/, b: /(anulowa|odwola)\S* (\S+ )*(rezerwacj|hotel|lot)|bezplatn\S* anulowani/,
      end: /konczy|wygasa|koniec umowy|uplywa/, now: /(dzis|dzisiaj|teraz) (\S+ )*wypowi|wypowi\S* (\S+ )*(dzis|dzisiaj|teraz)/, got: /otrzymal|dostal|dotarl|doreczon|przyszl/,
      um: /^miesi(ac|ace|ecy|aca)$/, uw: /^tydzien|^tygodni(e|a)?$/, ud: /^(dzien|dni|dnia)$/, one: "jeden jedna jedno", nums: "dwa:2 dwie:2 trzy:3 cztery:4 szesc:6 dwanascie:12 czternascie:14 trzydziesci:30",
      stop: "wypowiedziec wypowiadam wypowiedzenie wypowiedzenia okres rezygnacja odstapic odstapienie zwrot zwrocic do kiedy musze moge najpozniej moja moje moj moja umowa umowe umowy dzis dzisiaj teraz online zamowilem kupilem otrzymalem jakie ktore co",
      m: ["1 miesiąc", "{k} miesiące", "{k} miesięcy"], wk: ["1 tydzień", "{k} tygodnie", "{k} tygodni"], dy: ["1 dzień", "{k} dni", "{k} dni"],
      calcEnd: "Jeśli umowa kończy się {end}, a okres wypowiedzenia wynosi {n}, wypowiedzenie musi dotrzeć do dostawcy najpóźniej {last}.",
      calcNow: "Jeśli wypowiesz umowę dziś, a okres wypowiedzenia wynosi {n}, umowa zakończy się {end}.",
      need: "Podaj datę końca umowy i okres wypowiedzenia, np.: „Umowa kończy się 31 marca, okres wypowiedzenia 3 miesiące”.",
      wd: "Przy zakupach online w UE zwykle możesz odstąpić od umowy w ciągu 14 dni od otrzymania towaru.",
      wdGot: "Jeśli towar dotarł {on}, masz czas do {lastD}.", wdToday: "Jeśli towar dotrze dziś, masz czas do {lastD}.",
      ins: "{t}: wypowiedzenie musi dotrzeć do ubezpieczyciela najpóźniej {d}{r}.",
      term: "{t}: minimalny okres umowy kończy się {d}{r}. Zwykle trzeba wypowiedzieć 1 do 3 miesięcy wcześniej – dokładny termin jest w umowie.",
      ret: "{t}: zwrot możliwy do {dD}{r}.", sto: "{t}: bezpłatna rezygnacja do {dD}{r}.",
      past: " – ten dzień już minął",
      none: "Nie ma pasującej umowy. Zapytaj na przykład: „Umowa kończy się 31 marca, okres wypowiedzenia 3 miesiące – do kiedy wypowiedzieć?”",
      add: "Dodaj przypomnienie", tCancel: "Wypowiedzenie umowy", tWd: "Odstąpienie od zakupu online"
    },
    pt: {
      c: /cancelar|rescindir|rescisao|denuncia\S* (\S+ )*contrato|pre-?aviso/, w: /livre resolucao|devolver|devolucao|desistir/, b: /cancel\S* (\S+ )*(reserva|hotel|voo)|cancelamento gratuito/,
      end: /termina|acaba|expira|vence|fim do contrato/, now: /(hoje|agora) (\S+ )*cancel|cancel\S* (\S+ )*(hoje|agora)/, got: /recebi|recebido|chegou|entregue/,
      um: /^mes(es)?$/, uw: /^semanas?$/, ud: /^dias?$/, one: "um uma", nums: "dois:2 duas:2 tres:3 quatro:4 seis:6 doze:12 catorze:14 trinta:30",
      stop: "cancelar cancelo cancelamento rescindir rescisao pre aviso preaviso prazo devolver devolucao desistir livre resolucao ate quando tenho de que devo posso o mais tardar o a os as meu minha meus do da contrato contratos hoje agora online encomendei comprei recebi quais qual que",
      m: ["1 mês", "{k} meses"], wk: ["1 semana", "{k} semanas"], dy: ["1 dia", "{k} dias"],
      calcEnd: "Se o contrato termina {end} com um pré-aviso de {n}, o cancelamento tem de chegar à empresa o mais tardar {last}.",
      calcNow: "Se cancelar hoje com um pré-aviso de {n}, o contrato termina {end}.",
      need: "Diga-me a data de fim e o pré-aviso, por exemplo: “O contrato termina a 31 de março, pré-aviso de 3 meses.”",
      wd: "Nas compras online na UE pode normalmente desistir no prazo de 14 dias após a entrega.",
      wdGot: "Se o recebeu {on}, pode desistir até {lastD}.", wdToday: "Se chegar hoje, pode desistir até {lastD}.",
      ins: "{t}: o cancelamento tem de chegar à seguradora o mais tardar {d}{r}.",
      term: "{t}: o período de fidelização termina {d}{r}. Normalmente tem de cancelar 1 a 3 meses antes – o prazo exato está no seu contrato.",
      ret: "{t}: pode devolver até {dD}{r}.", sto: "{t}: cancelamento gratuito até {dD}{r}.",
      past: " – esse dia já passou",
      none: "Não encontrei nenhum contrato adequado. Pergunte por exemplo: “O contrato termina a 31 de março, pré-aviso de 3 meses – até quando cancelar?”",
      add: "Adicionar lembrete", tCancel: "Cancelar contrato", tWd: "Desistir de compra online"
    },
    tr: {
      c: /iptal|fesih|feshet|ihbar (sure|onel)|sozlesme\S* (\S+ )*(bitir|sonlandir)/, w: /cayma|cayabil|iade|geri gonder|geri ver/, b: /(rezervasyon|otel|ucus)\S* (\S+ )*iptal|ucretsiz iptal/,
      end: /bitiyor|biter|sona er|doluyor|bitis/, now: /(bugun|simdi) (\S+ )*(iptal|feshed|fesih)|(iptal|feshed)\S* (\S+ )*(bugun|simdi)/, got: /teslim al|geldi|ulasti/,
      um: /^ay(lik)?$/, uw: /^hafta(lik)?$/, ud: /^gun(luk)?$/, one: "bir", nums: "iki:2 uc:3 dort:4 alti:6 on iki:12 on dort:14 otuz:30",
      stop: "ihbar iptal fesih feshet feshetmem feshetmeliyim fesih suresi cayma iade en gec ne zaman kadar mi mı benim bu sozlesme sozlesmem sozlesmeyi bugun simdi online siparis aldim hangi hangileri neler",
      m: ["1 ay", "{k} ay"], wk: ["1 hafta", "{k} hafta"], dy: ["1 gün", "{k} gün"],
      calcEnd: "Sözleşme {endD} tarihinde bitiyorsa ve fesih süresi {n} ise, fesih bildirimin en geç {lastD} tarihinde firmaya ulaşmalı.",
      calcNow: "Bugün feshedersen ve fesih süresi {n} ise, sözleşme {endD} tarihinde sona erer.",
      need: "Bana bitiş tarihini ve fesih süresini söyle, örneğin: “Sözleşme 31 Mart'ta bitiyor, fesih süresi 3 ay.”",
      wd: "AB'de ve Türkiye'de internetten alışverişte genellikle teslimattan itibaren 14 gün cayma hakkın var.",
      wdGot: "Ürünü {on} teslim aldıysan, en geç {lastD} tarihine kadar cayabilirsin.", wdToday: "Ürün bugün gelirse, en geç {lastD} tarihine kadar cayabilirsin.",
      ins: "{t}: fesih bildirimin en geç {dD} tarihinde sigorta şirketine ulaşmalı{r}.",
      term: "{t}: taahhüt süresi {dD} tarihinde bitiyor{r}. Genellikle 1 ila 3 ay önceden feshetmen gerekir – kesin süre sözleşmende yazar.",
      ret: "{t}: en geç {dD} tarihine kadar iade edebilirsin{r}.", sto: "{t}: {dD} tarihine kadar ücretsiz iptal{r}.",
      past: " – o gün geçti",
      none: "Uygun bir sözleşme bulamadım. Örneğin şunu sor: “Sözleşme 31 Mart'ta bitiyor, fesih süresi 3 ay – en geç ne zaman feshetmeliyim?”",
      add: "Hatırlatıcı ekle", tCancel: "Sözleşmeyi feshet", tWd: "Online alışverişten cayma"
    }
  };
  var CONTRACT = ["versicherung", "handy", "strom", "abo"];
  var K = function () { return window.livoKit; };

  function T() { return N[LANG] || N.en; }
  function ready() { return !!window.livoKit && typeof addMonths === "function" && typeof today === "function"; }

  // "3 Monate", "drei Monate", "14 Tage" -> { n, u: "m" | "w" | "d" }
  function amountIn(q) {
    var X = T(), w = q.split(/[\s']+/), nums = {};
    X.one.split(" ").forEach(function (k) { nums[k] = 1; });
    X.nums.split(" ").forEach(function (p) { var kv = p.split(":"); nums[kv[0]] = +kv[1]; });
    for (var i = 0; i < w.length; i++) {
      var u = X.um.test(w[i]) ? "m" : X.uw.test(w[i]) ? "w" : X.ud.test(w[i]) ? "d" : "";
      if (!u) continue;
      var p = w[i - 1] || "", n = /^\d{1,3}$/.test(p) ? +p : nums[p] || (K().numberOf ? K().numberOf(p) : 0);
      if (n >= 1 && n <= 400) return { n: n, u: u };
    }
    return null;
  }
  function plus(d, a, sign) {
    return a.u === "m" ? addMonths(d, sign * a.n) : addDays(d, sign * a.n * (a.u === "w" ? 7 : 1));
  }
  // "3 Monate" in der Sprache (Polnisch mit 2-4 / ab 5)
  function amountText(a) {
    var X = T(), f = a.u === "m" ? X.m : a.u === "w" ? X.wk : X.dy, k = a.n;
    if (k === 1) return f[0];
    var form = f[2] && !(k % 10 >= 2 && k % 10 <= 4 && (k % 100 < 10 || k % 100 >= 20)) ? f[2] : f[1];
    return K().fill(form, { k: k });
  }
  function on(d) { return K().fill(K().on(), { d: K().dayText(d) }); }  // "am 31. Dezember"
  function onDay(d) {  // "heute" / "am 3. Januar" (Türkisch: "3 Ocak tarihinde")
    var diff = Math.round((d - today()) / 86400000), S = K().say();
    if (diff === 0) return S.today;
    return LANG === "tr" ? K().dayText(d) + " tarihinde" : on(d);
  }
  function rel(d) {
    var diff = Math.round((d - today()) / 86400000), S = K().say();
    if (diff < 0) return T().past;
    if (diff === 0) return ", " + S.today;
    if (diff === 1) return ", " + S.tomorrow;
    return diff <= 60 ? ", " + K().fill(S.days, { n: diff }) : "";
  }
  function vars(o) {
    var v = {};
    Object.keys(o).forEach(function (k) { v[k] = on(o[k]); v[k + "D"] = K().dayText(o[k]); });
    return v;
  }
  function offer(title, d) {
    window.livoOffer = { title: title, due: toISO(d), label: T().add };
  }

  // Eigene Fristen, die zur Frage passen: Verträge (c), Rückgaben (w), Buchungen (b). Mit Stichwort ("Handyvertrag",
  // "Hausrat") nur die passenden; ohne Stichwort alle. null = Stichwort genannt, aber nichts passt.
  function ownItems(q, kinds) {
    var all = (typeof sortedItems === "function" ? sortedItems() : []).filter(function (it) {
      if (kinds.c && CONTRACT.indexOf(it.tpl) >= 0) return true;
      if (kinds.w && it.tpl === "rueckgabe") return true;
      if (kinds.b && it.tpl === "storno") return true;
      return kinds.c && T().c.test(K().plain(it.title || "")); // eigene Frist "Kündigung Fitnessstudio"
    });
    var stop = {}, X = T();
    (X.stop + " " + (K().when().stop || "")).split(" ").forEach(function (w) { stop[K().plain(w)] = 1; });
    var topic = q.split(/[^\p{L}\d]+/u).filter(function (w) { return w.length >= 3 && !stop[w] && !X.c.test(w) && !X.w.test(w) && !X.b.test(w); });
    if (!topic.length) return all;
    var hits = K().whenHits(topic.join(" ")) || [];
    var mine = all.filter(function (it) { return hits.indexOf(it) >= 0; });
    return mine.length ? mine : null;
  }
  function ownText(list) {
    var X = T();
    return list.slice(0, 3).map(function (it) {
      var d = fromISO(it.due), f = it.tpl === "versicherung" ? X.ins : it.tpl === "rueckgabe" ? X.ret : it.tpl === "storno" ? X.sto : CONTRACT.indexOf(it.tpl) >= 0 ? X.term : X.ins;
      var v = vars({ d: d });
      v.t = K().title(it); v.r = rel(d);
      return K().fill(f, v);
    }).join(" ");
  }

  window.livoAddLabel = function () { return T().add; }; // Knopf "Erinnerung eintragen", auch für katalog.js
  window.livoNotice = function (text, s) {
    if (!ready() || !N[LANG]) return null;
    var X = T(), q = s || K().simple(text);
    var kinds = { c: X.c.test(q), w: X.w.test(q), b: X.b.test(q) };
    if (!kinds.c && !kinds.w && !kinds.b) return null;
    window.livoOffer = null;
    var a = amountIn(q), t0 = today();

    // Widerrufen / Zurückgeben: 14 Tage ab Erhalt (oder die genannte Zahl an Tagen)
    if (kinds.w && !kinds.c) {
      var own = ownItems(q, { w: true });
      var ex = null;
      try { ex = typeof extract === "function" ? extract(String(text)) : null; } catch (e) { ex = null; }
      // Die Frist läuft ab Erhalt: ein Datum zählt nur mit "erhalten", sonst ab heute ("heute bestellt" -> "kommt sie heute an")
      var said = X.got.test(q), got = said && ex && ex.date && isFinite(ex.date) ? ex.date : null;
      if (own && own.length && !said) return ownText(own);
      var days = a && a.u === "d" ? a.n : 14, base = got || t0, last = addDays(base, days);
      var parts = [days === 14 ? X.wd : ""];
      var v = vars({ last: last });
      v.on = onDay(base);
      parts.push(K().fill(said ? X.wdGot : X.wdToday, v));
      offer(X.tWd, last);
      return parts.filter(Boolean).join(" ");
    }

    // Kündigen mit Zahlen: "Vertrag endet am 31. März, 3 Monate Kündigungsfrist" / "heute kündigen, 3 Monate Frist"
    var end = window.livoDates && livoDates.date ? livoDates.date(text) : null;
    if (kinds.c && a && (X.now.test(q) || (end && !X.now.test(q)))) {
      if (X.now.test(q) || !end) {
        var ends = plus(t0, a, 1), vn = vars({ end: ends });
        vn.n = amountText(a);
        return K().fill(X.calcNow, vn);
      }
      var lastDay = plus(end, a, -1), ve = vars({ end: end, last: lastDay });
      ve.n = amountText(a);
      offer(X.tCancel, lastDay);
      return K().fill(X.calcEnd, ve);
    }

    // Eigene Verträge, Rückgaben und Buchungen
    var mine = ownItems(q, kinds);
    if (mine && mine.length) return ownText(mine);
    if (kinds.c && (a || end)) return X.need; // nur das Ende oder nur die Frist genannt
    return kinds.c ? X.none : K().when().none; // Buchung oder Rückgabe ohne passende Frist: "Dazu habe ich keine Frist gefunden."
  };
})();
