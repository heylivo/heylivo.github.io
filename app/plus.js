// heylivo: Themen rund um Preis, Test, Abo, Kündigung und Rückgabe in "Frag Livo" (seit 30.12.2026) - in allen 10 Sprachen.
//   "Habe ich ein laufendes Abo was sich automatisch erneuert", "Kostet mich das nach dem Test etwas?"
// Nicht der Satz zählt, sondern welche Themen darin vorkommen. Bleibt ein fremdes Wort übrig ("Netflix", "Handyvertrag"), schweigt
// das Modul; mit "heylivo" oder "Livo Plus" darf ein Wort übrig bleiben. Antworten stehen im Katalog (Nummer des Eintrags).
// Schreibweise: kleine Buchstaben ohne Akzente (ς -> σ), * = beliebige Endung, _ = Leerzeichen.
// In index.html NACH absicht.js laden. Aufruf in greeting.js nach livoAbsicht.
(function () {
  // A Abo, R automatisch/verlängern, P Preis, F kostenlos, T testen, N danach/Ende, C kündigen, B Geld zurück, Z bezahlen/Karte, D wie lange, f Füllwörter, m eigenes
  var W = {
    de: { A: "abo abos jahresabo* abonnement* jahresabonnement* mitgliedschaft* abofalle abogebuhr*", R: "automatisch* verlanger* erneuer* weiterlauf* abbuch* abgebucht bucht_ab buchst* von_selbst von_allein*", P: "koste* preis* teuer* gebuhr* wieviel wie_viel zahl* bezahl* geld euro", F: "kostenlos* gratis umsonst kostenfrei*", T: "test* probier* ausprobier* probe* probezeit* testphase*", N: "nach danach nachher ende endet enden vorbei abgelaufen ablauf* spater hinterher", C: "kundig* gekundigt beend* aussteig* abbestell* storn* rauskomm*", B: "geld_zuruck zuruckgeb* ruckgabe* widerruf* widerrufen erstatt* ruckerstatt* zuruckbekomm*", Z: "kreditkarte* karte paypal", f: "automatisch ich habe hab ein eine einen einem einer laufendes laufende laufenden aktives aktive aktiven was das der die den dem sich es ist und oder dann also hier bei mir mich denn eigentlich uberhaupt irgendwann wieder jedes jahr jahrlich im pro monat monatlich monate tag tage 30 kann muss darf soll will mochte wird werde werden wurde passiert wenn ob wie man diese dieser dieses app nutzen nutzung benutzen zum zur zu fur von mit ohne erst zuerst vorher gibt gebe schliesse schliesst ab an auf etwas nichts bitte mal noch auch nur kein keine wirklich ganz wann nicht mehr brauche geht gehe bekomme lauft laufen weiter selbst abgeschlossen abschliessen binde bindet gleich jetzt so sein seine ihr euch euer dir du deine bin sind war hat haben bist" },
    en: { A: "subscription* subscribe* membership*", R: "automatic* renew* auto-renew* recurring charged_again keep_charging", P: "cost* price* expensive fee fees how_much pay* money charge* euros", F: "free", T: "test* try trying trial*", N: "after afterwards then end ends over expire* later", C: "cancel* terminate* end_my stop_my", B: "money_back refund* return* withdraw*", Z: "credit_card* card cards paypal", f: "i do have a an the is it this that and or to of for in at on with without be me my you your here app use using will would can could should must need get does if when what how once year yearly annual annually per month monthly months day days 30 first before running active ongoing current currently any anything something nothing really again by itself just there sign up into so are am does did happens after which one long own" },
    el: { A: "συνδρομ*", R: "αυτοματ* ανανεων* ανανεωσ* μονη_τησ μονο_του ξαναχρεων*", P: "κοστιζ* κοστοσ τιμη ακριβ* ποσο ποσα πληρων* πληρωσ* λεφτα χρεων* χρεωσ* ευρω", F: "δωρεαν τσαμπα", T: "δοκιμ*", N: "μετα υστερα τελοσ τελειω* ληγ* ληξ*", C: "ακυρω* ακυρων* διακοπ* διακοψ* σταματησ*", B: "λεφτα_μου_πισω χρηματα_μου_πισω τα_λεφτα_πισω επιστροφ* επιστρεψ* υπαναχωρ*", Z: "καρτα πιστωτικ* paypal", f: "τη στη δοκιμαστικη δοκιμαστικησ περιοδο εχω ενα μια μιασ ενεργη τρεχουσα που η ο το τα τι την τησ του τον των και αν ειναι θα να με μου σε σασ εδω εσασ για απο στο στη στην στον εφαρμογη χρησιμοποιω χρησιμοποιησω μπορω πρεπει υπαρχει χρονο χρονια ετησια ετοσ μηνα μηνιαια μηνεσ μερεσ 30 καθε πρωτα χωρισ δεν οχι γινεται τιποτα κατι οταν ποτε πωσ αυτο αυτη χρειαζομαι παιρνω μονο ξανα" },
    es: { A: "suscripcion* abono* membresia*", R: "automatic* renuev* renov* sol[ao] se_cobra cobran_otra", P: "cuesta* cuestan costar* precio* car[ao] cuanto* pag* dinero cobr* euros", F: "gratis gratuit*", T: "prueb* probar* probarl* test", N: "despues luego final fin termin* acab* venc*", C: "cancel* dar_de_baja darme_de_baja baja", B: "devolv* devuelv* reembols* devolucion* desist*", Z: "tarjeta* credito paypal", f: "tengo una un uno activa activo actual vigente que se la el lo los las es y o entonces aqui de del en por al a me mi con sin para si puedo debo hay ano anual anualmente mes mensual meses dias 30 app aplicacion usar uso esta este esto algo nada cuando como primero hace pasa otra vez cada ser sera va necesito solo no alguna" },
    fr: { A: "abonnement* abonne*", R: "automatique* renouvel* reconduit* reconduction tout_seul", P: "cout* prix cher combien pay* argent debit* preleve* euros tarif*", F: "gratuit*", T: "essai* essay* test*", N: "apres ensuite fin termine* expire*", C: "resili* annul* arreter", B: "rembours* retract* rendre recuperer", Z: "carte* bancaire* paypal", f: "ai-je j'ai ai je un une en cours actif active qui se le la les l c'est est est-ce que qu ce et ou alors ici chez de d du des au a pour par avec sans si puis-je puis peux dois faut il y a-t-il t-il an ans annuel annuelle mois mensuel jours 30 appli application utiliser utilisation cette quelque chose rien quand comment d'abord me mon ma vous votre passe passe-t-il que tous chaque ne pas besoin seul moi ca cela" },
    it: { A: "abbonament* abbonat*", R: "automatic* rinnov* da_solo da_sola addebitat*", P: "costa* costo prezzo car[ao] quanto pag* soldi addebit* euro", F: "gratis gratuit* gratuitamente", T: "prov* test*", N: "dopo poi fine finisc* scad* termin*", C: "disdi* disdic* disdett* annull* cancellare", B: "rimbors* restitui* recess* recedere soldi_indietro", Z: "carta credito paypal", f: "cosa che ho un una uno attivo in corso che si il la lo i le e o allora qui con di del della da al alla per senza se posso devo c'e e' anno annuale all mese mensile mesi giorni 30 app applicazione usare uso questa questo qualcosa niente quando come prima mi mio mia succede ogni non serve bisogna solo ce essere sara" },
    nl: { A: "abonnement* jaarabonnement* lidmaatschap*", R: "automatisch* verleng* vanzelf afgeschreven", P: "kost* prijs* duur hoeveel betaal* betalen geld euro", F: "gratis kosteloos", T: "test* prober* probeer* uitprober* proef*", N: "na daarna erna einde eindigt afloop* afgelopen voorbij", C: "opzeg* zeg_op annuleer* annuleren stopzetten beeindig*", B: "geld_terug terugbetal* teruggev* herroep* retour*", Z: "creditcard* kaart paypal", f: "heb ik een lopend lopende actief actieve dat die wat zich het de is en of dan dus hier bij van voor met zonder in per op aan te om als kan moet mag wil wordt word zit er jaar jaarlijks maand maandelijks maanden dagen 30 app gebruiken gebruik deze dit iets niets wanneer hoe eerst me mij mijn gebeurt elk ieder niet nodig zijn je jullie nog alleen loopt af" },
    pl: { A: "subskrypcj* abonament*", R: "automatyczn* odnaw* odnowi* przedluz* sam sama samo", P: "koszt* cena ceny drog* ile plac* zaplac* pieniad* oplat* euro pobier*", F: "za_darmo darmow* bezplatn* gratis", T: "test* wyprob* prob*", N: "po potem pozniej koniec koncu konczy skonczy zakonczeniu", C: "anulow* wypowied* zrezygn* rezygn* zakonczyc", B: "zwrot* zwroc* odstap*", Z: "karta karte karty kredytow* paypal", f: "okres okresu okresie probny probnego probnym mam jakas jakis aktywna aktywny czynna ktora ktory sie czy to jest i albo lub wtedy tutaj tu w we z ze na do dla od za u bez jesli moge musze trzeba rok roku rocznie roczny roczna miesiac miesiecznie dni 30 aplikacja aplikacji aplikacje korzystac korzystanie uzywac ta ten te cos nic kiedy jak najpierw mi mnie moja moj co dzieje stanie kazdy nie potrzebuje bedzie" },
    pt: { A: "assinatura* subscric* mensalidade*", R: "automatic* renov* sozinh*", P: "custa* custo* preco* car[ao] quanto pag* dinheiro cobr* euros", F: "gratis gratuit* gratuitamente", T: "test* experiment* prova", N: "depois fim final termin* acab* expir*", C: "cancel* rescind* anular", B: "devolv* reembols* devolucao dinheiro_de_volta", Z: "cartao cartoes credito paypal", f: "tenho uma um ativa ativo atual que se a o as os e ou entao aqui de do da no na em por com sem para pelo ao me meu minha posso devo preciso ha ano anual anualmente mes mensal meses dias 30 app aplicacao usar uso esta este isto isso algo nada quando como primeiro acontece cada nao so alguma ser vai sera mim" },
    tr: { A: "abone* uyelik*", R: "otomatik yenilen* yenile* kendiliginden uzar uzuyor", P: "ucret* fiyat* kac_para ne_kadar pahali ode* para euro", F: "ucretsiz* bedava", T: "dene* test*", N: "sonra sonunda biter bitince bittiginde sonrasi", C: "iptal*", B: "iade* geri_al* cayma", Z: "kredi kart* karti paypal", f: "bir var mi yok mu devam eden aktif olan bu o ve veya burada icin ile de da ben bana benim beni yil yillik yilda ay aylik gun 30 uygulama uygulamayi uygulamanin kullanmak kullanim ne nasil once olmadan olur oluyor eder etmek edebilir ederim miyim musun miyiz gerekiyor gerek lazim mudur midir her bir_sey sey kendi hic" }
  };
  // Reihenfolge zählt: Besonderes vor Allgemeinem. H = heylivo oder Livo Plus genannt, J = davor ging es schon um heylivo
  var RULES = [
    [15, "B", "A|H|J"], [4050, "T", "N", "P"], [10, "T", "N"], [13, "C", "A|H|J"], [17, "T", "Z"], [5123, "A", "R", "mine"], [12, "A|H|J", "R"], [8, "A", "P"],
    [5122, "T", "F|A|H|J"], [7, "F", "H|J|P", "app"], [14, "Z", "H|A|J"], [7, "P", "H|J", "yesno"], [8, "P", "H|J"], [5123, "A", "mine"], [12, "A", "any"]
  ];
  var MINE = { de: /(^| )(habe? ich|ich habe?)( |$)/, en: /(^| )(do i have|i have|am i)( |$)/, el: /(^| )εχω( |$)/, es: /(^| )tengo( |$)/, fr: /(^| )(ai-je|j'ai|ai je)( |$)/, it: /(^| )ho( |$)/, nl: /(^| )(heb ik|ik heb)( |$)/, pl: /(^| )mam( |$)/, pt: /(^| )tenho( |$)/, tr: /aboneligim/ };
  var ASK = /(^| )(was|wie|wieviel|what|how|ποσο|ποσα|τι|cuanto|que|combien|quel|quanto|che|wat|hoeveel|hoe|ile|jaka|qual|kac|ne)( |$)/; // "Kostet mich das etwas?" fragt nach ja oder nein
  var APP = "(?:hey ?livo|livo plus|livo|plus)(?:'\\S+|n\\S*)?", made = {}, last = 0;
  function rx(list) { return new RegExp("(^|\\s)(?:" + list.split(/\s+/).map(function (w) { return w.replace(/[.+?()|{}\\^$]/g, "\\$&").replace(/\*/g, "\\S*").replace(/_/g, " "); }).sort(function (a, b) { return b.length - a.length; }).join("|") + ")(?=\\s|$)", "g"); }
  function build(l) {
    if (made[l]) return made[l];
    var d = W[l], r = { fill: {} };
    Object.keys(d).forEach(function (k) { if (k !== "f") r[k] = rx(d[k]); });
    r.H = new RegExp("(^|\\s)" + APP + "(?=\\s|$)", "g");
    d.f.split(" ").forEach(function (w) { r.fill[w] = 1; });
    return (made[l] = r);
  }
  function cut(q, r) { return q.replace(r, " ").replace(r, " "); }

  // s = simple(text), own = Titel der eigenen Fristen (klein). Ergebnis: Nummer im Katalog oder 0
  window.livoPlus = function (s, own) {
    if (!W[LANG]) return 0;
    var r = build(LANG), q = String(s).replace(/[’`´]/g, "'").replace(/[^\p{L}\d'\s-]+/gu, " ").replace(/\s+/g, " ").trim();
    if (!q || q.length > 140) return 0;
    if (LANG === "fr" || LANG === "it") q = q.replace(/(^|\s)(?:l|d|dell|all|nell|sull|un)'(?=\S)/g, "$1");
    var has = { J: Date.now() - last < 120000 };
    "ARPFTNCBZH".split("").forEach(function (k) { r[k].lastIndex = 0; has[k] = r[k].test(q); });
    if (!has.A && !has.H && !has.T && !has.J) return 0;
    // Eine eigene Frist "Abo Fitness": dann ist die gemeint, außer heylivo wird genannt
    if (has.A && !has.H && own && (r.A.lastIndex = 0, r.A.test(own))) return 0;
    var rest = q; "BZTACRPFNH".split("").forEach(function (k) { rest = cut(rest, r[k]); });
    if (LANG === "fr" || LANG === "it") rest = rest.replace(/(^|\s)(?:[ldmsjnc]|qu|un|all|dell|nell|sull)'/g, "$1");
    var left = rest.split(/\s+/).filter(function (w) { return w && !r.fill[w] && !/^\d+$/.test(w); });
    if (left.length > (has.H && q.split(" ").length > 4 ? 1 : 0)) return 0;
    var mine = MINE[LANG].test(q), short = q.split(" ").length < 2;
    if (short) return 0;
    for (var i = 0; i < RULES.length; i++) {
      var u = RULES[i];
      if (u.slice(1).every(function (n) { return n === "any" ? true : n === "mine" ? mine : n === "app" ? true : n === "yesno" ? !ASK.test(q) : n.split("|").some(function (k) { return has[k]; }); })) { last = Date.now(); return u[0]; }
    }
    return 0;
  };
  window.livoPlusSoon = function () { last = Date.now(); }; // eine Antwort zu heylivo ist gerade gefallen: "Und was kostet das?" gehört dazu
})();
