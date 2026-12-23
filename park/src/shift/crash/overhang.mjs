// The art stands a little wider than the plan: lips, trim, a stool. The walking map blocks those cells too, from what is drawn.
// Each one within reach of something that can fall is its cell: touch it and you touch that thing, and it is free when that is down.
import {CELL} from '../sim/floor-grid.mjs'
import {away} from './breakables.mjs'

const REACH = 0.36 // meters

/** plain: the map of each level before the drawn things were added. Adds b.over (cells) and list.ownerAt(l, x, z). */
export function claimOverhang(list, grids, plain) {
  const owners = {},
    best = {}
  for (const l in grids) {
    owners[l] = new Map()
    best[l] = new Map()
  }
  for (const b of list) {
    const g = grids[b.l]
    if (!g) continue
    const c = Math.abs(Math.cos(b.turn)),
      s = Math.abs(Math.sin(b.turn)),
      rx = (b.w * c + b.d * s) / 2 + REACH,
      rz = (b.w * s + b.d * c) / 2 + REACH
    for (let x = b.x - rx; x <= b.x + rx; x += CELL)
      for (let z = b.z - rz; z <= b.z + rz; z += CELL) {
        const k = g.cell(x, z)
        if (k < 0 || g.open[k] || !plain[b.l][k]) continue
        const d = away(b, x, z)
        if (d > REACH || d >= (best[b.l].get(k) ?? 9)) continue
        best[b.l].set(k, d)
        owners[b.l].set(k, b)
      }
  }
  for (const b of list) b.over = []
  for (const l in owners) for (const [k, b] of owners[l]) b.over.push(k)
  list.ownerAt = (l, x, z) => owners[l]?.get(grids[l].cell(x, z)) || null
}
