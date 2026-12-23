// What the guest page asks of the park's plan: which land or room a point is in, where the spring and the train stops are.
import * as T from 'three'
import {edgeDistance, insidePolygon, polygonArea} from '../core/polygon.mjs'
import {LANDS} from '../core/lands.mjs'

export const FLOORS = ['0', '1', '2', 'B', 'G']
export const inBox = ([x, z, w, d], u, v, pad = 0) => u >= x - pad && u <= x + w + pad && v >= z - pad && v <= z + d + pad

// A point well inside a shape, for a label or somewhere to stand.
export function heart(P) {
  const xs = P.map(p => p[0]),
    zs = P.map(p => p[1]),
    x0 = Math.min(...xs),
    x1 = Math.max(...xs),
    z0 = Math.min(...zs),
    z1 = Math.max(...zs),
    step = Math.max(0.5, Math.max(x1 - x0, z1 - z0) / 40)
  let best = [(x0 + x1) / 2, (z0 + z1) / 2],
    d = 0
  for (let x = x0 + step / 2; x < x1; x += step)
    for (let z = z0 + step / 2; z < z1; z += step)
      if (insidePolygon(P, x, z)) {
        const e = edgeDistance(P, x, z)
        if (e > d) {
          d = e
          best = [x, z]
        }
      }
  return {x: best[0], z: best[1], r: d}
}

export function createParkPlan(ctx) {
  const P = ctx.P?.rooms ? ctx.P : ctx.D,
    D = ctx.D
  const lands = (P.lands || []).filter(l => LANDS[l.land] && l.outline?.length > 2)
  const rooms = Object.entries(P.rooms || D.rooms).map(([id, r]) => ({id, ...r, level: String(r.level)}))
  const Y = P.levels || D.levels
  // Smallest first, so where one land lies inside another the inner one answers.
  const byArea = new Map()
  for (const [land, area] of lands.map(l => [l, polygonArea(l.outline)]).sort((a, b) => a[1] - b[1])) {
    const k = String(land.level)
    if (!byArea.has(k)) byArea.set(k, [])
    byArea.get(k).push(land)
  }
  const landAt = (level, x, z) => byArea.get(level)?.find(l => insidePolygon(l.outline, x, z))?.land
  const roomAt = (level, x, z) => rooms.find(r => r.level === level && inBox(r.b, x, z))
  const spring = (() => {
    const g = ctx.groups.spring
    if (!g) return {x: 0, z: 28, r: 9}
    const b = new T.Box3().setFromObject(g),
      c = b.getCenter(new T.Vector3()),
      s = b.getSize(new T.Vector3())
    return {x: c.x, z: -c.z, r: Math.min(11, Math.min(s.x, s.z) * 0.36)}
  })()
  const stopLevel = y => FLOORS.slice(0, 3).reduce((a, l) => (Math.abs(Y[l] - y) < Math.abs(Y[a] - y) ? l : a), '0')
  return {P, D, lands, rooms, Y, landAt, roomAt, spring, stopLevel}
}
