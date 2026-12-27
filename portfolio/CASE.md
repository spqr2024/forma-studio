# Forma Studio · Bilingual architecture website with interactive estimates

**Role** · Interface design, full-stack development and testing for a fictional practice in Kyiv.

[Open the eight-slide presentation](index.html) · [24-second preview](short.mp4) · [Full walkthrough](../demo.mp4)

![Forma Studio](../cover.jpg)

## From a floor plan to an interior

A client looking at a plan may struggle to picture the view from the door. I paired six hand-drawn SVG perspectives with matching concept views. Choose a point in Podil or Rill and move the divider with a finger, mouse or arrow keys. Three preset positions give the same control without dragging.

![Entrance in Podil, drawing and interior](walk.jpg)

## A brief that remembers the reference

A visitor may know little more than the approximate size of a room and the name of a home they like. The room and divider position travel in a shareable link. A language change keeps the room in view. The selected project carries into the estimate. The studio receives the reference, service, scope, contact and timeline together.

![Responsive layouts](responsive.jpg)

## Show the design decision

The entrance at Podil lacked daylight. A visitor can compare the original partition with a glazed alternative, then open a dimensioned concept plan and section. All six studies explain a different spatial constraint.

![Design language](identity.jpg)
![Same selected photo across two languages](languages.jpg)

## Explain the budget

For an 80 m² interior, the extended package multiplies $30 per square metre by 1.25. A 15% allowance for complexity gives an indicative range of $3000–3450. Furniture and construction are separate. A one-hour consultation costs $90.

![Interactive estimate](estimate.jpg)

## Protect the enquiry

The server recalculates the fee and saves the event with a unique request key. Delivery can retry separately from the visitor confirmation. A read-only view of the saved test record appears in the walkthrough. The local receiver stands in for a future integration.

![Intake flow](intake.jpg)
![Local mobile audit](results.jpg)

[Verification details](../PROJECT_STATUS.md) · [Illustrative photos and generated concept images](../SOURCES.md)

Next.js · React · TypeScript · SQLite · Playwright

## The mobile problem that changed the build

In a test, a visitor typed 95 m² and moved the slider to 157 m². Switching language restored the old figure. The preview and saved draft had read different inputs during the same update. I made the slider pass its value directly to the draft, added one-square-metre controls and kept the estimate visible during scrolling. The regression suite now changes language and reloads after touch and keyboard input.

## Keeping the submit button visible

At 360 × 780 the sticky fee panel covered about two thirds of the submit button after a jump to the brief. The panel now belongs to the scope column. It scrolls away before the contact fields, while the price remains visible during configuration. Browser tests check the button on four phone sizes in two languages and two engines.

## What a client can reuse

- Adapt the project filters and bilingual stories to an existing catalogue.
- Configure service rates and package scope, with an independent server calculation.
- Connect an approved intake endpoint to the retry queue. The supplied demo uses a local receiver.

This is a self-initiated concept. Verification covers software behaviour. Lead conversion and revenue have not been measured.

## From brief to manager

In the [sample estimator](https://spqr2024.github.io/forma-studio/en/estimate/), a $3,000 lower estimate contributes 40 points. A start within a month contributes 30 and a known service adds 20. Extending the timeline lowers priority from A to B. The preview models the handoff without contacting a CRM. On the server a saved brief and a confirmed delivery are separate states. This lets a studio recover an interrupted handoff without asking the visitor to start again.
