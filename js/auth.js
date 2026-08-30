// Real Supabase Auth in the browser — the standard, supported pattern
// (Supabase's own JS SDK), not a hand-rolled login form posting to a
// hand-rolled token endpoint. api-layer-unified verifies whatever session
// this produces; it never sees or stores a password.

if (!window.PLATFORM_CONFIG.SUPABASE_URL || !window.PLATFORM_CONFIG.SUPABASE_ANON_KEY) {
  document.addEventListener('DOMContentLoaded', () => {
    document.body.innerHTML = '<div style="padding:40px;font-family:sans-serif;color:#b42318;">js/config.js is not filled in — set SUPABASE_URL and SUPABASE_ANON_KEY before this dashboard can sign anyone in.</div>';
  });
  throw new Error('Missing Supabase config');
}

const supabaseClient = window.supabase.createClient(
  window.PLATFORM_CONFIG.SUPABASE_URL,
  window.PLATFORM_CONFIG.SUPABASE_ANON_KEY
);

async function currentSession() {
  const { data } = await supabaseClient.auth.getSession();
  return data.session;
}

async function signIn(email, password) {
  const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data.session;
}

async function signUp(email, password) {
  const { data, error } = await supabaseClient.auth.signUp({ email, password });
  if (error) throw error;
  return data.session;
}

async function signOut() {
  await supabaseClient.auth.signOut();
}
