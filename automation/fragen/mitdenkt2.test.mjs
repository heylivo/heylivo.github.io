// "Der mitdenkt" in den anderen 9 Sprachen (app/mitdenkt2.js): Gespräche aus mitdenkt2.txt.
// node automation/fragen/mitdenkt2.test.mjs            alle Sprachen nebeneinander
// node automation/fragen/mitdenkt2.test.mjs en neu      schreibt die Erwartungen dieser Sprache neu (vorher ansehen!)
// mitdenkt2.txt: "@Sprache|Zahnarzt|Friseur", darunter je Zeile ein Gespräch: Satz => Name der Antwort (Schlüssel in T, "-" = Livo antwortet wie bisher) | nächster Satz ...
// "=2|" am Anfang: Livo hat gerade vom ersten Termin gesprochen
import { spawn } from "child_process";
if (!process.argv[2]) {
  const e = await Promise.all("en es fr it nl pt pl el tr".split(" ").map(l => new Promise(r => { const p = spawn(process.execPath, [process.argv[1], l]); let o = ""; p.stdout.on("data", d => o += d); p.stderr.on("data", d => o += d); p.on("close", c => { console.log(o.trim()); r(c); }); })));
  process.exit(e.some(Boolean) ? 1 : 0);
}
import fs from "fs"; import vm from "vm";
const R = new URL("../..", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1").replace(/\/$/, ""), lang = process.argv[2];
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


const F = new URL("mitdenkt2.txt", import.meta.url), Z = fs.readFileSync(F, "utf8").split(/\r?\n/), neu = process.argv[3] === "neu";
const T = vm.runInContext("livoMitL[LANG].T", W);
const M = Object.keys(T).filter(k => typeof T[k] === "string" && !/^(kon|erin0|erinUhr|erinV|glocke|serie|bescheid|immerEnde|insg1?|termin1|speichert)$/.test(k))
  .map(k => [k, new RegExp("^" + T[k].replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace(/\{\w\}/g, ".+?"), "i"), T[k].replace(/\{\w\}/g, "").length]).sort((a, b) => b[2] - a[2]);
const name = a => a == null ? "-" : (M.find(m => m[1].test(a)) || ["?"])[0];
let on = false, N = [], n = 0, falsch = 0;
for (let i = 0; i < Z.length; i++) {
  if (Z[i][0] === "@") { N = Z[i].slice(1).split("|"); on = N[0] === lang; continue; }
  if (!on || !Z[i].trim()) continue;
  W.__N = N; const g = Z[i].split("|"), nur = g[0] === "=2" ? g.shift() : "", aus = [];
  vm.runInContext(`livoMit.vergiss();window.livoLast=${nur ? "null" : '{t:"x"}'};window.livoItem=null;seedDemo();
    items.push({id:"z1",tpl:"arzttermin",title:__N[1],due:toISO(addDays(today(),1)),time:"14:00",every:0,everyDays:0,from:"due",lead:1,renew:false});
    items.push({id:"z2",tpl:"eigene",title:__N[2],due:toISO(addDays(today(),6)),time:"11:00",timeEnd:"12:00",every:0,everyDays:0,from:"due",lead:1,renew:false});`
    + (nur ? "window.livoLast={t:__N[1],kind:'own',at:Date.now()};window.livoItem={it:items[items.length-2],at:Date.now()};" : ""), W);
  for (const x of g) {
    const [q, soll] = x.split("=>").map(y => y.trim()); W.__q = q; heard.textContent = "";
    let a = vm.runInContext("(function(){var a=livoMit.antwort(__q);window.livoLast=a==null?{t:'x'}:{q:__q,t:a,kind:'item',at:Date.now()};return a})()", W);
    if (a && /…$/.test(a)) { await new Promise(r => setTimeout(r, 15)); a = heard.textContent; }
    const k = name(a); n++; aus.push(q + " => " + k);
    if (!neu && k !== soll) { falsch++; console.log("FALSCH " + lang + ": " + q + " => " + k + " (" + a + "), soll: " + soll); }
  }
  if (neu) Z[i] = (nur ? nur + "|" : "") + aus.join(" | ");
}
if (neu) fs.writeFileSync(F, Z.join("\n"));
console.log("Mitdenkt " + lang + ": " + (n - falsch) + " von " + n + (neu ? " geschrieben" : " richtig"));
process.exit(falsch ? 1 : 0);
