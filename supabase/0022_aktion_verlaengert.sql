-- heylivo: Aktion "25 × 1 Jahr Livo Plus" verlängert (17.12.2026).
-- Teilnahme jetzt bis 28.02.2027, Code einlösbar bis 31.03.2027 (Teilnahmebedingungen aktion.html und
-- en/giveaway.html). Es bleibt bei höchstens 25 Einlösungen. GIFTTEST (Testcode) läuft gleich lang.
-- Im Supabase-SQL-Editor ausführen. Darf mehrfach ausgeführt werden.

update public.gift_codes set valid_until = '2027-03-31 23:59:59 Europe/Berlin' where code in ('HEYLIVO25', 'GIFTTEST');

-- Kontrolle: bis wann gültig und wie viele schon eingelöst sind
select c.code,
       to_char(c.valid_until at time zone 'Europe/Berlin', 'DD.MM.YYYY HH24:MI') as gueltig_bis,
       c.max_uses as hoechstens,
       (select count(*) from public.gift_redemptions r where r.code = c.code) as eingeloest
from public.gift_codes c
where c.code in ('HEYLIVO25', 'GIFTTEST')
order by c.code;
