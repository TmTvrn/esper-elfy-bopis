// Finding room for a fitting: against something, facing the open floor, out of the way of the lines.
import {roomAt} from './line-shape.mjs'

/** The best place near `near` on a level, or null. {x, z, yaw}: yaw faces the open side (0 looks north). */
export function wallSpot(world, l, near, lines = [], {reach = 6, room = 0.42} = {}) {
  const nav = world.nav[l]
  if (!nav) return null
  let best = null,
    score = Infinity
  for (let x = near[0] - reach; x <= near[0] + reach; x += 0.25)
    for (let z = near[1] - reach; z <= near[1] + reach; z += 0.25) {
      const here = roomAt(nav, x, z)
      if (here < room - 0.1 || here > room + 0.1) continue
      const gx = roomAt(nav, x + 0.3, z) - roomAt(nav, x - 0.3, z),
        gz = roomAt(nav, x, z + 0.3) - roomAt(nav, x, z - 0.3),
        g = Math.hypot(gx, gz)
      if (g < 0.2) continue
      // somebody has to be able to stand in front of it
      const fx = x + (gx / g) * 0.9,
        fz = z + (gz / g) * 0.9
      if (roomAt(nav, fx, fz) < 0.7 || nav.part[nav.at(fx, fz)] !== nav.main) continue
      let off = 9
      for (const q of lines) if (q.l === l) for (const p of q.path) off = Math.min(off, Math.hypot(p[0] - x, p[1] - z))
      const s = Math.hypot(x - near[0], z - near[1]) + (off < 1.1 ? 20 : 0) - g
      if (s < score) {
        score = s
        best = {l, x, z, yaw: Math.atan2(gx, gz), front: [fx, fz]}
      }
    }
  return best
}

/** Makes a fitting solid until the returned function is called. */
export function stand(world, l, x, z, r) {
  const g = world.grids[l],
    undo = []
  for (let a = x - r; a <= x + r; a += 0.0625)
    for (let b = z - r; b <= z + r; b += 0.0625) {
      const c = g.cell(a, b)
      if (c >= 0 && g.open[c] && Math.hypot(a - x, b - z) <= r) {
        g.open[c] = 0
        undo.push(c)
      }
    }
  return () => undo.splice(0).forEach(c => (g.open[c] = 1))
}
