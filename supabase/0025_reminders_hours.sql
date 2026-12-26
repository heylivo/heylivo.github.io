-- heylivo: Erinnerungen kommen überall morgens an, nicht nachts (send-reminders, slotOf).
-- Der Job läuft jetzt zu jeder vollen Stunde von 6 bis 23 Uhr UTC. Die Function wählt aus, wer gerade dran ist:
-- Deutschland und die meisten Länder wie bisher um 6:00 UTC, Großbritannien und Portugal im Winter eine Stunde später,
-- Amerika am dortigen Morgen. Vier Stunden danach gibt es für jeden einen zweiten Versuch.
-- VOR dem Hochladen der Function send-reminders ausführen. Darf mehrfach ausgeführt werden.

select cron.alter_job(jobid, schedule := '0 6-23 * * *') from cron.job where jobname = 'livo-reminders';

-- Kontrolle: soll "0 6-23 * * *" und true zeigen
select schedule, active from cron.job where jobname = 'livo-reminders';
