// The Spring's small extras. park/tide-motion.mjs already breathes and rocks the Tidekeeper; this adds its blink,
// the bob of each boat and, every few minutes, one more boat rising out of the pool. Also the lagoon's petal boats.
import * as T from 'three'
import {ctx, V} from '../core/scene-context.mjs'
import {every} from '../core/clock.mjs'
import {lift} from './detach-parts.mjs'

const TAU = Math.PI * 2
// A blink of width w seconds starting at a: 0 open, 1 shut.
const shut = (t, a, w) => (t < a || t > a + w ? 0 : Math.sin(((t - a) / w) * Math.PI))
// A slow wave that is exactly zero at t = 0, whatever its phase.
export const sway = (t, period, phase = 0) => Math.sin((TAU * t) / period + phase) - Math.sin(phase)
const Y = new T.Vector3(0, 1, 0)

export function runSpringBoats(moves) {
  lagoon(moves)
  const root = ctx.groups.spring,
    find = n => root?.getObjectByName(n)
  const head = find('tide-head'),
    pupils = find('tide-pupils'),
    gift = find('gift-boat'),
    headHome = head?.position.y
  const orbit = find('tide-boats')?.children.filter(o => o.name === 'orbit-boat') ?? []
  if (!head) {
    console.warn('moves: no Tidekeeper')
    return
  }
  const lidMat = new T.MeshStandardMaterial({color: '#2440b8', emissive: '#14206a', roughness: 0.5, flatShading: true}),
    creaseMat = new T.MeshBasicMaterial({color: '#e8ae48'})
  // Lids: front half shells over each eye, drawn down from the brow, with a gold lash line once they are nearly shut.
  const cap = new T.SphereGeometry(1, 16, 10, 0, Math.PI)
  const smile = new T.CatmullRomCurve3(
    Array.from({length: 13}, (_, i) => {
      const x = (i / 6 - 1) * 0.72,
        y = -0.4 + x * x * 0.55
      return new T.Vector3(x, y, Math.sqrt(1 - x * x - y * y) + 0.035)
    }),
  )
  const lash = new T.TubeGeometry(smile, 24, 0.035, 5)
  const lids = [-1, 1].map(s => {
    const o = new T.Mesh(cap, lidMat)
    o.name = 'lid-lower'
    o.visible = false
    o.userData.moving = true
    o.position.copy(V(s * 1.62, 8.67, 24.5))
    o.scale.set(1.36, 1.42, 1.12)
    const edge = new T.Mesh(lash, creaseMat)
    edge.userData.moving = true
    o.add(edge)
    root.add(o)
    return o
  })
  const hull = new T.Group()
  hull.name = 'rising-boat'
  hull.visible = false
  if (gift) {
    for (const o of gift.children) {
      const c = o.clone()
      c.userData.moving = true
      hull.add(c)
    }
    root.add(hull)
  }
  const rides = orbit.map((o, i) => ({
    o,
    home: o.position.clone(),
    f: i * 1.9,
    period: 4.2 + (i % 3) * 0.6,
    tangent: new T.Vector3(-o.position.z, 0, o.position.x).normalize(),
  }))
  const trains = moves.trains,
    walk = trains?.track.nearest(16.59, -22)
  const palm = gift?.position.clone()
  const EVERY = 240,
    FIRST = 45,
    RISE = 34
  function update(t) {
    const b = head.position.y - headHome
    if (gift) {
      gift.quaternion.setFromAxisAngle(Y, 0.18 + 0.12 * sway(t, 13))
      gift.position.y = palm.y + 0.06 * sway(t, 4.5, 0.7)
    }
    let k = Math.max(shut(t % 7, 5, 0.26), shut(t % 23, 19.4, 0.22))
    // A train crossing the arrival walk gets one slow blink and then another.
    if (trains)
      for (const q of trains.fleet) {
        const d = trains.state(q.phase + t).s - walk
        if (d > 4 && d < 20) k = Math.max(k, shut(d, 4, 7), shut(d, 12, 8))
      }
    for (const o of lids) {
      o.visible = k > 0.02
      o.scale.y = 1.42 * k
      o.position.y = 8.67 + 1.42 * (1 - k) + b
      o.children[0].visible = k > 0.85
    }
    pupils.scale.y = 1 - 0.5 * k
    pupils.position.y += 8.6 * 0.5 * k
    for (const r of rides) {
      r.o.position.y = r.home.y + 0.09 * sway(t, r.period, r.f)
      r.o.quaternion.setFromAxisAngle(r.tangent, 0.05 * sway(t, r.period * 1.3, r.f))
    }
    const u = (((t - FIRST) % EVERY) + EVERY) % EVERY
    hull.visible = t >= FIRST && u < RISE && hull.children.length > 0
    if (hull.visible) {
      const h = u / RISE,
        e = h * h * (3 - 2 * h)
      hull.position.copy(V(Math.sin(h * 9) * 0.3, 0.3 + 12.2 * e, 20.2))
      hull.rotation.y = Math.sin(h * 5) * 0.5
      hull.scale.setScalar(1.15 * T.MathUtils.smoothstep(h, 0, 0.08) * (1 - T.MathUtils.smoothstep(h, 0.9, 1)))
    }
  }
  update(0)
  every(update)
  moves.spring = {update, hull, rides}
}

// The petal boats on the Little Lagoon table ride their own water.
function lagoon(moves) {
  const F = ctx.D.levels['0'] + 0.08,
    WHI = F + 0.83,
    WLO = F + 0.575
  const toys = [
    [-30.55, WHI, 43.92],
    [-29.68, WHI, 43.98],
    [-31.3, WLO, 44.9],
    [-29.25, WLO, 44.4],
    [-30.7, WLO, 44.52],
    [-31.38, WHI, 43.9],
  ].map(([x, y, z], n) => {
    const spec = {from: 'S7', level: '0', box: [x - 0.15, z - 0.15, 0.3, 0.3], y: [y + 0.018, y + 0.34], pivot: [x, y, z]}
    const o = new T.Group()
    o.position.copy(V(x, y, z))
    o.name = 'petal boat ' + (n + 1)
    for (const p of [lift({...spec, src: 'artLagoon', keep: false}), lift({...spec, instanced: true, keep: false})])
      for (const m of [...p.children]) {
        m.position.add(p.position).sub(o.position)
        m.userData.moving = true
        o.add(m)
      }
    ctx.groups.lagoon0?.add(o)
    return {o, y, f: n * 1.9, period: 2.6 + (n % 3) * 0.35}
  })
  const update = t => {
    for (const q of toys) {
      q.o.position.y = q.y + 0.006 * sway(t, q.period, q.f)
      q.o.rotation.set(0.05 * sway(t, q.period * 1.25, q.f + 1), 0.05 * sway(t, q.period, q.f), 0.04 * sway(t, q.period, q.f + 2))
    }
  }
  update(0)
  every(update)
  moves.lagoon = toys
}
