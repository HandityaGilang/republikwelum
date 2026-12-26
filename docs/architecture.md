# Architecture

How the prototype is put together today. What is planned next lives in `docs/superpowers/specs/`.

## Build

`build.mjs` is the whole build. It bundles `src/game.js` and everything it imports with esbuild
(one minified script), concatenates the four stylesheets, and writes one file,
`Republik-Welum.html`, with the font, the radio audio and the leader poster inlined as data URLs.
The file opens from disk with no network. `node build.mjs --serve` also serves it on
`http://127.0.0.1:5186/` and answers `/welum-time` with the server clock.

The radio audio is the reason the file is about 16 MB. A hosted version has to ship audio and code
as separate, cached files.

## Scenes

The city, a home interior, a café and a work shift are separate scenes. `scenes.js` swaps the
document in the same tab and releases the WebGL renderer, carrying the avatar, temporary outfit,
stamps and simulation clock across in `history.state`.

```
                 ┌───────────────────────────┐
                 │ City (game.js)            │
                 │ Kota / Jalan / Tur modes  │
                 └──┬──────────┬──────────┬──┘
                    │          │          │
            ┌───────▼──┐  ┌────▼─────┐  ┌─▼────────────┐
            │ Home     │  │ Café     │  │ Work shift   │
            │ interior │  │ cafe.js  │  │ work.js      │
            └──────────┘  └──────────┘  └──────────────┘
```

## Module map (`src/`)

| Area | Modules | What they hold |
|---|---|---|
| Entry and loop | `game.js`, `camera.js`, `scenes.js`, `welum-clock.js` | City loop, modes, input, stamps, lighting; mouse and touch camera; scene switching; simulation or server clock |
| World building | `engine.js`, `town.js`, `welakarta.js`, `civic.js`, `forecourt.js`, `storefronts.js`, `plaza-shops.js`, `tea-kiosk.js`, `warteg.js`, `sawah.js`, `river.js`, `radio-studio.js` | Geometry helpers and walk bounds; city centre and landscape; the list of districts and destinations; school, hospital, city hall, cinema, cafés, restaurants, bus stops, billboards, hydro plants; station forecourt and Plaza Rasa; shops and kiosks; rice fields; river flow; the radio booth |
| Roads and transport | `roads.js`, `traffic.js`, `cycles.js`, `transit.js`, `passengers.js`, `airport.js`, `flight.js` | Four-lane boulevards, crossings and lights; cars, motorbikes, queues; becak and bicycles; Bus 01, its stops and seat allocation; bus passengers; terminal, parking and the two planes |
| Residents | `life.js`, `avatar.js`, `sculpt.js`, `wardrobe.js`, `boutique.js`, `tailoring.js`, `tokoh.js` | Sample residents, walking routes, spawn points; the modular chibi body; the mesh kit every avatar part is built from (rules in `docs/avatar-style.md`); outfit options and saved looks; hair and accessories; clothing; the five named characters |
| Avatar editor and shops | `studio.js`, `catalog.js`, `shopping.js` | Editor screen and preview; item catalogue; shop stock, door arrows and try-on |
| Housing | `housing.js`, `housing-map.js`, `residences.js`, `interior.js` | Houses, kos and apartments; the map for choosing an address and its vacancies; the resident's one home and moving; rooms, furniture, edit mode and storage |
| Cafés and chat | `cafe.js`, `cafe-room.js`, `cafe-sites.js`, `chat.js` | Café scene, tables, seats and drinks; café furniture; the list of cafés; nearby chat, name labels and bubbles |
| Work and economy | `work.js`, `burger.js`, `work-art.js`, `work-sounds.js`, `economy.js`, `purse.js` | The four job mini-games and the job board; the burger game; job artwork and sounds; balance, energy, daily reset and the work session; the wallet screen |
| City services | `hub.js`, `fm.js` | Map panel, news, arrival schedule and the movement of train and planes; the radio player, presenter breaks and on-air display |

`src/index.html` is the page shell; `style.css`, `city.css`, `cafe.css` and `work.css` are its styles.

The five named characters (`tokoh.js`) are exclusive designs: they are passed to `makeAvatar` only
by the character builder and never enter the starter catalogue, the shops or the player's choices.

## Where data lives today

Everything is per browser profile. Nothing is shared between devices.

| Key | Holds |
|---|---|
| `localStorage` `welum.avatar.v1.<id>` | The saved look of one resident |
| `localStorage` `welum.hunian.v1` | The profile's one home (address, move id, furniture kit) |
| `localStorage` `welum.room.v1.<address>` | Furniture layout of a home |
| `localStorage` `welum.occupied.v1` | Optional list of addresses taken by others (local stand-in for a server) |
| `localStorage` `welum.economy.v1` | Balance, energy, items, activity log, per-job totals, the active work session |
| `localStorage` `welum.daily.<date>.<job>`, `welum.pay.v1.*` | Older daily records and pay slips, imported once into the economy record |
| `localStorage` `welum.fm.settings` | Radio settings |
| `sessionStorage` `welum.lastSpawn` | Last spawn district, so two sessions in a row start somewhere different |
| `BroadcastChannel` `welum.chat.v1.*` | Nearby chat and positions between tabs of the same browser |

The order of the avatar variants in `wardrobe.js` is part of the saved format: reordering them
changes how saved looks render.

## What is simulated locally and must move to a server

| Today | Needed for a shared city |
|---|---|
| Population starts at 86 and grows on a 90-second train and plane cycle | Real residents, arriving in scheduled batches |
| Any sample avatar can be picked without login | One avatar per verified account |
| Home vacancy is counted in the browser | One home per account, allocated without double booking |
| Job results and pay are computed and stored in the browser, by the device clock | Results validated and paid by the server, on the server's WIB day |
| Shops are free and outfits last for the session | Purchases that deduct once and persist |
| Chat reaches other tabs of the same browser | Chat between players, with identity, distance checks, mute and report |
| Bus seats are local | Seats allocated by the server |

`scripts/check/welum-pilot.mjs` already models the arrival queue on its own: one ticket per
person, departures with a seat capacity, arrival, resident card and home number, claim, and the
switch between player control and automatic activity.

## Checks and previews

Run from the repo root, after `npm run build`.

- `node scripts/check/check.mjs`: spawn districts, the 29 destinations, traffic, camera gestures,
  arrivals, embedded audio, bus seats.
- `node scripts/check/check-economy.mjs`: one shift, single payout, energy, midnight WIB, expired session.
- `node scripts/check/welum-pilot.mjs`: the arrival queue model.
- `scripts/check/check-*.cjs` and `scripts/preview/*.cjs` drive the built game in the system Chrome
  through Playwright. Previews save their captures into `docs/screenshots/`. A few also need `ffmpeg`.
