# Forma Studio 1.1

## From drawing to handoff

The room divider now explains dragging and keyboard controls. The public estimate includes a bilingual, local simulation. A 30-day start on the $3,000 example scores 90/A. Changing the timeline yields 60/B. No form data leaves the preview. See [video](portfolio/journey.webm) and [mobile](portfolio/routing-mobile.jpg).

## Reliability

The SQLite migration preserves rows and creates status history. Workers claim a job with a unique lease, classify responses and check acknowledgements. The browser receives a reference when the brief is durable. Integration readiness is defined by [the contract](docs/LEADFLOW_CONTRACT.md). A real n8n run is a separate milestone.

## Reproduction and evidence

- Frozen install in a separate checkout, Next production and static builds passed. Baseline six tests, then eight including migration, killed child process and stale lease. A ninth regression covers 429, Retry-After, 401 and immutable payloads.
- Browser, devices, network, handoff and presentation checks passed on the clean candidate. Static preview tested 24 pages, filters, language changes, gallery, fee, print and simulation with no network writes. The subsequent heading-level adjustment preserves typography. The final branch is checked by [CI](https://github.com/spqr2024/forma-studio/actions).
- Run node tests/matrix.mjs after the Pages build. Chromium and WebKit exercised both languages across 320, 360, 375, 390, 412, 430, 768, 1024, 1280, 1440 and 1920 px. Reviewed sample captures. [Physical devices](MOBILE_TEST_CHECKLIST.md) remain untested.
- Run node tests/metrics.mjs against the local production server. Mobile Lighthouse values below are performance, accessibility and SEO. Home values use three runs, secondary routes are spot checks. The [baseline](docs/before.json) measured 100/100/100 on /en. [Concurrent measurements](docs/concurrent.json) showed up to 610 ms blocking on the estimator during other build and recording activity. [Repeat measurements](docs/after.json) are local lab data. They cannot establish hosted speed.

- /en — 97/100/100
- /uk — 95/100/100
- /en/projects — 90/100/100
- /uk/projects — 90/100/100
- /en/projects/apt-48 — 95/100/100
- /uk/projects/apt-48 — 92/100/100
- /en/estimate — 94/100/100
- /uk/estimate — 94/100/100

## Hosted regression

The first Linux run reported an unhandled transition cancellation during rapid filter changes. The catalog now handles the browser’s AbortError when a second transition supersedes the first. Browser error assertions remain enabled.

## Boundaries

No physical phone, external libSQL, paid provider, live CRM or container claim. Storage pipeline tests use a stub. Only the local receiver and test webhook have been exercised at this stage. [Earlier release](AUDIT_BASELINE.md) and [file inventory](MANIFEST.txt).

## Changed files

- .env.example
- .gitattributes
- .github/workflows/check.yml
- AUDIT_BASELINE.md
- DEPLOY.md
- ENGINEERING.md
- FORMA_STUDIO_1.1_REPORT.md
- MANIFEST.txt
- MOBILE_TEST_CHECKLIST.md
- PORTFOLIO_AUDIT.md
- PROJECT_STATUS.md
- README.md
- SECURITY.md
- SOURCES.md
- app/Catalog.tsx
- app/Journey.tsx
- app/Plan.tsx
- app/[locale]/[[...slug]]/page.tsx
- app/catalog.css
- app/estimate.css
- app/widgets.tsx
- docs/LEADFLOW_CONTRACT.md
- docs/after.json
- docs/before.json
- docs/concurrent.json
- docs/event.schema.json
- docs/invalid.json
- docs/valid.json
- lib/delivery.ts
- lib/store.ts
- package.json
- portfolio/CASE.md
- portfolio/PITCH.md
- portfolio/journey.webm
- portfolio/project.json
- portfolio/routing-mobile.jpg
- portfolio/routing.jpg
- reset.mjs
- scripts/pages.mjs
- scripts/record.mjs
- tests/matrix.mjs
- tests/metrics.mjs
- tests/pages.mjs
- tests/recovery.mjs
- tests/storage.mjs
