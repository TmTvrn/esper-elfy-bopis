// Track of the Skyway racer circuit: its colours, the banked frames along the centreline, the merged painted-surface
// buffer, the ribbon cross-section and the frame a racer is placed in.
import {norm, v3, PI, UP, HW} from '../../../motion/skyway-circuit.mjs'
import * as T from 'three'
import {cos, sin, ctx} from '../../../core/scene-context.mjs'
import {thin} from '../../../core/thin-mesh.mjs'

export const C = {
  road: '#46406e',
  roadD: '#2a2548',
  wall: '#3a3163',
  wallL: '#8a6fd1',
  wallM: '#514284',
  orange: '#ff8a2a',
  orangeH: '#ff6919',
  yellow: '#ffd23f',
  amber: '#ffb338',
  lime: '#c9f23a',
  pink: '#f23d9d',
  coral: '#ff478a',
  cream: '#fff1c4',
  ink: '#16141f',
  inkL: '#241e3c',
  shadow: '#1a1533',
  shadowD: '#120e24',
  blue: '#2f78ff',
  cyan: '#4fd3ff',
  cyanH: '#24e4ff',
  silver: '#cfd5e2',
  steel: '#8d97b2',
  red: '#e0261f',
  mint: '#5be3b0',
  teal: '#2bb7b0',
  white: '#f6f2ea',
}

// ---- frames: tangent f, surface normal u, lateral axis r (arithmetic cross, = to the right of travel) ---------------------------
export function frames({P, U}) {
  const n = P.length,
    F = []
  for (let i = 0; i < n; i++) {
    const a = P[Math.max(0, i - 1)],
      b = P[Math.min(n - 1, i + 1)]
    const f = norm(v3(b[0] - a[0], b[1] - a[1], b[2] - a[2]))
    F.push({p: v3(...P[i]), f, u: U[i] ? norm(v3(...U[i])) : null, k: 0})
  }
  // signed horizontal curvature, smoothed
  const k = F.map((q, i) => {
    if (q.u) return 0
    const a = F[Math.max(0, i - 2)].f,
      b = F[Math.min(n - 1, i + 2)].f,
      ds = F[Math.max(0, i - 2)].p.distanceTo(F[Math.min(n - 1, i + 2)].p) || 1
    let d = Math.atan2(b.z, b.x) - Math.atan2(a.z, a.x)
    while (d > PI) d -= 2 * PI
    while (d < -PI) d += 2 * PI
    return d / ds
  })
  const ks = k.map((_, i) => {
    let s = 0,
      c = 0
    for (let j = -6; j <= 6; j++) {
      const q = k[i + j]
      if (q !== undefined) {
        s += q
        c++
      }
    }
    return s / c
  })
  for (let i = 0; i < n; i++) {
    const q = F[i]
    if (!q.u) {
      const R0 = norm(new T.Vector3().crossVectors(UP, q.f)),
        U0 = new T.Vector3().crossVectors(q.f, R0).normalize()
      const phi = Math.max(-0.38, Math.min(0.38, ks[i] * 0.55))
      q.u = U0.clone().multiplyScalar(cos(phi)).addScaledVector(R0, -sin(phi)).normalize()
    }
    q.r = norm(new T.Vector3().crossVectors(q.u, q.f))
  }
  return F
}

// ---- ribbon meshes -----------------------------------------------------------------------------------------------------------
export function sweep(g, F, prof, color, {lit = false, mask = null, from = 0, to = F.length - 1} = {}) {
  const pos = [],
    idx = []
  const m = prof.length
  for (let i = from; i <= to; i++) {
    const q = F[i]
    for (const [lat, vert] of prof) {
      const p = q.p.clone().addScaledVector(q.r, lat).addScaledVector(q.u, vert)
      pos.push(p.x, p.y, -p.z)
    }
  }
  for (let i = 0; i < to - from; i++) {
    if (mask && !mask(i + from)) continue
    for (let j = 0; j < m - 1; j++) {
      const a = i * m + j,
        b = a + 1,
        c = a + m,
        d = c + 1
      idx.push(a, b, c, b, d, c)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  const mat = lit
    ? new T.MeshBasicMaterial({color, side: T.DoubleSide})
    : new T.MeshStandardMaterial({color, roughness: 0.88, flatShading: true, side: T.DoubleSide})
  const o = new T.Mesh(geo, mat)
  g.add(o)
  return o
}

// Painted surfaces share one opaque buffer. Coordinates remain in plan space until the final write.
export function bodywork(g, name = 'Skyway • painted metal and racing silks') {
  const pos = [],
    rgb = [],
    idx = [],
    colors = new Map()
  function ink(c) {
    if (typeof c !== 'string') return c
    if (!colors.has(c)) colors.set(c, new T.Color(c))
    return colors.get(c)
  }
  const tint = (c, f) => ink(c).clone().multiplyScalar(f)
  function face(points, ...swatches) {
    const n = pos.length / 3
    points.forEach(([x, y, z], i) => {
      pos.push(x, y, -z)
      const {r, g, b} = ink(swatches[i % swatches.length])
      rgb.push(r, g, b)
      if (i >= 2) idx.push(n, n + i - 1, n + i)
    })
  }
  const around = (n, f) => Array.from({length: n}, (_, i) => f((i * 2 * PI) / n, i))
  function band(a, b, c, d = c, shade = 0) {
    a.forEach((p, i) => {
      const j = (i + 1) % a.length,
        k = 1 - shade * (0.5 - 0.5 * cos((2 * PI * (i + 1)) / a.length))
      const l = tint(c, k),
        h = tint(d, k)
      face([p, a[j], b[j], b[i]], l, l, h, h)
    })
  }
  function rod(a, b, r, c, R = r, d = c, n = 7, caps = true, shade = 0.56) {
    const axis = norm(v3(...b).sub(v3(...a))),
      u = norm(v3().crossVectors(axis, Math.abs(axis.y) < 0.94 ? UP : v3(0, 0, 1))),
      v = v3().crossVectors(u, axis)
    const ring = (p, w) =>
      around(n, t =>
        v3(...p).addScaledVector(u, w * sin(t)).addScaledVector(v, w * cos(t)).toArray(),
      )
    const m = ring(a, r),
      l = ring(b, R)
    band(m, l, c, d, shade)
    if (caps) {
      face(m, c)
      face(l, d)
    }
  }
  function oval(x, y, z, w, d, c, n = 10) {
    face(
      around(n, t => [x + w * cos(t), y, z + d * sin(t)]),
      c,
    )
  }
  function orb(x, y, z, w, h, d, c, top = c, n = 8, shade = 0.43) {
    const ring = (v, s) => around(n, t => [x + w * s * cos(t), y + v * h, z + d * s * sin(t)])
    const a = ring(-0.68, 0.73),
      b = ring(0, 1),
      e = ring(0.7, 0.72)
    band(a, b, shade > 0 ? tint(c, 1 - shade * 1.35) : c, c, shade)
    band(b, e, c, top, shade * 0.75)
    for (let i = 0; i < n; i++) {
      face([a[i], a[(i + 1) % n], [x, y - h, z]], shade > 0 ? tint(c, 1 - shade * 1.48) : c)
      face([e[i], e[(i + 1) % n], [x, y + h, z]], top)
    }
  }
  // Tapered double-sided luminous energy ribbon along a 3D polyline (zero extra draw calls).
  function glowRibbon(pts, w0, w1, c0, c1, up = UP) {
    const n = pts.length
    if (n < 2) return
    const side = i => {
      const a = v3(...pts[Math.max(0, i - 1)]),
        b = v3(...pts[Math.min(n - 1, i + 1)])
      const dir = b.sub(a),
        s = v3().crossVectors(dir, up)
      return s.lengthSq() < 1e-5 ? v3(1, 0, 0) : s.normalize()
    }
    const col = t => ink(c0).clone().lerp(ink(c1), t)
    let pL, pR, pC
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1),
        w = w0 + (w1 - w0) * t,
        s = side(i),
        p = v3(...pts[i])
      const L = p.clone().addScaledVector(s, -w).toArray(),
        R = p.clone().addScaledVector(s, w).toArray(),
        cc = col(t)
      if (i > 0) face([pL, pR, R, L], pC, pC, cc, cc)
      pL = L
      pR = R
      pC = cc
    }
  }
  // Clipped corners wrap around to the back, including the shadow edge along the underside.
  function plate(x, y, z, w, h, d, c, r = 0.026, bevel = 0.012) {
    const ring = (a, b, depth) =>
      [
        [-a + r, -b],
        [a - r, -b],
        [a, -b + r],
        [a, b - r],
        [a - r, b],
        [-a + r, b],
        [-a, b - r],
        [-a, -b + r],
      ].map(([u, v]) => [x + u, y + v, z + depth])
    const a = ring(w / 2, h / 2, d / 2),
      b = ring(w / 2, h / 2, -d / 2 + bevel),
      f = ring(w / 2 - bevel, h / 2 - bevel, -d / 2)
    face(a, tint(c, 0.67))
    band(a, b, tint(c, 0.5), c, 0.24)
    band(b, f, c, tint(c, 1.45), 0.55)
    face(f, ...f.map(p => tint(c, 0.82 + ((p[1] - y) / h) * 0.48)))
  }
  function finish() {
    const m = new T.BufferGeometry()
    m.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    m.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
    m.setIndex(idx)
    const mesh = new T.Mesh(m, new T.MeshBasicMaterial({vertexColors: true, side: T.DoubleSide}))
    mesh.name = name
    thin(mesh)
    g.add(mesh)
  }
  return {face, band, around, rod, orb, oval, plate, glowRibbon, tint, finish}
}

// A single chamfered section replaces overlapping guardrails and the coplanar underside.
// It follows the original bank normals even on the inverted part of the loop.
export function ribbonFull({face}, F) {
  const section = [
    [-0.184, 0],
    [-0.184, 0.062],
    [-0.218, 0.085],
    [-HW, 0.085],
    [-HW, 0.055],
    [-HW, -0.081],
    [-HW, -0.11],
    [-0.078, -0.11],
    [-0.052, -0.144],
    [0, -0.144],
  ]
  const edge = ['#19132f', '#ffa228', '#ffcd54', '#ff6512', '#272043', '#fc6b14', '#342358', '#1b1639', '#14122b']
  function run(a, b, c, d = c, skip = () => false) {
    const pt = (q, [r, y]) => q.p.clone().addScaledVector(q.r, r).addScaledVector(q.u, y).toArray()
    let A = pt(F[0], a),
      B = pt(F[0], b)
    for (let i = 1; i < F.length; i++) {
      const D = pt(F[i], a),
        E = pt(F[i], b)
      if (!skip(i)) face([A, B, E, D], c, d, d, c)
      A = D
      B = E
    }
  }
  run([-0.184, 0], [0.184, 0], '#19152c', '#3f345a')
  run([-0.012, 0.004], [0.012, 0.004], C.lime, C.lime, i => (i >> 2) % 3 === 2)
  for (const s of [-1, 1]) {
    const profile = section.map(([x, y]) => [x * s, y])
    edge.forEach((c, i) => run(profile[i], profile[i + 1], c, i === 4 ? '#100e2c' : i === 6 ? '#171236' : c))
  }
}

// ---- minimal model frame for the racers ------------------------------------------------------------------------------------------
// place(P,f,u,s) -> K(kind, lx,ly,lz, w,h,d, colour, lit, rx,ry,rz) with x forward, y up, z to the right
export function place(P, f, u, s) {
  const r = norm(new T.Vector3().crossVectors(u, f))
  const fs = v3(f.x, f.y, -f.z),
    us = v3(u.x, u.y, -u.z),
    ws = new T.Vector3().crossVectors(fs, us).normalize()
  const q0 = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(fs, us, ws))
  const K = (kind, lx, ly, lz, w, h, d, col, lit = false, rx = 0, ry = 0, rz = 0) => {
    const p = P.clone().addScaledVector(f, lx * s).addScaledVector(u, ly * s).addScaledVector(r, lz * s)
    const ql = new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz))
    // K takes overall dimensions. The shared radial primitives use unit radii.
    if (kind === 'post' || kind === 'spire' || kind === 'round' || kind === 'seed' || kind === 'dome') {
      w /= 2
      d /= 2
      if (kind === 'round' || kind === 'seed') h /= 2
    }
    ctx.put(kind, p.x, p.y, p.z, w * s, h * s, d * s, col, q0.clone().multiply(ql), 0, 0, lit)
  }
  K.point = (x, y, z) =>
    P.clone().addScaledVector(f, x * s).addScaledVector(u, y * s).addScaledVector(r, z * s).toArray()
  return K
}
