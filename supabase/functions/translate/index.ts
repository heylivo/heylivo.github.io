// heylivo: Titel von Fristen über DeepL in die App-Sprache übersetzen.
// Die App übersetzt bekannte Begriffe selbst (WORDS in app/templates.js). Nur was sie nicht kennt
// ("Elternabend 3b", "Zahnarzt Dr. Weber") schickt sie hierher - und nur, wenn die Frist in einer
// anderen Sprache angelegt wurde, als die App gerade zeigt (app/translate.js). Das Ergebnis speichert
// die App im Browser, jeder Titel wird pro Sprache also nur einmal übersetzt.
//
// - DeepL erlaubt keine Aufrufe direkt aus dem Browser, und der Schlüssel darf nicht in die App:
//   er liegt als Secret DEEPL_API_KEY in Supabase (Edge Functions -> Secrets).
//   Derselbe DeepL-Schlüssel wie bei Smart Menu Solutions (der kostenlose Tarif erlaubt nur einen);
//   beide teilen sich das Kontingent. Kostenlose Schlüssel enden auf ":fx" und laufen über api-free.
// - "Verify JWT with legacy secret" AUS: die Funktion prüft selbst, ob ein angemeldeter heylivo-Nutzer
//   (auch anonym) fragt - wie send-reminders, mit auth.getUser. Das klappt mit den neuen Schlüsseln
//   (sb_publishable_…) und den neuen JWT-Signaturschlüsseln von Supabase.
// - Grenzen, damit niemand über heylivo das gemeinsame DeepL-Kontingent leert: höchstens 25 Titel
//   je Aufruf, je Titel 200 Zeichen, je Nutzer 3000 Zeichen pro Stunde (je Server-Instanz).
// - An DeepL geht nur der Text, keine Konto-Kennung, kein Datum.
// @ts-nocheck

import { createClient } from 'npm:@supabase/supabase-js@2';

const supabase = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '');
const DEEPL_API_KEY = Deno.env.get('DEEPL_API_KEY') ?? '';
const DEEPL_API_URL = DEEPL_API_KEY.endsWith(':fx')
  ? 'https://api-free.deepl.com/v2/translate'
  : 'https://api.deepl.com/v2/translate';

// App-Sprachen (app/i18n.js LANGS) -> DeepL-Zielsprache; Englisch und Portugiesisch wie in der App (en-GB, pt-PT)
const TARGET = { de: 'DE', en: 'EN-GB', el: 'EL', es: 'ES', fr: 'FR', it: 'IT', nl: 'NL', pl: 'PL', pt: 'PT-PT', tr: 'TR' };
const MAX_TEXTS = 25, MAX_LEN = 200, MAX_CHARS_PER_HOUR = 3000;
const used = new Map(); // Nutzer -> { hour, chars }

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  if (!DEEPL_API_KEY) return json({ error: 'Translation is not configured.' }, 503);

  const user = await userId(req);
  if (!user) return json({ error: 'Not signed in.' }, 401);

  let body;
  try { body = await req.json(); } catch { return json({ error: 'Bad request.' }, 400); }
  const target = TARGET[String(body?.target || '').toLowerCase()];
  if (!target) return json({ error: 'Unsupported language.' }, 400);
  const texts = Array.isArray(body?.texts) ? body.texts.slice(0, MAX_TEXTS).map((s) => String(s ?? '').trim().slice(0, MAX_LEN)) : [];
  if (!texts.length || texts.some((s) => !s)) return json({ error: 'No text.' }, 400);

  const chars = texts.reduce((n, s) => n + s.length, 0);
  const hour = Math.floor(Date.now() / 3600000);
  const u = used.get(user);
  const sofar = u && u.hour === hour ? u.chars : 0;
  if (sofar + chars > MAX_CHARS_PER_HOUR) return json({ error: 'Too many translations, try again later.' }, 429);
  used.set(user, { hour, chars: sofar + chars });
  if (used.size > 5000) used.clear(); // Speicher der Instanz klein halten

  try {
    const res = await fetch(DEEPL_API_URL, {
      method: 'POST',
      headers: { Authorization: `DeepL-Auth-Key ${DEEPL_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: texts,
        target_lang: target,
        // Ausgangssprache erkennt DeepL selbst. Kontext hilft bei kurzen Titeln und kostet keine Zeichen.
        context: 'Short title of a personal deadline or appointment in a reminder app. Keep names of people, places and companies unchanged.',
        preserve_formatting: true
      })
    });
    if (!res.ok) {
      console.error('DeepL', res.status, await res.text().catch(() => ''));
      return json({ error: `DeepL error ${res.status}` }, 502);
    }
    const data = await res.json();
    const translations = texts.map((s, i) => String(data?.translations?.[i]?.text ?? s));
    return json({ translations });
  } catch (e) {
    console.error(e);
    return json({ error: 'Translation failed.' }, 502);
  }
});

// Wer fragt? Das Token der App-Sitzung bei Supabase prüfen (auch anonyme Konten); ohne gültige Sitzung: ''
async function userId(req) {
  const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (!token || !token.includes('.')) return ''; // kein Sitzungs-Token, z. B. nur der öffentliche Schlüssel
  try {
    const { data, error } = await supabase.auth.getUser(token);
    return !error && data?.user?.id ? data.user.id : '';
  } catch { return ''; }
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
}
