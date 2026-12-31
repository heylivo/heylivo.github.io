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
        wieder: [", danach jedes Jahr", ", danach jeden Monat", ", danach alle {n} Monate", ", danach alle {n} Jahre", ", danach jede Woche", ", danach jeden Tag", ", danach alle {n} Tage", ", danach alle {n} Wochen"],
        was: "Gern! Was steht an, und wann?", was2: "Was soll ich eintragen?", termin: "Soll ich daraus einen Termin machen? Sag mir einfach Tag und Uhrzeit.", erinnern: "Soll ich dich daran erinnern?", reise: "Soll ich mir das merken? Sag mir einfach, ab welchem Tag.", wannR: "Ab welchem Tag?",
        wannT: "An welchem Tag und um wie viel Uhr?", wannE: "Wann soll ich dich erinnern?", wannA: "Bis wann ist es gültig? Sag mir einfach das Datum.", uhr: "Um wie viel Uhr?", uhr1: "Soll ich das eintragen: {t} {w}? Sag mir dann noch die Uhrzeit.", ok: "{t} {w}. Soll ich das speichern?", vorbei: "Der Tag ist schon vorbei. Welcher Tag soll es sein?",
        kon: " Achtung, zu dieser Zeit steht schon: {t}.", nein: "Alles klar, ich speichere nichts.", neinA: "Alles klar.", spaeter: "Kein Problem. Sag mir einfach Bescheid, sobald du es weißt.", nochmal: "Das habe ich nicht verstanden. Sag zum Beispiel: Freitag um 10 Uhr.",
        speichert: "Ich speichere …", da: "Alles klar, gespeichert: {t} {w}.", erin0: " Ich erinnere dich am selben Tag.", erinUhr: " Ich erinnere dich {n} Minuten vorher.", erinV: " Ich erinnere dich rechtzeitig vorher.", glocke: " Schalte noch die Glocke ein, damit ich dich erinnern kann.",
        fehler: "Das Speichern hat leider nicht geklappt. Bitte versuch es noch einmal.", plus: "Dafür brauchst du heylivo Plus.",
        hast: "{W} steht in deiner Liste: {t}. Soll ich das verschieben?", wohin: "Auf welchen Tag und welche Uhrzeit?", wohinT: "{t} steht {w} in deiner Liste. Auf welchen Tag und welche Uhrzeit?", neu: "{t}, neu {w}. Soll ich das so ändern?", serie: " Das gilt auch für die nächsten Male.", geaendert: "Erledigt: {t}, jetzt {w}.", bescheid: " Sag bitte auch dort Bescheid, ich ändere es nur hier in heylivo.",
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

  function X() { return typeof LANG !== "undefined" ? L[LANG] : null; }
  function K() { return window.livoKit; }
  function n(s) { return K().simple(String(s)).replace(/ß/g, "ss").replace(/[?!.,;„“”"'«»()]+/g, " ").replace(/\s+/g, " ").trim(); }
  function fill(s, v) { return s.replace(/\{(\w+)\}/g, function (m, k) { return v[k] == null ? "" : v[k]; }); }
  function cap(s) { return s ? s.charAt(0).toLocaleUpperCase(LANG) + s.slice(1) : s; }
  function name(it) { return K().title(it); }
  function tagVon(iso) {
    var d = fromISO(iso), k = diffDays(today(), d), x = X();
    return k === 0 ? x.heute : k === 1 ? x.morgen : fill(x.am, { d: K().dayText(d, true, k > -200 && k < 300) });
  }
  function wann(o) { return tagVon(o.due) + (o.time ? " " + K().atText(o.time) : ""); }
  function sag(t, b) { return { t: t, b: b || [] }; } // b: [[Beschriftung, was gesagt wird]]
  function kn(k, said) { var b = X().B[k]; return [b, said || b]; }

  // Tag und Uhrzeit aus einem Satz. "nächste Woche" allein ist kein Tag (week = wie viele Wochen später)
  function slot(text, uhr) {
    var x = null, q = n(text), S = X(), r = { due: "", time: "", rest: "", week: 0, vage: false, repeat: null, past: false }, m;
    text = S.vorab ? S.vorab(String(text)) : String(text);
    try { x = extract(text); } catch (e) { x = null; }
    if (!x) return r;
    r.rest = x.rest || ""; r.repeat = x.repeat;
    r.vage = S.vage.test(q) && !S.tag.test(q);
    r.week = S.woche2.test(q) ? 2 : S.woche1.test(q) ? 1 : 0;
    if (x.date && !r.vage) {
      var d = x.date;
      if (x.noYear && d < today()) d = addMonths(d, 12);
      r.due = toISO(d); r.past = d < today();
    }
    // "am 14. um 15 Uhr": der nächste 14.
    if (!r.due && (m = S.nurTag.exec(text)) && +m[1] > 0 && +m[1] < 32) {
      var g = new Date(today().getFullYear(), today().getMonth(), +m[1]);
      if (g < today() || S.monat.test(q) || (D && D.monat && g.getMonth() === today().getMonth())) g = new Date(today().getFullYear(), today().getMonth() + 1, +m[1]);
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
    var S = X(), m = S.um && S.um.exec(q);
    if (!m || !(m[1] || m[4])) return 0;
    var z = /halbe/.test(m[2]) ? 0.5 : S.zahlen[m[2]] || +m[2] || 1, e = S.einheit;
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
  // { list, named: Wort, das den Eintrag nennt, all: "der Termin" (allgemein) }
  function finde(q, genau_) { // genau_: "Handysprache" meint nicht den Handyvertrag
    var S = X(), ws = worte(q), gen = ws.some(function (w) { return S.allg.test(w); }), named = ws.filter(function (w) { return !S.allg.test(w); });
    if (!named.length) return { list: [], named: "", all: gen };
    var list = sortedItems().filter(function (it) {
      var tp = find(TEMPLATES, it.tpl), hay = n(name(it)) + " " + n(it.title) + (tp && it.tpl !== "eigene" ? " " + n(tplName(tp, {})) + " " + it.tpl : "");
      return named.every(function (w) {
        var k = w.replace(S.ende, "") || w;
        if (S.syn[k] && (" " + S.syn[k] + " ").indexOf(" " + it.tpl + " ") >= 0) return true;
        return hay.split(/[^\p{L}\d]+/u).some(function (h) { return h && (h === k || (k.length > 3 && h.indexOf(k) >= 0) || (!genau_ && h.length > 3 && k.indexOf(h) >= 0 && !S.allg.test(h))); });
      });
    });
    // "Zahnarzt" heißt genau so: nicht auch noch "Zahnarzt-Kontrolle"
    var genau = list.filter(function (it) { var h = n(name(it)); return h === named.join(" ") || h === named.join(" ").replace(S.ende, ""); });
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
    var R = X().T.wieder, e = d.every || 0, t = d.everyDays || 0;
    return e === 12 ? R[0] : e === 1 ? R[1] : e ? (e % 12 ? fill(R[2], { n: e }) : fill(R[3], { n: e / 12 })) : t === 7 ? R[4] : t === 1 ? R[5] : t ? (t % 7 ? fill(R[6], { n: t }) : fill(R[7], { n: t / 7 })) : "";
  }
  function weiter(erst) { // nächste Frage zum neuen Eintrag
    var T = X().T, d = D.d;
    D.at = Date.now();
    if (!d) { D.step = "was"; return sag(T.was, [kn("abbrechen")]); }
    if (d.due && d.due < toISO(today())) { d.due = ""; D.step = "wann"; return sag(T.vorbei, [kn("abbrechen")]); }
    if (!d.due) { D.step = "wann"; return sag(D.art === "termin" ? T.wannT : D.art === "reise" ? T.wannR : D.art === "ablauf" ? T.wannA : T.wannE, [kn("abbrechen")]); }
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
      return sag(fill(T.da, { t: d.title, w: wann(d) }) + merkSatz(d), [kn("undo")]);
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
    if (repeats(it)) {
      if (!erlaubt()) return sag(T.plus);
      var nx = nextRepeat(it.from === "done" ? today() : fromISO(it.due), it), vor = Object.assign({}, it);
      while (nx <= today()) nx = nextRepeat(nx, it);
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
    if (direkt) { D.step = "wann"; return sag(cap(fill(T.wohinT, { t: name(it), w: wann(it) })), [kn("abbrechen")]); }
    D.step = "angebot";
    return sag(fill(T.hast, { t: name(it) + (it.time ? " " + K().atText(it.time) : ""), W: cap(tagVon(it.due)) }), [kn("schieb"), kn("behalten")]);
  }
  function fragUm(it) {
    var T = X().T, x = Object.assign({}, it, D.set);
    D.step = "ok"; D.at = Date.now();
    if (x.due < toISO(today())) { D.set.due = ""; delete D.set.due; D.step = "wann"; return sag(T.vorbei, [kn("abbrechen")]); }
    return sag(fill(T.neu, { t: name(it), w: wann(x) }) + (repeats(it) ? T.serie : "") + konflikt(x, it.id), [kn("speichern"), kn("abbrechen")]);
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
      s = slot(text, D.step === "uhr" || D.step === "ok" || D.step === "wann");
      if (D.step === "was") {
        if (ja || S.start.test(q)) return sag(T.was2, [kn("abbrechen")]);
        if (S.frage.test(q) || s.repeat) return raus(text, q, false);
        if (!s.rest.replace(/[^\p{L}]/gu, "") && (s.due || s.time)) { D.pre = s; return sag(T.was2, [kn("abbrechen")]); }
        if (D.pre) { s.due = s.due || D.pre.due; s.time = s.time || D.pre.time; s.week = s.week || D.pre.week; }
        var art = S.zum.test(" zum " + q) || s.time || /termin/.test(q) ? "termin" : "erinnern";
        D.week = s.week; D.art = art; D.d = entwurf(titel(text, s.rest), art, text); setze(s);
        return weiter();
      }
      if (D.step === "ok" && ja) return speichern();
      if (D.step === "uhr" && S.ohne.test(q)) { D.ohne = 1; return weiter(); }
      if (S.weissnicht.test(q)) { D = null; return sag(T.spaeter); }
      if (D.step === "angebot" && ja) { if (D.d.due) D.ohne = D.art !== "termin"; return weiter(); }
      if (ja) return weiter();
      if ((s.due || s.time) && !neuesThema(text, q, s)) { if (s.week) D.week = s.week; setze(s); return weiter(); }
      if (s.vage && !neuesThema(text, q, s)) { D.week = s.week || D.week; return weiter(); }
      return raus(text, q, kurz);
    }
    if (!it) { D = null; return null; }
    if (D.k === "weg") return ja ? loeschen(false) : raus(text, q, false);
    if (D.k === "fertig") return ja ? erledigen() : raus(text, q, false);
    // um
    if (D.step === "stimmt") { if (ja) { D = null; return sag(T.gut); } if (/^(andern|falsch|stimmt nicht)$/.test(q)) { D.step = "wann"; return sag(T.richtig, [kn("abbrechen")]); } }
    if (D.step === "ok" && ja) return aendern();
    var mn = D.k === "um" && D.step !== "stimmt" ? schub(q) : 0, ve = mn && verrueckt(Object.assign({}, it, D.set), mn);
    if (ve && ve.due) { Object.assign(D.set, ve); return fragUm(it); }
    s = slot(text, true);
    if ((s.due || s.time) && !neuesThema(text, q, s)) { if (s.due) D.set.due = woche(s.due, D.week); if (s.time) D.set.time = s.time; return fragUm(it); }
    if (S.weissnicht.test(q)) { D = null; return sag(T.spaeter); }
    if (ja && D.step === "wann") return sag(T.wohin, [kn("abbrechen")]);
    if (D.step === "angebot" && (ja || /^(ja )?(bitte )?(verschieb\S*|verleg\S*)( ihn| es| sie)?$/.test(q))) { D.step = "wann"; D.at = Date.now(); return sag(T.wohin, [kn("abbrechen")]); }
    if (S.absage.test(q) || /^(losch\S*|streich\S*|entfern\S*)( ihn| es| sie)?$/.test(q)) return zu(it, "weg");
    return raus(text, q, kurz);
  }
  // Passt nicht zur Rückfrage: eine kurze Antwort noch einmal erfragen, alles andere ist ein neues Thema
  function raus(text, q, kurz) {
    var S = X();
    if (kurz && q.split(" ").length <= 3 && !/[?]/.test(text) && !S.frage.test(q + " ") && !D.miss && /^(wann|uhr|ok|wahl)$/.test(D.step || D.k) && !worte(q).length) { D.miss = 1; return sag(S.T.nochmal, [kn("abbrechen")]); }
    D = null;
    return null;
  }

  /* ---------- Was will der Nutzer? ---------- */
  function beginn(text, q) {
    var S = X(), T = S.T, frag = /[?]\s*$/.test(text), s, f, v = vorhin(), iso, m, bitte = false;
    if (S.zurueck.test(q)) return zurueck();
    // Begrüßung "Hast du neue Termine …?" - "Ja"
    if (S.ja.test(q) && /^ja/.test(q) && !window.livoLast) return neu("termin", "", null, text);
    if (S.start.test(q)) return neu(S.erinnern.test(q) ? "erinnern" : "termin", "", null, text);
    if (S.kurzNeu.test(q)) return neu("termin", "", null, text);
    // "den Termin verschieben", "löschen": der Termin, von dem gerade die Rede war; "einen Termin verschieben": Auswahl
    var der = S.einen && S.einen.test(q) ? [] : v ? [v] : genannt();
    if (S.kurzWeg.test(q)) { if (der.length) return nimm(der, "weg"); f = kommende(); return f.length ? wahl(f, "weg") : sag(T.nichts); }
    if (S.aendern.test(q) || S.kurzUm.test(q)) { if (der.length) return nimm(der, "um", {}, true); f = kommende(); return f.length ? wahl(f, "um", {}, true) : sag(T.nichts); }
    if (S.kannIch && S.kannIch.test(q)) { q = q.replace(S.kannIch, "kannst du "); bitte = true; }
    if (S.frage.test(q) && !/^(kannst|konntest) du /.test(q)) return null; // eine echte Frage
    if (S.vorher.test(q) && v) {
      m = S.vorher.exec(q); var z = S.zahlen[m[4]] || +m[4] || 1, nt = /woche/.test(m[5]) ? z * 7 : z, nn = nt === 1 ? T.tage[0] : fill(T.tage[1], { n: nt });
      D = { k: "um", it: v.id, step: "ok", set: { lead: nt }, nn: nn, at: Date.now() };
      return sag(fill(T.vorher, { n: nn, t: name(v) }), [kn("speichern"), kn("abbrechen")]);
    }
    if (S.vorher.test(q)) return null; // "einen Tag vorher" ohne Termin davor
    // Verschieben
    var kern = q.replace(/ (?:auf|um) .+$/, ""), aend = !!S.aend && (S.aend.test(q) || S.aend.test(kern)), min = schub(q), schieb = S.schieb.test(q) || aend || S.schieb.test(kern + " ") && S.kannIch && /(schieben|legen)$/.test(kern), wsch = S.wurdeschieb.test(q), kn_ = !frag && S.kannnicht.test(q);
    if (schieb || wsch || kn_) {
      var teil = /^(.*?)\s+auf\s+(.+)$/i.exec(text.replace(/\s+(verschieben|verlegen|verschoben|verlegt|umlegen|(?:um|ab)?(?:ä|ae)ndern)[\s.!?]*$/i, "")), ziel = null, q1 = q;
      if (!kn_ && teil && !min) { ziel = slot(teil[2], true); if (ziel.due || ziel.time) q1 = n(teil[1]); else ziel = null; }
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
    if (S.vergess.test(q) && !frag) { var tv = titel(text, s.rest); return neu("erinnern", tv, s, tv, s.due ? null : sag(T.erinnern, [kn("erinnern"), kn("nein")])); }
    if (frag || S.nicht.test(q) || S.frei.test(q)) return null;
    if (S.ich.test(q) && (s.due || s.vage) && !s.past && !(s.due === toISO(today()) && !s.time)) {
      var tt = titel(text, s.rest), tr = S.zum.test(" " + q) || !!s.time || /termin|treffe/.test(q) || !S.tun.test(q);
      if (tt.length < 3) return null;
      var rei = S.reise.test(q);
      if (s.due) return neu(rei ? "reise" : tr ? "termin" : "erinnern", tt, s, text);
      return neu(rei ? "reise" : tr ? "termin" : "erinnern", tt, s, text, rei ? sag(T.reise, [kn("ja"), kn("nein")]) : tr ? sag(T.termin, [kn("ja"), kn("nein")]) : sag(T.erinnern, [kn("erinnern"), kn("nein")]));
    }
    if (S.muss.test(q) && (S.tun.test(q) || S.zum.test(" " + q)) && q.split(" ").length <= 12) {
      var t2 = titel(text, s.rest); if (t2.length < 3 || S.allein.test(n(t2)) || !worte(n(t2)).length) return null;
      return neu(S.zum.test(" " + q) ? "termin" : "erinnern", t2, s, t2, S.zum.test(" " + q) ? sag(T.termin, [kn("ja"), kn("nein")]) : sag(T.erinnern, [kn("erinnern"), kn("nein")]));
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
      ZUS = null; window.livoKnoepfe = null;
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
