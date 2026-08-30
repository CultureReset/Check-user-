// EXTRACTED FROM: Admin-dashboard-main/src/ui/Toast.jsx — converted from a
// React context provider to a plain DOM-appending function, since this
// repo has no component framework. Kept the one genuinely useful detail:
// an ApiError-aware message that appends the failed request's status so a
// failure is traceable without opening devtools.
//
// WHAT IT DOES: a small, auto-dismissing notification in the corner of the
// screen — replaces silent failures and jarring alert() popups.
//
// STATUS: WIRED IN — used by js/profile-panel.js's save confirmation in
// place of a hand-rolled "Saved." text swap.

function showToast(message, { tone = 'info', durationMs = 3000 } = {}) {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.style.cssText = 'position:fixed;bottom:20px;right:20px;display:flex;flex-direction:column;gap:8px;z-index:9999;';
    document.body.appendChild(container);
  }

  const toneColors = { info: '#00ada8', error: '#b42318', success: '#16a34a' };
  const el = document.createElement('div');
  el.textContent = message;
  el.style.cssText = `background:${toneColors[tone] || toneColors.info};color:#fff;padding:10px 16px;border-radius:8px;font-size:13px;box-shadow:0 4px 12px rgba(0,0,0,0.15);`;
  container.appendChild(el);

  setTimeout(() => el.remove(), durationMs);
}

// Accepts an ApiError (js/extracted/api-client.js) or a plain string —
// appends the failing status so a toast is traceable without devtools.
function showErrorToast(error) {
  const message = error && error.status
    ? `${error.message} (${error.status})`
    : (error && error.message) || String(error);
  showToast(message, { tone: 'error', durationMs: 5000 });
}
