// Third-party connectors only. Talks only to /api/connectors/*. No shared
// function with js/apps-panel.js — a near-identical file, on purpose,
// rather than one generalized "installable thing" component.

async function renderConnectorsPanel(container) {
  container.innerHTML = '<div class="panel">Loading connectors…</div>';
  const [{ connectors: catalog }, { connectors: installed }] = await Promise.all([
    api('/api/connectors/catalog'),
    api('/api/connectors/installed'),
  ]);
  const installedById = new Map(installed.map(c => [c.id, c]));

  container.innerHTML = `
    <div class="panel">
      <h2>Connectors</h2>
      ${catalog.map(c => {
        const conn = installedById.get(c.id);
        return `
          <div class="row">
            <div><strong>${c.name}</strong><div class="muted">${c.description}${conn ? ` — ${conn.status}` : ''}</div></div>
            <button data-connector="${c.id}" data-connected="${!!conn}">
              ${conn ? 'Disconnect' : 'Connect'}
            </button>
          </div>
        `;
      }).join('') || '<p class="muted">No connectors in the catalog yet — add one from the admin dashboard.</p>'}
    </div>
  `;

  container.querySelectorAll('button[data-connector]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const connectorId = btn.getAttribute('data-connector');
      const isConnected = btn.getAttribute('data-connected') === 'true';
      await api(`/api/connectors/${connectorId}/${isConnected ? 'disconnect' : 'connect'}`, { method: 'POST' });
      renderConnectorsPanel(container);
      renderNav();
    });
  });
}
