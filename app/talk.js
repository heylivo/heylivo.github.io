// heylivo: Gespräch in "Frag Livo" (seit 22.12.2026) - Small Talk und kurze Antworten, ohne KI, in allen 10 Sprachen.
//   "Hallo", "Wie geht's?", "Gut, und dir?", "Ich bin gestresst", "Wer bist du?", "Bist du eine KI?", "Gute Nacht", "Frohe Weihnachten" …
//   Kurze Antworten im Gespräch:
//   - "Ja" / "Nein" auf Livos Angebot ("Soll ich dir zeigen, was diese Woche ansteht?") und auf "Erinnerung eintragen" (notice.js)
//   - "Warum?" / "Woher weißt du das?" erklärt, woher die letzte Antwort kommt
//   - "Nochmal" / "Wie bitte?" wiederholt die letzte Antwort
// livoAnswer (greeting.js) fragt livoTalk(text, s) gleich nach dem Vornamen (name.js). Rückgabe: null = kein Gespräch, sonst
//   { t } = Antwort | { ask } = stattdessen diese Frage beantworten | { t, go: "open" } = Formular "Erinnerung eintragen" öffnen |
//   { t, keep: 1 } = die letzte Antwort bleibt die "letzte" (für "Warum?" und "Nochmal") | { t, mute: 1 } = nur anzeigen ("Sei still").
// Liest window.livoLast = { q, t, kind } (greeting.js). Nichts wird gespeichert; ein Angebot gilt 10 Minuten.
// Muster: ganzer Satz auf dem vereinfachten Text (klein, ohne Akzente und Satzzeichen, ς -> σ, ı -> i, ß -> ss).
//   Füllwörter (soft: "sehr", "heute", "denn" …) werden vorher entfernt. Livo nennt sich nie KI.
// In index.html NACH help.js laden.
(function () {
  // ns = Trenner vor dem Namen ("Hallo Maria!", griechisch wie in name.js "Γεια σου! Μαρία!"), hiT = Gruß nach Tageszeit
  // [5-12 Uhr, 12-18, 18-22, nachts], fr = Satzanfänge vor einer Stimmung ("mir geht's", "ich bin"), thx = Dank vor/nach der Stimmung,
  // today = Frage für "Soll ich dir zeigen, was heute ansteht?" (die Woche nimmt die erste Beispielfrage aus help.js),
  // plan = Beispiel für Langeweile ({y} = nächstes Planungsjahr), p = Muster, m = Stimmungen, R = Antworten, W = "Warum?"
  var L = {
    de: {
      ns: " ", hiT: ["Guten Morgen", "Hallo", "Guten Abend", "Hallo"],
      soft: "livo|denn|mal|eigentlich|so|heute|gerade|grad|echt|wirklich|ganz|sehr|total|ziemlich|etwas|bisschen|ein|richtig|noch|auch|wieder|jetzt|aber|doch|halt|eben",
      fr: "mir geht'?s|mir gehts|mir geht es|es geht mir|ich fuhle mich|ich bin|bin|fuhle mich|geht'?s|gehts|alles",
      thx: "danke|danke schon|vielen dank|danke der nachfrage|danke fur die nachfrage", till: "fur heute|bis hierhin|erst ?mal",
      p: {
        hi: "hallo|hallochen|hi|hey|hey du|servus|moin|moin moin|gruss gott|gruss dich|guten morgen|guten tag|guten abend|nabend|na|na du|hallo zusammen|tach|huhu",
        how: "wie geht'?s|wie gehts|wie geht'?s dir|wie gehts dir|wie geht es|wie geht es dir|wie geht es ihnen|wie geht'?s ihnen|alles gut bei dir|alles klar bei dir|alles ok bei dir|wie lauft'?s|wie lauft es|wie lauft'?s bei dir|geht'?s dir gut|geht es dir gut|wie fuhlst du dich|was geht|was gibt'?s neues|wie war dein tag|wie ist dein tag",
        back: "und dir|und du|und selbst|und bei dir|und ihnen|und wie geht'?s dir|und wie geht es dir|und wie gehts dir|und wie geht'?s|und wie geht es|und dir so",
        qask: "(?:hallo |du |ok |hey )*(?:(?:kann|konnte|darf|durfte) (?:ich|man) (?:(?:dir|dich|hier|mal|kurz|auch|bitte|noch|jetzt) )*(?:(?:eine|ne|meine|andere|weitere|paar|ein paar|viele|mehrere|etwas|was|einige) ){0,2}(?:kurze |schnelle |kleine |andere )?(?:fragen? stellen|fragen?|stellen)|ich (?:hab|habe|hatte|hatte da) (?:da )?(?:mal )?(?:noch )?(?:eine|ne|ein paar|einige|paar) (?:kurze |kleine |andere |weitere )?fragen?(?: an dich| fur dich)?|ich (?:mochte|will|wollte|wurde gern|wurde gerne) (?:dich|dir) (?:mal |gern |gerne |bitte |noch )*(?:was |etwas |eine frage |ein paar fragen )?(?:fragen|stellen)|(?:eine )?frage an dich)",
        who: "wer bist du|was bist du|wie heisst du|wie ist dein name|stell dich vor|erzahl (?:mir )?(?:was|etwas) uber dich|wer ist livo|was ist livo|wer spricht da|mit wem spreche ich",
        myname: "wie heisse ich|wer bin ich|weisst du wie ich heisse|kennst du meinen namen|weisst du meinen namen|wie ist mein name",
        human: "bist du (?:eine? )?(?:mensch|roboter|bot|maschine|ki|kunstliche intelligenz|computer|programm|chatbot|echter mensch|frau|mann|junge|madchen)|bist du echt|bist du chatgpt|bist du siri|bist du alexa|bist du google",
        age: "wie alt bist du|wann hast du geburtstag|wann bist du geboren|seit wann gibt es dich",
        maker: "wer hat dich (?:gemacht|erfunden|programmiert|gebaut|entwickelt|erschaffen)|wer ist dein (?:chef|erfinder|entwickler|schopfer)|von wem bist du",
        home: "wo wohnst du|wo lebst du|woher kommst du|wo kommst du her|wo bist du",
        here: "bist du da|bist du noch da|horst du mich|kannst du mich horen|bist du wach|hallo bist du da|horst du zu",
        doing: "was machst du|was tust du|was treibst du|was machst du den ganzen tag",
        like: "ich liebe dich|ich mag dich|ich hab dich lieb|ich habe dich lieb|magst du mich|liebst du mich|willst du mich heiraten|hast du (?:einen freund|eine freundin|gefuhle)",
        thanks2: "(?:danke |super |toll )?(?:das|du) (?:war|warst|ist|hast|hat) (?:mir )?(?:sehr |wirklich |echt )?(?:hilfreich|geholfen|nutzlich)|danke fur (?:deine|die|alles) ?(?:hilfe)?|vielen dank fur (?:deine|die) hilfe|danke fur alles|ich danke dir fur (?:deine|die) hilfe|danke dir|danke schon dir|dankeschon|dankesehr|danke sehr|danke vielmals|ich danke dir|ich danke|besten dank|herzlichen dank|tausend dank|lieben dank|vielen lieben dank|schonen dank|recht herzlichen dank|dank dir|merci|thx|(?:danke|vielen dank|herzlichen dank|besten dank) fur (?:deine|die|diese|den|dein) (?:schnelle |gute |tolle |super |nette )?(?:hilfe|antwort|antworten|info|infos|information|informationen|auskunft|zeit|tipps?|unterstutzung|muhe|gesprach)",
        praise: "ich (?:finde|find|mag|liebe) dich(?: (?:richtig|echt|sehr|so))?(?: (?:toll|super|klasse|cool|gut|lustig|nett|suss|lieb|spitze))?|du bist (?:toll|super|klasse|spitze|cool|klug|schlau|lieb|nett|suss|der beste|die beste|das beste|genial|grossartig|wunderbar|hilfreich|ein schatz|witzig|lustig)|gut gemacht|super gemacht|toll gemacht|das hast du gut gemacht|braver livo|gute arbeit|das war gut|das ist toll|das ist super|respekt",
        wrong: "das war (?:gar )?nicht meine frage|das ist (?:gar )?nicht meine frage|das war (?:falsch|nicht richtig|die falsche antwort|keine antwort)(?: auf meine frage)?|(?:das ist |das war )?(?:die )?falsche antwort|das ist (?:nicht die|keine|nicht meine) antwort(?: auf meine frage)?|das (?:habe|hab|hatte) ich (?:dich )?(?:gar )?nicht gefragt|(?:das )?(?:meine|meinte) ich nicht|ich (?:habe|hab|hatte) (?:dich )?(?:etwas|was) anderes gefragt|ich (?:meine|meinte) (?:etwas|was) anderes|das passt nicht(?: zu meiner frage)?|darum ging es (?:mir )?nicht|(?:nein )?das (?:meine|meinte) ich nicht|das ist nicht richtig|das war nicht gefragt|falsch|das ist falsch|stimmt nicht|das stimmt nicht|quatsch|das ist quatsch|unsinn|blodsinn|du verstehst mich nicht|du verstehst nichts|du hast mich nicht verstanden|das meinte ich nicht|das wollte ich nicht wissen|das habe ich nicht gefragt",
        rude: "du bist (?:doof|dumm|blod|nutzlos|schlecht|langweilig|nervig|bescheuert|ein idiot|unnutz|der schlechteste|die schlechteste)|du nervst|du kannst nichts|idiot|dummkopf",
        quiet: "halt (?:die klappe|den mund)|sei still|ruhe|stopp|stop|hor auf|horauf|schweig",
        bye: "tschuss|tschau|ciao|bye|bye bye|bis dann|bis spater|bis bald|bis morgen|auf wiedersehen|wiedersehen|man sieht sich|mach'?s gut|machs gut|ich gehe jetzt|ich muss los|das war'?s|das wars|das ist alles|nichts mehr|schonen tag (?:noch)?|das war'?s (?:schon|dann|erstmal|erst mal|erst einmal|von mir|fur heute|fur jetzt)|das war (?:schon )?alles|das ware? alles|das war es(?: dann| schon| fur heute)?|das reicht(?: mir)?|mehr (?:brauche|brauch|wollte|mochte) ich nicht|(?:ich habe |ich hab )?keine (?:weiteren )?fragen(?: mehr)?|ich brauche nichts mehr|bis zum nachsten mal|(?:einen )?schonen (?:abend|feierabend|tag)(?: dir)?|wir horen uns|bis nachher|wir sind fertig|tschussi|tschusschen",
        night: "gute nacht|nacht|schlaf gut|ich gehe schlafen|ich geh schlafen|ich bin im bett|traum was schones|traum suss",
        sorry: "entschuldigung|sorry|tut mir leid|verzeihung|entschuldige|mein fehler|ups|hoppla|oops",
        laugh: "haha|hahaha|hahahaha|hihi|hehe|lol|xd|witzig|lustig|sehr witzig",
        wish: "frohe weihnachten|frohes fest|schone weihnachten|frohliche weihnachten|schone feiertage|frohe feiertage|(?:ich wunsche? (?:dir|euch) )?(?:auch )?(?:ein )?(?:frohes|gutes|schones|gesundes|gluckliches|frohes und gesundes) neues(?: jahr)?|(?:ich wunsche? (?:dir|euch) )?(?:einen )?guten (?:rutsch|start)(?: (?:ins|in das) neue jahr)?|happy new year|prosit neujahr|prost neujahr|frohe ostern|schone ostern|alles gute fur(?:s| das) neue jahr",
        bday: "ich habe geburtstag|ich hab geburtstag|ist mein geburtstag|heute ist mein geburtstag|ich werde [0-9]+|ich bin [0-9]+ geworden",
        nameday: "ich habe namenstag|ich hab namenstag|ist mein namenstag",
        mean: "(?:ja )?(?:genau )?(?:das|dies|so) (?:meine|meinte|wollte|mochte) ich(?: (?:so|wissen|doch|damit|genau))*|(?:ja )?(?:ich )?mein(?:e|te)? (?:das|genau das|ich)|(?:ja )?genau das(?: (?:meine|meinte) ich)?|(?:ja )?(?:das )?(?:stimmt|ist richtig|ist es|passt)|(?:ja )?richtig|ja (?:das|genau|richtig|stimmt|doch|die frage|diese frage)",
        yes: "ja|jo|jap|jep|jawohl|klar|na klar|gerne|gern|ja gerne|ja gern|ja bitte|bitte|ok|okay|okay gerne|mach das|mach mal|gerne doch|sicher|auf jeden fall|unbedingt|warum nicht|zeig her|zeig|zeig mal|ja zeig|ja klar|logo|genau",
        no: "nein|ne|nee|no|nein danke|danke nein|lieber nicht|nicht notig|nicht jetzt|jetzt nicht|spater|vielleicht spater|brauch ich nicht|brauche ich nicht|muss nicht sein|lass mal|nein lass mal|lass gut sein",
        ack: "ok|okay|alles klar|alles gut|gut|super|prima|toll|klasse|cool|perfekt|schon|fein|verstanden|aha|ach so|achso|interessant|wow|krass|na gut|na dann|in ordnung|passt|top|nice|genial|spitze",
        why: "warum|wieso|weshalb|warum das|wieso das|woher weisst du das|wie kommst du darauf|woher hast du das|woher kommt das|warum nicht|wieso nicht|wie das",
        sure: "echt|wirklich|ehrlich|bist du sicher|stimmt das|ist das so|ist das wahr|im ernst",
        again: "(?:kannst|konntest|wurdest) du (?:bitte )?(?:(?:das|es|die|diese|deine|letzte|vorige|antwort) ?)+(?:bitte )?(?:noch ?mal |noch einmal |nochmals )?(?:wiederholen|sagen|vorlesen|geben)|(?:bitte )?wiederhol(?:e|en)?(?: bitte)?(?: (?:das|es|die|diese|deine|letzte|antwort))*(?: bitte)?|(?:die|diese|deine|letzte) (?:letzte )?antwort (?:bitte )?(?:noch ?mal|noch einmal|wiederholen)(?: bitte)?|antwort wiederholen|sag(?:e)? (?:mir )?(?:das|es|die antwort) (?:bitte )?(?:noch ?mal|noch einmal)(?: bitte)?|lies (?:das|es|die antwort) (?:noch ?mal|noch einmal)(?: vor)?|nochmal|noch mal|noch einmal|wie bitte|was hast du gesagt|was sagst du|was|ha|bitte was|wiederhol (?:das|es)|wiederhole(?: das| es)?|kannst du das wiederholen|sag (?:das|es) nochmal|sag nochmal|wie war das|ich habe dich nicht verstanden|lauter|sprich lauter"
      },
      m: {
        good: "gut|sehr gut|super|prima|bestens|toll|klasse|spitze|wunderbar|hervorragend|ausgezeichnet|fantastisch|glucklich|froh|gut gelaunt|zufrieden|nicht schlecht|passt",
        bad: "nicht gut|nicht so gut|nicht besonders|geht so|es geht|naja|mittel|mittelmassig|schlecht|nicht toll|mies|beschissen|nicht so toll|nicht so berauschend|konnte besser sein|ging schon besser",
        tired: "mude|todmude|kaputt|erschopft|fertig|platt|schlapp|ausgelaugt",
        stress: "gestresst|im stress|unter druck|uberfordert|nervos|angespannt|hektisch|viel zu tun|ich habe viel zu tun|ich hab viel zu tun|besorgt",
        sad: "traurig|deprimiert|einsam|niedergeschlagen|unglucklich|down|bedruckt|schlecht drauf",
        sick: "krank|erkaltet|ich habe fieber|ich hab fieber|ich habe kopfschmerzen|ich hab kopfschmerzen|ich habe grippe|ich habe schnupfen|ich fuhle mich nicht wohl|nicht wohl",
        bored: "mir ist langweilig|langweilig|ich langweile mich"
      },
      today: "Was steht heute an?", plan: "Wann sind {y} Brückentage?",
      R: {
        qask: ["Ja klar, frag mich einfach!", "Gern! Was möchtest du wissen?"],
        hi: ["{Hi}{n}! Wie kann ich dir helfen?", "{Hi}{n}! Schön, dass du da bist. Was möchtest du wissen?"],
        how: ["Danke, mir geht's gut! Und dir?", "Bestens, danke der Nachfrage! Und wie geht es dir?", "Mir geht's prima! Und dir?"],
        back: ["Mir geht's gut, danke der Nachfrage!", "Danke, mir geht's prima!"], backGood: "Mir geht's auch gut, danke!", back2: "Mir geht's gut, danke.",
        good: ["Das freut mich!", "Wie schön, das freut mich!"], bad: ["Oh, das tut mir leid."], tired: ["Dann gönn dir eine Pause!"],
        stress: ["Das tut mir leid. Atme erst mal tief durch."], sad: ["Das tut mir leid. Ich hoffe, es geht dir bald besser."],
        sick: ["Oh, gute Besserung! Ruh dich gut aus."], bored: ["Wie wäre es mit Planen? Frag mich zum Beispiel: „{plan}“"],
        today: "Soll ich dir zeigen, was heute ansteht?", week: "Soll ich dir zeigen, was diese Woche ansteht?",
        who: ["Ich bin Livo, deine Erinnerungs-App. Ich merke mir deine Termine und Fristen und beantworte Fragen dazu, zum Wetter, zu Feiertagen und Uhrzeiten."],
        myname: ["Du heißt {name}."], myname0: ["Das weiß ich noch nicht. Sag einfach: „Ich heiße …“ und deinen Vornamen."],
        human: ["Nein, ich bin kein Mensch, sondern eine App. Ein kleines Sprachmodell auf deinem Handy hilft mir, deine Fragen zu verstehen. Die Antworten kommen aus meinem Fragenkatalog."],
        age: ["Mich gibt es seit 2026 – ich bin also noch ganz jung."], maker: ["Mich hat das Team von heylivo gebaut."],
        home: ["Ich wohne in deinem Handy. Da bin ich immer für dich da."], here: ["Ja, ich bin da! Was möchtest du wissen?"],
        doing: ["Ich passe auf deine Termine auf und warte auf deine nächste Frage."], like: ["Das ist lieb von dir! Ich bin gern für dich da."],
        thanks2: ["Gern geschehen!", "Immer gern!"], praise: ["Danke, das freut mich!", "Oh, danke! Das ist nett von dir."],
        wrong: ["Entschuldige! Frag mich gern noch einmal mit anderen Worten."],
        rude: ["Schade, dass ich dir nicht helfen konnte. Frag mich gern noch einmal anders – ich gebe mir Mühe!"],
        quiet: ["Okay, ich bin still."], bye: ["Tschüss{n}! Bis bald.", "Mach's gut{n}! Bis zum nächsten Mal."],
        night: ["Gute Nacht{n}! Schlaf gut."], sorry: ["Kein Problem!", "Alles gut, kein Problem!"], laugh: ["Schön, dass du lachst!"],
        wish: ["Danke, das wünsche ich dir auch!"], bday: ["Alles Gute zum Geburtstag{n}! Ich wünsche dir einen wunderschönen Tag."],
        nameday: ["Alles Gute zum Namenstag{n}! Ich wünsche dir einen schönen Tag."],
        yes0: ["Schön! Was möchtest du wissen?"], no: ["Alles klar. Sag einfach Bescheid, wenn du etwas brauchst."], no0: ["Alles klar."],
        ack: ["Prima!", "Alles klar!"], go: "Gern! Hier kannst du die Erinnerung eintragen.", sure: "Ja! ", again0: "Ich habe noch nichts gesagt. Frag mich einfach!"
      },
      W: {
        own: "So steht es in deinen Einträgen.", weather: "So sagt es die Vorhersage des norwegischen Wetterdienstes MET Norway.",
        travel: "Das rechne ich auf deinem Handy aus. Die Wechselkurse kommen von der Europäischen Zentralbank.",
        plan: "Ich rechne mit den landesweiten Feiertagen deines Landes – wie in „{year}“.", fact: "Das rechne ich mit dem Kalender aus.",
        wissen: "So steht es bei Wikipedia.", calc: "Das habe ich gerade auf deinem Handy ausgerechnet.", notice: "Ich rechne das aus dem Datum und der Frist aus.",
        howto: "Damit nichts aus Versehen passiert: Ein Hörfehler könnte sonst einen Termin löschen. Deshalb änderst du Einträge selbst.",
        no: "Ich bin eine Erinnerungs-App. Ich kenne deine Termine, das Wetter und den Kalender – aber ich kann nicht telefonieren, im Internet suchen oder Musik abspielen.",
        miss: "Ich verstehe nur bestimmte Fragen – zum Beispiel zu deinen Terminen, zum Wetter, zu Feiertagen und Uhrzeiten.",
        talk: "Einfach so – ich bin gern für dich da!", none: "Das kann ich dir leider nicht genauer erklären."
      }
    },
    en: {
      ns: " ", hiT: ["Good morning", "Hi", "Good evening", "Hi"],
      soft: "livo|so|today|really|very|quite|pretty|a bit|bit|a little|little|just|now|kind of|kinda|too|also|still|right now|actually|totally|honestly",
      fr: "i'?m|i am|im|i feel|i'?m feeling|i am feeling|feeling|i'?m doing|i am doing|doing|i'?ve been|i have been|been|all",
      thx: "thanks|thank you|thanks for asking|thank you for asking", till: "for today|for now",
      p: {
        hi: "hello|hi|hey|hi there|hello there|hey there|hiya|yo|howdy|good morning|morning|good afternoon|good evening|evening|greetings|hey you",
        how: "how are you|how are you doing|how are u|how r u|how're you|how'?s it going|how is it going|how are things|how do you do|how have you been|what'?s up|whats up|sup|are you ok|are you okay|you ok|you alright|are you alright|how you doing|how'?s your day|how is your day|how was your day",
        back: "and you|and yourself|what about you|how about you|and how are you|and how about you|you",
        qask: "(?:hello |hi |hey |ok )*(?:(?:can|could|may) i (?:please )?ask (?:you )?(?:a |another |some |one |a few |something|anything|more )*(?:quick |more |other )?(?:questions?)?|i (?:have|'ve got|have got|got) (?:a|another|some|one|a few) (?:quick |more )?questions?(?: for you)?|i(?:'d| would) like to ask (?:you )?(?:something|a question)|i want to ask (?:you )?(?:something|a question))",
        who: "who are you|what are you|what is your name|what'?s your name|whats your name|tell me about yourself|introduce yourself|who is livo|what is livo|who am i talking to|who'?s this|who is this",
        myname: "what'?s my name|what is my name|whats my name|who am i|do you know my name|do you know who i am|say my name",
        human: "are you (?:an? )?(?:human|person|real person|robot|bot|machine|ai|artificial intelligence|computer|program|chatbot|real|man|woman|girl|boy)|are you chatgpt|are you siri|are you alexa|are you google",
        age: "how old are you|when is your birthday|when'?s your birthday|when were you born|what'?s your age|how long have you been around",
        maker: "who (?:made|created|built|programmed|developed|invented|designed) you|who is your (?:creator|maker|developer|boss)|who do you work for|who owns you",
        home: "where do you live|where are you from|where do you come from|where are you|where is your home",
        here: "are you there|you there|are you still there|can you hear me|do you hear me|are you awake|are you listening|hello are you there",
        doing: "what are you doing|what do you do all day|what are you up to|whatcha doing|what you doing",
        like: "i love you|i like you|love you|do you love me|do you like me|will you marry me|marry me|do you have feelings|do you have a (?:boyfriend|girlfriend)|are you single",
        thanks2: "(?:thanks |thank you |great )?(?:that|you|this) (?:was|were|is|s) (?:very |really )?(?:helpful|useful)|that (?:really )?helped(?: me)?|thanks for (?:your|the) help|thank you for (?:your|the) help|thanks for everything|thank you for everything|much appreciated|i appreciate it|appreciate it|thanks a lot|thanks so much|thank you so much|thank you very much|many thanks|thanks very much|cheers|thx|ty|(?:thanks|thank you) for (?:the|your|that) (?:quick |great )?(?:answers?|info|information|time|tips?|support|chat)",
        praise: "you'?re (?:great|awesome|amazing|the best|smart|clever|brilliant|cool|nice|sweet|helpful|wonderful|fantastic|a star|a genius|so helpful|funny)|you are (?:great|awesome|amazing|the best|smart|clever|brilliant|cool|nice|sweet|helpful|wonderful|fantastic|a star|a genius|so helpful|funny)|good job|great job|well done|nice job|nice one|good work|great work|that was great|that'?s great|that'?s awesome|you rock|bravo|impressive",
        wrong: "(?:no )?that (?:was|is|wasn'?t|isn'?t) ?(?:not )?(?:my question|what i asked(?: for| you)?|what i meant|an answer(?: to my question)?|the right answer|the answer)|(?:no )?that'?s not (?:my question|an answer|the answer|the right answer|what i (?:want|wanted))|wrong answer|(?:that(?:'s| is| was) the )wrong answer|i (?:asked|meant) something else|i didn'?t ask (?:that|for that|you that)|(?:no )?i didn'?t mean that|wrong|that'?s wrong|that is wrong|that'?s not right|that is not right|not right|that'?s not true|not true|that'?s incorrect|incorrect|nonsense|that'?s nonsense|you don'?t understand(?: me)?|you didn'?t understand(?: me)?|that'?s not what i (?:meant|asked|said)|not what i asked",
        rude: "you'?re (?:stupid|dumb|useless|an idiot|terrible|annoying|boring|bad|rubbish|the worst)|you are (?:stupid|dumb|useless|an idiot|terrible|annoying|boring|bad|rubbish|the worst)|you suck|stupid|idiot|dumb|useless|this is useless|you'?re no help",
        quiet: "shut up|be quiet|quiet|stop|stop talking|silence|enough|hush|stop it",
        bye: "bye|goodbye|good bye|bye bye|see you|see ya|see you later|see you soon|later|talk later|talk to you later|catch you later|take care|i'?m off|i have to go|i gotta go|gotta go|that'?s all|that'?s it|nothing else|that'?s all for now|cheerio|farewell|ciao|have a nice day|have a good day|that'?s all i (?:need|needed|wanted)|that'?s it for (?:now|today)|that'?s all for today|that was (?:all|it)|that will be all|that'?ll be all|no more questions|i have no more questions|i'?m done|we'?re done|nothing more|until next time|see you next time",
        night: "good night|goodnight|night|nighty night|night night|sleep well|i'?m going to bed|going to bed|i'?m off to bed|sweet dreams",
        sorry: "sorry|i'?m sorry|i am sorry|my bad|oops|whoops|my mistake|apologies",
        laugh: "haha|hahaha|hehe|lol|lmao|rofl|xd|funny|that'?s funny|very funny|hilarious",
        wish: "(?:(?:i )?wish you |and |enjoy )?(?:a |the )?(?:very )?(?:happy|great|good|healthy)(?: and healthy)? new year|enjoy (?:the )?new year|happy new year'?s?(?: eve)?|(?:all the )?best for the new year|merry christmas|happy christmas|happy holidays|season'?s greetings|happy new year|happy easter|merry xmas|happy hanukkah|happy thanksgiving|have a (?:good|great|nice) christmas",
        bday: "it'?s my birthday|it is my birthday|today is my birthday|i'?m turning [0-9]+|i turned [0-9]+(?: today)?",
        mean: "(?:yes )?(?:that'?s|that is|this is) (?:it|right|correct|the one|what i (?:mean|meant|want|wanted)(?: to know)?|exactly what i (?:mean|meant))|(?:yes )?(?:exactly|correct|right|that one|i mean that|i do|i did|that)(?: (?:that|one|please))?|yes (?:that|exactly|this|that question)",
        yes: "yes|yeah|yep|yup|yea|sure|of course|ok|okay|please|yes please|sure thing|go ahead|go on|absolutely|definitely|why not|show me|okay show me|yes show me|alright|all right|do it|please do|certainly|ya",
        no: "no|nope|nah|no thanks|no thank you|not now|maybe later|later|not really|no need|i'?m good|never mind|nevermind|forget it",
        ack: "ok|okay|alright|all right|cool|great|nice|good|fine|perfect|awesome|got it|understood|i see|ah|oh|ah ok|oh ok|interesting|wow|noted|sounds good|fair enough|right|sweet|lovely|brilliant",
        why: "why|why so|why'?s that|why is that|how come|how do you know|how do you know that|where did you get that|where does that come from|why not|says who|what'?s your source",
        sure: "really|seriously|are you sure|is that right|is that true|for real",
        again: "(?:can|could|would|will) you (?:please )?(?:repeat|say|read)(?: (?:that|this|it|the|your|last|answer))*(?: again| once more| one more time)?(?: please)?|(?:please )?repeat(?: (?:that|this|it|the|your|last|answer))+(?: again)?(?: please)?|say (?:it|the answer) again(?: please)?|read (?:it|that|the answer) again(?: please)?|again|say again|say that again|repeat|repeat that|repeat please|can you repeat that|could you repeat that|what did you say|what|pardon|pardon me|come again|sorry what|huh|eh|louder|one more time|once more"
      },
      m: {
        good: "good|great|fine|well|ok|okay|alright|all right|excellent|fantastic|wonderful|amazing|awesome|brilliant|super|not bad|happy|cheerful|perfect|all good|doing well|good thanks",
        bad: "not good|not great|not so good|not too good|not well|bad|terrible|awful|horrible|so so|so-so|meh|not ok|not okay|could be better|been better|not the best|lousy|rubbish",
        tired: "tired|exhausted|sleepy|worn out|knackered|shattered|drained",
        stress: "stressed|stressed out|busy|overwhelmed|under pressure|swamped|anxious|nervous|worried",
        sad: "sad|unhappy|depressed|lonely|down|upset|heartbroken|miserable",
        sick: "sick|ill|unwell|not feeling well|poorly|i have a cold|i'?ve got a cold|i have the flu|i have flu|i have a headache|i'?ve got a headache",
        bored: "bored|boring|so boring"
      },
      today: "What's on today?", plan: "When are the bridge days in {y}?",
      R: {
        qask: ["Of course, just ask me!", "Sure! What would you like to know?"],
        hi: ["{Hi}{n}! How can I help you?", "{Hi}{n}! Nice to hear from you. What would you like to know?"],
        how: ["I'm good, thanks! And you?", "Doing great, thanks for asking! How are you?", "I'm fine, thank you! How about you?"],
        back: ["I'm good, thanks for asking!", "I'm doing great, thank you!"], backGood: "I'm good too, thanks!", back2: "I'm fine, thanks.",
        good: ["Glad to hear it!", "That's great to hear!"], bad: ["Oh, I'm sorry to hear that."], tired: ["Then treat yourself to a break!"],
        stress: ["I'm sorry to hear that. Take a deep breath first."], sad: ["I'm sorry to hear that. I hope you feel better soon."],
        sick: ["Oh no, get well soon! Get plenty of rest."], bored: ["How about some planning? Ask me, for example: “{plan}”"],
        today: "Shall I show you what's on today?", week: "Shall I show you what's coming up this week?",
        who: ["I'm Livo, your reminder app. I keep track of your appointments and deadlines and answer questions about them, the weather, public holidays and times."],
        myname: ["Your name is {name}."], myname0: ["I don't know yet. Just say “My name is …” and your first name."],
        human: ["No, I'm not a human, I'm an app. A small language model on your phone helps me understand your questions. The answers come from my question catalogue."],
        age: ["I've been around since 2026 – so I'm still very young."], maker: ["I was built by the heylivo team."],
        home: ["I live in your phone. That way I'm always there for you."], here: ["Yes, I'm here! What would you like to know?"],
        doing: ["I'm keeping an eye on your appointments and waiting for your next question."], like: ["That's sweet of you! I'm always happy to help."],
        thanks2: ["You're welcome!", "Anytime!"], praise: ["Thank you, that makes me happy!", "Oh, thanks! That's kind of you."],
        wrong: ["Sorry! Feel free to ask me again in different words."],
        rude: ["Sorry I couldn't help. Try asking me another way – I'll do my best!"],
        quiet: ["Okay, I'll be quiet."], bye: ["Bye{n}! See you soon.", "Take care{n}! Until next time."],
        night: ["Good night{n}! Sleep well."], sorry: ["No problem!", "That's okay, no problem!"], laugh: ["Nice to hear you laugh!"],
        wish: ["Thank you, the same to you!"], bday: ["Happy birthday{n}! I hope you have a wonderful day."],
        yes0: ["Great! What would you like to know?"], no: ["All right. Just let me know if you need anything."], no0: ["All right."],
        ack: ["Great!", "All right!"], go: "Sure! You can add the reminder here.", sure: "Yes! ", again0: "I haven't said anything yet. Just ask me!"
      },
      W: {
        own: "That's what your entries say.", weather: "That's what the forecast from MET Norway, the Norwegian weather service, says.",
        travel: "I work that out on your phone. Exchange rates come from the European Central Bank.",
        plan: "I use the nationwide public holidays of your country – as in “{year}”.", fact: "I work that out with the calendar.",
        wissen: "That's what Wikipedia says.", calc: "I just worked that out on your phone.", notice: "I work that out from the date and the notice period.",
        howto: "So nothing happens by mistake: a misheard word could otherwise delete an appointment. That's why you change entries yourself.",
        no: "I'm a reminder app. I know your appointments, the weather and the calendar – but I can't make calls, search the internet or play music.",
        miss: "I only understand certain questions – for example about your appointments, the weather, public holidays and times.",
        talk: "Just because – I'm happy to help!", none: "Sorry, I can't explain that in more detail."
      }
    },
    el: {
      ns: "! ", hiT: ["Καλημέρα", "Γεια σου", "Καλησπέρα", "Γεια σου"],
      soft: "livo|λιβο|ρε|λοιπον|σημερα|πολυ|λιγο|λιγακι|τωρα|πραγματικα|ακομα|τοσο|καπωσ|κιολασ",
      fr: "ειμαι|νιωθω|αισθανομαι|τα παω|περναω|κι εγω|και εγω|εγω|ολα",
      thx: "ευχαριστω|ευχαριστω πολυ|ευχαριστω που ρωτασ|σε ευχαριστω|ευχαριστω για την ερωτηση", till: "για σημερα|για τωρα|προσ το παρον",
      p: {
        hi: "γεια|γεια σου|γεια σασ|γεια χαρα|καλημερα|καλη μερα|καλησπερα|χαιρετε|χαιρετω|ελα|καλο μεσημερι|γεια χαρα σου|γειασ",
        how: "τι κανεισ|τι κανετε|πωσ εισαι|πωσ ειστε|πωσ πασ|πωσ τα πασ|ολα καλα|ολα καλα μαζι σου|πωσ παει|πωσ παει η μερα σου|τι γινεται|τι λεει|τι νεα|καλα εισαι|εισαι καλα|πωσ ηταν η μερα σου",
        back: "εσυ|και εσυ|κι εσυ|εσυ τι κανεισ|και εσυ τι κανεισ|κι εσυ τι κανεισ|εσυ πωσ εισαι|και εσυ πωσ εισαι|κι εσυ πωσ εισαι|εσενα|κι εσενα|εσυ καλα",
        qask: "(?!.*κανω(?!.*ερωτησ))(?:γεια |γεια σου )?(?:(?:μπορω|θα μπορουσα|γινεται) να (?:σε ρωτησω|σου κανω|ρωτησω|κανω)(?: (?:κατι|μια|καποια|μερικεσ|αλλη|αλλο|ακομα|μικρη))*(?: ερωτησ(?:η|εισ)| ερωτηση)?|να σε ρωτησω(?: κατι)?|(?:θελω|θα ηθελα) να (?:σε ρωτησω(?: κατι)?|σου κανω μια ερωτηση)|εχω (?:μια|καποιεσ|μερικεσ) (?:ερωτηση|ερωτησεισ|απορια)(?: για σενα)?)",
        who: "ποιοσ εισαι|ποια εισαι|τι εισαι|πωσ σε λενε|ποιο ειναι το ονομα σου|πεσ μου για σενα|συστησου|ποιοσ ειναι ο livo|τι ειναι το livo|ποιο ειναι το livo|με ποιον μιλαω",
        myname: "πωσ με λενε|ποιο ειναι το ονομα μου|ξερεισ πωσ με λενε|ξερεισ το ονομα μου|ποιοσ ειμαι|ποια ειμαι",
        human: "εισαι (?:ανθρωποσ|ρομποτ|μηχανη|τεχνητη νοημοσυνη|ai|bot|υπολογιστησ|προγραμμα|αληθινοσ|αληθινη|πραγματικοσ|πραγματικη|γυναικα|αντρασ|chatbot)|εισαι chatgpt|εισαι siri|εισαι alexa",
        age: "ποσο χρονων εισαι|ποσων χρονων εισαι|ποτε γεννηθηκεσ|ποτε εχεισ γενεθλια|ποσο καιρο υπαρχεισ",
        maker: "ποιοσ σε (?:εφτιαξε|δημιουργησε|εφευρε|προγραμματισε|σχεδιασε)|ποιοσ ειναι ο δημιουργοσ σου|ποιοσ σε εχει φτιαξει",
        home: "που μενεισ|απο που εισαι|που εισαι|που ζεισ",
        here: "εισαι εκει|εισαι ακομα εκει|με ακουσ|μ ακουσ|εισαι ξυπνιοσ|εισαι ξυπνια|ακουσ|εισαι εδω",
        doing: "με τι ασχολεισαι|τι κανεισ ολη μερα|τι κανεισ ολη την ημερα",
        like: "σ αγαπω|σε αγαπω|σε αγαπαω|μου αρεσεισ|με αγαπασ|σου αρεσω|θα με παντρευτεισ|εχεισ συναισθηματα",
        thanks2: "ευχαριστω για τη βοηθεια|ευχαριστω πολυ για τη βοηθεια|ευχαριστω για ολα|σε ευχαριστω για τη βοηθεια|σ ευχαριστω για τη βοηθεια|ευχαριστω παρα πολυ|σε ευχαριστω πολυ|χιλια ευχαριστω|πολλα ευχαριστω|να σαι καλα|ευχαριστω για (?:την απαντηση|τισ απαντησεισ|τισ πληροφοριεσ|την πληροφορια|τον χρονο σου|τη βοηθεια σου)",
        praise: "εισαι (?:τελειοσ|τελεια|τελειο|φοβεροσ|φοβερη|φοβερο|υπεροχοσ|υπεροχη|υπεροχο|εξυπνοσ|εξυπνη|εξυπνο|καλοσ|καλη|καλο|ο καλυτεροσ|η καλυτερη|το καλυτερο|γλυκια|γλυκοσ|γλυκο|φανταστικοσ|φανταστικη|φανταστικο|απιθανοσ|απιθανη|απιθανο|αστειοσ|αστεια|αστειο)|μπραβο|μπραβο σου|ευγε|τελεια δουλεια|καλη δουλεια|πολυ καλη δουλεια",
        wrong: "(?:οχι )?(?:δεν ηταν|δεν ειναι) αυτ[οη] (?:η ερωτηση μου|η απαντηση|που ρωτησα)|αυτ[οη] (?:δεν ηταν|δεν ειναι) (?:η ερωτηση μου|απαντηση|η απαντηση|αυτο που ρωτησα)|(?:δεν ηταν|δεν ειναι) (?:αυτη )?η ερωτηση μου|λαθοσ απαντηση|αλλο (?:σε )?ρωτησα|(?:σε )?ρωτησα κατι αλλο|εννοουσα κατι αλλο|(?:οχι )?δεν σε ρωτησα αυτο|(?:οχι )?δεν εννοω αυτο|λαθοσ|ειναι λαθοσ|λαθοσ ειναι|δεν ειναι σωστο|δεν ισχυει|αυτο δεν ισχυει|δεν με καταλαβεσ|δεν καταλαβεσ|δεν καταλαβαινεισ|δεν εννοουσα αυτο|δεν ρωτησα αυτο|ανοησιεσ|βλακειεσ",
        rude: "εισαι (?:χαζοσ|χαζη|χαζο|βλακασ|ηλιθιοσ|ηλιθια|ηλιθιο|αχρηστοσ|αχρηστη|αχρηστο|κακοσ|κακη|κακο|βαρετοσ|βαρετη|βαρετο)|βλακα|χαζε|ηλιθιε|δεν κανεισ για τιποτα",
        quiet: "σκασε|σωπα|σταματα|σταματα να μιλασ|ησυχια|φτανει|αρκετα|σιωπη",
        bye: "αντιο|τα λεμε|τα λεμε αργοτερα|τα λεμε συντομα|τα λεμε αυριο|καλη συνεχεια|να εισαι καλα|φευγω|πρεπει να φυγω|αυτα|αυτα για τωρα|τιποτα αλλο|αυτο ηταν|μπαι|bye|καλο βραδυ|καλη σου μερα|αυτο ηταν ολο|αυτα ηταν|αυτα ηταν ολα|αυτα ειναι ολα|αυτα για σημερα|αυτο ειναι ολο|τιποτε αλλο|δεν θελω κατι αλλο|δε θελω κατι αλλο|δεν χρειαζομαι κατι αλλο|δεν εχω αλλεσ ερωτησεισ|τελειωσαμε|τελοσ|καλη σου συνεχεια|καλο απογευμα|τα ξαναλεμε|εισ το επανιδειν",
        night: "καληνυχτα|καλη νυχτα|ονειρα γλυκα|παω για υπνο|παω να κοιμηθω|κοιμαμαι|καλο υπνο",
        sorry: "συγγνωμη|συγνωμη|σορρυ|sorry|λαθοσ μου|ωπα|ουπσ|με συγχωρεισ",
        laugh: "χαχα|χαχαχα|χαχαχαχα|χιχι|lol|haha|αστειο|πολυ αστειο",
        wish: "(?:σου|σας) ευχομαι (?:μια )?(?:καλη χρονια|χρονια πολλα)|και του χρονου|καλη πρωτοχρονια|καλη χρονια με υγεια|καλο ρεβεγιον|καλη νεα χρονια|καλα χριστουγεννα|χρονια πολλα|καλη χρονια|ευτυχισμενο το νεο ετοσ|ευτυχισμενο νεο ετοσ|καλο πασχα|καλεσ γιορτεσ|καλη ανασταση|χριστοσ ανεστη",
        bday: "εχω γενεθλια|ειναι τα γενεθλια μου|γιορταζω|εχω τη γιορτη μου|ειναι η γιορτη μου|κλεινω τα [0-9]+",
        mean: "(?:ναι )?(?:αυτο|αυτο ακριβωσ|ακριβωσ αυτο) (?:εννοω|εννοουσα|θελω|ηθελα|ειναι)(?: να μαθω)?|(?:ναι )?(?:εννοω|εννοουσα) αυτο|(?:ναι )?(?:ακριβωσ|σωστα|σωστο|αυτο)(?: αυτο)?",
        yes: "ναι|ναι παρακαλω|ναι ευχαριστω|φυσικα|βεβαια|βεβαιωσ|σιγουρα|οκ|ok|οκει|okay|ενταξει|δειξε μου|ναι δειξε μου|αμε|μαλιστα|παρακαλω|ναι βεβαια|γιατι οχι|εννοειται|ναι ναι|πεσ μου",
        no: "οχι|οχι ευχαριστω|οχι τωρα|αργοτερα|ισωσ αργοτερα|δεν χρειαζεται|δε χρειαζεται|ασ ειναι|αστο|αστο καλυτερα|οχι οχι|μπα|καλυτερα οχι",
        ack: "οκ|ok|οκει|okay|ενταξει|καλα|ωραια|τελεια|σουπερ|κατανοητο|καταλαβα|αχα|α μαλιστα|μαλιστα|ενδιαφερον|ουαου|wow|σωστα|τελοσ παντων",
        why: "γιατι|γιατι αυτο|για ποιο λογο|πωσ το ξερεισ|απο που το ξερεισ|απο που το ξερεισ αυτο|ποια ειναι η πηγη|γιατι οχι|πωσ κι ετσι",
        sure: "αληθεια|σοβαρα|στα σοβαρα|εισαι σιγουροσ|εισαι σιγουρη|ισχυει|σοβαρα μιλασ",
        again: "(?:μπορεισ|θα μπορουσεσ) να (?:μου )?(?:το |την )?(?:επαναλαβεισ|ξαναπεισ|πεισ)(?: (?:αυτη|αυτο|την|τη|το|τελευταια|απαντηση|ξανα|παλι))*|(?:επαναλαβε|επανελαβε|ξαναπεσ)(?: (?:μου|αυτη|αυτο|την|τη|το|τελευταια|απαντηση|παρακαλω))+|πεσ (?:μου )?(?:την απαντηση|το) (?:ξανα|παλι)|ξανα|παλι|ξαναπεσ το|πεσ το ξανα|πεσ το παλι|επαναλαβε|επαναλαβε το|μπορεισ να το επαναλαβεισ|τι ειπεσ|τι|οριστε|πωσ|πιο δυνατα|δεν ακουσα|δεν σε ακουσα"
      },
      m: {
        good: "καλα|πολυ καλα|μια χαρα|τελεια|υπεροχα|εξαιρετικα|ωραια|ολα καλα|ολα τελεια|χαρουμενοσ|χαρουμενη|ουτε καλυτερα|αριστα|σουπερ|τζαμι|μια χαρα ειμαι",
        bad: "οχι καλα|οχι πολυ καλα|δεν ειμαι καλα|δεν ειμαι πολυ καλα|ετσι κι ετσι|ετσι κ ετσι|χαλια|ασχημα|μετρια|οχι και τοσο|οχι και τοσο καλα|θα μπορουσα να ημουν καλυτερα",
        tired: "κουρασμενοσ|κουρασμενη|πτωμα|ψοφιοσ|ψοφια|εξαντλημενοσ|εξαντλημενη|νυσταζω|νυσταγμενοσ|νυσταγμενη|κουραστηκα",
        stress: "αγχωμενοσ|αγχωμενη|εχω αγχοσ|στρεσαρισμενοσ|στρεσαρισμενη|εχω στρεσ|πιεσμενοσ|πιεσμενη|εχω πολλη δουλεια|εχω πολλα|τρεχω",
        sad: "λυπημενοσ|λυπημενη|στεναχωρημενοσ|στεναχωρημενη|μελαγχολικοσ|μελαγχολικη|μονοσ|μονη|δεν εχω κεφι|στα κατω μου|πεσμενοσ|πεσμενη",
        sick: "αρρωστοσ|αρρωστη|αρρωστησα|εχω πυρετο|εχω γριπη|εχω κρυωμα|κρυωσα|με ποναει το κεφαλι|εχω πονοκεφαλο|δεν νιωθω καλα|δεν αισθανομαι καλα",
        bored: "βαριεμαι|βαρεθηκα|βαρετα|πλητω"
      },
      today: "Τι έχω σήμερα;", plan: "Πότε έχει γέφυρες το {y};",
      R: {
        qask: ["Βεβαίως, ρώτησέ με!", "Φυσικά! Τι θέλεις να μάθεις;"],
        hi: ["{Hi}{n}! Πώς μπορώ να σε βοηθήσω;", "{Hi}{n}! Χαίρομαι που τα λέμε. Τι θέλεις να μάθεις;"],
        how: ["Καλά, ευχαριστώ! Εσύ;", "Μια χαρά, ευχαριστώ που ρωτάς! Εσύ πώς είσαι;", "Πολύ καλά, ευχαριστώ! Εσύ τι κάνεις;"],
        back: ["Μια χαρά, ευχαριστώ που ρωτάς!", "Πολύ καλά, ευχαριστώ!"], backGood: "Κι εγώ καλά, ευχαριστώ!", back2: "Εγώ καλά, ευχαριστώ.",
        good: ["Χαίρομαι πολύ!", "Τι ωραία, χαίρομαι!"], bad: ["Λυπάμαι που το ακούω."], tired: ["Τότε κάνε ένα διάλειμμα!"],
        stress: ["Λυπάμαι. Πάρε πρώτα μια βαθιά ανάσα."], sad: ["Λυπάμαι πολύ. Ελπίζω να νιώσεις σύντομα καλύτερα."],
        sick: ["Περαστικά! Ξεκουράσου καλά."], bored: ["Τι λες για λίγο προγραμματισμό; Ρώτα με για παράδειγμα: «{plan}»"],
        today: "Θέλεις να σου πω τι έχεις σήμερα;", week: "Θέλεις να σου πω τι έχεις αυτή την εβδομάδα;",
        who: ["Είμαι το Livo, η εφαρμογή υπενθυμίσεών σου. Θυμάμαι τα ραντεβού και τις προθεσμίες σου και απαντώ σε ερωτήσεις γι' αυτά, για τον καιρό, τις αργίες και την ώρα."],
        myname: ["Σε λένε {name}."], myname0: ["Δεν το ξέρω ακόμα. Πες απλώς «Με λένε …» και το μικρό σου όνομα."],
        human: ["Όχι, δεν είμαι άνθρωπος, είμαι μια εφαρμογή. Ένα μικρό γλωσσικό μοντέλο στο κινητό σου με βοηθάει να καταλαβαίνω τις ερωτήσεις σου. Οι απαντήσεις έρχονται από τον κατάλογό μου."],
        age: ["Υπάρχω από το 2026 – δηλαδή είμαι ακόμα στην αρχή."], maker: ["Με έφτιαξε η ομάδα του heylivo."],
        home: ["Μένω στο κινητό σου. Έτσι είμαι πάντα δίπλα σου."], here: ["Ναι, είμαι εδώ! Τι θέλεις να μάθεις;"],
        doing: ["Προσέχω τα ραντεβού σου και περιμένω την επόμενη ερώτησή σου."], like: ["Τι ωραίο που το λες! Χαίρομαι πάντα να βοηθάω."],
        thanks2: ["Παρακαλώ!", "Πάντα με χαρά!"], praise: ["Ευχαριστώ, χαίρομαι πολύ!", "Α, ευχαριστώ! Πολύ ευγενικό εκ μέρους σου."],
        wrong: ["Συγγνώμη! Ρώτα με ξανά με άλλα λόγια."],
        rude: ["Λυπάμαι αν δεν βοήθησα. Ρώτα με ξανά διαφορετικά – θα κάνω ό,τι καλύτερο μπορώ!"],
        quiet: ["Εντάξει, σωπαίνω."], bye: ["Γεια σου{n}! Τα λέμε σύντομα.", "Να είσαι καλά{n}! Τα λέμε."],
        night: ["Καληνύχτα{n}! Όνειρα γλυκά."], sorry: ["Κανένα πρόβλημα!", "Δεν πειράζει!"], laugh: ["Χαίρομαι που γελάς!"],
        wish: ["Ευχαριστώ, επίσης!"], bday: ["Χρόνια πολλά{n}! Να έχεις μια υπέροχη μέρα."],
        yes0: ["Ωραία! Τι θέλεις να μάθεις;"], no: ["Εντάξει. Πες μου αν χρειαστείς κάτι."], no0: ["Εντάξει."],
        ack: ["Ωραία!", "Εντάξει!"], go: "Με χαρά! Εδώ μπορείς να βάλεις την υπενθύμιση.", sure: "Ναι! ", again0: "Δεν έχω πει τίποτα ακόμα. Απλώς ρώτα με!"
      },
      W: {
        own: "Έτσι γράφει στις καταχωρίσεις σου.", weather: "Έτσι λέει η πρόγνωση της νορβηγικής μετεωρολογικής υπηρεσίας MET Norway.",
        travel: "Το υπολογίζω στο κινητό σου. Οι ισοτιμίες έρχονται από την Ευρωπαϊκή Κεντρική Τράπεζα.",
        plan: "Υπολογίζω με τις εθνικές αργίες της χώρας σου – όπως στο «{year}».", fact: "Το υπολογίζω με το ημερολόγιο.",
        wissen: "Έτσι γράφει η Wikipedia.", calc: "Μόλις το υπολόγισα στο κινητό σου.", notice: "Το υπολογίζω από την ημερομηνία και την προθεσμία.",
        howto: "Για να μη γίνει κάτι κατά λάθος: μια λέξη που άκουσα λάθος θα μπορούσε να σβήσει ένα ραντεβού. Γι' αυτό τις καταχωρίσεις τις αλλάζεις εσύ.",
        no: "Είμαι εφαρμογή υπενθυμίσεων. Ξέρω τα ραντεβού σου, τον καιρό και το ημερολόγιο – αλλά δεν μπορώ να τηλεφωνήσω, να ψάξω στο ίντερνετ ή να βάλω μουσική.",
        miss: "Καταλαβαίνω μόνο ορισμένες ερωτήσεις – για παράδειγμα για τα ραντεβού σου, τον καιρό, τις αργίες και την ώρα.",
        talk: "Έτσι απλά – χαίρομαι να βοηθάω!", none: "Δυστυχώς δεν μπορώ να το εξηγήσω πιο αναλυτικά."
      }
    },
    es: {
      ns: ", ", hiT: ["Buenos días", "Buenas tardes", "Buenas tardes", "Buenas noches"],
      soft: "livo|pues|hoy|muy|bastante|un poco|poco|algo|ahora|un poquito|tan|realmente|la verdad|de verdad|tambien|todavia",
      fr: "estoy|me siento|ando|me encuentro|voy|yo|yo estoy|todo",
      thx: "gracias|muchas gracias|gracias por preguntar", till: "por hoy|por ahora",
      p: {
        hi: "hola|holaa|buenas|buenos dias|buen dia|buenas tardes|hey|saludos|ey|holi|alo",
        how: "como estas|como esta|que tal|que tal estas|como te va|como andas|como vas|como va todo|todo bien|estas bien|que hay|que pasa|como te encuentras|como ha ido tu dia|como va tu dia|como estas tu",
        back: "y tu|tu|y usted|y a ti|y tu que tal|y tu como estas|tu que tal|y vos",
        qask: "(?!.*hacer(?!.*pregunt))(?:hola )?(?:(?:puedo|podria) (?:hacerte|preguntarte|hacer|preguntar)(?: (?:algo|una|otra|unas|algunas|mas|cosa))*(?: preguntas?)?(?: rapida)?|te puedo (?:hacer|preguntar)(?: (?:algo|una|otra|unas|algunas|cosa))*(?: preguntas?)?|tengo (?:una|unas|otra|algunas) (?:preguntas?|dudas?)(?: para ti)?|(?:quiero|quisiera|me gustaria) (?:preguntarte algo|hacerte una pregunta))",
        who: "quien eres|que eres|como te llamas|cual es tu nombre|cuentame de ti|cuentame sobre ti|presentate|quien es livo|que es livo|con quien hablo",
        myname: "como me llamo|cual es mi nombre|sabes como me llamo|sabes mi nombre|quien soy",
        human: "eres (?:un |una )?(?:humano|humana|persona|robot|bot|maquina|ia|inteligencia artificial|ordenador|computadora|programa|chatbot|real|de verdad|hombre|mujer)|eres chatgpt|eres siri|eres alexa",
        age: "cuantos anos tienes|que edad tienes|cuando es tu cumpleanos|cuando naciste|desde cuando existes",
        maker: "quien te (?:hizo|creo|programo|invento|diseno|construyo|desarrollo)|quien es tu (?:creador|jefe|desarrollador)",
        home: "donde vives|de donde eres|de donde vienes|donde estas",
        here: "estas ahi|sigues ahi|me oyes|me escuchas|estas despierto|estas despierta|hola estas ahi",
        doing: "que haces|que estas haciendo|a que te dedicas|que haces todo el dia",
        like: "te quiero|te amo|me gustas|me quieres|te gusto|me amas|te casas conmigo|quieres casarte conmigo|tienes sentimientos|tienes novio|tienes novia",
        thanks2: "gracias por tu ayuda|gracias por la ayuda|muchas gracias por tu ayuda|gracias por todo|te lo agradezco|mil gracias por tu ayuda|mil gracias|muchisimas gracias|te doy las gracias|gracias a ti|gracias por (?:la|tu|las|tus) (?:respuestas?|informacion|tiempo|consejos?)",
        praise: "eres (?:genial|increible|el mejor|la mejor|lo maximo|muy lista|muy listo|listo|lista|inteligente|un amor|maravilloso|maravillosa|fantastico|fantastica|un crack|una crack|buenisimo|buenisima|guay|un sol|gracioso|graciosa)|buen trabajo|bien hecho|muy bien hecho|excelente trabajo|bravo|me encanta",
        wrong: "(?:no )?(?:esa|eso|esta) no (?:era|es|fue) (?:mi pregunta|la respuesta|lo que (?:pregunte|he preguntado|queria))|respuesta (?:incorrecta|equivocada)|(?:te )?(?:pregunte|he preguntado) otra cosa|me referia a otra cosa|no (?:te )?(?:pregunte|he preguntado) eso|no me refiero a eso|no me referia a eso|incorrecto|eso es incorrecto|eso no es correcto|eso esta mal|esta mal|no es verdad|eso no es verdad|falso|eso es falso|no me entiendes|no me has entendido|no me entendiste|no es lo que pregunte|no era eso|tonterias",
        rude: "eres (?:tonto|tonta|estupido|estupida|idiota|inutil|malo|mala|aburrido|aburrida|pesado|pesada|lo peor)|tonto|tonta|idiota|estupido|inutil|no sirves para nada",
        quiet: "callate|calla|silencio|para|basta|para de hablar|deja de hablar|ya basta",
        bye: "adios|chao|chau|hasta luego|hasta pronto|hasta manana|nos vemos|hasta la proxima|me voy|tengo que irme|eso es todo|nada mas|eso era todo|cuidate|bye|hasta otra|que tengas un buen dia|eso es todo por (?:hoy|ahora)|eso ha sido todo|es todo|ya esta|ya esta todo|no necesito nada mas|no tengo mas preguntas|hemos terminado|hasta la vista|que tengas (?:una )?buena (?:tarde|noche)",
        night: "buenas noches|que descanses|me voy a dormir|me voy a la cama|dulces suenos|a dormir",
        sorry: "perdon|perdona|lo siento|disculpa|disculpe|perdoname|culpa mia|ups|uy",
        laugh: "jaja|jajaja|jajajaja|jeje|jiji|lol|xd|haha|que gracioso|que gracia|muy gracioso",
        wish: "(?:te|os|le) dese\\S* (?:un )?(?:feliz|buen|prospero) ano(?: nuevo)?|feliz nochevieja|feliz (?:entrada|salida)(?: y entrada)?(?: de ano)?|buen ano(?: nuevo)?|feliz navidad|felices fiestas|feliz ano nuevo|feliz ano|prospero ano nuevo|felices pascuas|feliz pascua|felices reyes",
        bday: "es mi cumpleanos|hoy es mi cumpleanos|cumplo anos|hoy cumplo anos|cumplo [0-9]+(?: anos)?",
        nameday: "es mi santo|hoy es mi santo",
        mean: "(?:si )?(?:eso|esto|exactamente eso) (?:es|quiero decir|queria decir|queria|quiero|mismo)(?: saber)?|(?:si )?(?:(?:me refiero|me referia) a (?:eso|esa)|a (?:eso|esa) (?:me refiero|me referia))|(?:si )?(?:correcto|exactamente|justo eso|esa|eso|asi es)",
        yes: "si|si por favor|si gracias|claro|claro que si|por supuesto|vale|ok|okay|venga|dale|de acuerdo|muestramelo|ensename|si claro|sip|bueno|por favor|adelante|seguro|exacto|como no|por que no",
        no: "no|no gracias|ahora no|mas tarde|quizas mas tarde|tal vez luego|no hace falta|no es necesario|nah|nop|para nada|mejor no|dejalo|olvidalo|no no",
        ack: "vale|ok|okay|bien|genial|perfecto|guay|estupendo|entendido|ya veo|ah|ah vale|ah ok|interesante|vaya|wow|claro|bueno|de acuerdo|anda|que bien|super|chevere",
        why: "por que|porque|por que eso|como lo sabes|como sabes eso|de donde sacas eso|de donde lo sacas|cual es tu fuente|y eso",
        sure: "en serio|de verdad|estas seguro|estas segura|es verdad|es cierto|de veras",
        again: "(?:puedes|podrias|me puedes) (?:repetir|repetirme|decir|decirme)(?: (?:esta|esa|la|tu|ultima|eso|lo|respuesta|otra vez|de nuevo))*(?: por favor)?|repite(?: (?:esta|esa|la|tu|ultima|respuesta|por favor))+|dilo (?:otra vez|de nuevo)|otra vez|repite|repitelo|repite eso|puedes repetir|puedes repetirlo|que dijiste|que has dicho|que|como|mande|eh|no te oi|no te escuche|mas alto|de nuevo"
      },
      m: {
        good: "bien|muy bien|genial|fenomenal|estupendo|estupenda|perfecto|perfecta|de maravilla|excelente|fantastico|fantastica|super bien|todo bien|feliz|contento|contenta|de lujo|bastante bien|no me quejo",
        bad: "mal|muy mal|regular|mas o menos|no muy bien|no tan bien|no estoy bien|fatal|horrible|asi asi|podria estar mejor|he estado mejor",
        tired: "cansado|cansada|agotado|agotada|reventado|reventada|muerto de sueno|muerta de sueno|tengo sueno|con sueno",
        stress: "estresado|estresada|agobiado|agobiada|con estres|tengo estres|tengo mucho trabajo|nervioso|nerviosa|preocupado|preocupada|ocupado|ocupada|a tope",
        sad: "triste|deprimido|deprimida|bajoneado|bajoneada|solo|sola|desanimado|desanimada|de bajon",
        sick: "enfermo|enferma|resfriado|resfriada|con fiebre|tengo fiebre|tengo gripe|me duele la cabeza|tengo dolor de cabeza|no me encuentro bien|me siento mal",
        bored: "aburrido|aburrida|me aburro|que aburrimiento"
      },
      today: "¿Qué tengo hoy?", plan: "¿Cuándo hay puentes en {y}?",
      R: {
        qask: ["¡Claro, pregúntame!", "¡Por supuesto! ¿Qué quieres saber?"],
        hi: ["¡{Hi}{n}! ¿En qué puedo ayudarte?", "¡{Hi}{n}! Qué bien saber de ti. ¿Qué quieres saber?"],
        how: ["¡Bien, gracias! ¿Y tú?", "¡Muy bien, gracias por preguntar! ¿Y tú qué tal?", "¡Genial, gracias! ¿Cómo estás tú?"],
        back: ["¡Muy bien, gracias por preguntar!", "¡Genial, gracias!"], backGood: "¡Yo también estoy bien, gracias!", back2: "Yo estoy bien, gracias.",
        good: ["¡Me alegro mucho!", "¡Qué bien, me alegro!"], bad: ["Vaya, lo siento mucho."], tired: ["¡Entonces tómate un descanso!"],
        stress: ["Lo siento. Primero respira hondo."], sad: ["Lo siento mucho. Espero que pronto te sientas mejor."],
        sick: ["¡Que te mejores! Descansa mucho."], bored: ["¿Qué tal si planificamos algo? Pregúntame, por ejemplo: “{plan}”"],
        today: "¿Quieres que te diga qué tienes hoy?", week: "¿Quieres que te diga qué tienes esta semana?",
        who: ["Soy Livo, tu app de recordatorios. Recuerdo tus citas y plazos y respondo preguntas sobre ellos, el tiempo, los festivos y la hora."],
        myname: ["Te llamas {name}."], myname0: ["Todavía no lo sé. Dime simplemente “Me llamo …” y tu nombre."],
        human: ["No, no soy una persona: soy una app. Un pequeño modelo de lenguaje en tu móvil me ayuda a entender tus preguntas. Las respuestas vienen de mi catálogo de preguntas."],
        age: ["Existo desde 2026, así que todavía soy muy joven."], maker: ["Me ha creado el equipo de heylivo."],
        home: ["Vivo en tu móvil. Así siempre estoy contigo."], here: ["¡Sí, aquí estoy! ¿Qué quieres saber?"],
        doing: ["Estoy pendiente de tus citas y esperando tu próxima pregunta."], like: ["¡Qué amable! Me encanta ayudarte."],
        thanks2: ["¡De nada!", "¡Cuando quieras!"], praise: ["¡Gracias, me alegra mucho!", "¡Oh, gracias! Qué amable."],
        wrong: ["¡Perdona! Pregúntame otra vez con otras palabras."],
        rude: ["Siento no haberte ayudado. Pregúntame de otra forma, ¡haré lo posible!"],
        quiet: ["Vale, me callo."], bye: ["¡Adiós{n}! Hasta pronto.", "¡Cuídate{n}! Hasta la próxima."],
        night: ["¡Buenas noches{n}! Que descanses."], sorry: ["¡No pasa nada!", "¡No te preocupes, no pasa nada!"], laugh: ["¡Me alegra que te rías!"],
        wish: ["¡Gracias, igualmente!"], bday: ["¡Feliz cumpleaños{n}! Que tengas un día maravilloso."],
        nameday: ["¡Feliz santo{n}! Que tengas un día maravilloso."],
        yes0: ["¡Genial! ¿Qué quieres saber?"], no: ["Vale. Dime si necesitas algo."], no0: ["Vale."],
        ack: ["¡Genial!", "¡Vale!"], go: "¡Claro! Aquí puedes añadir el recordatorio.", sure: "¡Sí! ", again0: "Todavía no he dicho nada. ¡Pregúntame!"
      },
      W: {
        own: "Eso es lo que dicen tus entradas.", weather: "Eso dice la previsión del servicio meteorológico noruego MET Norway.",
        travel: "Lo calculo en tu móvil. Los tipos de cambio son del Banco Central Europeo.",
        plan: "Calculo con los festivos nacionales de tu país, como en “{year}”.", fact: "Lo calculo con el calendario.",
        wissen: "Eso dice Wikipedia.", calc: "Lo acabo de calcular en tu móvil.", notice: "Lo calculo a partir de la fecha y el plazo.",
        howto: "Para que nada pase por error: una palabra mal entendida podría borrar una cita. Por eso las entradas las cambias tú.",
        no: "Soy una app de recordatorios. Conozco tus citas, el tiempo y el calendario, pero no puedo llamar, buscar en internet ni poner música.",
        miss: "Solo entiendo ciertas preguntas, por ejemplo sobre tus citas, el tiempo, los festivos y la hora.",
        talk: "¡Porque sí, me encanta ayudarte!", none: "Lo siento, no puedo explicarlo con más detalle."
      }
    },
    fr: {
      ns: " ", hiT: ["Bonjour", "Bonjour", "Bonsoir", "Bonsoir"],
      soft: "livo|alors|aujourd'hui|tres|vraiment|un peu|assez|plutot|maintenant|trop|en ce moment|du coup|aussi|encore",
      fr: "je vais|je suis|je me sens|ca va|moi|je|tout va",
      thx: "merci|merci beaucoup|merci de demander|merci bien", till: "pour aujourd'hui|pour l'instant|pour le moment",
      p: {
        hi: "bonjour|salut|coucou|bonsoir|hello|hey|bien le bonjour|rebonjour|allo",
        how: "comment allez-vous|comment allez vous|comment vas-tu|comment vas tu|comment ca va|ca va|vous allez bien|tu vas bien|comment tu vas|comment vous allez|la forme|quoi de neuf|ca roule|comment se passe votre journee|comment s'est passee votre journee|tout va bien",
        back: "et vous|et toi|et vous-meme|et de votre cote|et vous comment allez-vous|et vous ca va|et toi ca va",
        qask: "(?:bonjour |salut )?(?:(?:je peux|puis-je|puis je|est-ce que je peux|est ce que je peux|pourrais-je|je pourrais) (?:vous |te )?(?:poser|demander)(?: (?:une|des|quelques|quelque|autre|chose|petite))*(?: questions?)?|j'ai (?:une|des|quelques) (?:autres? |petites? )?questions?(?: pour (?:vous|toi))?|(?:je voudrais|je veux|j'aimerais) (?:vous |te )(?:poser une question|demander quelque chose))",
        who: "qui etes-vous|qui etes vous|qui es-tu|qui es tu|vous etes qui|t'es qui|comment vous appelez-vous|comment vous appelez vous|comment tu t'appelles|comment t'appelles-tu|quel est votre nom|quel est ton nom|presentez-vous|presente-toi|parlez-moi de vous|qui est livo|c'est quoi livo|qu'est-ce que livo",
        myname: "comment je m'appelle|quel est mon nom|vous connaissez mon nom|tu connais mon nom|qui suis-je|qui suis je|vous savez comment je m'appelle",
        human: "(?:etes-vous|etes vous|vous etes|es-tu|es tu|t'es|tu es) (?:un |une )?(?:humain|humaine|personne|robot|bot|machine|ia|intelligence artificielle|ordinateur|programme|chatbot|vrai|vraie|reel|reelle|homme|femme)|(?:etes-vous|vous etes|es-tu|tu es) (?:chatgpt|siri|alexa)",
        age: "quel age avez-vous|quel age avez vous|quel age as-tu|t'as quel age|quand est votre anniversaire|quand etes-vous ne|quand etes-vous nee|depuis quand existez-vous",
        maker: "qui vous a (?:cree|fait|programme|invente|concu|developpe)|qui t'a (?:cree|fait|programme|invente)|qui est votre (?:createur|patron|developpeur)",
        home: "ou habitez-vous|ou habitez vous|ou vivez-vous|d'ou venez-vous|d'ou viens-tu|ou es-tu|ou etes-vous|tu habites ou",
        here: "vous etes la|tu es la|t'es la|etes-vous la|es-tu la|vous m'entendez|tu m'entends|vous m'ecoutez|allo vous etes la|y a quelqu'un",
        doing: "que faites-vous|que faites vous|qu'est-ce que vous faites|tu fais quoi|que fais-tu|vous faites quoi",
        like: "je vous aime|je t'aime|je vous adore|je t'adore|vous m'aimez|tu m'aimes|voulez-vous m'epouser|veux-tu m'epouser|avez-vous des sentiments|as-tu des sentiments",
        thanks2: "merci pour votre aide|merci pour ton aide|merci de votre aide|merci de ton aide|merci pour tout|merci beaucoup pour votre aide|je vous remercie pour votre aide|mille mercis|un grand merci|je vous remercie|je te remercie|merci a vous|merci infiniment|merci pour (?:la|votre|vos|les|ces) (?:reponses?|informations?|infos?|temps|conseils?)",
        praise: "(?:vous etes|tu es|t'es) (?:genial|geniale|super|formidable|le meilleur|la meilleure|intelligent|intelligente|gentil|gentille|top|parfait|parfaite|incroyable|adorable|un amour|un genie|drole)|bravo|bien joue|beau travail|bon travail|excellent travail|chapeau|trop fort|c'est genial|j'adore",
        wrong: "(?:non )?ce n'(?:etait|est) pas (?:ma question|la reponse|la bonne reponse|ce que je (?:voulais|veux)|une reponse)|c'(?:etait|est) pas ma question|mauvaise reponse|j'ai demande autre chose|je voulais (?:dire )?autre chose|je n'ai pas demande (?:ca|cela)|(?:non )?je ne parlais pas de (?:ca|cela)|faux|c'est faux|c'est pas vrai|ce n'est pas vrai|pas vrai|incorrect|c'est incorrect|n'importe quoi|c'est n'importe quoi|vous ne me comprenez pas|tu ne me comprends pas|vous n'avez pas compris|tu n'as pas compris|ce n'est pas ce que j'ai demande|c'est pas ca|ce n'est pas ca",
        rude: "(?:vous etes|tu es|t'es) (?:nul|nulle|bete|stupide|idiot|idiote|inutile|debile|ennuyeux|ennuyeuse|le pire|la pire)|nul|idiot|stupide|imbecile",
        quiet: "tais-toi|tais toi|taisez-vous|taisez vous|silence|chut|stop|arrete|arretez|ca suffit|arrete de parler",
        bye: "au revoir|ciao|tchao|bye|a plus|a plus tard|a bientot|a tout a l'heure|a demain|a la prochaine|je m'en vais|je dois y aller|c'est tout|ce sera tout|rien d'autre|bonne journee|bonne soiree|adieu|c'est tout pour (?:aujourd'hui|le moment|l'instant)|c'etait tout|je n'ai plus (?:de|d'autres?) questions?|plus de questions?|je n'ai besoin de rien d'autre|c'est fini|a la prochaine fois|bonne fin de journee",
        night: "bonne nuit|dors bien|dormez bien|je vais dormir|je vais me coucher|je vais au lit|fais de beaux reves|faites de beaux reves",
        sorry: "pardon|desole|desolee|excusez-moi|excuse-moi|excusez moi|je suis desole|je suis desolee|oups|oops|mea culpa|c'est ma faute",
        laugh: "haha|hahaha|hihi|hehe|mdr|ptdr|lol|xd|drole|c'est drole|tres drole|marrant",
        wish: "je (?:te|vous) souhaite (?:une )?(?:tres )?bonne annee|(?:tres )?bonne annee et (?:une )?bonne sante|bonne annee a (?:toi|vous|tous)|bonne saint.sylvestre|joyeux noel|bonnes fetes|bonne annee|bonne et heureuse annee|meilleurs voeux|joyeuses paques|bon reveillon|joyeuses fetes",
        bday: "c'est mon anniversaire|j'ai mon anniversaire|j'ai [0-9]+ ans",
        nameday: "c'est ma fete",
        mean: "(?:oui )?(?:c'est|voila|c'etait) (?:ca|cela|exactement ca|bien ca|ce que je (?:veux|voulais) (?:dire|savoir)|exact|correct)|(?:oui )?(?:exact|exactement|correct|voila|celle-la|ca)|oui (?:c'est ca|ca|cette question)",
        yes: "oui|oui merci|oui s'il vous plait|oui s'il te plait|ouais|ok|okay|d'accord|bien sur|volontiers|avec plaisir|allez|vas-y|allez-y|carrement|absolument|evidemment|pourquoi pas|montrez-moi|montre-moi|oui montrez-moi|exactement|tout a fait|yes|s'il vous plait|s'il te plait",
        no: "non|non merci|pas maintenant|plus tard|peut-etre plus tard|pas besoin|ce n'est pas la peine|c'est pas la peine|laisse tomber|laissez tomber|non non|nan|pas vraiment|ca ira",
        ack: "ok|okay|d'accord|bien|super|genial|parfait|top|cool|entendu|compris|je vois|ah|ah d'accord|interessant|waouh|wow|bon|tres bien|nickel|ca marche",
        why: "pourquoi|pourquoi ca|pourquoi donc|comment le savez-vous|comment vous savez ca|comment tu sais ca|d'ou ca vient|quelle est votre source|pourquoi pas",
        sure: "vraiment|serieusement|c'est vrai|vous etes sur|vous etes sure|t'es sur|tu es sur|ah bon|c'est sur",
        again: "(?:tu peux|vous pouvez|peux[- ]tu|pouvez[- ]vous|pourriez[- ]vous|pourrais[- ]tu) (?:me )?(?:repeter|redire|le repeter|la repeter|relire)(?: (?:cette|ta|votre|la|derniere|ca|cela|reponse))*(?: (?:s'il vous plait|s'il te plait))?|repete[zr]?(?: (?:cette|ta|votre|la|derniere|ca|cela|reponse|s'il vous plait|s'il te plait))+|redi(?:s|tes)(?:-(?:le|la|moi))?(?: (?:ca|la reponse))?|encore|repetez|repete|vous pouvez repeter|tu peux repeter|qu'avez-vous dit|qu'est-ce que vous avez dit|t'as dit quoi|quoi|comment|hein|plus fort|je n'ai pas entendu|encore une fois|une nouvelle fois"
      },
      m: {
        good: "bien|tres bien|ca va bien|super|genial|parfait|parfaitement|excellent|impeccable|nickel|top|au top|en forme|en pleine forme|heureux|heureuse|content|contente|pas mal|a merveille|formidable|ca va",
        bad: "pas bien|pas tres bien|pas terrible|mal|tres mal|bof|couci-couca|couci couca|comme ci comme ca|moyen|bof bof|ca pourrait aller mieux|pas top|ca va pas|ca ne va pas|pas fort|pas la forme",
        tired: "fatigue|fatiguee|creve|crevee|epuise|epuisee|naze|a plat|j'ai sommeil",
        stress: "stresse|stressee|debordee|deborde|sous pression|angoisse|angoissee|nerveux|nerveuse|inquiet|inquiete|j'ai beaucoup de travail|occupe|occupee",
        sad: "triste|deprime|deprimee|j'ai le cafard|seul|seule|malheureux|malheureuse|pas le moral",
        sick: "malade|enrhume|enrhumee|j'ai de la fievre|j'ai la grippe|j'ai mal a la tete|j'ai un rhume|je ne me sens pas bien",
        bored: "je m'ennuie|ennuye|ennuyee|c'est ennuyeux|quel ennui"
      },
      today: "Qu'est-ce que j'ai aujourd'hui ?", plan: "Quels sont les ponts en {y} ?",
      R: {
        qask: ["Bien sûr, demandez-moi !", "Avec plaisir ! Que voulez-vous savoir ?"],
        hi: ["{Hi}{n} ! Comment puis-je vous aider ?", "{Hi}{n} ! Que puis-je faire pour vous ?"],
        how: ["Je vais bien, merci ! Et vous ?", "Très bien, merci de demander ! Et vous, comment allez-vous ?", "Ça va très bien, merci ! Et vous ?"],
        back: ["Je vais bien, merci de demander !", "Très bien, merci !"], backGood: "Moi aussi, je vais bien, merci !", back2: "Moi, je vais bien, merci.",
        good: ["Ça me fait plaisir !", "Tant mieux, ça me fait plaisir !"], bad: ["Oh, je suis désolé de l'entendre."], tired: ["Alors, accordez-vous une pause !"],
        stress: ["Je suis désolé. Respirez d'abord profondément."], sad: ["Je suis désolé. J'espère que vous irez mieux bientôt."],
        sick: ["Oh, bon rétablissement ! Reposez-vous bien."], bored: ["Et si on planifiait un peu ? Demandez-moi par exemple : « {plan} »"],
        today: "Voulez-vous que je vous dise ce que vous avez aujourd'hui ?", week: "Voulez-vous que je vous dise ce que vous avez cette semaine ?",
        who: ["Je suis Livo, votre application de rappels. Je retiens vos rendez-vous et vos échéances et je réponds à vos questions à leur sujet, sur la météo, les jours fériés et l'heure."],
        myname: ["Vous vous appelez {name}."], myname0: ["Je ne le sais pas encore. Dites simplement « Je m'appelle … » et votre prénom."],
        human: ["Non, je ne suis pas un humain : je suis une application. Un petit modèle de langue sur votre téléphone m'aide à comprendre vos questions. Les réponses viennent de mon catalogue de questions."],
        age: ["J'existe depuis 2026 : je suis donc encore tout jeune."], maker: ["Je viens de l'équipe de heylivo."],
        home: ["J'habite dans votre téléphone. Comme ça, je suis toujours là pour vous."], here: ["Oui, je suis là ! Que voulez-vous savoir ?"],
        doing: ["Je veille sur vos rendez-vous et j'attends votre prochaine question."], like: ["C'est gentil ! J'aime beaucoup vous aider."],
        thanks2: ["Avec plaisir !", "Je vous en prie !"], praise: ["Merci, ça me fait plaisir !", "Oh, merci ! C'est très gentil."],
        wrong: ["Pardon ! Reposez-moi la question avec d'autres mots."],
        rude: ["Je regrette de ne pas avoir pu vous aider. Essayez de demander autrement – je ferai de mon mieux !"],
        quiet: ["D'accord, je me tais."], bye: ["Au revoir{n} ! À bientôt.", "Bonne continuation{n} ! À la prochaine."],
        night: ["Bonne nuit{n} ! Dormez bien."], sorry: ["Pas de problème !", "Ce n'est rien, pas de souci !"], laugh: ["Ça fait plaisir de vous entendre rire !"],
        wish: ["Merci, à vous aussi !"], bday: ["Joyeux anniversaire{n} ! Je vous souhaite une merveilleuse journée."],
        nameday: ["Bonne fête{n} ! Je vous souhaite une merveilleuse journée."],
        yes0: ["Très bien ! Que voulez-vous savoir ?"], no: ["D'accord. Dites-moi si vous avez besoin de quelque chose."], no0: ["D'accord."],
        ack: ["Parfait !", "D'accord !"], go: "Avec plaisir ! Vous pouvez ajouter le rappel ici.", sure: "Oui ! ", again0: "Je n'ai encore rien dit. Posez-moi simplement une question !"
      },
      W: {
        own: "C'est ce qui figure dans vos entrées.", weather: "C'est ce que prévoit le service météorologique norvégien MET Norway.",
        travel: "Je le calcule sur votre téléphone. Les taux de change viennent de la Banque centrale européenne.",
        plan: "Je calcule avec les jours fériés nationaux de votre pays, comme dans « {year} ».", fact: "Je le calcule avec le calendrier.",
        wissen: "C'est ce qu'indique Wikipédia.", calc: "Je viens de le calculer sur votre téléphone.", notice: "Je le calcule à partir de la date et du délai.",
        howto: "Pour que rien ne se passe par erreur : un mot mal compris pourrait supprimer un rendez-vous. C'est pourquoi c'est vous qui modifiez les entrées.",
        no: "Je suis une application de rappels. Je connais vos rendez-vous, la météo et le calendrier, mais je ne peux pas téléphoner, chercher sur Internet ni mettre de la musique.",
        miss: "Je ne comprends que certaines questions, par exemple sur vos rendez-vous, la météo, les jours fériés et l'heure.",
        talk: "Comme ça – j'aime vous aider !", none: "Je ne peux malheureusement pas l'expliquer plus en détail."
      }
    },
    it: {
      ns: " ", hiT: ["Buongiorno", "Ciao", "Buonasera", "Ciao"],
      soft: "livo|allora|oggi|molto|un po'|un po|abbastanza|davvero|proprio|adesso|ora|piuttosto|troppo|anche|ancora",
      fr: "sto|mi sento|io sto|sono|io sono|mi sono|tutto|va|io|tutto va",
      thx: "grazie|grazie mille|grazie per avermelo chiesto|grazie di averlo chiesto", till: "per oggi|per ora|per adesso",
      p: {
        hi: "ciao|salve|buongiorno|buonasera|buon pomeriggio|ehi|hey|ehila",
        how: "come stai|come va|come sta|tutto bene|tutto a posto|come te la passi|come ti senti|stai bene|che si dice|novita|come procede|come e andata la giornata|come va la giornata|tutto ok",
        back: "e tu|tu|e lei|e a te|e tu come stai|tu come stai|e tu tutto bene",
        qask: "(?!.*far(?:e|ti)(?!.*domand))(?:ciao )?(?:(?:posso|potrei) (?:farti|chiederti|fare|chiedere)(?: (?:una|un'altra|delle|alcune|qualche|altra|una cosa|qualcosa|cosa))*(?: domand[ae])?|ti posso (?:fare|chiedere)(?: (?:una|un'altra|qualche|qualcosa|cosa))*(?: domand[ae])?|ho (?:una|un'altra|delle|alcune) domand[ae](?: per te)?|(?:vorrei|voglio) (?:farti una domanda|chiederti (?:una cosa|qualcosa)))",
        who: "chi sei|che cosa sei|cosa sei|come ti chiami|qual e il tuo nome|parlami di te|presentati|chi e livo|cos'e livo|cosa e livo|con chi parlo",
        myname: "come mi chiamo|qual e il mio nome|sai come mi chiamo|conosci il mio nome|chi sono",
        human: "sei (?:un |una |un')?(?:umano|umana|persona|robot|bot|macchina|ia|intelligenza artificiale|computer|programma|chatbot|vero|vera|reale|uomo|donna)|sei chatgpt|sei siri|sei alexa",
        age: "quanti anni hai|quando e il tuo compleanno|quando sei nato|quando sei nata|da quanto esisti",
        maker: "chi ti ha (?:creato|fatto|programmato|inventato|costruito|sviluppato|progettato)|chi e il tuo (?:creatore|capo|sviluppatore)",
        home: "dove abiti|dove vivi|di dove sei|da dove vieni|dove sei",
        here: "ci sei|sei li|sei ancora li|ci sei ancora|mi senti|mi ascolti|sei sveglio|sei sveglia|pronto ci sei",
        doing: "cosa fai|che fai|che stai facendo|cosa stai facendo|cosa fai tutto il giorno",
        like: "ti amo|ti voglio bene|mi piaci|mi ami|mi vuoi bene|ti piaccio|mi sposi|vuoi sposarmi|hai dei sentimenti|hai il fidanzato|hai la fidanzata",
        thanks2: "grazie per l'aiuto|grazie dell'aiuto|grazie per il tuo aiuto|grazie di tutto|grazie mille per l'aiuto|ti ringrazio per l'aiuto|ti ringrazio|mille grazie|molte grazie|tante grazie|grazie tante|grazie a te|grazie infinite|grazie per (?:la|le|il tuo|la tua) (?:rispost[ae]|informazion[ei]|tempo)",
        praise: "sei (?:fantastico|fantastica|grande|il migliore|la migliore|bravissimo|bravissima|bravo|brava|intelligente|gentile|un tesoro|mitico|mitica|un genio|perfetto|perfetta|forte|top|unico|unica|divertente|simpatico|simpatica)|bravo|brava|ottimo lavoro|bel lavoro|ben fatto|complimenti|mitico|evviva",
        wrong: "(?:no )?(?:questa |quella )?non (?:era|e) (?:la mia domanda|la risposta(?: giusta)?|quello che (?:volevo|intendevo|ti ho chiesto))|(?:questa|quella) non (?:era|e) la mia domanda|risposta sbagliata|(?:ti )?ho chiesto (?:un'altra cosa|altro)|intendevo (?:un'altra cosa|altro)|non (?:ti )?ho chiesto questo|no non intendevo questo|sbagliato|e sbagliato|non e giusto|non e vero|falso|e falso|non e corretto|non mi capisci|non mi hai capito|non hai capito|non e quello che ho chiesto|non intendevo questo|sciocchezze|stupidaggini",
        rude: "sei (?:stupido|stupida|scemo|scema|idiota|inutile|cattivo|cattiva|noioso|noiosa|il peggiore|la peggiore)|stupido|scemo|idiota|inutile|non servi a niente|non capisci niente",
        quiet: "zitto|zitta|stai zitto|stai zitta|silenzio|basta|smettila|fermati|stop|smetti di parlare|taci",
        bye: "arrivederci|ciao ciao|a presto|a dopo|ci vediamo|alla prossima|a domani|devo andare|vado|me ne vado|e tutto|niente altro|nient'altro|basta cosi|buona giornata|buona serata|addio|bye|e tutto per (?:oggi|ora|adesso)|era tutto|questo e tutto|e' tutto|non ho altre domande|nessun'altra domanda|non mi serve altro|ho finito|abbiamo finito|basta|alla prossima volta",
        night: "buonanotte|buona notte|notte|dormi bene|vado a dormire|vado a letto|sogni d'oro",
        sorry: "scusa|scusami|mi dispiace|perdonami|scusate|chiedo scusa|colpa mia|ops|oops",
        laugh: "ahah|ahahah|ahahahah|haha|hahaha|ihih|lol|xd|divertente|che ridere|molto divertente",
        wish: "(?:ti|vi) auguro (?:un )?(?:buon|felice) anno(?: nuovo)?|buon anno nuovo|buona fine e buon (?:inizio|principio)|buon san silvestro|buon natale|buone feste|buon anno|felice anno nuovo|buona pasqua|auguri|tanti auguri|buon capodanno",
        bday: "e il mio compleanno|compio gli anni|compio [0-9]+ anni",
        nameday: "e il mio onomastico",
        mean: "(?:si )?(?:e )?(?:questo|quello|proprio questo|proprio quello)(?: (?:intendo|intendevo|voglio|volevo|che intendo|che intendevo))?(?: (?:dire|sapere))?|(?:si )?(?:intendo|intendevo|voglio dire|volevo dire) (?:questo|quello|quella)|(?:si )?(?:corretto|giusto|esattamente|esatto)",
        yes: "si|si grazie|si per favore|certo|certamente|ok|okay|va bene|d'accordo|volentieri|con piacere|dai|vai|perche no|fammi vedere|mostrami|si fammi vedere|esatto|ovvio|ovviamente|sicuro|per favore|assolutamente|si si",
        no: "no|no grazie|non ora|adesso no|piu tardi|magari dopo|non serve|non c'e bisogno|lascia stare|lascia perdere|no no|nah|meglio di no|per niente",
        ack: "ok|okay|va bene|bene|ottimo|perfetto|fantastico|capito|ho capito|ah|ah ok|ah capito|interessante|wow|accidenti|d'accordo|certo|giusto|benissimo|figo|top",
        why: "perche|come mai|perche mai|come lo sai|come fai a saperlo|da dove lo sai|qual e la tua fonte|e perche",
        sure: "davvero|sul serio|veramente|sei sicuro|sei sicura|e vero|ma davvero",
        again: "(?:puoi|potresti|mi puoi) (?:ripetere|ripetermi|ripeterla|ridire|dire|dirlo)(?: (?:questa|la|tua|quella|ultima|questo|risposta|di nuovo|ancora))*(?: per favore)?|ripeti(?: (?:questa|la|tua|quella|ultima|questo|risposta|per favore))+|dillo (?:di nuovo|ancora)|di nuovo|ripeti|ripetilo|puoi ripetere|puoi ripeterlo|cosa hai detto|che hai detto|cosa|come|eh|non ho sentito|piu forte|un'altra volta|ripeti per favore"
      },
      m: {
        good: "bene|molto bene|benissimo|alla grande|ottimo|ottima|perfetto|perfetta|benone|tutto bene|felice|contento|contenta|fantastico|fantastica|non c'e male|non male|super|a meraviglia|tutto ok|tutto a posto",
        bad: "male|non bene|non molto bene|non tanto bene|cosi cosi|insomma|cosi e cosi|non sto bene|malissimo|maluccio|potrebbe andare meglio|potrei stare meglio|non benissimo",
        tired: "stanco|stanca|stanchissimo|stanchissima|esausto|esausta|distrutto|distrutta|ho sonno|cotto|cotta|sfinito|sfinita",
        stress: "stressato|stressata|sotto pressione|agitato|agitata|nervoso|nervosa|preoccupato|preoccupata|ho tanto lavoro|ho molto da fare|indaffarato|indaffarata",
        sad: "triste|giu|giu di morale|depresso|depressa|solo|sola|abbattuto|abbattuta|infelice",
        sick: "malato|malata|ho la febbre|ho l'influenza|ho il raffreddore|raffreddato|raffreddata|ho mal di testa|non mi sento bene",
        bored: "mi annoio|annoiato|annoiata|che noia|mi sto annoiando"
      },
      today: "Cosa ho oggi?", plan: "Quando ci sono i ponti nel {y}?",
      R: {
        qask: ["Certo, chiedimi pure!", "Volentieri! Cosa vuoi sapere?"],
        hi: ["{Hi}{n}! Come posso aiutarti?", "{Hi}{n}! Che bello sentirti. Cosa vuoi sapere?"],
        how: ["Bene, grazie! E tu?", "Benissimo, grazie per avermelo chiesto! E tu come stai?", "Alla grande, grazie! E tu?"],
        back: ["Sto bene, grazie per avermelo chiesto!", "Benissimo, grazie!"], backGood: "Anch'io sto bene, grazie!", back2: "Io sto bene, grazie.",
        good: ["Mi fa piacere!", "Che bello, mi fa davvero piacere!"], bad: ["Oh, mi dispiace."], tired: ["Allora concediti una pausa!"],
        stress: ["Mi dispiace. Prima fai un bel respiro profondo."], sad: ["Mi dispiace molto. Spero che tu ti senta meglio presto."],
        sick: ["Oh, guarisci presto! Riposati bene."], bored: ["Che ne dici di pianificare qualcosa? Chiedimi per esempio: “{plan}”"],
        today: "Vuoi che ti dica cosa hai oggi?", week: "Vuoi che ti dica cosa hai questa settimana?",
        who: ["Sono Livo, la tua app per i promemoria. Ricordo i tuoi appuntamenti e le tue scadenze e rispondo a domande su di essi, sul meteo, sui giorni festivi e sull'ora."],
        myname: ["Ti chiami {name}."], myname0: ["Non lo so ancora. Dimmi semplicemente “Mi chiamo …” e il tuo nome."],
        human: ["No, non sono una persona: sono un'app. Un piccolo modello linguistico sul tuo telefono mi aiuta a capire le tue domande. Le risposte vengono dal mio catalogo di domande."],
        age: ["Esisto dal 2026, quindi sono ancora agli inizi."], maker: ["Vengo dal team di heylivo."],
        home: ["Abito nel tuo telefono. Così sono sempre con te."], here: ["Sì, ci sono! Cosa vuoi sapere?"],
        doing: ["Tengo d'occhio i tuoi appuntamenti e aspetto la tua prossima domanda."], like: ["Che carino! Mi piace tanto aiutarti."],
        thanks2: ["Prego!", "Figurati, quando vuoi!"], praise: ["Grazie, mi fa piacere!", "Oh, grazie! Sei gentile."],
        wrong: ["Scusa! Chiedimelo di nuovo con altre parole."],
        rude: ["Mi dispiace se non ti ho aiutato. Prova a chiedermelo in un altro modo: farò del mio meglio!"],
        quiet: ["Va bene, faccio silenzio."], bye: ["Ciao{n}! A presto.", "Stammi bene{n}! Alla prossima."],
        night: ["Buonanotte{n}! Dormi bene."], sorry: ["Nessun problema!", "Non preoccuparti, nessun problema!"], laugh: ["Mi fa piacere sentirti ridere!"],
        wish: ["Grazie, altrettanto!"], bday: ["Buon compleanno{n}! Ti auguro una giornata meravigliosa."],
        nameday: ["Buon onomastico{n}! Ti auguro una giornata meravigliosa."],
        yes0: ["Ottimo! Cosa vuoi sapere?"], no: ["Va bene. Dimmi pure se ti serve qualcosa."], no0: ["Va bene."],
        ack: ["Ottimo!", "Va bene!"], go: "Volentieri! Qui puoi inserire il promemoria.", sure: "Sì! ", again0: "Non ho ancora detto niente. Chiedimi pure!"
      },
      W: {
        own: "È quello che c'è nelle tue voci.", weather: "Lo dice la previsione del servizio meteorologico norvegese MET Norway.",
        travel: "Lo calcolo sul tuo telefono. I tassi di cambio vengono dalla Banca centrale europea.",
        plan: "Calcolo con le festività nazionali del tuo paese, come in “{year}”.", fact: "Lo calcolo con il calendario.",
        wissen: "Lo dice Wikipedia.", calc: "L'ho appena calcolato sul tuo telefono.", notice: "Lo calcolo dalla data e dal termine.",
        howto: "Perché niente succeda per sbaglio: una parola capita male potrebbe cancellare un appuntamento. Per questo le voci le modifichi tu.",
        no: "Sono un'app per i promemoria. Conosco i tuoi appuntamenti, il meteo e il calendario, ma non posso telefonare, cercare su internet o mettere musica.",
        miss: "Capisco solo alcune domande, per esempio sui tuoi appuntamenti, sul meteo, sui giorni festivi e sull'ora.",
        talk: "Così, perché mi piace aiutarti!", none: "Purtroppo non posso spiegarlo meglio."
      }
    },
    nl: {
      ns: " ", hiT: ["Goedemorgen", "Goedemiddag", "Goedenavond", "Hallo"],
      soft: "livo|nou|vandaag|heel|erg|best|wel|een beetje|beetje|echt|nu|eigenlijk|gewoon|even|toch|ook|nog",
      fr: "het gaat|met mij|het gaat met mij|ik ben|ik voel me|gaat|ik|alles",
      thx: "dank je|dank je wel|bedankt|dankjewel|dank u|bedankt voor het vragen", till: "voor vandaag|voor nu",
      p: {
        hi: "hallo|hoi|hey|hai|hee|goedemorgen|goedemiddag|goedenavond|yo|hoihoi|hallootjes",
        how: "hoe gaat het|hoe gaat het met je|hoe gaat het met jou|hoe gaat ie|hoe is het|hoe is het met je|alles goed|alles goed met je|alles oke|gaat het goed|gaat alles goed|hoe voel je je|hoe was je dag|hoe gaat je dag|hoe staat het ervoor",
        back: "en jij|en met jou|jij|en u|en met u|met jou|en hoe gaat het met jou|en jij dan|met jou alles goed",
        qask: "(?!(?:kan|mag|zou) ik(?: (?:je|jou|u|andere|een|nog|mag|kan|iets|wat))*$)(?:hallo |hoi )?(?:(?:kan|mag|zou) ik (?:je|jou|u)?(?: (?:iets|wat|een|nog|een paar|paar|andere|korte|mag|kan))*(?: vraa?g(?:en)?)?(?: stellen| vragen)?|ik heb (?:nog )?(?:een|een paar|wat) (?:vraag|vraagje|vragen)(?: voor je)?|ik (?:wil|wilde|zou) (?:je )?(?:graag )?(?:iets|wat|een vraag) (?:vragen|stellen))",
        who: "wie ben jij|wie ben je|wat ben jij|wat ben je|hoe heet je|hoe heet jij|wat is je naam|wat is jouw naam|vertel over jezelf|vertel iets over jezelf|stel je voor|wie is livo|wat is livo|met wie praat ik",
        myname: "hoe heet ik|wat is mijn naam|weet je hoe ik heet|ken je mijn naam|weet je mijn naam|wie ben ik",
        human: "ben (?:je|jij) (?:een )?(?:mens|robot|bot|machine|ai|kunstmatige intelligentie|computer|programma|chatbot|echte mens|man|vrouw)|ben (?:je|jij) chatgpt|ben je siri|ben je alexa",
        age: "hoe oud ben je|hoe oud ben jij|wanneer ben je jarig|wanneer ben je geboren|sinds wanneer besta je",
        maker: "wie heeft je (?:gemaakt|bedacht|geprogrammeerd|gebouwd|ontwikkeld|ontworpen)|wie is je (?:maker|baas|ontwikkelaar)|door wie ben je gemaakt",
        home: "waar woon je|waar woon jij|waar kom je vandaan|waar kom jij vandaan|waar ben je|waar zit je",
        here: "ben je daar|ben je er|ben je er nog|ben je er nog steeds|hoor je me|hoor je mij|luister je|ben je wakker|hallo ben je daar",
        doing: "wat doe je|wat doe jij|waar ben je mee bezig|wat ben je aan het doen|wat doe je de hele dag",
        like: "ik hou van je|ik hou van jou|ik vind je leuk|ik vind jou leuk|hou je van mij|vind je mij leuk|wil je met me trouwen|heb je gevoelens|heb je een vriend|heb je een vriendin",
        thanks2: "bedankt voor je hulp|dank je voor je hulp|dank je wel voor je hulp|bedankt voor alles|dank voor je hulp|bedankt voor de hulp|heel erg bedankt|hartelijk dank|hartelijk bedankt|heel veel dank|dank u wel|dank je zeer|bedankt voor (?:je|het|de) (?:antwoord|antwoorden|info|informatie|tijd)",
        praise: "(?:je|jij) bent (?:geweldig|super|top|de beste|slim|lief|leuk|fantastisch|briljant|een schat|een topper|cool|handig|perfect|grappig)|goed gedaan|knap gedaan|goed werk|prima werk|top gedaan|bravo|chapeau",
        wrong: "(?:nee )?dat (?:was|is) (?:mijn vraag niet|niet mijn vraag|geen antwoord(?: op mijn vraag)?|niet wat ik (?:vroeg|bedoelde|wilde weten))|verkeerd antwoord|(?:dat is )?het verkeerde antwoord|ik vroeg (?:je )?iets anders|ik bedoelde iets anders|(?:nee )?dat (?:heb ik niet gevraagd|bedoel ik niet)|fout|dat is fout|klopt niet|dat klopt niet|niet waar|dat is niet waar|onjuist|onzin|dat is onzin|je begrijpt me niet|je snapt me niet|je hebt me niet begrepen|dat bedoelde ik niet|dat vroeg ik niet",
        rude: "(?:je|jij) bent (?:dom|stom|nutteloos|irritant|saai|slecht|een idioot|waardeloos|de slechtste)|dom|stom|idioot|nutteloos|je kan niks|je kunt niks",
        quiet: "stil|wees stil|hou je mond|houd je mond|stop|stoppen|hou op|genoeg|ophouden|stil maar",
        bye: "doei|daag|tot ziens|tot straks|tot later|tot zo|tot morgen|tot de volgende keer|ik ga|ik moet gaan|ik ga ervandoor|dat was het|dat is alles|verder niks|niets meer|fijne dag|doeg|houdoe|bye|ciao|later|dat was het (?:dan|weer|voor vandaag|voor nu)|dat was alles|dat is het|meer niet|ik heb geen vragen meer|geen vragen meer|verder niets|ik ben klaar|we zijn klaar|fijne avond|prettige dag|tot ziens dan",
        night: "goedenacht|goede nacht|welterusten|slaap lekker|truste|ik ga slapen|ik ga naar bed|nacht",
        sorry: "sorry|excuus|excuses|het spijt me|pardon|mijn fout|oeps|oops|neem me niet kwalijk",
        laugh: "haha|hahaha|hihi|hehe|lol|xd|grappig|wat grappig|heel grappig",
        wish: "(?:ik wens (?:je|jullie) )?(?:een )?(?:gelukkig|gezond|goed|fijn) nieuw ?jaar|(?:ik wens (?:je|jullie) )?een goed uiteinde|goed uiteinde|fijne oudejaarsavond|de beste wensen|fijne kerst|vrolijk kerstfeest|prettige kerstdagen|fijne feestdagen|gelukkig nieuwjaar|gelukkig nieuw jaar|prettige feestdagen|fijne jaarwisseling|vrolijk pasen|fijne paasdagen|de beste wensen",
        bday: "ik ben jarig|het is mijn verjaardag|is mijn verjaardag|ik word [0-9]+|ik ben [0-9]+ geworden",
        mean: "(?:ja )?(?:dat|dit|precies dat) (?:bedoel|bedoelde|wil|wilde) ik(?: weten)?|(?:ja )?(?:ik bedoel dat|dat klopt|klopt|dat is het|precies(?: dat)?|juist|dat)",
        yes: "ja|ja graag|graag|ja hoor|jazeker|zeker|tuurlijk|natuurlijk|ok|oke|okay|prima|is goed|goed|doe maar|laat maar zien|ja laat zien|ja doe maar|zeker weten|absoluut|waarom niet|precies|yes|jep|jawel|alsjeblieft|alstublieft",
        no: "nee|nee dank je|nee bedankt|nee hoor|nu niet|later|misschien later|hoeft niet|niet nodig|laat maar|laat maar zitten|nee nee|nah|liever niet|niet echt",
        ack: "ok|oke|okay|prima|goed|top|super|mooi|fijn|leuk|cool|perfect|duidelijk|begrepen|ik snap het|ah|aha|oh|interessant|wauw|wow|nice|helder|is goed|in orde",
        why: "waarom|hoezo|waarom dat|hoe weet je dat|hoe weet jij dat|waar haal je dat vandaan|wat is je bron|waarom niet|hoe dan",
        sure: "echt|echt waar|serieus|meen je dat|weet je het zeker|klopt dat|is dat zo|is dat waar",
        again: "(?:kun|kan|zou|wil) (?:je|jij) (?:(?:dit|dat|het|dit|deze|je|jouw|laatste|antwoord|alsjeblieft|nog|een|eens|keer) ?)+(?:herhalen|zeggen|voorlezen)(?: alsjeblieft)?|herhaal(?: (?:dit|dat|het|je|laatste|antwoord|alsjeblieft|nog eens))+|zeg (?:dat|het) nog (?:eens|een keer)|nog een keer|nog eens|herhaal|herhaal dat|herhaal eens|kun je dat herhalen|wat zei je|wat zeg je|wat|he|huh|sorry wat|harder|ik hoorde je niet|ik heb je niet gehoord|opnieuw"
      },
      m: {
        good: "goed|heel goed|prima|uitstekend|super|geweldig|top|perfect|fantastisch|goed hoor|prima hoor|blij|vrolijk|gelukkig|niet slecht|best goed|lekker|alles goed|alles top",
        bad: "niet goed|niet zo goed|niet best|slecht|heel slecht|matig|gaat wel|het gaat wel|zo zo|zozo|kan beter|het kan beter|niet echt goed|beroerd|waardeloos|ellendig|mwah|mwa",
        tired: "moe|doodmoe|uitgeput|kapot|slaperig|ik heb slaap|op",
        stress: "gestrest|gestresst|druk|het is druk|ik heb het druk|overwerkt|onder druk|zenuwachtig|nerveus|bezorgd|gespannen",
        sad: "verdrietig|droevig|somber|depressief|eenzaam|alleen|down|neerslachtig|ongelukkig",
        sick: "ziek|verkouden|ik heb koorts|ik heb griep|ik heb hoofdpijn|ik voel me niet lekker|niet lekker|grieperig",
        bored: "ik verveel me|verveeld|saai|het is saai|wat saai"
      },
      today: "Wat staat er vandaag op het programma?", plan: "Wanneer zijn de brugdagen in {y}?",
      R: {
        qask: ["Natuurlijk, vraag maar!", "Graag! Wat wil je weten?"],
        hi: ["{Hi}{n}! Waarmee kan ik je helpen?", "{Hi}{n}! Leuk dat je er bent. Wat wil je weten?"],
        how: ["Goed, dank je! En met jou?", "Prima, bedankt dat je het vraagt! Hoe gaat het met jou?", "Heel goed, dank je! En jij?"],
        back: ["Goed, bedankt dat je het vraagt!", "Prima, dank je!"], backGood: "Met mij ook goed, dank je!", back2: "Met mij gaat het goed, dank je.",
        good: ["Fijn om te horen!", "Wat fijn, dat doet me plezier!"], bad: ["Ach, wat vervelend om te horen."], tired: ["Gun jezelf dan even een pauze!"],
        stress: ["Wat vervelend. Haal eerst even diep adem."], sad: ["Wat naar. Ik hoop dat je je snel beter voelt."],
        sick: ["Oh, beterschap! Rust goed uit."], bored: ["Wat dacht je van wat plannen? Vraag me bijvoorbeeld: “{plan}”"],
        today: "Zal ik je vertellen wat er vandaag op de planning staat?", week: "Zal ik je vertellen wat er deze week op de planning staat?",
        who: ["Ik ben Livo, je herinnerings-app. Ik onthoud je afspraken en deadlines en beantwoord vragen daarover, over het weer, feestdagen en de tijd."],
        myname: ["Je heet {name}."], myname0: ["Dat weet ik nog niet. Zeg gewoon “Ik heet …” en je voornaam."],
        human: ["Nee, ik ben geen mens, ik ben een app. Een klein taalmodel op je telefoon helpt me je vragen te begrijpen. De antwoorden komen uit mijn vragencatalogus."],
        age: ["Ik besta sinds 2026, dus ik ben nog heel jong."], maker: ["Ik ben gemaakt door het team van heylivo."],
        home: ["Ik woon in je telefoon. Zo ben ik er altijd voor je."], here: ["Ja, ik ben er! Wat wil je weten?"],
        doing: ["Ik let op je afspraken en wacht op je volgende vraag."], like: ["Wat lief van je! Ik help je graag."],
        thanks2: ["Graag gedaan!", "Altijd graag!"], praise: ["Dank je, daar word ik blij van!", "Oh, bedankt! Wat aardig van je."],
        wrong: ["Sorry! Vraag het me gerust nog eens met andere woorden."],
        rude: ["Jammer dat ik je niet kon helpen. Vraag het op een andere manier – ik doe mijn best!"],
        quiet: ["Oké, ik ben stil."], bye: ["Doei{n}! Tot snel.", "Het ga je goed{n}! Tot de volgende keer."],
        night: ["Welterusten{n}! Slaap lekker."], sorry: ["Geen probleem!", "Geeft niks, geen probleem!"], laugh: ["Leuk dat je lacht!"],
        wish: ["Dank je, jij ook!"], bday: ["Gefeliciteerd{n}! Ik wens je een geweldige dag."],
        yes0: ["Mooi! Wat wil je weten?"], no: ["Oké. Laat het me weten als je iets nodig hebt."], no0: ["Oké."],
        ack: ["Mooi!", "Oké!"], go: "Graag! Hier kun je de herinnering toevoegen.", sure: "Ja! ", again0: "Ik heb nog niets gezegd. Vraag het me gewoon!"
      },
      W: {
        own: "Zo staat het in wat je hebt ingevoerd.", weather: "Dat zegt de verwachting van de Noorse weerdienst MET Norway.",
        travel: "Dat reken ik uit op je telefoon. De wisselkoersen komen van de Europese Centrale Bank.",
        plan: "Ik reken met de landelijke feestdagen van je land, zoals in “{year}”.", fact: "Dat reken ik uit met de kalender.",
        wissen: "Zo staat het op Wikipedia.", calc: "Dat heb ik net op je telefoon uitgerekend.", notice: "Dat reken ik uit met de datum en de termijn.",
        howto: "Zodat er niets per ongeluk gebeurt: een verkeerd verstaan woord kan anders een afspraak wissen. Daarom pas je zelf iets aan.",
        no: "Ik ben een herinnerings-app. Ik ken je afspraken, het weer en de kalender – maar ik kan niet bellen, op internet zoeken of muziek afspelen.",
        miss: "Ik begrijp alleen bepaalde vragen – bijvoorbeeld over je afspraken, het weer, feestdagen en de tijd.",
        talk: "Zomaar – ik help je graag!", none: "Helaas kan ik dat niet nader uitleggen."
      }
    },
    pl: {
      ns: ", ", hiT: ["Dzień dobry", "Cześć", "Dobry wieczór", "Cześć"],
      soft: "livo|dzisiaj|dzis|bardzo|troche|naprawde|calkiem|teraz|juz|wlasnie|dosc|strasznie|ostatnio|tez|jeszcze",
      fr: "jestem|czuje sie|mam sie|u mnie|wszystko|ja|ja jestem",
      thx: "dziekuje|dzieki|dziekuje bardzo|dzieki za pytanie|dziekuje za pytanie", till: "na dzis|na dzisiaj|na teraz",
      p: {
        hi: "czesc|hej|siema|siemka|witaj|witam|dzien dobry|dobry wieczor|hejka|elo|hello|dobry",
        how: "jak sie masz|jak sie czujesz|co slychac|jak leci|co u ciebie|jak tam|jak tam u ciebie|wszystko w porzadku|wszystko ok|wszystko dobrze|jak minal dzien|jak ci minal dzien|jak ci idzie|jak zycie|co tam|jak samopoczucie",
        back: "a ty|a u ciebie|ty|a ty jak sie masz|a co u ciebie|a pan|a pani|a ty jak",
        qask: "(?:czesc |hej )?(?:(?:czy )?(?:moge|moglbym|moglabym) (?:ci |cie |ciebie )?(?:zadac|zapytac|spytac|o cos)(?: (?:ci|cie|o cos|jakies|jedno|kilka|inne|jeszcze))*(?: pytani[ea]| pytan| zapytac| spytac)?|mam (?:do ciebie |jeszcze )?(?:jedno |kilka |jakies )?(?:pytanie|pytan|pytania)(?: do ciebie)?|(?:chce|chcialbym|chcialabym) (?:cie )?(?:o cos zapytac|zapytac o cos|zadac(?: ci)? pytanie))",
        who: "kim jestes|czym jestes|jak sie nazywasz|jak masz na imie|opowiedz o sobie|przedstaw sie|kto to livo|co to jest livo|kim jest livo|z kim rozmawiam",
        myname: "jak sie nazywam|jak mam na imie|znasz moje imie|wiesz jak mam na imie|kim jestem",
        human: "(?:czy )?jestes (?:czlowiekiem|robotem|botem|maszyna|ai|sztuczna inteligencja|komputerem|programem|chatbotem|prawdziwy|prawdziwa|kobieta|mezczyzna)|(?:czy )?jestes (?:chatgpt|siri|alexa)",
        age: "ile masz lat|kiedy masz urodziny|kiedy sie urodzilas|kiedy sie urodziles|od kiedy istniejesz",
        maker: "kto cie (?:stworzyl|zrobil|zaprogramowal|wymyslil|zbudowal|zaprojektowal)|kto jest twoim (?:tworca|szefem)",
        home: "gdzie mieszkasz|skad jestes|skad pochodzisz|gdzie jestes",
        here: "jestes tam|jestes tu|slyszysz mnie|sluchasz mnie|nie spisz|halo jestes tam|jestes",
        doing: "co robisz|co porabiasz|czym sie zajmujesz|co robisz caly dzien",
        like: "kocham cie|lubie cie|kochasz mnie|lubisz mnie|wyjdziesz za mnie|ozenisz sie ze mna|masz uczucia|masz chlopaka|masz dziewczyne",
        thanks2: "dziekuje za pomoc|dzieki za pomoc|dziekuje za wszystko|dzieki za wszystko|bardzo dziekuje za pomoc|wielkie dzieki za pomoc|serdecznie dziekuje|bardzo dziekuje|wielkie dzieki|dzieki wielkie|dziekuje ci|dzieki za (?:odpowiedz|informacje|czas)|dziekuje za (?:odpowiedz|informacje|czas)",
        praise: "jestes (?:super|swietny|swietna|wspanialy|wspaniala|najlepszy|najlepsza|madry|madra|kochany|kochana|genialny|genialna|fajny|fajna|niesamowity|niesamowita|ekstra|zabawny|zabawna)|dobra robota|swietna robota|brawo|gratulacje|super robota|tak trzymaj|rewelacja",
        wrong: "(?:nie )?to nie (?:bylo|jest) (?:moje pytanie|odpowiedz(?: na moje pytanie)?|to o co pytalem|to o co pytalam)|(?:zla|bledna) odpowiedz|pytal(?:em|am) o cos innego|chodzilo mi o cos innego|(?:nie )?nie (?:o to mi chodzi|to mialem na mysli|to mialam na mysli)|to zle|nieprawda|to nieprawda|to nie prawda|bledne|to bledne|to nie tak|nie tak|bzdura|bzdury|nie rozumiesz mnie|nie zrozumiales mnie|nie zrozumialas mnie|nie o to pytalem|nie o to pytalam|nie o to mi chodzilo",
        rude: "jestes (?:glupi|glupia|beznadziejny|beznadziejna|bezuzyteczny|bezuzyteczna|nudny|nudna|okropny|okropna|najgorszy|najgorsza|idiota)|glupi|idiota|nic nie umiesz",
        quiet: "cicho|badz cicho|zamknij sie|przestan|stop|dosc|wystarczy|przestan mowic|cisza|milcz",
        bye: "do widzenia|do zobaczenia|na razie|pa|pa pa|papa|narka|nara|do jutra|do nastepnego razu|musze isc|ide|to wszystko|nic wiecej|to tyle|milego dnia|trzymaj sie|zegnaj|bye|to by(?:l|)o wszystko|to juz wszystko|to wszystko na dzis|to na tyle|nie mam wiecej pytan|koniec pytan|nic wiecej nie potrzebuje|skonczylem|skonczylam|do nastepnego|milego wieczoru",
        night: "dobranoc|dobrej nocy|spij dobrze|ide spac|ide do lozka|kolorowych snow|slodkich snow",
        sorry: "przepraszam|sorry|sorki|wybacz|wybacz mi|moja wina|ups|przepraszam bardzo",
        laugh: "haha|hahaha|hehe|hihi|lol|xd|smieszne|ale smieszne|bardzo smieszne|zabawne",
        wish: "(?:zycze (?:ci|wam) )(?:szczesliwego|dobrego|udanego) (?:nowego roku|sylwestra)|udanego sylwestra|udanego nowego roku|dobrego nowego roku|wesolych swiat|wesolych swiat bozego narodzenia|szczesliwego nowego roku|wszystkiego dobrego w nowym roku|wesolego alleluja|wesolych swiat wielkanocnych|zdrowych swiat|spokojnych swiat|do siego roku",
        bday: "mam urodziny|to moje urodziny|koncze [0-9]+ lat|skonczylem [0-9]+ lat|skonczylam [0-9]+ lat",
        nameday: "mam imieniny|to moje imieniny|obchodze imieniny",
        mean: "(?:tak )?(?:wlasnie |dokladnie )?(?:o to|to|o to wlasnie)(?: mi)? (?:chodzi|chodzilo|mam na mysli|mialem na mysli|mialam na mysli)|(?:tak )?(?:zgadza sie|wlasnie to|dokladnie to|wlasnie|to|racja|o to)",
        yes: "tak|tak prosze|tak dziekuje|jasne|oczywiscie|pewnie|ok|okej|okay|dobrze|dobra|zgoda|prosze|chetnie|z checia|pokaz|pokaz mi|tak pokaz|no pewnie|jak najbardziej|czemu nie|dokladnie|tak tak|no",
        no: "nie|nie dziekuje|nie teraz|pozniej|moze pozniej|nie trzeba|nie potrzeba|niewazne|daj spokoj|nie nie|raczej nie|wcale|zostaw",
        ack: "ok|okej|okay|dobrze|dobra|super|swietnie|fajnie|spoko|git|rozumiem|jasne|aha|ach|aha rozumiem|ciekawe|wow|no dobra|w porzadku|ekstra",
        why: "dlaczego|czemu|po co|dlaczego tak|czemu tak|skad wiesz|skad to wiesz|skad to masz|jakie jest twoje zrodlo|dlaczego nie",
        sure: "naprawde|serio|na pewno|jestes pewien|jestes pewna|to prawda|czy to prawda|powaznie",
        again: "(?:czy )?(?:mozesz|moglbys|moglabys) (?:prosze )?(?:to )?(?:powtorzyc|powiedziec|przeczytac)(?: (?:te|ta|to|swoja|ostatnia|odpowiedz|jeszcze raz|prosze))*|powtorz(?: (?:te|ta|to|swoja|ostatnia|odpowiedz|prosze|mi))+|powiedz to jeszcze raz|jeszcze raz|powtorz|powtorz to|mozesz powtorzyc|co powiedziales|co powiedzialas|co mowisz|co|slucham|ze co|glosniej|nie uslyszalem|nie uslyszalam|nie slyszalem|nie slyszalam"
      },
      m: {
        good: "dobrze|bardzo dobrze|swietnie|super|ekstra|wspaniale|doskonale|znakomicie|w porzadku|szczesliwy|szczesliwa|zadowolony|zadowolona|niezle|calkiem dobrze|fantastycznie|rewelacyjnie|git|spoko|wszystko dobrze",
        bad: "zle|bardzo zle|nie najlepiej|nie za dobrze|niezbyt dobrze|kiepsko|tak sobie|srednio|mogloby byc lepiej|bywalo lepiej|nie bardzo|marnie|beznadziejnie",
        tired: "zmeczony|zmeczona|wykonczony|wykonczona|padniety|padnieta|spiacy|spiaca|wyczerpany|wyczerpana|chce mi sie spac",
        stress: "zestresowany|zestresowana|w stresie|mam stres|zdenerwowany|zdenerwowana|zabiegany|zabiegana|mam duzo pracy|mam duzo na glowie|pod presja|nerwowy|nerwowa|martwie sie",
        sad: "smutny|smutna|przygnebiony|przygnebiona|samotny|samotna|zalamany|zalamana|nieszczesliwy|nieszczesliwa|mam dola",
        sick: "chory|chora|przeziebiony|przeziebiona|mam goraczke|mam grype|boli mnie glowa|mam katar|zle sie czuje|nie czuje sie dobrze",
        bored: "nudzi mi sie|nudze sie|znudzony|znudzona|nuda|ale nuda|nudno"
      },
      today: "Co mam dzisiaj?", plan: "Kiedy są mostki w {y}?",
      R: {
        qask: ["Jasne, pytaj śmiało!", "Oczywiście! Co chcesz wiedzieć?"],
        hi: ["{Hi}{n}! W czym mogę ci pomóc?", "{Hi}{n}! Miło cię słyszeć. Co chcesz wiedzieć?"],
        how: ["Dobrze, dziękuję! A ty?", "Świetnie, dzięki, że pytasz! A jak ty się masz?", "Bardzo dobrze, dziękuję! A u ciebie?"],
        back: ["Dobrze, dzięki, że pytasz!", "Świetnie, dziękuję!"], backGood: "U mnie też dobrze, dziękuję!", back2: "U mnie dobrze, dziękuję.",
        good: ["Bardzo się cieszę!", "Jak miło, cieszę się!"], bad: ["Och, przykro mi to słyszeć."], tired: ["To zrób sobie przerwę!"],
        stress: ["Przykro mi. Najpierw weź głęboki oddech."], sad: ["Bardzo mi przykro. Mam nadzieję, że wkrótce poczujesz się lepiej."],
        sick: ["Och, zdrowiej szybko! Dużo odpoczywaj."], bored: ["Może coś zaplanujemy? Zapytaj mnie na przykład: „{plan}”"],
        today: "Mam ci powiedzieć, co masz dzisiaj?", week: "Mam ci powiedzieć, co masz w tym tygodniu?",
        who: ["Jestem Livo, twoja aplikacja do przypomnień. Pamiętam twoje terminy i spotkania i odpowiadam na pytania o nie, o pogodę, święta i godzinę."],
        myname: ["Masz na imię {name}."], myname0: ["Jeszcze tego nie wiem. Powiedz po prostu „Mam na imię …” i swoje imię."],
        human: ["Nie, nie jestem człowiekiem, jestem aplikacją. Mały model językowy w twoim telefonie pomaga mi rozumieć twoje pytania. Odpowiedzi pochodzą z mojego katalogu pytań."],
        age: ["Istnieję od 2026 roku, więc dopiero zaczynam."], maker: ["Stworzył mnie zespół heylivo."],
        home: ["Mieszkam w twoim telefonie. Dzięki temu zawsze jestem przy tobie."], here: ["Tak, jestem! Co chcesz wiedzieć?"],
        doing: ["Pilnuję twoich terminów i czekam na twoje następne pytanie."], like: ["To miłe! Bardzo lubię ci pomagać."],
        thanks2: ["Nie ma za co!", "Zawsze chętnie!"], praise: ["Dziękuję, bardzo mi miło!", "Och, dzięki! To bardzo miłe."],
        wrong: ["Przepraszam! Zapytaj mnie jeszcze raz innymi słowami."],
        rude: ["Przykro mi, jeśli nie pomogło. Zapytaj inaczej – postaram się!"],
        quiet: ["Dobrze, już nic nie mówię."], bye: ["Pa{n}! Do zobaczenia.", "Trzymaj się{n}! Do następnego razu."],
        night: ["Dobranoc{n}! Śpij dobrze."], sorry: ["Nic nie szkodzi!", "Spokojnie, nic się nie stało!"], laugh: ["Miło słyszeć, że się śmiejesz!"],
        wish: ["Dziękuję, wzajemnie!"], bday: ["Wszystkiego najlepszego z okazji urodzin{n}! Życzę ci wspaniałego dnia."],
        nameday: ["Wszystkiego najlepszego z okazji imienin{n}! Życzę ci wspaniałego dnia."],
        yes0: ["Świetnie! Co chcesz wiedzieć?"], no: ["Dobrze. Daj znać, jeśli będziesz czegoś potrzebować."], no0: ["Dobrze."],
        ack: ["Świetnie!", "Dobrze!"], go: "Chętnie! Tutaj możesz dodać przypomnienie.", sure: "Tak! ", again0: "Jeszcze nic nie zostało powiedziane. Po prostu mnie zapytaj!"
      },
      W: {
        own: "Tak jest w twoich wpisach.", weather: "Tak mówi prognoza norweskiej służby meteorologicznej MET Norway.",
        travel: "Obliczam to w twoim telefonie. Kursy walut pochodzą z Europejskiego Banku Centralnego.",
        plan: "Liczę z uwzględnieniem świąt państwowych w twoim kraju – jak w „{year}”.", fact: "Obliczam to za pomocą kalendarza.",
        wissen: "Tak podaje Wikipedia.", calc: "Właśnie obliczyłem to na twoim telefonie.", notice: "Obliczam to na podstawie daty i terminu.",
        howto: "Żeby nic nie stało się przez przypadek: źle usłyszane słowo mogłoby usunąć termin. Dlatego zmiany we wpisach robisz ty.",
        no: "Jestem aplikacją do przypomnień. Znam twoje terminy, pogodę i kalendarz – ale nie mogę dzwonić, szukać w internecie ani puszczać muzyki.",
        miss: "Rozumiem tylko niektóre pytania – na przykład o twoje terminy, pogodę, święta i godzinę.",
        talk: "Tak po prostu – lubię ci pomagać!", none: "Niestety nie mogę tego dokładniej wyjaśnić."
      }
    },
    pt: {
      ns: ", ", hiT: ["Bom dia", "Boa tarde", "Boa noite", "Olá"],
      soft: "livo|entao|hoje|muito|um pouco|pouco|bastante|agora|mesmo|realmente|tao|tambem|ainda",
      fr: "estou|sinto-me|sinto me|ando|vou|eu|eu estou|tudo|esta tudo",
      thx: "obrigado|obrigada|muito obrigado|muito obrigada|obrigado por perguntar|obrigada por perguntar", till: "por hoje|por agora",
      p: {
        hi: "ola|oi|bom dia|boa tarde|ei|hey|viva|bons dias|saudacoes|alo",
        how: "como esta|como estas|como vai|como vais|tudo bem|esta tudo bem|tudo bom|como se sente|como te sentes|esta bem|estas bem|como corre|como correu o dia|como esta a correr o dia|que ha de novo|como e que esta|como e que vai",
        back: "e voce|e tu|e o senhor|e a senhora|voce|e consigo|e contigo|e voce como esta|e tu como estas|e consigo tudo bem",
        qask: "(?!.*fazer(?!.*pergunt))(?:ola )?(?:(?:posso|podia|poderia) (?:fazer-te|fazer-lhe|perguntar-te|perguntar-lhe|fazer|perguntar)(?: (?:uma|umas|algumas|outra|algo|uma coisa|coisa|lhe|te))*(?: perguntas?)?|tenho (?:uma|umas|algumas|outra) (?:perguntas?|duvidas?)(?: para (?:ti|si|voce))?|(?:queria|quero|gostava de|gostaria de) (?:fazer|perguntar)(?:-(?:te|lhe))? (?:uma pergunta|uma coisa|algo))",
        who: "quem e voce|quem es tu|quem es|o que e voce|o que es|como se chama|como te chamas|qual e o seu nome|qual e o teu nome|fale-me de si|fala-me de ti|apresente-se|apresenta-te|quem e o livo|o que e o livo|com quem estou a falar",
        myname: "como me chamo|qual e o meu nome|sabe como me chamo|sabes como me chamo|sabe o meu nome|quem sou eu",
        human: "(?:voce e|e|es|tu es) (?:um |uma )?(?:humano|humana|pessoa|robo|robot|bot|maquina|ia|inteligencia artificial|computador|programa|chatbot|real|verdadeiro|verdadeira|homem|mulher)|(?:voce e|e) (?:o chatgpt|a siri|a alexa)",
        age: "quantos anos tem|quantos anos tens|que idade tem|que idade tens|quando faz anos|quando fazes anos|quando nasceu|quando nasceste|desde quando existe",
        maker: "quem (?:o |te )?(?:criou|fez|programou|inventou|construiu|desenvolveu)(?: voce| o livo)?|quem e o seu criador|quem e o teu criador",
        home: "onde mora|onde moras|onde vive|onde vives|de onde e|de onde es|de onde vem|de onde vens|onde esta|onde estas",
        here: "consegues ouvir-me|consegue ouvir-me|estas a ouvir-me|esta ai|estas ai|ainda esta ai|ainda estas ai|ouve-me|ouves-me|esta a ouvir|estas a ouvir|esta acordado|esta la|estas la|ola esta ai",
        doing: "o que esta a fazer|o que estas a fazer|que faz|o que faz|o que fazes|o que faz o dia todo",
        like: "amo-te|amo te|adoro-te|gosto de ti|gosto de voce|gosta de mim|gostas de mim|ama-me|amas-me|casa comigo|quer casar comigo|tem sentimentos|tens sentimentos|tem namorado|tem namorada",
        thanks2: "obrigado pela ajuda|obrigada pela ajuda|obrigado por tudo|obrigada por tudo|muito obrigado pela ajuda|muito obrigada pela ajuda|agradeco a ajuda|muitissimo obrigad[oa]|agradeco|agradeco muito|obrigad[oa] pel[ao]s? (?:respostas?|informacao|informacoes|tempo)",
        praise: "(?:voce e|e|es) (?:fantastico|fantastica|o melhor|a melhor|incrivel|espetacular|inteligente|esperto|esperta|querido|querida|genial|top|um amor|maravilhoso|maravilhosa|engracado|engracada)|bom trabalho|muito bem feito|bem feito|excelente trabalho|parabens|bravo",
        wrong: "(?:nao )?(?:essa|esta|isso) nao (?:era|e|foi) (?:a minha pergunta|a resposta|o que (?:eu )?(?:perguntei|queria))|nao (?:era|e|foi) a minha pergunta|resposta (?:errada|incorreta)|perguntei outra coisa|queria dizer outra coisa|nao perguntei isso|nao me refiro a isso|nao era isso que (?:eu )?queria|errado|esta errado|isso esta errado|nao esta certo|nao e verdade|isso nao e verdade|falso|incorreto|isso e mentira|nao me percebe|nao me percebeu|nao percebeu|nao me entendeu|nao foi isso que perguntei|nao era isso|disparate|que disparate",
        rude: "(?:voce e|e|es) (?:estupido|estupida|burro|burra|idiota|inutil|chato|chata|parvo|parva|o pior|a pior)|estupido|burro|idiota|inutil|parvo|nao serves para nada|nao serve para nada",
        quiet: "cala-te|cala te|cale-se|silencio|para|pare|chega|basta|para de falar|pare de falar",
        bye: "adeus|tchau|xau|ate logo|ate ja|ate breve|ate amanha|ate a proxima|vou-me embora|tenho de ir|tenho que ir|e tudo|mais nada|e so|so isso|tenha um bom dia|bye|fique bem|fica bem|e tudo por (?:hoje|agora)|era tudo|era so isso|isso e tudo|nao tenho mais perguntas|nao preciso de mais nada|ja esta|terminei|ate a vista|tenha uma boa (?:tarde|noite)",
        night: "boa noite|durma bem|dorme bem|vou dormir|vou para a cama|bons sonhos",
        sorry: "desculpe|desculpa|peco desculpa|lamento|perdao|perdoe|foi sem querer|ups|culpa minha|com licenca",
        laugh: "haha|hahaha|kkk|kkkk|rsrs|lol|xd|que piada|tem piada|que engracado|engracado|muito engracado",
        wish: "desejo.(?:te|lhe|vos) (?:um )?(?:feliz|bom) ano(?: novo)?|boas entradas|bom ano novo|boa passagem de ano|feliz passagem de ano|boas saidas e melhores entradas|feliz natal|boas festas|feliz ano novo|feliz ano|bom ano|prospero ano novo|feliz pascoa|boa pascoa|santo natal",
        bday: "faco anos|e o meu aniversario|faco [0-9]+ anos|fiz [0-9]+ anos",
        mean: "(?:sim )?(?:e|era) (?:isso (?:que|o que) (?:eu )?(?:quero|queria)(?: dizer| saber)?|isso|isso mesmo|essa|o que (?:quero|queria) (?:dizer|saber))|(?:sim )?(?:isso mesmo|quero dizer isso|queria dizer isso|correto|certo|essa|exatamente isso|refiro-me a isso)",
        yes: "sim|sim por favor|sim obrigado|sim obrigada|claro|claro que sim|com certeza|ok|okay|esta bem|ta bem|pode ser|de acordo|combinado|mostre|mostre-me|mostra|mostra-me|sim mostre|isso|exato|exatamente|por favor|porque nao|pois claro|sim sim",
        no: "nao|nao obrigado|nao obrigada|agora nao|mais tarde|talvez mais tarde|nao e preciso|nao precisa|deixe|deixa|deixe estar|deixa estar|esquece|esqueca|nao nao|nem pensar|melhor nao",
        ack: "ok|okay|esta bem|ta bem|bem|otimo|perfeito|fixe|boa|percebido|entendido|percebi|entendi|ah|ah ok|ah sim|interessante|uau|wow|certo|pronto|muito bem",
        why: "porque|porque e que|porque isso|por que|como sabe|como sabes|como sabe isso|de onde vem isso|onde foi buscar isso|qual e a sua fonte|como assim",
        sure: "a serio|serio|de verdade|tem a certeza|tens a certeza|e verdade|e mesmo|mesmo|verdade",
        again: "(?:pode|podes|podia|podias|consegue) (?:repetir|dizer|dizer-me|repetir-me)(?: (?:esta|essa|a|sua|tua|ultima|isso|resposta|outra vez|de novo))*(?: por favor)?|(?:repita|repete)(?: (?:esta|essa|a|sua|tua|ultima|isso|resposta|por favor))+|diga (?:isso )?(?:outra vez|de novo)|outra vez|repita|repete|repita por favor|pode repetir|podes repetir|o que disse|o que disseste|o que|como|hum|mais alto|nao ouvi|nao percebi|nao entendi|de novo|mais uma vez"
      },
      m: {
        good: "bem|muito bem|otimo|otima|optimo|excelente|perfeito|perfeita|fantastico|fantastica|tudo bem|tudo otimo|feliz|contente|nada mal|maravilhoso|maravilhosa|lindamente|as mil maravilhas|tudo bom",
        bad: "mal|muito mal|mais ou menos|assim assim|nao muito bem|nao estou bem|nao tao bem|podia estar melhor|ja estive melhor|pessimo|pessima|horrivel|nada bem|menos bem",
        tired: "cansado|cansada|exausto|exausta|estoirado|estoirada|esgotado|esgotada|com sono|tenho sono",
        stress: "stressado|stressada|estressado|estressada|com stress|ansioso|ansiosa|nervoso|nervosa|preocupado|preocupada|com muito trabalho|tenho muito trabalho|atarefado|atarefada|sob pressao|ocupado|ocupada",
        sad: "triste|deprimido|deprimida|em baixo|sozinho|sozinha|desanimado|desanimada|infeliz|abatido|abatida",
        sick: "doente|constipado|constipada|com febre|tenho febre|tenho gripe|estou com gripe|tenho dores de cabeca|doi-me a cabeca|nao me sinto bem|indisposto|indisposta",
        bored: "aborrecido|aborrecida|entediado|entediada|que tedio|que seca|que chatice"
      },
      today: "O que tenho hoje?", plan: "Quando há pontes em {y}?",
      R: {
        qask: ["Claro, pergunte à vontade!", "Com certeza! O que quer saber?"],
        hi: ["{Hi}{n}! Em que posso ajudar?", "{Hi}{n}! O que quer saber?"],
        how: ["Vai tudo bem, agradeço a pergunta! E consigo?", "Tudo ótimo por aqui! E consigo, como está?", "Muito bem, agradeço! E consigo?"],
        back: ["Vai tudo bem por aqui, agradeço a pergunta!", "Tudo ótimo, agradeço!"], backGood: "Por aqui também vai tudo bem!", back2: "Por aqui vai tudo bem.",
        good: ["Fico muito contente!", "Que bom, fico contente!"], bad: ["Lamento muito ouvir isso."], tired: ["Então faça uma pausa!"],
        stress: ["Lamento. Primeiro respire fundo."], sad: ["Lamento muito. Espero que se sinta melhor em breve."],
        sick: ["As melhoras! Descanse bem."], bored: ["Que tal planear alguma coisa? Pergunte-me, por exemplo: “{plan}”"],
        today: "Quer que lhe diga o que tem hoje?", week: "Quer que lhe diga o que tem esta semana?",
        who: ["Sou o Livo, a sua aplicação de lembretes. Guardo os seus compromissos e prazos e respondo a perguntas sobre eles, o tempo, os feriados e as horas."],
        myname: ["Chama-se {name}."], myname0: ["Ainda não sei. Diga simplesmente “Chamo-me …” e o seu nome."],
        human: ["Não, não sou uma pessoa, sou uma aplicação. Um pequeno modelo de linguagem no seu telemóvel ajuda-me a perceber as suas perguntas. As respostas vêm do meu catálogo de perguntas."],
        age: ["Existo desde 2026, por isso ainda estou a começar."], maker: ["Venho da equipa do heylivo."],
        home: ["Moro no seu telemóvel. Assim estou sempre consigo."], here: ["Sim, estou aqui! O que quer saber?"],
        doing: ["Estou atento aos seus compromissos e à espera da sua próxima pergunta."], like: ["Que amável! Gosto muito de ajudar."],
        thanks2: ["De nada!", "Sempre às ordens!"], praise: ["Agradeço, fico muito contente!", "Oh, agradeço! É muito amável."],
        wrong: ["Desculpe! Pergunte-me outra vez com outras palavras."],
        rude: ["Lamento não ter ajudado. Tente perguntar de outra forma – farei o meu melhor!"],
        quiet: ["Está bem, faço silêncio."], bye: ["Adeus{n}! Até breve.", "Fique bem{n}! Até à próxima."],
        night: ["Boa noite{n}! Durma bem."], sorry: ["Não faz mal!", "Não se preocupe, não faz mal!"], laugh: ["Fico contente por se rir!"],
        wish: ["Agradeço, igualmente!"], bday: ["Parabéns{n}! Desejo-lhe um dia maravilhoso."],
        yes0: ["Ótimo! O que quer saber?"], no: ["Está bem. Diga-me se precisar de alguma coisa."], no0: ["Está bem."],
        ack: ["Ótimo!", "Está bem!"], go: "Com todo o gosto! Pode adicionar o lembrete aqui.", sure: "Sim! ", again0: "Ainda não disse nada. Pergunte-me à vontade!"
      },
      W: {
        own: "É o que consta nas suas entradas.", weather: "É o que diz a previsão do serviço meteorológico norueguês MET Norway.",
        travel: "Calculo isso no seu telemóvel. As taxas de câmbio vêm do Banco Central Europeu.",
        plan: "Calculo com os feriados nacionais do seu país, como em “{year}”.", fact: "Calculo isso com o calendário.",
        wissen: "É o que diz a Wikipédia.", calc: "Acabei de calcular isso no seu telemóvel.", notice: "Calculo isso a partir da data e do prazo.",
        howto: "Para que nada aconteça por engano: uma palavra mal ouvida poderia apagar um compromisso. Por isso, as alterações são feitas por si.",
        no: "Sou uma aplicação de lembretes. Conheço os seus compromissos, o tempo e o calendário – mas não consigo telefonar, pesquisar na internet nem pôr música.",
        miss: "Só percebo algumas perguntas – por exemplo sobre os seus compromissos, o tempo, os feriados e as horas.",
        talk: "Porque sim – gosto de ajudar!", none: "Infelizmente não consigo explicar isso com mais pormenor."
      }
    },
    tr: {
      ns: " ", hiT: ["Günaydın", "Merhaba", "İyi akşamlar", "Merhaba"],
      soft: "livo|ya|bugun|cok|biraz|gercekten|simdi|epey|oldukca|baya|bayagi|de|da|artik",
      fr: "ben|kendimi|bende|ben de",
      thx: "tesekkurler|tesekkur ederim|sagol|sagolun|sordugun icin tesekkurler|cok tesekkurler", till: "bugun icin|bugunluk|simdilik",
      p: {
        hi: "merhaba|selam|selamlar|merhabalar|gunaydin|iyi gunler|iyi aksamlar|hey|slm|mrb|selamun aleykum|selamunaleykum",
        how: "nasilsin|nasilsiniz|naber|ne haber|nasil gidiyor|iyi misin|iyi misiniz|her sey yolunda mi|keyifler nasil|keyfin nasil|ne var ne yok|gunun nasil gecti|gunun nasil|nasilsin bakalim",
        back: "sen|ya sen|sen nasilsin|ya sen nasilsin|siz|ya siz|sende|sen ne yapiyorsun|sen iyi misin",
        qask: "(?:merhaba |selam )?(?:(?:sana )?(?:bir )?(?:sey|soru|baska soru|baska bir sey|sorular|birkac soru|bir sey|bir soru) (?:sorabilir miyim|sorsam olur mu|sormak istiyorum|soracagim)|(?:sana )?soru sorabilir miyim|(?:sana )?(?:bir |birkac )?sorum var)",
        who: "sen kimsin|kimsin|nesin|sen nesin|adin ne|ismin ne|senin adin ne|adin nedir|kendini tanit|kendinden bahset|livo kim|livo ne|kiminle konusuyorum",
        myname: "benim adim ne|adim ne|adimi biliyor musun|ben kimim|ismimi biliyor musun|benim ismim ne",
        human: "(?:sen )?(?:insan|robot|bot|makine|yapay zeka|bilgisayar|program|chatbot|gercek|kadin|erkek) (?:misin|musun|misin ki)|(?:sen )?(?:chatgpt|siri|alexa) (?:misin|musun)",
        age: "kac yasindasin|yasin kac|dogum gunun ne zaman|ne zaman dogdun|ne zamandan beri varsin",
        maker: "seni kim (?:yapti|yaratti|programladi|icat etti|gelistirdi|tasarladi|yazdi)|yaraticin kim",
        home: "nerede yasiyorsun|nerelisin|nereden geliyorsun|neredesin|nerede oturuyorsun",
        here: "orada misin|burada misin|hala orada misin|beni duyuyor musun|beni dinliyor musun|uyanik misin|alo orada misin",
        doing: "ne yapiyorsun|neler yapiyorsun|napiyorsun|ne isle mesgulsun|butun gun ne yapiyorsun",
        like: "seni seviyorum|senden hoslaniyorum|beni seviyor musun|benden hoslaniyor musun|benimle evlenir misin|duygularin var mi|sevgilin var mi",
        thanks2: "yardimin icin tesekkurler|yardimin icin tesekkur ederim|her sey icin tesekkurler|her sey icin tesekkur ederim|yardimin icin sagol|cok sagol|cok tesekkur ederim|cok sag ol|sag ol|minnettarim|(?:cevap|cevabin|bilgi|zamanin) icin (?:tesekkurler|tesekkur ederim|sagol)",
        praise: "(?:sen )?(?:harikasin|mukemmelsin|supersin|en iyisisin|akillisin|tatlisin|bir tanesin|efsanesin|dahisin|muthissin|komiksin)|aferin|aferin sana|bravo|eline saglik|harika is|iyi is|helal|helal olsun|tebrikler",
        wrong: "(?:hayir )?(?:bu )?(?:benim )?sorum bu degildi|(?:hayir )?(?:bu|o) (?:benim )?(?:sorum|sordugum sey|cevap) degil(?:di)?|yanlis cevap|baska bir sey sordum|baska bir sey kastettim|(?:hayir )?(?:bunu|onu) (?:sormadim|kastetmedim|demek istemedim)|yanlis|bu yanlis|dogru degil|bu dogru degil|yanlis bilgi|hatali|sacma|sacmalik|beni anlamadin|anlamadin|beni anlamiyorsun|bunu sormadim|onu kastetmedim|alakasiz",
        rude: "(?:sen )?(?:aptalsin|salaksin|gerizekalisin|ise yaramazsin|kotusun|sikicisin|berbatsin|en kotususun)|aptal|salak|gerizekali|ise yaramaz|hicbir ise yaramiyorsun",
        quiet: "sus|sessiz ol|kes sesini|dur|yeter|konusma|sus artik|tamam yeter",
        bye: "hosca kal|gule gule|gorusuruz|gorusmek uzere|sonra gorusuruz|yarin gorusuruz|bay bay|bye|kendine iyi bak|gitmem lazim|gidiyorum|bu kadar|baska bir sey yok|hepsi bu|hadi bay|eyvallah|bu kadardi|hepsi bu kadar|simdilik bu kadar|bugunluk bu kadar|baska sorum yok|baska bir sorum yok|baska bir sey istemiyorum|bitti|bir dahaki sefere|hosca kalin",
        night: "iyi geceler|tatli ruyalar|uyuyorum|yatmaya gidiyorum|uyumaya gidiyorum|hayirli geceler",
        sorry: "ozur dilerim|pardon|kusura bakma|affedersin|uzgunum|benim hatam|hay aksi|ups",
        laugh: "haha|hahaha|hehe|hihi|ahahah|lol|xd|komik|cok komik",
        wish: "iyi seneler|mutlu seneler|(?:sana |size )?mutlu yillar dilerim|yeni yilin kutlu olsun|yeni yiliniz kutlu olsun|nice mutlu yillara|mutlu noeller|iyi noeller|mutlu yillar|yeni yilin kutlu olsun|iyi yillar|bayramin kutlu olsun|iyi bayramlar|bayramin mubarek olsun|mutlu bayramlar|kandilin kutlu olsun|hayirli kandiller|nice yillara",
        bday: "dogum gunum|dogum gunum var|benim dogum gunum|[0-9]+ yasina girdim|[0-9]+ yasina giriyorum",
        mean: "(?:evet )?(?:bunu|onu|tam bunu|tam olarak bunu) (?:kastettim|kastediyorum|demek istedim|soruyorum|sordum|istiyorum)|(?:evet )?(?:dogru|aynen(?: oyle)?|tam olarak|oyle|bu|o|iste bu|evet bu)",
        yes: "evet|evet lutfen|evet tesekkurler|tabii|tabii ki|tabi|tabi ki|elbette|olur|tamam|ok|okey|peki|goster|goster bana|evet goster|kesinlikle|neden olmasin|aynen|lutfen|hay hay|evet evet",
        no: "hayir|hayir tesekkurler|hayir sagol|simdi degil|sonra|belki sonra|gerek yok|gerekmez|bosver|bos ver|istemiyorum|yok|yok sagol|yok tesekkurler|hayir hayir|kalsin",
        ack: "tamam|ok|okey|peki|iyi|guzel|harika|super|anladim|anlasildi|ha|ha tamam|hmm|ilginc|vay|vay be|wow|oldu|tamamdir|cok guzel",
        why: "neden|niye|nicin|neden oyle|niye oyle|nereden biliyorsun|bunu nereden biliyorsun|kaynagin ne",
        sure: "gercekten mi|cidden mi|cidden|emin misin|dogru mu|gercek mi|sahi mi|sahiden mi",
        again: "(?:(?:bu|bunu|son|cevabi|yaniti|cevabini|yanitini|bana|lutfen) )*(?:tekrar(?:lar misin| eder misin| edebilir misin| soyler misin|layabilir misin| oku| et)|bir daha (?:soyler misin|soyle|oku))(?: lutfen)?|(?:(?:bu|son) )?(?:cevabi|yaniti) (?:tekrarla|tekrar et|tekrar soyle)|tekrar|tekrar et|tekrarla|tekrar soyle|bir daha soyle|bir daha|ne dedin|ne|efendim|anlamadim|duyamadim|duymadim|yuksek sesle|daha yuksek sesle"
      },
      m: {
        good: "iyiyim|iyi|cok iyi|cok iyiyim|harika|harikayim|super|superim|mukemmel|mukemmelim|fena degil|fena degilim|gayet iyi|gayet iyiyim|mutluyum|keyfim yerinde|bomba gibiyim|turp gibiyim|sukur iyiyim|cok sukur",
        bad: "kotu|kotuyum|cok kotu|cok kotuyum|iyi degilim|pek iyi degilim|pek iyi degil|idare eder|soyle boyle|eh iste|berbat|berbatim|hic iyi degilim|daha iyi olabilirdi|keyifsizim",
        tired: "yorgunum|yorgun|bitkinim|bitkin|uykum var|uykuluyum|yoruldum|helak oldum",
        stress: "stresliyim|stresli|stres altindayim|gerginim|gergin|endiseliyim|endiseli|telasliyim|cok isim var|isim cok|yogunum|yogun",
        sad: "uzgunum|mutsuzum|mutsuz|canim sikkin|moralim bozuk|keyfim yok|yalnizim|huzunluyum",
        sick: "hastayim|hasta|grip oldum|gribim|nezle oldum|atesim var|basim agriyor|bas agrim var|kendimi iyi hissetmiyorum|rahatsizim",
        bored: "sikildim|canim sikiliyor|sikici|sikiliyorum"
      },
      today: "Bugün ne var?", plan: "{y} köprü günleri ne zaman?",
      R: {
        qask: ["Tabii, sor bakalım!", "Elbette! Ne öğrenmek istersin?"],
        hi: ["{Hi}{n}! Sana nasıl yardımcı olabilirim?", "{Hi}{n}! Seni duymak güzel. Ne öğrenmek istersin?"],
        how: ["İyiyim, teşekkürler! Sen nasılsın?", "Çok iyiyim, sorduğun için teşekkürler! Ya sen?", "Harikayım, teşekkürler! Sen nasılsın?"],
        back: ["İyiyim, sorduğun için teşekkürler!", "Harikayım, teşekkürler!"], backGood: "Ben de iyiyim, teşekkürler!", back2: "Ben iyiyim, teşekkürler.",
        good: ["Buna çok sevindim!", "Ne güzel, sevindim!"], bad: ["Ah, bunu duyduğuma üzüldüm."], tired: ["O zaman kendine bir mola ver!"],
        stress: ["Üzüldüm. Önce derin bir nefes al."], sad: ["Çok üzüldüm. Umarım yakında kendini daha iyi hissedersin."],
        sick: ["Geçmiş olsun! İyice dinlen."], bored: ["Biraz plan yapmaya ne dersin? Bana örneğin şunu sor: “{plan}”"],
        today: "Bugün neler olduğunu söyleyeyim mi?", week: "Bu hafta neler olduğunu söyleyeyim mi?",
        who: ["Ben Livo, hatırlatma uygulamanım. Randevularını ve son tarihlerini aklımda tutarım; bunlar, hava durumu, resmî tatiller ve saat hakkındaki sorularını yanıtlarım."],
        myname: ["Senin adın {name}."], myname0: ["Henüz bilmiyorum. Sadece “Benim adım …” de ve adını söyle."],
        human: ["Hayır, insan değilim, ben bir uygulamayım. Telefonundaki küçük bir dil modeli sorularını anlamama yardım ediyor. Cevaplar benim soru kataloğumdan geliyor."],
        age: ["2026'dan beri varım, yani daha yolun başındayım."], maker: ["Beni heylivo ekibi yaptı."],
        home: ["Telefonunda yaşıyorum. Böylece her zaman yanındayım."], here: ["Evet, buradayım! Ne öğrenmek istersin?"],
        doing: ["Randevularına göz kulak oluyorum ve bir sonraki sorunu bekliyorum."], like: ["Ne kadar tatlısın! Sana yardım etmeyi çok seviyorum."],
        thanks2: ["Rica ederim!", "Her zaman!"], praise: ["Teşekkürler, çok sevindim!", "Ah, teşekkürler! Çok naziksin."],
        wrong: ["Özür dilerim! Bana başka kelimelerle tekrar sor."],
        rude: ["Yardımcı olamadıysam üzgünüm. Başka türlü sormayı dene – elimden geleni yapacağım!"],
        quiet: ["Tamam, susuyorum."], bye: ["Hoşça kal{n}! Görüşmek üzere.", "Kendine iyi bak{n}! Bir dahaki sefere."],
        night: ["İyi geceler{n}! Tatlı rüyalar."], sorry: ["Sorun değil!", "Hiç önemli değil!"], laugh: ["Güldüğüne sevindim!"],
        wish: ["Teşekkürler, sana da!"], bday: ["Doğum günün kutlu olsun{n}! Harika bir gün geçirmeni dilerim."],
        yes0: ["Harika! Ne öğrenmek istersin?"], no: ["Tamam. Bir şeye ihtiyacın olursa söyle."], no0: ["Tamam."],
        ack: ["Harika!", "Tamam!"], go: "Memnuniyetle! Hatırlatmayı buradan ekleyebilirsin.", sure: "Evet! ", again0: "Henüz bir şey söylemedim. Bana bir şey sor!"
      },
      W: {
        own: "Girdiğin kayıtlarda böyle yazıyor.", weather: "Norveç meteoroloji servisi MET Norway'in tahmini böyle diyor.",
        travel: "Bunu telefonunda hesaplıyorum. Döviz kurları Avrupa Merkez Bankası'ndan geliyor.",
        plan: "Ülkenin resmî tatillerine göre hesaplıyorum – “{year}” bölümündeki gibi.", fact: "Bunu takvimle hesaplıyorum.",
        wissen: "Wikipedia'da böyle yazıyor.", calc: "Bunu az önce telefonunda hesapladım.", notice: "Bunu tarihten ve süreden hesaplıyorum.",
        howto: "Yanlışlıkla bir şey olmasın diye: Yanlış duyulan bir kelime bir randevuyu silebilir. Bu yüzden kayıtları sen değiştiriyorsun.",
        no: "Ben bir hatırlatma uygulamasıyım. Randevularını, hava durumunu ve takvimi bilirim – ama telefon edemem, internette arama yapamam ya da müzik çalamam.",
        miss: "Sadece bazı soruları anlıyorum – örneğin randevuların, hava durumu, resmî tatiller ve saat hakkında.",
        talk: "Öylesine – sana yardım etmeyi seviyorum!", none: "Maalesef bunu daha ayrıntılı açıklayamam."
      }
    }
  };

  // Reihenfolge, in der die festen Muster geprüft werden (Stimmungen und kurze Antworten kommen gesondert)
  var KEYS = ["qask", "who", "myname", "human", "age", "maker", "home", "here", "doing", "like", "thanks2", "praise", "wrong", "rude", "quiet",
    "night", "bye", "sorry", "laugh", "wish", "nameday", "bday"];
  var MOODS = ["sick", "sad", "stress", "tired", "bored", "bad", "good"];
  var OFFER = { good: "today", tired: "today", bad: "week", stress: "week" };
  var made = {}, turn = {}, pend = null;

  function norm(s) {
    s = String(s).replace(/ı/g, "i").replace(/ς/g, "σ").replace(/ß/g, "ss");
    return LANG === "de" ? s.replace(/ae/g, "a").replace(/oe/g, "o").replace(/(^|[^aeq])ue/g, "$1u") : s; // getippt: "muede", "schoen", aber nicht "neues Jahr"
  }
  function rx(p) { return new RegExp("^(?:" + p + ")$"); }
  function use() {
    var l = L[LANG];
    if (!l) return null;
    if (made[LANG]) return made[LANG];
    var m = { soft: new RegExp("(^|\\s)(?:" + l.soft + ")(?=\\s|$)", "g") };
    Object.keys(l.p).forEach(function (k) { m[k] = rx(l.p[k]); });
    MOODS.forEach(function (k) { m[k] = rx("(?:(?:" + l.fr + ") )?(?:" + l.m[k] + ")"); });
    m.hiPre = new RegExp("^(?:" + l.p.hi + ")\\s+");
    m.backEnd = new RegExp("(?:^|\\s)(?:" + l.p.back + ")$");
    m.thx = new RegExp("^(?:(?:" + l.thx + ")\\s+)+|(?:\\s+(?:" + l.thx + "))+$", "g");
    return (made[LANG] = m);
  }
  function soft(m, q) { return q.replace(m.soft, " ").replace(/\s+/g, " ").trim(); }
  function pick(list, key) {
    if (typeof list === "string") return list;
    var i = turn[key] = (turn[key] || 0) + 1;
    return list[(i - 1) % list.length];
  }
  function hiNow(l) { var h = new Date().getHours(); return l.hiT[h < 5 ? 3 : h < 12 ? 0 : h < 18 ? 1 : h < 22 ? 2 : 3]; }
  function planYear() { var d = new Date(); return d.getFullYear() + (d.getMonth() >= 9 ? 1 : 0); } // ab Oktober plant man das nächste Jahr
  function fill(l, s) {
    var n = window.livoName && livoName.call ? livoName.call() : "", name = window.livoName && livoName.get ? livoName.get() : "";
    return s.replace(/\{Hi\}/g, hiNow(l)).replace(/\{n\}/g, n ? l.ns + n : "").replace(/\{name\}/g, name)
      .replace(/\{plan\}/g, l.plan.replace("{y}", planYear())).replace(/\{year\}/g, typeof t === "function" ? t("year.title") : "");
  }
  function say(l, key) { return fill(l, pick(l.R[key], key)); }
  var lastGuess = null;
  // Ein Angebot von Livo gilt nur, solange es die letzte Antwort ist (höchstens 10 Minuten)
  function pending() {
    var last = window.livoLast;
    if (last && (last.kind === "notice" || last.kind === "katalog" || last.kind === "act") && last.offer && Date.now() - last.at < 600000) return { k: "offer" };
    // "Meinst du: …?" (katalog.js): "Ja" stellt die vorgeschlagene Frage
    if (last && lastGuess && last.t === lastGuess.t && Date.now() - last.at < 600000) return { k: "guess" };
    if (!pend || !last || last.t !== pend.t || Date.now() - pend.at > 600000) return null;
    return pend;
  }
  function offer(l, key, text) { // Antwort mit Angebot: merken, worauf ein "Ja" sich bezieht
    pend = { k: key, t: text, at: Date.now() };
    return { t: text };
  }
  // Woher kommt die letzte Antwort? (kind aus greeting.js)
  function why(l, sure) {
    var last = window.livoLast, k = last ? last.kind : "";
    if ((k === "katalog" || k === "about") && window.livoKatalog && livoKatalog.why()) return { t: livoKatalog.why(), keep: 1, why: 1 }; // Fragenkatalog: Quelle nennen
    var key = !last ? "none" : /^help:(change|del|done|add)$/.test(k) ? "howto" : k === "help:no" ? "no" : k === "help:miss" ? "miss" :
      k === "help:none" ? "own" : /^help:(rem|lang)$/.test(k) ? "none" : /^help:/.test(k) ? "talk" : k === "day" || l.W[k] ? k : "own";
    if (sure && (key === "talk" || key === "none")) return { t: l.R.sure.trim(), keep: 1 }; // "Mir geht's gut!" - "Echt?" - "Ja!"
    var why = key === "day" ? l.W.own + " " + l.W.weather : l.W[key]; // "Wie wird mein Tag?": Einträge und Wetter
    return { t: (sure ? l.R.sure : "") + fill(l, why), keep: 1, why: 1 };
  }
  function moodReply(l, mood, back) {
    var parts = [say(l, mood)];
    if (back) parts.push(mood === "good" ? l.R.backGood : l.R.back2);
    var o = OFFER[mood];
    if (o) { parts.push(l.R[o]); return offer(l, o, parts.join(" ")); }
    return { t: parts.join(" ") };
  }
  function moodOf(m, q) {
    for (var i = 0; i < MOODS.length; i++) if (m[MOODS[i]].test(q)) return MOODS[i];
    return "";
  }

  // Besteht der ganze Satz nur aus Dank, Zustimmung, "Nein" und Abschied? Dann { thx, bye }, bei nur einem Teil null (macht livoTalk selbst)
  var AND = /^(?:und|dann|also|and|then|so|και|λοιπον|y|entonces|et|alors|e|allora|en|dan|i|wiec|entao|ve|o zaman)(?= |$)/;
  function closing(l, m, q) {
    var parts = l.end || (l.end = [["bye", l.p.bye + "|" + l.p.night + "|" + l.till], ["thx", l.p.thanks2 + "|" + l.thx], ["", l.p.ack + "|" + l.p.no + "|" + l.p.yes]].map(function (x) { return [x[0], new RegExp("^(?:" + x[1] + ")(?= |$)")]; }));
    // längster Teil zuerst, mit Rückweg: "nein danke" ist ein Teil, "nein" auch
    function go(rest, seen, n) {
      rest = rest.trim();
      if (!rest) return n > 1 ? seen : null;
      if (n > 7) return null;
      var c = rest.match(AND), r = null;
      for (var i = 0; i < parts.length && !r; i++) {
        var w = rest.split(" ");
        for (var k = Math.min(w.length, 8); k > 0 && !r; k--) {
          var head = w.slice(0, k).join(" "), hit = head.match(parts[i][1]);
          if (hit && full(l, i, parts[i][1]).test(head)) r = go(w.slice(k).join(" "), { bye: seen.bye || parts[i][0] === "bye", thx: seen.thx || parts[i][0] === "thx" }, n + 1);
        }
      }
      return r || (c && n ? go(rest.slice(c[0].length), seen, n) : null);
    }
    return go(q.replace(/,/g, " ").replace(/\s+/g, " "), { bye: false, thx: false }, 0);
  }
  function full(l, i, re) { l.endFull = l.endFull || {}; return l.endFull[i] || (l.endFull[i] = new RegExp(re.source.replace("(?= |$)", "$"))); }

  window.livoTalk = function (text, s) {
    var m = use(), l = L[LANG];
    if (!m) return null;
    var raw = norm(s || ""), q = soft(m, raw), asked = /[?¿;]\s*$/.test(String(text).trim());
    lastGuess = window.livoGuessed || null;
    if (!raw) return null;
    if (!q) q = raw; // nur Füllwörter ("echt?", "wirklich?")
    if (/,/.test(raw)) raw = raw.replace(/,/g, " ").replace(/\s+/g, " ").trim();
    var p = pending(), hit = function (k) { return m[k].test(raw) || m[k].test(q); };
    // 1. Antwort auf Livos Angebot: "Ja" / "Nein"
    if (p && p.k !== "mood") {
      if (hit("yes") || hit("mean")) { // auch "Ja, das meine ich"
        pend = null;
        if (p.k === "guess") return { ask: lastGuess.q };
        if (p.k === "offer") return { t: l.R.go, go: "open" };
        var H = typeof livoHelpTexts === "function" ? livoHelpTexts()[LANG] : null;
        return { ask: p.k === "today" ? l.today : (H && H.ex[0]) || l.today };
      }
      if (hit("no")) { pend = null; return { t: say(l, "no") }; }
    }
    // 2. Antwort auf "Wie geht's? … Und dir?" - auch "Danke, gut. Und dir?"
    var q2 = q.replace(m.thx, "").trim(), back = false;
    if (m.backEnd.test(q2) && !m.back.test(q2)) { back = true; q2 = q2.replace(m.backEnd, "").trim().replace(m.thx, "").trim(); } // "Gut, danke. Und dir?"
    var mood = q2 ? moodOf(m, q2) : "";
    if (p && p.k === "mood" && (mood || (m.ack.test(q2) && (mood = "good")))) { pend = null; return moodReply(l, mood, back); }
    // 3. "Nochmal", "Wie bitte?" - "Echt?", "Warum?"
    if (hit("again")) {
      var last = window.livoLast;
      return last && last.t ? { t: last.t, keep: 1 } : { t: l.R.again0, keep: 1 };
    }
    if (m.sure.test(raw) || m.sure.test(q)) return why(l, true);
    if (hit("why")) return why(l, false);
    // 4. Gruß, auch "Hallo, wie geht's?"
    if (hit("hi")) return { t: say(l, "hi") };
    var rest = q.replace(m.hiPre, "");
    if (m.how.test(rest)) {
      var pre = rest === q ? "" : fill(l, (LANG === "es" ? "¡" : "") + "{Hi}{n}" + (LANG === "fr" ? " ! " : "! ")); // "Hallo, wie geht's?"
      return offer(l, "mood", pre + pick(l.R.how, "how"));
    }
    if (m.back.test(q)) return { t: say(l, "back") };
    if (mood && back) return moodReply(l, mood, true);
    // Schluss aus mehreren Teilen: "Danke, das war's", "Okay super, danke, tschüss" (Nutzer, 29.12.2026) - auch als Antwort auf ein Angebot
    var end = closing(l, m, q) || closing(l, m, raw);
    if (end && end.bye) { pend = null; window.livoBye = 1; return { t: (end.thx ? say(l, "thanks2") + " " : "") + say(l, "bye") }; }
    // 5. Feste Themen: "Wer bist du?", "Gute Nacht", "Frohe Weihnachten" …
    for (var i = 0; i < KEYS.length; i++) {
      var k = KEYS[i];
      if (!m[k] || !hit(k)) continue;
      if (k === "wrong") window.livoWrong = 1; // greeting.js meldet die letzte Antwort (lernen.js)
      if (k === "sorry" && asked) return { t: (window.livoLast && livoLast.t) || l.R.again0, keep: 1 }; // "Sorry?" = Wie bitte?
      if (k === "myname") return { t: say(l, window.livoName && livoName.get && livoName.get() ? "myname" : "myname0") };
      if (k === "quiet") { if (typeof livoStop === "function") livoStop(); return { t: say(l, k), mute: 1 }; } // nur anzeigen, nicht sprechen
      if (k === "bye" || k === "night") window.livoBye = 1; // danach nicht von selbst weiter zuhören (app.js livoAgain)
      return { t: say(l, k) };
    }
    // 6. Stimmung ohne Frage davor: "Ich bin müde", "Mir geht's schlecht" (ein bloßes "Gut" ist nur ein "Okay")
    // Krank und der Katalog kennt genau diesen Satz ("Ich habe Kopfschmerzen"): gute Besserung wünschen und gleich den Tipp dazu
    if ((mood === "sick" || mood === "sad" || mood === "bored") && !back) { // traurig: "Das tut mir leid." + Tipp, Langeweile: gleich der Tipp
      var tip = null;
      try { tip = window.livoKatalog && livoKatalog.stich ? livoKatalog.stich(text) : null; tip = tip && tip.give(); } catch (e) { tip = null; }
      if (tip) return { t: (mood === "bored" ? "" : say(l, mood).replace(/([!.])\s[\s\S]*$/, "$1") + " ") + tip };
    }
    if (mood && !(mood === "good" && m.ack.test(q2))) return moodReply(l, mood, back);
    // 7. Kurze Antworten ohne Angebot davor
    if (hit("yes") && !m.ack.test(q)) return { t: say(l, "yes0") };
    if (hit("no")) return { t: say(l, "no0") };
    if (hit("ack") || hit("yes") || hit("mean")) return { t: say(l, "ack") };
    if (end && end.thx) return { t: say(l, "thanks2") }; // "Okay super, vielen Dank"
    return null;
  };
  // Ist der Satz Small Talk? (name.js: "Guten Morgen" oder "Gut" ist kein Vorname, "benim adım ne" keine Vorstellung) - ohne Nebenwirkung
  window.livoTalkIs = function (s) {
    var m = use();
    if (!m) return false;
    var raw = norm(s || ""), q = soft(m, raw) || raw;
    return Object.keys(L[LANG].p).concat(MOODS).some(function (k) { return m[k].test(raw) || m[k].test(q); });
  };
  window.livoTalkTexts = function () { return L; }; // für Tests
})();
