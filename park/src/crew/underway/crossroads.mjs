// The Underway crossroads: painted postcard, six-arm signpost and street lamp.
import {fit} from '../../style/walls.mjs'
import {PI, cos, sin, mix, tau, define} from '../../core/prop-kit.mjs'
import {POP, CREAM, ORANGE, INK, WARM, NAVY, WOOD, WOOD2} from '../street-kit.mjs'
import {board} from '../../style/signage.mjs'

// ---- The signpost at the crossroads: six arms, a readable face on both sides of each, the point always at the free end.
const ARMS = [
  ['Tide Way', '3', '#ffb845', '#3a2205', 0, -1],
  ['Spine Street', '2', '#3b82e8', '#ffffff', -1, -0.08],
  ['Crew Row', '1', '#2fc4a4', '#06281f', -0.92, -0.4],
  ['Dock lifts', '5', '#4cb84c', '#062806', -0.9, 0.45],
  ['Works Walk', '4', '#e05fc8', '#2a0622', -0.7, 0.72],
  ['Seed Spur', '6', '#9a67e6', '#ffffff', -0.45, 0.9],
]
define(
  'basket_under',
  b => {
    const c = '#ffb845'
    b.cyl(0.016, 0.75, 0, 0.72, 0, {c: INK, n: 4})
    b.lathe([[0.16, -0.2], [0.3, -0.05], [0.33, 0.1], [0.3, 0.12]], 0, 0, 0, {c: [WOOD2, WOOD], n: 10})
    for (let i = 0; i < 5; i++) {
      const a = (i * tau) / 5
      b.bar([[0.17 * cos(a), -0.19, 0.17 * sin(a)], [0.33 * cos(a), 0.09, 0.33 * sin(a)]], 0.016, {c: WOOD2, n: 3, seg: 1, smooth: false})
    }
    b.ring(0.33, 0.035, 0, 0.11, 0, {c, rx: PI / 2, n: 10, m: 3})
    b.cyl(0.29, 0.05, 0, 0.1, 0, {c: WARM, glow: true, n: 10})
    b.cyl(0.15, 0.03, 0, -0.21, 0, {c: WARM, glow: true, n: 8})
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4,
        r = i ? 0.17 : 0
      b.ball(0.1, r * cos(a), 0.17 + 0.03 * (i % 2), r * sin(a), {c: i % 3 ? '#fff0c8' : c, glow: true, detail: 0})
    }
    for (let i = 0; i < 3; i++) {
      const a = (i * tau) / 3
      b.bar([[0.32 * cos(a), 0.12, 0.32 * sin(a)], [0, 0.42, 0]], 0.01, {c: INK, n: 3, seg: 1, smooth: false})
    }
  },
  {ground: false},
)

// ---- The back of the crossroads map: a big painted postcard of the street above, so the corner has two good sides.
export function buildCrossroadsPostcard({level = 'B', y = 0}) {
  fit(
    'cross|back',
    b =>
      b.at(-31.5, 0, 34.93, PI * 0.75, () => {
        b.box(2.6, 1.55, 0.06, 0, 2.0, -0.02, {c: ['#26364e', '#5a7fc0'], bevel: 0.02})
        for (const h of [1.2, 2.8]) b.box(2.7, 0.09, 0.14, 0, h, -0.03, {c: POP})
        for (const u of [-1.32, 1.32]) b.box(0.09, 1.6, 0.14, u, 2, -0.03, {c: POP})
        b.slab(
          [[-1.25, -0.35], [1.25, -0.35], [1.25, 0.0], [0.8, 0.3], [0.35, 0.05], [-0.2, 0.45], [-0.7, 0.1], [-1.25, 0.25]],
          0.03,
          0,
          1.6,
          -0.06,
          {c: ['#4a3f86', '#8b6fd6']},
        )
        b.ring(0.42, 0.035, -0.55, 2.12, -0.09, {c: CREAM, n: 22, m: 4})
        for (let k = 0; k < 8; k++) {
          const a = (k * PI) / 4
          b.bar([[-0.55, 2.12, -0.09], [-0.55 + 0.42 * cos(a), 2.12 + 0.42 * sin(a), -0.09]], 0.014, {c: CREAM, n: 4})
          b.ball(0.065, -0.55 + 0.45 * cos(a), 2.12 + 0.45 * sin(a), -0.1, {c: ['#ff7583', POP, '#4cb6b0', ORANGE][k % 4], gem: 1})
        }
        b.cyl(0.2, 0.03, 0.75, 2.45, -0.06, {c: '#ffb845', rx: PI / 2, n: 16})
        for (const [u, h, c] of [[0.35, 0.5, '#c4433f'], [0.72, 0.68, '#2f8a86'], [1.05, 0.42, ORANGE]]) {
          b.box(0.28, h, 0.04, u, 1.26 + h / 2, -0.09, {c: [mix(c, INK, 0.3), c]})
          b.slab([[-0.2, 0], [0.2, 0], [0, 0.24]], 0.05, u, 1.26 + h, -0.09, {c: POP})
          for (let k = 0; k < 2; k++) b.box(0.07, 0.09, 0.03, u - 0.06 + k * 0.12, 1.2 + h * 0.75, -0.12, {c: WARM, glow: true})
        }
      }),
    'under',
    level,
    0,
    y,
    0,
    0,
    false,
  )
}

export function buildSignpost({level = 'B', y = 0}) {
  const X = -35.4,
    Z = 34.4 // clear of the two boards on the compass
  fit(
    'cross|post',
    b => {
      b.lathe([[0.42, 0], [0.36, 0.1], [0.16, 0.2], [0.1, 0.3]], 0, 0, 0, {c: ['#7a2430', '#ff5a4d'], n: 10})
      b.cyl(0.075, 3.4, 0, 1.75, 0, {c: [INK, NAVY], n: 8})
      for (const h of [0.6, 1.0, 1.4]) b.cyl(0.09, 0.14, 0, h, 0, {c: CREAM, n: 8})
      b.lathe([[0.1, 0], [0.22, 0.08], [0.24, 0.2], [0.1, 0.42]], 0, 3.45, 0, {c: WARM, glow: true, n: 10})
      b.lathe([[0.27, 0], [0.06, 0.2], [0.001, 0.32]], 0, 3.66, 0, {c: POP, n: 10})
    },
    'under',
    level,
    X,
    y,
    Z,
    0,
    false,
  )
  ARMS.forEach(([t, n, c, ink, dx, dz], i) => {
    const a = Math.atan2(dz, dx),
      h = 2.14 + i * 0.24
    fit(
      'cross|arm' + n,
      b => {
        b.slab(
          [[0.05, -0.13], [1.62, -0.13], [1.84, 0], [1.62, 0.13], [0.05, 0.13]].map(([u, v]) => [u, v * 0.88]),
          0.07,
          0,
          0,
          0,
          {c},
        )
        b.box(0.2, 0.3, 0.16, 0.02, 0, 0, {c: NAVY, bevel: 0.03})
        for (const s of [-1, 1]) b.ball(0.025, 0.18, 0, s * 0.045, {c: POP, gem: 1})
      },
      'under',
      level,
      X,
      y + h,
      Z,
      a,
      false,
    )
    for (const f of [0, 1])
      board({
        key: 'arm' + n + f,
        level,
        x: X,
        y: y + h,
        z: Z,
        ang: a + (f ? PI : 0),
        p: {x: f ? -0.92 : 0.92, y: 0, w: 1.36, h: 0.22, z: -0.045},
        bg: c,
        px: 300,
        draw: (g, W, H, L) => {
          // f 0: the point is on the reader's right. f 1: on the left
          const q = f ? -1 : 1,
            m = f ? H * 0.62 : W - H * 0.62
          g.fillStyle = ink
          g.beginPath()
          g.moveTo(m + q * H * 0.42, H / 2)
          g.lineTo(m - q * H * 0.02, H * 0.12)
          g.lineTo(m - q * H * 0.02, H * 0.36)
          g.lineTo(m - q * H * 0.42, H * 0.36)
          g.lineTo(m - q * H * 0.42, H * 0.64)
          g.lineTo(m - q * H * 0.02, H * 0.64)
          g.lineTo(m - q * H * 0.02, H * 0.88)
          g.closePath()
          g.fill()
          L(g, t, f ? W - H * 0.2 - (W - H * 1.4) / 2 : H * 0.2 + (W - H * 1.4) / 2, H / 2, H * 0.6, W - H * 1.5, ink, c, c)
        },
      })
  })
}

// ---- Light for the three dim streets: woven baskets of lit seeds over the kerbs and a warm strip under each ledge.
export function buildStreetLight({level = 'B', y = 0}) {
  // [x,z,length,along z?,which way is the room]
  const strip = (x, z, L, ns) => {
    const n = Math.max(1, Math.round(L / 2.4)),
      l = L / n
    for (let i = 0; i < n; i++) {
      const q = (i + 0.5) * l - L / 2
      fit(
        'sl|strip' + l.toFixed(2),
        b => {
          b.chamfer(l - 0.14, 0.1, 0.2, 0, 0.06, 0, {c: [INK, NAVY], r: 0.03})
          b.box(l - 0.24, 0.05, 0.14, 0, 0, 0, {c: '#ffe4a6', glow: true})
          for (const s of [-1, 1]) b.box(0.09, 0.13, 0.24, s * (l / 2 - 0.1), 0.05, 0, {c: '#ffc93f'})
        },
        'under',
        level,
        x + (ns ? 0 : q),
        y + 2.98,
        z + (ns ? q : 0),
        ns ? PI / 2 : 0,
        false,
      )
    }
  }
  strip(39.55, 30, 22.6, true)
  for (const [a, b, z] of [[1, 12.4, 47.45], [23.6, 33.4, 47.45], [1, 7.4, 56.55], [14.6, 23.4, 56.55], [30.6, 39.4, 56.55]])
    strip((a + b) / 2, z, b - a, false)
  for (const x of [8.45, 13.55]) strip(x, 65.6, 14.4, true)
  strip(8.45, 78.6, 6.6, true)
  strip(13.55, 77.8, 8, true)
}
