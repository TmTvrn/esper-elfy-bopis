// Parts the station-level street furniture shares: flat shapes, plants, number pips, the three sorting openings (round, slot,
// flap, the same in every land) and the vendor cart chassis.
import {PI, sin, cos} from '../../core/prop-kit.mjs'

export const HOLE = '#140e1e',
  MARK = ['#39d8e6', '#ffd24a', '#8fdc4c']

export const disc = (b, r, d, x, y, z, o = {}) => b.cyl(r, d, x, y, z, {n: 8, ...o, rx: PI / 2})
export const flat = (b, R, r, x, y, z, o = {}) => b.ring(R, r, x, y, z, {n: 10, m: 3, ...o, rx: PI / 2}) // ring lying level
export const rod = (b, p, q, r, c, n = 5) => b.bar([p, q], r, {c, n, smooth: false, seg: 1})
export const curl = (b, pts, r, c, seg, n = 5) => b.bar(pts, r, {c, n, seg})
export const gem = (b, r, h, x, y, z, o = {}) => b.ball(r, x, y, z, {...o, gem: true, s: [1, h / r, 1]})
export const crystal = (b, x, y, z, r, h, c, o = {}) =>
  b.lathe([[0, 0], [r, h * 0.18], [r * 0.82, h * 0.72], [0, h]], x, y, z, {n: 5, c,...o})
// Eight-point star, long points on the axes.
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

// Folded diamond leaf from base p to tip q, seen from both sides.
export function leaf(b, p, q, w, c, lift = 0.06) {
  const dx = q[0] - p[0],
    dz = q[2] - p[2],
    l = Math.hypot(dx, dz),
    sx = l > 0.01 ? (-dz / l) * w : w,
    sz = l > 0.01 ? (dx / l) * w : 0
  const m = [p[0] + dx * 0.45, p[1] + (q[1] - p[1]) * 0.45 + lift, p[2] + dz * 0.45],
    L = [m[0] + sx, m[1], m[2] + sz],
    R = [m[0] - sx, m[1], m[2] - sz]
  b.tri(p, L, q, {c})
  b.tri(p, q, R, {c})
  b.tri(p, q, L, {c})
  b.tri(p, R, q, {c})
}

// Arched shell running east-west: width w, depth d, springing at y, rising `rise`, thickness t.
export function vault(b, w, d, x, y, z, rise, t, c, n = 8) {
  const pt = (r, i) => [cos((PI * i) / n) * r, sin((PI * i) / n) * (rise - (r < d / 2 ? t : 0))]
  const pts = [...Array.from({length: n + 1}, (_, i) => pt(d / 2, i)), ...Array.from({length: n + 1}, (_, i) => pt(d / 2 - t, n - i))]
  b.slab(pts, w, x, y, z, {c, ry: PI / 2})
}
export const arch = (w, h, n = 6) => [
  [-w / 2, 0],
  [w / 2, 0],
  ...Array.from({length: n + 1}, (_, i) => [(w / 2) * cos((PI * i) / n), h - w / 2 + (w / 2) * sin((PI * i) / n)]),
]
// Number pips: how crew and service things are told apart without lettering.
export const pips = (b, n, x, y, z, c, r = 0.022) => {
  for (let i = 0; i < n; i++) disc(b, r, 0.015, x + (i - (n - 1) / 2) * r * 2.8, y, z, {c, n: 5})
}

// The three openings, centred on a front face at depth z. rim is the land's metal.
export function openRound(b, x, y, z, rim, r = 0.11) {
  disc(b, r - 0.005, 0.03, x, y, z - 0.012, {c: HOLE, n: 10})
  b.ring(r + 0.008, 0.026, x, y, z - 0.024, {c: rim, n: 10, m: 3})
}

export function openSlot(b, x, y, z, rim, w = 0.36) {
  b.box(w, 0.15, 0.04, x, y, z - 0.005, {c: rim})
  b.box(w - 0.07, 0.065, 0.02, x, y, z - 0.025, {c: HOLE})
  b.box(w - 0.05, 0.02, 0.05, x, y + 0.052, z - 0.035, {c: rim})
}

export function openFlap(b, x, y, z, rim, face, s = 0.27) {
  b.box(s, s, 0.04, x, y, z - 0.005, {c: rim})
  b.box(s - 0.07, s - 0.07, 0.02, x, y, z - 0.022, {c: HOLE})
  b.box(s - 0.085, s * 0.5, 0.018, x, y + 0.005, z - 0.055, {c: face, rx: -0.3})
  rod(b, [x - s * 0.36, y + s * 0.31, z - 0.035], [x + s * 0.36, y + s * 0.31, z - 0.035], 0.014, rim)
}

export function sorting(b, xs, y, z, rim, face) {
  openRound(b, xs[0], y, z, rim)
  openSlot(b, xs[1], y, z, rim)
  openFlap(b, xs[2], y, z, rim, face)
  xs.forEach((x, i) => b.box(0.24, 0.05, 0.025, x, y - 0.23, z - 0.008, {c: MARK[i]}))
}

// The vendor cart shared chassis: counter at 0.9, two empty display steps behind it. Everything above is per land.
export function cartBase(b, body, trim, top, dark, wheel) {
  b.box(2.3, 0.52, 1.15, 0, 0.56, 0, {c: body, bevel: 0.05})
  b.box(2.42, 0.07, 1.28, 0, 0.32, 0, {c: trim, bevel: 0.02})
  b.box(2.6, 0.08, 0.62, 0, 0.86, -0.4, {c: trim, bevel: 0.025})
  b.box(2.45, 0.015, 0.48, 0, 0.905, -0.42, {c: top})
  b.box(2.2, 0.22, 0.4, 0, 0.97, 0.1, {c: body})
  b.box(2.24, 0.035, 0.44, 0, 1.095, 0.1, {c: trim})
  b.box(2.2, 0.44, 0.32, 0, 1.04, 0.45, {c: body})
  b.box(2.24, 0.035, 0.36, 0, 1.277, 0.45, {c: trim})
  for (const x of [-0.88, 0.88])
    for (const z of [-0.66, 0.66]) {
      if (wheel === 'block') {
        b.box(0.22, 0.3, 0.14, x, 0.15, z * 0.86, {c: dark, bevel: 0.04})
        continue
      }
      disc(b, 0.23, 0.1, x, 0.23, z, {c: dark, n: 10})
      disc(b, 0.08, 0.13, x, 0.23, z, {c: trim, n: 6})
      if (wheel === 'petal') b.ring(0.17, 0.018, x, 0.23, z + (z < 0 ? -0.055 : 0.055), {c: trim, n: 10, m: 3})
    }
  for (const x of [-0.88, 0.88]) rod(b, [x, 0.23, -0.62], [x, 0.23, 0.62], 0.03, dark, 5)
}
