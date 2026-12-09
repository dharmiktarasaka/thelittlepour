import { FLAVORS } from './flavors.js';

export function initRack({ cutouts, audio, onTasteIt, onAskInquiry }) {
  const track = document.getElementById('rack-track');
  const ruler = document.getElementById('rack-ruler');
  const ticksWrap = document.getElementById('rack-ticks');
  const thumb = document.getElementById('rack-thumb');
  const readout = document.getElementById('rack-index-readout');

  let activeIdx = 0;

  track.innerHTML = '';
  FLAVORS.forEach((flavor, i) => {
    const item = document.createElement('div');
    item.className = 'rack-item';
    item.dataset.index = String(i);

    item.innerHTML = `
      <div class="rack-hook" aria-hidden="true"></div>
      <div class="rack-tag">
        <span>${flavor.index}</span>
        <i style="background:${flavor.color}"></i>
      </div>
      <div class="rack-bag-wrap">
        <img src="${cutouts[flavor.id]}" alt="${flavor.name}" draggable="false" />
      </div>
      <div class="rack-meta">
        <div class="mono-tag muted-tag">${flavor.index} / ${String(FLAVORS.length).padStart(2, '0')}</div>
        <div class="rack-flavor-name">${flavor.lines.join('<br>')}</div>
        <div class="rack-actions">
          <button class="rack-taste-btn" type="button">PREVIEW 3D</button>
          <button class="rack-inquiry-btn" type="button">ASK INQUIRY</button>
        </div>
      </div>
    `;

    const bagWrap = item.querySelector('.rack-bag-wrap');
    bagWrap.addEventListener('click', () => {
      audio.playPop(420, 0.07);
      bagWrap.classList.remove('is-spinning');
      void bagWrap.offsetWidth;
      bagWrap.classList.add('is-spinning');
    });

    item.querySelector('.rack-taste-btn').addEventListener('click', () => {
      audio.playPop(480, 0.08);
      onTasteIt?.(i);
    });

    item.querySelector('.rack-inquiry-btn').addEventListener('click', () => {
      onAskInquiry?.({ productName: flavor.name });
    });

    track.appendChild(item);
  });

  ticksWrap.innerHTML = '';
  for (let i = 0; i < 45; i++) {
    const tick = document.createElement('span');
    tick.className = i % 5 === 0 ? 'tick is-major' : 'tick';
    ticksWrap.appendChild(tick);
  }

  function updateReadout() {
    const maxScroll = Math.max(1, track.scrollWidth - track.clientWidth);
    const ratio = Math.max(0, Math.min(1, track.scrollLeft / maxScroll));
    thumb.style.left = `${ratio * 100}%`;

    activeIdx = Math.round(ratio * (FLAVORS.length - 1));
    readout.textContent = `${FLAVORS[activeIdx].index} / ${String(FLAVORS.length).padStart(2, '0')}`;
    ruler.setAttribute('aria-valuenow', String(activeIdx + 1));
  }

  track.addEventListener('scroll', updateReadout, { passive: true });

  let isDragging = false;
  let startX = 0;
  let startScroll = 0;

  track.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    isDragging = true;
    startX = e.clientX;
    startScroll = track.scrollLeft;
    track.setPointerCapture(e.pointerId);
  });
  track.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    track.scrollLeft = startScroll - (e.clientX - startX) * 1.25;
  });
  track.addEventListener('pointerup', () => {
    isDragging = false;
  });

  let scrubbing = false;
  function scrubTo(clientX) {
    const rect = ruler.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const maxScroll = Math.max(1, track.scrollWidth - track.clientWidth);
    track.scrollLeft = ratio * maxScroll;
  }

  ruler.addEventListener('pointerdown', (e) => {
    scrubbing = true;
    ruler.setPointerCapture(e.pointerId);
    scrubTo(e.clientX);
  });
  ruler.addEventListener('pointermove', (e) => {
    if (scrubbing) scrubTo(e.clientX);
  });
  ruler.addEventListener('pointerup', () => {
    scrubbing = false;
  });

  updateReadout();
}
