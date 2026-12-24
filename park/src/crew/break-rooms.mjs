// Where the crew spends a break: the games room, the tea kitchen, and three corners off the Underway streets.
import {teaTiles} from './tea-kitchen-tiles.mjs'
import * as T from 'three'
import {ctx, V} from '../core/scene-context.mjs'
import {fit} from '../style/walls.mjs'
import {board} from '../style/signage.mjs'
import {every} from '../core/clock.mjs'
import {mix, PI, tau, sin, cos} from '../core/prop-kit.mjs'
import {drawText, drawDisc} from '../core/canvas.mjs'
import {addMovingModel} from '../core/place-model.mjs'
import {facing, hangPrints} from '../merchandise/studio-prints.mjs'
const E_ = PI / 2,
  W_ = -PI / 2,
  INK = '#1c1826',
  NAVY = '#2c4560',
  PLUM = '#4a2358',
  PLUM2 = '#7c3683',
  CREAM = '#fff4dc',
  WOOD = '#c08a5a',
  WOOD2 = '#7c4a30',
  MINT = '#a2ffce',
  SAGE = '#7cc09b',
  MOSS = '#3f7a68',
  PEACH = '#ffb98a',
  ORG = '#ff9a52',
  POP = '#ffd54a',
  PINK = '#ff7aa8',
  LILAC = '#8b78c8',
  TEAL = '#168894',
  SKY = '#7fd0e6',
  WARM = '#ffe4a6',
  STEEL = '#b9c7bd'
const SET = [ORG, MINT, PINK, POP, SKY, LILAC, '#c8527a', SAGE]
const rnd = i => {
  const s = sin(i * 127.1 + 3.7) * 43758.5453
  return s - Math.floor(s)
}

const round = (w, h, r, n = 5) => {
  const P = []
  for (const [x, y, a] of [[w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, 1], [-w / 2 + r, -h / 2 + r, 2], [w / 2 - r, -h / 2 + r, 3]])
    for (let i = 0; i <= n; i++) {
      const t = ((a + i / n) * PI) / 2
      P.push([x + r * cos(t), y + r * sin(t)])
    }
  return P
}

// A slab that lies flat is turned with -PI/2: the wall kit leaves out the back of every slab.
// Backs of seats and boards that people walk round get both faces.
const full = (b, P, d, x, y, z, o) => {
  b.slab(P, d, x, y, z, o)
  b.slab(P, d, x, y, z, {...o, ry: (o.ry || 0) + PI, rx: -(o.rx || 0), rz: -(o.rz || 0)})
}
// ---- small furniture -------------------------------------------------------------------------------------------------
// A chair looks along its own -z, like every figure.
const chair = (b, x, z, ry, c, c2 = mix(c, INK, 0.4)) =>
  b.at(x, 0, z, ry, () => {
    b.lathe([[0.2, 0], [0.07, 0.05], [0.06, 0.38], [0.24, 0.44]], 0, 0, 0, {c: [INK, WOOD2], n: 8})
    b.chamfer(0.5, 0.1, 0.48, 0, 0.47, 0, {c: [c2, c], r: 0.04})
    full(b, round(0.52, 0.52, 0.2), 0.06, 0, 0.8, 0.24, {c: [c2, c], bevel: 0.02, rx: 0.08})
    b.slab(round(0.3, 0.26, 0.1), 0.03, 0, 0.82, 0.19, {c: mix(c, CREAM, 0.35)})
  })
const sofa = (b, x, z, ry, w, c, cushions = SET) =>
  b.at(x, 0, z, ry, () => {
    const d = mix(c, INK, 0.4),
      n = Math.round(w / 0.8)
    for (const s of [-1, 1]) for (const f of [-0.3, 0.3]) b.cyl(0.045, 0.14, s * (w / 2 - 0.15), 0.07, f, {c: WOOD2, n: 6})
    b.chamfer(w, 0.24, 0.86, 0, 0.25, 0, {c: [d, c], r: 0.05})
    for (let i = 0; i < n; i++) {
      const u = -w / 2 + 0.14 + ((i + 0.5) * (w - 0.28)) / n,
        k = (w - 0.3) / n
      b.chamfer(k, 0.17, 0.66, u, 0.45, -0.08, {c: [c, mix(c, CREAM, 0.18)], r: 0.06})
      full(b, round(k, 0.56, 0.16), 0.14, u, 0.76, 0.32, {c: [c, mix(c, CREAM, 0.12)], bevel: 0.04, rx: 0.12})
      b.ball(0.022, u, 0.8, 0.2, {c: POP, gem: 1})
    }
    for (const s of [-1, 1]) {
      b.chamfer(0.2, 0.5, 0.84, s * (w / 2 - 0.04), 0.4, 0, {c: [d, c], r: 0.07})
      b.cyl(0.13, 0.86, s * (w / 2 - 0.04), 0.66, 0, {c: [c, mix(c, CREAM, 0.15)], n: 10, rx: PI / 2})
    }
    cushions.slice(0, 2)
      .forEach((k, i) =>
        b.chamfer(0.36, 0.34, 0.13, (i ? 1 : -1) * (w / 2 - 0.36), 0.68, 0.08, {
          c: [mix(k, INK, 0.2), k],
          r: 0.06,
          rx: 0.3,
          ry: (i ? 1 : -1) * 0.35,
          rz: (i ? -1 : 1) * 0.2,
        }),
      )
  })
const table = (b, x, z, r, h, c) =>
  b.at(x, 0, z, 0, () => {
    b.lathe([[0.3, 0], [0.26, 0.05], [0.07, 0.12], [0.06, h - 0.14], [0.2, h - 0.05]], 0, 0, 0, {c: [INK, WOOD2], n: 10})
    b.cyl(r, 0.06, 0, h - 0.02, 0, {c: [WOOD2, c], n: 20})
    b.ring(r, 0.025, 0, h, 0, {c: ORG, rx: PI / 2, n: 20, m: 5})
  })
const cup = (b, x, y, z, k, s = 1) => {
  const c = SET[k % 8],
    h = [0.1, 0.14, 0.08, 0.12][k % 4] * s,
    r = [0.05, 0.042, 0.065, 0.05][(k >> 1) % 4] * s
  b.lathe([[r * 0.7, 0], [r, h * 0.35], [r * (k % 3 ? 1 : 1.25), h]], x, y, z, {c: [mix(c, INK, 0.15), c], n: [8, 6, 9][k % 3]})
  b.cyl(r * 0.86, 0.008, x, y + h * 0.94, z, {c: '#6d3a22', n: 8})
  b.ring(h * 0.32, 0.011 * s, x + r + 0.012, y + h * 0.55, z, {c, n: 8, m: 4})
}
// Three pads that glow while something charges, with one hand radio left on them.
const charger = (b, x, y, z, ry = 0) =>
  b.at(x, y, z, ry, () => {
    b.chamfer(0.5, 0.05, 0.2, 0, 0.025, 0, {c: [INK, NAVY], r: 0.015})
    for (let i = 0; i < 3; i++) b.cyl(0.06, 0.012, -0.16 + i * 0.16, 0.055, 0, {c: [MINT, POP, MINT][i], glow: true, n: 12})
    b.chamfer(0.09, 0.18, 0.05, -0.16, 0.15, 0.01, {c: [INK, ORG], r: 0.012, rx: -0.18})
    b.bar([[-0.13, 0.24, 0.03], [-0.13, 0.36, 0.05]], 0.008, {c: INK, n: 4})
  })
// Water on the wall: a glass drop, one lever, a basin, cups on hooks. Front looks along -z.
const water = (b, x, z, ry) =>
  b.at(x, 0, z, ry, () => {
    b.slab(round(0.86, 1.5, 0.28), 0.06, 0, 1.35, 0, {c: ['#1d5d7a', '#2f8f92'], bevel: 0.02})
    b.lathe(
      [[0.0, 0], [0.17, 0.12], [0.2, 0.28], [0.12, 0.48], [0.0, 0.66]],
      0,
      1.32,
      -0.16,
      {c: ['#3fb7d0', '#c9f6ff'], glow: true, n: 12},
    )
    b.ring(0.17, 0.02, 0, 1.46, -0.16, {c: POP, rx: PI / 2, n: 14})
    b.cyl(0.035, 0.12, 0, 1.27, -0.18, {c: POP, n: 8})
    b.bar([[0, 1.25, -0.18], [0, 1.23, -0.27], [0, 1.17, -0.29]], 0.02, {c: POP, n: 6})
    b.lathe([[0.06, 0], [0.2, 0.08], [0.24, 0.16]], 0, 0.86, -0.2, {c: [NAVY, STEEL], n: 12})
    b.cyl(0.21, 0.01, 0, 1.01, -0.2, {c: SKY, n: 12})
    b.bar([[0, 0.86, -0.18], [0, 0.6, -0.14], [0, 0.4, -0.02]], 0.035, {c: STEEL, n: 6})
    for (let i = 0; i < 3; i++) cup(b, -0.24 + i * 0.22, 1.99 - 0.0 * i, -0.07, i + 1, 0.9)
    b.box(0.74, 0.03, 0.16, 0, 1.975, -0.08, {c: WOOD})
  })
const pot = (b, x, z, s, k) =>
  b.at(
    x,
    0,
    z,
    k,
    () => {
      b.lathe([[0.17, 0], [0.25, 0.12], [0.27, 0.34], [0.22, 0.42]], 0, 0, 0, {c: [mix(SET[k % 8], INK, 0.35), SET[k % 8]], n: 10})
      b.cyl(0.2, 0.02, 0, 0.39, 0, {c: '#3a2c2c', n: 10})
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4,
          h = 0.75 + 0.55 * rnd(i + k * 3),
          o = 0.16 + 0.3 * rnd(i + k),
          q = 0.055 + 0.03 * rnd(i)
        const u = cos(a),
          w = sin(a)
        b.slab(
          [[0, 0], [q, 0.35 * h], [q * 0.9, 0.62 * h], [0, h], [-q * 0.9, 0.62 * h], [-q, 0.35 * h]],
          0.02,
          u * 0.09,
          0.38,
          w * 0.09,
          {c: [['#1f6a56', '#2f7565', '#5b3f8f'][k % 3], ['#7cd08a', '#b4e86a', '#c98bff'][(i + k) % 3]], ry: -a + PI / 2, rx: -o},
        )
      }
    },
    s,
  )
// Daylight that is none: a deep oval in the ceiling with a pale sky and a rim of leaves of metal.
const sky = (b, x, h, z, r) => {
  b.cyl(r, 0.05, x, h + 0.1, z, {c: ['#fff6d8', '#d8f4ff'], glow: true, n: 24})
  b.ring(r + 0.05, 0.08, x, h + 0.05, z, {c: [WOOD2, ORG], rx: PI / 2, n: 24, m: 6})
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8
    b.bar(
      [[x + r * cos(a), h + 0.06, z + r * sin(a)], [x + r * 0.2 * cos(a + 0.5), h + 0.05, z + r * 0.2 * sin(a + 0.5)]],
      0.018,
      {c: WOOD2, n: 4, seg: 1},
    )
  }
  b.ring(r * 0.2, 0.02, x, h + 0.05, z, {c: WOOD2, rx: PI / 2, n: 10, m: 4})
}
const pendant = (b, x, h, z, c, top, s = 1) => {
  b.cyl(0.012, top - h - 0.3, x, (top + h + 0.3) / 2, z, {c: INK, n: 4})
  b.lathe([[0.34, 0], [0.31, 0.1], [0.2, 0.24], [0.05, 0.34]], x, h, z, {c: [c, mix(c, INK, 0.35)], n: 12, s: [s, s, s]})
  b.lathe([[0.1 * s, 0.24 * s], [0.32 * s, 0.01 * s]], x, h, z, {c: ['#6a3a20', WARM], glow: true, n: 12})
  b.lathe([[0, 0.235 * s], [0.11 * s, 0.235 * s]], x, h, z, {c: '#fff0c0', glow: true, n: 12})
  b.ring(0.34 * s, 0.015, x, h, z, {c: POP, rx: PI / 2, n: 16, m: 4})
}

// ---- the games room ---------------------------------------------------------------------------------------------------
const NAMES = [
  ['Pikka', 31],
  ['Oomlo', 28],
  ['Vrill', 27],
  ['Tazzle', 22],
  ['Big Nob', 19],
  ['Sissel', 14],
  ['Wen & Wen', 9],
  ['The new one', 1],
]

export function buildGamesRoom({level = '1', y = 0}) {
  const snacks = []
  const HX = -60.6,
    HZ = 39.25
  fit(
    'games|front',
    b => {
      // glide table: a lit field under a round rim, goals at both ends
      b.at(HX, 0, HZ, 0, () => {
        b.cyl(1.92, 0.014, 0, 0.042, 0, {c: '#2c1a50', n: 32})
        b.ring(1.92, 0.03, 0, 0.045, 0, {c: ORG, rx: PI / 2, n: 36, m: 4})
        for (let i = 0; i < 12; i++) {
          const a = (i * tau) / 12
          b.slab(
            [[0, 0.12], [0.07, 0], [0, -0.12], [-0.07, 0]],
            0.012,
            1.68 * cos(a),
            0.056,
            1.68 * sin(a),
            {c: i % 2 ? MINT : PINK, rx: -PI / 2, ry: -a},
          )
        }
        for (const s of [-1, 1])
          b.lathe([[0.42, 0], [0.36, 0.08], [0.16, 0.2], [0.14, 0.5], [0.36, 0.68]], s * 0.72, 0, 0, {c: [INK, PLUM2], n: 10})
        b.slab(round(2.6, 1.42, 0.4, 6), 0.2, 0, 0.76, 0, {c: [TEAL, '#0d4a54'], rx: -PI / 2, bevel: 0.03})
        b.slab(round(2.36, 1.18, 0.3, 6), 0.02, 0, 0.885, 0, {c: '#e9fbff', glow: true, rx: -PI / 2})
        const rim = round(2.52, 1.34, 0.36, 6).map(([u, v]) => [u, 0.93, v])
        b.bar(rim, 0.06, {c: [ORG, POP], n: 7, closed: true, seg: 48})
        b.box(0.03, 0.006, 1.16, 0, 0.9, 0, {c: PINK, glow: true})
        b.ring(0.26, 0.012, 0, 0.9, 0, {c: PINK, glow: true, rx: PI / 2, n: 20, m: 3})
        for (const s of [-1, 1]) {
          b.ring(0.3, 0.012, s * 1.1, 0.9, 0, {c: TEAL, glow: true, rx: PI / 2, n: 20, m: 3})
          b.box(0.05, 0.09, 0.42, s * 1.26, 0.93, 0, {c: INK})
        }
        // the lamp over it counts the goals
        for (const s of [-1, 1]) b.cyl(0.012, 2.6, s * 0.8, 3.95, 0, {c: INK, n: 4})
        full(b, round(2.0, 0.42, 0.2), 0.34, 0, 2.6, 0, {c: [PLUM, PLUM2], bevel: 0.03})
        b.box(1.7, 0.03, 0.26, 0, 2.375, 0, {c: WARM, glow: true})
      })
      // both rally tables get a rim, bowed legs and a stand of paddles
      for (const [z, o] of [[42, 0.785], [45.8, 0.785]]) {
        for (const s of [-1, 1]) {
          b.box(3.06, 0.05, 0.05, -60.5, o + 0.05, z + s * 0.81, {c: CREAM})
          b.box(0.05, 0.05, 1.66, -60.5 + s * 1.51, o + 0.05, z, {c: CREAM})
          b.bar(
            [
              [-60.5 + s * 1.2, 0.04, z - 0.62],
              [-60.5 + s * 0.95, 0.55, z - 0.3],
              [-60.5 + s * 0.95, 0.55, z + 0.3],
              [-60.5 + s * 1.2, 0.04, z + 0.62],
            ],
            0.045,
            {c: [INK, ORG], n: 6, seg: 12},
          )
          b.bar([[-60.5 + s * 0.95, 0.55, z], [-60.5 + s * 0.5, 0.76, z]], 0.035, {c: ORG, n: 5})
        }
      }
      // snack shelf, open to both sides
      b.at(-65.0, 0, 39.95, E_, () => {
        for (const s of [-1, 1]) full(b, round(0.5, 2.0, 0.2), 0.07, s * 0.63, 1.0, 0, {c: [WOOD2, WOOD], ry: PI / 2, bevel: 0.015})
        b.chamfer(1.4, 0.1, 0.56, 0, 2.03, 0, {c: [ORG, POP], r: 0.03})
        for (let r = 0; r < 4; r++) {
          const h = 0.32 + r * 0.44
          b.box(1.22, 0.05, 0.46, 0, h, 0, {c: [WOOD2, WOOD]})
          b.box(1.22, 0.02, 0.03, 0, h + 0.035, -0.22, {c: WARM, glow: true})
          for (let i = 0; i < 4; i++) {
            const u = -0.45 + i * 0.3,
              k = r * 4 + i,
              c = SET[(k * 3 + r) % 8]
            if ((k + r) % 3 === 0) {
              b.lathe([[0.07, 0], [0.13, 0.06], [0.14, 0.13]], u, h + 0.03, 0, {c: [mix(c, INK, 0.3), c], n: 9})
              for (let j = 0; j < 5; j++)
                b.ball(0.042, u + 0.065 * cos(j * 1.26), h + 0.18, 0.065 * sin(j * 1.26), {c: SET[(k + 3) % 8], gem: 1})
              b.ball(0.045, u, h + 0.22, 0, {c: SET[(k + 3) % 8], gem: 1})
            } else if ((k + r) % 3 === 1) {
              b.cyl(0.085, 0.24, u, h + 0.145, 0, {c: [mix(c, CREAM, 0.3), c], n: 10})
              b.cyl(0.09, 0.045, u, h + 0.285, 0, {c: WOOD2, n: 10})
            } else {
              b.chamfer(0.2, 0.28, 0.13, u, h + 0.17, 0, {c: [mix(c, INK, 0.25), c], r: 0.03, top: [1, 0.5]})
              for (const s of [-1, 1]) {
                const n = [s * sin(E_), -s * cos(E_)]
                snacks.push({
                  key: 'snack-' + ['krunkle', 'brinetwig', 'moonpuff', 'fizzwell'][k % 4],
                  w: 0.16,
                  h: 0.25,
                  on: facing([-65 + u * cos(E_) + 0.068 * n[0], y + h + 0.17, 39.95 + u * sin(E_) + 0.068 * n[1]], n),
                })
              }
            }
          }
        }
      })
      // league board on two bent posts; the wrong side looks at the supper tables
      b.at(-64.92, 0, 43.8, E_, () => {
        for (const s of [-1, 1]) {
          b.bar([[s * 1.72, 0.02, -0.34], [s * 1.72, 0.25, -0.05], [s * 1.72, 2.7, 0]], 0.055, {c: [INK, ORG], n: 7})
          b.bar([[s * 1.72, 0.25, 0.05], [s * 1.72, 0.02, 0.34]], 0.045, {c: INK, n: 6})
          b.ball(0.1, s * 1.72, 2.78, 0, {c: WARM, glow: true})
        }
        full(b, round(3.5, 1.94, 0.16), 0.1, 0, 1.62, 0, {c: [PLUM, PLUM2], bevel: 0.03})
        for (let i = 0; i < 9; i++) b.ball(0.045, -1.44 + i * 0.36, 2.66, 0, {c: [POP, PINK, MINT][i % 3], glow: true, detail: 0})
        b.bar([[-1.72, 2.66, 0], [0, 2.62, 0], [1.72, 2.66, 0]], 0.018, {c: INK, n: 4})
        b.box(3.0, 0.05, 0.2, 0, 0.62, -0.12, {c: WOOD})
        for (let i = 0; i < 6; i++) {
          const u = -1.25 + i * 0.5,
            c = [PINK, TEAL, ORG, LILAC, PINK, MOSS][i]
          full(b, round(0.2, 0.24, 0.09), 0.025, u, 0.83, -0.13, {c: [mix(c, INK, 0.2), c]})
          b.box(0.05, 0.13, 0.035, u, 0.68, -0.13, {c: WOOD2})
        }
      })
      // trophies nobody can explain, on the wall by the stage
      b.at(-65.3, 0, 46.66, E_, () => {
        b.slab(round(1.2, 2.2, 0.3), 0.08, 0, 1.5, 0, {c: [PLUM2, PLUM], bevel: 0.02})
        for (let r = 0; r < 3; r++) {
          b.box(1.0, 0.05, 0.3, 0, 0.86 + r * 0.55, -0.16, {c: [WOOD2, WOOD]})
          b.box(0.94, 0.02, 0.02, 0, 0.825 + r * 0.55, -0.29, {c: WARM, glow: true})
          for (let i = 0; i < 2; i++) {
            const u = -0.24 + i * 0.48,
              h = 0.885 + r * 0.55,
              k = r * 2 + i,
              c = [POP, '#d8dfe8', ORG][k % 3]
            b.box(0.2, 0.07, 0.16, u, h + 0.035, -0.16, {c: INK})
            b.lathe([[0.05, 0.07], [0.02, 0.13], [0.03, 0.18], [0.11, 0.26], [0.12, 0.34]], u, h, -0.16, {c: [mix(c, INK, 0.3), c], n: 9})
            if (k % 2) for (const s of [-1, 1]) b.ring(0.05, 0.014, u + s * 0.13, h + 0.26, -0.16, {c, n: 8, m: 4})
            else b.ball(0.07, u, h + 0.37, -0.16, {c: SET[k], gem: 1})
          }
        }
      })
      // the climbing wall runs on round the corner
      b.at(-65.27, 0, 53.5, E_, () => {
        const C = ['#5d4a78', '#75618b', '#8a76a0', '#4b3c66']
        for (let i = 0; i < 4; i++)
          for (let j = 0; j < 5; j++) {
            const k = i * 5 + j
            b.chamfer(0.98, 0.86, 0.16 + 0.14 * rnd(k), -1.45 + i * 0.96, 0.5 + j * 0.85, -0.05, {
              c: [C[(i + j) % 4], C[(i + j + 1) % 4]],
              r: 0.05,
              rz: 0.05 * (rnd(k + 2) - 0.5),
            })
          }
        for (const [c, H] of [
          [POP, [[-1.6, 0.6], [-1.2, 1.3], [-1.35, 2.1], [-0.7, 2.7], [-0.3, 3.5]]],
          [SKY, [[1.5, 0.5], [1.0, 1.1], [1.2, 1.9], [0.5, 2.4], [0.2, 3.1], [-0.1, 3.9]]],
          [PINK, [[0.2, 0.6], [0.0, 1.4], [0.4, 2.0], [-0.4, 2.0]]],
        ])
          for (const [u, h] of H) b.ball(0.12, u, h, -0.22, {c: [mix(c, INK, 0.2), c], detail: 1, s: [1.2, 0.8, 0.7]})
      })
      // the small stage
      b.at(-65.25, 0, 49.2, E_, () => {
        b.slab(
          [[-1.72, 0], [1.72, 0], [1.72, -1.5], [1.1, -2.3], [-1.1, -2.3], [-1.72, -1.5]],
          0.26,
          0,
          0.15,
          0,
          {c: [WOOD2, WOOD], rx: -PI / 2, bevel: 0.02},
        )
        for (let i = 0; i < 7; i++) b.box(0.03, 0.006, 2.1 - 0.5 * (Math.abs(i - 3) === 3), -1.44 + i * 0.48, 0.306, -1.05, {c: WOOD2})
        const edge = [[1.76, 0.24, -1.5], [1.12, 0.24, -2.35], [-1.12, 0.24, -2.35], [-1.76, 0.24, -1.5]]
        b.bar(edge, 0.028, {c: POP, glow: true, n: 5, smooth: false})
        b.box(1.1, 0.15, 0.36, 0, 0.075, -2.52, {c: [INK, PLUM2], bevel: 0.02})
        // curtain in deep folds under a bowed rail
        for (let i = 0; i < 14; i++) {
          const u = -1.62 + i * 0.25
          b.cyl(0.14, 2.75, u, 1.68, 0.02 - 0.04 * (i % 2), {
            c: [i % 2 ? '#8f2a55' : '#b83a68', i % 2 ? '#c8527a' : '#e0709a'],
            n: 7,
            r2: 0.115,
          })
        }
        b.bar(
          [
            [-1.86, 0.3, -0.12],
            [-1.86, 2.7, -0.12],
            [-1.3, 3.35, -0.14],
            [0, 3.6, -0.16],
            [1.3, 3.35, -0.14],
            [1.86, 2.7, -0.12],
            [1.86, 0.3, -0.12],
          ],
          0.09,
          {c: [ORG, POP], n: 7, seg: 28},
        )
        for (let i = 0; i < 11; i++) {
          const a = (PI * (i + 0.5)) / 11
          b.ball(0.065, 1.78 * cos(a), 2.55 + 1.03 * sin(a), -0.27, {c: i % 2 ? WARM : PINK, glow: true, detail: 0})
        }
        // the breath organ: one lung, nine glass bells, two rows of pads
        b.at(0, 0.28, -0.72, 0, () => {
          b.lathe([[0.5, 0], [0.62, 0.1], [0.55, 0.42], [0.3, 0.7], [0.22, 0.8]], 0, 0, 0.16, {c: [PLUM, LILAC], n: 12})
          for (let i = 0; i < 3; i++) b.ring(0.59 - 0.06 * i, 0.03, 0, 0.16 + 0.17 * i, 0.16, {c: POP, rx: PI / 2, n: 20, m: 5})
          for (let i = 0; i < 9; i++) {
            const t = (i - 4) / 4,
              h = 1.62 + 0.62 * (1 - Math.abs(t)),
              u = t * 1.12,
              c = [PINK, ORG, POP, MINT, SKY, LILAC, PINK, ORG, MINT][i]
            b.bar([[t * 0.14, 0.72, 0.16], [t * 0.55, 1.0, 0.2], [u, 1.15, 0.16], [u, h, 0.1]], 0.034, {c: [ORG, POP], n: 6, seg: 10})
            b.lathe([[0.035, 0], [0.06, 0.1], [0.13, 0.24], [0.2, 0.32]], u, h, 0.1, {c: [mix(c, CREAM, 0.15), c], glow: true, n: 10})
          }
          b.slab([[-0.75, 0], [0.75, 0], [0.62, 0.34], [-0.62, 0.34]], 0.1, 0, 0.78, -0.28, {c: [WOOD2, WOOD], rx: -0.95, bevel: 0.02})
          for (let i = 0; i < 8; i++)
            for (let j = 0; j < 2; j++)
              b.cyl(0.05, 0.03, -0.53 + i * 0.15, 0.88 + j * 0.09, -0.34 + j * 0.12, {c: [MINT, POP][j], glow: true, rx: 0.62, n: 9})
        })
        for (const s of [-1, 1]) {
          b.chamfer(0.42, 0.62, 0.36, s * 1.36, 0.6, -0.6, {c: [INK, PLUM2], r: 0.04})
          b.ring(0.13, 0.025, s * 1.36, 0.66, -0.79, {c: ORG, n: 14, m: 5})
          b.cyl(0.1, 0.02, s * 1.36, 0.66, -0.785, {c: INK, rx: PI / 2, n: 12})
          b.ball(0.04, s * 1.36, 0.42, -0.79, {c: MINT, glow: true, detail: 0})
        }
      })
      // bean seats before the stage, each with a back
      BEANS.forEach(([x, z, a], i) =>
        b.at(x, 0, z, a, () => {
          const c = [ORG, TEAL, PINK, POP][i]
          b.lathe([[0.3, 0], [0.46, 0.08], [0.47, 0.26], [0.34, 0.44], [0.0, 0.47]], 0, 0, 0, {c: [mix(c, INK, 0.35), c], n: 12})
          b.ball(0.36, 0, 0.62, 0.22, {c: [c, mix(c, CREAM, 0.25)], detail: 1, s: [1.05, 0.95, 0.55]})
          b.ball(0.03, 0, 0.95, 0.26, {c: CREAM, gem: 1})
        }),
      )
    },
    'crew',
    level,
    0,
    y,
    0,
    0,
    false,
  )
  board({
    key: 'gleague',
    level,
    x: -64.92,
    y,
    z: 43.8,
    ang: E_,
    p: {x: 0, y: 1.7, w: 3.26, h: 1.62, z: -0.09},
    bg: '#2a1238',
    px: 230,
    draw: (g, W, H) => {
      drawText(g, 'Rally league', W * 0.035, H * 0.1, H * 0.13, MINT)
      drawText(g, 'week 31 of 40', W * 0.965, H * 0.1, H * 0.065, PEACH, 'right', '700')
      NAMES.forEach(([n, p], i) => {
        const v = H * (0.235 + i * 0.094),
          c = [POP, MINT, PINK, ORG, SKY, LILAC, SAGE, CREAM][i]
        g.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(255,255,255,.1)'
        g.fillRect(W * 0.03, v - H * 0.042, W * 0.94, H * 0.084)
        drawText(g, String(i + 1), W * 0.065, v, H * 0.066, c, 'center')
        for (let e = 0; e < 1 + (i % 3); e++) drawDisc(g, W * (0.115 + e * 0.018), v, H * 0.02, c)
        drawText(g, n, W * 0.19, v, H * 0.064, CREAM)
        g.fillStyle = c
        g.fillRect(W * 0.45, v - H * 0.02, (W * 0.38 * p) / 31, H * 0.04)
        drawText(g, String(p), W * 0.945, v, H * 0.066, c, 'right')
      })
    },
  })
  board({
    key: 'gleagueback',
    level,
    x: -64.92,
    y,
    z: 43.8,
    ang: W_,
    p: {x: 0, y: 1.7, w: 3.26, h: 1.62, z: -0.09},
    bg: '#5a2a66',
    px: 200,
    draw: (g, W, H) => {
      drawText(g, 'House rules', W * 0.05, H * 0.13, H * 0.14, POP)
      ;['Loser pours the tea.', 'Three hands? Use two.', 'No floating over the net.', 'A lost ball belongs to the finder.'].forEach(
        (t, i) => {
          drawDisc(g, W * 0.075, H * (0.34 + i * 0.16), H * 0.032, [MINT, PINK, ORG, SKY][i])
          drawText(g, t, W * 0.125, H * (0.34 + i * 0.16), H * 0.085, CREAM, 'left', '700')
        },
      )
      g.save()
      g.translate(W * 0.84, H * 0.5)
      g.rotate(0.35)
      g.fillStyle = PINK
      g.beginPath()
      g.ellipse(0, -H * 0.1, H * 0.17, H * 0.21, 0, 0, tau)
      g.fill()
      g.fillStyle = WOOD
      g.fillRect(-H * 0.035, H * 0.09, H * 0.07, H * 0.22)
      g.restore()
      drawDisc(g, W * 0.93, H * 0.2, H * 0.05, CREAM)
    },
  })
  for (const [a, s] of [[0, -1], [PI, 1]])
    board({
      key: 'gscore' + s,
      level,
      x: HX,
      y,
      z: HZ,
      ang: a,
      p: {x: 0, y: 2.61, w: 1.7, h: 0.32, z: -0.21},
      bg: '#1c1026',
      px: 220,
      draw: (g, W, H) => {
        drawText(g, '4', W * 0.12, H * 0.54, H * 0.8, PINK, 'center')
        drawText(g, 'GLIDE', W * 0.5, H * 0.54, H * 0.52, CREAM, 'center')
        drawText(g, '6', W * 0.88, H * 0.54, H * 0.8, MINT, 'center')
      },
    })
  // the puck, and one breath of light rising out of each bell
  const m = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshBasicMaterial(), 19),
    o = new T.Object3D(),
    q = new T.Color(),
    tri = (v, p) => {
      const k = (((v / p) % 2) + 2) % 2
      return k < 1 ? k * 2 - 1 : 3 - k * 2
    }
  m.name = 'games room'
  m.userData.plan = true
  m.frustumCulled = false
  for (let i = 0; i < 19; i++) m.setColorAt(i, q.set(i ? SET[i % 8] : '#ff4f7a'))
  ctx.group('walls' + level).add(m)
  hangPrints('walls' + level, 'Off Shift', snacks, {plan: m.userData.plan})
  // the two strikers slide over to where the puck arrives, so it turns on them and never runs through
  const puckX = t => 0.74 * tri(t + 0.7, 1.15),
    puckZ = t => 0.42 * tri(t + 0.3, 0.83)
  for (const [i, s] of [-1, 1].entries())
    addMovingModel(
      'games room · striker ' + i,
      'walls' + level,
      [HX + s * 0.92, y + 0.9, HZ + s * 0.14],
      b =>
        b.lathe([[0.095, 0], [0.09, 0.03], [0.03, 0.045], [0.034, 0.1]], 0, 0, 0, {c: [PINK, ORG][i], n: 12}),
      (o, t) => {
        const w = Math.min(1, Math.max(0, 0.5 + (s * puckX(t)) / 1.48)),
          z = Math.max(-0.36, Math.min(0.36, puckZ(t)))
        o.position.z = -(HZ + s * 0.14 + (z - s * 0.14) * w * w * (3 - 2 * w))
      },
    )
  every(t => {
    o.position.copy(V(HX + puckX(t), y + 0.915, HZ + puckZ(t)))
    o.scale.set(0.075, 0.02, 0.075)
    o.updateMatrix()
    m.setMatrixAt(0, o.matrix)
    for (let i = 1; i < 19; i++) {
      const n = i % 9,
        s = (((t * 0.32 + rnd(i)) % 1) + 1) % 1,
        u = (n - 4) / 4
      o.position.copy(
        V(
          -65.25 + 0.62 + 0.12 * sin(t + i),
          y + 0.28 + 2.0 + 0.62 * (1 - Math.abs(u)) + s * 0.95,
          49.2 + u * 1.12 + 0.08 * sin(t * 1.4 + i),
        ),
      )
      o.scale.setScalar(0.055 * sin(PI * s))
      o.updateMatrix()
      m.setMatrixAt(i, o.matrix)
    }
    m.instanceMatrix.needsUpdate = true
  })(0)
}
const BEANS = [[-61.75, 48.25, -1.95], [-61.35, 49.3, -1.6], [-61.75, 50.4, -1.2], [-62.6, 47.35, -2.3]]

// ---- the tea kitchen --------------------------------------------------------------------------------------------------
export function buildTeaKitchen({level = '1', y = 0}) {
  teaTiles({level, y})
  fit(
    'tea|kitchen',
    b => {
      b.at(-47.85, 0, 11.95, PI, () => {
        // front looks north; u runs west
        // back: painted tiles (teaTiles in skin-staff.mjs), two shelves
        for (const [h, n] of [[1.76, 13], [2.2, 12]]) {
          b.box(4.1, 0.05, 0.26, -0.5, h, 0.27, {c: [WOOD2, WOOD]})
          b.box(4.0, 0.02, 0.03, -0.5, h - 0.035, 0.16, {c: WARM, glow: true})
          for (let i = 0; i < n; i++) {
            const u = -2.36 + (i * 3.75) / n + 0.1,
              c = SET[(i * 3 + (h > 2 ? 2 : 0)) % 8],
              s = (i * 5) % 4
            if (s === 3) {
              b.lathe([[0.08, 0], [0.12, 0.08], [0.11, 0.18], [0.03, 0.24]], u, h + 0.03, 0.27, {c: [mix(c, INK, 0.3), c], n: 9})
              b.ball(0.025, u, h + 0.28, 0.27, {c: POP, gem: 1})
              b.bar([[u - 0.1, h + 0.12, 0.27], [u - 0.17, h + 0.2, 0.27]], 0.016, {c, n: 4})
            } else {
              const t = 0.16 + 0.05 * s
              b.cyl(0.075, t, u, h + 0.03 + t / 2, 0.27, {c: [mix(c, CREAM, 0.35), c], n: 9})
              b.cyl(0.08, 0.035, u, h + 0.045 + t, 0.27, {c: [WOOD, INK, ORG][s], n: 9})
            }
          }
        }
        for (const u of [-2.5, 1.5]) b.box(0.06, 1.3, 0.28, u, 1.65, 0.27, {c: WOOD2})
        // cupboards with round doors
        b.box(4.1, 0.1, 0.62, -0.5, 0.05, 0.05, {c: INK})
        b.chamfer(4.12, 0.78, 0.74, -0.5, 0.49, 0.02, {c: [MOSS, '#5aa08a'], r: 0.03})
        b.chamfer(4.2, 0.07, 0.86, -0.5, 0.92, 0, {c: [WOOD2, '#e0b07a'], r: 0.025})
        for (let i = 0; i < 4; i++) {
          const u = -2.18 + [0, 0.62, 1.24, 1.86][i],
            c = [CREAM, PEACH, CREAM, POP][i]
          b.slab(round(0.54, 0.62, 0.2), 0.035, u, 0.5, -0.365, {c: [mix(c, INK, 0.12), c], bevel: 0.012})
          b.ball(0.035, u + (i % 2 ? -1 : 1) * 0.17, 0.55, -0.41, {c: ORG, detail: 0})
          b.slab([[0, 0.1], [0.06, 0], [0, -0.1], [-0.06, 0]], 0.012, u, 0.42, -0.392, {c: MOSS})
        }
        // kettle range
        b.at(1.02, 0, 0, 0, () => {
          b.chamfer(0.98, 0.94, 0.84, 0, 0.5, -0.02, {c: ['#c8527a', '#e8808a'], r: 0.06})
          b.chamfer(1.0, 0.06, 0.86, 0, 0.965, -0.02, {c: [INK, '#3a3550'], r: 0.02})
          b.slab(round(0.62, 0.4, 0.16), 0.04, 0, 0.42, -0.45, {c: [INK, '#3a3550'], bevel: 0.015})
          b.slab(round(0.46, 0.25, 0.11), 0.02, 0, 0.42, -0.485, {c: ['#ff7a3a', POP], glow: true})
          b.bar([[-0.3, 0.7, -0.45], [-0.26, 0.7, -0.52], [0.26, 0.7, -0.52], [0.3, 0.7, -0.45]], 0.018, {c: POP, n: 5})
          for (let i = 0; i < 4; i++) b.cyl(0.04, 0.05, -0.33 + i * 0.22, 0.83, -0.46, {c: [POP, CREAM, CREAM, POP][i], rx: PI / 2, n: 9})
          for (const [u, w, c, s] of [[-0.24, -0.1, TEAL, 1], [0.25, 0.05, ORG, 0.82]]) {
            b.ring(0.13, 0.02, u, 1.0, w, {c: '#ff7a3a', glow: true, rx: PI / 2, n: 14, m: 4})
            b.lathe(
              [[0.15, 0], [0.19, 0.06], [0.17, 0.18], [0.08, 0.27], [0.0, 0.28]],
              u,
              1.01,
              w,
              {c: [mix(c, INK, 0.3), c], n: 12, s: [s, s, s]},
            )
            b.ball(0.03, u, 1.01 + 0.31 * s, w, {c: POP, detail: 0})
            b.bar(
              [
                [u - 0.14 * s, 1.01 + 0.17 * s, w],
                [u - 0.1 * s, 1.01 + 0.42 * s, w],
                [u + 0.1 * s, 1.01 + 0.42 * s, w],
                [u + 0.14 * s, 1.01 + 0.17 * s, w],
              ],
              0.018,
              {c: INK, n: 5, seg: 9},
            )
            b.bar(
              [[u + 0.14 * s, 1.01 + 0.1 * s, w], [u + 0.25 * s, 1.01 + 0.16 * s, w], [u + 0.29 * s, 1.01 + 0.26 * s, w]],
              0.026,
              {c, n: 6, seg: 5},
            )
          }
        })
        // sink with a swan tap, rack of plates
        b.lathe([[0.18, 0], [0.27, 0.06], [0.3, 0.13]], -0.42, 0.87, -0.05, {c: [STEEL, '#eef4f2'], n: 14})
        b.cyl(0.25, 0.012, -0.42, 0.975, -0.05, {c: '#63c8d8', n: 14})
        b.bar([[-0.42, 0.95, 0.27], [-0.42, 1.38, 0.27], [-0.42, 1.45, 0.1], [-0.42, 1.32, 0]], 0.024, {c: POP, n: 7, seg: 12})
        for (const s of [-1, 1]) b.ball(0.035, -0.42 + s * 0.15, 1.0, 0.27, {c: [SKY, PINK][s > 0 ? 1 : 0], detail: 0})
        b.box(0.6, 0.03, 0.4, -1.15, 0.975, -0.02, {c: STEEL})
        for (let i = 0; i < 7; i++) {
          const c = [CREAM, PEACH, SAGE, CREAM, SKY, LILAC, CREAM][i]
          b.cyl(0.13 - 0.01 * (i % 3), 0.018, -1.37 + i * 0.075, 1.12, -0.04, {c, rz: PI / 2 - 0.12, n: 12})
        }
        for (const s of [-1, 1])
          b.bar(
            [[-1.44, 1.0, s * 0.17 - 0.02], [-1.44, 1.14, s * 0.17 - 0.02], [-0.86, 1.14, s * 0.17 - 0.02], [-0.86, 1.0, s * 0.17 - 0.02]],
            0.01,
            {c: POP, n: 4, smooth: false},
          )
        // the cup tree: no two cups alike
        b.at(-2.0, 0.95, -0.05, 0, () => {
          b.lathe([[0.2, 0], [0.17, 0.04], [0.05, 0.08], [0.04, 0.62], [0.0, 0.7]], 0, 0, 0, {c: [WOOD2, WOOD], n: 9})
          for (let i = 0; i < 10; i++) {
            const a = i * 2.4,
              h = 0.2 + (i % 5) * 0.105,
              r = 0.2 - 0.012 * (i % 5)
            b.bar(
              [[0, h - 0.05, 0], [r * 0.6 * cos(a), h, r * 0.6 * sin(a)], [r * cos(a), h + 0.05, r * sin(a)]],
              0.012,
              {c: WOOD, n: 4, seg: 3},
            )
            b.at(r * 1.08 * cos(a), h - 0.06, r * 1.08 * sin(a), -a, () => cup(b, 0, 0, 0, i, 1.0))
          }
        })
        // rounded refrigerator covered in notes
        b.at(2.06, 0, 0, 0, () => {
          b.slab(round(0.92, 2.02, 0.3, 6), 0.78, 0, 1.05, 0.02, {c: ['#3f9f98', '#8fe0c8'], bevel: 0.03})
          b.box(0.94, 0.03, 0.02, 0, 1.42, -0.41, {c: '#1d5d63'})
          b.bar([[-0.32, 1.5, -0.4], [-0.32, 1.54, -0.47], [-0.32, 1.78, -0.47], [-0.32, 1.82, -0.4]], 0.02, {c: POP, n: 6, seg: 8})
          b.bar([[-0.32, 0.85, -0.4], [-0.32, 0.89, -0.47], [-0.32, 1.3, -0.47], [-0.32, 1.34, -0.4]], 0.02, {c: POP, n: 6, seg: 8})
          for (const s of [-1, 1])
            b.lathe([[0.06, 0], [0.04, 0.08]], s * 0.32, 0, -0.1, {c: INK, n: 7})
          for (let i = 0; i < 9; i++) {
            const c = [CREAM, POP, PINK, '#d8f4ff', CREAM, MINT, PEACH, CREAM, POP][i],
              u = -0.12 + (i % 3) * 0.22,
              h = 0.62 + ((i / 3) | 0) * 0.27 + 0.04 * (i % 2) + (i > 8 ? 0.1 : 0)
            b.box(0.15 + 0.03 * (i % 2), 0.17 + 0.03 * (i % 3), 0.006, u, h, -0.415, {c, rz: (rnd(i) - 0.5) * 0.35})
            b.ball(0.02, u, h + 0.075, -0.422, {c: SET[(i * 3) % 8], detail: 0})
            for (let j = 0; j < 2; j++) b.box(0.09, 0.012, 0.004, u, h + 0.01 - j * 0.04, -0.42, {c: INK})
          }
          b.lathe([[0.14, 0], [0.2, 0.07], [0.21, 0.14]], 0, 2.08, 0, {c: [MOSS, SAGE], n: 10})
          for (let i = 0; i < 6; i++) b.ball(0.07, 0.1 * cos(i * 1.05), 2.25, 0.1 * sin(i * 1.05), {c: [ORG, PINK, POP][i % 3], detail: 1})
        })
      })
      // the long table, a bench with a back, three lamps low over it
      b.at(-47.95, 0, 14.55, 0, () => {
        b.chamfer(4.6, 0.08, 0.7, 0, 0.75, 0, {c: [WOOD2, '#d99a5e'], r: 0.03})
        b.box(4.4, 0.012, 0.1, 0, 0.796, 0, {c: TEAL})
        for (const s of [-1, 1])
          b.bar(
            [[s * 1.9, 0.03, -0.28], [s * 1.7, 0.4, -0.1], [s * 1.7, 0.72, 0], [s * 1.7, 0.4, 0.1], [s * 1.9, 0.03, 0.28]],
            0.05,
            {c: [INK, ORG], n: 6, seg: 12},
          )
        b.bar([[-1.7, 0.42, 0], [1.7, 0.42, 0]], 0.035, {c: ORG, n: 6})
        b.chamfer(4.5, 0.1, 0.46, 0, 0.45, 0.72, {c: [mix(TEAL, INK, 0.3), TEAL], r: 0.04})
        for (let i = 0; i < 5; i++)
          full(b, round(0.86, 0.46, 0.18), 0.07, -1.8 + i * 0.9, 0.82, 0.98, {
            c: [mix([ORG, PEACH, POP, PINK, ORG][i], INK, 0.2), [ORG, PEACH, POP, PINK, ORG][i]],
            bevel: 0.02,
            rx: 0.08,
          })
        for (let i = 0; i < 4; i++)
          b.lathe([[0.14, 0], [0.05, 0.06], [0.05, 0.42]], -1.95 + i * 1.3, 0, 0.72, {c: INK, n: 7})
        b.bar([[-2.2, 0.5, 0.95], [-2.2, 0.66, 1.02], [2.2, 0.66, 1.02], [2.2, 0.5, 0.95]], 0.03, {c: WOOD2, n: 5, smooth: false})
        // what is on it now
        b.lathe([[0.12, 0], [0.2, 0.08], [0.17, 0.2], [0.06, 0.27]], -0.15, 0.79, 0.05, {c: [LILAC, PINK], n: 11})
        b.bar([[0.02, 0.9, 0.05], [0.14, 0.98, 0.05], [0.17, 1.05, 0.05]], 0.022, {c: PINK, n: 5})
        b.ring(0.08, 0.016, -0.36, 0.92, 0.05, {c: LILAC, n: 9, m: 4})
        ;[[-1.5, 0.12], [-0.7, -0.12], [0.55, 0.14], [1.35, -0.08], [1.62, 0.16]].forEach(([u, w], i) => cup(b, u, 0.79, w, i + 2, 1.05))
        b.lathe([[0.09, 0], [0.2, 0.07]], 0.98, 0.79, 0, {c: [MOSS, SAGE], n: 10})
        for (let i = 0; i < 5; i++)
          b.ball(0.055, 0.98 + 0.08 * cos(i * 1.26), 0.89, 0.08 * sin(i * 1.26), {c: [ORG, PINK, POP][i % 3], detail: 0})
        b.box(0.3, 0.03, 0.22, -1.12, 0.805, 0.08, {c: PLUM2, ry: 0.3})
        b.box(0.28, 0.025, 0.2, -1.12, 0.832, 0.08, {c: CREAM, ry: 0.25})
        charger(b, 2.0, 0.79, 0.02, PI / 2)
        for (let i = 0; i < 3; i++) pendant(b, -1.5 + i * 1.5, 1.86, 0, [TEAL, ORG, TEAL][i], 5.05)
      })
      // the tea counter gets a face: four arched doors under a row of tiles
      b.at(-51.46, 0, 15.185, E_, () => {
        for (let i = 0; i < 4; i++) {
          const u = -0.81 + i * 0.54,
            c = [MOSS, '#2f8f92', MOSS, '#2f8f92'][i]
          b.slab(
            [[-0.22, -0.3], [0.22, -0.3], ...Array.from({length: 7}, (_, k) => [0.22 * cos((PI * k) / 6), 0.08 + 0.2 * sin((PI * k) / 6)])],
            0.04,
            u,
            0.42,
            0,
            {c: [mix(c, INK, 0.25), c], bevel: 0.012},
          )
          b.ball(0.032, u + (i % 2 ? -0.13 : 0.13), 0.44, -0.05, {c: POP, detail: 0})
          b.slab([[0, 0.09], [0.05, 0], [0, -0.09], [-0.05, 0]], 0.012, u, 0.56, -0.035, {c: PEACH})
        }
        for (let i = 0; i < 9; i++) b.box(0.225, 0.1, 0.02, -0.96 + i * 0.24, 0.8, -0.01, {c: [PEACH, CREAM, '#3fb0ac'][i % 3]})
      })
    },
    'crew',
    level,
    0,
    y,
    0,
    0,
    false,
  )
  const o = new T.Object3D(),
    m = new T.InstancedMesh(
      new T.IcosahedronGeometry(1, 1),
      new T.MeshBasicMaterial({color: '#fff4e2', transparent: true, opacity: 0.34, depthWrite: false}),
      10,
    )
  m.name = 'kettle steam'
  m.userData.plan = true
  m.frustumCulled = false
  ctx.group('walls' + level).add(m)
  every(t => {
    for (let i = 0; i < 10; i++) {
      const s = (((t * 0.35 + i * 0.2) % 1) + 1) % 1,
        k = i % 2
      o.position.copy(V(-48.87 - (k ? 0.49 : -0.05) + 0.05 * sin(t * 1.7 + i) - 0.1 * s, y + 1.3 + s * 0.55, 11.95 + (k ? -0.05 : 0.1)))
      o.scale.setScalar((0.03 + 0.07 * s * (1.3 - s)) * Math.min(1, s * 7, (1 - s) * 4))
      o.updateMatrix()
      m.setMatrixAt(i, o.matrix)
    }
    m.instanceMatrix.needsUpdate = true
  })(0)
}

// ---- three break corners ----------------------------------------------------------------------------------------------
// x across, z from the street (0) to the back wall (4.6).
const plate = (key, level, x, y, z, t, bg, c, u, h, w) =>
  board({
    key,
    level,
    x,
    y,
    z,
    ang: 0,
    p: {x: u, y: h, w, h: w * 0.6, z: -0.07},
    bg,
    px: 260,
    draw: (g, W, H) => t.forEach((q, i) => drawText(g, q, W / 2, H * (0.54 + (i - (t.length - 1) / 2) * 0.38), H * 0.32, c, 'center')),
  })
const tag = (b, u, h, w, c, z = 4.5) => b.slab(round(w + 0.12, w * 0.6 + 0.12, 0.1), 0.08, u, h, z, {c: [mix(c, INK, 0.5), c], bevel: 0.02})

function lagoon({level = 'B', y = 0, x: X, z: Z}) {
  const R = 1.3,
    C = [-0.05, 1.78]
  fit(
    'break|lagoon',
    b => {
      tag(b, 1.98, 2.42, 0.84, ORG)
      b.slab(round(5.1, 3.0, 0.5), 0.05, 0, 1.75, 4.56, {c: ['#0f3f4c', '#1c6470'], bevel: 0.02})
      // water in three depths, light from above, tall weed at the sides
      b.at(C[0], C[1], 4.5, 0, () => {
        for (const [r, a, c, d] of [
          [R, '#07324f', '#1f9fb4', 0],
          [R * 0.8, '#0c4a6b', '#3fc4c8', -0.012],
          [R * 0.5, '#14688a', '#86ecdc', -0.024],
        ])
          b.slab(
            Array.from({length: 28}, (_, i) => [r * cos((i * tau) / 28), r * 0.98 * sin((i * tau) / 28) + (R - r) * 0.55]),
            0.01,
            0,
            0,
            d,
            {c: [a, c], glow: true},
          )
        for (let i = 0; i < 5; i++) {
          const u = -0.7 + i * 0.33
          b.tri(
            [u, 1.0 - 0.1 * Math.abs(i - 2), -0.034],
            [u + 0.13, 1.0 - 0.1 * Math.abs(i - 2), -0.034],
            [u - 0.18 + 0.02 * i, -0.55, -0.034],
            {c: '#a9f4e4', glow: true},
          )
        }
        for (let i = 0; i < 11; i++) {
          const u = -1.0 + i * 0.2,
            h = 0.35 + 0.55 * Math.abs(u) + 0.2 * rnd(i),
            f = -Math.sqrt(R * R - u * u) + 0.02
          b.bar(
            [[u, f, -0.05], [u + 0.06 * sin(i), f + h * 0.5, -0.05], [u + 0.1 * cos(i * 2), f + h, -0.05]],
            t => 0.035 * (1 - t) + 0.006,
            {c: [['#0f5a50', '#2a7f6a', '#54307f'][i % 3], ['#5fd0a0', '#b4e86a', '#c98bff'][i % 3]], n: 4, seg: 4},
          )
        }
        for (let i = 0; i < 5; i++)
          b.ball(0.17 + 0.07 * rnd(i), -0.6 + i * 0.32, -1.12 + 0.14 * Math.abs(i - 2), -0.05, {
            c: ['#1c4a5c', '#3f8a92'],
            detail: 0,
            s: [1.2, 0.7, 0.3],
          })
        b.ring(R + 0.06, 0.13, 0, 0, -0.08, {c: [ORG, POP], n: 40, m: 7})
        b.ring(R - 0.06, 0.03, 0, 0, -0.17, {c: CREAM, n: 40, m: 4})
        for (let i = 0; i < 12; i++) {
          const a = (i * tau) / 12
          b.cyl(0.05, 0.05, (R + 0.07) * cos(a), (R + 0.07) * sin(a), -0.21, {c: CREAM, rx: PI / 2, n: 6})
        }
      })
      // smaller lights in the side walls carry the water round
      for (const s of [-1, 1])
        for (const [z, r, h] of [[1.0, 0.36, 1.9], [2.0, 0.26, 1.5], [3.75, 0.3, s > 0 ? 2.35 : 2.2]])
          b.at(s * 2.6, h, z, s > 0 ? W_ : E_, () => {
            for (const [q, a, c] of [[1, '#07324f', '#1f9fb4'], [0.62, '#14688a', '#6fd8d0']])
              b.slab(
                Array.from({length: 18}, (_, i) => [q * r * cos((i * tau) / 18), q * r * sin((i * tau) / 18) + (1 - q) * r * 0.6]),
                0.01,
                0,
                0,
                -0.01 - 0.01 * (1 - q),
                {c: [a, c], glow: true},
              )
            b.ball(r * 0.1, -r * 0.3, r * 0.1, -0.03, {c: '#eafff2', glow: true, detail: 0})
            b.ball(r * 0.07, r * 0.25, -r * 0.35, -0.03, {c: '#ffe6a0', glow: true, detail: 0})
            b.ring(r + 0.03, 0.055, 0, 0, -0.03, {c: [WOOD2, ORG], n: 20, m: 5})
          })
      // floor: rings that spread from the window
      for (let i = 0; i < 4; i++)
        b.ring(1.0 + i * 0.55, 0.022, 0, 0.055, 4.4, {c: [SKY, TEAL, '#2f8f92', NAVY][i], rx: PI / 2, ry: 0, n: 40, m: 3, arc: PI})
      // bowed settee toward the glass
      for (let i = 0; i < 3; i++) {
        const a = (i - 1) * 0.36,
          r = 2.55
        b.at(r * sin(a), 0, 4.62 - r * cos(a) + 0.02, PI + a, () => {
          b.chamfer(0.92, 0.26, 0.66, 0, 0.26, 0, {c: [INK, '#1f6a7a'], r: 0.04})
          b.chamfer(0.88, 0.16, 0.58, 0, 0.44, -0.03, {c: [TEAL, '#4fc0b8'], r: 0.05})
          full(b, round(0.9, 0.52, 0.18), 0.12, 0, 0.76, 0.32, {
            c: [i % 2 ? TEAL : '#2f9f9a', i % 2 ? '#5fd0c4' : '#7fe0cc'],
            bevel: 0.03,
            rx: 0.1,
          })
          b.ball(0.022, 0, 0.8, 0.24, {c: POP, gem: 1})
        })
      }
      table(b, 0, 3.45, 0.36, 0.46, '#e0b07a')
      cup(b, -0.14, 0.48, 3.42, 1)
      cup(b, 0.16, 0.48, 3.52, 6)
      charger(b, 2.32, 0.86, 2.0, W_)
      b.at(2.4, 0, 2.0, W_, () => b.chamfer(0.7, 0.08, 0.32, 0, 0.81, 0, {c: [WOOD2, WOOD], r: 0.02}))
      water(b, -2.52, 3.3, E_)
      pot(b, -2.25, 0.5, 1, 1)
      pot(b, 2.25, 0.5, 0.9, 2)
      sky(b, 0, 3.36, 1.1, 0.62)
    },
    'under',
    level,
    X,
    y,
    Z,
    0,
    false,
  )
  plate('brk1', level, X, y, Z + 4.5, ['Lagoon', 'window'], '#0f3f4c', MINT, 1.98, 2.42, 0.84)
  const n = 16,
    o = new T.Object3D(),
    q = new T.Color(),
    m = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshBasicMaterial(), n)
  m.name = 'lagoon seeds'
  m.userData.plan = true
  m.frustumCulled = false
  for (let i = 0; i < n; i++) m.setColorAt(i, q.set(['#eafff2', '#ffe6a0', '#a9f4e4', '#ffb8d8'][i % 4]))
  ctx.group('walls' + level).add(m)
  every(t => {
    for (let i = 0; i < n; i++) {
      const s = (((t * (0.018 + 0.008 * (i % 4)) + rnd(i)) % 1) + 1) % 1,
        h = -1.0 + 2.0 * s,
        w = Math.sqrt(Math.max(0, 1.12 * 1.12 - h * h)),
        u = w * sin(i * 2.4 + t * 0.13) * 0.85,
        k = Math.min(1, s * 6, (1 - s) * 6)
      o.position.copy(V(X + C[0] + u, y + C[1] + h, Z + 4.42))
      o.scale.set((0.022 + 0.02 * rnd(i + 5)) * k, (0.03 + 0.03 * rnd(i + 5)) * k, 0.012)
      o.rotation.z = 0.5 * sin(t * 0.4 + i)
      o.updateMatrix()
      m.setMatrixAt(i, o.matrix)
    }
    m.instanceMatrix.needsUpdate = true
  })(0)
}
const WHERE = [
  'The Low Moon',
  'Aunt Vool’s',
  'Salt Hills',
  'Second Sea',
  'Ember Bay',
  'Up north',
  'Glass Flats',
  'Mum’s',
  'Far Rim',
  'Old Orbit',
]

function postcards({level = 'B', y = 0, x: X, z: Z}) {
  fit(
    'break|cards',
    b => {
      b.slab(round(4.9, 1.98, 0.14), 0.07, 0, 1.98, 4.56, {c: [WOOD2, WOOD], bevel: 0.03})
      b.cyl(1.75, 0.02, 0, 0.05, 2.55, {c: ['#5a2a5e', '#7c3683'], n: 28})
      b.cyl(1.4, 0.02, 0, 0.058, 2.55, {c: PEACH, n: 28})
      b.cyl(1.05, 0.02, 0, 0.066, 2.55, {c: '#c8527a', n: 28})
      b.cyl(0.5, 0.02, 0, 0.074, 2.55, {c: POP, n: 20})
      sofa(b, -0.35, 3.98, 0, 2.7, '#e07a4a', [POP, TEAL])
      sofa(b, -1.78, 1.7, E_, 1.0, TEAL, [PINK])
      table(b, 0.05, 2.62, 0.46, 0.42, '#e0b07a')
      cup(b, -0.2, 0.44, 2.55, 3)
      cup(b, 0.22, 0.44, 2.72, 4)
      b.box(0.24, 0.012, 0.16, 0.02, 0.456, 2.42, {c: CREAM, ry: 0.4})
      b.box(0.24, 0.012, 0.16, 0.12, 0.462, 2.5, {c: SKY, ry: -0.2})
      b.bar([[-0.02, 0.47, 2.36], [0.1, 0.49, 2.42]], 0.008, {c: INK, n: 4})
      // arc lamp over the sofa
      b.lathe([[0.24, 0], [0.22, 0.05], [0.04, 0.08]], 1.5, 0, 4.12, {c: [INK, ORG], n: 12})
      b.bar([[1.5, 0.06, 4.12], [1.55, 1.6, 4.12], [1.1, 2.15, 3.9], [0.55, 1.95, 3.55]], 0.025, {c: POP, n: 6, seg: 18})
      b.lathe([[0.26, 0], [0.22, 0.12], [0.06, 0.24]], 0.55, 1.68, 3.55, {c: [PEACH, '#c8527a'], n: 12})
      b.ball(0.12, 0.55, 1.7, 3.55, {c: WARM, glow: true, detail: 1})
      // writing shelf with blank cards, and the box that takes them
      b.at(2.5, 0, 1.55, W_, () => {
        b.chamfer(1.3, 0.07, 0.44, 0, 0.82, -0.02, {c: [WOOD2, WOOD], r: 0.02})
        for (const s of [-1, 1])
          b.bar([[s * 0.55, 0.8, -0.18], [s * 0.55, 0.5, 0.1]], 0.03, {c: ORG, n: 5})
        for (let i = 0; i < 4; i++) {
          b.box(0.22, 0.05, 0.12, -0.44 + i * 0.26, 0.88, 0.08, {c: WOOD2})
          for (let j = 0; j < 3; j++) b.box(0.19, 0.2, 0.012, -0.44 + i * 0.26, 1.0, 0.05 + j * 0.025, {c: SET[(i * 2 + j) % 8], rx: 0.12})
        }
        charger(b, 0.02, 0.855, -0.14)
        b.slab(round(1.3, 0.7, 0.12), 0.04, 0, 1.65, 0.02, {c: ['#3f6a8a', SKY]})
      })
      b.at(2.42, 0, 2.72, W_, () => {
        b.lathe([[0.2, 0], [0.22, 0.06], [0.22, 0.95], [0.2, 1.1], [0.0, 1.22]], 0, 0, 0, {c: ['#b8344f', '#ff6a7a'], n: 12})
        b.box(0.26, 0.04, 0.04, 0, 0.92, -0.215, {c: INK})
        b.box(0.2, 0.13, 0.02, 0, 0.72, -0.22, {c: CREAM})
      })
      water(b, -2.52, 3.62, E_)
      pot(b, -2.2, 0.55, 1.1, 3)
      sky(b, 0, 3.36, 1.3, 0.62)
      // a string of lamps across the opening of the room
      b.bar([[-2.5, 2.95, 1.0], [-1.2, 2.7, 1.0], [0, 2.62, 1.0], [1.2, 2.7, 1.0], [2.5, 2.95, 1.0]], 0.012, {c: INK, n: 4, seg: 14})
      for (let i = 0; i < 9; i++) {
        const u = -2 + i * 0.5
        b.ball(0.05, u, 2.56 + 0.075 * u * u - 0.0, 1.0, {c: [POP, PINK, SKY][i % 3], glow: true, detail: 0})
      }
    },
    'under',
    level,
    X,
    y,
    Z,
    0,
    false,
  )
  board({
    key: 'brkmap',
    level,
    x: X + 2.5,
    y,
    z: Z + 1.55,
    ang: W_,
    p: {x: 0, y: 1.65, w: 1.2, h: 0.6, z: -0.01},
    bg: '#23506f',
    px: 320,
    draw: (g, W, H) => {
      // where they all went
      const A = [[0.12, 0.62], [0.24, 0.3], [0.38, 0.55], [0.5, 0.24], [0.62, 0.66], [0.76, 0.36], [0.9, 0.6]]
      for (const [u, v, r] of [[0.2, 0.45, 0.2], [0.45, 0.4, 0.16], [0.68, 0.52, 0.22], [0.9, 0.55, 0.13]]) {
        g.fillStyle = '#3f8f9a'
        g.beginPath()
        g.ellipse(W * u, H * v, H * r * 1.3, H * r, 0.3, 0, tau)
        g.fill()
      }
      g.strokeStyle = '#ffd54a'
      g.lineWidth = 5
      g.setLineDash([14, 12])
      g.beginPath()
      A.forEach(([u, v], i) => (i ? g.quadraticCurveTo(W * (u - 0.06), H * (v - 0.25), W * u, H * v) : g.moveTo(W * u, H * v)))
      g.stroke()
      g.setLineDash([])
      A.forEach(([u, v], i) => drawDisc(g, W * u, H * v, H * 0.045, SET[i]))
      drawText(g, 'Who is where', W * 0.04, H * 0.11, H * 0.12, CREAM)
    },
  })
  board({
    key: 'brkcards',
    level,
    x: X,
    y,
    z: Z + 4.5,
    ang: 0,
    p: {x: 0, y: 1.98, w: 4.66, h: 1.78, z: -0.02},
    bg: '#e6cfa4',
    px: 300,
    draw: (g, W, H) => {
      for (let i = 0; i < 240; i++) drawDisc(g, W * rnd(i), H * rnd(i + 500), 2, 'rgba(120,80,40,.25)')
      g.save()
      g.translate(W / 2, H * 0.095)
      g.rotate(-0.008)
      g.fillStyle = '#7a2f4a'
      g.fillRect(-W * 0.2, -H * 0.065, W * 0.4, H * 0.13)
      drawText(g, 'Wish you were here', 0, H * 0.006, H * 0.095, '#ffd54a', 'center')
      g.restore()
      for (let i = 0; i < 30; i++) {
        const c = i % 10,
          r = (i / 10) | 0,
          w = W * 0.082,
          h = w * 0.72,
          x = W * (0.058 + c * 0.0982) + (rnd(i) - 0.5) * 14,
          v = H * (0.31 + r * 0.265) + (rnd(i + 9) - 0.5) * 12,
          A = ['#1c2a5c', '#5a2a66', '#0f4a5a', '#7a2f3a', '#2a5a4a'][i % 5],
          B = ['#ff9a7a', '#ffd08a', '#7fe0d0', '#c9a6ff', '#ffb8d0'][(i * 3) % 5],
          K = ['#ff7f6a', '#3f8f7a', '#8b6fd6', '#e2a24c'][(i * 7) % 4]
        g.save()
        g.translate(x, v)
        g.rotate((rnd(i + 3) - 0.5) * 0.2)
        g.fillStyle = 'rgba(60,30,20,.3)'
        g.fillRect(-w / 2 + 5, -h / 2 + 7, w, h)
        g.fillStyle = '#fff8e6'
        g.fillRect(-w / 2, -h / 2, w, h)
        g.beginPath()
        g.rect(-w / 2 + 6, -h / 2 + 6, w - 12, h - 12)
        g.clip()
        const q = g.createLinearGradient(0, -h / 2, 0, h / 2)
        q.addColorStop(0, A)
        q.addColorStop(1, B)
        g.fillStyle = q
        g.fillRect(-w, -h, 2 * w, 2 * h)
        drawDisc(g, w * (rnd(i + 20) - 0.5) * 0.6, -h * 0.18, h * (0.09 + 0.1 * rnd(i + 30)), i % 2 ? '#fff0c0' : '#ffd0e0')
        if (i % 3 === 0) drawDisc(g, w * 0.25, -h * 0.25, h * 0.05, '#ffffff')
        if (i % 4 === 3) {
          g.fillStyle = 'rgba(255,255,255,.35)'
          for (let j = 0; j < 4; j++) g.fillRect(-w / 2, h * (0.08 + j * 0.1), w, h * 0.03)
          g.fillStyle = K
          g.beginPath()
          g.moveTo(-w * 0.2, h * 0.22)
          g.lineTo(0, -h * 0.12)
          g.lineTo(w * 0.16, h * 0.22)
          g.fill()
        } else
          for (let j = 0; j < 2; j++) {
            g.fillStyle = j ? K : mix(K, A, 0.5)
            g.beginPath()
            g.moveTo(-w / 2, h / 2)
            for (let k = 0; k <= 8; k++)
              g.lineTo(
                -w / 2 + (w * k) / 8,
                h * (0.12 + j * 0.14) + h * 0.17 * sin(k * (1 + (i % 3)) * 0.7 + i + j * 2) * (i % 2 && k % 2 ? 1.4 : 0.8),
              )
            g.lineTo(w / 2, h / 2)
            g.fill()
          }
        g.restore()
        g.save()
        g.translate(x, v)
        if (i % 3 === 1) {
          drawText(g, WHERE[((i / 3) | 0) % 10], 0, h * 0.33, h * 0.17, '#fff8e6', 'center')
        }
        drawDisc(g, 0, -h * 0.47, 7, ['#ff5f7a', '#ffd54a', '#3fb0ac'][i % 3])
        g.restore()
      }
    },
  })
}

function parlor({level = 'B', y = 0, x: X, z: Z}) {
  fit(
    'break|games',
    b => {
      // floor of hexes, some lit from inside
      for (let i = -3; i <= 3; i++)
        for (let j = 0; j < 5; j++) {
          const x = i * 0.72,
            z = 0.75 + j * 0.83 + (i & 1 ? 0.415 : 0)
          if (z > 4.1) continue
          b.cyl(0.4, 0.02, x, 0.05, z, {c: [PLUM, PLUM2, '#3f3a78', LILAC, '#5a2a66'][(i * 2 + j * 3 + 20) % 5], n: 6})
        }
      table(b, -0.1, 2.3, 0.62, 0.74, '#d99a5e')
      // the game: seven tiles, a tower that leans, six pieces
      b.at(-0.1, 0.76, 2.3, 0, () => {
        for (let i = 0; i < 7; i++) {
          const a = (i * tau) / 6,
            r = i ? 0.22 : 0
          b.cyl(0.125, 0.02, r * cos(a), 0.01, r * sin(a), {c: [POP, MINT, PINK, SKY, ORG, LILAC, SAGE][i], n: 6})
        }
        for (let i = 0; i < 5; i++) b.chamfer(0.1, 0.05, 0.1, 0.0 + 0.012 * i, 0.045 + i * 0.05, 0, {c: SET[i], r: 0.01, ry: i * 0.5})
        for (let i = 0; i < 6; i++) {
          const a = i * 1.05 + 0.4
          b.lathe([[0.03, 0], [0.015, 0.04], [0.026, 0.07], [0.0, 0.1]], 0.3 * cos(a), 0.02, 0.3 * sin(a), {c: SET[(i * 3) % 8], n: 6})
        }
        for (const [u, w] of [[-0.42, 0.2], [0.4, -0.22]])
          for (let k = 0; k < 4; k++) b.box(0.06, 0.09, 0.006, u + k * 0.035, 0.05, w, {c: CREAM, rz: -0.2 + k * 0.13, rx: -0.3})
      })
      STOOLS.forEach(([u, w, a], i) => chair(b, u, w, a, [ORG, TEAL, PINK, POP][i]))
      pendant(b, -0.1, 1.92, 2.3, '#c8527a', 3.95, 1.15)
      // the bookshelf fills the back wall
      b.at(-0.35, 0, 4.36, 0, () => {
        b.slab(round(4.3, 2.62, 0.3), 0.06, 0, 1.45, 0.2, {c: [PLUM, '#3f3a78']})
        b.chamfer(4.36, 0.16, 0.46, 0, 0.08, 0, {c: [INK, WOOD2], r: 0.03})
        b.chamfer(4.4, 0.12, 0.48, 0, 2.74, 0, {c: [WOOD2, WOOD], r: 0.04})
        for (const u of [-2.12, -0.72, 0.72, 2.12]) b.box(0.08, 2.6, 0.42, u, 1.42, 0, {c: [WOOD2, WOOD], bevel: 0.02})
        for (let c = 0; c < 3; c++)
          for (let r = 0; r < 5; r++) {
            const h = 0.2 + r * 0.5,
              u0 = -2.04 + c * 1.42
            b.box(1.36, 0.045, 0.4, -1.42 + c * 1.42, h, 0, {c: [WOOD2, WOOD]})
            if (r === 4) b.box(1.3, 0.02, 0.03, -1.42 + c * 1.42, h + 0.44, -0.18, {c: WARM, glow: true})
            let u = u0 + 0.06,
              k = c * 17 + r * 5
            const end = u0 + 1.26
            while (u < end - 0.05) {
              const kind = (c * 2 + r) % 4,
                q = SET[(k * 3 + c) % 8]
              if (kind === 1 && u + 0.42 < end) {
                for (let j = 0; j < 3 + (k % 2); j++)
                  b.box(0.38 - 0.02 * j, 0.08, 0.28, u + 0.2, h + 0.065 + j * 0.083, -0.04, {
                    c: [mix(SET[(k + j) % 8], INK, 0.15), SET[(k + j) % 8]],
                    ry: (rnd(k + j) - 0.5) * 0.1,
                  })
                u += 0.46
              } else if (kind === 3 && k % 4 === 2 && u + 0.34 < end) {
                b.lathe(
                  [[0.1, 0], [0.05, 0.06], [0.13, 0.18], [0.07, 0.3], [0.0, 0.34]],
                  u + 0.16,
                  h + 0.025,
                  -0.04,
                  {c: [mix(q, INK, 0.3), q], n: 8},
                )
                u += 0.36
              } else {
                const w = 0.035 + 0.04 * rnd(k),
                  t = 0.26 + 0.13 * rnd(k + 7)
                b.box(w, t, 0.24, u + w / 2, h + 0.025 + t / 2, -0.05, {
                  c: [mix(q, INK, 0.35), mix(q, INK, 0.08)],
                  rz: k % 7 === 6 ? -0.14 : 0,
                })
                if (w > 0.05) b.box(w * 0.7, 0.02, 0.004, u + w / 2, h + 0.025 + t * 0.75, -0.173, {c: CREAM})
                u += w + (k % 7 === 6 ? 0.05 : 0.006)
              }
              k++
            }
          }
      })
      // ring toss on the left wall, scores chalked beside it
      b.at(-2.56, 0, 1.55, E_, () => {
        b.slab(round(1.3, 1.5, 0.3), 0.06, 0, 1.75, 0, {c: [NAVY, '#3f3a78'], bevel: 0.02})
        for (let i = 0; i < 7; i++) {
          const a = (i * tau) / 6,
            r = i ? 0.38 : 0,
            u = r * cos(a),
            h = 1.78 + r * sin(a)
          b.cyl(0.13, 0.02, u, h, -0.045, {c: [POP, MINT, PINK][i % 3], rx: PI / 2, n: 12})
          b.bar([[u, h, -0.05], [u, h + 0.03, -0.2]], 0.022, {c: CREAM, n: 5})
        }
        b.ring(0.1, 0.016, 0.19, 2.09, -0.12, {c: ORG, n: 12, m: 4, rx: 0.3})
        b.ring(0.1, 0.016, -0.38, 1.76, -0.13, {c: SKY, n: 12, m: 4, rx: 0.3})
        b.box(0.9, 0.05, 0.16, 0, 0.95, -0.08, {c: WOOD})
        for (let i = 0; i < 3; i++) b.ring(0.1, 0.016, -0.25 + i * 0.24, 0.99, -0.08, {c: SET[i * 2], rx: PI / 2, n: 12, m: 4})
      })
      b.at(2.42, 0, 1.5, W_, () => {
        b.chamfer(0.8, 0.08, 0.34, 0, 0.82, 0, {c: [WOOD2, WOOD], r: 0.02})
        for (const s of [-1, 1])
          b.bar([[s * 0.3, 0.8, -0.1], [s * 0.3, 0.5, 0.12]], 0.03, {c: ORG, n: 5})
        charger(b, 0, 0.86, -0.02)
        b.slab(round(0.9, 0.9, 0.45), 0.04, 0, 1.75, 0.12, {c: [POP, ORG]})
        b.cyl(0.36, 0.03, 0, 1.75, 0.09, {c: CREAM, rx: PI / 2, n: 20})
        b.bar([[0, 1.75, 0.06], [0.0, 1.99, 0.06]], 0.016, {c: INK, n: 4})
        b.bar([[0, 1.75, 0.06], [0.16, 1.66, 0.06]], 0.02, {c: '#c8527a', n: 4})
      })
      water(b, -2.52, 3.4, E_)
      pot(b, 2.25, 0.55, 1.05, 5)
      sky(b, 0, 3.36, 1.0, 0.6)
    },
    'under',
    level,
    X,
    y,
    Z,
    0,
    false,
  )
  board({
    key: 'brk3',
    level,
    x: X - 0.35,
    y,
    z: Z + 4.12,
    ang: 0,
    p: {x: 0, y: 2.74, w: 1.5, h: 0.105, z: -0.01},
    bg: '#3a2c66',
    px: 420,
    draw: (g, W, H) => drawText(g, 'Your move', W / 2, H * 0.55, H * 0.86, MINT, 'center'),
  })
}
const STOOLS = [[-0.1, 1.32, PI], [0.88, 2.3, W_], [-1.08, 2.3, E_], [-0.1, 3.28, 0]]

export function buildBreakCorners(q) {
  for (const [f, x, z] of [[lagoon, 3, 18.2], [postcards, -11, 57.2], [parlor, 27, 57.2]])
    f({level: q.level, y: q.y, x, z})
}
