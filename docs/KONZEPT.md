# Konzept: Online-Stichkartenspiel im Mittelalter-Fantasy-Stil

> **Arbeitstitel:** *Arkanum – Das Spiel der Zauberer* (Platzhalter, siehe Abschnitt 2.3)
> **Stand:** Konzeptentwurf v0.1 – Dezember 2026

---

## 1. Vision

Ein im Browser laufendes Stichansage-Kartenspiel nach dem Spielprinzip von *Wizard* (Amigo):
Jede Runde sagen alle Spieler vorher an, wie viele Stiche sie machen werden – Punkte gibt es nur für eine exakte Vorhersage.

- **Multiplayer in Echtzeit** – Freunde treten über einen Lobby-Code oder Einladungslink bei.
- **KI-Bots** – freie Plätze lassen sich mit Bots in mehreren Stärkestufen füllen; auch ein Solo-Spiel nur gegen Bots ist möglich.
- **Mittelalter-Fantasy-Atmosphäre** – Pergament, Holz, Kerzenlicht, Wappen, Runen; das Spiel soll sich wie ein Abend in einer Taverne anfühlen.
- **Keine Installation** – läuft auf Desktop und Tablet/Smartphone im Browser.

---

## 2. Spielregeln (Kern)

### 2.1 Material
60 Karten:
- 4 Farben × Werte 1–13 (52 Karten)
- 4 × **Zauberer** (schlägt alles)
- 4 × **Narr** (verliert immer)

### 2.2 Ablauf
| Schritt | Beschreibung |
|---|---|
| **Runden** | 3–6 Spieler. In Runde *n* erhält jeder *n* Karten. Rundenanzahl = 60 / Spielerzahl (3 → 20, 4 → 15, 5 → 12, 6 → 10). |
| **Trumpf** | Die oberste Karte des Reststapels wird aufgedeckt. Farbkarte → diese Farbe ist Trumpf. Narr → kein Trumpf. Zauberer → der Geber wählt die Trumpffarbe. In der letzten Runde gibt es keinen Trumpf. |
| **Ansage** | Reihum (links vom Geber beginnend) sagt jeder an, wie viele Stiche er macht (0 bis *n*). |
| **Stichspiel** | Farbe muss bedient werden; Zauberer und Narr dürfen jederzeit gespielt werden. Wird mit einem Narren eröffnet, bestimmt die erste Farbkarte die Farbe. Wird mit einem Zauberer eröffnet, ist die Farbe frei. |
| **Stichgewinn** | Erster Zauberer gewinnt → sonst höchster Trumpf → sonst höchste Karte der angespielten Farbe. Nur Narren im Stich → der erste Narr gewinnt. |
| **Wertung** | Ansage exakt erfüllt: **20 + 10 je Stich**. Daneben: **−10 je Stich Abweichung**. |

### 2.3 Optionale Varianten (Lobby-Einstellungen)
- *Kein Aufgehen*: Die Summe aller Ansagen darf nicht der Kartenanzahl entsprechen (der letzte Ansager ist eingeschränkt).
- *Verdeckte Ansage*: Alle sagen gleichzeitig an.
- *Kurzes Spiel*: nur jede zweite Runde oder eine feste Rundenanzahl.

### 2.4 Rechtlicher Hinweis zu Name und Gestaltung
Spielmechaniken selbst sind nicht urheberrechtlich geschützt, **Name, Logo, Kartenillustrationen und Texte** des Originals aber sehr wohl („Wizard“ ist zudem eine eingetragene Marke). Deshalb:
- eigener Spielname (Vorschläge: *Arkanum*, *Zauberstich*, *Stich & Stab*, *Runenruf*)
- eigene Bezeichnungen und eigene Grafiken für Karten und Farben, z. B.:

| Original-Element | Eigene Bezeichnung (Vorschlag) |
|---|---|
| Zauberer | **Erzmagier** |
| Narr | **Gaukler** |
| Farbe Rot | **Haus des Drachen** (Feuer) |
| Farbe Blau | **Haus des Greifen** (Wasser/Luft) |
| Farbe Grün | **Haus des Hirsches** (Wald) |
| Farbe Gelb | **Haus des Löwen** (Gold) |

---

## 3. Technische Architektur (Empfehlung)

```
┌─────────────────────────┐        WebSocket         ┌───────────────────────────────┐
│  Browser-Client         │ ◄──────────────────────► │  Spielserver (Node.js)        │
│  React + TypeScript     │   Events / Zustände       │  - Lobby- & Raumverwaltung    │
│  Vite, Framer Motion    │                           │  - autoritative Spiel-Engine  │
│  (optional PixiJS)      │                           │  - Bot-Spieler                │
└─────────────────────────┘                           │  - Reconnect / Timeouts       │
            ▲                                         └──────────────┬────────────────┘
            │                  gemeinsames Paket                     │ (später)
            └──────────── @arkanum/engine (TypeScript) ──────────────┤
                         Regeln, Typen, Wertung              PostgreSQL / Redis
```

| Bereich | Wahl | Begründung |
|---|---|---|
| Sprache | **TypeScript** überall | Eine Regel-Engine für Client, Server und Bots |
| Repo-Struktur | Monorepo (pnpm workspaces): `packages/engine`, `apps/server`, `apps/client` | Geteilte Typen, ein Build |
| Echtzeit | **Socket.IO** (Alternative: Colyseus) | Räume, Reconnect, Fallbacks out of the box |
| Frontend | React + Vite, CSS-Module/Tailwind, Framer Motion für Kartenanimationen | Schnell, gut für UI-lastige Kartenspiele |
| Persistenz (später) | PostgreSQL (Accounts, Statistik), Redis (Räume bei mehreren Serverinstanzen) | Erst ab Phase 7 nötig |
| Tests | Vitest (Engine/Server), Playwright (E2E) | |
| Hosting | Ein Container (z. B. Fly.io, Render, Hetzner) | Einfach und günstig |

**Grundprinzipien**
1. **Server ist autoritativ** – der Client sendet nur Absichten („spiele Karte X“), der Server prüft gegen die Engine. Kein Schummeln möglich.
2. **Verdeckte Information** – jeder Client erhält nur seine eigene Hand; fremde Hände werden nie übertragen.
3. **Engine als reine Funktionen** – `applyAction(state, action) → newState`; deterministisch, gut testbar, auch für Bot-Simulationen nutzbar.

---

## 4. KI-Bots

Bots laufen auf dem Server und nutzen dieselbe Schnittstelle wie Menschen (sie bekommen nur ihre eigene Sicht auf den Spielstand).

| Stufe | Name (Thema) | Ansage | Kartenspiel |
|---|---|---|---|
| Leicht | *Lehrling* | Grobe Schätzung (Erzmagier + hohe Trümpfe) mit Zufall | Zufällige legale Karte mit leichter Tendenz |
| Mittel | *Magier* | Gewichtete Kartenstärke je Trumpf, Position und Spielerzahl | Regelbasiert: „brauche ich noch Stiche?“ → billig gewinnen bzw. gezielt abwerfen |
| Schwer | *Erzmagier* | Monte-Carlo-Simulation der Ansage | **Determinisierung**: fremde Hände mehrfach zufällig (konsistent mit bisherigem Spiel) auslosen, Züge simulieren, besten Zug wählen |

Weitere Punkte:
- Künstliche Bedenkzeit (0,8–2 s), damit das Spiel natürlich wirkt.
- Bots haben eigene Namen und Wappen („Bruder Anselm“, „Hexe Morwen“, …).
- **Bot-Übernahme**: Verliert ein Mensch die Verbindung, spielt nach einer Frist ein Bot für ihn weiter, bis er zurückkehrt.

---

## 5. Design – Mittelalter-Fantasy

- **Farbwelt:** dunkles Eichenholz, Pergament-Beige, Blattgold, tiefes Weinrot, Nachtblau; warmes Kerzenlicht als Akzent.
- **Typografie:** Zierschrift für Überschriften (z. B. *Cinzel Decorative*, *UnifrakturMaguntia* sparsam), gut lesbare Serifenschrift für Text (z. B. *EB Garamond*). Alle Schriften frei lizenziert.
- **Spieltisch:** runder Holztisch von oben, Spieler als Wappenschilde rund um den Tisch, Trumpfkarte auf einem Steinsockel in der Mitte.
- **Karten:** jede Farbe ein Haus mit Wappentier; Erzmagier und Gaukler als illustrierte Figuren; Kartenrückseite mit Runensiegel.
- **UI-Elemente:** Pergamentrollen für Ansage und Wertungstafel, Wachssiegel als Buttons, Wertungsblock als „Chronik“.
- **Animationen & Ton:** Kartenausteilen, Stich einsammeln, Funkeneffekt beim Erzmagier; Laute-/Tavernenmusik, Kartenrascheln (lizenzfreie Assets, abschaltbar).
- **Barrierefreiheit:** Farben zusätzlich über Symbole unterscheidbar (Farbenblindheit), skalierbare Schrift, Tastaturbedienung.

---

## 6. Phasenplan

Jede Phase endet mit einem **lauffähigen, testbaren Stand**. Aufwandsangaben sind grobe Schätzungen für eine Person.

### Phase 0 – Grundlagen & Entscheidungen *(~2–3 Tage)*
**Ziel:** Rahmen festlegen und Projekt aufsetzen.
- Spielname, Kartennamen und Farbhäuser festlegen
- Tech-Stack bestätigen, Monorepo anlegen (engine / server / client)
- Linting, Formatierung, Vitest, CI-Pipeline (GitHub Actions)
- Coding-Konventionen und Projekt-README

**Abnahme:** `pnpm install && pnpm test && pnpm dev` läuft grün; CI baut bei jedem Push.

---

### Phase 1 – Regel-Engine *(~1 Woche)*
**Ziel:** Das komplette Spiel als reine, getestete TypeScript-Logik ohne UI.
- Datenmodell: `Card`, `Suit`, `Player`, `GameState`, `RoundState`, `Trick`, `Action`
- Mischen (mit Seed für Reproduzierbarkeit), Austeilen, Trumpfbestimmung inkl. Trumpfwahl
- Ansagephase inkl. Variante *Kein Aufgehen*
- Legalitätsprüfung (Bedienpflicht, Sonderkarten), Stichauswertung
- Wertung, Rundenwechsel, Geberrotation, Spielende
- „Sicht“-Funktion `getPlayerView(state, playerId)` (blendet fremde Hände aus)

**Abnahme:** ≥ 95 % Testabdeckung der Engine; tausende zufällige Komplettspiele laufen fehlerfrei durch (Property-Tests).

---

### Phase 2 – Lokaler Prototyp mit Basis-Bots *(~1–1,5 Wochen)*
**Ziel:** Ein Mensch spielt im Browser gegen Bots – noch ohne Server und mit schlichtem Design.
- Minimaler Spieltisch: Hand, Stich in der Mitte, Trumpfanzeige, Ansage-Dialog, Punktetafel
- Bot-Stufe *Lehrling* und *Magier*
- Hervorhebung spielbarer Karten, Rundenzusammenfassung

**Abnahme:** Ein vollständiges Spiel gegen 2–5 Bots ist von Anfang bis Ende spielbar. Erste Spieltests zum Regelverständnis.

---

### Phase 3 – Multiplayer-Server *(~1,5–2 Wochen)*
**Ziel:** Echtes Online-Spiel zwischen mehreren Menschen.
- Node.js-Server mit Socket.IO; Engine läuft serverseitig
- Räume mit 6-stelligem Code / Einladungslink
- Nachrichtenprotokoll (Beispiele):
  - Client → Server: `room:create`, `room:join`, `game:start`, `game:bid`, `game:chooseTrump`, `game:playCard`
  - Server → Client: `room:state`, `game:state` (gefilterte Sicht), `game:error`, `game:roundResult`
- Gastspieler mit Anzeigename (ohne Account), Sitzungs-Token für Reconnect
- Zugzeitlimit (konfigurierbar), Behandlung von Verbindungsabbrüchen
- Validierung und Rate-Limiting aller Eingaben

**Abnahme:** 3–6 Personen auf verschiedenen Geräten spielen eine komplette Partie; Neuladen der Seite bringt den Spieler zurück an seinen Platz.

---

### Phase 4 – Lobby & Bots im Multiplayer *(~1 Woche)*
**Ziel:** Gemischte Runden aus Menschen und Bots.
- Lobby-Ansicht: Sitzplätze, Bereit-Status, Host-Rechte (Kick, Start, Einstellungen)
- „Bot hinzufügen“ pro freiem Platz mit Stufenauswahl; Bots entfernen/ersetzen
- Spieleinstellungen: Varianten, Zugzeit, Bot-Geschwindigkeit
- Bot-Übernahme bei Verbindungsabbruch
- Öffentliche Lobbyliste (optional) und Schnellstart „Solo gegen Bots“

**Abnahme:** Host kann eine Lobby beliebig aus Menschen und Bots zusammenstellen; ein Spieler verlässt mitten im Spiel den Raum, ein Bot übernimmt nahtlos.

---

### Phase 5 – Mittelalter-Fantasy-Design & UX *(~2–3 Wochen, parallel ab Phase 3 möglich)*
**Ziel:** Die Atmosphäre aus Abschnitt 5 vollständig umsetzen.
- Styleguide/Designsystem (Farben, Schriften, Komponenten)
- Kartenillustrationen: 4 Häuser × 13 + Erzmagier + Gaukler + Rückseite (eigene Illustration, Auftragsarbeit oder KI-gestützt mit geklärter Lizenz)
- Spieltisch, Lobby, Startbildschirm, Wertungs-Chronik
- Animationen, Soundeffekte, Musik (mit Lautstärkeregler)
- Responsives Layout für Smartphone (Hochformat) und Desktop
- Tutorial / interaktive Regelerklärung

**Abnahme:** Usability-Test mit 3–5 Personen; alle Bildschirme im finalen Stil; mobile Bedienung flüssig.

---

### Phase 6 – Starke KI *(~1–2 Wochen)*
**Ziel:** Bot-Stufe *Erzmagier* für erfahrene Spieler.
- Kartenzählen (welche Karten sind gefallen, wer kann welche Farbe nicht mehr bedienen)
- Monte-Carlo/Determinisierung für Ansage und Kartenwahl
- Performance-Budget (z. B. < 500 ms Rechenzeit pro Zug), ggf. Worker-Threads
- Bot-Arena: automatisierte Turniere Bot gegen Bot zur Balance-Messung

**Abnahme:** *Erzmagier* schlägt *Magier* in ≥ 60 % von 1.000 simulierten Partien; Server bleibt bei vielen parallelen Bot-Spielen stabil.

---

### Phase 7 – Accounts, Statistiken & Persistenz *(optional, ~1–2 Wochen)*
**Ziel:** Langzeitmotivation.
- Registrierung/Login (E-Mail oder OAuth), weiterhin Gastmodus
- Spielhistorie, Statistiken (Trefferquote der Ansagen, Siege), Ranglisten
- Freundesliste, Avatare/Wappen-Editor
- Datenschutz (DSGVO): Datenschutzerklärung, Löschfunktion, minimale Datenhaltung

**Abnahme:** Statistiken bleiben über Sitzungen erhalten; DSGVO-Checkliste erfüllt.

---

### Phase 8 – Qualitätssicherung & Veröffentlichung *(~1 Woche)*
**Ziel:** Stabiler öffentlicher Betrieb.
- E2E-Tests (Playwright) für Lobby → Spiel → Wertung
- Lasttest (z. B. 100 parallele Räume)
- Deployment, Domain, HTTPS, Monitoring und Fehlerlogging
- Impressum, Datenschutz, Feedback-Möglichkeit
- Geschlossene Beta → öffentliche Version 1.0

**Abnahme:** Beta-Phase ohne kritische Fehler; Verfügbarkeit und Latenz im grünen Bereich.

---

### Phase 9 – Weiterentwicklung *(fortlaufend)*
Ideen für spätere Versionen:
- Text-/Emoji-Chat und Schnellreaktionen („Huzzah!“, „Verflucht!“)
- Weitere Varianten und Sonderkarten-Erweiterungen (eigene Ideen)
- Ranglistenmodus, Saisons, freischaltbare Kartenrücken und Tische
- PWA (installierbar, offline gegen Bots)
- Mehrsprachigkeit (DE/EN)
- Zuschauermodus und Wiederholungen von Partien

---

## 7. Zeitübersicht (MVP)

| Phase | Inhalt | Dauer (ca.) | Ergebnis |
|---|---|---|---|
| 0 | Setup | 0,5 Wo. | Projektgerüst |
| 1 | Regel-Engine | 1 Wo. | Getestete Spiellogik |
| 2 | Lokaler Prototyp | 1–1,5 Wo. | Solo gegen Bots spielbar |
| 3 | Multiplayer | 1,5–2 Wo. | Online mit Freunden |
| 4 | Lobby & Bots | 1 Wo. | **MVP: gemischte Runden** |
| 5 | Design & UX | 2–3 Wo. | Finale Optik |
| 6 | Starke KI | 1–2 Wo. | Herausfordernde Bots |
| 7 | Accounts (optional) | 1–2 Wo. | Statistiken |
| 8 | Release | 1 Wo. | Version 1.0 |

**MVP (Phasen 0–4): ca. 5–6 Wochen. Version 1.0 (bis Phase 8): ca. 10–14 Wochen.**

---

## 8. Offene Entscheidungen

1. Endgültiger Spielname und Bezeichnungen für Karten/Häuser?
2. Sollen Accounts in Version 1.0 enthalten sein oder reicht zunächst der Gastmodus?
3. Woher kommen die Kartenillustrationen (selbst gezeichnet, Illustrator:in, KI-generiert)?
4. Zielplattform-Priorität: eher Desktop oder eher Smartphone?
5. Sprache der Oberfläche: nur Deutsch oder von Anfang an zweisprachig?
6. Budget/Hosting-Präferenz?
