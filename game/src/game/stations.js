// Order 4471. Locations are the faces of the physical fixtures, in meters.
// Stand back from each label on its aisle side. Facing is the OUTWARD normal.
export const display = { minX: 13.8, maxX: 16.2, minY: 0, maxY: 2.4, minZ: 7, maxZ: 7.8 };

export const stations = {
  shelf:    { x: 15.54, z: display.minZ, nx: 0, nz: -1, label: '◆ Diamond' },
  decoy:    { x: 14.46, z: display.minZ, nx: 0, nz: -1, label: '● Circle' },
  reserve:  { x: 32.25, z: 52.2, nx: 0, nz: -1, label: '◆ Reserve' },
  stage:    { x: 64, z: 5.3, nx: -1, nz: 0, label: 'Stage 03' },
  bay:      { x: 63.5, z: -1.61, nx: 0, nz: 1, label: 'Bay 03' },
  wrongBay: { x: 72.5, z: -1.64, nx: 0, nz: 1, label: 'Bay 06' },
};

export function approach(id) {
  const { x, z, nx, nz } = stations[id];
  const offset = id === 'shelf' ? 1.65 : 0.85;
  return { x: x + nx * offset, z: z + nz * offset };
}

export const distance = (a, b) => Math.hypot(b.x - a.x, b.z - a.z);

// Forgive vertical aim. Choose the closest horizontal bearing inside the cone.
// Check solids too: the staff wall is within scanner range of the stage.
export function scanTarget(player, solids) {
  let target = null, best = Math.cos(Math.PI / 5);
  for (const [id, s] of Object.entries(stations)) {
    const dx = s.x - player.x, dz = s.z - player.z;
    const d = Math.hypot(dx, dz);
    if (d > 2.55 || dx * s.nx + dz * s.nz >= 0) continue;
    const dot = -(Math.sin(player.yaw) * dx + Math.cos(player.yaw) * dz) / d;
    if (dot <= best && !(target === null && d < 0.85 && dot > 0.38)) continue;
    const end = { x: s.x + s.nx * 0.03, z: s.z + s.nz * 0.03 };
    if (solids.some(box => blocked(player, end, box))) continue;
    best = dot;
    target = id;
  }
  return target;
}

function blocked(a, b, box) {
  if (box.maxY < 1.2 || box.minY > 1.65) return false;
  let lo = 0, hi = 1;
  for (const axis of ['x', 'z']) {
    const min = axis === 'x' ? box.minX : box.minZ;
    const max = axis === 'x' ? box.maxX : box.maxZ;
    const delta = b[axis] - a[axis];
    if (!delta) {
      if (a[axis] < min || a[axis] > max) return false;
    } else {
      const t0 = (min - a[axis]) / delta, t1 = (max - a[axis]) / delta;
      lo = Math.max(lo, Math.min(t0, t1));
      hi = Math.min(hi, Math.max(t0, t1));
      if (lo > hi) return false;
    }
  }
  return true;
}
