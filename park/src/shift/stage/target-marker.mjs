// What to act on now: a ring where to stand, a pin over the thing, a frame on a shelf face, and the product itself held out.
import * as T from 'three'
import {drop} from '../order-packs.mjs'
import {V, INK, GOLD, MINT, onFloor, onTop, halo, ease, box} from './stage-kit.mjs'

export class TargetMarker {
  constructor(root, world, cam, goods) {
    this.world = world
    this.cam = cam
    this.goods = goods
    this.ring = new T.Mesh(new T.RingGeometry(0.42, 0.56, 40).rotateX(-Math.PI / 2), onFloor(GOLD, {transparent: true, depthWrite: false}))
    this.pin = new T.Group()
    const cone = new T.Mesh(new T.ConeGeometry(0.17, 0.34, 4).rotateX(Math.PI), onTop(GOLD)),
      edge = new T.Mesh(new T.ConeGeometry(0.225, 0.45, 4).rotateX(Math.PI), onTop(INK))
    this.pin.add(edge, cone)
    edge.renderOrder = 20
    cone.renderOrder = 21
    this.rim = new T.Group()
    for (let i = 0; i < 4; i++) {
      const b = box(1, 1, 1, onTop(GOLD))
      b.renderOrder = 22
      this.rim.add(b)
    }
    // The product to take: its own model, lifted a finger's width towards the eye, with a gold edge and a soft glow behind.
    this.unit = new T.Group()
    this.edge = new T.MeshBasicMaterial({color: GOLD, side: T.BackSide, toneMapped: false, fog: false, transparent: true, opacity: 1})
    this.glow = new T.Mesh(
      new T.PlaneGeometry(1, 1),
      new T.MeshBasicMaterial({
        map: halo(),
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        toneMapped: false,
        fog: false,
      }),
    )
    this.beam = new T.Mesh(new T.RingGeometry(0.86, 1, 48), onTop(MINT, {side: T.DoubleSide}))
    this.beam.visible = false
    this.beam.renderOrder = 24
    root.add(this.ring, this.pin, this.rim, this.unit, this.glow, this.beam)
  }
  /** here: whether the thing is on this floor. */
  frame(s, g, here, eye, t, move) {
    const a = g.at,
      lv = this.world.levels,
      lift = !here && g.link?.stops[s.me.l] && !s.me.ramp ? g.link.stops[s.me.l] : null,
      at = here ? a.stand : lift
    this.ring.visible = this.pin.visible = !!at && !s.choice && !s.busy
    this.rim.visible = !!(here && g.line && (a.nx || a.nz) && !a.loose)
    if (at) {
      const y = lv[s.me.l]
      this.ring.position.copy(V(at[0], y + 0.05, at[1]))
      this.ring.scale.setScalar(1 + 0.08 * Math.sin(t * 4) * move)
      const x = here ? a.x : at[0],
        z = here ? a.z : at[1],
        top = here ? Math.min(2.25, a.y + (a.h || 0.5) / 2 + 0.42) : 2.1
      this.pin.position.copy(V(x, y + top + 0.05 * Math.sin(t * 3) * move, z))
        .add(here && (a.nx || a.nz) ? V(a.nx * 0.16, 0, a.nz * 0.16) : V(0, 0, 0))
      this.pin.rotation.y = t * 0.9 * move
    }
    if (this.rim.visible) {
      const w = Math.max(0.16, a.w) + 0.05,
        h = Math.max(0.16, a.h) + 0.05,
        [T1, T2, T3, T4] = this.rim.children,
        e = 0.022
      T1.scale.set(w + e, e, e)
      T1.position.set(0, h / 2, 0)
      T2.scale.set(w + e, e, e)
      T2.position.set(0, -h / 2, 0)
      T3.scale.set(e, h, e)
      T3.position.set(w / 2, 0, 0)
      T4.scale.set(e, h, e)
      T4.position.set(-w / 2, 0, 0)
      this.rim.position.copy(V(a.x + a.nx * 0.04, lv[a.l] + a.y, a.z + a.nz * 0.04))
      this.rim.rotation.y = Math.atan2(a.nx, -a.nz)
    }
    this.product(s, g, here ? a : null, eye, t, move)
  }
  /** The product to take now, on its own shelf, at its own place. */
  product(s, g, a, eye, t, move) {
    const key = a && g.line && (a.label || a.race || s.ledger.shelf(g.line.line.key) > 0) ? g.line.line.key : '',
      id = key && key + (a.label || '')
    if (id !== this.unitId) {
      this.unitId = id
      this.unitKey = key
      for (const m of [...this.unit.children]) drop(m)
      if (key) {
        const p = this.goods.copy(key),
          h = this.goods.copy(key),
          b = new T.Box3().setFromObject(p),
          c = b.getCenter(new T.Vector3()),
          z = b.getSize(new T.Vector3())
        this.unit.size = z
        h.traverse(m => {
          if (m.isMesh) {
            m.material = this.edge
            if (m.isInstancedMesh) m.instanceColor = null
            m.renderOrder = 20
            this.lift(m)
          }
        })
        p.traverse(m => {
          if (m.isMesh) {
            m.renderOrder = 21
            this.lift(m)
          }
        })
        const e = 0.02 + Math.max(z.x, z.y) * 0.03
        h.scale.set((z.x + e) / z.x, (z.y + e) / z.y, (z.z + e) / z.z)
        h.position.set(c.x - c.x * h.scale.x, c.y - c.y * h.scale.y, c.z - c.z * h.scale.z)
        this.unit.add(h, p)
      }
    }
    this.unit.visible = this.glow.visible = !!key
    if (key) {
      const u = !a.label && !a.race && this.goods.next(key),
        y0 = this.world.levels[a.l],
        z = this.unit.size
      this.rim.visible = false
      if (u) this.unit.position.copy(V(u.x, u.y, u.z))
      else this.unit.position.copy(V(a.x + a.nx * 0.07, a.race ? y0 + 1.03 : y0 + a.y - z.y / 2, a.z + a.nz * 0.07 + (a.race ? 0.1 : 0)))
      // Stock control: the first pack of the open bin, at the size it is drawn there.
      const c = a.cell,
        k = c ? c.h / z.y : 1
      this.unit.scale.setScalar(k)
      if (c) this.unit.position.copy(V(c.spots[0][0], y0 + c.y, c.spots[0][1]))
      this.unit.rotation.y = a.loose ? -eye.yaw : (u?.turn ?? Math.atan2(a.nx, -a.nz))
      this.edge.opacity = 0.86 + 0.14 * Math.sin(t * 3.2) * move
      this.glow.position.copy(this.unit.position)
      this.glow.position.y += (z.y * k) / 2
      this.glow.quaternion.copy(this.cam.quaternion)
      this.glow.scale.setScalar(c ? Math.max(c.w, c.h) * 1.7 + 0.08 : Math.max(z.x, z.y) * 2.1 + 0.2)
      this.glow.material.opacity = (0.42 + 0.1 * Math.sin(t * 3.2) * move) * (c ? 0.3 : 1)
      this.near = this.cam.position.distanceTo(this.glow.position)
      this.mid = this.glow.position.clone()
      this.glow.material.depthTest = this.near > 3 // up close the light shows even past a rail
      this.pin.position.copy(this.unit.position)
      this.pin.position.y += z.y * k + (c ? 0.15 : 0.34) + (c ? 0.015 : 0.04) * Math.sin(t * 3) * move
    }
    if (this.pulse) {
      const f = (t - this.pulse.t) / (move ? 0.45 : 0.7),
        b = this.beam
      b.visible = f < 1
      if (f < 1) {
        b.position.copy(this.pulse.at)
        b.quaternion.copy(this.cam.quaternion)
        b.scale.setScalar(move ? 0.08 + 0.3 * ease(f) : 0.24)
        b.material.opacity = 1 - f
      } else this.pulse = null
    }
  }
  /** Draw a little nearer the eye than it stands, so neighbours on the shelf never bite into the outline. */
  lift(m) {
    m.onBeforeRender = r => {
      const d = Math.max(0.3, this.near || 3),
        n = this.cam.near,
        k = d < 4 ? 0.1 : 0.01
      r.getContext().depthRange(0, (1 - n / (d - k)) / (1 - n / d))
    }
    m.onAfterRender = r => r.getContext().depthRange(0, 1)
  }
  /** The scanner found it. */
  scanned() {
    if (this.mid) this.pulse = {t: performance.now() / 1000, at: this.mid.clone()}
  }
  /** The pin keeps about the same size on screen, so it never covers what it points at. */
  sizePin(eye) {
    if (this.pin.visible)
      this.pin.scale.setScalar(
        Math.min(
          1,
          Math.max(0.24, Math.hypot(this.pin.position.x - eye.x, this.pin.position.y - eye.y - 1.62, this.pin.position.z + eye.z) / 6),
        ),
      )
  }
  dispose() {
    for (const m of [...this.unit.children]) drop(m)
    this.edge.dispose()
  }
}
