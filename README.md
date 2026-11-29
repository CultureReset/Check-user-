# check-user-

> **Where this fits:** It is a standalone experiment from Aug 2026 (no shared code or database with `gcr-api-clean` or the NEXT GENT box), not wired into Jarvis, Paperclip, the phone or receipts; its value to NEXT GENT today is the patterns it collected.

The tenant/user dashboard. Standalone — no shared code with `master-check`
(the admin dashboard) or any other CultureReset repo. Talks only to
`api-layer-unified`, over its public HTTP API, exactly like any other client
of that API would.

No build step — plain HTML/JS, matching the convention most of this
account's other frontends already use. Open `index.html` in a browser or
serve it with any static file server.

## Two pages, one repo, very different audiences

`index.html` is the tenant's own dashboard — behind Supabase Auth login.
`public.html?slug=<their-slug>` is the public page their customers see — no
login, no session, no tenant token, just a `GET /api/public/:slug` fetch.
Adapted from `circle-boats-main-`'s `links.html` layout (the avatar-card
with stacked link buttons), but every string on it comes from the API —
nothing is hardcoded to one business the way the original was. The
dashboard's header links to this page once signed in ("View public page").

## Why Apps and Connectors have separate files

`js/apps-panel.js` and `js/connectors-panel.js` look similar and are not
merged into one generic "installable thing" component. That's deliberate —
see `api-layer-unified`'s README. If one needs different UI later (say,
Connectors gains an OAuth redirect step Apps never needs), it changes in
its own file with no risk to the other.

## Setup

1. Fill in `js/config.js`:
   - `SUPABASE_URL` / `SUPABASE_ANON_KEY` — the SAME Supabase project
     `api-layer-unified` is configured against.
   - `API_BASE` — wherever you're running `api-layer-unified`.
2. Serve the folder (`npx serve .` or any static host).
3. Sign up (email + password) — this creates a real Supabase Auth user.
4. That user needs a row in the API's `tenants` + `tenant_members` tables
   before anything past login will work (`GET /api/apps/installed` etc. all
   403 until then) — add it once via the Supabase SQL editor or a future
   admin-side "create tenant" flow in `master-check`.

## What's real vs. not yet built

Real: Supabase Auth login/signup, every panel's data coming from
`api-layer-unified` with no mock data anywhere in this repo, per-panel error
isolation (a broken panel shows an error card, not a blank page).

Not yet built: a signup flow that also creates the tenant row automatically
(currently a manual step — see Setup #4), and the actual Composio OAuth
redirect for Connectors' "Connect" button (currently just marks the
connector `pending` via the API, per that repo's README).

## Fill in your listing

`public.html` shows whatever's in `tenant_profiles` and the `links`
content section — both empty until you fill them in from the Profile tab
(listing fields) and the Content tab (add a `links` section with a
`data.items` array of `{ label, url, enabled }`).

## Extracted patterns (`js/extracted/`)

`js/extracted/` holds front-end patterns copied from `Dashboards-users-`, `Admin-dashboard-main`, `gcr-unified` and others. Wired in: `api-client.js` (typed errors, timeout, retry; used by `js/api.js`), `toast.js` and `confirm-modal.js`. Present but not wired: theme switch, CSV reader, OTP input, debounced search, infinite scroll, TTL cache. See [`js/extracted/README.md`](js/extracted/README.md).
