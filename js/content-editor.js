// Generic section editor + live preview, both driven by the same renderer
// and the same GET /api/content — so what's edited and what's previewed
// can never show different content by drifting apart.
//
// Sections with a fixed shape (hero, about) get a real edit form.
// Sections holding a list under data.items get rendered by shape detection:
// js/shapes.js's detectProgress (from Dashboards-users-) for fundraising-
// style progress bars, and js/shape-engine.js's shapeOf (from cybercheck-web,
// the more general engine) for everything else — cards, price lists, tables,
// facts, prose, links, galleries. A handful of the shapes shapeOf can name
// (hours, faq, reviews, people, timeline, grouped) don't have a bespoke
// layout below yet and fall through to the generic table renderer — that's
// an honest gap, not a silent one.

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

function renderByShape(rows) {
  const { shape, profile: p } = shapeOf(rows);

  if (shape === 'pricelist') {
    const titleCol = p.col('title'), priceCol = p.col('price');
    return rows.map(r => `<div class="shape-price-row"><span>${escapeHtml(r[titleCol] || '')}</span><span>$${r[priceCol]}</span></div>`).join('');
  }
  if (shape === 'cards') {
    const titleCol = p.col('title'), bodyCol = p.col('body'), imageCol = p.col('image');
    return `<div class="shape-cards">${rows.map(r => `
      <div class="shape-card">
        ${imageCol && r[imageCol] ? `<img src="${r[imageCol]}" alt="">` : ''}
        ${titleCol ? `<strong>${escapeHtml(r[titleCol] || '')}</strong>` : ''}
        ${bodyCol ? `<p>${escapeHtml(r[bodyCol] || '')}</p>` : ''}
      </div>
    `).join('')}</div>`;
  }
  if (shape === 'gallery') {
    const imageCol = p.col('image');
    return `<div class="shape-gallery">${rows.map(r => `<img src="${r[imageCol]}" alt="">`).join('')}</div>`;
  }
  if (shape === 'facts') {
    const titleCol = p.col('title') || p.col('key');
    const valueCol = p.hasColumn('value') ? 'value' : p.col('body');
    return `<ul class="shape-facts">${rows.map(r => `<li>${escapeHtml(r[titleCol] || '')}${valueCol ? ': ' + escapeHtml(r[valueCol] || '') : ''}</li>`).join('')}</ul>`;
  }
  if (shape === 'links') {
    const titleCol = p.col('title'), linkCol = p.col('link');
    return rows.map(r => `<a class="shape-link-item" href="${r[linkCol] || '#'}" target="_blank" rel="noreferrer">${escapeHtml(r[titleCol] || r[linkCol] || '')}</a>`).join('');
  }
  if (shape === 'prose') {
    const bodyCol = p.col('body');
    return rows.map(r => `<p>${escapeHtml(r[bodyCol] || '')}</p>`).join('');
  }

  // table (and any shape without a bespoke layout above yet)
  const titleCol = p.col('title');
  return `<table>${rows.map(r => `<tr><td>${escapeHtml(titleCol ? r[titleCol] : JSON.stringify(r))}</td></tr>`).join('')}</table>`;
}

function renderSection(section) {
  const fixedRenderer = SECTION_RENDERERS[section.section_type];
  if (fixedRenderer) return fixedRenderer(section.data);

  const rows = Array.isArray(section.data?.items) ? section.data.items : null;
  if (!rows || !rows.length) return `<em>Unknown or empty section: ${escapeHtml(section.section_type)}</em>`;

  const columns = Object.keys(rows[0]);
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

  return renderByShape(rows);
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
