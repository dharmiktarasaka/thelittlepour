export function runPreloader(onReady) {
  const preloader = document.getElementById('preloader');
  const canvas = document.getElementById('preloader-canvas');
  const pctEl = document.getElementById('preloader-pct');
  const barEl = document.getElementById('preloader-bar-fill');
  const statusEl = document.getElementById('preloader-status');

  const ctx = canvas.getContext('2d');
  let w = (canvas.width = window.innerWidth);
  let h = (canvas.height = window.innerHeight);

  const onResize = () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  };
  window.addEventListener('resize', onResize);

  const flakes = Array.from({ length: 28 }, (_, i) => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: 8 + Math.random() * 14,
    vx: (Math.random() - 0.5) * 1.2,
    vy: -0.5 - Math.random() * 1.2,
    rot: Math.random() * Math.PI * 2,
    vrot: (Math.random() - 0.5) * 0.04,
    color: i % 3 === 0 ? '#E6BEC2' : i % 3 === 1 ? '#D4AF5A' : '#B5C2AE',
    alpha: 0.35 + (i % 4) * 0.14,
  }));

  let progress = 0;
  let targetProgress = 20;
  let burst = false;
  let rafId = 0;
  const startTime = performance.now();

  const statuses = [
    'POURING CRYSTAL RESIN...',
    'PLACING PRESSED PETALS...',
    'ADDING GOLD LEAF SPARKLE...',
    'READY TO SHINE',
  ];

  function draw(now) {
    const t = (now - startTime) * 0.001;
    progress += (targetProgress - progress) * 0.12;

    const displayPct = Math.min(100, Math.round(progress));
    pctEl.textContent = `${displayPct}%`;
    barEl.style.width = `${displayPct}%`;

    const sIdx = displayPct < 35 ? 0 : displayPct < 70 ? 1 : displayPct < 98 ? 2 : 3;
    statusEl.textContent = statuses[sIdx];

    ctx.clearRect(0, 0, w, h);

    for (const f of flakes) {
      f.x += f.vx + (burst ? (f.x - w / 2) * 0.08 : 0);
      f.y += f.vy + (burst ? (f.y - h / 2) * 0.08 : 0);
      f.rot += f.vrot;

      if (!burst && f.y < -40) {
        f.y = h + 40;
        f.x = Math.random() * w;
      }

      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rot);
      ctx.globalAlpha = f.alpha * (burst ? 0.45 : 1);
      ctx.fillStyle = f.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, f.r, f.r * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Center resin drop spinning
    ctx.save();
    ctx.translate(w / 2, h / 2 - 20);
    ctx.rotate(t * 1.1);
    const scale = burst ? 1.45 : 1 + Math.sin(t * 3) * 0.04;
    ctx.scale(scale, scale);

    const grad = ctx.createRadialGradient(-12, -12, 8, 0, 0, 56);
    grad.addColorStop(0, '#FFF8F2');
    grad.addColorStop(0.65, '#E6BEC2');
    grad.addColorStop(1, '#A4666B');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, 48, 0, Math.PI * 2);
    ctx.fill();

    // Gold flakes inside
    ctx.fillStyle = '#D4AF5A';
    for (let i = 0; i < Math.floor((displayPct / 100) * 16); i++) {
      const sx = Math.sin(i * 4.1) * 28;
      const sy = Math.cos(i * 6.3) * 28;
      ctx.fillRect(sx - 2, sy - 2, 4, 4);
    }
    ctx.restore();

    rafId = requestAnimationFrame(draw);
  }

  rafId = requestAnimationFrame(draw);

  return {
    setProgress(val) {
      targetProgress = Math.max(targetProgress, Math.min(100, val));
    },
    complete() {
      targetProgress = 100;
      setTimeout(() => {
        burst = true;
        preloader.classList.add('is-done');
        onReady?.();
        setTimeout(() => {
          cancelAnimationFrame(rafId);
          window.removeEventListener('resize', onResize);
          preloader.remove();
        }, 700);
      }, 280);
    },
  };
}
