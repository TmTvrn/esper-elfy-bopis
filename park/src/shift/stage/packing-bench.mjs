// Packing in plain view on the bench: things go in, the lid closes, tape runs across, the label lands.
import * as T from 'three'
import {drop} from '../order-packs.mjs'
import {wireLight} from '../../render/light.mjs'
import {V, piece, parcel, ease} from './stage-kit.mjs'

export class PackingBench {
  constructor(root, world, goods) {
    this.world = world
    this.goods = goods
    this.table = new T.Group()
    root.add(this.table)
  }
  /** How far the box is after so many presses: things in, then tape, then the label. */
  packTo(q) {
    const n = q.need - 2
    return q.got <= n ? (0.56 * q.got) / n + 0.02 : q.got === n + 1 ? 0.76 : 1
  }
  frame(s, t, move) {
    const B = s.toy?.kind === 'pack' && s.toy,
      pack = B ? B.order || s.trip.find(o => o.state === 'carted') : null,
      G = this.table
    if (!pack) {
      if (this.packing) {
        for (const m of [...G.children]) drop(m)
        this.packing = null
      }
      return
    }
    const b = s.closest('bench'),
      nx = b.stand[0] - b.x,
      nz = b.stand[1] - b.z,
      k = Math.hypot(nx, nz) || 1,
      f = (this.packGo =
        this.packGo == null || this.packing !== pack.no
          ? 0
          : move
            ? this.packGo + Math.max(0, Math.min(0.03, (this.packTo(B) - this.packGo) * 0.16))
            : this.packTo(B))
    if (this.packing !== pack.no) {
      this.packing = pack.no
      G.position.copy(V(b.x, this.world.levels[b.l] + (b.top || 0.97), b.z))
      G.rotation.y = Math.atan2(nx, -nz)
      const open = piece('carton_open'),
        temp = pack.lines.map(l => s.by.get(l.key).temp).find(x => x !== 'ambient') || 'ambient',
        shut = parcel(temp, pack),
        items = pack.lines
          .filter(l => l.got)
          .slice(0, 3)
          .map((l, i) => {
            const q = this.goods.copy(l.key)
            q.scale.setScalar(Math.min(1, 0.2 / Math.max(...q.size)))
            q.position.set(-0.48 + i * 0.02, 0, 0.02)
            q.i = i
            return q
          })
      shut.label = shut.children.at(-1)
      G.add(open, shut, ...items)
      G.kit = {open, shut, items}
      wireLight(G)
    }
    const {open, shut, items} = G.kit
    open.visible = f < 0.58
    shut.visible = !open.visible
    for (const q of items) {
      const e = (f - 0.05 - q.i * 0.14) / 0.2,
        u = ease(e)
      q.visible = open.visible
      q.position.set(
        (-0.48 + q.i * 0.3) * (1 - u) + (-0.06 + q.i * 0.06) * u,
        0.05 * u + (move ? 0.34 * 4 * u * (1 - u) * 0.6 : 0),
        0.18 * (1 - u),
      )
    }
    const L = shut.label,
      e = ease((f - 0.78) / 0.1)
    L.visible = f > 0.78
    L.scale.setScalar(move ? 1.6 - 0.6 * e : 1)
    L.position.z = 0.1345 + (move ? 0.14 * (1 - e) : 0)
    this.packAt = f
  }
  dispose() {
    for (const m of [...this.table.children]) drop(m)
  }
}
