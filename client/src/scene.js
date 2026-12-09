import * as THREE from 'three';
import { FLAVORS, DEFAULT_FLAVOR_INDEX } from './flavors.js';
import { loadFlavorTexture, createStudioEnvMap } from './textures.js';
import { createCharmMesh, createPetalGeometry } from './bag.js';
import { createIngredientCluster } from './ingredients.js';

function wrapOffset(diff, total) {
  let d = diff % total;
  if (d > total / 2) d -= total;
  if (d < -total / 2) d += total;
  return d;
}

export async function createExperience(canvas, onAssetProgress) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;

  const scene = new THREE.Scene();
  scene.environment = createStudioEnvMap(renderer);

  const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0.15, 8.4);

  const ambient = new THREE.AmbientLight(0xfff8f2, 0.8);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xfff7ee, 1.85);
  keyLight.position.set(4, 5, 6);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xf6d5da, 1.25);
  rimLight.position.set(-5, 2, -4);
  scene.add(rimLight);

  const charmMeshes = [];
  const cutouts = {};

  let loadedCount = 0;
  const loadedAssets = await Promise.all(
    FLAVORS.map(async (flavor) => {
      const res = await loadFlavorTexture(flavor);
      loadedCount++;
      onAssetProgress?.(Math.round((loadedCount / FLAVORS.length) * 100));
      return { flavor, ...res };
    })
  );

  loadedAssets.forEach(({ flavor, texture, cutoutUrl }) => {
    const mesh = createCharmMesh(texture, flavor);
    scene.add(mesh);
    charmMeshes.push(mesh);
    cutouts[flavor.id] = cutoutUrl;
  });

  // Floating botanical petals / sparkles around active charm
  const ingredients = createIngredientCluster();
  scene.add(ingredients.group);
  ingredients.setFlavorTheme(FLAVORS[DEFAULT_FLAVOR_INDEX]);

  // Ambient floating petals during story & storm
  const petalGeo = createPetalGeometry();
  const petalMat = new THREE.MeshStandardMaterial({
    color: 0xf4cdd2,
    roughness: 0.35,
    metalness: 0.1,
    side: THREE.DoubleSide,
  });

  const petals = Array.from({ length: 28 }, (_, i) => {
    const m = new THREE.Mesh(petalGeo, petalMat);
    const angle = (i / 28) * Math.PI * 2;
    m.userData = {
      baseX: (Math.random() - 0.5) * 9.5,
      baseY: (Math.random() - 0.5) * 5.4,
      baseZ: -1.5 + Math.random() * 3.5,
      speed: 0.55 + Math.random() * 0.8,
      phase: angle,
      scale: 0.55 + Math.random() * 0.65,
    };
    m.scale.setScalar(m.userData.scale);
    scene.add(m);
    return m;
  });

  const state = {
    activeIndex: DEFAULT_FLAVOR_INDEX,
    dragOffset: 0,
    zoomed: false,
    heroVisibility: 1,
    storyFactor: 0,
    storyProgress: 0,
    stormFactor: 0,
    pointerX: 0,
    pointerY: 0,
  };

  function setActiveFlavor(index) {
    state.activeIndex = ((index % FLAVORS.length) + FLAVORS.length) % FLAVORS.length;
    ingredients.setFlavorTheme(FLAVORS[state.activeIndex]);
  }

  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', resize);

  const clock = new THREE.Clock();

  function tick() {
    const t = clock.getElapsedTime();
    const isNarrow = window.innerWidth < 768;
    const arcRadiusX = isNarrow ? 1.55 : 2.15;

    charmMeshes.forEach((charm, i) => {
      const rawOffset = wrapOffset(i - state.activeIndex + state.dragOffset, FLAVORS.length);
      const absOff = Math.abs(rawOffset);

      const heroX = rawOffset * arcRadiusX;
      const heroY = -Math.pow(absOff, 1.5) * 0.08 + Math.sin(t * 1.5 + i) * 0.05;
      const heroZ = -Math.pow(absOff, 1.35) * 0.95 + (absOff < 0.4 && state.zoomed ? 1.15 : 0);
      const heroScale = Math.max(0.45, 1.02 - absOff * 0.17) * (absOff < 0.4 && state.zoomed ? 1.15 : 1);
      const heroRotY = -rawOffset * 0.22 + (absOff < 0.4 ? state.pointerX * 0.3 : 0);
      const heroRotX = absOff < 0.4 ? -state.pointerY * 0.16 : 0;
      const heroRotZ = -rawOffset * 0.05;

      const isCenter = i === state.activeIndex;
      const storyX = isCenter ? (isNarrow ? 0 : 1.75) : rawOffset * 6;
      const storyY = isCenter ? Math.sin(t * 1.2) * 0.06 : -8;
      const storyZ = isCenter ? 1.1 - Math.sin(state.storyProgress * Math.PI) * 0.42 : -6;
      const storyScale = isCenter ? (isNarrow ? 0.9 : 1.08) : 0.01;
      const storyRotY = isCenter
        ? -0.25 + state.storyProgress * Math.PI * 2.1 + state.pointerX * 0.2
        : 0;
      const storyRotZ = isCenter ? -0.1 + Math.sin(state.storyProgress * Math.PI * 2) * 0.14 : 0;

      const sf = state.storyFactor;
      const targetX = THREE.MathUtils.lerp(heroX, storyX, sf);
      const targetY = THREE.MathUtils.lerp(heroY, storyY, sf) + (1 - state.heroVisibility) * (1 - sf) * 6.5;
      const targetZ = THREE.MathUtils.lerp(heroZ, storyZ, sf);
      const targetScale = THREE.MathUtils.lerp(heroScale, storyScale, sf);

      charm.position.x = THREE.MathUtils.lerp(charm.position.x, targetX, 0.1);
      charm.position.y = THREE.MathUtils.lerp(charm.position.y, targetY, 0.1);
      charm.position.z = THREE.MathUtils.lerp(charm.position.z, targetZ, 0.1);

      const s = THREE.MathUtils.lerp(charm.scale.x, targetScale, 0.12);
      charm.scale.setScalar(s);

      charm.rotation.x = THREE.MathUtils.lerp(charm.rotation.x, THREE.MathUtils.lerp(heroRotX, 0.08, sf), 0.1);
      charm.rotation.y = THREE.MathUtils.lerp(charm.rotation.y, THREE.MathUtils.lerp(heroRotY, storyRotY, sf), 0.1);
      charm.rotation.z = THREE.MathUtils.lerp(charm.rotation.z, THREE.MathUtils.lerp(heroRotZ, storyRotZ, sf), 0.1);

      charm.visible = state.heroVisibility > 0.05 || sf > 0.05;
    });

    ingredients.update(t, Math.max(0, state.heroVisibility * (1 - state.storyFactor)));
    ingredients.group.rotation.y = state.pointerX * 0.18;
    ingredients.group.rotation.x = -state.pointerY * 0.12;

    const petalVis = Math.max(state.storyFactor * 0.85, state.stormFactor);
    petals.forEach((petal) => {
      petal.visible = petalVis > 0.05;
      if (!petal.visible) return;

      const { baseX, baseY, baseZ, speed, phase, scale } = petal.userData;
      const stormShift = state.stormFactor * ((t * speed * 3.2 + phase * 2) % 14 - 7);
      petal.position.x = baseX + stormShift + Math.sin(t * 0.7 + phase) * 0.35;
      petal.position.y = baseY + Math.cos(t * 0.9 * speed + phase) * 0.45;
      petal.position.z = baseZ;

      petal.rotation.x += 0.014 * speed;
      petal.rotation.y += 0.018 * speed;
      petal.scale.setScalar(scale * petalVis);
    });

    renderer.render(scene, camera);
  }

  return {
    state,
    cutouts,
    setActiveFlavor,
    tick,
  };
}
