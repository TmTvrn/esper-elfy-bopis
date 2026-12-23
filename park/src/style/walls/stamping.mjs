// Builds a wall part once and copies it into one mesh for each land, level and material.
import {builder, cos, sin, solid, lit, glass, mix} from '../../core/prop-kit.mjs'
import * as T from 'three'
import {V, ctx} from '../../core/scene-context.mjs'
import {LANDS} from '../../core/lands.mjs'

// ------------------------------------------------------------------ stamping
const cache = new Map(),
  piles = new Map()

// The kit builder with cheaper primitives: slabs without their hidden back cap, fewer sides on small round things.
function lean() {
  const b = builder(),
    {tri, cyl, lathe, ball, ring, bar, box} = b
  const q = new T.Quaternion(),
    v = new T.Vector3()
  // send points given about (x,y,z) through the same turn the builder would apply
  const send = (list, x, y, z, o) => {
    q.setFromEuler(new T.Euler(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ'))
    const out = list.map(p => {
      v.set(p[0], p[1], p[2]).applyQuaternion(q)
      return [x + v.x, y + v.y, z - v.z]
    })
    tri(...out, {c: o.c, glow: o.glow, glass: o.glass})
    return b
  }
  // prism from a front outline; coordinates here face the viewer at +z
  const prism = (pts, depth, ch, x, y, z, o) => {
    let P = pts.map(([a, c]) => new T.Vector2(a, c))
    if (T.ShapeUtils.area(P) < 0) P.reverse()
    const h = depth / 2,
      out = [],
      n = P.length,
      F = ch
        ? P.map((p, i) => {
            const a = P[(i + n - 1) % n],
              c = P[(i + 1) % n],
              e = p.clone().sub(a).normalize(),
              f = c.clone().sub(p).normalize()
            const m = new T.Vector2(-e.y - f.y, e.x + f.x).normalize(),
              k = Math.min(ch / Math.max(0.5, m.dot(new T.Vector2(-f.y, f.x))), ch * 1.6)
            return p.clone().addScaledVector(m, k)
          })
        : P
    for (const t of T.ShapeUtils.triangulateShape(F, [])) for (const i of t) out.push([F[i].x, F[i].y, h])
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n,
        A = P[i],
        B = P[j],
        za = h - ch
      if (ch) out.push([F[i].x, F[i].y, h], [A.x, A.y, za], [B.x, B.y, za], [F[i].x, F[i].y, h], [B.x, B.y, za], [F[j].x, F[j].y, h])
      out.push([A.x, A.y, za], [A.x, A.y, -h], [B.x, B.y, -h], [A.x, A.y, za], [B.x, B.y, -h], [B.x, B.y, za])
    }
    return send(out, x, y, z, o)
  }
  b.slab = (pts, depth, x, y, z, o = {}) => prism(pts, depth, 0, x, y, z, o)
  // chamfers only where the box is big enough for one to show
  b.box = (w, h, d, x, y, z, o = {}) => {
    const r = o.bevel && Math.min(w, h) > 0.12 && o.bevel >= 0.02 ? o.bevel : 0
    if (!r) return box(w, h, d, x, y, z, {...o, bevel: 0})
    return prism([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], d, Math.min(r, d / 2), x, y, z, o)
  }
  b.cyl = (r, hh, x, y, z, o = {}) => cyl(r, hh, x, y, z, {...o, n: r < 0.045 ? 3 : r < 0.08 ? 5 : r < 0.2 ? 6 : Math.min(o.n || 8, 10)})
  b.lathe = (prof, x, y, z, o = {}) => lathe(prof, x, y, z, {...o, n: Math.min(o.n || 6, 8)})
  b.ball = (r, x, y, z, o = {}) =>
    r < 0.05 && !o.gem ? ball(r, x, y, z, {...o, gem: true}) : ball(r, x, y, z, {...o, detail: r > 0.45 ? (o.detail ?? 0) : 0})
  b.ring = (R, r, x, y, z, o = {}) => ring(R, r, x, y, z, {...o, m: 3, n: Math.max(8, Math.min(o.n || 12, Math.round(8 + R * 9)))})
  b.bar = (pts, r, o = {}) =>
    bar(pts, r, {
      ...o,
      n: o.sides || 3,
      seg: o.seg ? Math.ceil(o.seg * (o.smooth === false ? 1 : 0.55)) : o.smooth === false ? pts.length - 1 : (pts.length - 1) * 2,
    })
  return b
}

// Nobody can see the side of a wall part that faces into the wall, or the underside of what sits on the floor.
export function trimHidden(g) {
  for (const k of ['solid', 'glow'])
    if (g[k]) {
      const P = g[k].attributes.position.array,
        C = g[k].attributes.color.array,
        N = g[k].attributes.normal.array,
        p = [],
        c = [],
        n = []
      for (let i = 0; i < P.length; i += 9) {
        if (N[i + 2] < -0.75 || (N[i + 1] < -0.9 && P[i + 1] < 0.02)) continue
        for (let j = 0; j < 9; j++) {
          p.push(P[i + j])
          c.push(C[i + j])
          n.push(N[i + j])
        }
      }
      const q = new T.BufferGeometry()
      q.setAttribute('position', new T.Float32BufferAttribute(p, 3))
      q.setAttribute('color', new T.Float32BufferAttribute(c, 3))
      q.setAttribute('normal', new T.Float32BufferAttribute(n, 3))
      g[k] = q
    }
  g.tris = ['solid', 'glow', 'glass'].reduce((s, k) => s + (g[k] ? g[k].attributes.position.count / 3 : 0), 0)
  return g
}

export function part(key, build, ground = true, hide = true) {
  let g = cache.get(key)
  if (!g) {
    const b = lean(),
      paint = build(b)
    g = b.done(ground)
    if (hide) trimHidden(g)
    if (typeof paint === 'function') paint(g)
    cache.set(key, g)
  }
  return g
}
// Piles are typed arrays that double when full, so nothing is collected as a list of numbers first.
const heap = () => ({P: new Float32Array(3072), C: new Float32Array(3072), n: 0})
const room = (a, n) => {
  if (n <= a.P.length) return
  const len = Math.max(n, 2 * a.P.length)
  for (const k of ['P', 'C']) {
    const x = new Float32Array(len)
    x.set(a[k])
    a[k] = x
  }
}

// Copy a built part into the pile for land+level: turned by ang, stretched by sx/sy, origin at park (x,y,z).
export function stamp(g, pile, x, y, z, ang = 0, sx = 1, sy = 1) {
  let p = piles.get(pile)
  if (!p) {
    p = {solid: heap(), glow: heap(), glass: heap()}
    piles.set(pile, p)
  }
  const c = cos(ang),
    s = sin(ang),
    o = V(x, y, z)
  for (const k of ['solid', 'glow', 'glass'])
    if (g[k]) {
      const P = g[k].attributes.position.array,
        C = g[k].attributes.color.array,
        a = p[k]
      room(a, a.n + P.length)
      const op = a.P,
        oc = a.C
      for (let i = 0, n = a.n; i < P.length; i += 3, n += 3) {
        const X = P[i] * sx,
          Z = P[i + 2]
        op[n] = o.x + X * c + Z * s
        op[n + 1] = o.y + P[i + 1] * sy
        op[n + 2] = o.z - X * s + Z * c
        oc[n] = C[i]
        oc[n + 1] = C[i + 1]
        oc[n + 2] = C[i + 2]
      }
      a.n += P.length
    }
  return g.tris
}

export function finishWalls() {
  const mats = {solid, glow: lit, glass}
  let tris = 0,
    draws = 0
  for (const [key, p] of piles) {
    const [land, level] = key.split('|'),
      group = ctx.group((level.startsWith('doors') ? '' : 'walls') + level)
    for (const k of ['solid', 'glow', 'glass']) {
      const {n} = p[k]
      if (!n) continue
      const P = p[k].P.slice(0, n),
        C = p[k].C.slice(0, n)
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.BufferAttribute(P, 3))
      g.setAttribute('color', new T.BufferAttribute(C, 3))
      g.computeVertexNormals()
      g.computeBoundingSphere()
      const m = new T.Mesh(g, mats[k])
      m.name = 'walls_' + land + '_' + k
      group.add(m)
      tris += P.length / 9
      draws++
    }
  }
  piles.clear()
  return {tris, draws}
}

// Plan point from a line: u metres along a->b, f metres out from it (to the right).
export function frame(a, b) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    L = Math.hypot(dx, dz) || 1,
    ux = dx / L,
    uz = dz / L,
    nx = uz,
    nz = -ux
  return {L, ang: Math.atan2(dz, dx), at: (u, f = 0) => [a[0] + ux * u + nx * f, a[1] + uz * u + nz * f]}
}
export const rng = seed => {
  let s = seed * 9301 + 49297
  return () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }
}

// ------------------------------------------------------------------ land palette
// Values are spread on purpose: back (dark), body (mid), frame (light), line (metal) so it reads in grey.
export function pal(k) {
  const L = LANDS[k] || LANDS.tide
  return {
    k: LANDS[k] ? k : 'tide',
    dark: L.wall[0],
    mid: L.wall[1],
    light: L.wall[2],
    deep: mix(L.wall[0], '#08040f', 0.45),
    body: mix(L.wall[0], L.wall[1], 0.6),
    frame: mix(L.wall[1], L.wall[2], 0.45),
    metal: L.metal[0],
    bronze: L.metal[1],
    seat: L.seat[0],
    seatd: L.seat[1],
    glow: L.glow,
    pop: L.pop,
    leaf: L.leaf[0],
    leaf2: L.leaf[1],
    bloom: L.leaf[2],
    floor: L.floor[1],
  }
}
