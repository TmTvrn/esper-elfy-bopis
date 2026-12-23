// Shared by the Tanglefin poses: colours, tube meshes, and the hull frame (x forward to the bow, y up, z to port) with its shape.
import * as T from 'three'
import {V, cos, sin, ctx} from '../../core/scene-context.mjs'
import {tau} from '../../core/math.mjs'

// 60 / 30 / 10: green and teal hull, pink tentacles and sacs, amber light and orange eyes.
export const K = {
  hull: '#137061',
  hullD: '#103e48',
  hullL: '#48a882',
  keel: '#132b3a',
  brass: '#ffc046',
  brassL: '#ffe07a',
  brassD: '#bb6925',
  copper: '#c96832',
  iron: '#2a2c3d',
  pink: '#ff8fa8',
  pink2: '#f2708f',
  pink3: '#ffb4a6',
  coral: '#ff6b7d',
  lilac: '#cf8fd0',
  lilac2: '#a77fd6',
  orange: '#ff8a3a',
  orangeD: '#d9622b',
  cream: '#fbe6d3',
  amber: '#ffb845',
  glow: '#ffe3a1',
  dark: '#2a1426',
  maw: '#40142a',
  sac: '#f6d3b6',
  fin: '#5db596',
  finD: '#2f7a68',
  tealB: '#66e0bf',
  steam: '#efe5ea',
  wood: '#b8905c',
  woodD: '#8a6a42',
}
export const q_ = (rx = 0, ry = 0, rz = 0) => new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'XYZ'))
export const faceQ = n => new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(n[0], n[1], -n[2]).normalize())
// ---- one merged, vertex-coloured mesh per pose for every tentacle and stalk ---------------------
const mesher = () => ({pos: [], col: [], idx: [], n: 0})

export function addTube(M, pts, rfn, cfn, {seg = 8, flat = 1, step = 0.7} = {}) {
  const curve = new T.CatmullRomCurve3(
    pts.map(p => V(...p)),
    false,
    'centripetal',
  )
  const N = Math.max(8, Math.ceil(curve.getLength() / step)),
    base = M.n
  let nrm = null
  for (let i = 0; i <= N; i++) {
    const s = i / N,
      p = curve.getPointAt(s),
      t = curve.getTangentAt(s)
    if (!nrm) {
      const ref = Math.abs(t.y) > 0.92 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0)
      nrm = ref.sub(t.clone().multiplyScalar(ref.dot(t))).normalize()
    } else nrm = nrm.sub(t.clone().multiplyScalar(nrm.dot(t))).normalize()
    const b = new T.Vector3().crossVectors(t, nrm),
      r = rfn(s),
      c = cfn(s)
    for (let k = 0; k < seg; k++) {
      const a = (k / seg) * tau,
        o = nrm.clone().multiplyScalar(cos(a) * r * flat).addScaledVector(b, sin(a) * r)
      M.pos.push(p.x + o.x, p.y + o.y, p.z + o.z)
      const h = 0.87 + (0.26 * o.y) / r
      M.col.push(c.r * h, c.g * h, c.b * h)
    }
  }
  for (let i = 0; i < N; i++)
    for (let k = 0; k < seg; k++) {
      const a = base + i * seg + k,
        b = base + i * seg + ((k + 1) % seg),
        c = base + (i + 1) * seg + k,
        d = base + (i + 1) * seg + ((k + 1) % seg)
      M.idx.push(a, c, b, b, c, d)
    }
  const tip = curve.getPointAt(1),
    tc = cfn(1),
    ti = base + (N + 1) * seg
  M.pos.push(tip.x, tip.y, tip.z)
  M.col.push(tc.r, tc.g, tc.b)
  for (let k = 0; k < seg; k++) M.idx.push(base + N * seg + k, ti, base + N * seg + ((k + 1) % seg))
  M.n = ti + 1
}
export const ramp = (a, b, p = 1.6) => {
  const A = new T.Color(a),
    B = new T.Color(b)
  return s => A.clone().lerp(B, Math.pow(s, p))
}
export const taper =
  (r, k = 0.8) =>
  s =>
    r * Math.pow(1 - s, k) + 0.05
const wormMat = new T.MeshStandardMaterial({vertexColors: true, roughness: 0.78, side: T.DoubleSide, emissive: '#10282a'})

// A tentacle tube with a small lit bulb at the tip: reads as a sucker pad by day and a glow-tip at night.
export function limb(M, pts, rfn, cfn, opt, bulb = 0.22) {
  addTube(M, pts, rfn, cfn, opt)
  const t = pts[pts.length - 1]
  if (bulb) ctx.put('round', t[0], t[1], t[2], bulb, bulb, bulb, '#ffb0c8', 0, 0, 0, true)
}

export function flush(P) {
  const g = new T.BufferGeometry(),
    M = P.M
  g.setAttribute('position', new T.Float32BufferAttribute(M.pos, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(M.col, 3))
  g.setIndex(M.idx)
  g.computeVertexNormals()
  const m = new T.Mesh(g, wormMat)
  m.name = 'tentacles'
  ctx.group(P.name).add(m)
}
const rimMat = new T.MeshBasicMaterial({vertexColors: true})

export function nightRim(P, n) {
  const M = mesher(),
    c = new T.Color('#ffe9ae')
  // the fin rims plus one painted line along each side of the belly
  const belly = [-1, 1].map(side =>
    Array.from({length: 19}, (_, i) => {
      const x = -11 + i
      const q = surf(x, -2.9, side)
      return q && [x + q.n[0] * 0.2, -2.9 + q.n[1] * 0.2, q.z + q.n[2] * 0.2]
    }).filter(Boolean),
  )
  for (const r of P.rims)
    addTube(
      M,
      r.map(P.W),
      () => 0.46,
      () => c,
      {seg: 5, step: 0.9},
    )
  for (const r of belly)
    addTube(
      M,
      r.map(P.W),
      () => 0.2,
      () => c,
      {seg: 5, step: 0.9},
    )
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(M.pos, 3))
  g.setAttribute(
    'color',
    new T.Float32BufferAttribute(
      M.col.map((v, i) => c.toArray()[i % 3]),
      3,
    ),
  ) // flat, no tube shading
  g.setIndex(M.idx)
  const m = new T.Mesh(g, rimMat)
  m.name = 'finRim'
  n.add(m)
}

// ---- a pose: local hull frame -> world ---------------------------------------------------------
export function pose(name, o, yaw, pitch = 0, roll = 0) {
  const q = q_(0, yaw, 0).multiply(q_(0, 0, pitch)).multiply(q_(roll, 0, 0)),
    O = V(...o)
  const W = l => {
    const v = new T.Vector3(l[0], l[1], -l[2]).applyQuaternion(q).add(O)
    return [v.x, v.y, -v.z]
  }
  const Wd = l => {
    const v = new T.Vector3(l[0], l[1], -l[2]).applyQuaternion(q)
    return [v.x, v.y, -v.z]
  }
  const P = {
    name,
    o,
    yaw,
    q,
    W,
    Wd,
    M: mesher(),
    rims: [],
    put(kind, l, s, c, rot, lit = false) {
      const q2 = rot?.isQuaternion ? rot : q_(...(rot || [0, 0, 0])),
        w = W(l)
      ctx.put(kind, w[0], w[1], w[2], s[0], s[1], s[2], c, q.clone().multiply(q2), 0, 0, lit)
    },
    beam(a, b, r, c, lit = false) {
      ctx.beam(W(a), W(b), r, c, lit)
    },
    tube(pts, rfn, cfn, opt) {
      addTube(P.M, pts.map(W), rfn, cfn, opt)
    },
  }
  ctx.group(name)
  return P
}
// ---- hull geometry in the local frame ---------------------------------------------------------
export const HE = [{c: [-3.5, 0.4, 0], r: [10.2, 5.3, 6.4]}, {c: [2.5, -0.4, 0], r: [8.2, 4.4, 5.2]}]

export function surf(x, y, side = 1) {
  let best = null
  for (const {c, r} of HE) {
    const a = (x - c[0]) / r[0],
      b = (y - c[1]) / r[1],
      k = 1 - a * a - b * b
    if (k <= 0) continue
    const z = r[2] * Math.sqrt(k)
    if (!best || z > best.z) best = {z, n: [(x - c[0]) / r[0] ** 2, (y - c[1]) / r[1] ** 2, z / r[2] ** 2]}
  }
  if (!best) return null
  const l = Math.hypot(...best.n)
  return {z: best.z * side, n: [best.n[0] / l, best.n[1] / l, (side * best.n[2]) / l]}
}

export function top(x, z = 0) {
  let y = -9
  for (const {c, r} of HE) {
    const a = (x - c[0]) / r[0],
      b = z / r[2],
      k = 1 - a * a - b * b
    if (k > 0) y = Math.max(y, c[1] + r[1] * Math.sqrt(k))
  }
  return y
}

// Lightweight ruled surfaces for enamel, rolled brass edges and fins. The
// new surfaces share the vertex-coloured draw with the feelers.
export function sheet(P, n, m, vertex, closed = false) {
  const M = P.M,
    base = M.n,
    stride = closed ? n : n + 1
  for (let j = 0; j <= m; j++)
    for (let i = 0; i < stride; i++) {
      const [p, c] = vertex(i / n, j / m, j),
        [x, y, z] = P.W(p),
        t = c.isColor ? c : new T.Color(c)
      M.pos.push(x, y, -z)
      M.col.push(t.r, t.g, t.b)
      M.n++
      if (j && i < n) {
        const a = base + stride * (j - 1) + i,
          b = base + stride * (j - 1) + ((i + 1) % stride)
        M.idx.push(a, b, a + stride, b, b + stride, a + stride)
      }
    }
}

export function enamel(P, [x, y, z], [rx, ry, rz], shade, base, high, n = 24) {
  const low = ramp(shade, base, 0.86),
    sky = ramp(base, high, 1.6)
  sheet(
    P,
    n,
    12,
    (u, v) => {
      const a = tau * u,
        b = (v - 0.5) * Math.PI,
        h = sin(b)
      return [[x + rx * cos(a) * cos(b), y + ry * h, z + rz * sin(a) * cos(b)], h < 0 ? low(1 + h) : sky(h)]
    },
    true,
  )
}
