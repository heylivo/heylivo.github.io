-- heylivo: Wissensdatenbank für "Frag Livo" (21.12.2026)
--
-- livo_fragen: Fragen, die Livo nicht beantworten konnte - ohne Konto-Bezug, vorher in der App gekürzt
--   (Zahlen, E-Mail-Adressen, Links, Namen aus den eigenen Fristen entfernt). Jeder darf eintragen, niemand lesen;
--   nur die Server-Funktion "wissen" liest sie. Nach 90 Tagen löscht die Funktion sie, verarbeitete sofort.
-- livo_wissen: Antworten, die der wöchentliche Ablauf (.github/workflows/livo-wissen.yml) aus Quellen (heylivo-Texte,
--   Wikipedia) geschrieben und zweimal geprüft hat; sie gehen von selbst in die App. "/loeschen 12" im Übersichts-Issue
--   nimmt eine wieder heraus. Jeder darf die freigegebenen lesen (status = 'live').
--   status: live = in der App, pruefen = wartet auf Freigabe ("/ok 12", nach 90 Tagen gelöscht),
--   geloescht = von Hand entfernt, keine = keine Antwort gefunden (90 Tage nicht noch einmal versuchen).
--   land: nur für dieses Land (z. B. Gesetze, 'DE'), leer = für alle. lang: Sprache der Frage und Antwort.
--
-- Ausführen: Supabase -> SQL Editor -> diese Datei einfügen -> Run. Kann gefahrlos mehrmals laufen.

create table if not exists public.livo_fragen (
  id bigint generated always as identity primary key,
  text text not null check (char_length(text) between 2 and 200),
  lang text not null check (char_length(lang) between 2 and 5),
  land text check (land is null or char_length(land) <= 3),
  erstellt timestamptz not null default now()
);
alter table public.livo_fragen enable row level security;
drop policy if exists "livo_fragen eintragen" on public.livo_fragen;
create policy "livo_fragen eintragen" on public.livo_fragen
  for insert to anon, authenticated
  with check (char_length(text) between 2 and 200 and char_length(lang) between 2 and 5);
-- kein select/update/delete für App-Nutzer: nur die Server-Funktion (service_role) liest und löscht

create table if not exists public.livo_wissen (
  id bigint generated always as identity primary key,
  lang text not null,
  land text,
  frage text not null,
  varianten text[] not null default '{}',
  antwort text not null default '',
  quelle text,
  quelle_url text,
  status text not null default 'pruefen',
  erstellt timestamptz not null default now()
);
-- Zustände (auch, wenn die Tabelle schon mit der ersten Fassung angelegt wurde)
alter table public.livo_wissen alter column status set default 'pruefen';
alter table public.livo_wissen drop constraint if exists livo_wissen_status_check;
alter table public.livo_wissen add constraint livo_wissen_status_check check (status in ('pruefen', 'live', 'geloescht', 'keine'));
create index if not exists livo_wissen_lang on public.livo_wissen (lang, status);
alter table public.livo_wissen enable row level security;
drop policy if exists "livo_wissen lesen" on public.livo_wissen;
create policy "livo_wissen lesen" on public.livo_wissen
  for select to anon, authenticated
  using (status = 'live');
-- schreiben nur die Server-Funktion "wissen" (service_role)

-- Rechte: Dieses Projekt gibt neuen Tabellen keine Rechte von selbst (wie 0004_service_role_grants.sql).
-- App (anon, authenticated): Fragen eintragen, freigegebene Antworten lesen. Funktion "wissen" (service_role): alles.
grant insert on public.livo_fragen to anon, authenticated;
grant select on public.livo_wissen to anon, authenticated;
grant select, insert, update, delete on public.livo_fragen to service_role;
grant select, insert, update, delete on public.livo_wissen to service_role;
