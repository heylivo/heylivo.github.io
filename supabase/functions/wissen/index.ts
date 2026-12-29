// heylivo: Zugang des wöchentlichen Ablaufs "Livo-Wissen" (.github/workflows/livo-wissen.yml) zur Wissensdatenbank.
// Nur mit dem Schlüssel WISSEN_TOKEN (Secret in Supabase und gleichlautend in GitHub), nie aus der App.
//   GET  ?fragen=1      -> offene Fragen (livo_fragen); löscht vorher alle, die älter als 90 Tage sind
//   GET  ?eintraege=1   -> alle Einträge (livo_wissen, jeder Status), damit nichts doppelt entsteht; löscht vorher
//                          "keine Antwort" und nicht freigegebene Vorschläge (status keine / pruefen) nach 90 Tagen
//   POST { neu: [...], erledigt: [ids] }  -> Einträge anlegen (live, pruefen oder keine), verarbeitete Fragen löschen
//   POST { freigeben: [ids] }             -> wieder in die App ("/ok 12" im Übersichts-Issue, status = live)
//   POST { loeschen: [ids] }              -> Einträge aus der App nehmen (status = geloescht)
//   POST { aktualisieren: [{ id, status, land, frage, varianten, antwort, quelle }] } -> nur Einträge mit status keine: z. B.
//        eine vorgemerkte Unterhaltungsfrage (quelle "gespraech") beantworten (status live) oder als erledigt markieren
//        (quelle "gespraech:nein") - der monatliche Lauf .github/workflows/livo-gespraech.yml (seit 23.12.2026)
//   POST { uebersetzen: { ziel: "en", texte: [...] } } -> { uebersetzt: [...] } über DeepL, für beide Abläufe: Das freie
//        Modell schreibt nur Englisch fehlerfrei (Probeläufe 23.12.2026) - Fragen gehen zum Sortieren und Beantworten ins
//        Englische, Unterhaltungsantworten zurück in die Sprache der Frage.
//        DeepL-Schlüssel wie bei der Funktion "translate" (Secret DEEPL_API_KEY, kostenloses Konto, mit Smart Menu geteilt);
//        an DeepL geht nur der Text. Höchstens 10 Texte je Aufruf, je 300 Zeichen, 50 000 Zeichen pro Stunde.
// "Verify JWT" AUS (die Prüfung macht der Schlüssel). Tabellen: supabase/0023_livo_wissen.sql
// @ts-nocheck

import { createClient } from 'npm:@supabase/supabase-js@2';

const db = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '');
const TOKEN = Deno.env.get('WISSEN_TOKEN') ?? '';
const LANGS = ['de', 'en', 'el', 'es', 'fr', 'it', 'nl', 'pl', 'pt', 'tr'];
const DEEPL_API_KEY = Deno.env.get('DEEPL_API_KEY') ?? '';
const DEEPL_API_URL = DEEPL_API_KEY.endsWith(':fx') ? 'https://api-free.deepl.com/v2/translate' : 'https://api.deepl.com/v2/translate';
// App-Sprache -> DeepL-Zielsprache (wie in "translate"); Französisch und Portugiesisch höflich wie in der App, sonst du
const TARGET: Record<string, string> = { de: 'DE', en: 'EN-GB', el: 'EL', es: 'ES', fr: 'FR', it: 'IT', nl: 'NL', pl: 'PL', pt: 'PT-PT', tr: 'TR' };
const FORMAL = new Set(['fr', 'pt']);
let deeplUsed = { hour: 0, chars: 0 };

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
}
// Vergleich in gleicher Zeit, egal wo der Unterschied liegt
function same(a: string, b: string) {
  if (!a || !b || a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
const text = (v: unknown, max: number) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

Deno.serve(async (req) => {
  if (TOKEN.length < 24) return json({ error: 'Not configured.' }, 503);
  if (!same(req.headers.get('x-wissen-token') ?? '', TOKEN)) return json({ error: 'Forbidden.' }, 403);
  const url = new URL(req.url);

  if (req.method === 'GET' && url.searchParams.get('fragen')) {
    await db.from('livo_fragen').delete().lt('erstellt', new Date(Date.now() - 90 * 86400000).toISOString());
    const { data, error } = await db.from('livo_fragen').select('id,text,lang,land,erstellt').order('erstellt').limit(3000);
    return error ? json({ error: error.message }, 500) : json({ fragen: data });
  }
  if (req.method === 'GET' && url.searchParams.get('eintraege')) {
    // "keine Antwort" und nicht freigegebene Vorschläge nach 90 Tagen vergessen - dann kann der Ablauf die Frage neu versuchen
    await db.from('livo_wissen').delete().in('status', ['keine', 'pruefen']).lt('erstellt', new Date(Date.now() - 90 * 86400000).toISOString());
    // in Teilen zu 1000 (mehr gibt die Datenbank auf einmal nicht her)
    const all: unknown[] = [];
    for (;;) {
      const { data, error } = await db.from('livo_wissen').select('id,lang,land,frage,varianten,status,quelle,erstellt').order('id').range(all.length, all.length + 999);
      if (error) return json({ error: error.message }, 500);
      all.push(...(data ?? []));
      if (!data || data.length < 1000 || all.length >= 50000) break;
    }
    return json({ eintraege: all });
  }
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  let body;
  try { body = await req.json(); } catch { return json({ error: 'Bad request.' }, 400); }
  const out: Record<string, unknown> = {};

  if (body?.uebersetzen) {
    const ziel = String(body.uebersetzen.ziel ?? '').toLowerCase();
    const texte = Array.isArray(body.uebersetzen.texte) ? body.uebersetzen.texte.slice(0, 10).map((s) => text(s, 300)) : [];
    if (!TARGET[ziel] || !texte.length || texte.some((s) => !s)) return json({ error: 'Bad request.' }, 400);
    if (!DEEPL_API_KEY) return json({ error: 'Translation is not configured.' }, 503);
    const hour = Math.floor(Date.now() / 3600000), chars = texte.reduce((n, s) => n + s.length, 0);
    if (deeplUsed.hour !== hour) deeplUsed = { hour, chars: 0 };
    if (deeplUsed.chars + chars > 50000) return json({ error: 'Too many translations.' }, 429);
    deeplUsed.chars += chars;
    try {
      const res = await fetch(DEEPL_API_URL, {
        method: 'POST',
        headers: { Authorization: `DeepL-Auth-Key ${DEEPL_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: texte,
          target_lang: TARGET[ziel],
          // "prefer_": kennt DeepL die Anrede in einer Sprache nicht (Griechisch, Türkisch), gibt es keinen Fehler
          formality: FORMAL.has(ziel) ? 'prefer_more' : 'prefer_less',
          // Ich-Form und Anrede einer einzelnen Person (Probelauf 23.12.2026: griechisch "Ντυθείτε" statt du, "υπενθυμίζει" statt ich)
          context: 'Short, friendly small talk between one person and Livo, the cheerful helper in a reminder app. Livo always speaks ' +
            'about itself in the first person ("I") and addresses the one person ' +
            (FORMAL.has(ziel) ? 'politely (formal form).' : 'informally (familiar singular form, never the polite or plural form).') + ' Keep the name Livo.',
          preserve_formatting: true
        })
      });
      if (!res.ok) {
        console.error('DeepL', res.status, await res.text().catch(() => ''));
        return json({ error: `DeepL error ${res.status}` }, 502);
      }
      const data = await res.json();
      return json({ uebersetzt: texte.map((s, i) => String(data?.translations?.[i]?.text ?? '')) });
    } catch (e) {
      console.error(e);
      return json({ error: 'Translation failed.' }, 502);
    }
  }
  if (Array.isArray(body?.neu) && body.neu.length) {
    const rows = body.neu.slice(0, 200).map((e) => ({
      lang: LANGS.includes(e?.lang) ? e.lang : 'de',
      land: e?.land ? text(e.land, 3).toUpperCase() : null,
      frage: text(e?.frage, 200),
      varianten: Array.isArray(e?.varianten) ? e.varianten.slice(0, 20).map((v) => text(v, 200)).filter(Boolean) : [],
      antwort: text(e?.antwort, 500),
      quelle: e?.quelle ? text(e.quelle, 160) : null,
      quelle_url: /^https:\/\/[a-z0-9.-]+\.(wikipedia\.org|heylivo\.com)\//i.test(String(e?.quelle_url ?? '')) ? text(e.quelle_url, 300) : null,
      status: ['live', 'pruefen', 'keine'].includes(e?.status) ? e.status : 'pruefen' // ohne Angabe: nicht in die App
    })).filter((r) => r.frage && (r.status === 'keine' || r.antwort));
    const { data, error } = await db.from('livo_wissen').insert(rows).select('id,frage');
    if (error) return json({ error: error.message }, 500);
    out.neu = data;
  }
  if (Array.isArray(body?.erledigt) && body.erledigt.length) {
    const ids = body.erledigt.map(Number).filter(Number.isFinite).slice(0, 3000);
    const { error } = await db.from('livo_fragen').delete().in('id', ids);
    if (error) return json({ error: error.message }, 500);
    out.erledigt = ids.length;
  }
  if (Array.isArray(body?.freigeben) && body.freigeben.length) {
    const ids = body.freigeben.map(Number).filter(Number.isFinite).slice(0, 200);
    const { data, error } = await db.from('livo_wissen').update({ status: 'live' }).in('id', ids)
      .in('status', ['pruefen', 'geloescht']).neq('antwort', '').select('id');
    if (error) return json({ error: error.message }, 500);
    out.freigegeben = (data ?? []).map((r) => r.id);
  }
  if (Array.isArray(body?.loeschen) && body.loeschen.length) {
    const ids = body.loeschen.map(Number).filter(Number.isFinite).slice(0, 200);
    const { data, error } = await db.from('livo_wissen').update({ status: 'geloescht' }).in('id', ids).select('id');
    if (error) return json({ error: error.message }, 500);
    out.geloescht = (data ?? []).map((r) => r.id);
  }
  if (Array.isArray(body?.aktualisieren) && body.aktualisieren.length) {
    const done: number[] = [];
    for (const e of body.aktualisieren.slice(0, 200)) {
      const id = Number(e?.id), status = e?.status === 'live' ? 'live' : 'keine';
      if (!Number.isFinite(id)) continue;
      const row: Record<string, unknown> = { status, quelle: e?.quelle ? text(e.quelle, 160) : null };
      if (e?.land === null) row.land = null; // Unterhaltung gilt in jedem Land
      if (e?.frage) row.frage = text(e.frage, 200);
      if (Array.isArray(e?.varianten)) row.varianten = e.varianten.slice(0, 20).map((v) => text(v, 200)).filter(Boolean);
      if (e?.antwort !== undefined) row.antwort = text(e.antwort, 500);
      if (status === 'live' && !row.antwort) continue; // ohne Antwort nie in die App
      const { data, error } = await db.from('livo_wissen').update(row).eq('id', id).eq('status', 'keine').select('id');
      if (error) return json({ error: error.message }, 500);
      if (data && data.length) done.push(id);
    }
    out.aktualisiert = done;
  }
  return json(out);
});
