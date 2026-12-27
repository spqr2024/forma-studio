# Forma 1.1 baseline

Windows, Node 24.24.0, pnpm 11.25.0. Clean main and GitHub both at 27fb434. Frozen installation succeeded with the local store and registry metadata. Offline-only metadata lookup initially failed.

Six unit and storage checks passed. Next production build and static build (24 pages) passed. The baseline browser, pages, devices, handoff, network and presentation suites passed. Chromium and WebKit used emulated devices. Three mobile Lighthouse runs on local Next.js /en scored 100/100/100, 99/100/100 and 100/100/100 for performance, accessibility and SEO. See [measurements](docs/before.json).

## Risks
Empty acknowledgements counted as success. Permanent and temporary failures shared one schedule. The outbox lacked a durable attempt history and an explicit manual-review reason. Restart coverage used a single process. The published demo ended after preview. The verification limits still described a local-only site.
