// heylivo: Wettervorhersage für "Frag Livo" (app/weather.js) vom norwegischen Wetteramt holen.
// Daten: MET Norway, api.met.no (Locationforecast 2.0), CC BY 4.0 / NLOD - die App nennt die Quelle. Kein Schlüssel nötig.
//
// - MET Norway erlaubt keine Aufrufe direkt aus Browsern und Apps, nur über einen eigenen Server, der sich mit Name
//   und Kontakt ausweist (User-Agent) und Antworten zwischenspeichert (Expires / If-Modified-Since, höchstens 20
//   Anfragen pro Sekunde): https://api.met.no/doc/TermsOfService
// - An MET Norway gehen nur die Koordinaten des gefragten Ortes, auf 2 Stellen gerundet (rund 1 km). Keine
//   Konto-Kennung, keine IP-Adresse des Nutzers, kein Ortsname. Gespeichert wird hier nichts (nur der Zwischenspeicher).
// - "Verify JWT with legacy secret" AUS: die Funktion prüft selbst, ob ein angemeldeter heylivo-Nutzer (auch anonym)
//   fragt, wie translate und speak.
// - Antwort, damit sie klein bleibt: { s: [[Zeit (s), Grad, Wind m/s, Symbol 1 h, mm 1 h, Symbol 6 h, mm 6 h, max 6 h, min 6 h], …] }
// @ts-nocheck

import { createClient } from 'npm:@supabase/supabase-js@2';

const supabase = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '');
const API = 'https://api.met.no/weatherapi/locationforecast/2.0/complete';
const CONTACT = Deno.env.get('WEATHER_CONTACT') ?? ''; // z. B. "heylivo.com (hallo@heylivo.com)" - verlangt MET Norway
const MAX_PER_HOUR = 60; // je Nutzer und Server-Instanz
const used = new Map(); // Nutzer -> { hour, n }
const cache = new Map(); // "51.45,6.96" -> { until, modified, body }
const running = new Map(); // gleichzeitige Fragen nach demselben Ort: nur ein Abruf

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};

if (import.meta.main) Deno.serve(handle);

export async function handle(req) {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  if (!CONTACT) return json({ error: 'Weather is not configured.' }, 503);

  const user = await userId(req);
  if (!user) return json({ error: 'Not signed in.' }, 401);

  let body;
  try { body = await req.json(); } catch { return json({ error: 'Bad request.' }, 400); }
  const { lat, lon } = body ?? {};
  if (typeof lat !== 'number' || typeof lon !== 'number' || !(Math.abs(lat) <= 90) || !(Math.abs(lon) <= 180)) return json({ error: 'Bad position.' }, 400);

  const hour = Math.floor(Date.now() / 3600000), u = used.get(user), n = u && u.hour === hour ? u.n : 0;
  if (n >= MAX_PER_HOUR) return json({ error: 'Too many questions, try again later.' }, 429);
  if (used.size > 5000) used.clear();
  used.set(user, { hour, n: n + 1 });

  const key = `${lat.toFixed(2)},${lon.toFixed(2)}`;
  try {
    if (!running.has(key)) running.set(key, forecast(key).finally(() => running.delete(key)));
    return json(await running.get(key), 200);
  } catch (e) {
    console.error('weather:', String(e?.message ?? e).replace(/\?lat=[^\s)]*/g, '')); // ohne Ort und Nutzer
    return json({ error: 'Weather is not available.' }, 502);
  }
}

async function forecast(key) {
  const old = cache.get(key), now = Date.now();
  if (old && old.until > now) return old.body;
  const [lat, lon] = key.split(',');
  const headers = { 'User-Agent': CONTACT, Accept: 'application/json' };
  if (old?.modified) headers['If-Modified-Since'] = old.modified;
  let res;
  try {
    res = await fetch(`${API}?lat=${lat}&lon=${lon}`, { headers, signal: AbortSignal.timeout(8000) });
    if (res.status !== 304 && !res.ok) throw new Error(`MET Norway ${res.status}`);
  } catch (e) {
    if (old && now - old.until < 6 * 3600000) return old.body; // kurz nicht erreichbar: die letzte Vorhersage gilt noch
    throw e;
  }
  const expires = Date.parse(res.headers.get('expires') ?? '');
  const until = Math.max(now + 10 * 60000, Number.isFinite(expires) ? Math.min(expires, now + 3 * 3600000) : now + 30 * 60000);
  const body = res.status === 304 ? old.body : { s: slim(await res.json()) };
  if (res.status === 304) await res.body?.cancel();
  if (cache.size > 2000) cache.clear(); // Speicher der Instanz klein halten
  cache.set(key, { until, modified: res.headers.get('last-modified') ?? old?.modified ?? '', body });
  return body;
}

// Nur was die App braucht
export function slim(data) {
  const list = data?.properties?.timeseries;
  if (!Array.isArray(list) || !list.length) throw new Error('MET Norway: empty forecast');
  const r1 = (x) => (typeof x === 'number' ? Math.round(x * 10) / 10 : null);
  return list.map((e) => {
    const i = e.data.instant.details, a = e.data.next_1_hours, b = e.data.next_6_hours;
    return [Math.round(Date.parse(e.time) / 1000), r1(i.air_temperature), r1(i.wind_speed),
      a?.summary?.symbol_code ?? null, r1(a?.details?.precipitation_amount), b?.summary?.symbol_code ?? null, r1(b?.details?.precipitation_amount),
      r1(b?.details?.air_temperature_max), r1(b?.details?.air_temperature_min)];
  });
}

async function userId(req) {
  const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (!token) return null;
  const { data, error } = await supabase.auth.getUser(token);
  return error ? null : data.user?.id ?? null;
}

function json(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
}
