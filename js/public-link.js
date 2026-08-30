// Public, unauthenticated. Reads the tenant slug from the URL
// (public.html?slug=beachside-circle-boats), fetches GET /api/public/:slug,
// and renders it. No login, no Supabase client, no tenant token — this is
// the page a business's customers see, not the business's own dashboard.

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

async function loadPublicPage() {
  const card = document.getElementById('card');
  const slug = new URLSearchParams(window.location.search).get('slug');
  if (!slug) {
    card.innerHTML = '<div class="empty">No business specified — open this page as public.html?slug=your-business-slug</div>';
    return;
  }

  let data;
  try {
    const res = await fetch(`${window.PLATFORM_CONFIG.API_BASE}/api/public/${encodeURIComponent(slug)}`);
    if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || `${res.status}`);
    data = await res.json();
  } catch (e) {
    card.innerHTML = `<div class="empty">Could not load this page: ${escapeHtml(e.message)}</div>`;
    return;
  }

  const { tenant, profile, links } = data;
  const p = profile || {};

  const contactLines = [p.address, p.phone, p.email, p.hours].filter(Boolean).map(escapeHtml).join(' &middot; ');

  card.innerHTML = `
    ${p.photo_url ? `<img class="avatar" src="${p.photo_url}" alt="">` : ''}
    <div class="name">${escapeHtml(tenant.name)}</div>
    ${p.category ? `<div class="category">${escapeHtml(p.category)}</div>` : ''}
    ${p.description ? `<div class="description">${escapeHtml(p.description)}</div>` : ''}
    ${contactLines ? `<div class="contact">${contactLines}</div>` : ''}
    <div class="links">
      ${(links || []).filter(l => l.enabled !== false).map(l => `
        <a class="link-item" href="${l.url || '#'}" target="_blank" rel="noopener">${escapeHtml(l.label || l.url || '')}</a>
      `).join('') || '<div class="empty">No links added yet.</div>'}
    </div>
  `;
}

loadPublicPage();
