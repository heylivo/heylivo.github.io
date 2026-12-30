// heylivo: "Welche Länder sind in der EU / in der NATO / im Schengen-Raum?", "Welche Länder haben den Euro?", "Welche Länder gehören zu Europa?",
// "Welche Länder sind nicht in der EU?", "Ist die Schweiz in der NATO?" und die Nachfrage "Und welche sind das?" (seit 30.12.2026, 10 Sprachen) - auf dem Gerät.
// Es muss immer der ganze Satz passen, sonst null. Ländernamen aus laender.js. In index.html NACH laender.js laden.
// STAND 30.12.2026: Euro 21 (seit 2026 mit Bulgarien), NATO 32, Schengen 29 (Zypern will 2027 dazukommen: dann hier und in Eintrag 1650 ändern).
// Test: automation/fragen/buendnis.test.mjs
(function (root) {
  var EU = "BE BG DK DE EE FI FR GR IE IT HR LV LT LU MT NL AT PL PT RO SE SK SI ES CZ HU CY".split(" ");
  var G = {
    eu: EU, euro: "BE BG DE EE FI FR GR IE IT HR LV LT LU MT NL AT PT SK SI ES CY".split(" "),
    nato: "AL BE BG CA HR CZ DK EE FI FR DE GR HU IS IT LV LT LU ME NL MK NO PL PT RO SK SI ES SE TR GB US".split(" "),
    schengen: EU.filter(function (x) { return x !== "IE" && x !== "CY"; }).concat(["CH", "NO", "IS", "LI"]), g7: "US CA GB FR DE IT JP".split(" ")
  };
  var OUT = "AL AD BY BA GB IS XK LI MD MC ME MK NO RU SM RS CH UA VA".split(" "); // europäische Länder außerhalb der EU
  // c: Länder, q: welche/nenne, n: wie viele, no: nicht, f: Füllwörter (auch Verben), g: Gruppen in Sätzen, more: Nachfrage
  var L = {
    de: { c: "lander|laender|staaten|mitgliedslander|mitgliedsstaaten|mitgliedstaaten|mitglieder|eulander|natolander|eurolander|natostaaten|eustaaten|schengenlander", q: "welche[rsn]?|nenne?|sage?|zahle?|liste|aufzahlen|alle|namen|was|wer", n: "wie ?viele", no: "nicht|kein|keinen|keine",
      f: "sind|ist|gehoren|gehort|gibt|es|haben|hat|liegen|mir|die|der|das|den|dem|zur|zum|zu|in|im|teil|von|mal|bitte|auf|und|noch|alles|dabei|mitglied|raum|abkommen|zone|kannst|du|mit|bezahlen|zahlt|man|benutzen|nutzen|eigentlich|genau|heissen|dort|livo|hey|drin|bei|aktuell|zurzeit|momentan|jetzt|sagen|nennen",
      eu: "eu|europaische[nr]? union|eulander|eustaaten", euro: "euro|eurozone|euroraum|eurolander", nato: "nato|natolander|natostaaten", schengen: "schengen|schengenraum|schengenlander", g7: "g ?7|g sieben", europa: "europa",
      s: { eu: "Zur EU gehören {n} Länder: {l}.", euro: "Den Euro haben {n} EU-Länder: {l}.", nato: "Zur NATO gehören {n} Länder: {l}.", schengen: "Zum Schengen-Raum gehören {n} Länder: {l}.", g7: "Die G7 sind {l}.", europa: "Zu Europa gehören die EU-Länder {l}. Nicht in der EU sind: {o}." },
      x: "Nicht in der EU sind in Europa: {o}.", h: { eu: "In der EU sind {n} Länder.", euro: "{n} EU-Länder haben den Euro.", nato: "In der NATO sind {n} Länder.", schengen: "Zum Schengen-Raum gehören {n} Länder." }, y: ["Ja, {c} gehört dazu.", "Nein, {c} gehört nicht dazu."],
      more: "(?:und )?(?:welche|welche sind (?:das|es)(?: alle| denn| genau)?|welche lander(?: sind (?:das|es)(?: alle| denn| genau)?)?|welche denn|wie heissen (?:die|sie)(?: alle)?|nenne? (?:sie |die )?(?:mir )?(?:alle|sie|die|die lander|mal)?|zahl (?:sie|die)(?: mal| alle)? auf)" },
    en: { c: "countries|states|members|nations", q: "which|what|list|name|tell|all|who", n: "how many", no: "not|aren t|isn t|don t|without",
      f: "are|is|in|the|of|belong|belongs|to|part|a|have|has|use|using|uses|me|member|area|zone|there|do|does|please|can|you|with|currently|now|currency|pay|s|and|names|agreement|hey|livo",
      eu: "eu|e u|european union", euro: "euros?|eurozone", nato: "nato", schengen: "schengen", g7: "g ?7|g seven", europa: "europe",
      s: { eu: "{n} countries are in the EU: {l}.", euro: "{n} EU countries use the euro: {l}.", nato: "{n} countries are in NATO: {l}.", schengen: "{n} countries are in the Schengen area: {l}.", g7: "The G7 are {l}.", europa: "Europe includes the EU countries {l}. Not in the EU are: {o}." },
      x: "In Europe, these countries are not in the EU: {o}.", h: { eu: "The EU has {n} countries.", euro: "{n} EU countries use the euro.", nato: "NATO has {n} countries.", schengen: "The Schengen area has {n} countries." }, y: ["Yes, {c} is part of it.", "No, {c} isn’t part of it."],
      more: "(?:and )?(?:which ones(?: are (?:they|those))?|which|which countries(?: are (?:they|those|that))?|what are they|which are they|name them(?: all)?|list them(?: all)?|tell me which(?: ones)?)" },
    el: { c: "χωρεσ|κρατη|μελη|κρατη μελη", q: "ποιεσ|ποια|ποιοι|πεσ|πειτε|αναφερε|ονομασε|ολεσ|λιστα", n: "ποσεσ|ποσα", no: "δεν",
      f: "ειναι|οι|η|τησ|του|στην|στη|στο|τη|την|το|τα|ανηκουν|ανηκει|μελοσ|εχουν|εχει|χρησιμοποιουν|με|μου|υπαρχουν|και|ζωνη|ζωνησ|χωροσ|χωρο|συμμετεχουν|αποτελουν|παρακαλω|τωρα|σε|για|livo|hey",
      eu: "εε|ε ε|ευρωπαικη ενωση|ευρωπαικησ ενωσησ", euro: "ευρω|ευρωζωνη|ευρωζωνησ", nato: "νατο|nato", schengen: "σενγκεν|schengen", g7: "g ?7", europa: "ευρωπη|ευρωπησ",
      s: { eu: "Στην ΕΕ είναι {n} χώρες: {l}.", euro: "Ευρώ έχουν {n} χώρες της ΕΕ: {l}.", nato: "Στο ΝΑΤΟ είναι {n} χώρες: {l}.", schengen: "Στη ζώνη Σένγκεν είναι {n} χώρες: {l}.", g7: "Οι χώρες της G7: {l}.", europa: "Στην Ευρώπη είναι οι χώρες της ΕΕ: {l}. Εκτός ΕΕ είναι: {o}." },
      x: "Στην Ευρώπη δεν είναι στην ΕΕ: {o}.", h: { eu: "Στην ΕΕ είναι {n} χώρες.", euro: "Ευρώ έχουν {n} χώρες της ΕΕ.", nato: "Στο ΝΑΤΟ είναι {n} χώρες.", schengen: "Στη ζώνη Σένγκεν είναι {n} χώρες." }, y: ["Ναι, είναι μέλος: {c}.", "Όχι, δεν είναι μέλος: {c}."],
      more: "(?:και )?(?:ποιεσ(?: ειναι(?: αυτεσ| αυτα)?)?|ποιεσ χωρεσ(?: ειναι(?: αυτεσ)?)?|πεσ μου ποιεσ(?: ειναι)?|πεσ τισ(?: μου)?)" },
    es: { c: "paises|estados|miembros", q: "que|cuales|dime|nombra|lista|todos|enumera|quienes", n: "cuantos", no: "no|sin",
      f: "son|es|esta|estan|en|la|el|los|las|de|del|pertenecen|pertenece|forman|forma|parte|a|al|tienen|tiene|usan|utilizan|hay|miembro|con|y|espacio|zona|por|favor|integran|ahora|livo|hey|me|lo",
      eu: "ue|u e|union europea", euro: "euro|eurozona", nato: "otan|nato", schengen: "schengen", g7: "g ?7", europa: "europa",
      s: { eu: "En la UE hay {n} países: {l}.", euro: "{n} países de la UE tienen el euro: {l}.", nato: "En la OTAN hay {n} países: {l}.", schengen: "En el espacio Schengen hay {n} países: {l}.", g7: "El G7 lo forman {l}.", europa: "En Europa están los países de la UE: {l}. Fuera de la UE están: {o}." },
      x: "En Europa no están en la UE: {o}.", h: { eu: "La UE tiene {n} países.", euro: "{n} países de la UE tienen el euro.", nato: "La OTAN tiene {n} países.", schengen: "El espacio Schengen tiene {n} países." }, y: ["Sí, es miembro: {c}.", "No, no es miembro: {c}."],
      more: "(?:y )?(?:cuales(?: son)?|que paises(?: son)?|dime cuales(?: son)?|dimelos|nombralos|enumeralos)" },
    fr: { c: "pays|etats|membres", q: "quels?|quelles?|cite|citez|nomme|nommez|liste|tous|donne|donnez|dis|dites|qui", n: "combien", no: "pas|ne|n|sans",
      f: "sont|est|dans|l|la|le|les|de|du|des|d|font|fait|partie|a|ont|utilisent|utilise|membre|moi|zone|espace|appartiennent|appartient|au|il|elle|y|t|avec|et|s|vous|plait|ce|que|qui|qu|elles|ils|en|livo|hey",
      eu: "ue|u e|union europeenne", euro: "euros?", nato: "otan|nato", schengen: "schengen", g7: "g ?7", europa: "europe",
      s: { eu: "L’UE compte {n} pays : {l}.", euro: "{n} pays de l’UE ont l’euro : {l}.", nato: "L’OTAN compte {n} pays : {l}.", schengen: "L’espace Schengen compte {n} pays : {l}.", g7: "Les pays du G7 : {l}.", europa: "En Europe, il y a les pays de l’UE : {l}. Hors de l’UE : {o}." },
      x: "En Europe, ces pays ne sont pas dans l’UE : {o}.", h: { eu: "L’UE compte {n} pays.", euro: "{n} pays de l’UE ont l’euro.", nato: "L’OTAN compte {n} pays.", schengen: "L’espace Schengen compte {n} pays." }, y: ["Oui, ce pays est membre : {c}.", "Non, ce pays n’est pas membre : {c}."],
      more: "(?:et )?(?:lesquels(?: sont ce)?|quels pays(?: sont ce)?|c est lesquels|quels sont ils|cite les(?: moi)?|citez les(?: moi)?|dis moi lesquels|dites moi lesquels)" },
    it: { c: "paesi|stati|membri|nazioni", q: "quali|che|elenca|elencami|dimmi|nomina|tutti|lista|chi", n: "quanti|quante", no: "non|senza",
      f: "sono|e|nell|nella|nel|dell|della|del|dei|l|la|i|gli|le|il|fanno|fa|parte|appartengono|appartiene|a|all|alla|hanno|ha|usano|membro|area|spazio|zona|con|ci|in|di|per|favore|si|trovano|livo|hey|gli",
      eu: "ue|u e|unione europea", euro: "euro|eurozona", nato: "nato", schengen: "schengen", g7: "g ?7", europa: "europa",
      s: { eu: "Nell’UE ci sono {n} paesi: {l}.", euro: "{n} paesi dell’UE hanno l’euro: {l}.", nato: "Nella NATO ci sono {n} paesi: {l}.", schengen: "Nell’area Schengen ci sono {n} paesi: {l}.", g7: "I paesi del G7: {l}.", europa: "In Europa ci sono i paesi dell’UE: {l}. Fuori dall’UE ci sono: {o}." },
      x: "In Europa non sono nell’UE: {o}.", h: { eu: "Nell’UE ci sono {n} paesi.", euro: "{n} paesi dell’UE hanno l’euro.", nato: "Nella NATO ci sono {n} paesi.", schengen: "Nell’area Schengen ci sono {n} paesi." }, y: ["Sì, ne fa parte: {c}.", "No, non ne fa parte: {c}."],
      more: "(?:e )?(?:quali(?: sono)?|quali paesi(?: sono)?|dimmi quali(?: sono)?|elencali|dimmeli)" },
    nl: { c: "landen|lidstaten|leden|eulanden|navolanden|eurolanden|staten", q: "welke|noem|zeg|alle|som|lijst|wat|wie", n: "hoeveel", no: "niet|geen",
      f: "zitten|zit|zijn|is|in|de|het|horen|hoort|bij|tot|van|er|hebben|heeft|gebruiken|lid|mij|me|op|behoren|behoort|gebied|zone|met|en|alsjeblieft|deel|maken|uit|eens|livo|hey|liggen",
      eu: "eu|europese unie|eulanden", euro: "euro|eurozone|eurolanden", nato: "navo|nato|navolanden", schengen: "schengen|schengengebied|schengenzone", g7: "g ?7", europa: "europa",
      s: { eu: "In de EU zitten {n} landen: {l}.", euro: "{n} EU-landen hebben de euro: {l}.", nato: "In de NAVO zitten {n} landen: {l}.", schengen: "Bij het Schengengebied horen {n} landen: {l}.", g7: "De G7 zijn {l}.", europa: "In Europa liggen de EU-landen {l}. Niet in de EU zitten: {o}." },
      x: "In Europa zitten niet in de EU: {o}.", h: { eu: "In de EU zitten {n} landen.", euro: "{n} EU-landen hebben de euro.", nato: "In de NAVO zitten {n} landen.", schengen: "Bij het Schengengebied horen {n} landen." }, y: ["Ja, {c} hoort erbij.", "Nee, {c} hoort er niet bij."],
      more: "(?:en )?(?:welke(?: zijn (?:dat|het|er))?|welke landen(?: zijn (?:dat|het))?|noem ze(?: allemaal| eens| op)?|som ze op)" },
    pl: { c: "kraje|panstwa|krajow|panstw|krajach|panstwach|czlonkowie|czlonkow", q: "jakie|ktore|jakich|ktorych|wymien|podaj|powiedz|wszystkie|lista", n: "ile", no: "nie",
      f: "sa|jest|w|we|do|naleza|nalezy|unii|maja|ma|uzywaja|mi|strefie|strefy|czlonkowskie|czlonkiem|z|i|euro|placi|sie|prosze|wchodza|sklad|czy|to|nato|livo|hey|obecnie|walute|teraz",
      eu: "ue|u e|unii europejskiej|unia europejska|unii|unie europejska", euro: "euro|strefie euro", nato: "nato", schengen: "schengen", g7: "g ?7", europa: "europie|europy|europa",
      s: { eu: "Do UE należy {n} krajów: {l}.", euro: "Euro ma {n} krajów UE: {l}.", nato: "Kraje NATO, razem {n}: {l}.", schengen: "Do strefy Schengen należy {n} krajów: {l}.", g7: "Kraje G7 to {l}.", europa: "W Europie leżą kraje UE: {l}. Poza UE są: {o}." },
      x: "W Europie do UE nie należą: {o}.", h: { eu: "Do UE należy {n} krajów.", euro: "Euro ma {n} krajów UE.", nato: "Liczba krajów w NATO: {n}.", schengen: "Do strefy Schengen należy {n} krajów." }, y: ["Tak, ten kraj należy: {c}.", "Nie, ten kraj nie należy: {c}."],
      more: "(?:a |i )?(?:jakie(?: to)?(?: sa)?|ktore(?: to)?(?: sa)?|jakie to kraje|ktore to kraje|jakie kraje|ktore kraje|wymien je)" },
    pt: { c: "paises|estados|membros", q: "que|quais|diga|diz|dize|lista|todos|enumere|nomeie|quem", n: "quantos", no: "nao|sem",
      f: "sao|e|esta|estao|na|no|nos|da|do|dos|a|o|os|as|de|em|pertencem|pertence|fazem|faz|parte|ao|tem|usam|utilizam|membro|com|espaco|zona|me|ha|por|favor|existem|livo|hey|integram",
      eu: "ue|u e|uniao europeia", euro: "euro", nato: "nato|otan", schengen: "schengen", g7: "g ?7", europa: "europa",
      s: { eu: "Na UE há {n} países: {l}.", euro: "{n} países da UE têm o euro: {l}.", nato: "Na NATO há {n} países: {l}.", schengen: "No espaço Schengen há {n} países: {l}.", g7: "Os países do G7: {l}.", europa: "Na Europa ficam os países da UE: {l}. Fora da UE ficam: {o}." },
      x: "Na Europa não estão na UE: {o}.", h: { eu: "A UE tem {n} países.", euro: "{n} países da UE têm o euro.", nato: "A NATO tem {n} países.", schengen: "O espaço Schengen tem {n} países." }, y: ["Sim, é membro: {c}.", "Não, não é membro: {c}."],
      more: "(?:e )?(?:quais(?: sao)?(?: eles)?|que paises(?: sao)?|diga quais(?: sao)?|diz me quais(?: sao)?|diga me quais(?: sao)?)" },
    tr: { c: "ulkeler|ulkeleri|ulke|uyeleri|uyeler|uye|devletler|ulkelerini|ulkelerde", q: "hangi|hangileri|hangileridir|say|soyle|sirala|neler|nelerdir|kimler|listele|sayar", n: "kac", no: "degil|olmayan|kullanmayan",
      f: "da|de|ta|te|nin|nun|in|un|ne|ye|ya|a|e|bana|tane|var|vardir|bolgesinde|bolgesi|bolgesindeki|alaninda|kullaniyor|kullanir|kullanan|gecerli|geciyor|olan|yer|aliyor|uyesi|uyedir|mi|mu|misin|su|anda|dahil|lutfen|livo|hey|bulunuyor|tum|butun|para|birimi|deki|daki",
      eu: "ab|avrupa birligi|avrupa birliginde|avrupa birligine|avrupa birliginin", euro: "euro|avro|euroyu|euronun", nato: "nato|natoda|natoya|natonun", schengen: "schengen|sengen", g7: "g ?7", europa: "avrupa|avrupada|avrupanin|avrupadaki",
      s: { eu: "AB'de {n} ülke var: {l}.", euro: "Euro kullanan AB ülkeleri, toplam {n}: {l}.", nato: "NATO'da {n} ülke var: {l}.", schengen: "Schengen bölgesinde {n} ülke var: {l}.", g7: "G7 ülkeleri: {l}.", europa: "Avrupa'da AB ülkeleri var: {l}. AB dışında olanlar: {o}." },
      x: "Avrupa'da AB üyesi olmayanlar: {o}.", h: { eu: "AB'de {n} ülke var.", euro: "{n} AB ülkesi euro kullanıyor.", nato: "NATO'da {n} ülke var.", schengen: "Schengen bölgesinde {n} ülke var." }, y: ["Evet, üye: {c}.", "Hayır, üye değil: {c}."],
      more: "(?:peki )?(?:hangileri(?:dir)?|hangi ulkeler(?: bunlar)?|bunlar hangileri|onlari say|say onlari)" }
  };
  var AND = { de: " und ", en: " and ", el: " και ", es: " y ", fr: " et ", it: " e ", nl: " en ", pl: " i ", pt: " e ", tr: " ve " };
  // "Ist die Schweiz dabei?" | "Und wer ist nicht dabei?"
  var DABEI = {
    de: [/^(und |aber )?(ist|sind|gehort|gehoren) .*(dabei|dazu|drin|auch)$/, /^(und |aber )?(wer|welche|welche lander) (ist|sind|gehoren|gehort)? ?(alles )?nicht (dabei|dazu|drin)$/], en: [/^(and |but )?(is|are|does) .*(in it|in there|part of it|included|a member|too|belong)$|^(what|how) about /, /^(and |but )?(who|which|which countries|which ones) (is|are|isn t|aren t) ?(not )?(in it|part of it|included|members?)?$/],
    el: [/^(και )?(ειναι|ανηκει) .*(μεσα|μελοσ|εκει|επισησ|και)|^και η \S+$/, /^(και )?ποι(εσ|οσ|οι) (χωρεσ )?δεν (ειναι|ανηκουν)( μεσα| μελη)?$/], es: [/^(y )?(esta|es) .*(dentro|miembro|tambien|incluid[oa])$/, /^(y )?(quien|cuales|que paises) no (esta|estan|son)( dentro| miembros)?$/],
    fr: [/^(et )?(la |le |l |les )?\S+( est| en fait| fait).*(dedans|partie|membre|aussi)$/, /^(et )?(qui|lesquels|quels pays) (n est pas|n y sont pas|ne sont pas|n en font pas partie)( dedans| membres?| dans l ue)?$/], it: [/^(e )?(la |il |l |c e )?\S+( e| ne fa| fa)? ?(dentro|parte|membro|anche)$|^(e )?c e (anche )?(la |il |l |lo )?\S+$/, /^(e )?(chi|quali|quali paesi) non (c e|ci sono|ne fanno parte|sono dentro)$/],
    nl: [/^(en )?(zit|hoort|is) .*(erbij|erin|lid|ook)$/, /^(en )?(wie|welke|welke landen) (zit|zitten|horen|hoort|is|zijn) er niet (bij|in)$/], pl: [/^(a )?(czy )?\S+ (tez )?(jest|nalezy|tam jest)( tez| tam| czlonkiem| do niej)?$/, /^(a )?(kto|ktore|ktore kraje|jakie kraje) nie (jest|sa|nalezy|naleza)( czlonkiem| czlonkami| do niej)?$/],
    pt: [/^(e )?(a |o |as |os )?\S+ (esta|e|faz)( tambem)?( la| dentro| membro| parte| incluid[oa])?$/, /^(e )?(quem|quais|que paises) nao (esta|estao|sao|fazem parte)( la| membros| incluidos)?$/], tr: [/^(peki )?\S+ (de |da )?(icinde|uye|dahil|var) m[iu](dir)?$/, /^(peki )?(kim|hangileri|hangi ulkeler) (uye )?(degil|yok)$/]
  };
  var last = null;
  function norm(t) { return String(t || "").toLowerCase().replace(/ß/g, "ss").replace(/ı/g, "i").replace(/ł/g, "l").replace(/ς/g, "σ").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9α-ω]+/g, " ").trim(); }
  function names(list, L0) {
    var a = list.map(function (iso) { var o = root.livoLand.byIso(iso); return o ? o.n || o.dat : ""; }).filter(Boolean).map(function (n) { return n.charAt(0).toLocaleUpperCase(L0) + n.slice(1); });
    if (L0 === "de") a = a.map(function (n) { return n === "Niederlande" ? "die Niederlande" : n === "Slowakei" ? "die Slowakei" : n === "Türkei" ? "die Türkei" : n === "Schweiz" ? "die Schweiz" : n === "Ukraine" ? "die Ukraine" : /^USA$|^Vereinigte Staaten/.test(n) ? "die USA" : n; });
    var bare = function (n) { return n.replace(/^die /, ""); };
    a.sort(function (x, y) { return bare(x).localeCompare(bare(y), L0); });
    return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + AND[L0] + a[a.length - 1];
  }
  function whole(w) { return new RegExp("(^| )(?:" + w + ")(?= |$)", "g"); }
  root.livoBuendnis = function (text) {
    var l = typeof LANG !== "undefined" ? LANG : "de", X = L[l], s = norm(text), k, key = "", rest, isC, isQ, isN, no, r, one;
    if (!X || !s || s.length > 110 || !root.livoLand || !livoLand.byIso || !livoLand.byIso("DE")) return null;
    function out(k2, mode) {
      last = { k: k2, at: Date.now() };
      return (mode === "x" ? X.x : mode === "h" ? X.h[k2] : X.s[k2]).replace("{n}", (G[k2] || EU).length).replace("{l}", function () { return names(G[k2] || EU, l); }).replace("{o}", function () { return names(OUT, l); });
    }
    if (last && Date.now() - last.at < 300000 && new RegExp("^(?:" + X.more + ")$").test(s)) return out(last.k);
    if (last && Date.now() - last.at < 300000 && DABEI[l]) {
      if (last.k === "eu" && DABEI[l][1].test(s)) return out("eu", "x");
      if (DABEI[l][0].test(s) && root.livoLand.inText && (one = livoLand.inText(s)) && one.list.length === 1) { r = (G[last.k] || EU).indexOf(one.list[0].iso) >= 0; k = one.list[0]; last.at = Date.now(); return X.y[r ? 0 : 1].replace("{c}", l === "de" ? livoLand.nom(k) : k.n || k.dat); }
    }
    for (k in { schengen: 1, nato: 1, g7: 1, eu: 1, euro: 1, europa: 1 }) if (whole(X[k]).test(s)) { key = k; break; }
    if (!key) { if (last && !/^\S+$/.test(s)) last = null; return null; }
    if (key === "schengen" || key === "eu") rest = s; // "Schengen-Länder der EU" bleibt Schengen
    rest = s.replace(whole(X[key]), " ").replace(/\s+/g, " ").trim();
    isC = whole(X.c).test(s); isN = whole(X.n).test(rest); isQ = whole(X.q).test(rest); no = whole(X.no).test(rest);
    // "Ist die Schweiz in der NATO?": genau ein Land im Satz, sonst nur Füllwörter ("in der EU?" beantwortet laender.js)
    if (!isC && !isN && (key === "nato" || key === "schengen" || key === "g7") && root.livoLand.inText) {
      one = livoLand.inText(rest);
      if (one && one.list.length === 1 && !one.rest.replace(whole(X.f + "|gehort|kein|mitgliedsland"), " ").trim()) { r = G[key].indexOf(one.list[0].iso) >= 0; k = one.list[0]; last = { k: key, at: Date.now() }; return X.y[r ? 0 : 1].replace("{c}", l === "de" ? livoLand.nom(k) : k.n || k.dat); }
      return null;
    }
    if (rest.replace(whole([X.c, X.q, X.n, X.no, X.f].join("|")), " ").trim()) return null;
    if (!isC) return null;
    if (no) return key === "eu" ? out("eu", "x") : null;
    if (isN) return X.h[key] ? out(key, "h") : null;
    if (key === "eu" && l === "tr" && /avrupa ulkeleri/.test(s)) key = "europa";
    return out(key);
  };
  root.livoBuendnis.forget = function () { last = null; };
})(typeof window !== "undefined" ? window : globalThis);
