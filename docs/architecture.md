# Architecture

How the game and its server are put together. The design behind the live city is in
`docs/superpowers/specs/`; publishing it is `docs/go-live.md`.

The same game runs online (served by a Cloudflare Worker with a D1 database) and offline (one file).
The page served by the Worker carries `<meta name="welum-api">`; without that tag `src/api.js` sets
`online` to false and nothing is ever requested.

## Build

`build.mjs` is the whole build. It bundles `src/game.js` and everything it imports with esbuild
(one minified script), concatenates the four stylesheets, and by default writes one file,
`Republik-Welum.html`, with the font, the radio audio and the leader poster inlined as data URLs.
The file opens from disk with no network. `node build.mjs --serve` also serves it on
`http://127.0.0.1:5186/` and answers `/welum-time` with the server clock.

The radio audio is the reason the file is about 16 MB. `node build.mjs --web` therefore writes
`dist/` for the Worker: the game script and style under hashed names, audio, fonts and images as
separate files, the pages from `server/pages/` (with `masuk.js`, `admin.js` and `laporan.js` bundled, since they import from `shared/`) and a `_headers` file.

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
| Live city | `api.js`, `online.js`, `resident-ui.js`, `ads.js` | The API client and the online switch; the server's answers (city, me, roster, taken) and the 30-second poll; visitor panel, ticket, arrival, KTW card, account, resident book and walkers' names; ad faces, ad cards, viewability counting and the radio spot |

`src/index.html` is the page shell; `style.css`, `city.css`, `cafe.css` and `work.css` are its styles.

The five named characters (`tokoh.js`) are exclusive designs: they are passed to `makeAvatar` only
by the character builder and never enter the starter catalogue, the shops or the player's choices.

## Server (`server/`)

One Worker (`server/src/index.js`): a route table (`{method, path, auth, handler}`, auth being none,
`session`, `admin` or `dev`), an origin check on every write, and a minute cron. What no route
matches is served from `dist/`.

| Module | Holds |
|---|---|
| `http.js` | JSON answers, errors, the origin check |
| `links.js`, `sessions.js` | One-time login links; the session cookie, logout, device list, handoff link |
| `residents.js`, `queue.js` | Registration, `/api/me`, account deletion, resident search; tickets, arrivals, resident numbers |
| `city.js`, `homes.js`, `looks.js` | The public city state; one home per resident; saved looks and the roster |
| `instagram.js`, `bot-copy.js` | Webhook, polling fallback, replies, and the development stand-in for Meta's Graph API |
| `ads.js`, `admin.js`, `report.js` | Placements, event intake, creative files and the daily roll-up; the admin API behind Cloudflare Access; the report and its CSV |
| `cron.js` | Each minute, every step on its own: arrivals first, then the Instagram token refresh (the current token lives in D1, seeded from the secret), polling, roll-up and cleanup |

The schema is `server/migrations/`. D1 has no interactive transactions: writes that must agree go in
one `batch()`, conditional steps keyed on a per-request nonce, with UNIQUE and CHECK constraints
deciding races. Time comes in as `ctx.now`; only `index.js` reads the clock.

## Shared rules (`shared/`)

Pure modules used by both sides: `queue.js` (departures, seats), `names.js`, `age.js`,
`addresses.js` (every home address), `slots.js` (ad slots; ids are append-only) and
`viewability.js` (the verdict and the one-second tracker).

## Where data lives

Online, the server (D1) holds residents (display name, birth year, consent, the Instagram-scoped id
as login key; never a username), tickets, sessions, login links, homes, looks, news and everything
about ads. The page holds no identity of its own: it asks `/api/me`. These stay in the browser in
both modes, and the server never reads them: the wallet and job pay (local practice credits),
furniture and house design, the radio settings and chat between tabs.

| Key | Holds |
|---|---|
| `localStorage` `welum.avatar.v1.<id>` | Offline: the saved look of one resident |
| `localStorage` `welum.hunian.v1` | The home's design, furniture kit and move id (offline also the address itself) |
| `localStorage` `welum.pindah.v1` | Online: the same three for a home that was asked for and not yet confirmed; taken up when the server's address matches |
| `localStorage` `welum.room.v1.<address>` | Furniture layout of a home |
| `localStorage` `welum.occupied.v1` | Offline: optional list of addresses taken by others |
| `localStorage` `welum.economy.v1` | Balance, energy, items, activity log, per-job totals, the active work session |
| `localStorage` `welum.daily.<date>.<job>`, `welum.pay.v1.*` | Older daily records and pay slips, imported once into the economy record |
| `localStorage` `welum.fm.settings` | Radio settings |
| `localStorage` `welum.tiket.v1` | Online: a ticket was seen, so the arrival is greeted once |
| `localStorage` and `sessionStorage` `welum.warga.v1` | Online: whose data this is, as the resident's ticket (departure and seat), never the name |
| `sessionStorage` `welum.ganti.v1` | Online: this tab showed another resident before; the page says once who is signed in now |
| `sessionStorage` `welum.ajakan.v1` | Online: the home invitation was shown |
| `sessionStorage` `welum.page.v1` | Online: a random id per tab for ad events, unrelated to the resident |
| `sessionStorage` `welum.lastSpawn` | Last spawn district, so two sessions in a row start somewhere different |
| `BroadcastChannel` `welum.chat.v1.*` | Nearby chat and positions between tabs of the same browser |

Online, the wallet, pay and daily records, home, rooms, ticket, invitation, ad session, last spawn and
the scene in `history.state` belong to one resident (`keepFor` in `online.js`). They stay after a logout
and are cleared when a different resident signs in or the account is deleted. The radio settings stay.

The session cookie belongs to the whole browser, so every write for the resident first re-reads
`/api/me` (`confirmMe` in `online.js`); if it names somebody else, nothing is sent and the page reloads.

The order of the avatar variants in `wardrobe.js` is part of the saved format: reordering them
changes how saved looks render.

## What is still local and would need a server

| Today | Needed |
|---|---|
| Job results and pay are computed and stored in the browser, by the device clock | Results validated and paid by the server, on the server's WIB day |
| Shops are free and outfits last for the session | Purchases that deduct once and persist |
| Chat reaches other tabs of the same browser | Chat between players, with identity, distance checks, mute and report |
| Bus seats are local | Seats allocated by the server |

## Checks and previews

Run from the repo root, after `npm run build`.

- `node scripts/check/check.mjs`: spawn districts, the 29 destinations, traffic, camera gestures,
  arrivals, embedded audio, bus seats.
- `node scripts/check/check-economy.mjs`: one shift, single payout, energy, midnight WIB, expired session.
- `node scripts/check/welum-pilot.mjs`: the arrival queue model.
- `scripts/check/check-*.cjs` and `scripts/preview/*.cjs` drive the built game in the system Chrome
  through Playwright. Previews save their captures into `docs/screenshots/`. A few also need `ffmpeg`.
- `check-online.cjs` (the whole live product) and `check-ads.cjs` (ad counts) build `dist/` and start
  their own `wrangler dev` on an empty database; `PORT` picks the port.
- Server tests: `npx vitest run --config server/vitest.config.js server/test/<file>`. Shared rules:
  `node --test shared/<file>`.
