# check-user-

The tenant (business owner) dashboard and public link page: a no-build static front end that depends on a separate backend, `api-layer-unified`.

## What it is

A small plain HTML/JS site. A business owner signs in, edits their profile and content, installs "apps" (including a booking app) and "connectors", and gets a public link-in-bio style page. It holds no data and has no server of its own; everything comes from the `api-layer-unified` HTTP API, which is not in this repo.

## How it works

- `index.html` is the dashboard. It loads scripts in order with no bundler: the Supabase JS client from the jsdelivr CDN, then `js/config.js`, `auth.js`, `extracted/api-client.js`, `extracted/toast.js`, `api.js`, `shapes.js`, `shape-engine.js`, the panels, and `dashboard.js`.
- `js/auth.js`: Supabase Auth email and password sign-in/sign-up. It refuses to start until `js/config.js` is filled in.
- `js/api.js`: sends the Supabase session token as a Bearer header. Endpoints used: `/api/whoami`, `/api/profile`, `/api/content`, `/api/content/sections/:id`, `/api/apps/catalog`, `/api/apps/installed`, `/api/apps/:id/...` (install), `/api/apps/booking/{resources,time-slots,bookings}`, `/api/connectors/{catalog,installed}` and `/api/connectors/:id/...`.
- Panels: `profile-panel.js`, `content-editor.js`, `apps-panel.js`, `booking-app.js`, `connectors-panel.js`. Apps and connectors are kept in separate files on purpose.
- `public.html` with `js/public-link.js`: fetches `GET /api/public/:slug` and renders an avatar card with link buttons. Open it as `public.html?slug=<slug>`.
- `js/extracted/`: two helpers (`api-client.js`, `toast.js`) copied from other repos in the account.

## Run it

No install or build step.

1. Fill in `js/config.js`: `SUPABASE_URL`, `SUPABASE_ANON_KEY` (same Supabase project the API uses) and `API_BASE` (defaults to `http://localhost:4000`).
2. Serve the folder with any static server, for example `npx serve .`.
3. Sign up in the page. The user also needs a tenant and tenant-member row in the API's database before calls past login succeed; there is no automatic tenant creation yet.

Configuration lives in `window.PLATFORM_CONFIG` (keys above), not environment variables. I did not run the site while writing this; it cannot work without the backend.

## Status

Stalled: a thin dashboard shell for a backend that is not in this repo, shipped with blank config, and nothing indicates it is deployed.

## Where it fits

```mermaid
flowchart LR
  Owner([Business owner]) --> Dash[index.html dashboard]
  Visitor([Customer]) --> Pub[public.html?slug=...]
  Dash -->|Supabase Auth login| SB[(Supabase Auth)]
  Dash -->|Bearer token, /api/*| API[api-layer-unified]
  Pub -->|GET /api/public/:slug| API
  API --> SB
```

## Related repos

- Talks only to `api-layer-unified`, whose repo is `api-layer-`; it is a different API from `gcr-api`.
- Standalone from `master-check` (the admin dashboard); its README says some helpers were adapted from `Dashboards-users-`, `Admin-dashboard-main`, `gcr-unified` and `circle-boats-main-`.
- Conceptually similar to `Landing-pages-` (link-in-bio plus dashboard) but shares no code.
