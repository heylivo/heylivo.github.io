// heylivo: "Livo-Wissen" - jeden Montag (GitHub Actions, .github/workflows/livo-wissen.yml), kostenlos, ohne KI-Anbieter.
//
// 1. Fragen holen, die Livo nicht beantworten konnte (Server-Funktion "wissen", Schlüssel WISSEN_TOKEN).
// 2. Gleiche Fragen zusammenfassen - verglichen wie in der App (app/wissen.js). Schon beantwortete überspringen.
// 3. Quellen suchen: heylivo-Texte (Vorlagen app/templates.js, Hilfe app/help.js) und Wikipedia in der Sprache der Frage
//    (Artikel, die das Sprachmodell vorschlägt, und die Wörter der Frage; nur Artikel, die zum Thema passen).
// 4. Ein freies Sprachmodell (Qwen2.5 7B, Lizenz Apache 2.0) läuft im Ablauf selbst (Ollama) und schreibt NUR aus diesen
//    Quellen eine kurze Antwort - oder keine. Es formuliert dazu die Frage allgemein (ohne Persönliches); gespeichert wird
//    nur diese allgemeine Frage, nie der Text der Nutzer. Persönliche Fragen: gar nicht. Prüfung: Wort der Frage in der
//    Antwort, jede Zahl aus der Quelle, höchstens 3 Sätze.
// 5. Eintragen (status live, bzw. keine = 90 Tage nicht noch einmal versuchen), verarbeitete Fragen löschen,
//    Übersicht als GitHub-Issue (Label "livo-wissen"); "/loeschen 12" im Issue nimmt Eintrag 12 aus der App.
//
// Das Protokoll von GitHub ist öffentlich: Es zeigt nie Fragen der Nutzer, nur Zahlen (mit --dry die allgemeinen Fragen).
// Aufruf: node automation/wissen/livo_wissen.mjs [--dry] [--seed]
//   --dry   nichts eintragen oder löschen, Ergebnis nur im Protokoll
//   --seed  Startfragen aus automation/wissen/seed.json mit verarbeiten
// Umgebung: WISSEN_TOKEN (nötig außer bei --dry --seed), OLLAMA_URL, LIVO_MODEL, WISSEN_MAX, GITHUB_TOKEN, GITHUB_REPOSITORY

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const ARGS = new Set(process.argv.slice(2));
const DRY = ARGS.has("--dry"), SEED = ARGS.has("--seed");
const FN = process.env.WISSEN_URL || "https://fkhngrvqxlpqxpllrnoj.supabase.co/functions/v1/wissen";
const TOKEN = process.env.WISSEN_TOKEN || "";
const OLLAMA = process.env.OLLAMA_URL || "http://127.0.0.1:11434";
const MODEL = process.env.LIVO_MODEL || "qwen2.5:7b";
const MAX = Number(process.env.WISSEN_MAX || 30); // Fragen je Lauf (zwei Aufrufe des Modells je Frage, je etwa 1-2 Minuten)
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
    const top = rank(st, paras, lang, 2, inTitle ? 1 : 2);
    if (!paras.length || (!inTitle && !top.length)) continue; // passt nicht zum Thema
    const parts = [...new Set((inTitle ? [paras[0]] : []).concat(top.map(x => x.p)))];
    const exact = wanted.has(bare(title).toLowerCase()) || wanted.has(bare(page.title).toLowerCase());
    out.push({ title: page.title, url: `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(page.title.replace(/ /g, "_"))}`,
      text: parts.join(" ").slice(0, 1400), score: (exact ? 3 : 0) + (inTitle ? 2 : 0) + (top[0] ? top[0].hit : 0) });
  }
  return out.sort((a, b) => b.score - a.score).slice(0, 2);
}

// ---------- Sprachmodell (Ollama im Ablauf) ----------
async function chat(system, user) {
  const body = { model: MODEL, stream: false, format: "json", options: { temperature: 0, num_ctx: 4096 },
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
// Welche Wikipedia-Artikel könnten die Antwort enthalten? (nur Titel, die Suche macht wikipedia())
async function suggest(lang, question, land) {
  const out = await chat(`You help to find Wikipedia articles. Name up to 3 titles of articles on ${lang}.wikipedia.org, written as on that Wikipedia in ${LANGNAME[lang]}, that most likely contain the answer to the QUESTION${land ? ` (the person asking lives in the country with the ISO code ${land})` : ""}. If it is not a factual question, return an empty list.
Return only JSON: {"suche": ["title", "title"]}`, `QUESTION: ${question}`);
  return Array.isArray(out && out.suche) ? out.suche.map(s => String(s).slice(0, 100)).filter(Boolean).slice(0, 3) : [];
}
async function ask(lang, question, ctxItems) {
  const context = ctxItems.map(c => `[${c.id}] ${c.title ? `Wikipedia "${c.title}"` : "heylivo"}: ${c.text}`).join("\n\n");
  const system = `You write short FAQ answers for the app heylivo (it reminds people of deadlines and appointments).
Use ONLY facts from CONTEXT. If CONTEXT does not clearly answer the QUESTION, set "antwort" to "". Never invent numbers, dates or names.
Write the answer in ${LANGNAME[lang]}: factual, at most two short sentences, no lists, no legal or medical advice, do not mention the context or sources.
Also write "frage": the question as a general FAQ question in ${LANGNAME[lang]}, without personal details (no names, no "my"), and "varianten": up to 3 short alternative phrasings in ${LANGNAME[lang]}.
If the question is about the user's own data, appointments or contacts, or is not a real question, set "personal" to true.
"quelle" is the id of the context item you used, e.g. "W1" or "H2".
Return only JSON: {"personal": false, "frage": "...", "varianten": ["..."], "antwort": "...", "quelle": "W1"}`;
  return chat(system, `QUESTION: ${question}\n\nCONTEXT:\n${context}`);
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
  // Frage und Varianten öffentlich (App, Übersicht): wie in der App gekürzt - ohne Zahlen, E-Mail, Links
  const frage = W.clean(out.frage);
  if (frage.split(" ").length < 2) return null;
  const varianten = (Array.isArray(out.varianten) ? out.varianten : []).map(v => W.clean(v)).filter(v => v.split(" ").length >= 2).slice(0, 3);
  return { frage, varianten, antwort: a, src };
}

// ---------- Ablauf ----------
async function main() {
  if (!DRY && !TOKEN) { log("WISSEN_TOKEN fehlt."); process.exit(1); }
  const tags = await getJSON(OLLAMA + "/api/tags");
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
  const existing = TOKEN ? ((await fn("GET", null, "?eintraege=1")) || {}).eintraege || [] : [];
  log(`Fragen: ${fragen.length}, vorhandene Einträge: ${existing.length}`);

  // zusammenfassen: gleiche Sprache und Land, Inhaltswörter wie in der App
  const groups = [];
  for (const f of fragen) {
    const lang = LANGS.includes(f.lang) ? f.lang : "de", land = f.land || null, t = W.tokens(f.text, lang);
    if (!t.length) continue;
    let g = groups.find(x => x.lang === lang && x.land === land && W.score(t, x.tokens) >= 0.6);
    if (!g) groups.push(g = { lang, land, tokens: t, texts: [], ids: [] });
    g.texts.push(f.text);
    if (f.id != null) g.ids.push(f.id);
  }
  groups.sort((a, b) => b.texts.length - a.texts.length);
  const done = [], neu = [], stats = { live: 0, keine: 0, persoenlich: 0, vorhanden: 0 };

  for (const g of groups.slice(0, MAX)) {
    const q = g.texts.slice().sort((a, b) => g.texts.filter(x => x === b).length - g.texts.filter(x => x === a).length || a.length - b.length)[0];
    // schon bekannt (auch "keine"): nicht noch einmal
    const same = existing.filter(e => e.lang === g.lang && (!e.land || !g.land || e.land === g.land));
    if (W.best(q, same, g.lang)) { stats.vorhanden++; done.push(...g.ids); continue; }

    // Quellen: heylivo-Texte (Vorlagen, Hilfe) und Wikipedia
    const items = [];
    rank(W.tokens(q, g.lang), heylivoParas(g.lang), g.lang, 2).forEach((x, i) => items.push({ id: "H" + (i + 1), text: x.p }));
    (await wikipedia(g.lang, q, await suggest(g.lang, q, g.land))).forEach((art, i) =>
      items.push({ id: "W" + (i + 1), title: art.title, url: art.url, text: art.text }));
    const out = items.length ? await ask(g.lang, q, items) : null;
    // persönlich ("Wann kommt meine Schwester?"): nichts speichern, nur die Frage löschen
    if (out && out.personal === true) { stats.persoenlich++; done.push(...g.ids); continue; }
    const res = checked(out, items, q, g.lang);
    if (res) {
      const wikiSrc = !!res.src.title;
      neu.push({ lang: g.lang, land: wikiSrc ? g.land : null, frage: res.frage, varianten: res.varianten, antwort: res.antwort,
        quelle: wikiSrc ? `Wikipedia – ${res.src.title}` : null, quelle_url: wikiSrc ? res.src.url : null });
      existing.push({ lang: g.lang, land: wikiSrc ? g.land : null, frage: res.frage, varianten: res.varianten, status: "live" });
      stats.live++;
    } else {
      // keine sichere Antwort: merken (nicht öffentlich, nach 90 Tagen gelöscht und neu versucht), damit dieselbe
      // Frage nicht jede Woche wieder läuft - möglichst allgemein formuliert (vom Sprachmodell), sonst gekürzt
      const frage = (out && W.clean(out.frage).split(" ").length >= 2 ? W.clean(out.frage) : W.clean(q)) || W.clean(q);
      neu.push({ lang: g.lang, land: g.land, frage, varianten: [], antwort: "", status: "keine" });
      existing.push({ lang: g.lang, land: g.land, frage: q, varianten: [], status: "keine" });
      stats.keine++;
    }
    done.push(...g.ids);
  }
  log(`Ergebnis: ${stats.live} neue Antworten, ${stats.keine} ohne sichere Antwort, ${stats.persoenlich} persönlich (nicht gespeichert), ${stats.vorhanden} schon vorhanden.`);

  const live = neu.filter(e => e.status !== "keine");
  if (DRY) {
    for (const e of live) log(`\n[${e.lang}${e.land ? "/" + e.land : ""}] ${e.frage}\n  → ${e.antwort}\n  ${e.quelle || "heylivo"}`);
    return;
  }
  const saved = neu.length || done.length ? await fn("POST", { neu, erledigt: done }) : {};
  if (!saved) { log("Eintragen fehlgeschlagen."); process.exit(1); }
  const ids = (saved.neu || []).filter(r => live.some(e => e.frage === r.frage));
  await overview(live, ids);
}

// Übersicht als GitHub-Issue (nur die neuen, allgemein formulierten Fragen - die stehen ohnehin in der App)
async function overview(live, ids) {
  const repo = process.env.GITHUB_REPOSITORY, token = process.env.GITHUB_TOKEN;
  if (!live.length || !repo || !token) return;
  const gh = (p, body) => fetch(`https://api.github.com/repos/${repo}${p}`, { method: "POST", headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "User-Agent": UA }, body: JSON.stringify(body) });
  await gh("/labels", { name: "livo-wissen", color: "6f42c1", description: "Neue Antworten der Wissensdatenbank von Frag Livo" }).catch(() => {});
  const idOf = e => (ids.find(r => r.frage === e.frage) || {}).id || "?";
  const esc = s => String(s).replace(/\|/g, "\\|").replace(/\n/g, " ");
  const rows = live.map(e => `| ${idOf(e)} | ${e.lang}${e.land ? "/" + e.land : ""} | ${esc(e.frage)} | ${esc(e.antwort)} | ${e.quelle_url ? `[${esc(e.quelle)}](${e.quelle_url})` : "heylivo"} |`);
  const day = new Date().toISOString().slice(0, 10);
  const body = `Livo hat diese Woche **${live.length} neue Antworten** in die Wissensdatenbank gestellt. Sie sind schon in der App.\n\n` +
    `| Nr. | Sprache | Frage | Antwort | Quelle |\n|---|---|---|---|---|\n${rows.join("\n")}\n\n` +
    `**Antwort passt nicht?** Kommentiere hier zum Beispiel \`/loeschen 12\` (mehrere: \`/loeschen 12 15\`). Sie verschwindet dann aus der App.`;
  await gh("/issues", { title: `Livo-Wissen: ${live.length} neue Antworten (${day})`, body, labels: ["livo-wissen"] });
}

main().catch(e => { console.log("Fehler:", e && e.message); process.exit(1); });
