// Doors the drawn building forgot. The scene grid is honest: if a wall or a stack of props seals a place that a job
// needs, nobody can work there. Find the cheapest way in that the plan itself leaves open, clear a cart's width along
// it, and report it, so the shift stays playable today and the plan seat gets a list of doors to draw.
import {CELL} from './floor-grid.mjs'
import {LevelNav, WIDE} from './routes.mjs'
const S = CELL * 2,
  GAP = WIDE + 0.23

export function mend(grid, open, targets) {
  // open: the plan's own bitmap, before props
  let nav = new LevelNav(grid)
  const {w, part} = nav,
    wide = nav.wide,
    found = []
  const plan = new LevelNav(Object.assign(Object.create(grid), {open})),
    inside = c => c >= 0 && wide.part[c] === wide.main
  const goals = []
  for (const t of targets) {
    if (nav.stand(t.x, t.z, 0.6, null, WIDE)) continue
    let c = -1,
      bd = t.soft ? 1.3 : 9 // the nearest place with room to stand; otherwise the spot itself
    for (let k = 0, n = wide.part.length; k < n; k++)
      if (wide.part[k]) {
        const d = Math.hypot(nav.x(k) - t.x, nav.z(k) - t.z)
        if (d < Math.min(bd, 1.6)) {
          bd = d
          c = k
        }
      }
    if (c < 0 && !t.soft) c = nav.at(t.x, t.z)
    if (c >= 0 && !inside(c)) goals.push([c, t])
  }
  if (!goals.length) return found
  const F = new Float64Array(part.length).fill(Infinity),
    from = new Int32Array(part.length).fill(-1),
    buckets = [],
    put = (c, f) => {
      const k = Math.floor(f * 4)
      ;(buckets[k] ??= []).push(c)
    }
  for (let c = 0; c < part.length; c++)
    if (inside(c)) {
      F[c] = 0
      put(c, 0)
    }
  for (let k = 0; k < buckets.length; k++)
    for (const c of buckets[k] || []) {
      const f = F[c]
      if (Math.floor(f * 4) !== k) continue
      for (const m of [c - 1, c + 1, c - w, c + w]) {
        if (m < 0 || m >= part.length || plan.clear[m] < WIDE) continue
        const g = f + (nav.clear[m] >= WIDE ? S : S + Math.min(0.5, WIDE - nav.clear[m]) * 9)
        if (g < F[m] - 1e-9) {
          F[m] = g
          from[m] = c
          put(m, g)
        }
      }
    }
  const cut = new Uint8Array(part.length)
  for (const [g, t] of goals) {
    if (F[g] === Infinity) {
      found.push({l: grid.level, x: t.x, z: t.z, for: t.name, sealed: true})
      continue
    }
    for (let c = g; from[c] >= 0; c = from[c])
      if (nav.clear[c] < WIDE && !cut[c]) {
        cut[c] = 1
        const x = nav.x(c),
          z = nav.z(c)
        const near = found.find(q => Math.hypot(q.x - x, q.z - z) < 2.5)
        near ? (near.length = (near.length || S) + S) : found.push({l: grid.level, x, z, for: t.name, length: S})
        const r = Math.ceil(GAP / CELL),
          i0 = Math.floor((x - grid.x0) / CELL),
          j0 = Math.floor((z - grid.z0) / CELL)
        for (let j = j0 - r; j <= j0 + r; j++)
          for (let i = i0 - r; i <= i0 + r; i++) {
            if (i < 0 || j < 0 || i >= grid.w || j >= grid.h) continue
            const k = j * grid.w + i
            if (open[k] && Math.hypot(grid.x0 + (i + 0.5) * CELL - x, grid.z0 + (j + 0.5) * CELL - z) <= GAP) grid.open[k] = 1
          }
      }
  }
  return found
}
