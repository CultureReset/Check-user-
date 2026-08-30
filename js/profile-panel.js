// A tenant editing their own directory listing — the data the public
// link-tree page (public.html) and Master-check's directory both read.
// One form, one PATCH /api/profile — the same "edit here, see it there"
// loop as the content editor, just for structured listing fields instead
// of free-form sections.

async function renderProfilePanel(container) {
  container.innerHTML = '<div class="panel">Loading profile…</div>';
  const { profile } = await api('/api/profile');

  const fields = [
    ['category', 'Category (e.g. Restaurant, Boat Rental)'],
    ['description', 'Description'],
    ['address', 'Address'],
    ['phone', 'Phone'],
    ['email', 'Email'],
    ['hours', 'Hours'],
    ['photo_url', 'Photo URL'],
  ];

  container.innerHTML = `
    <div class="panel">
      <h2>Directory Listing</h2>
      <p class="muted">This is what shows on your public link page and in the admin directory.</p>
      ${fields.map(([key, label]) => `
        <div style="margin-bottom:10px;">
          <label style="display:block;font-size:12px;color:#888;margin-bottom:4px;">${label}</label>
          <input data-field="${key}" value="${(profile[key] || '').toString().replace(/"/g, '&quot;')}" style="width:100%;padding:8px;border:1px solid #ddd;border-radius:6px;">
        </div>
      `).join('')}
      <button id="save-profile">Save</button>
      <span id="profile-saved" class="muted" style="margin-left:10px;"></span>
    </div>
  `;

  container.querySelector('#save-profile').addEventListener('click', async () => {
    const data = {};
    container.querySelectorAll('input[data-field]').forEach(i => { data[i.getAttribute('data-field')] = i.value; });
    await api('/api/profile', { method: 'PATCH', body: JSON.stringify(data) });
    document.getElementById('profile-saved').textContent = 'Saved.';
  });
}
