# Go-live checklist

For the owners. Commands run from the repo root. Replace every `<...>` with your own value. Lines
marked **(not confirmed)** rest on no source in this repo: check them on the day.

## 0. What is built, and what only you can do

Built: the game served by one Cloudflare Worker with a D1 database, the Instagram DM bot, login
links, registration, arrivals, homes, looks, ads with reports, the admin area and the legal pages.

Only you:

- [ ] Decide the follow requirement and the minimum age (section 3)
- [ ] Meta app, Instagram professional account, Facebook Page (section 1)
- [ ] Cloudflare account, domain, Access, deploy (section 2)
- [ ] Legal items (section 4)
- [ ] A rate card and a one-page media kit; on sponsor posts, Instagram's paid-partnership tool

Order: **start Meta's business verification now** (first box of section 1). Then section 3, then 2 (Meta
needs a live HTTPS address), then the rest of 1, then 4 before you announce.

## 1. Meta app and the Instagram account

### Business verification (first: the app cannot go Live without it)

- [ ] Verify your business with Meta. Meta's app setup page says the app must be connected to a
      verified business before you can publish it, and webhooks reach only a Live app. It needs a
      registered business (for example an NIB); Meta puts it at a few days.

### Create and connect

- [ ] Make the project's Instagram account a **professional** account and **public**.
- [ ] Keep a Facebook Page for the project with working support contact details (Meta's developer
      policy asks for one).
- [ ] Connect the Instagram account to that Page. **(not confirmed)** that the Instagram-login setup
      needs it.
- [ ] Create a Meta app of type **Business** and add the Instagram product with **API setup with
      Instagram login**. Steps:
      <https://developers.facebook.com/documentation/instagram-platform/create-an-instagram-app>
- [ ] In that setup, add the account and generate its access token. This is `IG_ACCESS_TOKEN`.
- [ ] Copy the app secret. This is `IG_APP_SECRET`. **(not confirmed)** which of the dashboard's
      secrets signs the webhook for this setup: if the Worker answers `401` to real messages, try the
      other one.
- [ ] Read the account's ID. `user_id` is the value for `IG_ACCOUNT_ID`:

```bash
curl "https://graph.instagram.com/v27.0/me?fields=user_id,username&access_token=<IG_ACCESS_TOKEN>"
```

`IG_ACCOUNT_ID` must equal the id Meta puts in `to.data[].id` of a message. **(not confirmed)** that
the two are the same string: check it on the first real DM if you use polling.

### The access token lasts 60 days

**The Worker renews it by itself.** You set the secret `IG_ACCESS_TOKEN` once (section 2). A day after
first seeing it, the Worker asks Meta for a fresh token and keeps that one in the database; after that
it renews whenever 30 days or fewer remain. A failed renewal logs `instagram token refresh failed` and is
tried again the next day.

You act only when the token can no longer be renewed: the Worker was down, or renewals failed, for more
than 60 days, or the secret you set had already expired. The bot then stops replying and that log line
comes back every day. Generate a new token in the App Dashboard and run:

```bash
npx wrangler secret put IG_ACCESS_TOKEN --config server/wrangler.jsonc
```

A secret that differs from the last one replaces the stored token at once.

The current token is therefore in the database (table `ig_token`): treat a database export as a secret.

### Webhook

- [ ] Choose a long random string for `IG_VERIFY_TOKEN` and set it as a secret (section 2).
- [ ] In the app's webhook settings set the callback URL to `<PUBLIC_ORIGIN>/webhooks/instagram` and
      the verify token to the same string. A wrong token answers `403`.
- [ ] Select the `messages` field.
- [ ] Subscribe the account itself:

```bash
curl -X POST "https://graph.instagram.com/v27.0/<IG_ACCOUNT_ID>/subscribed_apps?subscribed_fields=messages&access_token=<IG_ACCESS_TOKEN>"
```

- [ ] Set the app **Live** (published). It needs a privacy policy address: `<PUBLIC_ORIGIN>/privasi`.
      The terms are at `<PUBLIC_ORIGIN>/syarat`.

A webhook with a bad signature answers `401`.

### The test with an account that has no role on the app

Meta's own pages disagree on whether the public reaches the bot before Advanced Access, so test it
first.

- [ ] Watch the logs: `npx wrangler tail --config server/wrangler.jsonc`
- [ ] From an Instagram account with **no role** on the app, send `MASUK`. A reply with a button
      should arrive; the button opens the registration page.
- [ ] Read the logs. If the follow check fails, **everyone is let in** and the log says
      `instagram follow status unknown, sender allowed`. A failed reply logs `instagram send failed`.
- [ ] If no webhook arrives: developers report that subscribing the linked Facebook Page too made
      messages arrive (a forum report, not Meta's documentation). **(not confirmed)** how: the call is
      under "Facebook credentials" in
      <https://developers.facebook.com/documentation/instagram-platform/webhooks/setup>
- [ ] If it still does not arrive, turn on polling: set `IG_POLL` to `"1"` in
      `server/wrangler.jsonc` and deploy again.

About polling:

- Webhook and polling are **exclusive**. With `IG_POLL=1` the webhook accepts messages and answers
  nothing, because nothing confirms that a webhook `mid` equals the polled message id.
- It runs once a minute and needs `IG_ACCOUNT_ID`.
- A reply that Meta refuses is tried again only under polling. With the webhook the person gets
  nothing for that message; the login link and the hour's help reply are given back, so their next
  message is answered.
- It reads only the **first page** of conversations, so a burst of senders can be missed.
- A log line `instagram poll: message not addressed to IG_ACCOUNT_ID` means the ID is wrong.

### Advanced Access

Apply while you test; it takes weeks.

- [ ] App Review for Advanced Access. Meta's guide for a bot that serves only your own account asks
      for commands it can test and a screen recording:
      <https://developers.facebook.com/documentation/business-messaging/instagram-messaging/app-review/apps-for-your-own-business>

## 2. Cloudflare

### Database

- [ ] `npm install`, then `npx wrangler login`
- [ ] `npx wrangler d1 create welum`
- [ ] Put the returned id in `server/wrangler.jsonc`, in place of
      `00000000-0000-0000-0000-000000000000` (`database_id`).
- [ ] `npx wrangler d1 migrations apply DB --remote --config server/wrangler.jsonc`

Without `--remote` the command changes only the local database. Run it again before any deploy that
brings a new file in `server/migrations/`.

### Domain

- [ ] Add your domain to Cloudflare and attach it to the Worker as a custom domain:
      <https://developers.cloudflare.com/workers/configuration/routing/custom-domains/>
- [ ] That address, as `https://<domain>` with no trailing slash, is `PUBLIC_ORIGIN`. It must match
      exactly, or every registration and save is refused (`bad_origin`), and login links point to the
      wrong place.

### Variables (in `server/wrangler.jsonc`, under `vars`; not secret)

| Name | Value | What it is for |
|---|---|---|
| `ENVIRONMENT` | `production` | Never `development` online: that opens the test routes and makes every visitor an admin |
| `PUBLIC_ORIGIN` | `https://<domain>` | Login links and the origin check |
| `FOLLOW_REQUIRED` | `1` or `0` | Section 3 |
| `MIN_AGE` | `18` | Section 3 |
| `IG_HANDLE` | `<handle without @>` | Shown to visitors and used for the "open DM" button |
| `IG_ACCOUNT_ID` | `<user_id>` | The project account's ID (section 1) |
| `IG_GRAPH_BASE` | `https://graph.instagram.com` | Leave as is |
| `IG_POLL` | `0` or `1` | Polling instead of webhook replies |
| `AD_CONTACT` | `<email or https address>` | The button on an empty ad board; empty hides it |
| `ACCESS_TEAM_DOMAIN` | `<team>.cloudflareaccess.com` | Host name only, without `https://` |
| `ACCESS_AUD` | `<AUD tag>` | The Access application's audience tag |

A deploy takes these values from the file, so edit the file, not the dashboard. **(not confirmed)**
that a value typed in the dashboard is overwritten.

### Secrets (never in a file)

| Name | What it is for |
|---|---|
| `IG_APP_SECRET` | Checks that a webhook really comes from Meta |
| `IG_VERIFY_TOKEN` | The webhook setup handshake |
| `IG_ACCESS_TOKEN` | Sends replies and reads the follow status. The first token only: the Worker renews it (section 1) |

### First deploy

- [ ] `npm run build:web` (the Worker serves `dist/`; run it before **every** deploy)
- [ ] `npx wrangler deploy --config server/wrangler.jsonc`
- [ ] Set the three secrets; each command asks for the value and publishes it at once:

```bash
npx wrangler secret put IG_APP_SECRET --config server/wrangler.jsonc
npx wrangler secret put IG_VERIFY_TOKEN --config server/wrangler.jsonc
npx wrangler secret put IG_ACCESS_TOKEN --config server/wrangler.jsonc
```

- [ ] Open `<PUBLIC_ORIGIN>` and `<PUBLIC_ORIGIN>/api/health`.

The Worker also runs once a minute (arrivals, polling, cleanup); the deploy sets that up.

### Admin area: Cloudflare Access

- [ ] Add **one** self-hosted Access application with **both** public paths, `<domain>/admin*` and
      `<domain>/api/admin/*`. The admin page calls `/api/admin/...`, so protecting only `/admin*`
      leaves the page unable to load anything. Two separate applications give two AUD tags, and the
      Worker accepts one.
      <https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/self-hosted-public-app/>
- [ ] Add an Allow policy naming the admins' emails.
- [ ] Put the application's AUD tag in `ACCESS_AUD` and your team domain in `ACCESS_TEAM_DOMAIN`,
      then `npm run build:web` and deploy again.
- [ ] Open `<PUBLIC_ORIGIN>/admin`: it must ask you to sign in, and the lists must load afterwards.
      **(not confirmed)** that `admin*` covers the bare `/admin` and that one sign-in covers both
      paths.

Without these two values the Worker refuses every admin request.

## 3. Your two decisions

### Must a person follow the account first? (`FOLLOW_REQUIRED`)

Shipped **on** (`1`), as first asked. The design **recommends turning it off (`0`) before launch**:
Meta's spam rules name "follow-gating", and this account is the only door into the city. With `0`
everyone who sends `MASUK` gets a link and the reply invites them to follow. Change it in
`server/wrangler.jsonc` and deploy.

### Minimum age (`MIN_AGE`)

Shipped at **18**, judged by the birth date the person types. Lower it only with a lawyer's advice
(16 and 17 need parental consent, which is not built). Changing it takes **two** edits: `MIN_AGE` in
`server/wrangler.jsonc`, and the sentences that say 18 in `server/pages/syarat.html` and
`server/pages/privasi.html`.

## 4. Legal

- [ ] Fill `[alamat email pengelola]` in `server/pages/privasi.html` and `server/pages/syarat.html`.
- [ ] Fill `[Nama badan usaha]` in `server/pages/syarat.html`.
- [ ] A lawyer reviews both pages and the consent line: they are drafts (UU PDP). The terms also
      state account closure, credits that cannot be bought or cashed out, and one account per person;
      the privacy page states that a sign-in lasts 30 days, or 14 days without use, and that a
      disguised form of the network address is kept for at most two hours (a plain SHA-256, used to
      limit abuse; an IPv4 address can be recovered from it by trying them all, so it is still
      personal data). Confirm each.
- [ ] If the text changes, update `CONSENT_VERSION` in `server/src/residents.js`.
- [ ] Register as a private electronic system operator (Permenkominfo 5/2020) and get the game's age
      rating (Permenkominfo 2/2024).
- [ ] On a real phone, open the login link **inside Instagram** and tap the privacy link on the form.
      If it opens in the same view, the form and the link are lost and the person must send `MASUK`
      again.

Good to know: `<PUBLIC_ORIGIN>/masuk` without a token shows the dead-link screen.

## 5. Selling an ad

In `<PUBLIC_ORIGIN>/admin`:

1. Add the advertiser.
2. Add a campaign with its dates, then set its status to active ("Aktif"): a new one is a draft.
3. Upload the material: JPEG, PNG or WebP up to 400 KB for a board; MP3 up to 900 KB for the radio.
   The game prints "Iklan" itself. A click address must be `https`.
4. Review and approve it.
5. Place it in a slot with a start and end inside the campaign's dates.
6. Copy the report link and send it: `<PUBLIC_ORIGIN>/laporan/<token>`. Anyone with the link can read
   it. The same address plus `.csv` downloads the figures.

Deleting a placement that already has figures ends it at once: the slot is free again and the figures stay
in the report. One that is already over and has figures cannot be deleted. Pausing the campaign stops all
its placements but keeps their slots taken.

Slots (`shared/slots.js`):

| Slot id | Where | Note for the seller |
|---|---|---|
| `billboard-1` | Kuliner Kulon | |
| `billboard-2` | Balai Kota | |
| `billboard-3` | Kuliner Wetan | Whole from the opening camera angle; with a lower camera buildings can hide almost all of it |
| `billboard-4` | Cinema (Bioskop Welum) | From the opening angle about a sixth is hidden by the next building |
| `radio-break` | Radio, a break every three songs | |
| `venue-es-teh` | Es Teh kiosk, Plaza Rasa | Small sign: counts as viewable only with the camera fairly close |
| `venue-warteg` | Warteg Karunia Baru, near the bridge | A board on the canopy's front edge, whole from the opening camera and in walk mode. Counts as viewable only with the camera fairly close, and the flats across the street can hide it from a low angle |
| `venue-kopi-lor` | Kopi Lor, Tugu junction | Small sign: counts as viewable only with the camera fairly close |

The figures follow the IAB/MRC in-game measurement guideline but are **not audited or accredited**.
Never describe them as accredited. The server limits what one internet address can add in an hour, which
bounds a simple loop but does not end forging: the counts are not audited for invalid traffic.

That limit is 60 new page sessions an hour per address (`NEW_SESSIONS_PER_HOUR` in `server/src/ads.js`).
Many phones on one mobile carrier can share an address, so past 60 new visitors an hour from one of
them the rest are not counted until the next hour: the report then **under-counts**, never over-counts.
Raise the number if a carrier's visitors matter more than the bound on forging; it is the owner's call.

## 6. Rehearse on your own machine

```bash
npm install
cp server/.dev.vars.example server/.dev.vars   # fake values, ignored by git
npm run db:local
npm run dev                                    # open http://localhost:8787, not 127.0.0.1
```

`/admin` needs no sign-in locally. To pretend a DM and read the reply:

```bash
curl -X POST http://localhost:8787/api/dev/dm -H "Content-Type: application/json" -d '{"igsid":"test-1","text":"MASUK"}'
curl "http://localhost:8787/api/dev/outbox?igsid=test-1"
curl -X POST http://localhost:8787/api/dev/arrive
```

The automated checks start their own server with an empty database, so stop `npm run dev` first or
give them another `PORT`:

```bash
node scripts/check/check-online.cjs   # visitor to deletion, one person
node scripts/check/check-ads.cjs      # the ad counts, about 5 minutes
npm run test:server                   # the server tests
```
