# Reporting a security concern

Please use private vulnerability reporting on the repository if enabled, or contact the maintainer privately. Do not post contact details, request bodies, database files, credentials or environment files in public issues.

## Running the demo

Use synthetic contacts only. The static build has no intake endpoint. The Node version stores briefs locally by default. Keep production configuration separate and review [deployment requirements](DEPLOY.md) before accepting real enquiries.

## Delivery diagnostics

Only inspect status metadata. The event, body and receiver tables contain contact data. Restrict the database, WAL and backups to the operator. Use separate demo secrets, never commit .env and rotate compromised credentials. The static journey uses synthetic contacts.
