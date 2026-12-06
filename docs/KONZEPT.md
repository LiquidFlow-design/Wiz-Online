# Konzept: Online-Stichkartenspiel im Mittelalter-Fantasy-Stil

> **Spielname:** _Arkanum_ (siehe Abschnitt 2.4)
> **Stand:** Konzept v0.5 – Dezember 2026 (Phasen 0–2 umgesetzt)

---

## 1. Vision

Ein im Browser laufendes Stichansage-Kartenspiel nach dem Spielprinzip von _Wizard_ (Amigo):
Jede Runde sagen alle Spieler vorher an, wie viele Stiche sie machen werden – Punkte gibt es nur für eine exakte Vorhersage.

- **Multiplayer in Echtzeit** – Freunde treten über einen Lobby-Code oder Einladungslink bei.
- **KI-Bots** – freie Plätze lassen sich mit Bots in mehreren Stärkestufen füllen; auch ein Solo-Spiel nur gegen Bots ist möglich.
- **Offen & ohne Accounts** – Namen eingeben und losspielen; keine Registrierung, keine Datenbank.
- **Selbst hostbar wie ein Minecraft-Server** – jeder kann einen eigenen Server starten und Freunde einladen.
- **Mittelalter-Fantasy-Atmosphäre** – Pergament, Holz, Kerzenlicht, Wappen, Runen; ein Abend in der Taverne.
- **Desktop zuerst** – optimiert für Maus und große Bildschirme, sauber skalierend von 1280×720 bis 4K.
- **Zweisprachig** – Deutsch und Englisch.

---

## 2. Spielregeln (Kern)

### 2.1 Material

60 Karten:

- 4 Farben × Werte 1–13 (52 Karten)
- 4 × **Arkane** – Symbol **A** (schlägt alles)
- 4 × **Gaukler** – Symbol **G** (verliert immer)

### 2.2 Ablauf

| Schritt         | Beschreibung                                                                                                                                                                                                 |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Runden**      | 3–6 Spieler. In Runde _n_ erhält jeder _n_ Karten. Rundenanzahl = 60 / Spielerzahl (3 → 20, 4 → 15, 5 → 12, 6 → 10).                                                                                         |
| **Trumpf**      | Die oberste Karte des Reststapels wird aufgedeckt. Farbkarte → diese Farbe ist Trumpf. Gaukler → kein Trumpf. Arkane → der Geber wählt die Trumpffarbe. In der letzten Runde gibt es keinen Trumpf.          |
| **Ansage**      | Reihum (links vom Geber beginnend) sagt jeder an, wie viele Stiche er macht (0 bis _n_).                                                                                                                     |
| **Stichspiel**  | Farbe muss bedient werden; Arkane und Gaukler dürfen jederzeit gespielt werden. Wird mit einem Gaukler eröffnet, bestimmt die erste Farbkarte die Farbe. Wird mit einer Arkane eröffnet, ist die Farbe frei. |
| **Stichgewinn** | Erste Arkane gewinnt → sonst höchster Trumpf → sonst höchste Karte der angespielten Farbe. Nur Gaukler im Stich → der erste Gaukler gewinnt.                                                                 |
| **Wertung**     | Ansage exakt erfüllt: **20 + 10 je Stich**. Daneben: **−10 je Stich Abweichung**.                                                                                                                            |

### 2.3 Optionale Varianten (Lobby-Einstellungen)

- _Kein Aufgehen_: Die Summe aller Ansagen darf nicht der Kartenanzahl entsprechen (der letzte Ansager ist eingeschränkt).
- _Verdeckte Ansage_: Alle sagen gleichzeitig an.
- _Kurzes Spiel_: nur jede zweite Runde oder eine feste Rundenanzahl.

### 2.4 Name und eigene Gestaltung

Spielmechaniken sind nicht urheberrechtlich geschützt, **Name, Logo, Illustrationen und Texte** des Originals aber schon („Wizard“ ist eine eingetragene Marke). Deshalb eigener Name und eigene Bezeichnungen:

| Element                                 | Deutsch               | Symbol DE | Englisch               | Symbol EN |
| --------------------------------------- | --------------------- | --------- | ---------------------- | --------- |
| Höchste Sonderkarte (schlägt alles)     | **Arkane**            | **A**     | **Arcane**             | **A**     |
| Niedrigste Sonderkarte (verliert immer) | **Gaukler**           | **G**     | **Jester**             | **J**     |
| Farbe Rot                               | **Haus des Drachen**  | –         | _House of the Wyrm_    | –         |
| Farbe Blau                              | **Haus des Greifen**  | –         | _House of the Gryphon_ | –         |
| Farbe Grün                              | **Haus des Hirsches** | –         | _House of the Stag_    | –         |
| Farbe Gelb                              | **Haus des Löwen**    | –         | _House of the Lion_    | –         |

Der Spielname **Arkanum** und die Sonderkarte **Arkane** gehören zusammen: Die Arkanen sind die Träger der verborgenen Macht, nach der das Spiel benannt ist.

**Kartengestaltung der Sonderkarten**

- **Arkane:** großes **A** in den Ecken, in der Mitte eine leuchtende Rune bzw. ein schwebendes Arkanum-Siegel; violett-goldener Rahmen. Jede der vier Arkanen bekommt ein eigenes Motiv (z. B. Seherin, Runenmeister, Sternendeuter, Flammenrufer), aber dieselbe Spielwirkung.
- **Gaukler:** großes **G** (EN: **J**) in den Ecken, Narrenkappe, Würfel oder Jonglierbälle; schlichter, grau-bunter Rahmen. Ebenfalls vier unterschiedliche Motive.
- Die Ecksymbole kommen aus der Sprachdatei, d. h. sie wechseln automatisch mit der Sprache.
- Farbkarten zeigen 1–13 und das Wappentier ihres Hauses; da es keine Asse gibt, ist das **A** eindeutig.

---

## 3. Spieler-Identität (ohne Accounts)

Es gibt **keine Benutzerkonten**. Jeder Spieler wird über eine im Browser gespeicherte Identität erkannt.

| Bestandteil            | Beschreibung                                                                                                       | Sichtbar? |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------ | --------- |
| **Anzeigename**        | Frei wählbar und jederzeit änderbar (2–20 Zeichen, Filter für Steuerzeichen; optional Wortfilter).                 | ja        |
| **Spieler-Tag**        | Eindeutige Kennung, die an den Namen angehängt wird: `Tobi#K7Q2`. Bleibt gleich, auch wenn der Name geändert wird. | ja        |
| **Geheimer Schlüssel** | Zufällige UUID im `localStorage`, dient für Wiederverbindung und Zuordnung. Wird nie anderen Spielern gezeigt.     | nein      |

Ablauf:

1. Beim ersten Besuch erzeugt der Client einen geheimen Schlüssel und fragt nach dem Namen.
2. Der Server vergibt beim ersten Verbinden einen **Tag** (4 Zeichen, Base32 ohne verwechselbare Zeichen wie O/0, I/1) und stellt sicher, dass er auf diesem Server eindeutig ist.
3. Name änderbar in der Lobby und im Menü; während einer Partie wird die Änderung allen live angezeigt (der Tag bleibt, damit niemand verwechselt wird).
4. Bots erhalten ebenfalls Tags (`Bruder Anselm#BOT1`) und ein Bot-Symbol.

Hinweise: Löscht ein Spieler seine Browserdaten, bekommt er eine neue Identität. Server-Bans (siehe Abschnitt 8) richten sich deshalb wahlweise nach Tag oder IP.

---

## 4. Technische Architektur

```
┌──────────────────────────┐        WebSocket         ┌────────────────────────────────┐
│  Browser-Client          │ ◄──────────────────────► │  Arkanum-Server (Node.js)      │
│  React + TypeScript      │   Events / Zustände       │  - liefert auch den Client aus │
│  Vite, Framer Motion     │                           │  - Lobby- & Raumverwaltung     │
│  i18next (DE/EN)         │                           │  - autoritative Spiel-Engine   │
└──────────────────────────┘                           │  - Bot-Spieler                 │
            ▲                                          │  - Admin-Konsole, Config-Datei │
            │           gemeinsames Paket              └────────────────────────────────┘
            └──────── @arkanum/engine (TypeScript) ──────────────┘
                     Regeln, Typen, Wertung, Bot-Logik
```

| Bereich       | Wahl                                                                                           | Begründung                                     |
| ------------- | ---------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| Sprache       | **TypeScript** überall                                                                         | Eine Regel-Engine für Client, Server und Bots  |
| Repo-Struktur | Monorepo (pnpm workspaces): `packages/engine`, `apps/server`, `apps/client`, `assets/`         | Geteilte Typen, ein Build                      |
| Echtzeit      | **Socket.IO**                                                                                  | Räume, Reconnect, Fallbacks out of the box     |
| Frontend      | React + Vite, CSS-Variablen + Container Queries, Framer Motion                                 | Präzise Skalierung, flüssige Kartenanimationen |
| Übersetzungen | i18next, JSON-Sprachdateien `de.json` / `en.json`                                              | Standard, einfach erweiterbar                  |
| Persistenz    | **Keine Datenbank.** Räume im Arbeitsspeicher; Server-Konfiguration, Bans und Logs als Dateien | Einfaches Self-Hosting                         |
| Auslieferung  | Ein Prozess liefert Webclient **und** WebSocket auf einem Port                                 | Ein Port freigeben – fertig                    |
| Tests         | Vitest (Engine/Server), Playwright (E2E + Screenshot-Tests je Auflösung)                       |                                                |

**Grundprinzipien**

1. **Server ist autoritativ** – der Client sendet nur Absichten („spiele Karte X“), der Server prüft gegen die Engine. Kein Schummeln möglich.
2. **Verdeckte Information** – jeder Client erhält nur seine eigene Hand; fremde Hände werden nie übertragen.
3. **Engine als reine Funktionen** – `applyAction(state, action) → newState`; deterministisch, testbar, auch für Bot-Simulationen nutzbar.
4. **Protokollversion** – Client und Server prüfen beim Verbinden ihre Version (wie bei Minecraft: „Veralteter Client/Server“).

---

## 5. KI-Bots

Bots laufen auf dem Server und nutzen dieselbe Schnittstelle wie Menschen (sie sehen nur ihre eigene Sicht auf den Spielstand).

| Stufe  | Name DE / EN            | Ansage                                                      | Kartenspiel                                                                                                                  |
| ------ | ----------------------- | ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Leicht | _Lehrling / Apprentice_ | Grobe Schätzung (Arkane + hohe Trümpfe) mit Zufall          | Zufällige legale Karte mit leichter Tendenz                                                                                  |
| Mittel | _Magier / Mage_         | Gewichtete Kartenstärke je Trumpf, Position und Spielerzahl | Regelbasiert: „Brauche ich noch Stiche?“ → billig gewinnen bzw. gezielt abwerfen                                             |
| Schwer | _Erzmagier / Archmage_  | Monte-Carlo-Simulation der Ansage                           | **Determinisierung**: fremde Hände mehrfach passend zum bisherigen Spielverlauf auslosen, Züge simulieren, besten Zug wählen |

- Künstliche Bedenkzeit (0,8–2 s, in der Lobby einstellbar).
- Eigene Namen und Wappen („Bruder Anselm“, „Hexe Morwen“, „Ser Galbrecht“ …).
- **Bot-Übernahme**: Verliert ein Mensch die Verbindung, spielt nach einer Frist ein Bot für ihn weiter, bis er zurückkehrt.

---

## 6. Design – Mittelalter-Fantasy

### 6.1 Stil

**Realistischer 2.5D-Look.** Das Spiel soll sich wie ein echter Tisch im Kerzenlicht anfühlen, nicht wie eine flache Oberfläche. Umsetzung ohne WebGL, rein mit CSS-3D und SVG – das läuft auf jedem Rechner flüssig und braucht beim Self-Hosting nichts Zusätzliches:

| Baustein                    | Umsetzung                                                                                                                                        |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Tisch**                   | Große Holzfläche als 3D-Ebene, perspektivisch nach hinten gekippt; verläuft am Horizont ins Dunkel. Maserung aus Textur, warmes Licht im Zentrum |
| **Licht**                   | Kerzenschein mit Vignette und leichtem Flackern, feines Filmkorn; alles schaltbar (Option „Reduzierte Effekte“)                                  |
| **Karten**                  | Echte Dicke (Kantenschicht), weicher Kontaktschatten auf dem Tisch, Papierfasern, Neigung zur Maus und wandernder Glanzpunkt                     |
| **Hand**                    | Fächer mit Drehpunkt unterhalb der Karten; die Karte unter der Maus hebt sich an und wird ganz sichtbar                                          |
| **Pergament & Siegel**      | Pergament liegt leicht gekippt auf dem Tisch, mit Faserung und abgedunkelten Rändern; Knöpfe als gewölbte Wachssiegel mit Glanz und Druckeffekt  |
| **Gold**                    | Titel und Rahmen der Arkanen mit Metallverlauf, harter Unterkante und Leuchten                                                                   |
| **Stich einsammeln, Geben** | Karten fliegen auf Bogenbahnen mit leichter Drehung, werfen dabei Schatten und landen mit kurzem „Aufsetzen“                                     |

- **Texturen:** zunächst prozedural als SVG im Projekt erzeugt (keine Lizenzfragen, winzige Dateigröße); in Phase 5 werden sie bei Bedarf durch fotografische CC0-Texturen (ambientCG/Poly Haven) ersetzt.
- **Leistung:** Nur `transform` und `opacity` werden animiert; Schatten und Texturen sind statisch. Ziel: 60 FPS auf einem durchschnittlichen Büro-Rechner.
- **Ausbaustufe (nach 1.0, optional):** Kompletter 3D-Tisch mit three.js (echte Beleuchtung, Kamerafahrten), falls Bedarf besteht. Die Spiellogik bleibt davon unberührt.

**Grundstil**

- **Farbwelt:** dunkles Eichenholz, Pergament-Beige, Blattgold, tiefes Weinrot, Nachtblau; warmes Kerzenlicht als Akzent.
- **Typografie (OFL-lizenziert):** _Cinzel Decorative_ / _Cinzel_ für Überschriften und Kartenwerte, _EB Garamond_ für Fließtext.
- **Spieltisch:** runder Holztisch von oben, Spieler als Wappenschilde rundherum, Trumpfkarte auf einem Steinsockel in der Mitte.
- **Karten:** jedes Haus mit Wappentier und eigener Farbe; Arkane und Gaukler als Figurenkarten; Rückseite mit Runensiegel.
- **UI-Elemente:** Pergamentrollen für Ansage und Wertung, Wachssiegel als Buttons, Wertungsblock als „Chronik“.
- **Animationen & Ton:** Austeilen, Stich einsammeln, Runen-/Funkeneffekt beim Ausspielen einer Arkane; Tavernenmusik und Kartengeräusche (abschaltbar).
- **Barrierefreiheit:** Häuser zusätzlich über Symbole unterscheidbar (Farbenblindheit), Tastaturbedienung, UI-Skalierung.

### 6.2 Grafikerstellung & freie Ressourcen

Die Grafiken werden im Projekt selbst erstellt, überwiegend als **SVG** (gestochen scharf bei jeder Auflösung, kleine Dateien). Kartenrahmen, Ornamente, Wertziffern und Layout werden per Skript generiert; dazu kommen frei lizenzierte Bausteine:

| Quelle                                                                                                                                  | Wofür                                                                                 | Lizenz                              |
| --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | ----------------------------------- |
| [game-icons.net](https://game-icons.net/about.html)                                                                                     | Wappentiere (Drache, Greif, Hirsch, Löwe), Magierstab, Narrenkappe, Runen, UI-Symbole | CC BY 3.0 – **Namensnennung nötig** |
| [Kenney – Board Game Pack](https://kenney.nl/assets/boardgame-pack) / [Playing Cards Pack](https://kenney.nl/assets/playing-cards-pack) | Referenz/Platzhalter, Chips, UI-Sounds                                                | CC0                                 |
| ambientCG / Poly Haven                                                                                                                  | Holz-, Stein-, Stofftexturen für Tisch und Hintergrund                                | CC0                                 |
| [OpenGameArt – Parchment](https://opengameart.org/content/parchement-textures)                                                          | Pergamenttextur                                                                       | CC0 (je Datei prüfen)               |
| Google Fonts                                                                                                                            | Cinzel, EB Garamond                                                                   | SIL OFL                             |
| OpenGameArt / Freesound (CC0-Filter)                                                                                                    | Musik und Soundeffekte                                                                | CC0 / CC BY (je Datei prüfen)       |

- Jede verwendete Datei wird mit Quelle, Autor und Lizenz in `CREDITS.md` erfasst und im Spiel unter **„Credits“** angezeigt.
- Bei OpenGameArt ist die Lizenz pro Upload unterschiedlich (teils CC BY-SA) – nur CC0/CC BY übernehmen.
- Die Grafiken sind austauschbar angelegt (ein Ordner pro „Kartenset“), sodass später ein Illustrator gemalte Motive einsetzen kann, ohne Code zu ändern.

### 6.3 Darstellung je Fenstergröße (Desktop-Fokus)

Ein Stichspiel hat große Hände (bis zu **20 Karten** bei 3 Spielern) – die Skalierung ist daher ein Kernthema, keine Nebensache.

- **Referenzlayout 1920×1080**; alle Maße werden aus einem Skalierungsfaktor abgeleitet (`--ui-scale`, berechnet aus Fensterbreite und -höhe, begrenzt durch `clamp()`).
- **Unterstützte Größen:** 1280×720 bis 3840×2160, auch 21:9-Ultrawide und 16:10. Unter 1280 Pixeln Breite kommt ein kompaktes Layout, auf Tablets und Smartphones bleibt das Spiel benutzbar, wird aber nicht optimiert.
- **Hand-Fächer:** Kartenüberlappung und Fächerwinkel werden aus Kartenanzahl und verfügbarer Breite berechnet; die Karte unter dem Mauszeiger hebt sich an und wird vollständig sichtbar.
- **Tischlayout:** Sitzpositionen für 3–6 Spieler auf einer Ellipse, die sich dem Seitenverhältnis anpasst; Ultrawide-Bildschirme nutzen die Seiten für Chronik und Stichhistorie statt das Spielfeld zu strecken.
- **Geringe Fensterhöhe:** Punktetafel und Protokoll klappen in ausfahrbare Seitenleisten.
- **Einstellbare UI-Größe** (80–150 %) zusätzlich zum Browser-Zoom; scharfe Darstellung bei hoher Pixeldichte (Retina/4K) durch SVG.
- Fenstergrößenänderung zur Laufzeit ohne Neuladen, ohne Springen der Karten.
- **Automatische Screenshot-Tests** (Playwright) bei 1280×720, 1366×768, 1600×900, 1920×1080, 2560×1440, 3440×1440 und 3840×2160, jeweils mit 3 und 6 Spielern und maximaler Handgröße.

---

## 7. Mehrsprachigkeit (DE/EN)

- Alle Texte (UI, Regeln, Tutorial, Bot-Namen, Kartenbezeichnungen, Fehlermeldungen) liegen in Sprachdateien – kein fest eingebauter Text im Code.
- Sprache wird aus der Browsereinstellung übernommen und ist jederzeit im Menü umschaltbar (wird lokal gespeichert).
- Jeder Spieler sieht das Spiel in **seiner** Sprache, auch wenn andere am Tisch eine andere nutzen. Der Server sendet deshalb nur Schlüssel und Werte (`round.bid {player, count}`), keine fertigen Sätze.
- Zahlen- und Datumsformat je Sprache.
- Ein Test prüft, dass beide Sprachdateien dieselben Schlüssel enthalten.
- Der Server-Admin legt eine Standardsprache für Servernachrichten fest.

---

## 8. Self-Hosting („wie ein Minecraft-Server“)

Ziel: Jeder kann mit wenigen Schritten einen eigenen Arkanum-Server betreiben – auf einem gemieteten Server (VPS), dem eigenen PC oder einem Raspberry Pi.

### 8.1 Bereitstellung

| Variante         | Inhalt                                                                                   | Start                                                         |
| ---------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| **Docker**       | Offizielles Image                                                                        | `docker run -d -p 25590:25590 -v ./data:/data arkanum/server` |
| **ZIP-Download** | Ausführbare Einzeldatei für Windows/Linux/macOS (Node-Runtime eingebettet), Startskripte | `start.bat` / `./start.sh`                                    |
| **Für Bastler**  | Quellcode                                                                                | `pnpm install && pnpm start`                                  |

Beim ersten Start legt der Server – wie Minecraft – seine Dateien an:

```
data/
├── server.properties      # Konfiguration
├── banned-players.json    # gesperrte Spieler-Tags
├── banned-ips.json        # gesperrte IP-Adressen
├── ops.json               # Spieler-Tags mit Admin-Rechten im Spiel
└── logs/                  # Logdateien, täglich rotiert
```

### 8.2 `server.properties` (Auszug)

```properties
server-name=Zur Goldenen Gans
motd=Willkommen in der Taverne!
port=25590
max-rooms=50
max-players-per-room=6
server-password=            # leer = offen für alle
public-room-list=true       # öffentliche Lobbys sichtbar
default-language=de
turn-timeout-seconds=60
bot-takeover-seconds=30
allow-bots=true
max-bot-difficulty=archmage
```

### 8.3 Server-Konsole

Befehle direkt im Terminal bzw. über `docker attach`:

| Befehl                                       | Wirkung                                                              |
| -------------------------------------------- | -------------------------------------------------------------------- |
| `list`                                       | Verbundene Spieler mit Tag und Raum                                  |
| `rooms`                                      | Offene Räume und Spielstatus                                         |
| `say <Text>`                                 | Nachricht an alle Spieler                                            |
| `kick <Tag> [Grund]`                         | Spieler entfernen (Bot übernimmt den Platz)                          |
| `ban <Tag>` / `ban-ip <IP>` / `pardon <Tag>` | Sperren und Entsperren                                               |
| `op <Tag>` / `deop <Tag>`                    | In-Game-Adminrechte vergeben                                         |
| `close <Raumcode>`                           | Raum schließen                                                       |
| `reload`                                     | Konfiguration neu laden, ohne Neustart                               |
| `stop`                                       | Server sauber herunterfahren (laufende Spiele werden benachrichtigt) |

### 8.4 Verbinden & Netzwerk

- Spieler öffnen einfach `http://<server-adresse>:25590` im Browser – der Server liefert das Spiel selbst aus, es muss nur **ein Port** freigegeben werden.
- **HTTPS/eigene Domain:** dokumentierte Vorlage mit Caddy als Reverse Proxy (automatische Zertifikate).
- **Heimbetrieb:** Anleitung zur Portweiterleitung im Router.
- **Statusabfrage:** `/api/status` liefert Servername, MOTD, Version, Spieler- und Raumanzahl (für Monitoring oder spätere Serverlisten).
- Ressourcenziel: ein 1-vCPU/1-GB-Server reicht für mehrere Dutzend gleichzeitige Partien (wird in Phase 8 per Lasttest bestätigt).
- Updates: neues Image/ZIP einspielen; Konfiguration und Banlisten bleiben erhalten.

---

## 9. Phasenplan

Jede Phase endet mit einem **lauffähigen, testbaren Stand**. Aufwandsangaben sind grobe Schätzungen.

**Stand der Umsetzung**

| Phase | Status    | Ergebnis                                                                                                                              |
| ----- | --------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| 0     | ✅ fertig | Monorepo, CI (mit SHA-256-Checkout), Server-Grundgerüst, DE/EN, Skalierung                                                            |
| 1     | ✅ fertig | Regel-Engine mit allen Varianten; 1.100 Zufallspartien im Test                                                                        |
| 2     | ✅ fertig | Solo gegen Bots im Browser: Spieltisch, Hand-Fächer bis 20 Karten, Ansage, Trumpfwahl, Chronik, Wertung; Bots _Lehrling_ und _Magier_ |
| 3–9   | ⏳ offen  |                                                                                                                                       |

Bot-Stärke (Simulation, je 200 Partien, Anteil exakt getroffener Ansagen): _Magier_ 40–76 % je nach Spielerzahl, _Lehrling_ 24–39 %. Der Magier gewinnt deutlich häufiger.

### Phase 0 – Grundlagen _(~2–3 Tage)_

- Spielname und Bezeichnungen festlegen
- Monorepo anlegen (`engine`, `server`, `client`, `assets`), Linting, Vitest, CI (GitHub Actions)
- i18n-Gerüst (DE/EN) und Skalierungs-Grundgerüst von Anfang an einbauen

**Abnahme:** `pnpm install && pnpm test && pnpm dev` läuft grün; CI baut bei jedem Push.

### Phase 1 – Regel-Engine _(~1 Woche)_

- Datenmodell: `Card`, `Suit`, `Player`, `GameState`, `RoundState`, `Trick`, `Action`
- Mischen (mit Seed), Austeilen, Trumpfbestimmung inkl. Trumpfwahl, Ansage inkl. Varianten
- Legalitätsprüfung, Stichauswertung, Wertung, Geberrotation, Spielende
- `getPlayerView(state, playerId)` blendet fremde Hände aus

**Abnahme:** ≥ 95 % Testabdeckung der Engine; tausende zufällige Komplettspiele laufen fehlerfrei durch.

### Phase 2 – Lokaler Prototyp mit Basis-Bots _(~1–1,5 Wochen)_

- Schlichter Spieltisch mit dynamischem Hand-Fächer und Tischlayout für 3–6 Spieler
- Bot-Stufen _Lehrling_ und _Magier_
- Namenseingabe, Sprachumschaltung DE/EN

**Abnahme:** Komplettes Spiel gegen 2–5 Bots spielbar; korrekte Darstellung bei 1280×720 bis 2560×1440.

### Phase 3 – Multiplayer-Server _(~1,5–2 Wochen)_

- Node.js-Server mit Socket.IO, liefert den Client mit aus
- Spieler-Identität: Name + eindeutiger Tag + geheimer Schlüssel; Namensänderung live
- Räume mit 6-stelligem Code / Einladungslink
- Protokoll (Beispiele): `room:create`, `room:join`, `player:rename`, `game:bid`, `game:chooseTrump`, `game:playCard` ↔ `room:state`, `game:state`, `game:error`, `game:roundResult`
- Reconnect, Zugzeitlimit, Eingabevalidierung, Rate-Limiting, Protokollversion

**Abnahme:** 3–6 Personen auf verschiedenen Rechnern spielen eine komplette Partie; Neuladen bringt den Spieler an seinen Platz zurück; Tags sind eindeutig.

### Phase 4 – Lobby & Bots im Multiplayer _(~1 Woche)_

- Lobby mit Sitzplätzen, Bereit-Status, Host-Rechten (Kick, Start, Einstellungen)
- „Bot hinzufügen“ pro freiem Platz mit Stufenauswahl
- Spielvarianten, Zugzeit, Bot-Geschwindigkeit; Bot-Übernahme bei Verbindungsabbruch
- Öffentliche Raumliste (abschaltbar) und Schnellstart „Solo gegen Bots“

**Abnahme:** Gemischte Runden aus Menschen und Bots; Spieler verlässt das Spiel → Bot übernimmt nahtlos. **→ MVP**

### Phase 5 – Grafik, Design & UX _(~2–3 Wochen, teilweise parallel ab Phase 3)_

- Styleguide (Farben, Schriften, Komponenten)
- Kartenset als SVG: 4 Häuser × 13 + 4 Arkane + 4 Gaukler + Rückseite; Tisch, Wappenschilde, Pergament-UI
- 2.5D-Szene fertigstellen: 3D-Tisch mit Sitzplätzen, Kartendeck mit Rückseite, Stichablage, Kartenflug-Animationen, Kontaktschatten und Beleuchtung (Details in 6.1)
- Option „Reduzierte Effekte“ (kein Flackern, keine Neigung) für schwächere Rechner und Barrierefreiheit
- Freie Ressourcen einbinden, `CREDITS.md` und Credits-Bildschirm
- Animationen, Soundeffekte, Musik mit Lautstärkeregler
- Feinschliff der Skalierung inkl. Ultrawide, 4K, UI-Größe-Einstellung
- Tutorial / interaktive Regelerklärung (DE/EN)

**Abnahme:** Alle Bildschirme im finalen Stil; Screenshot-Tests aller Zielauflösungen bestanden; Usability-Test mit 3–5 Personen.

### Phase 6 – Starke KI _(~1–2 Wochen)_

- Kartenzählen, Fehlfarben-Erkennung
- Monte-Carlo/Determinisierung für Ansage und Kartenwahl; < 500 ms pro Zug, ggf. Worker-Threads
- Bot-Arena: automatische Turniere zur Balance-Messung

**Abnahme:** _Erzmagier_ schlägt _Magier_ in ≥ 60 % von 1.000 simulierten Partien.

### Phase 7 – Self-Hosting-Paket _(~1–1,5 Wochen)_

- `server.properties`, Ban-/Op-Listen, Logrotation, Konsole mit Befehlen aus 8.3
- Server-Passwort, MOTD, `/api/status`
- Docker-Image und ZIP-Pakete für Windows/Linux/macOS mit Startskripten
- Hosting-Anleitung (DE/EN): VPS, Heim-PC mit Portweiterleitung, Raspberry Pi, HTTPS mit Caddy

**Abnahme:** Ein unbeteiligter Tester setzt anhand der Anleitung in unter 15 Minuten einen Server auf und spielt mit Freunden.

### Phase 8 – Qualitätssicherung & Veröffentlichung _(~1 Woche)_

- E2E-Tests Lobby → Spiel → Wertung in beiden Sprachen
- Lasttest (z. B. 100 parallele Räume mit Bots) auf einem kleinen Server
- Versionierung, Changelog, Release-Pipeline (Image + ZIPs automatisch bauen)
- Öffentlicher Demo-Server, Beta mit Freunden → Version 1.0

**Abnahme:** Beta ohne kritische Fehler; Ressourcenziel aus 8.4 bestätigt.

### Phase 9 – Weiterentwicklung _(fortlaufend)_

- Chat und Schnellreaktionen („Huzzah!“, „Verflucht!“)
- Lokale Statistiken im Browser (ohne Accounts)
- Eigene Varianten/Sonderkarten, alternative Kartensets und Tische
- Zuschauermodus, Wiederholungen, Partie-Export
- Optionale zentrale Serverliste, in die sich Self-Hosting-Server eintragen können
- Weitere Sprachen

---

## 10. Zeitübersicht

| Phase | Inhalt           | Dauer (ca.) | Ergebnis                 |
| ----- | ---------------- | ----------- | ------------------------ |
| 0     | Setup            | 0,5 Wo.     | Projektgerüst            |
| 1     | Regel-Engine     | 1 Wo.       | Getestete Spiellogik     |
| 2     | Lokaler Prototyp | 1–1,5 Wo.   | Solo gegen Bots spielbar |
| 3     | Multiplayer      | 1,5–2 Wo.   | Online mit Freunden      |
| 4     | Lobby & Bots     | 1 Wo.       | **MVP**                  |
| 5     | Grafik & UX      | 2–3 Wo.     | Finale Optik             |
| 6     | Starke KI        | 1–2 Wo.     | Herausfordernde Bots     |
| 7     | Self-Hosting     | 1–1,5 Wo.   | Server-Paket             |
| 8     | Release          | 1 Wo.       | Version 1.0              |

**MVP (Phasen 0–4): ca. 5–6 Wochen · Version 1.0: ca. 10–14 Wochen.**

---

## 11. Entscheidungen

| Thema         | Entscheidung                                                         |
| ------------- | -------------------------------------------------------------------- |
| Spielernamen  | Frei änderbar, plus eindeutiger Tag (`Name#K7Q2`)                    |
| Accounts      | Keine – offenes Konzept, Identität nur im Browser                    |
| Grafiken      | Selbst erstellt (SVG) + frei lizenzierte Ressourcen mit Credits      |
| Plattform     | Desktop zuerst, sorgfältige Skalierung je Fenstergröße               |
| Sprachen      | Deutsch und Englisch                                                 |
| Hosting       | Self-Hosting wie Minecraft: Docker/ZIP, `server.properties`, Konsole |
| Spielname     | **Arkanum**                                                          |
| Sonderkarten  | **Arkane** (A) und **Gaukler** (G / EN: Jester, J)                   |
| Standard-Port | **25590**                                                            |
