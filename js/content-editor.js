// Generic section editor + live preview, both driven by the same renderer
// and the same GET /api/content — so what's edited and what's previewed
// can never show different content by drifting apart.
//
// Sections with a fixed shape (hero, about) get a real edit form.
// Sections holding a list under data.items get rendered by shape detection
// (js/shapes.js, ported from Dashboards-users-) instead of a hardcoded
// per-type renderer — a "progress" section, a "price_list" section, or any
// future list-shaped section nobody's written a renderer for yet all get a
// sensible layout because the shape of the data decides it, not a lookup
// table of known section_types.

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
  const fixedRenderer = SECTION_RENDERERS[section.section_type];
  if (fixedRenderer) return fixedRenderer(section.data);

  const rows = Array.isArray(section.data?.items) ? section.data.items : null;
  if (!rows) return `<em>Unknown section type: ${escapeHtml(section.section_type)}</em>`;

  const columns = rows.length ? Object.keys(rows[0]) : [];

  const progress = detectProgress(rows, columns);
  if (progress) {
    return rows.map(r => {
      const raised = Number(r[progress.raised]) || 0;
      const target = Number(r[progress.target]) || 1;
      const pct = Math.min(100, Math.round((raised / target) * 100));
      const title = progress.title ? escapeHtml(r[progress.title] || '') : '';
      return `<div class="shape-progress">
        ${title ? `<div class="shape-progress-title">${title}</div>` : ''}
        <div class="shape-progress-track"><div class="shape-progress-fill" style="width:${pct}%"></div></div>
        <div class="shape-progress-label">$${raised.toLocaleString()} of $${target.toLocaleString()}</div>
      </div>`;
    }).join('');
  }

  const priceList = detectPriceList(rows, columns);
  if (priceList) {
    const groups = new Map();
    rows.forEach(r => {
      const kind = r[priceList.kind] || 'Other';
      if (!groups.has(kind)) groups.set(kind, []);
      groups.get(kind).push(r);
    });
    return [...groups.entries()].map(([kind, items]) => `
      <div class="shape-price-group">
        <div class="shape-price-kind">${escapeHtml(kind)}</div>
        ${items.map(i => `<div class="shape-price-row"><span>${escapeHtml(i[priceList.label] || '')}</span><span>$${i[priceList.amount]}</span></div>`).join('')}
      </div>
    `).join('');
  }

  // Fallback: a generic table using whatever reads as the title field.
  const titleField = pickTitleField(rows, columns);
  return `<table>${rows.map(r => `<tr><td>${escapeHtml(titleField ? r[titleField] : JSON.stringify(r))}</td></tr>`).join('')}</table>`;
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
          ${SECTION_FIELDS[s.section_type]
            ? `<button data-save="${s.id}">Save</button>`
            : `<div class="muted">List-shaped section — rendered by shape detection below, no form editor built for this type yet.</div>`}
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
