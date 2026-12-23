// East Gate: the claim desk and its hatch, two staffed tills, two pay posts and the arch out to the Rail.
import {mix, PI, sin, cos, define, place} from '../../core/prop-kit.mjs'
import {hero, lean} from '../../core/lean-builder-flat.mjs'
import {LANDS} from '../../core/lands.mjs'
const TE = '#157a80',
  TE1 = '#0d4a54',
  TE3 = '#4db3b0',
  [GO, GO2] = LANDS.star.metal,
  WARM = '#ffe39a',
  PLUM = '#362752',
  PLUM2 = '#6d5597',
  CORAL = '#e0664e',
  AQ = '#8effe6'
const star = (r, k = 0.42, n = 8) =>
  Array.from({length: n * 2}, (_, i) => {
    const t = PI / 2 + (i * PI) / n,
      q = i % 2 ? r * k : r
    return [q * cos(t), q * sin(t)]
  })
const parcel = (b, x, y, z, w, h, d, c, ry = 0) =>
  b.at(x, y, z, ry, () => {
    b.chamfer(w, h, d, 0, h / 2, 0, {c: [mix(c, '#3a2038', 0.25), c], r: 0.012})
    b.box(w + 0.004, 0.03, d * 0.22, 0, h - 0.012, 0, {c: '#ffe9c0'})
    b.box(0.1, 0.07, 0.01, w * 0.18, h * 0.55, -d / 2 - 0.004, {c: '#fff6e0'})
    b.box(0.05, 0.02, 0.012, w * 0.18, h * 0.6, -d / 2 - 0.006, {c: CORAL})
  })
const BOX = ['#c98a52', '#d9a066', '#b5734a', '#7a5fae', '#2f8f94']

// Counter with its public side at +z back; draw it facing the guests (north), so callers turn it by PI.
function body(b, w, d) {
  b.chamfer(w, 0.14, d, 0, 0.07, 0, {c: [TE1, '#0a333a'], r: 0.03})
  b.chamfer(w - 0.06, 0.84, d - 0.1, 0, 0.55, 0, {c: [TE1, TE], r: 0.05})
  b.chamfer(w + 0.1, 0.07, d + 0.08, 0, 1.0, 0, {c: [PLUM, PLUM2], r: 0.03})
  b.box(w + 0.12, 0.025, d + 0.1, 0, 0.955, 0, {c: GO})
  const n = Math.max(1, Math.round(w / 0.55))
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + (w * (i + 0.5)) / n
    b.slab([[-0.2, 0], [0.2, 0], [0.2, 0.4], [0, 0.56], [-0.2, 0.4]], 0.03, x, 0.24, -d / 2 + 0.03, {c: [TE, TE3]})
    b.slab(star(0.12), 0.035, x, 0.5, -d / 2 + 0.0, {c: i % 2 ? GO : WARM, glow: i % 2 === 0})
  }
  b.box(w - 0.1, 0.03, 0.02, 0, 0.17, -d / 2 + 0.0, {c: WARM, glow: true})
}
const screen = (b, x, y, z, a, w = 0.34, h = 0.24) =>
  b.at(x, y, z, a, () => {
    b.bar([[0, -0.24, 0.03], [0, 0, 0.03]], 0.02, {c: GO2, n: 6, smooth: false})
    b.chamfer(w, h, 0.035, 0, 0, 0, {c: '#1b1830', r: 0.01})
    b.box(w - 0.04, h - 0.04, 0.01, 0, 0, -0.02, {c: ['#0f5f68', '#49d6cf'], glow: true})
    for (let i = 0; i < 3; i++)
      b.box((w - 0.12) * (1 - 0.25 * i), 0.018, 0.01, -0.03 * i, 0.05 - 0.05 * i, -0.027, {c: '#fff6da', glow: true})
  })
define('north_till', b => {
  lean(b)
  body(b, 1.5, 0.8)
  b.box(0.62, 0.02, 0.5, 0.25, 1.04, -0.02, {c: '#1b1830'})
  for (let i = 0; i < 6; i++) b.box(0.56, 0.015, 0.05, 0.25, 1.055, -0.22 + i * 0.08, {c: '#5a5478'})
  b.box(0.3, 0.02, 0.2, -0.18, 1.05, -0.05, {c: AQ, glow: true})
  screen(b, -0.48, 1.36, 0.12, PI)
  screen(b, -0.48, 1.34, -0.06, 0, 0.24, 0.18)
  b.chamfer(0.12, 0.18, 0.07, -0.1, 1.12, -0.3, {c: '#2a2440', rx: -0.5, r: 0.01})
  b.box(0.08, 0.06, 0.01, -0.1, 1.16, -0.335, {c: AQ, glow: true, rx: -0.5})
  // bag stand and folded paper bags
  b.bar([[0.62, 1.03, 0.25], [0.62, 1.5, 0.25], [0.62, 1.5, -0.12]], 0.015, {c: GO, n: 5, smooth: false})
  b.box(0.3, 0.34, 0.2, 0.6, 1.21, 0.02, {c: ['#c98a52', '#e8b478']})
  b.slab(star(0.07), 0.01, 0.6, 1.24, -0.09, {c: CORAL})
  for (let i = 0; i < 4; i++) b.box(0.26, 0.02, 0.34, 0.6, 0.6 + 0.02 * i, 0.3, {c: '#d9a066'})
  // small things to add at the last minute, on two stepped trays
  for (let j = 0; j < 2; j++) {
    b.box(0.7, 0.03, 0.14, -0.33, 0.42 + 0.24 * j, -0.5 + 0.05 * j, {c: GO})
    for (let i = 0; i < 5; i++)
      b.ball(0.055, -0.6 + i * 0.135, 0.49 + 0.24 * j, -0.5 + 0.05 * j, {
        c: [CORAL, '#ffd24a', TE3, '#b49ae0', '#ff9ab4'][(i + j * 2) % 5],
        detail: 0,
        s: [1, 1.25, 1],
      })
  }
})
define('north_selfpay', b => {
  lean(b)
  b.lathe([[0.3, 0], [0.28, 0.05], [0.1, 0.12], [0.09, 0.8], [0.16, 0.9]], 0, 0, 0, {c: [TE1, TE], n: 8})
  b.chamfer(0.62, 0.08, 0.46, 0, 0.93, 0, {c: [PLUM, PLUM2]})
  b.box(0.3, 0.015, 0.24, -0.08, 0.98, -0.04, {c: AQ, glow: true})
  b.bar([[0.0, 0.95, 0.17], [0.0, 1.6, 0.17]], 0.035, {c: GO, n: 6, smooth: false})
  b.at(0, 1.42, 0.1, 0, () => {
    b.chamfer(0.42, 0.54, 0.06, 0, 0, 0, {c: '#1b1830', r: 0.02, rx: 0.12})
    b.box(0.36, 0.46, 0.01, 0, 0, -0.037, {c: ['#0f5f68', '#49d6cf'], glow: true, rx: 0.12})
    b.slab(star(0.08), 0.01, 0, 0.09, -0.05, {c: '#fff6da', glow: true})
    b.box(0.22, 0.05, 0.01, 0, -0.12, -0.045, {c: '#ffd24a', glow: true, rx: 0.12})
  })
  b.chamfer(0.1, 0.16, 0.06, 0.24, 1.02, -0.12, {c: '#2a2440', rx: -0.5})
  b.ball(0.07, 0, 1.78, 0.17, {c: '#8ee05a', glow: true, detail: 1})
  b.cyl(0.075, 0.03, 0, 1.7, 0.17, {c: GO, n: 8})
})

function claim(b) {
  b.at(28.3, 0.08, 17.45, PI, () => {
    body(b, 2.6, 0.8)
    screen(b, -0.85, 1.36, 0.1, PI)
    b.box(0.3, 0.02, 0.2, 0.1, 1.05, -0.1, {c: AQ, glow: true})
    parcel(b, 0.75, 1.035, 0.02, 0.46, 0.3, 0.34, BOX[0], 0.15)
    parcel(b, 0.72, 1.335, 0.02, 0.3, 0.2, 0.24, BOX[3], -0.2)
    parcel(b, 0.2, 1.035, 0.18, 0.26, 0.16, 0.22, BOX[4], 0.4)
    b.lathe([[0.1, 0], [0.1, 0.02], [0.07, 0.08], [0.02, 0.1], [0.02, 0.13], [0.001, 0.13]], -0.4, 1.035, -0.2, {c: [GO2, GO], n: 10})
  })
  // Wall with the hatch: shelves of ready orders glow behind an open roller.
  b.at(
    31.05,
    0.08,
    14.97,
    PI,
    () => {
      b.box(3.1, 1.05, 0.16, 0, 0.52, 0, {c: [TE1, TE]})
      b.box(3.1, 2.5, 0.16, 0, 3.75, 0, {c: [TE, TE1]})
      for (const s of [-1, 1]) b.box(0.35, 1.5, 0.16, s * 1.375, 1.8, 0, {c: TE})
      b.chamfer(2.7, 0.1, 0.5, 0, 1.06, -0.14, {c: [GO2, GO]})
      b.box(2.4, 0.1, 0.1, 0, 2.5, -0.1, {c: GO})
      for (let i = 0; i < 5; i++) b.box(2.38, 0.05, 0.05, 0, 2.42 - i * 0.055, -0.06, {c: i % 2 ? PLUM2 : PLUM})
      b.box(2.4, 0.04, 0.05, 0, 2.08, 0.1, {c: WARM, glow: true})
      b.box(2.5, 1.9, 0.05, 0, 1.7, 0.62, {c: [PLUM, '#4a3568']})
      for (const y of [1.02, 1.42, 1.82]) b.box(2.4, 0.04, 0.42, 0, y, 0.38, {c: GO2})
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 6; i++)
          if ((i * 5 + j * 3) % 7)
            parcel(
              b,
              -1 + i * 0.4,
              1.04 + j * 0.4,
              0.36,
              0.3 - 0.03 * (i % 3),
              0.2 + 0.05 * ((i + j) % 3),
              0.28,
              BOX[(i * 2 + j) % 5],
              ((i % 3) - 1) * 0.08,
            )
      // winged star over the hatch
      b.slab(star(0.42), 0.09, 0, 3.35, -0.13, {c: [GO2, GO], bevel: 0.02})
      b.slab(star(0.24), 0.06, 0, 3.35, -0.2, {c: WARM, glow: true})
      for (const s of [-1, 1])
        for (let i = 0; i < 4; i++)
          b.slab(
            [[0, -0.05], [s * (0.95 - 0.16 * i), 0.12 - 0.0 * i], [s * (0.88 - 0.16 * i), -0.02], [0, -0.14]],
            0.06,
            s * 0.36,
            3.5 - 0.15 * i,
            -0.1,
            {c: [TE3, i % 2 ? GO : TE3]},
          )
      for (const y of [2.72, 4.3]) b.box(3.1, 0.07, 0.22, 0, y, -0.02, {c: GO})
      for (let i = 0; i < 9; i++) b.cyl(0.05, 0.05, -1.3 + i * 0.325, 4.5, -0.1, {c: WARM, glow: true, n: 8, rx: PI / 2})
    },
    [0.453, 1, 1],
  )
  // Beside it, an open way for the crew between the desk and the lift hall.
  b.at(29.475, 0.08, 14.97, PI, () => {
    for (const s of [-1, 1]) b.box(0.1, 2.5, 0.24, s * 0.8, 1.25, 0, {c: GO, bevel: 0.02})
    b.box(1.7, 0.12, 0.26, 0, 2.54, 0, {c: GO, bevel: 0.02})
    b.box(1.75, 2.4, 0.16, 0, 3.8, 0, {c: [TE, TE1]})
    b.box(1.45, 0.025, 0.04, 0, 2.46, -0.1, {c: WARM, glow: true})
    b.box(1.35, 0.02, 0.5, 0, 0.012, 0, {c: '#ff9a3a'})
  })
  // Order board above the queue: number, name initial, ready light
  b.at(28.3, 3.05, 16.9, PI, () => {
    b.chamfer(2.3, 0.62, 0.1, 0, 0, 0, {c: [PLUM, PLUM2]})
    b.box(2.2, 0.52, 0.02, 0, 0, -0.055, {c: '#17142c'})
    for (let i = 0; i < 4; i++) {
      b.box(0.34, 0.06, 0.01, -0.8 + i * 0.54, 0.13, -0.07, {c: WARM, glow: true})
      b.box(0.26, 0.05, 0.01, -0.84 + i * 0.54, -0.02, -0.07, {c: i < 2 ? AQ : '#7d62ad', glow: true})
      b.ball(0.045, -0.8 + i * 0.54, -0.16, -0.07, {c: i < 2 ? '#8ee05a' : '#ff8a3c', glow: true, detail: 0, s: [1, 1, 0.3]})
    }
    for (const s of [-1, 1])
      b.bar([[s * 1, 0.3, 0], [s * 1, 2, 0]], 0.018, {c: GO, n: 5, smooth: false})
  })
}

function arch(b) {
  // Way out to the Rail: stepped jambs, a sunrise of blades and a round of platform lamps.
  b.at(39.72, 0.08, 18, -PI / 2, () => {
    // centred on the door in the outer wall, between its pillars at z 15 and 21
    for (const s of [-1, 1]) {
      for (const [x, w, h, c] of [[2.65, 0.5, 3.2, TE], [3.05, 0.4, 3.7, TE1], [3.4, 0.35, 4.2, TE]])
        b.chamfer(w, h, 0.5, s * x, h / 2, 0, {c: [TE1, c], r: 0.04})
      b.chamfer(1.4, 0.3, 0.62, s * 3, 0.15, 0, {c: [GO2, GO]})
      b.box(0.05, 2.7, 0.04, s * 2.65, 1.7, -0.27, {c: WARM, glow: true})
      b.chamfer(0.6, 0.12, 0.6, s * 2.65, 3.24, 0, {c: GO})
    }
    b.box(5.6, 0.35, 0.45, 0, 3.45, 0, {c: [TE1, TE]})
    b.box(5.6, 0.05, 0.5, 0, 3.28, 0, {c: GO})
    for (let i = 0; i < 13; i++) {
      const t = (PI * (i + 0.5)) / 13
      b.slab(
        [[0.62, -0.05], [i % 2 ? 1.45 : 1.75, -0.1], [i % 2 ? 1.45 : 1.75, 0.1], [0.62, 0.05]],
        0.1,
        0,
        3.62,
        -0.05,
        {c: i % 2 ? TE3 : GO, rz: t},
      )
    }
    b.cyl(0.6, 0.2, 0, 3.62, -0.08, {c: [GO2, GO], n: 20, rx: PI / 2})
    b.cyl(0.5, 0.05, 0, 3.62, -0.2, {c: PLUM, n: 20, rx: PI / 2})
    // a train head-on: one round face, two lamps
    b.chamfer(0.52, 0.5, 0.06, 0, 3.62, -0.24, {c: [CORAL, '#ffb45e'], r: 0.02})
    b.box(0.38, 0.16, 0.02, 0, 3.72, -0.28, {c: '#8effe6', glow: true})
    for (const s of [-1, 1]) b.ball(0.05, s * 0.16, 3.5, -0.28, {c: WARM, glow: true, detail: 0})
    for (let i = 0; i < 11; i++) b.ball(0.055, -2.5 + i * 0.5, 3.45, -0.26, {c: WARM, glow: true, detail: 0})
  })
}

export function buildEastGate() {
  hero('East Gate · claim desk', 'shell0', claim)
  hero('East Gate · Rail arch', 'shell0', arch)
  for (const x of [31.15, 33.35]) place('north_till', '0', x, 0.08, 17.45, PI)
  for (const x of [35.05, 36.25]) place('north_selfpay', '0', x, 0.08, 17.5, PI)
}
