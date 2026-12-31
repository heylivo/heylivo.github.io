-- heylivo: Wiederholung am Monatsende und mit Ende.
-- month_day    = Tag, der im Monat gemeint ist (29, 30 oder 31). 31 = immer der letzte Tag des Monats:
--                31. Januar, 28. Februar, 31. März, 30. April … Leer = der Tag aus due.
-- repeat_until = Datum der letzten Wiederholung ("10-mal"). Leer = ohne Ende.
-- VOR dem Hochladen der Functions send-reminders und calendar und der App ausführen. Darf mehrfach ausgeführt werden.

alter table public.deadlines
  add column if not exists month_day smallint check (month_day between 29 and 31),
  add column if not exists repeat_until date;

-- Fristen, die sich schon in Monaten wiederholen und am 29., 30. oder 31. stehen: diesen Tag merken
update public.deadlines
set month_day = extract(day from due)::smallint
where every_months > 0 and not from_done and month_day is null and extract(day from due) >= 29;

-- Kontrolle: soll zwei Zeilen zeigen (month_day, repeat_until)
select column_name, data_type
from information_schema.columns
where table_schema = 'public' and table_name = 'deadlines' and column_name in ('month_day', 'repeat_until')
order by column_name;
