// Game Night: a six-sided table under a lamp crown, a wall of puzzle pieces, and the dice that keep the door.
import {mix, PI, tau, sin, cos, define, place} from '../../core/prop-kit.mjs'
import {hero, lean} from '../../core/lean-builder-flat.mjs'
import {mover} from '../../motion/plan-mover.mjs'
import {LANDS} from '../../core/lands.mjs'
const VIO = '#6c1f7d',
  VIO2 = '#2a0f3d',
  PINK = '#f0469c',
  AQ = '#5ff0e0',
  GOLD = '#ffc23a',
  LIME = '#c9ff4a',
  BRASS = LANDS.midway.metal[0],
  CREAM = '#fff0d0',
  COL = [PINK, AQ, GOLD, LIME, '#8a5bff', '#ff8a3c']
const hex = (r, a = 0) => Array.from({length: 6}, (_, i) => [r * cos(a + (i * tau) / 6), r * sin(a + (i * tau) / 6)])
const pawn = (b, x, y, z, s, c) =>
  b.lathe(
    [[0.1, 0], [0.1, 0.03], [0.05, 0.07], [0.04, 0.17], [0.07, 0.2], [0.05, 0.24], [0.08, 0.31], [0.05, 0.4], [0.001, 0.42]],
    x,
    y,
    z,
    {c: [mix(c, '#1a0a2c', 0.35), c], n: 8, s},
  )
const die = (b, x, y, z, r, c, ry = 0, rz = 0) => {
  b.at(x, y, z, ry, () => {
    b.chamfer(r, r, r, 0, 0, 0, {c: [mix(c, '#1a0a2c', 0.3), c], r: r * 0.12, rz})
    const d = r * 0.505
    for (const [u, v] of [[-0.25, -0.25], [0.25, 0.25], [0, 0], [-0.25, 0.25], [0.25, -0.25]])
      b.cyl(r * 0.085, 0.02, u * r, v * r, -d, {c: CREAM, n: 8, rx: PI / 2})
    for (const u of [-0.25, 0, 0.25]) b.cyl(r * 0.085, 0.02, u * r, d, u * r, {c: CREAM, n: 8})
  })
}

function table(b) {
  b.at(0.2, 0.08, 78.6, 0, () => {
    b.lathe(
      [[0.9, 0], [0.95, 0.12], [0.62, 0.3], [0.55, 0.6], [1.15, 0.74], [1.2, 0.8], [1.16, 0.86], [0.001, 0.86]],
      0,
      0,
      0,
      {c: [VIO2, VIO], n: 6},
    )
    b.lathe([[1.22, 0.76], [1.24, 0.8], [1.22, 0.84]], 0, 0, 0, {c: PINK, n: 6, glow: true})
    b.lathe([[1.0, 0.13], [1.0, 0.17]], 0, 0, 0, {c: AQ, n: 6, glow: true})
    // tiles: a ring of six round one, twice
    const R = 0.21
    let k = 0
    for (let q = -2; q <= 2; q++)
      for (let r = -2; r <= 2; r++) {
        if (Math.abs(q + r) > 2) continue
        const x = R * 1.75 * (q + r / 2),
          z = R * 1.52 * r
        b.cyl(R * 0.96, 0.05 + 0.03 * ((q * 3 + r * 5 + 20) % 3), x, 0.89, z, {c: ['#3a1c5c', COL[(k++ * 5) % 6]], n: 6})
      }
    for (const [x, z, c, s] of [
      [0, 0, GOLD, 1.15],
      [0.37, 0.32, PINK, 0.9],
      [-0.55, 0.1, AQ, 0.9],
      [0.2, -0.6, LIME, 0.85],
      [-0.3, -0.35, '#ff8a3c', 0.8],
    ])
      pawn(b, x, 0.95, z, s, c)
    for (const [x, z] of [[-0.9, -0.35], [-0.82, 0.5], [0.85, 0.42]])
      for (let i = 0; i < 4; i++) b.cyl(0.13, 0.022, x + 0.01 * i, 0.875 + i * 0.024, z, {c: COL[(i + 1) % 6], n: 6, ry: i * 0.2})
    // lamp crown
    b.lathe([[1.0, 0], [1.06, 0.1], [0.75, 0.34], [0.2, 0.5]], 0, 3.2, 0, {c: [PINK, VIO], n: 6})
    b.lathe([[0.98, -0.02], [0.6, 0.06], [0.001, 0.08]], 0, 3.2, 0, {c: '#ffe0a8', n: 6, glow: true})
    b.bar([[0, 3.6, 0], [0, 4.7, 0]], 0.03, {c: BRASS, n: 6, smooth: false})
    b.around(
      6,
      i => {
        b.ball(0.07, 0, 3.18, -1.02, {c: COL[i], glow: true, detail: 0})
        b.slab(hex(0.16), 0.05, 0, 3.42, -0.8, {c: COL[(i + 2) % 6]})
      },
      tau / 12,
    )
  })
}
define('north_hexstool', b => {
  lean(b)
  b.lathe(
    [[0.22, 0], [0.2, 0.07], [0.1, 0.14], [0.1, 0.36], [0.24, 0.44], [0.25, 0.5], [0.22, 0.54], [0.001, 0.54]],
    0,
    0,
    0,
    {c: [VIO, PINK], n: 6},
  )
  b.lathe([[0.255, 0.45], [0.255, 0.48]], 0, 0, 0, {c: AQ, n: 6, glow: true})
})

function wall(b) {
  // Puzzle wall on the west side, pieces of one picture still to be found; faces east.
  b.at(-3.86, 0.08, 80.2, -PI / 2 + PI, () => {
    b.box(5.6, 4.3, 0.12, 0, 2.2, 0.06, {c: [VIO2, '#4a1a68']})
    const S = 0.62
    for (let j = 0; j < 6; j++)
      for (let i = 0; i < 9; i++) {
        const gap = (i * 7 + j * 4) % 11 === 0,
          x = (i - 4) * S,
          y = 0.75 + j * S,
          d = (i + j) % 2 ? 0.1 : 0.05,
          sun = Math.hypot(i - 5.5, j - 3.2),
          c = sun < 1.5 ? GOLD : sun < 2.6 ? '#ff8a3c' : j < 2 ? ((i + j) % 2 ? '#1f8f9c' : '#2fb8b0') : j < 3 ? PINK : '#6a3cc0'
        if (gap) {
          b.box(S * 0.7, S * 0.7, 0.02, x, y, -0.02, {c: '#1a0a2c'})
          continue
        }
        b.chamfer(S * 0.95, S * 0.95, d, x, y, -d / 2, {c: [mix(c, '#1a0a2c', 0.2), c], r: 0.03})
        if (i < 8) b.cyl(0.09, d + 0.02, x + S * 0.52, y, -d / 2, {c: mix(c, '#ffffff', 0.08), n: 8, rx: PI / 2})
        if (j < 5) b.cyl(0.09, d + 0.02, x, y + S * 0.52, -d / 2, {c: mix(c, '#1a0a2c', 0.12), n: 8, rx: PI / 2})
      }
    for (const s of [-1, 1]) b.box(0.1, 4.3, 0.22, s * 2.85, 2.2, -0.02, {c: BRASS})
    b.box(5.8, 0.1, 0.22, 0, 4.38, -0.02, {c: BRASS})
  })
}

function door(b) {
  // Two big dice and leaning cards make the way in from the lane; opening 3.6 m wide.
  b.at(-0.2, 0.08, 74.75, 0, () => {
    for (const s of [-1, 1]) {
      const x = s * (s < 0 ? 2.9 : 2.45)
      die(b, x, 0.62, 0, 1.12, s < 0 ? PINK : '#7a48d8', s * 0.18)
      die(b, x, 1.68, 0.02, 0.92, s < 0 ? GOLD : AQ, -s * 0.3)
      die(b, x, 2.52, 0.04, 0.72, s < 0 ? AQ : LIME, s * 0.35)
    }
    // fan of cards over the way
    for (let i = 0; i < 9; i++) {
      const t = (PI * (i + 0.5)) / 9,
        x = 2.25 * cos(t) - 0.2,
        y = 2.75 + 1.25 * sin(t)
      b.box(0.78, 1.05, 0.06, x, y, 0.02 * (i % 2) - 0.05, {c: i % 2 ? CREAM : COL[i % 6], rz: t - PI / 2, bevel: 0.02})
      b.slab(hex(0.2), 0.03, x, y, -0.12, {c: COL[(i + 3) % 6], rz: t})
    }
    b.bar(
      Array.from({length: 11}, (_, i) => {
        const t = (PI * i) / 10
        return [1.72 * cos(t) - 0.2, 2.5 + 0.86 * sin(t), -0.16]
      }),
      0.035,
      {c: AQ, n: 5, smooth: false, glow: true},
    )
  })
  for (const [x, z, r] of [[4.2, 75.4, 0.4], [4.35, 76, 0.28]])
    die(b, x, 0.08 + r / 2, z, r, COL[((z * 3) | 0) % 6], x)
}

export function buildGameRoom() {
  hero('Game Night · table', 'shell0', table)
  hero('Game Night · puzzle wall', 'shell0', wall)
  hero('Game Night · door', 'shell0', door)
  mover('Game Night · die a', 'shell0', 1.02, 1.03, 78.15, 0.4, b => die(b, 0, 0, 0, 0.15, LIME))
  mover('Game Night · die b', 'shell0', 1.18, 1.03, 78.4, 1, b => die(b, 0, 0, 0, 0.15, PINK))
  mover('Game Night · lamp star', 'shell0', 0.2, 3.02, 78.6, 0, b => {
    b.ring(1.3, 0.025, 0, 0, 0, {c: BRASS, n: 18, rx: PI / 2})
    b.around(6, i => {
      b.bar([[0, 0, -1.3], [0, -0.16, -1.3]], 0.01, {c: BRASS, n: 4})
      b.slab(
        Array.from({length: 10}, (_, k) => {
          const t = PI / 2 + (k * PI) / 5,
            r = k % 2 ? 0.06 : 0.13
          return [r * cos(t), r * sin(t)]
        }),
        0.03,
        0,
        -0.28,
        -1.3,
        {c: COL[i], glow: i % 2 === 0},
      )
    })
  })
  for (let i = 0; i < 6; i++) {
    const t = (i * tau) / 6 + 0.5
    if (i !== 4) place('north_hexstool', '0', 0.2 + 1.62 * cos(t), 0.08, 78.6 + 1.62 * sin(t), t)
  }
}
