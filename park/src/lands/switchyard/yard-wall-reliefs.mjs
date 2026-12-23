// The last blank walls of the north: the freight yard by night above the Relay steps, the enamel line map in the lift
// passage, three lit boxes in the cliff of Crawler Canyon, and the marks that feet leave.
import {mix, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {hero} from '../../core/lean-builder-flat.mjs'
import {mover} from '../../motion/plan-mover.mjs'
import {every} from '../../core/clock.mjs'
import {fall, pool} from '../../render/water.mjs'
import {ctx} from '../../core/scene-context.mjs'
import {board, LEVELS} from '../../style/signage.mjs'
import {randomAt2} from '../../core/random.mjs'
import {starOutline} from '../../core/outlines.mjs'
import {LANDS} from '../../core/lands.mjs'
const TE = '#1a9196',
  TE1 = '#0d5257',
  [GO, GO2] = LANDS.yard.metal,
  WARM = '#ffe39a',
  CREAM = '#fff0d0',
  PINK = '#f0469c',
  OR = '#ff8a3c',
  OR2 = '#a8431f',
  INK = '#161236'

// ---------- Freight yard by night. u runs north from the steps' south edge, y up, front is -z. ----------
const YARD = {x: -19.93, z: 69.75, w: 2.55, y0: 1.56, y1: 5.2}

function freight(b) {
  const {x, z, w, y0, y1} = YARD,
    H = y1 - y0
  b.at(x, y0, z, PI / 2, () => {
    // sky in five cut bands, coral at the horizon and deep blue overhead
    const lines = [[0, 0, 0], [1.05, 1.12, 1], [1.42, 1.5, 1.36], [1.9, 1.98, 1.86], [2.6, 2.7, 2.52], [H, H, H]],
      C = [['#7a2a4a', '#e0663e'], ['#d8583e', '#ff9a5a'], ['#8a2c66', '#c84a78'], ['#4a2478', '#7a3a94'], ['#1c1a4e', '#3c2a80']]
    for (let k = 0; k < 5; k++) {
      const [a, c, d] = lines[k],
        [e, f, g] = lines[k + 1]
      b.slab([[0, a], [w * 0.5, c], [w, d], [w, g], [w * 0.5, f], [0, e]], 0.04, 0, 0, -0.02 - 0.012 * (4 - k), {c: C[k]})
    }
    // far roofs with lit windows
    b.slab(
      [
        [0, 0.9],
        [0, 1.5],
        [0.24, 1.5],
        [0.36, 1.72],
        [0.48, 1.5],
        [0.86, 1.5],
        [0.86, 1.3],
        [1.26, 1.3],
        [1.26, 1.62],
        [1.62, 1.62],
        [1.74, 1.42],
        [2.1, 1.42],
        [2.1, 1.72],
        [w, 1.72],
        [w, 0.9],
      ],
      0.05,
      0,
      0,
      -0.11,
      {c: ['#5a2458', '#3a1c56']},
    )
    for (const [u, v] of [
      [0.14, 1.32],
      [0.36, 1.32],
      [0.36, 1.52],
      [1.0, 1.16],
      [1.38, 1.46],
      [1.5, 1.46],
      [2.24, 1.56],
      [2.38, 1.56],
      [1.9, 1.28],
    ])
      b.box(0.07, 0.1, 0.03, u, v, -0.145, {c: WARM, glow: true})
    // the clock tower, taller than everything
    b.at(1.83, 0, -0.16, 0, () => {
      b.chamfer(0.5, 2.2, 0.12, 0, 1.85, 0, {c: ['#6e2a3c', '#b0503c'], r: 0.03})
      for (const s of [-1, 1]) b.box(0.07, 2.2, 0.15, s * 0.23, 1.85, 0, {c: [GO2, '#d8923a']})
      b.slab([[-0.42, 0.62], [0.42, 0.62], [0.3, 0.95], [-0.3, 0.95]], 0.14, 0, 0, 0, {c: ['#4a1f3c', '#8a3a3c'], bevel: 0.015})
      b.slab([[-0.12, 0.64], [0.12, 0.64], [0.12, 0.9], [0, 1.02], [-0.12, 0.9]], 0.03, 0, 0, -0.085, {c: WARM, glow: true})
      for (let i = 0; i < 3; i++) b.box(0.14, 0.24, 0.03, 0, 1.35 + i * 0.36, -0.07, {c: i === 1 ? '#3a1c44' : WARM, glow: i !== 1})
      b.chamfer(0.72, 0.66, 0.16, 0, 2.62, -0.01, {c: ['#7a2c3c', '#c8603e'], r: 0.04})
      b.cyl(0.27, 0.05, 0, 2.62, -0.1, {c: '#ffe9b0', n: 20, rx: PI / 2, glow: true})
      b.ring(0.28, 0.035, 0, 2.62, -0.12, {c: [GO2, GO], n: 20, m: 5})
      for (let i = 0; i < 8; i++) {
        const t = (i * PI) / 4
        b.box(0.02, 0.05, 0.02, 0.21 * sin(t), 2.62 + 0.21 * cos(t), -0.135, {c: INK, rz: -t})
      }
      b.bar([[0, 2.62, -0.14], [0.1, 2.76, -0.14]], 0.016, {c: INK, n: 4})
      b.bar([[0, 2.62, -0.14], [-0.04, 2.43, -0.14]], 0.013, {c: INK, n: 4})
      b.slab([[-0.46, 0], [0.46, 0], [0.1, 0.42], [0, 0.62], [-0.1, 0.42]], 0.14, 0, 2.95, 0, {c: [TE1, TE], bevel: 0.015})
      b.ball(0.05, 0, 3.56, -0.02, {c: GO, detail: 1})
    })
    // signal lamps for stars, hung on one long wire
    b.bar([[0.04, 3.42, -0.1], [0.7, 3.02, -0.12], [1.25, 3.2, -0.12]], 0.012, {c: GO2, n: 4})
    for (const [u, v, r, c] of [
      [0.22, 3.27, 0.1, WARM],
      [0.66, 3.0, 0.13, '#ff7a5a'],
      [1.08, 3.13, 0.09, '#8effe6'],
      [0.34, 2.72, 0.06, CREAM],
      [1.2, 2.62, 0.07, WARM],
      [0.86, 2.42, 0.05, CREAM],
      [0.14, 2.3, 0.06, '#8effe6'],
      [2.42, 3.3, 0.07, CREAM],
      [2.38, 2.5, 0.05, WARM],
      [1.35, 3.5, 0.05, CREAM],
    ]) {
      b.slab(starOutline(r), 0.03, u, v, -0.12, {c, glow: true})
      if (r > 0.08) b.ring(r * 1.18, 0.014, u, v, -0.12, {c: GO, n: 14, m: 4})
    }
    // ground and two tracks that cross
    b.slab([[0, 0], [w, 0], [w, 0.98], [1.4, 1.06], [0, 1.0]], 0.05, 0, 0, -0.13, {c: ['#241640', '#46296a']})
    for (const s of [-1, 1])
      b.bar(
        [[0.62 + s * 0.34, 0, -0.17], [0.92 + s * 0.07, 1.04, -0.17]],
        t => 0.03 - 0.016 * t,
        {c: '#d8c8f0', n: 4, smooth: false},
      )
    for (let i = 0; i < 7; i++) {
      const t = (i / 7) ** 0.8
      b.box(0.86 * (1 - t * 0.78), 0.05 * (1 - t * 0.6), 0.03, 0.62 + 0.3 * t, 0.05 + 0.95 * t, -0.155, {c: ['#5a2c30', '#8a4a38']})
    }
    b.bar([[1.2, 0.13, -0.17], [w, 0.3, -0.17]], 0.02, {c: '#d8c8f0', n: 4})
    b.bar([[1.24, 0.02, -0.17], [w, 0.19, -0.17]], 0.02, {c: '#d8c8f0', n: 4})
    // the near engine, head on: round nose, wide lamp, two buffers
    b.at(0.66, 0.2, -0.2, 0, () => {
      b.chamfer(0.78, 0.3, 0.2, 0, 0.22, 0, {c: ['#7a1c3c', PINK], r: 0.04})
      b.cyl(0.35, 0.2, 0, 0.62, -0.02, {c: [TE1, '#2ab4b0'], n: 16, rx: PI / 2})
      b.ring(0.34, 0.035, 0, 0.62, -0.13, {c: [GO2, GO], n: 18, m: 5})
      b.cyl(0.15, 0.06, 0, 0.66, -0.14, {c: '#fff4c8', n: 12, rx: PI / 2, glow: true})
      b.ring(0.16, 0.03, 0, 0.66, -0.16, {c: GO, n: 14, m: 5})
      b.lathe([[0.09, 0], [0.08, 0.2], [0.15, 0.3], [0.13, 0.34]], 0, 0.94, 0, {c: ['#5a1f2c', OR], n: 9})
      b.slab([[-0.42, 0], [0.42, 0], [0.3, 0.2], [-0.3, 0.2]], 0.08, 0, -0.1, -0.06, {c: [GO2, GO]})
      for (const s of [-1, 1]) {
        b.cyl(0.08, 0.1, s * 0.27, 0.2, -0.13, {c: [GO2, GO], n: 9, rx: PI / 2})
        b.ball(0.045, s * 0.27, 0.44, -0.13, {c: '#ff5a6a', glow: true, detail: 1})
      }
    })
    for (const [u, v, r] of [[0.74, 1.62, 0.12], [0.86, 1.8, 0.16], [0.7, 1.98, 0.13], [0.92, 2.12, 0.1]])
      b.ball(r, u, v, -0.16, {c: ['#b07aa8', '#ffd8c0'], detail: 1, s: [1.2, 0.8, 0.35]})
    // the far engine, side on, pulls two trucks out of the picture
    b.at(1.66, 0.22, -0.19, 0, () => {
      b.chamfer(0.42, 0.2, 0.1, 0, 0.16, 0, {c: ['#8a4a1c', GO], r: 0.03})
      b.box(0.2, 0.26, 0.1, 0.16, 0.34, 0, {c: ['#7a1c3c', PINK]})
      b.box(0.1, 0.1, 0.03, 0.16, 0.38, -0.06, {c: WARM, glow: true})
      b.cyl(0.04, 0.16, -0.13, 0.32, 0, {c: OR, n: 7})
      for (const u of [-0.13, 0.04, 0.18]) b.cyl(0.065, 0.04, u, 0.05, -0.05, {c: '#d8c8f0', n: 9, rx: PI / 2})
      b.chamfer(0.34, 0.2, 0.1, 0.5, 0.2, 0, {c: [TE1, TE], r: 0.02})
      b.chamfer(0.1, 0.12, 0.08, 0.44, 0.36, 0, {c: OR, r: 0.02})
      b.chamfer(0.12, 0.09, 0.08, 0.57, 0.35, 0, {c: '#9a5ad0', r: 0.02})
      for (const u of [0.4, 0.6]) b.cyl(0.05, 0.04, u, 0.07, -0.05, {c: '#d8c8f0', n: 8, rx: PI / 2})
    })
    // frame, with a lamp rail above
    for (const s of [0, 1]) b.chamfer(0.13, H + 0.1, 0.26, s ? w : 0, H / 2, -0.12, {c: [TE1, TE], r: 0.03})
    b.chamfer(w + 0.2, 0.16, 0.32, w / 2, H + 0.02, -0.14, {c: [GO2, GO], r: 0.03})
    b.chamfer(w + 0.2, 0.14, 0.3, w / 2, -0.0, -0.14, {c: [GO2, GO], r: 0.03})
    for (const u of [0.5, w / 2, w - 0.5]) {
      b.bar([[u, H, -0.28], [u, H + 0.02, -0.5], [u, H - 0.1, -0.54]], 0.022, {c: GO2, n: 5})
      b.lathe([[0.05, 0.06], [0.13, -0.05]], u, H - 0.14, -0.54, {c: [GO2, GO], n: 9})
      b.ball(0.05, u, H - 0.2, -0.54, {c: '#fff0b8', glow: true, detail: 1})
    }
  })
}

// ---------- The line map: one line through every land, from the Attic down to the lake. ----------
const MAP = {x: 12.58, z: 79.55, y: 2.42}
const ROWS = [
  [LEVELS[2], 2, '#b79af0', ['Orchard Trail', 'Paper Lane', 'Cloud Garden']],
  [LEVELS[1], 1, '#ff7a5a', ['Collectors’ Quarter', 'The Midway', 'Clockwork Garden', 'Canopy Market']],
  [LEVELS[0], 0, '#3ad0c4', ['The Diggings', 'The Switchyard', 'Tide Court', 'Pipe Row', 'Star Post']],
  ['Outside', -1, '#f0b02e', ['Lake shore', 'Great Wheel']],
] // guests read this map: no crew floors on it
const stopU = (r, i) => {
    const n = ROWS[r][3].length
    return n === 5 ? -2.45 + i * 1.3 : n === 4 ? -1.95 + i * 1.42 : n === 3 ? -1.4 + i * 1.6 : -0.7 + i * 1.7
  },
  stopY = r => 0.98 - r * 0.66

function linemap(b) {
  b.at(MAP.x, MAP.y, MAP.z, PI / 2, () => {
    b.chamfer(7.1, 2.95, 0.12, 0, 0, 0, {c: ['#5a1f2c', OR2], r: 0.04})
    b.chamfer(6.86, 2.72, 0.08, 0, 0, -0.05, {c: ['#141c44', '#22306c'], r: 0.03})
    for (const s of [-1, 1]) {
      b.box(6.98, 0.07, 0.12, 0, s * 1.4, -0.05, {c: [GO2, GO]})
      b.box(0.07, 2.8, 0.12, s * 3.47, 0, -0.05, {c: [GO2, GO]})
      for (const q of [-1, 1]) b.cyl(0.09, 0.06, s * 3.36, q * 1.28, -0.11, {c: GO, n: 8, rx: PI / 2})
    }
    // one line all the way: right end of a row turns into the row below, then back again
    for (let r = 0; r < 4; r++) {
      const n = ROWS[r][3].length,
        y = stopY(r),
        a = stopU(r, 0),
        e = stopU(r, n - 1),
        c = ROWS[r][2]
      b.bar([[a, y, -0.12], [e, y, -0.12]], 0.05, {c, n: 6})
      if (r < 3) {
        const right = r % 2 === 0,
          u0 = right ? e : a,
          m = ROWS[r + 1][3].length,
          u1 = stopU(r + 1, right ? m - 1 : 0),
          k = right ? Math.max(u0, u1) + 0.42 : Math.min(u0, u1) - 0.42
        b.bar(
          [
            [u0, y, -0.12],
            [k - (right ? 0.2 : -0.2), y, -0.12],
            [k, y - 0.2, -0.12],
            [k, stopY(r + 1) + 0.2, -0.12],
            [k - (right ? 0.2 : -0.2), stopY(r + 1), -0.12],
            [u1, stopY(r + 1), -0.12],
          ],
          0.05,
          {c: mix(c, ROWS[r + 1][2], 0.5), n: 6, smooth: false},
        )
      }
      for (let i = 0; i < n; i++) {
        const u = stopU(r, i),
          here = ROWS[r][3][i] === 'The Switchyard'
        b.cyl(0.13, 0.05, u, y, -0.15, {c: CREAM, n: 14, rx: PI / 2})
        b.cyl(0.075, 0.05, u, y, -0.17, {c: here ? PINK : mix(c, '#141c44', 0.45), n: 12, rx: PI / 2, glow: here})
        if (here) {
          b.ring(0.21, 0.03, u, y, -0.15, {c: WARM, n: 18, m: 5, glow: true})
          b.slab(starOutline(0.1), 0.03, u, y + 0.34, -0.12, {c: WARM, glow: true})
        }
      }
    }
    // a train on the line, and lamps over the board
    b.at(stopU(2, 2) - 0.62, stopY(2) + 0.0, -0.2, 0, () => {
      for (let i = 0; i < 3; i++) b.chamfer(0.18, 0.13, 0.08, i * 0.2, 0, 0, {c: i ? [TE1, TE] : ['#7a1c3c', PINK], r: 0.02})
    })
    b.box(6.2, 0.1, 0.16, 0, 1.62, -0.3, {c: [TE1, TE], bevel: 0.02})
    b.box(6.0, 0.03, 0.1, 0, 1.56, -0.3, {c: WARM, glow: true})
    for (const u of [-2.7, 0, 2.7])
      b.bar([[u, 1.42, -0.05], [u, 1.62, -0.3]], 0.025, {c: GO, n: 5})
    // boarded foot and a ledge to lean on while you read
    for (let i = 0; i < 17; i++)
      b.box(0.4, 0.66, 0.05, -3.36 + i * 0.42, -1.92, -0.02, {c: i % 2 ? ['#5a2430', '#a04a34'] : ['#64283a', '#b8583a'], bevel: 0.015})
    b.chamfer(7.1, 0.08, 0.2, 0, -1.54, -0.08, {c: [TE1, TE], r: 0.025})
  })
}

function mapWords() {
  ctx.group('signs0')
  const X = MAP.x + 0.2,
    E = PI / 2
  ROWS.forEach(([floor, , c, stops], r) => {
    const y = MAP.y + stopY(r)
    stops.forEach((s, i) =>
      ctx.sign(s, X, y - 0.27, MAP.z + stopU(r, i), 1.22, 0.21, '#1b2658', E, s === 'The Switchyard' ? '#ffe39a' : '#fff0d0'),
    )
    ctx.sign(floor, X, y + (r === 3 ? 0 : 0.27), MAP.z + (r === 3 ? -2.6 : -3.0), 0.72, 0.2, mix(c, '#141c44', 0.3), E, '#fff6e0')
  })
  ctx.sign('You are here', X, MAP.y + stopY(2) + 0.27, MAP.z + stopU(2, 1) + 0.62, 0.9, 0.17, '#8a1f58', E, '#fff0d0')
  ctx.sign('The whole Wheel on one line', X, MAP.y + stopY(3) - 0.02, MAP.z + 2.3, 1.95, 0.28, '#5a1f2c', E, '#ffe39a')
}

// ---------- Three lit boxes behind the round openings of the canyon's east cliff. u is minus z, front is -z. ----------
const BOXES = [[-61.6, 6.4, 2.5, 1.75], [-66.8, 6.9, 1.5, 1.25], [-80.4, 5.6, 2.3, 2.3]]
const FRONT = -0.95,
  BACK = 0.13

// An opaque bowl: a ring of wall running back from the collar, and a back plate with a coloured sky.
function shell(b, a, h, side, back) {
  const n = 24,
    P = k => [a * 1.06 * cos((k * tau) / n), h * 1.06 * sin((k * tau) / n)],
    Q = k => [a * 0.94 * cos((k * tau) / n), h * 0.94 * sin((k * tau) / n)]
  for (let k = 0; k < n; k++) {
    const [p, q] = P(k),
      [r, s] = P(k + 1),
      [t, u] = Q(k),
      [v, w] = Q(k + 1),
      c = mix(side[0], side[1], 0.5 + 0.5 * sin(((k + 0.5) * tau) / n))
    b.tri([p, q, FRONT], [v, w, BACK], [t, u, BACK], {c})
    b.tri([p, q, FRONT], [r, s, FRONT], [v, w, BACK], {c})
    b.tri([0, -h * 0.1, BACK], [t, u, BACK], [v, w, BACK], {c: mix(back[0], back[1], 0.5 + 0.5 * sin(((k + 0.5) * tau) / n))})
  }
}

function nestbox(b, a, h) {
  shell(b, a, h, ['#4a1c4e', '#2a1c5c'], ['#e0663e', '#3a2478'])
  b.cyl(0.5, 0.04, 0.95, 0.45, BACK - 0.06, {c: '#ffe9b0', n: 20, rx: PI / 2, glow: true})
  for (const [u, v, r] of [[-1.5, 0.75, 0.09], [-0.7, 1.15, 0.07], [0.1, 0.95, 0.06], [1.7, 0.75, 0.07], [-1.05, 0.35, 0.05]])
    b.slab(starOutline(r), 0.02, u, v, BACK - 0.05, {c: WARM, glow: true})
  // floor of rock, then the nest: three rings of crossed sticks
  b.slab(
    [[-2.2, -1.3], [2.2, -1.3], [2.25, -0.62], [1.3, -0.5], [-0.4, -0.68], [-1.6, -0.5], [-2.25, -0.7]],
    0.7,
    0,
    0,
    -0.32,
    {c: ['#6e2c2a', '#d4683d']},
  )
  for (let i = 0; i < 38; i++) {
    const t = i * 2.4,
      l = i % 3,
      r = 1.12 + 0.12 * l,
      x = -0.35 + r * cos(t),
      z = -0.42 + 0.42 * sin(t),
      y = -0.48 + 0.17 * l
    b.bar(
      [
        [x + 0.34 * sin(t), y - 0.05 + 0.09 * randomAt2(i), z - 0.1 * cos(t)],
        [x - 0.34 * sin(t), y + 0.07 + 0.09 * randomAt2(i, 2), z + 0.1 * cos(t)],
      ],
      0.032 + 0.012 * (i % 2),
      {c: [['#5a2c30', '#a0643c'], ['#7a4030', '#c88a4a'], ['#4a2440', '#8a4a58']][i % 3], n: 4},
    )
  }
  for (let i = 0; i < 6; i++)
    b.bar(
      [[-1.5 + i * 0.46, -0.2, -0.78], [-1.55 + i * 0.47, 0.02 + 0.1 * (i % 2), -0.86]],
      t => 0.05 * (1 - t * 0.8),
      {c: i % 2 ? [TE1, '#8effe6'] : ['#7a1c5c', '#ff9ad0'], n: 4, smooth: false},
    )
  // three round sleepers, the smallest tucked in front; crests, no beaks
  for (const [u, v, r, c] of SLEEP) {
    b.ball(r, u, v, -0.42, {c, detail: 2, s: [1.1, 1, 0.7]})
    for (let k = -1; k <= 1; k++)
      b.bar(
        [[u + k * 0.09, v + r * 0.85, -0.42], [u + k * 0.2, v + r * (1.3 + 0.2 * (k === 0)), -0.5]],
        t => 0.05 * (1 - t * 0.85),
        {c: [c[1], WARM], n: 5, smooth: false},
      )
    for (const s of [-1, 1])
      b.ball(r * 0.24, u + s * r * 0.42, v + r * 0.12, -0.42 - r * 0.58, {c: mix(c[0], '#1a0f2c', 0.45), detail: 1, s: [1.1, 1, 0.4]})
  }
}
const SLEEP = [
  [-1.0, 0.08, 0.42, ['#3a2478', '#8a5ae0']],
  [0.08, 0.16, 0.5, ['#0d5257', '#3ad0c4']],
  [-0.5, -0.12, 0.28, ['#a83a5c', '#ff9a8a']],
]

function garage(b, a, h) {
  shell(b, a, h, ['#3a1c44', '#5a2a5c'], ['#a8503a', '#5a2a5c'])
  for (let i = 0; i < 7; i++)
    b.box(0.38, 1.9, 0.03, -1.17 + i * 0.39, -0.05, BACK - 0.05, {c: i % 2 ? ['#8a3a34', '#c8683e'] : ['#943f38', '#d87a48']})
  b.box(2.7, 0.35, 1.0, 0, -1.08, -0.38, {c: ['#3a2440', '#6a4468']})
  for (let i = 0; i < 8; i++) b.box(0.17, 0.05, 0.04, -1.1 + i * 0.31, -0.925, -0.87, {c: i % 2 ? GO : INK, rz: 0})
  // shelf of tins, three spare wheels and a spanner rail
  b.box(1.1, 0.05, 0.2, -0.62, 0.52, 0.03, {c: [GO2, GO]})
  for (let i = 0; i < 5; i++) b.cyl(0.065, 0.17, -1.05 + i * 0.21, 0.63, 0.03, {c: [PINK, TE, WARM, OR, '#9a7ae8'][i], n: 7})
  for (const [u, v, c] of [[0.62, 0.5, PINK], [1.02, 0.32, TE], [0.68, 0.08, GO]]) {
    b.ring(0.13, 0.05, u, v, 0.05, {c: '#2a2440', n: 12, m: 5})
    b.cyl(0.07, 0.05, u, v, 0.03, {c, n: 8, rx: PI / 2})
  }
  b.box(0.7, 0.05, 0.05, -0.75, 0.28, 0.08, {c: TE1})
  for (let i = 0; i < 4; i++)
    b.bar([[-1.0 + i * 0.17, 0.28, 0.05], [-1.0 + i * 0.17, 0.05 + 0.04 * (i % 2), 0.05]], 0.018, {c: '#d8c8f0', n: 4})
  // two posts lift a crawler; a pair of boots sticks out under it
  for (const s of [-1, 1]) {
    b.box(0.1, 1.0, 0.12, s * 0.72, -0.42, -0.35, {c: [TE1, TE]})
    b.box(0.5, 0.05, 0.1, s * 0.5, -0.42, -0.35, {c: GO})
  }
  b.at(0, -0.22, -0.4, 0, () => {
    b.chamfer(1.0, 0.18, 0.42, 0, 0, 0, {c: [OR2, OR], r: 0.05})
    b.chamfer(0.5, 0.2, 0.36, -0.05, 0.18, 0, {c: ['#0d5257', '#8effe6'], r: 0.06})
    b.cyl(0.05, 0.03, 0.51, 0.02, -0.12, {c: WARM, glow: true, n: 8, rz: PI / 2})
    for (const s of [-1, 1]) {
      b.cyl(0.16, 0.12, s * 0.34, -0.1, -0.2, {c: '#2a2440', n: 10, rx: PI / 2})
      b.cyl(0.08, 0.14, s * 0.34, -0.1, -0.21, {c: GO, n: 7, rx: PI / 2})
    }
  })
  for (const s of [-1, 1]) {
    b.chamfer(0.11, 0.2, 0.12, 0.12 + s * 0.08, -0.8, -0.7, {c: ['#5a1f2c', '#e0664e'], r: 0.03})
    b.box(0.12, 0.04, 0.14, 0.12 + s * 0.08, -0.7, -0.76, {c: CREAM})
  }
  // the one lamp
  b.bar([[-0.1, h * 0.93, -0.4], [-0.1, 0.86, -0.4]], 0.018, {c: GO, n: 4})
  b.lathe([[0.05, 0.14], [0.26, -0.02], [0.24, -0.05]], -0.1, 0.76, -0.4, {c: [TE1, TE], n: 12})
  b.ball(0.1, -0.1, 0.72, -0.4, {c: '#fff0b8', glow: true, detail: 1})
}

function moss(b, a, h) {
  shell(b, a, h, ['#0d3a4c', '#1a6a78'], ['#0f5a62', '#7ae0c0'])
  const ledge = (u, y, w, d, s, c) => {
    const p = []
    for (let i = 0; i < 9; i++) {
      const t = (i * tau) / 9
      p.push([w * cos(t) * (0.85 + 0.3 * randomAt2(i, s)), d * sin(t) * (0.8 + 0.35 * randomAt2(i, s + 4))])
    }
    b.slab(p, 0.22, u, y, -0.32, {c, s: [1, 1, 1], rx: PI / 2})
  }
  // stepped rock with a dark cleft where the water comes out
  ledge(0, 1.62, 1.35, 0.42, 1, ['#2a5a6a', '#3f8a8a'])
  ledge(-1.25, 0.55, 0.8, 0.42, 2, ['#2a4a6a', '#3a7a86'])
  ledge(1.3, 0.15, 0.85, 0.42, 3, ['#24506a', '#3a8090'])
  ledge(-0.95, -0.75, 1.0, 0.42, 5, ['#22466a', '#35708a'])
  ledge(1.05, -1.05, 1.05, 0.42, 6, ['#22466a', '#35708a'])
  b.slab([[-2, -2.2], [2, -2.2], [2.1, -1.62], [-2.1, -1.62]], 0.95, 0, 0, -0.38, {c: ['#1c3a5c', '#2a5a74']})
  // cushions of moss that light the hollow
  for (let i = 0; i < 30; i++) {
    const g = i % 5,
      [u, y, w] = [[0, 1.74, 1.15], [-1.25, 0.67, 0.68], [1.3, 0.27, 0.72], [-0.95, -0.63, 0.85], [1.05, -0.93, 0.9]][g],
      t = randomAt2(i, 3) * 2 - 1
    if (g === 0 && Math.abs(t) < 0.3) continue
    const lit = i % 3 === 0
    b.ball(0.1 + 0.09 * randomAt2(i, 7), u + t * w, y, -0.55 - 0.18 * randomAt2(i, 5) + 0.3 * (i % 2), {
      c: lit ? ['#6af0a0', '#d8ffb0'][i % 2] : ['#1d7a5a', '#7ae07a'],
      glow: lit,
      detail: 1,
      s: [1.4, 0.62, 1],
    })
  }
  for (const [u, y, l] of [[-1.6, 1.55, 0.5], [-1.05, 1.6, 0.32], [1.2, 1.6, 0.45], [1.6, 1.4, 0.3]])
    b.bar(
      [[u, y, -0.45], [u + 0.05, y - l, -0.5]],
      t => 0.035 * (1 - t * 0.7),
      {c: ['#2ab07a', '#c8ff9a'], n: 4, smooth: false},
    )
  // glass caps on thin stems by the pool
  for (const [u, y, s] of [[-1.35, -0.62, 1], [-1.05, -0.62, 0.7], [1.45, -0.92, 1.1], [1.75, 0.3, 0.7]]) {
    b.bar([[u, y, -0.68], [u + 0.04, y + 0.3 * s, -0.7]], 0.025 * s, {c: CREAM, n: 5})
    b.lathe(
      [[0.15 * s, 0], [0.11 * s, 0.08 * s], [0.001, 0.13 * s]],
      u + 0.04,
      y + 0.28 * s,
      -0.7,
      {c: ['#c88aff', '#ffd0f4'], glow: true, n: 9},
    )
  }
}

function boxes(b) {
  b.at(40.1, 0, 0, -PI / 2, () => BOXES.forEach(([u, y, a, h], i) => b.at(u, y, 0, 0, () => [nestbox, garage, moss][i](b, a, h))))
}

// ---------- Marks that feet and chairs leave ----------
const blob = (b, x, y, z, r, c, s = 0, o = {}) => {
  const n = 9,
    P = i => {
      const t = (i * tau) / n,
        q = r * (0.72 + 0.5 * randomAt2(i % n, s))
      return [x + q * cos(t), y, z + q * sin(t)]
    }
  for (let i = 0; i < n; i++) b.tri([x, y, z], P(i), P(i + 1), {c, ...o})
}

function marks(b) {
  // Game Night: each stool has been pushed back a hundred times
  for (let i = 0; i < 6; i++) {
    const t = (i * tau) / 6 + 0.5
    for (let k = 0; k < 3; k++) {
      const d = 0.12 * (k - 1) + 0.05 * randomAt2(i, k),
        r0 = 1.86 + 0.1 * k,
        n = 5
      for (let j = 0; j < n; j++) {
        const q0 = t + d + ((0.05 * j) / n) * (k - 1),
          q1 = t + d + ((0.05 * (j + 1)) / n) * (k - 1),
          a = r0 + (0.42 * j) / n,
          c = r0 + (0.42 * (j + 1)) / n,
          w = j === 0 || j === n - 1 ? 0.012 : 0.024
        const P = (r, q, s) => [0.2 + r * cos(q) - s * sin(q), SCUFF, 78.6 + r * sin(q) + s * cos(q)]
        b.tri(P(a, q0, -w), P(c, q1, -w), P(c, q1, w), {c: '#9a78c8'})
        b.tri(P(a, q0, -w), P(c, q1, w), P(a, q0, w), {c: '#9a78c8'})
      }
    }
  }
  // Tumble Grove: the tops everyone climbs are rubbed pale
  for (const [x, y, z, r, c, s] of [
    [30.25, 0.249, 30.05, 0.38, '#f0a890', 1],
    [30.0, 0.254, 31.75, 0.3, '#7fbcae', 2],
    [31.95, 0.262, 32.15, 0.22, '#ffdf98', 3],
    [32.35, 0.22, 30.65, 0.3, '#fbe6bc', 4],
    [27.65, 0.447, 27.15, 0.2, '#c8e8c8', 5],
    [32.85, 0.447, 27.15, 0.2, '#ffd0b0', 6],
  ])
    blob(b, x, y, z, r, c, s)
  // Bright Street: the line people take between the lift and the Diggings, polished smooth
  const L = [[7.6, 54.5], [5.4, 54.35], [3.2, 54.6], [1, 54.3], [-1.2, 54.55], [-3.4, 54.25], [-5.6, 54.45], [-7.8, 54.2]]
  for (const [k, w] of [[0, 0.62], [1, 0.4], [2, 0.2]])
    for (let i = 0; i + 1 < L.length; i++) {
      const [x0, z0] = L[i],
        [x1, z1] = L[i + 1],
        l = Math.hypot(x1 - x0, z1 - z0),
        nx = -(z1 - z0) / l,
        nz = (x1 - x0) / l,
        q = j => w * (j === 0 || j === L.length - 1 ? 0.25 : 0.8 + 0.4 * randomAt2(j, k)),
        y = 0.0985 + k * 0.001
      const A = [x0 + nx * q(i), y, z0 + nz * q(i)],
        B = [x0 - nx * q(i), y, z0 - nz * q(i)],
        C = [x1 - nx * q(i + 1), y, z1 - nz * q(i + 1)],
        D = [x1 + nx * q(i + 1), y, z1 + nz * q(i + 1)]
      b.tri(A, B, C, {c: '#8f7fc0', glass: true})
      b.tri(A, C, D, {c: '#8f7fc0', glass: true})
    }
}
const SCUFF = 0.099

// A small copy of the line map beside the door of every guest lift, with the floor you stand on lit.
function liftMaps() {
  const P = ctx.P?.cores ? ctx.P : ctx.D,
    W = 1.2,
    H = 0.66
  for (const c of P.cores || []) {
    const level = String(c.level),
      [x, z, w, d] = c.box,
      door = c.doors?.[0]
    if (c.kind !== 'lift' || x < -44 || !['0', '1', '2'].includes(level) || !door) continue
    const [nx, nz] = {S: [0, -1], N: [0, 1], E: [1, 0], W: [-1, 0]}[door],
      ang = Math.atan2(nx, -nz),
      wide = nx ? d : w,
      side = Math.max(0, wide / 2 - W / 2 - 0.06) - 0.44 // the plain panel between the door and the corner post
    const cx = x + w / 2 + nx * (w / 2 + 0.2),
      cz = z + d / 2 + nz * (d / 2 + 0.2),
      rx = -nz,
      rz = nx // to the reader's right
    board({
      key: `liftmap|${level}`,
      level,
      x: cx + rx * side,
      y: (P.levels || ctx.D.levels)[level] + 1.19,
      z: cz + rz * side,
      ang,
      p: {x: 0, y: 0, z: 0, w: W, h: H},
      bg: '#141c44',
      px: 520,
      draw: (g, cw, ch) => {
        const X = u => ((u + 3.4) / 6.8) * cw,
          Y = y => ((1.46 - y) / 2.84) * ch,
          line = (pts, col) => {
            g.strokeStyle = col
            g.lineWidth = ch * 0.022
            g.lineCap = g.lineJoin = 'round'
            g.beginPath()
            pts.forEach(([u, y], i) => (i ? g.lineTo(X(u), Y(y)) : g.moveTo(X(u), Y(y))))
            g.stroke()
          }
        g.fillStyle = '#141c44'
        g.fillRect(0, 0, cw, ch)
        g.strokeStyle = '#e2ac4f'
        g.lineWidth = ch * 0.02
        g.strokeRect(ch * 0.015, ch * 0.015, cw - ch * 0.03, ch - ch * 0.03)
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        ROWS.forEach(([floor, l, col, stops], r) => {
          const n = stops.length,
            y = stopY(r),
            a = stopU(r, 0),
            e = stopU(r, n - 1),
            mine = String(l) === level
          line([[a, y], [e, y]], col)
          if (r < 3) {
            const right = r % 2 === 0,
              u0 = right ? e : a,
              u1 = stopU(r + 1, right ? ROWS[r + 1][3].length - 1 : 0),
              k = right ? Math.max(u0, u1) + 0.42 : Math.min(u0, u1) - 0.42
            line([[u0, y], [k, y], [k, stopY(r + 1)], [u1, stopY(r + 1)]], col)
          }
          g.font = `700 ${Math.round(ch * 0.066)}px Fredoka,system-ui,sans-serif`
          g.fillStyle = mine ? '#ffe39a' : col
          g.fillText((mine ? '● You are here · ' : '') + floor, cw / 2, Y(y + 0.25))
          stops.forEach((s, i) => {
            const u = stopU(r, i)
            g.fillStyle = mine ? '#ffe39a' : '#fff0d0'
            g.beginPath()
            g.arc(X(u), Y(y), ch * (mine ? 0.024 : 0.017), 0, Math.PI * 2)
            g.fill()
            g.font = `600 ${Math.round(ch * 0.047)}px Fredoka,system-ui,sans-serif`
            g.fillText(s, X(u), Y(y - 0.17), cw / (n + 0.6))
          })
        })
      },
    })
  }
}

export function buildYardWallReliefs() {
  liftMaps()
  hero('Relay Works · night yard', 'shell0', freight)
  hero('Yard · line map', 'shell0', linemap)
  mapWords()
  hero('Canyon · cliff boxes', 'shell0', boxes)
  hero('Floors · scuffs and polish', 'shell0', marks)
  // water in the third box
  const [u, y] = BOXES[2],
    X = d => 40.1 + d
  fall({level: '0', from: [X(-0.42), y + 1.6, -u], to: [X(-0.52), y - 1.55, -u], w: 0.75, tone: 'spring', bow: 0.5})
  pool({
    level: '0',
    y: y - 1.58,
    outline: Array.from({length: 14}, (_, i) => [X(-0.42) + 0.44 * cos((i * tau) / 14), -u + 1.5 * sin((i * tau) / 14)]),
    tone: 'spring',
    flow: [-0.2, 0],
    foam: 0.14,
  })
  // eyes in the nest: two pairs that take turns to blink
  const [nu, ny] = BOXES[0],
    E = [0, 1].map(j =>
      mover('Canyon · nest eyes ' + j, 'shell0', 40.1, ny, -nu, -PI / 2, b => {
        for (const [a, v, r] of j ? [SLEEP[1]] : [SLEEP[0], SLEEP[2]])
          for (const s of [-1, 1]) {
            b.ball(r * 0.21, a + s * r * 0.42, v + r * 0.12, -0.42 - r * 0.68, {c: '#fff2b0', detail: 1, s: [1, 1, 0.4], glow: true})
            b.ball(r * 0.1, a + s * r * 0.42 + 0.02, v + r * 0.12, -0.42 - r * 0.78, {c: '#241040', detail: 1, s: [0.8, 1.3, 0.4]})
          }
      }),
    )
  every(t =>
    E.forEach((m, j) => {
      const p = (t + j * 1.7 + 2) % (4.3 + j * 1.6),
        k = p < 0.16 || (j && p > 0.34 && p < 0.48) ? 0.08 : 1
      m.scale.y = k
      m.position.y = ny + (1 - k) * (j ? 0.22 : 0.0)
    }),
  )
}
