# Interactive portfolio release

| Finding | Change and verification |
|---|---|
| Old area on reload | Draft storage now receives the range event value directly. Tests cover a touch adjustment after typing 95, language switching, +1, reload and the End key at 1000. |
| Mobile pricing | A sticky estimate links to the brief. Buttons change the area one square metre at a time. A screen-width assertion protects the slider on the two phone profiles. |
| Package clarity | Architecture lists site plans, sections and elevations. The extended option includes façade details and a sun study. Interior design lists finishes, joinery and fixtures. |
| Flagship studies | Podil and Rill each have six gallery views. Three interactive points in each case pair traced SVG perspectives with the matching concept image and a design rationale. The palette appears once. |
| Interaction | Touch, arrows and presets change the divider. Each point has a named alternative control. The demo notice asks for fictional details. |
| Portfolio | Eight compact portrait slides, a wide offline presentation, two walkthroughs and an English case study explaining the slider regression. |
| Accessibility | The drawing and its zoom control now have separate semantics. A follow-up local axe-core 4.14.1 scan reported no violations on eight sampled pages under WCAG 2 A/AA, 2.1 A/AA and 2.2 AA tags. This is not an accessibility certification. |
| Outstanding | Physical phone and native keyboard checks, independent design review, approval for hosting and testing a public deployment remain open. See DEPLOY.md. |

## Clean archive check

A frozen installation and production build from the extracted package passed six Node tests, 24 localized browser routes, both emulated mobile profiles, the interrupted network test and the eight-slide deck at three widths. The current mobile measurements and previous candidate evidence are recorded separately. See PROJECT_STATUS.md.

## Final client journey

- Home opens directly into an interactive Podil plan. Fine SVG linework adds window, joinery, lighting and planting details to the six existing views.
- Room and split survive project navigation, a locale switch and refresh. A rapid gallery tap followed by a language switch reads the active URL.
- The price strip stays inside the scope column. The Ukrainian package distinguishes furniture drawings from fabrication.
- The third slide and the first seconds of both videos show the drawing-to-interior comparison. The presentation includes the business problem, fees and delivery workflow.

## Earlier review

| Review item | Implementation |
|---|---|
| Reload and language changes | URL-backed service, slide and gallery selection. No contact data in URLs. Automatic area and package restoration in the current tab. |
| Home composition | The fourth grid cell now holds a bilingual studio note connecting the apartment, café and drawing set. |
| Cohesion | Nine new concept images. Podil, Rill and Line House use coordinated companion views. Orchard now has its own courtyard, living space and entry. |
| Individuality | Each project has a distinct spatial problem, a before/proposal plan, a material palette and a detail story. |
| Technical material | Zoomable drawings and project diagrams from 100% to 400%. Material library on the Studio page. |
| Scope and prices | Compare package deliverables line by line, including review rounds and exact decimal fees. |
| Presentation | Eight-slide offline gallery with a named cover, laptop and phone views, typography and colors, bilingual comparison, workflow, verification. Two updated videos and the English case are included. |
| Mobile | Touch, landscape, reload, slow network and retry scenarios tested in browser simulation. Physical phone testing remains open. |
| Release | Local package only. Public release requires a separate decision. |

See PROJECT_STATUS.md for recorded results and limitations. This fictional case has no independent numerical design rating.

## Release 1.1

[Baseline](AUDIT_BASELINE.md) · [Results](FORMA_STUDIO_1.1_REPORT.md) · [Hardware checklist](MOBILE_TEST_CHECKLIST.md). Earlier measurements above describe earlier builds.
