// Real, required runtime config — not a placeholder that silently "works"
// with fake data. Fill in the SAME Supabase project api-layer-unified is
// configured against (its SUPABASE_URL), plus that project's anon key
// (safe to expose in a browser — that's what the anon key is for) and
// wherever you deploy api-layer-unified.
//
// This file intentionally has no fallback values. If you forget to fill
// these in, js/auth.js refuses to initialize rather than pretending to work.

window.PLATFORM_CONFIG = {
  SUPABASE_URL: '',       // e.g. https://your-project-ref.supabase.co
  SUPABASE_ANON_KEY: '',  // Supabase dashboard -> Project Settings -> API -> anon public
  API_BASE: 'http://localhost:4000', // where api-layer-unified is running
};
