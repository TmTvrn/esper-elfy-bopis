// Route planner: walkable waypoints from one floor spot to another, around walls, doorways and
// shelving. Plain data, no drawing. Built once per world; a call runs A* on a 0.25 m grid only when
// the goal changes or the player has left the last route, otherwise it trims the cached route.

import { SpatialGrid } from '../core/spatial-grid.js';

const CLEAR = 0.27; // player half width 0.25 plus a little margin
const CELL = 0.25;
const BODY_HEIGHT = 1.8; // solids above this (signs) or flat ones (floor markings) do not block
const OFF_PATH = 1.5; // farther than this from the cached route means plan again

export function createRoutePlanner(world) {
  const boxes = world.solids
    .filter((s) => s.maxY > 0.05 && s.minY < BODY_HEIGHT)
    .map((s) => ({ minX: s.minX - CLEAR, minZ: s.minZ - CLEAR, maxX: s.maxX + CLEAR, maxZ: s.maxZ + CLEAR }));
  const grid = new SpatialGrid(4);
  for (const b of boxes) grid.insert(b, b.minX, b.minZ, b.maxX, b.maxZ);
  const x0 = Math.min(...boxes.map((b) => b.minX)) - 1, z0 = Math.min(...boxes.map((b) => b.minZ)) - 1;
  const W = Math.ceil((Math.max(...boxes.map((b) => b.maxX)) + 1 - x0) / CELL);
  const H = Math.ceil((Math.max(...boxes.map((b) => b.maxZ)) + 1 - z0) / CELL), N = W * H;
  const near = [];
  const cx = (c) => x0 + ((c % W) + 0.5) * CELL;
  const cz = (c) => z0 + (((c / W) | 0) + 0.5) * CELL;

  // One byte per cell: 1 where the player's center cannot stand (cell center inside a grown box).
  const blocked = new Uint8Array(N);
  for (const b of boxes) {
    for (let j = Math.floor((b.minZ - z0) / CELL); j < (b.maxZ - z0) / CELL; j++) {
      for (let i = Math.floor((b.minX - x0) / CELL), c = j * W + i; i < (b.maxX - x0) / CELL; i++, c++) {
        if (cx(c) > b.minX && cx(c) < b.maxX && cz(c) > b.minZ && cz(c) < b.maxZ) blocked[c] = 1;
      }
    }
  }

  // Can the player walk straight from a to b? Segment against every inflated box near it.
  function sight(ax, az, bx, bz) {
    const dx = bx - ax, dz = bz - az;
    for (const b of grid.query(Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz), near)) {
      let t0 = 0, t1 = 1;
      for (const [p, d, lo, hi] of [[ax, dx, b.minX, b.maxX], [az, dz, b.minZ, b.maxZ]]) {
        if (Math.abs(d) < 1e-12) { if (p <= lo || p >= hi) t1 = -1; continue; }
        const ta = (lo - p) / d, tb = (hi - p) / d;
        t0 = Math.max(t0, Math.min(ta, tb)); t1 = Math.min(t1, Math.max(ta, tb));
        if (t0 >= t1) break;
      }
      if (t0 < t1) return false;
    }
    return true;
  }

  // The free cell nearest a point that the point can see (the point itself may sit between centers).
  function anchor(x, z) {
    const i = Math.floor((x - x0) / CELL), j = Math.floor((z - z0) / CELL);
    for (let r = 0; r <= 4; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
      const a = i + di, b = j + dj, c = b * W + a;
      if (Math.max(Math.abs(di), Math.abs(dj)) !== r || a < 0 || b < 0 || a >= W || b >= H) continue;
      if (!blocked[c] && sight(x, z, cx(c), cz(c))) return c;
    }
    return -1;
  }

  // A* scratch, reused between searches; `seen` marks which cells belong to the current search.
  const g = new Float32Array(N), parent = new Int32Array(N), seen = new Uint32Array(N);
// Route planner: walkable waypoints from one floor spot to another, around walls, doorways and
// shelving. Plain data, no drawing. Built once per world; a call runs A* on a 0.25 m grid only when
// the goal changes or the player has left the last route, otherwise it trims the cached route.

import { SpatialGrid } from '../core/spatial-grid.js';

const CLEAR = 0.27; // player half width 0.25 plus a little margin
const CELL = 0.25;
const BODY_HEIGHT = 1.8; // solids above this (signs) or flat ones (floor markings) do not block
const OFF_PATH = 1.5; // farther than this from the cached route means plan again

export function createRoutePlanner(world) {
  const boxes = world.solids
    .filter((s) => s.maxY > 0.05 && s.minY < BODY_HEIGHT)
    .map((s) => ({ minX: s.minX - CLEAR, minZ: s.minZ - CLEAR, maxX: s.maxX + CLEAR, maxZ: s.maxZ + CLEAR }));
  const grid = new SpatialGrid(4);
  for (const b of boxes) grid.insert(b, b.minX, b.minZ, b.maxX, b.maxZ);
  const x0 = Math.min(...boxes.map((b) => b.minX)) - 1, z0 = Math.min(...boxes.map((b) => b.minZ)) - 1;
  const W = Math.ceil((Math.max(...boxes.map((b) => b.maxX)) + 1 - x0) / CELL);
  const H = Math.ceil((Math.max(...boxes.map((b) => b.maxZ)) + 1 - z0) / CELL), N = W * H;
  const near = [];
  const cx = (c) => x0 + ((c % W) + 0.5) * CELL;
  const cz = (c) => z0 + (((c / W) | 0) + 0.5) * CELL;

  // One byte per cell: 1 where the player's center cannot stand (cell center inside a grown box).
  const blocked = new Uint8Array(N);
  for (const b of boxes) {
    for (let j = Math.floor((b.minZ - z0) / CELL); j < (b.maxZ - z0) / CELL; j++) {
      for (let i = Math.floor((b.minX - x0) / CELL), c = j * W + i; i < (b.maxX - x0) / CELL; i++, c++) {
        if (cx(c) > b.minX && cx(c) < b.maxX && cz(c) > b.minZ && cz(c) < b.maxZ) blocked[c] = 1;
      }
    }
  }

  // Can the player walk straight from a to b? Segment against every inflated box near it.
  function sight(ax, az, bx, bz) {
    const dx = bx - ax, dz = bz - az;
    for (const b of grid.query(Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz), near)) {
      let t0 = 0, t1 = 1;
      for (const [p, d, lo, hi] of [[ax, dx, b.minX, b.maxX], [az, dz, b.minZ, b.maxZ]]) {
        if (Math.abs(d) < 1e-12) { if (p <= lo || p >= hi) t1 = -1; continue; }
        const ta = (lo - p) / d, tb = (hi - p) / d;
        t0 = Math.max(t0, Math.min(ta, tb)); t1 = Math.min(t1, Math.max(ta, tb));
        if (t0 >= t1) break;
      }
      if (t0 < t1) return false;
    }
    return true;
  }

  // The free cell nearest a point that the point can see (the point itself may sit between centers).
  function anchor(x, z) {
    const i = Math.floor((x - x0) / CELL), j = Math.floor((z - z0) / CELL);
    for (let r = 0; r <= 4; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
      const a = i + di, b = j + dj, c = b * W + a;
      if (Math.max(Math.abs(di), Math.abs(dj)) !== r || a < 0 || b < 0 || a >= W || b >= H) continue;
      if (!blocked[c] && sight(x, z, cx(c), cz(c))) return c;
    }
    return -1;
  }

  // A* scratch, reused between searches; `seen` marks which cells belong to the current search.
  const g = new Float32Array(N), parent = new Int32Array(N), seen = new Uint32Array(N);
  let heap = [], stamp = 0; // heap holds [f, cell] entries
  const STEPS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

  function search(start, goal) {
    stamp++;
    const gx = goal % W, gz = (goal / W) | 0;
    const h = (c) => { const a = Math.abs((c % W) - gx), b = Math.abs(((c / W) | 0) - gz); return Math.max(a, b) + 0.4142 * Math.min(a, b); };
    heap.length = 0; g[start] = 0; parent[start] = -1; seen[start] = stamp;
    push([h(start), start]);
    while (heap.length) {
      const [f, c] = pop();
      if (c === goal) break;
      if (f > g[c] + h(c) + 1e-4) continue; // stale entry
      const i = c % W, j = (c / W) | 0;
      for (const [di, dj] of STEPS) {
        const a = i + di, b = j + dj, n = b * W + a;
        if (a < 0 || b < 0 || a >= W || b >= H || blocked[n]) continue;
        if (di && dj && (blocked[j * W + a] || blocked[b * W + i])) continue; // no corner cutting
        const ng = g[c] + (di && dj ? Math.SQRT2 : 1);
        if (seen[n] === stamp && ng >= g[n]) continue;
        seen[n] = stamp; g[n] = ng; parent[n] = c;
        push([ng + h(n), n]);
      }
    }
    const cells = [];
    for (let c = seen[goal] === stamp ? goal : -1; c !== -1; c = parent[c]) cells.unshift(c);
    return cells.length ? cells : null;
  }
  function push(e) { // binary min-heap on e[0]
    let k = heap.push(e) - 1;
    for (let p; k > 0 && heap[(p = (k - 1) >> 1)][0] > e[0]; k = p) heap[k] = heap[p];
    heap[k] = e;
  }
  function pop() {
    const top = heap[0], last = heap.pop();
    if (!heap.length) return top;
    let k = 0;
    for (let m; (m = 2 * k + 1) < heap.length; k = m) { // sift the last entry down from the top
      if (m + 1 < heap.length && heap[m + 1][0] < heap[m][0]) m++;
      if (heap[m][0] >= last[0]) break;
      heap[k] = heap[m];
    }
    heap[k] = last;
    return top;
  }

  // Keep only the corners: from each point, jump to the farthest later point in plain sight.
  function smooth(from, pts) {
    const out = [];
    for (let at = from, k = 0; k < pts.length; ) {
      let best = k;
      for (let n = pts.length - 1; n > k; n--) if (sight(at.x, at.z, pts[n].x, pts[n].z)) { best = n; break; }
      out.push(pts[best]); at = pts[best]; k = best + 1;
    }
    return out;
  }

  // A point closer than CLEAR to a solid counts as not walkable: its route is [].
  let last = null; // { from, to, pts }: the route planned most recently
  function route(from, to) {
    if (last && last.to.x === to.x && last.to.z === to.z) {
      const pts = last.pts;
      for (let k = 0, px = last.from.x, pz = last.from.z; k < pts.length; px = pts[k].x, pz = pts[k].z, k++) {
        if (segmentDistance(from, px, pz, pts[k].x, pts[k].z) > OFF_PATH) continue;
        for (let n = Math.min(k + 1, pts.length - 1); n >= k; n--) if (sight(from.x, from.z, pts[n].x, pts[n].z)) return pts.slice(n);
      }
    }
    let pts = [{ x: to.x, z: to.z }];
    if (!sight(from.x, from.z, to.x, to.z)) {
      const s = anchor(from.x, from.z), e = anchor(to.x, to.z);
      const cells = s >= 0 && e >= 0 ? search(s, e) : null;
      if (!cells) return (last = null, []);
      pts = smooth(from, [...cells.map((c) => ({ x: cx(c), z: cz(c) })), pts[0]]);
    }
    last = { from: { x: from.x, z: from.z }, to: { x: to.x, z: to.z }, pts: pts.map((p) => Object.freeze(p)) };
    return pts.slice();
  }
  route.canSee = sight; // (ax, az, bx, bz): true if the body can walk straight between the points
  return route;
}

function segmentDistance(p, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az, len = dx * dx + dz * dz;
  const t = len ? Math.max(0, Math.min(1, ((p.x - ax) * dx + (p.z - az) * dz) / len)) : 0;
  return Math.hypot(p.x - ax - t * dx, p.z - az - t * dz);
}
  const STEPS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

  function search(start, goal) {
    stamp++;
    const gx = goal % W, gz = (goal / W) | 0;
    const h = (c) => { const a = Math.abs((c % W) - gx), b = Math.abs(((c / W) | 0) - gz); return Math.max(a, b) + 0.4142 * Math.min(a, b); };
    heap.length = 0; g[start] = 0; parent[start] = -1; seen[start] = stamp;
    push([h(start), start]);
    while (heap.length) {
      const [f, c] = pop();
      if (c === goal) break;
      if (f > g[c] + h(c) + 1e-4) continue; // stale entry
      const i = c % W, j = (c / W) | 0;
      for (const [di, dj] of STEPS) {
        const a = i + di, b = j + dj, n = b * W + a;
        if (a < 0 || b < 0 || a >= W || b >= H || blocked[n]) continue;
        if (di && dj && (blocked[j * W + a] || blocked[b * W + i])) continue; // no corner cutting
        const ng = g[c] + (di && dj ? Math.SQRT2 : 1);
        if (seen[n] === stamp && ng >= g[n]) continue;
        seen[n] = stamp; g[n] = ng; parent[n] = c;
        push([ng + h(n), n]);
      }
    }
    const cells = [];
    for (let c = seen[goal] === stamp ? goal : -1; c !== -1; c = parent[c]) cells.unshift(c);
    return cells.length ? cells : null;
  }
  function push(e) { // binary min-heap on e[0]
    let k = heap.push(e) - 1;
    for (let p; k > 0 && heap[(p = (k - 1) >> 1)][0] > e[0]; k = p) heap[k] = heap[p];
    heap[k] = e;
  }
  function pop() {
    const top = heap[0], last = heap.pop();
    if (!heap.length) return top;
    let k = 0;
    for (let m; (m = 2 * k + 1) < heap.length; k = m) { // sift the last entry down from the top
      if (m + 1 < heap.length && heap[m + 1][0] < heap[m][0]) m++;
      if (heap[m][0] >= last[0]) break;
      heap[k] = heap[m];
    }
    heap[k] = last;
    return top;
  }

  // Keep only the corners: from each point, jump to the farthest later point in plain sight.
  function smooth(from, pts) {
    const out = [];
    for (let at = from, k = 0; k < pts.length; ) {
      let best = k;
      for (let n = pts.length - 1; n > k; n--) if (sight(at.x, at.z, pts[n].x, pts[n].z)) { best = n; break; }
      out.push(pts[best]); at = pts[best]; k = best + 1;
    }
    return out;
  }

  // A point closer than CLEAR to a solid counts as not walkable: its route is [].
  let last = null; // { from, to, pts }: the route planned most recently
  function route(from, to) {
    if (last && last.to.x === to.x && last.to.z === to.z) {
      const pts = last.pts;
      for (let k = 0, px = last.from.x, pz = last.from.z; k < pts.length; px = pts[k].x, pz = pts[k].z, k++) {
        if (segmentDistance(from, px, pz, pts[k].x, pts[k].z) > OFF_PATH) continue;
        for (let n = Math.min(k + 1, pts.length - 1); n >= k; n--) if (sight(from.x, from.z, pts[n].x, pts[n].z)) return pts.slice(n);
      }
    }
    let pts = [{ x: to.x, z: to.z }];
    if (!sight(from.x, from.z, to.x, to.z)) {
      const s = anchor(from.x, from.z), e = anchor(to.x, to.z);
      const cells = s >= 0 && e >= 0 ? search(s, e) : null;
      if (!cells) return (last = null, []);
      pts = smooth(from, [...cells.map((c) => ({ x: cx(c), z: cz(c) })), pts[0]]);
    }
    last = { from: { x: from.x, z: from.z }, to: { x: to.x, z: to.z }, pts: pts.map((p) => Object.freeze(p)) };
    return pts.slice();
  }
  route.canSee = sight; // (ax, az, bx, bz): true if the body can walk straight between the points
  return route;
}

function segmentDistance(p, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az, len = dx * dx + dz * dz;
  const t = len ? Math.max(0, Math.min(1, ((p.x - ax) * dx + (p.z - az) * dz) / len)) : 0;
  return Math.hypot(p.x - ax - t * dx, p.z - az - t * dz);
}
