// What the shift adds to the park: the line on the floor, the marker, your cart, and the things that come and go.
// Each has a file in stage/; this one puts them together and keeps the shelves, switches and bins that stay where they are.
import * as T from 'three'
import {wireLight} from '../render/light.mjs'
import {V, INK, CREAM, mat, plate, piece, free} from './stage/stage-kit.mjs'
import {GuideLine} from './stage/guide-line.mjs'
import {TargetMarker} from './stage/target-marker.mjs'
import {CartAndHands} from './stage/cart-and-hands.mjs'
import {PackingBench} from './stage/packing-bench.mjs'
import {OrderBoards} from './stage/order-boards.mjs'
import {ComingsAndGoings} from './stage/comings-and-goings.mjs'

export class Stage {
  constructor(scene, cam, world, still, goods, cars) {
    this.goods = goods
    this.kept = new Map()
    this.shown = new Map()
    this.scene = scene
    this.cam = cam
    this.world = world
    this.still = still
    const r = (this.root = new T.Group())
    r.name = 'shift'
    scene.add(r)
    this.hadParent = cam.parent
    if (!cam.parent) scene.add(cam)
    this.line = new GuideLine(r, world)
    this.marker = new TargetMarker(r, world, cam, goods)
    this.player = new CartAndHands(r, world, cam, goods)
    this.bench = new PackingBench(r, world, goods)
    this.passing = new ComingsAndGoings(r, world, goods, cars)
    for (const w of world.of('power'))
      if (!w.drawn) {
        const q = piece('land_switch')
        q.position.copy(V(w.stand[0] + (w.x - w.stand[0]) * 0.62, world.levels[w.l], w.stand[1] + (w.z - w.stand[1]) * 0.62))
        q.rotation.y = Math.atan2(w.nx, -w.nz)
        q.level = w.l
        q.key = w.key
        r.add(q)
        ;(this.switches ??= []).push(q)
      }
    this.ledges = world.of('stage')
      .filter(S => !S.top)
      .map(S => {
        const q = piece('stage_shelf')
        q.position.copy(V(S.x + S.nx * 0.15, world.levels[S.l] + 0.92, S.z + S.nz * 0.15))
        q.rotation.y = Math.atan2(S.nx, -S.nz)
        q.level = S.l
        r.add(q)
        return q
      })
    this.boards = new OrderBoards(r, world)
    this.bins = world.of('bin').map(b => (b.drawn || b.plan ? null : this.bin(b)))
    wireLight(r)
    wireLight(this.player.hold)
  }
  bin(b) {
    const g = new T.Group(),
      m = mat('#2f8f86'),
      q = new T.Mesh(new T.CylinderGeometry(0.27, 0.23, 0.92, 20, 1, true), mat('#2f8f86', {side: T.DoubleSide}))
    q.position.y = 0.46
    g.add(q)
    const rim = new T.Mesh(new T.TorusGeometry(0.275, 0.03, 8, 24).rotateX(Math.PI / 2), mat(CREAM))
    rim.position.y = 0.92
    g.add(rim)
    const heap = new T.Mesh(new T.SphereGeometry(0.25, 14, 8, 0, 6.29, 0, 1.57), mat('#e8dcc4', {roughness: 0.95, flatShading: true}))
    g.add(heap)
    g.heap = heap
    const sign = plate('Trash', 0.3, 0.12, {bg: INK, fg: CREAM})
    sign.position.set(0, 0.62, 0.262)
    g.add(sign)
    g.position.copy(V(b.x, this.world.levels[b.l], b.z))
    this.root.add(g)
    return g
  }
  machine(p) {
    this.boards.machine(p)
  }
  scanned() {
    this.marker.scanned()
  }
  /** How far the box on the bench is packed, 0 to 1. */
  get packed() {
    return this.bench.packAt
  }
  nothingPacked() {
    this.bench.packAt = 0
  }
  /** The line on the floor as points, once `path` is the one that is drawn. */
  drawn(path) {
    return this.line.path === path ? this.line.way : null
  }
  /** The shelves show what the ledger says. */
  stockShelves(s) {
    for (const [k, r] of s.ledger.rows) {
      const n = r.front
      if (this.shown.get(k) !== n) {
        this.shown.set(k, n)
        this.goods.stock(k, n, r.shown)
      }
      if (this.kept.get(k) !== r.reserve) {
        this.kept.set(k, r.reserve)
        this.goods.lane(s.by.get(k)?.lane?.cell, r.reserve)
      }
    }
  }
  /** shift state in, picture out. `eye` is the drawn position. */
  frame(s, g, eye, now) {
    const t = now / 1000,
      move = this.still ? 0 : 1,
      here = g.at && g.at.l === s.me.l && !s.ride
    this.line.frame(s, g, t, move)
    this.stockShelves(s)
    this.marker.frame(s, g, here, eye, t, move)
    this.player.frame(s, g, here, !!this.marker.pulse, eye, t, move)
    this.bench.frame(s, t, move)
    this.passing.frame(s, this.marker.unitKey, eye, t, move)
    this.marker.sizePin(eye)
    for (const q of this.ledges) q.visible = q.level === s.me.l
    for (const q of this.switches || []) q.visible = q.level === s.me.l || (s.me.l === '0' && q.level === 'G')
    this.boards.frame(s)
    s.bins.forEach((b, i) => {
      const g = this.bins[i]
      if (!g) return
      const f = Math.min(1.25, b.fill)
      g.visible = b.l === s.me.l
      g.heap.position.y = 0.25 + 0.62 * Math.min(1, f)
      g.heap.scale.y = f > 0.8 ? 0.5 + (f - 0.8) * 1.4 : 0.3
    })
  }
  dispose() {
    this.goods.restore()
    this.marker.dispose()
    this.player.dispose()
    this.bench.dispose()
    this.scene.remove(this.root)
    this.cam.remove(this.player.hold)
    if (!this.hadParent) this.scene.remove(this.cam)
    free(this.root)
    free(this.player.hold)
  }
}
