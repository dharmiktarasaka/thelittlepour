const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const apiUrl = (path) => `${API_BASE}${path}`;

const LOCAL_FALLBACK = [
  {
    id: 'reel-1',
    caption: 'Packaging your custom blush initial keychains with love ✨ @thelittlepour.in',
    media_type: 'VIDEO',
    media_url: '/insta/AQPPNspNifBU46I_nufZLyju0X-GuO1Z446tgD153Zvn3MMN6AukXGgq65RUqlXFQXqOlTsAMBehRMoSN0WOuEn_YWllUTkzr7bMSEs.mp4',
    thumbnail_url: '/products/kids-backpack.jpg',
    permalink: 'https://www.instagram.com/thelittlepour.in/',
    tag: 'PACKAGING SO GOOD',
  },
  {
    id: 'reel-2',
    caption: 'Blush Heart & Custom Initial "L" fresh out of the UV cure 🌸',
    media_type: 'VIDEO',
    media_url: '/insta/StorySaver.net-thelittlepour.in-Video-1798020112353.mp4',
    thumbnail_url: '/products/heart-blush.png',
    permalink: 'https://www.instagram.com/thelittlepour.in/',
    tag: 'THE LITTLE POUR FINDS',
  },
  {
    id: 'reel-3',
    caption: 'Pressed cherry blossom & gold leaf medallions ready for school bags 💛',
    media_type: 'IMAGE',
    thumbnail_url: '/products/blossom-disc.png',
    permalink: 'https://www.instagram.com/thelittlepour.in/',
    tag: 'HAND-POURED RESIN',
  },
  {
    id: 'reel-4',
    caption: 'Custom kid name tags & daisy meadow bookmarks made to order 🎀',
    media_type: 'IMAGE',
    thumbnail_url: '/products/daisy-bookmark.jpg',
    permalink: 'https://www.instagram.com/thelittlepour.in/',
    tag: '@THELITTLEPOUR.IN',
  },
];

export async function initReels({ audio }) {
  const grid = document.getElementById('reels-grid');
  const handleLink = document.getElementById('reels-handle-link');
  const modal = document.getElementById('reel-modal');
  const modalClose = document.getElementById('reel-modal-close');
  const modalMedia = document.getElementById('reel-modal-media');
  const modalCaption = document.getElementById('reel-modal-caption');
  const modalLink = document.getElementById('reel-modal-link');

  if (!grid) return;

  let reels = LOCAL_FALLBACK;
  let handle = 'thelittlepour.in';

  try {
    const res = await fetch(apiUrl('/api/instagram/reels'));
    const data = await res.json();
    if (data.ok && Array.isArray(data.reels) && data.reels.length) {
      reels = data.reels;
      if (data.handle) handle = data.handle;
    }
  } catch {
    // Use local fallback if server is unreachable
  }

  if (handleLink) {
    handleLink.href = `https://www.instagram.com/${handle}/`;
    handleLink.textContent = `@${handle.toUpperCase()} ON INSTAGRAM ↗`;
  }

  function openReel(reel) {
    audio?.playPop(440, 0.06);
    modalMedia.innerHTML = '';

    if (reel.media_type === 'VIDEO' && reel.media_url) {
      const video = document.createElement('video');
      video.src = reel.media_url;
      video.poster = reel.thumbnail_url || '';
      video.controls = true;
      video.autoplay = true;
      video.playsInline = true;
      video.loop = true;
      modalMedia.appendChild(video);
    } else {
      const img = document.createElement('img');
      img.src = reel.thumbnail_url || reel.media_url || '/products/kids-backpack.jpg';
      img.alt = reel.caption || 'The Little Pour Reel';
      modalMedia.appendChild(img);
    }

    modalCaption.textContent = reel.caption || `@${handle} — Handcrafted resin moments`;
    modalLink.href = reel.permalink || `https://www.instagram.com/${handle}/`;
    modal.hidden = false;
    modal.setAttribute('aria-hidden', 'false');
  }

  function closeReel() {
    modal.hidden = true;
    modal.setAttribute('aria-hidden', 'true');
    modalMedia.innerHTML = '';
  }

  modalClose?.addEventListener('click', closeReel);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeReel();
  });

  grid.innerHTML = '';
  reels.slice(0, 4).forEach((reel) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'reel-card';
    card.setAttribute('aria-label', reel.caption || 'Play Instagram Reel');

    const thumb = reel.thumbnail_url || reel.media_url || '/products/kids-backpack.jpg';
    const isVideo = reel.media_type === 'VIDEO' && reel.media_url;

    if (isVideo) {
      card.classList.add('is-playing');
      const video = document.createElement('video');
      video.src = reel.media_url;
      video.poster = thumb;
      video.muted = true;
      video.defaultMuted = true;
      video.autoplay = true;
      video.loop = true;
      video.playsInline = true;
      video.setAttribute('muted', '');
      video.setAttribute('autoplay', '');
      video.setAttribute('loop', '');
      video.setAttribute('playsinline', '');
      video.preload = 'auto';
      card.appendChild(video);
      video.play().catch(() => {});
    } else {
      const img = document.createElement('img');
      img.src = thumb;
      img.alt = reel.caption || 'Instagram Reel';
      img.loading = 'lazy';
      card.appendChild(img);
    }

    const overlay = document.createElement('div');
    overlay.innerHTML = `
      <div class="reel-scrim"></div>
      <span class="reel-play" aria-hidden="true">▶</span>
      <div class="reel-caption-bar">
        <span class="reel-tag mono-tag">${reel.tag || '@' + handle}</span>
      </div>
    `;
    while (overlay.firstElementChild) {
      card.appendChild(overlay.firstElementChild);
    }

    card.addEventListener('click', () => openReel(reel));
    grid.appendChild(card);
  });
}
