// The real Booking app panel — adapted from circle-boats-main-'s live fleet
// modal + booking overlay (links.html / index.html), rewired to
// api-layer-unified's /api/apps/booking/* routes instead of that repo's
// site-data blob. Only renders once the "booking" app is actually
// installed (routes/apps/booking.js 403s otherwise) — replaces every prior
// "Booking — would render here" stub.

async function renderBookingPanel(container) {
  container.innerHTML = '<div class="panel">Loading booking…</div>';

  let resources, timeSlots, bookings;
  try {
    [{ resources }, { time_slots: timeSlots }, { bookings }] = await Promise.all([
      api('/api/apps/booking/resources'),
      api('/api/apps/booking/time-slots'),
      api('/api/apps/booking/bookings'),
    ]);
  } catch (e) {
    if (e.message.includes('not installed')) {
      container.innerHTML = `<div class="panel">Install the Booking app from the Apps tab to use this.</div>`;
      return;
    }
    throw e;
  }

  container.innerHTML = `
    <div class="panel">
      <h2>Resources</h2>
      ${resources.map(r => `
        <div class="row">
          <div>
            <strong>${r.name}</strong><div class="muted">${r.description}</div>
            ${r.booking_prices.length
              ? '<div class="muted">' + r.booking_prices.map(p => `$${p.price}`).join(' · ') + '</div>'
              : '<div class="muted">No prices set yet</div>'}
          </div>
        </div>
      `).join('') || '<p class="muted">No resources yet — add one below.</p>'}
      <div class="form-row">
        <input id="res-name" placeholder="Resource name (e.g. Single Kayak)">
        <input id="res-desc" placeholder="Description">
        <button id="add-resource">Add resource</button>
      </div>
    </div>

    <div class="panel" style="margin-top:16px;">
      <h2>Time Slots</h2>
      ${timeSlots.map(t => `<span class="pill">${t.name}</span>`).join('') || '<p class="muted">No time slots yet.</p>'}
      <div class="form-row">
        <input id="slot-name" placeholder="e.g. Half Day AM">
        <button id="add-slot">Add time slot</button>
      </div>
    </div>

    <div class="panel" style="margin-top:16px;">
      <h2>Bookings</h2>
      <table>
        <thead><tr><th>Date</th><th>Resource</th><th>Customer</th><th>Qty</th><th>Status</th></tr></thead>
        <tbody>
          ${bookings.map(b => `
            <tr>
              <td>${b.booking_date}</td>
              <td>${b.booking_resources?.name || b.resource_id}</td>
              <td>${b.customer_name}</td>
              <td>${b.qty}</td>
              <td>${b.status}</td>
            </tr>
          `).join('') || '<tr><td colspan="5" class="muted">No bookings yet.</td></tr>'}
        </tbody>
      </table>
    </div>
  `;

  container.querySelector('#add-resource').addEventListener('click', async () => {
    const name = document.getElementById('res-name').value.trim();
    const description = document.getElementById('res-desc').value.trim();
    if (!name) return;
    await api('/api/apps/booking/resources', { method: 'POST', body: JSON.stringify({ name, description }) });
    renderBookingPanel(container);
  });

  container.querySelector('#add-slot').addEventListener('click', async () => {
    const name = document.getElementById('slot-name').value.trim();
    if (!name) return;
    await api('/api/apps/booking/time-slots', { method: 'POST', body: JSON.stringify({ name }) });
    renderBookingPanel(container);
  });
}
