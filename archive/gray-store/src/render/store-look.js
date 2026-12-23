import { Color, Float32BufferAttribute, MeshLambertMaterial } from 'three';

// A color study. Keep the original gray batches intact so V can compare the
// exact same shelf, stock and camera. Each carton family shares a short palette.
const swatches = [
  ['#f2c99e', '#ca7976', '#a15866', '#f2ddc3'],
  ['#73adac', '#467c94', '#9fcab2', '#efe2bd'],
].map(row => row.map(hex => new Color(hex)));
const ink = new Color('#46426b'), paper = new Color('#ffefcf');
const cool = new Color('#8d89ba'), warm = new Color('#fff1d8');

function shade(mesh, stock) {
  const colors = mesh.instanceColor.clone();
  const matrices = mesh.instanceMatrix.array;
  const tint = new Color();
  for (let i = 0; i < mesh.count; i++) {
    const j = 16 * i;
    const x = matrices[j + 12], y = matrices[j + 13], z = matrices[j + 14];
    const value = colors.getX(i);
    if (stock) {
      const aisle = Math.abs(Math.floor(x / 8) + Math.floor(z / 14)) % 2;
      const family = Math.abs(Math.floor(x) + Math.floor(z) + Math.floor(y * 2)) % 4;
      tint.copy(swatches[aisle][family]).multiplyScalar(0.42 + value * 0.6);
    } else {
      const inside = x >= 0 && z >= 0 && x <= 80 && z <= 60;
      const floor = matrices[j + 5] < 0.06 && y < 0.05;
      tint.copy(ink).lerp(paper, Math.min(1, value * 1.2));
      if (floor && inside) tint.lerp(warm, 0.4);
      if (!inside || z > 50) tint.lerp(cool, 0.18);
      if (value < 0.055) tint.multiplyScalar(0.56);
    }
    colors.setXYZ(i, tint.r, tint.g, tint.b);
  }
  return colors;
}

// One shared gradient per unit cube. It follows the object when the box moves.
function gradient(cube) {
  const geometry = cube.clone();
  const positions = geometry.getAttribute('position');
  const colors = [];
  for (let i = 0; i < positions.count; i++) {
    colors.push(...(positions.getY(i) < 0 ? [0.52, 0.53, 0.74] : [1, 0.98, 0.93]));
  }
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  return geometry;
}

export function createStoreLook(scene) {
  const material = new MeshLambertMaterial({ vertexColors: true });
  const batches = [];
  let geometry;
  for (const name of ['Fixtures', 'Products']) {
    for (const mesh of scene.getObjectByName(name)?.children ?? []) {
      geometry ??= gradient(mesh.geometry);
      const gray = { geometry: mesh.geometry, material: mesh.material, instanceColor: mesh.instanceColor };
      const color = { geometry, material, instanceColor: shade(mesh, name === 'Products') };
      batches.push({ mesh, gray, color });
    }
  }
  const sky = scene.background;
  const daylight = new Color('#b9d7ef');
  return enabled => {
    scene.background = enabled ? daylight : sky;
    for (const { mesh, gray, color } of batches) Object.assign(mesh, enabled ? color : gray);
  };
}
