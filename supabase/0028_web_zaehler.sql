-- heylivo: anonymer Tageszähler für die Startseite (02.01.2027)
-- Eine Zeile je Tag und Sprache (de, en). Kein Konto, keine IP-Adresse, kein Gerät, keine Herkunft.
--   besuch = Startseite geöffnet, testen = Klick auf "30 Tage kostenlos testen",
--   oeffnen = Klick auf "App öffnen" oder "Jetzt starten", demo = Klick auf "Demo ansehen"
-- Die Startseite darf nur hochzählen (web_zaehlen, zaehlen.js), lesen darf nur der Server (Wochenbericht) und du hier in Supabase.
-- Ausführen: Supabase -> SQL Editor -> diese Datei einfügen -> Run. Kann gefahrlos mehrmals laufen.

create table if not exists public.web_zaehler (
  tag date not null,
  lang text not null,
  besuch integer not null default 0,
  testen integer not null default 0,
  oeffnen integer not null default 0,
  demo integer not null default 0,
  primary key (tag, lang)
);
alter table public.web_zaehler enable row level security;
revoke all on public.web_zaehler from anon, authenticated;
grant select on public.web_zaehler to service_role;

create or replace function public.web_zaehlen(sprache text, was text)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  if sprache is null or sprache not in ('de', 'en')
     or was is null or was not in ('besuch', 'testen', 'oeffnen', 'demo') then
    return;
  end if;
  insert into public.web_zaehler as z (tag, lang, besuch, testen, oeffnen, demo)
  values ((now() at time zone 'Europe/Berlin')::date, sprache,
    (was = 'besuch')::int, (was = 'testen')::int, (was = 'oeffnen')::int, (was = 'demo')::int)
  on conflict (tag, lang) do update set
    besuch = z.besuch + excluded.besuch,
    testen = z.testen + excluded.testen,
    oeffnen = z.oeffnen + excluded.oeffnen,
    demo = z.demo + excluded.demo
  where z.besuch + z.testen + z.oeffnen + z.demo < 50000; -- Schutz vor Missbrauch
end;
$$;
revoke all on function public.web_zaehlen(text, text) from public;
grant execute on function public.web_zaehlen(text, text) to anon, authenticated;

-- Kontrolle, erwartet: true, false
select has_function_privilege('anon', 'public.web_zaehlen(text, text)', 'execute') as zaehlen_anonym,
       has_table_privilege('anon', 'public.web_zaehler', 'select') as lesen_anonym;
