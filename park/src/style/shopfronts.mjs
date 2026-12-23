// Two wall pieces for shopfronts: the frieze that closes the gap up to the street ceiling, and the plain inner face of a kit wall.
import {shade, mix, PI} from '../core/prop-kit.mjs'
import {TOP} from '../core/place-model.mjs'
import {LANDS} from '../core/lands.mjs'

// Frieze that closes the gap between an open shopfront and the street ceiling. Its face is on the right walking a to b.
export function buildShopfrontFrieze(b, land, a, c, y0, y1, lamps = true) {
  const L = LANDS[land],
    len = Math.hypot(c[0] - a[0], c[1] - a[1]),
    ang = Math.atan2(c[1] - a[1], c[0] - a[0]),
    h = y1 - y0,
    n = Math.max(2, Math.round(len / 1.1))
  b.at((a[0] + c[0]) / 2, y0, (a[1] + c[1]) / 2, ang, () => {
    b.box(len, h, 0.16, 0, h / 2, 0.02, {c: [L.wall[1], L.wall[0]]})
    b.box(len + 0.08, 0.13, 0.3, 0, 0.065, -0.05, {c: L.metal[0], bevel: 0.03})
    b.box(len + 0.04, 0.07, 0.2, 0, 0.19, -0.03, {c: L.wall[2]})
    b.box(len + 0.08, 0.1, 0.26, 0, h - 0.05, -0.04, {c: L.metal[1], bevel: 0.02})
    for (let i = 0; i < n; i++) {
      const x = -len / 2 + (len * (i + 0.5)) / n,
        r = Math.min(0.2, h * 0.24)
      b.cyl(r, 0.06, x, h * 0.55, -0.09, {c: i % 2 ? L.metal[0] : L.seat[0], n: 6, rx: PI / 2})
      b.ball(r * 0.5, x, h * 0.55, -0.14, {c: i % 2 ? L.pop : L.glow, glow: !(i % 2), detail: 0, s: [1, 1, 0.5]})
      b.ball(0.045, x + len / n / 2, -0.04, -0.12, {c: L.glow, glow: true, detail: 0})
    }
    // Clockwork Row is dark green, so its friezes carry real lanterns
    if (land === 'clock' && lamps) {
      const k = Math.max(1, Math.round(len / 2.3))
      for (let i = 0; i < k; i++)
        b.at(-len / 2 + (len * (i + 0.5)) / k, -0.02, -0.2, 0, () => {
          b.bar([[0, 0.1, 0.1], [0, 0.06, 0], [0, -0.08, 0]], 0.018, {c: L.metal[1], n: 4, smooth: false})
          shade(b, 0, 0, 0, [[0.2, -0.42], [0.16, -0.2], [0.03, -0.04]], [L.metal[1], L.metal[0]], L.glow, {n: 7, up: -0.12, r: 0.07})
        })
    }
  })
}

// Plain inner side for the kit walls, which only have a street face. The room is on the left walking a to b.
export function buildWallLining(b, a, c, h, cols = ['#3a2a52', '#5e4379', LANDS.collect.metal[0]], y = TOP) {
  const len = Math.hypot(c[0] - a[0], c[1] - a[1]),
    ang = Math.atan2(c[1] - a[1], c[0] - a[0]),
    n = Math.max(1, Math.round(len / 1.5))
  b.at((a[0] + c[0]) / 2, y, (a[1] + c[1]) / 2, ang, () => {
    b.box(len, h, 0.08, 0, h / 2, 0.05, {c: [mix(cols[0], '#000000', 0.25), cols[0]]})
    b.box(len, 0.9, 0.05, 0, 0.5, 0.12, {c: cols[1]})
    b.box(len, 0.05, 0.09, 0, 0.97, 0.13, {c: cols[2]})
    b.box(len, 0.16, 0.09, 0, 0.08, 0.13, {c: mix(cols[0], '#000000', 0.4)})
    for (let i = 0; i < n; i++)
      b.box(len / n - 0.3, h - 1.7, 0.03, -len / 2 + (len * (i + 0.5)) / n, 1.15 + (h - 1.7) / 2, 0.1, {c: mix(cols[0], cols[1], 0.4)})
  })
}
