// "Der mitdenkt" (app/mitdenkt.js): Gespräche ohne Browser, mit den Demo-Einträgen + Zahnarzt morgen 14 Uhr + Friseur in 6 Tagen 11 Uhr.
// node automation/fragen/mitdenkt.test.mjs - jede Zeile: [Satz, was in der Antwort stehen muss ("" = Livo antwortet wie bisher)], Listen = ein Gespräch
import fs from "fs"; import vm from "vm";
const R = new URL("../..", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1").replace(/\/$/, ""), lang = "de";
const store={};
function el(){const o={style:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},dataset:{},children:[],elements:{},textContent:"",isConnected:true,appendChild(x){return x},setAttribute(){},getAttribute(){return null},removeAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return []},hidden:true,focus(){},remove(){}};o.parentNode={className:"",removeChild(){},appendChild(){}};return o}
const heard=el();
const doc={...el(),body:el(),documentElement:el(),head:el(),createElement:el,getElementById:id=>id==="heard"?heard:el(),addEventListener(){},readyState:"complete",hidden:false,cookie:"",title:""};
const W={console,setTimeout:(f,t)=>setTimeout(f,Math.min(t||0,1)),clearTimeout,setInterval(){},clearInterval(){},document:doc,navigator:{language:lang,languages:[lang],userAgent:"node",webdriver:true},location:{search:"?demo=1&lang="+lang,href:"http://x/app/?demo=1",origin:"http://x",hostname:"x",pathname:"/app/",hash:""},localStorage:{getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v)},removeItem(k){delete store[k]}},history:{replaceState(){}},Intl,URL,URLSearchParams,fetch:()=>Promise.reject(new Error("x")),addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){}}),requestAnimationFrame(){},scrollTo(){},alert(){},confirm:()=>true,sessionStorage:{getItem:()=>null,setItem(){},removeItem(){}},caches:{open:()=>Promise.reject(0),delete(){return Promise.resolve()}},Request:class{},Response:class{},Blob,crypto,TextEncoder};
W.window=W;W.self=W;W.globalThis=W;vm.createContext(W);
const html=fs.readFileSync(R+"/app/index.html","utf8");
for(const m of html.matchAll(/<script src="([^"?]+)[^"]*"/g)){const p=m[1];if(/^http|figur|push|account|ref\.js|ml\.js/.test(p))continue;let c;try{c=fs.readFileSync(R+"/app/"+p,"utf8")}catch{continue}
 try{vm.runInContext(c,W,{filename:p})}catch(e){if(process.env.V)console.log("!",p,e.message)}}
vm.runInContext(`LANG="${lang}";pushState="on";userEmail="";try{LOCALE=LOCALES["${lang}"]||LANG}catch(e){};askMode=true;DEMO=true;toast=function(x){console.log("TOAST",x)};render=function(){};livoSay=function(){};`,W);

const SPEICHERN = "Soll ich das speichern?", DA = "gespeichert";
const G = [
  [["Ich muss nächste Woche zum Arzt.", "Soll ich daraus einen Termin machen?"], ["ja", "An welchem Tag"], ["Dienstag um 9", "um 9 Uhr. " + SPEICHERN], ["nein, um 11", "um 11 Uhr. " + SPEICHERN], ["ja", DA], ["rückgängig", "Rückgängig gemacht"]],
  [["Ich muss meinen Reisepass erneuern", "Soll ich dich daran erinnern?"], ["ja", "Wann soll ich dich erinnern?"], ["in 3 Tagen", "Reisepass erneuern am"], ["ja", DA]],
  [["Ich darf die Rechnung nicht vergessen", "erinnern?"], ["Nein, danke", "Alles klar."]],
  [["Erinnere mich morgen an den Müll", "Müll morgen. " + SPEICHERN], ["ja", DA]],
  [["Neuer Termin", "Was steht an"], ["Zahnarzt", "An welchem Tag"], ["in 4 Tagen", "Um wie viel Uhr?"], ["9 Uhr 30", "um 9:30. " + SPEICHERN], ["Abbrechen", "ich speichere nichts"]],
  [["Ich habe morgen eine Prüfung", "Prüfung morgen?"], ["ohne Uhrzeit", SPEICHERN], ["ja", DA]],
  [["Ich kann morgen nicht zum Zahnarzt.", "Zahnarzt um 14 Uhr. Soll ich das verschieben?"], ["Verschieben", "Auf welchen Tag"], ["in 5 Tagen um 10 Uhr", "um 10 Uhr. Soll ich das so ändern?"], ["Ja, speichern", "Erledigt: Zahnarzt"], ["Rückgängig", "Rückgängig gemacht"]],
  [["Ich schaffe es morgen nicht", "Soll ich das verschieben?"], ["Termin behalten", "es bleibt"]],
  [["Verschiebe den Friseur auf 13 Uhr", "um 13 Uhr. Soll ich das so ändern?"], ["ja", "Erledigt"]],
  [["Der Termin wurde abgesagt", "Welchen Termin meinst du?"], ["der Friseur", "löschen?"], ["ja", "Gelöscht: Friseur"], ["rückgängig", "Rückgängig gemacht"]],
  [["löschen", "Welchen Termin meinst du?"], ["Friseur", "löschen?"], ["nein", "es bleibt"]],
  [["Ja, verschieben", "Welchen Termin meinst du?"], ["abbrechen", "es bleibt"]],
  [["=Friseur"], ["Koennen wir diesen Aendern", "Auf welchen Tag"], ["in 8 Tagen um 12", "um 12 Uhr. Soll ich das so ändern?"], ["ja", "Erledigt: Friseur"]],
  [["=Friseur"], ["Können wir diesen Termin ändern?", "Friseur steht"], ["eine Stunde später", "um 12 Uhr. Soll ich"], ["Abbrechen", "es bleibt"]],
  [["=Friseur"], ["Kann ich ihn verschieben?", "Friseur steht"], ["löschen", "löschen?"]],
  [["=Friseur"], ["Kann ich diesen Termin absagen?", "Friseur"], ["ja", "Gelöscht: Friseur"]],
  [["=Friseur"], ["Verschiebe ihn um eine Stunde", "um 12 Uhr. Soll ich"]],
  [["=Friseur"], ["Ändere den Termin auf 15 Uhr", "um 15 Uhr. Soll ich"]],
  [["=Friseur"], ["Können wir den Termin um zwei Stunden nach vorne verschieben?", "um 9 Uhr. Soll ich"]],
  [["=Friseur"], ["Ich moechte den termin verschieben", "Friseur steht"]],
  [["=Friseur"], ["löschen", "Friseur"], ["nein", "es bleibt"]],
  [["=Friseur"], ["Ich möchte einen Termin verschieben", "Welchen Termin meinst du?"]],
  // Tage, die es nicht gibt (30. Februar und 31. April in jedem Jahr)
  [["=Friseur"], ["Kann ich den Termin verschieben", "Friseur steht"], ["auf den 30. Februar um 11:00 Uhr", "Den 30. Februar gibt es nicht"], ["1. März", "1. März um 11 Uhr. Soll ich"]],
  [["=Friseur"], ["Ändern", "Friseur steht"], ["29.02.2027 um 9", "Den 29. Februar gibt es 2027 nicht"], ["28. Februar", "28. Februar um 9 Uhr. Soll ich"]],
  [["=Friseur"], ["Ändern", "Friseur steht"], ["29. Februar 2028", "29. Februar 2028 um 11 Uhr"]],
  [["Verschiebe den Friseur auf den 31. April", "Den 31. April gibt es nicht"], ["Abbrechen", "es bleibt"]],
  [["Ich muss am 31. Juni um 10 zum Arzt", "Den 31. Juni gibt es nicht"], ["am 30. Juni", "30. Juni um 10 Uhr. " + SPEICHERN]],
  [["Erinnere mich am 31.4. an den Müll", "Den 31. April gibt es nicht"], ["1. Mai", "Müll am"]],
  [["Neuer Termin", "Was steht an"], ["Zahnarzt am 31. Januar um 10 Uhr", "31. Januar um 10 Uhr. " + SPEICHERN]],
  // Neu anlegen, ohne das Fenster zu verlassen
  [["Kann ich hier einen neuen Termin anlegen", "Was steht an"], ["Zahnarzt am 31. Januar um 10 Uhr", SPEICHERN]],
  [["Wie lege ich einen Termin an?", "Was steht an"]], [["Kannst du mir einen Termin eintragen?", "Was steht an"]], [["Wie kann ich eine neue Erinnerung erstellen?", "Was steht an"]],
  [["Physio in 9 Tagen um 10 Uhr", "Physio am"], ["ja", DA]],
  [["Trag bitte Physio in 9 Tagen um 10 Uhr ein", "Physio am"]],
  [["Neuer Termin: Physio in 9 Tagen um 10 Uhr", "Physio am"]],
  [["Ich möchte einen Termin beim Notar in 9 Tagen um 10 Uhr eintragen", "Notar am"]],
  [["Trag einen Termin beim Notar ein", "An welchem Tag"]],
  [["Kannst du Elternabend in 9 Tagen um 19 Uhr eintragen?", "Elternabend am"]],
  [["Wie lösche ich einen Termin?", "Welchen Termin meinst du?"]], [["Wie verschiebe ich einen Termin?", "Welchen Termin meinst du?"]], [["=Friseur"], ["Wie kann ich den Termin ändern?", "Friseur steht"]],
  // Wiederholung am Monatsende, mit Anzahl
  [["Kotsobolos bitte einen Termin der sich 10 mal wiederhollen soll um 10:00 Uhr immer am Monatsende", "danach immer am Monatsende, insgesamt 10-mal"], ["ja", "gespeichert: Kotsobolos am"]],
  [["Neuer Termin: Miete am Monatsende um 9 Uhr, 10 mal", "^Miete am"]],
  [["Physio in 5 Tagen um 10 Uhr, soll sich 6 mal wiederholen", "In welchem Abstand"], ["Jede Woche", "danach jede Woche, insgesamt 6-mal"]],
  [["Neuer Termin", "Was steht an"], ["Miete immer am Monatsende", "Uhrzeit"], ["ohne Uhrzeit", "danach immer am Monatsende. " + SPEICHERN], ["10 mal", "insgesamt 10-mal"]],
  [["Der Friseur soll sich immer am Monatsende wiederholen, 5 mal", "insgesamt 5-mal"], ["ja", "Erledigt: Friseur"], ["rückgängig", "Rückgängig gemacht"]],
  [["Kann ich einen Termin ändern?", "Welchen Termin meinst du?"]],
  ...["Gehalt kommt am Monatsende", "Wie oft soll man das 10 mal wiederholen","Termine als Liste speichern", "Kann ich Termine für nächstes Jahr eintragen", "Kann ich heute schon für 2030 etwas eintragen", "Wetter morgen um 10 Uhr", "Wie viele Termine kann ich eintragen?", "Kann ich Termine für mein Kind eintragen?", "Morgen um 10 Uhr", "Wo soll ich meine Termine speichern?", "Mein Passwort speichern", "Fotos speichern"].map(q => [[q, ""]]),
  [["=Friseur"], ["Das möchte ich ändern", "Friseur steht"]],
  [["=Friseur"], ["Diesen löschen", "Friseur"]],
  [["=Friseur"], ["Kann ich meinen Namen ändern?", ""]],
  [["=Friseur"], ["Kann ich das Passwort ändern?", ""]],
  [["Verschiebe den Friseur", "Auf welchen Tag"], ["Abbrechen", "es bleibt"], ["Kann ich ihn absagen?", "Friseur"]],
  [["Ich möchte den Termin verschieben", "auch einen anderen nennen"], ["Mercedes Anytime", "Mercedes Anytime steht"], ["eine Stunde später", "um 11 Uhr. Soll ich"]],
  [["Ändern", "Welchen Termin meinst du?"], ["Mercedes", "Mercedes Anytime steht"]],
  [["Kann ich den Termin verschieben", "Welchen Termin meinst du?"], ["Kotsobolos", "Kotsobolos steht"]],
  [["löschen", "Welchen Termin meinst du?"], ["Wie hoch ist der Eiffelturm?", ""]],
  [["Können wir den Friseur ändern", "Friseur steht"], ["auf 16 Uhr", "um 16 Uhr. Soll ich"]],
  [["Können wir den Termin auf einen anderen Tag verschieben?", "Welchen Termin meinst du?"], ["der Friseur", "Auf welchen Tag"]],
  [["Handysprache ändern", ""]],  [["Ich will mein Leben ändern", ""]], [["Wie kann ich die Sprache ändern?", ""]], [["Das will ich ändern", ""]],
  [["Ja, etwas Neues", "Was steht an"]],
  [["Der Zahnarzt hat abgesagt", "löschen?"], ["behalten", "es bleibt"]],
  [["Ich habe die Rechnung bezahlt", "erledigt markieren?"], ["ja", "erledigt"]],
  [["Mein TÜV läuft bald ab", "Stimmt das noch?"], ["ja, stimmt", "rechtzeitig"]],
  [["Ich muss nächste Woche zum Arzt", "Termin machen?"], ["Bin ich gegen eine Tierhaarallergie machtlos?", ""]],
  [["Ich kann morgen nicht zum Zahnarzt", "verschieben?"], ["Hilft Zwiebel gegen eine Ohrenentzündung", ""]],
  [["Ich muss nächste Woche zum Arzt", "Termin machen?"], ["Wie wird das Wetter morgen?", ""]],
  ...["Ich kann heute nicht schlafen", "Ich muss dauernd niesen", "Ich habe Hunger", "Wann muss ich zum Zahnarzt?", "Lösche alle Termine", "Ich habe morgen frei", "Ich habe jeden Montag Fitness", "danke", "nein",
    "Der Strom ist ausgefallen", "Internet ausgefallen", "Boden verlegen", "Die Milch ist abgelaufen", "Ich möchte kündigen", "Ich will ein Auto kaufen", "Diese Hose passt mir nicht mehr", "Lösche mein Konto", "Ich muss morgen arbeiten", "Kann ich Termine verschieben?"].map(q => [[q, ""]])
];
let n = 0, falsch = 0;
for (const g of G) {
  vm.runInContext(`livoMit.vergiss();window.livoLast={t:"x"};window.livoItem=null;seedDemo();
    items.push({id:"z1",tpl:"arzttermin",title:"Zahnarzt",due:toISO(addDays(today(),1)),time:"14:00",every:0,everyDays:0,from:"due",lead:1,renew:false});
    items.push({id:"z2",tpl:"eigene",title:"Friseur",due:toISO(addDays(today(),6)),time:"11:00",timeEnd:"12:00",every:0,everyDays:0,from:"due",lead:1,renew:false});
    [["m1","Mercedes Anytime",59],["k1","Kotsobolos",29],["k2","Kotsobolos",29]].forEach(function(a){items.push({id:a[0],tpl:"eigene",title:a[1],due:toISO(addDays(today(),a[2])),time:"10:00",every:0,everyDays:0,from:"due",lead:1,renew:false})});`, W);
  for (const [q, soll] of g) {
    if (q[0] === "=") { vm.runInContext(`(function(){var i=items.filter(function(x){return x.title==="${q.slice(1)}"})[0];window.livoLast={t:i.title,kind:"own",at:Date.now()};window.livoItem={it:i,at:Date.now()}})()`, W); continue; } // Livo hat gerade von diesem Termin gesprochen
    W.__q = q; heard.textContent = "";
    let a = vm.runInContext("livoMit.antwort(__q)", W);
    if (a && /…$/.test(a)) { await new Promise(r => setTimeout(r, 15)); a = heard.textContent; }
    n++;
    if (soll ? !a || (soll[0] === "^" ? a.indexOf(soll.slice(1)) !== 0 : a.indexOf(soll) < 0) : a != null) { falsch++; console.log("FALSCH: " + q + " => " + a + "  (soll: " + (soll || "wie bisher") + ")"); }
  }
}
console.log("Mitdenkt: " + (n - falsch) + " von " + n + " richtig");
process.exit(falsch ? 1 : 0);
