# Forma Studio · Interactive portfolio edition

The release inventory is in MANIFEST.txt. The local demo uses synthetic data and a local receiver. See PORTFOLIO_AUDIT.md for the design and QA changes. Verified on Windows x64, Node 24.24.0 and pnpm 11.25.0.

## GitHub edition

- Next.js and the public preview use the same page components. The static bundle pre-renders the English and Ukrainian routes and loads the interactive controls locally.
- The public estimate uses read-only sample contacts and never submits a brief. The printable estimate excludes the contact panel. The Node server still stores and delivers synthetic briefs.
- Both the domain root and the /forma-studio/ subpath were checked locally. The static browser test inspects all 24 routes, follows a room link and switches language, filters the gallery, verifies the fee and rejects unexpected requests.
- See [GitHub Actions](https://github.com/spqr2024/forma-studio/actions) for hosted test results and deployment history, and [Pages](https://spqr2024.github.io/forma-studio/) for the interactive showcase. Physical phones and external delivery services are outside this local report. The Lighthouse figures below refer to the previously measured Next.js showcase.

## Regression checks

| Case | Observed outcome |
|---|---|
| Scope panel | English architecture and Ukrainian interiors checked at 360 × 780, 390 × 844, 412 × 915 and 375 × 667. The fee panel ends before the submit button. |
| Home → Podil → Ukrainian → refresh | Bedroom and zero percent drawing retained. The direct Rill link retains pickup, 73% drawing and photo 4. |
| Copy | Built-in furniture drawings are included in extended interiors. Manufacturing and construction are separate. |
| Touch slider, switch locale, reload | The adjusted area and fee persist. Tested +1, reload and keyboard End at 1000 m² on both mobile profiles. |
| Podil and Rill | Six views per project. Three selectable drawing and image pairs per case, range input and three presets verified. |
| Offline presentation | All eight slides loaded at 320, 390 and 1440 px. |
| Accessibility | After fixing zoom control names, axe-core found no violations in the selected rules on /en, /en/projects, /en/projects/apt-48, /uk/projects/cafe-76, /en/services, /uk/studio, /en/estimate?service=architecture and /uk/estimate. |
| Architecture → Consultation → reload | Service query updates immediately. $90 survives reload and the language change. A new explicit service link still overrides the earlier draft. |
| Home slide 02 → Ukrainian → reload | Podil remains selected. |
| Gallery photo 02 → opposite language → reload → return | Image 02 and the filtered project path survive. Keyboard navigation after a thumbnail change reads the latest URL. |
| Project, area and scope | All five Podil estimate links carry apt-48. Extended interior design for 80 m² returns $3000–3450. A basic consultation omits area and package. |
| Design studies | Six project-specific comparisons and both studio sheets open with zoom controls. The diagrams are illustrative, without construction-level accuracy. |
| Price display | Extended fee comparison shows $37.50 and $56.25 per square metre. |

## Verification

- Clean install, six automated tests, production webpack build and TypeScript checks passed.
- Edge 159 checked 24 localized routes at 360, 768 and 1440 px, including horizontal overflow, metadata, localized 404, sitemap, robots, menu keyboard control, filters, swipe, fullscreen, field errors, confirmation, duplicate clicks, concurrent replay, body conflict, unknown fields and oversized payloads.
- Playwright WebKit 27.2 with the iPhone 13 profile and Chromium 159 with the Pixel 7 profile passed touch, locale, all six comparisons, drawing zoom, portrait and 844 × 390 landscape checks. These are emulated browser profiles.
- A separate Chromium mobile test applied 200 ms latency, 160 kB/s download and 64 kB/s upload. A deliberately aborted submission preserved both contact fields. Retry returned a saved number.
- The recorded demo verifies the saved SQLite event, the server fee and the local delivery state. The HTTP stub tested recovery from 503, a manual hold after eight failed attempts and a single successful operator requeue. The libSQL request contract used a test double.
- Reviewed the eight presentation images, sample desktop, tablet and phone screens, and the condensed recording. Both silent H.264 videos are 1600 × 900, 61.56 and 24.00 seconds. The database preview is generated from a saved synthetic row outside the public site.

## Local Lighthouse evidence

Production English home page, local HTTP, fresh headless Edge profiles and default simulated mobile throttling. See mobile.json for the actual browser, environment, scores and remaining opportunities.

| Category | Run 1 | Run 2 | Run 3 | Median |
|---|---:|---:|---:|---:|
| Performance | 99 | 100 | 97 | 99 |
| Accessibility | 100 | 100 | 100 | 100 |
| SEO | 100 | 100 | 100 | 100 |

This release was tested locally on port 3230 with the interactive plan on the home page. The three current measurements are in mobile.json. The performance threshold remains 85. The older mobile-candidate.json preserves an earlier release's lower median of 82 for comparison.

These lab scores do not establish production performance, full accessibility or commercial outcomes.

## Verification limits

Physical iOS and Android devices, native keyboards, actual carrier networks, a deployed domain, live remote storage, a production CRM, Docker and hosted CI were not verified. The site remains local. No external notifications or publication. Concept visualizations and source photographs are described in SOURCES.md.
