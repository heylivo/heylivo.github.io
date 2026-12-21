// heylivo: "Livo-Wissen" - jeden Montag (GitHub Actions, .github/workflows/livo-wissen.yml), kostenlos, ohne KI-Anbieter.
//
// 1. Fragen holen, die Livo nicht beantworten konnte (Server-Funktion "wissen", Schlüssel WISSEN_TOKEN).
// 2. Gleiche Fragen zusammenfassen - verglichen wie in der App (app/wissen.js). Schon beantwortete überspringen.
// 3. Quellen suchen: heylivo-Texte (Vorlagen app/templates.js, Hilfe app/help.js) und Wikipedia in der Sprache der Frage
//    (Artikel, die das Sprachmodell vorschlägt, und die Wörter der Frage; nur Artikel, die zum Thema passen).
// 4. Ein freies Sprachmodell (Qwen2.5 7B, Lizenz Apache 2.0) läuft im Ablauf selbst (Ollama) und schreibt NUR aus diesen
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
const MAX = Number(process.env.WISSEN_MAX || 25); // Fragen je Lauf (bis zu drei Aufrufe des Modells je Frage, je etwa 1-2 Minuten)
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
// Zweite Prüfung, bevor eine Antwort von selbst in die App geht (seit 21.12.2026 vollautomatisch, auf Wunsch). Sucht
// nach konkreten Fehlern, wie sie im Probelauf vorkamen: Zahl nicht in der Quelle, Sonderfall als Regel (T-Rezept),
// anderes Land ("in den Vereinigten Staaten …", EU-Regel statt deutscher), nichtssagend. Erste Fassung ("nur wenn
// alles sicher passt") war zu streng: Sie lehnte auch richtige Antworten ab (Reisepass, Personalausweis).
// Abgelehnte Antworten gehen nicht verloren: status pruefen, in der Übersicht mit "/ok 12" trotzdem freizugeben.
async function verify(lang, land, question, answer, source) {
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
  const done = [], neu = [], stats = { live: 0, keine: 0, abgelehnt: 0, persoenlich: 0, vorhanden: 0 };

  for (const g of groups.slice(0, MAX)) {
    const q = g.texts.slice().sort((a, b) => g.texts.filter(x => x === b).length - g.texts.filter(x => x === a).length || a.length - b.length)[0];
    // schon bekannt (auch gelöschte und "keine"): nicht noch einmal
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
    // zweite Prüfung durch das Sprachmodell (verify) - erst dann geht die Antwort von selbst in die App
    const ok = res ? await verify(g.lang, g.land, q, res.antwort, res.src.text) : null;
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
      // Frage nicht jede Woche wieder läuft - möglichst allgemein formuliert (vom Sprachmodell), sonst gekürzt
      const frage = (out && W.clean(out.frage).split(" ").length >= 2 ? W.clean(out.frage) : W.clean(q)) || W.clean(q);
      neu.push({ lang: g.lang, land: g.land, frage, varianten: [], antwort: "", status: "keine" });
      existing.push({ lang: g.lang, land: g.land, frage: q, varianten: [], status: "keine" });
      stats.keine++;
    }
    done.push(...g.ids);
  }
  log(`Ergebnis: ${stats.live} neue Antworten (in der App), ${stats.abgelehnt} von der zweiten Prüfung zurückgehalten (in der Übersicht, mit /ok freizugeben), ${stats.keine} ohne sichere Antwort, ${stats.persoenlich} persönlich (nicht gespeichert), ${stats.vorhanden} schon vorhanden.`);

  const live = neu.filter(e => e.status === "live"), held = neu.filter(e => e.status === "pruefen");
  if (DRY) {
    for (const e of live) log(`\n[${e.lang}${e.land ? "/" + e.land : ""}] ${e.frage}\n  → ${e.antwort}\n  Beleg: „${e.beleg}“\n  ${e.quelle || "heylivo"}`);
    if (held.length) log("\n--- Von der zweiten Prüfung zurückgehalten ---");
    for (const e of held) log(`\n[${e.lang}${e.land ? "/" + e.land : ""}] ${e.frage}\n  ✗ ${e.antwort}\n  Grund: ${e.grund}`);
    return;
  }
  const saved = neu.length || done.length ? await fn("POST", { neu: neu.map(({ beleg, grund, ...e }) => e), erledigt: done }) : {};
  if (!saved) { log("Eintragen fehlgeschlagen."); process.exit(1); }
  await overview(live, held, saved.neu || []);
}

// Übersicht als GitHub-Issue: was neu in der App ist (mit Beleg aus der Quelle; "/loeschen 12" nimmt eine heraus) und was
// die zweite Prüfung zurückgehalten hat (mit Grund; "/ok 12" gibt sie trotzdem frei) - livo-wissen-befehle.yml.
// Nur allgemein formulierte Fragen - nie Text der Nutzer.
async function overview(live, held, ids) {
  const repo = process.env.GITHUB_REPOSITORY, token = process.env.GITHUB_TOKEN;
  if ((!live.length && !held.length) || !repo || !token) return;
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
    (live.length ? `\n\n## In der App\n\n${live.map(item).join("\n\n---\n\n")}` : "") +
    (held.length ? `\n\n## Nicht in der App (von der zweiten Prüfung zurückgehalten)\n\nFreiwillig: Ist eine davon doch richtig, kommentiere \`/ok 12\` – ` +
      `dann kommt sie in die App. Sonst verfällt sie nach 90 Tagen.\n\n${held.map(item).join("\n\n---\n\n")}` : "");
  await gh("/issues", { title: `Livo-Wissen: ${live.length} neue Antworten in Frag Livo${held.length ? `, ${held.length} zurückgehalten` : ""} (${day})`, body, labels: ["livo-wissen"] });
}

main().catch(e => { console.log("Fehler:", e && e.message); process.exit(1); });
