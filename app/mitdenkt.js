// heylivo: "Frag Livo - der mitdenkt" (seit 31.12.2026). Rechnet nur auf dem Gerät.
//   "Ich muss nächste Woche zum Arzt"        -> "Soll ich daraus einen Termin machen?" -> Tag und Uhrzeit -> "Soll ich das speichern?" -> "Ja"
//   "Ich kann morgen nicht zum Zahnarzt"     -> eigenen Termin finden -> neuer Tag -> bestätigen -> ändern
//   "Der Termin wurde abgesagt"              -> löschen, "Ich habe die Rechnung bezahlt" -> erledigt, "Mein TÜV läuft bald ab" -> Ablaufdatum merken
//   "Wie oft muss ich zum Zahnarzt?"         -> Antwort und darunter "Soll ich dich an den nächsten Zahnarztbesuch erinnern?" (zusatz)
// Nichts wird ohne "Ja" gespeichert, geändert oder gelöscht. Danach gibt es "Rückgängig". Geändert wird nur in heylivo, nie in der Praxis.
// greeting.js: livoAnswer fragt zuerst antwort(); app.js zeigt window.livoKnoepfe als Knöpfe unter der Rückfrage.
// Texte und Wörter je Sprache in L. Fehlt eine Sprache, bleibt dort alles wie bisher.
(function () {
  "use strict";
  var MIN = 60000, D = null, LAST = null, ZUS = null, OFT = false; // D = laufendes Gespräch, LAST = letzte Änderung (Rückgängig), ZUS = Angebot nach einer Wissensantwort
  var L = {
    de: {
      ja: /^(ja|jo|jep|jap|jawohl|klar|gern|gerne|ok|okay|passt|stimmt|richtig|genau|unbedingt|bitte|speichern|speicher es|speichere es|bestatigen|mach das|mach es|tu das|einverstanden|in ordnung|auf jeden fall|alles klar|perfekt|super|erledigt)( (ja|bitte|gern|gerne|erinnern|erinnere mich|danke|klar|genau|stimmt|passt|speichern|speicher es|speichere es|loschen|losche es|losch es|losch ihn|losche ihn|mach das|mach es|tu das|so|das|ist|richtig|eintragen|trag es ein|trag ihn ein|verschieben|verschieb ihn|verschiebe ihn|soll|sollst|du|erledigt|fertig|weg|andern|merken))*$/,
      nein: /^(nein|ne|nee|no|abbrechen|abbruch|stopp|stop|lass|lass es|lass das|lieber nicht|doch nicht|nicht notig|nicht jetzt|jetzt nicht|spater|egal|vergiss es|behalten|termin behalten|noch nicht|brauch ich nicht|brauche ich nicht|muss nicht sein|lass mal|so lassen)( (danke|nein|nicht|lieber|sein|mal|bitte|behalten|termin|abbrechen|jetzt|doch|den|ihn|so|lassen|notig|gut))*$/,
      zurueck: /^(bitte )?(ruckgangig|(mach|mache) (das|es|den termin|die anderung) (bitte )?(wieder )?ruckgangig|ruckgangig machen|das war falsch,? ?ruckgangig|zuruck ?nehmen|nimm das zuruck)( bitte)?$/,
      weissnicht: /^(das )?(weiss|weiß) (ich )?(das )?(noch )?(nicht|nich)( genau)?$|^(keine ahnung|noch offen|noch unklar|steht noch nicht fest)$/,
      ohne: /^(ohne|ohne uhrzeit|ohne zeit|keine|keine uhrzeit|egal|ganztagig|den ganzen tag|irgendwann|(weiss|weiß) ich (noch )?nicht|(die )?uhrzeit (weiss|weiß) ich (noch )?nicht|noch offen)$/,
      frage: /^(und )?(wie|was|wann|wo|wohin|woher|wer|wem|wen|warum|wieso|weshalb|welche[rnms]?|kann ich|kann man|kannst du|darf|gibt|ist|sind|hat|muss ich|soll ich|brauche ich) /,
      vorab: function (t) { return t.replace(/(\d{1,2}) uhr (\d{2})(?!\d)/gi, "$1:$2 Uhr"); }, nurTag: /(?:^|\s)(?:am|den|der|ab dem|zum)\s+(\d{1,2})\.?(?=\s|$)(?!\.?\s*(?:uhr|tag|woche|monat|januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember))/i, monat: /(nachsten|kommenden) monat/,
      vage: /(^| )(((ubernachste|nachste|kommende|diese|dieser|nachster|der nachsten|den nachsten) (woche|wochen|tagen|zeit))|((nachsten|diesen|kommenden) monat)|bald|demnachst|irgendwann|die tage)( |$)/,
      tag: /(^| )(montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sonntag|heute|morgen|ubermorgen|\d+)/,
      woche2: /ubernachste/, woche1: /(nachste|kommende) woche/,
      nicht: /(^| )(nicht|nie|keine?n?|kein)( |$)/,
      zahlUhr: /^(?:so |um |gegen |ca |ungefahr |ab )*(\d{1,2})(?:[ :.]?(\d\d))?(?: uhr)?(?: (\d\d))?( bitte)?$/,
      // Neu
      befehl: /^(bitte |livo |hey livo |und )*(erinnere? mich|kannst du mich|konntest du mich|wurdest du mich|trag\S* |notier\S* |merk\S* dir )/,
      erinnern: /erinner/,
      start: /^(ja )?((ich (hab|habe|hatte) )?(da )?(noch )?(einen|eine|was|etwas)? ?neue[nsr]? (termin|erinnerung|termine|erinnerungen|frist)|(neuer |neue )?(termin|erinnerung) (eintragen|anlegen|hinzufugen|erstellen|speichern)|ich (mochte|will|wurde gern|wurde gerne) (gern |gerne )?(einen|eine|was|etwas) ?(neuen |neue )?(termin|erinnerung)? ?(eintragen|anlegen|hinzufugen|erstellen|speichern|machen)|trag\S* (bitte )?(mir )?(bitte )?(einen|eine) (neuen |neue )?(termin|erinnerung) ein|erinner\S* mich( bitte)?( mal)?( an (was|etwas))?|(kannst|konntest) du mich (bitte )?(an (was|etwas) )?erinnern)( bitte)?$/,
      // "Kann ich hier einen neuen Termin anlegen?", "Wie mache ich einen Termin?": gleich hier anfangen
      wieNeu: /^(und |also |ok |livo )*((kann|konnte|darf) (ich|man)|(wie|wo) (kann|konnte) (ich|man)|(wie|wo) (lege|leg|mache|mach|trage|trag|erstelle|erstell|speichere|speicher) (ich|man)|kannst du|konntest du)( mir| fur mich)?( hier| bei dir| bei livo| mit dir| in der app| jetzt| auch)*( einen| eine| nen)?( neuen| neue| weiteren)? (termin|erinnerung)( hier| bei dir| jetzt)*( anlegen| an| ein| eintragen| hinzufugen| erstellen| speichern| machen| planen)?$/,
      // "Trag Zahnarzt am Freitag um 10 ein", "Neuer Termin: Friseur morgen um 9": [davor, dahinter, Wort "Termin"]
      eintr: [/^\s*(bitte\s+|livo,?\s+|hey livo,?\s+|und\s+|dann\s+|kannst du\s+|könntest du\s+|koenntest du\s+|ich (?:möchte|moechte|will|würde gern|würde gerne)\s+)*(?:(?:trage?|notiere?|speichere?|merke? dir|lege?)\s+|(?=.*\s(?:eintragen|anlegen|notieren|speichern|hinzufügen|hinzufuegen)[\s.!?]*$)|(?=(?:neuer?|neuen)\s+(?:termin|erinnerung)[\s:]))(?:mir\s+|bitte\s+|mal\s+|noch\s+)*/i, /\s+(ein|an|eintragen|anlegen|notieren|speichern|hinzufügen|hinzufuegen)[\s.!?]*$/i, /^(?:einen?\s+|den\s+|die\s+)?(?:neue[nr]?\s+)?(?:termin|erinnerung)[\s:,]*(?:für(?:\s+den|\s+die|\s+das)?\s+|fuer\s+)?/i],
      mehrere: /(^| )(termine|erinnerungen|geburtstage|fristen)( |$)/,
      wieUm: /^(und |also |livo )*(((wie|wo) )?(kann|konnte) (ich|man)( hier)? (einen|meinen|den|diesen) termin( hier)? (verschieben|andern|verlegen|bearbeiten)|(wie|wo) (verschiebe?|andere?|verlege?|bearbeite?) (ich|man)( hier)? (einen|meinen|den|diesen) termin( hier)?)$/,
      wieWeg: /^(und |also |livo )*(((wie|wo) )?(kann|konnte) (ich|man)( hier)? (einen|meinen|den|diesen) termin( hier)? (loschen|entfernen|absagen)|(wie|wo) (losche?|entferne?) (ich|man)( hier)? (einen|meinen|den|diesen) termin( hier)?)$/,
      // Wiederholung: "10-mal", "immer am Monatsende", "soll sich wiederholen" (steht im Originaltext, wird herausgeschnitten)
      mal: /(^|\s)(?:insgesamt |genau |nur |noch )?(\d{1,3}|zwei|drei|vier|fünf|fuenf|sechs|sieben|acht|neun|zehn|elf|zwölf|zwoelf|zwanzig)(?:\s*-?\s*mal)(?=[\s,.!?]|$)/i,
      monate: /(^|\s)(?:für |fuer |über |ueber |die nächsten |die naechsten )?(\d{1,3}|zwei|drei|vier|fünf|fuenf|sechs|sieben|acht|neun|zehn|elf|zwölf|zwoelf|zwanzig) monate(?: lang)?(?=[\s,.!?]|$)/i,
      malZahl: { zwei: 2, drei: 3, vier: 4, funf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwolf: 12, zwanzig: 20 },
      mende: /(^|\s)(?:(?:und\s+)?(?:zwar\s+)?(?:immer|jeweils|stets)\s+)?(?:(?:am|zum|an|ans)\s+)?(?:(?:jedem|jeden|jedes)\s+)?(?:(?:dem\s+|den\s+)?letzten\s+tag(?:e)?(?:\s+(?:des|im|vom|jedes|jeden|eines))?(?:\s+jede[ns])?\s+monats?|monatsende|monatsletzten?|ende\s+(?:des|vom|jedes|jeden|eines)\s+monats?|ende\s+(?:im\s+)?monat|letzten\s+(?:des|im|jedes)\s+monats?)(?:\s+jeden\s+monat)?(?=[\s,.!?]|$)/i,
      wdh: /(^|\s)(?:(?:der|die|das|er|es|sie)\s+)?(?:(?:soll|sollen|sollte)\s+)?(?:sich\s+)?(?:(?:soll|sollen|sollte)\s+)?(?:(?:jeden monat|jede woche|jedes jahr|monatlich|wöchentlich|woechentlich|jährlich|jaehrlich)\s+)?(?:wiederhol+\p{L}*|wiederkehrend\p{L}*|regelmäßig\p{L}*|regelmaessig\p{L}*)(?:\s+(?:sich|soll|sollen|sollte|wird|werden))*(?=[\s,.!?]|$)/iu,
      wdhRest: /(^|\s)(?:(?:der|die|das),?\s+)?(?:(?:soll|sollte)\s+)?sich(?:\s+(?:soll|sollte))?(?=[\s,.!?]|$)/gi, wdhNeu: /(^| )(einen|neuen|neuer|eintragen|trag\S*|mach\S*|bitte) /,
      takte: [[/tag|taglich/, 0, 1], [/woche|wochentlich/, 0, 7], [/monat/, 1, 0], [/jahr/, 12, 0]],
      keinTermin: /(^| )(wetter|regen|regnet|sonne|schnee|temperatur|flug|fluge|zug|bus|spiel|film|fernsehen|offen|geoffnet|geschlossen|uhrzeit|zeitzone|wecker|timer|alarm)( |$)/,
      aendern: /^(ja )?ich (mochte|will|muss|wurde gern|wurde gerne) (gern |gerne )?(was|etwas|einen termin|meinen termin|eine erinnerung|den termin) (andern|verschieben|verlegen)$|^(einen )?termin (verschieben|andern|verlegen)$/,
      // kurze Antworten auf die Begrüßung "Gibt es etwas Neues zu planen oder möchtest du … verschieben, ändern oder löschen?"
      einen: /(^| )(einen|eine|was|etwas) /,
      kurzUm: /^(ja )?(bitte )?(einen termin |termin |was |etwas )?(verschieben|andern|verlegen)( bitte)?$/, kurzWeg: /^(ja )?(bitte )?(ich (mochte|will|muss) )?(einen termin |termin |was |etwas )?loschen( bitte)?$/, kurzNeu: /^(ja )?(bitte )?(ich (mochte|will) )?(es gibt )?(was |etwas |einen termin |einen neuen termin )?(neues|neue|neu|planen|neues planen|eintragen)( bitte)?$/,
      ich: /^(und |also |ach |oh |ah |mist |livo |hallo |leider |ubrigens )*((ich|wir) (muss|mussen|hab|habe|haben|soll|sollen|sollte|gehe|gehen|treffe|treffen|fahre|fahren|fliege|fliegen|bekomme|bekommen|kriege)|(\S+ ){1,6}(muss|mussen|hab|habe|haben|soll|sollte|gehe|treffe|fahre|fliege|bekomme|kriege) (ich|wir)) /,
      frei: /(^| )(frei|hunger|durst|angst|lust|schmerzen|\S*schmerzen|fieber|geschlafen|gegessen|getrunken|langeweile|nichts|geburtstag|zeit|gestern|fruher|seit|damals|immer|oft|manchmal|standig|dauernd|jeden|jede|jedes|weinen|lachen|niesen|husten|kotzen|spucken|arbeiten|aufstehen|pinkeln|pipi|klo|toilette|sterben)( |$)/,
      muss: /^(und |also |ach |oh |livo |ubrigens )*(ich|wir) (muss|mussen|sollte|sollten) /,
      tun: /(^| )(anrufen|zuruckrufen|bezahlen|zahlen|uberweisen|erneuern|verlangern|kundigen|abholen|abgeben|besorgen|kaufen|einkaufen|schicken|abschicken|zuruckgeben|zuruckschicken|zuruckbringen|bringen|wegbringen|holen|buchen|beantragen|anmelden|abmelden|ummelden|vereinbaren|ausmachen|mitnehmen|mitbringen|giessen|rausbringen|rausstellen|reparieren|wechseln|tauschen|umtauschen|einreichen|ausfullen|unterschreiben|vorbeibringen|vorbereiten|impfen|bestellen|prufen lassen|checken lassen|machen lassen|schneiden lassen|reinigen lassen|waschen lassen|aufladen|absagen|zusagen|gratulieren|nehmen|aussaen|schneiden|entluften|entkalken|futtern)( gehen)?$|(^| )\S+n lassen$/,
      allein: /^(kundigen|zahlen|bezahlen|nehmen|holen|bringen|wechseln|schneiden|anmelden|abmelden)$/,
      oft: /^(und )?(wie oft|wie haufig|wann|bis wann|ab wann|in welchen abstanden|in welchem abstand) /,
      reise: /(^| )(urlaub|ferien|verreis\S*|flieg\S*|reise|reisen)( |$)/,
      zum: /(^| )(zum|zur|beim|bei der|bei meinem|bei meiner|zu meinem|zu meiner) (\S+ )?(\S*arzt|\S*arztin|friseur\S*|frisor\S*|doktor|tuv|werkstatt|bank|amt|\S*amt|krankenhaus|klinik|apotheke|post|impfung|\S*untersuchung|vorsorge|blutabnahme|physiotherapie|massage|therapie|optiker|\S*loge|\S*login|steuerberater\S*|anwalt|notar|elternabend|elternsprechtag|vorstellungsgesprach|prufung|kosmetik\S*|nagelstudio|behorde|botschaft|konsulat|zulassungsstelle|burgerburo|burgeramt)( |$)/,
      vergess: /(nicht|nie) (zu )?vergessen$|^(ich |wir )?(darf|will|mochte|muss) .*nicht vergessen/,
      weg: [/(^|\s)(nicht|nie)\s+(zu\s+)?vergessen(?=[\s,.!]|$),?/i, /^,\s*/, /^\d{1,2}\.\s+/, /^(früh|morgens|vormittags?|mittags?|nachmittags?|abends?|nachts?)\s+(?=\S)/i, /^ich\s+(?!(muss|hab|habe|soll|sollte|gehe|treffe|fahre|fliege|bekomme|kriege|darf|will|wollte|möchte)(\s|$))/i, /^(und |also |ach |oh |livo |ubrigens |bitte |ja )+/i, /^(ich|wir)\s+(muss|müssen|hab|habe|haben|soll|sollen|sollte|gehe|gehen|treffe|treffen|fahre|fahren|fliege|fliegen|bekomme|bekommen|kriege|darf|dürfen|will|wollte|möchte)\s+/i, /^(muss|müssen|hab|habe|haben|soll|sollte|gehe|treffe|fahre|fliege|bekomme|kriege)\s+(ich|wir)\s+/i,
        /\s*(nicht|nie)\s+(zu\s+)?vergessen\s*$/i, /(^|\s)(noch|unbedingt|dringend|mal|bitte|leider|wieder|endlich|dann|eigentlich|wohl|bald|demnächst|irgendwann|auch|schon|nächste\s+woche|kommende\s+woche|diese\s+woche|übernächste\s+woche|nächsten\s+monat|diesen\s+monat|in\s+den\s+nächsten\s+(tagen|wochen)|die\s+tage)(?=\s|$)/gi,
        /^(einen?|den|ein|meinen)\s+(\S+\s+)?termin\s+(beim?|zum|zur|mit|in|im|an|am)\s+/i, /^(zum|zur|beim|bei|ins|in\s+den|in\s+die|mit)\s+/i, /^(meinen|meine|mein|meinem|meiner|den|die|das|dem|der|einen|eine|ein|einem|einer|unseren|unsere|unser)\s+/i, /\s+(gehen|hin|hingehen|haben)$/i, /(^|\s)zu\s+(?=\S+$)/i],
      tfall: [/^einen?\s+termin$/i, "Termin"],
      // Verschieben
      kannnicht: /^(und |also |ach |oh |mist |livo |leider |nein |ich glaube |tut mir leid )*((ich|wir) (kann|konnen|schaffe|schaff|schaffen|komme|kommen) .*(^| )(nicht|nich)( |$)|\S+ (\S+ )?(kann|schaffe|schaff) ich (es |das |den \S+ |leider )*(nicht|nich)|(ich|wir) (bin|sind) .*verhindert|(mir|uns) ist (leider )?(was|etwas) dazwischen ?gekommen|.*(mir|uns|termin) .*passt (\S+ )*?(nicht|nich)( mehr)?$|passt (mir|uns) .*(nicht|nich)( mehr)?$|(mir|uns) passt .*(nicht|nich)( mehr)?$)/,
      schieb: /^(bitte |livo |kannst du |konntest du |konnen wir |konnten wir |und |dann |ich (mochte|will|muss) )*(verschieb\S*|verleg\S*) |^(bitte |livo |kannst du |konntest du |konnen wir |konnten wir |und |ich (mochte|will|muss|wurde gern|wurde gerne) )+.* (verschieben|verlegen|umlegen)$|^(den |die |das |meinen |meine |mein )?\S+ (verschieben|verlegen)$/,
      // "Können wir diesen (Termin) ändern?", "Kann ich ihn absagen?" - Bitte um eine Änderung an dem Termin, von dem gerade die Rede war
      kannIch: /^(und |also |ok |dann )*(kann|konnte|darf|konnen|konnten|durfen) (ich|wir|man) (?=(bitte |auch |vielleicht |doch |noch |jetzt )*(dies\S*|den|die|das|ihn|es|sie|meinen|meine|mein|unseren) (\S+ )*?(verschieben|verlegen|umlegen|andern|umandern|abandern|loschen|entfernen|streichen|absagen)( |$))/,
      aend: /^(bitte |livo |und |dann |also |ok |ja )*(ander|andere) (?!mein leben)|^(bitte |livo |kannst du |konntest du |konnen wir |konnten wir |lass uns |und |dann |also |ich (mochte|will|muss|wurde gern|wurde gerne) |wir (mochten|wollen|mussen) )*(.* )?(andern|umandern|abandern)( bitte)?$|^(dies\S*|den|ihn|das|es) (termin )?(mochte|will|muss|wurde) ich (gern |gerne )?(noch )?(andern|verschieben|verlegen)$/,
      dies: /(^| )(dies\S*|den|ihn|es|das|die|sie|der)( |$)/,
      absag2: /^(bitte |und |dann |ich (mochte|will|muss) |wir (mussen|mochten|wollen) |konnen wir |lass uns |kannst du )*(dies\S*|den|ihn|es|das|die|meinen|unseren)( \S+){0,2} absagen$/,
      um: /(?:^| )(um )?(eine halbe|eine|einen|ein|zwei|drei|vier|funf|\d+) (minuten|stunden?|tage?|wochen?)( spater| fruher| nach hinten| nach vorne?| vorher| vorverlegen)?( |$)/, frueher: /fruher|nach vorn|vorher|vorverleg/, einheit: { m: /minut/, h: /stund/, d: /tag/ },
      boden: /verleg/,
      wurdeschieb: /(^| )(wurde|ist|wird|wurden|hat|haben) .*(verschoben|verlegt)( worden)?$/,
      // Löschen
      absage: /(^| )(abgesagt|storniert|ausgefallen|gecancelt)( worden)?$|(fallt|fallen) (\S+ )*?(aus|weg|flach)$|findet (doch )?nicht statt$|^(den |die |das |meinen |meine |mein )?\S+ absagen$/,
      loesch: /^(bitte |livo |kannst du |konntest du |und |dann )*(losch\S*|entfern\S*|streich\S*) |^(bitte |kannst du |konntest du |ich (mochte|will) )*.* (loschen|entfernen|streichen)$/,
      alle: /(^| )(alle|alles|samtliche|konto|account|name|namen|app|daten|cookies|verlauf|foto|fotos|bilder|app|mail|mails|nachricht\S*|cache|gespeichert\S*)( |$)/,
      // Erledigt
      erledigt: /^(ich|wir) (hab|habe|haben) .*(bezahlt|erledigt|abgegeben|gekundigt|verlangert|uberwiesen|eingereicht|abgeholt|erneuert|gewechselt|angerufen|abgeschickt|gemacht)$|^(hak|hake) .* ab$| (abhaken|abgehakt)$|(^| )(ist|sind|schon) (schon |bereits |jetzt )?(erledigt|bezahlt|abgehakt|uberwiesen)$|^(ich|wir) (war|waren) (schon |gerade |heute |gestern |bereits )*(beim|bei|zum|zur) /,
      // Läuft ab
      ablauf: /^(und |also |oh |ach |livo )*(mein|meine|unser|unsere|der|die|das) .*(lauft|laufen|wird|ist) (\S+ )*?(ab|fallig|abgelaufen|ungultig)$/,
      abl2: / ab$/,
      vorher: /erinner\S* mich (bitte )?(daran |dran )?(schon )?(ein\S*|zwei|drei|vier|funf|\d+) (tag|tage|woche|wochen) (vorher|davor|fruher)/, zahlen: { ein: 1, einen: 1, eine: 1, zwei: 2, drei: 3, vier: 4, funf: 5 },
      fuell: "ich wir mir uns mich es das den dem der die ihn sie er mein meine meinen meinem meiner unser unsere unseren kann kannst konnen konntest schaffe schaff schaffen komme kommen gehen gehe hingehen hin nicht nich leider doch mehr zum zur beim bei zu im in am an auf um von vom fur mit ab einen eine ein bitte livo hey und also ach oh mist nein ja glaube tut leid passt ist was etwas dazwischengekommen dazwischen gekommen bin sind verhindert wurde wurden worden wird hat haben hab habe verschoben verlegt verschieben verschiebe verschieb verlegen verlege verleg umlegen mochte will muss wurde gern gerne abgesagt storniert ausgefallen gecancelt fallt fallen aus weg flach findet statt losche losch loschen lösch entferne entfern entfernen streiche streich streichen du schon gerade bereits jetzt noch war waren erledigt bezahlt abgegeben gekundigt verlangert uberwiesen eingereicht abgeholt erneuert gewechselt angerufen abgeschickt gemacht hak hake abhaken abgehakt dann heute morgen gestern ubermorgen uhr nachste nachsten nachster woche monat lauft laufen fallig abgelaufen ungultig bald demnachst montag dienstag mittwoch donnerstag freitag samstag sonnabend sonntag fruh vormittag nachmittag abend mittag wieder mal so ganz brauche einfach wahrnehmen einhalten halten wir uns absagen nach diesen dieser dieses diese diesem dies andern andere ander anderen anderer umandern abandern konnten konnte darf durfen lass wollen mochten man vielleicht spater fruher tag datum uhrzeit zeit hinten vorne vorn stunde stunden minuten tage wochen halbe zwei drei vier funf ok ja",
      reiseVor: ["nach ", "Reise "], allg: /^(termin|termine|terminen|verabredung|frist|eintrag|erinnerung|treffen)$/, ende: /(termin|besuch|untersuchung|kontrolle)$/,
      syn: { arzt: "arzttermin zahnarzt kinderarzt checkup", doktor: "arzttermin", auto: "tuev inspektion kfzversicherung reifen", ausweis: "personalausweis", perso: "personalausweis", pass: "reisepass", tuv: "tuev", werkstatt: "inspektion", urlaub: "reise", steuern: "steuer", steuererklarung: "steuer", geburtstag: "geburtstag" },
      extern: /arzt|praxis|friseur|frisor|werkstatt|amt|behorde|massage|physio|therapie|kosmetik|klinik|notar|anwalt|berater|optiker|tuv/, extTpl: { arzttermin: 1, zahnarzt: 1, kinderarzt: 1, checkup: 1, tetanus: 1, behoerde: 1, inspektion: 1, reifen: 1, tuev: 1 },
      heute: "heute", morgen: "morgen", am: "am {d}",
      B: { ja: "Ja", nein: "Nein, danke", erinnern: "Ja, erinnern", speichern: "Ja, speichern", abbrechen: "Abbrechen", ohne: "Ohne Uhrzeit", schieb: "Verschieben", behalten: "Termin behalten", weg: "Ja, löschen", lass: "Behalten", undo: "Rückgängig", stimmt: "Ja, stimmt", aendern: "Ändern", fertig: "Ja, erledigt" },
      T: {
        takt: "In welchem Abstand soll sich das wiederholen?", takte: ["Jede Woche", "Jeden Monat", "Jedes Jahr"], immerEnde: ", danach immer am Monatsende", insg: ", insgesamt {n}-mal bis zum {d}", insg1: ", nur einmal",
        wieder: [", danach jedes Jahr", ", danach jeden Monat", ", danach alle {n} Monate", ", danach alle {n} Jahre", ", danach jede Woche", ", danach jeden Tag", ", danach alle {n} Tage", ", danach alle {n} Wochen"],
        was: "Gern! Was steht an, und wann?", was2: "Was soll ich eintragen?", termin: "Soll ich daraus einen Termin machen? Sag mir einfach Tag und Uhrzeit.", erinnern: "Soll ich dich daran erinnern?", reise: "Soll ich mir das merken? Sag mir einfach, ab welchem Tag.", wannR: "Ab welchem Tag?",
        wannT: "An welchem Tag und um wie viel Uhr?", wannE: "Wann soll ich dich erinnern?", wannA: "Bis wann ist es gültig? Sag mir einfach das Datum.", uhr: "Um wie viel Uhr?", uhr1: "Soll ich das eintragen: {t} {w}? Sag mir dann noch die Uhrzeit.", ok: "{t} {w}. Soll ich das speichern?", vorbei: "Der Tag ist schon vorbei. Welcher Tag soll es sein?",
        kon: " Achtung, zu dieser Zeit steht schon: {t}.", nein: "Alles klar, ich speichere nichts.", neinA: "Alles klar.", spaeter: "Kein Problem. Sag mir einfach Bescheid, sobald du es weißt.", nochmal: "Das habe ich nicht verstanden. Sag zum Beispiel: Freitag um 10 Uhr.",
        speichert: "Ich speichere …", da: "Alles klar, gespeichert: {t} {w}.", erin0: " Ich erinnere dich am selben Tag.", erinUhr: " Ich erinnere dich {n} Minuten vorher.", erinV: " Ich erinnere dich rechtzeitig vorher.", glocke: " Schalte noch die Glocke ein, damit ich dich erinnern kann.",
        fehler: "Das Speichern hat leider nicht geklappt. Bitte versuch es noch einmal.", plus: "Dafür brauchst du heylivo Plus.",
        hast: "{W} steht in deiner Liste: {t}. Soll ich das verschieben?", gibtsJahr: "Den {d} gibt es {y} nicht. Welcher Tag soll es sein?", gibts: "Den {d} gibt es nicht. Welcher Tag soll es sein?", wohin: "Auf welchen Tag und welche Uhrzeit?", wohinT: "{t} steht {w} in deiner Liste. Auf welchen Tag und welche Uhrzeit?", neu: "{t}, neu {w}. Soll ich das so ändern?", serie: " Das gilt auch für die nächsten Male.", geaendert: "Erledigt: {t}, jetzt {w}.", bescheid: " Sag bitte auch dort Bescheid, ich ändere es nur hier in heylivo.",
        bleibt: "Alles klar, es bleibt, wie es ist.", welcher: "Welchen Termin meinst du?", welcherM: "Welchen Termin meinst du? Du kannst auch einen anderen nennen.", nichts: "Dazu finde ich nichts in deiner Liste.", leerTag: "{W} steht nichts in deiner Liste.",
        weg: "{t} {w}. Soll ich das löschen?", wegDa: "Gelöscht: {t}.", fertig: "{t} {w}. Soll ich das als erledigt markieren?", fertigDa: "Super, erledigt: {t}.", fertigNext: "Super, erledigt. Das nächste Mal: {w}.", neuesDatum: "Super! Bis wann ist es jetzt gültig?",
        zurueck: "Rückgängig gemacht.", zurueckNix: "Es gibt gerade nichts rückgängig zu machen.", ablauf: "Soll ich mir das Ablaufdatum merken? Sag mir einfach, wann.", steht: "{t} steht {w} in deiner Liste. Stimmt das noch?", richtig: "Welches Datum ist richtig?", gut: "Gut, ich erinnere dich rechtzeitig.",
        vorher: "Gern: Ich erinnere dich {n} vorher an {t}. Soll ich das so speichern?", vorherDa: "Alles klar, ich erinnere dich {n} vorher.", tage: ["einen Tag", "{n} Tage"]
      },
      // Nach einer Wissensantwort: [Schlüssel, Frage (ohne Akzente), Vorlagen, die es schon abdecken, Angebot, Titel]
      nach: [
        ["zahnarzt", /^(wie oft|wann|in welchen abstanden) .*(zahnarzt|zahnkontrolle|zahnreinigung)/, "zahnarzt", "Soll ich dich an deinen nächsten Zahnarztbesuch erinnern?", "Zahnarzt"],
        ["tuev", /^(wie oft|wann|wie lange) .*(tuv|hauptuntersuchung)/, "tuev", "Soll ich dich an deinen nächsten TÜV erinnern?", "TÜV"],
        ["pass", /^(wie lange|wann|wie oft) .*reisepass.*(gultig|verlanger|erneuer|beantrag|lauft)/, "reisepass", "Soll ich dich an deinen Reisepass erinnern?", "Reisepass erneuern"],
        ["ausweis", /^(wie lange|wann|wie oft) .*(personalausweis|ausweis).*(gultig|verlanger|erneuer|beantrag|lauft)/, "personalausweis", "Soll ich dich an deinen Ausweis erinnern?", "Personalausweis erneuern"],
        ["impfung", /^(wie oft|wann|wie lange) .*(tetanus|impfung|impfen|auffrisch)/, "tetanus reiseimpfung", "Soll ich dich an die nächste Impfung erinnern?", "Impfung"],
        ["checkup", /^(wie oft|wann|ab wann) .*(vorsorge|check ?up|hautkrebs|blutbild|blutwerte|darmspiegelung|frauenarzt|augenarzt)/, "checkup", "Soll ich dich an deinen nächsten Termin dafür erinnern?", "Vorsorge"],
        ["reifen", /^(wann|wie oft) .*(winterreifen|sommerreifen|reifen).*(wechsel|drauf|aufzieh)/, "reifen", "Soll ich dich an den Reifenwechsel erinnern?", "Reifen wechseln"],
        ["rauchmelder", /^(wie oft|wann) .*rauchmelder/, "", "Soll ich dich an das Prüfen der Rauchmelder erinnern?", "Rauchmelder prüfen"],
        ["heizung", /^(wie oft|wann) .*(heizung|heizkorper).*(entluft|wart)/, "", "Soll ich dich daran erinnern?", "Heizung entlüften"],
        ["entkalken", /^(wie oft|wann) .*(kaffeemaschine|wasserkocher|entkalk)/, "", "Soll ich dich an das Entkalken erinnern?", "Entkalken"],
        ["wurm", /^(wie oft|wann) .*(entwurm|wurmkur)/, "", "Soll ich dich an die nächste Wurmkur erinnern?", "Wurmkur"],
        ["steuer", /^(bis wann|wann) .*steuererklarung/, "steuer", "Soll ich dich an deine Steuererklärung erinnern?", "Steuererklärung"],
        ["oel", /^(wie oft|wann) .*(olwechsel|inspektion)/, "inspektion", "Soll ich dich daran erinnern?", "Inspektion"],
        ["filter", /^(wie oft|wann) .*filter .*(wechsel|reinig|tausch)/, "", "Soll ich dich daran erinnern?", "Filter wechseln"],
        ["zahnbuerste", /^(wie oft|wann) .*zahnburste/, "", "Soll ich dich an die neue Zahnbürste erinnern?", "Neue Zahnbürste"],
        ["zeitumstellung", /^wann .*(uhr|uhren|zeit).*(umgestellt|umstellung|umstellen)/, "", "Soll ich dich daran erinnern?", "Uhren umstellen"]
      ]
    }
  };

  function X() { return typeof LANG !== "undefined" ? L[LANG] || (window.livoMitL || {})[LANG] : null; } // Deutsch hier, die anderen Sprachen in mitdenkt2.js
  function K() { return window.livoKit; }
  function n(s) { return K().simple(String(s)).replace(/ß/g, "ss").replace(/ς/g, "σ").replace(/ı/g, "i").replace(/-/g, X().neu2 ? " " : "-").replace(/ +/g, " ").trim().replace(/[?!.,;„“”"'«»()]+/g, " ").replace(/\s+/g, " ").trim(); }
  function fill(s, v) { return s.replace(/\{(\w+)\}/g, function (m, k) { return v[k] == null ? "" : v[k]; }); }
  function cap(s) { return s ? s.charAt(0).toLocaleUpperCase(LANG) + s.slice(1) : s; }
  function name(it) { return K().title(it); }
  function tagVon(iso) {
    var d = fromISO(iso), k = diffDays(today(), d), x = X();
    if (x.tagW && k !== 0 && k !== 1) return x.tagW(d, K().dayText(d, true, k > -200 && k < 300));
    return k === 0 ? x.heute : k === 1 ? x.morgen : fill(x.am, { d: K().dayText(d, true, k > -200 && k < 300) });
  }
  function wann(o) { return tagVon(o.due) + (o.time ? " " + K().atText(o.time) : ""); }
  function sag(t, b) { t = String(t).replace(/([^.])\.\.(?=\s|$)/g, "$1."); return { t: t, b: b || [] }; } // b: [[Beschriftung, was gesagt wird]]
  function kn(k, said) { var b = X().B[k]; return [b, said || b]; }

  // Tage, die es nicht gibt: "29. Februar" 2027, "31. April", "31.4." - extract nimmt sonst still den letzten Tag des Monats
  var FALSCH = null, MON = {};
  function tagMonat(text) {
    var M = MON[LANG], q = n(text), m, d, mo, y = 0, t = today();
    if (!M) {
      var lex = lexFor().months; M = MON[LANG] = { k: {} };
      Object.keys(lex).forEach(function (w) { M.k[n(w)] = lex[w]; });
      var a = Object.keys(M.k).filter(function (w) { return w.length > 2; }).sort(function (x, z) { return z.length - x.length; }).join("|");
      M.a = new RegExp("(?:^| )(\\d{1,2})(?:st|nd|rd|th|er|e|º)? (?:de |of |di |d')?(" + a + ")(?:'?\\p{L}{0,3})?(?: (?:de |of |del )?(\\d{4}))?(?= |$)", "u");
      M.b = new RegExp("(?:^| )(" + a + ") (\\d{1,2})(?:st|nd|rd|th)?(?: (\\d{4}))?(?= |$)", "u");
    }
    if ((m = M.a.exec(q))) { d = +m[1]; mo = M.k[m[2]]; y = +m[3] || 0; }
    else if (LANG === "en" && (m = M.b.exec(q))) { d = +m[2]; mo = M.k[m[1]]; y = +m[3] || 0; }
    else if ((m = /(?:^|\s)(\d{1,2})([.\/])(\d{1,2})(?:\2(\d{4})?)(?=[\s,?!.]|$)/.exec(text))) { d = +m[1]; mo = +m[3]; y = +m[4] || 0; }
    if (!d || !mo || mo > 12) return null;
    var frei = !y;
    if (frei) { y = t.getFullYear(); if (new Date(y, mo - 1, Math.min(d, new Date(y, mo, 0).getDate())) < t) y++; }
    var max = new Date(y, mo, 0).getDate();
    return { d: d, m: mo, y: y, max: max, falsch: d > max };
  }
  function gibts(f) { // Rückfrage mit den beiden Tagen daneben als Knöpfe
    var T = X().T, fm = function (d) { return new Intl.DateTimeFormat(LOCALE || LANG, { day: "numeric", month: "long" }).format(d); };
    FALSCH = null;
    return sag(fill(f.m === 2 && f.d === 29 ? T.gibtsJahr : T.gibts, { d: fm(new Date(f.y, f.m - 1, 28)).replace("28", f.d), y: f.y }), [fm(new Date(f.y, f.m, 0)), fm(new Date(f.y, f.m, 1))].map(function (x) { return [x, x]; }).concat([kn("abbrechen")]));
  }

  // Tag und Uhrzeit aus einem Satz. "nächste Woche" allein ist kein Tag (week = wie viele Wochen später)
  // Das Lesen lässt kleine Wörter weg ("llamar mamá"): die zwischen den Titelwörtern kommen zurück ("llamar a mamá")
  function voll(rest, text) {
    var w = rest.split(/\s+/), a = text.split(/\s+/), out = [], p = -1, z = X().zahlen;
    var g = function (x) { return n(x).replace(/[^\p{L}\d]/gu, ""); };
    if (!rest) return rest;
    w.forEach(function (x, i) {
      var j = p + 1; while (j < a.length && g(a[j]) !== g(x)) j++;
      if (j >= a.length) { out.push(x); return; }
      var luecke = i && p >= 0 ? a.slice(p + 1, j) : [];
      if (luecke.length && luecke.length < 3 && luecke.every(function (y) { return /^\p{L}{1,3}$/u.test(y) && !z[n(y)] && !/^(am|pm)$/i.test(y); })) out = out.concat(luecke);
      out.push(x); p = j;
    });
    return out.join(" ");
  }
  function slot(text, uhr) {
    var x = null, q = n(text), S = X(), r = { due: "", time: "", rest: "", week: 0, vage: false, repeat: null, past: false }, m;
    text = S.vorab ? S.vorab(String(text)) : String(text);
    try { x = extract(text); } catch (e) { x = null; }
    if (!x) return r;
    r.rest = S.neu2 ? voll(x.rest || "", text) : x.rest || ""; r.repeat = x.repeat;
    r.vage = S.vage.test(q) && !S.tag.test(q);
    r.week = S.woche2.test(q) ? 2 : S.woche1.test(q) ? 1 : 0;
    if (x.date && !r.vage) {
      var d = x.date;
      if (x.noYear && d < today()) d = addMonths(d, 12);
      r.due = toISO(d); r.past = d < today();
    }
    var tm = tagMonat(text);
    if (tm && (r.due || tm.falsch)) {
      if (tm.falsch) { FALSCH = r.falsch = tm; r.due = ""; r.past = r.vage = false; r.rest = r.rest.replace(new RegExp("(^|\\s)(\\S{2,3}\\s+)?" + tm.d + "\\S*(?=\\s|$)"), " ").trim(); }
      else if (x.noYear && x.date && x.date.getMonth() === tm.m - 1) r.due = toISO(new Date(tm.y, tm.m - 1, tm.d)); // 29. Februar im nächsten Schaltjahr
    }
    // "am 14. um 15 Uhr": der nächste 14.
    if (!r.due && !r.falsch && (m = S.nurTag.exec(text)) && +m[1] > 0 && +m[1] < 32) {
      var g = new Date(today().getFullYear(), today().getMonth(), +m[1]);
      if (g < today() || S.monat.test(q) || (D && D.monat && g.getMonth() === today().getMonth())) g = new Date(today().getFullYear(), today().getMonth() + 1, +m[1]);
      while (g.getDate() !== +m[1]) g = new Date(g.getFullYear(), g.getMonth() + (g.getDate() < 4 ? 0 : 1), +m[1]); // "am 31." in einem kurzen Monat: der nächste 31.
      r.due = toISO(g); r.vage = false; r.rest = r.rest.replace(S.nurTag, " ").trim();
    }
    if (x.time) r.time = x.time;
    else if (uhr && !r.due && (m = S.zahlUhr.exec(q)) && +m[1] < 24) r.time = pad(+m[1]) + ":" + (m[2] || m[3] || "00");
    return r;
  }
  // "Dienstag" nach "nächste Woche": der Dienstag in jener Woche
  function woche(due, week) {
    if (!week || !due) return due;
    var a = addDays(K().monday(today()), 7 * week), d = fromISO(due);
    while (d < a) d = addDays(d, 7);
    return toISO(d);
  }

  // "eine Stunde später", "um zwei Tage nach vorn": in Minuten (0 = nichts davon). Ohne "um"/"später" ist es keine Verschiebung.
  function schub(q) {
    var S = X(), m = (S.neu2 ? S.rel : S.um) && (S.neu2 ? S.rel : S.um).exec(q);
    if (!m || !(m[1] || m[4] || (S.neu2 && S.um.test(q) && (S.erinEnde || /(^| )(adi|postpone|put off|push|aplaz|pospon|repouss|report|rimand|posticip|stel |uitstel)/.test(q) && !/(^| )(in|en|em|dans|tra|fra|daqui a|over) (\d|\p{L}+ )/u.test(q))))) return 0;
    var z = (S.halb || /halbe/).test(m[2] || "") ? 0.5 : S.zahlen[m[2]] || +m[2] || 1, e = S.einheit;
    return Math.round(z * (e.m.test(m[3]) ? 1 : e.h.test(m[3]) ? 60 : e.d.test(m[3]) ? 1440 : 10080)) * (S.frueher.test(m[4] || q) ? -1 : 1);
  }
  function verrueckt(it, min) {
    var tage = min / 1440, d = fromISO(it.due), t;
    if (tage === Math.round(tage)) return { due: toISO(addDays(d, tage)) };
    if (!it.time) return {};
    t = +it.time.slice(0, 2) * 60 + +it.time.slice(3, 5) + min; tage = Math.floor(t / 1440); t -= tage * 1440;
    return { due: toISO(addDays(d, tage)), time: pad(Math.floor(t / 60)) + ":" + pad(t % 60) };
  }

  /* ---------- eigene Einträge finden ---------- */
  function worte(q) {
    var S = X(), no = {};
    S.fuell.split(" ").forEach(function (w) { no[w] = 1; });
    return q.split(/[^\p{L}\d]+/u).filter(function (w) { return w.length > 2 && !no[w] && !/^\d+$/.test(w); });
  }
  // "dentysty" - "dentysta", "οδοντίατρο" - "οδοντίατρος": gleicher Anfang, nur die Endung anders
  function stamm(a, b) { var i = 0, k = Math.min(a.length, b.length); while (i < k && a.charAt(i) === b.charAt(i)) i++; return i >= 4 && i >= Math.max(a.length, b.length) - 3; }
  // { list, named: Wort, das den Eintrag nennt, all: "der Termin" (allgemein) }
  function finde(q, genau_) { // genau_: "Handysprache" meint nicht den Handyvertrag
    var S = X(), ws = worte(q), gen = ws.some(function (w) { return S.allg.test(w); }), named = ws.filter(function (w) { return !S.allg.test(w); });
    if (!named.length) return { list: [], named: "", all: gen };
    var list = sortedItems().filter(function (it) {
      var tp = find(TEMPLATES, it.tpl), hay = n(name(it)) + " " + n(it.title) + (tp && it.tpl !== "eigene" ? " " + n(tplName(tp, {})) + " " + it.tpl : "");
      return named.every(function (w) {
        var k = w.replace(S.ende, "") || w;
        if (S.syn[k] && (" " + S.syn[k] + " ").indexOf(" " + it.tpl + " ") >= 0) return true;
        return hay.split(/[^\p{L}\d]+/u).some(function (h) { return h && (h === k || (k.length > 3 && h.indexOf(k) >= 0) || (S.stamm && stamm(h, k)) || (!genau_ && h.length > 3 && k.indexOf(h) >= 0 && !S.allg.test(h))); });
      });
    });
    // "Zahnarzt" heißt genau so: nicht auch noch "Zahnarzt-Kontrolle"
    var genau = list.filter(function (it) { var h = n(name(it)); return h === named.join(" ") || h === named.join(" ").replace(S.ende, ""); });
    if (S.stamm && !genau.length && list.length > 1) genau = list.filter(function (it) { return stamm(n(name(it)), named.join(" ")); });
    return { list: genau.length ? genau : list, named: named.join(" "), all: gen };
  }
  function vorhin() { var v = window.livoItem; return v && v.it && Date.now() - v.at < 10 * MIN && find(items, v.it.id) ? find(items, v.it.id) : null; }
  // Einträge, die in Livos letzter Antwort standen: "Wann ist mein Zahnarzttermin?" (zwei) - "Verschiebe ihn"
  function genannt() { var l = window.livoLast; return l && l.t && Date.now() - l.at < 10 * MIN && /^(own|item|help:\w+|plan)$/.test(l.kind || "") ? sortedItems().filter(function (it) { return String(l.t).indexOf(name(it)) >= 0; }) : []; }
  function amTag(iso) { return sortedItems().filter(function (it) { return it.due === iso || (it.end && it.due <= iso && it.end >= iso); }); }
  function kommende() { return sortedItems().filter(function (it) { return it.due >= toISO(today()); }).slice(0, 4); }

  /* ---------- Neu ---------- */
  function titel(text, rest) {
    var S = X(), t = String(rest || text).trim();
    for (var r = 0; r < 2; r++) S.weg.forEach(function (re) { t = t.replace(re, " ").replace(/\s+/g, " ").trim(); });
    t = t.replace(/^[\s,.:–-]+|[\s,.:!?–-]+$/g, "");
    if (S.tfall[0].test(t) || t.length < 2) t = S.tfall[1];
    if (S.reiseVor && t.toLowerCase().indexOf(S.reiseVor[0]) === 0) t = S.reiseVor[1] + t.charAt(0).toLowerCase() + t.slice(1);
    return cap(t).slice(0, 60);
  }
  var ABLAUF = { personalausweis: 1, reisepass: 1, fuehrerschein: 1, aufenthaltstitel: 1, kinderpass: 1, einreise: 1, tuev: 1, karte: 1 }; // Vorlagen, bei denen das Datum das Ablaufdatum ist
  function entwurf(t, art, text) {
    var d = null, tp, ap = find(TEMPLATES, "arzttermin");
    try { d = draftFrom(text || t); } catch (e) { d = null; }
    tp = d && d.tpl;
    if (art === "ablauf") return d && ABLAUF[tp] ? Object.assign(d, { due: "", time: "" }) : { tpl: "eigene", title: t, due: "", time: "", every: 0, everyDays: 0, from: "due", lead: 30, renew: false };
    var arzt = /^(arzttermin|zahnarzt|kinderarzt)$/.test(tp || "");
    return { tpl: arzt ? (tp === "kinderarzt" ? tp : "arzttermin") : "eigene", title: t, due: "", time: "", every: 0, everyDays: 0, from: "due", lead: art === "erinnern" ? 0 : arzt && ap ? Math.min(ap.lead, 1) : 1, renew: false };
  }
  function S1() { return X().oft; }
  function S0(text) { return X().monat.test(n(text)); }
  function neu(art, t, s, text, frag) {
    D = { k: "neu", art: art, d: t ? entwurf(t, art, text) : null, step: "was", week: s ? s.week : 0, monat: S0(text), at: Date.now() };
    if (s && D.d) setze(s);
    if (frag) { D.step = "angebot"; return frag; }
    return weiter(true);
  }
  function setze(s) { if (s.due) { D.d.due = woche(s.due, D.week); D.past = s.past; } if (s.time) D.d.time = s.time; }
  function konflikt(d, id) {
    if (!d.time) return "";
    var m = function (t) { return +t.slice(0, 2) * 60 + +t.slice(3, 5); }, c = items.filter(function (it) { return it.id !== id && it.due === d.due && it.time && Math.abs(m(it.time) - m(d.time)) < 60; })[0];
    return c ? fill(X().T.kon, { t: name(c) + " " + K().atText(c.time) }) : "";
  }
  // "am 31. März, danach alle 3 Monate": Wiederholung aus dem Vorschlag des Katalogs mit ansagen
  function wieder(d) {
    var T = X().T;
    if (!d.until) return wieder1(d);
    var n = timesLeft(d);
    return n < 2 ? T.insg1 : wieder1(d) + fill(T.insg, { n: n, d: new Intl.DateTimeFormat(LOCALE || LANG, { day: "numeric", month: "long", year: "numeric" }).format(fromISO(d.until)) });
  }
  function wieder1(d) {
    if (d.every === 1 && d.monthDay === 31 && X().T.immerEnde) return X().T.immerEnde;
    var R = X().T.wieder, e = d.every || 0, t = d.everyDays || 0;
    return e === 12 ? R[0] : e === 1 ? R[1] : e ? (e % 12 ? fill(R[2], { n: e }) : fill(R[3], { n: e / 12 })) : t === 7 ? R[4] : t === 1 ? R[5] : t ? (t % 7 ? fill(R[6], { n: t }) : fill(R[7], { n: t / 7 })) : "";
  }
  // Wiederholung aus dem Satz schneiden: { every, everyDays, ende, n (wie oft), wort ("wiederholen"), text (Rest) } - null = keine
  function wdhAus(text) {
    var S = X(), o = { every: 0, everyDays: 0, ende: false, n: 0, wort: false }, t = " " + text + " ", m;
    if (!S.mal) return null;
    function zahl(w) { return +w || S.malZahl[n(w)] || 0; }
    if ((m = S.mende.exec(t))) { o.ende = true; o.every = 1; t = t.replace(m[0], " "); }
    if ((m = S.mal.exec(t))) { o.n = zahl(m[2]); t = t.replace(m[0], " "); }
    if ((m = S.wdh.exec(t))) {
      o.wort = true; t = t.replace(m[0], " ");
      S.takte.some(function (k) { if (k[0].test(n(m[0]))) { o.every = k[1]; o.everyDays = k[2]; return true; } });
    }
    if (!o.ende && !o.n && !o.wort) return null;
    if (!o.n && (m = S.monate.exec(t))) { o.n = zahl(m[2]); if (!o.every && !o.everyDays) o.every = 1; if (o.every === 1) t = t.replace(m[0], " "); else o.n = 0; }
    t = t.replace(S.wdhRest, " ").replace(/\s+,/g, ",").replace(/,\s*(?=,|$)/g, " ").replace(/\s+/g, " ").trim();
    var x = null; try { x = extract(t); } catch (e) { x = null; }
    if (x && x.repeat && !o.ende) { o.every = x.repeat.every || 0; o.everyDays = x.repeat.everyDays || 0; }
    o.text = t;
    return o;
  }
  // Monatsende: der letzte Tag des genannten Monats, sonst der nächste nach heute
  function monatsende(due) {
    var t = today(), d = due ? fromISO(due) : t, e = new Date(d.getFullYear(), d.getMonth() + 1, 0);
    return toISO(!due && e <= t ? new Date(t.getFullYear(), t.getMonth() + 2, 0) : e);
  }
  // Wiederholung in den Entwurf (oder die Änderung) übernehmen; D.wh = { ende, n }
  function setzeWdh(d, w) {
    if (w.every || w.everyDays) { d.every = w.every; d.everyDays = w.everyDays; d.from = "due"; }
    D.wh = { ende: w.ende || !!(D.wh && D.wh.ende && !w.everyDays), n: w.n || (D.wh && D.wh.n) || 0 };
    if (w.ende) d.due = monatsende(d.due);
  }
  function rechne(d) { // Monatstag und letztes Mal zum Datum
    if (!D.wh) return;
    if (D.wh.ende && d.due) { d.due = monatsende(d.due); d.monthDay = 31; }
    fixRepeat(d);
    d.until = D.wh.n && d.due && repeats(d) ? untilOf(d, D.wh.n) : "";
  }
  function weiter(erst) { // nächste Frage zum neuen Eintrag
    var T = X().T, d = D.d;
    D.at = Date.now();
    if (!d) { D.step = "was"; return sag(T.was, [kn("abbrechen")]); }
    if (D.wh && !repeats(d)) { D.step = "takt"; return sag(T.takt, T.takte.map(function (x) { return [x, x]; }).concat([kn("abbrechen")])); }
    rechne(d);
    if (d.due && d.due < toISO(today())) { d.due = ""; D.step = "wann"; return sag(T.vorbei, [kn("abbrechen")]); }
    if (!d.due) { D.step = "wann"; if (FALSCH) return gibts(FALSCH); return sag(D.art === "termin" ? T.wannT : D.art === "reise" ? T.wannR : D.art === "ablauf" ? T.wannA : T.wannE, [kn("abbrechen")]); }
    if (D.art === "termin" && !d.time && !D.ohne) { D.step = "uhr"; return erst ? sag(fill(T.uhr1, { t: d.title, w: wann(d) }), [kn("ja"), kn("ohne"), kn("nein")]) : sag(T.uhr, [kn("ohne"), kn("abbrechen")]); }
    D.step = "ok";
    return sag(cap(fill(T.ok, { t: d.title, w: wann(d) + wieder(d) })) + konflikt(d), [kn("speichern"), kn("abbrechen")]);
  }

  /* ---------- Speichern, ändern, löschen: erst wenn es wirklich geklappt hat, sagt Livo "gespeichert" ---------- */
  function tu(promise, fertig) {
    var blase = document.getElementById("heard"), T = X().T;
    Promise.resolve().then(promise).then(function (r) { try { render(); } catch (e) {} return fertig(r); }, function () { return sag(T.fehler); }).then(function (a) {
      var b = document.getElementById("heard");
      if (!b || (blase && b !== blase && !b.isConnected)) return toast(a.t);
      b.textContent = a.t;
      if (typeof livoKnopfReihe === "function") livoKnopfReihe(b, a.b);
      if (window.livoLast) { livoLast.t = a.t; livoLast.kind = "item"; }
      if (typeof livoSay === "function") livoSay(a.t, typeof livoAgain === "function" ? livoAgain : null);
    });
    return sag(T.speichert);
  }
  function erlaubt() { if (canEdit()) return true; D = null; showPlus(); return false; }
  function merkSatz(d) {
    var T = X().T;
    if (typeof remindersOff === "function" && remindersOff()) return T.glocke;
    if (d.time) return fill(T.erinUhr, { n: d.remindMin || 15 });
    return d.lead ? T.erinV : T.erin0;
  }
  function speichern() {
    var d = Object.assign({}, D.d), T = X().T;
    if (!erlaubt()) return sag(T.plus);
    if (d.time) d.remindMin = 15;
    D = null;
    return tu(function () { return addItem(d); }, function (it) {
      LAST = { k: "neu", id: it.id, at: Date.now() }; window.livoItem = { it: it, at: Date.now() };
      return sag(fill(T.da, { t: d.title, w: wann(d) + (d.until || d.monthDay === 31 ? wieder(d) : "") }) + merkSatz(d), [kn("undo")]);
    });
  }
  function aendern() {
    var it = find(items, D.it), set = D.set, T = X().T;
    if (!it) { D = null; return sag(T.nichts); }
    if (!erlaubt()) return sag(T.plus);
    var vor = Object.assign({}, it), lead = set.lead != null, nn = D.nn;
    if (set.time && it.time && it.timeEnd) { // Dauer bleibt gleich
      var m = function (t) { return +t.slice(0, 2) * 60 + +t.slice(3, 5); }, e = m(set.time) + m(it.timeEnd) - m(it.time);
      set.timeEnd = e < 1440 && e > m(set.time) ? pad(Math.floor(e / 60)) + ":" + pad(e % 60) : "";
    }
    if (set.time && !it.time) set.remindMin = 15;
    D = null;
    return tu(function () { Object.assign(it, set); return Promise.resolve(updateItem(it)).catch(function (err) { Object.assign(it, vor); throw err; }); }, function () {
      LAST = { k: "um", id: it.id, vor: vor, at: Date.now() }; window.livoItem = { it: it, at: Date.now() };
      return sag(lead ? fill(T.vorherDa, { n: nn }) : fill(T.geaendert, { t: name(it), w: wann(it) }) + (it.time && extern(it) ? T.bescheid : ""), [kn("undo")]);
    });
  }
  function extern(it) { return !!X().extTpl[it.tpl] || X().extern.test(n(name(it))); }
  function loeschen(fertig) {
    var it = find(items, D.it), T = X().T;
    if (!it) { D = null; return sag(T.nichts); }
    if (!erlaubt()) return sag(T.plus);
    var vor = Object.assign({}, it);
    D = null;
    return tu(function () { return deleteItem(it.id); }, function () {
      LAST = { k: "weg", vor: vor, at: Date.now() }; window.livoItem = null;
      return sag(fill(fertig ? T.fertigDa : T.wegDa, { t: name(vor) }), [kn("undo")]);
    });
  }
  function erledigen() {
    var it = find(items, D.it), T = X().T;
    if (!it) { D = null; return sag(T.nichts); }
    var nx = nextTime(it);
    if (nx) {
      if (!erlaubt()) return sag(T.plus);
      var vor = Object.assign({}, it);
      fixRepeat(it);
      D = null;
      return tu(function () { it.due = toISO(nx); return Promise.resolve(updateItem(it)).catch(function (err) { it.due = vor.due; throw err; }); }, function () {
        LAST = { k: "um", id: it.id, vor: vor, at: Date.now() };
        return sag(fill(T.fertigNext, { w: tagVon(it.due) }), [kn("undo")]);
      });
    }
    if (it.renew) { D = { k: "um", it: it.id, step: "wann", set: {}, at: Date.now() }; return sag(T.neuesDatum, [kn("abbrechen")]); }
    return loeschen(true);
  }
  function zurueck() {
    var l = LAST, T = X().T, it;
    if (!l || Date.now() - l.at > 10 * MIN) return sag(T.zurueckNix);
    LAST = null; D = null;
    return tu(function () {
      if (l.k === "neu") return deleteItem(l.id);
      if (l.k === "weg") { var neuer = Object.assign({}, l.vor); delete neuer.id; return addItem(neuer); }
      it = find(items, l.id);
      if (!it) return null;
      var jetzt = Object.assign({}, it);
      Object.assign(it, l.vor);
      return Promise.resolve(updateItem(it)).catch(function (err) { Object.assign(it, jetzt); throw err; });
    }, function () { return sag(T.zurueck); });
  }

  /* ---------- Gespräch zu einem vorhandenen Eintrag ---------- */
  function zu(it, was, set, direkt) { // was: um | weg | fertig; direkt = der Nutzer will schon verschieben, also gleich nach dem Tag fragen
    var T = X().T;
    D = { k: was, it: it.id, step: "ok", set: set || {}, at: Date.now() };
    window.livoItem = { it: it, at: Date.now() }; // "ihn" meint ab jetzt diesen, auch nach "Abbrechen"
    if (was === "weg") return sag(cap(fill(T.weg, { t: name(it), w: wann(it) })), [kn("weg"), kn("lass")]);
    if (was === "fertig") return sag(cap(fill(T.fertig, { t: name(it), w: wann(it) })), [kn("fertig"), kn("nein", "Nein")]);
    if (set && set.min) { D.set = verrueckt(it, set.min); set = D.set; }
    if (set && (set.due || set.time)) return fragUm(it);
    if (FALSCH && was === "um") { D.step = "wann"; return gibts(FALSCH); }
    if (direkt) { D.step = "wann"; return sag(cap(fill(T.wohinT, { t: name(it), w: wann(it) })), [kn("abbrechen")]); }
    D.step = "angebot";
    return sag(fill(T.hast, { t: name(it) + (it.time ? " " + K().atText(it.time) : ""), W: cap(tagVon(it.due)) }), [kn("schieb"), kn("behalten")]);
  }
  function fragUm(it) {
    var T = X().T, x;
    if (D.wh) { x = Object.assign({}, it, D.set); rechne(x); D.set.due = x.due; D.set.monthDay = x.monthDay; D.set.until = x.until; }
    x = Object.assign({}, it, D.set);
    D.step = "ok"; D.at = Date.now();
    if (x.due < toISO(today())) { D.set.due = ""; delete D.set.due; D.step = "wann"; return sag(T.vorbei, [kn("abbrechen")]); }
    return sag(fill(T.neu, { t: name(it), w: wann(x) + (D.wh ? wieder(x) : "") }) + (repeats(it) && !D.wh ? T.serie : "") + konflikt(x, it.id), [kn("speichern"), kn("abbrechen")]);
  }
  function gleich(a) { return a.length > 1 && a.every(function (x) { return name(x) === name(a[0]) && x.due === a[0].due && (x.time || "") === (a[0].time || ""); }); } // doppelt eingetragen
  function wahl(list, was, set, direkt) {
    list = list.filter(function (x, i) { return !list.slice(0, i).some(function (y) { return gleich([x, y]); }); });
    D = { k: "wahl", was: was, direkt: direkt, set: set || {}, list: list.slice(0, 5).map(function (x) { return x.id; }), at: Date.now() };
    return sag(list.length >= 4 && sortedItems().length > list.length ? X().T.welcherM : X().T.welcher, list.slice(0, 5).map(function (it) { var s = name(it) + ", " + wann(it); return [s, s]; }).concat([kn("abbrechen")]));
  }
  function nimm(list, was, set, direkt) { return list.length === 1 || gleich(list) ? zu(list[0], was, set, direkt) : wahl(list, was, set, direkt); }

  // Ist das die Antwort auf "Wann?" oder ein neuer Satz, in dem zufällig eine Zeit steckt ("Bin ich gegen eine Allergie machtlos?")
  function neuesThema(text, q, s) { return (/[?]\s*$/.test(text) && q.split(" ").length > 4) || worte(n(s.rest)).length > 2 || X().frage.test(q); }
  function laeuft(text, q) {
    var S = X(), T = S.T, s, it = D.it && find(items, D.it), kurz = q.split(" ").length <= 7;
    if (S.nein.test(q) && !(D.step === "uhr" && S.ohne.test(q))) {
      var war = D; D = null;
      if (war.key) merkNein(war.key);
      return sag(war.k === "neu" ? (war.step === "angebot" ? T.neinA : T.nein) : T.bleibt);
    }
    var ja = S.ja.test(q);
    if (D.k === "wahl") {
      var f = finde(q), sl = slot(text), hit = D.list.map(function (id) { return find(items, id); }).filter(function (x) { return x && n(name(x) + ", " + wann(x)) === q; });
      if (!hit.length) hit = f.list.filter(function (x) { return !f.named || D.list.indexOf(x.id) >= 0; });
      if (hit.length !== 1 && sl.due) hit = (hit.length ? hit : D.list.map(function (id) { return find(items, id); })).filter(function (x) { return x && x.due === sl.due; });
      if (!hit.length && f.named && f.list.length && !S.frage.test(q)) return nimm(f.list, D.was, D.set, D.direkt); // ein Termin, der nicht unter den Knöpfen stand
      if (hit.length === 1 || gleich(hit)) return zu(hit[0], D.was, D.set, D.direkt);
      if (ja) return wahl(D.list.map(function (id) { return find(items, id); }).filter(Boolean), D.was, D.set, D.direkt);
      return raus(text, q, kurz);
    }
    if (D.k === "neu") {
      if (D.step === "takt") {
        var tk = S.takte.filter(function (k) { return k[0].test(q); })[0], tx = null;
        try { tx = extract(text); } catch (e) { tx = null; }
        if (tx && tx.repeat) { D.d.every = tx.repeat.every || 0; D.d.everyDays = tx.repeat.everyDays || 0; return weiter(); }
        if (tk) { D.d.every = tk[1]; D.d.everyDays = tk[2]; return weiter(); }
        return raus(text, q, kurz);
      }
      // "10-mal", "immer am Monatsende", während Livo noch nachfragt
      var wh = D.d && !S.frage.test(q) && worte(n((wdhAus(text) || { text: "" }).text)).length < 3 ? wdhAus(text) : null;
      if (wh) { var w1 = slot(wh.text, true); w1.repeat = null; setze(w1); setzeWdh(D.d, wh); return weiter(); }
      s = slot(text, D.step === "uhr" || D.step === "ok" || D.step === "wann");
      if (D.step === "was") {
        if (ja || S.start.test(q)) return sag(T.was2, [kn("abbrechen")]);
        var wa = S.frage.test(q) ? null : wdhNeu(text, q, true);
        if (wa) return wa;
        if (S.frage.test(q) || s.repeat || (S.neu2 && /[?;]\s*$/.test(text) && !s.due && !s.time)) return raus(text, q, false);
        if (!s.rest.replace(/[^\p{L}]/gu, "") && (s.due || s.time)) { D.pre = s; return sag(T.was2, [kn("abbrechen")]); }
        if (D.pre) { s.due = s.due || D.pre.due; s.time = s.time || D.pre.time; s.week = s.week || D.pre.week; }
        var art = (S.neu2 ? S.zum.test(q) : S.zum.test(" zum " + q)) || s.time || (S.lTermin || /termin/).test(q) ? "termin" : "erinnern";
        D.week = s.week; D.art = art; D.d = entwurf(titel(text, s.rest), art, text); setze(s); if (D.whMerk) { setzeWdh(D.d, D.whMerk); D.whMerk = null; }
        return weiter();
      }
      if (D.step === "ok" && ja) return speichern();
      if (D.step === "uhr" && S.ohne.test(q)) { D.ohne = 1; return weiter(); }
      if (S.weissnicht.test(q)) { D = null; return sag(T.spaeter); }
      if (D.step === "angebot" && ja) { if (D.d.due) D.ohne = D.art !== "termin"; return weiter(); }
      if (ja) return weiter();
      if (s.falsch && !neuesThema(text, q, s)) { setze(s); D.d.due = ""; D.step = "wann"; return gibts(s.falsch); }
      if ((s.due || s.time) && !neuesThema(text, q, s)) { if (s.week) D.week = s.week; setze(s); return weiter(); }
      if (s.vage && !neuesThema(text, q, s)) { D.week = s.week || D.week; return weiter(); }
      return raus(text, q, kurz);
    }
    if (!it) { D = null; return null; }
    if (D.k === "weg") return ja ? loeschen(false) : raus(text, q, false);
    if (D.k === "fertig") return ja ? erledigen() : raus(text, q, false);
    // um
    if (D.step === "stimmt") { if (ja) { D = null; return sag(T.gut); } if ((S.lFalsch || /^(andern|falsch|stimmt nicht)$/).test(q)) { D.step = "wann"; return sag(T.richtig, [kn("abbrechen")]); } }
    if (D.step === "ok" && ja) return aendern();
    var mn = D.k === "um" && D.step !== "stimmt" ? schub(q) : 0, ve = mn && verrueckt(Object.assign({}, it, D.set), mn);
    if (ve && ve.due) { Object.assign(D.set, ve); return fragUm(it); }
    s = slot(text, true);
    if (s.falsch && !neuesThema(text, q, s)) { if (s.time) D.set.time = s.time; delete D.set.due; D.step = "wann"; return gibts(s.falsch); }
    if ((s.due || s.time) && !neuesThema(text, q, s)) { if (s.due) D.set.due = woche(s.due, D.week); if (s.time) D.set.time = s.time; return fragUm(it); }
    if (S.weissnicht.test(q)) { D = null; return sag(T.spaeter); }
    if (ja && D.step === "wann") return sag(T.wohin, [kn("abbrechen")]);
    if (D.step === "angebot" && (ja || (S.lUm || /^(ja )?(bitte )?(verschieb\S*|verleg\S*)( ihn| es| sie)?$/).test(q))) { D.step = "wann"; D.at = Date.now(); return sag(T.wohin, [kn("abbrechen")]); }
    if (S.absage.test(q) || (S.lWeg || /^(losch\S*|streich\S*|entfern\S*)( ihn| es| sie)?$/).test(q)) return zu(it, "weg");
    return raus(text, q, kurz);
  }
  // Passt nicht zur Rückfrage: eine kurze Antwort noch einmal erfragen, alles andere ist ein neues Thema
  function raus(text, q, kurz) {
    var S = X();
    if (kurz && q.split(" ").length <= 3 && !/[?]/.test(text) && !S.frage.test(q + " ") && !D.miss && /^(wann|uhr|ok|wahl)$/.test(D.step || D.k) && !worte(q).length) { D.miss = 1; return sag(S.T.nochmal, [kn("abbrechen")]); }
    D = null;
    return null;
  }

  // "Kotsobolos bitte einen Termin, der sich 10-mal wiederholen soll, um 10 Uhr, immer am Monatsende" - muss = Livo hat nach dem Eintrag gefragt
  function wdhNeu(text, q, muss) {
    var S = X(), w = wdhAus(text), sx = slot(text), roh = w ? w.text : text, s, t, m;
    if (!w && !(muss && sx.repeat)) return null;
    s = slot(roh); t = roh;
    if (S.neu2) { // "Kotsobolos an appointment that repeats" -> "Kotsobolos"
      t = titel2(s.rest || roh);
      m = t.split(" ").filter(function (x) { return !S.lTermin.test(n(x)); }).join(" ");
      if (m && worte(n(m)).length) t = cap(m.replace(/^[\s,]+|[\s,]+$/g, "").replace(/(\s+\S{1,3})?\s*,?$/, function (x) { return worte(n(x)).length ? x : ""; }));
    }
    else if (S.eintr) t = (s.rest || roh).replace(S.eintr[0], "").replace(S.eintr[1], "").replace(/(^|\s)(?:einen?\s+|neue[nr]?\s+)*(?:termin|erinnerung)(?=[\s,.!?:]|$):?/i, " ").replace(/(^|\s)bitte(?=[\s,.!?]|$)/gi, " ").replace(/^\s*,|,\s*$/g, "").replace(/\s+/g, " ").trim();
    if (!S.neu2) t = titel(t, t);
    var ws = worte(n(t));
    if (!muss && !(w.ende && (w.wort || w.n || s.time || (S.befehl && S.befehl.test(q)) || (S.eintr2 || S.eintr)[0].test(text)) || w.wort && ((S.lWdh || /wiederhol/).test(q) || s.due || s.time) || w.n && (s.repeat || s.due || s.time))) return null;
    if (ws.length > 4) return null;
    if (!w) w = { every: s.repeat.every || 0, everyDays: s.repeat.everyDays || 0, ende: false, n: 0 };
    // "Kotsobolos soll sich jeden Monat wiederholen", "der Termin soll sich …": ein vorhandener Eintrag
    if (!muss && !(S.neu2 ? S.lTermin.test(q) || S.eintr2[0].test(text) : S.wdhNeu.test(q + " "))) {
      var f = ws.length ? finde(n(t)).list : [], it = f.length === 1 ? f[0] : !ws.length ? vorhin() || genannt()[0] : null;
      if (it && (w.every || w.everyDays)) {
        D = { k: "um", it: it.id, step: "ok", set: { every: w.every, everyDays: w.everyDays, from: "due" }, wh: { ende: w.ende, n: w.n }, at: Date.now() };
        if (s.due) D.set.due = s.due;
        if (s.time) D.set.time = s.time;
        return fragUm(it);
      }
    }
    D = { k: "neu", art: (S.neu2 ? S.erinnern : /erinner/).test(q) ? "erinnern" : "termin", d: ws.length ? entwurf(t, (S.neu2 ? S.erinnern : /erinner/).test(q) ? "erinnern" : "termin", t) : null, step: "was", week: s.week, at: Date.now() };
    if (!D.d) { D.whMerk = w; D.pre = s; return sag(S.T.was2, [kn("abbrechen")]); }
    s.repeat = null; setze(s); setzeWdh(D.d, w);
    return weiter(true);
  }

  /* ---------- Was will der Nutzer? ---------- */
  // Titel in den anderen Sprachen: alles weg, was nicht zum Namen gehört ("I need to go to the dentist" -> "Dentist")
  function titel2(t) {
    var S = X(), m;
    t = String(t);
    if (S.eintr2[0].test(t)) t = t.replace(S.eintr2[0], "").replace(S.eintr2[1], "").trim();
    t = t.replace(S.eintr2[2], "");
    t = titel(t, t);
    if ((m = S.tm) && S.tm(t)) t = S.tm(t);
    return S.erinnern.test(n(t)) || S.lTermin.test(n(t)) && n(t).split(" ").length === 1 ? S.T.termin1 : cap(t);
  }
  // Die anderen 9 Sprachen: gleiche Schritte wie im Deutschen, aber mit Wortlisten statt ganzer Muster (mitdenkt2.js)
  // "I can't go on", "non ce la faccio più": das ist keine Absage, da antwortet die Hilfe
  var KRISE = /(^| )(go on|any ?more|any longer|take it|cope|fin de mes|mas|mais|aguanto|aguento|plus|en peux|ce la faccio|piu|non reggo|meer|juz|zyc|dluzej|αλλο|πια|αντεχω|ζησω|dayanam\p{L}*|artik|vivir|vivere|vivre|live|leven|viver)(?= |$)/u;
  function beginn2(text, q) {
    var S = X(), T = S.T, frag = /[?;]\s*$/.test(text), s, f, v = vorhin(), m, set = {}, L1, t;
    if (S.zurueck.test(q)) return zurueck();
    if (S.ja.test(q) && !window.livoLast) return neu("termin", "", null, text);
    if (S.mehrere.test(q) && !S.kurzUm.test(q)) return null;
    var said = window.livoKatalog && livoKatalog.said && livoKatalog.said(text), mein = S.lTermin.test(q);
    if (S.start.test(q)) return neu(S.erinnern.test(q) ? "erinnern" : "termin", "", null, text);
    var der = S.einen.test(q) ? [] : v ? [v] : genannt();
    if (S.kurzWeg.test(q)) { if (!der.length) der = kommende(); return der.length ? nimm(der, "weg") : sag(T.nichts); }
    if (S.kurzUm.test(q)) { if (!der.length) der = kommende(); return der.length ? nimm(der, "um", {}, true) : sag(T.nichts); }
    var bitte = S.bitte.test(q);
    if (((S.frage.test(q) || (frag && S.muss.test(q))) && !bitte) || (said && !mein)) return null;
    if (S.erinnern.test(q) && (m = S.vorher.exec(q)) && v) {
      var z = S.zahlen[m[1]] || +m[1] || 1, tg = S.einheit.d.test(m[2]) ? z : S.einheit.h.test(m[2]) || S.einheit.m.test(m[2]) ? 0 : z * 7, nn = tg === 1 ? T.tage[0] : fill(T.tage[1], { n: tg });
      if (!tg) return null;
      D = { k: "um", it: v.id, step: "ok", set: { lead: tg }, nn: nn, at: Date.now() };
      return sag(fill(T.vorher, { n: nn, t: name(v) }), [kn("speichern"), kn("abbrechen")]);
    }
    if (S.mal && !S.nicht.test(q) && (m = wdhNeu(text, q))) return m;
    var alle = S.alle.test(q), min = schub(q), erin = S.erinnern.test(q), um = !erin && S.um.test(q), weg = !erin && S.weg2.test(q), ab = !erin && !weg && (S.ab.test(q) || (!frag && S.absage.test(q))), kann = !erin && !frag && S.kannnicht.test(q) && !S.vergess.test(q) && !KRISE.test(q);
    // Verschieben, ändern, "ich kann nicht"
    if ((um || kann) && !alle) {
      var roh = text.replace(/[\s.!?;]+$/, ""), teil = S.auf.exec(roh), ziel = null, q1 = q, teil1 = teil && S.auf1.exec(roh);
      if (teil1 && teil1[2] !== teil[2]) { m = slot(teil1[2], true); if (m.due && !slot(teil[2], true).due) teil = teil1; } // "al viernes a las 15": ab dem ersten "al"
      if (!kann && teil && !min) { ziel = slot(teil[2], true); if (ziel.due || ziel.time || ziel.falsch) q1 = n(teil[1]); else ziel = null; }
      s = slot(ziel ? teil[1] : text); f = finde(q1, true); L1 = f.list;
      if (!ziel && !kann && !min && (s.due || s.time) && !L1.some(function (x) { return x.due === s.due; })) { ziel = s; s = { due: "" }; } // "move the dentist Friday at 10"
      if (ziel && !ziel.due && s.due && !L1.some(function (x) { return x.due === s.due; })) { ziel.due = s.due; ziel.week = s.week; s.due = ""; } // "τη Δευτέρα στις 10"
      if (min) { set.min = min; s.due = S.morgenW.test(q) ? toISO(addDays(today(), 1)) : ""; }
      if (ziel) { if (ziel.due) set.due = woche(ziel.due, ziel.week); if (ziel.time) set.time = ziel.time; }
      if (s.due && L1.length > 1) { m = L1.filter(function (x) { return x.due === s.due; }); if (m.length) L1 = m; }
      if (L1.length) return nimm(L1, "um", set, um);
      if (f.named) return f.all && !frag && um ? sag(T.nichts) : null;
      if (s.due) { L1 = amTag(s.due); return L1.length ? nimm(L1, "um", set, um) : kann || f.all ? sag(cap(fill(T.leerTag, { W: cap(tagVon(s.due)) }))) : null; }
      if (kann && !(v && v.time && !v.every) && !f.all && !S.zum.test(q)) return null; // eine Rechnung kann man nicht verpassen wie einen Termin
      if (v && (um || f.all || kann)) return zu(v, "um", set, um);
      L1 = genannt(); if (!L1.length && f.all) L1 = kommende();
      return L1.length ? nimm(L1, "um", set, um) : null;
    }
    // Löschen, absagen, "ist abgesagt"
    if ((weg || ab) && !alle) {
      f = finde(q, true); s = slot(text); L1 = f.list;
      if (s.due && L1.length !== 1) { m = (f.named ? L1 : amTag(s.due)).filter(function (x) { return x.due === s.due; }); if (m.length) L1 = m; }
      if (!weg) L1 = L1.filter(function (x) { return x.time || !/^(doc|car|contract|money)$/.test((catOf(x) || {}).id); }); // Vertrag kündigen ist keine Frist löschen
      if (L1.length) return nimm(L1, "weg");
      if (f.named) return null;
      if (v) return zu(v, "weg");
      L1 = genannt(); if (!L1.length && f.all) L1 = kommende();
      return L1.length ? nimm(L1, "weg") : null;
    }
    if (bitte && !erin && !S.eintr2[0].test(text)) return null;
    // Erledigt
    if (!frag && S.erledigt.test(q) && !S.nicht.test(q)) {
      f = finde(q);
      if (f.list.length) return nimm(f.list, "fertig");
      if (!f.named && v) return zu(v, "fertig");
    }
    // Neu eintragen: "Add dentist Friday at 10"
    if (said) return null;
    if (S.eintr2[0].test(text) && !erin && !alle) {
      s = slot(text); t = titel2(s.rest);
      if (!s.repeat && (s.due || s.falsch || mein)) return !worte(n(t)).length && t !== T.termin1 ? null : t === T.termin1 && !s.due && !s.time ? neu("termin", "", null, text) : neu("termin", t, s, t);
    }
    if (frag && !erin) return null;
    // Läuft ab
    if (S.ablauf.test(q) && !S.nicht.test(q)) {
      f = finde(q.replace(S.ablauf, function (x) { return x; }), true); s = slot(text);
      if (!f.list.length) {
        try { m = draftFrom(text); } catch (e) { m = null; }
        if (!m || !ABLAUF[m.tpl]) return null;
        D = { k: "neu", art: "ablauf", d: Object.assign(m, { due: "", time: "" }), step: "angebot", week: 0, at: Date.now() };
        if (s.due) { setze(s); return weiter(); }
        return sag(T.ablauf, [kn("ja"), kn("nein")]);
      }
      if (f.list.length !== 1) return null;
      if (s.due && s.due !== f.list[0].due) return zu(f.list[0], "um", { due: s.due });
      D = { k: "um", it: f.list[0].id, step: "stimmt", set: {}, at: Date.now() };
      return sag(cap(fill(T.steht, { t: name(f.list[0]), w: tagVon(f.list[0].due) })), [kn("stimmt"), kn("aendern")]);
    }
    s = slot(text);
    if (s.repeat || schub(q)) return null;
    t = titel2(s.rest);
    // "Remind me tomorrow to call mum"
    if (erin) return t === T.termin1 || !worte(n(t)).length ? neu("erinnern", "", s, text) : neu("erinnern", t, s, t);
    if (S.vergess.test(q)) return worte(n(t)).length ? neu("erinnern", t, s, t, s.due || s.falsch ? null : sag(T.erinnern, [kn("erinnern"), kn("nein")])) : null;
    if (S.nicht.test(q) || S.frei.test(q) || S.keinTermin.test(q)) return null;
    var w = worte(n(t)).length || (t === T.termin1 ? 1 : 0), arzt = S.zum.test(q), muss = S.muss.test(q);
    if (!w || w > 5) return null;
    if (S.ich.test(q) && (s.due || s.vage || s.falsch) && !s.past && !(s.due === toISO(today()) && !s.time)) {
      var art = arzt || s.time || mein || !S.tun.test(q) ? "termin" : "erinnern";
      return neu(art, t, s, t, s.due || s.falsch ? null : art === "termin" ? sag(T.termin, [kn("ja"), kn("nein")]) : sag(T.erinnern, [kn("erinnern"), kn("nein")]));
    }
    if (muss && (arzt || S.tun.test(q)) && q.split(" ").length <= 12) return neu(arzt ? "termin" : "erinnern", t, s, t, arzt ? sag(T.termin, [kn("ja"), kn("nein")]) : sag(T.erinnern, [kn("erinnern"), kn("nein")]));
    if (s.due && s.time && !s.past && q.split(" ").length <= 10 && w <= 3) return neu("termin", t, s, t);
    return null;
  }
  function beginn(text, q) {
    if (X().neu2) return beginn2(text, q);
    var S = X(), T = S.T, frag = /[?]\s*$/.test(text), s, f, v = vorhin(), iso, m, bitte = false;
    if (S.zurueck.test(q)) return zurueck();
    // Begrüßung "Hast du neue Termine …?" - "Ja"
    if (S.ja.test(q) && /^ja/.test(q) && !window.livoLast) return neu("termin", "", null, text);
    if (S.start.test(q)) return neu(S.erinnern.test(q) ? "erinnern" : "termin", "", null, text);
    if (S.kurzNeu.test(q) || (S.wieNeu && S.wieNeu.test(q))) return neu(S.erinnern.test(q) ? "erinnern" : "termin", "", null, text);
    if (S.mal && !S.frage.test(q) && !frag && !S.nicht.test(q) && !(window.livoKatalog && livoKatalog.said && livoKatalog.said(text))) { var wn = wdhNeu(text, q); if (wn) return wn; }
    if (S.eintr && S.eintr[0].test(text) && !S.mehrere.test(q) && !(S.frage.test(q) && !/^(kannst|konntest) du /.test(q)) && !(window.livoKatalog && livoKatalog.said && livoKatalog.said(text))) {
      var et = text.replace(S.eintr[0], "").replace(S.eintr[1], ""), wt = S.eintr[2].test(et), es = slot(et);
      et = et.replace(S.eintr[2], ""); es.rest = slot(et).rest;
      if (!es.repeat && (es.due || es.falsch || wt) && !S.alle.test(n(et))) { var en = titel(et, es.rest); return !worte(n(en)).length && !(es.due || es.time) ? neu("termin", "", null, text) : neu(/erinnerung/.test(q) ? "erinnern" : "termin", en, es, et); }
    }
    // "den Termin verschieben", "löschen": der Termin, von dem gerade die Rede war; "einen Termin verschieben": Auswahl
    var der = S.einen && S.einen.test(q) ? [] : v ? [v] : genannt();
    if (S.kurzWeg.test(q) || (S.wieWeg && S.wieWeg.test(q))) { if (der.length) return nimm(der, "weg"); f = kommende(); return f.length ? wahl(f, "weg") : sag(T.nichts); }
    if (S.aendern.test(q) || S.kurzUm.test(q) || (S.wieUm && S.wieUm.test(q))) { if (der.length) return nimm(der, "um", {}, true); f = kommende(); return f.length ? wahl(f, "um", {}, true) : sag(T.nichts); }
    if (S.kannIch && S.kannIch.test(q)) { q = q.replace(S.kannIch, "kannst du "); bitte = true; }
    if (S.frage.test(q) && !/^(kannst|konntest) du /.test(q)) return null; // eine echte Frage
    if (S.vorher.test(q) && v) {
      m = S.vorher.exec(q); var z = S.zahlen[m[4]] || +m[4] || 1, nt = /woche/.test(m[5]) ? z * 7 : z, nn = nt === 1 ? T.tage[0] : fill(T.tage[1], { n: nt });
      D = { k: "um", it: v.id, step: "ok", set: { lead: nt }, nn: nn, at: Date.now() };
      return sag(fill(T.vorher, { n: nn, t: name(v) }), [kn("speichern"), kn("abbrechen")]);
    }
    if (S.vorher.test(q)) return null; // "einen Tag vorher" ohne Termin davor
    // Verschieben
    var kern = q.replace(/ (?:auf|um) .+$/, ""), aend = !!S.aend && (S.aend.test(q) || S.aend.test(kern)), min = schub(q), schieb = S.schieb.test(q) || aend || S.schieb.test(kern + " ") && S.kannIch && /(schieben|legen)$/.test(kern), wsch = S.wurdeschieb.test(q), kn_ = !frag && S.kannnicht.test(q) && !/(^| )(nicht mehr|nimmer)( |$)/.test(q);
    if (schieb || wsch || kn_) {
      var teil = /^(.*?)\s+auf\s+(.+)$/i.exec(text.replace(/\s+(verschieben|verlegen|verschoben|verlegt|umlegen|(?:um|ab)?(?:ä|ae)ndern)[\s.!?]*$/i, "")), ziel = null, q1 = q;
      if (!kn_ && teil && !min) { ziel = slot(teil[2], true); if (ziel.due || ziel.time || ziel.falsch) q1 = n(teil[1]); else ziel = null; }
      s = slot(teil && ziel ? teil[1] : text); iso = min ? "" : s.due; f = finde(q1, aend);
      if (S.alle.test(q1) || (aend && window.livoKatalog && livoKatalog.said && livoKatalog.said(text))) return null;
      var set = {}, dir = schieb || wsch; if (min) set.min = min; if (ziel) { if (ziel.due) set.due = woche(ziel.due, ziel.week); if (ziel.time) set.time = ziel.time; }
      var L1 = f.list;
      if (iso && L1.length > 1) { var amT = L1.filter(function (x) { return x.due === iso; }); if (amT.length) L1 = amT; }
      if (L1.length) return nimm(L1, "um", set, dir);
      if (f.named) return ((schieb && !aend && !S.boden.test(q)) || (wsch && f.all) || S.zum.test(" " + q)) && !frag ? sag(T.nichts) : null; // "Ich kann heute nicht schlafen" ist eine andere Frage
      if (iso) { L1 = amTag(iso); return L1.length ? nimm(L1, "um", set, dir) : kn_ || f.all ? sag(cap(fill(T.leerTag, { W: cap(tagVon(iso)) }))) : null; }
      if (aend && !f.all && !v && !genannt().length) return null; // "Das will ich ändern" ohne Termin davor
      if (v && (schieb || wsch || f.all || /dazwischen|schaff|passt/.test(q))) return zu(v, "um", set, dir);
      L1 = genannt(); if (!L1.length) L1 = kommende(); if (L1.length === 1 && (schieb || wsch)) return zu(L1[0], "um", set, dir);
      return (schieb || wsch || f.all || /dazwischen/.test(q)) && L1.length ? wahl(L1, "um", set, dir) : null;
    }
    // Abgesagt, löschen
    var weg = !frag && S.absage.test(q) || !!S.absag2 && (bitte || S.absag2.test(q)) && / absagen$/.test(q), lo = S.loesch.test(q);
    if ((weg || lo) && !S.alle.test(q)) {
      f = finde(q); s = slot(text);
      var L2 = f.list;
      if (s.due && L2.length !== 1) { var b2 = (f.named ? L2 : amTag(s.due)).filter(function (x) { return x.due === s.due; }); if (b2.length) L2 = b2; }
      if (weg && !lo) L2 = L2.filter(function (x) { return x.time || !/^(doc|car|contract|money)$/.test((catOf(x) || {}).id); }); // "Internet ausgefallen" meint nicht den Handyvertrag
      if (L2.length) return nimm(L2, "weg");
      if (f.named) return null;
      if (v) return zu(v, "weg");
      L2 = genannt(); if (L2.length) return nimm(L2, "weg");
      L2 = kommende();
      return f.all && L2.length ? wahl(L2, "weg") : null;
    }
    if (frag && !S.befehl.test(q)) return null;
    // Erledigt
    if (S.erledigt.test(q) && !S.nicht.test(q)) {
      f = finde(q);
      if (f.list.length) return nimm(f.list, "fertig");
      if (!f.named && v) return zu(v, "fertig");
    }
    if (window.livoKatalog && livoKatalog.said && livoKatalog.said(text)) return null; // steht wörtlich im Katalog: Wissensfrage
    // Läuft ab
    if (S.ablauf.test(q) && !S.nicht.test(q)) {
      f = finde(q); s = slot(text);
      if (f.list.length === 1) {
        if (s.due && s.due !== f.list[0].due) return zu(f.list[0], "um", { due: s.due });
        D = { k: "um", it: f.list[0].id, step: "stimmt", set: {}, at: Date.now() };
        return sag(fill(T.steht, { t: name(f.list[0]), w: tagVon(f.list[0].due) }), [kn("stimmt"), kn("aendern")]);
      }
      if (f.named && f.list.length === 0 && (S.abl2.test(q) || s.due)) {
        D = { k: "neu", art: "ablauf", d: entwurf(titel(text, s.rest), "ablauf", text), step: "angebot", week: 0, at: Date.now() };
        if (s.due) { setze(s); return weiter(); }
        return sag(T.ablauf, [kn("ja"), kn("nein")]);
        if (da && da.tpl !== "eigene") { D = { k: "neu", art: "ablauf", d: Object.assign(da, { due: "", time: "" }), step: "angebot", week: 0, at: Date.now() }; if (s.due) { setze(s); return weiter(); } return sag(T.ablauf, [kn("ja"), kn("nein")]); }
      }
      return null;
    }
    // Neu: "Erinnere mich …", "Ich muss morgen um 9 zum Arzt"
    s = slot(text);
    if (s.repeat || /(^| )(minuten?|stunden?|sekunden?)( |$)/.test(q)) return null; // "jeden Montag …": Formular wie bisher
    if (S.befehl.test(q) && S.erinnern.test(q)) {
      if (/(daran|dran)( bitte| erinnern)*$/.test(q) || S.nicht.test(q.replace(/nicht vergess\S*/, ""))) return null;
      var r = s.rest.replace(/^(bitte\s+|livo\s+|hey\s+)*(kannst|könntest|würdest)\s+du\s+(bitte\s+)?mich\s+(bitte\s+)?/i, "").replace(/^(bitte\s+)?erinner\S*\s+mich\s*/i, "").replace(/\s*erinnern[\s?.!]*$/i, "").replace(/^(bitte\s+)?(an\s+|daran,?\s+dass\s+ich\s+|daran,?\s+|dass\s+ich\s+)/i, "").trim();
      if (/dass ich /.test(q)) r = r.replace(/(^|\s)([a-zäöüß]+e)$/, "$1$2n"); // "den Müll rausbringe" -> "Müll rausbringen"
      return r.length > 1 ? neu("erinnern", titel(r, r), s, r) : neu("erinnern", "", null, text);
    }
    if (S.vergess.test(q) && !frag) { var tv = titel(text, s.rest); return neu("erinnern", tv, s, tv, s.due || s.falsch ? null : sag(T.erinnern, [kn("erinnern"), kn("nein")])); }
    if (frag || S.nicht.test(q) || S.frei.test(q)) return null;
    if (S.ich.test(q) && (s.due || s.vage || s.falsch) && !s.past && !(s.due === toISO(today()) && !s.time)) {
      var tt = titel(text, s.rest), tr = S.zum.test(" " + q) || !!s.time || /termin|treffe/.test(q) || !S.tun.test(q);
      if (tt.length < 3) return null;
      var rei = S.reise.test(q);
      if (s.due || s.falsch) return neu(rei ? "reise" : tr ? "termin" : "erinnern", tt, s, text);
      return neu(rei ? "reise" : tr ? "termin" : "erinnern", tt, s, text, rei ? sag(T.reise, [kn("ja"), kn("nein")]) : tr ? sag(T.termin, [kn("ja"), kn("nein")]) : sag(T.erinnern, [kn("erinnern"), kn("nein")]));
    }
    if (S.muss.test(q) && (S.tun.test(q) || S.zum.test(" " + q)) && q.split(" ").length <= 12) {
      var t2 = titel(text, s.rest); if (t2.length < 3 || S.allein.test(n(t2)) || !worte(n(t2)).length) return null;
      return neu(S.zum.test(" " + q) ? "termin" : "erinnern", t2, s, t2, S.zum.test(" " + q) ? sag(T.termin, [kn("ja"), kn("nein")]) : sag(T.erinnern, [kn("erinnern"), kn("nein")]));
    }
    // "Zahnarzt am Freitag um 10 Uhr": Name, Tag und Uhrzeit, sonst nichts
    if (S.keinTermin && s.due && s.time && !s.past && !S.keinTermin.test(q) && q.split(" ").length <= 10) {
      var t3 = titel(text, s.rest), w3 = worte(n(t3)).length;
      if (w3 && w3 <= 3) return neu("termin", t3, s, text);
    }
    return null;
  }

  /* ---------- Angebot nach einer Wissensantwort ---------- */
  var KEY = "heylivoMitNein";
  function neins() { try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { return {}; } }
  function merkNein(k) { try { var o = neins(); o[k] = Date.now(); localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function pruefZusatz(q) {
    var S = X(), no = neins(); ZUS = null;
    (S.nach || []).some(function (r) {
      if (!r[1].test(q)) return false;
      var da = r[2] && items.some(function (it) { return (" " + r[2] + " ").indexOf(" " + it.tpl + " ") >= 0; });
      if (!da && !items.some(function (it) { return n(it.title).indexOf(n(r[4])) >= 0; }) && !(no[r[0]] && Date.now() - no[r[0]] < 90 * 86400000)) ZUS = r;
      return true;
    });
  }

  window.livoMit = {
    // null = keine Aktion, dann antwortet Livo wie bisher
    antwort: function (text) {
      ZUS = null; FALSCH = null; window.livoKnoepfe = null;
      if (!X() || !K() || typeof items === "undefined") return null;
      var q = n(text), a = null;
      if (!q) return null;
      try {
        if (D && Date.now() - D.at > 10 * MIN) D = null;
        if (D) { D.at = Date.now(); a = laeuft(text, q); }
        if (!a) { D = null; a = beginn(text, q); }
      } catch (e) { D = null; a = null; if (window.console) console.error("mitdenkt", e); }
      if (!a) { OFT = S1().test(q); try { pruefZusatz(q); } catch (e) { ZUS = null; } return null; }
      window.livoKnoepfe = a.b;
      return a.t;
    },
    // Satz, der an eine Wissensantwort angehängt wird ("" = keiner)
    // offer: Der Katalog schlägt selbst eine Erinnerung vor (Zahnbürste: in 3 Monaten) - statt des Knopfs "Erinnerung eintragen" fragt Livo nach.
    // Nur nach "Wie oft …?", "Wann …?" (S.oft); sonst bleibt der Knopf - "Wie koche ich Reis?" braucht keine Rückfrage
    zusatz: function (offer) { return !X() ? "" : ZUS ? "\n\n" + ZUS[3] : OFT && offer && offer.title && offer.due && !offer.draft && !offer.edit && !offer.show ? "\n\n" + X().T.erinnern : ""; },
    // Die Wissensantwort steht: ab jetzt gilt "Ja" dem Angebot
    angebot: function (offer) {
      if (offer && offer.title && offer.due) {
        D = { k: "neu", art: "erinnern", step: "angebot", week: 0, at: Date.now(), d: { tpl: "eigene", title: offer.title, due: offer.due, time: "", every: offer.every || 0, everyDays: offer.everyDays || 0, from: "due", lead: offer.lead == null ? 7 : offer.lead, renew: false } };
        window.livoKnoepfe = [kn("erinnern"), kn("nein")]; ZUS = null; return;
      }
      if (!ZUS) return;
      D = { k: "neu", art: "erinnern", d: entwurf(ZUS[4], "erinnern", ""), step: "angebot", week: 0, key: ZUS[0], at: Date.now() };
      window.livoKnoepfe = [kn("erinnern"), kn("nein")]; ZUS = null;
    },
    zustand: function () { return D; }, vergiss: function () { D = null; ZUS = null; }
  };
})();
