# Menü unten am Handy (02.01.2027)

- Gilt nur bis 600 px Breite (auch in der Play-App). Am Computer bleibt alles wie vorher.
- Start · Kalender · (+) Neu · Frag Livo · drei Punkte (ohne Wort, in allen 10 Sprachen). Überschrift der Seite: "Mehr".
- Code: `app/menue.js` (Ablauf steht oben in der Datei), Aussehen: letzter Block in `app/style.css`.
- Hinter den drei Punkten: Konto, Erinnerungen, Livo Plus, Kalender verbinden, Sprache, So funktioniert's, Ratgeber, Website (nicht in der Play-App), Impressum/Datenschutz/AGB.
- Glocke oben rechts: rot und durchgestrichen = Erinnerungen aus. Roter Punkt an den drei Punkten = Konto nicht gesichert.
- "Schon gewusst?" erscheint am Handy nicht.
- Ändert sich ein Weg in der App, auch die Texte in `menue.js` (help, answer) anpassen: Frag Livo erklärt damit die Wege.
- Nach Änderungen `?v=` in `app/index.html` erhöhen.
