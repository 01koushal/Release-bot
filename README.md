# ReleaseRadar

A read-only dashboard for your n8n **ReleaseRadar** workflow. It reads release history from the workflow's existing webhook (`GET /webhook/releaseradar/releases`) and shows it as Overview, Releases, Integrations, Activity and Settings pages. No database, no accounts, no extra infrastructure.

## Setup (5 steps)

```bash
npm install
cp .env.example .env        # then edit .env
# set: VITE_API_BASE_URL=https://YOUR-N8N-DOMAIN   (no trailing slash, no /webhook path)
npm run dev
```

Open the printed URL. You should see your records. The app calls `<VITE_API_BASE_URL>/webhook/releaseradar/releases`; that path is defined once, in `src/config/api.ts`.

- **Leave `VITE_API_BASE_URL` empty** and the app runs in demo mode with a visible banner and sample records. Demo data is never mixed with real data.
- **Before it works, make sure the n8n workflow is _active_.** Production webhook URLs (`/webhook/...`) return 404 while the workflow is inactive. Don't use `/webhook-test/...`.

## CORS: what changes between dev and production

- `npm run dev`: requests go through Vite's dev proxy (`/__n8n`), so the browser never calls n8n directly. Nothing to configure in n8n.
- **Deployed site calling n8n directly:** the browser enforces CORS. In the n8n **Webhook** node, open *Options → Allowed Origins (CORS)* and add your site's origin (e.g. `https://releases.example.com`). Your current workflow has no such option set.
- **Or use the bundled proxy** (below), which avoids CORS entirely.

## Securing the webhook (optional)

The webhook is currently public, so anyone who knows the URL can read your release list (titles, URLs, dates; no secrets). If that matters:

1. In the n8n Webhook node, set **Authentication → Header Auth** and create a credential, e.g. name `X-ReleaseRadar-Key`, value a long random string.
2. In `.env` add (these have no `VITE_` prefix, so they never enter the browser bundle):
   ```
   VITE_API_BASE_URL=same-origin
   N8N_BASE_URL=https://YOUR-N8N-DOMAIN
   N8N_AUTH_HEADER_NAME=X-ReleaseRadar-Key
   N8N_AUTH_HEADER_VALUE=the-same-random-string
   ```
3. `npm run build && npm start`. `server/proxy.mjs` serves the built app and forwards `/webhook/releaseradar/releases` to n8n, adding the header server-side. Needs Node 20.6 or newer.

`npm run dev` also adds the header via the Vite proxy if you set the two `N8N_AUTH_*` variables.

## Production build

```bash
npm run build     # type-checks, then outputs ./dist
```

`dist` is a static site. Host it anywhere if n8n allows your origin (CORS above), or use the proxy.

## What the app can and cannot know

The API returns Data Table rows only, so the UI is deliberately conservative:

| Shown | Based on |
|---|---|
| n8n API "Responding" | the last fetch succeeded |
| Discord "Delivery recorded" | at least one `delivered` row exists (your workflow stores it right after the Discord request) |
| YouTube feed, workflow active, Discord webhook health | **Not verifiable** from this API, shown as such |
| Channel, channel ID, 60 s interval | constants copied from your workflow into `src/config/app.ts` |

There is no "last successful check" timestamp because the workflow doesn't record one. The header shows when *this app* last fetched data. Statistics are computed from the returned rows only.

## Structure

```
src/config/      api.ts (single env-driven endpoint), app.ts (workflow facts)
src/services/    releaseApi.ts (fetch + validation), demoData.ts
src/hooks/       useReleases (one fetch loop, 60 s refresh), useLocalSettings, useHashRoute
src/context/     ReleasesContext, shared by every page
src/pages/       Overview, Releases, Integrations, Activity, Settings
server/proxy.mjs optional production proxy
```

Settings (accent colour, reduced motion, refresh interval, default view) are saved in `localStorage`. Accent and reduced motion are UI-only; they are labelled as such.
