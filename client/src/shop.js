import { FLAVORS } from './flavors.js';

export function initShop({ cutouts, audio, showToast, onSelectFlavor, onAskInquiry }) {
  const wallGrid = document.getElementById('wall-grid');
  const pickerGrid = document.getElementById('box-picker-grid');
  const traySlots = document.getElementById('tray-slots');
  const checkoutBtn = document.getElementById('checkout-btn');
  const checkoutLabel = document.getElementById('checkout-label');
  const basketDots = document.getElementById('basket-dots');

  const box = [];

  function renderWall() {
    wallGrid.innerHTML = '';
    FLAVORS.forEach((flavor, idx) => {
      const card = document.createElement('article');
      card.className = 'wall-card';
      card.style.setProperty('--card-bg', flavor.color);
      card.style.setProperty('--card-deep', flavor.deep);
      card.style.setProperty('--card-ink', flavor.cardText);

      card.innerHTML = `
        <h3 class="wall-card-title">${flavor.lines.join('<br>')}</h3>
        <div class="wall-card-visual">
          <div class="wall-ingredient-peek">${flavor.badge}</div>
          <img src="${cutouts[flavor.id]}" alt="${flavor.name}" loading="lazy" draggable="false" />
        </div>
        <div class="wall-card-foot">
          <button class="wall-inquiry-btn" type="button">Ask Inquiry</button>
          <button class="wall-add-btn" type="button" aria-label="Add ${flavor.name} to gift box">+</button>
        </div>
      `;

      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(700px) rotateY(${px * 12}deg) rotateX(${-py * 12}deg) translateY(-4px)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });

      card.querySelector('.wall-card-visual').addEventListener('click', () => {
        audio.playPop(380, 0.06);
        onSelectFlavor?.(idx);
      });

      card.querySelector('.wall-inquiry-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        onAskInquiry?.({ productName: flavor.name });
      });

      card.querySelector('.wall-add-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        addToBox(flavor);
      });

      wallGrid.appendChild(card);
    });
  }

  function renderPicker() {
    pickerGrid.innerHTML = '';
    FLAVORS.forEach((flavor) => {
      const count = box.filter((b) => b.id === flavor.id).length;
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = `picker-tile ${count > 0 ? 'has-items' : ''}`;
      tile.style.setProperty('--tile-color', flavor.color);

      tile.innerHTML = `
        <div class="picker-name">${flavor.lines.join(' ')}</div>
        <div class="picker-img-wrap">
          <img src="${cutouts[flavor.id]}" alt="${flavor.name}" draggable="false" />
        </div>
        <span class="picker-badge">${count > 0 ? count : '+'}</span>
      `;

      tile.addEventListener('click', () => addToBox(flavor));
      pickerGrid.appendChild(tile);
    });
  }

  function renderTray() {
    const slots = traySlots.querySelectorAll('.tray-slot');
    slots.forEach((slotEl, i) => {
      const item = box[i];
      if (item) {
        slotEl.classList.remove('is-empty');
        slotEl.innerHTML = `
          <img src="${cutouts[item.id]}" alt="${item.name}" draggable="false" />
          <button class="slot-remove" type="button" aria-label="Remove ${item.name}">×</button>
        `;
        slotEl.querySelector('.slot-remove').addEventListener('click', () => {
          audio.playPop(240, 0.06);
          box.splice(i, 1);
          syncUI();
        });
      } else {
        slotEl.classList.add('is-empty');
        slotEl.innerHTML = `<span>CHARM 0${i + 1}</span>`;
      }
    });

    const dots = basketDots.querySelectorAll('i');
    dots.forEach((dot, i) => {
      dot.classList.toggle('is-filled', i < box.length);
    });

    if (box.length === 3) {
      checkoutBtn.disabled = false;
      checkoutLabel.textContent = 'INQUIRE 3-PACK';
    } else {
      checkoutBtn.disabled = true;
      checkoutLabel.textContent = `PICK ${3 - box.length} MORE`;
    }
  }

  function addToBox(flavor) {
    if (box.length >= 3) {
      audio.playPop(200, 0.05);
      showToast('Your 3-Pack gift box is full! Remove a charm to swap.');
      return;
    }
    audio.playPop(460, 0.08);
    box.push(flavor);
    syncUI();
    showToast(`Added ${flavor.name} (${box.length}/3)`);
  }

  function syncUI() {
    renderPicker();
    renderTray();
  }

  checkoutBtn.addEventListener('click', () => {
    if (box.length < 3) return;
    const names = box.map((b) => b.name).join(' + ');
    onAskInquiry?.({
      productName: '3-Pack Custom Gift Box',
      customNote: `3-Pack Selection: ${names}`,
    });
  });

  renderWall();
  syncUI();
}
