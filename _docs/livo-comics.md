# Livo-Comics (Videoreihe ab 02.01.2027)

20 lustige Comic-Videos mit dem Livo-Maskottchen, nur auf Deutsch, je 17 bis 22 Sekunden. Sie zeigen den Nutzen der App.

- **Instagram:** automatisch über `automation/promo/promo.csv` (`livo-NN-de.mp4`), etwa alle 4 Tage statt eines alten deutschen Reels, 02.01. bis 14.03.2027. Folge 15 (Weihnachtsmann im Sommer) kommt am 24.06.2027.
- **Facebook:** automatisch über Buffer (seit 02.01.2027), am selben Tag wie Instagram. Nichts von Hand einplanen.
- **Pinterest:** `pinterest.csv` einmal hochladen, Pinnwand „Livo Comics“.
- **TikTok:** automatisch über Buffer ab Folge 05 am 06.01.2027 (Folge 01 wurde am 02.01. von Hand gepostet).
- **YouTube:** Folgen 01 bis 20 sind in YouTube Studio eingeplant. Folgen 51 bis 100 gehen automatisch über Buffer: `post_promo.py` postet nur, was einen Titel in `automation/promo/youtube.json` hat. 01 bis 20 dort nicht eintragen, sonst erscheinen sie doppelt.
- **Buffer:** Gratis-Plan, Schlüssel liegt als GitHub-Secret `BUFFER_API_KEY`. Instagram NICHT in Buffer verbinden, sonst wird doppelt gepostet. Prüfen: Workflow „Buffer“ mit `kanaele`.
- Dateien, Texte und Termine: Filme in `automation/promo`, Texte in `plan.py` (der Desktop-Ordner wurde am 02.01.2027 gelöscht). Werkzeuge: `C:\Projekte\frag-livo-werkzeug\video`.

## Folgen 51 bis 100 (ab 08.01.2027)

50 weitere Comics nach Ideen des Inhabers. Sie ersetzen vom 08.01. bis 22.05.2027 alte deutsche Reels in `promo.csv`, so kommt etwa alle 2 Tage ein Comic. Jede Folge geht am selben Tag auf Instagram, Facebook, TikTok und YouTube. Termine und Texte: `plan2.py` in `C:\Projekte\frag-livo-werkzeug\video`. Kopien der Filme: `Videos\Livo-Comics 51-100` auf Rechner 2.
