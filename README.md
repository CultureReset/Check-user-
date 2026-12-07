# Check-user-

**What it is.** A small tenant (business owner) dashboard written as plain HTML and JavaScript with no build step: two pages (`index.html`, `public.html`) and 14 scripts (about 940 lines in total). It talks only to `api-layer-unified` over HTTP and signs users in with Supabase Auth.

**What it does.** After sign-in, a tenant gets tabs for Apps, Booking, Connectors, Content and Profile. The Content tab edits content sections and shows a live preview, choosing a layout from the shape of the data (progress bar, price list, cards, gallery, facts, links, prose). `public.html?slug=<slug>` is a public link-tree style page with no login, filled from `GET /api/public/:slug`.

**Status: early prototype.** Built in one day (2026-08-30) by Claude in seven commits. The repo README says no mock data is used and that two things are not built: automatic tenant creation at signup and the real Composio OAuth redirect for Connectors. I did not run it, and `js/config.js` has empty values by design, so it refuses to start until filled in.

## Where it fits

It is the tenant-facing dashboard of the CyberCheck / platform line, the counterpart of `master-check` (the admin dashboard, which it deliberately shares no code with). Its backend is `api-layer-unified`. It borrows ideas from `Dashboards-users-`, `cybercheck-web` and `circle-boats-main-`. It does not touch the Ghost box, Paperclip, approvals or SMS.

## How it works

1. `index.html` loads the Supabase JS client (jsDelivr, 2.45.4) and the scripts in order: `config.js`, `auth.js`, `extracted/api-client.js`, `extracted/toast.js`, `api.js`, `shapes.js`, `shape-engine.js`, the panel files, then `dashboard.js`.
2. `js/dashboard.js` boots. With no session it draws a sign-in and "Create account" form. With a session it draws the header and tabs, and each panel renders through `renderPanel()`, which is an error boundary: one broken tab shows an error card and the others keep working.
3. `js/auth.js` does Supabase Auth email and password sign-in, sign-up and sign-out, and refuses to initialise if `js/config.js` is empty.
4. `js/api.js` sends every call with `Authorization: Bearer <Supabase access token>` to `API_BASE`, through `js/extracted/api-client.js` (timeout, typed `ApiError`). `js/extracted/toast.js` shows toasts.
5. Endpoints called on `api-layer-unified`: `/api/whoami`, `/api/apps/catalog`, `/api/apps/installed`, `/api/apps/{id}/...` (install and uninstall), `/api/apps/booking/resources`, `.../time-slots`, `.../bookings`, `/api/connectors/catalog`, `/api/connectors/installed`, `/api/connectors/{id}/...`, `/api/content` and `/api/content/sections/{id}`, `/api/profile`, and the public `/api/public/{slug}`.
6. The tenant needs a row in the API's `tenants` and `tenant_members` tables, or calls past login return 403. That is a manual step today.
7. Layouts: `js/shapes.js` (ported from `Dashboards-users-`) detects progress rows (raised and target numbers) and price lists. `js/shape-engine.js` (ported from `cybercheck-web`) is the broader detector with renderers for cards, price list, gallery, facts, links and prose, chosen by column names and value shapes, not table names.

## What's inside

| Path | What it holds |
| --- | --- |
| `README.md` | This file. |
| `index.html` | The dashboard shell with inline CSS. |
| `public.html`, `js/public-link.js` | The public link-tree page, read-only, driven by the `slug` query parameter. |
| `js/config.js` | `window.PLATFORM_CONFIG` with `SUPABASE_URL`, `SUPABASE_ANON_KEY` (both empty) and `API_BASE` (default http://localhost:4000). |
| `js/auth.js`, `js/api.js`, `js/dashboard.js` | Auth, API client wrapper and the tab shell. |
| `js/apps-panel.js`, `js/connectors-panel.js` | Install and uninstall lists for apps and connectors. Kept as separate files on purpose, so they can diverge. |
| `js/booking-app.js` | Booking panel (resources and time slots), adapted from `circle-boats-main-`. |
| `js/content-editor.js` | Content section editor with live preview using the shape renderers. |
| `js/profile-panel.js` | Listing profile editor (saved with a toast). |
| `js/shapes.js`, `js/shape-engine.js` | Data-shape detection and renderers. |
| `js/extracted/` | `api-client.js` and `toast.js`, plus a README. |

## Run / deploy

```bash
# fill in js/config.js first (SUPABASE_URL, SUPABASE_ANON_KEY, API_BASE)
npx serve .          # or any static file server; no install, build or tests
```

The Supabase project must be the same one `api-layer-unified` uses. Config names: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `API_BASE`. No env vars, Dockerfile or CI. Deploy as static files.

## Last month

Nothing. There are no commits since 2026-11-07. All seven commits are on 2026-08-30 by Claude: initial dashboard with Supabase Auth, apps and connectors panels and a content editor; a Booking panel; shape detection ported from `Dashboards-users-`; a richer shape engine ported from `cybercheck-web` with real renderers; the public link-tree page and profile editor; then the extracted API client and toast. Other branches: `claude/repo-code-analysis-y4n1k7`, `docs/product-readme`. I did not read them.

## Gaps and risks

- `js/extracted/README.md` lists ten extracted patterns (including `confirm-modal.js`, `use-theme.js`, `csv-browser.js`, `otp-input.js`, `debounced-search.js`, `infinite-scroll.js`, `ttl-cache.js`, `ios-viewport-fix.js`), but only `api-client.js` and `toast.js` are in the repo.
- Signup does not create the tenant rows, so a new user sees 403 errors until someone adds them by hand.
- Connectors "Connect" only marks the connector pending; there is no OAuth redirect.
- Booking panel and public page depend on routes that may not exist in the current `api-layer-unified`. I did not check.
- Not run, no tests. No secrets committed: the config values are empty.
