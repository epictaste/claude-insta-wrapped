---
name: insta-wrapped
description: Use when the user wants their Instagram Wrapped or yearly recap as a creator from their Instagram data export, e.g. "mach mir mein Insta Wrapped", "Instagram Wrapped", "Jahresrückblick aus meinem Instagram-Export", "Wrapped für mein Insta". Computes real stats from the JSON export (views, top reel, followers, streak, lucky weekday, favorite creator, creator type) with a fixed script, shows them first as an instant browser preview (one HTML file, animated, with a generated soundtrack, no install), and on request renders up to 11 animated slides as MP4 (1080×1350, 6 s each) in the Spotify-Wrapped-2026 look with Remotion for an Instagram carousel, plus one 9:16 reel with sound.
---

# Insta Wrapped

Macht aus dem Instagram-Datenexport eines Creators ein Wrapped: bis zu 11 animierte Slides im Look von Spotify Wrapped 2026. Zuerst als Vorschau im Browser mit Soundtrack, nach wenigen Sekunden und ohne Installation. Auf Wunsch danach als Videos zum Posten: jede Slide ein eigenes MP4 fürs Karussell, dazu alle Slides hintereinander als Reel (9:16) mit Ton. Der Look steckt fertig in `vorlage/`, die Zahlen rechnet `scripts/rechnen.mjs`. Du baust nichts nach. Du rechnest zuerst, zeigst dem Nutzer, was drinsteht, lässt ihn auswählen und renderst erst danach nur das, was er will.

`SKILL_DIR` ist der Ordner dieser SKILL.md.

## In claude.ai (ohne Claude Code)

Läufst du in claude.ai oder in der Claude-App im Chat (Code-Ausführung, Uploads unter `/mnt/user-data/uploads/`), gibt es nur die Browser-Vorschau als HTML-Datei. Videos gehen hier nicht, dafür braucht es Claude Code.
1. Den Export suchst du unter `/mnt/user-data/uploads/`. Liegt eine ZIP da, entpack sie in einen eigenen Ordner. Den Ordner `messages` öffnest du nie.
2. `node --version` prüfen. Rechnen wie in Schritt 3, die HTML-Datei aber direkt nach `/mnt/user-data/outputs/insta-wrapped-vorschau.html` schreiben. Nichts öffnen, nichts installieren.
3. Die HTML-Datei als Download anbieten und die Textvorschau im Chat zeigen. Sag dazu: herunterladen, im Browser öffnen, Ton an, auf Play.
4. Fragenblock wie in Schritt 4, nur Frage 1 und 2. Ändert der Nutzer etwas, neu rechnen und die neue Datei geben. Fragt er nach Videos: Das geht mit demselben Skill in Claude Code (Tab Code in der Claude-App).

## Ablauf

Reihenfolge, die nie umgedreht wird: rechnen → Browser-Vorschau mit Ton zeigen → fragen → nur wenn der Nutzer Videos will: Dauer ansagen, nach dem OK installieren und rendern → prüfen und zeigen → übergeben. Für viele reicht die Vorschau, dann ist nach Schritt 4 Schluss.

### 1. Export finden oder anfordern

Such im Arbeitsordner (oder in dem Pfad, den der Nutzer nennt) nach dem entpackten Export: ein Ordner mit `logged_information/` und `your_instagram_activity/`. Liegt nur eine ZIP-Datei da, entpack sie in einen eigenen neuen Ordner `export/`.

Gibt es keinen Export, muss der Nutzer ihn bei Instagram anfordern. Dafür gibt es zwei Wege.

**Weg A: Claude klickt sich durch (wenn Claude in Chrome verbunden ist).** Hast du die Browser-Werkzeuge von Claude in Chrome (`mcp__claude-in-chrome__*`), biete das an: Du öffnest die Seite, der Nutzer loggt sich nur ein, den Rest klickst du.
1. Neuen Tab öffnen: https://accountscenter.instagram.com/info_and_permissions/dyi/
2. Ist der Nutzer nicht eingeloggt, sag ihm, er soll sich im Tab selbst einloggen, und warte auf sein „bin drin“. Tipp nie selbst ein Passwort oder einen Code ein.
3. Durchklicken: Export anlegen → das Instagram-Konto wählen → Export auf Gerät → bei „Informationen“ alle verfügbaren lassen → Zeitraum benutzerdefiniert, vom 01.01. des Jahres bis heute → Format JSON → Medienqualität niedrig.
4. Vor dem letzten Klick („Export starten“) kurz bestätigen lassen. Fragt Instagram dabei noch mal nach dem Passwort, gibt es der Nutzer selbst ein.
5. Sag dem Nutzer: Der Link kommt per Mail, meist nach ein paar Minuten, manchmal nach Stunden. Wenn die Mail da ist, kannst du die ZIP auf derselben Seite unter „Verfügbare Exporte“ herunterladen (der Nutzer bestätigt dort evtl. noch mal mit Passwort). Danach die ZIP in den Arbeitsordner legen und weitermachen.

**Weg B: Der Nutzer macht es selbst.** Erklär den Weg und hör auf:
- Instagram-App: Einstellungen → Kontenübersicht → Deine Informationen und Berechtigungen → Deine Informationen exportieren (oder direkt https://accountscenter.instagram.com/info_and_permissions/dyi/)
- Export für das Instagram-Konto anlegen, auf das Gerät herunterladen
- Zeitraum: benutzerdefiniert, vom 01.01. des Jahres bis heute
- Format: JSON. Medienqualität: so niedrig wie möglich
- Der Download-Link kommt per Mail. ZIP in den Arbeitsordner legen und neu starten.

Für Views pro Reel braucht es ein Profi-Konto (Creator oder Business). Fehlt `logged_information/past_instagram_insights/reels.json`, sag das. Es gibt dann weniger Slides.

### 2. Node.js prüfen

`node --version` muss 18 oder neuer sein. Fehlt Node, sag dem Nutzer: https://nodejs.org öffnen, die LTS-Version installieren, Claude neu starten. Installier Node nicht selbst mit Admin-Rechten.

### 3. Rechnen und Browser-Vorschau öffnen (ohne Installation)

Das Rechen-Skript braucht nur Node, nichts installieren:

```bash
node "$SKILL_DIR/scripts/rechnen.mjs" <export-ordner> ./wrapped-daten.json --jahr <jahr> --html ./insta-wrapped-vorschau.html
```

Das Jahr ist das laufende Jahr, außer der Nutzer will ein anderes. Das Skript schreibt zwei Dinge:
- `insta-wrapped-vorschau.html`: eine einzige Datei mit allen Slides, animiert wie im Video, mit Soundtrack. Sie läuft offline in jedem Browser und lässt sich auch verschicken.
- Im Chat eine Textvorschau: jede Slide nummeriert mit ihrem echten Text, die passenden Insta-Typen und eine Schätzung der Dauer fürs Rendern.

Öffne die HTML-Datei für den Nutzer (macOS `open <datei>`, Windows `start "" <datei>`, Linux `xdg-open <datei>`). Sag dazu: Ton an, auf Play, oben zwischen Karussell 4:5 und Reel 9:16 umschalten. Zeig die Textvorschau im Chat, nicht als JSON.

Zählregeln, falls der Nutzer fragt: Als gepostete Reels zählen die Reels auf dem Profil, Testreels (im Export mit `media_trial` markiert) nicht. Für die Serie zählt jeder Tag mit einem Post. Will der Nutzer eine andere Reel-Zahl, rechne neu mit `--reels <zahl>`.

Regeln:
- Die Daten schreibt nur das Skript. Trag nie eine Zahl von Hand ein, schätz nichts.
- Nachrichten (DMs) im Export nicht öffnen, nicht auswerten.
- Die Slides sind für die Follower des Nutzers: beeindruckende Zahlen, kein Statistik-Ton. Keine Hinweise zur Methode („Testreels zählen nicht“, „im Schnitt“, „Ø“) in die Slides schreiben.

### 4. Ein Fragenblock

Stell alle Fragen auf einmal, mit dem Werkzeug für Rückfragen (AskUserQuestion), falls du es hast, sonst als eine nummerierte Nachricht. Nie eine Frage pro Nachricht.

1. **Welche Slides sollen raus?** (Mehrfachauswahl) Optionen: „Keine, alle nehmen“ (Empfehlung) · „Lieblings-Creator raus“ (die Slide nennt den Account öffentlich) · zwei weitere Slides aus der Vorschau, die am ehesten verzichtbar sind. Andere Slides kann der Nutzer per Nummer nennen. Titel und Recap bleiben immer.
2. **Welcher Insta-Typ?** Bis zu 4 Typen aus der Vorschau, der erste ist die Empfehlung.
3. **Willst du es auch als Video zum Posten?** „Karussell und Reel“ (Empfehlung) · „Nur Karussell“ (einzelne MP4s, 4:5) · „Nur Reel“ (ein MP4, 9:16, mit Ton) · „Nein, die Vorschau reicht“.

Ändert der Nutzer Slides oder Typ, rechne neu und öffne die Vorschau noch einmal. Slide-Schlüssel stehen in eckigen Klammern in der Textvorschau:

```bash
node "$SKILL_DIR/scripts/rechnen.mjs" <export-ordner> ./wrapped-daten.json --jahr <jahr> --typ "<Name>" --ohne Creator,ErstesReel --html ./insta-wrapped-vorschau.html
```

Reicht dem Nutzer die Vorschau, bist du fertig: Nenn den Pfad der HTML-Datei und sag, dass er sie per Bildschirmaufnahme als Story teilen oder verschicken kann.

### 5. Dauer ansagen, OK holen

Will der Nutzer Videos, sag vor dem Bauen, wie lange es dauert. Nimm die Schätzung aus der Textvorschau und sag dazu: Beim ersten Mal kommen 1 bis 3 Minuten Installation dazu (Remotion lädt einen eigenen Chrome), in der Zeit passiert sichtbar wenig. Frag: „Soll ich loslegen?“ Erst nach dem Ja weiter.

### 6. Installieren, final rechnen, rendern

Arbeite nie im Skill-Ordner. Kopier die Vorlage in den Arbeitsordner und rechne mit der Auswahl des Nutzers in die Vorlage:

```bash
cp -R "$SKILL_DIR/vorlage" ./insta-wrapped
cd insta-wrapped && npm install --no-audit --no-fund
node "$SKILL_DIR/scripts/rechnen.mjs" <export-ordner> ./src/daten.json --jahr <jahr> [--typ "<Name>"] [--ohne …]
```

Gibt es `insta-wrapped/` schon (zweiter Lauf), nicht neu kopieren, nur neu rechnen.

Dann rendern, was der Nutzer gewählt hat. Lass es im Hintergrund laufen:
- Karussell: `npm run rendern` → `insta-wrapped/fertig/01-titel.mp4`, `02-…` usw., nur die gewählten Slides, ohne Ton.
- Reel: `npm run reel` → `insta-wrapped/fertig/reel.mp4` (1080×1920, alle gewählten Slides hintereinander, kürzer als das Karussell: erste Slide 2 s ohne Teaser-Satz, jede weitere 4 s, mit dem Soundtrack aus der Vorschau, auf diese Längen gerechnet).

### 7. Prüfen und zeigen

```bash
cd insta-wrapped && npm run uebersicht
```

Das erzeugt `fertig/uebersicht.png`: alle gewählten Slides als Standbild im Raster, nummeriert. Öffne das Bild und prüf es: kein Text abgeschnitten, kein Text in den bunten Formen, die Zahlen stimmen mit der Vorschau. Passt etwas nicht, behebe es in `src/`, ohne den Look zu verändern, und render die betroffene Slide neu.

Dann zeig das Übersichtsbild dem Nutzer (als Datei, wenn du Dateien senden kannst, sonst den Pfad).

### 8. Übergeben

Nenn den Ordner `insta-wrapped/fertig/` und sag kurz, wie man postet:
- Karussell: neuer Beitrag in Instagram, alle nummerierten MP4s in der Reihenfolge der Nummern auswählen, Format 4:5. Die Clips sind stumm, Musik beim Posten in Instagram auswählen (ein Karussell hat einen Song für den ganzen Beitrag).
- Reel: `reel.mp4` als Reel hochladen. Der Soundtrack ist per Code erzeugt und frei von Rechten. Wer lieber einen Instagram-Song will, dreht den Originalton in der App runter.
- Schlag eine Caption vor, die der Nutzer anpassen kann, zum Beispiel: „Das war mein Instagram Wrapped 2026, gebaut mit Claude. Wie du dein eigenes machst, steht auf georgkinzel.de/wrapped“. Kein Kommentar-Wort, keine DM-Automation.

## Änderungen auf Wunsch

- Die Slide-Texte baut `scripts/slides.mjs` und schreibt sie beim Rechnen nach `src/daten.json` (Feld `slides`). Will der Nutzer einen Text anders, ändere ihn dort nach dem letzten Rechenlauf, nur mit Werten aus `daten.json`. Ein neuer Rechenlauf überschreibt die Änderung.
- Farben und Formen pro Slide: Felder `thema` (limette, lavendel, koralle) und `form` (band, wellen, ringe) im selben Feld.
- Vorschau im Browser mit allen Reglern: `npm run studio`.
- Die Browser-Vorschau (`vorschau/vorlage.html`) ist vorgebaut. Wer Story, Recap oder Musik ändert, baut sie neu: `node vorschau/bauen.mjs <pfad/zu/insta-wrapped/node_modules>`.
