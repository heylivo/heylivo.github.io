// heylivo: Tipps und Nachfragen zu einer eigenen Frist in "Frag Livo" (seit 26.12.2026). Rechnet nur auf dem Gerät.
//   "Wann läuft mein Ausweis ab?" -> Datum + kurzer Tipp, wenn es bald so weit ist (tip; Texte aus templates.js "hint" oder unten "T")
//   Reise eingetragen und ein Ausweis läuft vorher ab -> Warnung
//   Danach "Um wie viel Uhr?", "Wie lange ist das noch?", "Welcher Tag ist das?", "Was brauche ich dafür?", "Wo ist das?" (ask)
// greeting.js: whenAnswer ruft tip auf, livoAnswer merkt sich die Frist (window.livoItem = { it, at }), answerBest fragt zuerst ask.
(function () {
  // Vorlage -> [Textschlüssel oder "hint" (Text der Vorlage), so viele Tage vorher höchstens]
  var TIP = {
    personalausweis: ["hint", 180], kinderpass: ["hint", 180], aufenthaltstitel: ["hint", 180], reisepass: ["hint", 270], einreise: ["hint", 365],
    kfzversicherung: ["hint", 90], behoerde: ["hint", 60], karte: ["hint", 60], kredit: ["hint", 365], checkin: ["hint", 30], umzug: ["hint", 60],
    reiseimpfung: ["hint", 365], reiseversicherung: ["hint", 120], elterngeld: ["hint", 120],
    tuev: ["mot", 60], inspektion: ["shop", 60], reifen: ["shop", 45], arzttermin: ["doc", 45], kinderarzt: ["doc", 45], zahnarzt: ["call", 45], checkup: ["call", 45],
    tetanus: ["call", 45], geburtstag: ["gift", 21], hochzeitstag: ["gift", 21], handy: ["cmp", 120], strom: ["cmp", 120], abo: ["cmp", 120], versicherung: ["cmp", 120],
    steuer: ["tax", 150], garantie: ["bill", 60], rueckgabe: ["bill", 30], reise: ["trip", 120], urlaubstage: ["", 0]
  };
  var T = {
    de: { mot: "Mach den Termin früh aus und nimm den Fahrzeugschein mit.", shop: "Mach den Termin früh aus, Werkstätten sind oft ausgebucht.", doc: "Nimm deine Versichertenkarte mit und schreib dir Fragen vorher auf.",
      call: "Ruf am besten bald an, freie Termine gibt es oft erst in ein paar Wochen.", gift: "Denk rechtzeitig an eine Karte oder ein Geschenk.", cmp: "Ein guter Zeitpunkt, um Preise zu vergleichen.",
      tax: "Sammle am besten schon jetzt Belege und Bescheinigungen.", bill: "Leg den Kassenbon oder die Rechnung bereit.", trip: "Schau rechtzeitig, ob dein Ausweis noch gültig ist.",
      bad: "Achtung, vorher läuft ab: {t}, {on}.", ok: "{t}: dann noch gültig.", noTime: "Eine Uhrzeit ist dazu nicht eingetragen.", noPlace: "Einen Ort hast du dazu nicht eingetragen.", note: "Deine Notiz dazu: {n}",
      time: /^(und |ja |ok )*(um |ab )?(wie viel uhr|wieviel uhr|welche uhrzeit|wann genau|zu welcher uhrzeit|welcher uhrzeit)( ist (das|es|er|der termin)| war das| genau| nochmal| muss ich (da|dort) sein| beginnt (das|er)| geht (das|es) los)*$/,
      left: /^(und |ja |ok )*(wie (lange|viele tage|viel zeit) (ist|sind|habe ich|bleibt|bleiben|dauert)( es| das| mir)?( noch)?( bis dahin| bis dann| dafur| zeit| hin| ubrig)*|in wie ?viele?n? tagen( ist (das|es))?|wie viele tage noch)$|^(und |ja )?wie lange (noch|noch bis dahin|ist es noch bis dahin|dauert es noch)$/, next: /^(und |ja |ok )*(danach|der danach|was (kommt|ist) (dann|danach)|dann|der nachste|was noch|und danach was|was kommt als nachstes)$/,
      day: /^(und |ja |ok )*((an |auf )?(welche[mnr]?|was fur ein(em|en)?) (wochen)?tag( ist (das|es|er)| fallt (das|es|er)| war das)*|wann war das (noch ?mal|nochmal)|wann ist das( noch ?mal| nochmal)?)$/,
      need: /^(und |ja |ok )*(was|wie) (muss|soll|sollte|brauche?|benotige|kann|nehme|mache|bereite)( ich)?( mich)?( da| dafur| dazu| dort| dann| dabei| dagegen| jetzt| noch| alles| darauf)*( mitnehmen| mit| tun| machen| beachten| mitbringen| vor| vorbereiten| dafur| dazu)*$/,
      where: /^(und |ja |ok )*(wo|wohin)( ist| findet| muss ich| war)( das| der termin| der| es| da)?( statt| hin| hingehen| genau)*$/ },
    en: { mot: "Book early and take your vehicle documents with you.", shop: "Book early, garages are often full.", doc: "Take your insurance card and write down your questions beforehand.",
      call: "Best to call soon, the next free appointment is often weeks away.", gift: "Think of a card or a present in good time.", cmp: "A good moment to compare prices.",
      tax: "Best to start collecting receipts and certificates now.", bill: "Have the receipt or invoice ready.", trip: "Check in good time that your ID is still valid.",
      bad: "Careful, this expires before then: {t}, {on}.", ok: "{t}: still valid then.", noTime: "No time is saved for it.", noPlace: "You haven't saved a place for it.", note: "Your note: {n}",
      time: /^(and |ok )*((at )?what time|what time exactly|when exactly)( is (it|that)| does (it|that) start| do i have to be there| again)*$/,
      left: /^(and |ok )*(how (long|many days|much time) (is|are|do i have|until|till|left|to go)( it| that| there)?( left| until then| still| then| from now)*|how (many days|long) left|how long (is )?(it |that )?until then)$|^(and )?how (much longer|long still|long until then|long till then)$/, next: /^(and |ok )*(after that|then|the next one|the one after( that)?|what (s|is|comes) (after( that)?|next|then))$/,
      day: /^(and |ok )*((on )?(which|what) (week ?)?day( of the week)?( is (it|that)| does (it|that) fall on| was that)*|when (is|was) (it|that)( again)?)$/,
      need: /^(and |ok )*(what|how) (do|should|must|can|shall) i (have to |need to )?(need|bring|take|do|prepare|pack|remember|consider)( to (bring|do|take|prepare))?( with me| for (it|that)| there| about (it|that)| then| now)*$/,
      where: /^(and |ok )*where( is (it|that)| do i (have to )?go)( again| exactly)?$/ },
    el: { mot: "Κλείσε νωρίς ραντεβού και πάρε μαζί την άδεια κυκλοφορίας.", shop: "Κλείσε νωρίς ραντεβού, τα συνεργεία είναι συχνά γεμάτα.", doc: "Πάρε μαζί τα χαρτιά ασφάλισης και γράψε από πριν τις ερωτήσεις σου.",
      call: "Πάρε καλύτερα σύντομα τηλέφωνο, συχνά βρίσκεις ραντεβού μετά από εβδομάδες.", gift: "Σκέψου έγκαιρα μια κάρτα ή ένα δώρο.", cmp: "Καλή στιγμή για να συγκρίνεις τιμές.",
      tax: "Μάζεψε από τώρα αποδείξεις και βεβαιώσεις.", bill: "Έχε έτοιμη την απόδειξη ή το τιμολόγιο.", trip: "Δες έγκαιρα αν ισχύει ακόμα η ταυτότητά σου.",
      bad: "Προσοχή, λήγει πιο πριν: {t}, {on}.", ok: "{t}: θα ισχύει ακόμα.", noTime: "Δεν έχεις βάλει ώρα γι' αυτό.", noPlace: "Δεν έχεις βάλει τόπο γι' αυτό.", note: "Η σημείωσή σου: {n}",
      time: /^(και )?(τι ωρα|ποια ωρα|ποτε ακριβωσ)( ειναι| ακριβωσ| αυτο| αρχιζει| ξεκιναει| πρεπει να ειμαι εκει)*$/,
      left: /^(και )?(ποσ(εσ|ο|οσ) (μερεσ|ημερεσ|καιρο|καιροσ|χρονοσ)( ειναι| μενει| μενουν| εχω| ακομα| μεχρι τοτε)*|σε ποσεσ (μερεσ|ημερεσ)( ειναι)?)$|^(και )?ποσο( καιρο)? (ακομα|μενει|ακομα μεχρι τοτε|μενει ακομα|μενει μεχρι τοτε)$/, next: /^(και )?(μετα|υστερα|το επομενο|μετα απο αυτο|τι (εχω|ερχεται|ειναι) μετα)$/,
      day: /^(και )?((τι|ποια) (μερα|ημερα)( τησ εβδομαδασ)?( ειναι| πεφτει| αυτο)*|ποτε ειναι( αυτο| ειπαμε)?)$/,
      need: /^(και )?τι (χρειαζομαι|χρειαζεται|πρεπει να (κανω|παρω|εχω|προσεξω|φερω)|να (κανω|παρω|φερω|προσεξω|ετοιμασω)|κανω|παιρνω)( μαζι( μου)?| γι αυτο| για αυτο| εκει| τοτε| τωρα)*$/,
      where: /^(και )?που (ειναι|πρεπει να παω|παω|γινεται)( αυτο| ακριβωσ)?$/ },
    es: { mot: "Pide cita pronto y lleva la documentación del coche.", shop: "Pide cita pronto, los talleres suelen estar llenos.", doc: "Lleva tu tarjeta sanitaria y apunta antes tus preguntas.",
      call: "Mejor llama pronto, a menudo solo hay cita dentro de unas semanas.", gift: "Piensa con tiempo en una tarjeta o un regalo.", cmp: "Buen momento para comparar precios.",
      tax: "Empieza ya a reunir recibos y certificados.", bill: "Ten a mano el recibo o la factura.", trip: "Mira con tiempo si tu documento sigue siendo válido.",
      bad: "Cuidado, antes caduca: {t}, {on}.", ok: "{t}: todavía válido entonces.", noTime: "No hay ninguna hora apuntada.", noPlace: "No has apuntado ningún lugar.", note: "Tu nota: {n}",
      time: /^(y )?(a )?que hora( es| exactamente| empieza| tengo que estar( alli| ahi)?)*$/,
      left: /^(y )?(cuant(o|os|as) (tiempo |dias )?(falta|faltan|queda|quedan|me queda|me quedan)( todavia| para eso| hasta entonces)*|en cuantos dias( es)?)$|^(y )?cuanto (falta|queda)( todavia)? (para eso|para entonces|hasta entonces)$/, next: /^(y )?(despues|luego|el siguiente|que (viene|hay|sigue) (despues|luego))$/,
      day: /^(y )?((en )?que dia( de la semana)?( es| cae| es eso)*|cuando (es|era)( eso)?)$/,
      need: /^(y )?que (necesito|hace falta|tengo que (hacer|llevar|preparar|traer)|debo (hacer|llevar)|llevo|hago|preparo)( para eso| para ello| alli| ahi| entonces| ahora)*$/,
      where: /^(y )?(a |en )?donde (es|esta|tengo que ir|era)( eso| exactamente)?$/ },
    fr: { mot: "Prenez rendez-vous tôt et emportez la carte grise.", shop: "Prenez rendez-vous tôt, les garages sont souvent complets.", doc: "Emportez votre carte d'assuré et notez vos questions avant.",
      call: "Mieux vaut appeler bientôt, il faut souvent attendre plusieurs semaines.", gift: "Pensez à temps à une carte ou à un cadeau.", cmp: "Un bon moment pour comparer les prix.",
      tax: "Commencez dès maintenant à rassembler reçus et attestations.", bill: "Gardez le ticket ou la facture à portée de main.", trip: "Vérifiez à temps que votre pièce d'identité est encore valable.",
      bad: "Attention, ceci expire avant : {t}, {on}.", ok: "{t} : encore valable à ce moment-là.", noTime: "Aucune heure n'est notée.", noPlace: "Vous n'avez pas noté de lieu.", note: "Votre note : {n}",
      time: /^(et )?(a )?quelle heure( est ce| exactement| c est| ca commence| dois je y etre)*$/,
      left: /^(et )?(c est )?(combien de (temps|jours)( reste t il| il reste| encore| me reste t il| d ici la)*|dans combien de (jours|temps)( est ce)?)$|^(et )?(encore combien de temps|combien de temps (encore )?(d ici la|jusque la))$/, next: /^(et )?(apres|ensuite|le suivant|apres (ca|cela)|qu (est ce qui vient|y a t il) (apres|ensuite))$/,
      day: /^(et )?((c est )?quel jour( de la semaine)?( est ce| c est| ca tombe)*|c est quand( deja)?|quand est ce( deja)?)$/,
      need: /^(et )?(que |qu |de quoi |qu est ce que )(faut il|dois je|j ai besoin|ai je besoin|je dois|il faut|il me faut|me faut il|puis je)( que je)?( apporter| emporter| prendre| faire| preparer| prevoir)?( pour (ca|cela)| avec moi| la bas| alors| maintenant)*$/,
      where: /^(et )?(ou (est ce|c est|dois je aller)|c est ou)( exactement)?$/ },
    it: { mot: "Prenota presto e porta con te il libretto dell'auto.", shop: "Prenota presto, le officine sono spesso piene.", doc: "Porta la tessera sanitaria e scrivi prima le tue domande.",
      call: "Meglio chiamare presto, spesso c'è posto solo tra qualche settimana.", gift: "Pensa per tempo a un biglietto o a un regalo.", cmp: "Un buon momento per confrontare i prezzi.",
      tax: "Comincia già ora a raccogliere ricevute e certificati.", bill: "Tieni pronto lo scontrino o la fattura.", trip: "Controlla per tempo se il tuo documento è ancora valido.",
      bad: "Attenzione, prima scade: {t}, {on}.", ok: "{t}: ancora valido per allora.", noTime: "Non c'è un orario salvato.", noPlace: "Non hai salvato un luogo.", note: "La tua nota: {n}",
      time: /^(e )?(a )?che ora( e| esattamente| inizia| devo essere li)*$/,
      left: /^(e )?(quant(o|i) (tempo |giorni )?(manca|mancano|ho ancora|resta|restano)( ancora| a quel giorno)*|tra quanti giorni( e)?)$|^(e )?quanto (manca|tempo manca)( ancora)?( fino ad allora| ad allora)?$/, next: /^(e )?(dopo|poi|il prossimo|(che )?cosa (c e|viene) dopo)$/,
      day: /^(e )?((in )?che giorno( della settimana)?( e| cade)*|quand ?(e|era)( gia)?|quando (e|era)( gia)?)$/,
      need: /^(e )?(che )?cosa (mi serve|serve|devo (fare|portare|preparare|prendere)|porto|faccio|preparo)( per questo| li| con me| allora| adesso)*$/,
      where: /^(e )?(dov ?e|dove (e|devo andare|si trova))( esattamente)?$/ },
    nl: { mot: "Maak op tijd een afspraak en neem het kentekenbewijs mee.", shop: "Maak op tijd een afspraak, garages zitten vaak vol.", doc: "Neem je verzekeringspas mee en schrijf je vragen vooraf op.",
      call: "Bel het liefst snel, vaak is er pas over een paar weken plek.", gift: "Denk op tijd aan een kaart of een cadeau.", cmp: "Een goed moment om prijzen te vergelijken.",
      tax: "Begin nu al met bonnen en verklaringen verzamelen.", bill: "Leg de bon of factuur klaar.", trip: "Kijk op tijd of je identiteitsbewijs nog geldig is.",
      bad: "Let op, dit verloopt eerder: {t}, {on}.", ok: "{t}: dan nog geldig.", noTime: "Er is geen tijd bij opgeslagen.", noPlace: "Je hebt er geen plaats bij gezet.", note: "Je notitie: {n}",
      time: /^(en )?(om )?hoe laat( is (dat|het)| precies| begint het| moet ik er zijn)*$/,
      left: /^(en )?(hoe lang (is|duurt) (dat|het) nog|hoeveel (dagen|tijd) (is|zijn|heb ik|duurt)( het| dat| er)?( nog)?|over hoeveel dagen( is (dat|het))?|hoeveel dagen nog)$|^(en )?hoe lang (nog|duurt het nog|nog tot dan|tot dan)$/, next: /^(en )?(daarna|dan|de volgende|wat (komt|is) (er )?(daarna|dan))$/,
      day: /^(en )?((op )?(welke|wat voor) (week)?dag( is (dat|het)| valt (dat|het))*|wanneer (is|was) (dat|het)( ook alweer)?)$/,
      need: /^(en )?wat (heb ik|moet ik|neem ik|doe ik|kan ik)( daarvoor| daar| er| dan| nu)*( nodig| meenemen| mee| doen| voorbereiden| meebrengen| voor)*$/,
      where: /^(en )?(waar (is|moet ik)( dat| het| die| hij)?( heen| naartoe| zijn| precies)*)$/ },
    pl: { mot: "Umów się wcześnie i zabierz dowód rejestracyjny.", shop: "Umów się wcześnie, warsztaty często nie mają wolnych miejsc.", doc: "Weź dokument ubezpieczenia i zapisz wcześniej pytania.",
      call: "Najlepiej zadzwoń wkrótce, wolne terminy są często dopiero za kilka tygodni.", gift: "Pomyśl zawczasu o kartce albo prezencie.", cmp: "Dobry moment, żeby porównać ceny.",
      tax: "Już teraz zbieraj rachunki i zaświadczenia.", bill: "Przygotuj paragon albo fakturę.", trip: "Sprawdź zawczasu, czy twój dokument jest jeszcze ważny.",
      bad: "Uwaga, wcześniej traci ważność: {t}, {on}.", ok: "{t}: wtedy jeszcze ważny.", noTime: "Nie ma zapisanej godziny.", noPlace: "Nie ma zapisanego miejsca.", note: "Twoja notatka: {n}",
      time: /^(a |i )?(o )?ktor(ej|a)( godzinie| godzina)?( to( jest)?| dokladnie| sie zaczyna| mam tam byc)*$/,
      left: /^(a |i )?(ile (dni|czasu)( to)?( jeszcze)?( zostalo| mam| do tego)*|za ile dni( to jest)?)$|^(a )?(ile jeszcze|jak dlugo jeszcze|ile zostalo)( do tego czasu| do tego)?$/, next: /^(a |i )?(potem|pozniej|nastepn[aeyi]|co (jest |bedzie )?(potem|pozniej|dalej))$/,
      day: /^(a |i )?((w )?jaki(m)? (to )?dzien( tygodnia)?( to( jest)?| wypada)*|kiedy to (jest|bylo))$/,
      need: /^(a |i )?co (musze|mam|powinienem|powinnam|trzeba|bede|potrzebuje|zabrac|wziac)( do tego| na to| tam| wtedy| teraz)*( ze soba)?( zabrac| wziac| zrobic| przygotowac| potrzebowac)*( ze soba| do tego| na to)?$/,
      where: /^(a |i )?gdzie (to jest|to|mam isc|sie to odbywa)( dokladnie)?$/ },
    pt: { mot: "Marque cedo e leve os documentos do carro.", shop: "Marque cedo, as oficinas costumam estar cheias.", doc: "Leve o cartão de saúde e anote antes as suas perguntas.",
      call: "É melhor ligar em breve, muitas vezes só há vaga daqui a semanas.", gift: "Pense a tempo num cartão ou num presente.", cmp: "Uma boa altura para comparar preços.",
      tax: "Comece já a juntar recibos e declarações.", bill: "Tenha à mão o talão ou a fatura.", trip: "Veja a tempo se o seu documento ainda é válido.",
      bad: "Atenção, antes disso caduca: {t}, {on}.", ok: "{t}: ainda válido nessa altura.", noTime: "Não há nenhuma hora guardada.", noPlace: "Não guardou nenhum local.", note: "A sua nota: {n}",
      time: /^(e )?(a )?que horas?( e| sao| exatamente| comeca| tenho de la estar)*$/,
      left: /^(e )?(quant(o|os) (tempo |dias )?(falta|faltam|tenho|resta|restam)( ainda| para isso| ate la)*|daqui a quantos dias( e)?|quantos dias faltam)$|^(e )?quanto (tempo )?falta( ainda)?( ate la| ate entao)?$/, next: /^(e )?(depois|a seguir|o seguinte|(o )?que (vem|ha) (depois|a seguir))$/,
      day: /^(e )?((em )?que dia( da semana)?( e| calha| e isso)*|quando (e|era)( isso| mesmo)?)$/,
      need: /^(e )?(o )?que (preciso|e preciso|tenho de (fazer|levar|preparar)|devo (fazer|levar)|levo|faco|preparo)( de levar| de fazer| para isso| comigo| la| entao| agora)*$/,
      where: /^(e )?onde (e|fica|tenho de ir)( isso| exatamente)?$/ },
    tr: { mot: "Randevuyu erken al ve ruhsatı yanına al.", shop: "Randevuyu erken al, servisler çoğu zaman dolu olur.", doc: "Sigorta belgeni yanına al ve sorularını önceden yaz.",
      call: "Yakında ara, boş randevu çoğu zaman birkaç hafta sonradır.", gift: "Kart ya da hediyeyi zamanında düşün.", cmp: "Fiyatları karşılaştırmak için iyi bir zaman.",
      tax: "Makbuzları ve belgeleri şimdiden topla.", bill: "Fişi ya da faturayı hazır tut.", trip: "Kimliğinin hâlâ geçerli olup olmadığına zamanında bak.",
      bad: "Dikkat, bundan önce süresi doluyor: {t}, {on}.", ok: "{t}: o zaman hâlâ geçerli.", noTime: "Bunun için saat kaydedilmemiş.", noPlace: "Bunun için yer kaydetmemişsin.", note: "Notun: {n}",
      time: /^(peki )?(bu |o )?(saat kacta|saat kac(ta)?|kacta)( basliyor| tam olarak| orada olmaliyim)?$/,
      left: /^(peki )?(kac gun (kaldi|var|sonra)|ne kadar (kaldi|zaman var|zamanim var)|buna kac gun var)$|^(peki )?(o zamana kadar )?(ne kadar|kac gun)( daha)? (var|kaldi)$/, next: /^(peki )?(sonra|ondan sonra|sonraki|sonra ne var|bir sonraki)$/,
      day: /^(peki )?(bu |o )?(hangi gun|ne gunu|haftanin hangi gunu|ne zamandi)(ne denk geliyor)?$/,
      need: /^(peki )?(bunun icin |oraya |onun icin )?(ne|neler|nelere) (lazim|gerekli|gerekiyor|ihtiyacim var|yapmam gerekiyor|yapmaliyim|goturmeliyim|almaliyim|hazirlamaliyim)$/,
      where: /^(peki )?(bu |o )?nerede( tam olarak)?$/ }
  };
  var END = {"de": "Danach ist nichts mehr eingetragen.", "en": "Nothing else is saved after that.", "el": "Μετά από αυτό δεν έχεις γράψει τίποτα άλλο.", "es": "Después no hay nada más apuntado.", "fr": "Ensuite, plus rien n’est noté.", "it": "Dopo non c’è altro in agenda.", "nl": "Daarna staat er niets meer genoteerd.", "pl": "Potem nie ma już nic zapisanego.", "pt": "Depois disso não há mais nada guardado.", "tr": "Ondan sonra kayıtlı başka bir şey yok."};
  var K = function () { return window.livoKit; };
  // Nur der Rat, ohne "Livo erinnert dich …" (hier ist die Frist ja schon eingetragen)
  function hint(it) {
    var tp = find(TEMPLATES, it.tpl), h = tp ? tplHint(tp) : "";
    return h.replace(/\u00ad/g, "").split(/(?<=[.!?]) +/).filter(function (x) { return x && !/livo/i.test(x); }).join(" ");
  }
  function days(it) { return Math.round((fromISO(it.due) - today()) / 86400000); }
  function fillIn(s, it) { return K().fill(s, { t: K().title(it), on: K().onDay(fromISO(it.due)) }); }
  // Reise: Läuft vorher (oder während der Reise) ein eigener Ausweis ab?
  function trip(it, X) {
    var end = fromISO(it.end || it.due), docs = items.filter(function (x) { return x.tpl === "personalausweis" || x.tpl === "reisepass"; });
    var bad = docs.filter(function (x) { return fromISO(x.due) <= end; }), ok = docs.filter(function (x) { return fromISO(x.due) > end; });
    return bad.length ? fillIn(X.bad, bad[0]) : ok.length ? fillIn(X.ok, ok[0]) : X.trip;
  }
  function tip(it, always) {
    var X = T[LANG], P = it && TIP[it.tpl], d = it ? days(it) : 0;
    if (!X || !P || !P[0]) return "";
    if (!always && (d < 0 || d > P[1])) return "";
    if (P[0] === "call" && it.time) return X.doc; // mit Uhrzeit steht der Termin schon
    return P[0] === "trip" ? trip(it, X) : P[0] === "hint" ? hint(it) : X[P[0]];
  }
  window.livoTermin = {
    tip: function (it) { try { return tip(it, false); } catch (e) { return ""; } },
    // Nachfrage zur Frist aus der letzten Antwort: Text oder ""
    ask: function (text) {
      var X = T[LANG], l = window.livoItem;
      if (!X || !K() || !l || Date.now() - l.at > 600000 || !items.some(function (x) { return x.id === l.it.id; })) return "";
      var s = K().simple(text).replace(/[^\p{L}\d]+/gu, " ").replace(/ς/g, "σ").replace(/ı/g, "i").trim(), it = l.it, d = fromISO(it.due), name = K().title(it) + (LANG === "fr" ? " : " : ": ");
      if (X.time.test(s)) return it.time ? name + K().onDay(d) + " " + K().atText(it.time) + "." : X.noTime;
      if (X.left.test(s)) return name + K().spoken(it) + ".";
      if (X.next.test(s)) { // "Und danach?": die nächste eigene Frist nach dieser
        var row = items.filter(function (x) { return x.due && x.id !== it.id && !x.done && (x.due > it.due || (x.due === it.due && (x.time || "") > (it.time || ""))); }).sort(function (a, b) { return a.due < b.due ? -1 : a.due > b.due ? 1 : (a.time || "") < (b.time || "") ? -1 : 1; })[0];
        if (!row) return END[LANG];
        window.livoHit = null; window.livoItem = { it: row, at: Date.now(), keep: 1 };
        return K().title(row) + (LANG === "fr" ? " : " : ": ") + K().spoken(row) + ".";
      }
      if (X.day.test(s)) return name + new Intl.DateTimeFormat(LOCALE, { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(d) + ".";
      if (X.where.test(s)) return it.note ? K().fill(X.note, { n: it.note }) : X.noPlace;
      if (X.need.test(s)) return tip(it, true) || (it.note ? K().fill(X.note, { n: it.note }) : window.livoRueck ? livoRueck.texts[LANG].none : "");
      return "";
    },
    texts: T
  };
})();
