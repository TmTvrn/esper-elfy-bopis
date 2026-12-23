// Corners that people only reach by looking: the lost and found store behind Guest care, the end wall of the Goo Sluice,
// and the frosted window that closes the Pond's wash hall from the road.
import * as T from 'three'
import {every} from '../../core/clock.mjs'
import {mix, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {starPlate} from '../../core/star-plate.mjs'
import {ctx, V} from '../../core/scene-context.mjs'
import {INK, TEAL, DEEP, CREAM, WARM, GOLD, DIM} from './palette.mjs'
import {LANDS} from '../../core/lands.mjs'
import {addStillModel} from '../../core/place-model.mjs'
const Y = 0.08,
  MINT = '#5cf0e4',
  ROSE = '#ff5c8a',
  PLUM = '#4a3a72'
const PAINT = [ROSE, '#ffcf3a', '#2fd6c4', '#7a5cff', '#ff8a3a', '#5b7cff']
const eyes = (b, x, y, z, r = 0.035, gap = 0.07) => {
  for (const s of [-1, 1]) {
    b.cyl(r, 0.02, x + s * gap, y, z, {c: CREAM, n: 9, rx: PI / 2})
    b.cyl(r * 0.5, 0.02, x + s * gap * 0.95, y, z - 0.012, {c: INK, n: 7, rx: PI / 2})
  }
}
// Eight things people leave behind. Each stands on y 0 and is about 30 cm wide.
const LOST = [
  (b, c) => {
    b.lathe([[0.17, 0], [0.175, 0.025], [0.1, 0.035], [0.095, 0.16], [0.07, 0.2], [0.01, 0.21]], 0, 0, 0, {c, n: 12})
    b.ring(0.1, 0.014, 0, 0.05, 0, {c: CREAM, rx: PI / 2, n: 12, m: 4})
  },
  (b, c) => {
    b.ball(0.13, 0, 0.13, 0, {c, detail: 1, s: [1, 1, 0.85]})
    b.ball(0.1, 0, 0.3, 0, {c, detail: 1})
    for (const s of [-1, 1]) {
      b.ball(0.045, s * 0.08, 0.39, 0, {c: mix(c, '#ffffff', 0.3), detail: 1})
      b.ball(0.05, s * 0.13, 0.16, -0.03, {c, detail: 1})
    }
    eyes(b, 0, 0.31, -0.095, 0.026, 0.036)
  },
  (b, c) => {
    b.chamfer(0.28, 0.24, 0.13, 0, 0.12, 0, {c, r: 0.03})
    b.bar([[-0.08, 0.23, 0], [-0.07, 0.33, 0], [0.07, 0.33, 0], [0.08, 0.23, 0]], 0.012, {c: DIM, n: 5})
    b.box(0.29, 0.03, 0.14, 0, 0.17, 0, {c: CREAM})
    b.ball(0.02, 0, 0.16, -0.075, {c: GOLD, detail: 0})
  },
  (b, c) => {
    for (const s of [-1, 1]) {
      b.chamfer(0.09, 0.05, 0.24, s * 0.07, 0.025, 0, {c: INK, r: 0.012})
      b.lathe([[0.045, 0], [0.055, 0.12], [0.05, 0.24], [0.06, 0.25]], s * 0.07, 0.04, 0.05, {c, n: 8})
    }
  },
  (b, c) => {
    b.cyl(0.012, 0.5, 0, 0.25, 0, {c: DIM, n: 5})
    b.lathe([[0.03, 0.0], [0.06, 0.12], [0.05, 0.36], [0.01, 0.44]], 0, 0.03, 0, {c, n: 8})
    b.bar([[0, 0.48, 0], [0.04, 0.54, 0], [0.08, 0.48, 0]], 0.014, {c: DIM, n: 5})
  },
  (b, c) => {
    b.ring(0.1, 0.03, 0, 0.03, 0, {c, rx: PI / 2, n: 14, m: 6})
    b.ring(0.085, 0.03, 0.02, 0.08, 0, {c: mix(c, '#ffffff', 0.3), rx: PI / 2, n: 14, m: 6})
    b.box(0.06, 0.02, 0.16, 0.14, 0.02, -0.03, {c, ry: 0.5})
  },
  (b, c) => {
    b.cyl(0.065, 0.22, 0, 0.11, 0, {c, n: 10})
    b.cyl(0.045, 0.05, 0, 0.245, 0, {c: CREAM, n: 10})
    b.cyl(0.067, 0.03, 0, 0.15, 0, {c: CREAM, n: 10})
  },
  (b, c) => {
    b.box(0.26, 0.03, 0.18, 0, 0.015, 0, {c, bevel: 0.008})
    b.box(0.24, 0.035, 0.17, 0.01, 0.047, 0, {c: CREAM})
    b.box(0.26, 0.02, 0.18, 0, 0.075, 0, {c, bevel: 0.008})
    starPlate(b, 0.05, 0, 0.1, 0, {c: GOLD, rx: -PI / 2, d: 0.01})
  },
]

function store(b) {
  // Shelves on the Calm room's back wall, x 18.1 to 21.7.
  b.at(19.9, Y, 2.5, 0, () => {
    b.box(3.6, 2.75, 0.05, 0, 1.42, -0.01, {c: DEEP})
    b.box(3.7, 0.09, 0.36, 0, 0.12, -0.17, {c: INK})
    b.box(3.7, 0.3, 0.4, 0, 2.92, -0.18, {c: TEAL, bevel: 0.04})
    b.box(3.7, 0.05, 0.44, 0, 3.09, -0.2, {c: GOLD})
    b.box(3.4, 0.026, 0.05, 0, 2.74, -0.34, {c: WARM, glow: true})
    for (let i = 0; i <= 6; i++) b.box(0.05, 2.6, 0.34, -1.8 + i * 0.6, 1.46, -0.18, {c: i % 3 ? DIM : GOLD, bevel: 0.012})
    for (let j = 0; j < 5; j++) b.box(3.6, 0.045, 0.36, 0, 0.2 + j * 0.62, -0.18, {c: GOLD, bevel: 0.012})
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 4; j++) {
        const v = (i * 5 + j * 3 + i * j) % 8,
          x = -1.5 + i * 0.6,
          y = 0.225 + j * 0.62
        b.at(x + ((v % 3) - 1) * 0.05, y, -0.2, 0.35 * sin(i * 3 + j), () => LOST[v](b, PAINT[(i + j * 2) % 6]))
        if ((i + j) % 3 === 0) b.at(x + 0.16, y, -0.24, -0.4, () => LOST[(v + 3) % 8](b, PAINT[(i * 2 + j + 3) % 6]), 0.62)
        b.box(0.2, 0.07, 0.012, x - 0.14, y - 0.03, -0.366, {c: (i + j) % 4 ? CREAM : MINT})
      }
  })
  // The back of First aid, x 14.1 to 17.8: boarding with a brass rail, so the whole passage belongs together.
  b.at(16, Y, 2.505, 0, () => {
    for (let i = 0; i < 9; i++) b.box(0.4, 2.78, 0.025, -1.68 + i * 0.42, 1.48, 0, {c: i % 2 ? DEEP : '#115c66', bevel: 0.01})
    b.box(3.8, 0.08, 0.07, 0, 2.9, -0.02, {c: GOLD, bevel: 0.02})
    b.box(3.8, 0.12, 0.05, 0, 0.08, -0.02, {c: INK})
    b.box(3.8, 0.06, 0.05, 0, 0.95, -0.02, {c: GOLD, bevel: 0.015})
    for (let i = 0; i < 4; i++) {
      const x = -1.7 + i * 0.24
      b.box(0.2, 0.28, 0.012, x, 1.7 - 0.05 * (i % 2), -0.03, {c: [CREAM, '#ffd3dc', '#c8fff4', WARM][i], rz: 0.05 * sin(i * 3)})
      starPlate(b, 0.05, x, 1.72, -0.045, {c: PAINT[i]})
    }
  })
  // End wall, the stair tower at x 22: photographs of the founders over coat hooks, and prams to borrow below.
  b.at(21.8, Y, 1.42, -PI / 2, () => {
    b.box(2.0, 3.0, 0.05, 0, 1.55, -0.0, {c: PLUM})
    b.box(2.04, 0.07, 0.09, 0, 1.42, -0.04, {c: GOLD, bevel: 0.015})
    b.box(2.04, 0.1, 0.08, 0, 0.06, -0.03, {c: INK})
    b.box(2.04, 0.07, 0.09, 0, 3.04, -0.04, {c: GOLD, bevel: 0.015})
    const who = [['#4fb0a8', '#7a5cff', 2], ['#e8a24a', '#157a80', 1], ['#b46ad0', '#e8482f', 3]]
    who.forEach(([skin, coat, n], i) =>
      b.at(-0.64 + i * 0.64, 2.35 + (i === 1 ? 0.1 : 0), -0.04, 0, () => {
        b.box(0.52, 0.66, 0.04, 0, 0, 0, {c: [DIM, GOLD], bevel: 0.015})
        b.box(0.42, 0.56, 0.02, 0, 0, -0.02, {c: '#d8b98a'})
        b.lathe([[0.17, -0.27], [0.15, -0.12], [0.05, -0.04]], 0, 0, -0.03, {c: coat, n: 10, s: [1, 1, 0.35]})
        b.ball(0.115, 0, 0.06, -0.045, {c: skin, detail: 1, s: [1, 1.1, 0.5]})
        if (n === 1) {
          b.cyl(0.045, 0.02, 0, 0.08, -0.105, {c: CREAM, n: 10, rx: PI / 2})
          b.cyl(0.02, 0.02, 0, 0.08, -0.118, {c: INK, n: 8, rx: PI / 2})
        } else {
          eyes(b, 0, 0.08, -0.1, 0.026, 0.042)
          if (n === 3) {
            b.cyl(0.024, 0.02, 0, 0.13, -0.105, {c: CREAM, n: 9, rx: PI / 2})
            b.cyl(0.011, 0.02, 0, 0.13, -0.117, {c: INK, n: 7, rx: PI / 2})
          }
        }
        if (i === 0)
          for (const s of [-1, 1])
            b.slab([[0, 0], [0.1, 0.12], [0.03, -0.05]], 0.015, s > 0 ? 0.07 : -0.17, 0.12, -0.05, {c: mix(skin, '#ffffff', 0.25)})
        if (i === 1)
          b.lathe([[0.14, 0.14], [0.09, 0.16], [0.08, 0.25], [0.01, 0.26]], 0, 0, -0.05, {c: INK, n: 10, s: [1, 1, 0.4]})
        if (i === 2)
          b.bar([[-0.02, 0.17, -0.05], [-0.05, 0.25, -0.05], [0.03, 0.26, -0.05]], 0.015, {c: MINT, n: 5})
        b.box(0.2, 0.045, 0.01, 0, -0.29, -0.045, {c: CREAM})
      }),
    )
    for (let i = 0; i < 5; i++)
      b.bar([[-0.8 + i * 0.4, 1.42, -0.07], [-0.8 + i * 0.4, 1.36, -0.17], [-0.8 + i * 0.4, 1.44, -0.19]], 0.013, {c: INK, n: 5})
    for (const [i, c] of [[0, '#ff8a3a'], [2, TEAL], [3, ROSE]]) {
      const x = -0.8 + i * 0.4
      b.lathe([[0.2, -0.62], [0.17, -0.4], [0.12, -0.08], [0.03, 0]], x, 1.4, -0.17, {c, n: 9, s: [1, 1, 0.55]})
      b.box(0.02, 0.5, 0.012, x, 1.08, -0.27, {c: CREAM})
    }
    // two folded prams
    for (const [x, c] of [[-0.45, '#7a5cff'], [0.45, '#2fd6c4']])
      b.at(x, 0, -0.32, x < 0 ? 0.16 : -0.12, () => {
        for (const s of [-1, 1])
          for (const z of [-0.12, 0.12]) {
            b.ring(0.085, 0.024, s * 0.2, 0.1, z, {c: INK, ry: PI / 2, n: 12, m: 5})
            b.cyl(0.03, 0.03, s * 0.2, 0.1, z, {c: GOLD, n: 7, rz: PI / 2})
          }
        for (const s of [-1, 1])
          b.bar([[s * 0.2, 0.12, -0.12], [s * 0.2, 0.5, 0.05], [s * 0.18, 0.92, 0.14], [s * 0.13, 0.98, 0.08]], 0.016, {c: CREAM, n: 5})
        b.box(0.3, 0.03, 0.03, 0, 0.98, 0.08, {c: INK})
        b.chamfer(0.34, 0.44, 0.12, 0, 0.46, 0.02, {c, r: 0.05, rx: -0.25})
        b.lathe([[0.19, 0], [0.17, 0.09], [0.09, 0.15], [0.01, 0.17]], 0, 0.66, 0.0, {c: mix(c, INK, 0.25), n: 10, s: [1, 1, 0.7]})
        starPlate(b, 0.07, 0, 0.48, -0.07, {c: GOLD, rx: -0.25})
      })
  })
  // Between the windows on the road side: slim boards with brass lines, so no pillar is bare.
  for (const x of [19.9, 21.5])
    b.at(x, Y, 0.34, PI, () => {
      b.box(0.5, 2.7, 0.04, 0, 1.5, -0.02, {c: DEEP, bevel: 0.015})
      for (const s of [-1, 1]) b.box(0.03, 2.6, 0.03, s * 0.22, 1.5, -0.05, {c: GOLD})
      starPlate(b, 0.15, 0, 2.3, -0.06, {c: GOLD})
      starPlate(b, 0.1, 0, 1.9, -0.06, {c: MINT})
      for (let i = 0; i < 4; i++)
        b.box(0.3, 0.2, 0.012, 0, 1.5 - i * 0.27, -0.05, {c: [CREAM, '#ffd3dc', '#c8fff4', WARM][i], rz: 0.05 * sin(i * 4)})
      for (let i = 0; i < 4; i++) b.box(0.2, 0.02, 0.01, 0, 1.52 - i * 0.27, -0.06, {c: PLUM})
    })
}

// ---------- the wall beside the Lagoon gate, x -36.8 to -33.1, facing back into the Sluice
function sluiceEnd(b) {
  const CU = LANDS.pipe.metal[0],
    IRON = '#2c2838',
    GOO = '#b4f53a',
    BRASS = mix(CU, '#ffffff', 0.18)
  b.at(-34.95, Y, 39.86, 0, () => {
    b.box(3.6, 0.55, 0.1, 0, 0.28, -0.03, {c: IRON, bevel: 0.03})
    b.box(3.6, 0.07, 0.16, 0, 0.58, -0.05, {c: BRASS, bevel: 0.02})
    b.box(3.6, 0.05, 0.1, 0, 3.62, -0.04, {c: CU})
    b.box(3.4, 0.028, 0.04, 0, 3.56, -0.08, {c: GOO, glow: true})
    for (const x of [-1.8, 0, 1.8]) b.box(0.14, 3.0, 0.12, x, 2.1, -0.04, {c: CU, bevel: 0.03})
    for (const x of [-1.8, 0, 1.8]) for (let i = 0; i < 5; i++) b.ball(0.026, x, 0.85 + i * 0.62, -0.11, {c: BRASS, detail: 0})
    // reeds of the marsh, cut in relief, left bay
    b.box(1.6, 2.86, 0.03, -0.9, 2.09, 0, {c: '#17424a'})
    for (let i = 0; i < 11; i++) {
      const x = -1.62 + i * 0.145,
        h = 1.1 + 0.85 * Math.abs(sin(i * 1.9)),
        l = 0.12 * sin(i * 2.3)
      b.bar(
        [[x, 0.66, -0.03], [x + l * 0.4, 0.66 + h * 0.55, -0.06], [x + l, 0.66 + h, -0.05]],
        t => 0.03 - 0.018 * t,
        {c: mix('#1f7f83', '#8bd84a', 0.2 + 0.6 * Math.abs(sin(i * 1.3))), n: 5, seg: 9},
      )
      if (i % 2 === 0)
        b.lathe(
          [[0.012, -0.14], [0.045, -0.1], [0.05, 0.08], [0.015, 0.13]],
          x + l,
          0.66 + h + 0.08,
          -0.06,
          {c: i % 4 ? '#ff9a4a' : '#ffc668', n: 7, glow: i % 4 === 0},
        )
    }
    for (let i = 0; i < 5; i++)
      b.slab(
        [[-0.22, 0], [-0.08, 0.07], [0.12, 0.06], [0.22, 0], [0.08, -0.05]],
        0.03,
        -1.45 + i * 0.28,
        0.78 + 0.05 * (i % 2),
        -0.07,
        {c: ['#5cc07a', '#3fa86a'][i % 2]},
      )
    b.ball(0.15, -0.72, 0.92, -0.08, {c: '#8a3fe0', detail: 1, s: [1.2, 0.85, 0.5]})
    eyes(b, -0.72, 1.02, -0.16, 0.038, 0.075)
    b.bar([[-0.8, 0.88, -0.155], [-0.72, 0.86, -0.16], [-0.64, 0.88, -0.155]], 0.009, {c: INK, n: 4})
    // poster case, right bay, with a lamp of its own; a pipe drips beside it into a bucket
    b.box(1.0, 1.5, 0.07, 0.72, 2.2, -0.02, {c: [DIM, BRASS], bevel: 0.025})
    b.box(0.88, 1.38, 0.02, 0.72, 2.2, -0.06, {c: '#241046'})
    b.box(0.88, 0.36, 0.015, 0.72, 1.72, -0.075, {c: '#3fa02a'})
    b.lathe(
      [[0.3, -0.3], [0.27, -0.05], [0.33, 0.14], [0.2, 0.34], [0.05, 0.38]],
      0.72,
      2.05,
      -0.08,
      {c: ['#5fc01a', GOO], n: 10, s: [1, 1, 0.3]},
    )
    eyes(b, 0.72, 2.2, -0.185, 0.07, 0.12)
    b.ball(0.09, 0.72, 1.98, -0.175, {c: '#3b1230', detail: 1, s: [1.3, 1, 0.2]})
    for (const s of [-1, 1]) b.box(0.03, 0.05, 0.012, 0.72 + s * 0.05, 2.03, -0.2, {c: CREAM})
    for (let i = 0; i < 5; i++)
      starPlate(b, 0.045 + 0.02 * (i % 2), 0.4 + i * 0.16, 2.6 + 0.08 * (i % 2), -0.075, {c: [GOLD, ROSE, MINT][i % 3]})
    b.box(1.0, 0.07, 0.2, 0.72, 3.02, -0.1, {c: CU, bevel: 0.02})
    b.box(0.8, 0.02, 0.05, 0.72, 2.975, -0.15, {c: WARM, glow: true})
    b.bar([[1.5, 3.7, -0.12], [1.5, 2.3, -0.12], [1.5, 1.95, -0.16], [1.42, 1.82, -0.3]], 0.075, {c: CU, n: 8, seg: 10})
    for (const y of [3.1, 2.4]) b.cyl(0.11, 0.07, 1.5, y, -0.12, {c: BRASS, n: 8})
    b.ball(0.055, 1.41, 1.7, -0.31, {c: GOO, glow: true, detail: 1, s: [1, 1.7, 1]})
    b.ball(0.035, 1.41, 1.2, -0.31, {c: GOO, glow: true, detail: 1, s: [1, 1.5, 1]})
    b.lathe([[0.14, 0], [0.19, 0.3], [0.2, 0.31], [0.17, 0.29], [0.01, 0.27]], 1.41, 0, -0.34, {c: ['#7d8aa8', '#aeb6c2'], n: 11})
    b.cyl(0.165, 0.015, 1.41, 0.275, -0.34, {c: GOO, glow: true, n: 11})
  })
}
// ---------- the Pond's own front on the plaza, x 26.5 to 35.5: frosted water windows, a door, and lilies over the openings
const TILE = ['#38a398', '#46b8aa', '#2f938b', '#5accba'],
  WATER = ['#2b7f96', '#3fa9b4', '#7fd6d0', '#c9f6ea'],
  BLOOM = ['#ff8fb8', '#ffc3d6', '#e0588f']

// The back of the claim desk, x 30.35 to 31.75: guests' bags wait here on numbered pegs.
function pegs(b) {
  const W = 1.36,
    C = ['#5a4596', '#6f58b0']
  b.at(31.05, Y, 14.87, 0, () => {
    b.box(W, 1.9, 0.04, 0, 3.8, 0, {c: C})
    for (const [x, k] of [[-0.43, 0.6], [0, 1.0], [0.43, 0.6]]) {
      starPlate(b, 0.3 * k, x, 3.95, -0.05, {c: x ? TEAL : GOLD, d: 0.04})
      b.ring(0.36 * k, 0.015, x, 3.95, -0.03, {c: GOLD, n: 18, m: 4})
    }
    b.box(W + 0.1, 0.09, 0.66, 0, 2.86, -0.3, {c: GOLD, bevel: 0.02})
    for (const s of [-1, 1]) b.box(0.06, 2.8, 0.58, s * (W / 2), 1.42, -0.29, {c: [DEEP, TEAL]})
  })
  b.at(31.05, Y, 14.29, 0, () => {
    b.box(W, 2.8, 0.04, 0, 1.42, 0, {c: C})
    b.box(W, 0.14, 0.07, 0, 0.07, -0.02, {c: INK})
    for (const y of [1.02, 1.88, 2.66]) b.box(W, 0.07, 0.08, 0, y, -0.03, {c: GOLD, bevel: 0.015})
    b.box(W - 0.12, 0.025, 0.04, 0, 2.75, -0.06, {c: WARM, glow: true})
    for (let r = 0; r < 3; r++)
      for (let i = 0; i < 4; i++) {
        const x = -0.49 + i * 0.32,
          y = [1.02, 1.88, 2.66][r],
          k = (i * 3 + r * 5) % 7
        b.bar([[x, y, -0.06], [x, y - 0.05, -0.14], [x, y + 0.03, -0.16]], 0.012, {c: INK, n: 4})
        b.cyl(0.045, 0.015, x + 0.13, y, -0.075, {c: CREAM, n: 9, rx: PI / 2})
        if (k < 6) {
          const c = PAINT[(i + r * 2) % 6],
            h = 0.3 + 0.05 * (k % 3)
          b.bar([[x - 0.08, y - 0.2, -0.14], [x, y - 0.02, -0.15], [x + 0.08, y - 0.2, -0.14]], 0.01, {c: DIM, n: 4})
          b.chamfer(0.24, h, 0.13, x, y - 0.2 - h / 2, -0.14, {c, r: 0.03})
          b.box(0.1, 0.13, 0.012, x, y - 0.32, -0.215, {c: CREAM})
        }
      }
  })
}

function lily(b, x, y, z, r, k) {
  // an open flower seen from the front
  for (const [n, q, c, o] of [[8, 1, BLOOM[(k + 2) % 3], 0], [7, 0.72, BLOOM[k % 3], 0.03], [5, 0.42, '#fff0f5', 0.06]])
    for (let i = 0; i < n; i++)
      b.slab([[0, 0], [q * r * 0.24, q * r * 0.5], [0, q * r], [-q * r * 0.24, q * r * 0.5]], 0.03, x, y, z - o, {c, rz: (i * tau) / n + q})
  b.ball(r * 0.17, x, y, z - 0.1, {c: WARM, glow: true, detail: 1})
}

function window(b, x0, x1, seed) {
  const w = x1 - x0,
    x = (x0 + x1) / 2,
    z = 0.08,
    lo = 1.0,
    hi = 3.02,
    n = Math.max(5, Math.round(w / 0.36)),
    m = 6
  b.box(w, lo, 0.1, x, Y + lo / 2, z, {c: '#54305e'})
  for (let r = 0; r < 6; r++)
    for (let i = 0; i <= w / 0.24; i++) {
      const u = x0 + 0.12 + i * 0.24 + (r % 2 ? 0.12 : 0)
      if (u < x1 - 0.1)
        b.cyl(0.135, 0.035, u, Y + 0.2 + r * 0.145, z - 0.06 - 0.005 * (6 - r), {c: TILE[(r * 3 + i + seed) % 4], n: 9, rx: PI / 2})
    }
  b.box(w, 0.1, 0.14, x, Y + 0.05, z - 0.05, {c: INK})
  b.box(w, 0.07, 0.2, x, Y + lo, z - 0.03, {c: GOLD, bevel: 0.02})
  b.box(w, 0.07, 0.16, x, Y + hi, z - 0.02, {c: GOLD, bevel: 0.02})
  b.box(w, 0.24, 0.12, x, Y + hi + 0.14, z, {c: [DEEP, TEAL]})
  // Frosted panes: cut facets of water, dark below and pale at the surface. They are solid, so nobody looks in.
  const P = (i, j) => [
    x0 + (w * (i + (j % 2 && i && i < n ? 0.4 : 0))) / n,
    Y + lo + ((hi - lo) * (j + (j && j < m ? 0.3 * sin(i * 2.3 + j * 1.7 + seed) : 0))) / m,
  ]
  for (let j = 0; j < m; j++)
    for (let i = 0; i < n; i++) {
      const a = P(i, j),
        c = P(i + 1, j),
        d = P(i, j + 1),
        e = P(i + 1, j + 1)
      ;[[a, c, d], [c, e, d]].forEach((t, k) => {
        const q = ((j + k * 0.5) / m) * 3,
          f = Math.min(2, Math.floor(q))
        b.slab(t, 0.02, 0, 0, z, {c: mix(mix(WATER[f], WATER[f + 1], q - f), '#ffffff', 0.05 * ((i * 3 + j * 5 + k) % 4))})
      })
    }
  for (let i = 0; i < w / 0.3; i++) {
    const u = x0 + 0.16 + i * 0.3,
      h = 0.7 + 0.95 * Math.abs(sin(i * 1.7 + seed)),
      l = 0.14 * sin(i * 2.1 + seed)
    b.bar(
      [[u, Y + lo, z - 0.03], [u + l * 0.3, Y + lo + h * 0.5, z - 0.035], [u + l, Y + lo + h, z - 0.03]],
      t => 0.024 - 0.014 * t,
      {c: '#1d5f63', n: 4, seg: 8},
    )
    for (const s of [-1, 1])
      b.slab(
        [[0, 0], [s * 0.07, 0.1], [s * 0.16, 0.22], [s * 0.03, 0.13]],
        0.01,
        u + l * 0.35,
        Y + lo + h * (s > 0 ? 0.45 : 0.62),
        z - 0.03,
        {c: i % 2 ? '#2a8d74' : '#1d5f63'},
      )
    if (i % 3 === 1)
      for (let k = -2; k <= 2; k++)
        b.slab(
          [[0, 0], [0.035, 0.09], [0, 0.19], [-0.035, 0.09]],
          0.014,
          u + l,
          Y + lo + h,
          z - 0.04,
          {c: BLOOM[Math.abs(k)], rz: k * 0.42},
        )
  }
  b.box(w - 0.1, 0.026, 0.03, x, Y + hi - 0.05, z - 0.06, {c: '#c8fff4', glow: true})
  for (const u of [x0 + 0.035, x1 - 0.035]) b.box(0.07, hi - lo, 0.12, u, Y + (lo + hi) / 2, z - 0.03, {c: GOLD, bevel: 0.015})
  if (w > 3) b.box(0.05, hi - lo, 0.08, x, Y + (lo + hi) / 2, z - 0.03, {c: GOLD, bevel: 0.012})
}

function band(b, x0, x1, seed) {
  // lilies and pads carved into the panel over an opening, y 3.45 to 5.3
  const w = x1 - x0 - 0.62,
    x = (x0 + x1) / 2,
    z = -0.2
  b.box(w, 1.72, 0.05, x, 4.4, z, {c: ['#2a4f7a', '#2f8f9c'], bevel: 0.02})
  for (const y of [3.52, 5.28]) b.box(w + 0.04, 0.08, 0.14, x, y, z - 0.04, {c: GOLD, bevel: 0.02})
  for (let k = 0; k < 3; k++) {
    const P = [],
      n = 20
    for (let i = 0; i <= n; i++) {
      const u = x - w / 2 + (w * i) / n
      P.push([u, 4.05 + k * 0.42 + 0.06 * sin(u * 2.6 + k * 2 + seed), z - 0.045])
    }
    b.bar(P, 0.02, {c: ['#5accba', '#8be0cc', '#c8fff4'][k], n: 4, smooth: false})
  }
  const q = Math.max(3, Math.round(w / 0.95))
  for (let i = 0; i < q; i++) {
    const u = x - w / 2 + (w * (i + 0.5)) / q,
      y = 4.35 + (i % 2 ? 0.24 : -0.12)
    for (const [dx, dy, r] of [[-0.24, -0.14, 0.3], [0.26, 0.02, 0.24]]) {
      b.cyl(r, 0.05, u + dx, y + dy, z - 0.06, {c: ['#3fa86a', '#5cc07a'][(i + (dx > 0)) % 2], n: 11, rx: PI / 2})
      b.ring(r * 0.96, 0.018, u + dx, y + dy, z - 0.085, {c: '#a8e08a', n: 14, m: 4})
    }
    lily(b, u, y, z - 0.12, i % 2 ? 0.32 : 0.4, i + seed)
  }
  for (let i = 0; i < w / 0.42; i++) b.ball(0.03, x - w / 2 + 0.2 + i * 0.42, 3.66, z - 0.07, {c: '#fff1d2', glow: true, detail: 1})
}

function door(b) {
  // x 33.28 to 35.5; a reed curtain of glass beads hangs from 1.05 m up, so the walk stays open and the view does not
  const x0 = 33.28,
    x1 = 35.5,
    a = 33.98,
    c = 35.3,
    z = 0.06,
    m = (a + c) / 2
  for (const [p, q] of [[x0, a], [c, x1]]) {
    b.box(q - p, 3.2, 0.16, (p + q) / 2, Y + 1.6, z + 0.02, {c: [DEEP, TEAL]})
    for (let r = 0; r < 6; r++)
      for (let u = p + 0.12; u < q - 0.06; u += 0.22)
        b.cyl(0.12, 0.035, u + (r % 2 ? 0.05 : 0), Y + 0.2 + r * 0.145, z - 0.075 - 0.005 * (6 - r), {
          c: TILE[(r * 3 + Math.round(u * 9)) % 4],
          n: 9,
          rx: PI / 2,
        })
  }
  b.box(c - a, 0.62, 0.16, m, Y + 2.9, z + 0.02, {c: [DEEP, TEAL]})
  for (const u of [a, c]) {
    b.box(0.12, 2.6, 0.26, u, Y + 1.3, z - 0.04, {c: GOLD, bevel: 0.03})
    b.ball(0.1, u, Y + 2.68, z - 0.08, {c: '#fff1d2', detail: 1})
  }
  b.bar(
    [
      [a, Y + 2.62, z - 0.06],
      [a + 0.28, Y + 2.86, z - 0.08],
      [m, Y + 2.96, z - 0.09],
      [c - 0.28, Y + 2.86, z - 0.08],
      [c, Y + 2.62, z - 0.06],
    ],
    0.05,
    {c: GOLD, n: 7},
  )
  lily(b, m, Y + 3.0, z - 0.16, 0.24, 1)
  b.box(c - a, 0.03, 0.34, m, Y + 0.015, z - 0.04, {c: DIM})
  for (let i = 0; i < 18; i++) {
    const u = a + 0.09 + (i * (c - a - 0.18)) / 17,
      o = (i % 2) * 0.05,
      e = 1.05 + 0.1 * Math.abs(sin(i * 1.3))
    for (let y = 2.56, k = 0; y > e; y -= 0.12, k++)
      b.slab(
        [[0, 0.062], [0.045, 0], [0, -0.062], [-0.045, 0]],
        0.02,
        u,
        Y + y + (i % 2) * 0.06,
        z + 0.12 + o,
        {c: [WATER[3], WATER[2], '#ffd3dc', TILE[3]][(i * 2 + k) % 4]},
      )
  }
  b.box(c - a, 0.05, 0.12, m, Y + 2.62, z + 0.14, {c: GOLD})
  // the door itself stands folded back inside, with a budling for a handle: one eye, a collar of petals
  b.box(0.05, 2.4, 1.02, c + 0.1, Y + 1.22, z + 0.66, {c: ['#6fa596', '#a8d6c4'], bevel: 0.015})
  b.box(0.02, 1.1, 0.72, c + 0.07, Y + 1.6, z + 0.66, {c: WATER[3]})
  b.at(c + 0.05, Y + 1.08, z + 1.0, PI / 2, () => {
    for (let i = 0; i < 6; i++)
      b.slab([[0, 0.02], [0.04, 0.08], [0, 0.15], [-0.04, 0.08]], 0.02, 0, 0, -0.015, {c: DIM, rz: (i * PI) / 3})
    b.lathe([[0.03, -0.09], [0.08, -0.05], [0.09, 0.02], [0.05, 0.1], [0, 0.17]], 0, 0, -0.05, {c: GOLD, n: 9, s: [1, 1, 0.7]})
    b.cyl(0.036, 0.015, 0, 0.01, -0.115, {c: CREAM, n: 12, rx: PI / 2})
    b.cyl(0.017, 0.015, 0.004, 0.01, -0.124, {c: INK, n: 8, rx: PI / 2})
  })
  // a lamp on the pier: a bud on a brass stem; under it a stone bowl that drips, for muddy boots
  const u = 33.62
  b.bar([[u, Y + 1.95, z - 0.08], [u, Y + 2.25, z - 0.2], [u, Y + 2.5, z - 0.34]], 0.024, {c: GOLD, n: 6})
  for (let k = 0; k < 6; k++)
    b.slab(
      [[0, -0.02], [0.075, -0.13], [0, -0.27], [-0.075, -0.13]],
      0.02,
      u + 0.06 * sin((k * tau) / 6),
      Y + 2.52,
      z - 0.34 - 0.06 * cos((k * tau) / 6),
      {c: BLOOM[k % 3], ry: (-k * tau) / 6, rx: 0.2},
    )
  b.ball(0.085, u, Y + 2.34, z - 0.34, {c: '#fff0c4', glow: true, detail: 1, s: [1, 1.3, 1]})
  b.at(33.5, Y, -0.44, 0, () => {
    b.lathe(
      [[0.24, 0], [0.17, 0.1], [0.15, 0.3], [0.33, 0.42], [0.36, 0.54], [0.31, 0.55], [0.26, 0.47], [0.01, 0.45]],
      0,
      0,
      0,
      {c: ['#7d8aa8', '#b9c3cf'], n: 9},
    )
    b.cyl(0.29, 0.02, 0, 0.5, 0, {c: '#8fe6e0', glow: true, n: 12})
    b.bar([[-0.05, 0.9, 0.32], [-0.05, 0.98, 0.2], [-0.05, 0.95, 0.06], [-0.05, 0.88, 0.04]], 0.032, {c: GOLD, n: 7})
    b.ball(0.022, -0.05, 0.76, 0.04, {c: '#c8fff4', glow: true, detail: 1, s: [1, 1.7, 1]})
    for (const s of [0, 1]) {
      b.chamfer(0.1, 0.06, 0.25, 0.42 + s * 0.14, 0.03, -0.02, {c: INK, r: 0.015})
      b.lathe([[0.05, 0], [0.06, 0.14], [0.055, 0.26], [0.066, 0.27]], 0.42 + s * 0.14, 0.05, 0.05, {c: '#ffcf3a', n: 8})
    }
    b.box(0.02, 0.2, 0.08, 0.2, 0.34, -0.24, {c: DIM, rz: 0.4})
    b.box(0.05, 0.05, 0.1, 0.25, 0.23, -0.24, {c: CREAM, rz: 0.4})
  })
}

function drift() {
  let lights // small lights that wander behind the frost
  const g = new T.IcosahedronGeometry(0.035, 1),
    m = new T.MeshBasicMaterial({color: '#fffbe0'}),
    n = 26,
    o = new T.Object3D()
  lights = new T.InstancedMesh(g, m, n)
  lights.frustumCulled = false
  lights.name = 'pond lights'
  lights.userData.plan = lights.userData.moving = true
  ctx.group('props0').add(lights)
  const set = t => {
    for (let i = 0; i < n; i++) {
      const w = i < 8 ? [26.7, 28.05] : [28.95, 32.55],
        u = (i * 0.618 + 0.012 * t * (i % 2 ? 1 : -1) + 9) % 1
      o.position.copy(V(w[0] + (w[1] - w[0]) * u, Y + 1.35 + 1.3 * ((i * 0.37) % 1) + 0.12 * sin(t * 0.5 + i * 2), 0.045))
      o.scale.setScalar(0.6 + 0.5 * Math.abs(sin(t * 0.7 + i * 1.3)))
      o.updateMatrix()
      lights.setMatrixAt(i, o.matrix)
    }
    lights.instanceMatrix.needsUpdate = true
  }
  set(0)
  return set
}

function pondFront(b) {
  window(b, 26.5, 28.24, 1)
  window(b, 28.76, 32.74, 4)
  door(b)
  band(b, 33, 37.5, 1)
} // the bays west of it carry the crests of their lands (palace.mjs)

export function buildLostAndFound() {
  addStillModel('Lost and found', 'props0', store)
  addStillModel('Goo Sluice · end wall', 'props0', sluiceEnd)
  addStillModel('Claim desk · pegs', 'props0', pegs)
  addStillModel('Pond · plaza front', 'props0', pondFront)
  every(drift())
  ctx.group('props0')
  ctx.sign('THE POND', 34.64, Y + 3.36, -0.36, 1.5, 0.24, '#0a3138', 0, '#b8fff0')
  ctx.sign('Washrooms and family room', 34.64, Y + 3.12, -0.36, 1.5, 0.13, '#0a3138', 0, '#fff2d4')
  ctx.sign('LOST AND FOUND', 19.9, Y + 2.92, 2.1, 2.3, 0.24, '#0a3138', 0, '#ffe39a')
  ctx.sign('THE FOUNDERS', 21.68, Y + 2.92, 1.42, 1.2, 0.13, '#4a3a72', -PI / 2, '#ffe39a')
}
