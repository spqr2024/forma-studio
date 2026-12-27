<div align="center">

# Forma Studio

[**Live website**](https://spqr2024.github.io/forma-studio/) &nbsp; / &nbsp; [**Interactive floor plan**](https://spqr2024.github.io/forma-studio/en/?room=1&cut=45#walk) &nbsp; / &nbsp; [**Ukrainian edition**](https://spqr2024.github.io/forma-studio/uk/)

[![Application tests](https://github.com/spqr2024/forma-studio/actions/workflows/check.yml/badge.svg)](https://github.com/spqr2024/forma-studio/actions/workflows/check.yml) [![Pages deployment](https://github.com/spqr2024/forma-studio/actions/workflows/pages.yml/badge.svg)](https://github.com/spqr2024/forma-studio/actions/workflows/pages.yml)

**A bilingual architecture portfolio that turns a favourite room into a priced design brief.**

[Watch the 24-second preview](portfolio/short.mp4) · [Explore the case study](portfolio/CASE.md) · [Run locally](#run-locally) · [Verification](PROJECT_STATUS.md)

![Forma Studio on desktop and mobile](cover.jpg)

**Next.js 16**　 /　 **React 19**　 /　 **TypeScript**　 /　 **SQLite**　 /　 **Playwright**

</div>

## Follow a sample brief

[Open the estimator](https://spqr2024.github.io/forma-studio/en/estimate/) · [Watch the 75-second journey](portfolio/journey.webm) · [Mobile view](portfolio/routing-mobile.jpg) · [Delivery contract](docs/LEADFLOW_CONTRACT.md) · [1.1 verification](FORMA_STUDIO_1.1_REPORT.md)

Select **Interior**, **80 m²** and **Extended**. Confirm the sample and open **Follow this brief**. Toggle the 30-day start to move between 90 points (A) and 60 (B). Explore how the CRM, sheet and manager would receive the brief. This simulation runs entirely in the browser.

![Interactive scoring with sample data](portfolio/routing.jpg)

## The brief

A visitor knows which room they like but has no idea what a similar project might cost. The designer needs a reference, an approximate area and a timeline before the first call.

I designed and built this concept for a fictional Kyiv studio. Visitors can explore a floor plan, choose a package and carry the project into an estimate in English or Ukrainian.

## From line to light

![The Podil entry, moving between the line drawing and its matching interior](portfolio/plan.gif)

Choose a point on the plan in **Podil** or **Rill**. The divider reveals the same perspective in linework and colour. A shared link preserves the room and divider position. Keyboard controls and three presets offer alternatives to dragging.

| Visitor action | What the application does |
| --- | --- |
| Filter six projects | Keeps type and area in the URL for navigation and sharing |
| Switch language | Retains the chosen project, photo, room, package and fee |
| Estimate an 80 m² interior | Shows **$3,000–3,450** for the extended package and explains exclusions |
| Retry an enquiry | The server recalculates the quote and reuses the request key to prevent duplicate saves |

![Responsive website in English and Ukrainian](portfolio/responsive.jpg)

## Two ways to explore

| | GitHub Pages showcase | Full application |
| --- | --- | --- |
| Interface | 24 pre-rendered pages with interactive React controls | Next.js with server rendering |
| Estimate | Live calculator and fictional sample brief | Client and server calculations |
| Contact data | Fixed sample details. No submission or tracking scripts | SQLite with a local test receiver by default |
| Delivery | Local confirmation preview | Retry queue with an optional webhook |

[Full walkthrough](demo.mp4) · [Eight-slide presentation](portfolio/index.html) · [Deployment guide](DEPLOY.md) · [Technical design](ENGINEERING.md)

## Run locally

Use Node.js 24.24.0 and pnpm 11.25.0. No paid services, API keys or external database are required.

### Full application

Copy `.env.example` to `.env`, set `DEMO_MODE=true` and leave the remote settings empty. Use fictional details.

```sh
pnpm install --frozen-lockfile
pnpm test
pnpm build
pnpm start
```

Open [English](http://127.0.0.1:3000/en) or [Ukrainian](http://127.0.0.1:3000/uk). Try the [bedroom deep link](http://127.0.0.1:3000/en/projects/apt-48?room=3&cut=0#walk), switch language and start an estimate.

### GitHub Pages build

```sh
pnpm install --frozen-lockfile
pnpm run pages:build
pnpm run pages:preview
```

Open [the local showcase](http://127.0.0.1:4173/forma-studio/). The output is in `dist/`. The build supports a repository subpath or a domain root. See [GitHub setup](DEPLOY.md#github-pages).

## A portable project card

[Project metadata](portfolio/project.json), the [cover](cover.jpg), [animated comparison](portfolio/plan.gif) and [short video](portfolio/short.mp4) can also be used in a personal portfolio. The estimate page includes a print layout for saving a PDF without the contact form.

## Quality checks

- `pnpm test` checks field validation, request size, pricing, retry logic and storage.
- `pnpm e2e` exercises the running application and writes synthetic test records.
- `pnpm devices` and `pnpm handoff` cover touch input, language changes, room links and the mobile submit button.
- `pnpm run pages:test` checks the standalone build and verifies that the sample form sends no request.
- `node tests/presentation.mjs` checks eight slides at three widths.

Use Edge and install WebKit with `pnpm exec playwright install webkit`. For Chromium, install it via Playwright and set `BROWSER_CHANNEL=chromium`. The [test report](PROJECT_STATUS.md) documents the local Lighthouse runs and remaining verification limits.

## Credits and rights

This is an independent portfolio concept. The projects are fictional. Photographs and generated visualizations are credited in [Sources](SOURCES.md). The walkthrough uses synthetic records. No client or business outcomes are claimed.

[License](LICENSE) · [Third-party notices](THIRD_PARTY.md) · [Security](SECURITY.md)
