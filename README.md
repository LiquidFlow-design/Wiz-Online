# Arkanum (Wiz-Online)

Browser-based multiplayer trick-taking card game in a medieval fantasy style, playable with friends and AI bots.
Browserbasiertes Multiplayer-Stichkartenspiel im Mittelalter-Fantasy-Stil, mit KI-Bots.

- [Konzept & Phasenplan](docs/KONZEPT.md)

## Projektstruktur

| Ordner            | Inhalt                                                              |
| ----------------- | ------------------------------------------------------------------- |
| `packages/engine` | Regel-Engine: reine, deterministische Spiellogik (geteilt)          |
| `apps/server`     | Node.js-Server: liefert den Client aus, `/api/status`, später Räume |
| `apps/client`     | Web-Client: React + Vite, Deutsch/Englisch, skalierendes Layout     |

## Stand

Phasen 0–2 sind umgesetzt: Im Browser kann man **solo gegen 2–5 Bots** (Lehrling oder Magier) spielen,
mit allen Regelvarianten. Online-Mehrspieler folgt in Phase 3.

## Entwicklung

Voraussetzungen: Node.js ≥ 22, pnpm 10 (`corepack enable`).

```bash
pnpm install
pnpm dev        # Client auf http://localhost:5173, Server auf Port 25590
pnpm test       # alle Tests (Engine mit Coverage)
pnpm lint && pnpm typecheck
```

## Server starten

```bash
pnpm build
pnpm start      # http://localhost:25590
```

Beim ersten Start wird `data/server.properties` mit Standardwerten angelegt
(Servername, MOTD, Port, …). Der Datenordner kann mit `ARKANUM_DATA_DIR` verlegt werden.
