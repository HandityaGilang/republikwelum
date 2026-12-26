# Republik Welum

> A web city-simulation game where the followers of a social account become the residents of a low-poly Indonesian city.

## Overview

Republik Welum is a parody Indonesia in 3D. Its first city, Welakarta, takes its mood from Yogyakarta:
a white Tugu at a four-way crossing, a station, an airport, rice fields, kos and apartments, cafés, a
warteg, a bus line and a radio station that never goes off air. A resident walks the city, picks a
home and furnishes it, dresses an avatar, works four short daily jobs for credits, sits and chats in
a café, and rides Bus 01.

The game runs two ways from one source. **Online**, a Cloudflare Worker with a D1 database serves it
as a live city: a person enters by following the project's Instagram account and sending it a DM, and
brands can advertise in it, labelled and measured. **Offline**, it is a single HTML file that keeps
everything in one browser and makes no request. Publishing the live city is the checklist in
[`docs/go-live.md`](docs/go-live.md).

All models are built from Three.js geometry in code. There are no model files.

## Architecture / Workflow

```
  ┌──────────────────────┐   ┌──────────────────┐   ┌──────────────────────────┐
  │ src/    the game     │   │ shared/  rules   │   │ assets/  audio, images   │
  └──────────┬───────────┘   └────────┬─────────┘   └────────────┬─────────────┘
             └────────────────────────┼──────────────────────────┘
                                      ▼
                           ┌─────────────────────┐
                           │ build.mjs (esbuild) │
                           └──────────┬──────────┘
                    ┌─────────────────┴──────────────────┐
                    ▼ (default)                          ▼ (--web, plus server/pages)
         ┌─────────────────────┐              ┌─────────────────────┐
         │ Republik-Welum.html │              │ dist/               │
         │ one offline file    │              └──────────┬──────────┘
         └─────────────────────┘                         ▼
  ┌───────────────────┐   webhook,           ┌───────────────────────┐
  │ Instagram DM      │◀─ replies ──────────▶│ Cloudflare Worker     │
  └───────────────────┘                      │ server/src, minute    │
  ┌───────────────────┐   pages, game,       │ cron                  │
  │ Browser (WebGL 2) │◀─ /api ─────────────▶└───────────┬───────────┘
  └───────────────────┘                                  ▼
                                                  ┌─────────────┐
                                                  │ D1 (SQLite) │
                                                  └─────────────┘
```

The resident journey:

```
  ┌──────────┐   ┌───────────────┐   ┌──────────────┐   ┌────────────────┐   ┌──────────────┐
  │ Follow   │──▶│ DM "MASUK"    │──▶│ Tap the link │──▶│ Wait for the   │──▶│ Resident:    │
  │ the      │   │ to the        │   │ in the reply │   │ next train or  │   │ card, home,  │
  │ account  │   │ account       │   │              │   │ plane          │   │ avatar, work │
  └──────────┘   └───────────────┘   └──────────────┘   └────────────────┘   └──────────────┘
```

## Quick Start

Needs Node.js 24 and a browser with WebGL 2.

```bash
npm install
npm start            # offline game: builds, then serves http://127.0.0.1:5186/
```

`npm run build` alone writes `Republik-Welum.html`, which also opens straight from disk.

The live city on your own machine, with fake credentials:

```bash
cp server/.dev.vars.example server/.dev.vars
npm run db:local
npm run dev          # open http://localhost:8787, not 127.0.0.1
```

After a change, run the checks from the repo root:

```bash
npm run build
node scripts/check/check.mjs
node scripts/check/check-economy.mjs
node scripts/check/welum-pilot.mjs
node scripts/check/check-online.cjs    # the live city, visitor to account deletion
```

## Configuration

The offline game has no settings from the environment. The Worker reads variables from
`server/wrangler.jsonc` (locally overridden by `server/.dev.vars`) and three secrets; each one is
listed in [`docs/go-live.md`](docs/go-live.md).

| Setting | Where | Effect |
|---|---|---|
| Port `5186` | `build.mjs` | Address of the local server started by `npm start` |
| `?clock=server` | Page URL, served by `npm start` | Station clock follows the server's time (WIB) instead of the simulation |
| `assets/audio/Track_NN.mp3` | Files | Any track with this name pattern joins the radio playlist at the next build |

## Project Structure

```
republikwelum/
├── build.mjs            Builds Republik-Welum.html, or dist/ with `--web`; `--serve` serves the file
├── package.json
├── src/                 The game: index.html, four stylesheets and the JavaScript modules
├── shared/              Rules the game and the Worker both use: queue, names, age, ads, addresses
├── server/              The Worker (src/), its pages, D1 migrations, tests and settings
├── assets/
│   ├── audio/           Radio music, presenter recordings and their mouth-animation levels
│   └── images/          Images the build embeds
├── scripts/
│   ├── check/           Automated checks, and the standalone queue pilot (welum-pilot.mjs)
│   └── preview/         Scripts that drive the built game in Chrome and save screenshots
└── docs/
    ├── architecture.md  Module map, server, scenes, where data lives
    ├── go-live.md       The owners' launch checklist
    ├── prototype/       Flow-canvas prototype of the live-city screens
    ├── BACA-DULU.md     Player guide and feature notes (Bahasa Indonesia)
    ├── KONTEKS-WELUM.md Project context and progress log (Bahasa Indonesia)
    ├── AUDIT-EKONOMI.md Economy and player-experience audit (Bahasa Indonesia)
    ├── naskah/          Radio scripts
    ├── screenshots/     Captures of the running game, written by scripts/preview
    ├── research/        Sources read from the internet, one table per topic
    └── superpowers/     Specs and implementation plans
```

## Documentation

- [Architecture](docs/architecture.md): how the code is organised and where data lives.
- [Go-live checklist](docs/go-live.md): Meta, Cloudflare, the owner's decisions, legal, selling an ad.
- [Player guide](docs/BACA-DULU.md) and [project context](docs/KONTEKS-WELUM.md), in Bahasa Indonesia.
- [Economy audit](docs/AUDIT-EKONOMI.md): pay rates, findings and the tests to pass before credits matter.
- [Specs and plans](docs/superpowers/): what is being built next, and in what order.
- [Research store](docs/research/): the pages each decision rests on.

## Branches

`main` is the production line. Work happens on a branch and reaches `main` through a reviewed merge.

Three.js and the Fredoka font are bundled under their own licences, which the build appends to the
output file.
