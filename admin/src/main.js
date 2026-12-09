import './style.css';

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const apiUrl = (path) => `${API_BASE}${path}`;

const dbStatusEl = document.getElementById('db-status');
const refreshBtn = document.getElementById('refresh-btn');
const ordersTbody = document.getElementById('orders-tbody');
const showingCount = document.getElementById('showing-count');
const subsList = document.getElementById('subs-list');
const subsCount = document.getElementById('subs-count');
const searchInput = document.getElementById('search-input');
const filterTabs = document.querySelectorAll('.tab-btn');
const toastEl = document.getElementById('toast');

let allOrders = [];
let allSubscribers = [];
let currentFilter = 'all';
let toastTimer = 0;

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2400);
}

function escapeHtml(str = '') {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

async function loadData() {
  try {
    const [healthRes, ordersRes, subsRes] = await Promise.all([
      fetch(apiUrl('/api/health')),
      fetch(apiUrl('/api/orders')),
      fetch(apiUrl('/api/subscribers')),
    ]);

    const health = await healthRes.json();
    const ordersData = await ordersRes.json();
    const subsData = await subsRes.json();

    if (health.ok && health.dbState === 'connected') {
      dbStatusEl.textContent = 'MONGODB CONNECTED';
      dbStatusEl.className = 'status-pill is-online';
    } else if (health.ok && health.dbState === 'local-fallback') {
      dbStatusEl.textContent = 'LOCAL DB (ATLAS IP BLOCKED)';
      dbStatusEl.className = 'status-pill is-online';
    } else {
      dbStatusEl.textContent = 'DB DISCONNECTED';
      dbStatusEl.className = 'status-pill is-offline';
    }

    if (ordersData.ok) allOrders = ordersData.orders;
    if (subsData.ok) allSubscribers = subsData.subscribers;

    renderStats();
    renderTable();
    renderSubscribers();
  } catch {
    dbStatusEl.textContent = 'SERVER OFFLINE';
    dbStatusEl.className = 'status-pill is-offline';
  }
}

function renderStats() {
  document.getElementById('stat-total').textContent = allOrders.length;
  document.getElementById('stat-inquiry').textContent = allOrders.filter((o) => o.status === 'inquiry').length;
  document.getElementById('stat-confirmed').textContent = allOrders.filter((o) => o.status === 'confirmed').length;
  document.getElementById('stat-completed').textContent = allOrders.filter((o) => o.status === 'completed').length;
  document.getElementById('stat-cancelled').textContent = allOrders.filter((o) => o.status === 'cancelled').length;
  document.getElementById('stat-subscribers').textContent = allSubscribers.length;
}

function renderTable() {
  const q = searchInput.value.trim().toLowerCase();
  const filtered = allOrders.filter((o) => {
    const matchesFilter = currentFilter === 'all' || o.status === currentFilter;
    if (!matchesFilter) return false;
    if (!q) return true;
    return [o.orderId, o.name, o.mobile, o.email, o.product, o.note]
      .filter(Boolean)
      .some((val) => val.toLowerCase().includes(q));
  });

  showingCount.textContent = `${filtered.length} ITEMS`;

  if (!filtered.length) {
    ordersTbody.innerHTML = `<tr><td colspan="7" class="empty-cell">No matching inquiries or orders found.</td></tr>`;
    return;
  }

  ordersTbody.innerHTML = filtered
    .map((o) => {
      const dateStr = o.createdAt ? new Date(o.createdAt).toLocaleString() : '—';
      const addressStr =
        o.mode === 'confirm' && o.address
          ? `${escapeHtml(o.address)}, ${escapeHtml(o.city)} - ${escapeHtml(o.pincode)}`
          : '<span class="muted">Inquiry only</span>';

      return `
      <tr>
        <td class="mono-tag"><strong>${escapeHtml(o.orderId)}</strong></td>
        <td><span class="badge badge-${escapeHtml(o.status)}">${escapeHtml(o.status)}</span></td>
        <td>
          <strong>${escapeHtml(o.name)}</strong>
          <div class="sub-line">${escapeHtml(o.mobile)}</div>
          <div class="sub-line">${escapeHtml(o.email)}</div>
        </td>
        <td>
          <strong>${escapeHtml(o.product)}</strong> × ${o.qty}
          ${o.note ? `<div class="sub-line">Note: ${escapeHtml(o.note)}</div>` : ''}
        </td>
        <td>${addressStr}</td>
        <td class="mono-tag muted">${dateStr}</td>
        <td>
          <div class="action-group">
            ${
              o.status !== 'confirmed' && o.status !== 'completed'
                ? `<button class="act-btn act-confirm" data-action="status" data-status="confirmed" data-id="${escapeHtml(o.orderId)}">Confirm</button>`
                : ''
            }
            ${
              o.status !== 'completed'
                ? `<button class="act-btn act-complete" data-action="status" data-status="completed" data-id="${escapeHtml(o.orderId)}">Complete</button>`
                : ''
            }
            ${
              o.status !== 'cancelled'
                ? `<button class="act-btn act-cancel" data-action="status" data-status="cancelled" data-id="${escapeHtml(o.orderId)}">Cancel</button>`
                : ''
            }
            <button class="act-btn" data-action="delete" data-id="${escapeHtml(o.orderId)}">Delete</button>
          </div>
        </td>
      </tr>
    `;
    })
    .join('');
}

function renderSubscribers() {
  subsCount.textContent = `${allSubscribers.length} EMAILS`;
  if (!allSubscribers.length) {
    subsList.innerHTML = '<span class="muted">No subscribers yet.</span>';
    return;
  }
  subsList.innerHTML = allSubscribers
    .map((s) => `<span class="sub-chip">${escapeHtml(s.email)}</span>`)
    .join('');
}

ordersTbody.addEventListener('click', async (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;
  const { action, id, status } = btn.dataset;

  try {
    if (action === 'status') {
      const res = await fetch(apiUrl(`/api/orders/${encodeURIComponent(id)}/status`), {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (data.ok) {
        allOrders = allOrders.map((o) => (o.orderId === id ? data.order : o));
        renderStats();
        renderTable();
        showToast(`Order ${id} marked ${status}.`);
      }
    } else if (action === 'delete') {
      const res = await fetch(apiUrl(`/api/orders/${encodeURIComponent(id)}`), { method: 'DELETE' });
      const data = await res.json();
      if (data.ok) {
        allOrders = allOrders.filter((o) => o.orderId !== id);
        renderStats();
        renderTable();
        showToast(`Deleted ${id}.`);
      }
    }
  } catch {
    showToast('Failed to update order.');
  }
});

filterTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    filterTabs.forEach((t) => t.classList.remove('is-active'));
    tab.classList.add('is-active');
    currentFilter = tab.dataset.filter;
    renderTable();
  });
});

searchInput.addEventListener('input', renderTable);
refreshBtn.addEventListener('click', () => {
  loadData();
  showToast('Refreshed from MongoDB.');
});

loadData();
setInterval(loadData, 15000);
