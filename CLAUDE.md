# CLAUDE.md — Republik Welum

Web city-simulation game: followers of the project's Instagram account become residents of
Welakarta. Three.js 0.180 + esbuild, Node 24, no framework. Online: a Cloudflare Worker + D1
(`server/`, rules shared in `shared/`); offline: one HTML file. Read `docs/architecture.md` before
touching `src/` or `server/`; `docs/KONTEKS-WELUM.md` (Bahasa Indonesia) is the other contributor's
running context file.

## Commands (always from the repo root)

```bash
npm install
npm run build                         # writes Republik-Welum.html (gitignored)
npm start                             # build + serve http://127.0.0.1:5186/
node scripts/check/check.mjs          # city, traffic, camera, arrivals, bus seats
node scripts/check/check-economy.mjs  # wallet and work-session rules
node scripts/check/welum-pilot.mjs    # arrival-queue model
node scripts/preview/<name>.cjs       # drives the built game in system Chrome, saves to docs/screenshots/
npm run db:local                      # migrate the local D1; first copy server/.dev.vars.example to .dev.vars
npm run dev                           # build dist/ + wrangler dev; use http://localhost:8787
npm run build:web                     # dist/ only
npx vitest run --config server/vitest.config.js server/test/<file>   # server tests, by file
node scripts/check/check-online.cjs   # whole live product (own server; PORT)
node scripts/check/check-ads.cjs      # ad counts, about 5 minutes (own server; PORT)
```

Every script resolves paths from the repo root. Running one from inside `scripts/` breaks it.

## Rules that bite

- **`main` is production. Never commit to it directly**: work on a branch; nothing is pushed
  without the owner's word.
- **Build, then run `check.mjs`, `check-economy.mjs` and `welum-pilot.mjs` after any change to `src/`.** A change to what the
  player sees also needs a fresh capture from the running game (`scripts/preview/`), looked at.
- **Models are Three.js geometry in code.** Do not replace existing models with imported files;
  imported glTF is for new brand assets only. Avatars follow `docs/avatar-style.md` (the owner
  allowed their redesign); the city's low-poly look is otherwise kept.
- **The five named characters in `tokoh.js` are exclusive.** Their designs never enter the starter
  catalogue, shops, saved player looks or the list of controllable avatars.
- **The order of variants in `wardrobe.js` is a saved-data format.** Append; never reorder or
  remove, or saved looks change. Storage keys are versioned (`welum.*.v1`): change the shape, bump the key.
- **Never put a real login link, token or Instagram credential in the repo**, in a test or in a doc.
- **Local browser state is never trusted by the server**: balances, job results, housing and
  seats computed in the browser are not imported into real accounts.
- **Player-facing text is Bahasa Indonesia**; docs written for builders are English. The three
  Indonesian docs in `docs/` belong to the other contributor: fix paths, do not reword.
- **`docs/screenshots/` is generated output.** Delete nothing there; re-run the preview script instead.
- **A source read from the internet gets a row in `docs/research/`** (contract in its README).
- **In `server/src` only `index.js` calls `Date.now()`**; everywhere else, and in `shared/`, time
  comes in as `ctx.now` or `now`.
- **D1 has no interactive transactions**: writes that must agree go in one `batch()`.
- **No Instagram username is stored** (nor photo or follow status).
- **The offline single-file build makes zero requests.**
- **Slot ids in `shared/slots.js` are append-only**: placements and ad events refer to them.
