// heylivo: Zugang des wöchentlichen Ablaufs "Livo-Wissen" (.github/workflows/livo-wissen.yml) zur Wissensdatenbank.
// Nur mit dem Schlüssel WISSEN_TOKEN (Secret in Supabase und gleichlautend in GitHub), nie aus der App.
//   GET  ?fragen=1      -> offene Fragen (livo_fragen); löscht vorher alle, die älter als 90 Tage sind
//   GET  ?eintraege=1   -> alle Einträge (livo_wissen, jeder Status), damit nichts doppelt entsteht; löscht vorher
//                          "keine Antwort" und nicht freigegebene Vorschläge (status keine / pruefen) nach 90 Tagen
//   POST { neu: [...], erledigt: [ids] }  -> Einträge anlegen (live, pruefen oder keine), verarbeitete Fragen löschen
//   POST { freigeben: [ids] }             -> wieder in die App ("/ok 12" im Übersichts-Issue, status = live)
//   POST { loeschen: [ids] }              -> Einträge aus der App nehmen (status = geloescht)
//   POST { aktualisieren: [{ id, status, frage, varianten, antwort, quelle }] } -> nur Einträge mit status keine: z. B.
//        eine vorgemerkte Unterhaltungsfrage (quelle "gespraech") beantworten (status live) oder als erledigt markieren
//        (quelle "gespraech:nein") - der monatliche Lauf .github/workflows/livo-gespraech.yml (seit 23.12.2026)
// "Verify JWT" AUS (die Prüfung macht der Schlüssel). Tabellen: supabase/0023_livo_wissen.sql
// @ts-nocheck

import { createClient } from 'npm:@supabase/supabase-js@2';

const db = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '');
const TOKEN = Deno.env.get('WISSEN_TOKEN') ?? '';
const LANGS = ['de', 'en', 'el', 'es', 'fr', 'it', 'nl', 'pl', 'pt', 'tr'];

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
    const { data, error } = await db.from('livo_wissen').select('id,lang,land,frage,varianten,status,quelle,erstellt').limit(20000);
    return error ? json({ error: error.message }, 500) : json({ eintraege: data });
  }
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  let body;
  try { body = await req.json(); } catch { return json({ error: 'Bad request.' }, 400); }
  const out: Record<string, unknown> = {};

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
