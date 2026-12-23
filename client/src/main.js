import './style.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

import { FLAVORS, DEFAULT_FLAVOR_INDEX } from './flavors.js';
import { runPreloader } from './preloader.js';
import { createRingsBackground } from './rings.js';
import { createAudioEngine } from './audio.js';
import { createExperience } from './scene.js';
import { initShop } from './shop.js';
import { initRack } from './rack.js';
import { initInquiry } from './inquiry.js';
import { initChatbot } from './chatbot.js';
import { initReels } from './reels.js';

gsap.registerPlugin(ScrollTrigger);

const CHAPTERS = [
  {
    badge: '01',
    kicker: '— CHAPTER 01 — THE POUR',
    title: 'LITTLE GIFTS,<br />BIG SMILES',
    body: 'Each kids keychain starts with crystal-clear, kid-safe resin poured into smooth silicone molds so every edge feels soft in little hands.',
    bgNum: '1',
  },
  {
    badge: '02',
    kicker: '— CHAPTER 02 — PRESSED PETALS',
    title: 'REAL BLOOMS<br />&amp; BOTANICALS',
    body: 'Delicate pink sakura petals, baby’s breath, and sage leaves are hand-placed one by one with tweezers before the second clear layer.',
    bgNum: '2',
  },
  {
    badge: '03',
    kicker: '— CHAPTER 03 — GOLD LEAF',
    title: 'CUSTOM NAMES<br />&amp; INITIALS',
    body: 'Gleaming gold-foil letters, kid names, and shimmering flakes are suspended in the center so every backpack tag feels one-of-a-kind.',
    bgNum: '3',
  },
  {
    badge: '04',
    kicker: '— CHAPTER 04 — UV CURE',
    title: 'BACKPACK<br />READY SHINE',
    body: 'Cured to a glass-like finish and fitted with a sturdy gold keyring clasp—built for school bags, pencil cases, and birthday gifting.',
    bgNum: '4',
  },
];

const toastEl = document.getElementById('toast');
let toastTimer = 0;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2400);
}

const lenis = new Lenis({
  duration: 1.15,
  smoothWheel: true,
});
lenis.stop();
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);

const preloader = runPreloader(() => {
  lenis.start();
  gsap.from('.hero-title, .hero-controls, .hero-index', {
    y: 26,
    opacity: 0,
    duration: 0.75,
    stagger: 0.08,
    ease: 'power3.out',
  });
});

const audio = createAudioEngine();
const rings = createRingsBackground(document.getElementById('rings-canvas'));

async function boot() {
  const experience = await createExperience(document.getElementById('webgl-canvas'), (pct) => {
    preloader.setProgress(pct);
  });

  let activeIndex = DEFAULT_FLAVOR_INDEX;
  let autoplay = true;
  let autoplayTimer = 0;

  const heroTitle = document.getElementById('hero-title');
  const heroSub = document.getElementById('hero-sub');
  const heroIndex = document.getElementById('hero-index');
  const autoplayBtn = document.getElementById('autoplay-btn');
  const autoplayIcon = document.getElementById('autoplay-icon');

  function applyFlavor(index, animateTitle = true) {
    activeIndex = ((index % FLAVORS.length) + FLAVORS.length) % FLAVORS.length;
    const flavor = FLAVORS[activeIndex];

    document.documentElement.style.setProperty('--flavor-color', flavor.color);
    document.documentElement.style.setProperty('--flavor-deep', flavor.deep);
    document.documentElement.style.setProperty('--flavor-glow', flavor.glow);
    document.documentElement.style.setProperty('--flavor-ink', flavor.ink);

    rings.setFlavor(flavor);
    experience.setActiveFlavor(activeIndex);

    heroTitle.innerHTML = flavor.lines.map((l) => `<span class="title-line">${l}</span>`).join('');
    heroSub.textContent = flavor.subtitle;
    heroIndex.textContent = flavor.index;

    if (animateTitle) {
      gsap.fromTo(
        '.title-line',
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.42, stagger: 0.06, ease: 'power3.out' }
      );
    }
  }

  function stepFlavor(delta) {
    audio.playPop(delta > 0 ? 360 : 300, 0.06);
    applyFlavor(activeIndex + delta);
    resetAutoplay();
  }

  function resetAutoplay() {
    clearInterval(autoplayTimer);
    if (autoplay) {
      autoplayTimer = setInterval(() => {
        applyFlavor(activeIndex + 1);
      }, 4200);
    }
  }

  document.getElementById('hero-prev').addEventListener('click', () => stepFlavor(-1));
  document.getElementById('hero-next').addEventListener('click', () => stepFlavor(1));

  autoplayBtn.addEventListener('click', () => {
    autoplay = !autoplay;
    autoplayBtn.setAttribute('aria-pressed', String(autoplay));
    autoplayIcon.textContent = autoplay ? 'II' : '▶';
    resetAutoplay();
  });

  const dragZone = document.getElementById('hero-drag-zone');
  let dragStartX = 0;
  let isDraggingHero = false;
  let movedHero = false;

  dragZone.addEventListener('pointerdown', (e) => {
    isDraggingHero = true;
    movedHero = false;
    dragStartX = e.clientX;
    dragZone.setPointerCapture(e.pointerId);
  });

  dragZone.addEventListener('pointermove', (e) => {
    experience.state.pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
    experience.state.pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
    if (!isDraggingHero) return;
    const dx = e.clientX - dragStartX;
    if (Math.abs(dx) > 8) movedHero = true;
    experience.state.dragOffset = -dx / 240;
  });

  dragZone.addEventListener('pointerup', (e) => {
    if (!isDraggingHero) return;
    isDraggingHero = false;
    const dx = e.clientX - dragStartX;
    experience.state.dragOffset = 0;

    if (!movedHero) {
      experience.state.zoomed = !experience.state.zoomed;
      audio.playPop(experience.state.zoomed ? 480 : 320, 0.07);
    } else if (Math.abs(dx) > 48) {
      stepFlavor(dx < 0 ? 1 : -1);
    }
  });

  const chapterBadge = document.getElementById('chapter-badge');
  const chapterLineFill = document.getElementById('chapter-line-fill');
  const chapterKicker = document.getElementById('chapter-kicker');
  const chapterTitle = document.getElementById('chapter-title');
  const chapterBody = document.getElementById('chapter-body');
  const insideBgNum = document.getElementById('inside-bg-number');
  const railItems = document.querySelectorAll('.rail-item');
  const hotspots = document.querySelectorAll('.hotspot');

  let currentChapter = -1;
  function setChapter(idx) {
    if (idx === currentChapter) return;
    currentChapter = idx;
    const ch = CHAPTERS[idx];
    chapterBadge.textContent = ch.badge;
    chapterLineFill.style.width = `${((idx + 1) / 4) * 100}%`;
    chapterKicker.textContent = ch.kicker;
    chapterTitle.innerHTML = ch.title;
    chapterBody.textContent = ch.body;
    insideBgNum.textContent = ch.bgNum;

    railItems.forEach((btn, i) => btn.classList.toggle('is-active', i === idx));
    hotspots.forEach((hs) => {
      hs.style.opacity = idx === 0 ? '1' : '0';
    });
  }

  railItems.forEach((btn, i) => {
    btn.addEventListener('click', () => {
      const insideEl = document.getElementById('inside');
      const top = insideEl.offsetTop + (i / 4) * (insideEl.offsetHeight - window.innerHeight);
      lenis.scrollTo(top);
    });
  });

  ScrollTrigger.create({
    trigger: '#inside',
    start: 'top bottom',
    end: 'top top',
    scrub: true,
    onUpdate: (self) => {
      experience.state.storyFactor = self.progress;
    },
  });

  ScrollTrigger.create({
    trigger: '#inside',
    start: 'top top',
    end: 'bottom bottom',
    scrub: true,
    onUpdate: (self) => {
      experience.state.storyFactor = 1;
      experience.state.storyProgress = self.progress;
      const chIdx = Math.min(3, Math.floor(self.progress * 4));
      setChapter(chIdx);
    },
  });

  ScrollTrigger.create({
    trigger: '#storm',
    start: 'top bottom',
    end: 'bottom top',
    scrub: true,
    onUpdate: (self) => {
      experience.state.storyFactor = Math.max(0, 1 - self.progress * 2.4);
      experience.state.heroVisibility = 0;
      experience.state.stormFactor = Math.sin(self.progress * Math.PI) * 0.7;
    },
  });

  ScrollTrigger.create({
    trigger: '#hero',
    start: 'top top',
    end: 'bottom top',
    scrub: true,
    onUpdate: (self) => {
      experience.state.heroVisibility = 1 - self.progress;
    },
  });

  const topbar = document.getElementById('topbar');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = ['hero', 'inside', 'shop', 'range', 'qa', 'join'];

  sections.forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    ScrollTrigger.create({
      trigger: el,
      start: 'top 45%',
      end: 'bottom 45%',
      onEnter: () => setActiveNav(id, el.dataset.theme),
      onEnterBack: () => setActiveNav(id, el.dataset.theme),
    });
  });

  function setActiveNav(id, theme) {
    navLinks.forEach((a) => a.classList.toggle('is-active', a.dataset.section === id));
    topbar.classList.toggle('is-light', theme === 'light');
  }

  document.querySelectorAll('a[data-section], a[data-nav]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const target = a.getAttribute('href');
      if (target && target.startsWith('#')) {
        e.preventDefault();
        lenis.scrollTo(target);
      }
    });
  });

  document.getElementById('basket-btn').addEventListener('click', () => {
    lenis.scrollTo('#build-box');
  });

  const audioBtn = document.getElementById('audio-toggle');
  const audioLabel = document.getElementById('audio-label');
  audioBtn.addEventListener('click', () => {
    const on = audio.toggle();
    audioBtn.setAttribute('aria-pressed', String(on));
    audioLabel.textContent = on ? 'ON' : 'OFF';
  });

  const inquiry = initInquiry({ audio, showToast });

  initChatbot({
    audio,
    onOpenInquiry: (opts) => inquiry.openModal(opts),
    onScrollTo: (target) => lenis.scrollTo(target),
  });

  initReels({ audio });

  initShop({
    cutouts: experience.cutouts,
    audio,
    showToast,
    onSelectFlavor: (idx) => {
      applyFlavor(idx);
      lenis.scrollTo('#hero');
    },
    onAskInquiry: (opts) => inquiry.openModal(opts),
  });

  initRack({
    cutouts: experience.cutouts,
    audio,
    onTasteIt: (idx) => {
      applyFlavor(idx);
      lenis.scrollTo('#hero');
    },
    onAskInquiry: (opts) => inquiry.openModal(opts),
  });

  const joinForm = document.getElementById('join-form');
  const joinFeedback = document.getElementById('join-feedback');
  joinForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('join-email').value.trim();
    if (!email) return;
    try {
      const apiBase = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
      const res = await fetch(`${apiBase}/api/subscribers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Failed');
      audio.playPop(520, 0.08);
      joinFeedback.textContent = `SAVED — WE'LL EMAIL ${email.toUpperCase()}`;
      joinForm.reset();
    } catch {
      joinFeedback.textContent = 'COULD NOT SAVE EMAIL — CHECK SERVER';
    }
  });

  applyFlavor(DEFAULT_FLAVOR_INDEX, false);
  setChapter(0);
  setActiveNav('hero', 'light');
  resetAutoplay();

  function animate(now) {
    rings.render(now);
    experience.tick();
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);

  preloader.complete();
}

boot();
