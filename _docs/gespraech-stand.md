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

## Zusammengeführt mit `sprechblasen` (22.12., Rechner 2)

- `sprechblasen` (643b8fa, Rechner 1) in `gespraech` zusammengeführt, ohne Konflikte (Merge 51bc009).
- Hinweise von Rechner 1 geprüft:
  - Hinweis 1 („Ja“ öffnet das Formular): war in `greeting.js` schon so gebaut.
  - Hinweis 2: `.ask-intro` wird außerhalb von `app.js` nirgends benutzt.
  - Hinweis 5: `?v=` erhöht.
- Neu dazu in `greeting.js`:
  - Nach einer Gesprächsantwort oder einem angenommenen Angebot verfällt eine offene Rückfrage „Für welchen Ort?“ (`livoPlaces.clear()`).
  - Vorher galt nach „Wird es heute regnen?“ → „Für welchen Ort?“ → „Mir geht's super“ → „Ja“ die Frage „Was steht heute an?“ als Ortsname („Diesen Ort finde ich nicht.“).
  - Ausnahme: „Warum?“ und „Nochmal“.
- `index.html`: app.js v=142, style.css v=135, greeting.js v=54.
- **Tests im echten Fenster** (Sätze getippt, Demo, 390×844):
  - 340 Gesprächssätze in 10 Sprachen: keine Probleme.
    - Antwort immer in der neuesten Blase, genau ein `#heard`, Verlauf unten, Eingabefeld leer.
    - Das Fenster selbst scrollt nicht.
    - Keine JS-Fehler.
  - „Ja bitte“ nach der Widerrufsfrist öffnet das Formular (de, en).
  - Dazu 31 Sonderfälle:
    - Name beim ersten Öffnen (de, el)
    - Knopf „Erinnerung eintragen“
    - Ortsfrage mit dem Fix
    - „Sei still“ (Text steht da, wird nicht vorgelesen)
    - späte Antworten in derselben Blase
- **Regression mit 1904 Fragen:** gegenüber dem Stand vor dem Zusammenführen nur Uhrzeiten und Tageszeit-Grüße anders. Dazu 2 Ladezeit-Ausreißer, beim zweiten Lauf gleich.
- **Wetter im Test:** von `localhost` aus „nicht erreichbar“. Der Wetterdienst antwortet nur heylivo.com; auf der echten Seite gilt das nicht.
- **Schon vorher so (unverändert gegenüber `main`):**
  - ~~Englisch „Contract ends on 31 March, 3 months notice?“ wird nicht als Frist erkannt.~~ Behoben am 23.12. (Rechner 1, `app/notice.js`): Englisch „3 months notice“ / „notice of 3 months“, Griechisch „3 μήνες προειδοποίηση“, Spanisch „plazo de cancelación“, Türkisch „ihbar süresi“ zählen jetzt als Kündigungsfrist.
  - „Wie lange ist ein Personalausweis gültig?“ nennt in der Demo den eigenen Eintrag statt Wikipedia.

## Noch offen

- Erledigt: zusammengeführt und zusammen getestet (siehe oben).
- Live erst nach OK.

## Monatliche Gesprächsantworten (Rechner 1, live seit 23.12.2026)

Fragen zur Unterhaltung, die Frag Livo nicht beantworten kann ("Ich habe Hunger", "Bist du glücklich?"), bekommen
einmal im Monat automatisch eine Antwort - kostenlos, ohne KI-Anbieter, ohne Zutun.

- Montags (`livo-wissen.yml`): das kleine Modell (Qwen2.5 7B) sortiert jede Frage mit englischer Übersetzung (DeepL):
  wissen / gespraech / persoenlich. Unterhaltung -> vorgemerkt (status keine, quelle `gespraech`). Witze -> nur als
  erledigt vorgemerkt (`gespraech:witz`). Wissensfragen ohne Antwort -> Sicherheitsnetz `gespraech:vielleicht`.
- Am 1. jedes Monats 04:00 UTC (`livo-gespraech.yml`, `--gespraech`): Qwen2.5 14B auf GitHub schreibt NUR Englisch;
  DeepL (Funktion `wissen`, Aktion `uebersetzen`, Secret DEEPL_API_KEY) übersetzt Frage hin und Antwort zurück,
  Griechisch und Türkisch über Deutsch ("du"). Prüfungen (`talkChecked`): ≤ 2 Sätze, keine Zahlen/Links/Emojis,
  kein Mensch/KI/Firma, keine Versprechen ("I'll", "let me", "me too"), richtige Sprache, keine fremde Schrift,
  Griechisch nie Sie-Form. Bestanden -> live (land null). Übersicht als Issue (Label livo-wissen), `/loeschen 12`.
- Witze erzählt Livo nicht (Entscheidung 23.12.): die freien Modelle schreiben schwache Witze; die App antwortet
  weiter "Das geht leider nicht" (help.js).
- 7 Probeläufe am 23.12. (Issues #3-#9, Label livo-probe): erst Griechisch unbrauchbar, dann über Englisch + DeepL
  fehlerfrei in allen Sprachen. Probe-Zweig gelöscht; Probelauf neu: `--probe` mit LIVO_TALK_MODELS,
  LIVO_PROBE_LANGS, LIVO_PROBE_EXTRA (seed-gespraech.json).
- Erster echter Monatslauf: 01.01.2027 06:00 griechischer Zeit (nur Fragen, die ab dem Montagslauf 28.12. vorgemerkt werden).
