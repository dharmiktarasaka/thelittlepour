import * as THREE from 'three';

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawGoldFlakes(ctx, w, h, seed = 1) {
  ctx.fillStyle = '#D4AF5A';
  for (let i = 0; i < 28; i++) {
    const x = ((Math.sin(i * 19.3 + seed) * 0.5 + 0.5) * 0.78 + 0.11) * w;
    const y = ((Math.cos(i * 11.7 + seed) * 0.5 + 0.5) * 0.78 + 0.11) * h;
    const sz = 4 + (i % 5) * 2.5;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(i * 0.7);
    ctx.globalAlpha = 0.55 + (i % 3) * 0.15;
    ctx.fillRect(-sz / 2, -sz / 2, sz, sz * 0.8);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

function drawStar(ctx, cx, cy, spikes, outerR, innerR, color) {
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerR);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
    rot += step;
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

export function createProceduralCharmCanvas(flavor) {
  const w = 768;
  const h = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Soft resin base gradient
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, flavor.glow);
  grad.addColorStop(0.55, flavor.color);
  grad.addColorStop(1, flavor.deep);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle pearlescent swirl
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath();
  ctx.ellipse(w * 0.35, h * 0.32, 220, 140, -0.4, 0, Math.PI * 2);
  ctx.fill();

  drawGoldFlakes(ctx, w, h, flavor.id.length);

  if (flavor.id === 'starlight-sky') {
    drawStar(ctx, w * 0.5, h * 0.48, 5, 160, 70, 'rgba(255,255,255,0.88)');
    drawStar(ctx, w * 0.28, h * 0.26, 5, 42, 18, '#FFE994');
    drawStar(ctx, w * 0.72, h * 0.72, 5, 48, 20, '#FFE994');
    drawStar(ctx, w * 0.7, h * 0.28, 4, 30, 10, '#FFFFFF');
  } else if (flavor.id === 'buttercup-bear') {
    // Cute minimalist bear silhouette
    ctx.fillStyle = '#FFF5D6';
    ctx.beginPath();
    ctx.arc(w * 0.34, h * 0.35, 68, 0, Math.PI * 2);
    ctx.arc(w * 0.66, h * 0.35, 68, 0, Math.PI * 2);
    ctx.arc(w * 0.5, h * 0.5, 165, 0, Math.PI * 2);
    ctx.fill();

    // Ears inner
    ctx.fillStyle = '#E8A5AE';
    ctx.beginPath();
    ctx.arc(w * 0.34, h * 0.35, 34, 0, Math.PI * 2);
    ctx.arc(w * 0.66, h * 0.35, 34, 0, Math.PI * 2);
    ctx.fill();

    // Eyes & nose
    ctx.fillStyle = '#261F1B';
    ctx.beginPath();
    ctx.arc(w * 0.43, h * 0.48, 13, 0, Math.PI * 2);
    ctx.arc(w * 0.57, h * 0.48, 13, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#E6A0A8';
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.55, 22, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Glossy specular highlight top-left
  const shine = ctx.createRadialGradient(w * 0.26, h * 0.22, 10, w * 0.26, h * 0.22, 220);
  shine.addColorStop(0, 'rgba(255,255,255,0.62)');
  shine.addColorStop(0.5, 'rgba(255,255,255,0.12)');
  shine.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = shine;
  ctx.fillRect(0, 0, w, h);

  return canvas;
}

export function loadFlavorTexture(flavor) {
  return new Promise((resolve) => {
    if (!flavor.image) {
      const canvas = createProceduralCharmCanvas(flavor);
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      resolve({ texture: tex, cutoutUrl: canvas.toDataURL('image/png') });
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const w = 768;
      const h = 1024;
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');

      // Soft warm cream-blush backing matching the Little Pour palette
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, flavor.glow);
      bg.addColorStop(1, flavor.color);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Draw product image centered
      const scale = Math.min((w * 0.88) / img.width, (h * 0.88) / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);

      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;

      resolve({ texture: tex, cutoutUrl: flavor.image });
    };
    img.onerror = () => {
      const canvas = createProceduralCharmCanvas(flavor);
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      resolve({ texture: tex, cutoutUrl: canvas.toDataURL('image/png') });
    };
    img.src = flavor.image;
  });
}

export function createStudioEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x3a2f2b);

  const addPanel = (color, intensity, pos, scale) => {
    const geo = new THREE.PlaneGeometry(1, 1);
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos);
    mesh.scale.set(...scale);
    mesh.lookAt(0, 0, 0);
    envScene.add(mesh);
  };

  addPanel(0xfff8f0, 3.0, [4, 5, 6], [6, 8, 1]);
  addPanel(0xfbe4e8, 2.2, [-6, 2, 4], [5, 7, 1]);
  addPanel(0xffeec8, 1.9, [0, -5, 4], [8, 4, 1]);
  addPanel(0xffffff, 2.4, [0, 4, -6], [8, 5, 1]);

  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return rt.texture;
}
