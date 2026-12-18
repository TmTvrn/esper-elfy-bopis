// A two-slot display faces the front of the store. The same measurements drive
// collision, scanning, navigation, the shopper's reach and the rendered cartons.
export function pickSite(x, z, target, other) {
  const display = { minX: x - 1.2, maxX: x + 1.2, minY: 0, maxY: 2.4, minZ: z, maxZ: z + 0.8 };
  const stations = {
    shelf:    { x: x + 0.54, z, nx: 0, nz: -1, label: target },
    decoy:    { x: x - 0.54, z, nx: 0, nz: -1, label: other },
    reserve:  { x: 32.25, z: 52.2, nx: 0, nz: -1, label: target.split(' ')[0] + ' Reserve' },
    stage:    { x: 64, z: 5.3, nx: -1, nz: 0, label: 'Stage 03' },
    bay:      { x: 63.5, z: -1.61, nx: 0, nz: 1, label: 'Bay 03' },
    wrongBay: { x: 72.5, z: -1.64, nx: 0, nz: 1, label: 'Bay 06' },
  };
  return { display, stations };
}

export const flashfold = {
  ...pickSite(15, 7, '◆ Diamond', '● Circle'),
  number: '4471', title: 'Flashfold', category: 'PULL-BACK  •  RESCUE',
  hint: 'Find ◆ at the entrance', raceSeconds: 12,
};
export const { display, stations } = flashfold;

export function approach(id, stops = stations) {
  const { x, y, z, nx, nz } = stops[id];
  const offset = id === 'shelf' ? 1.65 : 0.85;
  return { x: x + nx * offset, z: z + nz * offset, ...(y == null ? {} : { y }) };
}

export const distance = (a, b) => Math.hypot(b.x - a.x, b.z - a.z);

const SCAN_CONE_COS = Math.cos(Math.PI / 5);
const SCAN_MAX_DISTANCE = 2.55;
const CLOSE_SCAN_DISTANCE = 0.85;
const CLOSE_SCAN_MIN_DOT = 0.38;
const SCAN_VERTICAL_TOLERANCE = 0.6;

// Forgive vertical aim. Choose the closest horizontal bearing inside the cone.
// Check solids too: the staff wall is within scanner range of the stage.
export function scanTarget(player, solids, stops = stations) {
  let target = null, best = SCAN_CONE_COS;
  let closeTarget = null, closeBest = CLOSE_SCAN_MIN_DOT;
  for (const [id, s] of Object.entries(stops)) {
    if (Math.abs((player.y || 0) - (s.y || 0)) > SCAN_VERTICAL_TOLERANCE) continue;
    const dx = s.x - player.x, dz = s.z - player.z;
    const d = Math.hypot(dx, dz);
    if (d > SCAN_MAX_DISTANCE || dx * s.nx + dz * s.nz >= 0) continue;
    const dot = -(Math.sin(player.yaw) * dx + Math.cos(player.yaw) * dz) / d;
    const inCone = dot > best;
    const isClose = target === null && d < CLOSE_SCAN_DISTANCE && dot > closeBest;
    if (!inCone && !isClose) continue;
    const end = { x: s.x + s.nx * 0.03, z: s.z + s.nz * 0.03 };
    if (solids.some(box => blocked(player, end, box))) continue;
    if (inCone) {
      best = dot;
      target = id;
    } else {
      closeBest = dot;
      closeTarget = id;
    }
  }
  return target ?? closeTarget;
}

function blocked(a, b, box) {
  const y = a.y || 0;
  if (box.maxY < y + 1.2 || box.minY > y + 1.65) return false;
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
