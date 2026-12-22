# Frag Livo – Gespräch (Rechner 2) – Stand 22.12.2026

Branch `gespraech` (nur lokal auf Rechner 2, noch nicht gepusht, nicht live).
Teil von Rechner 1: Sprechblasen auf Branch `sprechblasen` (Auftrag: `_docs/auftrag-sprechblasen.md`).

## Was neu ist

**Neue Datei `app/talk.js`** – Small Talk in allen 10 Sprachen, ohne KI:

- Gruß nach Tageszeit, mit Vornamen: „Guten Morgen Maria! Wie kann ich dir helfen?“
- „Wie geht's?“ → „Danke, mir geht's gut! Und dir?“ → „Gut, und dir?“ → „Das freut mich! … Soll ich dir zeigen, was heute ansteht?“ → „Ja“ → Livo nennt die Termine von heute.
- Stimmungen: gut, schlecht, müde, gestresst, traurig, krank, Langeweile (Langeweile → Beispiel „Wann sind 2027 Brückentage?“).
- Feste Themen: Wer bist du, Bist du eine KI (Antwort: „Nein, keine KI, eine App“), Wie alt bist du, Wer hat dich gemacht, Wo wohnst du, Bist du da, Lob, Kritik, Danke für die Hilfe, Entschuldigung, Lachen, Gute Nacht, Tschüss, Feiertagswünsche, Geburtstag, Namenstag (de/es/fr/it/pl).
- Kurze Antworten:
  - „Ja“/„Nein“ auf Livos Angebot.
  - „Ja“ auf „Erinnerung eintragen“: Livo antwortet „Gern! Hier kannst du die Erinnerung eintragen.“ und setzt `window.livoGo = "open"`. Das Formular öffnet `app.js` (Teil von Rechner 1).
  - „Warum?“ / „Woher weißt du das?“ erklärt die Quelle der letzten Antwort (Einträge, MET Norway, EZB, Feiertage, Wikipedia, Kalender, warum Livo nichts selbst ändert).
  - „Echt?“ → „Ja! …“.
  - „Nochmal“ / „Wie bitte?“ → wiederholt die letzte Antwort.
- „Sei still“ wird nur angezeigt, nicht gesprochen.

**`app/greeting.js`**

- `livoAnswer` fragt `livoTalk` gleich nach dem Vornamen. „Ja“ auf ein Angebot stellt die angebotene Frage („Was steht heute an?“).
- Merkt die letzte Antwort in `window.livoLast = { q, t, kind, at, n, offer }`. `kind` sagt, woher die Antwort kommt.
- Späte Antworten (Wetter, Reise, Tag) werden in `livoLast` nachgetragen.
- Fehler behoben: „Erinnerung eintragen“ stand auch unter der nächsten Antwort zur Bedienung. `livoOffer` wird jetzt bei jeder Frage geleert.

**`app/name.js`**

- „Guten Morgen“ oder „Gut“ als Antwort auf „Wie darf ich dich nennen?“ wird nicht mehr als Name gespeichert.
- Türkisch: „Benim adım ne?“ (= „Wie heiße ich?“) und „Bana yardım et“ werden nicht mehr als Name gespeichert.

**`app/index.html`**: `talk.js?v=1` nach `help.js`; greeting v=53, name v=6.

## Tests (22.12., Demo `?demo=1`, Chrome headless)

- Gesprächsabläufe in allen 10 Sprachen: 384 Sätze (Gruß, Wie geht's, Stimmung, Ja/Nein, Warum, Nochmal, Namen). Nach 3 kleinen Korrekturen alle richtig.
- Regression mit den alten 1904 Fragen: 38 Antworten anders.
  - 37 davon sind gewollt. „Hallo Livo“, „Wie geht's?“, „Ich liebe dich“ und „Mir ist langweilig“ bekommen jetzt eine Gesprächsantwort statt der Terminliste oder des Hilfetexts.
  - 1 Antwort ist nur eine andere Uhrzeit (Bali).
  - Kein Fehler.

## Noch offen

- Rechner 1 pusht `sprechblasen` → zusammenführen, alles zusammen testen, `?v=` erhöhen (app.js, style.css, greeting, talk).
- Live erst nach OK.
