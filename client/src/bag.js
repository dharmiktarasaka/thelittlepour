import * as THREE from 'three';

function createRoundedSlabGeometry(width = 1.56, height = 2.04, depth = 0.2, radius = 0.24) {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;

  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 5,
    steps: 1,
    bevelSize: 0.07,
    bevelThickness: 0.07,
  });
  geo.center();

  // Normalize UVs on front/back faces so texture maps cleanly edge-to-edge
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const minX = -width / 2 - 0.07;
  const spanX = width + 0.14;
  const minY = -height / 2 - 0.07;
  const spanY = height + 0.14;

  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    uv.setXY(i, (px - minX) / spanX, (py - minY) / spanY);
  }
  uv.needsUpdate = true;

  return geo;
}

const sharedSlabGeo = createRoundedSlabGeometry();
const sharedRingGeo = new THREE.TorusGeometry(0.28, 0.032, 14, 36);
const sharedJumpGeo = new THREE.TorusGeometry(0.068, 0.016, 10, 20);
const goldMat = new THREE.MeshStandardMaterial({
  color: 0xd9b55b,
  metalness: 0.88,
  roughness: 0.2,
  envMapIntensity: 1.4,
});

export function createCharmMesh(texture, flavor) {
  const group = new THREE.Group();

  const resinMat = new THREE.MeshPhysicalMaterial({
    map: texture,
    roughness: 0.12,
    metalness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    reflectivity: 0.9,
    envMapIntensity: 1.25,
  });

  const slab = new THREE.Mesh(sharedSlabGeo, resinMat);
  group.add(slab);

  // Gold keyring & jump rings at top
  const jump1 = new THREE.Mesh(sharedJumpGeo, goldMat);
  jump1.position.set(0, 1.15, 0);
  group.add(jump1);

  const jump2 = new THREE.Mesh(sharedJumpGeo, goldMat);
  jump2.position.set(0, 1.27, 0);
  jump2.rotation.y = Math.PI * 0.4;
  group.add(jump2);

  const mainRing = new THREE.Mesh(sharedRingGeo, goldMat);
  mainRing.position.set(0, 1.58, 0);
  group.add(mainRing);

  group.userData = { flavorId: flavor.id, flavor };
  return group;
}

export function createPetalGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(0.11, 0.08, 0.08, 0.22);
  shape.quadraticCurveTo(0, 0.28, -0.08, 0.22);
  shape.quadraticCurveTo(-0.11, 0.08, 0, 0);
  const geo = new THREE.ShapeGeometry(shape, 8);
  geo.center();
  return geo;
}
