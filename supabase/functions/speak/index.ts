// heylivo: die Ansage "Livo begrüßt dich" (app/greeting.js) mit der Stimme aus den heylivo-Videos sprechen -
// Microsoft Azure Speech, Stimme Seraphina (Multilingual) in allen 10 App-Sprachen. Das deutsche Video wurde mit
// LuvVoice vertont, das dieselben Microsoft-Stimmen nutzt. So klingt Livo überall gleich - auch dort, wo der
// Browser keine passende Stimme hat (Chrome am PC: Griechisch nur ein Mann, Türkisch gar keine).
// Am 17.12.2026 geprüft: Seraphinas Sprachliste in germanywestcentral enthält alle 10 App-Sprachen, und ein
// Testsatz ergab in jeder eine Aufnahme.
//
// - Die App schickt nur den Ansagetext ("Guten Morgen! Das steht an: …") und die Sprache, keine Konto-Kennung.
//   Antwort: MP3. Die App speichert die letzten Ansagen auf dem Gerät und holt dieselbe Ansage nicht neu.
// - Schlüssel als Secrets in Supabase (Edge Functions -> Secrets): AZURE_SPEECH_KEY (KEY 1 der Azure-Ressource
//   "Speech services", Tarif Free F0) und AZURE_SPEECH_REGION (germanywestcentral = Frankfurt; West Europe nahm Ende 2026 keine neuen Kunden an).
// - "Verify JWT with legacy secret" AUS: die Funktion prüft selbst, ob ein angemeldeter heylivo-Nutzer fragt
//   (auch anonym) - wie send-reminders und translate.
// - Grenzen, damit niemand das kostenlose Azure-Kontingent leert: 600 Zeichen je Ansage, je Nutzer 30 Ansagen
//   und 6000 Zeichen pro Stunde (je Server-Instanz).
// - Demo (heylivo.com/app/?demo=1, seit 26.12.2026): ohne Konto, dafür mit demo: true. Eigene, engere Grenzen: je Besucher
//   (IP-Adresse, nur im Arbeitsspeicher) 15 Ansagen und 2500 Zeichen pro Stunde, alle Demos zusammen 12000 Zeichen pro Stunde
//   (je Server-Instanz) - so bleibt das Kontingent für die Nutzer.
// - Fehlt der Schlüssel oder antwortet Azure nicht, meldet die Funktion einen Fehler und die App spricht mit der
//   Browser-Stimme - Livo verstummt nie.
// @ts-nocheck

import { createClient } from 'npm:@supabase/supabase-js@2';

const supabase = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '');
const KEY = Deno.env.get('AZURE_SPEECH_KEY') ?? '';
const REGION = (Deno.env.get('AZURE_SPEECH_REGION') ?? 'germanywestcentral').trim().toLowerCase();

// Seraphina spricht jede App-Sprache; <lang> stellt Sprache und Akzent fest ein (Englisch amerikanisch - am
// 18.12.2026 statt britisch gewünscht -, Portugiesisch aus Portugal). Tempo wie in der App (RATE/READ_RATE in greeting.js): Deutsch und
// Griechisch 1,1 = +10 % (Griechisch seit 21.12.2026), sonst normal; read = "Vorlesen" (READ_RATE, getrennt einstellbar).
// multi: nur Multilingual-Stimmen kennen <lang>.
const SERAPHINA = 'de-DE-SeraphinaMultilingualNeural';
const LOCALE = { de: 'de-DE', en: 'en-US', el: 'el-GR', es: 'es-ES', fr: 'fr-FR', it: 'it-IT', nl: 'nl-NL', pl: 'pl-PL', pt: 'pt-PT', tr: 'tr-TR' };
const RATE: Record<string, string> = { de: '+10%', el: '+10%' }, READ_RATE: Record<string, string> = { de: '+10%', el: '+10%' };
const VOICES = Object.fromEntries(Object.entries(LOCALE).map(([k, lang]) =>
  [k, { lang, voice: SERAPHINA, rate: RATE[k] ?? '0%', read: READ_RATE[k] ?? RATE[k] ?? '0%', multi: true }]));
const MAX_LEN = 600, MAX_PER_HOUR = 30, MAX_CHARS_PER_HOUR = 6000;
const DEMO_PER_HOUR = 15, DEMO_CHARS_PER_HOUR = 2500, DEMO_ALL_CHARS = 12000;
const used = new Map(); // Nutzer -> { hour, n, chars }

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  if (!KEY) return json({ error: 'Speech is not configured.' }, 503);

  let body;
  try { body = await req.json(); } catch { body = null; }
  const demo = body?.demo === true;
  const user = demo ? 'demo:' + ((req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || '?') : await userId(req);
  if (!user) return json({ error: 'Not signed in.' }, 401);
  if (!body) return json({ error: 'Bad request.' }, 400);
  const v = VOICES[String(body?.lang || '').toLowerCase()];
  if (!v) return json({ error: 'Unsupported language.' }, 400);
  const text = String(body?.text ?? '').replace(/\s+/g, ' ').trim();
  if (!text) return json({ error: 'No text.' }, 400);
  if (text.length > MAX_LEN) return json({ error: 'Text too long.' }, 400);

  const hour = Math.floor(Date.now() / 3600000);
  const u = used.get(user);
  const cur = u && u.hour === hour ? u : { hour, n: 0, chars: 0 };
  if (cur.n + 1 > (demo ? DEMO_PER_HOUR : MAX_PER_HOUR) || cur.chars + text.length > (demo ? DEMO_CHARS_PER_HOUR : MAX_CHARS_PER_HOUR)) return json({ error: 'Too many requests, try again later.' }, 429);
  if (demo) {
    const a = used.get('demo'), all = a && a.hour === hour ? a.chars : 0;
    if (all + text.length > DEMO_ALL_CHARS) return json({ error: 'Too many requests, try again later.' }, 429);
    used.set('demo', { hour, n: 0, chars: all + text.length });
  }
  used.set(user, { hour, n: cur.n + 1, chars: cur.chars + text.length });
  if (used.size > 5000) used.clear();

  const inner = `<prosody rate="${body?.read === true ? v.read : v.rate}">${xml(text)}</prosody>`;
  const ssml = `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${v.lang}">` +
    `<voice name="${v.voice}">${v.multi ? `<lang xml:lang="${v.lang}">${inner}</lang>` : inner}</voice></speak>`;
  try {
    const res = await fetch(`https://${REGION}.tts.speech.microsoft.com/cognitiveservices/v1`, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': KEY,
        'Content-Type': 'application/ssml+xml',
        'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
        'User-Agent': 'heylivo'
      },
      body: ssml
    });
    if (!res.ok) {
      console.error('Azure', res.status, await res.text().catch(() => ''));
      return json({ error: `Azure error ${res.status}` }, 502);
    }
    const audio = await res.arrayBuffer();
    // Kann eine Stimme die Sprache nicht, liefert Azure keine Aufnahme - dann lieber die Browser-Stimme
    if (audio.byteLength < 1000) {
      console.error('Azure: keine Aufnahme', body?.lang, audio.byteLength);
      return json({ error: 'No audio.' }, 502);
    }
    return new Response(audio, { headers: { ...CORS, 'Content-Type': 'audio/mpeg', 'Cache-Control': 'no-store' } });
  } catch (e) {
    console.error(e);
    return json({ error: 'Speech failed.' }, 502);
  }
});

// Wer fragt? Das Token der App-Sitzung bei Supabase prüfen (auch anonyme Konten); ohne gültige Sitzung: ''
async function userId(req) {
  const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (!token || !token.includes('.')) return '';
  try {
    const { data, error } = await supabase.auth.getUser(token);
    return !error && data?.user?.id ? data.user.id : '';
  } catch { return ''; }
}

function xml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
}
