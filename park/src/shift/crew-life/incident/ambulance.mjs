// The tiny hover ambulance: a cream pill with a mint stripe, a bubble to drive from, two lamps and a ring it floats on.
import * as T from 'three'
import {builder, solid, lit, glass} from '../../../core/prop-kit.mjs'

function mesh(fn) {
  const b = builder()
  fn(b)
  const geo = b.done(false),
    g = new T.Group()
  for (const [k, m] of [['solid', solid], ['glow', lit], ['glass', glass]])
    if (geo[k]) g.add(new T.Mesh(geo[k], m))
  return g
}

export function createAmbulance() {
  const root = new T.Group()
  root.name = 'ambulance'
  // built with the front toward -z of the kit, which is the way it flies
  const hull = mesh(b => {
    b.ball(0.5, 0, 0.62, 0.05, {c: ['#e8dcc0', '#fffdf2'], detail: 3, s: [0.95, 0.78, 1.45]})
    b.ring(0.485, 0.045, 0, 0.62, 0.05, {c: '#2fbf9a', rx: Math.PI / 2, s: [0.97, 1.46, 1], n: 40})
    b.ball(0.3, 0, 0.84, -0.42, {c: '#bfefff', glass: true, detail: 2, s: [1, 0.85, 1]})
    b.ball(0.11, 0, 0.82, -0.4, {c: '#a7b8ff', detail: 2})
    for (const s of [-1, 1]) {
      b.ball(0.025, s * 0.04, 0.85, -0.5, {c: '#1b1030', glow: true})
      b.ball(0.09, s * 0.33, 0.62, -0.56, {c: '#fff2a8', glow: true, s: [1, 0.7, 0.5]})
      b.ball(0.07, s * 0.29, 0.56, 0.7, {c: '#ff5f8a', glow: true, s: [1, 0.7, 0.5]})
      // a bandage coil on each door
      for (let i = 0; i < 26; i++) {
        const a = i * 0.55,
          r = 0.012 + i * 0.0048
        b.ball(0.02, s * 0.482, 0.62 + Math.sin(a) * r, 0.12 + Math.cos(a) * r, {c: '#2f8f86', detail: 0})
      }
      b.bar([[s * 0.34, 0.45, 0.55], [s * 0.5, 0.33, 0.68], [s * 0.54, 0.33, 0.86]], 0.035, {c: '#2fbf9a', n: 6})
    }
    b.cyl(0.04, 0.08, 0, 1.05, 0.06, {c: '#2f8f86'})
    b.box(0.34, 0.05, 0.14, 0, 1.11, 0.06, {c: '#2f8f86', bevel: 0.015})
  })
  const lamps = [-1, 1].map(s => {
    const l = mesh(b => b.ball(0.085, 0, 0, 0, {c: s < 0 ? '#ff5f8a' : '#5fc8ff', glow: true, s: [1, 0.85, 1]}))
    l.position.set(s * 0.11, 1.17, -0.06)
    return l
  })
  const ring = mesh(b => {
    b.ring(0.42, 0.06, 0, 0, 0, {c: '#3b2560', rx: Math.PI / 2, n: 30})
    b.ring(0.42, 0.022, 0, -0.05, 0, {c: '#8ff0ff', glow: true, rx: Math.PI / 2, n: 30})
    for (let i = 0; i < 6; i++) b.ball(0.045, Math.cos(i * 1.047) * 0.42, 0.04, Math.sin(i * 1.047) * 0.42, {c: '#8ff0ff', glow: true})
  })
  ring.position.set(0, 0.24, 0)
  ring.scale.set(1, 1, 1.45)
  root.add(hull, ...lamps, ring)
  return {
    group: root,
    frame(t, moving, still) {
      hull.position.y = still ? 0 : Math.sin(t * 3.1) * 0.035
      hull.rotation.x += ((moving ? -0.09 : 0) - hull.rotation.x) * 0.12
      lamps.forEach((l, i) => {
        l.scale.setScalar(still ? 1 : 0.8 + 0.4 * Math.max(0, Math.sin(t * 6 + i * Math.PI)))
      })
    },
    dispose() {
      root.removeFromParent()
      root.traverse(o => o.isMesh && o.geometry.dispose())
    },
  }
}

export function createStretcher() {
  return mesh(b => {
    b.box(0.62, 0.07, 1.35, 0, 0, 0, {c: '#ffd83a', bevel: 0.025})
    b.box(0.5, 0.05, 1.2, 0, 0.05, 0, {c: '#fffdf2', bevel: 0.015})
    b.ball(0.17, 0, 0.1, -0.45, {c: '#bfefff', s: [1.3, 0.55, 0.85]})
    for (const x of [-0.27, 0.27])
      b.bar([[x, -0.02, -0.82], [x, -0.02, 0.82]], 0.022, {c: '#2f8f86', n: 6, smooth: false})
  })
}

/** The pin over the spot, seen over the crowd and from across the land. */
export function createBeacon() {
  const g = new T.Group(),
    mark = mesh(b => {
      b.lathe([[0.001, 0], [0.2, 0.34], [0.3, 0.55], [0.24, 0.76], [0.001, 0.84]], 0, 0, 0, {c: '#ff5f8a', glow: true, n: 18})
      b.box(0.09, 0.27, 0.62, 0, 0.6, 0, {c: '#fffdf2', glow: true})
      b.ball(0.06, 0, 0.36, 0, {c: '#fffdf2', glow: true, s: [1, 1, 5]})
    }),
    beam = new T.Mesh(
      new T.CylinderGeometry(0.05, 0.4, 3.4, 16, 1, true),
      new T.MeshBasicMaterial({
        color: '#ff8fb4',
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
        blending: T.AdditiveBlending,
        side: T.DoubleSide,
      }),
    )
  g.add(mark, beam)
  return {
    group: g,
    // the pin grows with distance so it still reads from across the street, and shrinks to size up close
    frame(t, still, far = 0) {
      const k = Math.min(3, Math.max(1, far / 13))
      mark.scale.setScalar(k)
      beam.scale.set(k, 1 + (k - 1) * 0.5, k)
      beam.position.y = 1.7 * beam.scale.y
      beam.material.opacity = 0.16 + (k - 1) * 0.08
      mark.position.y = 3.4 * beam.scale.y + (still ? 0 : Math.sin(t * 3) * 0.14)
      mark.rotation.y = still ? 0 : t * 1.6
    },
    dispose() {
      g.removeFromParent()
      beam.geometry.dispose()
      beam.material.dispose()
      mark.traverse(o => o.isMesh && o.geometry.dispose())
    },
  }
}
