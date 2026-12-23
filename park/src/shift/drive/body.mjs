// What the vehicle touches: the walls and fixtures of the floor plan, things that can fall, and people.
// A body is two circles on a stick, so it passes doors nose first and never hooks a corner.
import {CELL} from '../sim/floor-grid.mjs'

/** The floor as the driver sees it: the same bitmap, open again where something has fallen. */
export function createFloors(world) {
  const cleared = {}
  const inside = (b, x, z, m = 0) => {
    const dx = x - b.x,
      dz = z - b.z,
      c = Math.cos(b.turn || 0),
      s = Math.sin(b.turn || 0)
    // turn is three.js's; in park meters its x axis is (c, s)
    return Math.abs(dx * c + dz * s) <= b.w / 2 + m && Math.abs(dz * c - dx * s) <= b.d / 2 + m
  }
  const floors = {
    grid(l) {
      const g = world.grids[l],
        list = world.breakables
      if (!list?.length || !g) return g
      let n = 0
      for (const b of list) if (b.down && b.l === l) n++
      if (!n) return g
      let q = cleared[l]
      if (q?.n !== n || q.from !== list || q.of !== g) {
        const open = g.open.slice()
        for (const b of list) {
          if (!b.down || b.l !== l) continue
          const r = Math.hypot(b.w, b.d) / 2 + CELL
          for (let x = b.x - r; x <= b.x + r; x += CELL)
            for (let z = b.z - r; z <= b.z + r; z += CELL) {
              const c = g.cell(x, z)
              if (c >= 0 && inside(b, x, z, CELL * 0.8)) open[c] = 1
            }
          for (const c of b.over || []) open[c] = 1
        }
        q = cleared[l] = {n, from: list, of: g, grid: Object.create(g, {open: {value: open}})}
      }
      return q.grid
    },
    /** The thing that stands at a point, if it is one of those that can fall. */
    thing(l, x, z) {
      const near = world.breakables?.near?.(l, x, z, 0.16) || (world.breakables || []).filter(b => b.l === l && inside(b, x, z, 0.16))
      const own = near.filter(b => !b.down).sort((a, b) => a.w * a.d - b.w * b.d)[0]
      if (own || !world.breakables?.ownerAt) return own || null
      // the drawn thing may stand out from its plan: then its cells know whose they are
      for (const dx of [0, -CELL, CELL])
        for (const dz of [0, -CELL, CELL]) {
          const b = world.breakables.ownerAt(l, x + dx, z + dz)
          if (b && !b.down) return b
        }
      return null
    },
  }
  return floors
}

/** Which way a wall faces near a point: smooth, where the cells of a slanted wall are steps. */
export function facing(g, x, z, r) {
  let nx = 0,
    nz = 0
  const n = Math.ceil(r / CELL)
  for (let i = -n; i <= n; i++)
    for (let j = -n; j <= n; j++) {
      const dx = i * CELL,
        dz = j * CELL,
        d = dx * dx + dz * dz
      if (d > r * r || !d || g.free(x + dx, z + dz)) continue
      nx -= dx / d
      nz -= dz / d
    }
  const m = Math.hypot(nx, nz)
  return m > 1e-6 ? [nx / m, nz / m] : null
}

/** Moves the body out of every wall. pose {x, z, heading}; returns the way it was pushed, or null, and false if it cannot stand here. */
export function fit(g, pose, circles) {
  let px = 0,
    pz = 0,
    at = null
  for (let n = 0; n < 4; n++) {
    let moved = 0
    for (const [ahead, r] of circles) {
      const s = Math.sin(pose.heading),
        c = Math.cos(pose.heading),
        p = {x: pose.x + s * ahead, z: pose.z + c * ahead},
        x = p.x,
        z = p.z
      if (!g.resolve(p, r)) continue
      const dx = p.x - x,
        dz = p.z - z,
        d = Math.hypot(dx, dz)
      if (d < 1e-7) continue
      moved += d
      if (!at || ahead) at = {x: x - (dx / d) * r, z: z - (dz / d) * r, cx: x, cz: z, r}
      // The nose gives way by turning a little, the rest by moving.
      if (ahead > 0.3) pose.heading += Math.max(-0.05, Math.min(0.05, ((dx * c - dz * s) / ahead) * 0.45))
      pose.x += dx
      pose.z += dz
      px += dx
      pz += dz
    }
    if (moved < 1e-5) break
  }
  for (const [ahead, r] of circles) {
    const x = pose.x + Math.sin(pose.heading) * ahead,
      z = pose.z + Math.cos(pose.heading) * ahead
    if (!g.free(x, z)) return false
    // never with a thin wall between the two
    if (ahead) for (const f of [0.25, 0.5, 0.75]) if (!g.free(pose.x + (x - pose.x) * f, pose.z + (z - pose.z) * f)) return false
  }
  if (!at) return null
  const m = Math.hypot(px, pz) || 1,
    n = facing(g, at.cx, at.cz, at.r + CELL * 2.5) || [px / m, pz / m]
  return {nx: n[0], nz: n[1], x: at.x, z: at.z}
}
