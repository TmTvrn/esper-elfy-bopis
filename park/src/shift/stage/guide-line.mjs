// The way on the floor: a dark ribbon with bright arrows, so it reads on any floor and without colour.
import * as T from 'three'
import {smooth} from '../sim/routes.mjs'
import {V, CREAM, onFloor} from './stage-kit.mjs'

export class GuideLine {
  constructor(root, world) {
    this.world = world
    this.ribbon = new T.Mesh(new T.BufferGeometry(), onFloor('#17c4ae', {transparent: true, opacity: 0.46, depthWrite: false}))
    const s = new T.Shape()
    s.moveTo(0, 0.2)
    s.lineTo(0.17, -0.06)
    s.lineTo(0.17, -0.2)
    s.lineTo(0, 0.04)
    s.lineTo(-0.17, -0.2)
    s.lineTo(-0.17, -0.06)
    s.closePath()
    const g = new T.ShapeGeometry(s)
    g.rotateX(-Math.PI / 2) // points north, which is -z on screen
    this.arrows = new T.InstancedMesh(g, onFloor(CREAM, {transparent: true, depthWrite: false}), 64)
    this.ribbon.renderOrder = 2
    this.arrows.renderOrder = 3
    this.ribbon.frustumCulled = this.arrows.frustumCulled = false
    root.add(this.ribbon, this.arrows)
  }
  frame(s, g, t, move) {
    const show = !s.choice && !s.busy && !s.ride && g.path?.length > 1
    this.ribbon.visible = this.arrows.visible = !!show
    if (show) {
      if (this.path !== g.path) {
        this.path = g.path
        this.way = g.path[0].length > 2 ? g.path : smooth(this.world.nav[s.me.l], g.path)
        this.lay(s.me)
      }
      const L = this.length,
        gap = 0.95,
        n = Math.min(64, Math.floor((L - 0.7) / gap)),
        o = ((t * 1.1 * move) % 1) * gap,
        d = (this.dummy ??= new T.Object3D())
      let k = 0
      for (let i = 0; i < n; i++) {
        const p = this.along(0.7 + i * gap + o)
        if (!p) break
        d.position.copy(V(p[0], p[2] + 0.045, p[1]))
        d.rotation.set(0, -p[3], 0)
        const e = Math.min(1, (0.7 + i * gap + o) / 1.6)
        d.scale.setScalar(0.6 + 0.4 * e)
        d.updateMatrix()
        this.arrows.setMatrixAt(k++, d.matrix)
      }
      this.arrows.count = k
      this.arrows.instanceMatrix.needsUpdate = true
    }
  }
  lay(me) {
    const P = this.way,
      y = this.world.levels[me.l],
      h = 0.11
    this.cum = [0]
    for (let i = 1; i < P.length; i++) this.cum.push(this.cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]))
    this.y0 = y
    this.length = Math.min(34, this.cum.at(-1))
    const pos = [],
      ix = []
    let n = 0
    for (let d = 0.7; d <= this.length; d += 0.3) {
      const p = this.along(d)
      if (!p) break
      const c = Math.cos(p[3]) * h,
        s = Math.sin(p[3]) * h
      pos.push(p[0] - c, p[2] + 0.03, -(p[1] + s), p[0] + c, p[2] + 0.03, -(p[1] - s))
      if (n) ix.push(n * 2 - 2, n * 2 - 1, n * 2, n * 2 - 1, n * 2 + 1, n * 2)
      n++
    }
    const g = this.ribbon.geometry
    g.dispose()
    const q = (this.ribbon.geometry = new T.BufferGeometry())
    q.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    q.setIndex(ix)
  }
  along(d) {
    const C = this.cum,
      P = this.way
    if (d > C.at(-1)) return null
    let i = 1
    while (i < C.length - 1 && C[i] < d) i++
    const f = (d - C[i - 1]) / (C[i] - C[i - 1] || 1),
      a = P[i - 1],
      b = P[i]
    return [
      a[0] + (b[0] - a[0]) * f,
      a[1] + (b[1] - a[1]) * f,
      a.length > 2 ? a[2] + (b[2] - a[2]) * f : this.y0,
      Math.atan2(b[0] - a[0], b[1] - a[1]),
    ]
  }
}
