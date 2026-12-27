# Deployment notes

## GitHub Pages

The public showcase builds 24 static pages with the same React components as the full site. The sample estimate stays in the current browser tab. Contact inputs show fixed fictional values. No server endpoint is deployed.

1. Use a new repository named **forma-studio** with **main** as the default branch. Keep the project files at the repository root.
2. Select **Settings → Pages → Build and deployment → GitHub Actions**.
3. Open **Actions → Deploy Forma Studio → Run workflow** on main. The job reads the repository subpath from GitHub and deploys only dist after the static checks pass.
4. Set the repository website to the URL reported by the deployment. For future automatic deployments on main, set the Actions repository variable **FORMA_PAGES** to **enabled**. Without that variable publishing is manual.
5. Verify both languages and the complete sample estimate from the deployed URL. The full server is separate and requires persistent storage.

To preview locally run `pnpm run pages:build` then `pnpm run pages:preview`. The default path is /forma-studio/. For a root deployment set PAGES_PREFIX to / for both commands. For canonical links set PAGES_ORIGIN to the origin of the approved deployment before building. Use a fresh checkout so the output folder contains only generated files.

## Node server

The application needs Node 24, a continuous process for the queue and a writable persistent directory or a configured libSQL backend. The default local server binds to 127.0.0.1. On a VPS run it behind a TLS reverse proxy. Set SITE_URL to the final public origin before building and at runtime for sitemap and canonical metadata.

## Optional Docker example

```sh
docker build --build-arg SITE_URL=http://localhost:3000 -t forma-demo .
docker volume create forma-demo-data
docker run --rm -p 127.0.0.1:3000:3000 -e DEMO_MODE=true -v forma-demo-data:/data forma-demo
```

The image sets BIND_HOST=0.0.0.0 and DB_DIRECTORY=/data. Keep both values inside Docker. Mount a volume writable by the node user. Set other environment values through the runtime. Keep tokens out of the build context. For external storage set LIBSQL_URL to the HTTPS origin and LIBSQL_TOKEN. The adapter calls /v2/pipeline. Verify a write, a replay and a worker acknowledgement with an isolated remote database before relying on it.

## Operating boundaries

- Use one instance for the local demo. TRUST_PROXY defaults to false. Only enable it behind an isolated proxy that overwrites X-Real-IP. The limiter is in process and resets at restart. Apply shared rate limits at the edge for multiple replicas.
- Enforce a request size limit at the proxy, keep webhook endpoints HTTPS outside localhost and protect database backups. Keep DEMO_MODE off for persistent use. Monitor queued, retry and manual states.
- Public hosting, remote storage, production credentials, a retention policy and permission to present actual commissions require a separate deployment review. The supplied images are illustrative references. No real personal data should be submitted.
- No remote services are required to run the local demonstration.

## Handoff checklist

1. Run the frozen install and production build in README.md. Set SITE_URL consistently at build and runtime. Keep the supplied demo private until the owner authorizes release.
2. For a phone check on a trusted private network, use a temporary local test origin over HTTPS with a trusted certificate. Test with fictional data. Check the numeric keyboard, focus after validation, portrait and landscape, and the comparison slider with a finger. Confirm a saved reference after switching locale. Restore loopback binding after testing.
3. On an approved demo host, choose a persistent volume, enable demo mode, leave external integrations empty and verify the queue with a synthetic enquiry. Check the two localized home pages, the two interactive studies and canonical URLs. Never publish local database files.

## Version 1.1 modes

Static Showcase runs on Pages and models routing locally. Local Demo uses DEMO_MODE=true and DELIVERY_MODE=local. For LeadFlow Integration set DELIVERY_MODE=leadflow, WEBHOOK_URL=http://127.0.0.1:5678/webhook/leadflow/v1 and a matching WEBHOOK_SECRET. Restart the server with the new settings. Review the [contract](docs/LEADFLOW_CONTRACT.md) before upgrading. A project-level robots.txt cannot set crawler policy at the domain root.
