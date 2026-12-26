# Republik Welum live city: design

Written 2026-12-26. Covers the resident path (how a person becomes a resident) and brand placements
(how the city earns), and sets the order of everything after them. Sources are in `docs/research/`;
a bracketed name such as [instagram-platform] points at the file of that name there.

## 1. Intent

Republik Welum is a playable city that lives in one browser. The owners want what Thaloria City has:
people come from the project's Instagram account, become residents, and that resident base is what
brands pay to reach. Brand advertising is the income; the game is free and its credits are never
cashable.

Two things have to exist before a brand can be sold anything: real residents who can be counted, and
places in the city where a brand appears and is measured. This design builds both.

## 2. Goals, non-goals, anti-goals

**Goals**
- A person who sends the word MASUK to the Instagram account gets a personal link, registers, waits
  for the next train or plane, and arrives as a resident with a resident card (KTW), a home and an avatar.
- The resident comes back on the same device without doing anything, and on a new device by sending MASUK again.
- The city shown to everyone is the real one: real resident count, real arrivals, real residents'
  avatars walking it.
- A brand can be placed on a billboard, a venue sign or a radio spot, always labelled as an ad, and
  gets a report in the terms advertisers already use.
- The single-file offline build keeps working exactly as today, so the existing checks and preview scripts stay valid.

**Non-goals (later stages, section 11)**
- Players seeing each other move and chat in real time.
- Credits, job pay, shops and inventory held by the server.
- Branded items, sponsored missions and events, brand 3D props, vehicle liveries.
- Money from players (support payments).
- A self-service portal for advertisers.

**Anti-goals: the project fails if any of these happens, even when everything works**
- The Instagram account is restricted or lost. It is the only door to the city.
- A sponsor is handed a list of residents, or any resident's Instagram identity.
- An ad is passed off as city content, or a report is edited to look better.
- A child registers and is shown advertising.
- A balance, home or seat computed in a browser is trusted by the server.

## 3. Constraints

| Constraint | Effect on the design | Source |
|---|---|---|
| Meta has no event for "someone followed you" and no endpoint that lists followers | Nothing can start from a follow alone. The DM is the first thing the server can see | [instagram-platform] |
| After a person DMs the account, the server may ask whether that person follows it | The follow check is possible, only at DM time | [instagram-platform] |
| Meta's spam rules forbid "requiring users to engage (in the form of likes, shares, follows ...) to gain access to specific, exclusive content" | A hard follow-gate risks the account. See decision D1 | [instagram-platform] |
| Meta limits use of data about people reached by messaging, other than message content, to supporting the messaging | The Instagram-scoped ID is the login key only. No username, photo or follow status is stored. The resident types their own display name | [instagram-platform] |
| Meta: no third-party ads inside bot messages; a public privacy policy with a deletion route | Sponsors never appear in DMs. The site carries a privacy page and account deletion | [instagram-platform] |
| Meta's docs disagree on whether an app at Standard Access receives DMs from the public | Day-one test with an account that has no role on the app; fallback is polling the Conversations API; Advanced Access is applied for in parallel | [instagram-platform] |
| OWASP ASVS 5.0: a link sent out of band lives at most 10 minutes and is single use; a 6-digit PIN fails level 1 | Login is by DM link only | [login-security] |
| UU 27/2022: recorded, informed consent before processing; deletion within 3x24 hours | Consent screen before the account exists; self-service deletion | [indonesian-rules] |
| Permenkomdigi 9/2026: a service where users interact is high risk by default, must disable accounts under 16, and needs parental consent for 16 and 17 | Minimum age is a setting, 18 at launch. See decision D4 | [indonesian-rules] |
| Etika Pariwara Indonesia: an ad must be distinguishable from fiction and parody | Every placement carries the word "Iklan" | [in-game-advertising] |
| Two people, low budget, players on phones in Indonesia | Nothing to patch or back up by hand; game files must be cached and cheap to serve | [hosting-stack] |

## 4. Approaches

Three ways to get from the prototype to a live city were weighed.

| Approach | What it is | Trade-off |
|---|---|---|
| **A. Server-owned slices, polling (picked)** | A small API owns identity, the arrival queue, homes, looks and ads. The game keeps running its own simulation and asks the server every so often. Realtime comes later as its own stage | Each stage is small and shippable. Residents do not see each other move until the last stage. Thaloria's own public scripts poll every 8 to 60 seconds and open no socket [thaloria] |
| B. Shared world first | One long-running game server with sockets from day one; everything else hangs off it | The most impressive result, and the largest thing to build and run before a single resident exists or a single ad can be shown |
| C. No server | Keep the game static; collect residents by hand from DMs into a published list the game reads | Cheapest. No login, so no ownership of an avatar or home, and no ad measurement a brand would accept |

A is picked because the income depends on resident count and measured placements, and both arrive
in A's first stages. B delays them behind the hardest work. C cannot produce either.

## 5. Decisions and their critique

Each row was challenged before it was adopted. "Owner" marks a decision that is his to overturn.

| # | Decision | Strongest objection | What would flip it | Verdict |
|---|---|---|---|---|
| D1 | The follow requirement is a server setting, `FOLLOW_REQUIRED`. It ships **on**, because the owner asked for "requires to follow ... to start". With it off, anyone who sends MASUK gets a link and the reply invites them to follow | Meta's spam rules name follow-gating; the account is the only door. Checked at source 2026-12-26. Thaloria advertises the same gate publicly and still runs, so enforcement looks loose, but that is not permission | The owner accepting or declining the risk. **Recommendation: turn it off before launch**; the DM already is the door and the account still grows, since the city's news and events live there | Kept as a switch. Owner |
| D2 | Login by DM link only. No PIN, no password | A player on a normal browser must go back to Instagram after 30 days | Many players failing to return, measured after launch; then a password of 8+ characters, never a 6-digit PIN | Kept |
| D3 | Link life 10 minutes, single use, opened by pressing a button | Thaloria gives 24 hours; a link read an hour later is dead | Nothing in the standard allows longer. A dead link shows how to get a fresh one | Kept |
| D4 | Minimum age is a setting, `MIN_AGE`, 18 at launch, by declared date of birth | A parody city on Instagram draws teenagers; 18+ shrinks the audience, and a declared date is weak proof | A lawyer or Komdigi rating the service low risk; then 16 and 17 with parental consent | Kept. Owner, with legal advice |
| D5 | Cloudflare Workers for the files and the API, D1 for data. Durable Objects only when realtime is built | The two closest products appear to run their own server; data sits in Singapore, not Indonesia; once realtime runs all day a Jakarta VPS is cheaper | A rule that data stays in Indonesia, someone willing to run a server, or many areas busy all day. Runner-up: Node 24 with SQLite on a Jakarta VPS | Kept. Chosen on its own numbers: no server to patch while holding personal data, restore to any minute of 30 days, file traffic free [hosting-stack] |
| D6 | The resident types a display name. The Instagram handle is never stored or shown | "Find my Instagram name in the city" is a strong hook, and Thaloria has it | Meta allowing wider use of messaging profile data. A resident is free to type their handle | Kept |
| D7 | Population is the number of residents who have arrived. Followers are never counted as residents | The follower count is the bigger number for a sales deck | Nothing: a brand that finds the two mixed stops trusting the report | Kept |
| D8 | No framework and no router library on the server; plain modules and SQL | A router library saves some lines | The route table passing about forty entries | Kept |
| D9 | City models stay Three.js code. Blender-made glTF is the route for brand 3D props only, in a later stage | Blender is available and faster for organic shapes | The other contributor agreeing to change the art workflow | Kept |
| D10 | The admin area sits behind Cloudflare Access, and the Worker also verifies the Access token | A shared secret is simpler | Nothing: two named admins need individual sign-in, and no login code is written for it | Kept |
| D11 | Ads are sold directly and set up by an admin. No ad network, no advertiser accounts | A network fills unsold space | Unsold space becoming the real problem | Kept |
| D12 | The wallet and job pay stay in the browser in this plan and are labelled as local practice credits | Residents will lose them when the server economy arrives | Nothing: the economy audit already rules that local balances are never imported | Kept |

## 6. The resident path

### 6.1 States

```
  visitor ──DM "MASUK"──▶ invited ──opens link, registers──▶ queued ──departure──▶ travelling
                                                                                      │
                                              resident ◀───────────arrival───────────┘
                                         (online ⇄ on autopilot)
```

| State | What the person sees | What the server holds |
|---|---|---|
| Visitor | The live city, watch only: Kota and Tur modes, radio, news, resident search, the real population. A panel explains how to move in | Nothing |
| Invited | A reply in Instagram with a button | A login link (hash only), tied to the Instagram-scoped ID |
| Queued / travelling | The city, plus a ticket: vehicle, seat, departure and arrival time, a countdown | Resident row, ticket |
| Resident | Jalan mode with their own avatar, their KTW, the home picker, the avatar editor | KTW number, home, look |
| On autopilot | (They are away.) Others see their avatar walking the city with their name | Same |

Claiming early never jumps the queue: registration creates the ticket, and the avatar exists from arrival.

### 6.2 The DM bot

The server exposes one webhook for Instagram messaging.

- Verification handshake on GET; every POST is checked against the app secret's SHA-256 signature
  before anything else and rejected if it fails.
- Each message is handled once: Meta retries for 36 hours, so the message ID is recorded and a repeat is acknowledged and ignored.
- A message whose text is MASUK (any case, surrounding spaces ignored) starts entry:
  1. If `FOLLOW_REQUIRED` is on, ask Meta whether the sender follows the account. If not, reply with
     the invitation to follow and send MASUK again, and stop. The answer is used for this reply only and is not stored.
  2. Refuse politely if this sender already had 5 links in the last hour.
  3. Create a login link, cancelling any earlier unused one, and reply with a button that opens it.
- Any other message gets a short automated reply saying what the account's bot does and how to move
  in. Meta requires a bot to answer any input and recommends saying it is automated.
- Replies go out inside Meta's 24-hour window, which the sender's own message opens. The bot never
  messages first, and never carries a sponsor.

Where the webhook does not deliver public DMs at Standard Access, the same handler is fed by polling
the Conversations API on the scheduled trigger. The handler does not know which fed it.

### 6.3 Link, registration and session

| Item | Value | From |
|---|---|---|
| Link token | 256 random bits from the platform CSPRNG; only its SHA-256 is stored | ASVS 5.0 V6, V11 |
| Link life | 10 minutes, single use; a new link cancels the old; 5 per sender per hour | ASVS 5.0 V6.5; the cap is this design's |
| Opening the link | GET shows one button. Only the POST spends the token, so a link-preview crawler cannot burn it | ASVS 5.0 V7.6.2; Meta's crawler |
| Link page | `Referrer-Policy: no-referrer`, fixed hostname, HTTPS | OWASP |
| Session token | 256 random bits, issued fresh at login, stored hashed | ASVS 5.0 V7 |
| Session cookie | `__Host-welum`, Secure, HttpOnly, SameSite=Lax, Path=/ | ASVS 5.0 V3 |
| Session life | 30 days absolute, 14 days idle | NIST SP 800-63B AAL1; idle is this design's |
| Session control | Log out; a list of the resident's sessions, each of which can be ended | ASVS 5.0 V7 |
| Other browser | A resident inside Instagram's browser can make one more single-use, 10-minute link to open in Chrome or Safari | Instagram's browser keeps its own cookies |

First use of a link by an unknown sender shows the registration form: display name (2 to 24
characters, Latin letters, digits, space, dot, underscore; unique ignoring case; a small blocklist), date
of birth (refused under `MIN_AGE`; only the fact of passing and the birth year are stored), and an
unticked consent box with the consent line and links to the privacy page and the retention table.
Submitting it creates the resident and the ticket in one database batch. A known sender skips the form.

Account deletion is one confirmed action in the account panel. It removes the resident row, looks,
sessions and links, frees the home, and keeps only anonymous ad totals. It completes in the same request.

### 6.4 Queue and arrival

The server runs the schedule that the standalone pilot (`scripts/check/welum-pilot.mjs`) models, on
the real WIB clock.

- A departure leaves every `interval` minutes (15) and takes `duration` minutes (5). Train and plane alternate.
- A departure carries `seats` passengers (25). A new registrant gets the next departure with a free
  seat. When a wave is large, seats per departure grow in steps of 25 so that everyone waiting arrives
  within 120 minutes, as the pilot's `rencanakanGelombang` does.
- On arrival the resident gets the next KTW number (`WLM-000123`, never reused), enters the
  population count, and the arrival becomes a news item: vehicle, how many arrived, the new total.
- Registering twice never makes a second resident or a second ticket: the Instagram-scoped ID is unique.

These rules are the pilot's, moved into a pure module that both the pilot script and the server import.

### 6.5 Home, look and the city roster

- **Home.** The existing picker stays. Choosing an address asks the server, which enforces one home
  per resident and one resident per address in the database itself. Two residents choosing the last
  unit: one succeeds, the other is told it has just been taken and keeps what they had. Moving frees the old address in the same batch.
- **Look.** The avatar editor saves the look to the server (the same JSON `wardrobe.js` already
  normalises). The five exclusive character designs cannot be saved as a resident's look.
- **Roster.** In the live city the sample avatars are replaced, as far as there are residents, by
  real residents on autopilot: the game asks for a roster (name, look, home district) and gives each
  walking avatar a real resident's look and name label. Below the roster size the remaining avatars
  stay as today's samples. The roster is refreshed every few minutes.
- **Resident book.** Search by display name returns the public card: name, KTW number, arrival
  date, district of the home. Nothing else is public.
- **Furniture layout, stamps, wallet and job records** stay in the browser in this plan.

## 7. Server

### 7.1 Shape

```
  Instagram ──webhook──▶ ┌──────────────────────────────────────────┐
                         │ Cloudflare Worker                        │
  Browser ───────────▶   │  static files (dist/)   /api/*  /masuk   │ ──▶ D1 (SQLite)
   game, entry page      │  /webhooks/instagram    /admin  /laporan │
                         │  scheduled trigger: departures, arrivals,│ ──▶ Meta Graph API
  Admin (Access) ─────▶  │  ad totals, cleanup                      │
                         └──────────────────────────────────────────┘
```

One Worker serves the built game as static files and answers the API. Code lives in `server/`:
a route table, one module per area, SQL migrations, no framework. Game rules that the browser also
needs (the queue, name rules, ad viewability maths) live in `shared/` as pure modules imported by
both sides.

### 7.2 Data

| Table | Holds | Invariants the database enforces |
|---|---|---|
| `residents` | id, Instagram-scoped ID, display name, birth year, consent time and text version, state, KTW number, arrival time | Instagram-scoped ID unique; display name unique ignoring case; KTW unique |
| `tickets` | resident, departure time, arrival time, vehicle, seat | One ticket per resident; (departure, seat) unique |
| `login_links` | token hash, Instagram-scoped ID, expiry, used time | Token hash unique |
| `sessions` | token hash, resident, created, last seen, user agent summary | Token hash unique |
| `homes` | address, resident | Address unique; resident unique |
| `looks` | resident, look JSON | One per resident |
| `dm_seen` | Meta message ID | Unique, so a retried webhook is ignored |
| `news` | time, kind, text, district | |
| `advertisers`, `campaigns`, `creatives`, `placements` | Section 8 | A placement references an approved creative; one active placement per slot at a time |
| `ad_events` | time, placement, session, kind | Raw, kept 90 days |
| `ad_daily` | WIB day, placement, the counts | One row per day and placement |

Every multi-row change that must not half-happen (register with ticket, take a home, move home,
spend a link and create a session) is one `batch()`, which D1 commits or rolls back whole. D1 has no
interactive transactions, so uniqueness and checks in the schema are what stop a double allocation.

### 7.3 API

| Route | Who | Does |
|---|---|---|
| `GET /api/city` | anyone | Server time, population, next departure and arrival, latest news, the roster page, active ad placements |
| `GET /api/residents?q=` | anyone | Resident search: public cards |
| `GET /api/me` | session | Own state, ticket, KTW, home, look |
| `POST /api/me/look`, `POST /api/me/home`, `DELETE /api/me/home` | session | Save look; take, move or leave a home |
| `GET /api/me/sessions`, `DELETE /api/me/sessions/:id`, `POST /api/logout` | session | Session control |
| `POST /api/me/handoff` | session | One more single-use link for another browser |
| `DELETE /api/me` | session | Delete the account |
| `GET /masuk`, `POST /masuk`, `POST /masuk/daftar` | link holder | Entry page, spend the link, register |
| `GET`, `POST /webhooks/instagram` | Meta | The bot |
| `POST /api/ads/events` | anyone | A batch of ad measurements |
| `/admin/*`, `/api/admin/*` | admin | Campaigns, creatives, placements, the send-a-test-DM simulator in development |
| `GET /laporan/:token`, `.csv` | holder of the report link | A campaign's report |

State-changing routes accept same-origin requests only (the session cookie is SameSite=Lax and the
handler checks the `Origin` header). Search and events are rate limited by counters in the database,
because Cloudflare's rate-limit binding is approximate and per location.

### 7.4 The clock

The server's WIB time is the city's time. The scheduled trigger runs each minute: it marks
departures and arrivals, writes arrival news, rolls raw ad events older than 90 days into totals,
and deletes expired links and sessions.

## 8. Brand placements

### 8.1 What can be bought in this plan

| Placement | Where | Creative |
|---|---|---|
| Billboard | The four existing "RUANG IKLAN" boards (`civic.js`) | One image, 2:1; shown as the board's texture |
| Venue sign | A kiosk, café or restaurant front | Name, sign image and two colours on the existing sign; the venue's info card |
| Radio spot | Welum FM, in the break after every third song | One audio file up to 30 seconds, with the word "iklan" said at its start |

Tapping a billboard or a sponsored venue opens a card: the label "Iklan", the brand, a line of text
and one button to the brand's link, opened in a new tab. Billboards with no campaign keep today's
"PASANG IKLAN DI SINI" face, which now opens a card with how to advertise.

### 8.2 Rules for every placement

- The word **Iklan** is on the placement or its card, always. Sponsored events later read "Iklan, bersama <brand>".
- An admin approves each creative before it can be placed. Rejected categories are listed in the
  admin guide (tobacco, alcohol, gambling, lending and anything aimed at children, as a starting list for legal review).
- An ad never blocks play and its card always has a close button.
- Sponsors receive totals only. No resident, session or device is ever identifiable in a report.

### 8.3 Measurement

Counting follows the IAB and MRC in-game guideline of August 2022 [in-game-advertising].

- The game samples each visible placement every 200 ms. A billboard or sign counts as **viewable**
  once at least 50% of its pixels have been on screen, unobstructed, covering at least 1.5% of the
  screen, seen at no more than 55 degrees from straight on, for one continuous second.
- An **impression** is counted, on the device, the first time any part of the placement is on screen
  and turned towards the camera. A sign the player never comes near counts nothing.
- An impression that never became viewable is **non-viewable**. An impression the game could not
  measure is **undetermined**.
- One impression and one viewable impression are counted per placement per session. Both are sent on
  the regular schedule, not at page close, so a phone that drops the closing event does not skew the rate. Counting stops while the page is
  hidden or after five minutes with no touch or key.
- A radio spot counts as **played** when it starts audibly (not muted, volume above zero) and
  **completed** when it reaches its end; a muted play is recorded as muted.
- A tap on the card's button is a **click**.

The viewability maths is a pure function in `shared/` (screen-space corners in, verdict out), so
the rule is tested without a browser.

### 8.4 The report

One page per campaign at an unguessable address, with a CSV download. Per placement and WIB day:
impressions, split into viewable, non-viewable and undetermined, measured rate, viewable rate, unique sessions,
clicks, and for radio played, completed and muted. The page states the definitions above, the time
zone, the idle rule and the date range. It never uses the words "MRC accredited". Figures come
straight from the database; there is no way to edit them.

### 8.5 Admin

Behind Cloudflare Access. An admin creates an advertiser and a campaign (dates, status), uploads
creatives, approves them, assigns each to a slot for the campaign's dates, and copies the report
link. The list of slots is a registry in code, since a slot is a place in the 3D city.

## 9. The game client

- **Two builds from one source.** `npm run build` keeps producing the single offline file for the
  checks and previews. `npm run build:web` writes `dist/`: the page, the script and stylesheet with
  hashed names, and audio and fonts as separate cached files.
- **One switch.** The page served by the Worker carries the API address; the offline file does not.
  With no API the game behaves exactly as today. With one, a small client module supplies identity,
  population, arrivals, news, the roster, homes, looks and ads from the server.
- **New screens**, all following the approved prototype: the "how to move in" panel for visitors,
  the entry page (confirm, register, consent), the ticket and countdown, the KTW card, the account
  panel (sessions, another browser, delete), the ad card, the admin pages and the report page.
- **Unchanged:** the 3D city, jobs, cafés, bus, radio programme, interiors, the editor's controls.

## 10. What only the owners can do

None of this is code, and launch waits on all of it.

| Item | Why |
|---|---|
| Decide D1 (follow requirement) and D4 (minimum age) | Product and legal risk |
| Create the Meta app, connect the Instagram professional account and its Facebook Page, set the app Live | The bot's credentials |
| Run the day-one test: a DM from an account with no role on the app | Settles the Standard Access question |
| Start App Review and business verification for Advanced Access | Weeks of lead time; needs a business (NIB) |
| Cloudflare account, domain, Access for the admin area, deploy | Hosting |
| Privacy policy and terms reviewed by a lawyer; the consent line | UU PDP |
| Register as a private electronic system operator; get the game's age rating | Permenkominfo 5/2020; Permenkominfo 2/2024 |
| Tag sponsors with Instagram's paid-partnership tool on sponsor posts | Instagram's branded content rules |
| A rate card and a one-page media kit | Selling |

`docs/go-live.md` carries these as a checklist with the exact steps and settings.

## 11. Order of work

| Stage | Delivers | In this plan |
|---|---|---|
| A. Prototype | Every new screen on a flow canvas, one play path per role (visitor, new resident, returning resident, admin, advertiser reading a report) | Yes |
| B. Online foundation | Web build, Worker, database, local development, the city served online with the server's clock | Yes |
| C. Resident path | Section 6 | Yes |
| D. Brand placements | Section 8 | Yes |
| E. Server economy | Wallet, job sessions validated by the server (time and bounds first, replay before any prize of real value), shops and inventory | Next plan |
| F. Brand placements, second set | Branded items, sponsored missions and events, brand 3D props (glTF from Blender), liveries | Later |
| G. Shared world | Presence, proximity chat with mute and report, shared bus seats and café tables, on Durable Objects | Later |
| H. Retention | The missions and passport from the economy audit | Later |

## 12. Tests owed

By risk only. No test of layout, copy or which controls a screen has.

| Risk | Test |
|---|---|
| A link is reused, used late, or spent by a crawler's GET | Link lifecycle: single use, expiry, GET does not spend, new link cancels old, hourly cap |
| A forged webhook is accepted; a retried one acts twice | Signature rejection; duplicate message ID ignored |
| Two residents get one home, or one resident two | Concurrent allocation: one winner, loser unchanged; move frees the old address |
| A registrant gets two tickets, a seat is sold twice, the queue loses someone | The pilot's assertions, run against the shared queue module and against the database |
| A session outlives its limits or survives logout or deletion | Session expiry and revocation |
| An under-age date of birth registers | Age gate at the boundary dates |
| Deletion leaves personal data behind | After deletion no row holds the Instagram-scoped ID or name |
| An impression is counted that the guideline would not count, or counted twice | Viewability function at each threshold; one per placement per session; idle and hidden stop counting |
| A report shows other than what was recorded | Report totals equal the sum of events for a seeded campaign |
| An unapproved creative is shown; two campaigns hold one slot | Placement constraints |

One smoke run drives each feature once in a real browser against the local server: visitor view,
simulated DM to arrival, home, look, a billboard impression, the report.

## 13. Left to the builder

File and function names inside `server/` and `shared/`; the exact SQL; how the roster is paged; the
polling intervals within the ranges given; the wording of server errors; how the admin pages are
laid out, within the prototype; the blocklist's contents. Anything that changes a table in section
7.2, a parameter in section 6.3 or a counting rule in section 8.3 comes back to this document first.
