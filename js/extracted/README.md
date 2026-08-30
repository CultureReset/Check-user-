# Extracted patterns (frontend)

Same rule as the backend's `lib/extracted/`: one file per pattern, a header
stating where it came from and what it does, and a "wired in" status that's
honest about whether this repo actually uses it yet or it's sitting here
proven-but-unused for a feature that doesn't exist. Not shared with
`Master-check`'s own `js/extracted/` — see the root README for why the two
dashboards never share a file.

| File | Pulled from | What it is | Status |
|---|---|---|---|
| `api-client.js` | `Dashboards-users-/src/lib/apiClient.js` + `cybercheck-web/src/lib/api.js` (two independent repos, same design) | Typed errors, request timeout, single-flight retry | **Wired in** — replaces `js/api.js`'s bare fetch |
| `toast.js` | `Admin-dashboard-main/src/ui/Toast.jsx` | Toast queue, `ApiError`-aware messaging | **Wired in** — replaces `alert()` calls |
| `confirm-modal.js` | `Admin-dashboard-main/src/ui/Modal.jsx` (`useConfirm`) | Promise-based confirm dialog | **Wired in** — replaces the one bare `confirm()`-shaped decision point |
| `use-theme.js` | `Dashboards-users-/src/lib/useTheme.js` | Three-state (system/light/dark) theme switch | Standalone, not wired — this dashboard has no theme toggle UI yet |
| `csv-browser.js` | `Admin-dashboard-main/src/lib/csv.js` (`readFileText`) | Read a File as text, Promise-wrapped | Standalone, not wired — no CSV import feature exists yet |
| `otp-input.js` | `gcr-unified/src/pages/Auth.jsx` | 6-box OTP input: auto-advance, paste-split, WebOTP | Standalone, not wired — this platform uses Supabase Auth's own email/password flow, not phone OTP |
| `debounced-search.js` | `gcr-unified/src/pages/Search.jsx` | Debounce + abort-in-flight-request-on-new-query | Standalone, not wired — no search feature exists yet |
| `infinite-scroll.js` | `gcr-unified/src/pages/LiveFeed.jsx` | IntersectionObserver sentinel-based "load more" | Standalone, not wired — no list in this dashboard is long enough to need it yet |
| `ttl-cache.js` | `circle-boats-main-/index.html`'s inline `cachedFetch` | sessionStorage, per-key TTL wrapper around fetch | Standalone, not wired |
| `ios-viewport-fix.js` | `circle-boats-main-/index.html` | Mobile Safari `100vh`-includes-toolbar fix | Standalone, not wired — not needed until a full-height mobile layout exists |
