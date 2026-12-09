export function createRingsBackground(canvas) {
  const ctx = canvas.getContext('2d');
  let w = 0;
  let h = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  let currentColor = '#E6BEC2';
  let currentGlow = '#F6F1EA';
  let prevColor = '#E6BEC2';
  let prevGlow = '#F6F1EA';
  let blend = 1;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
  }

  resize();
  window.addEventListener('resize', resize);

  function setFlavor(flavor) {
    prevColor = currentColor;
    prevGlow = currentGlow;
    currentColor = flavor.color;
    currentGlow = flavor.glow;
    blend = 0;
  }

  function hexToRgb(hex) {
    const clean = hex.replace('#', '');
    const num = parseInt(clean, 16);
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }

  function lerpColor(c1, c2, t) {
    const [r1, g1, b1] = hexToRgb(c1);
    const [r2, g2, b2] = hexToRgb(c2);
    const r = Math.round(r1 + (r2 - r1) * t);
    const g = Math.round(g1 + (g2 - g1) * t);
    const b = Math.round(b1 + (b2 - b1) * t);
    return `rgb(${r}, ${g}, ${b})`;
  }

  function render(time) {
    blend = Math.min(1, blend + 0.045);

    ctx.save();
    ctx.scale(dpr, dpr);

    const cx = w * 0.5;
    const cy = h * 0.5;
    const maxR = Math.hypot(w, h) * 0.72;

    const softCream = '#F6F1EA';
    const ringTint = lerpColor(prevColor, currentColor, blend);
    const ringGlow = lerpColor(prevGlow, currentGlow, blend);

    ctx.fillStyle = softCream;
    ctx.fillRect(0, 0, w, h);

    // Gentle pastel concentric rings
    const ringCount = 7;
    const pulse = Math.sin(time * 0.0012) * 8;

    for (let i = ringCount; i >= 1; i--) {
      const radius = (maxR / ringCount) * i + pulse;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(10, radius), 0, Math.PI * 2);
      ctx.fillStyle = i % 2 === 0 ? ringGlow : ringTint;
      ctx.globalAlpha = i % 2 === 0 ? 0.55 : 0.38;
      ctx.fill();
    }

    // Warm cream edge vignette
    const vig = ctx.createRadialGradient(cx, cy, maxR * 0.2, cx, cy, maxR);
    vig.addColorStop(0, 'rgba(246,241,234,0)');
    vig.addColorStop(1, 'rgba(235,225,212,0.72)');
    ctx.globalAlpha = 1;
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    ctx.restore();
  }

  return { setFlavor, render };
}
