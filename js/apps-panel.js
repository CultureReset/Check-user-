// First-party apps only. Talks only to /api/apps/*. Does not import or call
// anything from js/connectors-panel.js — see api-layer-unified's README for
// why that separation is a requirement, not a style choice.

async function renderAppsPanel(container) {
  container.innerHTML = '<div class="panel">Loading apps…</div>';
  const [{ apps: catalog }, { apps: installed }] = await Promise.all([
    api('/api/apps/catalog'),
    api('/api/apps/installed'),
  ]);
  const installedIds = new Set(installed.map(a => a.id));

  container.innerHTML = `
    <div class="panel">
      <h2>Apps</h2>
      ${catalog.map(a => `
        <div class="row">
          <div><strong>${a.name}</strong><div class="muted">${a.description}</div></div>
          <button data-app="${a.id}" data-installed="${installedIds.has(a.id)}">
            ${installedIds.has(a.id) ? 'Uninstall' : 'Install'}
          </button>
        </div>
      `).join('') || '<p class="muted">No apps in the catalog yet — add one from the admin dashboard.</p>'}
    </div>
  `;

  container.querySelectorAll('button[data-app]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const appId = btn.getAttribute('data-app');
      const isInstalled = btn.getAttribute('data-installed') === 'true';
      await api(`/api/apps/${appId}/${isInstalled ? 'uninstall' : 'install'}`, { method: 'POST' });
      renderAppsPanel(container);
      renderNav();
    });
  });
}
