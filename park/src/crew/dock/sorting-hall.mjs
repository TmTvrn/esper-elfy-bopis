// The dock hall as a room. A sorting wheel twelve metres above the clean racks turns all day: one basket for every land.
// Full totes ride a high belt from the wheel to the freight lifts. Upper walls carry the lands' colours, a catwalk and lit
// louvres; four hanging numbers and one amber line on the floor say what happens first, second, third and last.
import * as T from 'three'
import {ctx, V} from '../../core/scene-context.mjs'
import {fit} from '../../style/walls.mjs'
import {define, geometry, solid, lit, mix, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {board} from '../../style/signage.mjs'
import {every} from '../../core/clock.mjs'
import {since} from '../../motion/turn-of-the-tide.mjs'
import {LANDS} from '../../core/lands.mjs'
import {crest} from '../../style/crests.mjs'
const NAVY = '#2c4560',
  BLUE = '#5d7f9a',
  INK = '#1c1826',
  ORANGE = '#ff9a52',
  POP = '#ffd54a',
  STEEL = '#b7bfc7',
  STEEL2 = '#77818e',
  WARM = '#fff0c8'
const ORDER = ['star', 'tide', 'pipe', 'dig', 'yard', 'orchard', 'market', 'clock', 'collect', 'midway', 'paper', 'cloud']
const HUB = [-46.95, 8.05, 76],
  R = 3.45
const arrow = (b, x, z, a, y, s, c) =>
  b.at(x, y, z, a, () => {
    const P = [[0, s], [s * 0.8, -s * 0.5], [0, -s * 0.12], [-s * 0.8, -s * 0.5]]
    b.slab(P, 0.012, 0, 0, 0, {c, rx: -PI / 2})
  })

define(
  'sortwheel',
  b => {
    for (const z of [-0.42, 0.42]) {
      b.ring(R, 0.13, 0, 0, z, {c: ORANGE, n: 32, m: 4})
      b.ring(R - 0.42, 0.06, 0, 0, z, {c: POP, n: 32, m: 3})
      b.ring(R - 0.2, 0.045, 0, 0, z * 1.05, {c: WARM, glow: true, n: 32, m: 3})
      b.ring(1.35, 0.06, 0, 0, z * 1.1, {c: ORANGE, n: 20, m: 4})
      b.ring(1.2, 0.03, 0, 0, z * 1.2, {c: WARM, glow: true, n: 20, m: 4})
      for (let i = 0; i < 12; i++) {
        const a = (i * tau) / 12
        b.box(0.13, R - 0.5, 0.09, sin(a) * (R / 2 + 0.05), cos(a) * (R / 2 + 0.05), z, {c: [NAVY, '#3f6a86'], rz: -a})
        b.ball(0.075, sin(a) * (R - 0.21), cos(a) * (R - 0.21), z * 1.16, {c: WARM, glow: true, gem: 1})
      }
      for (let i = 0; i < 24; i++) {
        const a = ((i + 0.5) * tau) / 24
        b.box(0.24, 0.1, 0.05, sin(a) * (R + 0.02), cos(a) * (R + 0.02), z * 1.3, {c: i % 2 ? INK : POP, rz: -a})
      }
    }
    for (let i = 0; i < 12; i++) {
      const a = (i * tau) / 12
      b.cyl(0.05, 0.9, sin(a) * R, cos(a) * R, 0, {c: STEEL, rx: PI / 2, n: 6})
      const L = LANDS[ORDER[i]]
      b.slab([[-0.34, 1.0], [0.34, 1.0], [0.6, 2.0], [0, 2.36], [-0.6, 2.0]], 0.07, 0, 0, 0, {c: [L.wall[0], L.wall[1]], rz: -a})
      b.slab([[-0.2, 1.3], [0.2, 1.3], [0.3, 1.9], [0, 2.1], [-0.3, 1.9]], 0.12, 0, 0, 0, {c: L.glow, glow: true, rz: -a})
    }
    b.cyl(0.95, 1.1, 0, 0, 0, {c: [NAVY, BLUE], rx: PI / 2, n: 12})
    b.cyl(0.72, 1.2, 0, 0, 0, {c: ORANGE, rx: PI / 2, n: 12})
    b.slab(
      Array.from({length: 16}, (_, i) => {
        const r = i % 2 ? 0.26 : 0.6
        return [r * sin((i * PI) / 8), r * cos((i * PI) / 8)]
      }),
      1.26,
      0,
      0,
      0,
      {c: POP},
    )
    b.ball(0.2, 0, 0, -0.62, {c: WARM, glow: true, detail: 1})
  },
  {ground: false},
)
// The basket's body is near white: every copy is tinted with its land's colour.
define(
  'sortbasket',
  b => {
    b.bar([[-0.5, 0, 0], [-0.5, -0.45, 0]], 0.03, {c: '#8d939b', n: 5})
    b.bar([[0.5, 0, 0], [0.5, -0.45, 0]], 0.03, {c: '#8d939b', n: 5})
    b.cyl(0.04, 1.1, 0, 0, 0, {c: '#8d939b', rz: PI / 2, n: 6})
    b.chamfer(1.12, 0.5, 0.72, 0, -0.72, 0, {c: ['#9a9a9a', '#ffffff'], r: 0.08})
    b.box(1.18, 0.08, 0.78, 0, -0.46, 0, {c: '#ffffff'})
    b.box(0.95, 0.02, 0.55, 0, -0.44, 0, {c: '#33343c'})
    b.box(0.42, 0.36, 0.4, -0.22, -0.32, 0.02, {c: '#d9a877', ry: 0.2, bevel: 0.02})
    b.box(0.34, 0.3, 0.36, 0.24, -0.34, -0.06, {c: '#c08a5a', ry: -0.3, bevel: 0.02})
    b.ball(0.13, 0.04, -0.2, 0.14, {c: '#ffffff', detail: 1})
    b.box(0.4, 0.2, 0.02, 0, -0.72, -0.37, {c: '#26272f', bevel: 0.02})
  },
  {ground: false},
)

export function buildSortingHall({level = '0', y = 0}) {
  // everything below is in park metres; the origin is the park's own
  fit(
    'hall|walls',
    b => {
      const H0 = 5.75,
        H1 = 10.7
      // one bay of the upper wall, seen from the front: frame, two-tone panel, then a picture, a louvre or a crest
      const bay = (w, k) => {
        b.box(w, H1 - H0, 0.1, 0, (H0 + H1) / 2, 0.06, {c: [NAVY, '#3c5a72']})
        for (const s of [-1, 1]) b.box(0.26, H1 - H0 + 0.3, 0.34, (s * w) / 2, (H0 + H1) / 2, -0.04, {c: [INK, NAVY], bevel: 0.04})
        b.box(w, 0.24, 0.4, 0, H0 - 0.1, -0.06, {c: ORANGE, bevel: 0.05})
        b.box(w, 0.2, 0.34, 0, H1 + 0.08, -0.04, {c: BLUE, bevel: 0.04})
        b.box(w - 0.5, 0.05, 0.05, 0, H1 - 0.1, -0.14, {c: WARM, glow: true})
        const c = w - 0.7
        if (k % 3 === 1) {
          // lit louvre: five slats of evening light
          b.box(c, 3.1, 0.06, 0, 8.1, -0.02, {c: INK})
          for (let i = 0; i < 5; i++) {
            b.box(c - 0.24, 0.2, 0.05, 0, 6.95 + i * 0.58, -0.07, {c: i > 2 ? '#ffe3a0' : '#ffc978', glow: true})
            b.box(c - 0.1, 0.12, 0.3, 0, 7.13 + i * 0.58, -0.16, {c: STEEL2, rx: 0.5})
          }
        } else {
          const key = ORDER[(k * 5 + 1) % 12],
            L = LANDS[key] // the land's banner of steel
          b.slab(
            [[-c / 2, 1.55], [c / 2, 1.55], [c / 2, -1.0], [0, -1.7], [-c / 2, -1.0]],
            0.08,
            0,
            8.25,
            -0.04,
            {c: [L.wall[0], L.wall[1]]},
          )
          b.slab(
            [[-c / 2, -1.0], [0, -1.7], [c / 2, -1.0], [c / 2, -0.8], [0, -1.48], [-c / 2, -0.8]],
            0.05,
            0,
            8.25,
            -0.11,
            {c: L.metal[0]},
          )
          b.cyl(0.86, 0.06, 0, 8.5, -0.1, {c: L.wall[2], rx: PI / 2, n: 16})
          b.ring(0.88, 0.06, 0, 8.5, -0.13, {c: L.metal[0], n: 20})
          b.at(0, 8.36, -0.16, 0, () => crest(b, key, 0, 0, 0, 2.6))
        }
      }
      for (let i = 0; i < 6; i++) {
        const z = 65.35 + i * 3.36
        if (i > 1 && i < 5) continue
        b.at(-44.52, 0, z, -PI / 2, () => bay(3.36, i))
      } // east, either side of the wheel
      for (let i = 0; i < 7; i++) b.at(-68.0 + i * 3.6, 0, 83.86, 0, () => bay(3.6, i + 1)) // north
      for (let i = 0; i < 6; i++) b.at(-69.86, 0, 65.35 + i * 3.36, PI / 2, () => bay(3.36, i + 2)) // west, over the doors
      for (const [x0, x1] of [[-69.7, -60.45], [-57.55, -44.6]]) {
        b.box(x1 - x0, 2.35, 0.05, (x0 + x1) / 2, 1.18, 83.93, {c: ['#17302e', '#24504a']})
        b.box(x1 - x0, 0.09, 0.08, (x0 + x1) / 2, 2.38, 83.92, {c: ORANGE})
      } // one dado over the old wall stripes
      // behind the wheel: a sunburst of plates, brightest at its heart
      b.at(-44.5, HUB[1], HUB[2], -PI / 2, () => {
        b.box(10.2, 5.2, 0.1, 0, 0.1, 0.06, {c: [INK, NAVY]})
        for (let i = 0; i < 20; i++) {
          const a = ((i + 0.5) * tau) / 20
          b.slab(
            [
              [-0.2, 1.2],
              [0.2, 1.2],
              [0.52, 4.6 - 0.9 * Math.abs(cos(a)) - 0.8 * (i % 2)],
              [-0.52, 4.6 - 0.9 * Math.abs(cos(a)) - 0.8 * (i % 2)],
            ],
            0.08,
            0,
            0,
            -0.02,
            {c: i % 2 ? ['#c2662c', '#7a3d3a'] : ['#ffb25e', '#c4633f'], rz: -a},
          )
        }
        b.cyl(1.35, 0.12, 0, 0, -0.06, {c: POP, rx: PI / 2, n: 16})
        b.box(1.1, 1.1, 2.1, 0, 0, -1.1, {c: [NAVY, BLUE], bevel: 0.12})
        for (const s of [-1, 1])
          b.bar([[s * 3.6, 2.4, -0.1], [s * 0.4, 0.25, -1.7]], 0.11, {c: STEEL2, n: 6})
      })
      // catwalk along the north wall with a caged ladder
      b.box(25, 0.12, 1.1, -57, 5.45, 83.2, {c: STEEL2})
      b.box(25, 0.16, 0.08, -57, 5.45, 82.66, {c: POP})
      for (const h of [0.55, 1.05]) b.box(25, 0.05, 0.05, -57, 5.5 + h, 82.68, {c: ORANGE})
      for (let i = 0; i < 13; i++) {
        const x = -69 + i * 2
        b.box(0.06, 1.1, 0.06, x, 6.02, 82.68, {c: ORANGE})
        b.bar([[x, 4.7, 83.8], [x, 5.4, 82.75]], 0.05, {c: NAVY, n: 5})
      }
      for (const s of [-0.28, 0.28]) b.box(0.07, 6.4, 0.07, -55.6 + s, 3.2, 82.9, {c: POP})
      for (let i = 0; i < 17; i++) b.box(0.5, 0.05, 0.06, -55.6, 0.35 + i * 0.33, 82.9, {c: STEEL})
      // the high belt from the wheel to the lifts, with totes on it
      b.box(1.0, 0.3, 9.8, -45.6, 5.35, 66.9, {c: [INK, NAVY]})
      b.box(0.8, 0.04, 9.8, -45.6, 5.52, 66.9, {c: '#33343c'})
      for (const s of [-1, 1]) b.box(0.08, 0.22, 9.8, -45.6 + s * 0.5, 5.58, 66.9, {c: ORANGE})
      for (let i = 0; i < 9; i++) b.box(0.8, 0.02, 0.08, -45.6, 5.55, 62.6 + i * 1.08, {c: POP})
      // the totes on it travel: park/moves-work.mjs
      for (const z of [63, 67, 71])
        b.bar([[-44.5, 4.6, z], [-46.1, 5.2, z]], 0.07, {c: STEEL2, n: 5})
      b.bar([[-45.6, 5.5, 62.1], [-45.7, 4.4, 61.4], [-46, 3.5, 60.9]], 0.42, {c: ['#2f9aa0', '#7ef3ff'], n: 8})
      b.ring(0.46, 0.07, -45.6, 5.45, 62.05, {c: ORANGE, n: 12})
      // first in, first out: one amber line from the door to the lifts
      const P = [[-69.2, 73.5], [-63.4, 73.5], [-63.4, 65.78], [-49, 65.78], [-49, 61]],
        Y = 0.165
      for (let i = 1; i < P.length; i++) {
        const [x0, z0] = P[i - 1],
          [x1, z1] = P[i],
          w = Math.abs(x1 - x0),
          d = Math.abs(z1 - z0),
          a = Math.atan2(x1 - x0, -(z1 - z0))
        b.box(w + 0.5, 0.012, d + 0.5, (x0 + x1) / 2, Y, (z0 + z1) / 2, {c: INK})
        b.box(w + 0.3, 0.014, d + 0.3, (x0 + x1) / 2, Y + 0.004, (z0 + z1) / 2, {c: '#ffb52e'})
        const L = w + d,
          n = Math.floor(L / 1.5)
        for (let k = 1; k < n; k++) {
          const t = k / n
          arrow(b, x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, a, Y + 0.02, 0.16, INK)
        }
      }
    },
    'crew',
    level,
    0,
    y,
    0,
    0,
    false,
  )
  // quarantine: a rack of sealed cases, a lamp that means stop, and a trolley with the kit for a bad spill
  fit(
    'hall|hold',
    b => {
      const MAG = '#ff3d85',
        DEEP = '#6e1040'
      b.at(-66.9, 0, 69.95, 0, () => {
        for (const x of [-2.1, -0.7, 0.7, 2.1]) b.box(0.08, 2.3, 0.75, x, 1.15, 0, {c: [DEEP, '#a82461']})
        for (const h of [0.32, 1.0, 1.68]) b.box(4.3, 0.06, 0.75, 0, h, 0, {c: '#c98f55'})
        b.box(4.4, 0.08, 0.05, 0, 2.3, -0.36, {c: MAG, glow: true})
        for (let r = 0; r < 3; r++)
          for (let k = 0; k < 6; k++) {
            if ((r * 6 + k * 5) % 7 === 3) continue
            const x = -1.76 + k * 0.7 + (r % 2) * 0.05,
              w = 0.46 + 0.1 * ((k + r) % 2),
              h = 0.36 + 0.08 * ((k * 3 + r) % 3),
              c = ['#c98f55', '#e6c08a', '#8fdcff', '#ffd54a', '#c98f55'][(k + r * 2) % 5]
            b.box(w, h, 0.5, x, 0.36 + r * 0.68 + h / 2, -0.03, {
              c: [mix(c, INK, 0.3), c],
              rz: (((k * 7 + r) % 5) - 2) * 0.025,
              bevel: 0.02,
            })
            b.box(w + 0.02, 0.07, 0.52, x, 0.36 + r * 0.68 + h * 0.62, -0.03, {c: MAG})
            b.box(0.16, 0.16, 0.01, x + 0.05, 0.36 + r * 0.68 + h * 0.45, -0.29, {c: '#fff4da', rz: PI / 4})
          }
      })
      b.at(-67, 0, 67.9, 0, () => {
        b.cyl(0.02, 9, 0, 7.4, 0, {c: INK, n: 5})
        b.lathe([[0.56, 0], [0.5, 0.12], [0.1, 0.5]], 0, 2.95, 0, {c: [DEEP, MAG], n: 10})
        b.ball(0.24, 0, 2.98, 0, {c: '#ffd0e2', glow: true, detail: 1})
      })
      b.at(-68.7, 0, 66.6, PI / 2, () => {
        b.chamfer(0.8, 0.9, 0.5, 0, 0.55, 0, {c: ['#c79a1e', POP], r: 0.06})
        b.box(0.5, 0.05, 0.03, 0, 0.7, -0.27, {c: INK})
        for (const s of [-1, 1]) b.cyl(0.09, 0.06, s * 0.3, 0.09, 0, {c: INK, rz: PI / 2, n: 8})
        b.cyl(0.09, 0.3, -0.2, 1.15, 0, {c: '#86c95d', n: 8})
        b.cyl(0.07, 0.24, 0.05, 1.12, 0.08, {c: '#7ef3ff', n: 8})
        b.bar([[0.3, 1, 0], [0.34, 1.5, 0.05], [0.3, 1.9, 0.1]], 0.025, {c: STEEL, n: 5})
        b.box(0.3, 0.1, 0.12, 0.3, 1.92, 0.1, {c: MAG})
      })
      for (const [x, z, r] of [[-65.5, 67.2, 0.3], [-65.4, 68.6, -0.2]]) {
        b.chamfer(0.95, 0.62, 0.85, x, 0.45, z, {c: ['#b9854f', '#e0a868'], r: 0.04, ry: r})
        b.box(1, 0.1, 0.9, x, 0.5, z, {c: MAG, ry: r})
      }
    },
    'crew',
    level,
    0,
    y,
    0,
    0,
    false,
  )
  // hanging step plates: number, picture of the step, word
  for (const [n, word, x, h, z, a] of [
    ['1', 'Berth', -65.6, 5.15, 73.5, PI / 2],
    ['2', 'Check', -60, 5.0, 65.5, 0],
    ['3', 'Cage', -54.6, 5.35, 67.6, 0],
    ['4', 'Lifts', -48.4, 5.0, 61.6, 0],
  ]) {
    const up = n === '4' ? 4.4 : 6.6 // the last plate hangs from the low roof under the train line
    fit(
      'hall|step' + up,
      b => {
        b.slab([[-1.1, 0.62], [1.1, 0.62], [1.35, 0], [1.1, -0.62], [-1.1, -0.62], [-1.35, 0]], 0.16, 0, 0, 0, {c: [ORANGE, '#ffb56e']})
        b.slab([[-1.02, 0.53], [1.02, 0.53], [1.22, 0], [1.02, -0.53], [-1.02, -0.53], [-1.22, 0]], 0.2, 0, 0, 0, {c: INK})
        for (const s of [-1, 1]) {
          b.cyl(0.03, up, s * 0.8, 0.6 + up / 2, 0, {c: INK, n: 5})
          b.box(0.3, 0.06, 0.1, s * 0.8, 0.66, 0, {c: POP})
          for (const f of [-1, 1]) b.ball(0.07, s * 1.14, 0, f * 0.13, {c: WARM, glow: true, gem: 1})
        }
      },
      'crew',
      level,
      x,
      y + h,
      z,
      a,
      false,
    )
    for (const f of [0, PI])
      board({
        key: 'step' + n,
        level,
        x,
        y: y + h,
        z,
        ang: a + f,
        p: {x: 0, y: 0, w: 1.96, h: 0.94, z: -0.11},
        px: 220,
        draw: (g, W, H, L) => {
          g.fillStyle = '#ffb52e'
          g.beginPath()
          g.arc(H * 0.52, H / 2, H * 0.4, 0, 7)
          g.fill()
          L(g, n, H * 0.52, H / 2, H * 0.46, H * 0.6, INK, '#ffb52e', '#ffb52e')
          L(g, word, H * 1.06, H / 2, H * 0.32, W * 0.48, '#fff4da', '#1c1826', '#1c1826', 'left')
        },
      })
  }
  // big numerals on the curtains and beside each door, read from the far side of the yard
  for (const [n, z, c] of [['1', 65, '#ff5fa8'], ['2', 73.5, '#2fc4b2'], ['3', 80.5, '#2fc4b2']]) {
    fit(
      'hall|num' + c,
      b => {
        b.slab(
          Array.from({length: 8}, (_, i) => [1.02 * sin(((i + 0.5) * PI) / 4), 1.02 * cos(((i + 0.5) * PI) / 4)]),
          0.14,
          0,
          0,
          0,
          {c: ORANGE},
        )
        b.slab(
          Array.from({length: 8}, (_, i) => [0.92 * sin(((i + 0.5) * PI) / 4), 0.92 * cos(((i + 0.5) * PI) / 4)]),
          0.18,
          0,
          0,
          0,
          {c: mix(c, INK, 0.72)},
        )
        b.ring(0.86, 0.03, 0, 0, -0.1, {c, glow: true, n: 8})
      },
      'crew',
      level,
      -71.0,
      y + 3.95,
      z,
      -PI / 2,
      false,
    )
    board({
      key: 'berth' + n,
      level,
      x: -71.0,
      y: y + 3.95,
      z,
      ang: -PI / 2,
      p: {x: 0, y: 0, w: 1.1, h: 1.2, z: -0.12},
      bg: mix(c, INK, 0.72),
      px: 180,
      draw: (g, W, H, L) => L(g, n, W / 2, H / 2, H * 0.72, W * 0.9, '#fff4da', mix(c, INK, 0.72), mix(c, INK, 0.72)),
    })
  }
  // the wheel itself
  const G = new T.Group(),
    W = new T.Group(),
    g = geometry('sortwheel')
  G.position.copy(V(HUB[0], y + HUB[1], HUB[2]))
  G.rotation.y = -PI / 2
  G.name = 'sorting wheel'
  W.add(new T.Mesh(g.solid, solid), new T.Mesh(g.glow, lit))
  G.add(W)
  ctx.group('walls' + level).add(G)
  const q = geometry('sortbasket').solid,
    im = new T.InstancedMesh(q, solid, 12),
    o = new T.Object3D(),
    col = new T.Color()
  im.frustumCulled = false
  G.add(im)
  ORDER.forEach((k, i) => im.setColorAt(i, col.set(mix(LANDS[k].wall[2], LANDS[k].wall[1], 0.35))))
  // on the hour the wheel runs one fast lap and every basket lamp swells
  const L = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshBasicMaterial(), 12)
  L.name = 'basket lamps'
  L.frustumCulled = false
  G.add(L)
  ORDER.forEach((k, i) => L.setColorAt(i, col.set(LANDS[k].glow)))
  every(t => {
    const s = since(HUB[0], HUB[2]),
      u = s < 0 ? 1 : Math.min(1, s / 13),
      show = s < 0 || s > 14 ? 0 : Math.min(1, s * 1.5, (14 - s) * 0.7),
      w = t * 0.11 + 0.13 + tau * u * u * u * (u * (u * 6 - 15) + 10)
    W.rotation.z = -w
    for (let i = 0; i < 12; i++) {
      const a = w + (i * tau) / 12
      o.position.set(R * sin(a), R * cos(a), 0)
      o.rotation.set(0, 0, 0.07 * sin(t * 0.9 + i * 1.7))
      o.updateMatrix()
      im.setMatrixAt(i, o.matrix)
      o.position.set((R + 0.02) * sin(a), R * cos(a) - 0.12, 0.66)
      o.scale.setScalar(0.09 + 0.2 * show * (0.8 + 0.2 * sin(t * 9 + i * 2)))
      o.updateMatrix()
      L.setMatrixAt(i, o.matrix)
      o.scale.setScalar(1)
    }
    im.instanceMatrix.needsUpdate = L.instanceMatrix.needsUpdate = true
  })(0)
}

// ---- The hall's own map and clock, by the crew door in the north wall: what comes in where, and what happens to it next.
export function buildHallMap({level = '0', y = 0}) {
  const X = -62.6,
    Z = 83.55
  fit(
    'hall|map',
    b => {
      b.chamfer(3.5, 2.3, 0.12, 0, 2.0, 0, {c: [INK, NAVY], r: 0.06})
      b.box(3.6, 0.12, 0.2, 0, 3.18, -0.03, {c: ORANGE, bevel: 0.03})
      b.box(3.6, 0.08, 0.16, 0, 0.84, -0.03, {c: ORANGE})
      b.box(3.1, 0.04, 0.1, 0, 3.08, -0.12, {c: WARM, glow: true})
      for (const s of [-1, 1]) b.box(0.14, 3.1, 0.16, s * 1.72, 1.6, 0, {c: NAVY, bevel: 0.03})
      for (let i = 0; i < 4; i++) {
        b.box(0.2, 0.28, 0.05, -1.2 + i * 0.26, 0.66, -0.08, {c: ['#ff7583', POP, '#4cb6b0', '#fff4da'][i], bevel: 0.01})
      }
    },
    'crew',
    level,
    X,
    y + 1.0,
    Z,
    0,
    false,
  ) // high enough to read over the floor machines
  board({
    key: 'hallmap',
    level,
    x: X,
    y: y + 1.0,
    z: Z,
    ang: 0,
    p: {x: 0, y: 2.0, w: 3.2, h: 2.05, z: -0.07},
    bg: '#10202e',
    px: 200,
    draw: (g, W, H, L) => {
      const px = x => W * 0.05 + ((x + 75) / 33) * W * 0.9,
        pz = z => H * 0.93 - ((z - 59) / 27) * H * 0.76,
        R = (a, c, w, d, f, t, k = '#10202e', s = 0.05) => {
          g.fillStyle = f
          g.fillRect(px(a), pz(c + d), px(a + w) - px(a), pz(c) - pz(c + d))
          if (t) L(g, t, px(a + w / 2), pz(c + d / 2), H * s, (px(a + w) - px(a)) * 0.94, k, f, f)
        }
      L(g, 'Dock hall · follow the amber line', W / 2, H * 0.07, H * 0.062, W * 0.94, '#fff4da', '#10202e', '#10202e')
      R(-70, 60, 26, 24, '#24455c')
      for (const [z, n, c] of [[62.5, '1', '#ff5fa8'], [71, '2', '#2fc4b2'], [78, '3', '#2fc4b2']])
        R(-74.6, z, 4.2, 5, c, n, '#10202e', 0.09)
      g.strokeStyle = '#ffb52e'
      g.lineWidth = H * 0.022
      g.lineJoin = 'round'
      g.beginPath()
      ;[[-70.4, 73.5], [-63.4, 73.5], [-63.4, 65.8], [-49, 65.8], [-49, 61]].forEach(([x, z], i) => g[i ? 'lineTo' : 'moveTo'](px(x), pz(z)))
      g.stroke()
      R(-69, 66.6, 4.6, 3.6, '#ff5fa8', 'hold', '#3a0a22')
      R(-69, 60.8, 4.4, 3, '#8a4a6a', 'reject', '#ffe3ee', 0.04)
      R(-62.2, 60.8, 4.4, 3, '#2fc4b2', 'unpack', '#10202e', 0.042)
      R(-55.6, 60.8, 4.4, 3, '#6fb6ff', 'inspect', '#10202e', 0.042)
      R(-61.8, 67.6, 12.6, 11.6, '#4f9f5c', 'clean stock')
      R(-46.6, 72, 1.9, 8.8, '#ff9a52')
      R(-50.4, 60, 5.4, 1.6, '#ffd54a', 'lifts', '#10202e', 0.042)
      R(-48.9, 80.8, 4.4, 3, '#c9dde0', 'office', '#10202e', 0.042)
      ;[['1', -67.6, 73.5], ['2', -60.2, 65.8], ['3', -55.4, 67.6], ['4', -48.6, 64]].forEach(([n, x, z]) => {
        g.fillStyle = '#ffb52e'
        g.beginPath()
        g.arc(px(x), pz(z), H * 0.04, 0, 7)
        g.fill()
        L(g, n, px(x), pz(z), H * 0.05, H * 0.07, '#1c1826', '#ffb52e', '#ffb52e')
      })
      g.fillStyle = '#ff3a4a'
      g.beginPath()
      g.arc(px(X), pz(82.6), H * 0.026, 0, 7)
      g.fill()
      L(g, 'you', px(X) + H * 0.045, pz(82.6), H * 0.045, W * 0.1, '#fff4da', '#24455c', '#24455c', 'left')
    },
  })
}
