// heylivo: Qualitätsprüfung von "Frag Livo" (seit 26.12.2026) - jeden Sonntag in GitHub Actions (.github/workflows/livo-pruefung.yml).
// Öffnet die echte App (Demo, ohne Konto) in einem Browser ohne Fenster, stellt je Sprache rund 200 Fragen und vergleicht die
// Antworten mit dem Fragenkatalog (app/fragen). Jede Woche andere Fragen: genau wie im Katalog, mit Anrede ("Sag mal, …"), mit
// Füllwort, mit Tippfehler, zwei Fragen auf einmal. Danach ein Gespräch mit Rückfragen ("Ist das gefährlich für ihn?").
// Ein Issue (Label "livo-pruefung") gibt es nur, wenn eine Sprache schlechter wird als ZIEL. Alle Fragen stammen aus dem Katalog, nie von Nutzern.
//   node automation/pruefung/frag_livo.mjs [Sprache …]     Umgebung: CHROME (Pfad), SAAT (Zahl, sonst Kalenderwoche), ANZAHL (35), ZIEL (93), MINUTEN (5 je Sprache)
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import http from "node:http";
import { spawn } from "node:child_process"; import { fileURLToPath } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), ALLE = ["de", "en", "el", "es", "fr", "it", "nl", "pl", "pt", "tr"];
const LANGS = process.argv.slice(2).filter((l) => ALLE.includes(l)).length ? process.argv.slice(2) : ALLE;
const SAAT = Number(process.env.SAAT) || Math.floor(Date.now() / 604800000), N = Number(process.env.ANZAHL) || 35, ZIEL = Number(process.env.ZIEL) || 93, MIN = Number(process.env.MINUTEN) || 5;
const CHROME = process.env.CHROME || ["/usr/bin/google-chrome", path.join(os.homedir(), "AppData/Local/ms-playwright/chromium-1243/chrome-win64/chrome.exe"), "C:/Program Files/Google/Chrome/Application/chrome.exe"].find((f) => fs.existsSync(f));
const LEAD={de:["Sag mal, ","Ähm, ","Weißt du, ","Kannst du mir sagen, ","Ich wollte mal fragen: ","Hey Livo, "],en:["Um, ","Tell me, ","Do you know ","Can you tell me ","Quick question: ","Hey Livo, "],el:["Πες μου, ","Εεε, ","Ξέρεις ","Μπορείς να μου πεις ","Μια ερώτηση: ","Hey Livo, "],es:["Dime, ","Oye, ","¿Sabes ","¿Me puedes decir ","Una pregunta: ","Hey Livo, "],fr:["Dis-moi, ","Euh, ","Tu sais ","Tu peux me dire ","Une question : ","Hey Livo, "],it:["Dimmi, ","Ehm, ","Sai ","Mi puoi dire ","Una domanda: ","Hey Livo, "],nl:["Zeg, ","Eh, ","Weet je ","Kun je me vertellen ","Vraagje: ","Hey Livo, "],pl:["Powiedz mi, ","Yyy, ","Wiesz może ","Możesz mi powiedzieć, ","Mam pytanie: ","Hey Livo, "],pt:["Diz-me, ","Olha, ","Sabes ","Podes dizer-me ","Uma pergunta: ","Hey Livo, "],tr:["Söyle bana, ","Şey, ","Biliyor musun ","Bana söyler misin ","Bir sorum var: ","Hey Livo, "]};
const FILL={de:["denn","eigentlich","mal"],en:["actually","like","please"],el:["λοιπόν","βασικά","άραγε"],es:["pues","realmente","porfa"],fr:["donc","alors","vraiment"],it:["davvero","allora","magari"],nl:["eigenlijk","nou","eens"],pl:["właściwie","tak","może"],pt:["realmente","então","tipo"],tr:["acaba","aslında","yani"]};
const AND={de:"und",en:"and",el:"και",es:"y",fr:"et",it:"e",nl:"en",pl:"i",pt:"e",tr:"ve"};
// Schreiben oder Hören nach Klang: je Sprache Ersetzungen, die (fast) gleich klingen
const KLANG = {
  de: [["ie","i"],["ei","ai"],["äu","eu"],["ä","e"],["v","f"],["ck","k"],["tz","z"],["ß","s"],["ss","s"],["mm","m"],["nn","n"],["ll","l"],["tt","t"],["ff","f"],["pp","p"],["ah","a"],["eh","e"],["oh","o"],["üh","ü"],["ph","f"],["dt","t"],["chs","x"]],
  en: [["ph","f"],["ee","ea"],["ea","ee"],["ll","l"],["tt","t"],["ss","s"],["mm","m"],["pp","p"],["ck","k"],["kn","n"],["wr","r"],["ie","ei"],["ight","ite"],["ou","ow"],["ble","bel"],["tion","shun"],["er","ar"]],
  el: [["η","ι"],["υ","ι"],["ει","ι"],["οι","ι"],["ω","ο"],["αι","ε"],["λλ","λ"],["σσ","σ"],["ττ","τ"],["μμ","μ"],["νν","ν"],["ή","ί"],["ύ","ί"],["εί","ί"],["ώ","ό"],["ο","ω"],["ι","η"]],
  es: [["b","v"],["v","b"],["z","s"],["ce","se"],["ci","si"],["h",""],["ll","y"],["ge","je"],["gi","ji"],["qu","k"]],
  fr: [["eau","o"],["au","o"],["ph","f"],["ai","é"],["é","er"],["ss","s"],["ll","l"],["tt","t"],["nn","n"],["qu","k"],["c","k"],["h",""],["en","an"],["an","en"]],
  it: [["ch","k"],["ll","l"],["tt","t"],["ss","s"],["cc","c"],["nn","n"],["zz","z"],["gg","g"],["qu","cu"],["gli","li"]],
  nl: [["ij","ei"],["ei","ij"],["ou","au"],["d","t"],["aa","a"],["ee","e"],["oo","o"],["kk","k"],["tt","t"],["v","f"],["z","s"],["ch","g"]],
  pl: [["ó","u"],["rz","ż"],["ż","rz"],["ch","h"],["ą","on"],["ę","en"],["ł","l"],["ś","s"],["w","f"],["u","ó"]],
  pt: [["ss","s"],["ç","ss"],["x","ch"],["ch","x"],["z","s"],["s","z"],["qu","k"],["o","u"],["ão","am"],["h",""]],
  tr: [["ğ",""],["ı","i"],["ş","s"],["ç","c"],["ö","o"],["ü","u"],["d","t"],["b","p"],["iy","i"]],
};
// Rückfragen: Frage, Gefahr (muss dieselbe Warnung sein), mehr dazu (irgendeine echte Antwort), anderes Thema (muss die Antwort zu Trauben sein)
const RUECK = {
  de: ["Darf mein Hund Schokolade essen?", "Ist das gefährlich für ihn?", "Erklär mir das genauer", "Und Trauben?"],
  en: ["Can my dog eat chocolate?", "Is it dangerous for him?", "Tell me more about it", "What about grapes?"],
  el: ["Μπορεί ο σκύλος μου να φάει σοκολάτα;", "Είναι επικίνδυνο γι' αυτόν;", "Πες μου περισσότερα", "Και τα σταφύλια;"],
  es: ["¿Mi perro puede comer chocolate?", "¿Es peligroso para él?", "Explícame eso mejor", "¿Y las uvas?"],
  fr: ["Mon chien peut-il manger du chocolat ?", "C'est dangereux pour lui ?", "Explique-moi ça plus en détail", "Et le raisin ?"],
  it: ["Il mio cane può mangiare cioccolato?", "È pericoloso per lui?", "Spiegami meglio", "E l'uva?"],
  nl: ["Mag mijn hond chocolade eten?", "Is dat gevaarlijk voor hem?", "Vertel me meer", "En druiven?"],
  pl: ["Czy mój pies może jeść czekoladę?", "Czy to jest dla niego niebezpieczne?", "Powiedz mi więcej", "A winogrona?"],
  pt: ["O meu cão pode comer chocolate?", "Isso é perigoso para ele?", "Explique-me melhor", "E uvas?"],
  tr: ["Köpeğim çikolata yiyebilir mi?", "Bu onun için tehlikeli mi?", "Daha fazla bilgi ver", "Peki üzüm?"]
};
const TRAUBEN = { de: "traube", en: "grape", el: "σταφύλ", es: "uva", fr: "raisin", it: "uva", nl: "druiven", pl: "winogron", pt: "uvas", tr: "üzüm" };
const warte = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- kleiner Webserver für den Ordner ----------
const ART = { html: "text/html", js: "text/javascript", mjs: "text/javascript", css: "text/css", json: "application/json", svg: "image/svg+xml", png: "image/png", jpg: "image/jpeg", webp: "image/webp", wasm: "application/wasm", woff2: "font/woff2", webmanifest: "application/manifest+json" };
const server = http.createServer((q, a) => {
  let f = path.normalize(path.join(ROOT, decodeURIComponent(new URL(q.url, "http://x").pathname)));
  if (!f.startsWith(ROOT)) { a.writeHead(403); return a.end(); }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
  if (!fs.existsSync(f)) { a.writeHead(404); return a.end(); }
  a.writeHead(200, { "Content-Type": ART[path.extname(f).slice(1)] || "application/octet-stream" }); fs.createReadStream(f).pipe(a);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const URL0 = `http://127.0.0.1:${server.address().port}/app/index.html`;

// ---------- Fragen einer Sprache ----------
function fragen(L) {
  let sd = SAAT * 7919 + L.charCodeAt(0) * 31 + L.charCodeAt(1);
  const rnd = () => { sd = (sd * 1103515245 + 12345) & 0x7fffffff; return sd / 0x7fffffff; }, pick = (a) => a[Math.floor(rnd() * a.length)];
  const D = path.join(ROOT, "app/fragen", L), E = [], T = [];
  for (const f of fs.readdirSync(D).sort()) if (f.endsWith(".json") && !/heylivo/.test(f)) for (const r of JSON.parse(fs.readFileSync(path.join(D, f), "utf8"))) if (!r.l && /[?;]$/.test(r.f[0]) && r.f[0].split(" ").length > 3) E.push(r);
  const low = (q) => /^\p{Lu}(\p{Ll}|\s)/u.test(q.replace(/^¿/, "")) ? q.replace(/^¿?(.)/, (m, c) => c.toLowerCase()) : q, bare = (q) => q.replace(/[?;\s]+$/, "");
  const typo = (q) => {
    const w = q.split(" "), c = w.map((x, i) => [x, i]).filter(([x]) => x.replace(/\P{L}/gu, "").length > 6); if (!c.length) return "";
    const [x, i] = pick(c), k = 2 + Math.floor(rnd() * (x.length - 5));
    w[i] = rnd() < 0.5 ? x.slice(0, k) + x.slice(k + 1) : x.slice(0, k) + x[k + 1] + x[k] + x.slice(k + 2); return w.join(" ");
  };
  // ein Wort (ab 5 Buchstaben) nach Klang geschrieben, längere Wörter bekommen bis zu zwei Fehler
  const klang = (q) => {
    const w = q.split(" "), c = w.map((x, i) => [x, i, KLANG[L].filter(([k]) => x.toLocaleLowerCase(L).indexOf(k, 1) > 0)]).filter(([x, , k]) => x.replace(/\P{L}/gu, "").length > 4 && k.length); if (!c.length) return "";
    const [x, i, k] = pick(c); let y = x;
    for (let n = 0; n < (x.length > 7 ? 2 : 1); n++) { const [p, r] = pick(k), at = y.toLocaleLowerCase(L).indexOf(p, 1); if (at > 0) y = y.slice(0, at) + r + y.slice(at + p.length); }
    w[i] = y; return y === x ? "" : w.join(" ");
  };
  const add = (art, q, a, b) => { if (q) T.push({ art, q, a, b }); };
  for (let i = 0; i < N; i++) {
    const r = pick(E), q = r.f[0], o = pick(E), w = q.split(" "); w.splice(2, 0, pick(FILL[L]));
    add("genau", q, r.a); add("anfang", pick(LEAD[L]) + low(q), r.a); add("fuellwort", w.join(" "), r.a); add("tippfehler", typo(q), r.a); add("klang", klang(q), r.a);
    if (o !== r) { add("zwei-?", q + " " + o.f[0], r.a, o.a); add("zwei-und", bare(q) + " " + AND[L] + " " + low(o.f[0]), r.a, o.a); }
  }
  return T;
}

// ---------- eine Sprache im Browser ----------
async function lauf(L) {
  const T = fragen(L), profil = fs.mkdtempSync(path.join(os.tmpdir(), "livo-")), alt = path.join(profil, "DevToolsActivePort");
  const p = spawn(CHROME, ["--headless=new", "--disable-gpu", "--no-first-run", "--lang=" + L, "--remote-debugging-port=0", "--user-data-dir=" + profil, ...(process.env.CI ? ["--no-sandbox"] : []), `${URL0}?demo=1&lang=${L}`], { stdio: "ignore" });
  let s;
  try {
    let t; for (let i = 0; i < 60 && !t; i++) { await warte(500); try { const port = fs.readFileSync(alt, "utf8").split("\n")[0]; t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === "page" && x.url.includes("demo=1")); } catch { /* startet noch */ } }
    if (!t) throw new Error("Browser startet nicht");
    s = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => { s.onopen = r; });
    let n = 0; const offen = {}; s.onmessage = (m) => { const d = JSON.parse(m.data); if (offen[d.id]) offen[d.id](d.result); };
    const cmd = (method, params = {}) => new Promise((r) => { offen[++n] = r; s.send(JSON.stringify({ id: n, method, params })); });
    const ev = async (x) => { const r = await cmd("Runtime.evaluate", { expression: x, awaitPromise: true, returnByValue: true }); return r.result?.value ?? "FEHLER " + JSON.stringify(r).slice(0, 300); };
    await cmd("Runtime.enable");
    if (await ev("location.href") === "about:blank") await cmd("Page.navigate", { url: `${URL0}?demo=1&lang=${L}` }); // manche Browser verpassen die Adresse beim Start
    for (let i = 0; i < 80 && await ev("typeof livoAnswer+typeof livoMl+typeof livoKatalog+typeof livoRueck") !== "functionobjectobjectobject"; i++) await warte(500);
    const js = await ev(`(async()=>{try{askMode=true;var o=[],g=[],z=ms=>new Promise(r=>setTimeout(r,ms));await livoKatalog.load();await livoLand.load();await livoMl.load();
var H=document.getElementById("heard");if(!H){H=document.createElement("div");H.id="heard";document.body.append(H)}var bis=Date.now()+${Math.round(MIN * 60000)};
async function frage(q){if(!livoKatalog.fast(q))await livoMl.ask(q);var a=livoAnswer(q,true,false)||"(leer)";H.textContent=a;if(/…$/.test(a))for(var i=0;i<30&&H.textContent===a;i++)await z(50);return H.textContent}
window.livoLast=null;for(var q of ${JSON.stringify(RUECK[L])}){g.push(await frage(q));await z(30)}
for(var q of ${JSON.stringify(T.map((x) => x.q))}){if(Date.now()>bis)break;window.livoLast=null;window.livoTopic=null;livoPlaces.clear();o.push(await frage(q))}return JSON.stringify({o:o,g:g})}catch(e){return "FEHLER "+e.stack}})()`);
    if (js.startsWith("FEHLER")) throw new Error(js.slice(0, 400));
    const { o, g } = JSON.parse(js), arten = {}, falsch = [], kurz = (y) => y.slice(0, 60); let ok = 0;
    o.forEach((a, i) => { const x = T[i], gut = a.includes(kurz(x.a)) && (!x.b || a.includes(kurz(x.b))), y = arten[x.art] ??= [0, 0]; y[1]++; if (gut) { y[0]++; ok++; } else falsch.push(`${x.art}: ${x.q} → ${a.slice(0, 120).replace(/\n/g, " ")}`); });
    // Rückfragen: nach der Gefahr eine Warnung (Tierarzt steht im Katalog immer dabei: gemeinsames Ende der Antwort), Trauben, mehr
    const nein = livo(L, g[2]), rueck = [["Gefahr", g[1].length > 20 && g[0].slice(-25) === g[1].slice(-25) || /112|veterin|vétér|tierarzt|dierenarts|weteryn|κτην|vet\b/i.test(g[1])], ["mehr", !nein], ["Trauben", g[3].toLocaleLowerCase(L).includes(TRAUBEN[L])]];
    rueck.forEach(([w, gut], i) => { if (!gut) falsch.push(`Rückfrage ${w}: ${RUECK[L][i + 1]} → ${g[i + 1].slice(0, 120)}`); });
    return { L, n: o.length, von: T.length, pct: o.length ? 100 * ok / o.length : 0, arten, falsch, rueck: rueck.filter((x) => x[1]).length };
  } catch (e) { return { L, n: 0, von: T.length, pct: 0, arten: {}, falsch: ["Prüfung gescheitert: " + String(e.message || e).slice(0, 300)], rueck: 0 }; }
  finally { try { s?.send(JSON.stringify({ id: 9999, method: "Browser.close" })); } catch { /* schon zu */ } await warte(700); p.kill(); await warte(300); try { fs.rmSync(profil, { recursive: true, force: true, maxRetries: 8, retryDelay: 300 }); } catch { /* egal, Ordner im Temp */ } }
}
// "Mehr weiß ich dazu nicht" - der Satz steht in app/rueckfrage.js
const RT = fs.readFileSync(path.join(ROOT, "app/rueckfrage.js"), "utf8"), KEINE = [...RT.matchAll(/none: "([^"]+)"/g)].map((m) => m[1]);
function livo(L, a) { return !a || a.length < 20 || KEINE.includes(a); }

const start = Date.now(), res = [], warteliste = [...LANGS];
await Promise.all([0, 1].map(async () => { for (let l; (l = warteliste.shift());) { let r = await lauf(l); if (!r.n) r = await lauf(l); res.push(r); console.log(`${l}: ${r.pct.toFixed(1)} % richtig (${r.n} von ${r.von} Fragen), Rückfragen ${r.rueck}/3 · ${Object.entries(r.arten).map(([k, y]) => `${k} ${y[0]}/${y[1]}`).join(" · ")}`); r.falsch.forEach((x) => console.log("  - " + x)); } }));
server.close();
const schlecht = res.filter((r) => r.pct < ZIEL || r.rueck < 3 || r.n < r.von * 0.5).sort((a, b) => a.pct - b.pct);
console.log(`Fertig in ${Math.round((Date.now() - start) / 1000)} s: ${schlecht.length ? schlecht.length + " Sprachen unter dem Ziel" : "alles gut"} (Ziel ${ZIEL} %)`);
const repo = process.env.GITHUB_REPOSITORY, token = process.env.GITHUB_TOKEN;
if (schlecht.length && repo && token) {
  const gh = (p, body) => fetch(`https://api.github.com/repos/${repo}${p}`, { method: "POST", headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "User-Agent": "heylivo" }, body: JSON.stringify(body) });
  await gh("/labels", { name: "livo-pruefung", color: "d73a4a", description: "Wöchentliche Qualitätsprüfung von Frag Livo" }).catch(() => {});
  const body = "Bei der wöchentlichen Prüfung war Frag Livo schlechter als sonst. Sag Claude Code „Bearbeite die Livo-Prüfung“, dann wird es behoben.\n\n" +
    schlecht.map((r) => `## ${r.L}: ${r.pct.toFixed(1)} % richtig, Rückfragen ${r.rueck} von 3\n\n${r.falsch.slice(0, 15).map((x) => "- " + x).join("\n")}`).join("\n\n");
  const r = await gh("/issues", { title: `Livo-Prüfung: ${schlecht.map((x) => x.L).join(", ")} unter ${ZIEL} % (${new Date().toISOString().slice(0, 10)})`, body, labels: ["livo-pruefung"] });
  if (!r.ok) { console.log("Issue nicht angelegt:", r.status); process.exit(1); }
}
process.exit(0);
