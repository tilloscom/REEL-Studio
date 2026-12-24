# Reel-Studio – Hinweise für Claude Code

## Wer ich bin und wie du mit mir arbeitest
- Ich bin Till. Ich kann nicht programmieren und baue dieses Projekt per „Vibecoding“ mit Claude.
- Antworte auf Deutsch, locker und direkt. Erklär Technik in einfachen Worten, ohne Fachchinesisch.
- Bei größeren Änderungen (neues Spiel, Umbau, mehrere Dateien) erklärst du mir **zuerst kurz deinen Plan** und wartest auf mein Okay.
- Kleine Änderungen (Text, Farbe, ein Land ergänzen) darfst du direkt machen.
- Teste jede Änderung im Browser (Seite lädt, Vorschau läuft, keine Fehler in der Konsole), bevor du sagst, dass sie fertig ist.
- Speichere nach jeder funktionierenden Änderung mit einem Commit und einer kurzen deutschen Nachricht, z. B. „Spanien zu den Ländern hinzugefügt“. Pushen nur, wenn ich es sage.
- Sag mir am Ende in 1–3 Sätzen, was sich geändert hat und wie ich es ausprobiere.

## Was das Reel-Studio ist
Eine Web-App im Browser, die Hochkant-Videos (1080×1920, 30 FPS) für meine Short-Form-Kanäle erzeugt: Physik-Simulationen und Pixel-Rätsel mit Live-Vorschau, Aufnahme im Browser (MediaRecorder, MP4 wenn möglich, sonst WebM) und Download.

Meine Kanäle (posten auf YouTube Shorts, Instagram Reels, TikTok, X, Facebook):
- **oneballoverflow** – Overflow XL (tausende Farbbälle)
- **nationballwars** – Länder-Spiele (Flag Wars, Marble Race, Square Race …)
- **onepixelguess** – Guess the … (Pixel-Rätsel)

## Starten
- Einfach `index.html` im Browser öffnen, oder `python3 -m http.server` im Projektordner und http://localhost:8000 öffnen.
- Kein Build, keine Pakete, kein Framework. Reines HTML, CSS und JavaScript.
- Download: Auf claude.ai läuft er über die Artifact-Funktion (`claude.use('downloads')`), lokal und auf GitHub Pages als normaler Browser-Download (Fallback in `js/12-start.js`).

## Aufbau
```
index.html            Oberfläche (Kanäle, Spiele, Formulare, Vorschau) + Reihenfolge der Skripte
css/style.css         Gestaltung der Bedienoberfläche: die Seite nimmt über data-ch am <html> Farben, Schrift und Formen des Kanals an (overflow/nations/guess, plan = neutral)
js/01-grundlagen.js   Hilfsfunktionen ($, Farben, Canvas cv/cx)
js/02-physik.js       Konstanten (W, H, FPS …), Zufall (mulberry), Stöße
js/03a-flaggen-bilder.js  Echte Länderflaggen als Vektorgrafik (FLAG_SVG, Quelle flag-icons, MIT-Lizenz), fest eingebaut
js/03-flaggen.js      Länder (F = alle Teilnehmer), Flaggen laden und zeichnen (FLAGS_READY, flagCrop), Teamfarben (FLAG_COL)
js/04-teams.js        Eigene Teams, Monate/Sternzeichen (SET12), Kategorien (CATS), Interaktions-Stufen (TIER)
js/05-audio.js        Soundeffekte (SND)
js/06-musik.js        Musik (SONGS, STYLES, MUS)
js/07-zeichnen.js     Spieltexte (GAMES), Hintergründe, Scoreboard, Sieger, Outro, Teilen-Aufforderung
js/07b-stil.js        Neuer Look (Regeln: design-ref/README.md): Farben (THEME), Schriften, Hintergrund, HUD, Bälle mit Glanz, kleine Zeilen im Video (subLine, hudLine: mind. 34 px, sonst am Handy unlesbar); STYLED = Spiele, die ihn schon nutzen
js/spiele/*.js        je ein Spiel: Einstellungen + Simulationsklasse + Zeichenfunktion (frameXxx)
js/08-spiele-liste.js SIMS, FRAMES, TikTok-Länge (LONG), Dauer-Bereiche (RANGE), findSeed
js/09-aufnahme.js     Vorschau, Aufnahme, Download-Knopf
js/09b-cover.js       Cover-Bild (PNG) zu jedem Video + Serien-Nummer pro Kanal (makeCover, coverCanvas, seriesNext/seriesUse)
js/10-oberflaeche.js  Bedienung, eigene Teams, Kanal- und Spielauswahl (TABS, setMode, navUI, Spielbilder drawThumb), ZIP
js/11-wochenplan.js   Wochenplan-Import (JSON aus dem Trend-Scout)
js/12-start.js        Start
```

**Wichtig:** Alle JS-Dateien sind klassische Skripte ohne Module und teilen sich einen gemeinsamen Bereich. Was in einer Datei mit `const`/`function` oben definiert ist, ist in allen anderen sichtbar. Die **Reihenfolge der `<script>`-Tags in `index.html` zählt**: Was beim Laden sofort gebraucht wird (z. B. `SIMS` braucht die Spielklassen), muss vorher geladen sein. Keine Module oder Build-Tools einführen, ohne mich zu fragen. Die Seite soll auch per Doppelklick auf `index.html` funktionieren.

## Neues Spiel einbauen – Checkliste
1. Neue Datei `js/spiele/<name>.js`: Einstellungs-Objekt, Klasse `XxxSim` (ohne DOM, deterministisch über `mulberry(seed)`, Eigenschaften `over`, `winner`, Methode `step()`), Funktion `frameXxx(st,sound)`.
2. Script-Tag in `index.html` vor `js/08-spiele-liste.js`.
3. In `js/08-spiele-liste.js`: `SIMS`, `FRAMES`, `RANGE`, `RANGE_LONG` und `LONG` (TikTok-Länge) ergänzen.
4. In `js/07-zeichnen.js`: Eintrag in `GAMES` (Tab-Name, Titel, Untertitel EN/DE, Hinweis).
5. Eintrag in `TABS` und `THUMB_AT` (Moment fürs Spielbild, ohne Sieger) in `js/10-oberflaeche.js`; den Kanal legt `GAME_THEME` in `js/07b-stil.js` fest (ohne Eintrag: nationballwars). Der Auswahl-Knopf entsteht daraus von selbst.
6. Wochenplan-Import prüfen (`js/11-wochenplan.js`), damit der Spielname im JSON funktioniert.
7. Cover prüfen (`js/09b-cover.js`): Länder-Spiele bekommen das Kampfplakat automatisch, andere Spiele brauchen eine eigene Zeichenfunktion.
8. Normal und mit TikTok-Länge testen: Dauer im Bereich, Sieger korrekt, Outro sichtbar.

## Wochenplan-Format (Import)
JSON-Liste, ein Objekt pro Video. Felder u. a.: `day`, `date` (YYYY-MM-DD), `time`, `channel`, `game` (`mass`, `flag`, `escape`, `race`, `grow`, `dup`, `overflow`, `square`, `territory`, `guess`, `cups`), `teams` (Codes aus `F`, z. B. `"germany"`; Monate `"month:july"`, Sternzeichen `"zodiac:leo"`, alle 12 mit `"month:all"` / `"zodiac:all"`; nur reine Monats- bzw. Sternzeichen-Listen dürfen bis 12 Teilnehmer haben, sonst max. 8), `winner`, `long`, `lang` (`en`/`de`), `title`, `footer` (`/` = Zeilenumbruch), `cta` (`-` = aus), `music` (`off`/`beat`/`melody`, fehlt = aus), `song`, `style`, `sound` (Trend-Sound als Text, wird erst beim Hochladen in der App hinzugefügt; ist er gesetzt, bleibt die eingebaute Musik aus; steht in der Upload-Liste der ZIP). Escape: `rings` (`5`/`50`/`100`/`300`, fehlt = 5), `flash` (`true`/`false`, nur Mega-Ringe), `gold` (`true`/`false`, Gold-Finale), `ringColors` (`theme`/`rainbow`, fehlt = theme: Weiß → Bernstein; rainbow = alte Neonfarben). Overflow XL: `colors`, `container` (`arm`/`x`/`gear`/`saw`), `winnerColor`. Territory Wars: `items` (`true`/`false`, Bohrer/Bombe/Turbo, fehlt = aus). Hütchenspiel (`cups`): `cups` (`3`–`5`, fehlt = 3), `difficulty` (`easy`/`medium`/`nightmare`, fehlt = medium), `pause` (Pause „Still following?“ nach Tausch Nr. X, fehlt = keine). Guess: `category`, `flag`, `answer`, `cuts`, `pause`, `look` (`pixel`/`marbles`, fehlt = pixel; bei Murmeln bestimmt `cuts` die Runden: 6 = 1 Runde mit 64 Murmeln … ab 13 = 8 Runden bis 8.192, `pause` = nach Runde X). Alle Spiele: `nr` (Zahl, Serien-Nummer auf dem Cover; fehlt = Zähler des Kanals + 1; der Zähler macht danach bei der höchsten Nummer weiter). Dieses Format nicht ohne Absprache ändern, der Trend-Scout erzeugt es.

## Regeln für die Videos
- Format immer 1080×1920, 30 FPS. Texte standardmäßig **Englisch**, Deutsch als Option.
- **Keine Vereinswappen, Logos oder fremden Bilder** einbauen, eigene Teams nur über Farben, Kürzel und Muster. Ausnahme: die echten Nationalflaggen (auch mit Staatswappen) aus `js/03a-flaggen-bilder.js`. Neues Land: SVG im Format 4x3 aus flag-icons dort ergänzen, dazu `F` und `FLAG_COL` in `js/03-flaggen.js`.
- **Keine urheberrechtlich geschützte Musik** einbauen, nur eigene oder gemeinfreie Melodien.
- Texte dürfen nie über den Rand laufen (siehe `footTxt`, `fitLines`).
- Cover: alles Wichtige zwischen y 240 und 1632 (mittlerer 3:4-Ausschnitt fürs Instagram-Raster, unten 15 % frei). Nie Sieger oder Lösung zeigen. Dateiname wie das Video, aber `_cover.png`.
- Gespeicherte Daten im Browser (`localStorage`): `reelstudio` (Einstellungen), `reelstudio-teams` (eigene Teams), `reelstudio-plan` (Wochenplan), `reelstudio-series` (letzte Serien-Nummer je Kanal). Diese Namen nicht ändern.
