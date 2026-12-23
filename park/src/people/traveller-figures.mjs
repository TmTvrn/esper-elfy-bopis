// The models of the crowd: seven small travellers, each as an adult and a child, plus the same folk in crew uniform.
// Each pose is one model in the prop kit, called guest_<species>_<age>_<pose> or crew_<role>_<pose>.
import * as T from 'three'
import {builder, define, geometry, PI, tau, sin, cos} from '../core/prop-kit.mjs'
import './person-shaders.mjs' // every person needs the shaders that read its flags

export const STRIDE = {}

function person(name, fn) {
  let tags
  define(name, b => {
    tags = fn(b)
  })
  const g = geometry(name).solid,
    c = g.attributes.color.array,
    pos = g.attributes.position.array,
    n = c.length / 3
  const k = new Float32Array(n * 3),
    limb = new Float32Array(n * 2)
  for (let i = 0; i < n; i++) {
    k[3 * i] = Math.abs(c[3 * i] - c[3 * i + 1]) > 1e-4 || Math.abs(c[3 * i + 1] - c[3 * i + 2]) > 1e-4 ? 1 : 0
    k[3 * i + 2] = 1
  }
  for (const t of tags.list)
    for (let i = t.from * 3; i < t.to * 3; i++) {
      if (t.type === 'head') k[3 * i + 1] = 1 + t.pivot
      else {
        const w = Math.min(1, Math.max(0, (t.top - pos[3 * i + 1]) / (t.top - t.end)))
        limb[2 * i + (t.type === 'leg' ? 0 : 1)] = t.side * w * t.reach
      }
    }
  g.setAttribute('aPerson', new T.BufferAttribute(k, 3))
  g.setAttribute('aLimb', new T.BufferAttribute(limb, 2))
  STRIDE[name] = tags.stride
}

// Cloth greys (tinted) and fixed colours (kept).
const CLOTH = '#f2f2f2',
  FOLD = '#d6d6d6',
  UNDER = '#a4a4a4',
  DEEP = '#808080'
const INK = '#1c0f30',
  BOOT = '#33213f',
  GLINT = '#fffdf4',
  GOLD = '#f2bb4c',
  BRONZE = '#9a5f2e',
  MIST = '#a9cbe0',
  MISTD = '#7fa3bf',
  MISTU = '#4d6a8c',
  ORANGE = '#ff8a32',
  CREAM = '#fff1cc'

// Three dark, five middle, four light, so neighbours still differ in grayscale.
export const TINTS = [
  '#c22a5c',
  '#3a5fd0',
  '#16767d',
  '#f5763c',
  '#a783ee',
  '#25b08a',
  '#f074a4',
  '#c8941c',
  '#fff2c8',
  '#ffd650',
  '#a9f3d2',
  '#bcdcff',
]
// Heights are in metres to the top of the crest; `k` turns adult proportions into a child's.
export const SPECIES = [
  {key: 'finn', name: 'Finback', skin: '#7f9ff0', belly: '#c4d6ff', crest: '#3f3fa0', scarf: '#b8456e', iris: '#ff9a5c', bar: true},
  {key: 'frill', name: 'Fanfrill', skin: '#d9a0d8', belly: '#f2d2ec', crest: '#8d3c8c', scarf: '#2f8a8f', iris: '#ffe36a'},
  {key: 'plume', name: 'Longneck', skin: '#c49cf0', belly: '#e8d4ff', crest: '#6d3f9e', scarf: '#e2a23c', iris: '#8ff7ff'},
  {key: 'pod', name: 'Sproutling', skin: '#a5dc62', belly: '#e6f6b0', crest: '#2f8f5c', scarf: '#d9632f', iris: '#fff06a'},
  {key: 'trine', name: 'Three-eye', skin: '#66d8c8', belly: '#c4f5e8', crest: '#8a3fa8', scarf: '#e8c45a', iris: '#fff3a0'},
  {key: 'shell', name: 'Shellback', skin: '#ffc06a', belly: '#ffe2b0', crest: '#96405c', scarf: '#3d7f55', iris: '#aef7d0'},
  {key: 'peak', name: 'Peakhood', skin: '#4a2c68', belly: '#6b4590', crest: '#ffb64a', scarf: '#c94a3c', iris: '#ffe45c'},
]
const bySp = Object.fromEntries(SPECIES.map(s => [s.key, s]))

// Adult body: hip, shoulder and head height; head radii; cloak radii at hem, waist, shoulder; leg spread; eye size.
const BODY = {
  finn: {hip: 0.74, sh: 1.2, neck: 1.27, hy: 1.46, r: [0.215, 0.205, 0.215], hem: 0.33, waist: 0.22, top: 0.22, leg: 0.12, eye: 0.074},
  frill: {hip: 0.68, sh: 1.1, neck: 1.16, hy: 1.36, r: [0.255, 0.195, 0.21], hem: 0.36, waist: 0.23, top: 0.22, leg: 0.13, eye: 0.074},
  plume: {hip: 0.8, sh: 1.21, neck: 1.28, hy: 1.59, r: [0.15, 0.16, 0.165], hem: 0.25, waist: 0.15, top: 0.17, leg: 0.09, eye: 0.064},
  pod: {hip: 0.5, sh: 0.86, neck: 0.93, hy: 1.1, r: [0.3, 0.245, 0.27], hem: 0.42, waist: 0.4, top: 0.29, leg: 0.17, eye: 0.092},
  trine: {hip: 0.74, sh: 1.18, neck: 1.25, hy: 1.42, r: [0.2, 0.19, 0.19], hem: 0.29, waist: 0.18, top: 0.21, leg: 0.11, eye: 0.058},
  shell: {hip: 0.62, sh: 1.04, neck: 1.1, hy: 1.29, r: [0.21, 0.19, 0.22], hem: 0.34, waist: 0.27, top: 0.23, leg: 0.15, eye: 0.07},
  peak: {hip: 0.68, sh: 1.12, neck: 1.18, hy: 1.38, r: [0.21, 0.21, 0.2], hem: 0.35, waist: 0.22, top: 0.22, leg: 0.12, eye: 0.068},
}

function rig(sp, age) {
  const A = BODY[sp]
  if (age === 'adult') return {...A, child: false, k: 1, w: 1, h: 1}
  const k = 0.62,
    w = 0.7,
    h = 0.8 // height, width, head
  const hip = A.hip * 0.53,
    sh = A.sh * 0.555,
    neck = A.neck * 0.56,
    hr = A.r.map(v => v * h)
  const hy = neck + (A.hy - A.neck) * (sp === 'plume' ? 0.5 : sp === 'trine' ? 0.72 : 0.82)
  return {
    hip,
    sh,
    neck,
    hy,
    r: hr,
    hem: A.hem * w,
    waist: A.waist * w,
    top: A.top * w,
    leg: A.leg * w,
    eye: A.eye * 0.9,
    child: true,
    k,
    w,
    h,
  }
}

// ---- geometry, in figure space: x right, y up, f towards the face ----
const V3 = (x, y, f) => new T.Vector3(x, y, f)

function sculptor(b, low) {
  const few = n => (!low ? n : n >= 10 ? 7 : n >= 8 ? 6 : n >= 6 ? 4 : n)
  let M = new T.Matrix4(),
    count = 0
  const list = [],
    tag = (info, fn) => {
      const from = count
      fn()
      list.push({...info, from, to: count})
    }
  const tri = (p, q, r, c) => {
    count++
    const P = [p, q, r].map(v => {
      const a = v.clone().applyMatrix4(M)
      return [a.x, a.y, -a.z]
    })
    b.tri(...P, {c})
  }
  const quad = (p, q, r, s, c) => {
    tri(p, q, r, c)
    tri(p, r, s, c)
  }
  const within = (m, fn) => {
    const old = M
    M = old.clone().multiply(m)
    fn()
    M = old
  }
  // Rotate about a pivot (pitch>0 tips the top forward) and shift.
  const pose = (pivot, pitch, yaw, shift, fn) =>
    within(
      new T.Matrix4().makeTranslation(pivot.x + shift.x, pivot.y + shift.y, pivot.z + shift.z)
        .multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch, yaw, 0, 'YXZ')))
        .multiply(new T.Matrix4().makeTranslation(-pivot.x, -pivot.y, -pivot.z)),
      fn,
    )
  // Stacked rings {y,rx,rz,f,x}; ring vertex 0 sits half a step right of front, so face n-1 looks straight ahead.
  function loft(rows, n, color, caps = [false, false]) {
    n = few(n)
    const R = rows.map(o =>
      Array.from({length: n}, (_, j) => {
        const a = ((j + 0.5) * tau) / n
        return V3((o.x || 0) + o.rx * sin(a), o.y, (o.f || 0) + (o.rz ?? o.rx) * cos(a))
      }),
    )
    for (let i = 1; i < R.length; i++)
      for (let j = 0; j < n; j++) {
        const k = (j + 1) % n,
          c = typeof color === 'function' ? color(i - 1, j, n) : color,
          [p, q, r, s] = [R[i - 1][j], R[i - 1][k], R[i][k], R[i][j]]
        if (c === null) continue
        if (p.distanceTo(q) < 1e-5) tri(p, r, s, c)
        else if (r.distanceTo(s) < 1e-5) tri(p, q, s, c)
        else quad(p, q, r, s, c)
      }
    const end = (i, up) => {
      const o = rows[i],
        m = V3(o.x || 0, o.y, o.f || 0),
        c = typeof color === 'function' ? color(Math.max(0, i - 1), 0, n) : color
      for (let j = 0; j < n; j++) {
        const k = (j + 1) % n
        up ? tri(R[i][j], R[i][k], m, c) : tri(R[i][k], R[i][j], m, c)
      }
    }
    if (caps[0]) end(0, false)
    if (caps[1]) end(rows.length - 1, true)
  }
  // Swept section along points. radius: number or [across, upright]; 0 closes to a point.
  function tube(pts, radii, n, color, caps = true) {
    n = few(n)
    const R = pts.map((p, i) => {
      const d = pts[Math.min(i + 1, pts.length - 1)].clone().sub(pts[Math.max(i - 1, 0)]).normalize()
      const ref = Math.abs(d.y) > 0.93 ? V3(0, 0, 1) : V3(0, 1, 0),
        side = ref.clone().cross(d).normalize(),
        up = d.clone().cross(side)
      const [w, h] = Array.isArray(radii[i]) ? radii[i] : [radii[i], radii[i]]
      return w === 0 && h === 0
        ? null
        : Array.from({length: n}, (_, j) => {
            const a = ((j + 0.5) * tau) / n
            return p.clone().addScaledVector(side, w * cos(a)).addScaledVector(up, h * sin(a))
          })
    })
    for (let i = 1; i < pts.length; i++) {
      const c = typeof color === 'function' ? color(i - 1) : color,
        A = R[i - 1],
        B = R[i]
      for (let j = 0; j < n; j++) {
        const k = (j + 1) % n
        if (A && B) quad(A[j], A[k], B[k], B[j], c)
        else if (A) tri(A[j], A[k], pts[i], c)
        else if (B) tri(pts[i - 1], B[k], B[j], c)
      }
    }
    if (caps)
      for (const [i, flip] of [[0, true], [pts.length - 1, false]])
        if (R[i]) {
          const c = typeof color === 'function' ? color(Math.max(0, i - 1)) : color
          for (let j = 1; j < n - 1; j++) flip ? tri(R[i][0], R[i][j + 1], R[i][j], c) : tri(R[i][0], R[i][j], R[i][j + 1], c)
        }
  }
  // Ellipsoid of `rings` middle rings and two poles.
  function blob(C, [a, h, d], n, rings, color) {
    if (low && rings > 1) rings--
    const rows = []
    for (let i = 0; i <= rings + 1; i++) {
      const t = -PI / 2 + (PI * i) / (rings + 1),
        s = i === 0 || i === rings + 1 ? 0 : cos(t)
      rows.push({x: C.x, f: C.z, y: C.y + h * sin(t), rx: a * s, rz: d * s})
    }
    loft(rows, n, color)
  }
  // Flat disc or dome facing n: rim sunk by `back`, centre raised by `out`.
  function disc(C, N, rx, ry, out, back, seg, c, turn = 0) {
    if (low && seg > 5) seg -= 2
    const u = V3(0, 1, 0).cross(N).normalize(),
      v = N.clone().cross(u),
      m = C.clone().addScaledVector(N, out)
    const P = Array.from({length: seg}, (_, j) => {
      const a = turn + (j * tau) / seg
      return C.clone().addScaledVector(u, rx * cos(a)).addScaledVector(v, ry * sin(a)).addScaledVector(N, -back)
    })
    for (let j = 0; j < seg; j++) tri(P[j], P[(j + 1) % seg], m, c)
  }
  return {tri, quad, loft, tube, blob, disc, pose, within, tag, list}
}

// Point and normal on an ellipsoid head in the direction given by yaw and pitch from straight ahead.
function onHead(C, r, yaw, pitch) {
  const d = V3(sin(yaw) * cos(pitch), sin(pitch), cos(yaw) * cos(pitch)),
    t = 1 / Math.hypot(d.x / r[0], d.y / r[1], d.z / r[2]),
    p = d.multiplyScalar(t)
  const N = V3(p.x / r[0] ** 2, p.y / r[1] ** 2, p.z / r[2] ** 2).normalize()
  return [p.add(C), N]
}

// A big bright eye: dark rim, coloured iris filling most of it, tall pupil, one glint. side: -1 left, 1 right, 0 middle.
function eye(S, p, N, r, iris, brow, side, child, bar) {
  const at = (o, dx, dy, out) => {
    const u = V3(0, 1, 0).cross(N).normalize(),
      v = N.clone().cross(u)
    return o.clone().addScaledVector(u, dx).addScaledVector(v, dy).addScaledVector(N, out)
  }
  S.disc(at(p, 0, 0, 0.006), N, r * 1.22, r * 1.3, 0.006, 0.022, 8, INK, PI / 8)
  S.disc(at(p, 0, 0, 0.015), N, r, r * 1.07, 0.014, 0, 8, iris, PI / 8)
  if (bar)
    S.disc(at(p, 0, -r * 0.03, 0.032), N, r * 0.86, r * 0.34, 0.004, 0, 6, INK, 0) // a wide bar
  else S.disc(at(p, -side * r * 0.12, -r * 0.04, 0.032), N, r * 0.58, r * 0.72, 0.004, 0, 6, INK, PI / 2)
  const g = at(p, r * 0.22, r * 0.3, 0.041)
  S.tri(at(g, -r * 0.24, 0, 0), at(g, r * 0.06, -r * 0.24, 0), at(g, r * 0.2, r * 0.2, 0), GLINT)
  if (brow) {
    // raised, open brow: higher in the middle, dipping outwards
    const y = r * (child ? 1.72 : 1.6),
      w = r * 1.1,
      t = r * 0.34
    const a = at(p, -w, y - (side < 0 ? r * 0.28 : 0), 0.012),
      m = at(p, 0, y + r * 0.2, 0.03),
      c = at(p, w, y - (side > 0 ? r * 0.28 : 0), 0.012)
    S.quad(a, m, at(m, 0, t, 0), at(a, 0, t * 0.6, 0), brow)
    S.quad(m, c, at(c, 0, t * 0.6, 0), at(m, 0, t, 0), brow)
  }
}

function smile(S, p, N, w, c = INK) {
  const u = V3(0, 1, 0).cross(N).normalize(),
    v = N.clone().cross(u),
    P = (x, y, o = 0.012) => p.clone().addScaledVector(u, x).addScaledVector(v, y).addScaledVector(N, o)
  const L = P(-w, w * 0.3),
    R = P(w, w * 0.3),
    B = P(0, -w * 0.42, 0.02),
    T1 = P(0, -w * 0.02, 0.022)
  S.tri(L, B, T1, c)
  S.tri(B, R, T1, c)
}

// Heads, drawn about centre C with radii r. Each returns nothing; eyes and crest are what you know them by.
const HEADS = {
  finn(S, C, r, d, R) {
    S.blob(C, r, 8, 3, i => (i < 1 ? d.belly : d.skin))
    for (const s of [-1, 1]) {
      const [p, N] = onHead(C, r, s * 0.55, 0.15)
      eye(S, p, N, R.eye, d.iris, d.crest, s, R.child, d.bar)
    }
    const [m, Mn] = onHead(C, r, 0, -0.5)
    smile(S, m, Mn, r[0] * 0.42)
    // one clear sail from the brow to the neck: pale panes between dark ribs
    const P = (y, f) => V3(C.x, C.y + y * r[1], C.z + f * r[2])
    const root = [P(0.8, 0.64), P(0.99, 0.12), P(0.88, -0.47), P(0.55, -0.83), P(0.05, -0.99), P(-0.56, -0.81)]
    const edge = [P(1.22, 0.9), P(1.9, 0.22), P(1.76, -0.74), P(1.18, -1.46), P(0.36, -1.64), P(-0.62, -1.22)]
    for (const s of [-1, 1]) {
      const a = root.map(v => v.clone().add(V3(s * r[0] * 0.07, 0, 0))),
        b = edge.map(v => v.clone().add(V3(s * r[0] * 0.015, 0, 0)))
      const F = (x, y, z, c) => (s > 0 ? S.tri(x, y, z, c) : S.tri(x, z, y, c))
      for (let i = 0; i < 5; i++) {
        const c = i % 2 ? '#a9ddf7' : '#d8f5ff'
        F(a[i], a[i + 1], b[i], c)
        F(a[i + 1], b[i + 1], b[i], c)
      }
    }
    for (let i = 0; i < 6; i++) S.tube([root[i], edge[i]], [0.012, 0.006], 3, d.crest, false)
    // a small gill fan on each cheek
    for (const s of [-1, 1]) {
      const [c] = onHead(C, r, s * 1.2, -0.34)
      const q = (x, y, f) => V3(c.x + s * x * r[0], c.y + y * r[1], c.z + f * r[2]),
        top = q(-0.02, 0.17, 0.02),
        low = q(-0.02, -0.17, 0.02)
      for (const [i, tip] of [q(0.46, 0.34, -0.2), q(0.66, -0.04, -0.3), q(0.44, -0.44, -0.2)].entries()) {
        const col = i === 1 ? '#e4679a' : '#ff9ec4'
        S.tri(top, tip, low, col)
        S.tri(top, low, tip, col)
      }
    }
  },
  frill(S, C, r, d, R) {
    S.blob(C, r, 10, 3, i => (i < 1 ? d.belly : d.skin))
    for (const s of [-1, 1]) {
      const [p, N] = onHead(C, r, s * 0.56, 0.1)
      eye(S, p, N, R.eye, d.iris, d.crest, s, R.child)
      const q = (x, y, f) => V3(C.x + s * x * r[0], C.y + y * r[1], C.z + f * r[2])
      // one broad pleated ear-fan: folds alternate forward and back
      const root = q(0.82, 0.02, -0.1),
        tips = [
          [1.0, 1.7],
          [1.4, 1.15],
          [2.3, 1.3],
          [1.85, 0.62],
          [2.5, 0.22],
          [1.8, -0.08],
          [2.0, -0.72],
          [1.05, -0.45],
        ].map(([x, y], i) => q(x, y, i % 2 ? -0.46 : -0.12))
      const back = v => v.clone().add(V3(0, 0, -0.022))
      for (let i = 0; i < tips.length - 1; i++) {
        const a = tips[i],
          b = tips[i + 1],
          col = i % 2 ? d.crest : d.skin
        if (s > 0) {
          S.tri(root, b, a, col)
          S.tri(back(root), back(a), back(b), d.crest)
        } else {
          S.tri(root, a, b, col)
          S.tri(back(root), back(b), back(a), d.crest)
        }
      }
      const [c, n] = onHead(C, r, s * 0.82, -0.3)
      S.disc(c, n, r[0] * 0.13, r[1] * 0.1, 0.012, 0.008, 6, d.crest)
    }
    const [e, En] = onHead(C, r, 0, 0.72)
    eye(S, e, En, R.eye * 0.56, d.iris, null, 0, R.child)
    const [p, N] = onHead(C, r, 0, -0.4)
    smile(S, p, N, r[0] * 0.38)
  },
  plume(S, C, r, d, R) {
    S.blob(C, r, 8, 3, i => (i < 1 ? d.belly : d.skin))
    S.tube(
      [V3(C.x, C.y - r[1] * 0.2, C.z + r[2] * 0.6), V3(C.x, C.y - r[1] * 0.42, C.z + r[2] * 1.36)],
      [[r[0] * 0.55, r[1] * 0.42], [r[0] * 0.2, r[1] * 0.17]],
      6,
      d.skin,
    )
    for (const s of [-1, 1]) {
      const [p, N] = onHead(C, r, s * 0.6, 0.2)
      eye(S, p, N, R.eye, d.iris, d.crest, s, R.child)
    }
    smile(S, V3(C.x, C.y - r[1] * 0.58, C.z + r[2] * 1.2), V3(0, -0.45, 1).normalize(), r[0] * 0.26)
    const q = (x, y, f) => V3(C.x + x * r[0], C.y + y * r[1], C.z + f * r[2]),
      k = R.child ? 0.72 : 1
    // one long tendril that rises, curls back and ends in a drop
    S.tube(
      [
        q(0, 0.8, 0.1),
        q(0.25 * k, 0.8 + 1.0 * k, -0.25),
        q(1.15 * k, 0.8 + 1.15 * k, -0.6 * k),
        q(1.85 * k, 0.8 + 0.6 * k, -0.6 * k),
        q(1.45 * k, 0.8 + 0.25 * k, -0.5 * k),
      ],
      [0.062, 0.052, 0.042, 0.032, 0.022],
      5,
      d.crest,
      false,
    )
    S.blob(q(1.38 * k, 0.8 + 0.26 * k, -0.5 * k), [0.05, 0.06, 0.05], 5, 1, d.scarf)
  },
  pod(S, C, r, d, R) {
    S.blob(C, r, 10, 3, i => (i < 1 ? d.belly : d.skin))
    for (const s of [-1, 1]) {
      const [p, N] = onHead(C, r, s * 0.44, 0.16)
      eye(S, p, N, R.eye, d.iris, d.crest, s, R.child)
      const [c, n] = onHead(C, r, s * 0.8, -0.24)
      S.disc(c, n, r[0] * 0.12, r[1] * 0.09, 0.012, 0.008, 6, '#ff8f86')
    }
    const [p, N] = onHead(C, r, 0, -0.28)
    smile(S, p, N, r[0] * 0.3)
    const q = (x, y, f) => V3(C.x + x * r[0], C.y + y * r[1], C.z + f * r[2])
    // a stalk with two broad leaves and a bud
    S.tube([q(0, 0.9, 0), q(0.04, 1.5, -0.05)], [0.032, 0.022], 5, d.crest)
    for (const s of [-1, 1])
      S.tube(
        [q(0.04, 1.45, -0.05), q(s * 0.6 + 0.04, 1.95 + s * 0.08, 0), q(s * 1.15, 1.72 + s * 0.18, 0.05)],
        [[0.015, 0.015], [0.11, 0.02], 0],
        4,
        s < 0 ? d.crest : '#4fb46a',
      )
    S.blob(q(0.04, 1.68, -0.05), [0.055, 0.085, 0.055], 6, 1, '#ff86b0')
  },
  trine(S, C, r, d, R) {
    S.blob(C, r, 8, 3, i => (i < 1 ? d.belly : d.skin))
    for (const s of [-1, 0, 1]) {
      const [p, N] = onHead(C, r, s * 0.66, s ? 0.02 : 0.24)
      eye(S, p, N, R.eye * (s ? 1 : 1.16), d.iris, null, s, R.child)
    }
    const [p, N] = onHead(C, r, 0, -0.56)
    smile(S, p, N, r[0] * 0.3)
    // wide brimmed cap: scalloped edge in gold, dome in plum, knob on top
    const y = C.y + r[1] * 0.8,
      a = r[0] * 1.75
    S.pose(V3(0, y, C.z), -0.16, 0, V3(0, 0, -0.01), () => {
      S.loft(
        [
          {y: y + 0.02, rx: r[0] * 0.7, f: C.z},
          {y: y - 0.035, rx: a, f: C.z - 0.02},
          {y: y + 0.02, rx: a * 0.97, f: C.z - 0.02},
          {y: y + 0.13 * (R.child ? 0.8 : 1), rx: a * 0.55, f: C.z - 0.02},
          {y: y + 0.21 * (R.child ? 0.8 : 1), rx: 0, f: C.z - 0.02},
        ],
        10,
        (i, j) => (i === 0 ? '#ffd9a0' : i === 1 ? GOLD : j % 2 ? d.crest : '#a554c2'),
      )
      S.blob(V3(C.x, y + 0.235 * (R.child ? 0.8 : 1), C.z - 0.02), [0.045, 0.05, 0.045], 6, 1, GOLD)
    })
  },
  shell(S, C, r, d, R) {
    S.blob(C, r, 8, 2, i => (i < 1 ? d.belly : d.skin))
    S.blob(V3(C.x, C.y - r[1] * 0.45, C.z + r[2] * 0.66), [r[0] * 0.68, r[1] * 0.34, r[2] * 0.3], 8, 2, d.belly) // a short soft muzzle
    const k = R.child ? 0.72 : 1
    for (const s of [-1, 1]) {
      const [p, N] = onHead(C, r, s * 0.56, 0.2)
      eye(S, p, N, R.eye, d.iris, d.crest, s, R.child)
      const q = (x, y, f) => V3(C.x + s * x * r[0], C.y + y * r[1], C.z + f * r[2])
      // short horns that curl out and down to a lit tip
      S.tube(
        [q(0.4, 0.78, 0.12), q(0.64, 1.14, 0.12), q(0.9, 1.08, 0.16), q(0.86, 0.86, 0.2)],
        [0.07 * k, 0.058 * k, 0.044 * k, 0.03 * k],
        5,
        d.crest,
        false,
      ) // a tight curl
      S.blob(q(0.86, 0.83, 0.21), [0.046 * k, 0.046 * k, 0.046 * k], 5, 1, '#b4ffe2')
    }
    smile(S, V3(C.x, C.y - r[1] * 0.56, C.z + r[2] * 0.98), V3(0, -0.25, 1).normalize(), r[0] * 0.3)
  },
  peak(S, C, r, d, R) {
    // dark face set inside a deep hood with a long tip
    const F = V3(C.x, C.y - 0.01, C.z + 0.025),
      fr = [r[0] * 0.84, r[1] * 0.82, r[2] * 0.92]
    S.blob(F, fr, 8, 3, d.skin)
    for (const s of [-1, 1]) {
      const [p, N] = onHead(F, fr, s * 0.45, 0.06)
      eye(S, p, N, R.eye, d.iris, null, s, R.child)
    }
    const [p, N] = onHead(F, fr, 0, -0.46)
    smile(S, p, N, r[0] * 0.26, '#ffd9b0')
    const n = 8,
      q = (x, y, f) => V3(C.x + x * r[0], C.y + y * r[1], C.z + f * r[2])
    const ring = (z, sx, sy, yo) =>
      Array.from({length: n}, (_, j) => {
        const a = ((j + 0.5) * tau) / n
        return q(sx * sin(a), yo + sy * cos(a), z)
      })
    // rings from face opening back to the neck: top is vertex 0/n-1, chin is n/2
    const A = ring(0.82, 1.08, 1.08, 0.06),
      B = ring(0.2, 1.34, 1.34, 0.08),
      D = ring(-0.72, 1.04, 1.02, 0.02),
      L = ring(0.86, 0.9, 0.9, 0.03)
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n
      S.quad(L[j], A[j], A[k], L[k], d.crest)
      S.quad(A[j], B[j], B[k], A[k], j % 2 ? CLOTH : FOLD)
      S.quad(B[j], D[j], D[k], B[k], j % 2 ? FOLD : CLOTH)
      S.tri(D[j], q(0, 0.12, -1.2), D[k], FOLD)
    }
    const tip = q(0, R.child ? 1.55 : 1.9, -1.55)
    S.tube(
      [q(0, 1.12, -0.1), q(0, R.child ? 1.55 : 1.78, -0.75), tip],
      [[r[0] * 0.55, r[0] * 0.3], [r[0] * 0.2, r[0] * 0.13], 0.022],
      5,
      FOLD,
      false,
    )
    S.blob(tip, [0.05, 0.055, 0.05], 6, 1, d.crest)
  },
}

// Shellback's three shell plates, each overlapping the one below.
function carapace(S, R) {
  const y = (R.hip + R.sh) * 0.5,
    s = R.child ? 0.66 : 1,
    f = -R.top * 0.62
  S.within(new T.Matrix4().makeTranslation(0, y, f), () => {
    // one triangle wound to face the way `out` points
    const face = (a, b, c, col, out) => {
      if (b.clone().sub(a).cross(c.clone().sub(a)).dot(out) > 0) [b, c] = [c, b]
      S.tri(a, b, c, col)
    }
    const back = V3(0, 0, -1)
    for (const [top, bot, w, d, col, light] of [
      [0.45, 0.04, 0.29, 0.22, '#e58f6c', '#f6ad84'],
      [0.2, -0.23, 0.35, 0.31, '#b25570', '#cc6c88'],
      [-0.05, -0.48, 0.27, 0.27, '#8d3a58', '#a64d6b'],
    ]) {
      const p = (x, y, z) => V3(x * s, y * s, z * s),
        mid = (top + bot) / 2
      const T_ = [p(-w * 0.6, top, 0), p(0, top + 0.04, -d * 0.4), p(w * 0.6, top, 0)]
      const M = [p(-w, mid, -d * 0.3), p(0, mid, -d), p(w, mid, -d * 0.3)]
      const B = [p(-w * 0.56, bot + 0.08, -d * 0.42), p(0, bot, -d * 1.06), p(w * 0.56, bot + 0.08, -d * 0.42)]
      for (const [A, Z] of [[T_, M], [M, B]])
        for (let k = 0; k < 2; k++) {
          const c = k ? col : light
          face(A[k], A[k + 1], Z[k + 1], c, back)
          face(A[k], Z[k + 1], Z[k], c, back)
        }
      const rim = [T_[0], M[0], B[0], B[1], B[2], M[2], T_[2]],
        root = v => V3(v.x, v.y, 0.04 * s),
        centre = p(0, mid, 0)
      for (let i = 0; i + 1 < rim.length; i++) {
        const a = rim[i],
          b = rim[i + 1],
          out = a.clone().add(b).multiplyScalar(0.5).sub(centre).setZ(0)
        face(a, b, root(b), '#5e2a44', out)
        face(a, root(b), root(a), '#5e2a44', out)
      }
    }
  })
}

// Capes, ponchos and mantles. Outlines run round the body; `drop` per corner makes points and scallops.
function wrap(S, R, sp, sit) {
  const s = R.child ? 0.66 : 1,
    {top, sh, neck, hip, waist} = R
  const ring = (y, a, c, drop = () => 0, f = 0, n = 10) =>
    Array.from({length: n}, (_, j) => {
      const t = ((j + 0.5) * tau) / n
      return V3(a * sin(t), Math.max(sit ? 0.56 : 0.14, y - drop(j)), f + c * cos(t))
    })
  // band between two rings, leaving `open` faces at the front clear
  const band = (A, B, open, col) => {
    const n = A.length
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n
      if (open && (j === n - 1 || (open > 1 && (j === 0 || j === n - 2)))) continue
      S.quad(B[j], B[k], A[k], A[j], col(j))
    }
  }
  const N = ring(neck + 0.015, top * 0.55, top * 0.5),
    alt = j => (j % 2 ? CLOTH : FOLD),
    back = j => (j === 4 || j === 5 ? 1 : j === 3 || j === 6 ? 0.45 : 0)
  if (sp === 'finn') {
    // long travelling cape, two tails behind
    const M = ring(sh - 0.08 * s, top * 1.3, top * 1.05),
      B = ring(hip * 0.98, waist * 2.05, waist * 1.75, j => [0, 0, 0, 0.14, 0.36, 0.36, 0.14, 0, 0, 0][j] * s, -0.09 * s)
    band(N, M, 1, alt)
    band(M, B, 3, j => (j % 2 ? FOLD : UNDER))
  } else if (sp === 'frill') {
    // round capelet with scalloped hem
    const M = ring(sh - 0.07 * s, top * 1.35, top * 1.15),
      B = ring(sh - 0.24 * s, top * 1.75, top * 1.45, j => (j % 2 ? 0.09 * s : 0))
    band(N, M, 1, () => FOLD)
    band(M, B, 1, () => CLOTH)
  } else if (sp === 'plume') {
    // tall standing collar and a long narrow stole
    const C = ring(neck + 0.2 * s, top * 0.86, top * 0.74, j => (j === 0 || j === 9 ? 0.14 * s : 0)),
      M = ring(sh - 0.03 * s, top * 1.12, top * 0.96)
    band(C, M, 1, alt)
    for (const x of [-1, 1]) {
      const y = sh - 0.04 * s,
        z = top * 0.8 + 0.012
      S.quad(
        V3(x * 0.035 * s, y, z),
        V3(x * 0.1 * s, y, z - 0.01),
        V3(x * 0.13 * s, hip * 0.55 + 0.1, waist + 0.1 * s),
        V3(x * 0.05 * s, hip * 0.55, waist + 0.11 * s),
        x < 0 ? DEEP : UNDER,
      )
      S.quad(
        V3(x * 0.05 * s, hip * 0.55, waist + 0.11 * s),
        V3(x * 0.13 * s, hip * 0.55 + 0.1, waist + 0.1 * s),
        V3(x * 0.1 * s, y, z - 0.01),
        V3(x * 0.035 * s, y, z),
        DEEP,
      )
    }
  } else if (sp === 'trine') {
    // pointed poncho
    const M = ring(sh - 0.08 * s, top * 1.42, top * 1.15),
      B = ring(
        sh - 0.28 * s,
        top * 1.9,
        top * 1.5,
        j => (j === 9 || j === 4 ? 0.3 : j === 0 || j === 8 || j === 3 || j === 5 ? 0.1 : 0) * s,
      )
    band(N, M, 0, alt)
    band(M, B, 0, j => (j % 2 ? UNDER : FOLD))
  } else if (sp === 'peak') {
    // full cloak to the shins
    const M = ring(sh - 0.08 * s, top * 1.32, top * 1.12),
      B = ring(hip * 0.72, waist * 1.75, waist * 1.6, j => back(j) * 0.14 * s, -0.025)
    band(N, M, 1, alt)
    band(M, B, 3, alt)
  } else if (sp === 'shell') {
    // short collar flaps over the shell's rim
    const M = ring(sh - 0.13 * s, top * 1.3, top * 1.1, j => (j === 9 || j === 8 || j === 0 ? 0.07 * s : 0))
    band(N, M, 1, alt)
  } else {
    // sproutling: a big leaf collar
    const M = ring(neck - 0.09 * s, R.r[0] * 1.18, R.r[0] * 1.0, j => (j % 2 ? 0.11 * s : -0.01)),
      I = ring(neck + 0.02, top * 0.6, top * 0.55)
    for (let j = 0; j < 10; j++) {
      const k = (j + 1) % 10
      S.quad(M[j], M[k], I[k], I[j], j % 2 ? '#3f9c5c' : '#57b56a')
    }
  }
}

// Guests' cuts. open: coat parted at the front; short: tunic ending above the knee; tail: short in front, long behind.
const CUT = {
  finn: {open: true, pants: '#e3c58e'},
  frill: {short: true, pants: '#46618f'},
  shell: {tail: true, pants: '#c89a62'},
  plume: {wide: true},
}

// A skirt drawn from rings of points; `inside` also draws the far side, for coats that stand open.
function skirt(S, rings, color, inside, closed = true) {
  for (let i = 1; i < rings.length; i++) {
    const A = rings[i - 1],
      B = rings[i],
      n = A.length
    for (let j = 0; j < (closed ? n : n - 1); j++) {
      const k = (j + 1) % n
      S.quad(A[j], A[k], B[k], B[j], color(i - 1, j))
      if (inside) S.quad(A[j], B[j], B[k], A[k], inside)
    }
  }
}

// ---- one figure ----
// o: pose, uni (crew uniform), prop
function figure(b, sp, age, pose, uni) {
  const d = bySp[sp],
    R = rig(sp, age),
    ch = R.child,
    S = sculptor(b, ch)
  const s = ch ? 0.66 : 1 // thickness of limbs
  const cloth = uni ? MIST : CLOTH,
    fold = uni ? MISTD : FOLD,
    under = uni ? MISTU : UNDER,
    deep = uni ? MISTU : DEEP
  const trim = uni ? ORANGE : GOLD,
    scarf = uni ? ORANGE : d.scarf
  const sit = pose === 'sit',
    kneel = pose === 'kneel',
    walk = pose === 'walk1' ? 1 : pose === 'walk2' ? -1 : 0
  const stride = walk * (ch ? 0.14 : 0.23) * (sp === 'pod' ? 0.7 : 1)
  const cut = uni ? {} : CUT[sp] || {},
    pants = cut.pants
  const strides = sit || kneel || walk ? 0 : (ch ? 0.17 : 0.27) * (sp === 'pod' ? 0.72 : 1)
  // hip height of this pose, and how far the upper body moves from the standing rig
  const hipY = sit ? 0.55 : kneel ? R.hip * 0.62 : R.hip - (walk ? 0.012 : 0),
    dy = hipY - R.hip,
    back = sit ? -0.04 : 0
  const lean = {push: 0.15, lift: 0.17, mop: 0.2, kneel: 0.3, walk1: 0.06, walk2: 0.06, reach: -0.03, serve: 0.05, tug: -0.02}[pose] || 0
  const pivot = V3(0, R.hip, 0),
    shift = V3(0, dy, back)
  const body = new T.Matrix4().makeTranslation(0, R.hip + dy, back).multiply(new T.Matrix4().makeRotationX(lean))
    .multiply(new T.Matrix4().makeTranslation(0, -R.hip, 0))
  const up = v => v.clone().applyMatrix4(body)

  // legs and boots
  const boot = (x, fz, y = 0, tilt = 0) => {
    const w = (sp === 'pod' ? 0.085 : 0.068) * (ch ? 0.75 : 1),
      l = ch ? 0.7 : 1
    S.tube(
      [V3(x, y + w * 0.72 + tilt, fz - 0.085 * l), V3(x, y + w * 0.8, fz + 0.035 * l), V3(x, y + w * 0.55, fz + 0.14 * l)],
      [[w * 0.9, w * 0.72], [w * 1.08, w * 0.8], [w * 0.7, w * 0.5]],
      6,
      BOOT,
    )
    S.tube([V3(x, y + w * 1.45, fz - 0.02 * l), V3(x, y + w * 2.05, fz - 0.02 * l)], [w * 0.74, w * 0.82], 6, trim, false)
  }
  const hemY = R.hip * (sp === 'pod' ? 0.42 : 0.4)
  const leg = 0.052 * s * (sp === 'pod' ? 1.5 : sp === 'plume' ? 0.82 : 1.05)
  for (const side of [-1, 1])
    S.tag({type: 'leg', side, top: R.hip * 0.82, end: ch ? 0.13 : 0.17, reach: strides}, () => {
      const x = side * R.leg * (walk ? 0.85 : 1),
        thigh = pants || under
      if (sit) {
        const knee = V3(x, 0.53, ch ? 0.27 : 0.42),
          foot = ch ? V3(x, 0.17, 0.33) : V3(x, 0.1, 0.47)
        S.tube([V3(x, 0.52, 0), knee], [leg * 1.9, leg * 1.5], 6, thigh)
        S.tube([knee, V3(x, foot.y, foot.z - 0.01)], [leg * 1.7, leg * 1.2], 5, thigh, false)
        boot(x, foot.z, foot.y - 0.1 * (ch ? 0.8 : 1))
      } else if (kneel) {
        if (side < 0) {
          // knee down
          S.tube([V3(x, hipY, -0.03), V3(x, 0.09, 0.12)], [leg * 1.8, leg * 1.45], 6, under)
          S.tube([V3(x, 0.09, 0.12), V3(x, 0.08, -0.3 * s)], [leg * 1.35, leg], 5, INK)
          boot(x, -0.34 * s, 0)
        } else {
          S.tube([V3(x, hipY, 0), V3(x * 1.15, hipY * 0.95, 0.33 * s)], [leg * 1.9, leg * 1.5], 6, under)
          S.tube([V3(x * 1.15, hipY * 0.95, 0.33 * s), V3(x * 1.15, 0.1, 0.34 * s)], [leg * 1.35, leg], 5, INK, false)
          boot(x * 1.15, 0.36 * s)
        }
      } else {
        const f = side * stride,
          liftY = walk && side * walk < 0 ? (ch ? 0.035 : 0.055) : 0
        if (pants)
          S.tube(
            [V3(x, R.hip, 0), V3(x, R.hip * 0.45, f * 0.5), V3(x, liftY + 0.11 * s, f - 0.02)],
            [leg * 1.9, leg * 1.65, leg * 1.15],
            6,
            pants,
            false,
          )
        else S.tube([V3(x, R.hip * 0.82, 0), V3(x, liftY + 0.1 * s, f - 0.02)], [leg * 1.2, leg], 5, INK, false)
        boot(x, f, liftY, liftY * 0.6)
      }
    })
  // skirt of the cloak, or the lap when seated
  const flat = sp === 'pod' ? 0.94 : 0.8
  const panel = (i, j, n) => (j === n - 1 ? under : j % 2 ? fold : cloth)
  if (sit) {
    const kf = ch ? 0.25 : 0.36
    S.tube(
      [V3(0, 0.55, -R.waist * 0.7), V3(0, 0.59, 0.08), V3(0, 0.555, kf)],
      [[R.waist * 1.02, 0.085 * s], [R.waist * 1.12, 0.09 * s], [R.leg + 0.11 * s, 0.075 * s]],
      8,
      i => (i ? cloth : fold),
    )
    S.tube(
      [V3(0, 0.555, kf), V3(0, ch ? 0.34 : 0.22, kf + 0.05)],
      [[R.leg + 0.11 * s, 0.05 * s], [R.leg + 0.13 * s, 0.035 * s]],
      8,
      cloth,
      false,
    )
    S.tube(
      [V3(0, ch ? 0.34 : 0.22, kf + 0.05), V3(0, ch ? 0.305 : 0.18, kf + 0.055)],
      [[R.leg + 0.135 * s, 0.038 * s], [R.leg + 0.138 * s, 0.04 * s]],
      8,
      trim,
      false,
    )
  } else if (kneel) {
    S.loft(
      [
        {y: 0.1, rx: R.hem * 0.98, rz: R.hem * 0.95, f: -0.05},
        {y: 0.14, rx: R.hem * 0.95, rz: R.hem * 0.9, f: -0.05},
        {y: hipY + 0.04, rx: R.waist * 1.02, rz: R.waist * flat, f: 0},
      ],
      9,
      (i, j, n) => (i === 0 ? trim : j === n - 1 || j === 0 ? under : panel(i, j, n)),
    )
  } else {
    const sw = stride * 0.34,
      hem = R.hem,
      top = R.hip + dy + 0.02
    if (cut.open) {
      // parted coat: the opening widens towards the hem
      const n = ch ? 5 : 6,
        ring = (y, a, c, gap) =>
          Array.from({length: n + 1}, (_, j) => {
            const t = gap + ((tau - 2 * gap) * j) / n
            return V3(a * sin(t), y, c * cos(t))
          })
      const rz = a => a * flat + Math.abs(sw) * 0.8
      skirt(
        S,
        [ring(hemY, hem * 1.04, rz(hem * 1.04), 0.62), ring(hemY + 0.05 * s, hem, rz(hem), 0.6), ring(top, R.waist, R.waist * flat, 0.2)],
        (i, j) => (i === 0 ? trim : j % 2 ? fold : cloth),
        deep,
        false,
      )
    } else if (cut.short) {
      const y = R.hip * 0.72,
        n = ch ? 6 : 8,
        ring = (y, a, c) =>
          Array.from({length: n}, (_, j) => {
            const t = ((j + 0.5) * tau) / n
            return V3(a * sin(t), y, c * cos(t))
          })
      skirt(
        S,
        [ring(y, hem * 0.86, hem * 0.86 * flat), ring(y + 0.045 * s, hem * 0.83, hem * 0.83 * flat), ring(top, R.waist, R.waist * flat)],
        (i, j) => (i === 0 ? trim : j === n - 1 ? under : j % 2 ? fold : cloth),
        deep,
      )
    } else if (cut.tail) {
      const n = 8,
        drop = [0, 0, 0.16, 0.45, 0.45, 0.16, 0, 0] // by vertex: 0 and 7 flank the front, 3 and 4 the back
      const low = (j, add) => {
        const d = drop[j]
        return Math.max(0.13, R.hip * 0.75 - d * R.hip * 1.35) + add
      }
      const ring = (k, add) =>
        Array.from({length: n}, (_, j) => {
          const t = ((j + 0.5) * tau) / n,
            a = hem * k,
            back = drop[j] * 0.55 * s
          return V3(a * sin(t), low(j, add), a * flat * cos(t) - back)
        })
      skirt(
        S,
        [
          ring(0.95, 0),
          ring(0.93, 0.05 * s),
          Array.from({length: n}, (_, j) => {
            const t = ((j + 0.5) * tau) / n
            return V3(R.waist * sin(t), top, R.waist * flat * cos(t))
          }),
        ],
        (i, j) => (i === 0 ? trim : j === n - 1 ? under : j % 2 ? fold : cloth),
        deep,
      )
    } else {
      S.loft(
        [
          {y: hemY, rx: hem, rz: hem * flat + Math.abs(sw) * 0.8, f: 0},
          {y: hemY + 0.045 * s, rx: hem * 0.965, rz: hem * 0.95 * flat + Math.abs(sw) * 0.75},
          {
            y: (hemY + R.hip) * 0.54,
            rx: (hem + R.waist) * (sp === 'pod' ? 0.53 : 0.47),
            rz: (hem + R.waist) * 0.47 * flat + Math.abs(sw) * 0.3,
          },
          {y: R.hip + dy + 0.02, rx: R.waist, rz: R.waist * flat},
        ],
        sp === 'pod' ? 10 : 8,
        (i, j, n) => (i === 0 ? trim : j === n - 1 ? under : panel(i, j, n)),
      )
      // the dark inside of the hem
      S.loft([{y: hemY + 0.01, rx: 0, rz: 0}, {y: hemY + 0.002, rx: hem * 0.98, rz: hem * 0.98 * flat + Math.abs(sw) * 0.8}], 8, INK)
    }
  }

  // torso, mantle, scarf
  S.within(body, () => {
    const top = R.top,
      sh = R.sh
    S.loft(
      [
        {y: R.hip, rx: R.waist, rz: R.waist * flat},
        {y: (R.hip + sh) * 0.5, rx: (R.waist + top) * 0.5 * (sp === 'pod' ? 1.08 : 1), rz: (R.waist + top) * 0.5 * flat},
        {y: sh - 0.04 * s, rx: top, rz: top * 0.76},
        {y: R.neck, rx: top * 0.46, rz: top * 0.42},
      ],
      sp === 'pod' ? 10 : 8,
      (i, j, n) => (j === n - 1 && i < 2 ? under : j % 2 ? fold : cloth),
      [false, true],
    )
    // belt
    if (uni || !['plume', 'pod', 'trine', 'peak'].includes(sp))
      S.loft(
        [
          {y: R.hip - 0.012 * s, rx: R.waist * 1.035, rz: R.waist * flat * 1.05},
          {y: R.hip + 0.055 * s, rx: R.waist * 1.045, rz: R.waist * flat * 1.06},
        ],
        8,
        uni ? ORANGE : BRONZE,
      )
    // over-garment: each people wears its own cut
    if (!uni) wrap(S, R, sp, sit)
    else {
      const n = 8,
        ring = (y, a, c) =>
          Array.from({length: n}, (_, j) => {
            const t = ((j + 0.5) * tau) / n
            return V3(a * sin(t), y, c * cos(t))
          })
      const A = ring(R.neck + 0.01, top * 0.55, top * 0.5),
        B = ring(sh - 0.11 * s, top * 1.3, top * 1.02)
      for (let j = 0; j < n - 1; j++) S.quad(B[j], B[j + 1], A[j + 1], A[j], j % 2 ? cloth : fold)
    }
    // scarf roll and its hanging end
    const nr = Math.max(top * 0.5, R.r[0] * (sp === 'pod' ? 0.82 : sp === 'plume' ? 0.55 : 0.58))
    S.loft(
      [
        {y: R.neck - 0.035 * s, rx: nr * 1.08, rz: nr},
        {y: R.neck + 0.02 * s, rx: nr * 1.32, rz: nr * 1.22, f: 0.008},
        {y: R.neck + 0.075 * s, rx: nr * 0.8, rz: nr * 0.76},
      ],
      8,
      (i, j) => (j % 2 ? scarf : scarf),
    )
    if (!uni) {
      const f = top * 0.82 + 0.03,
        y = R.neck - 0.02
      S.quad(
        V3(0.01, y, nr * 1.2),
        V3(-0.09 * s, y - 0.03, nr * 1.14),
        V3(-0.1 * s, y - 0.25 * s, f + 0.01),
        V3(-0.02 * s, y - 0.3 * s, f + 0.015),
        scarf,
      )
      S.disc(V3(0.045 * s, sh - 0.11 * s, top * 0.86), V3(0, 0.2, 1).normalize(), 0.035 * s, 0.035 * s, 0.022, 0.02, 6, GOLD)
    } else {
      // orange sash over one shoulder, front and back, and the round staff badge
      const zf = top * 0.8,
        y1 = sh - 0.02,
        y0 = R.hip + 0.04,
        w = 0.055 * s
      const line = (sign, zz) => {
        const pts = [
          V3(sign * top * 0.58, y1, zz * 0.66),
          V3(sign * top * 0.05, (y0 + y1) * 0.54, zz * 1.04),
          V3(-sign * R.waist * 0.72, y0, zz * 0.9),
        ]
        for (let i = 0; i < 2; i++) {
          const a = pts[i],
            c = pts[i + 1],
            q = [a.clone().add(V3(0, w, 0)), a.clone().add(V3(0, -w, 0)), c.clone().add(V3(0, -w, 0)), c.clone().add(V3(0, w, 0))]
          if (sign > 0 === zz > 0) S.quad(q[0], q[3], q[2], q[1], ORANGE)
          else S.quad(q[0], q[1], q[2], q[3], ORANGE)
        }
      }
      line(1, zf + 0.035)
      line(-1, -zf - 0.05)
      for (const side of [1, -1]) {
        const C = V3(side * -0.085 * s, sh - 0.14 * s, side * (top * 0.84 + 0.04)),
          N = V3(0, 0.12, side).normalize()
        S.disc(C, N, 0.078 * s, 0.078 * s, 0.012, 0.04, 8, ORANGE)
        S.disc(C.clone().addScaledVector(N, 0.016), N, 0.048 * s, 0.048 * s, 0.012, 0, 8, CREAM)
        S.disc(C.clone().addScaledVector(N, 0.03), N, 0.02 * s, 0.02 * s, 0.008, 0, 4, MISTU)
      }
    }
    if (sp === 'shell') carapace(S, R)
  })

  // head
  const pitch =
    {
      look: -0.36,
      reach: pose === 'reach' && sp === 'peak' ? -0.3 : -0.16,
      kneel: -0.05,
      mop: 0.08,
      lift: -0.06,
      carry: 0.02,
      wave: -0.04,
      tug: -0.3,
    }[pose] || 0
  const yaw = {tug: 0.55, wave: 0.1, look: -0.12, serve: 0.08}[pose] || 0
  const H = V3(0, R.hy, sp === 'shell' ? R.top * 0.5 : sp === 'plume' ? 0.06 : 0.015)
  S.within(body, () => {
    if (sp === 'plume')
      S.tube(
        [V3(0, R.sh - 0.05, 0), V3(0, R.neck + (R.hy - R.neck) * 0.45, -0.03), V3(0, R.hy - R.r[1] * 0.6, H.z - 0.02)],
        [0.075 * s, 0.055 * s, 0.062 * s],
        6,
        d.skin,
        false,
      )
    if (sp === 'shell') S.tube([V3(0, R.neck - 0.08, 0), V3(0, R.hy - 0.05, H.z - 0.03)], [0.11 * s, 0.1 * s], 6, d.skin, false)
    S.tag({type: 'head', pivot: H.z}, () =>
      S.pose(V3(0, R.neck, 0), pitch - lean * 0.7, yaw, V3(0, 0, 0), () => HEADS[sp](S, H, R.r, d, R)),
    )
  })

  // arms. Targets are in figure space; shoulders follow the torso.
  const armR = 0.066 * s * (sp === 'plume' ? 0.82 : sp === 'pod' ? 1.12 : 1)
  const L = (R.sh - R.hip) * 1.12 + 0.08 * s
  const shX = sp === 'pod' ? R.top * 1.02 : R.top * 0.9
  const swings = pose === 'stand'
  function arm(side, hand, bendOut = 1, elbowAt) {
    S.tag({type: 'arm', side, top: R.sh - 0.07 * s, end: R.hip * 0.95, reach: swings ? 0.2 * s : 0}, () => {
      const a = up(V3(side * shX, R.sh - 0.07 * s, 0)),
        m = a.clone().add(hand).multiplyScalar(0.5),
        gap = a.distanceTo(hand)
      const bend = Math.sqrt(Math.max(0, L * L - gap * gap)) * 0.34 + 0.012
      const e =
        elbowAt ||
        m.clone().add(V3(side * 0.55 * bendOut, -0.3, -0.75).normalize().multiplyScalar(bend))
      const w = e.clone().lerp(hand, 0.8)
      const b = cut.wide ? 2.7 : 1.55
      S.tube([a, e, w], [armR * 1.05, armR * (cut.wide ? 1.45 : 1.2), armR * b], 6, i => (i ? fold : cloth))
      S.tube([w, e.clone().lerp(hand, 0.92)], [armR * (b + 0.07), armR * (b + 0.11)], 6, trim, false)
      if (cut.wide) S.disc(e.clone().lerp(hand, 0.9), hand.clone().sub(e).normalize(), armR * b, armR * b, 0, 0, 6, DEEP)
      S.blob(hand, [armR * 0.86, armR * 0.9, armR * 0.95], 6, 2, d.skin)
    })
  }
  const hang = (side, f = 0, out = 0) =>
    V3(side * (R.hem * (sp === 'pod' ? 1.0 : 0.82) + out), (R.hip + dy) * (sp === 'pod' ? 1.0 : 0.95), f + 0.03)
  const HY = (a, c) => (ch ? c : a)
  const basket = (C, w) => {
    const y = C.y
    S.loft(
      [
        {x: C.x, f: C.z, y: y - w * 1.1, rx: w * 0.72, rz: w * 0.56},
        {x: C.x, f: C.z, y: y - w * 0.1, rx: w, rz: w * 0.78},
        {x: C.x, f: C.z, y, rx: w * 1.1, rz: w * 0.86},
      ],
      8,
      (i, j) => (i ? GOLD : j % 2 ? '#b9773a' : '#93572a'),
      [true, false],
    )
    S.loft([{x: C.x, f: C.z, y: y - w * 0.06, rx: w * 0.98, rz: w * 0.76}, {x: C.x, f: C.z, y: y - w * 0.04, rx: 0, rz: 0}], 8, BOOT)
    for (const [dx, dz, c, h] of [[-0.42, 0, '#5fe0e8', 0.62], [0.12, 0.18, '#ff77a8', 0.5], [0.5, -0.15, '#ffd94a', 0.72]])
      S.blob(V3(C.x + dx * w, y + w * h * 0.3, C.z + dz * w), [w * 0.3, w * h * 0.62, w * 0.3], 4, 1, c)
    S.tube(
      [V3(C.x - w, y, C.z), V3(C.x - w * 0.6, y + w * 1.15, C.z), V3(C.x + w * 0.6, y + w * 1.15, C.z), V3(C.x + w, y, C.z)],
      [0.014, 0.014, 0.014, 0.014],
      4,
      BRONZE,
      false,
    )
  }
  const carton = (C, w, h, dp) => {
    const x = w / 2,
      y = h / 2,
      z = dp / 2,
      P = (i, j, k) => V3(C.x + i * x, C.y + j * y, C.z + k * z)
    const face = (a, c) => S.quad(...a.map(v => P(...v)), c)
    face([[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], '#c98a4a')
    face([[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]], '#c98a4a')
    face([[1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1]], '#a96c34')
    face([[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]], '#a96c34')
    face([[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]], '#eab572')
    face([[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]], '#7d4a22')
    const t = (a, c) => S.quad(...a.map(([i, j, k]) => V3(C.x + i * w * 0.09, C.y + j * (y + 0.004), C.z + k * (z + 0.004))), c)
    t([[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], '#35c2b4')
    t([[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]], '#35c2b4')
  }
  const front = R.top * 0.8 + 0.1 * s
  if (pose === 'stand') {
    arm(-1, hang(-1, 0.02))
    arm(1, hang(1, 0.02))
  } else if (walk) {
    for (const side of [-1, 1]) arm(side, hang(side, -side * walk * 0.24 * s, 0.0).add(V3(0, side * walk < 0 ? 0.02 : 0.07 * s, 0)))
  } else if (pose === 'sit') {
    if (uni) {
      for (const side of [-1, 1]) arm(side, V3(side * 0.17, 0.9, 0.4))
    } // hands on a wheel or tiller
    else for (const side of [-1, 1]) arm(side, V3(side * 0.1 * s, 0.68, ch ? 0.2 : 0.27), 1.3)
  } else if (pose === 'look') {
    arm(1, up(V3(shX + 0.2 * s, R.sh + 0.3 * s, 0.42 * s)), 0.4)
    arm(-1, hang(-1, 0.03))
  } else if (pose === 'tug') {
    // reach out and up to a grown-up's sleeve on the +x side
    arm(1, V3(0.37, 0.8, 0.04), 0.3)
    arm(-1, hang(-1, 0.03))
  } else if (pose === 'carry') {
    const w = sp === 'pod' ? 0.17 : 0.15,
      c = V3(0.06, R.hip + 0.14, R.waist + w * 0.62)
    basket(c, w)
    arm(-1, V3(c.x - w * 0.95, c.y, c.z - 0.01), 1.2)
    arm(1, V3(c.x + w * 0.95, c.y, c.z - 0.01), 1.2)
  } else if (pose === 'push') {
    for (const side of [-1, 1]) arm(side, V3(side * 0.2, 1.0, 0.42), 1.1)
  } else if (pose === 'reach') {
    if (sp === 'peak') // technician: tool held overhead
    {
      arm(1, V3(0.3, R.sh + 0.62, 0.26), 0.5)
      S.tube([V3(0.3, R.sh + 0.6, 0.27), V3(0.3, R.sh + 0.82, 0.33)], [0.02, 0.02], 5, MISTU)
      S.blob(V3(0.3, R.sh + 0.85, 0.34), [0.05, 0.05, 0.05], 6, 1, ORANGE)
      arm(-1, V3(-0.2, R.hip + 0.22, 0.3))
    } else {
      arm(1, V3(0.2, 1.5, 0.45), 0.6)
      arm(-1, hang(-1, 0.04))
    }
  } else if (pose === 'serve') {
    arm(1, V3(0.16, 1.02, 0.46), 0.8)
    arm(-1, V3(-0.2, 0.95, 0.28))
    carton(V3(0.16, 1.13, 0.48), 0.15, 0.13, 0.12)
  } else if (pose === 'wave') {
    arm(1, V3(shX + 0.34, R.hy + 0.12, 0.1), 1, V3(shX + 0.29, R.sh - 0.12, 0.05))
    for (let i = -1; i <= 1; i++)
      S.tube(
        [V3(shX + 0.34 + i * 0.03, R.hy + 0.15, 0.1), V3(shX + 0.34 + i * 0.085, R.hy + 0.25 - Math.abs(i) * 0.02, 0.1)],
        [0.026, 0.018],
        4,
        d.skin,
      )
    arm(-1, hang(-1, 0.05))
  } else if (pose === 'kneel') {
    carton(V3(0, 0.25, 0.66), 0.3, 0.24, 0.24)
    arm(-1, V3(-0.17, 0.3, 0.66), 1.3)
    arm(1, V3(0.17, 0.3, 0.66), 1.3)
  } else if (pose === 'lift') {
    const c = V3(0, R.hip + 0.22, front + 0.2)
    carton(c, 0.4, 0.28, 0.3)
    arm(-1, V3(-0.22, c.y - 0.06, c.z), 1.3)
    arm(1, V3(0.22, c.y - 0.06, c.z), 1.3)
  } else if (pose === 'mop') {
    const a = V3(0.16, 1.12, 0.2),
      c = V3(-0.14, 0.1, 0.82),
      P = t => a.clone().lerp(c, t)
    S.tube([P(-0.14), c], [0.018, 0.018], 5, '#d9b27a')
    S.tube([V3(c.x - 0.19, 0.065, c.z), V3(c.x + 0.19, 0.065, c.z)], [[0.085, 0.05], [0.085, 0.05]], 6, MISTU)
    S.tube([V3(c.x - 0.18, 0.022, c.z), V3(c.x + 0.18, 0.022, c.z)], [[0.11, 0.022], [0.11, 0.022]], 6, '#e8f6ff')
    arm(1, P(0.02), 1.1)
    arm(-1, P(0.3), 0.9)
  }
  return {list: S.list, stride: strides}
}

/** One adult guest as loose geometry with the triangle ranges of head, arms and legs, for a figure that moves its parts. */
export function sculptFigure(sp, pose = 'stand') {
  const b = builder(),
    {list} = figure(b, sp, 'adult', pose, false)
  return {...b.done(false), list, body: BODY[sp], look: bySp[sp]}
}

export const GUEST_POSES = {
  adult: ['stand', 'walk1', 'walk2', 'sit', 'look', 'carry', 'push', 'wave'],
  child: ['stand', 'walk1', 'walk2', 'sit', 'look', 'tug'],
}
for (const {key} of SPECIES)
  for (const age of ['adult', 'child'])
    for (const pose of GUEST_POSES[age]) person(`guest_${key}_${age}_${pose}`, b => figure(b, key, age, pose, false))
const CREW = {
  picker: ['finn', ['stand', 'walk1', 'walk2', 'push', 'reach']],
  clerk: ['frill', ['serve', 'stand']],
  stocker: ['shell', ['kneel', 'lift', 'stand', 'push']],
  cleaner: ['pod', ['mop', 'stand']],
  host: ['plume', ['wave', 'stand']],
  driver: ['trine', ['sit']],
  technician: ['peak', ['reach', 'stand']],
}
for (const [role, [sp, poses]] of Object.entries(CREW))
  for (const pose of poses) person(`crew_${role}_${pose}`, b => figure(b, sp, 'adult', pose, true))
