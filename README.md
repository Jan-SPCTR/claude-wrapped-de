# Claude Wrapped (deutsche Fassung)

Ein Jahresrückblick über deine Arbeit mit Claude Code, aufgemacht wie Spotify Wrapped: Stunden, Lieblingsmodell,
meistgenutzte Skills, dein größter Tag, wie oft du „bitte“ gesagt hast, eine Claude-Persönlichkeit und am Ende eine
Teilkarte. Alles läuft auf deinem Rechner, nichts wird hochgeladen.

## Voraussetzung

Claude Code und Node 18 oder neuer. Prüfen im Terminal:

```bash
node --version
```

Fehlt Node, die LTS-Fassung von [nodejs.org](https://nodejs.org) installieren.

## Einrichten

Am einfachsten in Claude Code diesen Satz eingeben:

```
Installiere den Skill aus https://github.com/Jan-SPCTR/claude-wrapped-de mit git clone nach ~/.claude/skills/claude-wrapped, ändere dabei keine Datei, und sag mir, wenn ich /claude-wrapped starten kann.
```

Oder selbst im Terminal:

```bash
git clone https://github.com/Jan-SPCTR/claude-wrapped-de ~/.claude/skills/claude-wrapped
```

Ohne Git: oben auf dieser Seite „Code“ und „Download ZIP“ wählen, entpacken und den Ordner als
`~/.claude/skills/claude-wrapped` ablegen, sodass dort direkt `SKILL.md` liegt.

## Starten

Eine neue Claude-Code-Sitzung öffnen und eingeben:

```
/claude-wrapped
```

Claude liest deine Verläufe, baut die Seite und öffnet sie im Browser. Ton an und durchtippen. Ohne Claude geht es auch:

```bash
node ~/.claude/skills/claude-wrapped/scripts/wrapped.mjs
```

Optionen: `--name Vorname`, `--year 2025`, `--out <ordner>`, `--no-open`, `--chat <claude.ai-Export>`. Die Seite landet
unter `~/claude-wrapped/claude-wrapped-<jahr>.html`. Bei 5 GB Verläufen dauert der Lauf rund 5 Sekunden.

## Was die Seite über dich zeigt

- **Die Seite selbst ist nur für dich.** Sie zeigt den Anfang deines ersten Prompts des Jahres, deine fünf größten
  Projektordner (oft Kunden- oder Projektnamen) und die Namen deiner Skills und eigenen Befehle. Dasselbe steht in der
  JSON-Datei daneben.
- **Die Teilkarte am Ende** zeigt keine Prompts und keine Projektordner, aber die Namen deiner meistgenutzten Skills und
  Befehle. Steckt darin ein Kundenname (etwa ein Befehl wie `/kunde-sync`), die Karte nicht posten.
- Gelesen werden nur `~/.claude/projects/**/*.jsonl`, `~/.claude/history.jsonl` und `~/.claude/stats-cache.json`.
  Geschrieben wird nur nach `~/claude-wrapped/`. Die Seite lädt nichts aus dem Netz.

## Was gegenüber dem Original anders ist

Original: [nateherkai/claude-wrapped](https://github.com/nateherkai/claude-wrapped), Commit `83ac1a5` vom 01.12.2026.
Vor der Weitergabe auf Sicherheit geprüft (04.12.2026): liest und schreibt nur lokal, startet nur den Browser und
`git config user.name`.

1. **Deutsche Wörter werden erkannt** (`scripts/common.mjs`): „bitte“, „danke“, „Entschuldige“, Flüche, Widerspruch
   („das ist falsch“, „geht immer noch nicht“, „versuch es nochmal“), Lob („super“, „sehr gut“, „perfekt“), bei Claudes
   Antworten „Du hast völlig recht“ und „Gute Frage“, dazu deutsche Stichwörter für alle zehn Themengruppen. Das
   Original zählt nur englische Wörter; bei deutschen Prompts blieb fast alles bei null. Die englischen Wörter zählen
   weiter.
2. **Keine Google-Schriften** (`assets/template.html`): Das Original lädt beim Öffnen Schriften von Google. Die Zeilen
   sind entfernt, die Seite nimmt eine Ersatzschrift.
3. **Ohne** Bildschirmfotos und Git-Verlauf des Originals; die README des Originals ist durch diese Anleitung ersetzt,
   **dazu** kommt `tests/test-de.mjs`.

Die Folien selbst bleiben englisch.

## Was die Zahlen bedeuten

- **Stunden:** Zeit, in der Claude gearbeitet hat oder du geschrieben hast; Pausen über zehn Minuten zählen nicht,
  parallele Sitzungen einmal. Die zweite, größere Zahl ist die Summe über alle Sitzungen.
- **Wert zu API-Preisen:** Listenpreise je Modell und Token-Art. Cache-Schreiben rechnet das Skript mit dem 1,25-fachen
  Eingabepreis; Claude Code nutzt den 1-Stunden-Cache, der das Doppelte kostet. Der echte Wert liegt also etwas höher.
  Mit einem Abo hast du das nicht bezahlt.
- **Top-Prozent:** ein Vergleich mit Anthropics Durchschnitt von rund 13 $ je Entwickler und Tag. Der stammt aus
  Firmenkonten, nicht aus Abos. Als Spaß nehmen.
- **Zeitraum:** so weit, wie deine Verläufe zurückreichen. Sitzungen aus Claude Desktop bleiben erhalten, im Terminal
  löscht Claude Code Verläufe nach 30 Tagen, wenn `cleanupPeriodDays` nicht höher gesetzt ist.
- **Nicht mitgezählt:** Nachrichten, die nur aus eingefügtem Text bestehen.

## Suchmuster anpassen

Die Suchmuster stehen in `scripts/common.mjs` im Block „Deutsche Ergänzung“. Wer sie ändert, ergänzt zuerst einen
Testfall in `tests/test-de.mjs` und lässt danach die Tests laufen:

```bash
node ~/.claude/skills/claude-wrapped/tests/test-de.mjs ~/.claude/skills/claude-wrapped/scripts/common.mjs
```

Die Tests prüfen auch Fehlgriffe, die nicht zählen dürfen, etwa „Bitterkeit“, „Mistral“, „Supermarkt“ oder ein
Projektname wie `perfekt-beispiel`.

## Lizenz

MIT, Copyright 2026 Nate Herk (siehe `LICENSE`). Das AIS-Logo in `assets/` ist eine Marke der AI Automation Society und
fällt nicht unter die Lizenz. Es bleibt unverändert als Urhebernennung in der Seite. Ein inoffizielles Fanprojekt, nicht
von Anthropic.
