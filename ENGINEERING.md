# Engineering notes

## Design and implementation

```text
Localized pages → URL filters → project reference → calculator → POST /api/leads
                                                               ↓
                                       validate fields + recompute fee
                                                               ↓
                                   one durable SQLite lead and outbox row
                                                               ↓
                            lease → local receiver or configured webhook
                                      ↓ temporary failure
                            bounded backoff → manual review
```

- app contains the localized route, navigation, gallery, editorial pages, drawings and interactive brief components. The site serves Manrope and Lora locally from Fontsource packages under their bundled licenses.
- lib/content.ts holds the six fictional concepts. lib/quote.ts defines the rate card, packages and validation rules. scripts/images.mjs regenerates responsive WebP variants via pnpm images.
- The event uses request_id as event_id and includes source, UTC creation time and both computed estimates. The server accepts JSON only, up to 16 KiB. The Node entrypoint accepts 20 POST attempts per client per minute per process. Unknown fields are rejected. See tests/storage.mjs for a complete request.
- HTTP responses include 201 for a new lead, 200 for a replay, 409 for changed content with the same key, 413 for an oversized body, 415 for unsupported media, 422 for invalid data, 429 for throttling and 503 if persistence fails.
- With empty WEBHOOK_URL the receiver is a unique local table. Otherwise set the full webhook URL and WEBHOOK_SECRET (x-webhook-secret). HTTP 200 or 202 acknowledges delivery. Delays start at 5 seconds and double. After eight failures the row enters manual review. Correct the endpoint, then run `pnpm retry F-00001` with the actual number. Use an idempotent receiver. Previously delivered entries are never replayed by this command.

## Two rendering targets

The Node server runs Next.js with the API, rate limiter and retry worker. The static builder compiles only the page and its browser dependencies. A small adapter in showcase/navigation.ts observes changes to the address without depending on a Next.js server. The static demo uses read-only sample fields, a separate draft key and local validation. It does not connect to the intake endpoint. Only dist is uploaded by the deployment job.

The print stylesheet omits contact fields and UI controls. The full form handles nonstandard JSON errors, aborts an unanswered fetch after 15 seconds and preserves the request key for a retry.

## Verification and reset

With a fresh demo server running, run `pnpm e2e` and `pnpm run audit` in another terminal with the same PORT. The former writes synthetic records. The latter refreshes mobile.json from three English home page runs. Tests use Edge or BROWSER_CHANNEL=chromium after `pnpm exec playwright install chromium`. See [technical results](PROJECT_STATUS.md).

Stop the demo before `pnpm reset`. Only the demo.sqlite tables can be dropped with DEMO_MODE=true and no external storage configured. The default durable database is forma.sqlite. Never distribute live database files or .env.

## Deployment

[Deployment notes](DEPLOY.md) cover the container, persistence and proxy assumptions. This is a fictional portfolio demo. No client, CRM account, manager UI, real notifications, payments or conversion claims. The closing database preview in the recording is a presentation of a test row outside the website.

## Portfolio release

Open portfolio/index.html from disk after extraction for eight presentation slides. On the site, try /en?slide=2 and /uk/projects/apt-48?photo=2. Each project offers a Before / Proposal diagram. Click a plan or studio sheet and use the controls to zoom up to 400%. Press Escape to return.

For the mobile regression suite install the free WebKit runtime with `pnpm exec playwright install webkit`, then run `pnpm devices`. Use `node tests/network.mjs` to test slow Chromium requests and retry on a fresh local demo server. These simulations do not require a real phone. Run `node scripts/portfolio.mjs` after an audit to refresh the eight presentation slides and supporting stills from the running site. It reads mobile.json for the scores.

See [final review](PORTFOLIO_AUDIT.md) and [case study](portfolio/CASE.md). AI-generated concept details and illustrative reference photos are documented in SOURCES.md.

## Guided demo

Start on the home page and choose **Explore the plan**. Try the bedroom and move the divider, then follow the Podil link. Both language versions accept a URL such as /en/projects/apt-48?room=3&cut=0#walk. Rooms are numbered from 1 to 3, and cut is the drawing percentage from 0 to 100. Run `pnpm handoff` after installing WebKit to check these interactions, package wording and the four phone sizes.

Open /en/projects/apt-48#walk or /en/projects/cafe-76#walk on the running server. Choose a numbered room, drag the divider, or focus it and use the arrow keys. Drawing, 50 / 50 and Interior also work without a drag. On the estimate page, try moving the slider, switching language and reloading. One-square-metre buttons support fine adjustment. Architecture and interiors have distinct deliverables.

The offline deck in portfolio/index.html uses a portrait layout on narrow phones. Test it with node tests/presentation.mjs. See portfolio/CASE.md for the client-facing project story.
