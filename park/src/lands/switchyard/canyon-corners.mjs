// Things to stop at in the north-east: the moon photo spot, the pin cart, a loot wagon by the exit, a nest on the canyon
// ledge, and the painted back of the skiff rack.
import {mix, sunlit, PI, tau, sin, cos, define, place} from '../../core/prop-kit.mjs'
import {hero, lean} from '../../core/lean-builder-flat.mjs'
import {mover} from '../../motion/plan-mover.mjs'
import {every} from '../../core/clock.mjs'
import {pool, fall} from '../../render/water.mjs'
import {starOutline} from '../../core/outlines.mjs'
import {randomAt2} from '../../core/random.mjs'
import {LANDS} from '../../core/lands.mjs'
import {facing, hangPrints} from '../../merchandise/studio-prints.mjs'
const TE = '#157a80',
  TE1 = '#0d4a54',
  TE3 = '#4db3b0',
  [GO, GO2] = LANDS.yard.metal,
  WARM = '#ffe39a',
  PLUM = '#362752',
  PLUM2 = '#6d5597',
  CORAL = '#e0664e',
  AQ = '#8effe6',
  CREAM = '#fff0d0'

const wheel = (b, x, y, z, r) => {
  b.ring(r, r * 0.14, x, y, z, {c: [GO2, GO], n: 16, m: 5, ry: 0})
  for (let i = 0; i < 6; i++) {
    const t = (i * tau) / 6
    b.bar([[x, y, z], [x + r * 0.92 * cos(t), y + r * 0.92 * sin(t), z]], r * 0.06, {c: CREAM, n: 5, smooth: false})
  }
  b.cyl(r * 0.2, 0.12, x, y, z, {c: CORAL, n: 10, rx: PI / 2})
}
// A crescent moon you sit in, under an arch of stars. Its front faces -z.
define('north_moonspot', b => {
  const [GO, GO2] = LANDS.star.metal
  lean(b)
  b.lathe([[1.5, 0], [1.48, 0.06], [1.36, 0.12], [0, 0.13]], 0, 0, 0, {c: [TE1, TE], n: 16})
  b.ring(1.42, 0.03, 0, 0.12, 0, {c: WARM, n: 24, rx: PI / 2, glow: true})
  const N = 18,
    R = 1.12,
    cx = 0,
    cy = 1.42
  // crescent, built from two arcs with a thick faceted belly
  const pt = (t, k) => {
    const a = -PI * 0.8 + t * PI * 1.34,
      o = [cx + R * cos(a), cy + R * sin(a)],
      w = 0.52 * Math.sin(PI * Math.min(1, Math.max(0, t))) ** 0.8
    return [o[0] - w * k * cos(a), o[1] - w * k * sin(a)]
  }
  for (let i = 0; i < N; i++) {
    const a = pt(i / N, 0),
      c = pt((i + 1) / N, 0),
      d = pt((i + 1) / N, 1),
      e = pt(i / N, 1),
      m = pt((i + 0.5) / N, 0.5),
      k = i % 2 ? 0.0 : 0.14
    for (const s of [-1, 1]) {
      const z = s * 0.13,
        q = (p, r) => {
          const A = [p[0], p[1], z],
            B = [r[0], r[1], z],
            M = [m[0], m[1], s * 0.27],
            o = {c: [mix('#e79a35', CREAM, k), mix('#ffe08a', CREAM, k)]}
          s < 0 ? b.tri(A, B, M, o) : b.tri(B, A, M, o)
          s < 0 ? b.tri(B, A, M, o) : b.tri(A, B, M, o)
        }
      q(a, c)
      q(c, d)
      q(d, e)
      q(e, a)
    }
    b.bar([[...a, 0], [...c, 0]], 0.05 + 0.1 * Math.sin((PI * (i + 0.5)) / N), {c: ['#c97a28', '#f0b04a'], n: 6, smooth: false})
    b.bar([[...e, 0], [...d, 0]], 0.045 + 0.095 * Math.sin((PI * (i + 0.5)) / N), {c: ['#e79a35', '#ffd878'], n: 6, smooth: false})
  }
  b.chamfer(0.95, 0.1, 0.5, -0.02, 0.62, -0.02, {c: [PLUM, '#8a5cc0'], r: 0.04})
  b.bar([[-0.3, 0.6, 0], [-0.3, 0.12, 0]], 0.05, {c: GO2, n: 6})
  b.bar([[0.3, 0.6, 0], [0.3, 0.12, 0]], 0.05, {c: GO2, n: 6})
  b.ball(0.055, 0.76, 1.5, -0.26, {c: PLUM, detail: 1})
  b.bar([[0.9, 1.55, -0.24], [0.98, 1.63, -0.2]], 0.016, {c: PLUM, n: 5})
  b.bar([[0.6, 1.2, -0.24], [0.72, 1.13, -0.27], [0.86, 1.2, -0.26]], 0.02, {c: PLUM, n: 5})
  // star arch
  b.bar(
    Array.from({length: 13}, (_, i) => {
      const a = (PI * i) / 12
      return [1.42 * cos(a), 1.55 + 1.35 * sin(a), 0.3]
    }),
    0.045,
    {c: [GO2, GO], n: 6},
  )
  for (const s of [-1, 1]) {
    b.bar([[s * 1.42, 0.1, 0.3], [s * 1.42, 1.56, 0.3]], 0.045, {c: [GO2, GO], n: 6})
    b.chamfer(0.2, 0.2, 0.2, s * 1.42, 0.2, 0.3, {c: PLUM2})
  }
  for (let i = 0; i < 7; i++) {
    const a = (PI * (i + 0.5)) / 7,
      r = i === 3 ? 0.34 : 0.17
    b.slab(starOutline(r), 0.06, 1.42 * cos(a), 1.55 + 1.35 * sin(a), 0.22, {c: i % 2 ? WARM : AQ, glow: true})
  }
  for (const [x, y, l] of [[0.62, 2.2, 0.5], [0.2, 2.42, 0.34], [0.95, 1.9, 0.6]]) {
    b.bar([[x, y + 0.35, 0.28], [x, y - l + 0.35, 0.2]], 0.008, {c: GO, n: 4})
    b.slab(starOutline(0.09), 0.03, x, y - l + 0.3, 0.2, {c: CREAM})
  }
})
define('north_snapper', b => {
  const [GO, GO2] = LANDS.star.metal
  lean(b) // a camera on three legs with a big painted eye
  for (let i = 0; i < 3; i++) {
    const t = (i * tau) / 3 + 0.5
    b.bar([[0, 1.05, 0], [0.36 * cos(t), 0, 0.36 * sin(t)]], 0.03, {c: [GO2, GO], n: 6, smooth: false})
  }
  b.chamfer(0.5, 0.36, 0.3, 0, 1.26, 0, {c: [TE1, TE], r: 0.05})
  b.cyl(0.15, 0.18, 0, 1.26, -0.22, {c: [GO2, GO], n: 14, rx: PI / 2})
  b.cyl(0.115, 0.02, 0, 1.26, -0.32, {c: '#2a1c44', n: 14, rx: PI / 2})
  b.ball(0.05, 0.03, 1.29, -0.32, {c: AQ, glow: true, detail: 1})
  b.box(0.2, 0.09, 0.16, -0.08, 1.49, 0, {c: PLUM2})
  b.box(0.1, 0.08, 0.04, 0.15, 1.5, -0.08, {c: WARM, glow: true})
  b.chamfer(0.36, 0.05, 0.03, 0, 0.98, -0.12, {c: CORAL})
  b.bar([[0.25, 1.2, 0], [0.38, 1.0, 0.05], [0.36, 0.86, 0.02]], 0.014, {c: CORAL, n: 5})
  b.ball(0.045, 0.36, 0.83, 0.02, {c: CORAL, detail: 1})
})
define('north_pincart', b => {
  const [GO, GO2] = LANDS.star.metal
  lean(b) // two boards of enamel pins under a striped sail
  b.chamfer(1.7, 0.62, 0.86, 0, 0.62, 0, {c: [TE1, TE], r: 0.06})
  b.chamfer(1.86, 0.07, 1.0, 0, 0.96, 0, {c: [PLUM, PLUM2]})
  b.box(1.72, 0.03, 0.88, 0, 0.34, 0, {c: GO})
  for (const z of [-0.46, 0.46]) wheel(b, 0.56, 0.34, z, 0.34)
  b.cyl(0.09, 0.3, -0.7, 0.16, 0, {c: GO2, n: 8})
  for (let i = 0; i < 4; i++) b.slab(starOutline(0.1), 0.03, -0.6 + i * 0.4, 0.62, -0.44, {c: i % 2 ? CORAL : GO})
  for (const x of [-0.82, 0.82])
    b.bar([[x, 0.98, 0], [x, 2.3, 0]], 0.035, {c: [GO2, GO], n: 6})
  const cols = ['#e0664e', '#fff0d0']
  for (let i = 0; i < 8; i++) {
    const x0 = -1.05 + i * 0.2625,
      x1 = x0 + 0.2625,
      c = cols[i % 2],
      y = x => 2.32 + 0.16 * Math.cos(x * 1.4)
    for (const s of [-1, 1]) {
      const p = [x0, y(x0) + 0.2, 0],
        q = [x1, y(x1) + 0.2, 0],
        r = [x1, y(x1) - 0.12, s * 0.72],
        t = [x0, y(x0) - 0.12, s * 0.72]
      b.tri(p, q, r, {c})
      b.tri(p, r, t, {c})
      b.tri(q, p, r, {c: mix(c, PLUM, 0.3)})
      b.tri(r, p, t, {c: mix(c, PLUM, 0.3)})
      const m = [(x0 + x1) / 2, y((x0 + x1) / 2) - 0.3, s * 0.74]
      b.tri(t, r, m, {c})
      b.tri(r, t, m, {c})
    }
  }
  for (const s of [-1, 1])
    b.at(0, 1.52, s * 0.17, s > 0 ? PI : 0, () => {
      b.chamfer(1.5, 0.92, 0.05, 0, 0, 0, {c: ['#2b1a48', '#3f2a66'], r: 0.02, rx: 0.12})
    })
  b.box(0.34, 0.02, 0.24, -0.5, 1.01, -0.3, {c: CREAM})
  b.ball(0.12, 0.6, 1.08, -0.28, {c: ['#7a5fae', '#c9a8ff'], detail: 1, s: [1, 0.8, 1]})
  for (const x of [-0.5, 0.5]) b.ball(0.05, x, 2.0, -0.1, {c: WARM, glow: true, detail: 1})
})
// Parcels on the prize wagon: x, y, z, width, height, depth, color, turn.
const PARCELS = [
  [-0.45, 0.72, -0.12, 0.5, 0.36, 0.42, '#2f8f94', 0.1],
  [0.12, 0.72, 0.1, 0.48, 0.5, 0.46, '#7a5fae', -0.12],
  [0.52, 0.72, -0.18, 0.34, 0.28, 0.36, '#ffd24a', 0.2],
  [-0.42, 1.08, -0.05, 0.38, 0.26, 0.36, CORAL, -0.2],
  [0.12, 1.22, 0.06, 0.36, 0.22, 0.34, CREAM, 0.3],
]
define('north_lootwagon', b => {
  const [GO, GO2] = LANDS.star.metal
  lean(b) // what a good day looks like, packed high
  b.chamfer(1.5, 0.34, 0.8, 0, 0.52, 0, {c: ['#8a2f3a', CORAL], r: 0.05})
  b.box(1.56, 0.05, 0.86, 0, 0.7, 0, {c: GO})
  for (const x of [-0.5, 0.5]) for (const z of [-0.42, 0.42]) wheel(b, x, 0.27, z, 0.27)
  b.bar([[-0.75, 0.45, 0], [-1.15, 0.5, 0], [-1.42, 0.92, 0]], 0.03, {c: GO, n: 6})
  b.bar([[-1.42, 0.92, -0.16], [-1.42, 0.92, 0.16]], 0.035, {c: PLUM, n: 6})
  for (const [x, y, z, w, h, d, c, r] of PARCELS)
    b.at(x, y, z, r, () => {
      b.chamfer(w, h, d, 0, h / 2, 0, {c: [mix(c, '#2a1838', 0.3), c], r: 0.02})
      b.box(w + 0.01, h + 0.005, d * 0.16, 0, h / 2, 0, {c: GO})
      b.box(w * 0.16, h + 0.007, d + 0.01, 0, h / 2, 0, {c: GO})
      for (const s of [-1, 1])
        (b.tri([0, h + 0.01, 0], [s * 0.12, h + 0.09, -0.06], [s * 0.12, h + 0.05, 0.07], {c: GO}),
          b.tri([0, h + 0.01, 0], [s * 0.12, h + 0.05, 0.07], [s * 0.12, h + 0.09, -0.06], {c: GO}))
    })
  // one-eyed plush riding on top, a kite and a rolled poster
  b.ball(0.17, 0.5, 1.18, 0.05, {c: ['#c86aa0', '#ffb0d0'], detail: 1})
  b.ball(0.13, 0.5, 1.4, 0.0, {c: ['#d87ab0', '#ffc4dc'], detail: 1})
  for (const s of [-1, 0, 1]) {
    b.bar(
      [[0.5 + s * 0.06, 1.48, 0], [0.5 + s * 0.14, 1.64, 0.02], [0.5 + s * 0.26, 1.66 + 0.08 * (s === 0), 0]],
      0.025,
      {c: '#ffb0d0', n: 6},
    )
    b.ball(0.05, 0.5 + s * 0.26, 1.68 + 0.1 * (s === 0), 0, {c: AQ, detail: 1})
  }
  b.ball(0.07, 0.5, 1.42, -0.09, {c: CREAM, detail: 1})
  b.ball(0.035, 0.5, 1.42, -0.145, {c: '#2a1838', detail: 1})
  b.bar([[-0.1, 0.75, 0.32], [0.0, 1.85, 0.36]], 0.05, {c: CREAM, n: 8, smooth: false})
  b.bar([[-0.62, 0.8, 0.28], [-0.72, 1.5, 0.3], [-0.7, 2.2, 0.3]], 0.01, {c: GO, n: 4})
  b.at(-0.7, 2.3, 0.3, 0.2, () => {
    b.slab([[0, 0.34], [0.24, 0], [0, -0.42], [-0.24, 0]], 0.02, 0, 0, 0, {c: [TE, AQ]})
    b.bar([[0, 0.32, -0.02], [0, -0.4, -0.02]], 0.012, {c: GO, n: 4})
    for (let i = 0; i < 3; i++)
      b.slab([[0, 0.07], [0.07, 0], [0, -0.07], [-0.07, 0]], 0.015, 0.05 * (i % 2), -0.55 - i * 0.16, 0, {c: [CORAL, GO, CREAM][i]})
  })
})

function nest(b) {
  // Rock ledge out of the east cliff with a woven nest, three warm eggs, and one that opened early.
  const x = 38.75,
    y = 3.0,
    z = 76.4
  for (const [dx, dy, dz, r, c] of [
    [0.4, -0.35, 0, 1.05, '#b54d33'],
    [0.55, -0.7, 0.7, 0.8, '#8a3a30'],
    [0.6, -0.75, -0.7, 0.75, '#d4683d'],
    [0.75, -1.25, 0, 0.7, '#6e2c2a'],
  ])
    b.ball(r, x + dx, y + dy, z + dz, {c: [mix(c, '#3a1830', 0.35), c], detail: 1, s: [0.9, 0.55, 1.1]})
  for (let i = 0; i < 26; i++) {
    const t = ((i * tau) / 26) * 2.0 + 0.2 * randomAt2(i),
      r = 0.5 + 0.09 * randomAt2(i, 3),
      y0 = y + 0.12 + 0.22 * randomAt2(i, 5)
    b.bar(
      [
        [x + r * cos(t), y0, z + r * sin(t) * 1.15],
        [x + (r + 0.05) * cos(t + 0.35), y0 + 0.06, z + (r + 0.05) * sin(t + 0.35) * 1.15],
        [x + r * cos(t + 0.75), y0 - 0.02, z + r * sin(t + 0.75) * 1.15],
      ],
      0.035,
      {c: ['#8a5a34', '#c98a4a', '#5e3a2a'][i % 3], n: 5},
    )
  }
  for (const [dx, dz, c] of [[-0.12, -0.2, TE3], [-0.05, 0.22, '#ffb0c8'], [0.2, 0.0, '#ffd878']]) {
    b.ball(0.17, x + dx, y + 0.33, z + dz, {c: [mix(c, PLUM, 0.25), c], detail: 1, s: [1, 1.3, 1]})
    for (let k = 0; k < 4; k++) b.ball(0.028, x + dx - 0.13 + 0.03 * k, y + 0.3 + 0.06 * k, z + dz - 0.1 + 0.06 * k, {c: CREAM, detail: 0})
  }
  for (let i = 0; i < 6; i++) {
    const s = i * 0.22 - 0.6
    b.bar(
      [
        [x + 0.05, y - 0.25, z + s * 1.4],
        [x - 0.25, y - 0.7 - 0.2 * randomAt2(i), z + s * 1.5],
        [x - 0.2, y - 1.2 - 0.4 * randomAt2(i, 2), z + s * 1.55],
      ],
      t => 0.03 * (1 - t * 0.6),
      {c: ['#2f8a4a', '#8ee05a'], n: 5},
    )
  }
}
const chick = b => {
  // six-legged roostling: one tall crest, two pairs of eyes
  b.ball(0.26, 0, 0.2, 0, {c: ['#6d2f8a', '#e07ad0'], detail: 1, s: [1, 0.95, 1.1]})
  b.ball(0.2, 0, 0.52, -0.08, {c: ['#8a3fa0', '#ff9ae0'], detail: 1})
  for (const s of [-1, 1])
    for (const [y, r] of [[0.57, 0.055], [0.47, 0.036]]) {
      b.ball(r, s * 0.09, y, -0.245, {c: CREAM, detail: 1})
      b.ball(r * 0.55, s * 0.09, y, -0.285, {c: '#1c1230', detail: 1})
    }
  b.tri([-0.05, 0.42, -0.26], [0.05, 0.42, -0.26], [0, 0.36, -0.42], {c: GO})
  b.tri([0.05, 0.42, -0.26], [-0.05, 0.42, -0.26], [0, 0.36, -0.42], {c: GO2})
  for (let i = 0; i < 4; i++)
    b.bar(
      [[0, 0.66, -0.06 + i * 0.05], [0, 0.84 + 0.08 * Math.sin(i * 1.3), -0.04 + i * 0.09]],
      t => 0.03 * (1 - t * 0.7),
      {c: [CORAL, WARM], n: 5},
    )
  for (const s of [-1, 1]) b.ball(0.13, s * 0.24, 0.24, 0.04, {c: '#b04ab0', detail: 1, s: [0.45, 1, 1.2]})
}

// A pit wall behind the big buggy: tools on pegs, a tyre stack, a jack and a drawer cart. It faces the aisle, front -z.
function pit(b) {
  b.at(36.28, 0.08, 84.38, 2.094, () => {
    b.chamfer(1.9, 1.72, 0.12, 0, 0.86, 0, {c: ['#1b2350', '#34489a'], r: 0.03})
    b.box(1.98, 0.1, 0.2, 0, 1.75, 0, {c: [GO2, GO], bevel: 0.02})
    b.box(1.98, 0.14, 0.22, 0, 0.07, 0, {c: [TE1, TE], bevel: 0.02})
    for (let i = 0; i < 10; i++)
      for (let j = 0; j < 2; j++) b.box(0.18, 0.09, 0.03, -0.81 + i * 0.18, 1.55 + j * 0.09, -0.07, {c: (i + j) % 2 ? CREAM : PLUM})
    // spanners by size, a hammer, a coiled air line
    for (let i = 0; i < 4; i++) {
      const x = -0.78 + i * 0.15,
        h = 0.42 - i * 0.06
      b.bar([[x, 1.36, -0.09], [x, 1.36 - h, -0.09]], 0.02, {c: '#c9cfe0', n: 4, smooth: false})
      b.ring(0.04, 0.016, x, 1.4, -0.09, {c: '#eef2ff', n: 7})
      b.ring(0.032, 0.014, x, 1.33 - h, -0.09, {c: '#eef2ff', n: 7})
    }
    b.bar([[-0.12, 1.36, -0.09], [-0.12, 0.92, -0.09]], 0.022, {c: CORAL, n: 5, smooth: false})
    b.chamfer(0.24, 0.1, 0.09, -0.12, 1.38, -0.1, {c: '#c9cfe0', r: 0.02})
    for (const r of [0.2, 0.155, 0.11]) b.ring(r, 0.022, 0.32, 1.14, -0.1, {c: [TE, AQ], n: 14})
    b.bar([[0.52, 1.1, -0.1], [0.62, 0.8, -0.14], [0.58, 0.5, -0.2]], 0.02, {c: AQ, n: 5})
    b.box(0.3, 0.2, 0.03, 0.74, 1.2, -0.075, {c: CREAM})
    for (let i = 0; i < 3; i++) b.box(0.2, 0.02, 0.02, 0.74, 1.26 - i * 0.06, -0.095, {c: PLUM2})
    // drawer cart
    b.chamfer(0.72, 0.62, 0.3, -0.44, 0.42, -0.24, {c: ['#a8301f', '#e8603c'], r: 0.03})
    for (let i = 0; i < 3; i++) {
      b.box(0.62, 0.15, 0.03, -0.44, 0.24 + i * 0.18, -0.4, {c: i % 2 ? '#ff8a4a' : '#e8603c', bevel: 0.01})
      b.box(0.24, 0.025, 0.03, -0.44, 0.27 + i * 0.18, -0.43, {c: GO})
    }
    b.box(0.78, 0.05, 0.36, -0.44, 0.76, -0.24, {c: PLUM, bevel: 0.01})
    b.cyl(0.06, 0.16, -0.62, 0.87, -0.24, {c: AQ, n: 8})
    b.chamfer(0.2, 0.09, 0.14, -0.3, 0.83, -0.24, {c: GO, r: 0.02})
    // three tyres
    for (let i = 0; i < 3; i++) {
      b.cyl(0.27, 0.17, 0.5, 0.18 + i * 0.185, -0.32, {c: ['#1d1a2c', '#3a3654'], n: 12})
      b.cyl(0.15, 0.175, 0.5, 0.183 + i * 0.185, -0.32, {c: ['#a8480f', '#ff9a3a'], n: 8})
    }
    b.ball(0.07, 0, 1.9, -0.02, {c: WARM, glow: true, detail: 1})
    b.cyl(0.09, 0.05, 0, 1.82, -0.02, {c: [GO2, GO], n: 8})
  })
}

function skiffback(b) {
  // Local frame: u along the wall, seen from the west. A painted dawn with a skiff cut out in relief.
  b.at(26.95, 0.52, 65.08, -PI / 2, () => {
    b.chamfer(3.62, 2.9, 0.1, 0, 2.62, 0, {c: ['#4a1e34', '#7c2c3e'], r: 0.04})
    b.box(3.36, 2.62, 0.03, 0, 2.62, -0.05, {c: ['#ffb05a', '#4a2f86']})
    for (let i = 0; i < 16; i++) {
      const a = (PI * (i + 0.5)) / 16
      ;(b.tri(
        [0.35, 2.1, -0.07],
        [0.35 + 1.0 * cos(a - 0.05), 2.1 + 1.0 * sin(a - 0.05), -0.07],
        [0.35 + 1.0 * cos(a + 0.05), 2.1 + 1.0 * sin(a + 0.05), -0.07],
        {c: '#ffd878'},
      ),
        b.tri(
          [0.35, 2.1, -0.07],
          [0.35 + 1.0 * cos(a + 0.05), 2.1 + 1.0 * sin(a + 0.05), -0.07],
          [0.35 + 1.0 * cos(a - 0.05), 2.1 + 1.0 * sin(a - 0.05), -0.07],
          {c: '#ffd878'},
        ))
    }
    b.ball(0.48, 0.35, 2.12, -0.07, {c: ['#ff8a4a', '#ffe9a0'], detail: 2, s: [1, 1, 0.18]})
    const ridge = (pts, z, c) => b.slab([[-1.68, 1.33], [1.68, 1.33], ...pts.slice().reverse()], 0.05, 0, 0, z, {c})
    ridge(
      [[-1.68, 2.2], [-1.2, 2.35], [-1.0, 1.95], [-0.3, 1.8], [0.4, 1.95], [0.8, 2.3], [1.3, 2.35], [1.68, 2.05]],
      -0.09,
      ['#7c3a5a', '#c86a5a'],
    )
    ridge([[-1.68, 1.7], [-1.1, 1.6], [-0.5, 1.75], [0.2, 1.55], [0.9, 1.78], [1.68, 1.62]], -0.13, ['#4a1e40', '#a04432'])
    // the skiff
    b.bar(
      [[-1.15, 2.72, -0.24], [-0.5, 2.62, -0.3], [0.35, 2.72, -0.3], [0.95, 2.98, -0.24]],
      t => 0.05 + 0.2 * Math.sin(PI * Math.min(1, t * 1.02)),
      {c: [TE1, TE3], n: 8},
    )
    b.ball(0.2, -0.1, 2.92, -0.33, {c: [AQ, '#ffffff'], detail: 1, s: [1.3, 0.8, 0.8]})
    for (const [x, y] of [[-0.75, 3.32], [0.35, 3.4]]) {
      b.bar([[x, 2.7, -0.28], [x, y, -0.26]], 0.02, {c: GO, n: 5})
    }
    const sail = (p, q, r, c) => {
      b.tri(p, q, r, {c})
      b.tri(p, r, q, {c})
    }
    sail([-0.72, 3.36, -0.27], [-1.45, 2.95, -0.2], [-0.72, 2.82, -0.27], [CORAL, '#ffb08a'])
    sail([0.38, 3.46, -0.27], [-0.62, 2.95, -0.32], [0.38, 2.86, -0.27], [CREAM, '#ffe0a0'])
    sail([0.42, 3.4, -0.27], [1.3, 3.02, -0.2], [0.42, 2.9, -0.27], [CORAL, '#ffb08a'])
    for (let i = 0; i < 4; i++)
      b.bar([[-1.2 - 0.05 * i, 2.55 - 0.09 * i, -0.12], [-1.6, 2.5 - 0.09 * i, -0.1]], 0.014, {c: CREAM, n: 4})
    for (const [x, y, s] of [[-1.3, 3.6, 0.16], [1.2, 3.65, 0.2], [-0.2, 3.72, 0.12]]) {
      b.ball(s, x, y, -0.1, {c: CREAM, detail: 1, s: [1.5, 0.6, 0.3]})
      b.ball(s * 0.7, x + s * 0.9, y - 0.03, -0.1, {c: '#ffd0c0', detail: 1, s: [1.5, 0.6, 0.3]})
    }
    for (const x of [-1.72, 1.72]) for (const y of [1.3, 3.94]) b.cyl(0.07, 0.06, x, y, -0.06, {c: GO, n: 8, rx: PI / 2})
    for (const x of [-1.1, 0, 1.1]) {
      b.bar([[x, 4.05, 0], [x, 4.2, -0.2], [x, 4.12, -0.34]], 0.02, {c: GO, n: 5})
      b.cyl(0.09, 0.12, x, 4.06, -0.36, {c: [GO2, GO], n: 8, r2: 0.05})
      b.ball(0.045, x, 3.98, -0.36, {c: WARM, glow: true, detail: 1})
    }
  })
}
// Shaped murals for the plain steel sides of the freight towers. Front faces -z, 2.5 wide, y 1 to 3.75.
const MURAL = {
  star(b) {
    // orbits, a comet train and the eight-point star
    for (const [r, c] of [[1.02, TE3], [0.72, GO], [0.44, CREAM]])
      b.ring(r, 0.022, 0, 2.35, -0.1, {c, n: 28, m: 4, s: [1, 1, 1]})
    b.slab(starOutline(0.4, 0.36, 8), 0.08, 0, 2.35, -0.1, {c: [GO, WARM], bevel: 0.02})
    b.ball(0.1, 0, 2.35, -0.17, {c: AQ, glow: true, detail: 1})
    for (const [r, t, q, c] of [
      [1.02, 0.6, 0.14, CORAL],
      [1.02, 3.6, 0.1, '#b49ae0'],
      [0.72, 2.1, 0.12, AQ],
      [0.72, 5.2, 0.08, CREAM],
      [0.44, 0.2, 0.06, CORAL],
    ])
      b.ball(q, r * cos(t), 2.35 + r * sin(t), -0.12, {c: [mix(c, PLUM, 0.35), c], detail: 1})
    for (let i = 0; i < 4; i++) {
      const t = 1.0 + i * 0.2
      b.chamfer(0.16, 0.11, 0.08, 1.02 * cos(t), 2.35 + 1.02 * sin(t), -0.15, {c: i ? TE3 : CORAL, rz: t + PI / 2, r: 0.02})
    }
    for (let i = 0; i < 14; i++)
      b.ball(0.018 + 0.014 * randomAt2(i), -1 + 2 * randomAt2(i, 2), 1.15 + 2.4 * randomAt2(i, 4), -0.08, {c: WARM, glow: true, detail: 0})
  },
  yard(b) {
    // three meshed gears over a track that climbs
    for (const [x, y, r, n, c] of [[-0.38, 2.7, 0.55, 12, GO], [0.5, 2.28, 0.4, 9, CORAL], [-0.3, 1.72, 0.34, 8, TE3]]) {
      b.ring(r * 0.8, r * 0.13, x, y, -0.12, {c: [mix(c, PLUM, 0.4), c], n: 20, m: 4})
      for (let i = 0; i < n; i++) {
        const t = (i * tau) / n
        b.box(r * 0.2, r * 0.22, 0.09, x + r * cos(t), y + r * sin(t), -0.12, {c, rz: t})
      }
      for (let i = 0; i < 4; i++) {
        const t = (i * PI) / 4
        b.box(r * 1.5, r * 0.1, 0.05, x, y, -0.11, {c: mix(c, PLUM, 0.25), rz: t})
      }
      b.cyl(r * 0.2, 0.1, x, y, -0.14, {c: CREAM, n: 8, rx: PI / 2})
    }
    for (const o of [0, 0.14])
      b.bar([[-1.1, 1.2 + o, -0.1], [-0.2, 1.24 + o, -0.1], [0.5, 1.45 + o, -0.1], [1.12, 1.95 + o, -0.1]], 0.02, {c: CREAM, n: 5})
    for (let i = 0; i < 9; i++) {
      const t = i / 8,
        x = -1.05 + 2.1 * t
      b.box(0.05, 0.24, 0.03, x, 1.28 + 0.7 * t ** 2.4, -0.09, {c: GO2, rz: -t * 0.5})
    }
    for (const [x, y] of [[0.75, 3.2], [-0.95, 3.35], [0.95, 1.3]])
      b.slab(starOutline(0.12), 0.04, x, y, -0.1, {c: WARM, glow: true})
  },
  dig(b) {
    // a coiled shell lying in bright layers
    for (let k = 0; k < 5; k++) {
      const y = 1.1 + k * 0.43
      b.slab(
        [[-1.12, y + ((0.05 * k) % 0.1)], [1.12, y - 0.06], [1.12, y + 0.36], [0.3, y + 0.42], [-0.4, y + 0.34], [-1.12, y + 0.4]],
        0.03,
        0,
        0,
        -0.07,
        {
          c: [
            ['#3a2566', '#5d3a94'],
            ['#7a3560', '#b0527a'],
            ['#c06a3c', '#f0a85c'],
            ['#4a2d7c', '#7d4a9e'],
            ['#1f6f78', '#4db3b0'],
            ['#3a2566', '#6b43a5'],
          ][k],
        },
      )
    }
    b.bar(
      Array.from({length: 40}, (_, i) => {
        const t = i * 0.42,
          r = 0.9 * Math.exp(-t * 0.13)
        return [r * cos(t), 2.4 + r * sin(t), -0.13]
      }),
      t => 0.155 * Math.exp(-t * 1.9) + 0.015,
      {c: ['#c9a070', CREAM], n: 6, seg: 39},
    )
    b.ball(0.06, 0.03, 2.42, -0.16, {c: AQ, glow: true, detail: 1})
    for (let i = 0; i < 5; i++) {
      const x = -0.95 + i * 0.46
      b.bar(
        [[x, 1.16, -0.1], [x + 0.1, 1.38 + 0.12 * (i % 2), -0.14]],
        t => 0.05 * (1 - t * 0.8),
        {c: [TE3, AQ], n: 5, smooth: false},
      )
    }
  },
}

function murals(b) {
  for (const [k, x, z, a] of [
    ['star', 33.4, 15, PI],
    ['star', 35, 13.5, PI / 2],
    ['yard', 16.5, 49.5, -PI / 2],
    ['yard', 18.1, 51, PI],
    ['dig', -13.7, 49.5, -PI / 2],
  ])
    // the sides toward the spring carry fern walls, the Diggings' north side a case of small goods
    b.at(x, 0, z, a, () => {
      b.at(0, 0, -0.12, 0, () => {
        const w = 1.24
        b.slab(
          [[-w, 1.02], [w, 1.02], [w, 3.3], [0.8, 3.72], [-0.8, 3.72], [-w, 3.3]],
          0.05,
          0,
          0,
          0,
          {c: k === 'star' ? ['#0d3a44', '#1a5a68'] : k === 'yard' ? ['#3a1c34', '#6e2f3a'] : ['#2a1a44', '#3a2566']},
        )
        b.bar(
          [[-w, 1.02, -0.04], [w, 1.02, -0.04], [w, 3.3, -0.04], [0.8, 3.72, -0.04], [-0.8, 3.72, -0.04], [-w, 3.3, -0.04]],
          0.04,
          {c: [GO2, GO], n: 5, closed: true, smooth: false},
        )
        MURAL[k](b)
      })
    })
}

// Spring water finds its way out of the cliff beside the lane arch and drops into a stone basin.
function basin(b) {
  const cx = 38.85,
    cz = 69.15
  for (let i = 0; i < 11; i++) {
    const t = (i * tau) / 11,
      r = 0.8 + 0.06 * randomAt2(i)
    b.ball(0.2 + 0.07 * randomAt2(i, 2), cx + r * cos(t) * 0.85, 0.2, cz + r * sin(t), {
      c: [['#6e2c2a', '#d4683d'], ['#8a3a30', '#ea8a50'], ['#a04432', '#f4ab6c']][i % 3],
      detail: 1,
      s: [1, 0.85, 1.1],
    })
  }
  b.cyl(0.72, 0.14, cx, 0.14, cz, {c: '#5a2630', n: 12})
  for (const [dx, y, dz, r] of [[0.75, 4.95, 0, 0.5], [0.8, 4.7, 0.42, 0.36], [0.8, 4.72, -0.42, 0.34], [0.7, 2.5, 0.3, 0.28]])
    b.ball(r, cx + dx, y, cz + dz, {c: ['#8a3a30', '#d4683d'], detail: 1, s: [1, 0.5, 1]})
  for (let i = 0; i < 9; i++) {
    const t = 0.4 + i * 0.62,
      x = cx + 0.8 * cos(t) * 0.85,
      z = cz + 0.82 * sin(t)
    for (const k of [-1, 0, 1])
      b.bar(
        [[x, 0.3, z], [x + k * 0.06, 0.5 + 0.12 * randomAt2(i), z], [x + k * 0.17, 0.56 + 0.2 * randomAt2(i, 1), z - 0.05 * k]],
        q => 0.022 * (1 - q * 0.7),
        {c: ['#1d7a5a', '#8ee07a'], n: 4},
      )
  }
}

// The way out at the end of the lane: two leaves with round windows set in the arch, and a tunnel lamp on each side.
function wayout(b) {
  b.at(40.12, 0.08, 72.25, PI / 2 + PI, () => {
    const A = Array.from({length: 11}, (_, k) => {
      const t = (PI * k) / 10
      return [-2.0 * cos(t), 2.1 + 1.5 * sin(t)]
    })
    b.slab([[-2.0, 0], [2.0, 0], ...A.slice().reverse()], 0.08, 0, 0, 0.02, {c: ['#2a1838', '#4a2a5c']})
    b.bar([[-2, 0, -0.06], ...A.map(([p, q]) => [p, q, -0.06]), [2, 0, -0.06]], 0.09, {c: [GO2, GO], n: 6, smooth: false})
    for (const s of [-1, 1]) {
      b.chamfer(1.24, 2.5, 0.09, s * 0.65, 1.27, -0.07, {c: [TE1, TE], r: 0.03})
      b.cyl(0.3, 0.04, s * 0.65, 1.72, -0.13, {c: ['#ffd58a', '#fff0c0'], n: 14, rx: PI / 2, glow: true})
      b.ring(0.31, 0.05, s * 0.65, 1.72, -0.14, {c: [GO2, GO], n: 16, m: 5})
      b.box(1.0, 0.3, 0.03, s * 0.65, 0.38, -0.13, {c: GO2})
      b.bar([[s * 0.2, 0.95, -0.15], [s * 1.1, 0.95, -0.15]], 0.035, {c: GO, n: 6})
      b.bar([[s * 1.62, 2.3, -0.08], [s * 1.62, 2.42, -0.26]], 0.03, {c: GO, n: 5})
      b.ball(0.1, s * 1.62, 2.26, -0.28, {c: WARM, glow: true, detail: 1})
      b.cyl(0.13, 0.06, s * 1.62, 2.38, -0.28, {c: GO2, n: 8, r2: 0.06})
    }
    for (let i = 0; i < 5; i++) {
      const t = (PI * (i + 0.5)) / 5
      b.bar([[0.35 * cos(t), 2.72 + 0.3 * sin(t), -0.09], [1.5 * cos(t), 2.72 + 0.72 * sin(t), -0.09]], 0.03, {c: GO, n: 4, smooth: false})
    }
    b.slab(starOutline(0.2), 0.05, 0, 2.74, -0.1, {c: WARM, glow: true})
  })
}

// Underside of the Loop deck over the court corner: coffers, brackets and lamps instead of a bare slab.
function deck(b) {
  const y = 5.5
  for (const [x0, z0, x1, z1, nx, nz] of [[14.05, 56.05, 18.55, 58.85, 3, 2], [14.05, 58.9, 16.05, 69.9, 1, 6]]) {
    const w = (x1 - x0) / nx,
      d = (z1 - z0) / nz
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) {
        const x = x0 + w * (i + 0.5),
          z = z0 + d * (j + 0.5)
        b.box(w - 0.2, 0.05, d - 0.2, x, y + 0.06, z, {c: (i + j) % 2 ? ['#1c1a44', '#2f2b6a'] : ['#4a1c3e', '#7c3050']})
        b.at(x, y - 0.0, z, 0, () => {
          for (let k = 0; k < 8; k++) {
            const t = (k * PI) / 4
            b.bar([[0, 0, 0], [w * 0.32 * cos(t), 0.01, d * 0.32 * sin(t)]], 0.028, {c: GO, n: 4, smooth: false})
          }
          b.cyl(0.13, 0.1, 0, -0.05, 0, {c: [GO2, GO], n: 8})
          b.ball(0.09, 0, -0.12, 0, {c: WARM, glow: true, detail: 1})
        })
      }
    for (let i = 0; i <= nx; i++) b.box(0.2, 0.18, z1 - z0, x0 + w * i, y, (z0 + z1) / 2, {c: [TE1, TE], bevel: 0.03})
    for (let j = 0; j <= nz; j++) b.box(x1 - x0, 0.18, 0.2, (x0 + x1) / 2, y + 0.005, z0 + d * j, {c: [TE1, TE], bevel: 0.03})
  }
}

// South wall of Skyway: the lap record, told as four lanes that rise, cross and come home past the flag.
function laps(b) {
  b.at(30.7, 0, 40.16, PI, () => {
    b.chamfer(8.9, 3.1, 0.1, 0, 3.35, 0.02, {c: ['#241a52', '#4a2f86'], r: 0.04})
    b.box(9, 0.12, 0.16, 0, 1.78, -0.02, {c: '#e0662e'})
    b.box(9, 0.12, 0.16, 0, 4.93, -0.02, {c: '#e0662e'})
    for (let i = 0; i < 9; i++)
      b.box(0.96, 1.55, 0.06, -4 + i, 0.92, 0.02, {c: i % 2 ? ['#2a1d58', '#3c2c78'] : ['#33215f', '#4b3688'], bevel: 0.02})
    b.box(9, 0.16, 0.14, 0, 0.12, -0.02, {c: '#1a1238'})
    const L = [['#ff7a2e', 0], ['#22c7d6', 0.3], ['#ffd24a', 0.6], ['#ff5a9a', 0.9]],
      P = (u, o) => {
        const x = -4.2 + 8.4 * u
        return [
          x,
          2.35 + o * 0.55 + 1.1 * Math.sin(u * PI) * (1 - o * 0.35) + 0.35 * Math.sin(u * 9 + o * 2) * (0.4 + 0.6 * u * (1 - u) * 4),
          -0.08 - 0.06 * o,
        ]
      }
    for (const [c, o] of L) {
      b.bar(
        Array.from({length: 17}, (_, i) => P(i / 16, o)),
        0.085,
        {c: [mix(c, '#241a52', 0.35), c], n: 6, seg: 40},
      )
      for (const [u, k] of [[0.22 + o * 0.32, 1]]) {
        const [x, y] = P(u, o),
          [x2, y2] = P(u + 0.03, o),
          a = Math.atan2(y2 - y, x2 - x)
        b.chamfer(0.5, 0.17, 0.16, x, y + 0.17, -0.2, {c: [sunlit(c, 0.1), sunlit(c, 0.35)], rz: a, r: 0.05})
        b.ball(0.09, x - 0.03, y + 0.29, -0.2, {c: AQ, detail: 1})
        for (const s of [-1, 1])
          b.cyl(0.075, 0.2, x + s * 0.16 * cos(a), y + 0.09 + s * 0.16 * Math.sin(a), -0.2, {c: '#1a1230', n: 10, rx: PI / 2})
        for (let q = 0; q < 3; q++)
          b.bar([[x - 0.4 - 0.2 * q, y + 0.12 + 0.05 * q, -0.2], [x - 0.62 - 0.2 * q, y + 0.1 + 0.05 * q, -0.2]], 0.012, {c: CREAM, n: 4})
      }
    }
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 4; j++) b.box(0.14, 0.14, 0.03, 3.72 + i * 0.14, 4.2 + j * 0.14, -0.07, {c: (i + j) % 2 ? '#fff0d0' : '#1a1230'})
    b.bar([[3.6, 3.5, -0.08], [3.6, 4.78, -0.08]], 0.025, {c: GO, n: 5})
    for (const x of [-3, 0, 3]) {
      b.bar([[x, 5, 0], [x, 5.12, -0.42], [x, 4.98, -0.5]], 0.025, {c: GO, n: 5})
      b.chamfer(0.9, 0.09, 0.14, x, 4.94, -0.52, {c: [GO2, GO], r: 0.03})
      b.box(0.8, 0.03, 0.09, x, 4.885, -0.52, {c: WARM, glow: true})
    }
    for (let i = 0; i < 16; i++)
      b.slab(starOutline(0.05 + 0.05 * randomAt2(i)), 0.02, -4.2 + 8.4 * randomAt2(i, 3), 2.0 + 2.7 * randomAt2(i, 6), -0.05, {
        c: i % 3 ? CREAM : WARM,
        glow: i % 3 === 0,
      })
  })
}

// What years of feet and wheels did to the floor: thin strips a few millimetres over the slabs. pts are [x, z].
function trail(b, pts, w, y, c, seed = 0, gap = 0) {
  for (let i = 0; i + 1 < pts.length; i++) {
    if (gap && randomAt2(i, seed) < gap) continue
    const [ax, az] = pts[i],
      [cx, cz] = pts[i + 1],
      dx = cx - ax,
      dz = cz - az,
      l = Math.hypot(dx, dz) || 1,
      W = k => w * (0.35 + 0.65 * Math.sin(PI * Math.min(1, Math.max(0, k / (pts.length - 1))))) * (0.8 + 0.4 * randomAt2(k, seed + 1)),
      p = W(i) / 2,
      q = W(i + 1) / 2,
      nx = -dz / l,
      nz = dx / l
    const A = [ax - nx * p, y, az - nz * p],
      B = [cx - nx * q, y, cz - nz * q],
      C = [cx + nx * q, y, cz + nz * q],
      D = [ax + nx * p, y, az + nz * p]
    b.tri(A, B, C, {c})
    b.tri(A, C, D, {c})
  }
}

function wear(b) {
  const arc = (x, z, r, a0, a1, n = 18) =>
      Array.from({length: n + 1}, (_, i) => {
        const t = a0 + ((a1 - a0) * i) / n
        return [x + r * cos(t), z + r * sin(t)]
      }),
    line = (x0, z0, x1, z1, n = 16, s = 0) =>
      Array.from({length: n + 1}, (_, i) => [x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n + s * Math.sin(i * 0.8)])
  // the turntable: cart tyres swing round it, and the rail heads are rubbed bright
  for (const [r, a0, a1, g] of [[2.35, 2.2, 5.2, 0.1], [2.62, 2.5, 5.6, 0.2], [2.95, 3.4, 4.9, 0.15]])
    trail(b, arc(12.8, 66.3, r, a0, a1), 0.1, 0.1, '#141324', r, g)
  // ink that got away under the drums, and drops on the way to the counter
  for (let i = 0; i < 15; i++) {
    const x = 20.6 + 1.5 * randomAt2(i, 2) - (i > 9 ? 1.6 * randomAt2(i, 8) : 0),
      z = 58.4 + 3 * randomAt2(i, 3),
      r = 0.05 + 0.13 * randomAt2(i, 4) ** 2
    for (let k = 0; k < 7; k++) {
      const t = (k * tau) / 7,
        u = ((k + 1) * tau) / 7,
        R = j => r * (0.8 + 0.4 * randomAt2(j % 7, i))
      b.tri([x, 0.112, z], [x + R(k) * cos(t), 0.112, z + R(k) * sin(t)], [x + R(k + 1) * cos(u), 0.112, z + R(k + 1) * sin(u)], {
        c: i % 4 ? '#d8362c' : '#2a2350',
      })
    }
  }
  // small shoes, left in a row by the bench; one has tipped over
  ;[['#e0664e', '#fff0d0'], ['#157a80', '#ffe39a'], ['#7a4fd0', '#8effe6'], ['#f0bd55', '#e0664e']].forEach(([c, t], i) => {
    for (const s of [0, 1])
      b.at(27.55 + i * 0.42 + s * 0.15, 0.09, 35.95 + 0.02 * ((i + s) % 3), (randomAt2(i, s) - 0.5) * 0.5, () => {
        const k = 0.8 + 0.1 * (i % 3)
        b.chamfer(0.11, 0.05, 0.24, 0, 0.028, 0, {c: t, r: 0.02})
        b.chamfer(0.1, 0.08, 0.13, 0, 0.09, 0.045, {c: [mix(c, '#1a1230', 0.25), c], r: 0.03})
        b.ball(0.055, 0, 0.07, -0.06, {c, detail: 1, s: [1, 0.8, 1.2]})
        b.bar([[-0.045, 0.115, 0], [0.045, 0.115, 0]], 0.01, {c: t, n: 4})
      })
  })
}

// Back wall of Game Night: the pieces of the table game, grown tall, crossing a hill by moonlight.
function longgame(b) {
  const [GO, GO2] = LANDS.midway.metal
  b.at(0.5, 0, 86.3, 0, () => {
    const pawn = (x, y, s, c, cap) => {
      b.slab(
        [
          [-0.34, 0],
          [0.34, 0],
          [0.26, 0.12],
          [0.12, 0.5],
          [0.1, 0.72],
          [-0.1, 0.72],
          [-0.12, 0.5],
          [-0.26, 0.12],
        ].map(([p, q]) => [p * s, q * s]),
        0.09,
        x,
        y,
        -0.12,
        {c: [mix(c, '#1a1238', 0.35), c]},
      )
      b.ball(0.2 * s, x, y + 0.86 * s, -0.13, {c: [mix(c, '#1a1238', 0.2), sunlit(c, 0.18)], detail: 1, s: [1, 1, 0.5]})
      if (cap) b.slab(starOutline(0.13 * s), 0.05, x, y + 1.16 * s, -0.14, {c: WARM, glow: true})
    }
    b.slab(
      [[-4.3, 2.2], [4.3, 2.2], [4.3, 3], [3, 3.25], [1.6, 2.95], [0.2, 3.3], [-1.4, 2.9], [-2.8, 3.2], [-4.3, 2.85]],
      0.06,
      0,
      0,
      -0.05,
      {c: ['#3a1f6e', '#6a3cae']},
    )
    b.slab(
      [[-4.3, 2.2], [4.3, 2.2], [4.3, 2.6], [2.4, 2.82], [0.6, 2.5], [-1.2, 2.78], [-3, 2.5], [-4.3, 2.62]],
      0.06,
      0,
      0,
      -0.1,
      {c: ['#7a2468', '#c23a8c']},
    )
    b.cyl(0.62, 0.05, 2.6, 4.05, -0.04, {c: ['#ffd58a', '#fff0c0'], n: 18, rx: PI / 2, glow: true})
    b.cyl(0.5, 0.05, 2.86, 4.2, -0.09, {c: '#2a1450', n: 18, rx: PI / 2})
    pawn(-3.3, 2.6, 1.1, '#22c7d6')
    pawn(-2.2, 2.62, 1.35, '#f0bd55', true)
    pawn(-1.1, 2.74, 1.0, '#8fd83c')
    pawn(0.2, 2.55, 1.15, '#ff5a9a')
    pawn(1.5, 2.62, 0.95, '#ff8a3c')
    for (let i = 0; i < 14; i++)
      b.slab(starOutline(0.04 + 0.05 * randomAt2(i, 2)), 0.02, -4 + 8 * randomAt2(i, 5), 3.7 + 1 * randomAt2(i, 9), -0.03, {
        c: i % 2 ? CREAM : WARM,
        glow: true,
      })
  })
}

export function buildCanyonCorners() {
  hero('Game Night · the long game', 'shell0', longgame)
  hero('Floors · wear and small shoes', 'shell0', wear)
  hero('Switchyard · deck underside', 'shell0', deck)
  hero('Skyway · lap mural', 'shell0', laps)
  hero('Canyon · way out', 'shell0', wayout)
  hero('Canyon · spring basin', 'shell0', basin)
  fall({level: '0', from: [39.25, 4.95, 69.15], to: [38.95, 0.3, 69.15], w: 0.5, tone: 'spring'})
  pool({
    level: '0',
    y: 0.27,
    outline: Array.from({length: 14}, (_, i) => [38.85 + 0.62 * cos((i * tau) / 14), 69.15 + 0.7 * sin((i * tau) / 14)]),
    tone: 'spring',
    flow: [-0.4, 0],
    foam: 0.12,
  })
  hero('North · tower murals', 'shell0', murals)
  place('north_moonspot', '0', 21.3, 0.08, 15.3, -PI * 0.75)
  place('north_snapper', '0', 19.35, 0.08, 17.25, PI * 0.25)
  place('north_pincart', '0', 31, 0.08, 23.05, 0)
  hangPrints(
    'props0',
    'Pinheads',
    [-1, 1].map(s => ({key: 'pin-sheet', w: 1.44, h: 0.883, on: facing([31, 1.6, 23.05 + s * 0.203], [0, s], 0.12)})),
    {plan: true},
  )
  place('north_lootwagon', '0', 37.0, 0.08, 14.15, PI)
  hangPrints(
    'props0',
    'Prize wrap',
    PARCELS.flatMap(([x, y, , w, h, d, , r], i) =>
      [-1, 1].map(s => {
        const z = PARCELS[i][2]
        return {
          key: 'prize-wrap',
          w: w - 0.03,
          h: h - 0.03,
          on: facing([37 - x + s * (d / 2 + 0.003) * sin(r), 0.08 + y + h / 2, 14.15 - z - s * (d / 2 + 0.003) * cos(r)], [s * sin(r), -s * cos(r)]),
        }
      }),
    ),
    {plan: true},
  )
  hero('Canyon · ledge nest', 'shell0', nest)
  hero('Skiff Works · painted rack back', 'shell0', skiffback)
  hero('Canyon · pit wall', 'shell0', pit)
  const c = mover('Canyon · roostling', 'shell0', 38.62, 3.2, 75.75, -PI / 2 + 0.4, chick)
  // Now and then: a puzzle piece finds its place, a fresh print drifts off the drums, the test piece hops under the finger.
  const piece = mover('Game Night · last piece', 'shell0', -3.8, 2.07, 78.96, PI / 2, b => {
    b.chamfer(0.58, 0.58, 0.09, 0, 0, -0.045, {c: ['#c23a7c', '#ff7ab4'], r: 0.03})
    b.cyl(0.09, 0.1, 0.31, 0, -0.045, {c: '#ff9ac8', n: 8, rx: PI / 2})
  })
  const sheet = mover('Ink Arcade · loose print', 'shell0', 20.1, 3, 60.6, 0.4, b => {
    b.tri([-0.3, 0, -0.2], [0.3, 0.05, -0.2], [0.3, 0, 0.2], {c: CREAM})
    b.tri([0.3, 0, 0.2], [0.3, 0.05, -0.2], [-0.3, 0, -0.2], {c: CREAM})
    b.tri([-0.3, 0, -0.2], [0.3, 0, 0.2], [-0.3, 0.05, 0.2], {c: '#f6e5c0'})
    b.tri([-0.3, 0.05, 0.2], [0.3, 0, 0.2], [-0.3, 0, -0.2], {c: '#f6e5c0'})
    b.slab(starOutline(0.11), 0.012, 0, 0.03, 0, {c: '#d8362c', rx: PI / 2})
  })
  every(t => {
    const p = t % 24,
      k = p < 16 ? 0 : p < 19 ? (p - 16) / 3 : p < 20 ? 1 : Math.max(0, 1 - (p - 20) / 0.5)
    piece.position.x = -3.8 + 0.55 * k
    piece.rotation.x = 1.6 * k
    const q = (t + 3) % 13,
      u = Math.min(1, q / 6)
    sheet.visible = q < 9
    sheet.position.set(20.1 - 1.1 * u + 0.35 * Math.sin(u * 9), 4.6 - 4.5 * u, -(60.6 + 0.3 * Math.cos(u * 7)))
    sheet.rotation.set(0.5 * Math.sin(u * 9) * (1 - u), 0.4 + u * 2, 0.5 * Math.cos(u * 8) * (1 - u))
  })
  every(t => {
    const k = t % 9
    c.position.y = 3.2 + (k < 1.2 ? 0.12 * Math.abs(Math.sin(k * 5.2)) : 0)
    c.rotation.y = -PI / 2 + 0.4 + 0.5 * Math.sin(t * 0.7)
  })
}
