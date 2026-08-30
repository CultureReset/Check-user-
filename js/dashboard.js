// The shell. Renders login until a real Supabase session exists, then the
// tab nav + isolated panels. Every panel render goes through renderPanel(),
// which is the error boundary — one tab crashing (a real bug, a failed
// fetch) never takes down the others.

const PANELS = { apps: renderAppsPanel, booking: renderBookingPanel, connectors: renderConnectorsPanel, content: renderContentPanel, profile: renderProfilePanel };
let currentTab = 'apps';

async function boot() {
  const session = await currentSession();
  if (session) return renderApp();
  renderLogin();
}

function renderLogin() {
  const root = document.getElementById('root');
  root.innerHTML = `
    <div class="login-box">
      <h1>Sign in</h1>
      <input id="email" type="email" placeholder="Email">
      <input id="password" type="password" placeholder="Password">
      <div class="row" style="gap:8px;">
        <button id="signin">Sign in</button>
        <button id="signup" class="outline">Create account</button>
      </div>
      <div id="login-error" class="error"></div>
    </div>
  `;
  const email = () => document.getElementById('email').value.trim();
  const password = () => document.getElementById('password').value;
  const showError = (e) => { document.getElementById('login-error').textContent = e.message; };

  document.getElementById('signin').addEventListener('click', async () => {
    try { await signIn(email(), password()); renderApp(); } catch (e) { showError(e); }
  });
  document.getElementById('signup').addEventListener('click', async () => {
    try { await signUp(email(), password()); renderApp(); } catch (e) { showError(e); }
  });
}

async function renderApp() {
  const root = document.getElementById('root');
  root.innerHTML = `
    <header>
      <strong>Your Dashboard</strong>
      <div style="display:flex;gap:10px;align-items:center;">
        <a id="public-link" href="#" target="_blank" style="color:#00ada8;font-size:13px;display:none;">View public page ↗</a>
        <button id="signout" class="outline">Sign out</button>
      </div>
    </header>
    <nav id="nav"></nav>
    <main id="main"></main>
  `;
  document.getElementById('signout').addEventListener('click', async () => { await signOut(); boot(); });

  // The same public.html any of this tenant's customers would see —
  // linked here so the tenant can find and share it.
  try {
    const { tenantSlug } = await api('/api/whoami');
    const link = document.getElementById('public-link');
    link.href = `public.html?slug=${encodeURIComponent(tenantSlug)}`;
    link.style.display = '';
  } catch (e) { /* not fatal — the rest of the dashboard still works */ }

  renderNav();
}

function renderNav() {
  const nav = document.getElementById('nav');
  if (!nav) return;
  nav.innerHTML = Object.keys(PANELS).map(id =>
    `<a data-tab="${id}" class="${id === currentTab ? 'active' : ''}">${id[0].toUpperCase()}${id.slice(1)}</a>`
  ).join('');
  nav.querySelectorAll('a[data-tab]').forEach(a => {
    a.addEventListener('click', () => { currentTab = a.getAttribute('data-tab'); renderNav(); renderCurrentPanel(); });
  });
  renderCurrentPanel();
}

async function renderCurrentPanel() {
  const main = document.getElementById('main');
  if (!main) return;
  try {
    await PANELS[currentTab](main);
  } catch (e) {
    main.innerHTML = `<div class="panel error-panel"><strong>"${currentTab}" failed to load.</strong><br>${e.message}</div>`;
  }
}

boot();
