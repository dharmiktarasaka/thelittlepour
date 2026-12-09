import { FLAVORS } from './flavors.js';

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const apiUrl = (path) => `${API_BASE}${path}`;

export function initInquiry({ audio, showToast }) {
  const modal = document.getElementById('inquiry-modal');
  const closeBtn = document.getElementById('inquiry-close');
  const form = document.getElementById('inquiry-form');
  const nameInput = document.getElementById('inq-name');
  const mobileInput = document.getElementById('inq-mobile');
  const emailInput = document.getElementById('inq-email');
  const productSelect = document.getElementById('inq-product');
  const qtyInput = document.getElementById('inq-qty');
  const noteInput = document.getElementById('inq-note');
  const addressSection = document.getElementById('address-section');
  const addressInput = document.getElementById('inq-address');
  const cityInput = document.getElementById('inq-city');
  const pincodeInput = document.getElementById('inq-pincode');
  const submitBtn = document.getElementById('inq-submit-btn');
  const modeRadios = form.querySelectorAll('input[name="orderMode"]');

  async function parseJsonResponse(res) {
    const text = await res.text();
    try {
      return JSON.parse(text);
    } catch {
      throw new Error(`Server returned non-JSON response (${res.status}). Make sure backend is running on port 5000.`);
    }
  }

  const ordersDrawer = document.getElementById('orders-drawer');
  const ordersBtn = document.getElementById('orders-btn');
  const ordersClose = document.getElementById('orders-close');
  const ordersList = document.getElementById('orders-list');
  const ordersCount = document.getElementById('orders-count');
  const clearOrdersBtn = document.getElementById('clear-orders-btn');
  const newInquiryFromDrawer = document.getElementById('new-inquiry-from-drawer');

  let cachedOrders = [];

  // Populate select options
  productSelect.innerHTML = '';
  FLAVORS.forEach((f) => {
    const opt = document.createElement('option');
    opt.value = f.name;
    opt.textContent = `${f.index} — ${f.name}`;
    productSelect.appendChild(opt);
  });

  const boxOpt = document.createElement('option');
  boxOpt.value = '3-Pack Custom Gift Box';
  boxOpt.textContent = '3-Pack Custom Gift Box';
  productSelect.appendChild(boxOpt);

  const partyOpt = document.createElement('option');
  partyOpt.value = 'Birthday Party Favor Set';
  partyOpt.textContent = 'Birthday Party Favor Set (Bulk)';
  productSelect.appendChild(partyOpt);

  async function fetchOrders() {
    try {
      const res = await fetch(apiUrl('/api/orders'));
      const data = await parseJsonResponse(res);
      if (data.ok) {
        cachedOrders = data.orders;
      }
    } catch {
      // Keep cachedOrders if server is offline
    }
    renderOrders();
  }

  function syncModeUI() {
    const mode = form.querySelector('input[name="orderMode"]:checked').value;
    const isConfirm = mode === 'confirm';
    addressSection.hidden = !isConfirm;
    addressInput.required = isConfirm;
    cityInput.required = isConfirm;
    pincodeInput.required = isConfirm;
    submitBtn.textContent = isConfirm ? 'Confirm Order' : 'Send Inquiry';
  }

  modeRadios.forEach((r) => r.addEventListener('change', syncModeUI));

  function openModal({ productName = null, customNote = '', mode = 'inquiry' } = {}) {
    if (productName) {
      const match = Array.from(productSelect.options).find((o) => o.value === productName);
      if (match) productSelect.value = productName;
    }
    if (customNote) noteInput.value = customNote;

    const radio = form.querySelector(`input[name="orderMode"][value="${mode}"]`);
    if (radio) radio.checked = true;
    syncModeUI();

    modal.hidden = false;
    modal.setAttribute('aria-hidden', 'false');
    audio.playPop(420, 0.06);
  }

  function closeModal() {
    modal.hidden = true;
    modal.setAttribute('aria-hidden', 'true');
  }

  function openDrawer() {
    fetchOrders();
    ordersDrawer.hidden = false;
    ordersDrawer.setAttribute('aria-hidden', 'false');
    audio.playPop(380, 0.06);
  }

  function closeDrawer() {
    ordersDrawer.hidden = true;
    ordersDrawer.setAttribute('aria-hidden', 'true');
  }

  function renderOrders() {
    ordersCount.textContent = String(cachedOrders.length);

    if (!cachedOrders.length) {
      ordersList.innerHTML = `
        <div class="orders-empty">
          <p>No inquiries or orders yet.</p>
          <span class="mono-tag muted-tag">Click "Ask Inquiry" on any charm to get started.</span>
        </div>
      `;
      return;
    }

    ordersList.innerHTML = cachedOrders
      .map((o) => {
        const isCancelled = o.status === 'cancelled';
        const isConfirmed = o.status === 'confirmed';
        const badgeClass = isCancelled ? 'is-cancelled' : isConfirmed ? 'is-confirmed' : 'is-inquiry';
        const badgeLabel = isCancelled ? 'CANCELLED' : isConfirmed ? 'CONFIRMED ORDER' : 'INQUIRY';
        const dateStr = o.createdAt ? new Date(o.createdAt).toLocaleString() : '';

        return `
      <div class="order-card ${isCancelled ? 'is-cancelled' : ''}">
        <div class="order-card-top">
          <span class="order-id mono-tag">${o.orderId}</span>
          <span class="order-badge ${badgeClass}">${badgeLabel}</span>
        </div>
        <h4 class="order-product">${o.product} <small>× ${o.qty}</small></h4>
        ${o.note ? `<div class="order-meta">Note: ${o.note}</div>` : ''}
        <div class="order-meta">Customer: ${o.name} • ${o.mobile}</div>
        <div class="order-meta">Email: ${o.email}</div>
        ${
          o.mode === 'confirm'
            ? `<div class="order-address">Deliver to: ${o.address}, ${o.city} - ${o.pincode}</div>`
            : ''
        }
        <div class="order-card-foot">
          <span class="order-time mono-tag muted-tag">${dateStr}</span>
          <div class="order-actions">
            ${
              isCancelled
                ? `<button class="order-remove-btn" type="button" data-action="remove" data-id="${o.orderId}">Remove</button>`
                : `<button class="order-cancel-btn" type="button" data-action="cancel" data-id="${o.orderId}">Cancel Order</button>`
            }
          </div>
        </div>
      </div>
    `;
      })
      .join('');
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const mode = form.querySelector('input[name="orderMode"]:checked').value;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Saving...';

    try {
      const res = await fetch(apiUrl('/api/orders'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          name: nameInput.value.trim(),
          mobile: mobileInput.value.trim(),
          email: emailInput.value.trim(),
          product: productSelect.value,
          qty: Number(qtyInput.value) || 1,
          note: noteInput.value.trim(),
          address: addressInput.value.trim(),
          city: cityInput.value.trim(),
          pincode: pincodeInput.value.trim(),
        }),
      });
      const data = await parseJsonResponse(res);
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Could not save order.');
      }

      cachedOrders.unshift(data.order);
      audio.playPop(540, 0.09);
      form.reset();
      closeModal();
      renderOrders();
      openDrawer();
      showToast(
        mode === 'confirm'
          ? `Order ${data.order.orderId} confirmed!`
          : `Inquiry ${data.order.orderId} saved!`
      );
    } catch (err) {
      showToast(err.message || 'Server error. Please try again.');
    } finally {
      submitBtn.disabled = false;
      syncModeUI();
    }
  });

  ordersList.addEventListener('click', async (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const { action, id } = btn.dataset;

    try {
      if (action === 'cancel') {
        const res = await fetch(apiUrl(`/api/orders/${encodeURIComponent(id)}/cancel`), { method: 'PATCH' });
        const data = await res.json();
        if (data.ok) {
          cachedOrders = cachedOrders.map((o) => (o.orderId === id ? data.order : o));
          renderOrders();
          audio.playPop(240, 0.07);
          showToast(`Order ${id} cancelled.`);
        }
      } else if (action === 'remove') {
        const res = await fetch(apiUrl(`/api/orders/${encodeURIComponent(id)}`), { method: 'DELETE' });
        const data = await res.json();
        if (data.ok) {
          cachedOrders = cachedOrders.filter((o) => o.orderId !== id);
          renderOrders();
          audio.playPop(220, 0.05);
          showToast(`Removed ${id}.`);
        }
      }
    } catch {
      showToast('Could not update order on server.');
    }
  });

  closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  ordersBtn.addEventListener('click', openDrawer);
  ordersClose.addEventListener('click', closeDrawer);
  ordersDrawer.addEventListener('click', (e) => {
    if (e.target === ordersDrawer) closeDrawer();
  });

  newInquiryFromDrawer.addEventListener('click', () => {
    closeDrawer();
    openModal();
  });

  clearOrdersBtn.addEventListener('click', async () => {
    try {
      const res = await fetch(apiUrl('/api/orders'), { method: 'DELETE' });
      const data = await res.json();
      if (data.ok) {
        cachedOrders = [];
        renderOrders();
        showToast('Cleared all inquiries & orders.');
      }
    } catch {
      showToast('Could not clear orders.');
    }
  });

  document.getElementById('open-inquiry-btn')?.addEventListener('click', () => {
    openModal();
  });

  fetchOrders();

  return { openModal, openDrawer };
}
