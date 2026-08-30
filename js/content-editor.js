// Generic section editor + live preview, both driven by the same renderer
// and the same GET /api/content — so what's edited and what's previewed
// can never show different content by drifting apart.

const SECTION_RENDERERS = {
  hero: (data) => `<h2>${escapeHtml(data.title || '')}</h2><p>${escapeHtml(data.subtitle || '')}</p>`,
  about: (data) => `<p>${escapeHtml(data.description || '')}</p>`,
};

const SECTION_FIELDS = {
  hero: ['title', 'subtitle'],
  about: ['description'],
};

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function renderSection(section) {
  const renderer = SECTION_RENDERERS[section.section_type];
  return renderer ? renderer(section.data) : `<em>Unknown section type: ${escapeHtml(section.section_type)}</em>`;
}

async function renderContentPanel(container) {
  container.innerHTML = '<div class="panel">Loading content…</div>';
  const { sections } = await api('/api/content');

  container.innerHTML = `
    <div class="panel">
      <h2>Content</h2>
      ${sections.map(s => `
        <div class="section-block" data-id="${s.id}">
          <label>${s.section_type}</label>
          ${(SECTION_FIELDS[s.section_type] || []).map(f => `
            <input data-field="${f}" value="${(s.data[f] || '').toString().replace(/"/g, '&quot;')}" placeholder="${f}">
          `).join('')}
          <button data-save="${s.id}">Save</button>
        </div>
      `).join('') || '<p class="muted">No content sections yet.</p>'}
    </div>
    <div class="preview">
      <div class="muted" style="text-transform:uppercase;font-size:11px;margin-bottom:8px;">Live preview</div>
      <div id="preview-body"></div>
    </div>
  `;

  const renderPreview = () => {
    document.getElementById('preview-body').innerHTML = sections.map(renderSection).join('');
  };
  renderPreview();

  container.querySelectorAll('button[data-save]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-save');
      const block = container.querySelector(`.section-block[data-id="${id}"]`);
      const data = {};
      block.querySelectorAll('input[data-field]').forEach(i => { data[i.getAttribute('data-field')] = i.value; });
      const { section } = await api(`/api/content/sections/${id}`, { method: 'PATCH', body: JSON.stringify(data) });
      const idx = sections.findIndex(s => s.id === id);
      sections[idx] = section;
      renderPreview();
    });
  });
}
