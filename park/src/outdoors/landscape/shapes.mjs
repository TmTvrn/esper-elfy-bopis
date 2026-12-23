// Small shapes the outdoor pieces share: seeded random numbers, discs, rods, gems, stars and leaves.
import {mix, PI, sin, cos} from '../../core/prop-kit.mjs'

export const rng = seed => {
  let a = [...seed].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 2654435761) >>> 0, 2166136261)
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
export const disc = (b, r, d, x, y, z, o = {}) => b.cyl(r, d, x, y, z, {n: 8, ...o, rx: PI / 2})
export const hring = (b, R, r, x, y, z, o = {}) => b.ring(R, r, x, y, z, {n: 10, m: 3, ...o, rx: PI / 2})
export const rod = (b, p, q, r, c, n = 5, o = {}) => b.bar([p, q], r, {c, n, smooth: false, seg: 1, ...o})
export const curl = (b, pts, r, c, seg, n = 5) => b.bar(pts, r, {c, n, seg})
export const gem = (b, r, h, x, y, z, o = {}) => b.ball(r, x, y, z, {...o, gem: true, s: [1, h / r, 1]})
export const crystal = (b, x, y, z, r, h, c, o = {}) =>
  b.lathe([[0, 0], [r, h * 0.18], [r * 0.8, h * 0.72], [0, h]], x, y, z, {n: 5, c,...o})
export const star = (b, x, y, z, R, d, c, o = {}) =>
  b.slab(
    Array.from({length: 16}, (_, i) => {
      const a = PI / 2 + (i * PI) / 8,
        r = i % 2 ? R * 0.24 : i % 4 ? R * 0.55 : R
      return [cos(a) * r, sin(a) * r]
    }),
    d,
    x,
    y,
    z,
    {c, ...o},
  )
export const two = (b, p, q, r, o) => {
  b.tri(p, q, r, o)
  b.tri(r, q, p, o)
}
// Canopy cloth: the top takes c, the underside a pale lining.
export const cloth = (b, p, q, r, c) => {
  b.tri(p, q, r, {c})
  b.tri(r, q, p, {c: mix(c, '#fff4dc', 0.62), glow: false})
}

export function leaf(b, p, q, w, c, lift = 0.06, o = {}) {
  const dx = q[0] - p[0],
    dz = q[2] - p[2],
    l = Math.hypot(dx, dz),
    sx = l > 0.01 ? (-dz / l) * w : w,
    sz = l > 0.01 ? (dx / l) * w : 0
  const m = [p[0] + dx * 0.45, p[1] + (q[1] - p[1]) * 0.45 + lift, p[2] + dz * 0.45],
    L = [m[0] + sx, m[1], m[2] + sz],
    R = [m[0] - sx, m[1], m[2] - sz]
  two(b, p, L, q, {c, ...o})
  two(b, p, q, R, {c, ...o})
}
