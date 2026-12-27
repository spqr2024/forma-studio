# LeadFlow v1

POST /webhook/leadflow/v1 using application/json with X-Webhook-Secret from server configuration only. Accept at most 32 KiB. The browser sends at most 16 KiB to /api/leads. Never put credentials in browser bundles. Use TLS outside the trusted local demo.

[Schema](event.schema.json) · [Example](valid.json) · [Rejected example](invalid.json)

In addition to schema validation, require matching UUIDs, a valid UTC timestamp and ordered integer estimates. The server computes the fee, stores the exact event and reuses it on retry. Consultation costs $90 and allows a missing or null area and package. The browser receives 201 for saved, 200 on replay, 409 for a changed request and 422 for invalid input. A saved reference confirms only Forma storage.

| Webhook response | Action |
|---|---|
| 202 with JSON status accepted and matching event_id | Event and processing task committed |
| 200 with JSON status duplicate and matching event_id | Same canonical event already committed |
| 409 | Changed payload under an existing key. Review manually |
| 400, 413, 422 | Correct data manually |
| 401, 403, invalid endpoint | Check settings before manual retry |
| 408, 429, 5xx, timeout, transport failure or unconfirmed receipt | Retry the identical event. Respect Retry-After on 429 and 5xx |

On a local database, stop writers and back up the SQLite database including its WAL before first startup. The migration adds fields, an index and history triggers. Existing records keep IDs, payloads and legacy logs. Legacy unsent rows take their destination on first claim, so configure the destination before restarting. A new lead retains its local or leadflow target. Stop the worker before changing endpoints.

Inspect only safe columns with SELECT id,state,total_attempts,last_attempt,due,error_kind,http_status,reason,manual_reason FROM leads. Times are milliseconds UTC. Zero means no scheduled attempt or no HTTP response. Inspect history ordered by seq. A 30-second lease expires after a crash. An old lease cannot mark a new attempt complete. Retry delay starts at five seconds, doubles with up to 12% jitter and caps at one hour before server hints. After eight unsuccessful attempts, reconcile receiver state and use pnpm retry F-00001 with the actual reference. No CRM completion is implied.
