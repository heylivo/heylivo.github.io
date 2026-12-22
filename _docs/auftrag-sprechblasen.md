# Auftrag für Rechner 1: Sprechblasen in „Frag Livo“ (22.12.2026)

Geschrieben von Rechner 2. Der Nutzer hat den Entwurf freigegeben: „ja das sieht gut aus“.

**Worum es geht.** „Frag Livo“ soll eine richtige Unterhaltung führen. Die Arbeit ist auf zwei Rechner verteilt:

| | Rechner 2 (Zweig `gespraech`) | Rechner 1 (dieser Auftrag, Zweig `sprechblasen`) |
|---|---|---|
| Teil | Small Talk und kurze Antworten („Ja“, „Nein“, „Warum?“, „Und morgen?“) | Anzeige als Gespräch mit Sprechblasen |
| Dateien | `app/talk.js` (neu), `app/greeting.js`, `app/i18n.js`, `app/index.html` | **nur** `app/app.js` und `app/style.css` |

Rechner 2 führt am Ende beide Zweige zusammen, testet alles gemeinsam und stellt es erst nach dem Okay des Nutzers live.

## Regeln (bitte genau einhalten)

1. **Nur auf dem Zweig `sprechblasen` arbeiten.**
   - Erst `git pull`, dann `git switch sprechblasen`.
   - Am Ende `git push origin sprechblasen`.
   - **Nie auf `main` pushen, nie nach `main` mergen.** `main` ist sofort live auf heylivo.com.
2. **Nur `app/app.js` und `app/style.css` ändern.** Rechner 2 ändert parallel `greeting.js`, `i18n.js` und `index.html`.
   - Die `?v=`-Nummern in `index.html` zählt Rechner 2 beim Zusammenführen hoch.
   - Neue Texte nicht in `i18n.js` eintragen. Falls doch einer nötig ist, unten unter „Ergebnis“ notieren (Schlüssel und Text in 10 Sprachen); Rechner 2 trägt ihn ein.
3. **„Hey Livo“ bleibt genau wie heute.**
   - Großer Mikrofonknopf, `#heard`, Ablauf unverändert.
   - Es geht nur um das Fenster „Frag Livo“, also `showVoice(true)` bzw. `askMode`.
4. **Code wie im Rest der App.** Reines JavaScript im ES5-Stil (`var`, `function`), keine Bibliotheken, keine Skripte von CDNs. Die Dateien haben LF-Zeilenenden.
5. **Testen nur mit der Demo:** `/app/?demo=1&lang=de` usw. Keine echten Konten, keine Konten anlegen, höchstens 2 Headless-Chromes gleichzeitig.
6. **Mit dem Nutzer** auf Deutsch, kurz und Schritt für Schritt sprechen. Den Push des Zweigs hat der Nutzer mit diesem Auftrag schon erlaubt; sonst nichts veröffentlichen.

## So soll es aussehen

Bild: `_docs/sprechblasen-entwurf.png`, links heute, rechts der freigegebene Entwurf.

**Kopf:** wie heute: Griff, dann `<h3>` mit `qa-badge` und „Frag Livo“.

**Gesprächsbereich** (scrollt; ältere Nachrichten rutschen nach oben weg):
- **Livo:** links. Hellblau (`var(--brand-soft)`), dunkle Schrift, Ecke unten links kleiner. Links daneben ein runder Avatar, 28 px, `var(--grad)`, mit `QA_ICON` in Weiß.
- **Nutzer:** rechts. Verlauf `linear-gradient(135deg, var(--blue) 0%, var(--violet) 100%)`, weiße Schrift, Ecke unten rechts kleiner.
- Keine Uhrzeiten und keine sichtbaren Scrollbalken.
- Immer automatisch zur neuesten Nachricht scrollen, auch wenn eine Antwort später nachkommt, etwa beim Wetter.

**Unten in einer Zeile:**
- kleiner runder Sprechknopf (46 px, `var(--grad)`, `QA_ICON`)
- Eingabefeld
- „OK“

Darunter wie heute „Abbrechen“. Der große runde Knopf in der Mitte entfällt in „Frag Livo“.

**CSS aus dem Entwurf** (Vorlage, darf verbessert werden):

```css
.chat { display: flex; flex-direction: column; gap: 8px; max-height: calc(90vh - 200px); overflow: auto; padding: 4px 2px 12px; scrollbar-width: none; }
.chat .row { display: flex; align-items: flex-end; gap: 8px; }
.chat .row.me { justify-content: flex-end; }
.chat .av { flex: none; width: 28px; height: 28px; display: grid; place-items: center; border-radius: 50%; background: var(--grad); color: #fff; }
.chat .av svg { width: 17px; height: 17px; }
.chat .b { max-width: 78%; padding: 10px 13px; font-size: 15.5px; line-height: 1.4; border-radius: 18px; }
.chat .livo .b { background: var(--brand-soft); color: var(--ink); border-bottom-left-radius: 6px; }
.chat .me .b { background: linear-gradient(135deg, var(--blue) 0%, var(--violet) 100%); color: #fff; border-bottom-right-radius: 6px; }
.chatform { align-items: center; margin-top: 6px; }
.chatform .mic-s { flex: none; width: 46px; height: 46px; display: grid; place-items: center; border: 0; border-radius: 50%; background: var(--grad); color: #fff; box-shadow: 0 6px 14px -6px rgba(48,98,249,.65); }
.chatform .mic-s svg { width: 26px; height: 26px; }
```

## Wie es sich verhalten soll

1. **Erste Blase:** Beim Öffnen ist die erste Livo-Blase der Hinweistext (`intro` in `showVoice`, mit Namen aus `name.js`). Er wird wie heute vorgelesen, danach hört Livo zu.
   - Beim allerersten Öffnen ist das die Frage nach dem Namen, `livoName.open()`.
2. **Ablauf einer Frage:**
   - Gesagter oder getippter Text erscheint als Nutzer-Blase.
   - Darunter eine neue Livo-Blase mit der Antwort von `livoAnswer`.
   - Eingabefeld danach leeren.
3. **Während des Zuhörens** soll das, was gerade verstanden wird, in einer vorläufigen Nutzer-Blase stehen, etwa blasser.
   - Status wie „Ich höre zu …“, „Ich habe nichts gehört“ (`voice.nothing`) oder „kein Mikrofon“ (`voice.denied`) erscheint klein, nicht als Antwort von Livo, und überschreibt nie eine Livo-Blase.
   - Der kleine Knopf pulsiert wie heute (`paintMics` setzt die Klasse `on`).
4. **Verlauf nur solange das Fenster offen ist.** Nach dem Schließen ist er weg. Nichts wird gespeichert, weder `localStorage` noch Server.
5. **Name gesetzt** (`livoName` in `understand`): Alte Blasen nicht nachträglich ändern. Nur das Eingabefeld (Platzhalter, `autocomplete`) wie heute anpassen. Livos Antwort steht ja schon als Blase da.

## Schnittstellen, die bleiben müssen

Diese Dinge nutzt `greeting.js`, das Rechner 2 parallel ändert:

- **`#heard` muss immer die aktuelle Livo-Blase sein.** Die neueste Livo-Antwort-Blase bekommt `id="heard"`; der vorherigen die id wegnehmen.
  - `greeting.js` schreibt späte Antworten (Wetter, Reise, Tag) in `document.getElementById("heard")`, siehe `w.later.then` in `livoAnswer`.
  - So landen sie ohne Änderung in der richtigen Blase.
- **Zuhören nicht mehr in `#heard` schreiben, wenn `askMode` gilt.** `listen()` darf Zwischentext und Status in „Frag Livo“ nicht mehr dorthin schreiben, sondern in die vorläufige Nutzer-Blase bzw. die Statuszeile. In „Hey Livo“ bleibt alles wie heute.
  - `listen(prompt)`: Wenn Livo nachfragt („Welcher Ort?“), steht die Frage schon in der Livo-Blase. Der `prompt` muss nicht noch einmal angezeigt werden.
- **Der kleine Sprechknopf behält `id="micBtn"`.** `greeting.js` prüft `document.getElementById("micBtn")`, bevor es nach einer Rückfrage wieder zuhört.
- **Quelle und Knopf:**
  - Die Quelle aus der Wissensdatenbank (`.ask-src`) und der Knopf „Erinnerung eintragen“ (`.ask-add`, `window.livoOffer`) hängen weiter an der aktuellen Livo-Blase. Das passiert von selbst, wenn sie an `#heard` angehängt werden.
  - Beides in der hellblauen Blase gut lesbar gestalten.
- **Neu für die kurzen Antworten (Rechner 2):**
  - Wenn nach `livoAnswer` `window.livoGo === "open"` gesetzt ist und `window.livoOffer` existiert, sofort dasselbe tun wie beim Klick auf „Erinnerung eintragen“ (`canEdit()` → `showPlus()` bzw. `showDraft(...)`).
  - Danach `window.livoGo = null`.
  - Damit öffnet ein gesagtes „Ja“ auf „Soll ich eine Erinnerung eintragen?“ das Formular. Gespeichert wird weiter erst durch Tippen des Nutzers.

## Testen (vor dem Push)

- **Handybreite** 360×640 und 390×844, alle 10 Sprachen. Nichts darf seitlich überstehen; Eingabe und „Abbrechen“ bleiben sichtbar.
  - Lange griechische Texte prüfen.
  - Die Sprache wählt der Parameter `lang`.
- **Abläufe** (Sprechen headless mit `understand(text, true)` nachstellen):
  - getippte Frage, z. B. „Wann ist der nächste Feiertag?“
  - Wetter ohne gemerkten Ort: Livo fragt nach dem Ort, die Antwort kommt später in dieselbe Blase.
  - Erstes Öffnen ohne Namen (`livo.name*` in `localStorage` löschen): Frage nach dem Namen, Antwort „Maria“.
  - Fristenrechner mit Knopf: „Vertrag endet am 31. März, 3 Monate Kündigungsfrist?“
  - Wissensfrage mit Quelle: „Wie lange ist ein Personalausweis gültig?“
  - 10 Fragen hintereinander: scrollt richtig und zeigt immer die neueste Nachricht.
  - Schließen und neu öffnen: Der Verlauf ist leer.
- **„Hey Livo“** sieht aus und verhält sich genau wie vorher. Vorher-nachher-Bild vergleichen.
- **Ein Foto** des fertigen Fensters (de und el) als `_docs/sprechblasen-ergebnis-de.png` und `-el.png` in den Zweig legen.

## Ergebnis (bitte von Rechner 1 ausfüllen)

Erledigt am 22.12.2026 von Rechner 1. Nur `app/app.js` und `app/style.css` geändert; dazu die beiden Fotos.

- **Geändert:**
  - `app/app.js`, `showVoice(true)`:
    - Statt großem Knopf, `.ask-intro` und `.heard` gibt es jetzt Überschrift, `#chat` (Verlauf, `role="log"`), `#chatStatus` (kleine Statuszeile), dann eine Zeile mit kleinem Sprechknopf (`class="mic-s"`, weiter `id="micBtn"`), Eingabe und OK, darunter „Abbrechen“.
    - Die erste Livo-Blase ist der Hinweistext bzw. die Frage nach dem Namen; er wird vorgelesen wie bisher.
    - Ein `MutationObserver` scrollt bei jeder Änderung im Verlauf nach unten, also auch bei späten Antworten.
    - Ohne Spracherkennung im Browser gibt es keinen Sprechknopf; der Hinweis `voice.unsupported` steht in der Statuszeile, bis die erste Frage getippt ist.
  - `app/app.js`, neue Helfer:
    - `chatLivo(text)`: neue Livo-Blase; sie wird `#heard`, die vorige gibt die id ab.
    - `chatMe(text, draft)`: Nutzer-Blase; `draft` ist die vorläufige beim Zuhören, die später fest wird.
    - außerdem `chatRow`, `chatDropDraft`, `chatStatus`, `chatScroll`
  - `app/app.js`, `listen()`:
    - In „Frag Livo“ steht der Zwischentext in der vorläufigen Nutzer-Blase.
    - „Ich höre zu …“, „nichts gehört“ und „kein Mikrofon“ stehen in `#chatStatus`, nie in `#heard`.
    - `prompt` wird dort nicht angezeigt.
    - „Hey Livo“ unverändert.
  - `app/app.js`, `understand()` in `askMode`:
    - Zuerst die Nutzer-Blase, dann eine leere Livo-Blase als `#heard`, **bevor** `livoAnswer` läuft. Späte Antworten aus `w.later` landen so in derselben Blase.
    - Gibt `livoAnswer` nichts zurück, verschwindet die leere Blase wieder.
    - Getippter Text: Das Eingabefeld wird geleert.
    - Name gesetzt: nur Platzhalter und `autocomplete`; der alte `.ask-intro`-Abgleich ist entfernt, alte Blasen bleiben.
    - `.ask-src` und `.ask-add` hängen an der aktuellen Blase.
    - Neu: `window.livoGo === "open"` zusammen mit `window.livoOffer` öffnet sofort das Formular (`openOffer`, wie der Knopf). `livoGo` wird vor und nach `livoAnswer` auf `null` gesetzt.
  - `app/style.css`:
    - `.chat …` nach der Vorlage, dazu: Höhe `calc(90dvh - 250px)` (Ersatz `90vh`), kein sichtbarer Balken, `overscroll-behavior: contain`
    - Blasen mit `white-space: pre-line` (ein `\n` in Antworten wird zum Zeilenumbruch, praktisch für Listen) und `overflow-wrap: anywhere` (lange Wörter brechen um)
    - vorläufige Blase blass (`.row.draft`)
    - `.chat-status` klein und grau
    - `.chatform .mic-s` mit eigenem, kleinerem Pulsieren (`pulse-s`, nicht bei reduzierter Bewegung)
    - `.ask-src` und `.ask-add` passend in der hellblauen Blase
  - Keine neuen Texte; `i18n.js` und `index.html` sind unverändert.

- **Getestet** (Demo, Headless-Edge, höchstens 2 gleichzeitig):
  - **Abläufe auf Deutsch: 30 von 30 Prüfungen bestanden.**
    - erstes Öffnen ohne Namen: Namensfrage, gesprochen „Maria“; die vorläufige Blase wird fest, ohne doppelte Blase
    - getippte Frage, Eingabefeld leer danach
    - „nichts gehört“ und „kein Mikrofon“ nur in der Statuszeile
    - Wissensfrage mit „Wikipedia“
    - Fristenrechner mit Knopf
    - „Ja“ mit `livoGo` öffnet das Formular („Vertrag kündigen / 2026-12-31“)
    - späte Antwort landet in derselben Blase und scrollt mit
    - Wetter ohne Ort: Livo fragt in der Blase nach dem Ort, die Antwort kommt in die neueste Blase
    - 10 Fragen hintereinander: 21 Blasen, immer ganz unten, genau ein `#heard`
    - Schließen und neu öffnen: nur der Hinweistext; im `localStorage` steht nichts vom Verlauf
  - **Handybreite:** 360×640 und 390×844, alle 10 Sprachen, je 4 Fragen. Nichts steht seitlich über, Eingabe und „Abbrechen“ sind sichtbar, das Fenster scrollt nicht selbst (nur der Verlauf). Dazu ein sehr langes griechisches Wort und lange griechische Texte.
  - **„Hey Livo“ gegen `main` verglichen (de und el):**
    - HTML des Fensters gleich
    - „Ich höre zu …“, Zwischentext, Formular nach Frist und Nachfrage „Wann?“ gleich
    - Bildschirmfotos pixelgleich
  - **Testreihen `ask-big` und `ask-when`:** 63 und 27 Fragen in 10 Sprachen, Ausgabe auf `main` und auf dem Zweig identisch, keine JS-Fehler.
  - **Fotos:** `_docs/sprechblasen-ergebnis-de.png` und `-el.png` (390×844).

- **Offen oder Hinweise für Rechner 2:**
  1. **„Ja“ zum Formular:** `livoAnswer` setzt am Anfang `window.livoOffer = null` (vor dem Fristenrechner). Das Formular öffnet sich nur, wenn nach `livoAnswer` **beides** gesetzt ist: `livoGo === "open"` und `livoOffer`. `talk.js` muss das Angebot der vorigen Antwort also merken und wieder setzen. Im Test habe ich das so nachgestellt.
  2. `.ask-intro` gibt es in „Frag Livo“ nicht mehr, der Hinweistext ist die erste Blase. Falls `talk.js` oder `greeting.js` darauf zugreift, bitte anpassen.
  3. `chatLivo(text)` und `chatMe(text)` sind global. `talk.js` kann damit bei Bedarf eine zusätzliche Livo-Blase anlegen; sie wird dann `#heard`.
  4. Unverändert aus `greeting.js`: Eine späte Antwort wird verworfen, wenn inzwischen schon wieder zugehört wird (`listening`).
  5. In `index.html` beim Zusammenführen `app.js` und `style.css` hochzählen (`?v=`).
