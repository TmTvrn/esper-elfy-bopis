// Show control: one wall that shows the whole day, and the desk where somebody gives the go.
// The half ring runs from sunrise to midnight, and a sun on a long arm stands at the park's own hour. Round it every land has a
// window of its own. Below the horizon hang the cues: done, now, next. The GO button on the desk starts the Turn of the Tide.
// Local frame: the wall stands at z 0, x runs along it, the room lies in front (minus z) and opens onto the crew street.
import {parkHour} from '../../core/park-hour.mjs'
import {addTouchable} from '../../core/touchables.mjs'
import {fit} from '../../style/walls.mjs'
import {mix, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {board} from '../../style/signage.mjs'
import {turn, turnOn} from '../../motion/turn-of-the-tide.mjs'
import {cue} from '../../sound/index.mjs'
import {LANDS} from '../../core/lands.mjs'
import {crest} from '../../style/crests.mjs'
import {addMovingModel, addInstancedModel} from '../../core/place-model.mjs'
const NIGHT = '#191440',
  INDIGO = '#2c2468',
  VIOLET = '#54409c',
  INK = '#120f2c',
  GOLD = '#f0b95a',
  DIM = '#a8742f',
  CREAM = '#fff2d4',
  WARM = '#ffe4a6',
  CYAN = '#58e6e6',
  GREEN = '#74f59a',
  AMBER = '#ffb845',
  ROSE = '#ff6f91',
  ORANGE = '#ff9a52',
  STEEL = '#b7bfc7'
const F = 0.035,
  CY = 1.74,
  R0 = 0.86,
  R1 = 1.6,
  RW = 2.13,
  RB = 2.5
const RING = ['star', 'tide', 'pipe', 'dig', 'yard', 'orchard', 'market', 'clock', 'collect', 'midway', 'paper', 'cloud']
// two hours each, from six in the morning to midnight
const SKY = ['#e07f6c', '#e0b062', '#84b9d6', '#4fa3d4', '#3f8fc4', '#dba84e', '#de6f3c', '#6f3fa6', '#28247a']
const pol = (r, a) => [r * cos(a), CY + r * sin(a)]
const arc = (r, a0, a1, n) => Array.from({length: n + 1}, (_, i) => pol(r, a0 + ((a1 - a0) * i) / n))
const star = (r, k = 0.45, n = 5) =>
  Array.from({length: n * 2}, (_, i) => {
    const t = PI / 2 + (i * PI) / n,
      q = i % 2 ? r * k : r
    return [q * cos(t), q * sin(t)]
  })
/** Where the arm points at an hour. Between midnight and six it swings back underneath. */
const angle = h => (h >= 6 ? PI - ((h - 6) / 18) * PI : (-h / 6) * PI)
const angleOf = i => PI - 0.13 - (i * (PI - 0.26)) / 11

// Seven cues of one day, drawn about 0.4 m wide.
const CUES = [
  b => {
    b.ring(0.15, 0.024, 0, 0.01, 0, {c: CREAM, arc: PI, n: 10, m: 4})
    for (const s of [-1, 1]) b.box(0.045, 0.16, 0.04, s * 0.15, -0.07, 0, {c: CREAM})
    b.ball(0.05, 0, -0.03, 0, {c: GOLD, glow: true, detail: 1})
  },
  b => {
    b.cyl(0.13, 0.15, 0, -0.05, 0, {c: [ROSE, '#ffb98a'], n: 10})
    for (const y of [-0.125, 0.025]) b.ring(0.133, 0.016, 0, y, 0, {c: CREAM, n: 12, m: 4, rx: PI / 2})
    for (const s of [-1, 1]) {
      b.bar([[s * 0.04, 0.05, -0.05], [s * 0.15, 0.2, -0.05]], 0.014, {c: CREAM, n: 4})
      b.ball(0.03, s * 0.15, 0.2, -0.05, {c: GOLD, detail: 0})
    }
  },
  b => {
    const P = []
    for (let i = 0; i <= 10; i++) {
      const a = PI + (PI * i) / 10
      P.push([0.17 * cos(a), 0.05 + 0.21 * sin(a)])
    }
    P.push([0.13, 0.14], [0, 0.1], [-0.13, 0.14])
    b.slab(P, 0.05, 0, 0, 0, {c: ['#ffcf6a', CREAM]})
    for (const s of [-1, 1])
      b.slab([[-0.045, 0], [0, 0.035], [0.045, 0], [0, -0.02]], 0.02, s * 0.075, 0.02, -0.03, {c: INK})
    b.bar([[-0.08, -0.06, -0.03], [0, -0.11, -0.035], [0.08, -0.06, -0.03]], 0.014, {c: INK, n: 5})
  },
  b => {
    b.lathe(
      [[0.001, -0.16], [0.09, -0.1], [0.1, -0.03], [0.05, 0.08], [0.001, 0.2]],
      0,
      0,
      0,
      {c: ['#2bd3d6', '#d8fffb'], n: 8, glow: true},
    )
    for (const s of [-1, 1])
      b.bar([[s * 0.13, -0.13, 0], [s * 0.19, -0.03, 0], [s * 0.16, 0.08, 0]], 0.016, {c: CREAM, n: 5})
  },
  b => {
    b.lathe([[0.05, -0.15], [0.11, -0.08], [0.12, 0.02], [0.05, 0.11]], 0, 0, 0, {c: ['#ff8f3c', '#ffe08a'], n: 8, glow: true})
    b.cyl(0.06, 0.025, 0, 0.12, 0, {c: GOLD, n: 8})
    b.cyl(0.055, 0.025, 0, -0.16, 0, {c: GOLD, n: 8})
    b.ring(0.05, 0.01, 0, 0.17, 0, {c: GOLD, n: 10, m: 4})
    b.bar([[0, -0.17, 0], [0, -0.22, 0]], 0.01, {c: ROSE, n: 4})
  },
  b => {
    b.ball(0.13, 0, 0.05, 0, {c: ['#8d5cf0', '#d7a6ff'], detail: 2, s: [1, 1.12, 0.6]})
    b.lathe([[0.03, 0], [0.001, 0.03]], 0, -0.125, 0, {c: '#8d5cf0', n: 6})
    b.bar([[0, -0.12, 0], [0.03, -0.17, 0], [-0.02, -0.23, 0]], 0.009, {c: CREAM, n: 4})
  },
  b => {
    for (let i = 0; i < 9; i++) {
      const a = (i * tau) / 9,
        r = i % 2 ? 0.15 : 0.2
      b.bar(
        [[0.05 * cos(a), 0.05 * sin(a), 0], [r * cos(a), r * sin(a), 0]],
        t => 0.008 + 0.012 * t,
        {c: [GOLD, ROSE, CYAN][i % 3], n: 4, glow: true},
      )
      b.ball(0.024, r * cos(a), r * sin(a), 0, {c: CREAM, glow: true, detail: 0})
    }
    b.ball(0.035, 0, 0, 0, {c: CREAM, glow: true, detail: 0})
  },
]
const STATE = ['done', 'done', 'done', 'now', 'next', 'later', 'later']

function wall(b) {
  // the flat: a tall round head on a straight foot, with a sunburst behind it
  for (let i = 0; i < 15; i++) {
    const a = (PI * (i + 0.5)) / 15,
      w = 0.05
    b.slab([pol(RB - 0.1, a + w), pol(RB + (i % 2 ? 0.2 : 0.32), a), pol(RB - 0.1, a - w)], 0.06, 0, F, 0.1, {
      c: i % 2 ? [VIOLET, '#7a5fd0'] : [DIM, GOLD],
    })
  }
  b.slab([[-2.92, 0], [2.92, 0], [2.92, CY - 0.12], ...arc(RB, -0.0, PI, 30), [-2.92, CY - 0.12]], 0.12, 0, F, 0.05, {c: [NIGHT, INDIGO]})
  b.bar(
    arc(RB, 0, PI, 30).map(([x, y]) => [x, y + F, -0.03]),
    0.045,
    {c: GOLD, n: 6, smooth: false},
  )
  for (let i = 0; i <= 26; i++) {
    const [x, y] = pol(RB, (PI * i) / 26)
    b.ball(0.034, x, y + F, -0.085, {c: WARM, glow: true, detail: 0})
  }
  // the day, nine pieces of two hours
  SKY.forEach((c, i) => {
    const a = PI - (i * PI) / 9,
      e = PI - ((i + 1) * PI) / 9
    b.slab([...arc(R0, a, e, 3), ...arc(R1, e, a, 3)], 0.03, 0, F, -0.03, {c, glow: true})
    if (i)
      b.bar(
        [[...pol(R0, a)], [...pol(R1, a)]].map(([x, y]) => [x, y + F, -0.055]),
        0.014,
        {c: DIM, n: 4},
      )
  })
  for (const [r, w] of [[R0, 0.035], [R1, 0.04]])
    b.bar(
      arc(r, 0, PI, 24).map(([x, y]) => [x, y + F, -0.05]),
      w,
      {c: [DIM, GOLD], n: 6, smooth: false},
    )
  const on = (i, fn) => {
      const [x, y] = pol(1.24, PI - ((i + 0.5) * PI) / 9)
      b.at(x, y + F, -0.065, 0, () => fn())
    },
    S = (r, n) => {
      b.cyl(r, 0.03, 0, 0, 0, {c: CREAM, n: 12, rx: PI / 2, glow: true})
      for (let k = 0; k < n; k++) {
        const a = (k * tau) / n
        b.bar([[r * 1.35 * cos(a), r * 1.35 * sin(a), 0], [r * 1.9 * cos(a), r * 1.9 * sin(a), 0]], 0.014, {c: CREAM, n: 4, glow: true})
      }
    }
  const puff = (x, y, s) => {
    for (const [u, v, r] of [[-0.1, 0, 0.07], [0, 0.04, 0.09], [0.1, 0, 0.07]])
      b.ball(r * s, x + u * s, y + v * s, 0, {c: ['#c9dcec', '#ffffff'], detail: 1, s: [1, 0.85, 0.4]})
  }
  on(0, () => S(0.055, 6))
  on(1, () => puff(0, 0, 1))
  on(2, () => S(0.065, 8))
  on(3, () => {
    puff(0.02, 0.05, 0.8)
    puff(-0.04, -0.1, 0.6)
  })
  on(4, () => S(0.085, 10))
  on(5, () => puff(0, 0, 0.9))
  on(6, () => S(0.075, 8))
  on(7, () => {
    for (const [x, y, r] of [[-0.08, 0.07, 0.07], [0.09, -0.02, 0.05], [-0.02, -0.11, 0.04]])
      b.slab(star(r), 0.02, x, y, 0, {c: CREAM, glow: true})
  })
  on(8, () => {
    b.slab(
      [
        ...Array.from({length: 9}, (_, k) => {
          const a = 0.6 + (k * (tau - 1.7)) / 8
          return [0.12 * cos(a), 0.12 * sin(a)]
        }),
        ...Array.from({length: 7}, (_, k) => {
          const a = 0.6 + ((6 - k) * (tau - 1.7)) / 6
          return [0.045 + 0.085 * cos(a), 0.03 + 0.085 * sin(a)]
        }),
      ],
      0.03,
      0,
      0,
      0,
      {c: CREAM, glow: true},
    )
    b.slab(star(0.04), 0.02, 0.13, -0.09, 0, {c: CREAM, glow: true})
  })
  // inside the ring: the mountain with its wheel, and lights in the windows
  b.slab([...arc(R0 - 0.03, 0, PI, 18)], 0.02, 0, F, -0.03, {c: ['#3b2f8a', '#1d1850']})
  const hill = (P, z, c) =>
    b.slab(
      P.map(([x, y]) => [x, CY + y]),
      0.03,
      0,
      F,
      z,
      {c},
    )
  hill(
    [
      [-0.8, 0.01],
      [-0.62, 0.3],
      [-0.48, 0.22],
      [-0.26, 0.56],
      [-0.12, 0.4],
      [0.06, 0.66],
      [0.26, 0.38],
      [0.44, 0.46],
      [0.66, 0.2],
      [0.8, 0.01],
    ],
    -0.055,
    ['#5b46b4', '#8d74e0'],
  )
  hill([[-0.82, 0.01], [-0.58, 0.16], [-0.36, 0.1], [-0.1, 0.26], [0.14, 0.12], [0.4, 0.22], [0.82, 0.01]], -0.085, ['#1f6f78', '#39b39a'])
  b.slab(
    [[-0.03, 0.1], [0.03, 0.1], [0.06, 0.32], [-0.06, 0.32]].map(([x, y]) => [x + 0.36, CY + y]),
    0.02,
    0,
    F,
    -0.095,
    {c: DIM},
  )
  b.ring(0.17, 0.014, 0.36, CY + 0.4 + F, -0.11, {c: GOLD, n: 18, m: 4})
  for (let k = 0; k < 8; k++) {
    const a = (k * tau) / 8
    b.bar([[0.36, CY + 0.4 + F, -0.11], [0.36 + 0.17 * cos(a), CY + 0.4 + F + 0.17 * sin(a), -0.11]], 0.007, {c: GOLD, n: 4})
    b.ball(0.022, 0.36 + 0.17 * cos(a), CY + 0.4 + F + 0.17 * sin(a), -0.125, {c: k % 2 ? ROSE : CYAN, glow: true, detail: 0})
  }
  for (const [x, y] of [[-0.4, 0.2], [-0.3, 0.3], [-0.16, 0.18], [0.02, 0.34], [0.1, 0.2], [-0.02, 0.46], [-0.54, 0.12], [0.6, 0.1]])
    b.box(0.03, 0.045, 0.012, x, CY + y + F, -0.105, {c: WARM, glow: true})
  // twelve windows, one for every land
  RING.forEach((k, i) => {
    const L = LANDS[k],
      [x, y] = pol(RW, angleOf(i))
    b.cyl(0.225, 0.05, x, y + F, -0.02, {c: [mix(L.wall[0], INK, 0.25), L.wall[1]], n: 18, rx: PI / 2})
    b.ring(0.235, 0.03, x, y + F, -0.05, {c: L.metal[0], n: 20, m: 5})
    crest(b, k, x, y + F - 0.155, -0.1, 0.92)
  })
  // the horizon: a shelf that carries the ring
  b.chamfer(5.9, 0.1, 0.26, 0, CY - 0.03 + F, -0.06, {c: [DIM, GOLD], r: 0.03})
  b.box(5.7, 0.02, 0.02, 0, CY - 0.1 + F, -0.16, {c: CYAN, glow: true})
  // the cues of the day
  CUES.forEach((draw, i) => {
    const s = STATE[i],
      big = s === 'now' ? 1.18 : 1,
      x = -2.42 + i * 0.807,
      y = 1.255 + F,
      g = {done: ['#28305e', '#3d4a86'], now: ['#0d6a52', '#1fae7c'], next: ['#8a4a1c', '#d98a35'], later: [INDIGO, VIOLET]}[s]
    b.chamfer(0.68 * big, 0.58 * big, 0.07, x, y, -0.06 - 0.03 * (big > 1), {c: g, r: 0.035})
    b.box(0.6 * big, 0.5 * big, 0.012, x, y, -0.1 - 0.03 * (big > 1), {c: mix(g[0], INK, 0.35)})
    b.at(x, y, -0.15 - 0.03 * (big > 1), 0, () => draw(b), big * 1.02)
    if (s === 'done' || s === 'later') b.chamfer(0.3, 0.04, 0.05, x, y + 0.32, -0.08, {c: s === 'done' ? '#5a6cae' : '#6a55b4', r: 0.012})
    if (s === 'done')
      b.bar([[x + 0.17, y - 0.19, -0.13], [x + 0.21, y - 0.23, -0.13], [x + 0.28, y - 0.14, -0.13]], 0.014, {c: GREEN, n: 4, smooth: false})
  })
  // foot: patch bays with their cables, and flat drawers for the cue sheets
  b.chamfer(5.86, 0.86, 0.36, 0, 0.43 + F, -0.16, {c: [INK, NIGHT], r: 0.03})
  b.box(5.92, 0.05, 0.42, 0, 0.86 + F, -0.16, {c: VIOLET, bevel: 0.012})
  b.box(5.8, 0.09, 0.03, 0, 0.05 + F, -0.35, {c: INK})
  for (const s of [-1, 1])
    b.at(s * 1.98, 0.48 + F, -0.35, 0, () => {
      b.box(1.62, 0.56, 0.03, 0, 0, 0, {c: ['#3a3a5e', '#5a5a86'], bevel: 0.01})
      for (let r = 0; r < 3; r++)
        for (let k = 0; k < 9; k++) {
          const u = -0.68 + k * 0.17,
            v = 0.16 - r * 0.16
          b.cyl(0.036, 0.02, u, v, -0.025, {c: STEEL, n: 8, rx: PI / 2})
          b.cyl(0.02, 0.02, u, v, -0.032, {c: INK, n: 6, rx: PI / 2})
        }
      for (let k = 0; k < 7; k++) {
        const a = -0.68 + 0.17 * ((k * 4) % 9),
          e = -0.68 + 0.17 * ((k * 4 + 3 + (k % 3)) % 9),
          v = 0.16 - 0.16 * (k % 3),
          w = 0.16 - 0.16 * ((k + 1) % 3),
          c = LANDS[RING[(k * 5 + (s > 0 ? 2 : 0)) % 12]].pop
        b.bar(
          [
            [a, v, -0.04],
            [a + (e - a) * 0.2, Math.min(v, w) - 0.16, -0.12],
            [a + (e - a) * 0.75, Math.min(v, w) - 0.18, -0.12],
            [e, w, -0.04],
          ],
          0.014,
          {c, n: 4},
        )
        for (const [u, q] of [[a, v], [e, w]])
          b.cyl(0.022, 0.05, u, q, -0.05, {c, n: 6, rx: PI / 2})
      }
    })
  for (let r = 0; r < 4; r++)
    for (const s of [-1, 1]) {
      b.box(1.04, 0.16, 0.03, s * 0.54, 0.18 + r * 0.18 + F, -0.35, {c: [VIOLET, '#6b55b8'], bevel: 0.01})
      b.box(0.24, 0.03, 0.03, s * 0.54, 0.18 + r * 0.18 + F, -0.375, {c: GOLD})
    }
}

// The street side of the flat, for whoever waits at the lift: what the audience never sees, tidied up.
function behind(b) {
  b.at(0, F, 0.13, PI, () => {
    b.box(5.8, 1.6, 0.03, 0, 0.82, 0, {c: [NIGHT, INDIGO]})
    for (const u of [-2.7, -1.9, -1.1]) b.box(0.09, 2.7, 0.07, u, 1.5, -0.05, {c: ['#8a5a34', '#c08a52']})
    for (const y of [0.5, 1.6, 2.75]) b.box(1.8, 0.08, 0.05, -1.9, y, -0.06, {c: '#a8713f'})
  })
}

// On the side wall: the small things that go on tonight, two rows of three.
function props(b) {
  b.at(-2.98, F, -1.22, PI / 2, () => {
    b.box(1.56, 1.3, 0.04, 0, 2.1, 0.0, {c: [NIGHT, INDIGO], bevel: 0.01})
    for (const y of [1.5, 2.12]) b.chamfer(1.6, 0.045, 0.27, 0, y, -0.13, {c: [DIM, GOLD], r: 0.012})
    b.chamfer(1.62, 0.2, 0.06, 0, 2.76, -0.03, {c: [INK, VIOLET], r: 0.02})
    for (const u of [-0.78, 0.78]) b.box(0.05, 1.3, 0.06, u, 2.1, -0.03, {c: [DIM, GOLD]})
    b.at(-0.48, 1.67, -0.13, 0.2, () => CUES[1](b), 0.82)
    b.at(0, 1.72, -0.13, -0.1, () => CUES[4](b), 0.8)
    b.at(0.48, 1.69, -0.12, 0, () => CUES[2](b), 0.85)
    b.at(-0.48, 2.3, -0.13, 0, () => CUES[3](b), 0.75)
    b.at(0.02, 2.145, -0.13, 0.15, () => {
      b.cyl(0.13, 0.012, 0, 0.006, 0, {c: [INK, VIOLET], n: 14})
      b.lathe([[0.085, 0.01], [0.09, 0.17], [0.001, 0.175]], 0, 0, 0, {c: [INK, VIOLET], n: 12})
      b.cyl(0.09, 0.03, 0, 0.03, 0, {c: ROSE, n: 12})
    })
    b.at(0.48, 2.145, -0.13, 0, () => {
      for (const [u, q, c] of [[-0.07, 0.12, CYAN], [0.03, 0, GOLD], [0.1, -0.18, ROSE]]) {
        b.bar([[u, 0, 0], [u + q * 0.35, 0.2, 0]], 0.01, {c: CREAM, n: 4})
        b.slab(star(0.055), 0.02, u + q * 0.42, 0.24, 0, {c, glow: true})
      }
      b.lathe([[0.1, 0], [0.13, 0.1], [0.1, 0.1]], 0.01, 0, 0, {c: [DIM, GOLD], n: 9})
    })
  })
}

// ---- the desk: a horseshoe round two chairs. Its middle is (0, -4.2); r counts from there, f turns to the right.
const MZ = -4.2,
  seat = (b, f, r, fn) => b.at(r * sin(f), F, MZ + r * cos(f), -f, fn),
  top = z => 0.964 + z * 0.3634,
  SL = 0.3486 // height and tilt of the slope in the middle of one of its five sides

function desk(b) {
  const bow = (p, o) => b.lathe(p, 0, F, MZ, {n: 5, arc: 2, ry: PI - 1, ...o})
  bow([[3.34, 0], [3.36, 1.06], [3.44, 1.08], [3.44, 1.13], [3.28, 1.13], [3.28, 1.06]], {c: [INK, INDIGO]})
  bow([[3.28, 1.06], [2.55, 0.8]], {c: ['#32285f', '#463a86']})
  bow([[2.55, 0.8], [2.5, 0.79], [2.5, 0.73], [2.62, 0.7], [2.9, 0.68], [2.94, 0]], {c: [INK, VIOLET]})
  bow([[2.497, 0.775], [2.497, 0.745]], {c: CYAN, glow: true})
  bow([[3.45, 1.115], [3.45, 1.095]], {c: GOLD})
  bow([[3.45, 1.09], [3.45, 1.12], [3.27, 1.137], [3.27, 1.12]], {c: [DIM, GOLD]})
  bow([[2.93, 0.16], [2.93, 0.1]], {c: CYAN, glow: true})
  for (const s of [-1, 1])
    seat(b, s * 1.0, 2.95, () =>
      b.at(s * 0.02, 0, 0, PI / 2, () => {
        b.slab([[-0.47, 0], [0.49, 0], [0.51, 1.16], [-0.47, 0.84]], 0.09, 0, 0, 0, {c: [INK, VIOLET], bevel: 0.015})
        b.slab(star(0.13), 0.12, 0.04, 0.55, 0, {c: GOLD})
      }),
    )
  // middle: the button that starts it all, the open cue book and a talkback microphone
  seat(b, 0, 2.95, () => {
    b.at(0.22, top(-0.1), -0.1, 0, () => {
      b.cyl(0.17, 0.05, 0, 0.02, 0, {c: [DIM, GOLD], n: 18, rx: SL})
      b.ring(0.15, 0.018, 0, 0.05, 0, {c: ORANGE, n: 18, m: 4, rx: SL + PI / 2})
    })
    b.at(-0.27, top(-0.1) + 0.025, -0.1, 0, () => {
      b.box(0.62, 0.025, 0.42, 0, 0, 0, {c: '#7a2f4c', rx: SL})
      for (const s of [-1, 1]) {
        b.box(0.29, 0.02, 0.38, s * 0.148, 0.02, 0, {c: CREAM, rx: SL, rz: s * 0.05})
        for (let i = 0; i < 6; i++) {
          const v = 0.13 - i * 0.052
          b.box(0.21 - 0.045 * ((i * 2) % 3), 0.008, 0.016, s * 0.148 - 0.012, 0.036 + v * 0.3634, v, {
            c: [ROSE, '#5a6cae', '#1fae7c', '#5a6cae', GOLD, '#5a6cae'][i],
            rx: SL,
          })
        }
      }
      b.bar([[0.2, 0.02, -0.17], [0.36, 0.05, -0.08]], 0.011, {c: AMBER, n: 5})
    })
    for (const i of [0, 1, 2, 6])
      b.chamfer(0.085, 0.03, 0.06, -0.4 + i * 0.135, top(0.26) + 0.014, 0.26, {c: LANDS[RING[i]].pop, glow: i < 3, r: 0.008, rx: SL})
    b.bar([[0.5, 1.1, 0.34], [0.54, 1.34, 0.3], [0.42, 1.46, 0.12], [0.3, 1.42, -0.02]], 0.013, {c: STEEL, n: 5})
    b.ball(0.04, 0.29, 1.41, -0.04, {c: INK, detail: 1})
    b.cyl(0.05, 0.02, 0.5, 1.1, 0.34, {c: INK, n: 10})
  })
  // left and right of it: long faders, a lamp on each, meters on the ledge
  for (const s of [-1, 1])
    seat(b, s * 0.4, 2.95, () => {
      b.box(1.04, 0.012, 0.5, 0, top(-0.05) + 0.006, -0.05, {c: '#1e1a48', rx: SL})
      for (let i = 0; i < 10; i++) {
        const x = -0.45 + i * 0.1
        b.box(0.014, 0.006, 0.36, x, top(-0.07) + 0.016, -0.07, {c: INK, rx: SL})
        b.ball(0.014, x, top(0.17) + 0.02, 0.17, {c: i % 3 ? GREEN : AMBER, glow: true, detail: 0})
      }
      for (let i = 0; i < 5; i++) b.cyl(0.026, 0.03, -0.4 + i * 0.2, top(0.27) + 0.015, 0.27, {c: [INK, STEEL], n: 8, rx: SL})
      b.chamfer(0.9, 0.12, 0.08, 0, 1.18, 0.44, {c: [INK, INDIGO], r: 0.02})
      for (let i = 0; i < 12; i++)
        b.box(0.045, 0.02 + 0.06 * Math.abs(sin(i * 1.9 + s)), 0.012, -0.38 + i * 0.069, 1.145 + 0.03 * Math.abs(sin(i * 1.9 + s)), 0.395, {
          c: i % 4 === 3 ? AMBER : CYAN,
          glow: true,
        })
    })
  // the ends: pads for the lamps on one side, round meters and a telephone on the other
  seat(b, -0.8, 2.95, () => {
    for (let r = 0; r < 4; r++)
      for (let i = 0; i < 7; i++)
        b.chamfer(0.11, 0.03, 0.085, -0.42 + i * 0.14, top(-0.26 + r * 0.125) + 0.014, -0.26 + r * 0.125, {
          c: LANDS[RING[(i * 2 + r * 5) % 12]][i % 2 ? 'pop' : 'glow'],
          glow: (i * 3 + r * 2) % 5 < 3,
          r: 0.01,
          rx: SL,
        })
    b.bar([[-0.3, 1.1, 0.4], [-0.34, 1.42, 0.34], [-0.18, 1.56, 0.16]], 0.014, {c: GOLD, n: 5})
    b.lathe([[0.12, 0], [0.07, 0.07], [0.02, 0.1]], -0.16, 1.47, 0.12, {c: [ORANGE, GOLD], n: 10, rx: -0.5})
    b.ball(0.045, -0.16, 1.48, 0.115, {c: WARM, glow: true, detail: 1})
  })
  seat(b, 0.8, 2.95, () => {
    for (let i = 0; i < 3; i++) {
      const x = -0.36 + i * 0.24
      b.cyl(0.1, 0.03, x, top(0.08) + 0.016, 0.08, {c: GOLD, n: 14, rx: SL})
      b.cyl(0.085, 0.034, x, top(0.08) + 0.018, 0.08, {c: CREAM, n: 14, rx: SL})
      b.at(x, top(0.08) + 0.04, 0.08, 0, () =>
        b.box(0.012, 0.006, 0.075, 0.02 * (i - 1), 0, 0.01, {c: '#d8362c', rx: SL, ry: 0.5 * (i - 1)}),
      )
    }
    for (let i = 0; i < 5; i++)
      b.chamfer(0.09, 0.03, 0.07, -0.4 + i * 0.13, top(-0.22) + 0.014, -0.22, {
        c: [ROSE, GOLD, GREEN, CYAN, VIOLET][i],
        glow: i !== 4,
        r: 0.01,
        rx: SL,
      })
    b.chamfer(0.2, 0.07, 0.26, 0.38, top(-0.02) + 0.04, -0.02, {c: ['#b8402f', ORANGE], r: 0.03, rx: SL})
    b.bar([[0.38, top(-0.02) + 0.12, -0.14], [0.38, top(-0.02) + 0.17, -0.02], [0.38, top(-0.02) + 0.16, 0.1]], 0.022, {c: '#b8402f', n: 6})
    for (const z of [-0.15, 0.11]) b.ball(0.042, 0.38, top(z) + 0.11, z, {c: '#b8402f', detail: 1})
    b.cyl(0.045, 0.1, -0.1, 1.19, 0.4, {c: [ROSE, '#ffb98a'], n: 10})
    b.ring(0.03, 0.009, -0.05, 1.19, 0.4, {c: ROSE, n: 8, m: 4})
    // somebody's small friend keeps an eye on the ledge
    b.at(0.24, 1.14, 0.4, 0.2, () => {
      b.lathe([[0.07, 0], [0.085, 0.06], [0.06, 0.13], [0.001, 0.17]], 0, 0, 0, {c: ['#2fa88f', '#a6f0cf'], n: 8})
      for (const u of [-0.028, 0.028]) {
        b.ball(0.022, u, 0.1, -0.062, {c: '#ffffff', detail: 1})
        b.ball(0.011, u, 0.1, -0.08, {c: INK, detail: 0})
      }
      for (const u of [-1, 1])
        b.bar([[u * 0.02, 0.15, 0], [u * 0.05, 0.21, 0]], 0.008, {c: GOLD, n: 4})
    })
  })
  // a stand with two headsets
  seat(b, 0.36, 3.37, () => {})
  seat(b, -0.18, 3.36, () => {
    b.cyl(0.06, 0.02, 0, 1.14, 0, {c: INK, n: 10})
    b.cyl(0.012, 0.26, 0, 1.26, 0, {c: STEEL, n: 6})
    b.ring(0.085, 0.013, 0, 1.32, 0, {c: VIOLET, arc: PI, n: 12, m: 4})
    for (const u of [-0.085, 0.085]) b.cyl(0.036, 0.035, u, 1.31, 0, {c: ORANGE, n: 8, rz: PI / 2})
  })
}

// The button is pressed standing up, so the middle of the horseshoe stays free: 1.6 m between the two chairs.
function chairs(b) {
  for (const [f, c, a] of [[-0.62, ROSE, 0], [0.62, '#2fb8b0', -0.5]])
    seat(b, f, 2.02, () =>
      b.at(0, 0, 0, a, () => {
        for (let i = 0; i < 5; i++) {
          const q = (i * tau) / 5
          b.bar([[0, 0.09, 0], [0.27 * sin(q), 0.05, 0.27 * cos(q)]], 0.022, {c: STEEL, n: 5})
          b.ball(0.03, 0.27 * sin(q), 0.03, 0.27 * cos(q), {c: INK, detail: 0})
        }
        b.cyl(0.03, 0.3, 0, 0.24, 0, {c: STEEL, n: 8})
        b.lathe([[0.1, 0.36], [0.24, 0.39], [0.26, 0.44], [0.22, 0.47], [0.001, 0.475]], 0, 0, 0, {c: [mix(c, INK, 0.35), c], n: 12})
        b.bar([[0, 0.4, -0.2], [0, 0.5, -0.28], [0, 0.72, -0.27]], 0.02, {c: STEEL, n: 5})
        b.slab(
          [[-0.2, -0.13], [0.2, -0.13], [0.23, 0.06], [0.12, 0.17], [-0.12, 0.17], [-0.23, 0.06]],
          0.06,
          0,
          0.82,
          -0.25,
          {c: [mix(c, INK, 0.3), c], bevel: 0.02, rx: -0.1},
        )
      }),
    )
}

// The front of the room: a small stage opening onto the crew street, a low rail left and right, a floor that carries the day on.
function front(b) {
  b.at(0, F, -3.42, 0, () => {
    for (const s of [-1, 1]) {
      b.chamfer(0.2, 3.35, 0.2, s * 2.86, 1.68, 0, {c: [INK, VIOLET], r: 0.04})
      for (const y of [0.12, 1.02, 3.2]) b.box(0.25, 0.07, 0.25, s * 2.86, y, 0, {c: [DIM, GOLD], bevel: 0.015})
      b.chamfer(1.36, 0.09, 0.12, s * 2.08, 0.98, 0, {c: [DIM, GOLD], r: 0.02})
      b.chamfer(1.36, 0.16, 0.1, s * 2.08, 0.1, 0, {c: [INK, INDIGO], r: 0.02})
      b.box(1.3, 0.76, 0.02, s * 2.08, 0.56, 0, {c: '#8fd8f0', glass: true})
      for (let i = 0; i < 3; i++) b.slab(star(0.1 + 0.03 * (i % 2)), 0.03, s * (1.66 + 0.42 * i), 0.52 + 0.1 * (i % 2), 0, {c: CREAM})
      b.chamfer(0.13, 1.04, 0.13, s * 1.4, 0.52, 0, {c: [INK, VIOLET], r: 0.03})
      b.ball(0.085, s * 1.4, 1.11, 0, {c: WARM, glow: true, detail: 1})
      if (s < 0) {
        b.chamfer(0.72, 0.27, 0.05, -2.86, 2.42, -0.075, {c: [DIM, GOLD], r: 0.02})
        b.cyl(0.09, 0.05, -2.86, 2.66, -0.1, {c: [DIM, GOLD], n: 10})
      }
      // curtain tied back
      for (let i = 0; i < 5; i++)
        b.bar(
          [
            [s * (2.7 - 0.1 * i), 3.2, 0.05],
            [s * (2.72 - 0.055 * i), 1.9, 0.05],
            [s * (2.74 - 0.03 * i), 1.28, 0.05],
            [s * (2.72 - 0.07 * i), 0.36, 0.05],
          ],
          0.055,
          {c: i % 2 ? '#6b2f8a' : '#8a45a8', n: 5},
        )
      b.ring(0.13, 0.03, s * 2.68, 1.3, 0.05, {c: GOLD, rx: PI / 2, n: 12, m: 5})
    }
    const H = [[-2.96, 3.3], [2.96, 3.3], [2.96, 3.66]]
    for (let i = 0; i <= 14; i++) {
      const x = 2.5 - (5 * i) / 14
      H.push([x, 3.74 + 0.32 * cos(((x / 2.5) * PI) / 2)])
    }
    H.push([-2.96, 3.66])
    b.slab(H, 0.16, 0, 0, 0, {c: [NIGHT, VIOLET], bevel: 0.02})
    b.box(5.94, 0.07, 0.24, 0, 3.33, 0, {c: [DIM, GOLD], bevel: 0.02})
    for (let i = 0; i <= 16; i++) {
      const x = -2.7 + i * 0.3375
      for (const v of [-1, 1]) b.ball(0.036, x, 3.42, v * 0.115, {c: WARM, glow: true, detail: 0})
    }
  })
  // light of the day on the floor, dawn on the left and night on the right
  SKY.forEach((c, i) => {
    b.lathe([[3.28, 0.012], [1.0, 0.012]], 0, F, 0, {c: mix(c, INK, 0.62), n: 3, arc: PI / 9 - 0.012, ry: -PI / 2 + (i * PI) / 9})
    b.lathe([[3.28, 0.02], [3.22, 0.02]], 0, F, 0, {c: mix(c, INK, 0.15), n: 3, arc: PI / 9 - 0.012, ry: -PI / 2 + (i * PI) / 9})
  })
  // a rail of lamps over the desk, one for every other land
  b.bar(
    Array.from({length: 9}, (_, i) => {
      const f = -1 + i * 0.25
      return [2.6 * sin(f), 3.55, MZ + 2.6 * cos(f)]
    }),
    0.03,
    {c: INK, n: 6},
  )
  for (let i = 0; i < 7; i++) {
    const f = -0.9 + i * 0.3,
      x = 2.6 * sin(f),
      z = MZ + 2.6 * cos(f)
    b.bar([[x, 3.55, z], [x, 3.42, z]], 0.012, {c: STEEL, n: 4})
    b.lathe([[0.1, -0.14], [0.08, -0.02], [0.04, 0.02]], x, 3.4, z, {c: [INK, VIOLET], n: 8, rx: -0.5})
    b.cyl(0.075, 0.02, x, 3.3, z + 0.06, {c: LANDS[RING[(i * 2) % 12]].glow, glow: true, n: 8, rx: -0.5})
  }
  for (const s of [-1, 1])
    b.bar([[s * 2.0, 3.55, MZ + 2.6 * cos(0.88)], [s * 2.0, 4.4, MZ + 2.6 * cos(0.88)]], 0.012, {c: INK, n: 4})
}

export function buildShowControlWall({level = '1', x, z, y = 0, ang = 0}) {
  fit('cue|wall', wall, 'crew', level, x, y, z, ang)
  fit('cue|behind', behind, 'crew', level, x, y, z, ang)
  fit('cue|props', props, 'crew', level, x, y, z, ang)
  fit(
    'cue|desk',
    b => {
      desk(b)
      chairs(b)
    },
    'crew',
    level,
    x,
    y,
    z,
    ang,
  )
  fit('cue|front', front, 'crew', level, x, y, z, ang)
  // local to park metres
  const out = (u, v) => [x + u * cos(ang) - v * sin(ang), z + u * sin(ang) + v * cos(ang)],
    on = (f, r, u, v) => out(r * sin(f) + u * cos(f) + v * sin(f), MZ + r * cos(f) - u * sin(f) + v * cos(f)),
    group = 'props' + level
  const hour = () => parkHour() ?? 19.3
  // the arm: a sun in front, a moon that pulls the other way
  const [ax, az] = out(0, -0.2)
  addMovingModel(
    'Show control · hour hand',
    group,
    [ax, y + CY + F, az],
    b => {
      b.bar([[0, 0, 0], [1.36, 0, 0]], 0.022, {c: [DIM, GOLD], n: 6})
      b.cyl(0.075, 0.06, 0, 0, 0, {c: GOLD, n: 16, rx: PI / 2})
      b.cyl(0.04, 0.08, 0, 0, 0, {c: ROSE, n: 12, rx: PI / 2})
      b.at(1.5, 0, 0, 0, () => {
        b.cyl(0.125, 0.05, 0, 0, -0.01, {c: '#ffd45a', glow: true, n: 18, rx: PI / 2})
        b.ring(0.14, 0.016, 0, 0, -0.02, {c: ORANGE, n: 18, m: 4})
        for (let i = 0; i < 10; i++) {
          const a = (i * tau) / 10
          b.slab([[0.15, -0.03], [0.225, 0], [0.15, 0.03]], 0.03, 0, 0, 0, {c: i % 2 ? ORANGE : GOLD, rz: a})
        }
      })
      b.at(-0.69, 0, 0.152, 0, () => {
        b.cyl(0.105, 0.012, 0, 0, 0, {c: ['#cfd4ff', '#ffffff'], glow: true, n: 18, rx: PI / 2})
        for (const [u, v, r] of [[0.03, 0.04, 0.022], [-0.04, -0.02, 0.03], [0.02, -0.055, 0.016]])
          b.cyl(r, 0.014, u, v, -0.002, {c: '#a9aee0', n: 8, rx: PI / 2})
      })
    },
    o => o.rotation.set(0, ang, angle(hour()), 'YXZ'),
  )
  // one lamp beside every window, passing the word round
  addInstancedModel(
    'Show control · land lamps',
    group,
    12,
    b => b.ball(0.042, 0, 0, 0, {c: GREEN, glow: true, gem: 1}),
    (i, t) => {
      const a = angleOf(i),
        [u, v] = out((RW - 0.3) * cos(a), -0.09)
      return [
        u,
        y + F + CY + (RW - 0.3) * sin(a),
        v,
        ang,
        0,
        turnOn() ? 0.8 + 1.3 * Math.max(0, sin(t * 5 - i * 0.52)) : 0.75 + 0.5 * Math.max(0, sin(t * 1.6 - i * 0.52)),
      ]
    },
  )
  // faders that move by themselves
  addInstancedModel(
    'Show control · faders',
    group,
    20,
    b => {
      b.chamfer(0.055, 0.045, 0.085, 0, 0.02, 0, {c: [VIOLET, CREAM], r: 0.012, rx: SL})
      b.box(0.056, 0.006, 0.012, 0, 0.044, -0.012, {c: ROSE, rx: SL})
    },
    (i, t) => {
      const s = i < 10 ? -1 : 1,
        k = i % 10,
        v = -0.07 + 0.13 * sin(t * 0.32 * (1 + 0.3 * (k % 3)) + k * 1.7 + s),
        [u, w] = on(s * 0.4, 2.95, -0.45 + k * 0.1, v)
      return [u, y + F + top(v) + 0.018, w, ang - s * 0.4, 0, 1]
    },
  )
  // the button
  const [gx, gz] = on(0, 2.95, 0.22, -0.1),
    G = addMovingModel(
      'Show control · go',
      group,
      [gx, y + F + top(-0.1) + 0.035, gz],
      b => {
        b.lathe(
          [[0.125, 0], [0.125, 0.045], [0.1, 0.085], [0.05, 0.105], [0.001, 0.11]],
          0,
          0,
          0,
          {c: ['#1fae5c', '#8dffb0'], glow: true, n: 16, rx: SL},
        )
      },
      (o, t) => {
        o.rotation.y = ang
        o.scale.set(1, turnOn() ? 0.45 : 1 + 0.08 * Math.max(0, sin(t * 2.4)), 1)
      },
    )
  addTouchable({
    name: 'The GO button',
    verb: 'Press it',
    level,
    x: gx,
    y: y + 0.7,
    z: gz,
    r: 0.32,
    h: 0.6,
    mesh: G,
    act: () => {
      if (turnOn()) {
        cue('bell')
        return {title: 'Show control', text: 'One show at a time. This one is still running.'}
      }
      turn()
      cue('bell')
      return {title: 'Go!', text: 'Down at the spring the water stands up. Its light runs through every land.'}
    },
  })
  const [lx, lz] = out(-2.86, -3.52)
  addMovingModel(
    'Show control · show lamp',
    group,
    [lx, y + 2.68 + F, lz],
    b => b.ball(0.085, 0, 0.04, 0, {c: '#ff5a6e', glow: true, gem: 1}),
    (o, t) => o.scale.setScalar(turnOn() ? 1.15 + 0.2 * sin(t * 7) : 0.55),
  )
  // words
  const say = (key, text, p, fg, bg, k = 0.58, turned = 0) => {
    const [u, v] = out(p.x, p.z)
    board({
      key: 'cue|' + key,
      level,
      x: u,
      y,
      z: v,
      ang: ang + turned,
      p: {...p, x: 0, z: 0},
      bg,
      px: 320,
      draw: (g, W, H, L) => L(g, text, W / 2, H / 2, H * k, W * 0.92, fg, bg, bg),
    })
  }
  say('now', 'Now', {x: -2.42 + 3 * 0.807, y: 1.572 + F, z: -0.2, w: 0.46, h: 0.12}, '#0d3b2e', GREEN, 0.8)
  say('next', 'Next', {x: -2.42 + 4 * 0.807, y: 1.572 + F, z: -0.2, w: 0.46, h: 0.12}, '#4a2408', AMBER, 0.8)
  say('go', 'GO', {x: 0.22, y: top(0.06) + F + 0.14, z: MZ + 2.95 + 0.1, w: 0.2, h: 0.11}, '#0d3b2e', GREEN, 0.86)
  say('tonight', 'For tonight', {x: -2.98 + 0.064, y: 2.76 + F, z: -1.22, w: 1.1, h: 0.15}, '#ffe4a6', '#241d5a', 0.8, PI / 2)
  say('live', 'Show live', {x: -2.86, y: 2.42 + F, z: -3.42 - 0.106, w: 0.62, h: 0.17}, '#ffe4a6', '#5a1638', 0.72)
  say('name', 'Show control', {x: 0, y: 3.76 + F, z: -3.42 - 0.106, w: 2.5, h: 0.36}, '#ffe4a6', '#241d5a', 0.8)
}
