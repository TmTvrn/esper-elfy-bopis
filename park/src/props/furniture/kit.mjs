// Shared shapes and small parts of the street furniture: thinned builders that keep the set inside its triangle budgets, flat
// outlines, leaves and blooms, and the three waste openings that look the same in every land.
import {define as defineProp, mix, PI, tau, sin, cos} from '../../core/prop-kit.mjs'

// The three waste openings keep one colour and one shape in every land, so nobody has to relearn them.
export const BOTTLE = '#62e2ee',
  PACK = '#ffd65a',
  LEFT = '#a2e26c',
  HOLE = '#0d0816'

// Thin and small things get few sides: it is invisible from a few steps and keeps the set inside its budgets.
function thrifty(b) {
  const {ring, bar, cyl, lathe, ball} = b
  b.ring = (R, r, x, y, z, o = {}) =>
    ring(R, r, x, y, z, {...o, m: Math.min(o.m || 6, r < 0.026 ? 3 : 4), n: Math.max(7, Math.min(o.n || 18, Math.round(5 + R * 28)))})
  b.bar = (pts, r, o = {}) => {
    const R = typeof r === 'number' ? r : r(0),
      n = Math.min(o.n || 6, R < 0.032 ? 3 : R < 0.06 ? 4 : 5),
      seg = o.smooth === false ? o.seg : Math.max(2, Math.ceil((o.seg || (pts.length - 1) * 4) * 0.6))
    return bar(pts, r, {...o, n, seg})
  }
  b.cyl = (r, h, x, y, z, o = {}) =>
    cyl(r, h, x, y, z, {...o, n: r < 0.045 ? Math.min(o.n || 10, 5) : r < 0.1 ? Math.min(o.n || 10, 7) : o.n})
  b.lathe = (p, x, y, z, o = {}) => {
    const R = Math.max(...p.map(q => q[0]))
    return lathe(p, x, y, z, o.arc ? o : {...o, n: Math.min(o.n || 12, R < 0.075 ? 5 : R < 0.15 ? 8 : R < 0.3 ? 10 : R < 0.55 ? 12 : 14)})
  }
  b.ball = (r, x, y, z, o = {}) => ball(r, x, y, z, r < 0.13 && !o.n ? {...o, detail: 0} : o)
  return b
}
export const define = (name, build, opt) => defineProp(name, b => build(thrifty(b)), opt)

/* ---------- shapes ---------- */
const rect = (w, h) => [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]
export const oct = (w, h, k) => {
  const x = w / 2,
    y = h / 2
  return [[-x + k, -y], [x - k, -y], [x, -y + k], [x, y - k], [x - k, y], [-x + k, y], [-x, y - k], [-x, -y + k]]
}
export const poly = (n, rx, ry = rx, from = PI / 2) =>
  Array.from({length: n}, (_, i) => {
    const a = from + (tau * i) / n
    return [cos(a) * rx, sin(a) * ry]
  })
export const star = (n, R, r, from = PI / 2) =>
  Array.from({length: n * 2}, (_, i) => {
    const a = from + (PI * i) / n,
      q = i % 2 ? r : R
    return [cos(a) * q, sin(a) * q]
  })
// Crescent opening to the right. R outer radius, t the thickest part.
export const moon = (R, t, n = 9) => {
  const p = []
  for (let i = 0; i <= n; i++) {
    const a = PI * 0.5 + (PI * i) / n
    p.push([cos(a) * R, sin(a) * R])
  }
  for (let i = n - 1; i > 0; i--) {
    const a = PI * 0.5 + (PI * i) / n
    p.push([cos(a) * (R - t), sin(a) * R * 0.97])
  }
  return p
}
// A valance: flat top, n rounded or pointed tongues below. Origin mid top.
export const valance = (w, h, drop, n, pointed) => {
  const p = [[-w / 2, 0], [-w / 2, -h]],
    s = w / n
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + s * i
    if (pointed) p.push([x + s / 2, -h - drop])
    else p.push([x + s * 0.18, -h - drop * 0.75], [x + s / 2, -h - drop], [x + s * 0.82, -h - drop * 0.75])
    p.push([x + s, -h])
  }
  p.push([w / 2, 0])
  return p
}
// Half disc with scalloped edge, standing on its flat side.
export const fan = (R, n, d = 0.12) => {
  const p = [[R, 0]]
  for (let i = 0; i < n; i++) {
    const a = (PI * (i + 0.5)) / n,
      e = (PI * (i + 1)) / n
    p.push([cos(a) * R * (1 + d), sin(a) * R * (1 + d)], [cos(e) * R, sin(e) * R])
  }
  return p
}
// Chamfered block: 28 triangles.
export const ch = (b, w, h, d, x, y, z, r, o) => b.slab(rect(w - 2 * r, h - 2 * r), d - 2 * r, x, y, z, {...o, bevel: r})
export const disc = (b, r, depth, x, y, z, o, n = 12) => b.slab(poly(n, r), depth, x, y, z, o)

// Two empty display steps at the front of a cart: boards for toys on solid risers, one trim line each.
export function steps(b, riser, board, trim) {
  for (const [h, z] of [[0.42, -0.36], [0.19, -0.6]]) {
    b.box(1.96, h, 0.24, 0, h / 2, z, {c: riser})
    ch(b, 2.06, 0.05, 0.28, 0, h + 0.025, z - 0.005, 0.015, {c: board})
    b.box(1.98, 0.035, 0.02, 0, h - 0.06, z - 0.125, {c: trim})
  }
}
export const band = (b, R, y, c, h = 0.022, n = 12, x = 0, z = 0) =>
  b.lathe([[R - 0.006, -h], [R + 0.016, 0], [R - 0.006, h]], x, y, z, {c, n})

// Closed convex lump from triangles, wound to face away from its middle.
export function hull(b, faces, o) {
  const all = faces.flat(),
    mid = [0, 1, 2].map(k => all.reduce((s, p) => s + p[k], 0) / all.length),
    out = []
  for (let [p, q, r] of faces) {
    const u = q.map((v, i) => v - p[i]),
      w = r.map((v, i) => v - p[i]),
      n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]
    const c = [0, 1, 2].map(k => (p[k] + q[k] + r[k]) / 3 - mid[k])
    if (n[0] * c[0] + n[1] * c[1] + n[2] * c[2] > 0) [q, r] = [r, q]
    out.push(p, q, r)
  }
  b.tri(...out, o)
}

// Faceted leaf from a to tip; lift raises the middle, w is the half width. 8 triangles.
export function leaf(b, a, tip, w, c, lift = 0.08, t = 0.03) {
  const m = a.map((v, i) => v + (tip[i] - v) * 0.5)
  m[1] += lift
  const dx = tip[0] - a[0],
    dz = tip[2] - a[2],
    l = Math.hypot(dx, dz) || 1,
    sx = (-dz / l) * w,
    sz = (dx / l) * w
  const L = [m[0] + sx, m[1], m[2] + sz],
    R = [m[0] - sx, m[1], m[2] - sz],
    U = [m[0], m[1] + t, m[2]],
    D = [m[0], m[1] - t, m[2]]
  hull(b, [[a, L, U], [a, U, R], [L, tip, U], [U, tip, R], [a, D, L], [a, R, D], [L, D, tip], [D, R, tip]], {c})
}
export const sprig = (b, x, y, z, n, len, up, c, w = 0.09, from = 0) => {
  for (let i = 0; i < n; i++) {
    const a = from + (tau * i) / n + (i % 2) * 0.25,
      l = len * (1 - (i % 3) * 0.13)
    leaf(
      b,
      [x, y, z],
      [x + sin(a) * l, y + up * (1 - (i % 2) * 0.35), z + cos(a) * l],
      w,
      i % 2 ? c : mix(c, '#ffffff', 0.12),
      up * 0.45 + 0.04,
    )
  }
}
// Five-petal bloom as a shallow faceted star.
export const bloom = (b, x, y, z, r, c, heart) => {
  const P = star(5, r, r * 0.5, 0).map(([p, q]) => [x + p, y, z + q]),
    T = [x, y + r * 0.45, z],
    B = [x, y - r * 0.3, z]
  hull(
    b,
    P.flatMap((p, i) => {
      const q = P[(i + 1) % 10]
      return [[p, q, T], [p, B, q]]
    }),
    {c},
  )
  b.ball(r * 0.28, x, y + r * 0.4, z, {c: heart, gem: true})
}
// Cable or rope swag between two points.
export const swag = (b, a, z, sag, r, c, n = 8, sides = 4) =>
  b.bar([a, [(a[0] + z[0]) / 2, Math.min(a[1], z[1]) - sag, (a[2] + z[2]) / 2], z], r, {c, seg: n, o: sides, n: sides})

/* The three openings on an upright face at depth z (negative is the front). rim is the metal that frames them. */

export function openings(b, y, z, rim, xs = [-0.48, 0, 0.48]) {
  // bottles: a round port
  disc(b, 0.15, 0.035, xs[0], y, z - 0.012, {c: rim}, 12)
  disc(b, 0.118, 0.012, xs[0], y, z - 0.033, {c: BOTTLE}, 12)
  disc(b, 0.09, 0.012, xs[0], y, z - 0.041, {c: HOLE}, 12)
  // packaging: a wide letter slot
  b.slab(oct(0.41, 0.17, 0.05), 0.035, xs[1], y, z - 0.012, {c: rim})
  b.slab(oct(0.365, 0.128, 0.035), 0.012, xs[1], y, z - 0.033, {c: PACK})
  b.box(0.31, 0.064, 0.012, xs[1], y, z - 0.041, {c: HOLE})
  // leftovers: a square mouth with its flap hung from the top and standing ajar
  b.box(0.29, 0.29, 0.035, xs[2], y, z - 0.012, {c: rim})
  b.box(0.242, 0.242, 0.012, xs[2], y, z - 0.033, {c: LEFT})
  b.box(0.196, 0.196, 0.012, xs[2], y, z - 0.041, {c: HOLE})
  b.box(0.19, 0.15, 0.016, xs[2], y + 0.015, z - 0.072, {c: LEFT, rx: 0.34})
  b.box(0.08, 0.022, 0.025, xs[2], y - 0.045, z - 0.101, {c: rim, rx: 0.34})
}
export const rail2 = (b, y, c, r = 0.035, z = 0) => b.cyl(r, 2, 0, y, z, {c, rz: PI / 2, n: 6})
