# claude-insta-wrapped

Spotify hat Wrapped, Instagram nicht. Dieser Skill baut dir eins: Claude rechnet aus deinem Instagram-Datenexport deine echten Zahlen als Creator aus und rendert 11 animierte Slides im Look von Spotify Wrapped 2026. Jede Slide ist ein eigenes MP4 (1080 × 1350, 6 Sekunden), zusammen ein Karussell zum Posten.

**Die Slides:** Titel, Views, Top-Reel, erstes Reel, Follower, gepostete Reels, längste Serie, Glückstag, gespeicherte Posts, dein Insta-Typ und ein Recap mit deinen stärksten Zahlen.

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

1. **Export anfordern:** Instagram → Einstellungen → Kontenübersicht → Deine Informationen und Berechtigungen → Deine Informationen exportieren. Zeitraum vom 01.01. bis heute, Format **JSON**, Medienqualität so niedrig wie möglich. Der Download-Link kommt per Mail.
2. **Ordner anlegen:** neuer leerer Ordner, ZIP vom Export reinlegen, Claude Code in diesem Ordner öffnen.
3. **Sagen:** „Mach mir mein Insta Wrapped.“

Claude entpackt den Export, rechnet deine Zahlen mit einem festen Skript aus, zeigt sie dir als Tabelle und rendert nach deinem OK die Slides nach `insta-wrapped/fertig/`. Deine Nachrichten (DMs) liest Claude nicht.

## Wie es gebaut ist

- `skills/insta-wrapped/scripts/rechnen.mjs` rechnet alle Werte aus dem Export (Zeitzone Europe/Berlin, deutsche und englische Exporte). Testreels mit gleicher Caption zählen einmal.
- `skills/insta-wrapped/vorlage/` ist ein [Remotion](https://www.remotion.dev)-Projekt mit dem fertigen Look: Holo-Formen per SVG-Filter, Schrift Archivo (SIL Open Font License), App-Rahmen wie in der Wrapped-Story.

Remotion ist für Einzelpersonen und kleine Firmen kostenlos, siehe [Remotion-Lizenz](https://www.remotion.dev/license). Spotify und Instagram sind Marken ihrer Inhaber, dieses Projekt hat nichts mit ihnen zu tun.

## Autor

Gebaut von Georg Kinzel. Mehr zu KI-Workflows und Claude Code auf **[georgkinzel.de](https://georgkinzel.de)**.

## Lizenz

[MIT](LICENSE) © 2026 Georg Kinzel
