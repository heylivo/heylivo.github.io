-- heylivo: Erinnerungen, auf die man sich verlassen kann (send-reminders).
-- 1. usage.no_mail: wer per Antwort-Mail keine Erinnerungen per E-Mail mehr möchte. Von Hand setzen:
--    update public.usage set no_mail = true where user_id = (select id from auth.users where email = '...');
-- 2. job_state: Ergebnis des letzten täglichen Laufs. Nur für die Edge Function, nicht für die App.
-- 3. Zweiter Versuch am selben Tag: 6:00 und 10:00 UTC. Doppelt kommt nichts, jede Erinnerung wird abgehakt.
-- VOR dem Hochladen der Function send-reminders ausführen. Darf mehrfach ausgeführt werden.

alter table public.usage
  add column if not exists no_mail boolean not null default false;

create table if not exists public.job_state (
  name text primary key,
  ran_on date,
  ok boolean not null default false,
  info jsonb,
  alerted_on date,
  updated_at timestamptz not null default now()
);
alter table public.job_state enable row level security;
revoke all on public.job_state from anon, authenticated;
grant select, insert, update on public.job_state to service_role;

select cron.alter_job(jobid, schedule := '0 6,10 * * *') from cron.job where jobname = 'livo-reminders';

-- Kontrolle: soll "0 6,10 * * *", true, true zeigen
select schedule, active,
       exists (select 1 from information_schema.columns
               where table_schema = 'public' and table_name = 'usage' and column_name = 'no_mail') as spalte_da
from cron.job where jobname = 'livo-reminders';
