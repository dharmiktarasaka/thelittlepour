import * as THREE from 'three';

/**
 * Floating botanical petals, gold flakes & mini hearts around the active resin charm.
 */
export function createIngredientCluster() {
  const group = new THREE.Group();
  const items = [];

  const configs = [
    { pos: [-1.45, 0.82, 0.35], scale: 0.17, rotSpeed: [0.5, 0.7] },
    { pos: [1.45, 0.65, 0.45], scale: 0.15, rotSpeed: [-0.4, 0.6] },
    { pos: [-1.25, -0.78, 0.5], scale: 0.14, rotSpeed: [0.4, -0.5] },
    { pos: [1.35, -0.72, 0.3], scale: 0.16, rotSpeed: [-0.6, 0.4] },
  ];

  const baseGeo = new THREE.OctahedronGeometry(1, 1);

  configs.forEach((cfg, idx) => {
    const mat = new THREE.MeshStandardMaterial({
      color: 0xe6bec2,
      roughness: 0.28,
      metalness: 0.35,
    });
    const mesh = new THREE.Mesh(baseGeo, mat);
    mesh.position.set(...cfg.pos);
    mesh.scale.set(cfg.scale, cfg.scale * 0.65, cfg.scale * 0.4);
    mesh.userData = {
      basePos: new THREE.Vector3(...cfg.pos),
      phase: idx * 1.7,
      rotSpeed: cfg.rotSpeed,
    };
    group.add(mesh);
    items.push(mesh);
  });

  function setFlavorTheme(flavor) {
    const map = {
      petal: [0xf4cdd2, 0xd4af5a, 0xfff4f5, 0x9ba694],
      gold: [0xd4af5a, 0xf2d991, 0xffffff, 0xe6bec2],
      leaf: [0x9ba694, 0xc3d1bc, 0xd4af5a, 0xf2ede4],
      heart: [0xe8a8b0, 0xf7d6da, 0xd4af5a, 0xffffff],
      star: [0xa8cbe0, 0xffe484, 0xffffff, 0xc9e6ff],
    };
    const palette = map[flavor.ingredient] || map.petal;
    items.forEach((mesh, i) => {
      mesh.material.color.setHex(palette[i % palette.length]);
    });
  }

  function update(t, visibility) {
    group.visible = visibility > 0.02;
    if (!group.visible) return;

    items.forEach((mesh) => {
      const { basePos, phase, rotSpeed } = mesh.userData;
      mesh.position.x = basePos.x + Math.sin(t * 0.8 + phase) * 0.12;
      mesh.position.y = basePos.y + Math.cos(t * 1.05 + phase) * 0.16;
      mesh.position.z = basePos.z + Math.sin(t * 0.6 + phase) * 0.1;
      mesh.rotation.x += 0.01 * rotSpeed[0];
      mesh.rotation.y += 0.012 * rotSpeed[1];
      mesh.scale.setScalar(0.15 * visibility);
    });
  }

  return { group, setFlavorTheme, update };
}
