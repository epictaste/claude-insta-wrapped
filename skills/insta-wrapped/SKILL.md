---
name: insta-wrapped
description: Use when the user wants their Instagram Wrapped or yearly recap as a creator from their Instagram data export, e.g. "mach mir mein Insta Wrapped", "Instagram Wrapped", "Jahresrückblick aus meinem Instagram-Export", "Wrapped für mein Insta". Computes real stats from the JSON export (views, top reel, followers, streak, lucky weekday, creator type) with a fixed script and renders 10 animated slides as MP4 (1080×1350, 6 s each) in the Spotify-Wrapped-2026 look with Remotion, ready to post as an Instagram carousel.
---

# Insta Wrapped

Macht aus dem Instagram-Datenexport eines Creators ein Wrapped zum Posten: 10 animierte Slides im Look von Spotify Wrapped 2026, jede ein eigenes MP4 für ein Karussell. Der Look steckt fertig in `vorlage/`, die Zahlen rechnet `scripts/rechnen.mjs`. Du baust nichts nach, du rechnest, prüfst und renderst.

`SKILL_DIR` ist der Ordner dieser SKILL.md.

## Ablauf

### 1. Export finden

Such im Arbeitsordner (oder in dem Pfad, den der Nutzer nennt) nach dem entpackten Export: ein Ordner mit `logged_information/` und `your_instagram_activity/`. Liegt nur eine ZIP-Datei da, entpack sie in einen eigenen neuen Ordner `export/`.

Gibt es keinen Export, erklär dem Nutzer den Weg und hör auf:
- Instagram-App: Einstellungen → Kontenübersicht → Deine Informationen und Berechtigungen → Deine Informationen exportieren (oder direkt https://accountscenter.instagram.com/info_and_permissions/dyi/)
- Export für das Instagram-Konto anlegen, auf das Gerät herunterladen
- Zeitraum: benutzerdefiniert, vom 01.01. des Jahres bis heute
- Format: JSON. Medienqualität: so niedrig wie möglich
- Der Download-Link kommt per Mail. ZIP in den Arbeitsordner legen und neu starten.

Für Views pro Reel braucht es ein Profi-Konto (Creator oder Business). Fehlt `logged_information/past_instagram_insights/reels.json`, sag das. Es gibt dann weniger Slides.

### 2. Node.js prüfen

`node --version` muss 18 oder neuer sein. Fehlt Node, sag dem Nutzer: https://nodejs.org öffnen, die LTS-Version installieren, Claude neu starten. Installier Node nicht selbst mit Admin-Rechten.

### 3. Vorlage kopieren und installieren

Arbeite nie im Skill-Ordner. Kopier die Vorlage in den Arbeitsordner:

```bash
cp -R "$SKILL_DIR/vorlage" ./insta-wrapped
cd insta-wrapped && npm install --no-audit --no-fund
```

### 4. Zahlen rechnen

```bash
node "$SKILL_DIR/scripts/rechnen.mjs" <export-ordner> ./insta-wrapped/src/daten.json --jahr <jahr>
```

Das Jahr ist das laufende Jahr, außer der Nutzer will ein anderes. Zeig dem Nutzer danach alle Werte als Tabelle (Wert und Datei aus `quelle`) und hol sein OK. Als gepostete Reels zählen die Reels auf dem Profil, Testreels (im Export mit `media_trial` markiert) nicht. Für die Serie zählt jeder Tag mit einem Post. Will der Nutzer eine andere Reel-Zahl, rechne neu mit `--reels <zahl>`.

Regeln:
- `daten.json` schreibt nur das Skript. Trag nie eine Zahl von Hand ein, schätz nichts.
- Nachrichten (DMs) im Export nicht öffnen, nicht auswerten.
- Erst nach dem OK des Nutzers rendern.
- Die Slides sind für die Follower des Nutzers: beeindruckende Zahlen, kein Statistik-Ton. Keine Hinweise zur Methode („Testreels zählen nicht“, „im Schnitt“, „Ø“) in die Slides schreiben.

### 5. Rendern

```bash
cd insta-wrapped && npm run rendern
```

Das dauert ein paar Minuten, lass es im Hintergrund laufen. Beim ersten Mal lädt Remotion vorher still einen eigenen Chrome herunter, das ist normal. Ergebnis: `insta-wrapped/fertig/01-titel.mp4` bis `10-recap.mp4`. Fehlen Daten, sind es weniger Slides, die Nummern laufen trotzdem durch.

### 6. Prüfen

Zieh von jeder Slide ein Standbild bei 5,5 Sekunden und schau es dir an:

```bash
cd insta-wrapped && for f in fertig/*.mp4; do npx remotion ffmpeg -v error -y -ss 5.5 -i "$f" -frames:v 1 "${f%.mp4}.png"; done
```

Prüf: Kein Text abgeschnitten, kein Text in den bunten Formen, die Zahlen stimmen mit der Tabelle. Passt etwas nicht, sag es dem Nutzer und behebe es in `src/`, ohne den Look zu verändern.

### 7. Übergeben

Nenn den Ordner `insta-wrapped/fertig/` und sag kurz, wie man postet:
- Neuer Beitrag in Instagram, alle MP4s in der Reihenfolge der Nummern auswählen, Format 4:5.
- Die Clips haben keinen Ton. Musik beim Posten in Instagram auswählen.
- Schlag eine Caption vor, die der Nutzer anpassen kann, zum Beispiel: „Das war mein Instagram Wrapped 2026, gebaut mit Claude. Wie du dein eigenes machst, steht auf georgkinzel.de/wrapped“. Kein Kommentar-Wort, keine DM-Automation.

## Änderungen auf Wunsch

- Texte stehen in `insta-wrapped/src/slides.ts`. Ändere sie nur, wenn der Nutzer das will, und nur mit Werten aus `daten.json`.
- Farben und Formen pro Slide: Felder `thema` (limette, lavendel, koralle) und `form` (band, wellen, ringe) in `slides.ts`.
- Vorschau im Browser: `npm run studio`.
