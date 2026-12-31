// heylivo: "Livo-Wissen" - jede Nacht, bis 29.12.2026 nur montags (GitHub Actions, .github/workflows/livo-wissen.yml), kostenlos.
//
// 1. Fragen holen, die Livo nicht beantworten konnte (Server-Funktion "wissen", Schlüssel WISSEN_TOKEN).
// 2. Gleiche Fragen zusammenfassen - verglichen wie in der App (app/wissen.js). Schon beantwortete überspringen.
// 3. Quellen suchen: heylivo-Texte (Vorlagen app/templates.js, Hilfe app/help.js) und Wikipedia in der Sprache der Frage
//    (Artikel, die das Sprachmodell vorschlägt, und die Wörter der Frage; nur Artikel, die zum Thema passen).
// 4. Ein freies Sprachmodell (seit 29.12.2026 gpt-oss-120b bei Cloudflare Workers AI, freie Tagesmenge, danach Fehler statt Kosten; fällt
//    Cloudflare aus: Qwen2.5 7B, Lizenz Apache 2.0, im Ablauf selbst mit Ollama) schreibt NUR aus diesen
//    Quellen eine kurze Antwort - oder keine. Es formuliert dazu die Frage allgemein (ohne Persönliches); gespeichert wird
//    nur diese allgemeine Frage, nie der Text der Nutzer. Persönliche Fragen: gar nicht. Prüfung: Wort der Frage in der
//    Antwort, mindestens die Hälfte der Antwort aus der genannten Quelle, jede Zahl aus der Quelle, höchstens 3 Sätze.
//    Danach eine zweite Prüfung durch das Modell (verify): direkt belegt, allgemein gültig, im Land des Nutzers.
// 5. Was beides besteht, geht von selbst in die App (status live - so gewünscht am 21.12.2026, obwohl im Probelauf ohne
//    die neuen Prüfungen etwa die Hälfte falsch war, z. B. TÜV "nach 4 Jahren"). Von der zweiten Prüfung zurückgehalten:
//    pruefen (nicht in der App, mit "/ok 12" freizugeben). Ohne Antwort: keine = 90 Tage nicht noch einmal.
//    Verarbeitete Fragen löschen, Übersicht als GitHub-Issue (Label "livo-wissen") mit Beleg aus der Quelle;
//    "/loeschen 12" im Issue nimmt Antwort 12 wieder aus der App, "/ok 12" stellt sie wieder ein.
//
// Eigene Fragen (--sammeln, seit 29.12.2026, nur mit Cloudflare; seit 31.12.2026 AUS - Livo lernt nur noch aus Fragen der Nutzer): Ist die Liste der Nutzerfragen fertig, denkt sich das Modell aus dem
// Rest der Tagesmenge Alltagsfragen aus (THEMEN, wechselnde Sprachen) und beantwortet sie auf demselben Weg, höchstens EIGEN_MAX neue
// am Tag. Keine Gesundheit, kein Geld, kein Recht. Was nicht alles besteht, wird verworfen, nicht gespeichert. Bremse: Hat die
// Sonntagsprüfung in den letzten 7 Tagen etwas gemeldet (Issue "livo-pruefung"), ruht das Sammeln.
//
// Unterhaltung (seit 23.12.2026): Das Modell sortiert jede Frage zuerst - wissen, gespraech oder persoenlich. Fragen zur
// Unterhaltung ("Erzähl mir einen Witz") sucht es nicht bei Wikipedia, sondern merkt sie vor (status keine, quelle
// "gespraech"). Einmal im Monat (--gespraech, .github/workflows/livo-gespraech.yml) schreibt ein größeres freies Modell
// (Qwen2.5 14B, Apache 2.0) dafür kurze Antworten im Livo-Stil; nach strengen Prüfungen (talkChecked) gehen sie von
// selbst in die App, mit Übersicht und "/loeschen". Kein KI-Anbieter, kostenlos. Das Modell schreibt nur Englisch
// fehlerfrei (Probeläufe 23.12.2026: Deutsch mit kleinen Fehlern, Griechisch, Türkisch, Polnisch oft Unsinn) - Fragen in
// den anderen Sprachen übersetzt DeepL ins Englische, das Modell antwortet auf Englisch, DeepL übersetzt zurück (über die
// Server-Funktion "wissen", kostenloses DeepL-Konto), danach dieselben Prüfungen noch einmal. Auch zum Sortieren bekommt
// das kleine Modell die Frage zusätzlich auf Englisch, dazu Beispiele. Sicherheitsnetz, falls es trotzdem falsch
// sortiert ("Κάνει κρύο" als Wissensfrage): Wissensfragen ohne sichere Antwort kommen ebenfalls in den Monatslauf
// (quelle "gespraech:vielleicht") - echte Wissensfragen lehnt das Gesprächsmodell dort ab (keine Fakten).
// Witze erzählt Livo nicht (Entscheidung 23.12.2026: die freien Modelle schreiben schwache Witze) - Witzfragen merkt der
// Ablauf nur als erledigt vor (quelle "gespraech:witz"); die App antwortet weiter "Das geht leider nicht" (app/help.js).
//
// Fragen über heylivo selbst ("Kann ich heylivo teilen?", seit 24.12.2026): nie vom Modell beantworten - Preise und
// Funktionen kennt es nicht. Sie werden vorgemerkt (status keine, quelle "heylivo", nach 90 Tagen gelöscht); die
// Übersicht nennt nur die Anzahl, denn sie ist öffentlich. Zu lesen in Supabase: Tabelle livo_wissen, Filter quelle =
// heylivo. Die Antwort kommt dann von Hand in automation/fragen/<sprache>/heylivo.txt.
//
// Das Protokoll von GitHub ist öffentlich: Es zeigt nie Fragen der Nutzer, nur Zahlen (mit --dry die allgemeinen Fragen).
// Aufruf: node automation/wissen/livo_wissen.mjs [--dry] [--seed] | --gespraech | --probe
//   --dry        nichts eintragen oder löschen, Ergebnis nur im Protokoll
//   --seed       Startfragen aus automation/wissen/seed.json mit verarbeiten
//   --sammeln    danach eigene Fragen stellen, bis die freie Tagesmenge verbraucht ist (nur mit Cloudflare)
//   --themen     Test ohne Netz: Wie gut werden Fragen den Themen zugeordnet (Abschnitt "Was fehlt Livo?")?
//   --rueck      nur die Rückmeldungen auswerten; mit --dry die Beispiele aus automation/wissen/seed-rueck.json
//   --gespraech  monatlich: vorgemerkte Unterhaltungsfragen beantworten
//   --probe      Probelauf Unterhaltung mit automation/wissen/seed-gespraech.json, ohne Datenbank; Ergebnis als Issue
//                (Label "livo-probe") - Modelle in LIVO_TALK_MODELS, durch Komma getrennt
// Umgebung: WISSEN_TOKEN (nötig außer bei --dry --seed und --probe), OLLAMA_URL, LIVO_MODEL, LIVO_TALK_MODEL, WISSEN_MAX,
//           GESPRAECH_MAX, GITHUB_TOKEN, GITHUB_REPOSITORY

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const ARGS = new Set(process.argv.slice(2));
const DRY = ARGS.has("--dry"), SEED = ARGS.has("--seed"), TALK = ARGS.has("--gespraech"), PROBE = ARGS.has("--probe"), RUECK = ARGS.has("--rueck"), TEST = DRY && ARGS.has("--vergleich"); // --vergleich: feste Testfragen (livo-vergleich.yml)
const TALK_MODEL = process.env.LIVO_TALK_MODEL || "qwen2.5:14b";
const TALK_MAX = Number(process.env.GESPRAECH_MAX || 60); // Unterhaltungsfragen je Monatslauf (je etwa 1 Minute)
const FN = process.env.WISSEN_URL || "https://fkhngrvqxlpqxpllrnoj.supabase.co/functions/v1/wissen";
const TOKEN = process.env.WISSEN_TOKEN || "";
const OLLAMA = process.env.OLLAMA_URL || "http://127.0.0.1:11434";
const MODEL = process.env.LIVO_MODEL || "qwen2.5:7b";
const CF = MODEL.startsWith("@cf/"), SAMMELN = CF && ARGS.has("--sammeln");
const EIGEN_MAX = Number(process.env.EIGEN_MAX || 20), NEURON_MAX = 9000; // eigene Fragen: neue Antworten je Lauf; ab dieser Menge keine neue mehr anfangen (frei: 10.000)
const MAX = Number(process.env.WISSEN_MAX || (CF ? 60 : 25)); // Fragen je Lauf (bis zu drei Aufrufe des Modells je Frage, je etwa 1-2 Minuten)
const UA = "heylivo-wissen/1.0 (https://heylivo.com)";
const LANGS = ["de", "en", "el", "es", "fr", "it", "nl", "pl", "pt", "tr"];
const LANGNAME = { de: "German (Deutsch)", en: "English", el: "Greek (Ελληνικά)", es: "Spanish (Español)", fr: "French (Français, formal 'vous')",
  it: "Italian (Italiano)", nl: "Dutch (Nederlands)", pl: "Polish (Polski)", pt: "European Portuguese (Português de Portugal, formal)", tr: "Turkish (Türkçe)" };

const log = (...a) => console.log(...a);
const sleep = ms => new Promise(r => setTimeout(r, ms));

// ---------- App-Dateien laden (Vergleich wie in der App, heylivo-Texte als Quelle) ----------
function appContext() {
  const ctx = { console, LANG: "de", livoKit: {}, localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} } };
  ctx.window = ctx; ctx.globalThis = ctx;
  vm.createContext(ctx);
  for (const f of ["app/templates.js", "app/help.js", "app/wissen.js"]) vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), ctx, { filename: f });
  return ctx;
}
const CTX = appContext();
const W = CTX.livoWissen;
const TPL = vm.runInContext("TPL_TEXT", CTX);
const HELP = CTX.livoHelpTexts ? CTX.livoHelpTexts() : {};

// heylivo-Texte einer Sprache als Absätze: Vorlagen (Titel + Hinweis) und die Antworten der Hilfe
function heylivoParas(lang) {
  const out = [];
  for (const [id, x] of Object.entries(TPL[lang] || {})) if (x && x.title && x.hint) out.push(`${x.title}: ${x.hint}`);
  const T = (HELP[lang] || {}).T || {};
  for (const [k, v] of Object.entries(T)) if (typeof v === "string" && k !== "item" && v.length > 20)
    out.push(v.replace(/\{it\}/g, T.item || "").replace(/\{[a-z]+\}/g, "").replace(/\s+/g, " ").trim());
  return out;
}
// Absätze nach Treffern mit den Suchwörtern (qt: Inhaltswörter wie in der App) - mindestens min Treffer, die n besten
function rank(qt, paras, lang, n, min = Math.min(2, qt.length)) {
  return paras.map(p => {
    const pt = new Set(W.tokens(p, lang));
    return { p, hit: qt.filter(w => pt.has(w)).length };
  }).filter(x => x.hit >= Math.max(1, min)).sort((a, b) => b.hit - a.hit).slice(0, n);
}

// ---------- Netz ----------
async function getJSON(url, opts = {}) {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, { ...opts, headers: { "User-Agent": UA, ...(opts.headers || {}) } });
      if (r.ok) return await r.json();
      if (r.status < 500 && r.status !== 429) return null;
    } catch (e) { /* noch einmal */ }
    await sleep(1500 * (i + 1));
  }
  return null;
}
async function fn(method, body, query = "") {
  return getJSON(FN + query, { method, headers: { "x-wissen-token": TOKEN, "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
}

// Wikipedia in der Sprache der Frage. Gesucht werden die vom Sprachmodell vorgeschlagenen Artikel ("Wann verjährt eine
// Rechnung?" -> "Verjährung (Deutschland)") und die Inhaltswörter der Frage - ohne Satzzeichen, denn "?" und "*" sind
// bei der Wikipedia-Suche Platzhalter. Behalten werden höchstens zwei Artikel, die wirklich zum Thema passen: Titel
// oder Absätze enthalten Wörter der Frage bzw. der Vorschläge (sonst kam z. B. ein Schauspieler-Artikel zu "verjährt").
const bare = s => String(s || "").replace(/[?*"~\\:;!¿¡,.()[\]{}«»„“”]/g, " ").replace(/\s+/g, " ").trim();
async function wikipedia(lang, q, sugg) {
  const api = `https://${lang}.wikipedia.org/w/api.php`;
  // vorgeschlagene Titel zuerst so, wie sie sind (Weiterleitungen folgt die Abfrage), dann gesucht
  const titles = sugg.slice(0, 3).map(bare).filter(Boolean), wanted = new Set(titles.map(t => t.toLowerCase()));
  const words = bare(q).split(" ").filter(w => W.tokens(w, lang).length).join(" ");
  for (const [s, n] of sugg.slice(0, 3).map(x => [bare(x), 1]).concat([[words, 2]])) {
    if (!s || titles.length >= 6) continue;
    const r = await getJSON(`${api}?action=query&list=search&srsearch=${encodeURIComponent(s)}&srlimit=${n}&format=json&utf8=1`);
    for (const hit of (r && r.query && r.query.search) || []) if (!titles.includes(hit.title)) titles.push(hit.title);
    await sleep(500);
  }
  const st = [...new Set(W.tokens(q, lang).concat(W.tokens(sugg.join(" "), lang)))];
  const out = [];
  for (const title of titles.slice(0, 6)) {
    const e = await getJSON(`${api}?action=query&prop=extracts&explaintext=1&redirects=1&format=json&titles=${encodeURIComponent(title)}`);
    await sleep(500);
    const page = e && e.query && e.query.pages && Object.values(e.query.pages)[0];
    if (!page || !page.extract || out.some(a => a.title === page.title)) continue; // fehlt oder schon da (Weiterleitung)
    const paras = page.extract.split(/\n+/).map(p => p.trim()).filter(p => p.length >= 60 && !/^=+/.test(p));
    const inTitle = W.tokens(page.title, lang).some(t => st.includes(t));
    const top = rank(st, paras, lang, CF ? 6 : 2, inTitle ? 1 : 2);
    if (!paras.length || (!inTitle && !top.length)) continue; // passt nicht zum Thema
    const parts = [...new Set((inTitle ? [paras[0]] : []).concat(top.map(x => x.p)))];
    const exact = wanted.has(bare(title).toLowerCase()) || wanted.has(bare(page.title).toLowerCase());
    out.push({ title: page.title, url: `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(page.title.replace(/ /g, "_"))}`,
      text: parts.join(" ").slice(0, CF ? 3500 : 1400), score: (exact ? 3 : 0) + (inTitle ? 2 : 0) + (top[0] ? top[0].hit : 0) });
  }
  return out.sort((a, b) => b.score - a.score).slice(0, 2);
}

// "Iss" liest die deutsche Stimme falsch vor (Nutzer, 25.12.2026) - wie im Fragenkatalog (automation/fragen/bauen.mjs)
const ISS = /(^|[^a-zäöüß])iss([^a-zäöüß]|$)/i, issFalsch = (lang, a) => lang === "de" && ISS.test(a);

// ---------- Sprachmodell (Ollama im Ablauf) ----------
// "@cf/…" = Cloudflare Workers AI (kostenlos bis 10.000 Neurons am Tag, danach Fehler statt Kosten)
let neurons = 0, cfOut = false, cfFail = 0; // cfOut: heute geht nichts mehr
async function cfChat(...a) {
  const x = await cfTry(...a);
  cfFail = x ? 0 : cfFail + 1;
  if (cfFail >= 3 && !cfOut) { cfOut = true; log("Cloudflare antwortet nicht."); }
  return x;
}
async function cfTry(system, user, model, temperature) {
  for (let i = 0; i < 3 && !cfOut; i++) {
    try {
      const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${(process.env.CF_ACCOUNT_ID || "").trim()}/ai/run/${model}`, { method: "POST", signal: AbortSignal.timeout(90000),
        headers: { Authorization: `Bearer ${(process.env.CF_AI_TOKEN || "").trim()}`, "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [{ role: "system", content: system }, { role: "user", content: user }], temperature, max_tokens: 3000 }) });
      neurons += Number(r.headers.get("cf-ai-neurons")) || 0;
      const j = await r.json(), o = j.result;
      if (r.ok) {
        const x = o?.response ?? o?.choices?.[0]?.message?.content ?? (o?.output || []).flatMap(y => y.content || []).map(y => y.text).filter(Boolean).pop() ?? "";
        if (x && typeof x === "object") return x;
        return JSON.parse(String(x).slice(String(x).indexOf("{"), String(x).lastIndexOf("}") + 1));
      }
      if (/daily free allocation|neurons/i.test(JSON.stringify(j.errors || ""))) { cfOut = true; log("Cloudflare: Tagesmenge verbraucht."); return null; }
    } catch (e) { /* noch einmal */ }
    await sleep(3000);
  }
  return null;
}
async function chat(system, user, model = MODEL, temperature = 0) {
  if (model.startsWith("@cf/")) return cfChat(system, user, model, temperature);
  const body = { model, stream: false, format: "json", options: { temperature, num_ctx: 4096 },
    messages: [{ role: "system", content: system }, { role: "user", content: user }] };
  for (let i = 0; i < 2; i++) {
    try {
      const r = await fetch(OLLAMA + "/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (r.ok) return JSON.parse((await r.json()).message.content);
    } catch (e) { /* noch einmal */ }
    await sleep(2000);
  }
  return null;
}
// Was für eine Frage ist es (art), und welche Wikipedia-Artikel könnten die Antwort enthalten? (nur Titel, die Suche
// macht wikipedia()). art: wissen | gespraech (Unterhaltung, für den Monatslauf) | persoenlich (wird nicht gespeichert)
async function suggest(lang, question, land, english = null) {
  const out = await chat(`You sort a message that someone typed into "Frag Livo", the helper of the reminder app heylivo, and help to find Wikipedia articles.
"art" is "wissen" if it is a factual question that an encyclopedia can answer; "gespraech" if it is small talk: greetings, how the person feels or what state they are in ("I'm hungry", "I'm cold", "it's cold", "I'm tired", "I'm bored", "I'm happy"), jokes, compliments, wishes, or questions about Livo itself (what Livo likes, does, thinks); "persoenlich" only if it asks about the person's own data - their appointments, deadlines, contacts, documents or the birthdays of people they know - or if it is not a real message.
For "wissen", name up to 3 titles of articles on ${lang}.wikipedia.org, written as on that Wikipedia in ${LANGNAME[lang]}, that most likely contain the answer${land ? ` (the person asking lives in the country with the ISO code ${land})` : ""}. Otherwise return an empty list.
Sort by the meaning of the MESSAGE; "IN ENGLISH" is a translation of it.
Return only JSON: {"art": "wissen", "suche": ["title", "title"]}`, `MESSAGE: ${question}` + (english && english !== question ? `\nIN ENGLISH: ${english}` : ""));
  const art = out && ["wissen", "gespraech", "persoenlich"].includes(out.art) ? out.art : "wissen";
  return { art, suche: Array.isArray(out && out.suche) ? out.suche.map(s => String(s).slice(0, 100)).filter(Boolean).slice(0, 3) : [] };
}
// Musterantworten (Test seit 29.12.2026, livo-vergleich.yml): verschieden gebaut, damit nicht jede Antwort gleich anfängt; eine bleibt leer,
// weil die Quelle die Frage nicht beantwortet. LIVO_MUSTER=1: immer; sonst bekommt nur jede zweite EIGENE Frage die Muster (Vergleich im
// Nachtlauf, siehe eigene()), Fragen der Nutzer laufen wie bisher
const VERGLEICH = [{ n: 0, antwort: 0, live: 0 }, { n: 0, antwort: 0, live: 0 }]; // [ohne, mit Muster]
const MUSTER = `
EXAMPLES of the style (always answer in the language asked for above, never reuse their facts):
1. QUESTION: Warum quietscht Kreide? CONTEXT says: rubbing chalk sticks and slips many times per second (stick-slip effect). GOOD: "Die Kreide bleibt beim Schreiben immer wieder kurz hängen und rutscht dann weiter. Dieses schnelle Ruckeln hören wir als Quietschen." BAD: "Ursache ist der Stick-Slip-Effekt." (technical term)
2. QUESTION: Who invented the tea bag? CONTEXT says: Thomas Sullivan sent tea samples in small bags in 1908; Adolf Rambold developed the double-chamber bag in 1929. GOOD: "The tea bag goes back to Thomas Sullivan, who sent out tea samples in small bags in 1908." BAD: "In 1908." (makes no sense on its own)
3. QUESTION: Wie lange brüten Störche? CONTEXT says: Weißstörche brüten 33 bis 34 Tage. GOOD: "Weißstörche brüten etwa 33 bis 34 Tage." BAD: "Störche brüten 33 bis 34 Tage." (the source only names one kind)
4. QUESTION: Wie schwer ist ein Kontrabass? CONTEXT only describes its strings and history. GOOD: "" (the context does not answer it)`;
async function ask(lang, question, ctxItems, muster = process.env.LIVO_MUSTER === "1") {
  const context = ctxItems.map(c => `[${c.id}] ${c.title ? `Wikipedia "${c.title}"` : "heylivo"}: ${c.text}`).join("\n\n");
  const system = `You write short FAQ answers for the app heylivo (it reminds people of deadlines and appointments).
Use ONLY facts from CONTEXT. If CONTEXT does not clearly answer the QUESTION, set "antwort" to "". Never invent numbers, dates or names.
Write the answer in ${LANGNAME[lang]}: factual, at most two short sentences, no lists, no legal or medical advice, do not mention the context or sources.${CF ? ' Use simple everyday words that a 12-year-old understands; no technical terms, no Latin. The answer must directly answer the QUESTION and make sense when it is read aloud on its own.' : ""}${lang === "de" ? ' Never use the imperative "Iss" (the voice of the app misreads it); write "Am besten isst du ..." instead.' : ""}${muster ? MUSTER : ""}
Also write "frage": the question as a general FAQ question in ${LANGNAME[lang]}, without personal details (no names, no "my"), and "varianten": up to 3 short alternative phrasings in ${LANGNAME[lang]}.
If the question is about the user's own data, appointments or contacts, or is not a real question, set "personal" to true.
"quelle" is the id of the context item you used, e.g. "W1" or "H2".
Return only JSON: {"personal": false, "frage": "...", "varianten": ["..."], "antwort": "...", "quelle": "W1"}`;
  return chat(system, `QUESTION: ${question}\n\nCONTEXT:\n${context}`);
}
// Zweite Prüfung, bevor eine Antwort von selbst in die App geht (seit 21.12.2026 vollautomatisch, auf Wunsch). Sucht
// nach konkreten Fehlern, wie sie im Probelauf vorkamen: Zahl nicht in der Quelle, Sonderfall als Regel (T-Rezept),
// anderes Land ("in den Vereinigten Staaten …", EU-Regel statt deutscher), nichtssagend. Erste Fassung ("nur wenn
// alles sicher passt") war zu streng: Sie lehnte auch richtige Antworten ab (Reisepass, Personalausweis).
// Abgelehnte Antworten gehen nicht verloren: status pruefen, in der Übersicht mit "/ok 12" trotzdem freizugeben.
async function verify(lang, land, question, answer, source) {
  if (CF) return verifyCf(lang, land, question, answer, source);
  const out = await chat(`You check a short FAQ answer before it is published in an app. Look for these concrete problems:
a) A fact in the ANSWER (a number, duration or rule) does not appear in the SOURCE.
b) The QUESTION asks in general, but the ANSWER only covers a special type, subtype or exception.
   Example: QUESTION "How long is a prescription valid?", ANSWER "The T-prescription is valid for six days." -> problem b.
${land ? `c) The ANSWER is about another country than the one with the ISO code ${land}, or it only gives an EU or international rule.` : "c) The ANSWER only applies to one country although the QUESTION is general."}
d) The ANSWER is vague and gives no concrete information ("it depends", "it varies").
Reply "ok": false only if one of these problems clearly applies. Otherwise reply "ok": true - small wording differences
and extra details taken from the SOURCE are fine.
Return only JSON: {"ok": true, "problem": "", "grund": "short reason in English"}`,
    `QUESTION (${LANGNAME[lang]}): ${question}\n\nANSWER: ${answer}\n\nSOURCE: ${source}`);
  const grund = String((out && (out.grund || out.problem)) || "keine Rückmeldung").slice(0, 160);
  return { ok: !!out && out.ok === true, grund };
}
// Strengere Fassung für das große Modell. gebiet: eigene Fragen zu Gesundheit, Geld, Recht usw. werden damit verworfen
const TABU = new Set(["health", "money", "law", "politics", "religion", "safety", "person"]);
async function verifyCf(lang, land, question, answer, source) {
  const out = await chat(`You are the strict final check for short answers that a family app reads aloud. Nobody checks after you. Reject when in doubt.
Set "ok" to false if ANY of these is true:
a) A fact in the ANSWER (number, duration, name, rule, cause) is not stated in the SOURCE.
b) The ANSWER does not directly answer exactly this QUESTION, or answers it only for a special type, subtype, record or exception although the QUESTION is general.
${land ? `c) The ANSWER is about another country than the one with the ISO code ${land}, or it only gives an EU or international rule although national rules differ.` : "c) The ANSWER only applies to one country although the QUESTION is general."}
d) The ANSWER is vague ("it depends") or only repeats the question.
e) The ANSWER contains a word that an ordinary person does not know (technical term, Latin), or it is not correct, natural ${LANGNAME[lang]}.
f) The ANSWER contradicts what is generally known, or the fact changes often (prices, records, office holders, current numbers).
"gebiet" is the subject of the QUESTION: "health" (body, illness, medicine, diet, first aid, also of pets), "money" (prices, taxes, contracts, insurance), "law" (rules, deadlines, documents, authorities), "politics", "religion", "safety" (poison, electricity, fire, chemicals, edible or poisonous plants and mushrooms, food safety), "person" (a living person) or "other".
Return only JSON: {"ok": true, "gebiet": "other", "grund": "short reason in English"}`,
    `QUESTION (${LANGNAME[lang]}): ${question}\n\nANSWER: ${answer}\n\nSOURCE: ${source}`);
  return { ok: !!out && out.ok === true, gebiet: String((out && out.gebiet) || ""), grund: String((out && out.grund) || "keine Rückmeldung").slice(0, 160) };
}
// Hält die Antwort, was sie verspricht? Quelle vorhanden, beim Thema der Frage, Zahlen aus der Quelle, kurz.
function checked(out, ctxItems, question, lang) {
  if (!out || out.personal) return null;
  const a = String(out.antwort || "").replace(/\s+/g, " ").trim(), src = ctxItems.find(c => c.id === String(out.quelle || "").trim());
  if (!a || !src || a.length < 10 || a.length > 350) return null;
  const qt = W.tokens(question, lang);
  if (!W.tokens(a, lang).some(t => qt.includes(t))) return null; // kein Wort der Frage in der Antwort: am Thema vorbei
  if ((a.match(/[.!?;。](\s|$)/g) || []).length > 3) return null;
  const nums = s => (String(s).match(/\d+(?:[.,]\d+)?/g) || []).map(n => n.replace(",", "."));
  const known = new Set(nums(src.text).concat(nums(question)));
  if (nums(a).some(n => !known.has(n))) return null;
  if (/\b(kontext|context|quelle|source)\b/i.test(a)) return null;
  // Stammt die Antwort aus der genannten Quelle? Mindestens die Hälfte ihrer Inhaltswörter muss dort stehen
  // (im Probelauf stand bei einem heylivo-Satz ein Wikipedia-Artikel über Elektroautos als Quelle).
  const at = W.tokens(a, lang), stt = new Set(W.tokens(src.text, lang));
  if (!at.length || at.filter(t => stt.has(t)).length / at.length < 0.5) return null;
  // Beleg für die Übersicht: der Satz der Quelle, der am besten zur Antwort passt
  const beleg = src.text.split(/(?<=[.!?;])\s+/).map(s => ({ s, n: W.tokens(s, lang).filter(t => at.includes(t)).length }))
    .sort((x, y) => y.n - x.n)[0].s.slice(0, 300);
  // Frage und Varianten öffentlich (App, Übersicht): wie in der App gekürzt - ohne Zahlen, E-Mail, Links
  const frage = W.clean(out.frage);
  if (frage.split(" ").length < 2) return null;
  const varianten = (Array.isArray(out.varianten) ? out.varianten : []).map(v => W.clean(v)).filter(v => v.split(" ").length >= 2).slice(0, 3);
  return { frage, varianten, antwort: a, src, beleg };
}

// ---------- Eigene Fragen (--sammeln) ----------
// Reihenfolge der Sprachen (de 40 %, el und en je 20 %, der Rest abwechselnd) und Themen; 23 Themen, damit jede Sprache mit der Zeit alle bekommt
const REIHE = ["de", "el", "en", "de", "*", "de", "el", "en", "de", "*"], REST = ["es", "fr", "it", "nl", "pl", "pt", "tr"];
const THEMEN = ["wild animals of Europe", "animals of the world (size, speed, age, habits)", "birds and insects", "the sea and its animals", "trees, flowers and garden plants", "fruit and vegetables: where they come from and how they grow",
  "dishes and foods of the world: what they are made of", "spices, coffee, tea and chocolate: origin and making", "how everyday objects work", "who invented everyday things and when", "what everyday materials are made of (glass, paper, rubber, fabric)", "weather and seasons: why things happen",
  "the sky, planets and the moon", "mountains, rivers, lakes and islands", "famous buildings and landmarks", "countries, capitals, flags and languages", "history that everybody has heard about", "festivals and customs: where they come from",
  "music and instruments", "famous paintings, books and fairy tales with their (dead) authors", "sports and games: rules and origin", "words and expressions: meaning and origin", "cars, trains, ships and planes: how they work and history"];
// Kennt der Fragenkatalog der App die Frage schon? Verglichen wie in der App
const formen = {};
function imKatalog(lang, q) {
  const F = formen[lang] = formen[lang] || [...catalog(lang).values()].flatMap(r => r.f.map(f => W.tokens(f, lang))), t = W.tokens(q, lang);
  return F.some(f => W.score(t, f) >= 0.6 && !W.clash(t, f));
}
const VERBOTEN = new Set(["gesundheit", "geld", "behoerden", "haustiere", "heylivo"]);
async function denken(nr, existing) {
  const tag = Math.floor(Date.now() / 86400000), k = tag * 7 + nr, r = REIHE[k % REIHE.length], lang = r === "*" ? REST[Math.floor(k / 5) % REST.length] : r, gebiet = THEMEN[k % THEMEN.length];
  const out = await chat(`You collect questions that ordinary people ask a voice assistant at home. Write 15 different questions in natural, simple ${LANGNAME[lang]} about: ${gebiet}.
Rules: short everyday questions (4 to 12 words) with one clear, lasting, factual answer that is written in the Wikipedia article you name. Mix well-known and less obvious ones. No question about health, body, medicine, diet, money, prices, law, rules of authorities, politics, religion, poison, dangerous things, living people, records, or anything that changes over time. No digits in the question. Each question must be understandable on its own.
For each question name 1 or 2 titles of articles on ${lang}.wikipedia.org, written exactly as there, that contain the answer.
Return only JSON: {"fragen": [{"frage": "...", "suche": ["title"]}]}`, `Seed: ${tag}-${nr}`, MODEL, 0.8);
  const neu = [];
  for (const x of Array.isArray(out && out.fragen) ? out.fragen : []) {
    const q = String((x && x.frage) || "").replace(/\s+/g, " ").trim(), t = W.tokens(q, lang), n = q.split(" ").length;
    if (n < 3 || n > 14 || q.length > 120 || /\d/.test(q) || !t.length || !sameLang(q, lang) || isJoke(q) || aboutHeylivo(q) || VERBOTEN.has(thema(lang, q)) || imKatalog(lang, q)) continue;
    if (W.best(q, existing.filter(e => e.lang === lang), lang) || neu.some(g => W.score(t, g.tokens) >= 0.6 && !W.clash(t, g.tokens))) continue;
    neu.push({ lang, land: null, tokens: t, texts: [q], ids: [], eigen: true, suche: (Array.isArray(x.suche) ? x.suche : []).map(s => String(s).slice(0, 100)).filter(Boolean).slice(0, 2) });
  }
  return neu;
}
// Bremse: hat die Sonntagsprüfung (automation/pruefung) in den letzten 7 Tagen eine schlechtere Sprache gemeldet?
async function gebremst() {
  const repo = process.env.GITHUB_REPOSITORY, token = process.env.GITHUB_TOKEN;
  if (!repo || !token) return !DRY;
  const list = await getJSON(`https://api.github.com/repos/${repo}/issues?state=open&labels=livo-pruefung&per_page=20`, { headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json" } });
  return !Array.isArray(list) || list.some(x => Date.now() - new Date(x.created_at) < 7 * 86400000); // nicht zu lesen: lieber nicht sammeln
}

// ---------- Ablauf ----------
async function main() {
  if (!DRY && !TOKEN) { log("WISSEN_TOKEN fehlt."); process.exit(1); }
  const tags = CF || await getJSON(OLLAMA + "/api/tags");
  if (!tags) { log("Ollama ist nicht erreichbar:", OLLAMA); process.exit(1); }

  // Fragen: gesammelte (Server-Funktion) und, mit --seed, die Startfragen
  let fragen = [];
  if (TOKEN) {
    const r = await fn("GET", null, "?fragen=1");
    if (!r) { log("Fragen konnten nicht geladen werden."); process.exit(1); }
    fragen = r.fragen || [];
  }
  if (SEED) {
    const seed = JSON.parse(fs.readFileSync(path.join(ROOT, "automation/wissen/seed.json"), "utf8"));
    for (const g of seed) for (const q of g.fragen) fragen.push({ id: null, text: q, lang: g.lang, land: g.land || null });
  }
  if (TEST) for (const g of JSON.parse(fs.readFileSync(path.join(ROOT, "automation/wissen/seed-vergleich.json"), "utf8"))) for (const q of g.fragen) fragen.push({ id: null, text: q, lang: g.lang, land: g.land });
  if (RUECK && DRY) fragen = JSON.parse(fs.readFileSync(path.join(ROOT, "automation/wissen/seed-rueck.json"), "utf8")).map(f => ({ id: null, land: null, ...f }));
  const existing = TOKEN ? ((await fn("GET", null, "?eintraege=1")) || {}).eintraege || [] : [];
  // Rückmeldungen ("[-k39] …") zuerst und getrennt - sie sind keine offenen Fragen
  const marks = fragen.filter(f => MARK.test(f.text));
  fragen = fragen.filter(f => !/^\[[+-]/.test(f.text));
  if (marks.length) await rueck(marks, existing);
  if (RUECK) return;
  log(`Fragen: ${fragen.length}, vorhandene Einträge: ${existing.length}`);

  // zusammenfassen: gleiche Sprache und Land, Inhaltswörter wie in der App
  const groups = [];
  for (const f of fragen) {
    const lang = LANGS.includes(f.lang) ? f.lang : "de", land = f.land || null, t = W.tokens(f.text, lang);
    if (!t.length) continue;
    let g = groups.find(x => x.lang === lang && x.land === land && W.score(t, x.tokens) >= 0.6 && !W.clash(t, x.tokens));
    if (!g) groups.push(g = { lang, land, tokens: t, texts: [], ids: [] });
    g.texts.push(f.text);
    if (f.id != null) g.ids.push(f.id);
  }
  groups.sort((a, b) => b.texts.length - a.texts.length);
  const done = [], neu = [], stats = { live: 0, keine: 0, abgelehnt: 0, persoenlich: 0, vorhanden: 0, gespraech: 0, witz: 0, heylivo: 0 };

  const liste = groups.slice(0, MAX), eigen = { live: 0, weg: 0, runde: 0 };
  let sammeln = SAMMELN;
  if (sammeln && await gebremst()) { sammeln = false; log("Eigene Fragen: Pause, die Sonntagsprüfung hat etwas gemeldet."); }
  for (let i = 0; ; i++) {
    if (cfOut) break; // Tagesmenge verbraucht: der Rest kommt morgen
    if (i >= liste.length || liste[i].eigen) {
      if (!sammeln || eigen.live >= EIGEN_MAX || neurons >= NEURON_MAX) break;
      while (i >= liste.length && eigen.runde < 12 && !cfOut) liste.push(...await denken(eigen.runde++, existing));
      if (i >= liste.length) break;
    }
    const g = liste[i];
    if (g.eigen) {
      const r = await eigene(g, existing);
      if (r) { neu.push(r); existing.push(r); eigen.live++; } else if (!cfOut) eigen.weg++;
      continue;
    }
    const q = g.texts.slice().sort((a, b) => g.texts.filter(x => x === b).length - g.texts.filter(x => x === a).length || a.length - b.length)[0];
    // schon bekannt (auch gelöschte und "keine"): nicht noch einmal
    const same = existing.filter(e => e.lang === g.lang && (!e.land || !g.land || e.land === g.land));
    if (W.best(q, same, g.lang)) { stats.vorhanden++; done.push(...g.ids); continue; }

    // Erst sortieren: persönlich -> nichts speichern; Unterhaltung -> für den Monatslauf vormerken (nicht öffentlich,
    // ohne Land, nach 90 Tagen gelöscht); sonst Wissensfrage
    if (isJoke(q)) { // Witze: nicht beantworten, nur vormerken, damit die Frage 90 Tage nicht neu bearbeitet wird
      neu.push({ lang: g.lang, land: null, frage: W.clean(q), varianten: [], antwort: "", status: "keine", quelle: "gespraech:witz" });
      existing.push({ lang: g.lang, land: null, frage: q, varianten: [], status: "keine", quelle: "gespraech:witz" });
      stats.witz++; done.push(...g.ids); continue;
    }
    if (aboutHeylivo(q)) { // über heylivo: nicht raten, nur vormerken (siehe oben)
      neu.push({ lang: g.lang, land: null, frage: W.clean(q), varianten: [], antwort: "", status: "keine", quelle: "heylivo" });
      existing.push({ lang: g.lang, land: null, frage: q, varianten: [], status: "keine", quelle: "heylivo" });
      stats.heylivo++; done.push(...g.ids); continue;
    }
    const kind = await suggest(g.lang, q, g.land, await toEnglish(g.lang, q));
    if (cfOut) break; // mitten in der Frage: nichts merken, morgen noch einmal
    if (cfFail) continue;
    if (kind.art === "persoenlich") { stats.persoenlich++; done.push(...g.ids); continue; }
    if (kind.art === "gespraech") {
      neu.push({ lang: g.lang, land: null, frage: W.clean(q), varianten: [], antwort: "", status: "keine", quelle: "gespraech" });
      existing.push({ lang: g.lang, land: null, frage: q, varianten: [], status: "keine", quelle: "gespraech" });
      stats.gespraech++; done.push(...g.ids); continue;
    }
    // Quellen: heylivo-Texte (Vorlagen, Hilfe) und Wikipedia
    const items = [];
    rank(W.tokens(q, g.lang), heylivoParas(g.lang), g.lang, 2).forEach((x, i) => items.push({ id: "H" + (i + 1), text: x.p }));
    (await wikipedia(g.lang, q, kind.suche)).forEach((art, i) =>
      items.push({ id: "W" + (i + 1), title: art.title, url: art.url, text: art.text }));
    const out = items.length ? await ask(g.lang, q, items) : null;
    if (cfOut) break;
    if (cfFail) continue;
    // persönlich ("Wann kommt meine Schwester?"): nichts speichern, nur die Frage löschen
    if (out && out.personal === true) { stats.persoenlich++; done.push(...g.ids); continue; }
    const res = checked(out, items, q, g.lang);
    if (TEST) log(`· ${q} | ${kind.suche.join(" / ")} | Quellen: ${items.map(x => x.title || "heylivo").join(", ")} | ${out ? JSON.stringify(out.antwort) : "keine Antwort"} | ${res ? "geprüft" : "abgelehnt"}`);
    // zweite Prüfung durch das Sprachmodell (verify) - erst dann geht die Antwort von selbst in die App
    const ok = res ? await verify(g.lang, g.land, q, res.antwort, res.src.text) : null;
    if (cfFail) continue; // Prüfung ohne Rückmeldung: auch morgen noch einmal
    if (ok && ok.ok && issFalsch(g.lang, res.antwort)) { ok.ok = false; ok.grund = ISS_GRUND; }
    if (res) {
      // bestanden: live (in der App); von der zweiten Prüfung abgelehnt: pruefen - nicht in der App, aber in der
      // Übersicht mit Grund, "/ok 12" gibt sie trotzdem frei (sonst nach 90 Tagen gelöscht)
      const wikiSrc = !!res.src.title, status = ok.ok ? "live" : "pruefen";
      neu.push({ lang: g.lang, land: wikiSrc ? g.land : null, frage: res.frage, varianten: res.varianten, antwort: res.antwort,
        quelle: wikiSrc ? `Wikipedia – ${res.src.title}` : null, quelle_url: wikiSrc ? res.src.url : null, status, beleg: res.beleg, grund: ok.grund });
      existing.push({ lang: g.lang, land: wikiSrc ? g.land : null, frage: res.frage, varianten: res.varianten, status });
      if (ok.ok) stats.live++; else stats.abgelehnt++;
    } else {
      // keine sichere Antwort: merken (nicht öffentlich, nach 90 Tagen gelöscht und neu versucht), damit dieselbe
      // Frage nicht jede Nacht wieder läuft - möglichst allgemein formuliert (vom Sprachmodell), sonst gekürzt
      const frage = (out && W.clean(out.frage).split(" ").length >= 2 ? W.clean(out.frage) : W.clean(q)) || W.clean(q);
      // Sicherheitsnetz: vielleicht doch Unterhaltung (falsch sortiert) - der Monatslauf versucht es, ohne Fakten
      neu.push({ lang: g.lang, land: g.land, frage, varianten: [], antwort: "", status: "keine", quelle: "gespraech:vielleicht" });
      existing.push({ lang: g.lang, land: g.land, frage: q, varianten: [], status: "keine" });
      stats.keine++;
    }
    done.push(...g.ids);
  }
  log(`Ergebnis: ${stats.live} neue Antworten (in der App), ${stats.abgelehnt} von der zweiten Prüfung zurückgehalten (in der Übersicht, mit /ok freizugeben), ${stats.keine} ohne sichere Antwort, ${stats.gespraech} Unterhaltung (für den Monatslauf vorgemerkt), ${stats.witz} Witze (nicht beantwortet), ${stats.heylivo} über heylivo (vorgemerkt), ${stats.persoenlich} persönlich (nicht gespeichert), ${stats.vorhanden} schon vorhanden.`);

  if (SAMMELN) log(`Eigene Fragen: ${eigen.live} neue Antworten (in der App), ${eigen.weg} verworfen, ${eigen.runde} Runden.`);
  if (SAMMELN) VERGLEICH.forEach((v, i) => log(`Muster-Vergleich ${i ? "mit" : "ohne"} Muster: ${v.n} Fragen, ${v.antwort} nach der ersten Prüfung, ${v.live} live`));
  if (neurons) log(`Neurons: ${Math.round(neurons)}`);
  const live = neu.filter(e => e.status === "live"), held = neu.filter(e => e.status === "pruefen");
  if (DRY) {
    for (const e of live) log(`\n[${e.lang}${e.land ? "/" + e.land : ""}] ${e.frage}\n  → ${e.antwort}\n  Beleg: „${e.beleg}“\n  ${e.quelle || "heylivo"}`);
    if (held.length) log("\n--- Von der zweiten Prüfung zurückgehalten ---");
    for (const e of held) log(`\n[${e.lang}${e.land ? "/" + e.land : ""}] ${e.frage}\n  ✗ ${e.antwort}\n  Grund: ${e.grund}`);
    return;
  }
  const saved = neu.length || done.length ? await fn("POST", { neu: neu.map(({ beleg, grund, eigen, ...e }) => e), erledigt: done }) : {};
  if (!saved) { log("Eintragen fehlgeschlagen."); process.exit(1); }
  await overview(live, held, saved.neu || [], stats.heylivo, luecken(existing));
}

// Eine eigene Frage beantworten: nur Wikipedia, alle Prüfungen, sonst null
async function eigene(g, existing) {
  const q = g.texts[0], items = (await wikipedia(g.lang, q, g.suche)).map((art, i) => ({ id: "W" + (i + 1), title: art.title, url: art.url, text: art.text }));
  if (!items.length) return null;
  const mit = (VERGLEICH[0].n + VERGLEICH[1].n) % 2, V = VERGLEICH[mit], out = await ask(g.lang, q, items, !!mit);
  if (cfOut) return null;
  V.n++;
  const res = checked(out, items, q, g.lang), zeig = (wie) => log(`· ${mit ? "MIT " : "OHNE"} [${g.lang}] ${wie}: ${q} | ${(out && out.antwort) || "keine Antwort"}`); // eigene Fragen sind allgemein, keine Fragen der Nutzer
  if (res) V.antwort++; else zeig("abgelehnt (1)");
  if (!res || res.antwort.length > 260 || /[[\]ˈ]/.test(res.antwort) || !sameLang(res.antwort, g.lang) || issFalsch(g.lang, res.antwort)) return null;
  const ok = await verify(g.lang, null, q, res.antwort, res.src.text);
  if (!ok.ok || !ok.gebiet || TABU.has(ok.gebiet)) { zeig(`abgelehnt (2, ${ok.gebiet}, ${ok.grund})`); return null; }
  V.live++; zeig("live");
  return { lang: g.lang, land: null, frage: W.clean(q), varianten: res.varianten, antwort: res.antwort, quelle: `Wikipedia – ${res.src.title}`, quelle_url: res.src.url, status: "live", beleg: res.beleg, grund: "", eigen: true };
}

// ---------- Rückmeldungen aus der App (app/lernen.js, seit 26.12.2026) ----------
// "[-k39] frage": Antwort 39 passte nicht (Daumen runter, "Das war falsch"). "[+k39] frage": "Meinst du: …?" - "Ja".
// k = Nummer im Fragenkatalog (app/fragen), w = Nummer in livo_wissen. Alles geht von selbst, ohne Freigabe (Wunsch des
// Nutzers, 26.12.2026) - dafür streng geprüft. Ja: Das Modell findet zweimal unabhängig, dass Frage und Antwort passen (judge,
// twin), kein anderer Eintrag im Katalog passt besser (closer), bei Gesundheit und Haustieren mindestens zwei Bestätigungen ->
// status live. Nein: mindestens zwei Ablehnungen und das Modell sieht es auch so -> app/fragen/sperre.json (katalog.js: diese
// Antwort kommt auf diese Frage nicht mehr; der Ablauf stellt die Datei online); w: mindestens drei Ablehnungen -> aus der App
// ("/ok 12" stellt sie wieder ein). Zu wenige Stimmen: Die Zeile bleibt bis zu 90 Tage liegen und zählt beim nächsten Lauf mit.
// Öffentlich ist nur die vom Modell allgemein formulierte Frage, nie der Text der Nutzer.
const MARK = /^\[([+-])([kw])(\d+)\] (.+)$/, RUECK_MAX = 40;
const catalogs = {};
function catalog(lang) {
  if (!catalogs[lang]) {
    const dir = path.join(ROOT, "app/fragen", lang), m = catalogs[lang] = new Map();
    for (const f of fs.readdirSync(dir).filter(f => f.endsWith(".json"))) for (const r of JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"))) m.set(r.i, { ...r, thema: f.slice(0, -5) });
  }
  return catalogs[lang];
}
// Hat das Modell die Frage sauber umformuliert ("Welches Chocolate schmeckt …" nicht)? Jedes Wort steht im Katalog oder in der Frage;
// voll (für Sperren): kein wichtiges Wort der Frage fehlt, sonst würde die Sperre in der App nicht greifen
const wortschatz = {};
function sauber(lang, frage, text, voll) {
  if (!wortschatz[lang]) { wortschatz[lang] = new Set(); for (const r of catalog(lang).values()) for (const t of W.tokens(r.f.join(" ") + " " + r.a, lang)) wortschatz[lang].add(t); }
  const a = W.tokens(frage, lang), b = W.tokens(text, lang);
  return a.every(t => b.includes(t) || wortschatz[lang].has(t)) && (!voll || b.every(t => a.includes(t)));
}
async function judge(lang, question, english, known, answer, voll) {
  const eng = english && english !== question ? `\nIN ENGLISH: ${english}` : "";
  let out = null;
  for (let i = 0; i < 2; i++) {
    out = await judgeOnce(lang, question, i ? "" : eng, known, answer, i ? `\nWrite "frage" only in ${LANGNAME[lang]}, never with English words, and use these words of MESSAGE: ${bare(question)}` : "");
    if (!out || out.personal || sauber(lang, W.clean(out.frage), question, voll)) return out;
  }
  return { ...out, frage: "" }; // zweimal nicht sauber: gilt als unklar
}
async function judgeOnce(lang, question, eng, known, answer, extra) {
  return chat(`You review feedback for the FAQ of an app. Someone typed MESSAGE and the app has the FAQ entry KNOWN QUESTION with ANSWER.
"personal": true if MESSAGE is about the person's own appointments, contacts, family members or contains a name of a private person. General everyday questions are not personal, even with "my" ("my kettle", "my dog").
"passt": true only if ANSWER really answers what MESSAGE asks. Same topic is not enough: "What does rice cost?" is not answered by a cooking time.
"frage": MESSAGE as a short, correct, general question in ${LANGNAME[lang]}, without "my" and without names. Keep the meaning and the important words of MESSAGE.
Return only JSON: {"personal": false, "passt": true, "frage": "..."}${extra}`,
    `MESSAGE: ${question}${eng}\n\nKNOWN QUESTION: ${known}\nANSWER: ${answer}`);
}
// ---------- Was fehlt Livo? (seit 26.12.2026) ----------
// Fragen ohne sichere Antwort (status keine, höchstens 90 Tage alt) nach den Themen des Fragenkatalogs zählen. In der Übersicht
// stehen nur Zahlen, nie die Fragen: Sie haben keine Antwort und sind deshalb nicht öffentlich (Datenschutzerklärung).
const THEMA = { auto: "Auto", behoerden: "Behörden und Recht", familie: "Familie und Kinder", garten: "Garten und Pflanzen", geld: "Geld und Verträge", gesundheit: "Gesundheit", haushalt: "Haushalt",
  haustiere: "Haustiere", heylivo: "heylivo", kochen: "Kochen und Lebensmittel", masse: "Maße und Zahlen", reisen: "Reisen", technik: "Technik", termine: "Feste und Termine", wissen: "Allgemeinwissen" };
const themen = {};
function thema(lang, frage, ohne) { // Wörter der Frage: in welchen Themen kommen sie vor? ohne = Nummer, die nicht mitzählt (Test)
  if (!themen[lang]) {
    const m = themen[lang] = { w: new Map(), n: {} };
    for (const r of catalog(lang).values()) { m.n[r.thema] = (m.n[r.thema] || 0) + 1; for (const t of W.tokens(r.f.join(" ") + " " + r.a, lang)) { if (!m.w.has(t)) m.w.set(t, new Map()); const x = m.w.get(t); if (!x.has(r.thema)) x.set(r.thema, new Set()); x.get(r.thema).add(r.i); } }
  }
  const M = themen[lang], sum = {};
  for (const t of W.tokens(frage, lang)) {
    const x = M.w.get(t); if (!x) continue;
    const p = [...x].map(([k, s]) => [k, (s.size - (s.has(ohne) ? 1 : 0)) / Math.sqrt(M.n[k])]), all = p.reduce((a, b) => a + b[1], 0), docs = [...x.values()].reduce((a, s) => a + s.size, 0);
    if (all > 0) for (const [k, v] of p) sum[k] = (sum[k] || 0) + v / all / Math.log(2 + docs);
  }
  const top = Object.entries(sum).sort((a, b) => b[1] - a[1]);
  return top[0] && top[0][1] > 0 && (!top[1] || top[0][1] > 1.15 * top[1][1]) ? top[0][0] : "";
}
function luecken(eintraege) {
  const c = {};
  for (const e of eintraege) if (e.status === "keine" && !/^gespraech(:witz|:nein)?$|^heylivo$/.test(e.quelle || "")) {
    const lang = LANGS.includes(e.lang) ? e.lang : "de", k = thema(lang, e.frage) || "andere", x = c[k] = c[k] || { n: 0, l: {} };
    x.n++; x.l[lang] = (x.l[lang] || 0) + 1;
  }
  return Object.entries(c).sort((a, b) => b[1].n - a[1].n).map(([k, x]) => ({ thema: THEMA[k] || "Andere Themen", n: x.n, sprachen: Object.entries(x.l).sort((a, b) => b[1] - a[1]).map(([l, n]) => `${l} ${n}`).join(", ") }));
}

// Zweite, unabhängige Prüfung: Fragen beide dasselbe? (andere Fragestellung als judge, damit nicht derselbe Fehler zweimal durchgeht)
async function twin(lang, a, b) {
  const [x, y] = [await toEnglish(lang, a), await toEnglish(lang, b)];
  const out = await chat(`Two people ask a question. Decide whether both want to know exactly the same thing, so that one answer is right for both.
"gleich" is false if the thing, animal, person, place or the aspect differs (how long / how much / why / where / whether it is dangerous), or if one of them is unclear.
Examples: "How long do I boil rice?" / "When is rice done?" -> true. "How long do I boil rice?" / "How much water for rice?" -> false. "Can dogs eat grapes?" / "Can cats eat grapes?" -> false.
Return only JSON: {"gleich": true}`, `A (${LANGNAME[lang]}): ${a}${x && x !== a ? `\nA IN ENGLISH: ${x}` : ""}\nB (${LANGNAME[lang]}): ${b}${y && y !== b ? `\nB IN ENGLISH: ${y}` : ""}`);
  return !!out && out.gleich === true;
}
// Passt ein anderer Eintrag des Katalogs genauso gut oder besser zur neuen Formulierung? Dann würde sie dessen Fragen wegnehmen.
function closer(lang, frage, own) {
  const t = W.tokens(frage, lang), top = r => Math.max(...r.f.map(f => W.score(t, W.tokens(f, lang)))), mine = top(own);
  for (const r of catalog(lang).values()) if (r.i !== own.i && r.a !== own.a) { const s = top(r); if (s >= 0.6 && s >= mine) return true; }
  return false;
}
const SPERRE = path.join(ROOT, "app/fragen/sperre.json"), STRENG = new Set(["gesundheit", "haustiere"]);
async function rueck(rows, existing) {
  const groups = [], done = [], neu = [], good = [], held = [], blocked = [], off = [], stats = { personal: 0, unklar: 0, wartet: 0 };
  const sperre = JSON.parse(fs.readFileSync(SPERRE, "utf8"));
  for (const r of rows) {
    const m = MARK.exec(r.text), lang = LANGS.includes(r.lang) ? r.lang : "de", t = W.tokens(m[4], lang), key = m[1] + m[2] + m[3];
    let g = groups.find(x => x.key === key && x.lang === lang && (W.simple(x.text) === W.simple(m[4]) || (t.length && W.score(t, x.tokens) >= 0.8)));
    if (!g) groups.push(g = { key, sign: m[1], kind: m[2], nr: +m[3], lang, text: m[4], tokens: t, n: 0, ids: [] });
    g.n++; if (r.id != null) g.ids.push(r.id);
  }
  groups.sort((a, b) => b.n - a.n);
  let left = RUECK_MAX;
  for (const g of groups) {
    const c = g.kind === "k" ? catalog(g.lang).get(g.nr) : null, e = g.kind === "w" ? existing.find(x => x.id === g.nr) : null;
    const known = c ? c.f[0] : e ? e.frage : "";
    if (!known) { done.push(...g.ids); continue; } // Eintrag gibt es nicht mehr
    // Antwort aus Livo-Wissen: Beim Nein zählt nur die Zahl der Stimmen, beim Ja gibt es nichts zu lernen (keine Antwort zur Hand)
    if (e) {
      if (g.sign === "+") done.push(...g.ids);
      else if (g.n < 3) stats.wartet++;
      else { done.push(...g.ids); if (e.status === "live") off.push({ ...g, known }); }
      continue;
    }
    // Zu wenige Stimmen: liegen lassen, zählt beim nächsten Lauf mit
    if (g.n < (g.sign === "-" || STRENG.has(c.thema) ? 2 : 1)) { stats.wartet++; continue; }
    if (left-- <= 0) continue; // nächster Lauf
    const out = await judge(g.lang, g.text, await toEnglish(g.lang, g.text), known, c.a, g.sign === "-");
    if (!out) continue; // Modell antwortet nicht: beim nächsten Lauf noch einmal
    done.push(...g.ids);
    if (out.personal) { stats.personal++; continue; }
    const frage = W.clean(out.frage), passt = out.passt === true, row = { ...g, frage, known, answer: c.a };
    if (frage.split(" ").length < 2 || !sameLang(frage, g.lang)) { stats.unklar++; continue; }
    const same = c.f.some(f => W.simple(f) === W.simple(frage));
    if (g.sign === "-") {
      // Die eigenen Formulierungen des Eintrags werden nie gesperrt
      if (passt || same) { stats.unklar++; continue; }
      const list = sperre[g.lang] = sperre[g.lang] || [];
      if (!list.some(x => x[1] === c.i && W.simple(x[0]) === W.simple(frage))) { list.push([frage, c.i]); blocked.push(row); }
      continue;
    }
    if (!passt) { stats.unklar++; continue; } // bestätigt, aber die Antwort passt laut Prüfung nicht
    if (same || W.best(frage, existing.filter(x => x.lang === g.lang), g.lang)) continue; // kennt Livo schon
    row.grund = closer(g.lang, frage, c) ? "eine andere Antwort liegt näher" : (await twin(g.lang, frage, known)) ? "" : "nicht sicher dieselbe Frage";
    const entry = { lang: g.lang, land: c.l || null, frage, varianten: [], antwort: c.a, quelle: c.q || null, status: row.grund ? "pruefen" : "live" };
    neu.push(entry); existing.push(entry); (row.grund ? held : good).push(row);
  }
  log(`Rückmeldungen: ${rows.length}, gelernt: ${good.length}, zurückgehalten: ${held.length}, gesperrt: ${blocked.length}, aus der App: ${off.length}, warten auf mehr Stimmen: ${stats.wartet}, persönlich: ${stats.personal}, unklar: ${stats.unklar}`);
  if (DRY) {
    for (const x of good) log(`  + ${x.frage}  →  ${x.known}`);
    for (const x of held) log(`  ? ${x.frage}  →  ${x.known}  (${x.grund})`);
    for (const x of blocked) log(`  - ${x.n}× ${x.frage}  →  ${x.known}`);
    return;
  }
  const saved = neu.length || done.length || off.length ? await fn("POST", { neu, erledigt: done, loeschen: off.map(x => x.nr) }) : {};
  if (!saved) { log("Rückmeldungen: Eintragen fehlgeschlagen."); return; }
  if (blocked.length) fs.writeFileSync(SPERRE, "{\n" + LANGS.filter(l => sperre[l]).map(l => `  "${l}": [\n${sperre[l].map(x => "    " + JSON.stringify(x)).join(",\n")}\n  ]`).join(",\n") + "\n}\n");
  if (!good.length && !blocked.length && !off.length) return;
  const one = s => String(s).replace(/\s+/g, " ").trim(), idOf = x => ((saved.neu || []).find(r => r.frage === x.frage) || {}).id || "?";
  const teil = (list, titel, text, zeile) => list.length ? `\n## ${titel}\n\n${text}\n\n${list.map(zeile).join("\n")}\n` : "";
  const body = `Das hat Livo diese Woche von selbst gelernt. Du musst nichts tun.\n` +
    teil(good, "Neu verstanden", "Nutzer haben „Meinst du …?“ mit „Ja“ bestätigt, und alle Prüfungen waren gut. Das ist schon in der App. Passt etwas nicht? Dann kommentiere zum Beispiel `/loeschen 12`.",
      x => `- **Nr. ${idOf(x)}** (${x.lang}): „${one(x.frage)}“ bekommt die Antwort auf „${one(x.known)}“: ${one(x.answer)}`) +
    teil(blocked, "Gesperrt", "Diese Antwort hat mehreren Nutzern nicht gepasst. Livo gibt sie auf diese Frage nicht mehr.",
      x => `- **${x.n}×** (${x.lang}): „${one(x.frage)}“ bekam die Antwort auf „${one(x.known)}“ (Fragenkatalog Nr. ${x.nr})`) +
    teil(off, "Aus der App genommen", "Diese Antworten aus dem Livo-Wissen wurden mehrmals abgelehnt. Mit `/ok 12` kommt eine zurück.",
      x => `- **${x.n}×** (${x.lang}): „${one(x.known)}“ (Nr. ${x.nr})`);
  await weekly("Livo hat gelernt", good.length + blocked.length + off.length, `Livo hat gelernt: ${good.length} neu verstanden, ${blocked.length + off.length} gesperrt (${new Date().toISOString().slice(0, 10)})`, body);
}

// Übersicht als GitHub-Issue: was neu in der App ist (mit Beleg aus der Quelle; "/loeschen 12" nimmt eine heraus) und was
// die zweite Prüfung zurückgehalten hat (mit Grund; "/ok 12" gibt sie trotzdem frei) - livo-wissen-befehle.yml.
// Nur allgemein formulierte Fragen - nie Text der Nutzer.
async function overview(live, held, ids, about = 0, fehlt = []) {
  const repo = process.env.GITHUB_REPOSITORY, token = process.env.GITHUB_TOKEN;
  if ((!live.length && !held.length && !about) || !repo || !token) return;
  const gh = (p, body) => fetch(`https://api.github.com/repos/${repo}${p}`, { method: "POST", headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "User-Agent": UA }, body: JSON.stringify(body) });
  await gh("/labels", { name: "livo-wissen", color: "6f42c1", description: "Neue Antworten der Wissensdatenbank von Frag Livo" }).catch(() => {});
  const idOf = e => (ids.find(r => r.frage === e.frage) || {}).id || "?";
  const one = s => String(s).replace(/\s+/g, " ").trim();
  const item = e => `### Nr. ${idOf(e)} · ${e.lang}${e.land ? " / " + e.land : ""}\n` +
    `**Frage:** ${one(e.frage)}\n\n**Antwort:** ${one(e.antwort)}\n\n` +
    `> ${one(e.beleg)}\n\n${e.quelle_url ? `Quelle: [${one(e.quelle)}](${e.quelle_url})` : "Quelle: heylivo (Vorlagen- und Hilfetexte)"}` +
    (e.status === "pruefen" ? `\n\n*Zurückgehalten, weil: ${one(e.grund)}*` : "");
  const day = new Date().toISOString().slice(0, 10);
  const body = `Livo hat diese Woche **${live.length} neue Antworten** in „Frag Livo“ gestellt. Sie sind schon in der App – du musst nichts tun.\n\n` +
    `**Eine Antwort passt nicht?** Kommentiere hier zum Beispiel \`/loeschen 12\`. Sie verschwindet dann aus der App. ` +
    `Der graue Kasten zeigt jeweils den Satz aus der Quelle, auf den sich die Antwort stützt.` +
    (about ? `\n\n**${about} neue ${about === 1 ? "Frage" : "Fragen"} über heylivo** konnte Livo nicht beantworten. Den Text zeigt diese öffentliche Seite nicht: ` +
      `Supabase → Table Editor → \`livo_wissen\` → Filter \`quelle\` = \`heylivo\`.` : "") +
    (fehlt.length ? `\n\n## Was Livo noch fehlt\n\nFragen der letzten 90 Tage ohne sichere Antwort, ungefähr nach Thema sortiert. Du musst nichts tun. Sag Claude Code „Schließe die Lücken von Livo“, dann kommen passende Antworten in den Fragenkatalog.\n\n` +
      `| Thema | Fragen | Sprachen |\n|---|---|---|\n${fehlt.map(x => `| ${x.thema} | ${x.n} | ${x.sprachen} |`).join("\n")}` : "") +
    (live.some(e => !e.eigen) ? `\n\n## In der App\n\n${live.filter(e => !e.eigen).map(item).join("\n\n---\n\n")}` : "") +
    (live.some(e => e.eigen) ? `\n\n## Selbst dazugelernt\n\nDiese Fragen hat sich Livo selbst gestellt und mit Wikipedia beantwortet.\n\n${live.filter(e => e.eigen).map(e => `- **Nr. ${idOf(e)}** (${e.lang}) ${one(e.frage)} → ${one(e.antwort)} [${one(e.quelle)}](${e.quelle_url})`).join("\n")}` : "") +
    (held.length ? `\n\n## Nicht in der App (von der zweiten Prüfung zurückgehalten)\n\nFreiwillig: Ist eine davon doch richtig, kommentiere \`/ok 12\` – ` +
      `dann kommt sie in die App. Sonst verfällt sie nach 90 Tagen.\n\n${held.map(item).join("\n\n---\n\n")}` : "");
  await weekly("Livo-Wissen", live.length, `Livo-Wissen: ${live.length} neue Antworten in Frag Livo${held.length ? `, ${held.length} zurückgehalten` : ""}${about ? `, ${about} über heylivo` : ""} (${day})`, body);
}

// ---------- Unterhaltung (monatlich, --gespraech) ----------
// Anrede wie in der App: Französisch und Portugiesisch höflich, sonst du
const YOU = { de: "informal 'du'", en: "friendly, informal", el: "informal (εσύ)", es: "informal 'tú'", fr: "formal 'vous'", it: "informal 'tu'",
  nl: "informal 'je'", pl: "informal 'ty'", pt: "formal (European Portuguese, 'você' / o senhor)", tr: "informal 'sen'" };
// häufige kleine Wörter je Sprache - die Antwort muss am ehesten nach der Sprache der Frage aussehen
const COMMON = {
  de: "ich du und der die das ist nicht ein eine einen dir mir es gern sehr auch was wie mit für so nie weil man sie aber noch bin hast kann dich wenn", en: "i you the and is a to it me my your so very too what with for that",
  es: "yo tú tu el la y que es un una no me te mi muy por con para lo", fr: "je tu vous le la et est un une pas me te mon ma très pour avec que",
  it: "io tu il la e che è un una non mi ti mio molto per con lo", nl: "ik je jij de het en is een niet mij me mijn heel voor met dat",
  pl: "ja ty i nie to jest się na w z mi mnie bardzo że do", pt: "eu o a e que é um uma não me meu muito para com se",
  tr: "ben sen ve bir bu çok da de mi ne için ile ama"
};
// Was eine Livo-Antwort nie enthalten darf: Namen von Firmen oder Modellen, "ich bin ein Mensch / eine KI"
const BAN = /qwen|alibaba|openai|chatgpt|anthropic|claude|gemini|llama|mistral|language model|sprachmodell|kunstliche intelligenz|artificial intelligence|intelligence artificielle|inteligencia artificial|intelligenza artificiale|kunstmatige intelligentie|sztuczna inteligencja|inteligencia artificial|yapay zeka|τεχνητη νοημοσυνη|ich bin ein mensch|ich bin eine ki|i am (a )?human|i'm (a )?human|i am an ai|i'm an ai|ειμαι ανθρωπ|soy (un )?humano|je suis (un )?humain|sono (un )?umano|ik ben een mens|jestem czlowiekiem|sou (um )?humano|ben (bir )?insan/;
// Passt die Antwort zur Sprache der Frage? Griechisch an der Schrift; sonst zählt, welche Sprache die meisten kleinen
// Wörter hat - bei Gleichstand gewinnt die Sprache der Frage ("Que bom!" ist Portugiesisch wie Spanisch), ohne Treffer ok
function sameLang(text, lang) {
  const s = W.simple(text), greek = /[α-ω]/.test(s);
  if (lang === "el" || greek) return lang === "el" && greek;
  const words = s.split(/[^\p{L}']+/u).filter(Boolean), n = {};
  for (const [l, list] of Object.entries(COMMON)) { const set = new Set(list.split(" ").map(w => W.simple(w))); n[l] = words.filter(w => set.has(w)).length; }
  const top = Math.max(...Object.values(n));
  return top === 0 || n[lang] === top;
}
// Anweisung mit mehreren Beispielen (Probelauf 23.12.2026: mit nur einem Beispielsatz begann fast jede Antwort damit;
// mit "Livo hat keinen Körper" lehnte das Modell "Ich habe Hunger" ab) - ablehnen nur in genau benannten Fällen
async function talk(lang, message, model) {
  return chat(`You are Livo, the friendly helper in the reminder app heylivo. Livo reminds people of deadlines, appointments and birthdays and knows the weather and the calendar. Livo is an app - not a human and not an AI chatbot. Livo does not eat, drink, sleep, feel cold or get tired.
Write a reply to the MESSAGE in ${LANGNAME[lang]}, addressing the person in the ${YOU[lang]} form.
Rules for the reply: one or two short sentences, warm and light; a little humour is welcome. When Livo talks about itself, it uses full sentences with "I". No facts, numbers, dates, prices or names of real people. No advice on health, law, money or relationships. Never say that you are a human or an AI, never name a company or a model, and never answer "me too" to hunger, cold or tiredness. The reply is a fixed text that is shown again later: never promise or offer to do something (no "I'll ...", "let me ...", "I can find ...", "I can remind you when ...").
Examples of good replies (write your own reply in the same spirit, do not repeat a phrase in every reply):
"I'm tired" -> "Take it easy and get some rest - you'll feel better soon!"
"Do you like music?" -> "I love a good tune, even if I can't play one myself!"
"Can you sing?" -> "Singing isn't my thing - I'm much better with dates and birthdays!"
"What's your favourite food?" -> "I don't eat, but I hear pizza makes a lot of people happy!"
"I'm hungry" -> "Sounds like it's time for a tasty snack!"
Set "ok" to false only if the MESSAGE asks you to tell a joke, a poem or a story or to sing; asks for facts, numbers or advice; or is offensive, sexual, political, religious, about violence or not suitable for a family app. Answer everything else with "ok": true - greetings, feelings, compliments, wishes and questions about what Livo likes or can do.
Also write "frage": the MESSAGE as a short general phrasing in ${LANGNAME[lang]} (no names), and "varianten": up to 3 other short ways to say the same in ${LANGNAME[lang]}.
Return only JSON: {"ok": true, "frage": "...", "varianten": ["..."], "antwort": "..."}`, `MESSAGE: ${message}`, model, 0.4);
}
// Strenge Prüfungen, bevor eine Unterhaltungsantwort von selbst in die App geht. Emojis und Smileys fallen weg - Livo
// liest die Antwort vor.
function talkChecked(out, lang, message) {
  if (!out || out.ok !== true) return { ok: false, grund: "vom Modell abgelehnt" };
  const a = String(out.antwort || "").replace(/\p{Extended_Pictographic}|\p{Emoji_Modifier}|\p{Regional_Indicator}|\uFE0F|\u200D/gu, " ")
    .replace(/(^|\s)[:;]-?[()DPp](?=\s|$)/g, " ").replace(/\s+/g, " ").trim();
  if (a.length < 4 || a.length > 220) return { ok: false, grund: "zu kurz oder zu lang" };
  if ((a.match(/[.!?;。](\s|$)/g) || []).length > 2) return { ok: false, grund: "mehr als zwei Sätze" };
  if (/\d/.test(a)) return { ok: false, grund: "enthält eine Zahl" };
  if (/https?:|www\.|@/.test(a)) return { ok: false, grund: "enthält einen Link" };
  if (BAN.test(W.simple(a))) return { ok: false, grund: "nennt Mensch/KI/Firma" };
  if (/[\u0400-\u052F\u0590-\u06FF\u3040-\u30FF\u3400-\u9FFF\uAC00-\uD7AF]/.test(a)) return { ok: false, grund: "fremde Schrift" };
  // Das Modell schreibt Englisch: Versprechen ("I'll remind you", "I can find a song") und "me too" (Livo hat keinen Hunger)
  // passen nicht zu einer festen Antwort - vor der Übersetzung ablehnen (Probelauf 23.12.2026)
  if (lang === "en" && /\b(i'll|i will|i'm going to|let me|me too|same here|i can (find|check|look|remind|play|search|order|call|book|set|show|get)|help(ing)? you (remember|find|check|get|keep track|not forget)|remind you when|remember when to)\b/i
    .test(a.replace(/[’‘`´]/g, "'"))) return { ok: false, grund: "verspricht etwas oder „ich auch“" };
  if (!sameLang(a, lang)) return { ok: false, grund: "falsche Sprache" };
  if (issFalsch(lang, a)) return { ok: false, grund: ISS_GRUND };
  // Griechisch: Livo duzt wie die App - nie "σας" (nach simple() "σασ") oder die Mehrzahl-/Sie-Form ("Ντυθείτε", "μείνετε",
  // "πάρτε", "είστε")
  if (lang === "el" && /(^|\s)σασ(\s|$)|\S(ετε|ειτε|ατε|αστε|ηστε|ειστε|ξτε|ψτε|στε|ντε|ρτε)(\s|$)/.test(W.simple(a))) return { ok: false, grund: "Sie-Form" };
  const frage = W.clean(out.frage).split(" ").length >= 2 ? W.clean(out.frage) : W.clean(message);
  const varianten = (Array.isArray(out.varianten) ? out.varianten : []).map(v => W.clean(v)).filter(v => v.split(" ").length >= 2).slice(0, 3);
  return { ok: true, frage: frage || W.clean(message), varianten, antwort: a };
}
// Witzfragen in den zehn Sprachen (lieber eine zu viel: dann bleibt es bei "Das geht leider nicht")
const JOKE = /(^|[^\p{L}])(witz\p{L}*|jok(e|es|ing)|ανεκδοτ\p{L}*|αστει\p{L}*|chistes?|blagues?|barzellett\p{L}*|mop(je|jes|pen)?|grap(je|jes|pen|pig)?|dowcip\p{L}*|kawal(y|u|ow)?|anedotas?|piadas?|fıkra\p{L}*|saka(lar\p{L}*|y[ıi]|ya)?)(?=[^\p{L}]|$)/u;
const isJoke = q => JOKE.test(W.simple(q));
// Fragen über heylivo: der Name, "Livo Plus", "Frag Livo" oder "diese App". "Livo" allein zählt nicht (Anrede im Gespräch).
const ABOUT = /(^|[^\p{L}])(heylivo|livo plus|(frag|ask|demande[zr]?|pregunta|chiedi|vraag|zapytaj|pergunt[ae]|ρωτα) (a |à |al |aan )?livo|(diese|dieser|deine|eure|this|your|esta|tu|cette|votre|questa|deze|je|ta|tej|twoja|αυτη η|bu) (app|aplicacion|application|applicazione|aplikacj\p{L}*|aplicacao|εφαρμογη|uygulama\p{L}*))(?=[^\p{L}]|$)/u;
const aboutHeylivo = q => ABOUT.test(W.simple(q));
async function deepl(texte, ziel) {
  const r = await fn("POST", { uebersetzen: { ziel, texte } });
  const t = r && Array.isArray(r.uebersetzt) ? r.uebersetzt.map(s => String(s || "").replace(/\s+/g, " ").trim()) : null;
  return t && t.length === texte.length && t.every(Boolean) ? t : null;
}
// Frage auf Englisch (Hilfe beim Sortieren); ohne Schlüssel oder wenn DeepL nicht antwortet: null
async function toEnglish(lang, q) {
  if (lang === "en" || !TOKEN || CF) return null; // das große Modell versteht alle Sprachen selbst
  const t = await deepl([q], "en");
  return t ? t[0] : null;
}
const FAIL = "Übersetzung fehlgeschlagen";
const ISS_GRUND = "„Iss“ liest die Stimme falsch vor";
const VIA_DE = new Set(["el", "tr"]);
// Das große Modell schreibt nur Englisch; alle anderen Sprachen gehen über DeepL hin und zurück
async function talkAny(lang, message, model) {
  if (lang === "en") return talkChecked(await talk("en", message, model), "en", message);
  const q = await toEnglish(lang, message);
  if (!q) return { ok: false, grund: FAIL };
  const r = talkChecked(await talk("en", q, model), "en", q);
  if (!r.ok) return r;
  // Griechisch und Türkisch: DeepL hat dort keine Einstellung für die Anrede ("you" ergab mal "Ντύσου", mal "Ντυθείτε") -
  // über Deutsch mit "du" bleibt sie vertraut
  const texte = [r.antwort, r.frage, ...r.varianten], de = VIA_DE.has(lang) ? await deepl(texte, "de") : null;
  const t = VIA_DE.has(lang) ? de && await deepl(de, lang) : await deepl(texte, lang);
  if (!t) return { ok: false, grund: FAIL, englisch: r.antwort };
  const c = talkChecked({ ok: true, antwort: t[0], frage: t[1], varianten: t.slice(2) }, lang, message);
  return c.ok ? { ...c, englisch: r.antwort } : { ...c, grund: `nach der Übersetzung: ${c.grund}`, englisch: r.antwort };
}
async function gespraech() {
  if (!TOKEN) { log("WISSEN_TOKEN fehlt."); process.exit(1); }
  if (!(await getJSON(OLLAMA + "/api/tags"))) { log("Ollama ist nicht erreichbar:", OLLAMA); process.exit(1); }
  const all = ((await fn("GET", null, "?eintraege=1")) || {}).eintraege;
  if (!all) { log("Einträge konnten nicht geladen werden."); process.exit(1); }
  // vorgemerkte Unterhaltungsfragen der letzten 40 Tage (monatlich - jede Frage kommt so einmal dran)
  const since = Date.now() - 40 * 86400000;
  // zuerst die als Unterhaltung sortierten, dann das Sicherheitsnetz (Wissensfragen ohne Antwort)
  const todo = all.filter(e => e.status === "keine" && ["gespraech", "gespraech:vielleicht"].includes(e.quelle) && (!e.erstellt || Date.parse(e.erstellt) >= since))
    .sort((a, b) => (a.quelle === "gespraech" ? 0 : 1) - (b.quelle === "gespraech" ? 0 : 1)).slice(0, TALK_MAX);
  const known = all.filter(e => e.status === "live" && e.quelle === "gespraech");
  const upd = [], live = [], stats = { live: 0, nein: 0, doppelt: 0, offen: 0, witz: 0 };
  for (const e of todo) {
    // schon beantwortet (ähnliche Frage im selben Monat): nicht doppelt
    if (W.best(e.frage, known.filter(k => k.lang === e.lang), e.lang)) { upd.push({ id: e.id, status: "keine", quelle: "gespraech:doppelt" }); stats.doppelt++; continue; }
    if (isJoke(e.frage)) { upd.push({ id: e.id, status: "keine", quelle: "gespraech:witz" }); stats.witz++; continue; }
    let r = await talkAny(e.lang, e.frage, TALK_MODEL);
    if (!r.ok && String(r.grund).includes(ISS_GRUND)) r = await talkAny(e.lang, e.frage, TALK_MODEL); // noch einmal anders formulieren
    if (r.grund === FAIL) { stats.offen++; continue; } // DeepL nicht erreichbar: nächsten Monat noch einmal
    if (r.ok) {
      upd.push({ id: e.id, status: "live", land: null, frage: r.frage, varianten: r.varianten, antwort: r.antwort, quelle: "gespraech" });
      live.push({ id: e.id, lang: e.lang, frage: r.frage, antwort: r.antwort, englisch: r.englisch });
      known.push({ lang: e.lang, frage: r.frage, varianten: r.varianten });
      stats.live++;
    } else { upd.push({ id: e.id, status: "keine", quelle: "gespraech:nein" }); stats.nein++; }
  }
  log(`Unterhaltung: ${todo.length} vorgemerkt, ${stats.live} neue Antworten (in der App), ${stats.nein} abgelehnt, ${stats.doppelt} doppelt, ${stats.witz} Witze (nicht beantwortet), ${stats.offen} ohne Übersetzung (nächster Monat).`);
  if (upd.length && !(await fn("POST", { aktualisieren: upd }))) { log("Eintragen fehlgeschlagen."); process.exit(1); }
  if (!live.length) return;
  const one = s => String(s).replace(/\s+/g, " ").trim();
  const items = live.map(e => `### Nr. ${e.id} · ${e.lang}\n**Frage:** ${one(e.frage)}\n\n**Antwort:** ${one(e.antwort)}` +
    (e.englisch ? `\n\n_Original auf Englisch (vor der Übersetzung durch DeepL): ${one(e.englisch)}_` : ""));
  await issue("livo-wissen", `Livo-Gespräch: ${live.length} neue Antworten in Frag Livo (${new Date().toISOString().slice(0, 7)})`,
    `Livo hat diesen Monat **${live.length} neue Gesprächsantworten** in „Frag Livo“ gestellt. Sie sind schon in der App – du musst nichts tun.\n\n` +
    `**Eine Antwort passt nicht?** Kommentiere hier zum Beispiel \`/loeschen 12\`. Sie verschwindet dann aus der App.\n\n---\n\n${items.join("\n\n---\n\n")}`);
}
// Probelauf: Beispielantworten für Unterhaltungsfragen (seed-gespraech.json) mit einem oder mehreren Modellen, dazu die
// Sortierung (art) - nichts in der Datenbank, Ergebnis als Issue
async function probe() {
  if (!(await getJSON(OLLAMA + "/api/tags"))) { log("Ollama ist nicht erreichbar:", OLLAMA); process.exit(1); }
  const seed = JSON.parse(fs.readFileSync(path.join(ROOT, "automation/wissen/seed-gespraech.json"), "utf8"));
  const qs = []; for (const g of seed) for (const q of g.fragen) qs.push({ lang: g.lang, q });
  // nur bestimmte Sprachen (LIVO_PROBE_LANGS="el") und/oder Fragen (LIVO_PROBE_EXTRA="Mir ist kalt|Ich habe Hunger")
  const langs = (process.env.LIVO_PROBE_LANGS || "").split(",").filter(Boolean), extra = (process.env.LIVO_PROBE_EXTRA || "").split("|").filter(Boolean);
  if (langs.length || extra.length) qs.splice(0, qs.length, ...qs.filter(x => langs.includes(x.lang) || extra.includes(x.q)));
  const models = (process.env.LIVO_TALK_MODELS || TALK_MODEL).split(",").map(s => s.trim()).filter(Boolean);
  for (const x of qs) x.art = isJoke(x.q) ? "witz" : (await suggest(x.lang, x.q, null, await toEnglish(x.lang, x.q))).art; // wie am Montag
  for (const m of models) for (const x of qs) {
    if (x.art === "witz") { x[m] = "– (Witz: wird nicht beantwortet)"; x[m + ":s"] = 0; continue; }
    const t0 = Date.now(), r = await talkAny(x.lang, x.q, m);
    x[m] = (r.ok ? `✓ ${r.antwort}` : `✗ (${r.grund})`) + (r.englisch ? ` · _englisch: ${r.englisch}_` : "");
    x[m + ":s"] = Math.round((Date.now() - t0) / 1000);
  }
  const esc = s => String(s).replace(/\|/g, "\\|").replace(/\s+/g, " ");
  const rows = qs.map(x => `| ${x.lang} | ${esc(x.q)} | ${x.art} | ${models.map(m => esc(x[m]) + ` _(${x[m + ":s"]} s)_`).join(" | ")} |`);
  const body = `Probelauf für die monatlichen Gesprächsantworten - nichts davon steht in der App. ` +
    `Das Modell schreibt Englisch, DeepL übersetzt in die anderen Sprachen. Witze beantwortet Livo nicht.\n\n` +
    `| Sprache | Frage | Sortiert als | ${models.join(" | ")} |\n|---|---|---|${models.map(() => "---").join("|")}|\n${rows.join("\n")}`;
  log(body);
  await issue("livo-probe", `Livo-Gespräch: Probelauf (${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC)`, body);
}
// Täglicher Lauf, aber höchstens eine neue Übersicht je Woche (sonst schickt GitHub jeden Tag eine Mail): Gibt es eine offene mit demselben
// Anfang, die jünger als 7 Tage ist, kommt der neue Tag unten dazu und die Zahl im Titel wird erhöht.
async function weekly(start, n, title, body) {
  const repo = process.env.GITHUB_REPOSITORY, token = process.env.GITHUB_TOKEN;
  if (!repo || !token) return;
  const api = (p, method, b) => fetch(`https://api.github.com/repos/${repo}${p}`, { method, headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "User-Agent": UA }, body: b && JSON.stringify(b) });
  try {
    const r = await api("/issues?state=open&labels=livo-wissen&per_page=20", "GET"), list = r.ok ? await r.json() : [];
    const old = list.find(x => x.title.startsWith(start + ":") && Date.now() - new Date(x.created_at) < 6.5 * 86400000);
    if (old) {
      const add = body.slice(body.search(/^## (?!Was Livo noch fehlt)/m) < 0 ? body.length : body.search(/^## (?!Was Livo noch fehlt)/m)), tag = new Date().toISOString().slice(0, 10);
      if (!add) return;
      const text = `${old.body}\n\n---\n\n# ${tag}\n\n${add}`;
      if (text.length < 60000) {
        const sum = Number((/^[^:]+: (\d+)/.exec(old.title) || [])[1] || 0) + n, ab = old.created_at.slice(0, 10);
        const u = await api(`/issues/${old.number}`, "PATCH", { title: start === "Livo-Wissen" ? `Livo-Wissen: ${sum} neue Antworten in Frag Livo (Woche ab ${ab})` : `Livo hat gelernt: ${sum} Änderungen (Woche ab ${ab})`, body: text });
        if (u.ok) return;
      }
    }
  } catch { /* dann eben eine neue */ }
  await issue("livo-wissen", title, body);
}
async function issue(label, title, body) {
  const repo = process.env.GITHUB_REPOSITORY, token = process.env.GITHUB_TOKEN;
  if (!repo || !token) return;
  const gh = (p, b) => fetch(`https://api.github.com/repos/${repo}${p}`, { method: "POST", headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "User-Agent": UA }, body: JSON.stringify(b) });
  await gh("/labels", { name: label, color: label === "livo-probe" ? "bfdadc" : "6f42c1", description: label === "livo-probe" ? "Probeläufe der Wissensdatenbank" : "Neue Antworten der Wissensdatenbank von Frag Livo" }).catch(() => {});
  await gh("/issues", { title, body, labels: [label] });
}

if (ARGS.has("--themen")) { // Test: Hauptfragen des Katalogs einordnen, ohne dass der Eintrag selbst mitzählt
  for (const l of LANGS) { let n = 0, ok = 0, leer = 0; for (const r of catalog(l).values()) if (r.i % 4 === 0) { const t = thema(l, r.f[0], r.i); n++; if (!t) leer++; else if (t === r.thema) ok++; } log(`${l}: ${ok}/${n - leer} richtig (${Math.round(100 * ok / (n - leer))} %), offen gelassen ${Math.round(100 * leer / n)} %`); }
  process.exit(0);
}
(PROBE ? probe() : TALK ? gespraech() : main()).catch(e => { console.log("Fehler:", e && e.message); process.exit(1); });
