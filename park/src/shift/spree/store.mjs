// The shelves of the spree as something to reach into: what is near, what is in front, and what an arm can get at.
import {SPREE} from './plan.mjs'
import {wrapAngle} from '../../core/math.mjs'

const CELL = 2,
  A = SPREE.arm

export function createStore() {
  const cells = new Map(),
    key = (l, x, z) => `${l}:${Math.floor(x / CELL)}:${Math.floor(z / CELL)}`
  const add = it => {
    const k = key(it.l, it.x, it.z)
    ;(cells.get(k) || cells.set(k, []).get(k)).push(it)
  }
  const remove = it => {
    const list = cells.get(key(it.l, it.x, it.z)),
      i = list ? list.indexOf(it) : -1
    if (i >= 0) list.splice(i, 1)
  }
  function around(l, x, z, r) {
    const out = []
    for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++)
      for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++)
        for (const it of cells.get(`${l}:${i}:${j}`) || []) if (Math.hypot(it.x - x, it.z - z) <= r) out.push(it)
    return out
  }
  /** Is another pack standing right in front of this one? Then the hand cannot have it yet. */
  const covered = (it, near) =>
    !it.loose &&
    near.some(o => {
      if (o === it || o.loose || Math.abs(o.y - it.y) > 0.06 || Math.cos(o.ang - it.ang) < 0.9) return false
      const nx = Math.sin(it.ang),
        nz = -Math.cos(it.ang),
        ahead = (o.x - it.x) * nx + (o.z - it.z) * nz,
        aside = Math.abs((o.x - it.x) * nz - (o.z - it.z) * nx)
      return ahead > 0.04 && ahead < 0.6 && aside < Math.min(o.w, it.w) * 0.6
    })
  /**
   * The thing the hand goes for, or null. me: {l,x,z,y,yaw,pitch}. cone: how far from the eye's line it may be, radians.
   * row: the last thing taken, so a sweep runs along its shelf. ok(item) filters.
   */
  function aim(me, cone, row, ok) {
    const near = around(me.l, me.x, me.z, A.reach + 0.5)
    let best = null,
      score = Infinity
    for (const it of near) {
      const dx = it.x - me.x,
        dz = it.z - me.z,
        d = Math.hypot(dx, dz)
      if (d > A.reach || (ok && !ok(it))) continue
      // Only from the side the pack faces: no reaching through the back of a shelf.
      if (!it.loose && dx * Math.sin(it.ang) - dz * Math.cos(it.ang) > 0.05) continue
      const turn = Math.atan2(dx, dz) - me.yaw,
        yaw = Math.abs(wrapAngle(turn)),
        pitch = Math.atan2(it.y + it.h / 2 - (me.y + SPREE.eye), Math.max(0.3, d)) - (me.pitch || 0)
      // Up and down is forgiven more than side to side: a sweep takes the shelf it is on.
      let s = Math.hypot(yaw, pitch * 0.6)
      if (s > cone) continue
      s += d * 0.25
      if (row && Math.abs(row.y - it.y) < 0.08 && Math.hypot(row.x - it.x, row.z - it.z) < 1) s -= 0.45
      if (it.special) s -= 0.6
      if (s < score && !covered(it, near)) {
        score = s
        best = it
      }
    }
    return best
  }
  return {add, remove, around, aim}
}
