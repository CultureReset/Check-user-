# check-user-

The tenant/user dashboard. Standalone — no shared code with `master-check`
(the admin dashboard) or any other CultureReset repo. Talks only to
`api-layer-unified`, over its public HTTP API, exactly like any other client
of that API would.

No build step — plain HTML/JS, matching the convention most of this
account's other frontends already use. Open `index.html` in a browser or
serve it with any static file server.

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
