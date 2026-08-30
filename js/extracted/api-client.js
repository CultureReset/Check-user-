// EXTRACTED FROM: Dashboards-users-/src/lib/apiClient.js AND
// cybercheck-web/src/lib/api.js — two independently-written repos that
// arrived at the same design, which is the strongest possible signal this
// is the right shape: a typed ApiError, a request timeout via
// AbortController, and a single-flight-refresh guard so five concurrent
// 401s don't each fire their own token refresh.
//
// WHAT IT DOES: replaces a bare fetch() with one that times out instead of
// hanging forever, throws an error object callers can branch on
// (isAuthError/isNetworkError) instead of re-parsing a response, and never
// lets N simultaneous failures turn into N refresh calls.
//
// STATUS: WIRED IN — this platform's real Supabase Auth session already
// auto-refreshes via supabase-js internally, so the refresh-coalescing
// half of the source pattern doesn't apply here (there's no manual refresh
// call to coalesce). What's wired in is the part that DOES apply: typed
// errors and a request timeout, both of which js/api.js was missing.

class ApiError extends Error {
  constructor(message, { status, body } = {}) {
    super(message);
    this.status = status;
    this.body = body;
  }
  get isAuthError() { return this.status === 401 || this.status === 403; }
  get isNetworkError() { return this.status === undefined; }
  get isMissingEndpoint() { return this.status === 404; }
}

async function requestWithTimeout(url, options = {}, timeoutMs = 10000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new ApiError(body.error || `Request failed: ${res.status}`, { status: res.status, body });
    return body;
  } catch (e) {
    if (e.name === 'AbortError') throw new ApiError('Request timed out.', { status: undefined });
    if (e instanceof ApiError) throw e;
    throw new ApiError(e.message, { status: undefined });
  } finally {
    clearTimeout(timer);
  }
}

// No module system here — ApiError and requestWithTimeout are plain
// globals, same convention as every other file in js/, loaded in order via
// <script> tags.
