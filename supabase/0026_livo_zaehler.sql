-- heylivo: anonymer Tageszähler für "Frag Livo" (27.12.2026)
-- Eine Zeile je Tag und Sprache. Kein Fragetext, kein Konto, kein Standort.
--   ja = beantwortet, unsicher = "Meinst du …?", nein = nicht gewusst,
--   runter = Daumen runter, bestaetigt = "Ja" auf "Meinst du …?"
-- Die App darf nur hochzählen (livo_zaehlen), lesen darf nur der Server (Wochenbericht) und du hier in Supabase.
-- Ausführen: Supabase -> SQL Editor -> diese Datei einfügen -> Run. Kann gefahrlos mehrmals laufen.

create table if not exists public.livo_zaehler (
  tag date not null,
  lang text not null,
  ja integer not null default 0,
  unsicher integer not null default 0,
  nein integer not null default 0,
  runter integer not null default 0,
  bestaetigt integer not null default 0,
  primary key (tag, lang)
);
alter table public.livo_zaehler enable row level security;
revoke all on public.livo_zaehler from anon, authenticated;
grant select on public.livo_zaehler to service_role;

create or replace function public.livo_zaehlen(sprache text, was text)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  if sprache is null or sprache not in ('de', 'en', 'el', 'es', 'fr', 'it', 'nl', 'pl', 'pt', 'tr')
     or was is null or was not in ('ja', 'unsicher', 'nein', 'runter', 'bestaetigt') then
    return;
  end if;
  insert into public.livo_zaehler as z (tag, lang, ja, unsicher, nein, runter, bestaetigt)
  values ((now() at time zone 'Europe/Berlin')::date, sprache,
    (was = 'ja')::int, (was = 'unsicher')::int, (was = 'nein')::int, (was = 'runter')::int, (was = 'bestaetigt')::int)
  on conflict (tag, lang) do update set
    ja = z.ja + excluded.ja,
    unsicher = z.unsicher + excluded.unsicher,
    nein = z.nein + excluded.nein,
    runter = z.runter + excluded.runter,
    bestaetigt = z.bestaetigt + excluded.bestaetigt
  where z.ja + z.unsicher + z.nein + z.runter + z.bestaetigt < 20000; -- Schutz vor Missbrauch
end;
$$;
revoke all on function public.livo_zaehlen(text, text) from public;
grant execute on function public.livo_zaehlen(text, text) to anon, authenticated;

-- Kontrolle, erwartet: true, true, false
select has_function_privilege('anon', 'public.livo_zaehlen(text, text)', 'execute') as zaehlen_anonym,
       has_function_privilege('authenticated', 'public.livo_zaehlen(text, text)', 'execute') as zaehlen_konto,
       has_table_privilege('anon', 'public.livo_zaehler', 'select') as lesen_anonym;
