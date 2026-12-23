// Twenty-four tiny prizes, about 12 cm, standing on y=0. The passport remembers them by their place in this list: add at the end only.
import {P, INK} from './touch-models.mjs'

const ring = (b, r, t, y, c, o = {}) => b.ring(r, t, 0, y, 0, {c, m: 4, n: 10, ...o})
export const PRIZES = [
  [
    'Tin moon',
    b => {
      for (let i = 0; i < 7; i++) {
        const a = 0.8 + i * 0.68
        b.ball(0.018 + 0.012 * Math.sin((i / 6) * Math.PI), 0.045 * Math.cos(a), 0.06 + 0.045 * Math.sin(a), 0, {c: P[1], detail: 0})
      }
    },
  ],
  [
    'Ring of rings',
    b => {
      ring(b, 0.045, 0.01, 0.055, P[2])
      ring(b, 0.03, 0.008, 0.055, P[4], {ry: 1.57})
    },
  ],
  [
    'Spinning top',
    b => {
      b.lathe([[0.001, 0], [0.05, 0.055], [0.012, 0.075], [0.01, 0.11], [0.001, 0.112]], 0, 0, 0, {c: P[4], n: 10})
      ring(b, 0.05, 0.006, 0.055, P[1], {rx: Math.PI / 2})
    },
  ],
  [
    'Lucky cube',
    b => {
      b.chamfer(0.08, 0.08, 0.08, 0, 0.04, 0, {c: P[7], r: 0.014})
      for (const [x, y] of [[-0.02, 0.06], [0, 0.04], [0.02, 0.02]])
        b.ball(0.008, x, y, -0.042, {c: INK, detail: 0})
    },
  ],
  [
    'Pocket bell',
    b => {
      b.lathe([[0.05, 0], [0.04, 0.02], [0.03, 0.065], [0.001, 0.085]], 0, 0, 0, {c: P[1], n: 10})
      b.ball(0.014, 0, 0.095, 0, {c: P[0], detail: 0})
    },
  ],
  [
    'Marble world',
    b => {
      b.cyl(0.035, 0.015, 0, 0.008, 0, {c: INK, n: 8})
      b.ball(0.045, 0, 0.06, 0, {c: P[6], detail: 1})
      ring(b, 0.065, 0.006, 0.06, P[1], {rx: 1.25})
    },
  ],
  [
    'Pop rocket',
    b => {
      b.lathe([[0.02, 0.02], [0.032, 0.05], [0.025, 0.1], [0.001, 0.13]], 0, 0, 0, {c: P[7], n: 8})
      for (const s of [-1, 1]) b.box(0.02, 0.04, 0.01, s * 0.035, 0.025, 0, {c: P[0], rz: s * 0.5})
      b.ball(0.012, 0, 0.075, -0.03, {c: P[6], detail: 0})
    },
  ],
  [
    'Paper skiff',
    b => {
      b.chamfer(0.11, 0.03, 0.045, 0, 0.015, 0, {c: P[0], r: 0.01})
      b.box(0.006, 0.09, 0.006, 0, 0.07, 0, {c: INK})
      b.tri([0.004, 0.11, 0], [0.05, 0.05, 0], [0.004, 0.045, 0], {c: P[7]})
      b.tri([0.004, 0.11, 0], [0.004, 0.045, 0], [0.05, 0.05, 0], {c: P[7]})
    },
  ],
  [
    'Dot cap',
    b => {
      b.cyl(0.02, 0.05, 0, 0.025, 0, {c: P[7], n: 8})
      b.lathe([[0.055, 0.045], [0.045, 0.075], [0.001, 0.095]], 0, 0, 0, {c: P[4], n: 10})
      for (const x of [-0.02, 0.022]) b.ball(0.01, x, 0.082, -0.022, {c: P[7], detail: 0})
    },
  ],
  [
    'Sea gem',
    b => {
      b.lathe([[0.001, 0], [0.05, 0.06], [0.03, 0.095], [0.001, 0.1]], 0, 0, 0, {c: P[2], n: 6})
    },
  ],
  [
    'Tiny key',
    b => {
      ring(b, 0.025, 0.009, 0.095, P[1])
      b.box(0.014, 0.07, 0.012, 0, 0.035, 0, {c: P[1]})
      for (const y of [0.008, 0.03]) b.box(0.026, 0.012, 0.012, 0.018, y, 0, {c: P[1]})
    },
  ],
  [
    'Three-note whistle',
    b => {
      for (let i = 0; i < 3; i++) b.cyl(0.014, 0.055 + i * 0.025, -0.03 + i * 0.03, (0.055 + i * 0.025) / 2, 0, {c: P[[2, 6, 3][i]], n: 7})
    },
  ],
  [
    'Little cup',
    b => {
      b.lathe(
        [[0.001, 0], [0.03, 0.005], [0.012, 0.02], [0.012, 0.045], [0.045, 0.06], [0.05, 0.1], [0.043, 0.1]],
        0,
        0,
        0,
        {c: P[1], n: 10},
      )
    },
  ],
  [
    'Party cone',
    b => {
      b.lathe([[0.055, 0], [0.001, 0.12]], 0, 0, 0, {c: P[3], n: 10})
      b.ball(0.015, 0, 0.125, 0, {c: P[1], detail: 0})
      ring(b, 0.04, 0.006, 0.035, P[7], {rx: Math.PI / 2})
    },
  ],
  [
    'Leaf charm',
    b => {
      b.ball(0.05, 0, 0.065, 0, {c: P[5], detail: 1, s: [0.62, 1, 0.18]})
      b.box(0.007, 0.09, 0.008, 0, 0.055, -0.008, {c: INK})
      b.box(0.008, 0.03, 0.008, 0, 0.01, 0, {c: P[5]})
    },
  ],
  [
    'Three-eyed pal',
    b => {
      b.ball(0.045, 0, 0.045, 0, {c: P[5], detail: 1})
      for (const x of [-0.025, 0, 0.025]) {
        b.ball(0.012, x, 0.07 + (x ? 0 : 0.012), -0.038, {c: P[7], detail: 0})
        b.ball(0.006, x, 0.07 + (x ? 0 : 0.012), -0.05, {c: INK, detail: 0})
      }
    },
  ],
  [
    'Curl shell',
    b => {
      for (let i = 0; i < 9; i++) {
        const a = i * 0.72,
          r = 0.05 - i * 0.005
        b.ball(0.028 - i * 0.0022, r * Math.cos(a), 0.06 + r * Math.sin(a), 0, {c: P[i % 2 ? 0 : 7], detail: 0})
      }
    },
  ],
  [
    'Comet',
    b => {
      b.ball(0.032, 0.025, 0.075, 0, {c: P[1], detail: 1})
      for (let i = 1; i < 5; i++) b.ball(0.024 - i * 0.004, 0.025 - i * 0.022, 0.075 - i * 0.015, 0, {c: P[0], detail: 0})
    },
  ],
  [
    'Toy drum',
    b => {
      b.cyl(0.048, 0.065, 0, 0.04, 0, {c: P[0], n: 10})
      for (const y of [0.008, 0.072]) ring(b, 0.048, 0.006, y, P[1], {rx: Math.PI / 2})
      b.cyl(0.043, 0.004, 0, 0.076, 0, {c: P[7], n: 10})
    },
  ],
  [
    'Sky kite',
    b => {
      const q = [[0, 0.125, 0], [0.045, 0.08, 0], [0, 0.02, 0], [-0.045, 0.08, 0]]
      for (const [i, c] of [[1, P[6]], [2, P[4]]]) {
        b.tri(q[0], q[i], q[i + 1], {c})
        b.tri(q[0], q[i + 1], q[i], {c})
      }
      b.ball(0.01, 0.012, 0.008, 0, {c: P[1], detail: 0})
    },
  ],
  [
    'Glow lantern',
    b => {
      for (const y of [0.008, 0.092]) b.cyl(0.032, 0.016, 0, y, 0, {c: INK, n: 8})
      b.cyl(0.04, 0.068, 0, 0.05, 0, {c: '#ffe29a', n: 8, glow: true})
      ring(b, 0.022, 0.005, 0.115, INK)
    },
  ],
  [
    'Mini wheel',
    b => {
      ring(b, 0.05, 0.008, 0.07, P[3])
      for (let i = 0; i < 3; i++) b.box(0.098, 0.006, 0.006, 0, 0.07, 0, {c: P[7], rz: i * 1.047})
      for (let i = 0; i < 6; i++) b.ball(0.012, 0.05 * Math.cos(i * 1.047), 0.07 + 0.05 * Math.sin(i * 1.047), 0, {c: P[i], detail: 0})
      for (const s of [-1, 1]) b.box(0.012, 0.075, 0.012, s * 0.022, 0.035, 0.012, {c: INK, rz: s * 0.5})
    },
  ],
  [
    'Nest of seeds',
    b => {
      ring(b, 0.04, 0.016, 0.016, '#c98a4a', {rx: Math.PI / 2})
      for (const [x, z, i] of [[-0.018, 0, 2], [0.018, -0.008, 4], [0, 0.018, 1]])
        b.ball(0.02, x, 0.035, z, {c: P[i], detail: 0})
    },
  ],
  [
    'Star badge',
    b => {
      b.cyl(0.012, 0.02, 0, 0.01, 0, {c: INK, n: 6})
      for (let i = 0; i < 5; i++) {
        const a = i * 1.2566,
          p = (r, d) => [r * Math.sin(a + d), 0.07 + r * Math.cos(a + d), 0],
          t = p(0.06, 0),
          l = p(0.025, -0.63),
          r = p(0.025, 0.63),
          c = [0, 0.07, -0.014]
        for (const f of [[c, t, l], [c, r, t], [t, c, l], [t, r, c]])
          b.tri(...f, {c: P[1]})
      }
    },
  ],
]
export const PRIZE_NAMES = PRIZES.map(p => p[0])
