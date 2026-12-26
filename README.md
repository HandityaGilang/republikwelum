# Republik Welum

> A web city-simulation game where the followers of a social account become the residents of a low-poly Indonesian city.

## Overview

Republik Welum is a parody Indonesia in 3D. Its first city, Welakarta, takes its mood from Yogyakarta:
a white Tugu at a four-way crossing, a station, an airport, rice fields, kos and apartments, cafés, a
warteg, a bus line and a radio station that never goes off air. A resident walks the city, picks a
home and furnishes it, dresses an avatar, works four short daily jobs for credits, sits and chats in
a café, and rides Bus 01.

Today it is a playable prototype that runs entirely in one browser. Nothing is shared between
players yet: there is no server, no account and no link to a social account. The next stage, written
up in [`docs/superpowers/specs/`](docs/superpowers/specs/), turns it into a live city that a person
enters by following the project's Instagram account, and that brands can advertise in.

All models are built from Three.js geometry in code. There are no model files.

## Architecture / Workflow

How the prototype is built and run today:

```
  ┌────────────────────────┐   ┌──────────────────────────┐
  │ src/                   │   │ assets/                  │
  │  index.html  *.css     │   │  audio/  (mp3 + levels)  │
  │  game.js + 47 modules  │   │  images/ (leader poster) │
  └───────────┬────────────┘   └────────────┬─────────────┘
              │                             │
              └──────────────┬──────────────┘
                             ▼
                  ┌─────────────────────┐
                  │ build.mjs (esbuild) │  bundles the code, inlines the CSS,
                  │                     │  font, audio and poster as data URLs
                  └──────────┬──────────┘
                             ▼
                  ┌─────────────────────┐      ┌──────────────────────────┐
                  │ Republik-Welum.html │─────▶│ Browser (WebGL 2)        │
                  │ one offline file    │      │ state in localStorage,   │
                  └─────────────────────┘      │ chat between tabs only   │
                                               └──────────────────────────┘
```

The resident journey the project is working towards:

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
npm start            # builds, then serves http://127.0.0.1:5186/
```

`npm run build` alone writes `Republik-Welum.html`, which also opens straight from disk.

After a change, run the checks from the repo root:

```bash
npm run build
node scripts/check/check.mjs
node scripts/check/check-economy.mjs
node scripts/check/welum-pilot.mjs
```

## Configuration

There are no environment variables.

| Setting | Where | Effect |
|---|---|---|
| Port `5186` | `build.mjs` | Address of the local server started by `npm start` |
| `?clock=server` | Page URL, served by `npm start` | Station clock follows the server's time (WIB) instead of the simulation |
| `assets/audio/Track_NN.mp3` | Files | Any track with this name pattern joins the radio playlist at the next build |

## Project Structure

```
republikwelum/
├── build.mjs            Bundles everything into Republik-Welum.html; `--serve` starts the local server
├── package.json
├── src/                 The game: index.html, four stylesheets and the JavaScript modules
├── assets/
│   ├── audio/           Radio music, presenter recordings and their mouth-animation levels
│   └── images/          Images the build embeds
├── scripts/
│   ├── check/           Automated checks, and the standalone queue pilot (welum-pilot.mjs)
│   └── preview/         Scripts that drive the built game in Chrome and save screenshots
└── docs/
    ├── architecture.md  Module map, scenes, stored data, what must move to a server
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
- [Player guide](docs/BACA-DULU.md) and [project context](docs/KONTEKS-WELUM.md), in Bahasa Indonesia.
- [Economy audit](docs/AUDIT-EKONOMI.md): pay rates, findings and the tests to pass before credits matter.
- [Specs and plans](docs/superpowers/): what is being built next, and in what order.
- [Research store](docs/research/): the pages each decision rests on.

## Branches

`main` is the production line. Work happens on a branch and reaches `main` through a reviewed merge.

Three.js and the Fredoka font are bundled under their own licences, which the build appends to the
output file.
