// heylivo: Welche Sprachmodelle von Cloudflare Workers AI laufen mit dem kostenlosen Konto? (Test, 29.12.2026)
// Schickt jedem Modell eine feste, allgemeine Testfrage - nie Fragen der Nutzer. Aufruf: livo-vergleich.yml, modus = modelle
const ID = process.env.CF_ACCOUNT_ID, KEY = process.env.CF_AI_TOKEN, API = `https://api.cloudflare.com/client/v4/accounts/${ID}/ai`;
const H = { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" };
const r = await fetch(API + "/models/search?per_page=100&task=Text%20Generation", { headers: H }), j = await r.json().catch(() => ({}));
if (!r.ok) { console.log("Cloudflare:", r.status, JSON.stringify(j.errors || "")); process.exit(1); }
const list = (j.result || []).map((m) => m.name).filter((n) => !/lora|coder|guard|math|sql|tiny|-1b|-1\.8b|0\.5b/i.test(n));
console.log(list.length, "Modelle");
const text = (o) => o?.response ?? o?.choices?.[0]?.message?.content ?? o?.output?.flatMap((x) => x.content || []).map((x) => x.text).filter(Boolean).pop() ?? "";
await Promise.all(list.map(async (m) => {
  const t = Date.now();
  try {
    const a = await fetch(`${API}/run/${m}`, { method: "POST", headers: H, signal: AbortSignal.timeout(60000), body: JSON.stringify({ messages: [{ role: "system", content: "Return only JSON: {\"antwort\": \"...\"}" }, { role: "user", content: "Beantworte in einem kurzen deutschen Satz: Warum ist der Himmel blau?" }], max_tokens: 400 }) });
    const b = await a.json().catch(() => ({})), x = text(b.result);
    console.log(`${a.status} ${m} · ${((Date.now() - t) / 1000).toFixed(1)} s · ${a.headers.get("cf-ai-neurons") || ""} · ${a.ok ? JSON.stringify(x).slice(0, 220) : JSON.stringify(b.errors || "").slice(0, 200)}`);
  } catch (e) { console.log("--- " + m, e.name); }
}));
