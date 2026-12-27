# Bilingual architecture website with instant estimates

## Upwork

I built a two-language architecture portfolio with room-by-room SVG plans, a drawing comparison and a price calculator. Try 80 m² with the extended interior package, then change the project timeline to see how a studio could prioritise the brief.

## Freelancer

A responsive Next.js portfolio for a fictional design studio. I handled the interface, bilingual content, server-side pricing and a SQLite queue that keeps enquiries available during webhook outages.

## LinkedIn

What happens when an architecture studio’s CRM is offline at the moment someone requests an estimate? My Forma Studio concept saves the brief first, then retries delivery with a stable event ID. The public preview lets visitors explore that process using sample data.

## Video guide

Run node scripts/record.mjs after pnpm run pages:build with Edge and the Playwright video encoder installed. The silent recording opens the home page, compares a room, switches languages, prices a design, previews the brief and explores each routing stage. The browser sends no form data. Actual n8n execution belongs to the separate integration demonstration.
