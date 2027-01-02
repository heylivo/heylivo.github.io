# Zähler der Startseite (02.01.2027)

- `zaehlen.js` (nur `index.html` und `en/index.html`): zählt Besuche und Klicks zur App je Sprache über `web_zaehlen()`
  (`supabase/0028_web_zaehler.sql`, Tabelle `web_zaehler`). Kein Cookie (`credentials: "omit"`, Supabase würde sonst `__cf_bm` setzen), nichts im Browser.
- Nicht gezählt: Neuladen, Zurück, Wechsel DE/EN, Bots, andere Adressen als heylivo.com (auch lokale Tests).
- Testen-Links tragen `knopf=testen-de|en`; `app.js` legt das beim neuen anonymen Konto als `user_metadata.knopf` ab.
- Wochenbericht: Abschnitt „Startseite heylivo.com“. Fehlt die Tabelle, fehlt nur der Abschnitt.
- Datenschutz: Abschnitte 1, 2 und 3 in DE und EN. Neue Zählwerte dort ergänzen.
