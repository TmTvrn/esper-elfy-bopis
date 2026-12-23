// Drawing helpers of the shift-change scene at the Spine Street junction: vertex-coloured faces in frames on the crew level,
// merged at the end into one opaque mesh per deck group and one glass mesh each for shellB and lidB.
import {mix, PI, Y0, COOL} from '../sectors-and-lanes.mjs'
import {grp} from '../street-kit.mjs'
import {cos, sin, ctx} from '../../../core/scene-context.mjs'
import * as T from 'three'
import {aroundCircle} from '../../../core/lists.mjs'

export function createJunctionKit() {
  const buckets = new Map(),
    glassBuckets = new Map(),
    colors = new Map()
  const dark = '#18162c',
    iron = '#353552',
    blue = '#2450bd',
    cobalt = '#356df2',
    gold = '#ffc236',
    brass = '#f0a82e',
    hot = '#ff681f',
    red = '#eb3340',
    aqua = '#32fff4',
    milk = '#fffad5'
  const shade = (c, t) => mix(c, '#161331', t),
    light = (c, t) => mix(c, '#fff6de', t)
  const tau = 2 * PI
  function local(x, z, a = 0, group = 'shellB', base = 0) {
    grp(group)
    if (!buckets.has(group)) buckets.set(group, {p: [], c: []})
    const co = cos(a),
      si = sin(a)
    function pushTo(map, g, [u, h, v], color) {
      if (!map.has(g)) map.set(g, {p: [], c: []})
      const {p, c} = map.get(g)
      p.push(x + co * u + si * v, Y0 + h + base, -z - si * u + co * v)
      if (!colors.has(color)) colors.set(color, new T.Color(color))
      const rgb = colors.get(color)
      c.push(rgb.r, rgb.g, rgb.b)
    }
    function faceTo(map, q, col) {
      const add = i => pushTo(map, group, q[i], Array.isArray(col) ? col[i] : col)
      for (let i = 1; i < q.length - 1; i++) {
        add(0)
        add(i)
        add(i + 1)
      }
    }
    const face = (q, col) => faceTo(buckets, q, col)
    const gFace = (q, col) => faceTo(glassBuckets, q, col)
    const front = (pts, v, col) =>
      face(
        pts.map(([u, h]) => [u, h, v]),
        col,
      )
    const gFront = (pts, v, col) =>
      gFace(
        pts.map(([u, h]) => [u, h, v]),
        col,
      )
    const floor = (pts, h, col) =>
      face(
        pts.map(([u, v]) => [u, h, v]),
        col,
      )
    const join = (A, B, col, isGlass = false) => {
      const fn = isGlass ? gFace : face
      for (let i = 0; i < A.length; i++) {
        const j = (i + 1) % A.length
        fn([A[i], A[j], B[j], B[i]], typeof col === 'function' ? col(i) : col)
      }
    }
    // Loft convex panels with a dark return and a bevel tapering to the front.
    function panel(q, v, d, col, b = 0) {
      const mid = k => q.reduce((t, r) => t + r[k], 0) / q.length
      const u = mid(0),
        h = mid(1),
        back = q.map(([px, py]) => [px, py, v - d]),
        rim = q.map(([px, py]) => [px, py, v - b * 0.25])
      face(back, shade(col, 0.38))
      join(back, rim, i => shade(col, 0.28 + 0.15 * sin(i * 2)))
      const edge = q.map(([px, py]) => [px + (u - px) * b, py + (h - py) * b, v])
      if (b) join(rim, edge, i => (q[i][1] > h ? light(col, 0.36) : shade(col, 0.18)))
      face(
        edge,
        edge.map(t => (t[1] > h ? col : shade(col, 0.23))),
      )
    }
    const oct = (u, h, w, H, r) => [
      [u - w / 2 + r, h - H / 2],
      [u + w / 2 - r, h - H / 2],
      [u + w / 2, h - H / 2 + r],
      [u + w / 2, h + H / 2 - r],
      [u + w / 2 - r, h + H / 2],
      [u - w / 2 + r, h + H / 2],
      [u - w / 2, h + H / 2 - r],
      [u - w / 2, h - H / 2 + r],
    ]
    function box(u, h, v, w, H, d, col) {
      ctx.put('box', x + co * u + si * v, Y0 + h + base, z + si * u - co * v, w, H, d, col, 0, a)
    }
    function rect(u, h, v, w, H, col) {
      front([[u - w / 2, h - H / 2], [u + w / 2, h - H / 2], [u + w / 2, h + H / 2], [u - w / 2, h + H / 2]], v, col)
    }
    const disc = (u, h, v, r, col, n = 12, ry = r) =>
      front(
        aroundCircle(n, t => [u + cos(t) * r, h + sin(t) * ry]),
        v,
        col,
      )
    function frameAxes(A, B) {
      const axis = new T.Vector3(...B).sub(new T.Vector3(...A)).normalize()
      const U = new T.Vector3(0, Math.abs(axis.y) > 0.95 ? 0 : 1, Math.abs(axis.y) > 0.95 ? 1 : 0).cross(axis).normalize()
      const W = axis.clone().cross(U)
      return {axis, U, W}
    }
    function rod(A, B, r, col, n = 6, R = r, cap = true) {
      const {U, W} = frameAxes(A, B)
      const loop = (O, l) => aroundCircle(n, t => O.map((s, i) => s + l * (U.getComponent(i) * sin(t) + W.getComponent(i) * cos(t))))
      const P = loop(A, r),
        Q = loop(B, R)
      join(P, Q, i => {
        const k = cos((tau * (i + 0.5)) / n - 0.55),
          br = k > 0.72 ? light(col, 0.34) : shade(col, 0.19 - 0.18 * k)
        return [shade(br, 0.15), shade(br, 0.15), br, br]
      })
      if (cap) {
        face(P, shade(col, 0.2))
        face(Q, light(col, 0.12))
      }
    }
    function gRod(A, B, r, col = aqua, n = 10, R = r) {
      const {U, W} = frameAxes(A, B)
      const loop = (O, l) => aroundCircle(n, t => O.map((s, i) => s + l * (U.getComponent(i) * sin(t) + W.getComponent(i) * cos(t))))
      const P = loop(A, r),
        Q = loop(B, R)
      join(
        P,
        Q,
        i => {
          const k = cos((tau * (i + 0.5)) / n - 0.45)
          const hi = k > 0.74 ? '#ecffff' : k > 0.25 ? light(col, 0.32) : shade(col, 0.18)
          return [hi, hi, light(hi, 0.16), light(hi, 0.16)]
        },
        true,
      )
    }
    // Bolted iron + brass pipe flange collar with 8 sculpted hex bolt heads.
    function flange(O, dir, r, bolts = 8) {
      const d = new T.Vector3(...dir).normalize()
      const P = t => [O[0] + d.x * t, O[1] + d.y * t, O[2] + d.z * t]
      rod(P(-0.085), P(0.085), r * 1.2, iron, 10)
      rod(P(-0.046), P(0.046), r * 1.27, brass, 10)
      const U = new T.Vector3(0, Math.abs(d.y) > 0.95 ? 0 : 1, Math.abs(d.y) > 0.95 ? 1 : 0).cross(d).normalize()
      const W = d.clone().cross(U)
      for (let i = 0; i < bolts; i++) {
        const t = (tau * i) / bolts,
          bx0 = O[0] + r * 1.12 * (U.x * sin(t) + W.x * cos(t)),
          by0 = O[1] + r * 1.12 * (U.y * sin(t) + W.y * cos(t)),
          bz0 = O[2] + r * 1.12 * (U.z * sin(t) + W.z * cos(t))
        rod(
          [bx0 - d.x * 0.102, by0 - d.y * 0.102, bz0 - d.z * 0.102],
          [bx0 + d.x * 0.102, by0 + d.y * 0.102, bz0 + d.z * 0.102],
          r * 0.105,
          gold,
          6,
        )
      }
    }
    // Faceted 3D octahedron gem (bubbles, rivets, glowing fruit buds).
    function gem(u, h, v, r, col, sy = 1) {
      const top = [u, h + r * sy, v],
        bot = [u, h - r * sy, v]
      const eq = [[u + r, h, v], [u, h, v + r], [u - r, h, v], [u, h, v - r]]
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4
        face([top, eq[i], eq[j]], [light(col, 0.48), col, light(col, 0.2)])
        face([bot, eq[j], eq[i]], [shade(col, 0.32), col, shade(col, 0.18)])
      }
    }
    // Sculpted 3D V-folded low-poly alien leaf blade with luminous tip.
    function leaf(A, M, B, w, c0, c1, c2) {
      const ax = new T.Vector3(B[0] - A[0], B[1] - A[1], B[2] - A[2]).normalize()
      const s = new T.Vector3(0, 1, 0).cross(ax)
      if (s.lengthSq() < 0.01) s.set(1, 0, 0)
      s.normalize().multiplyScalar(w)
      const L = [M[0] - s.x, M[1] - s.y - 0.04, M[2] - s.z],
        R = [M[0] + s.x, M[1] + s.y - 0.04, M[2] + s.z]
      const mid = [M[0], M[1] + 0.055, M[2]]
      face([A, L, mid], [c0, shade(c1, 0.16), light(c1, 0.18)])
      face([A, mid, R], [c0, light(c1, 0.22), c1])
      face([L, B, mid], [shade(c1, 0.12), c2, light(c1, 0.2)])
      face([mid, B, R], [light(c1, 0.24), light(c2, 0.16), c1])
    }
    const tube = (pts, r, col, n = 6) => {
      for (let i = 1; i < pts.length; i++) rod(pts[i - 1], pts[i], r, col, n)
    }
    const cyl = (u, h, v, r, H, col, n = 8, R = r) => rod([u, h - H / 2, v], [u, h + H / 2, v], r, col, n, R)
    function oval(u, h, v, w, H, d, col, n = 7) {
      const row = (y, s) => aroundCircle(n, t => [u + w * cos(t) * s, h + H * y, v + d * sin(t) * s])
      const a = row(-0.51, 0.78),
        b = row(0.27, 1),
        e = row(0.81, 0.61)
      join(a, b, () => [shade(col, 0.52), shade(col, 0.52), shade(col, 0.12), col])
      join(b, e, () => [shade(col, 0.14), col, light(col, 0.36), light(col, 0.22)])
      for (let i = 0; i < n; i++) {
        face([a[i], a[(i + 1) % n], [u, h - H, v]], shade(col, 0.52))
        face([e[i], e[(i + 1) % n], [u, h + H, v]], light(col, 0.34))
      }
    }
    function pool(u, h, v, w, d, col, edge, n = 12) {
      const q = aroundCircle(n, t => [u + w * cos(t), h, v + d * sin(t)])
      for (let i = 0; i < n; i++) face([[u, h, v], q[i], q[(i + 1) % n]], [col, edge, edge])
    }
    return {face, gFace, front, gFront, floor, join, panel, oct, box, rect, disc, rod, gRod, flange, gem, leaf, tube, cyl, oval, pool}
  }

  // 3) EXPRESSIVE SCULPTED ALIEN HEAD HELPER (lavender driver, mint tech, apricot dispatcher)
  function head(f, x, h, v, r, c, dir, kind) {
    const {oval, disc, rod, front} = f
    oval(x, h, v, r, r * 0.86, r * 0.9, c, 10)
    const tipCol = kind === 1 ? '#ff4f73' : kind === 2 ? hot : '#f28eff'
    for (let i = 0; i < (kind === 2 ? 5 : 3); i++) {
      const ang = 0.02 + i * (kind === 2 ? 0.34 : 0.42),
        dx = dir * r * cos(ang),
        dy = r * sin(ang)
      const A = [x - dx * 0.46, h + dy * 0.54, v],
        B = [x - 1.52 * dx, h + dy * 1.36, v],
        C = [x - 2.08 * dx, h + dy * 1.64 - 0.06, v]
      rod(A, B, r * 0.35, c, 6, r * 0.24)
      rod(B, C, r * 0.24, tipCol, 6, 0.012)
    }
    // Glossy dark oval eyes with twin crisp catchlights
    for (const s of [-1, 1]) {
      const u = x + r * (s * 0.39 + dir * 0.23),
        d = v + r * (s === dir ? 0.74 : 0.9)
      oval(u, h + 0.025, d, 0.225 * r, 0.33 * r, 0.108 * r, dark, 7)
      disc(u - 0.014, h + 0.045, d + 0.106 * r, 0.072 * r, COOL, 6)
      disc(u + 0.018, h - 0.015, d + 0.106 * r, 0.036 * r, '#9cf8ff', 5)
    }
    // Cheerful friendly smile
    const mu = x + dir * r * 0.16,
      mv = v + r * 0.88
    front(
      [[mu - r * 0.22, h - r * 0.26], [mu + r * 0.22, h - r * 0.26], [mu + r * 0.12, h - r * 0.38], [mu - r * 0.12, h - r * 0.38]],
      mv,
      kind === 0 ? '#6e286b' : '#422040',
    )
    front(
      [[mu - r * 0.16, h - r * 0.27], [mu + r * 0.16, h - r * 0.27], [mu + r * 0.1, h - r * 0.31], [mu - r * 0.1, h - r * 0.31]],
      mv + 0.006,
      milk,
    )
    // Driver headset with glowing gold earcup and curved boom mic
    if (kind === 0) {
      rod([x - dir * r * 0.82, h - 0.02, v + 0.08], [x - dir * r * 0.82, h + 0.52 * r, v], 0.028, iron, 5)
      disc(x - dir * r * 0.84, h - 0.02, v + 0.14, 0.096, iron, 10)
      disc(x - dir * r * 0.84, h - 0.02, v + 0.152, 0.062, gold, 8)
      rod([x - dir * r * 0.84, h - 0.02, v + 0.155], [x + dir * r * 0.05, h - 0.16, v + 0.28], 0.016, dark, 5)
      disc(x + dir * r * 0.06, h - 0.16, v + 0.285, 0.028, gold, 6)
    }
  }
  // 6) TRANSFER WALL, FRIENDLY MURAL EMBLEM & WARMED CREW LOUNGE DOORWAY BACKDROP
  function emblem(f, u, h, v, r) {
    const {disc, front, rod} = f
    disc(u, h, v, r, milk, 16)
    disc(u, h, v + 0.006, r * 0.81, dark, 16)
    for (const s of [-1, 1]) {
      disc(u + s * r * 0.3, h + r * 0.24, v + 0.012, 0.13 * r, milk, 8, 0.195 * r)
      disc(u + s * r * 0.3, h + r * 0.23, v + 0.016, 0.06 * r, dark, 6, 0.12 * r)
    }
    front(
      [[u - 0.52 * r, h], [u + 0.52 * r, h], [u + 0.34 * r, h - 0.41 * r], [u, h - 0.5 * r], [u - 0.34 * r, h - 0.41 * r]],
      v + 0.018,
      milk,
    )
    // 10 crisp gear teeth + 5 bright golden sunburst spark rays above the mascot
    for (let i = 0; i < 10; i++) {
      const t = (i * tau) / 10,
        p = (a, s) => [u + r * s * cos(a), h + r * s * sin(a)]
      front([p(t, 0.94), p(t + 0.26, 0.94), p(t + 0.26, 1.14), p(t, 1.14)], v, milk)
    }
    for (let i = 0; i < 5; i++) {
      const a = 0.55 + i * 0.5
      rod(
        [u + r * 1.26 * cos(a), h + r * 1.26 * sin(a), v + 0.01],
        [u + r * 1.52 * cos(a), h + r * 1.52 * sin(a), v + 0.01],
        r * 0.045,
        gold,
        4,
      )
    }
    // Luminous layered turquoise wave curl beneath the gear mascot
    front(
      [
        [u - 1.56 * r, h - 0.98 * r],
        [u - 0.62 * r, h - 0.84 * r],
        [u + 0.56 * r, h - 1.12 * r],
        [u + 1.26 * r, h - 0.82 * r],
        [u + 0.52 * r, h - 1.42 * r],
      ],
      v + 0.027,
      ['#c2ffff', aqua, '#49c4ff', aqua, '#2c86db'],
    )
  }
  function flush() {
    // Flush merged vertex-color meshes: 1 opaque per group (shellB, lidB, peopleB) + 1 translucent glass each for shellB & lidB
    const material = new T.MeshBasicMaterial({vertexColors: true, side: T.DoubleSide})
    for (const [group, {p, c}] of buckets) {
      if (ctx.P.streets && group === 'shellB')
        for (let i = p.length - 9; i >= 0; i -= 9) {
          // nothing taller than a kerb across Spine Street at the lifts
          const x = (p[i] + p[i + 3] + p[i + 6]) / 3,
            lo = Math.min(p[i + 1], p[i + 4], p[i + 7]) - Y0,
            hi = Math.max(p[i + 1], p[i + 4], p[i + 7]) - Y0,
            z0 = -Math.max(p[i + 2], p[i + 5], p[i + 8]),
            z1 = -Math.min(p[i + 2], p[i + 5], p[i + 8])
          if (x > -48.4 && x < -38.6 && z0 > 38.95 && z1 < 40.15 && hi > 0.25 && lo < 2.5) {
            p.splice(i, 9)
            c.splice(i, 9)
          }
        }
      const geometry = new T.BufferGeometry()
      geometry.setAttribute('position', new T.Float32BufferAttribute(p, 3))
      geometry.setAttribute('color', new T.Float32BufferAttribute(c, 3))
      const mesh = new T.Mesh(geometry, material)
      mesh.name = 'Spine Street · shift change'
      grp(group).add(mesh)
    }
    const glassMat = new T.MeshBasicMaterial({vertexColors: true, transparent: true, opacity: 0.36, depthWrite: false, side: T.DoubleSide})
    for (const [group, {p, c}] of glassBuckets) {
      const geometry = new T.BufferGeometry()
      geometry.setAttribute('position', new T.Float32BufferAttribute(p, 3))
      geometry.setAttribute('color', new T.Float32BufferAttribute(c, 3))
      const mesh = new T.Mesh(geometry, glassMat)
      mesh.name = 'Spine Street · glass'
      grp(group).add(mesh)
    }
    grp('shellB')
  }
  return {buckets, glassBuckets, dark, iron, blue, cobalt, gold, brass, hot, red, aqua, milk, shade, light, tau, local, head, emblem, flush}
}
