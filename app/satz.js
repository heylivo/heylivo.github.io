// Frag Livo: Sätze verstehen, die keine Wissensfragen sind (seit 24.12.2026) - ohne KI, alles auf dem Gerät.
//   "Wann habe ich meinen nächsten Termin?"        -> die nächste Frist überhaupt
//   "Welche Termine hatte ich letzte Woche?"       -> was aus der Vergangenheit noch in der Liste steht
//   "Erinnere mich morgen an den Müll"             -> Formular ausgefüllt öffnen; gespeichert wird erst, wenn der Nutzer dort tippt
//   "Wann läuft mein Dokument ab?", "… zum Arzt?"  -> Sammelwörter für mehrere Vorlagen (group, benutzt whenHits in greeting.js)
// Verglichen wird klein, ohne Akzente (livoKit.simple), dazu ς = σ und ı = i.
(function () {
  // noun = Termin/Frist, nx = nächste, lw/yd/lm = letzte Woche/gestern/letzter Monat, la = "letzte Termine", g = Füllwörter:
  // Bleibt außer ihnen ein Wort übrig ("Zahnarzt", "Wetter"), ist es eine andere Frage.
  // i = "Ich muss am Freitag zum Zahnarzt" -> anbieten (q, q1 mit Frage nach der Uhrzeit, q0 ohne); ed/nd/rm = ändern, neues Datum, löschen
  // ask = "Kannst du mich … erinnern?" -> Befehl, put = "Trag … ein" -> nur der Inhalt; x = weitere Füllwörter bei Sammelwörtern
  var W = {
    de: { noun: "termine?n?|fristen?|eintrage?|erinnerung(en)?|verabredung(en)?", nx: "nachste[nrs]?|kommende[nrs]?",
      lw: "(letzte[nr]?|vergangene[nr]?|vorige[nr]?) woche", yd: "gestern", lm: "(letzten|vergangenen|vorigen) monat", la: "(letzte[nr]?|vergangene[nr]?|vorige[nr]?|fruhere[nr]?|alten?) (NOUN)",
      g: "wann was welche welcher welches welchen wie lautet ist sind war waren hatte hatten hab habe haben hat ich wir steht stehen stand standen gab es gibt zeig zeige mir sag sage nenn nenne bitte mein meine meinen meiner meines unser unsere der die das den denn noch mal an im in am alles alle dran fallig verpasst so los vorbei livo hey kalender eingetragen",
      ask: [/^(?:livo,? )?(?:bitte )?(?:kannst|könntest|würdest|kanst) du (?:bitte )?mich (?:bitte )?(.+?) erinnern[ ?.!]*$/i, "Erinnere mich $1"],
      put: /^(?:bitte )?(?:trage?|schreibe?|notiere?|speichere?|merke?)(?: dir| mir)?(?: bitte)? (.+?)(?: ein| auf)?[ .!]*$/i,
      doc: "dokumente?n?|papiere?n?|ausweispapiere?n?|ausweisdokumente?n?", car: "autos?|wagens?|fahrzeuge?s?|pkw", med: "arzt|doktor", x: "laufen lauft ablaufen gultig bald meinem meinen mit dem was", 
      ok: "Gern: {t}{w}. Prüf es kurz und speichere es, dann erinnere ich dich.", no: "Gern: {t}. Trag noch das Datum ein und speichere es, dann erinnere ich dich.",
      lwT: "Letzte Woche", ydT: "Gestern", lmT: "Letzter Monat", laT: "Die letzten 30 Tage", none: "nichts mehr offen", gone: "Erledigte Termine hebe ich nicht auf.",
      i: "^(ich|wir) (muss|mussen|hab|habe|haben|gehe|gehen|treffe|treffen|fahre|fahren|fliege|fliegen) ", q: "Soll ich das eintragen: {t}{w}?", q1: " Sag „Ja“ oder nenne mir noch die Uhrzeit.", q0: " Sag einfach „Ja“.",
      ed: "{t}: Ändere, was du möchtest, und speichere es.", nd: "{t} neu{w}. Prüf es kurz und speichere es.", rm: "{t}{w}. Tippe auf „{del}“, wenn du sicher bist." },
    en: { noun: "appointments?|deadlines?|entry|entries|reminders?|events?|meetings?", nx: "next",
      lw: "(last|past|previous) week", yd: "yesterday", lm: "(last|past|previous) month", la: "(last|past|previous|recent|old) (NOUN)",
      g: "when what which whats s is are was were did do does have had has i we my our the on in for show me tell list please at any got there coming up scheduled planned happened happen miss missed livo hey calendar all",
      ask: [/^(?:can|could|would|will) you (?:please )?remind me (.+)$/i, "Remind me $1"],
      put: /^(?:please )?(?:add|save|note|enter|create)(?: an?| the)? (.+?)(?: (?:to|in|into) (?:my |the )?(?:calendar|list|livo))?[ .!]*$/i,
      doc: "documents?|papers|paperwork", car: "cars?|vehicles?", med: "doctor|gp|doctors", x: "expiring soon valid with see",
      ok: "Sure: {t}{w}. Check it and save it, then I'll remind you.", no: "Sure: {t}. Add the date and save it, then I'll remind you.",
      lwT: "Last week", ydT: "Yesterday", lmT: "Last month", laT: "The last 30 days", none: "nothing left open", gone: "I don't keep appointments you've marked as done.",
      i: "^(i|we|i'm|i've|we're|we've) (must|need to|have|have to|got to|got|am|are|going to|m|ve|re) ", q: "Shall I add this: {t}{w}?", q1: " Say “yes”, or tell me the time.", q0: " Just say “yes”.",
      ed: "{t}: change what you like and save it.", nd: "{t}, new date:{w}. Check it and save it.", rm: "{t}{w}. Tap “{del}” if you are sure." },
    el: { noun: "ραντεβου|προθεσμι(α|εσ)|καταχωρησ\\S*|υπενθυμισ\\S*|εκκρεμοτητ\\S*", nx: "επομεν\\S*",
      lw: "(περασμενη|προηγουμενη) ε?βδομαδα", yd: "χ[θτ]εσ", lm: "(περασμενο|προηγουμενο) μηνα", la: "(τελευται\\S*|περασμεν\\S*|προηγουμεν\\S*|παλι\\S*) (NOUN)",
      g: "ποτε τι ποια ποιο ποιεσ ποιοσ ειναι ηταν εχω ειχα ειχαμε εχουμε το τα τη την τον τισ τουσ οι ο η μου μασ δειξε πεσ υπηρχε υπηρχαν στο στην στα ημερολογιο ολα ολεσ παρακαλω livo hey για εχασα και",
      ask: [/^μπορείς να μου θυμίσεις (.+)$/i, "Θύμισέ μου $1"], put: /^(?:πρόσθεσε|σημείωσε|γράψε|βάλε|καταχώρησε)(?: μου)? (.+?)[ .!]*$/i,
      doc: "εγγραφ\\S*|χαρτια|δικαιολογητικ\\S*", car: "αυτοκινητ\\S*|αμαξι\\S*", med: "γιατρ\\S*", x: "ισχυει ισχυουν ληγει ληγουν συντομα με στον",
      ok: "Βεβαίως: {t}{w}. Ρίξε μια ματιά και αποθήκευσέ το, και θα σου το θυμίσω.", no: "Βεβαίως: {t}. Βάλε και την ημερομηνία και αποθήκευσέ το, και θα σου το θυμίσω.",
      lwT: "Την περασμένη εβδομάδα", ydT: "Χθες", lmT: "Τον περασμένο μήνα", laT: "Τις τελευταίες 30 ημέρες", none: "τίποτα δεν έμεινε ανοιχτό", gone: "Όσα έχεις σημειώσει ως ολοκληρωμένα δεν τα κρατάω.",
      i: "^(πρεπει να|εχω να) ", q: "Να το βάλω: {t}{w};", q1: " Πες «ναι» ή πες μου και την ώρα.", q0: " Πες απλώς «ναι».",
      ed: "{t}: Άλλαξε ό,τι θέλεις και αποθήκευσέ το.", nd: "{t}, νέα ημερομηνία:{w}. Ρίξε μια ματιά και αποθήκευσέ το.", rm: "{t}{w}. Πάτησε «{del}» αν είσαι σίγουρος ή σίγουρη." },
    es: { noun: "citas?|plazos?|vencimientos?|compromisos?|recordatorios?|eventos?", nx: "proxim[oa]s?|siguientes?",
      lw: "semana pasada|ultima semana", yd: "ayer", lm: "mes pasado|ultimo mes", la: "(ultim[oa]s?|anterior(es)?) (NOUN)|(NOUN) (pasad[oa]s?|anterior(es)?)",
      g: "cuando que cual cuales es son era eran fue fueron hay habia hubo tengo tenia tuve tenemos mi mis el la los las de en para muestrame ensename dime por favor perdi calendario livo hey todos todas lo",
      ask: [/^¿?(?:me )?(?:puedes|podrías) record(?:arme|ar) (.+)$/i, "Recuérdame $1"], put: /^(?:añade|apunta|anota|agrega|guarda) (.+?)[ .!]*$/i,
      doc: "document\\S*|papeles", car: "coches?|carro|auto|vehiculo", med: "medic[oa]|doctora?", x: "caduca caducan vence vencen pronto con",
      ok: "Claro: {t}{w}. Revísalo y guárdalo, y te lo recordaré.", no: "Claro: {t}. Añade la fecha y guárdalo, y te lo recordaré.",
      lwT: "La semana pasada", ydT: "Ayer", lmT: "El mes pasado", laT: "Los últimos 30 días", none: "nada pendiente", gone: "No guardo las citas que ya marcaste como hechas.",
      i: "^(tengo que|tenemos que|debo|voy a|vamos a) ", q: "¿Lo apunto: {t}{w}?", q1: " Di “sí” o dime también la hora.", q0: " Di simplemente “sí”.",
      ed: "{t}: cambia lo que quieras y guárdalo.", nd: "{t}, nueva fecha:{w}. Revísalo y guárdalo.", rm: "{t}{w}. Toca “{del}” si estás seguro o segura." },
    fr: { noun: "rendez-vous|rdv|echeances?|rappels?|evenements?", nx: "prochaine?s?",
      lw: "semaine (derniere|passee)", yd: "hier", lm: "mois (dernier|passe)", la: "(derniere?s?|ancien(ne)?s?) (NOUN)|(NOUN) passee?s?",
      g: "quand quel quels quelle quelles quoi qu est est-ce ce que c sont etait etaient ai-je j ai avais-je avais avait eu eus eue eues y avait-il il mon ma mes notre nos le la les l de du d des un au dans montre-moi montrez-moi montre moi affiche dites-moi dis-moi s te plait vous tous toutes calendrier agenda livo hey pour rate manque",
      ask: [/^(?:est-ce que )?(?:peux-tu|pouvez-vous|tu peux|vous pouvez|pourrais-tu|pourriez-vous) me rappeler (.+)$/i, "Rappelle-moi $1"], put: /^(?:ajoute|note|enregistre|ajoutez|notez|enregistrez) (.+?)[ .!]*$/i,
      doc: "documents?|papiers?", car: "voitures?|vehicule|auto", med: "medecin|docteur", x: "expire expirent bientot avec",
      ok: "Volontiers : {t}{w}. Vérifiez et enregistrez, puis je vous le rappellerai.", no: "Volontiers : {t}. Ajoutez la date et enregistrez, puis je vous le rappellerai.",
      lwT: "La semaine dernière", ydT: "Hier", lmT: "Le mois dernier", laT: "Les 30 derniers jours", none: "plus rien d'ouvert", gone: "Je ne garde pas les rendez-vous déjà terminés.",
      i: "^(je dois|nous devons|on doit|je vais|nous allons|j'ai) ", q: "Je le note : {t}{w} ?", q1: " Dites « oui » ou donnez-moi aussi l’heure.", q0: " Dites simplement « oui ».",
      ed: "{t} : modifiez ce que vous voulez, puis enregistrez.", nd: "{t}, nouvelle date :{w}. Vérifiez, puis enregistrez.", rm: "{t}{w}. Touchez « {del} » si vous êtes sûr ou sûre." },
    it: { noun: "appuntament[oi]|scadenz[ae]|promemoria|impegn[oi]|event[oi]", nx: "prossim[oaie]",
      lw: "settimana (scorsa|passata)|scorsa settimana", yd: "ieri", lm: "mese (scorso|passato)|scorso mese", la: "(ultim[oaie]|passat[oaie]|scors[oaie]|precedent[ei]) (NOUN)|(NOUN) (passat[oaie]|precedenti)",
      g: "quando che cosa cos quale quali qual e sono era erano c ho avevo avuto abbiamo il lo la i gli le l mio mia miei mie nostro mostrami mostra dimmi fammi vedere per favore tutti tutte nel in calendario livo hey perso stato di del",
      ask: [/^(?:mi )?(?:puoi|potresti) ricordar(?:mi|e) (.+)$/i, "Ricordami $1"], put: /^(?:aggiungi|segna|annota|salva|inserisci) (.+?)[ .!]*$/i,
      doc: "document[oi]", car: "macchina|auto|veicolo", med: "medico|dottore|dottoressa", x: "scade scadono presto con",
      ok: "Volentieri: {t}{w}. Controlla e salva, poi te lo ricorderò.", no: "Volentieri: {t}. Aggiungi la data e salva, poi te lo ricorderò.",
      lwT: "La settimana scorsa", ydT: "Ieri", lmT: "Il mese scorso", laT: "Gli ultimi 30 giorni", none: "niente in sospeso", gone: "Non conservo gli appuntamenti già completati.",
      i: "^(devo|dobbiamo) ", q: "Lo segno: {t}{w}?", q1: " Di’ “sì” oppure dimmi anche l’ora.", q0: " Di’ semplicemente “sì”.",
      ed: "{t}: cambia quello che vuoi e salva.", nd: "{t}, nuova data:{w}. Controlla e salva.", rm: "{t}{w}. Tocca “{del}” se ne hai la certezza." },
    nl: { noun: "afspra(ak|ken)|deadlines?|herinnering(en)?|termijn(en)?", nx: "volgende|eerstvolgende",
      lw: "(vorige|afgelopen) week", yd: "gisteren", lm: "(vorige|afgelopen) maand", la: "(laatste|vorige|afgelopen|oude|eerdere) (NOUN)",
      g: "wanneer wat welke wie is zijn was waren heb hebben had hadden ik we wij mijn onze de het een er staat stond gemist toon laat zien geef zeg me mij alstublieft alsjeblieft in op agenda kalender livo hey alle voor",
      ask: [/^(?:kun|kan|wil) (?:je|jij) (?:me|mij) (.+?) herinneren(.*?)[ ?.!]*$/i, "Herinner me $1$2"], put: /^(?:noteer|zet|voeg) (.+?)(?: toe| erin| in (?:de|mijn) (?:agenda|kalender))?[ .!]*$/i,
      doc: "document(en)?|papieren", car: "autos?|wagen|voertuig", med: "dokter|arts|huisarts", x: "verloopt verlopen binnenkort met",
      ok: "Graag: {t}{w}. Kijk het even na en sla het op, dan herinner ik je eraan.", no: "Graag: {t}. Vul nog de datum in en sla het op, dan herinner ik je eraan.",
      lwT: "Vorige week", ydT: "Gisteren", lmT: "Vorige maand", laT: "De laatste 30 dagen", none: "niets meer open", gone: "Afspraken die klaar zijn, bewaar ik niet.",
      i: "^(ik|wij|we) (moet|moeten|heb|hebben|ga|gaan) ", q: "Zal ik dit noteren: {t}{w}?", q1: " Zeg “ja” of noem ook de tijd.", q0: " Zeg gewoon “ja”.",
      ed: "{t}: wijzig wat je wilt en sla het op.", nd: "{t}, nieuwe datum:{w}. Kijk het even na en sla het op.", rm: "{t}{w}. Tik op “{del}” als je het zeker weet." },
    pl: { noun: "termin(y|ow|u)?|wizyt[aye]?|spotkani[ae]|przypomnieni[ae]", nx: "nastepn\\S*|najblizsz\\S*|kolejn\\S*",
      lw: "(zeszlym|ubieglym|ostatnim|minionym|poprzednim) tygodniu", yd: "wczoraj", lm: "(zeszlym|ubieglym|ostatnim|poprzednim) miesiacu", la: "(ostatni\\S*|poprzedni\\S*|minion\\S*|przeszl\\S*) (NOUN)",
      g: "kiedy jaki jakie jaka ktore co jest sa byl byla bylo byly mialem mialam mam mielismy ja moj moja moje mojego swoje pokaz powiedz mi w na do prosze wszystkie kalendarzu przegapilem przegapilam livo hey",
      ask: [/^(?:czy )?(?:możesz|mógłbyś|mogłabyś) mi przypomnieć (.+)$/i, "Przypomnij mi $1"], put: /^(?:dodaj|zapisz|zanotuj|wpisz) (.+?)[ .!]*$/i,
      doc: "dokument\\S*|papier(y|ow)", car: "samoch\\S*|auto|auta", med: "lekarz\\S*|doktor\\S*", x: "traca traci waznosc wygasa wygasaja konczy koncza sie wkrotce z",
      ok: "Chętnie: {t}{w}. Sprawdź i zapisz, a ja ci przypomnę.", no: "Chętnie: {t}. Dodaj datę i zapisz, a ja ci przypomnę.",
      lwT: "W zeszłym tygodniu", ydT: "Wczoraj", lmT: "W zeszłym miesiącu", laT: "Ostatnie 30 dni", none: "nic otwartego", gone: "Nie przechowuję zakończonych terminów.",
      i: "^(musze|musimy) ", q: "Czy mam to zapisać: {t}{w}?", q1: " Powiedz „tak” albo podaj jeszcze godzinę.", q0: " Powiedz po prostu „tak”.",
      ed: "{t}: zmień, co chcesz, i zapisz.", nd: "{t}, nowa data:{w}. Sprawdź i zapisz.", rm: "{t}{w}. Dotknij „{del}”, jeśli na pewno chcesz to usunąć." },
    pt: { noun: "compromissos?|prazos?|consultas?|lembretes?|eventos?|marcac(ao|oes)|reuni(ao|oes)", nx: "proxim[oa]s?|seguintes?",
      lw: "semana passada|ultima semana", yd: "ontem", lm: "mes passado|ultimo mes", la: "(ultim[oa]s?|anterior(es)?) (NOUN)|(NOUN) (passad[oa]s?|anterior(es)?)",
      g: "quando que qual quais e sao era eram foi foram ha houve havia tenho tinha tive temos o a os as meu minha meus minhas nosso no na em do da de mostra mostre me diz diga por favor todos todas perdi calendario agenda livo hey",
      ask: [/^(?:pode|podes|poderia|podia) (?:lembrar-me|me lembrar) (.+)$/i, "Lembra-me $1"], put: /^(?:adiciona|adicione|anota|anote|guarda|guarde) (.+?)[ .!]*$/i,
      doc: "document\\S*|papeis", car: "carros?|automovel|viatura|auto", med: "medic[oa]|doutora?", x: "expira expiram vence vencem caduca breve com",
      ok: "Claro: {t}{w}. Verifique e guarde, e receberá um lembrete.", no: "Claro: {t}. Indique a data e guarde, e receberá um lembrete.",
      lwT: "Na semana passada", ydT: "Ontem", lmT: "No mês passado", laT: "Nos últimos 30 dias", none: "nada em aberto", gone: "Não guardo os compromissos já concluídos.",
      i: "^(tenho de|tenho que|temos de|temos que|devo) ", q: "Quer que eu anote: {t}{w}?", q1: " Diga “sim” ou indique também a hora.", q0: " Diga simplesmente “sim”.",
      ed: "{t}: altere o que quiser e guarde.", nd: "{t}, nova data:{w}. Verifique e guarde.", rm: "{t}{w}. Toque em “{del}” se tiver a certeza." },
    tr: { noun: "randevu\\S*|tarih\\S*|hatirlatma\\S*|etkinlik\\S*|termin\\S*", nx: "sonraki|siradaki|onumuzdeki|yakin",
      lw: "(gecen|onceki) hafta", yd: "dun", lm: "(gecen|onceki) ay", la: "(son|gecmis|onceki|eski) (NOUN)",
      g: "ne zaman hangi hangileri nedir neler nelerdir vardi var mi benim bir en goster soyle bana lutfen takvimde takvim butun tum kacirdim livo hey idi",
      ask: [/^(?:bana )?(.+?) hatırlatır mısın[ ?.!]*$/i, "Bana $1 hatırlat"], put: /^(.+?) (?:ekle|kaydet|not et)[ .!]*$/i,
      doc: "belge\\S*|evrak\\S*|dokuman\\S*", car: "araba\\S*|arac\\S*|otomobil\\S*", med: "doktor\\S*|hekim\\S*", x: "suresi doluyor bitiyor dolacak bitecek yakinda sona eriyor",
      ok: "Tabii: {t}{w}. Kontrol edip kaydet, sana hatırlatayım.", no: "Tabii: {t}. Tarihi de girip kaydet, sana hatırlatayım.",
      lwT: "Geçen hafta", ydT: "Dün", lmT: "Geçen ay", laT: "Son 30 gün", none: "açık bir şey kalmadı", gone: "Tamamlanan randevuları saklamıyorum.",
      i: " (gitmem lazim|gitmem gerek|gitmem gerekiyor|gitmeliyim|gidecegim)$", q: "Bunu ekleyeyim mi: {t}{w}?", q1: " “Evet” de ya da saatini de söyle.", q0: " Sadece “evet” de.",
      ed: "{t}: İstediğini değiştir ve kaydet.", nd: "{t}, yeni tarih:{w}. Kontrol edip kaydet.", rm: "{t}{w}. Eminsen “{del}” düğmesine dokun." }
  };
  var TPL = {
    doc: ["personalausweis", "reisepass", "fuehrerschein", "aufenthaltstitel", "kinderpass", "einreise"],
    car: ["tuev", "kfzversicherung", "inspektion", "reifen"],
    med: ["arzttermin", "zahnarzt", "checkup", "tetanus", "kinderarzt"]
  };
  var NOT = /(^| )(nicht|nie|keine?n?|not|never|don't|δεν|μην|μη|no|pas|non|niet|geen|nao)( |$)/;
  var REMIND = /^(bitte |please |livo |hey livo )*(erinner\S* mich|remind me|(υπεν)?θυμισε μου|recuerdame|rappel\S*-moi|ricordami|herinner me|przypomnij mi|lembr\S*-me|me lembr\S*)( |$)|^bana .*hatirlat$/;
  var made = {};
  function use() {
    var w = W[LANG];
    if (!w) return null;
    if (!made[LANG]) {
      var m = made[LANG] = { g: {} };
      ["noun", "nx", "lw", "yd", "lm", "la"].forEach(function (k) { m[k] = new RegExp("(?:^| )(?:" + w[k].replace(/NOUN/g, w.noun) + ")(?= |$)"); });
      ["doc", "car", "med"].forEach(function (k) { m[k] = new RegExp("^(?:" + w[k] + ")$"); });
      w.g.split(" ").forEach(function (x) { m.g[x] = 1; });
    }
    return made[LANG];
  }
  function flat(s) { return s.replace(/ς/g, "σ").replace(/ı/g, "i"); }
  function K() { return window.livoKit; }
  function only(m, q) { return !q.split(/[\s']+/).some(function (w) { return w && !m.g[w]; }); }

  // Nächster Termin überhaupt, vergangene Termine, "Erinnere mich …" - null = eine andere Frage
  window.livoSatz = function (text, s) {
    var m = use(), X = W[LANG], q = flat(s);
    if (!m) return null;
    if (m.nx.test(q) && m.noun.test(q) && only(m, q.replace(m.noun, " ").replace(m.nx, " "))) return { t: K().nextOne() };
    var past = m.lw.test(q) ? "lw" : m.yd.test(q) ? "yd" : m.lm.test(q) ? "lm" : m.la.test(q) ? "la" : "";
    if (past && q.split(" ").length > 1 && only(m, q.replace(m[past], " ").replace(m.noun, " "))) {
      var t0 = today(), mo = K().monday(t0), a, b;
      if (past === "lw") { a = addDays(mo, -7); b = addDays(mo, -1); }
      else if (past === "yd") a = b = addDays(t0, -1);
      else if (past === "lm") { a = new Date(t0.getFullYear(), t0.getMonth() - 1, 1); b = new Date(t0.getFullYear(), t0.getMonth(), 0); }
      else { a = addDays(t0, -30); b = addDays(t0, -1); }
      return { t: K().range(X[past + "T"], a, b, X.none) + " " + X.gone };
    }
    return clock(text, q, X) || daran(q, X) || remind(text, q, X) || told(text, q, X);
  };
  function when(d) { return d.due ? " " + K().onDay(fromISO(d.due)) + (d.time ? " " + K().atText(d.time) : "") : ""; }
  function offer(d, said) { window.livoOffer = { draft: d, said: said, label: typeof livoAddLabel === "function" ? livoAddLabel() : "+" }; }
  // "Ich muss Mama anrufen" -> "Mama anrufen"
  var CUT = {
    de: /^(ich|wir) \S+ (zum |zur |beim |mit )?/i, en: /^(i|we|i'm|i've|we're|we've) ((have|need|got|going) (to )?|must |am |are )?(go to )?(the )?/i, el: /^(πρέπει να|έχω να) (πάω )?(στον |στην |στο )?/i,
    es: /^((tengo|tenemos) que|debo|voy a|vamos a) (ir )?(al |a la )?/i, fr: /^(je dois|nous devons|on doit|je vais|nous allons|j'ai) (aller )?(au |à la |chez )?/i, it: /^(devo|dobbiamo) (andare )?(dal |dalla |al |alla )?/i,
    nl: /^(ik|wij|we) \S+ (naar )?(de |het )?/i, pl: /^(muszę|musimy) (iść )?(do )?/i, pt: /^((tenho|temos) (de|que)|devo) (ir )?(ao |à )?/i, tr: /\s*(gitmem lazım|gitmem gerek|gitmem gerekiyor|gitmeliyim|gideceğim)$/i
  };
  function bare(title) {
    var x = title.replace(CUT[LANG], "").trim();
    return x.length > 2 ? x.charAt(0).toLocaleUpperCase(LANG) + x.slice(1) : title;
  }
  // "Um 10 Uhr" nach "Soll ich das eintragen?"
  function clock(text, q, X) {
    var last = window.livoLast, o = last && last.offer;
    if (!o || !o.draft || Date.now() - last.at > 600000 || q.split(" ").length > 6) return null;
    var x = typeof extract === "function" ? extract(String(text)) : null;
    if (!x || !x.time || x.date || String(x.rest || "").replace(/[^\p{L}\d]/gu, "").length > 3) return null;
    var d = Object.assign({}, o.draft, { time: x.time });
    offer(d, o.said + ", " + text); window.livoGo = "open";
    return { t: X.ok.replace("{t}", d.title).replace("{w}", when(d)) };
  }
  // "Ich muss am Freitag zum Zahnarzt": keine Frage und kein Befehl - anbieten, es einzutragen. Nur ab morgen oder mit
  // Uhrzeit ("Ich habe heute schlecht geschlafen" ist kein Termin)
  function told(text, q, X) {
    if (/[?¿]/.test(text) || /;\s*$/.test(text) || NOT.test(q) || !new RegExp(X.i).test(q + (LANG === "tr" ? "" : " ")) || typeof draftFrom !== "function") return null;
    var F = K().free();
    if (F.q.test(q)) return null; // "Ich habe morgen frei"
    var d = draftFrom(text);
    if (!d || !d.due || !d.title || d.title.length < 3 || d.due < toISO(today()) || (d.due === toISO(today()) && !d.time)) return null;
    d.title = bare(d.title);
    offer(d, text);
    return { t: X.q.replace("{t}", d.title).replace("{w}", when(d)) + (d.time ? X.q0 : X.q1) };
  }
  // "Lösche den Friseur", "Verschiebe den Zahnarzt auf Dienstag" (help.js hat den Befehl erkannt): genau ein Termin passt
  window.livoChange = function (text, s, help) {
    var X = W[LANG], it = help.hits, d = null, x = null, set = null;
    if (!X || !/^(del|change)$/.test(help.k)) return null;
    try { x = extract(String(text)); } catch (e) { x = null; }
    if (it.length !== 1) { // Titel steht nicht wörtlich im Satz: ohne Befehl, Tag und Füllwörter suchen ("Lösche alle Termine" passt auf nichts)
      var kit = window.livoHelpKit, yu = kit && kit.use() && kit.use().you, bare = function (v) { v = flat(K().simple(v)); return (yu ? v.replace(yu, " ") : v).trim(); }; // "Can you delete appointments?": ohne "can you"
      var m = use(), ws = bare(x && x.rest || text).split(" "), verb = bare(text).split(" ")[LANG === "tr" ? "pop" : "shift"]();
      ws = ws.filter(function (w) { return w !== verb && w.length > 2 && !m.g[w] && !m.noun.test(w); });
      if (LANG === "tr") ws = ws.map(function (w) { return w.length > 5 ? w.replace(/y?[iu]$/, "") : w; }); // "dişçiyi"
      it = ws.length ? K().whenHits(ws.join(" ")) || [] : [];
      if (it.length !== 1) return null;
    }
    it = it[0];
    var name = K().title(it), at = when(it);
    if (help.k === "del") {
      window.livoOffer = { show: it.id, label: t("delete") }; window.livoGo = "open";
      return { t: X.rm.replace("{t}", name).replace("{w}", at).replace("{del}", t("delete")) };
    }
    if (x && x.date) {
      d = x.date;
      if (x.noYear && d < today()) { d = new Date(d); d.setFullYear(d.getFullYear() + 1); }
      set = { due: toISO(d) };
    }
    if (x && x.time) { set = set || {}; set.time = x.time; }
    window.livoOffer = { edit: it.id, set: set, label: t("edit") }; window.livoGo = "open";
    return { t: (set ? X.nd : X.ed).replace("{t}", name).replace("{w}", set ? when(Object.assign({}, it, set)) : at) };
  };
  // "Wann ist Ostern?" - "Erinnere mich daran": Name und Tag aus der letzten Antwort. Steht der Termin schon in der Liste oder fehlt der Tag, sagt Livo das
  var DARAN = /^(und |and |και |y |et |e |en |a |i |peki )?((kannst du mich |bitte )?(erinner\S* mich (bitte )?(daran|dran)|(daran |dran )?erinnern)( bitte)?|(can you |please )?remind me( (of|about) (it|that))?( please)?|((υπεν)?θυμισε|μπορεισ να) (το μου|μου το( θυμισεισ)?)|(me lo recuerdas|recuerdame ?lo|puedes recordarmelo)|(rappel\S*[- ]le[- ]moi|tu peux me le rappeler|vous pouvez me le rappeler)|(ricordamelo|me lo ricordi|puoi ricordarmelo)|(kun je me (daar)?(aan|eraan) herinneren|herinner me (er ?aan|daaraan))|(przypomnij mi( o tym)?|przypomnisz mi( o tym)?)|(lembr\S*[- ]me d?iss?o|me lembr\S* d?isso|pode lembrar[- ]me( disso)?|lembr\S*[- ]mo)|(bunu )?(bana )?(bunu )?hatirlat(ir misin)?)$/;
  var DAR = {
    de: ["Das steht schon in deiner Liste. Ich erinnere dich rechtzeitig davor.", "Gern, sag mir noch, woran und wann. Zum Beispiel: „Erinnere mich am 5. Mai an Mamas Geburtstag.“"],
    en: ["That's already in your list. I'll remind you in good time.", "Sure, just tell me what and when. For example: “Remind me on 5 May about Mum's birthday.”"],
    el: ["Είναι ήδη στη λίστα σου. Θα σου το θυμίσω εγκαίρως.", "Ευχαρίστως, πες μου μόνο τι και πότε. Για παράδειγμα: «Θύμισέ μου στις 5 Μαΐου τα γενέθλια της μαμάς.»"],
    es: ["Eso ya está en tu lista. Te lo recordaré a tiempo.", "Claro, dime solo qué y cuándo. Por ejemplo: “Recuérdame el 5 de mayo el cumpleaños de mamá.”"],
    fr: ["C'est déjà dans votre liste. Je vous le rappellerai à temps.", "Volontiers, dites-moi juste quoi et quand. Par exemple : « Rappelle-moi le 5 mai l'anniversaire de maman. »"],
    it: ["È già nella tua lista. Te lo ricordo in tempo.", "Volentieri, dimmi solo cosa e quando. Per esempio: “Ricordami il 5 maggio il compleanno di mamma.”"],
    nl: ["Dat staat al in je lijst. Ik herinner je er op tijd aan.", "Graag, zeg nog even wat en wanneer. Bijvoorbeeld: “Herinner me op 5 mei aan mama's verjaardag.”"],
    pl: ["To już jest na twojej liście. Przypomnę ci w porę.", "Chętnie, powiedz tylko o czym i kiedy. Na przykład: „Przypomnij mi 5 maja o urodzinach mamy”."],
    pt: ["Isso já está na sua lista. Vou lembrar-lhe a tempo.", "Claro, diga só o quê e quando. Por exemplo: “Lembra-me no dia 5 de maio do aniversário da mãe.”"],
    tr: ["Bu zaten listende. Zamanında hatırlatırım.", "Tabii, sadece neyi ve ne zaman olduğunu söyle. Örneğin: “5 Mayıs'ta bana annemin doğum gününü hatırlat.”"]
  };
  function daran(q, X) {
    var D = DAR[LANG], a = window.livoLast, m, x, n, d;
    if (!D || !DARAN.test(q.replace(/[?!.]+$/, "").trim())) return null;
    if (!a || !a.t || Date.now() - a.at > 300000) return { t: D[1] };
    m = /\d{1,2}(?!\d)[^\d,]{2,18}20\d\d/.exec(a.t);
    if (a.kind === "own" || a.kind === "item") return { t: D[m || /\d/.test(a.t) ? 0 : 1] };
    if (!m || a.kind !== "fact") return { t: D[1] };
    try { x = extract(m[0]); } catch (e) { x = null; }
    n = String(a.t).split(/[:,–(]|\s(?=\d)| (?:ist|sind|war|is|are|was|es|son|est|è|é|jest|είναι|zijn) /)[0].trim().replace(LANG === "el" ? /^(Ο|Η|Το|Τα|Οι) /i : LANG === "es" ? /^(El|La|Los|Las) /i : LANG === "pt" ? /^(O|A|Os|As) /i : /^$/, "");
    if (!x || !x.date || toISO(x.date) <= toISO(today()) || n.length < 3 || /\d/.test(n) || n.split(" ").length > 5) return { t: D[1] };
    try { d = draftFrom(n); } catch (e) { d = null; }
    d = Object.assign(d || {}, { title: n.charAt(0).toLocaleUpperCase(LANG) + n.slice(1), due: toISO(x.date) });
    offer(d, n); window.livoGo = "open";
    return { t: X.ok.replace("{t}", d.title).replace("{w}", when(d)) };
  }
  function remind(text, q, X) {
    if (NOT.test(q) || typeof draftFrom !== "function") return null;
    var say = String(text).trim(), put = false;
    if (X.ask[0].test(say)) say = say.replace(X.ask[0], X.ask[1]).replace(/[ ?;.!]+$/, "");
    else if (!REMIND.test(q)) {
      var m = /[?¿;]/.test(say) ? null : X.put.exec(say);
      if (!m) return null;
      say = m[1]; put = true;
    }
    var d = null;
    try { d = draftFrom(say); } catch (e) { d = null; }
    if (!d || !d.title || (put && !d.due)) return null;
    if (LANG === "tr") d.title = d.title.replace(/^bana /i, "").replace(/^./, function (c) { return c.toLocaleUpperCase("tr"); });
    offer(d, say); window.livoGo = "open";
    return { t: (d.due ? X.ok : X.no).replace("{t}", d.title).replace("{w}", when(d)) };
  }
  // Besteht die Frage nur aus einem Sammelwort ("Dokument", "Auto", "Arzt") und Füllwörtern? Dann die Vorlagen dazu
  window.livoGroup = function (s, stops) {
    var m = use(), X = W[LANG], no = {}, kinds = {}, n = 0;
    if (!m) return null;
    (stops + " " + X.x).split(" ").forEach(function (w) { no[flat(K().plain(w))] = 1; });
    var rest = flat(s).split(/[^\p{L}\d-]+/u).filter(function (w) { return w && !no[w] && !m.g[w]; });
    if (!rest.length || !rest.every(function (w) { return ["doc", "car", "med"].some(function (k) { if (m[k].test(w)) { if (!kinds[k]) { kinds[k] = 1; n++; } return true; } return false; }); })) return null;
    return n === 1 ? { kind: Object.keys(kinds)[0], tpl: TPL[Object.keys(kinds)[0]] } : null;
  };
})();
