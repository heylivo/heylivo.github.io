// heylivo: Rückfragen in "Frag Livo" (seit 26.12.2026). Rechnet nur auf dem Gerät, sagt nur geprüfte Antworten aus dem Fragenkatalog.
//   "Erklär mir das genauer", "Noch mehr dazu?"  -> die nächste passende Antwort zum selben Thema, sonst ehrlich "mehr weiß ich nicht"
//   "Ist das gefährlich für ihn?" nach "Darf mein Hund Schokolade essen?" -> Antwort zu Thema + neuem Wort; steht es schon in der
//   letzten Antwort (giftig, Tierarzt), kommt diese noch einmal
// more = ganzer Satz (Kleinbuchstaben ohne Akzente, katalog.js simple), pron = Wörter für das Thema von eben, and = Bindewort für
// livoKatalog.next, bad = Fragen nach Gefahr, warn = so klingt eine Warnung in der Antwort. In index.html NACH katalog.js laden.
(function () {
  var T = {
    de: { more: /^(bitte )?(kannst du |konntest du |wurdest du )?(mir )?(bitte )?(erklar\S*|erzahl\S*|sag\S*|beschreib\S*)( mir| uns)?( das| es| dazu| davon| daruber)?( bitte| noch| etwas| ein bisschen| mal)*( genauer| naher| ausfuhrlicher| mehr| besser)( dazu| daruber| davon| bitte| erklaren| sagen| erzahlen| beschreiben)*$|^(bitte )?(kannst|konntest|wurdest) du (mir |uns )?(das |es |dazu )?(bitte |noch |etwas )*(genauer |naher |ausfuhrlicher |mehr |besser )(dazu |daruber )?(erklaren|sagen|erzahlen|beschreiben)$|^(noch |etwas |und )*(mehr|genauer|ausfuhrlicher)( dazu| daruber| davon| bitte| infos?| informationen| details)*$|^(was|und was) (weisst du |gibt es |kannst du mir )?(sonst )?noch( mehr)?( dazu| daruber)?( sagen| wissen)?$|^mehr (infos?|informationen|details)( dazu| bitte)*$/,
      pron: /(^| )(das|es|ihn|ihm|ihr|er|sie|die|der|davon|damit|dafur|dagegen|dabei|den|diese\S*)( |$)/, and: "und", bad: /(gefahrlich|giftig|schadlich|schlimm|ungesund|riskant)/, warn: /giftig|gefähr|schäd|tierarzt|zum arzt|112|116 ?117|sofort/i,
      also: "Dazu passt auch: „{q}“", none: "Mehr weiß ich dazu leider nicht. Frag mich gern etwas Genaueres." },
    en: { more: /^(please )?(can you |could you |would you )?(please )?(explain|tell me|describe|say)( that| it| this| me)*( a bit| a little| some)?( more| further| in more detail| in detail| better)( about (it|that|this)| detail\S*| please| precisely)*$|^(and |some |any )*more( about (it|that|this)| details?| info\S*| on (it|that|this)| please)*$|^(what|anything) else( do you know| can you tell me)?( about (it|that|this))?$/,
      pron: /(^| )(it|that|this|him|her|he|she|them|they|those|these)( |$)/, and: "and", bad: /(dangerous|toxic|poison\S*|harmful|bad|risky|unhealthy|serious)/, warn: /toxic|poison|danger|harm|vet\b|doctor|112|999|911|right away|at once/i,
      also: "This fits too: “{q}”", none: "Sorry, that's all I know about it. Feel free to ask me something more specific." },
    el: { more: /^(μπορεισ να |θα μπορουσεσ να )?(μου )?(το )?(εξηγησ\S*|πεσ|πεισ|πεστε|περιγραψ\S*)( μου)?( το| αυτο| κατι)*( λιγο| ακομα| ακομη)*( πιο αναλυτικα| καλυτερα| περισσοτερα| αναλυτικα| παραπανω| πιο συγκεκριμενα)( γι αυτο| γι' αυτο| για αυτο| σχετικα)*$|^(και |κατι |λιγα )*(περισσοτερα|πιο αναλυτικα|παραπανω)( γι αυτο| γι' αυτο| για αυτο| παρακαλω)*$|^τι αλλο( ξερεισ)?( γι αυτο| γι' αυτο| για αυτο)?$/,
      pron: /(^| )(αυτο|αυτα|αυτη|αυτον|αυτην|τον|την|το|του|τησ|γι)( |$)/, and: "και", bad: /(επικινδυν\S*|δηλητηριωδ\S*|τοξικ\S*|βλαβερ\S*|ανθυγιειν\S*|σοβαρ\S*)/, warn: /τοξικ|δηλητ|επικίνδυν|βλαβερ|κτηνίατρ|γιατρ|112|αμέσως/i,
      also: "Ταιριάζει και αυτό: «{q}»", none: "Δυστυχώς δεν ξέρω κάτι παραπάνω γι' αυτό. Ρώτα με κάτι πιο συγκεκριμένο." },
    es: { more: /^(por favor )?(me )?(puedes |podrias )?(me )?(lo )?(explica\S*|dime|decir\S*|cuenta\S*|contar\S*)( eso| esto| lo| algo| un poco)*( mas| mejor| con mas detalle)( detalles?| sobre (eso|esto|ello)| por favor| detalladamente)*$|^(y |algo |un poco )*mas( detalles?| informacion| sobre (eso|esto|ello)| por favor)*$|^(y )?que mas( sabes)?( sobre (eso|esto|ello)| de eso)?$/,
      pron: /(^| )(eso|esto|lo|la|el|ella|le|ello|esta|este)( |$)/, and: "y", bad: /(peligros\S*|toxic\S*|venenos\S*|dañin\S*|danin\S*|malo|mala|grave|perjudicial)/, warn: /tóxic|venen|peligr|dañ|veterinari|médic|112|enseguida/i,
      also: "También viene al caso: “{q}”", none: "Lo siento, no sé más sobre eso. Pregúntame algo más concreto." },
    fr: { more: /^(s'il (te|vous) plait )?(tu peux |vous pouvez |peux-tu |pouvez-vous |pourriez-vous )?(me |m')?(l')?(expliqu\S*|dis|dites|dire|racont\S*|decri\S*)([- ]moi)?( ca| cela| le| en)*( un peu)?( plus| mieux| davantage| en detail)( en detail| de details?| precisement| a ce sujet| la-dessus| sur (ca|cela)| s'il (te|vous) plait)*$|^(et |un peu )*(plus|davantage)( de details?| d'infos?| d'informations| a ce sujet| la-dessus| sur (ca|cela)| s'il (te|vous) plait)*$|^(et )?(quoi d'autre|que sais-tu d'autre|que savez-vous d'autre)( a ce sujet| la-dessus)?$/,
      pron: /(^| )(ca|cela|c'est|ce|il|elle|lui|le|la|l'|y|en|est-ce)( |$)/, and: "et", bad: /(dangereu\S*|toxique\S*|nocif\S*|mauvais\S*|grave\S*|poison\S*)/, warn: /toxique|danger|nocif|poison|vétérinaire|médecin|112|tout de suite/i,
      also: "Cela va avec : « {q} »", none: "Désolé, je n'en sais pas plus. Posez-moi une question plus précise." },
    it: { more: /^(per favore )?(mi )?(puoi |potresti )?(me lo )?(spieg\S*|dimmi|dirmi|racconta\S*|descriv\S*)( questo| lo| qualcosa| un po')*( meglio| di piu| piu)( nel dettaglio| dettagli\S*| precisamente| su (questo|cio)| al riguardo| per favore)*$|^(e |qualcosa |un po' )*(di )?piu( dettagli| informazioni| su (questo|cio)| al riguardo| per favore)*$|^(e )?(che|cosa|che cosa) altro( sai)?( su (questo|cio)| al riguardo)?$/,
      pron: /(^| )(questo|quello|lo|la|lui|lei|gli|cio|e|esso)( |$)/, and: "e", bad: /(pericolos\S*|tossic\S*|velenos\S*|dannos\S*|nociv\S*|grave|male)/, warn: /tossic|velen|pericol|dannos|nociv|veterinari|medico|112|subito/i,
      also: "C'entra anche: «{q}»", none: "Mi dispiace, non so altro su questo. Chiedimi qualcosa di più preciso." },
    nl: { more: /^(kun je |kan je |zou je |wil je )?(me |mij )?(dat |het |dit )?(alsjeblieft )?(leg|vertel|zeg|uitleggen|vertellen|beschrijf)?( me| mij)?( dat| het| dit| eens| er| wat| iets| nog)*( beter| nader| uitgebreider| meer| preciezer)( over| erover| daarover| uit| uitleggen| vertellen| alsjeblieft)*$|^(nog |wat |iets |en )*(meer|uitgebreider)( erover| daarover| info\S*| details| alsjeblieft)*$|^wat (weet je )?(er )?nog meer( erover| daarover)?$/,
      pron: /(^| )(dat|het|dit|hem|haar|hij|zij|ze|die|daarvan|daarmee|ervan)( |$)/, and: "en", bad: /(gevaarlijk\S*|giftig\S*|schadelijk\S*|slecht\S*|erg|ongezond)/, warn: /giftig|gevaar|schadelijk|dierenarts|arts|huisarts|112|meteen/i,
      also: "Dit past er ook bij: “{q}”", none: "Sorry, meer weet ik er niet over. Vraag me gerust iets preciezers." },
    pl: { more: /^(prosze )?(czy )?(mozesz |moglbys |moglabys )?(mi )?(to )?(wyjasni\S*|wytlumacz\S*|powiedz\S*|opowiedz\S*|opisz\S*)( mi| to| cos| o tym)*( dokladniej| wiecej| lepiej| szczegolowo| blizej)( o tym| na ten temat| prosze)*$|^(i |a |troche |cos )*(wiecej|dokladniej)( o tym| na ten temat| informacji| szczegolow| prosze)*$|^(i |a )?co (jeszcze|wiecej)( wiesz)?( o tym| na ten temat)?$/,
      pron: /(^| )(to|tego|tym|go|jego|jej|ja|on|ona|jemu|mu|niego|niej)( |$)/, and: "a", bad: /(niebezpieczn\S*|trujac\S*|szkodliw\S*|grozn\S*|zle|niezdrow\S*|toksyczn\S*)/, warn: /truj|toksyczn|niebezpiecz|szkod|weterynarz|lekarz|112|natychmiast|od razu/i,
      also: "Pasuje też: „{q}”", none: "Niestety więcej o tym nie wiem. Zapytaj mnie o coś dokładniejszego." },
    pt: { more: /^(por favor )?(pode |podes |poderia |podia )?(me )?(expli[cq]\S*|diz-me|diga-me|diz|dizer-me|dizer|conta-me|conte-me|descrev\S*)( me)?( isso| isto| melhor| algo| um pouco)*( mais| melhor| em detalhe)( em detalhe| detalhes| detalhadamente| sobre (isso|isto)| por favor)*$|^(e |algo |um pouco )*mais( detalhes| informacoes| sobre (isso|isto)| por favor)*$|^(e )?(o )?que mais( sabe\S*)?( sobre (isso|isto))?$/,
      pron: /(^| )(isso|isto|ele|ela|lhe|o|a|dele|dela|nele)( |$)/, and: "e", bad: /(perigos\S*|toxic\S*|venenos\S*|prejudicia\S*|mau|ma|grave|nociv\S*)/, warn: /tóxic|venen|perig|nociv|prejudic|veterinári|médic|112|logo|já/i,
      also: "Também vem a propósito: «{q}»", none: "Lamento, não sei mais sobre isso. Pergunte-me algo mais concreto." },
    tr: { more: /^(lutfen )?(bana )?(bunu |onu )?(biraz )?(daha )(detayli|ayrintili|fazla|iyi|acik)( bilgi)?( acikla\S*| anlat\S*| soyle\S*| ver\S*| misin| lutfen)*$|^(biraz )?daha fazla( bilgi| detay)?( lutfen)?$|^(bununla ilgili |bu konuda )?baska ne(ler)?( biliyorsun)?$/,
      pron: /(^| )(bu|bunu|onu|ona|onun|bunun|o|buna)( |$)/, and: "peki", bad: /(tehlikeli\S*|zehirli\S*|zararli\S*|kotu\S*|ciddi\S*)/, warn: /zehir|tehlike|zarar|veteriner|doktor|112|hemen/i,
      also: "Bu da ilgili: “{q}”", none: "Maalesef bu konuda daha fazlasını bilmiyorum. Bana daha net bir şey sorabilirsin." }
  };
  function K() { return window.livoKatalog; }
  // Das Thema bleibt, auch wenn Livo zwischendurch etwas nicht verstanden hat (greeting.js setzt livoTopic)
  function last() { var l = window.livoTopic; return l && l.entry && l.entry.k === "k" && l.entry.l === LANG && Date.now() - l.at < 600000 ? l : null; }
  var SELF = { de: "das es ihn ihm davon damit dafur dagegen", en: "it that this him them", el: "αυτο αυτα αυτον", es: "eso esto", fr: "ca cela", it: "questo quello cio", nl: "dat het hem", pl: "to tego tym", pt: "isso isto", tr: "bu bunu onu buna" }; // steht für das Thema, wenn kein Hauptwort folgt
  var DROP = {
    de: "ihn ihm ihr sie er es das dies diese dieses davon damit dafur dagegen dabei dazu daruber geht gehen funktioniert klappt auch eigentlich wirklich",
    en: "it him her he she they them that this work works go also really too",
    el: "αυτο αυτον αυτην αυτη αυτα τον την το του τησ γι για γινεται κανει δουλευει πιανει επισησ και",
    es: "eso esto lo la el ella le ello funciona sirve va tambien vale",
    fr: "ca cela c'est ce il elle lui le la y en est-ce marche fonctionne va aussi",
    it: "questo quello lo la lui lei gli cio esso funziona va bene anche",
    nl: "dat het dit hem haar hij zij ze die ervan daarvan daarmee werkt gaat kan ook",
    pl: "to tego tym go jego jej ja on ona jemu mu niego niej dziala mozna tez rowniez",
    pt: "isso isto ele ela lhe dele dela nele funciona da serve tambem",
    tr: "bu bunu onu ona onun bunun o buna olur mu mi icin da de calisir"
  }; // sagt nichts über das Neue in der Rückfrage
  var SIZE = { de: [/gross|klein|dick|dunn/, /gross|dicke/], en: [/ (big|large|small|thick|thin)/, /size|thick|large/], el: [/μεγαλ|μικρ|χοντρ/, /μεγεθ|παχ|μεγαλ/], es: [/grande|pequen|grues/, /taman|grosor|grande/], fr: [/ gros|grand|petit|epais/, /taille|epaisseur|gross/], it: [/grand|piccol|gross|spess/, /grandezza|dimension|misura|grand/], nl: [/groot|klein|grote|dik/, /groott|maat|dikte|grote/], pl: [/duz|mal[aey]|grub/, /wielkosc|rozmiar|grubosc/], pt: [/grand|pequen|gross/, /tamanho|espessura|grand/], tr: [/buyuk|kucuk|kalin/, /boy|buyuklug|kalinlig/] };
  var IF = { de: /^(und|aber) (wenn|falls) /, en: /^(and|but) (what )?if /, el: /^(και|αλλα) (αν|εαν|οταν) /, es: /^(y|pero) si /, fr: /^(et|mais) (si |s il)/, it: /^(e|ma) se /, nl: /^(en|maar) (als|wanneer) /, pl: /^(a|i|ale) (jesli|jezeli|gdy|jak) /, pt: /^(e|mas) se /, tr: /^(peki|ya) .*(sa|se|yorsa|irsa|ursa|arsa)$/ };
  var OWN = { de: /(^| )mein(e[mnrs]?)?(?= )/, en: /(^| )(my|our)(?= )/, el: /(^| )(ο|η|το|μου|μασ)(?= |$)/g, es: /(^| )(mis?|nuestr[oa]s?)(?= )/, fr: /(^| )(mon|ma|mes|notre|nos)(?= )/, it: /(^| )(il|la|i|le|mio|mia|miei|mie)(?= )/g, nl: /(^| )(mijn|onze|ons)(?= )/, pl: /(^| )(moj|moja|moje|nasz|nasza)(?= )/, pt: /(^| )((o|a|os|as) )?(meus?|minhas?)(?= )/, tr: /$^/ };
  function content(t) { var d = DROP[LANG].split(" "); return K().content(t).filter(function (w) { return d.indexOf(w) < 0; }); }
  function self(t) { var p = SELF[LANG].split(" "), c = content(t), w = K().plain(t).split(" "); return w.some(function (x, i) { return p.indexOf(x) >= 0 && (w[i + 1] !== c[0] || T[LANG].bad.test(c[0] || "")); }); }
  var chain = null; // { root, said, now }: "Noch mehr?" geht vom ersten Thema weiter
  window.livoRueck = {
    // "Erklär mir das genauer": { t, entry } oder null
    more: function (text) {
      var X = T[LANG], l = last();
      if (!X || !K() || !X.more.test(K().plain(text))) return null;
      if (!l) return window.livoLast && Date.now() - livoLast.at < 600000 && /^(help:(miss|no)|katalog|wissen|land|calc|fact)$/.test(livoLast.kind) ? { t: X.none, none: 1 } : null;
      if (!chain || chain.l !== LANG || chain.now !== l.entry.i) chain = { l: LANG, root: l.entry.i, said: [l.entry.i] };
      var r = K().related(chain.root, chain.said);
      if (!r) return { t: X.none, none: 1 };
      chain.now = r.i; chain.said.push(r.i);
      return { t: X.also.replace("{q}", r.q) + " " + r.a };
    },
    // "Ist das gefährlich für ihn?": Text oder ""
    ref: function (text) {
      var X = T[LANG], l = last(), s = K() ? K().plain(text) : "";
      if (!X || !l || s.split(" ").length > 9) return "";
      // "Und Trauben?" nach "Erklär mir das genauer": noch einmal mit dem ersten Thema
      if (K().isNext(text)) return chain && chain.l === LANG && chain.now === l.entry.i && chain.root !== chain.now ? K().follow(chain.root, text) : "";
      if (!X.pron.test(s)) return "";
      var c = content(text);
      if (!c.length || c.length > 2) return "";
      // Steht die Gefahr schon in der letzten Antwort, kommt sie noch einmal - ohne "Nein," davor, das wäre hier die falsche Antwort
      if (X.bad.test(s) && c.length === 1 && X.warn.test(l.t)) return K().repeat(l.entry.i).replace(/^(?:nein|no|όχι|non|nee|nie|não|hayır)[,.]? +(\p{L})/iu, function (m, x) { return x.toLocaleUpperCase(LOCALE); });
      return K().follow(l.entry.i, X.and + " " + c.join(" "), true);
    },
    // "Und wenn sie groß sind?": Steht es schon in der letzten Antwort ("je nach Größe"), kommt sie noch einmal; sonst eine Antwort zum
    // selben Thema oder ehrlich "mehr weiß ich nicht". "Und meine Katze?" nach "Darf mein Hund …?" = "Und Katzen?"
    cond: function (text) {
      var X = T[LANG], l = last(), s = K() ? K().plain(text) : "";
      if (!X || !l || !K().isNext(text) || s.split(" ").length > 9 || K().said(text)) return "";
      var bare = s.replace(OWN[LANG], " ").replace(/ +/g, " ").trim();
      if (bare !== s) return K().follow(l.entry.i, bare) || K().older(bare) || "";
      if (!IF[LANG].test(s)) return "";
      var c = content(text), a = " " + K().plain(l.t) + " ";
      if (c.length && c.some(function (w) { return w.length > 3 && a.indexOf(" " + w.slice(0, Math.max(4, w.length - 2))) >= 0; })) return K().repeat(l.entry.i);
      if (SIZE[LANG][0].test(s) && SIZE[LANG][1].test(a)) return K().repeat(l.entry.i); // "groß" - "je nach Größe"
      return K().follow(l.entry.i, text, true) || X.none;
    },
    // Antwort zu etwas anderem, obwohl "das" das Thema von eben meint ("Geht das auch mit Essig?" - Haltbarkeit von Essig)?
    off: function (text, entry) {
      var X = T[LANG], l = last(), w = X && K() ? K().plain(text).split(" ") : [], c = X && K() ? content(text) : [];
      if (!X || !l || !entry || entry.k !== "k" || entry.i === l.entry.i || c.length !== 1 || w.length > 8 || K().said(text)) return "";
      if (!self(text) || K().akin(l.entry.i, entry.i)) return "";
      return X.none;
    },
    // Nicht verstanden: Bleibt das Thema von eben? Nur, wenn der Satz sich darauf bezieht - "Was hilft gegen Fieber?" ist ein neues
    keep: function (text) { return !!T[LANG] && !!K() && (self(text) || K().plain(text).split(" ").length < 3 || K().isNext(text)); },
    texts: T
  };
})();
