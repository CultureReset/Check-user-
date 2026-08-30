// One client for talking to api-layer-unified. Every module (apps panel,
// connectors panel, content editor) goes through this — none of them
// build their own fetch/auth-header logic.

async function api(path, options = {}) {
  const session = await currentSession();
  if (!session) throw new Error('Not signed in.');

  const res = await fetch(window.PLATFORM_CONFIG.API_BASE + path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + session.access_token,
      ...(options.headers || {}),
    },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || `Request failed: ${res.status}`);
  return body;
}
