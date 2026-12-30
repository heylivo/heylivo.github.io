// heylivo: Monate und bekannte Bauwerke für "Frag Livo" (seit 30.12.2026, alle 10 Sprachen) - auf dem Gerät:
//   "Wieviel Monate hat ein Jahr?", "Welche Monate haben 31 Tage?" -> "Und welche davon haben 28?", "Wie viele Tage hat der Februar?",
//   "Welcher Monat hat 28 Tage?", "Welcher Monat kommt nach März?", "Der wievielte Monat ist August?"
//   "Wo steht die Freiheitsstatue der USA?"
// Kein fester Satzbau: Jedes Wort der Frage muss bekannt sein (Monat, Tag, Jahr, Zahl, Fragewort, Füllwort). Ein fremdes Wort
// ("Wie viele Tage bis Februar?", "Was steht im März an?") -> null, dann geht es weiter wie bisher.
// Hängt sich vor livoLogik (logik.js). Test: automation/fragen/monate.test.mjs
(function (root) {
  // m Monat, d Tag, y Jahr, h wie viele, g Füllwörter (ganze Wörter), nth "der wievielte", after / before, N Monatsnamen (Wortanfang), O Ordnungszahlen
  // T: 0 Jahr hat 12 Monate, 1 ein Jahr hat 365 Tage, 2 ein Monat hat 30 oder 31, 3 {l} haben {n}, 4 nur Februar, 5 {m} hat {n}, 6 Februar, 7 Nummer, 8 nach, 9 vor, 10 "und"
  var L = {
    de: { m: "monat(?:e|en|s|es)?", d: "tag(?:e|en|es)?", y: "(?:kalender)?jahr(?:e|es)?", h: "viel|viele|wieviel|wieviele|anzahl", nth: "wievielte[rn]?", after: "nach|nachste[rn]?|danach|folgt", before: "vor|davor",
      g: "wie|hat|haben|ein|eine|einem|einen|das|der|die|den|dem|des|es|gibt|gibts|sind|ist|im|in|welche|welcher|welchen|welches|davon|und|nur|alle|aller|mir|du|kannst|kann|konntest|man|sag|sage|sagen|nenn|nenne|nennen|bitte|mal|zahl|auf|aufzahlen|aufsagen|heissen|heisst|namen|reihenfolge|der|reihe|noch|genau|eigentlich|denn|so|lang|kommt|von|was|normales|oder|immer|insgesamt|weisst|wissen|wer|kennst|hast|zahlen",
      N: "janner|januar,februar|feber,marz,april,mai,juni|juno,juli,august,september,oktober,november,dezember", O: "erste,zweite,dritte,vierte,funfte,sechste,siebte,achte,neunte,zehnte,elfte,zwolfte", nm: "Januar,Februar,März,April,Mai,Juni,Juli,August,September,Oktober,November,Dezember",
      T: ["Ein Jahr hat 12 Monate.", "Ein Jahr hat 365 Tage, ein Schaltjahr 366.", "Die meisten Monate haben 31 Tage. April, Juni, September und November haben 30, der Februar 28, im Schaltjahr 29.", "{l} haben {n} Tage.", "Nur der Februar. Er hat 28 Tage, im Schaltjahr 29.", "Der {m} hat {n} Tage.", "Der Februar hat 28 Tage, im Schaltjahr 29.", "{m} ist der {n}. Monat im Jahr.", "Nach {m} kommt {x}.", "Vor {m} kommt {x}.", " und "] },
    en: { m: "months?", d: "days?", y: "(?:calendar )?years?", h: "how|many|number", nth: "number|position", after: "after|next|following|follows", before: "before",
      g: "are|there|is|in|a|the|of|has|have|does|do|which|what|these|those|them|that|ones|one|only|and|all|tell|me|name|names|list|can|could|you|please|say|order|whole|exactly|long|comes|with|got|or|month|year|normal|give|know|say|called|every|each",
      N: "january|jan,february|feb,march,april,may,june,july,august,september|sept,october,november,december", O: "first,second,third,fourth,fifth,sixth,seventh,eighth,ninth,tenth,eleventh,twelfth", nm: "January,February,March,April,May,June,July,August,September,October,November,December",
      T: ["A year has 12 months.", "A year has 365 days, a leap year 366.", "Most months have 31 days. April, June, September and November have 30, February has 28, in a leap year 29.", "{l} have {n} days.", "Only February. It has 28 days, in a leap year 29.", "{m} has {n} days.", "February has 28 days, in a leap year 29.", "{m} is month number {n} of the year.", "After {m} comes {x}.", "Before {m} comes {x}.", " and "] },
    el: { m: "μην(?:ασ|εσ|α|ων|εσ)|μηνεσ", d: "μερ(?:α|εσ|ων)|ημερ(?:α|εσ|ων)", y: "χρονο(?:σ|υ|υσ)?|χρονια|ετοσ|ετουσ|ετη", h: "ποσο|ποσοι|ποσουσ|ποσεσ|ποσα", nth: "ποστοσ|αριθμοσ", after: "μετα|επομενοσ", before: "πριν|προηγουμενοσ",
      g: "εχει|εχουν|ενασ|ενα|εναν|μια|ο|η|το|τον|την|του|τησ|των|οι|τουσ|τισ|τα|στον|στο|ειναι|υπαρχουν|ποιοσ|ποιοι|ποιουσ|ποια|ποιεσ|απο|αυτουσ|αυτοι|μονο|και|ολοι|ολουσ|πεσ|μου|μπορεισ|να|πειτε|λενε|λεγονται|ονομασε|ονοματα|σειρα|με|τη|ερχεται|ερχονται|απ|ξερεισ|ακριβωσ|που|ή|η",
      N: "ιανουαρι|γεναρ,φεβρουαρι|φλεβαρ,μαρτι|μαρτη,απριλι|απριλη,μαι|μαη,ιουνι|ιουνη,ιουλι|ιουλη,αυγουστ,σεπτεμβρ|σεπτεμβρη,οκτωβρ,νοεμβρ,δεκεμβρ", O: "πρωτοσ,δευτεροσ,τριτοσ,τεταρτοσ,πεμπτοσ,εκτοσ,εβδομοσ,ογδοοσ,ενατοσ,δεκατοσ,ενδεκατοσ,δωδεκατοσ", nm: "Ιανουάριος,Φεβρουάριος,Μάρτιος,Απρίλιος,Μάιος,Ιούνιος,Ιούλιος,Αύγουστος,Σεπτέμβριος,Οκτώβριος,Νοέμβριος,Δεκέμβριος",
      T: ["Ένας χρόνος έχει 12 μήνες.", "Ένας χρόνος έχει 365 μέρες, ένας δίσεκτος 366.", "Οι περισσότεροι μήνες έχουν 31 μέρες. Απρίλιος, Ιούνιος, Σεπτέμβριος και Νοέμβριος έχουν 30, ο Φεβρουάριος 28 και στα δίσεκτα 29.", "{l} έχουν {n} μέρες.", "Μόνο ο Φεβρουάριος. Έχει 28 μέρες, στα δίσεκτα χρόνια 29.", "Ο {m} έχει {n} μέρες.", "Ο Φεβρουάριος έχει 28 μέρες, στα δίσεκτα χρόνια 29.", "{m}: είναι ο μήνας νούμερο {n} του χρόνου.", "Ο επόμενος μήνας είναι: {x}.", "Ο προηγούμενος μήνας είναι: {x}.", " και "] },
    es: { m: "mes(?:es)?", d: "dias?", y: "anos?", h: "cuantos|cuantas|cuanto|numero", nth: "numero|puesto", after: "despues|siguiente|sigue", before: "antes|anterior",
      g: "tiene|tienen|hay|un|una|el|la|los|las|de|del|en|al|que|cual|cuales|son|es|esos|estos|ellos|solo|y|todos|dime|di|decirme|puedes|podrias|nombra|nombres|lista|orden|por|favor|se|llaman|me|viene|va|exactamente|o|tiene|sabes|a|trae",
      N: "enero,febrero,marzo,abril,mayo,junio,julio,agosto,septiembre|setiembre,octubre,noviembre,diciembre", O: "primero,segundo,tercero,cuarto,quinto,sexto,septimo,octavo,noveno,decimo,undecimo,duodecimo", nm: "enero,febrero,marzo,abril,mayo,junio,julio,agosto,septiembre,octubre,noviembre,diciembre",
      T: ["Un año tiene 12 meses.", "Un año tiene 365 días, y uno bisiesto 366.", "La mayoría de los meses tiene 31 días. Abril, junio, septiembre y noviembre tienen 30, y febrero 28, en año bisiesto 29.", "{l} tienen {n} días.", "Solo febrero. Tiene 28 días, y en año bisiesto 29.", "{m} tiene {n} días.", "Febrero tiene 28 días, y en año bisiesto 29.", "{m} es el mes número {n} del año.", "Después de {m} viene {x}.", "Antes de {m} viene {x}.", " y "] },
    fr: { m: "mois", d: "jours?", y: "ans?|annees?", h: "combien|nombre", nth: "numero|quantieme", after: "apres|suivant|suit", before: "avant|precedent",
      g: "a|ont|t|il|ils|y|un|une|le|la|les|l|de|du|des|d|en|dans|au|et|est|ce|c|que|qu|qui|quoi|quel|quels|quelle|quelles|sont|entre|eux|lesquels|lequel|seulement|tous|dis|dire|moi|peux|peut|pouvez|vous|tu|me|donne|donnez|cite|citer|citez|nomme|nom|noms|liste|ordre|dans|s|il|plait|vient|exactement|ou|compte|dure|comptent|appellent|comment",
      N: "janvier,fevrier,mars,avril,mai,juin,juillet,aout,septembre,octobre,novembre,decembre", O: "premier,deuxieme,troisieme,quatrieme,cinquieme,sixieme,septieme,huitieme,neuvieme,dixieme,onzieme,douzieme", nm: "janvier,février,mars,avril,mai,juin,juillet,août,septembre,octobre,novembre,décembre",
      T: ["Une année a 12 mois.", "Une année a 365 jours, une année bissextile 366.", "La plupart des mois ont 31 jours. Avril, juin, septembre et novembre en ont 30, février 28 et 29 les années bissextiles.", "{l} ont {n} jours.", "Seulement février. Il a 28 jours, et 29 les années bissextiles.", "{m} a {n} jours.", "Février a 28 jours, et 29 les années bissextiles.", "{m} est le mois numéro {n} de l'année.", "Après {m} vient {x}.", "Avant {m} vient {x}.", " et "] },
    it: { m: "mes[ei]", d: "giorn[oi]", y: "ann[oi]", h: "quant[oie]|numero", nth: "numero|posizione", after: "dopo|successivo|segue|prossimo", before: "prima|precedente",
      g: "ha|hanno|ci|sono|c|e|un|uno|una|il|lo|la|i|gli|le|l|di|del|dell|dello|dei|in|nel|nell|che|quale|quali|questi|quelli|loro|solo|ed|tutti|dimmi|dirmi|dire|puoi|mi|elenca|elencare|nomina|nomi|nome|lista|ordine|chiamano|si|come|per|favore|viene|esattamente|o|sai|a",
      N: "gennaio,febbraio,marzo,aprile,maggio,giugno,luglio,agosto,settembre,ottobre,novembre,dicembre", O: "primo,secondo,terzo,quarto,quinto,sesto,settimo,ottavo,nono,decimo,undicesimo,dodicesimo", nm: "gennaio,febbraio,marzo,aprile,maggio,giugno,luglio,agosto,settembre,ottobre,novembre,dicembre",
      T: ["Un anno ha 12 mesi.", "Un anno ha 365 giorni, uno bisestile 366.", "La maggior parte dei mesi ha 31 giorni. Aprile, giugno, settembre e novembre ne hanno 30, febbraio 28 e 29 negli anni bisestili.", "{l} hanno {n} giorni.", "Solo febbraio. Ha 28 giorni, 29 negli anni bisestili.", "{m} ha {n} giorni.", "Febbraio ha 28 giorni, 29 negli anni bisestili.", "{m} è il mese numero {n} dell'anno.", "Dopo {m} viene {x}.", "Prima di {m} viene {x}.", " e "] },
    nl: { m: "maand(?:en)?", d: "dag(?:en)?", y: "jaar|jaren", h: "hoeveel|aantal", nth: "hoeveelste", after: "na|volgende|volgt|daarna", before: "voor|vorige",
      g: "heeft|hebben|er|zijn|is|een|het|de|in|van|welke|welk|die|deze|daarvan|hiervan|alleen|maar|en|alle|noem|zeg|zeggen|vertel|kun|kan|kunt|je|jij|me|mij|namen|naam|heten|hoe|lijst|volgorde|op|eens|alsjeblieft|komt|precies|of|wat|weet|zitten|telt",
      N: "januari,februari,maart,april,mei,juni,juli,augustus,september,oktober,november,december", O: "eerste,tweede,derde,vierde,vijfde,zesde,zevende,achtste,negende,tiende,elfde,twaalfde", nm: "januari,februari,maart,april,mei,juni,juli,augustus,september,oktober,november,december",
      T: ["Een jaar heeft 12 maanden.", "Een jaar heeft 365 dagen, een schrikkeljaar 366.", "De meeste maanden hebben 31 dagen. April, juni, september en november hebben er 30, februari 28 en in een schrikkeljaar 29.", "{l} hebben {n} dagen.", "Alleen februari. Die heeft 28 dagen, in een schrikkeljaar 29.", "{m} heeft {n} dagen.", "Februari heeft 28 dagen, in een schrikkeljaar 29.", "{m} is maand nummer {n} van het jaar.", "Na {m} komt {x}.", "Voor {m} komt {x}.", " en "] },
    pl: { m: "miesiac(?:e|a|u)?|miesiec(?:y|zny)?", d: "dni|dzien|dnia", y: "rok|roku|lata", h: "ile|liczba", nth: "ktorym|numer", after: "po|nastepny|kolejny", before: "przed|poprzedni",
      g: "ma|maja|jest|sa|w|we|jeden|z|ze|i|a|nich|tych|ktore|ktory|jakie|jaki|tylko|wszystkie|podaj|powiedz|mozesz|powiedziec|mi|wymien|wymienic|nazwy|nazywaja|sie|jak|kolejnosc|kolejnosci|prosze|dokladnie|czy|lub|albo|to|liczy|trwa|caly|calym|pelny|zwykly",
      N: "stycz,lut,mar[zc],kwie[ct],maj,czerw,lip,sierp,wrzes,pazdziernik,listopad,grud", O: "pierwszy,drugi,trzeci,czwarty,piaty,szosty,siodmy,osmy,dziewiaty,dziesiaty,jedenasty,dwunasty", nm: "styczeń,luty,marzec,kwiecień,maj,czerwiec,lipiec,sierpień,wrzesień,październik,listopad,grudzień",
      T: ["Rok ma 12 miesięcy.", "Rok ma 365 dni, a rok przestępny 366.", "Większość miesięcy ma 31 dni. Kwiecień, czerwiec, wrzesień i listopad mają 30, a luty 28, w roku przestępnym 29.", "{l} mają {n} dni.", "Tylko luty. Ma 28 dni, a w roku przestępnym 29.", "{m} ma {n} dni.", "Luty ma 28 dni, a w roku przestępnym 29.", "{m} to miesiąc numer {n} w roku.", "Następny miesiąc to {x}.", "Poprzedni miesiąc to {x}.", " i "] },
    pt: { m: "mes(?:es)?", d: "dias?", y: "anos?", h: "quantos|quantas|quanto|numero", nth: "numero|posicao", after: "depois|apos|seguinte|segue", before: "antes|anterior",
      g: "tem|ha|existem|um|uma|o|a|os|as|do|da|de|dos|no|na|em|que|qual|quais|sao|e|destes|desses|deles|so|apenas|todos|diz|diga|dizer|pode|podes|consegue|me|nomes|nome|lista|ordem|por|favor|chamam|se|como|vem|exatamente|ou|sabe|dizes",
      N: "janeiro,fevereiro,marco,abril,maio,junho,julho,agosto,setembro,outubro,novembro,dezembro", O: "primeiro,segundo,terceiro,quarto,quinto,sexto,setimo,oitavo,nono,decimo,undecimo,duodecimo", nm: "janeiro,fevereiro,março,abril,maio,junho,julho,agosto,setembro,outubro,novembro,dezembro",
      T: ["Um ano tem 12 meses.", "Um ano tem 365 dias, um ano bissexto 366.", "A maioria dos meses tem 31 dias. Abril, junho, setembro e novembro têm 30, e fevereiro 28, em ano bissexto 29.", "{l} têm {n} dias.", "Só fevereiro. Tem 28 dias, em ano bissexto 29.", "{m} tem {n} dias.", "Fevereiro tem 28 dias, em ano bissexto 29.", "{m} é o mês número {n} do ano.", "Depois de {m} vem {x}.", "Antes de {m} vem {x}.", " e "] },
    tr: { m: "ay(?:lar|i|in|da|dan|lari|larin|lardan|larini|dir|dan|lik)?", d: "gun(?:u|dur|lu|luk|den|ler)?", y: "yil(?:da|in|i|dir|lik)?|sene(?:de|nin)?", h: "kac|sayisi", nth: "kacinci", after: "sonra(?:ki)?", before: "once(?:ki)?",
      g: "peki|bir|var|vardir|ceker|cekiyor|surer|hangi|hangileri|hangisi|bunlardan|bunlarin|sadece|yalniz|ve|tum|butun|say|sayar|soyle|soyler|sayabilir|soyleyebilir|misin|bana|isimleri|adlari|sirayla|sirasi|neler|nelerdir|ne|nedir|lutfen|tam|olarak|gelir|in|un|ta|te|da|de|dan|den|tan|ten|mi|mu|i|u|olan|oluyor|eder|tane|tur|dur|dir|a|e|normal",
      N: "oca[kg],subat,mart,nisan,mayis,haziran,temmuz,agustos,eylul,ekim,kasim,arali[kg]", O: "birinci,ikinci,ucuncu,dorduncu,besinci,altinci,yedinci,sekizinci,dokuzuncu,onuncu,onbirinci,onikinci", nm: "ocak,şubat,mart,nisan,mayıs,haziran,temmuz,ağustos,eylül,ekim,kasım,aralık",
      T: ["Bir yılda 12 ay var.", "Bir yılda 365 gün var, artık yılda 366.", "Ayların çoğu 31 gün çeker. Nisan, haziran, eylül ve kasım 30, şubat 28, artık yılda 29 gün çeker.", "{l} {n} gün çeker.", "Yalnızca şubat. 28 gün çeker, artık yılda 29.", "{m} {n} gün çeker.", "Şubat 28 gün çeker, artık yılda 29.", "{m} yılın {n}. ayıdır.", "Sonraki ay: {x}.", "Önceki ay: {x}.", " ve "] }
  };
  // Zahlwörter für 28 bis 31, wie die Spracherkennung sie manchmal schreibt
  var W = { 28: "achtundzwanzig|twenty eight|εικοσι οκτω|εικοσι οχτω|veintiocho|vingt huit|ventotto|achtentwintig|dwadziescia osiem|vinte e oito|yirmi sekiz", 29: "neunundzwanzig|twenty nine|εικοσι εννια|veintinueve|vingt neuf|ventinove|negenentwintig|dwadziescia dziewiec|vinte e nove|yirmi dokuz",
    30: "dreissig|thirty|τριαντα|treinta|trente|trenta|dertig|trzydziesci|trinta|otuz", 31: "einunddreissig|thirty one|τριαντα μια|τριαντα ενα|treinta y uno|treinta y un|trente et un|trentuno|trentun|eenendertig|trzydziesci jeden|trinta e um|otuz bir", 12: "zwolf|twelve|δωδεκα|doce|douze|dodici|twaalf|dwanascie|doze|on iki" };
  var DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], C = {}, at = 0;
  function norm(t) { return String(t || "").toLowerCase().replace(/ß/g, "ss").replace(/ı/g, "i").replace(/ł/g, "l").replace(/ς/g, "σ").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9α-ω]+/g, " ").trim(); }
  function whole(x) { return new RegExp("^(?:" + x + ")$"); }
  function make(l) {
    if (C[l]) return C[l];
    var X = L[l], o = { T: X.T, nm: X.nm.split(",") };
    "m d y h nth after before g".split(" ").forEach(function (k) { o[k] = whole(X[k]); });
    // Wortanfang mit kurzer Endung: "Februars", "lutego", "Şubat'ın"
    o.N = X.N.split(",").map(function (x) { return new RegExp("^(?:" + x + ")" + (/^(en|es|fr|it|pt|nl)$/.test(l) ? "s?" : l === "pl" ? "[a-z]{0,5}" : l === "el" ? "[α-ω]{0,3}" : "[a-z]{0,3}") + "$"); });
    o.O = X.O.split(",").map(function (x) { return new RegExp("^" + x + (l === "de" ? "[rn]?" : "") + "$"); });
    return (C[l] = o);
  }
  function up(x) { return x.charAt(0).toLocaleUpperCase(typeof LANG === "string" ? LANG : "de") + x.slice(1); }
  function list(X, idx) { var a = idx.map(function (i) { return X.nm[i]; }), z = a.pop(); return up(a.length ? a.join(", ") + X.T[10] + z : z); }
  function put(t, o) { return up(t.replace(/\{(\w)\}/g, function (a, k) { return o[k]; })); }
  var hear = root.livoMonate = function (text) {
    var l = typeof LANG === "string" ? LANG : "de", s = norm(text), X, t, i, k, n = 0, nr = 0, names = [], c = {}, ord = -1, dot, near = Date.now() - at < 180000;
    if (!L[l] || !s || s.length > 110) return null;
    X = make(l);
    [31, 30, 29, 28, 12].forEach(function (z) { s = (" " + s + " ").replace(new RegExp(" (?:" + W[z] + ") "), " " + z + " ").trim(); });
    s = s.replace(/^(?:hey |hallo |hi )?livo /, "");
    t = s.split(" ");
    if (t.length > 16) return null;
    for (i = 0; i < t.length; i++) {
      var w = t[i], z = /^(\d{1,2})(?:ten|ter|te|er|th|st|nd|rd|e|eme|η|ο|οσ|a|o|i)?$/.exec(w), hit = false;
      if (z) { k = +z[1]; if (k >= 28 && k <= 31) n = n && n !== k && Math.min(n, k) === 28 ? 28 : k; else if (k >= 1 && k <= 12) nr = k; else return null; continue; }
      for (k = 0; k < 12; k++) if (X.N[k].test(w) && !(w === "maja" && l === "pl")) { if (names.indexOf(k) < 0) names.push(k); hit = true; break; }
      if (hit) continue;
      for (k = 0; k < 12; k++) if (X.O[k].test(w)) { ord = k; hit = true; break; }
      if (hit) continue;
      ["m", "d", "y", "h", "nth", "after", "before"].forEach(function (q) { if (X[q].test(w)) { c[q] = 1; hit = true; } });
      if (!hit && !X.g.test(w)) return null;
    }
    function say(x) { at = Date.now(); return x; }
    // „im Januar“ allein fragt nach den eigenen Terminen, nicht nach der Zahl der Tage
    var inMonth = l === "tr" ? /[td][ae]$/.test(s) : (l === "nl" ? /^in / : l === "pl" ? /^we? / : /^(?:im|in|σ?τον?|en|au|a|ad|nel|nell|em) /).test(s);
    if (names.length === 1) {
      k = names[0];
      if ((c.after || c.before) && (c.before && c.after || c.d)) return null;
      if ((c.after || c.before) && !c.d && !n) return c.m || near ? say(put(X.T[c.after ? 8 : 9], { m: X.nm[k], x: X.nm[(k + (c.after ? 1 : 11)) % 12] })) : null;
      if (c.nth && c.m && !c.d) return say(put(X.T[7], { m: X.nm[k], n: k + 1 }));
      if (nr || ord >= 0) return null;
      if ((c.d && (c.h || n)) || (near && n) || (near && !c.m && !c.y && !c.d && t.length <= 4 && !inMonth)) return say(k === 1 ? X.T[6] : put(X.T[5], { m: X.nm[k], n: DAYS[k] }));
      return null;
    }
    if (names.length || c.after || c.before) return null;
    if (n && !c.y && (c.m || c.d || near) && (c.m || near || t.length <= 6 && !c.h) && (c.d || near)) {
      if (n < 30) return say(X.T[4]);
      return say(put(X.T[3], { l: list(X, DAYS.map(function (d, j) { return d === n ? j : -1; }).filter(function (j) { return j >= 0; })), n: n }));
    }
    if (n) return null;
    if (c.m && !c.d && ord >= 0) return say(put(X.T[7], { m: X.nm[ord], n: ord + 1 }));
    if (ord >= 0 || (nr && nr !== 12)) return null;
    if (c.m && c.y && c.h && !c.d) return say(X.T[0]);
    if (c.d && c.y && c.h && !c.m && !nr) return X.T[1];
    if (c.d && c.m && c.h && !c.y && !nr) return say(X.T[2]);
    if (c.m && !c.d && !c.h && t.length > 1 && /(?:^| )(?:welche|sag|sage|sagen|nenn|nenne|nennen|aufzahlen|aufsagen|heissen|kennst|which|what|tell|name|names|list|say|give|πεσ|πειτε|ονομασε|ονοματα|ποιοι|λεγονται|λενε|dime|di|decirme|nombra|nombres|cuales|que|dis|dire|cite|citer|citez|nomme|quels|donne|noms|dimmi|dirmi|dire|elenca|elencare|nomina|quali|nomi|noem|zeg|zeggen|vertel|welke|namen|podaj|powiedz|powiedziec|wymien|wymienic|jakie|nazwy|diz|diga|dizer|dizes|quais|say|sayar|soyle|soyler|sayabilir|soyleyebilir|neler|nelerdir|isimleri)(?: |$)/.test(s)
      && !/(?:^| )(?:month|monat|mes|maand|mese|miesiac|μηνασ|μηνα)(?: |$)/.test(s) && !(l === "fr" && !/(?:^| )(?:les|quels|noms|douze|12)(?: |$)/.test(s)) && !(l === "tr" && !/ aylar|^aylar/.test(" " + s))) return say(up(X.nm.join(", ")) + ".");
    return null;
  };

  // Wo steht …? Name (einfache Schreibweise, alle Sprachen) | Land | Stadt | andere Schreibweisen der Stadt je Sprache
  var A = {
    NY: "New York;el:Νέα Υόρκη;es:Nueva York;pl:Nowy Jork;pt:Nova Iorque", PA: "Paris;el:Παρίσι;es:París;it:Parigi;nl:Parijs;pl:Paryż", RO: "Rom;en:Rome;el:Ρώμη;es:Roma;fr:Rome;it:Roma;nl:Rome;pl:Rzym;pt:Roma;tr:Roma",
    LO: "London;el:Λονδίνο;es:Londres;fr:Londres;it:Londra;nl:Londen;pl:Londyn;pt:Londres;tr:Londra", BE: "Berlin;el:Βερολίνο;es:Berlín;it:Berlino;nl:Berlijn;pt:Berlim", PI: "Pisa;el:Πίζα;fr:Pise;pl:Piza", AT: "Athen;en:Athens;el:Αθήνα;es:Atenas;fr:Athènes;it:Atene;nl:Athene;pl:Ateny;pt:Atenas;tr:Atina",
    IS: "Istanbul;el:Κωνσταντινούπολη;es:Estambul;pl:Stambuł;pt:Istambul;tr:İstanbul", BA: "Barcelona;el:Βαρκελώνη;fr:Barcelone;it:Barcellona;tr:Barselona", MO: "Moskau;en:Moscow;el:Μόσχα;es:Moscú;fr:Moscou;it:Mosca;nl:Moskou;pl:Moskwa;pt:Moscovo;tr:Moskova", SY: "Sydney;el:Σίδνεϊ;es:Sídney;tr:Sidney",
    AG: "Agra", RI: "Rio de Janeiro;el:Ρίο ντε Τζανέιρο;es:Río de Janeiro", DU: "Dubai;el:Ντουμπάι;es:Dubái;fr:Dubaï;pl:Dubaj", GI: "Gizeh bei Kairo;en:Giza near Cairo;el:Γκίζα κοντά στο Κάιρο;es:Guiza, cerca de El Cairo;fr:Gizeh, près du Caire;it:Giza, vicino al Cairo;nl:Gizeh bij Caïro;pl:Giza koło Kairu;pt:Gizé, perto do Cairo;tr:Gize, Kahire yakınında",
    BR: "Brüssel;en:Brussels;el:Βρυξέλλες;es:Bruselas;fr:Bruxelles;it:Bruxelles;nl:Brussel;pl:Bruksela;pt:Bruxelas;tr:Brüksel", KO: "Kopenhagen;en:Copenhagen;el:Κοπεγχάγη;es:Copenhague;fr:Copenhague;it:Copenaghen;pl:Kopenhaga;pt:Copenhaga;tr:Kopenhag", KL: "Köln;en:Cologne;el:Κολωνία;es:Colonia;fr:Cologne;it:Colonia;nl:Keulen;pl:Kolonia;pt:Colónia", SF: "San Francisco;el:Σαν Φρανσίσκο", WA: "Washington;el:Ουάσιγκτον;pl:Waszyngton",
    WI: "Wien;en:Vienna;el:Βιέννη;es:Viena;fr:Vienne;it:Vienna;nl:Wenen;pl:Wiedeń;pt:Viena;tr:Viyana", DR: "Dresden;el:Δρέσδη;es:Dresde;fr:Dresde;it:Dresda;pl:Drezno;pt:Dresden", FU: "bei Füssen in Bayern;en:near Füssen in Bavaria;el:κοντά στο Φύσεν, Βαυαρία;es:cerca de Füssen, en Baviera;fr:près de Füssen, en Bavière;it:vicino a Füssen, in Baviera;nl:bij Füssen in Beieren;pl:koło Füssen w Bawarii;pt:perto de Füssen, na Baviera;tr:Füssen yakınında, Bavyera",
    GR: "Granada;el:Γρανάδα;fr:Grenade;pl:Grenada", VE: "Venedig;en:Venice;el:Βενετία;es:Venecia;fr:Venise;it:Venezia;nl:Venetië;pl:Wenecja;pt:Veneza;tr:Venedik", AM: "Amsterdam;el:Άμστερνταμ;es:Ámsterdam;pt:Amesterdão", KR: "Krakau;en:Krakow;el:Κρακοβία;es:Cracovia;fr:Cracovie;it:Cracovia;pl:Kraków;pt:Cracóvia;tr:Krakov", LI: "Lissabon;en:Lisbon;el:Λισαβόνα;es:Lisboa;fr:Lisbonne;it:Lisbona;pl:Lizbona;pt:Lisboa;tr:Lizbon",
    PE: "Peking;en:Beijing;el:Πεκίνο;es:Pekín;fr:Pékin;it:Pechino;pl:Pekin;pt:Pequim;tr:Pekin", KU: "Kuala Lumpur;el:Κουάλα Λουμπούρ", PR: "Prag;en:Prague;el:Πράγα;es:Praga;fr:Prague;it:Praga;nl:Praag;pl:Praga;pt:Praga", VS: "Versailles bei Paris;en:Versailles near Paris;el:Βερσαλλίες, κοντά στο Παρίσι;es:Versalles, cerca de París;fr:Versailles, près de Paris;it:Versailles, vicino a Parigi;nl:Versailles bij Parijs;pl:Wersal koło Paryża;pt:Versalhes, perto de Paris;tr:Versay, Paris yakınında",
    NX: "in den Bergen bei Cusco;en:in the mountains near Cusco;el:στα βουνά κοντά στο Κούσκο;es:en los Andes, cerca de Cuzco;fr:dans les Andes, près de Cuzco;it:nelle Ande, vicino a Cusco;nl:in de bergen bij Cusco;pl:w górach koło Cuzco;pt:nos Andes, perto de Cusco;tr:And Dağları'nda, Cusco yakınında", SB: "bei Salisbury in England;en:near Salisbury in England;el:κοντά στο Σόλσμπερι, Αγγλία;es:cerca de Salisbury, en Inglaterra;fr:près de Salisbury, en Angleterre;it:vicino a Salisbury, in Inghilterra;nl:bij Salisbury in Engeland;pl:koło Salisbury w Anglii;pt:perto de Salisbury, em Inglaterra;tr:Salisbury yakınında, İngiltere",
    CW: "im Norden des Landes;en:in the north of the country;el:στα βόρεια της χώρας;es:en el norte del país;fr:dans le nord du pays;it:nel nord del paese;nl:in het noorden van het land;pl:na północy kraju;pt:no norte do país;tr:ülkenin kuzeyinde", RU: "Keystone in South Dakota;el:Κίστοουν, Νότια Ντακότα;es:Keystone, Dakota del Sur;fr:Keystone, dans le Dakota du Sud;it:Keystone, nel South Dakota;pl:Keystone w Dakocie Południowej;pt:Keystone, no Dakota do Sul;tr:Keystone, Güney Dakota", GC: "in Arizona;en:in Arizona;el:Αριζόνα;es:Arizona;fr:Arizona;it:Arizona;nl:Arizona;pl:Arizona;pt:Arizona;tr:Arizona",
    MM: "auf einer Insel in der Normandie;en:on an island in Normandy;el:σε νησί της Νορμανδίας;es:en una isla de Normandía;fr:sur une île en Normandie;it:su un'isola in Normandia;nl:op een eiland in Normandië;pl:na wyspie w Normandii;pt:numa ilha da Normandia;tr:Normandiya'da bir adada", LA: "Los Angeles;el:Λος Άντζελες;es:Los Ángeles", HH: "Hamburg;el:Αμβούργο;es:Hamburgo;fr:Hambourg;it:Amburgo;pt:Hamburgo"
  };
  var B = [
    ["frei\\w{0,4}itss?tat\\w+|liberty statue|statue of liberty|αγαλμα τησ ελευθεριασ|estatua de la libertad|statue de la liberte|statua della liberta|vrijheidsbeeld|statu[aye] wolnosci|estatua da liberdade|ozgurluk (?:heykeli|aniti)\\w*", "US", "NY"],
    ["eif+elt[ou]r\\w*|eif+el tower|tour eif+el|torre eif+el|eif+el kulesi|wieza eiffla|πυργοσ? του αιφελ|πυργοσ αιφελ", "FR", "PA"], ["kolos+eum|col+os+eum|coliseo|colisee|colosseo|koloseum|coliseu|kolezyum|κολοσσαιο", "IT", "RO"],
    ["(?:schiefe\\w* )?turm von pisa|schiefe\\w* turm|leaning tower(?: of pisa)?|πυργοσ? τησ πιζασ|torre (?:inclinada )?de pisa|tour (?:penchee )?de pise|torre (?:pendente )?di pisa|toren van pisa|krzywa wieza(?: w pizie)?|pisa kulesi", "IT", "PI"],
    ["big ben|μπιγκ μπεν", "GB", "LO"], ["buckingham\\w*(?: palace| palast)?", "GB", "LO"], ["tower bridge", "GB", "LO"], ["brandenburger tor|brandenburg gate|πυλη του βρανδεμβουργου|puerta de brandeburgo|porte de brandebourg|porta di brandeburgo|brama brandenburska|portao de brandeburgo|porta de brandeburgo|brandenburg kapisi", "DE", "BE"],
    ["reichstag\\w*", "DE", "BE"], ["berliner fernsehturm", "DE", "BE"], ["kolner dom|cologne cathedral|catedral de colonia|cathedrale de cologne|duomo di colonia|dom van keulen|katedra w kolonii|koln katedrali|καθεδρικοσ τησ κολωνιασ", "DE", "KL"], ["neuschwanstein", "DE", "FU"], ["dresdner frauenkirche|semperoper", "DE", "DR"], ["elb ?philharmonie", "DE", "HH"],
    ["akropolis|acropolis|acropole|acropoli|akropol|ακροπολη", "GR", "AT"], ["parthenon|παρθενωνασ?|partenon|partenone", "GR", "AT"], ["hagia sophia|ayasofya|αγια σοφια|santa sofia|sainte sophie|hagia sofia", "TR", "IS"], ["blaue\\w* moschee|blue mosque|mezquita azul|mosquee bleue|moschea blu|blauwe moskee|blekitny meczet|mesquita azul|μπλε τζαμι|sultanahmet camii", "TR", "IS"], ["galata ?turm|galata tower|galata kulesi", "TR", "IS"],
    ["sagrada familia", "ES", "BA"], ["alhambra", "ES", "GR"], ["kreml\\w*|kremlin\\w*|κρεμλινο", "RU", "MO"], ["oper von sydney|opernhaus (?:von|in) sydney|sydney opera house|opera de sydney|sydney opera\\w*", "AU", "SY"], ["ta[jd]s?c?h? mahal|ταζ μαχαλ", "IN", "AG"],
    ["christusstatue|christus? (?:der erloser|statue|redeemer)|cristo redentor|christ redempteur|cristo redentore|christusbeeld|chrystusa odkupiciela|kurtarici isa", "BR", "RI"], ["burj khalifa|bur[cjg] (?:al )?(?:kh|h)alifa\\w*|μπουρτζ χαλιφα", "AE", "DU"], ["(?:die |the )?pyramiden(?: von gizeh?)?|(?:cheops|agyptische)\\s?\\w*pyramide\\w*|pyramids|πυραμιδεσ|piramides|pyramides|piramidi|piramidy|piramitler\\w*", "EG", "GI"], ["sphinx|esfinge|sfinge|sfinks|σφιγγα", "EG", "GI"],
    ["atomium\\w*|ατομιουμ", "BE", "BR"], ["manneken ?pis", "BE", "BR"], ["kleine\\w* meerjungfrau|little mermaid|sirenita|petite sirene|sirenetta|kleine zeemeermin|mala syrenka|pequena sereia|kucuk deniz kizi|μικρη γοργονα", "DK", "KO"], ["golden gate\\w*(?: bridge| brucke)?", "US", "SF"], ["weisse\\w* haus|white house|λευκοσ? οικοσ?|casa blanca|maison blanche|casa bianca|witte huis|bialy dom|casa branca|beyaz saray", "US", "WA"], ["empire state building", "US", "NY"], ["times square", "US", "NY"], ["mount rushmore", "US", "RU"], ["grand canyon|gran canon|grand kanyon", "US", "GC"], ["hollywood", "US", "LA"],
    ["louvre|λουβρο", "FR", "PA"], ["notre dame|παναγια των παρισιων", "FR", "PA"], ["triumphbogen|arc de triomphe|arco del triunfo|arco di trionfo|luk triumfalny|arco do triunfo|αψιδα του θριαμβου", "FR", "PA"], ["mona lisa|gioconda|joconde|μονα λιζα|τζοκοντα", "FR", "PA"], ["schloss versailles|versailles|versalles|versalhes|wersal|βερσαλλιεσ", "FR", "VS"], ["mont saint michel", "FR", "MM"],
    ["schloss schonbrunn|schonbrunn", "AT", "WI"], ["stephansdom", "AT", "WI"], ["hofburg", "AT", "WI"], ["rialto\\w*|markusplatz|markusdom|piazza san marco|st mark s square", "IT", "VE"], ["trevi\\w*|fontana di trevi|φοντανα ντι τρεβι", "IT", "RO"], ["spanische\\w* treppe|spanish steps|piazza di spagna", "IT", "RO"], ["anne frank ?haus|anne frank huis|anne frank house", "NL", "AM"], ["rijksmuseum", "NL", "AM"], ["wawel\\w*", "PL", "KR"], ["torre de belem|turm von belem|belem tower", "PT", "LI"], ["karlsbrucke|charles bridge|most karola|pont charles|ponte carlo|puente de carlos|γεφυρα του καρολου", "CZ", "PR"],
    ["verbotene\\w* stadt|forbidden city|ciudad prohibida|cite interdite|citta proibita|verboden stad|zakazane miasto|cidade proibida|yasak sehir|απαγορευμενη πολη", "CN", "PE"], ["chinesische\\w* mauer|great wall(?: of china)?|(?:gran )?muralla china|(?:grande )?muraille(?: de chine)?|(?:grande )?muraglia(?: cinese)?|chinese muur|(?:wielki )?mur chinski|(?:grande )?muralha da china|cin seddi|σινικο τειχοσ", "CN", "CW"], ["petronas\\w*(?: towers| turme| twin towers)?", "MY", "KU"], ["machu pic+hu|ματσου πιτσου", "PE", "NX"], ["stonehenge|στοουνχεντζ", "GB", "SB"]
  ].map(function (b) { return [new RegExp("(?:^| )(?:" + b[0] + ")(?= |$)"), b[1], b[2]]; });
  var Q = {
    de: [/^(?:(?:und|weisst du|sag mir|kannst du mir sagen) )?(?:wo|in welche[mr] (?:stadt|land))(?: genau)? (?:steht|stehen|ist|sind|liegt|liegen|befindet|befinden|findet|finde|sieht|kann|hangt)/, "Du findest das hier: {c}, {l}."], en: [/^(?:(?:and|do you know|tell me|can you tell me) )?(?:where|(?:in )?(?:what|which) (?:city|country))(?: exactly)?(?: |s )(?:is|are|s|can|do|does|the)/, "You'll find it here: {c}, {l}."],
    el: [/^(?:(?:και|ξερεισ|πεσ μου) )?(?:που|σε ποια (?:πολη|χωρα)) (?:ειναι|βρισκεται|βρισκονται|στεκεται|στο|στην)/, "Θα το βρεις εδώ: {c}, {l}."], es: [/^(?:(?:y|sabes|dime) )?(?:donde|en que (?:ciudad|pais)) (?:esta|estan|se|queda|quedan|puedo)/, "Lo encuentras aquí: {c}, {l}."],
    fr: [/^(?:(?:et|dis moi) )?(?:ou|dans (?:quelle ville|quel pays)) (?:est|sont|se|peut)|^(?:c est ou) | (?:c est|est|se trouve) ou$/, "Cela se trouve ici\u00a0: {c}, {l}."], it: [/^(?:(?:e|sai|dimmi) )?(?:dove?|in (?:che|quale) (?:citta|paese))(?: s| si)? ?(?:e|sono|trova|trovano|sta|posso)/, "Si trova qui: {c}, {l}."],
    nl: [/^(?:(?:en|weet je) )?(?:waar|in welke? (?:stad|land)) (?:is|staat|staan|ligt|liggen|zijn|vind|bevindt|hangt)/, "Je vindt het hier: {c}, {l}."], pl: [/^(?:(?:a|powiedz) )?(?:gdzie|w (?:jakim|ktorym) (?:miescie|kraju)) (?:jest|sa|stoi|stoja|lezy|znajduje|znajduja|wisi)/, "Znajduje się tutaj: {c}, {l}."],
    pt: [/^(?:(?:e|sabe|diga me) )?(?:onde|em que (?:cidade|pais)) (?:e|fica|ficam|esta|estao|se)/, "Fica aqui: {c}, {l}."], tr: [/(?:^| )(?:nerede|nerededir|neresinde|hangi (?:sehirde|ulkede))(?:dir|ler)?$/, "Burada: {c}, {l}."]
  };
  // Darum geht es hier nicht: Karten, Parken, Hotel, Restaurant …
  var NOT = /(?:^| )(?:park\w*|ticket\w*|karte\w*|hotel\w*|essen|eat|sleep|kauf\w*|buy|hast|du|stay|near|nahe|neben|entradas?|billets?|bigliett\w*|kaartjes|bilet\w*|bilhetes?|εισιτηρι\w*|eingang|entrance|film|serie|lied|song|dein\w*|mein\w*|my|your)(?: |$)/;
  var place = root.livoBauwerk = function (text) {
    var l = typeof LANG === "string" ? LANG : "de", s = norm(text), i, m, b, c, land;
    if (!Q[l] || !s || s.length > 90 || !Q[l][0].test(s)) return null;
    for (i = 0; i < B.length; i++) if ((m = B[i][0].exec(s))) {
      b = B[i];
      var rest = s.replace(m[0], " ").trim();
      if (rest.split(/\s+/).length > 9 || NOT.test(rest.replace(/^(?:weisst du|sag mir|kannst du mir sagen|do you know|can you tell me) /, ""))) return null;
      c = A[b[2]].split(";"); land = c[0];
      c.forEach(function (x) { if (x.slice(0, 3) === l + ":") land = x.slice(3); });
      try { c = new Intl.DisplayNames([l], { type: "region" }).of(b[1]); } catch (e) { return null; }
      if (b[1] === "US" && /^(de|en|el|it|pl)$/.test(l)) c = { de: "USA", en: "USA", el: "ΗΠΑ", it: "Stati Uniti", pl: "USA" }[l];
      if (b[1] === "CN" && l === "de") c = "China";
      return Q[l][1].replace("{c}", land).replace("{l}", c);
    }
    return null;
  };
  // Zeitmaße in jeder Wortstellung ("Wie viele Stunden hat ein Tag?") und "Welcher davon ist der größte?" nach Planeten, Kontinenten, Ländern, Meeren
  // U: Sekunde|Minute|Stunde|Tag|Woche|Jahr; danach die Mehrzahl für die Antwort
  var U = {
    de: ["sekunden?", "minuten?", "stunden?", "tage?n?s?", "wochen?", "jahre?s?", "Sekunden", "Minuten", "Stunden", "Tage", "Wochen"], en: ["seconds?", "minutes?", "hours?", "days?", "weeks?", "years?", "seconds", "minutes", "hours", "days", "weeks"],
    el: ["δευτερολεπτ(?:ο|α)", "λεπτ(?:ο|α)", "ωρ(?:α|εσ)", "(?:η)?μερ(?:α|εσ)", "ε?βδομαδ(?:α|εσ)", "χρονο(?:σ|υσ)?|ετοσ", "δευτερόλεπτα", "λεπτά", "ώρες", "μέρες", "εβδομάδες"], es: ["segundos?", "minutos?", "horas?", "dias?", "semanas?", "anos?", "segundos", "minutos", "horas", "días", "semanas"],
    fr: ["secondes?", "minutes?", "heures?", "jours?|journee", "semaines?", "ans?|annees?", "secondes", "minutes", "heures", "jours", "semaines"], it: ["second[oi]", "minut[oi]", "or[ae]", "giorn[oi]", "settiman[ae]", "ann[oi]", "secondi", "minuti", "ore", "giorni", "settimane"],
    nl: ["seconden?", "minu(?:ut|ten)", "uur|uren", "dag|dagen", "we(?:ek|ken)", "jaar|jaren", "seconden", "minuten", "uur", "dagen", "weken"], pl: ["sekund[ay]?", "minut[ay]?", "godzin[ay]?", "dni|dzien|doba|dobie|dniu", "tydzien|tygodni[eu]?|tygodniach", "rok|roku", "sekund", "minut", "godzin", "dni", "tygodnie"],
    pt: ["segundos?", "minutos?", "horas?", "dias?", "semanas?", "anos?", "segundos", "minutos", "horas", "dias", "semanas"], tr: ["saniye(?:dir)?", "dakika(?:da|dir)?", "saat(?:te|tir)?", "gun(?:de|dur)?", "hafta(?:da|dir)?", "yil(?:da|dir)?|sene(?:de)?", "saniye", "dakika", "saat", "gün", "hafta"]
  };
  // kleinere Einheit je größere: [Sekunde, Minute, Stunde, Tag, Woche] in [Minute, Stunde, Tag, Woche, Jahr]; Tage im Jahr macht livoMonate
  var FAC = { "0 1": 60, "0 2": 3600, "0 3": 86400, "0 4": 604800, "1 2": 60, "1 3": 1440, "1 4": 10080, "1 5": 525600, "2 3": 24, "2 4": 168, "2 5": 8760, "3 4": 7, "4 5": 52 };
  var span = root.livoZeitmass = function (text) {
    var l = typeof LANG === "string" ? LANG : "de", s = norm(text).replace(/ yok/g, ""), X, u = U[l], t, i, j, seen = [], h = false;
    if (!u || !s) return null;
    X = make(l); t = s.split(" ");
    if (t.length > 11) return null;
    for (i = 0; i < t.length; i++) {
      if (t[i] === "1") continue;
      for (j = 0; j < 6; j++) if (whole(u[j]).test(t[i])) break;
      if (j < 6) { if (seen.indexOf(j) < 0) seen.push(j); continue; }
      if (X.h.test(t[i]) || /^(?:wieviel|wieviele|viele?|many|quant[aoie]s?)$/.test(t[i])) { h = true; continue; }
      if (!X.g.test(t[i]) && !/^(?:einem|einer|eines|der|eine|una?|y|une|ena|μια|einen)$/.test(t[i])) return null;
    }
    if (!h || seen.length !== 2) return null;
    // die Zahl steht bei der kleineren Einheit
    i = Math.min(seen[0], seen[1]); j = Math.max(seen[0], seen[1]);
    if (!FAC[i + " " + j]) return null;
    return FAC[i + " " + j].toLocaleString(l === "en" ? "en" : l === "fr" || l === "pl" ? l : "de") + " " + u[6 + i] + ".";
  };

  // "Welcher Buchstabe kommt nach M?"
  var AB = "abcdefghijklmnopqrstuvwxyz", LT = {
    de: /^(?:welcher|was fur ein) buchstabe (?:kommt|steht|ist) (nach|vor) (?:dem )?([a-z])$/, en: /^(?:which|what) letter (?:comes|is) (after|before) (?:the )?([a-z])$/, fr: /^quelle lettre (?:vient|est) (apres|avant) (?:le )?([a-z])$/,
    es: /^que letra (?:viene|va|esta) (despues|antes) de (?:la )?([a-z])$/, it: /^(?:che|quale) lettera (?:viene|c e) (dopo|prima)(?: della?)? ([a-z])$/, nl: /^welke letter komt (?:er )?(na|voor) (?:de )?([a-z])$/, pt: /^que letra vem (depois|antes) d[oe] ([a-z])$/, pl: /^jaka litera jest (po|przed) ([a-z])$/, tr: /^([a-z]) (?:harfinden )?den (sonra|once) hangi harf gelir$/
  }, ABC = { es: "abcdefghijklmnñopqrstuvwxyz", it: "abcdefghilmnopqrstuvz", pl: "aąbcćdeęfghijklłmnńoóprsśtuwyzźż", tr: "abcçdefgğhıijklmnoöprsştuüvyz" };
  function letter(text) {
    var l = typeof LANG === "string" ? LANG : "de", m = LT[l] && LT[l].exec(norm(text)), a, i;
    if (!m) return null;
    if (l === "tr") m = [m[0], m[2], m[1]];
    a = ABC[l] || AB; i = a.indexOf(m[2]);
    if (i < 0) return null;
    i += /^(?:nach|after|apres|despues|dopo|na|depois|po|sonra)$/.test(m[1]) ? 1 : -1;
    return a[i] ? a[i].toUpperCase() + "." : null;
  }

  var BIG = {
    de: [/^(?:und )?(?:welche[rs]?|was|wer) (?:davon |von (?:ihnen|denen) )?ist (?:davon )?(?:de[rnm]|die|das|am) (gross|klein)(?:s?te[ns]?|sten)(?: davon| von allen)?$/, "klein", "Wovon meinst du das? Frag zum Beispiel: „Welcher Planet ist der größte?“"],
    en: [/^(?:and )?(?:which|what)(?: one)?(?: of (?:them|these|those))?(?: is| s) the (bigg|larg|small)est(?: one)?(?: of (?:them|all))?$/, "small", "The biggest or smallest what? Ask for example: “Which planet is the biggest?”"],
    el: [/^(?:και )?ποι(?:οσ|α|ο) (?:απο αυτ(?:ουσ|εσ|α) )?ειναι (?:ο|η|το) (?:πιο )?(μεγαλ|μικρ)\S+$/, "μικρ", "Ποιο πράγμα εννοείς; Ρώτα με για παράδειγμα: «Ποιος πλανήτης είναι ο μεγαλύτερος;»"],
    es: [/^(?:y )?cual (?:de (?:ellos|ellas) )?es (?:el|la) (?:mas )?(grande|pequen|mayor|menor)\S*$/, "pequen|menor", "¿De qué hablas? Pregunta por ejemplo: «¿Qué planeta es el más grande?»"],
    fr: [/^(?:et )?(?:le|la)?quel(?:le)? (?:d entre eux |d entre elles )?est (?:le|la) plus (grand|petit)e?$/, "petit", "De quoi parlez-vous ? Demandez par exemple : « Quelle planète est la plus grande ? »"],
    it: [/^(?:e )?qual ?e (?:di (?:loro|questi) )?(?:il|la) (?:piu )?(grand|piccol|maggior|minor)\S*$/, "piccol|minor", "Di che cosa parli? Chiedi per esempio: “Qual è il pianeta più grande?”"],
    nl: [/^(?:en )?(?:welke?|wat)(?: daarvan| van die)? is (?:de|het) (groot|klein)ste?(?: daarvan)?$/, "klein", "Wat bedoel je precies? Vraag bijvoorbeeld: “Welke planeet is de grootste?”"],
    pl: [/^(?:a )?(?:ktor[aye]|co)(?: z nich)? jest (najwiek|najmniej)sz[aye]$/, "najmniej", "O co dokładnie pytasz? Zapytaj na przykład: „Która planeta jest największa?”"],
    pt: [/^(?:e )?qual (?:deles |delas )?e (?:o|a) (?:mais )?(maior|menor|pequen|grande)\S*$/, "menor|pequen", "De que fala? Pergunte por exemplo: “Qual é o maior planeta?”"],
    tr: [/^(?:peki )?(?:(?:hangisi|bunlarin) )?en (buyuk|buyug|kucuk|kucug)\S*(?: hangisi(?:dir)?)?$/, "kucu[kg]", "Neyi soruyorsun? Örneğin şöyle sor: “En büyük gezegen hangisi?”"]
  };
  // Thema | größtes | kleinstes, Reihenfolge de en el es fr it nl pl pt tr
  var TOP = [
    [/bundesland|bundeslander/, "Bayern|Bavaria|Η Βαυαρία|Baviera|La Bavière|La Baviera|Beieren|Bawaria|A Baviera|Bavyera", "Bremen|Bremen|Η Βρέμη|Bremen|Brême|Brema|Bremen|Brema|Bremen|Bremen"],
    [/planet|pianet|πλανητ|gezegen/, "Jupiter|Jupiter|Ο Δίας|Júpiter|Jupiter|Giove|Jupiter|Jowisz|Júpiter|Jüpiter", "Merkur|Mercury|Ο Ερμής|Mercurio|Mercure|Mercurio|Mercurius|Merkury|Mercúrio|Merkür"],
    [/kontinent|continent|ηπειρο|erdteil|kita(?:lar)?(?: |$)/, "Asien|Asia|Η Ασία|Asia|L'Asie|L'Asia|Azië|Azja|A Ásia|Asya", "Australien|Australia|Η Αυστραλία|Oceanía|L'Océanie|L'Australia|Australië|Australia|A Oceânia|Avustralya"],
    [/ozean|ocean|oceaan|ωκεαν|okyanus/, "Der Pazifik|The Pacific|Ο Ειρηνικός|El Pacífico|Le Pacifique|Il Pacifico|De Stille Oceaan|Ocean Spokojny|O Pacífico|Büyük Okyanus", "Der Arktische Ozean|The Arctic Ocean|Ο Αρκτικός|El Ártico|L'océan Arctique|Il Mar Glaciale Artico|De Noordelijke IJszee|Ocean Arktyczny|O Ártico|Arktik Okyanusu"],
    [/(?:lander|staaten) (?:gibt|hat|der|auf)|countries|χωρεσ|paises|(?:de |les )pays|paesi|landen|krajow|panstw|ulke(?:ler)?(?: |$)/, "Russland|Russia|Η Ρωσία|Rusia|La Russie|La Russia|Rusland|Rosja|A Rússia|Rusya", "Die Vatikanstadt|Vatican City|Το Βατικανό|La Ciudad del Vaticano|Le Vatican|La Città del Vaticano|Vaticaanstad|Watykan|O Vaticano|Vatikan"]
  ], ORDER = "de en el es fr it nl pl pt tr".split(" "), topic = null, tAt = 0;
  var size = root.livoGroesste = function (text) {
    var l = typeof LANG === "string" ? LANG : "de", s = norm(text), b = BIG[l], m = b && b[0].exec(s), i;
    if (!m) {
      if (!s) return null;
      for (topic = /(?:^| )(?:sie|ihnen|them|davon|aufzahlen|list)(?: |$)/.test(s) ? topic : null, i = 0; i < TOP.length; i++) if (TOP[i][0].test(s)) { topic = TOP[i]; tAt = Date.now(); break; }
      return null;
    }
    if (!topic || Date.now() - tAt > 180000) return b[2];
    tAt = Date.now();
    return topic[new RegExp("^(?:" + b[1] + ")").test(m[1]) ? 2 : 1].split("|")[ORDER.indexOf(l)] + ".";
  };

  var logik = root.livoLogik;
  root.livoLogik = function (text) { var r = null; try { var g = size(text); if (g) return g; if (root.livoKatalog && root.livoKatalog.immer && (g = root.livoKatalog.immer(text))) return g; r = hear(text) || span(text) || letter(text) || place(text); if (r && root.livoKatalog && root.livoKatalog.has && root.livoKatalog.has(text)) r = null; } catch (e) { r = null; } return r || /* steht die Frage genau so im Katalog, gilt dessen Antwort */ (logik ? logik(text) : null); };
})(typeof window !== "undefined" ? window : globalThis);
