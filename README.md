# claude-insta-wrapped

Spotify hat Wrapped, Instagram nicht. Dieser Skill baut dir eins: Claude rechnet aus deinem Instagram-Datenexport deine echten Zahlen als Creator aus und rendert bis zu 11 animierte Slides im Look von Spotify Wrapped 2026, dazu eine kürzere Reel-Fassung (9:16) mit allen Slides hintereinander: erste Slide 2 Sekunden, jede weitere 4. Jede Slide ist ein eigenes MP4 (1080 × 1350, 6 Sekunden), zusammen ein Karussell zum Posten.

**Die Slides:** Titel, Views, Top-Reel, erstes Reel, Follower, gepostete Reels, längste Serie, Glückstag, dein Lieblings-Creator, dein Insta-Typ und ein Recap mit deinen stärksten Zahlen.

## Was du brauchst

- Ein Profi-Konto auf Instagram (Creator oder Business), sonst fehlen im Export die Views pro Reel
- Claude Code (ab dem Pro-Abo, auch in der Claude-Desktop-App im Tab Code)
- Node.js 18 oder neuer ([nodejs.org](https://nodejs.org), LTS-Version)

## Installation

In Claude Code:

```
/plugin marketplace add epictaste/claude-insta-wrapped
/plugin install insta-wrapped@insta-wrapped
```

## So geht's

1. **Export anfordern:** Instagram → Einstellungen → Kontenübersicht → Deine Informationen und Berechtigungen → Deine Informationen exportieren. Zeitraum vom 01.01. bis heute, Format **JSON**, Medienqualität so niedrig wie möglich. Der Download-Link kommt per Mail. Hast du Claude in Chrome verbunden, klickt Claude das für dich durch, du loggst dich nur ein.
2. **Ordner anlegen:** neuer leerer Ordner, ZIP vom Export reinlegen, Claude Code in diesem Ordner öffnen.
3. **Sagen:** „Mach mir mein Insta Wrapped.“

Claude entpackt den Export, rechnet deine Zahlen mit einem festen Skript aus und öffnet nach ein paar Sekunden dein Wrapped im Browser: alle Slides animiert, mit Soundtrack, ohne Installation. Danach entscheidest du in einem Fragenblock: welche Slides raus, welcher Insta-Typ und ob du Videos zum Posten willst. Wenn ja, sagt Claude dir, wie lange das Bauen dauert, und legt erst nach deinem OK los. Am Ende bekommst du ein Übersichtsbild aller Slides und die Videos in `insta-wrapped/fertig/`: die Slides fürs Karussell und ein Reel mit Ton. Deine Nachrichten (DMs) liest Claude nicht.

## Ohne Claude Code: in claude.ai (nur die Vorschau)

Ohne Claude Code geht die animierte Vorschau mit Ton auch direkt im Chat auf claude.ai. Videos gibt es dort nicht.

1. Export wie unten anfordern und entpacken. Die Ordner `media` und `your_instagram_activity/messages` löschen (die Videos sind zu groß zum Hochladen, die Nachrichten gehören nicht in den Chat). Den Rest wieder als ZIP komprimieren.
2. Den Skill als ZIP laden: [georgkinzel.de/downloads/insta-wrapped-skill.zip](https://georgkinzel.de/downloads/insta-wrapped-skill.zip)
3. Neuer Chat auf claude.ai, beide ZIPs reinziehen und schreiben: „Mach mir mein Insta Wrapped. Den Skill findest du in insta-wrapped-skill.zip (lies zuerst die SKILL.md darin), mein Instagram-Export ist die andere ZIP.“

Claude rechnet deine Zahlen aus und zeigt das Wrapped im Chat, zum Durchklicken und Herunterladen. Dafür muss in den Einstellungen die Code-Ausführung an sein.

## Wie es gebaut ist

- `skills/insta-wrapped/scripts/rechnen.mjs` rechnet alle Werte aus dem Export (Zeitzone Europe/Berlin, deutsche und englische Exporte), `slides.mjs` macht daraus die Slide-Texte. Testreels zählen nicht als gepostete Reels.
- `skills/insta-wrapped/vorschau/vorlage.html` ist die vorgebaute Browser-Vorschau (Remotion-Player, Schrift und Logo eingebettet). `rechnen.mjs --html` setzt deine Daten ein.
- `skills/insta-wrapped/vorlage/musik.mjs` erzeugt den Soundtrack per Code, ohne Musikdatei und ohne Rechte-Frage. Er läuft in der Vorschau und im Reel.
- `skills/insta-wrapped/vorlage/` ist ein [Remotion](https://www.remotion.dev)-Projekt mit dem fertigen Look: Holo-Formen per SVG-Filter, Schrift Archivo (SIL Open Font License), App-Rahmen wie in der Wrapped-Story.

Remotion ist für Einzelpersonen und kleine Firmen kostenlos, siehe [Remotion-Lizenz](https://www.remotion.dev/license). Spotify und Instagram sind Marken ihrer Inhaber, dieses Projekt hat nichts mit ihnen zu tun.

## Autor

Gebaut von Georg Kinzel. Mehr zu KI-Workflows und Claude Code auf **[georgkinzel.de](https://georgkinzel.de)**.

## Lizenz

[MIT](LICENSE) © 2026 Georg Kinzel
