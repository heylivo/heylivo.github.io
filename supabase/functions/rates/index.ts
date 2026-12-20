// heylivo: Wechselkurse für "Frag Livo" (app/travel.js) - die Euro-Referenzkurse der Europäischen Zentralbank (EZB).
// Quelle: https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml, kostenlos, kein Schlüssel nötig. Die EZB veröffentlicht sie
// an Bankarbeitstagen gegen 16 Uhr MEZ. Browser dürfen die Datei nicht direkt lesen (kein CORS), darum dieser kleine Umweg.
//
// - Die App schickt nichts mit: keine Anmeldung, keinen Betrag, keine Währung. Sie bekommt immer die ganze Liste und rechnet selbst.
// - "Verify JWT with legacy secret" AUS (es gibt nichts zu schützen). Nur GET; höchstens ein Abruf bei der EZB je Stunde und Instanz.
// - Antwort: { d: "2026-12-18", r: { USD: 1.0704, … } } = so viele Einheiten je 1 Euro.
// @ts-nocheck

const SOURCE = 'https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml';
const FRESH = 3600000, STALE = 7 * 86400000; // 1 Stunde; fällt die EZB aus, gelten die letzten Kurse noch bis zu 7 Tage
let cache = null; // { at, body }
let running = null;

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, OPTIONS'
};

if (import.meta.main) Deno.serve(handle);

export async function handle(req) {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'GET') return json({ error: 'Method not allowed' }, 405);
  try {
    if (!cache || Date.now() - cache.at > FRESH) await (running ??= refresh().finally(() => { running = null; }));
  } catch (e) {
    console.error('rates:', e?.message ?? e);
    if (!cache || Date.now() - cache.at > STALE) return json({ error: 'Rates are not available.' }, 502);
  }
  return json(cache.body, 200, { 'Cache-Control': 'public, max-age=1800' });
}

async function refresh() {
  const res = await fetch(SOURCE, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`ECB ${res.status}`);
  cache = { at: Date.now(), body: parse(await res.text()) };
}

export function parse(xml) {
  const d = /<Cube time=['"](\d{4}-\d{2}-\d{2})['"]/.exec(xml)?.[1], r = {};
  for (const m of xml.matchAll(/currency=['"]([A-Z]{3})['"]\s+rate=['"]([\d.]+)['"]/g)) if (+m[2] > 0) r[m[1]] = +m[2];
  if (!d || !r.USD || Object.keys(r).length < 10) throw new Error('ECB: unexpected file');
  return { d, r };
}

function json(body, status = 200, extra = {}) {
  return new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json', ...extra } });
}
