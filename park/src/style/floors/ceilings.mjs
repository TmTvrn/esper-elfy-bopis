// The themed ceiling of each land, made of three-meter cells.
import * as T from 'three'
import {ctx, V} from '../../core/scene-context.mjs'
import {LANDS} from '../../core/lands.mjs'
import {mix} from '../../core/prop-kit.mjs'
import {light} from '../../render/light.mjs'
import {randomAt2Offset} from '../../core/random.mjs'
import {sin, cos, landOf, tone, uNight, h, at, ring} from './surface-paint.mjs'
import {stores, batch, triangulate, ccw} from './batching.mjs'
import {frame} from './inlays.mjs'
import {PI, tau} from '../../core/math.mjs'
import {cachedColor} from '../../core/colors.mjs'

// ---------------------------------------------------------------- ceilings
// A module fills one 3 m cell. y = 0 is the underside of the slab and it may hang to y = -0.6 (scaled to `drop`).
// Colour is baked with its own light, so lids look the same in any viewer and cost one unlit draw.
const CELL = 3,
  AUTHOR = 0.6

function moduler() {
  const P = [],
    C = [],
    G = [],
    v = () => new T.Vector3()
  const a = v(),
    b = v(),
    c = v(),
    n = v(),
    e = v()
  function push(A, B_, C_, color, glow) {
    a.set(...A)
    b.set(...B_)
    c.set(...C_)
    n.subVectors(b, a).cross(e.subVectors(c, a)).normalize()
    const k = cachedColor(color)
    for (const p of [A, B_, C_]) {
      // Faces turned down catch the street's lamplight; sides fall off; everything darkens towards the slab.
      const f = glow
        ? 1
        : (0.62 + 0.3 * Math.max(0, -n.y) + 0.16 * Math.abs(n.x) + 0.05 * Math.abs(n.z)) * (0.74 + 0.34 * Math.min(1, -p[1] / 0.5))
      P.push(...p)
      C.push(k.r * f, k.g * f, k.b * f)
      G.push(glow ? 1 : 0)
    }
  }
  const m = {P, C, G}
  // Solids: any three.js geometry, turned and placed. Faces that only the slab could see are dropped.
  m.geo = (g, x, y, z, color, o = {}) => {
    g = g.index ? g.toNonIndexed() : g
    const M = new T.Matrix4().compose(
      new T.Vector3(x, y, -z),
      new T.Quaternion().setFromEuler(new T.Euler(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ')),
      new T.Vector3(...(o.s || [1, 1, 1])),
    )
    const p = g.attributes.position,
      q = [v(), v(), v()]
    for (let i = 0; i < p.count; i += 3) {
      for (let j = 0; j < 3; j++) q[j].fromBufferAttribute(p, i + j).applyMatrix4(M)
      n.subVectors(q[1], q[0]).cross(e.subVectors(q[2], q[0])).normalize()
      if (n.y > 0.7 && !o.all) continue
      push(q[0].toArray(), q[1].toArray(), q[2].toArray(), color, o.glow)
    }
    return m
  }
  m.box = (w, h, d, x, y, z, color, o) => m.geo(new T.BoxGeometry(w, h, d), x, y, z, color, o)
  m.gem = (r, x, y, z, color, sy = 1, glow = true) => m.geo(new T.OctahedronGeometry(r), x, y, z, color, {s: [1, sy, 1], glow, all: true})
  m.cyl = (r0, r1, h, sides, x, y, z, color, o = {}) => m.geo(new T.CylinderGeometry(r0, r1, h, sides, 1, !!o.open), x, y, z, color, o)
  // Thin sheet seen from below: points [x,y,north], wound to face down.
  m.face = (A, B_, C_, color, glow) => {
    const t = ([x, y, z]) => [x, y, -z],
      p = t(A),
      q = t(B_),
      r = t(C_)
    const ny = (q[2] - p[2]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[2] - p[2])
    ny > 0 ? push(p, r, q, color, glow) : push(p, q, r, color, glow)
    return m
  }
  m.quad = (A, B_, C_, D, color, glow) => m.face(A, B_, C_, color, glow).face(A, C_, D, color, glow)
  // A bar from A to B with a diamond or square section and no caps.
  m.rod = (A, B_, r, color, sides = 4, o = {}) => {
    const p = new T.Vector3(A[0], A[1], -A[2]),
      q = new T.Vector3(B_[0], B_[1], -B_[2]),
      d = q.clone().sub(p),
      l = d.length()
    const g = new T.CylinderGeometry(r, r, l, sides, 1, true)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()))
    const mid = p.add(q).multiplyScalar(0.5)
    return m.geo(g, mid.x, mid.y, -mid.z, color, {all: true, ...o})
  }
  m.path = (pts, r, color, sides = 4, o) => {
    for (let i = 1; i < pts.length; i++) m.rod(pts[i - 1], pts[i], r, color, sides, o)
    return m
  }
  // Vertical flat figure (moon, scallop, pennant) facing south and north.
  m.cut = (pts, depth, x, y, z, color, o = {}) => {
    const s = new T.Shape()
    pts.forEach(([u, w], i) => (i ? s.lineTo(u, w) : s.moveTo(u, w)))
    s.closePath()
    const g = new T.ExtrudeGeometry(s, {depth, bevelEnabled: false})
    g.translate(0, 0, -depth / 2)
    return m.geo(g, x, y, z, color, {all: true, ...o})
  }
  return m
}
const edges = (m, color, y, t, d, line) => {
  // west and south ribs; the neighbours supply the other two
  m.box(3, d, t, 0, y - d / 2, -h, color)
  m.box(t, d, 3 - t, -h, y - d / 2, t / 2 - 0, color)
  if (line) {
    m.quad(
      [-h, y - d - 0.003, -h - 0.025],
      [h, y - d - 0.003, -h - 0.025],
      [h, y - d - 0.003, -h + 0.025],
      [-h, y - d - 0.003, -h + 0.025],
      line,
    )
    m.quad(
      [-h - 0.025, y - d - 0.003, -h],
      [-h + 0.025, y - d - 0.003, -h],
      [-h + 0.025, y - d - 0.003, h],
      [-h - 0.025, y - d - 0.003, h],
      line,
    )
  }
}
const CEIL = {
  // Petal coffers: eight bronze-edged petals curl down round a crystal drop, with seed lights between.
  tide(m, v, L) {
    const [base, brass, glow] = L.ceil,
      pet = v ? '#6a4a98' : '#57397f'
    edges(m, L.wall[1], -0.04, 0.14, 0.12, brass)
    const R = v ? 1.02 : 1.32,
      n = v ? 6 : 7
    ring(n, (a, i, b) => {
      const d = (b - a) / 2,
        c = a + d,
        q0 = at(0.24, a, -0.1),
        q1 = at(0.24, b, -0.1),
        s0 = at(R * 0.7, a + d * 0.15, -0.19),
        s1 = at(R * 0.7, b - d * 0.15, -0.19),
        tip = at(R, c, -0.4),
        mid = at(R * 0.66, c, -0.13)
      m.face(q0, s0, mid, pet).face(q0, mid, q1, i % 2 ? pet : tone(pet, 0.1)).face(q1, mid, s1, pet).face(s0, tip, mid, tone(pet, 0.2))
        .face(mid, tip, s1, tone(pet, 0.14))
      m.path([s0, tip, s1], 0.028, brass, 3)
      m.gem(0.065, ...at(v ? 0.95 : 1.22, c + d, -0.16), glow, 1.2)
    })
    ring(8, (a, i, b) => m.face(at(0.24, a, -0.1), at(0.24, b, -0.1), [0, -0.08, 0], L.glow, true))
    m.cyl(0.27, 0.19, 0.09, 8, 0, -0.13, 0, brass, {open: true})
    m.rod([0, -0.1, 0], [0, -0.3, 0], 0.015, brass, 3)
    m.gem(0.1, 0, -0.42, 0, v ? '#8fe4f0' : glow, 1.8)
  },
  // Deco stepped coffer round an eight-point star.
  star(m, v, L) {
    const [base, gold, glow] = L.ceil
    edges(m, L.wall[1], -0.02, 0.18, 0.2, gold)
    for (const [s, y] of [[1.22, -0.13], [0.98, -0.07]])
      ring(4, a => {
        const c = cos(a),
          q = sin(a),
          P = (u, w) => [u * c - w * q, y, u * q + w * c]
        m.quad(P(s, -s), P(s, s), P(s - 0.14, s - 0.14), P(s - 0.14, -s + 0.14), y < -0.1 ? L.wall[0] : gold)
      })
    const R = v ? 0.56 : 0.82
    ring(8, (a, i) => {
      const r = i % 2 ? R * 0.6 : R,
        n = i % 2 ? R : R * 0.6,
        d = tau / 16
      m.face([0, -0.3, 0], at(r, a, -0.14), at(R * 0.28, a + d, -0.17), gold).face(
        [0, -0.3, 0],
        at(R * 0.28, a - d, -0.17),
        at(r, a, -0.14),
        tone(gold, 0.35),
      )
    })
    m.gem(v ? 0.09 : 0.14, 0, -0.34, 0, glow, 1)
    for (const [x, z] of [[-0.98, -0.98], [0.98, -0.98], [0.98, 0.98], [-0.98, 0.98]])
      m.gem(0.055, x, -0.17, z, glow)
    if (!v)
      for (const s of [-1, 1])
        for (let i = 0; i < 3; i++) m.box(0.34 - i * 0.07, 0.035, 0.055, s * (0.92 + i * 0), -0.12, -0.14 + i * 0.14, gold)
  },
  // Pipe runs, flanges, a hopper and a caged bulb.
  pipe(m, v, L) {
    const [base, rust, green] = L.ceil,
      cop = L.metal[0]
    edges(m, '#4a3a3a', 0, 0.16, 0.11)
    const run = (z, y, r, color) => {
      m.rod([-h, y, z], [h, y, z], r, color, 6)
      m.cyl(r * 1.35, r * 1.35, 0.09, 6, -0.45, y, z, cop, {rz: PI / 2, all: true})
      m.box(0.06, -y, 0.05, 0.7, y / 2, z, '#2c2630')
    }
    run(-0.85, -0.26, 0.14, rust)
    run(-0.48, -0.17, 0.07, '#6a6478')
    run(1.05, -0.2, 0.09, cop)
    if (v) {
      m.cyl(0.5, 0.2, 0.34, 6, 0.2, -0.22, 0.32, '#6d5850', {open: true})
      m.cyl(0.53, 0.53, 0.06, 6, 0.2, -0.07, 0.32, cop, {open: true})
      m.cyl(0.22, 0.22, 0.07, 6, 0.2, -0.42, 0.32, cop)
      m.cyl(0.13, 0.13, 0.02, 6, 0.2, -0.45, 0.32, green, {glow: true})
      m.rod([0.9, -0.14, -h], [0.9, -0.14, h], 0.08, '#6a6478', 6)
    } else {
      m.rod([-0.5, -0.2, -h], [-0.5, -0.2, h], 0.11, rust, 6)
      m.cyl(0.16, 0.16, 0.08, 8, -0.5, -0.2, 0.2, cop, {rx: PI / 2, all: true})
      m.rod([0.55, 0, 0.25], [0.55, -0.28, 0.25], 0.025, cop)
      m.cyl(0.07, 0.13, 0.07, 6, 0.55, -0.3, 0.25, cop)
      m.gem(0.12, 0.55, -0.43, 0.25, '#ffc257', 1.25)
      ring(4, a => m.rod([0.55 + 0.12 * cos(a), -0.33, 0.25 + 0.12 * sin(a)], [0.55, -0.62, 0.25], 0.011, '#2c2630', 3))
    }
  },
  // Stepped strata round a lantern pocket, pale bone ribs, hanging roots and one timber set.
  dig(m, v, L) {
    const [base, wood, glow] = L.ceil,
      bone = '#d9c3a8',
      root = '#8a5a44'
    const N = 8,
      square = a => {
        const c = cos(a),
          q = sin(a),
          k = h / Math.max(Math.abs(c), Math.abs(q))
        return [c * k, q * k]
      }
    const loop = (r, y, j) =>
      Array.from({length: N}, (_, i) => {
        const a = (i * tau) / N,
          p = r ? [cos(a + v * 0.3) * r, sin(a + v * 0.3) * r] : square(a),
          w = r ? (randomAt2Offset(i + v * 9, j) - 0.5) * 0.3 : 0
        return [p[0] + w * cos(a), y + (r ? (randomAt2Offset(j, i + v * 5) - 0.5) * 0.05 : 0), p[1] + w * sin(a)]
      })
    const rings = [
      loop(0, -0.34, 0),
      loop(1.28, -0.36, 1),
      loop(1.22, -0.22, 2),
      loop(0.93, -0.23, 3),
      loop(0.88, -0.11, 4),
      loop(0.6, -0.12, 5),
      loop(0.54, -0.015, 6),
    ]
    const inks = ['#5a3a86', '#a8603c', '#4a2f70', '#c99a72', '#3a2560', '#241640'] // ledge, cut face, ledge, pale seam, ledge, shadow
    for (let r = 1; r < rings.length; r++)
      for (let i = 0; i < N; i++) {
        const k = (i + 1) % N,
          c = tone(inks[r - 1], (randomAt2Offset(i, r + v) - 0.5) * 0.14)
        m.quad(rings[r - 1][i], rings[r - 1][k], rings[r][k], rings[r][i], c)
      }
    for (let i = 0; i < N; i++) m.face(rings[6][i], rings[6][(i + 1) % N], [0, -0.005, 0], '#1c1030')
    // A rib like a great jaw bone along the west edge, knuckled at both ends.
    const rib = [[-h, -0.55, -1.32], [-h + 0.02, -0.4, -0.75], [-h + 0.06, -0.34, 0], [-h + 0.02, -0.4, 0.75], [-h, -0.55, 1.32]]
    rib.slice(1).forEach((p, i) => m.rod(rib[i], p, [0.075, 0.1, 0.1, 0.075][i], bone, 4))
    for (const e of [rib[0], rib[4]]) m.geo(new T.OctahedronGeometry(0.14), ...e, tone(bone, -0.12), {all: true, s: [1, 0.9, 1.3]})
    for (const [z, dx] of [[-0.55, 0.34], [0.45, 0.42]])
      m.rod([-h + 0.04, -0.37, z], [-h + dx, -0.6, z + 0.1], 0.038, tone(bone, 0.1), 3)
    m.box(3, 0.13, 0.18, 0, -0.42, -h, wood)
    // Roots find their way down from the ledges.
    for (const [x, z, j] of v
      ? [[0.75, 0.8, 1], [-0.55, -0.95, 2]]
      : [[-0.9, 0.65, 3], [1.0, -0.45, 4]]) {
      const P = [[x, -0.2, z]]
      for (let i = 1; i < 4; i++)
        P.push([x + (randomAt2Offset(j, i) - 0.5) * 0.34, -0.2 - i * 0.14, z + (randomAt2Offset(i, j) - 0.5) * 0.34])
      m.path(P, 0.022, root, 3)
      m.rod(P[1], [P[1][0] + 0.2, P[1][1] - 0.17, P[1][2] - 0.08], 0.013, root, 3)
    }
    if (v) {
      for (const [x, z, r, l, c] of [[0, 0, 0.15, 2.2, '#c98bff'], [0.22, -0.1, 0.09, 1.9, '#55e0d2'], [-0.16, 0.18, 0.08, 1.7, '#9d6ae0']])
        m.gem(r, x, -0.16, z, c, l)
    } else {
      m.rod([0, -0.01, 0], [0, -0.22, 0], 0.016, '#2a2030', 3)
      m.cyl(0.15, 0.11, 0.2, 6, 0, -0.4, 0, glow, {glow: true})
      m.cyl(0.17, 0.06, 0.06, 6, 0, -0.53, 0, wood)
    }
  },
  // Teal trusses with round signal lamps and chequered pennants.
  yard(m, v, L) {
    const [base, teal, glow] = L.ceil
    for (const z of [-h, 0]) {
      m.box(3, 0.07, 0.09, 0, -0.08, z, teal).box(3, 0.08, 0.11, 0, -0.42, z, teal)
      for (let i = 0; i < 4; i++) {
        const x = -h + i * 0.75
        m.rod([x, -0.42, z], [x + 0.375, -0.09, z], 0.028, tone(teal, 0.15), 3).rod(
          [x + 0.375, -0.09, z],
          [x + 0.75, -0.42, z],
          0.028,
          tone(teal, 0.15),
          3,
        )
      }
    }
    m.box(0.12, 0.12, 3, -h, -0.07, 0, L.wall[0]).box(0.08, 0.04, 3, -0.5, -0.02, 0, '#2a2530').box(0.08, 0.04, 3, 0.5, -0.02, 0, '#2a2530')
    if (v) {
      m.cyl(0.26, 0.26, 0.1, 10, 0, -0.52, 0, '#2a2530')
      m.cyl(0.2, 0.2, 0.04, 10, 0, -0.585, 0, glow, {glow: true})
      ring(8, (a, i, b) => m.quad(at(0.2, a, -0.6), at(0.2, b, -0.6), at(0.27, b, -0.57), at(0.27, a, -0.57), L.floor?.[3] || L.seat[0]))
    } else {
      const y = x => -0.14 - 0.14 * (1 - (x / h) ** 2)
      m.path([[-h, y(-h), 0.75], [-0.5, y(-0.5), 0.75], [0.5, y(0.5), 0.75], [h, y(h), 0.75]], 0.011, '#e8dcc4', 3)
      for (let i = 0; i < 5; i++) {
        const x = -1.2 + i * 0.6,
          t = y(x),
          c = i % 2 ? '#f0e6d0' : '#2a2530'
        m.quad([x - 0.17, t, 0.75], [x, t, 0.75], [x - 0.02, t - 0.15, 0.75], [x - 0.13, t - 0.14, 0.75], c).quad(
          [x, t, 0.75],
          [x + 0.17, t, 0.75],
          [x + 0.13, t - 0.14, 0.75],
          [x - 0.02, t - 0.15, 0.75],
          i % 2 ? '#2a2530' : '#f0e6d0',
        )
        m.face([x - 0.13, t - 0.14, 0.75], [x + 0.13, t - 0.14, 0.75], [x, t - 0.34, 0.75], i % 2 ? L.seat[0] : L.pop)
      }
    }
  },
  // Striped awnings with scalloped valances and a brass bowl lamp.
  // The two cloths stay close in tone and the lamp is low, so the counters below are the bright thing.
  market(m, v, L) {
    const [base, red0, glow] = L.ceil,
      cream0 = '#f7c58a',
      red = mix(mix(red0, cream0, 0.25), base, 0.3),
      cream = mix(mix(cream0, red0, 0.25), base, 0.3)
    for (const [z0, z1] of [[-h, -0.3], [0.3, h]]) {
      const back = z0 < 0 ? z0 : z1,
        lip = z0 < 0 ? z1 : z0,
        n = 8
      for (let i = 0; i < n; i++) {
        const x0 = -h + (i * 3) / n,
          x1 = x0 + 3 / n,
          xm = (x0 + x1) / 2,
          c = (i + v) % 2 ? red : cream,
          mz = (back + lip) / 2
        m.quad([x0, -0.04, back], [x1, -0.04, back], [x1, -0.13, mz], [x0, -0.13, mz], c).quad(
          [x0, -0.13, mz],
          [x1, -0.13, mz],
          [x1, -0.32, lip],
          [x0, -0.32, lip],
          c,
        )
        m.face([x0, -0.32, lip], [x1, -0.32, lip], [x1, -0.42, lip], c).face([x0, -0.32, lip], [x1, -0.42, lip], [xm, -0.49, lip], c)
          .face([x0, -0.32, lip], [xm, -0.49, lip], [x0, -0.42, lip], c)
      }
      m.box(3, 0.05, 0.05, 0, -0.31, lip, L.metal[0])
    }
    m.box(0.1, 0.1, 3, -h, -0.05, 0, L.wall[0])
    if (!v) {
      m.rod([0, 0, 0], [0, -0.28, 0], 0.018, L.metal[1], 3)
      m.cyl(0.05, 0.3, 0.14, 10, 0, -0.33, 0, L.metal[0], {open: true})
      m.cyl(0.3, 0.3, 0.04, 10, 0, -0.42, 0, L.metal[1], {open: true})
      m.gem(0.15, 0, -0.42, 0, mix(glow, base, 0.3), 0.7)
    } else {
      for (const [x, c] of [[-0.7, '#56d6b4'], [0, '#ff86a8'], [0.7, '#ffd27f']]) {
        m.rod([x, 0, 0], [x, -0.2, 0], 0.01, L.metal[1], 3)
        m.geo(new T.IcosahedronGeometry(0.12, 0), x, -0.3, 0, c)
      }
    }
  },
  // Curved ribs to a boss, stained glass between, and a brass gear that turns.
  clock(m, v, L) {
    const [base, brass, glow] = L.ceil
    edges(m, L.wall[0], -0.02, 0.14, 0.12, brass)
    if (v) {
      for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        m.path([[sx * h, -0.4, sz * h], [sx * 0.95, -0.2, sz * 0.95], [sx * 0.4, -0.08, sz * 0.4], [0, -0.06, 0]], 0.05, L.wall[1], 4)
      }
      ring(4, a => {
        m.face([0, -0.02, 0], at(1.25, a + 0.16, -0.03), at(0.75, a + PI / 4, -0.04), '#2f8f80').face(
          [0, -0.02, 0],
          at(0.75, a + PI / 4, -0.04),
          at(1.25, a + PI / 2 - 0.16, -0.03),
          '#b06ac0',
        )
      })
      m.cyl(0.16, 0.1, 0.14, 8, 0, -0.13, 0, brass)
      m.gem(0.11, 0, -0.27, 0, glow, 1.3)
    } else {
      for (const s of [-1, 1])
        m.path(
          [[-h, -0.1, s * h * 0.999], [0, -0.04, s * 0.001], [h, -0.1, s * h * 0.999]].map(p => p),
          0.04,
          L.wall[1],
          4,
        )
      m.gem(0.08, -1.05, -0.14, 0, glow).gem(0.08, 1.05, -0.14, 0, glow)
    }
  },
  // Green lattice vault springing from the corners, with a lobed lantern.
  collect(m, v, L) {
    const [base, brass, glow] = L.ceil,
      green = L.wall[1],
      lime = L.wall[2]
    const vy = (x, z) => -0.05 - (0.38 * (Math.abs(x / h) ** 2.2 + Math.abs(z / h) ** 2.2)) / 2
    const line = (x0, z0, x1, z1, color, r) => {
      const P = []
      for (let i = 0; i <= 4; i++) {
        const x = x0 + ((x1 - x0) * i) / 4,
          z = z0 + ((z1 - z0) * i) / 4
        P.push([x, vy(x, z), z])
      }
      m.path(P, r, color, 3)
    }
    line(-h, -h, h, -h, green, 0.075)
    line(-h, -h, -h, h, green, 0.075)
    line(-h, 0, 0, h, lime, 0.035)
    line(0, -h, h, 0, lime, 0.035)
    line(-h, 0, 0, -h, lime, 0.035)
    line(0, h, h, 0, lime, 0.035)
    line(-h, -h, h, h, green, 0.03)
    line(-h, h, h, -h, green, 0.03)
    if (!v) {
      m.rod([0, -0.05, 0], [0, -0.2, 0], 0.02, brass, 3)
      ring(5, a =>
        m.geo(new T.OctahedronGeometry(0.1), 0.11 * cos(a), -0.32, -0.11 * sin(a), glow, {s: [1, 1.5, 1], glow: true, all: true}),
      )
      m.cyl(0.11, 0.19, 0.06, 8, 0, -0.18, 0, brass)
      m.gem(0.07, 0, -0.5, 0, brass, 1.2, false)
    } else
      ring(6, (a, i, b) =>
        m.face([0, -0.1, 0], at(0.34, a, -0.06), at(0.14, (a + b) / 2, -0.08), i % 2 ? lime : '#c94b63')
          .face([0, -0.1, 0], at(0.14, (a + b) / 2, -0.08), at(0.34, b, -0.06), i % 2 ? lime : '#c94b63'),
      )
  },
  // Little tent roofs in stripes, ringed with bulb strings.
  midway(m, v, L) {
    const [base, purple, glow] = L.ceil,
      a0 = v ? '#8e2c6c' : '#5c2a8c',
      b0 = v ? '#c79a94' : '#2c1046',
      a_ = mix(mix(a0, b0, 0.25), base, 0.3),
      b_ = mix(mix(b0, a0, 0.25), base, 0.3)
    const rim = []
    for (let s = 0; s < 4; s++)
      for (let i = 0; i < 4; i++) {
        const t = -h + i * 0.75
        rim.push([[t, -h], [h, t], [-t, h], [-h, -t]][s])
      }
    rim.forEach(([x, z], i) => {
      const [u, w] = rim[(i + 1) % 16],
        y = i => (i % 4 === 0 ? -0.34 : -0.22)
      m.face([0, -0.02, 0], [x, y(i), z], [u, y(i + 1), w], i % 2 ? a_ : b_)
      const mx = (x + u) / 2,
        mz = (z + w) / 2,
        dip = (y(i) + y(i + 1)) / 2
      m.face([x, y(i), z], [u, y(i + 1), w], [mx, dip - 0.13, mz], i % 2 ? a_ : b_)
    })
    for (const [x0, z0, x1, z1] of [[-h, -h, h, -h], [-h, -h, -h, h]]) {
      const P = i => [x0 + ((x1 - x0) * i) / 6, -0.38 - 0.17 * (1 - ((i - 3) / 3) ** 2), z0 + ((z1 - z0) * i) / 6]
      for (let i = 0; i < 6; i += 2) m.rod(P(i), P(i + 2), 0.009, '#130a1e', 3)
      for (let i = 1; i < 6; i++) {
        const p = P(i)
        m.gem(0.048, p[0], p[1] - 0.045, p[2], mix([glow, '#5ff0e0', glow, '#ff6ab8', glow][i - 1], base, 0.45), 1.3)
      }
    }
    m.cyl(0.14, 0.05, 0.12, 8, 0, -0.08, 0, L.metal[0])
    m.gem(0.08, 0, -0.2, 0, glow)
  },
  // Pleated paper with a folded lantern or a hanging star.
  paper(m, v, L) {
    const [base, cream, glow] = L.ceil,
      ind = '#434184',
      n = 10
    for (let i = 0; i < n; i++) {
      const P = (j, e) => {
        const t = -h + (j * 3) / n,
          y = j % 2 ? -0.2 : -0.04
        return v ? [t, y, e] : [e, y, t]
      }
      const col = i % 2 ? cream : '#d9b98a'
      m.quad(P(i, -1.27), P(i + 1, -1.27), P(i + 1, 1.27), P(i, 1.27), col)
    }
    for (const s of [-1, 1]) {
      v ? m.box(3, 0.09, 0.22, 0, -0.17, s * 1.39, ind) : m.box(0.22, 0.09, 3, s * 1.39, -0.17, 0, ind)
      v ? m.box(3, 0.025, 0.04, 0, -0.22, s * 1.27, L.pop) : m.box(0.04, 0.025, 3, s * 1.27, -0.22, 0, L.pop)
    }
    if (v) {
      m.rod([0, -0.1, 0], [0, -0.27, 0], 0.01, L.metal[1], 3)
      ring(8, (a, i, b) => {
        const c = i % 2 ? glow : tone(glow, -0.16),
          A = at(0.11, a, -0.28),
          B = at(0.11, b, -0.28),
          C_ = at(0.23, a, -0.42),
          D = at(0.23, b, -0.42),
          E = at(0.1, a, -0.55),
          F = at(0.1, b, -0.55)
        m.quad(A, B, D, C_, c, true).quad(C_, D, F, E, c, true).face(E, F, [0, -0.55, 0], c, true)
      })
      m.box(0.16, 0.04, 0.16, 0, -0.58, 0, L.pop)
    } else {
      const s = []
      for (let i = 0; i < 10; i++) {
        const a = PI / 2 + (i * PI) / 5,
          r = i % 2 ? 0.11 : 0.27
        s.push([r * cos(a), r * sin(a)])
      }
      m.rod([0.4, -0.1, 0.3], [0.4, -0.28, 0.3], 0.009, L.metal[1], 3)
      m.cut(s, 0.05, 0.4, -0.54, 0.3, L.pop)
    }
  },
  // Layered quilted cloud banks: a dusky back layer, a pale front one, stitched seams; moons and stars between.
  cloud(m, v, L) {
    const [base, lilac, glow] = L.ceil
    const bank = (cx, cz, rx, rz, y, puff, color, turn, seam) => {
      const n = 14,
        rim = [],
        mid = []
      for (let i = 0; i < n; i++) {
        const a = turn + (i * tau) / n,
          k = i % 2 ? 1.08 : 0.9,
          P = (f, yy) => [cx + rx * f * cos(a), yy, cz + rz * f * sin(a)]
        rim.push(P(k, y))
        mid.push(P(0.66 + (k - 1) * 0.35, y - puff * 0.82))
      }
      const C = [cx, y - puff, cz]
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n
        m.quad(rim[i], rim[j], mid[j], mid[i], tone(color, -0.12))
        m.face(mid[i], mid[j], C, tone(color, 0.08))
      }
      if (seam)
        for (let i = 1; i < n; i += 2)
          m.rod(
            [mid[i - 1][0], mid[i - 1][1] - 0.008, mid[i - 1][2]],
            [mid[(i + 1) % n][0], mid[(i + 1) % n][1] - 0.008, mid[(i + 1) % n][2]],
            0.008,
            seam,
            3,
          )
      // a soft lip folding back up to the slab
      for (let i = 1; i < n; i += 2) {
        const j = (i + 2) % n
        m.face(
          rim[i],
          rim[j],
          [((rim[i][0] + rim[j][0]) / 2) * 0.9 + cx * 0.1, 0, ((rim[i][2] + rim[j][2]) / 2) * 0.9 + cz * 0.1],
          tone(color, -0.24),
        )
      }
    }
    const s = v ? 1 : -1
    bank(-0.55 * s, -0.55, 1.45, 1.2, -0.1, 0.14, '#80619f', 0.2)
    bank(0.72 * s, 0.72, 1.3, 1.1, -0.07, 0.12, '#6a5092', 1.1)
    bank(-0.62 * s, -0.62, 0.72, 0.55, -0.27, 0.2, v ? '#d8c4ea' : '#c9aede', 0.6, L.metal[0])
    if (!v) {
      const out = []
      for (let i = 0; i <= 8; i++) {
        const a = 0.55 + (i * (tau - 1.7)) / 8
        out.push([0.36 * cos(a), 0.36 * sin(a)])
      }
      const [ax, ay] = out[8],
        [bx, by] = out[0]
      for (let i = 1; i < 6; i++) {
        const t = i / 6,
          x = ax + (bx - ax) * t,
          y = ay + (by - ay) * t,
          k = sin(PI * t) * 0.24
        out.push([x - k * 0.95, y - k * 0.45])
      }
      m.rod([0.5, 0, 0.05], [0.5, -0.2, 0.05], 0.012, L.metal[0], 3)
      m.cut(out, 0.09, 0.5, -0.52, 0.05, glow, {glow: true, ry: PI / 5})
    } else {
      for (const [x, z, y, r] of [[0.55, -0.5, -0.34, 0.09], [0.1, 0.35, -0.45, 0.065]]) {
        m.rod([x, 0, z], [x, y, z], 0.007, L.metal[0], 3)
        m.gem(r, x, y - r, z, glow, 1.5)
      }
    }
  },
  // Glasshouse: sky panes behind arched timber ribs, with hanging leaves and seed pods.
  orchard(m, v, L) {
    const [base, wood, glow] = L.ceil,
      dark = L.leaf[0],
      leaf = L.leaf[1]
    const y = x => -0.02 - 0.3 * (x / h) ** 2
    for (let i = 0; i < 4; i++) {
      const x0 = -h + i * 0.75,
        x1 = x0 + 0.75,
        c = i % 2 ? '#3f6c80' : '#4d7f8e'
      m.quad(
        [x0, y(x0) + 0.012, -h],
        [x1, y(x1) + 0.012, -h],
        [x1, y(x1) + 0.012, h],
        [x0, y(x0) + 0.012, h],
        i === 1 || i === 2 ? '#7c6c9c' : c,
      )
      m.rod([x0, y(x0) - 0.04, -h], [x1, y(x1) - 0.04, -h], 0.06, wood, 4)
      m.rod([x0, y(x0) - 0.02, 0], [x1, y(x1) - 0.02, 0], 0.028, wood, 3)
    }
    for (const x of [-h, 0]) m.rod([x, y(x) - 0.05, -h], [x, y(x) - 0.05, h], x ? 0.07 : 0.03, wood, 4)
    const leafAt = (x, yy, z, a, s, c) => {
      const P = (u, w, d = 0) => [x + cos(a) * u - sin(a) * w, yy - d, z + sin(a) * u + cos(a) * w]
      m.face(P(0, 0), P(s * 0.5, s * 0.3, s * 0.12), P(s, 0, s * 0.3), c).face(
        P(0, 0),
        P(s, 0, s * 0.3),
        P(s * 0.5, -s * 0.3, s * 0.12),
        tone(c, 0.12),
      )
    }
    const vine = v
      ? [[-1.3, -0.5, 9], [0.9, 0.95, 6]]
      : [[-1.3, 0.8, 7], [1.2, -0.9, 5]]
    for (const [x, z, n] of vine)
      for (let i = 0; i < n; i++)
        leafAt(
          x + (randomAt2Offset(i, x * 9) - 0.5) * 0.3,
          y(x) - 0.05 - i * 0.035,
          z + (randomAt2Offset(i, z * 7) - 0.5) * 0.3,
          i * 2.4,
          0.56 - i * 0.015,
          i % 3 ? leaf : dark,
        )
    if (v) {
      m.rod([0.5, 0, -0.3], [0.5, -0.3, -0.3], 0.01, dark, 3)
      m.geo(new T.IcosahedronGeometry(0.13, 0), 0.5, -0.44, -0.3, glow, {s: [1, 1.35, 1], glow: true, all: true})
      ring(5, a => leafAt(0.5, -0.29, -0.3, a, 0.24, L.leaf[2]))
    }
  },
  // Tidy trays, three coloured pipes and square light panels.
  crew(m, v, L) {
    const [base, orange, glow] = L.ceil
    edges(m, '#4f6a85', 0, 0.1, 0.08)
    for (const [z, c, r] of [[-1.18, mix(orange, '#2c4560', 0.2), 0.075], [-0.93, '#c9dde0', 0.045], [-0.74, '#5f9a78', 0.05]]) {
      m.rod([-h, -0.17, z], [h, -0.17, z], r, c, 6)
      m.box(0.07, 0.17, 0.09, -0.6, -0.12, z, '#c9dde0')
    }
    m.box(3, 0.025, 0.42, 0, -0.24, 0.95, '#8fa6b8').box(3, 0.09, 0.03, 0, -0.2, 0.73, '#c9dde0')
      .box(3, 0.09, 0.03, 0, -0.2, 1.17, '#c9dde0')
    for (const x of [-1, 0.5]) {
      m.box(0.04, 0.24, 0.04, x, -0.12, 0.73, '#2c4560').box(0.04, 0.24, 0.04, x, -0.12, 1.17, '#2c4560')
    }
    if (!v) {
      m.box(1.15, 0.09, 0.85, 0, -0.1, 0, '#c9dde0')
      m.quad([-0.5, -0.148, -0.35], [0.5, -0.148, -0.35], [0.5, -0.148, 0.35], [-0.5, -0.148, 0.35], glow, true)
      m.box(0.04, 0.02, 0.7, 0, -0.155, 0, '#c9dde0')
    } else {
      m.box(0.8, 0.2, 0.8, 0, -0.12, 0.02, '#5d7f9a')
      for (let i = 0; i < 4; i++) m.box(0.62, 0.03, 0.07, 0, -0.235, -0.21 + i * 0.15, '#2c4560')
    }
  },
  // Arched ribs in painted bands, pipes on brackets, a caged strip lamp.
  under(m, v, L) {
    const [base, sage, glow] = L.ceil
    const arch = [[-h, -0.56], [-1.2, -0.3], [-0.65, -0.13], [0, -0.08], [0.65, -0.13], [1.2, -0.3], [h, -0.56]]
    for (let i = 1; i < arch.length; i++) {
      const [x0, y0] = arch[i - 1],
        [x1, y1] = arch[i],
        c = i === 1 || i === 6 ? L.metal[0] : sage,
        z = -h
      m.quad([x0, y0, z - 0.1], [x1, y1, z - 0.1], [x1, y1, z + 0.1], [x0, y0, z + 0.1], c)
      for (const s of [-0.1, 0.1]) m.quad([x0, y0, z + s], [x1, y1, z + s], [x1, y1 + 0.1, z + s], [x0, y0 + 0.1, z + s], tone(c, -0.25))
    }
    m.box(0.09, 0.07, 3, -h, -0.53, 0, L.wall[1])
    for (const [x, r, c] of [[-0.85, 0.1, '#4cb6b0'], [-0.6, 0.05, L.pop], [0.95, 0.08, '#ffb845']]) {
      m.rod([x, -0.21, -h], [x, -0.21, h], r, c, 6)
      m.box(0.04, 0.21, 0.07, x, -0.11, 0.4, L.metal[1])
    }
    if (v) {
      m.box(0.24, 0.08, 1.4, 0.15, -0.13, 0.1, L.metal[1])
      m.quad([0.06, -0.175, -0.55], [0.24, -0.175, -0.55], [0.24, -0.175, 0.75], [0.06, -0.175, 0.75], glow, true)
      for (const z of [-0.4, 0.1, 0.6]) m.box(0.28, 0.02, 0.025, 0.15, -0.19, z, L.metal[1])
    }
  },
}

// The turning gear of the clock land, in its own instanced mesh so it can spin.
function gearModule(m, L) {
  const brass = L.ceil[1],
    n = 14
  ring(n, (a, i, b) => {
    const d = b - a,
      P = (r, q, y) => at(r, q, y)
    m.quad(P(0.62, a, -0.3), P(0.62, b, -0.3), P(0.76, b, -0.3), P(0.76, a, -0.3), brass)
    m.quad(
      P(0.76, a + d * 0.12, -0.3),
      P(0.88, a + d * 0.26, -0.3),
      P(0.88, a + d * 0.6, -0.3),
      P(0.76, a + d * 0.74, -0.3),
      tone(brass, 0.18),
    )
    m.quad(P(0.62, a, -0.3), P(0.62, b, -0.3), P(0.62, b, -0.22), P(0.62, a, -0.22), tone(brass, -0.4))
  })
  ring(5, a => m.rod(at(0.1, a, -0.28), at(0.66, a, -0.28), 0.045, tone(brass, -0.15), 3))
  m.cyl(0.17, 0.17, 0.1, 8, 0, -0.3, 0, brass)
  m.rod([0, 0, 0], [0, -0.3, 0], 0.04, '#173f39', 4)
  m.cyl(0.07, 0.07, 0.03, 8, 0, -0.37, 0, L.glow, {glow: true})
}
// Ceilings keep their painted shading and take the strength of the lamps below them from the light field.
const lidMat = new T.MeshBasicMaterial({vertexColors: true})
lidMat.name = 'lid'
lidMat.defines = {PARK_FIELD: ''}
lidMat.onBeforeCompile = s => {
  Object.assign(s.uniforms, light, {uNight})
  s.vertexShader =
    'attribute float glow;\nvarying float vGlow;varying vec3 vSpot;\n' +
    s.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\n vGlow=glow;').replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
   {vec4 w=vec4(transformed,1.);
   #ifdef USE_INSTANCING
   w=instanceMatrix*w;
   #endif
   vSpot=(modelMatrix*w).xyz;}`,
    )
  s.fragmentShader =
    'uniform float uNight,uPkGlow;\nvarying float vGlow;varying vec3 vSpot;\n' +
    s.fragmentShader.replace(
      '#include <opaque_fragment>',
      `{
   vec4 f=pkField(vSpot-vec3(0.,1.1,0.));
   float l=dot(outgoingLight,vec3(0.2126,0.7152,0.0722)),lamps=min(1.,dot(f.rgb,vec3(.4))*uPkLamp);
   vec3 deep=max(vec3(0.0),mix(vec3(l),outgoingLight,1.3));
   vec3 day=deep*mix(1.,.72+.6*max(lamps,f.a*.7),uPkShine),dark=deep*(.07+.34*lamps);
   outgoingLight=mix(pkKeyed(mix(day,dark,uNight),vSpot-vec3(0.,1.1,0.)),outgoingLight*(1.+uPkGlow),vGlow);   // a land keeps its own level of light up here too
  }
  #include <opaque_fragment>`,
    )
}
lidMat.customProgramCacheKey = () => 'lid-keyed'
lidMat.userData.rigid = true
const modules = {}

function moduleGeo(k, v) {
  const key = k + v
  if (modules[key]) return modules[key]
  const m = moduler()
  v === 'gear' ? gearModule(m, LANDS[k]) : CEIL[k](m, v, LANDS[k])
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(m.P, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(m.C, 3))
  g.setAttribute('glow', new T.Float32BufferAttribute(m.G, 1))
  return (modules[key] = g)
}

// Clip a triangle of module geometry (with colours) to one convex region given as half planes in x and north.
function clip(poly_, planes) {
  for (const [px, pz, nx, nz] of planes) {
    const out = []
    for (let i = 0; i < poly_.length; i++) {
      const a = poly_[i],
        b = poly_[(i + 1) % poly_.length],
        s = (a[0] - px) * nx + (-a[2] - pz) * nz,
        t = (b[0] - px) * nx + (-b[2] - pz) * nz
      if (s >= 0) out.push(a)
      if (s * t < 0) {
        const f = s / (s - t)
        out.push(a.map((v, j) => v + (b[j] - v) * f))
      }
    }
    poly_ = out
    if (poly_.length < 3) return []
  }
  return poly_
}
const planesOf = t =>
  t.map((p, i) => {
    const q = t[(i + 1) % 3]
    return [p[0], p[1], -(q[1] - p[1]), q[0] - p[0]]
  })

function inside(x, z, loop) {
  let c = false
  for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) {
    const [a, b] = loop[i],
      [u, w] = loop[j]
    if (b > z !== w > z && x < ((u - a) * (z - b)) / (w - b) + a) c = !c
  }
  return c
}

function crosses([ax, az], [bx, bz], x0, z0, x1, z1) {
  // does the segment pass through the open cell
  let t0 = 0,
    t1 = 1
  const dx = bx - ax,
    dz = bz - az
  for (const [p, q] of [[-dx, ax - x0 - 0.002], [dx, x1 - ax - 0.002], [-dz, az - z0 - 0.002], [dz, z1 - az - 0.002]]) {
    if (!p) {
      if (q < 0) return false
      continue
    }
    const r = q / p
    if (p < 0) t0 = Math.max(t0, r)
    else t1 = Math.min(t1, r)
    if (t0 > t1) return false
  }
  return true
}
const gears = new Set()

/** Themed ceiling under a slab whose underside is at y; nothing hangs lower than y - drop (0.3 to 0.9). */
export function ceiling({land, level = '0', y, outline, holes = [], drop = 0.6}) {
  const k = landOf(land),
    L = LANDS[k],
    group = ctx.group('lid' + level),
    sy = drop / AUTHOR
  const B = batch(group, 'lid_base', lidMat, {position: 3, color: 3, glow: 1}),
    d = B.data
  const sky = k === 'cloud' ? '#66508c' : L.ceil[0]
  const tris = triangulate(outline, holes).map(ccw),
    loops = [outline, ...holes]
  const dot = (x, yy, z, c, f = 1, lamp = 0) => {
    const q = cachedColor(c)
    d.position.push(x, yy, -z)
    d.color.push(q.r * f, q.g * f, q.b * f)
    d.glow.push(lamp)
  }
  for (const t of tris) for (const i of [0, 2, 1]) dot(t[i][0], y - 0.002, t[i][1], sky, 0.82)
  // Cells on a world grid. Whole ones are instanced; cut ones are trimmed to the polygon and merged.
  const xs = outline.map(p => p[0]),
    zs = outline.map(p => p[1]),
    inst = [[], []]
  for (let i = Math.floor(Math.min(...xs) / CELL); i * CELL < Math.max(...xs); i++)
    for (let j = Math.floor(Math.min(...zs) / CELL); j * CELL < Math.max(...zs); j++) {
      const x0 = i * CELL,
        z0 = j * CELL,
        x1 = x0 + CELL,
        z1 = z0 + CELL,
        cx = x0 + h,
        cz = z0 + h,
        v = (i + j) & 1
      const cut = loops.some(l => l.some((p, n) => crosses(p, l[(n + 1) % l.length], x0, z0, x1, z1)))
      if (!cut) {
        if (inside(cx, cz, outline) && !holes.some(hl => inside(cx, cz, hl))) inst[v].push([cx, cz])
        continue
      }
      const near = tris
        .filter(
          t =>
            Math.min(t[0][0], t[1][0], t[2][0]) < x1 + 0.2 &&
            Math.max(t[0][0], t[1][0], t[2][0]) > x0 - 0.2 &&
            Math.min(t[0][1], t[1][1], t[2][1]) < z1 + 0.2 &&
            Math.max(t[0][1], t[1][1], t[2][1]) > z0 - 0.2,
        )
        .map(t => [t, planesOf(t)])
      if (!near.length) continue
      const parts = [[moduleGeo(k, v), cx, cz]]
      if (k === 'clock' && !v) parts.push([moduleGeo(k, 'gear'), cx, cz])
      for (const [g, ox, oz] of parts) {
        const p = g.attributes.position.array,
          c = g.attributes.color.array,
          gl = g.attributes.glow.array
        for (let n = 0; n < p.length; n += 9) {
          const ax = p[n] + ox,
            bx = p[n + 3] + ox,
            cx3 = p[n + 6] + ox,
            az = oz - p[n + 2],
            bz = oz - p[n + 5],
            cz3 = oz - p[n + 8]
          const lx = Math.min(ax, bx, cx3),
            hx = Math.max(ax, bx, cx3),
            lz = Math.min(az, bz, cz3),
            hz = Math.max(az, bz, cz3)
          let tv = null
          for (const [t, planes] of near) {
            if (
              Math.min(t[0][0], t[1][0], t[2][0]) > hx ||
              Math.max(t[0][0], t[1][0], t[2][0]) < lx ||
              Math.min(t[0][1], t[1][1], t[2][1]) > hz ||
              Math.max(t[0][1], t[1][1], t[2][1]) < lz
            )
              continue
            tv ??= [0, 3, 6].map(o => [
              p[n + o] + ox,
              y + p[n + o + 1] * sy,
              p[n + o + 2] - oz,
              c[n + o],
              c[n + o + 1],
              c[n + o + 2],
              gl[(n + o) / 3],
            ])
            const q = clip(tv, planes)
            for (let m = 2; m < q.length; m++)
              for (const a of [q[0], q[m - 1], q[m]]) {
                d.position.push(a[0], a[1], a[2])
                d.color.push(a[3], a[4], a[5])
                d.glow.push(a[6])
              }
          }
        }
      }
    }
  // A cornice closes the cut edges: dark fascia, a metal bead and a soft lamp-coloured line inside it.
  const depth = Math.min(0.3, drop * 0.5)
  loops.forEach((loop, li) => {
    let a2 = 0
    loop.forEach(([x, z], n) => {
      const [u, w] = loop[(n + 1) % loop.length]
      a2 += x * w - u * z
    })
    const inward = (a2 > 0 ? 1 : -1) * (li ? -1 : 1),
      F = frame(loop, true)
    const band = (o0, h0, o1, h1, c, f) => {
      for (const [i, j, [, , len]] of F.segs) {
        const p = F.at(i, o0 * inward),
          q = F.at(j, o0 * inward),
          r = F.at(j, o1 * inward),
          s = F.at(i, o1 * inward)
        const P = [[p, h0], [q, h0], [r, h1], [s, h1]],
          order = inward > 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]
        for (const n of order) dot(P[n][0][0], P[n][1], P[n][0][1], c, f)
      }
    }
    // Fascia face turned to the room, then its underside, bead and glow line.
    const face = (o, h0, h1, c, f, lamp) => {
      for (const [i, j] of F.segs) {
        const p = F.at(i, o * inward),
          q = F.at(j, o * inward)
        const P = [[p, h0], [q, h0], [q, h1], [p, h1]]
        for (const n of inward > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) dot(P[n][0][0], P[n][1], P[n][0][1], c, f, lamp)
      }
    }
    face(0.16, y - depth, y, L.wall[1], 0.95)
    band(0, y - depth, 0.16, y - depth, L.wall[0], 1)
    face(0.175, y - depth - 0.012, y - depth + 0.035, L.metal[0], 1)
    band(0.1, y - depth - 0.012, 0.175, y - depth - 0.012, L.metal[0], 1)
    face(0.163, y - depth * 0.45, y - depth * 0.45 + 0.025, L.glow, 1, 1)
  })
  B.flush()
  // Whole cells: one InstancedMesh per land and variant, rebuilt as cells are added.
  let S = stores.get(group)
  const instanced = (name, geo, rows, spin) => {
    if (!rows.length) return
    let e = S.get(name)
    if (!e) S.set(name, (e = {rows: [], mesh: null}))
    e.rows.push(...rows)
    if (e.mesh) {
      group.remove(e.mesh)
      e.mesh.dispose()
      gears.delete(e)
    }
    const im = (e.mesh = new T.InstancedMesh(geo, lidMat, e.rows.length))
    im.name = name
    e.rows.forEach((r, n) => im.setMatrixAt(n, cellMatrix(r)))
    if (spin) gears.add(e)
    group.add(im)
  }
  for (const v of [0, 1])
    instanced(
      `lid_${k}${v}`,
      moduleGeo(k, v),
      inst[v].map(([x, z]) => [x, y, z, sy]),
    )
  if (k === 'clock')
    instanced(
      'lid_gear',
      moduleGeo(k, 'gear'),
      inst[0].map(([x, z]) => [x, y, z, sy]),
      true,
    )
}
const O = new T.Object3D()
const cellMatrix = ([x, y, z, sy], turn = 0) => {
  O.position.copy(V(x, y, z))
  O.rotation.set(0, turn, 0)
  O.scale.set(1, sy, 1)
  O.updateMatrix()
  return O.matrix
}

/** Optional: flow the water and turn the clock-land gears. */
export function tick(t) {
  for (const e of gears) {
    e.rows.forEach((r, n) => e.mesh.setMatrixAt(n, cellMatrix(r, t * (n % 2 ? -0.25 : 0.25))))
    e.mesh.instanceMatrix.needsUpdate = true
  }
}
