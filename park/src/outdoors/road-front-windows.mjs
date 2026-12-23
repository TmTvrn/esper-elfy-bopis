// Road front on level 0: shop windows between the facade columns, toys standing in them, and the pay doors.
import {mix, PI, tau, sin, cos} from '../core/prop-kit.mjs'
import {ctx} from '../core/scene-context.mjs'
import {LANDS} from '../core/lands.mjs'
import {addStillModel} from '../core/place-model.mjs'
const Y = 0.08,
  [GOLD, DIM] = LANDS.star.metal,
  TEAL = '#157a80',
  DEEP = '#0d4a54',
  INK = '#1b1633',
  WARM = '#ffe39a',
  CREAM = '#fff2d4',
  HUE = ['#ff5c8a', '#2fd6c4', '#ffcf3a', '#7a5cff', '#ff8a3a', '#4aa8ff']
const TOP = 3.55
// Window toys. Each stands on the plinth, about .3 m wide.
const TOY = [
  (b, c) => {
    b.lathe([[0.02, 0], [0.16, 0.05], [0.17, 0.3], [0.1, 0.6], [0.01, 0.78]], 0, 0, 0, {c: [mix(c, '#1b1633', 0.3), c], n: 8})
    for (let i = 0; i < 3; i++) {
      const a = (i * tau) / 3
      b.box(0.03, 0.2, 0.14, 0.19 * sin(a), 0.1, 0.19 * cos(a), {c: GOLD, ry: a})
    }
    b.cyl(0.06, 0.03, 0, 0.45, -0.13, {c: '#8ff2ff', glow: true, n: 8, rx: PI / 2})
  },
  (b, c) => {
    b.ball(0.2, 0, 0.22, 0, {c, n: 10})
    b.ball(0.13, 0, 0.5, 0, {c: mix(c, '#ffffff', 0.25), n: 8})
    for (const s of [-1, 1]) {
      b.ball(0.045, s * 0.055, 0.53, -0.11, {c: '#fffbe8', n: 6})
      b.ball(0.022, s * 0.055, 0.53, -0.15, {c: INK, detail: 0})
      b.bar([[s * 0.05, 0.6, 0], [s * 0.1, 0.74, 0], [s * 0.16, 0.76, 0]], 0.012, {c: GOLD, n: 4})
    }
  },
  (b, c) => {
    b.box(0.34, 0.24, 0.24, 0, 0.12, 0, {c, bevel: 0.02})
    b.box(0.05, 0.25, 0.25, 0, 0.12, 0, {c: CREAM})
    b.box(0.26, 0.2, 0.2, 0.01, 0.34, 0, {c: mix(c, '#ffffff', 0.35), bevel: 0.02})
    b.box(0.27, 0.04, 0.21, 0.01, 0.34, 0, {c: GOLD})
    for (const s of [-1, 1]) b.ring(0.06, 0.022, s * 0.06, 0.48, 0, {c: GOLD, n: 8, m: 4, ry: s * 0.5})
  },
  (b, c) => {
    b.cyl(0.2, 0.06, 0, 0.03, 0, {c: GOLD, n: 12})
    b.lathe([[0.03, 0.06], [0.03, 0.24], [0.2, 0.42], [0.03, 0.6]], 0, 0, 0, {c: [c, mix(c, '#ffffff', 0.4)], n: 10})
    b.cyl(0.02, 0.2, 0, 0.68, 0, {c: GOLD, n: 5})
    b.ball(0.05, 0, 0.8, 0, {c: WARM, glow: true})
  },
]

function pane(b, x0, x1, seed, deep) {
  const w = x1 - x0,
    x = (x0 + x1) / 2,
    z = 0.1
  b.box(w, 0.5, 0.12, x, Y + 0.25, z, {c: [DEEP, TEAL], bevel: 0.02})
  b.box(w, 0.06, 0.2, x, Y + 0.53, z, {c: GOLD, bevel: 0.015})
  b.box(w - 0.3, 0.025, 0.02, x, Y + 0.4, z - 0.075, {c: WARM, glow: true})
  b.box(w, 2.5, 0.03, x, Y + 1.82, z, {c: '#54789c', glass: true})
  b.box(w, 0.07, 0.14, x, Y + 2.6, z, {c: GOLD})
  b.box(w, TOP - 3.05, 0.16, x, Y + (TOP + 3.05) / 2 - 0.02, z, {c: [TEAL, DEEP]})
  b.box(w, 0.08, 0.24, x, Y + 3.07, z - 0.02, {c: GOLD, bevel: 0.02})
  const n = Math.max(2, Math.round(w / 1.3))
  for (let i = 0; i <= n; i++)
    b.box(
      i % n ? 0.05 : 0.14,
      TOP - 0.5,
      i % n ? 0.12 : 0.18,
      x0 + (w * i) / n + (i === 0 ? 0.07 : i === n ? -0.07 : 0),
      Y + 0.5 + (TOP - 0.5) / 2,
      z,
      {c: i % n ? GOLD : DIM},
    )
  for (let i = 0; i < n; i++) {
    const u = x0 + (w * (i + 0.5)) / n
    b.slab(
      [[-0.5, 0], [0.5, 0], [0.38, 0.2], [0, 0.34], [-0.38, 0.2]].map(([a, c]) => [((a * w) / n) * 0.8, c]),
      0.02,
      u,
      Y + 2.64,
      z,
      {c: HUE[(i + seed) % 6], glow: false},
    )
    b.ball(0.045, u, Y + 2.9, z - 0.12, {c: WARM, glow: true})
  }
  if (!deep) return
  b.box(w - 0.2, 0.45, 0.42, x, Y + 0.225, 0.4, {c: DEEP})
  b.box(w - 0.2, 0.04, 0.44, x, Y + 0.47, 0.4, {c: '#5a2f6e'})
  const m = Math.max(3, Math.round(w / 0.75))
  for (let i = 0; i < m; i++) {
    const u = x0 + 0.35 + ((w - 0.7) * i) / (m - 1),
      k = (i * 5 + seed * 3) % 4,
      q = i % 3 === 1 ? 0.36 : i % 3 ? 0.14 : 0
    if (q) b.chamfer(0.42, q, 0.34, u, Y + 0.49 + q / 2, 0.4, {c: ['#3b2554', '#4f2f6c'], r: 0.02})
    b.at(u, Y + 0.49 + q, 0.4, ((i % 3) - 1) * 0.35, () => TOY[k](b, HUE[(i * 7 + seed) % 6]), 1.05)
  }
  for (let i = 0; i < n; i++)
    b.lathe([[0.02, 0.16], [0.07, 0.1], [0.09, 0], [0.01, -0.02]], x0 + (w * (i + 0.5)) / n, Y + 2.42, 0.35, {c: WARM, glow: true, n: 7})
}

function doors(b, x0, x1) {
  // Pay doors: two sliding leaves parked open behind side lights, 2.6 m clear.
  const x = (x0 + x1) / 2,
    w = x1 - x0
  for (const s of [-1, 1]) {
    const u = x + s * (w / 2 - 0.48)
    b.box(0.86, 2.5, 0.03, u, Y + 1.3, 0.1, {c: '#54789c', glass: true})
    b.box(0.8, 2.5, 0.03, u - s * 0.03, Y + 1.3, 0.22, {c: '#4f9a94', glass: true})
    for (const t of [-1, 1]) b.box(0.06, 2.6, 0.1, u + t * 0.41, Y + 1.3, 0.1, {c: GOLD})
    b.box(0.05, 2.6, 0.08, x + s * (w / 2 - 1.3), Y + 1.3, 0.22, {c: TEAL})
    b.box(0.86, 0.12, 0.1, u, Y + 0.06, 0.1, {c: DIM})
    b.box(0.03, 0.5, 0.05, x + s * (w / 2 - 1.24), Y + 1.1, 0.17, {c: GOLD})
    b.box(0.76, 0.05, 0.012, u, Y + 1.45, 0.078, {c: '#7bffb0', glow: true})
  }
  b.box(w, 0.3, 0.34, x, Y + 2.72, 0.15, {c: [DEEP, TEAL], bevel: 0.03})
  b.box(w, 0.06, 0.4, x, Y + 2.56, 0.15, {c: GOLD, bevel: 0.015})
  b.box(w, TOP - 2.87, 0.16, x, Y + (TOP + 2.87) / 2, 0.1, {c: TEAL})
  b.box(w - 0.4, 0.025, 0.02, x, Y + 2.52, -0.03, {c: '#7bffb0', glow: true})
}

export function buildRoadFrontWindows() {
  const G = 0.28
  addStillModel('Road front · windows', 'props0', b => {
    ;[[-33, -28.5], [-28.5, -24], [-24, -19.5], [-15, -10.5], [-10.5, -7]].forEach(([a, c], i) => pane(b, a + G, c - (i === 4 ? 0 : G), i * 2 + 1, true))
    pane(b, -35.5, -33 - G, 4, true)
    pane(b, 6 + G, 10.5 - G, 3, false)
    doors(b, -19.5 + G, -15 - G)
  })
  ctx.group('props0')
  ctx.sign('PAY AND WAY OUT', -17.25, Y + 2.72, -0.05, 2.9, 0.26, '#0b5c33', 0, '#eafff0')
  ctx.sign('WAY OUT', -17.25, Y + 2.72, 0.34, 2.4, 0.26, '#0b5c33', PI, '#eafff0')
}
