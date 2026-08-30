// One client for talking to api-layer-unified. Every module (apps panel,
// connectors panel, content editor) goes through this — none of them
// build their own fetch/auth-header logic. Uses js/extracted/api-client.js
// for the timeout + typed-error behavior — see that file's header for
// where it came from and why.

async function api(path, options = {}) {
  const session = await currentSession();
  if (!session) throw new ApiError('Not signed in.', { status: 401 });

  return requestWithTimeout(window.PLATFORM_CONFIG.API_BASE + path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + session.access_token,
      ...(options.headers || {}),
    },
  });
}
