// The Loop's smaller places: portholes in the Goo Sluice, the wind-up table on Clockwork Row, the Figure Nook, the stage
// crew's room behind the band, and the closed-up slot behind the Canteen.
import * as T from 'three'
import {mix, sunlit, shaded, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {
  gatherStillModel,
  gatherMovingModel,
  gatherMovingCopies,
  hourActSeconds,
  BR,
  BR2,
  setLandMetal,
} from '../../motion/merged-models.mjs'
import {liquid} from '../../render/water.mjs'
import {ctx} from '../../core/scene-context.mjs'
import {addInstancedModel, TOP} from '../../core/place-model.mjs'
import {ngon} from '../../core/solid-shapes.mjs'
const WARM = '#ffdf9c',
  CREAM = '#fff0cc',
  GOO = '#b4f53a',
  DEEP = '#173f39',
  MID = '#2b6c5e',
  LEAF = '#6fb39a',
  ROSE = '#ff8fb0',
  WINE = '#8f2742'

// ---- Sluice portholes: [x, z, way it faces]
const HOLES = [
  ...[21.33, 24, 26.67, 29.33, 32, 34.67].map(z => [-30.72, z, PI / 2]),
  [-35.5, 19.72, 0],
  [-32.5, 19.72, 0],
  [-35.5, 36.28, PI],
  [-32.5, 36.28, PI],
  [-37.3, 34.67, -PI / 2],
  [-37.3, 24, -PI / 2],
]

function portholes() {
  const R = 0.92,
    Y = 2.05,
    p = [],
    u = [],
    e = [],
    s = []
  gatherStillModel('Goo Sluice · portholes', 'props1', b => {
    for (const [x, z, a] of HOLES)
      b.at(x, TOP + Y, z, a, () => {
        b.slab(ngon(8, 1.24, PI / 8), 0.12, 0, 0, 0.0, {c: ['#5d463d', '#9a5634']})
        b.ring(1.0, 0.1, 0, 0, -0.1, {c: BR, n: 16, m: 4})
        b.ring(0.88, 0.035, 0, 0, -0.17, {c: BR2, n: 16, m: 3})
        for (let i = 0; i < 8; i++) {
          const t = PI / 8 + (i * PI) / 4
          b.box(0.09, 0.09, 0.07, 1.08 * cos(t), 1.08 * sin(t), -0.12, {c: '#ffce7a', rz: t, bevel: 0})
        }
        // hinge, latch and a gauge that shows how full the drum is
        b.box(0.16, 0.3, 0.12, -1.12, 0, -0.1, {c: BR2, bevel: 0})
        b.bar([[1.02, -0.16, -0.18], [1.2, 0.05, -0.24], [1.02, 0.22, -0.18]], 0.035, {c: BR, n: 5})
        b.at(0.92, -1.0, -0.08, 0, () => {
          b.cyl(0.17, 0.08, 0, 0, 0, {c: BR, n: 12, rx: PI / 2})
          b.cyl(0.135, 0.02, 0, 0, -0.05, {c: CREAM, glow: true, n: 12, rx: PI / 2})
          b.box(0.02, 0.11, 0.01, 0.03, 0.03, -0.066, {c: '#c22a5c', rz: -0.6})
        })
        b.bar([[-0.95, -0.8, -0.05], [-1.0, -1.3, -0.12], [-0.75, -1.55, -0.08]], 0.05, {c: '#9a5634', n: 6})
        b.lathe([[0.01, -0.12], [0.05, -0.03], [0.0, 0.06]], -0.75, -1.68, -0.08, {n: 6, c: GOO, glow: true})
        b.cyl(0.86, 0.012, 0, 0, -0.17, {c: '#9fe86a', glass: true, n: 16, rx: PI / 2})
      })
  })
  for (const [x, z, a] of HOLES) {
    const at = (r, t) => [x + r * cos(t) * cos(a) - -0.115 * sin(a), TOP + Y + r * sin(t), z + r * cos(t) * sin(a) + -0.115 * cos(a)]
    for (let i = 0; i < 20; i++)
      for (const [r0, r1, e0, e1] of [[0, 0.55, 0, 0], [0.55, 0.88, 0, 0.9]]) {
        const t = (i * tau) / 20,
          v = t + tau / 20
        for (const [r, g, k] of [[r0, t, e0], [r1, t, e1], [r1, v, e1], [r0, t, e0], [r1, v, e1], [r0, v, e0]]) {
          const q = at(r, g)
          p.push(q[0], q[1], -q[2])
          u.push(r * sin(g) + z, r * cos(g) + x)
          e.push(k)
          s.push(0.16)
        }
      }
  }
  const g = new T.BufferGeometry()
  for (const [k, v, n] of [['position', p, 3], ['uv', u, 2], ['edge', e, 1], ['speed', s, 1]])
    g.setAttribute(k, new T.Float32BufferAttribute(v, n))
  const m = new T.Mesh(g, liquid('goo'))
  m.name = 'Goo Sluice · goo'
  m.userData.plan = true
  ctx.group('props1').add(m)
  // bubbles rising behind the glass
  addInstancedModel(
    'Goo Sluice · bubbles',
    'props1',
    36,
    b => b.ball(0.075, 0, 0, 0, {c: '#e9ff9a', glow: true, detail: 0}),
    (i, t) => {
      const [x, z, a] = HOLES[i % HOLES.length],
        v = 0.09 + 0.05 * (i % 5),
        f = (t * v + i * 0.37) % 1,
        h = -0.72 + 1.44 * f,
        w = Math.sqrt(Math.max(0, 0.62 - h * h)),
        d = w * 0.85 * sin(i * 2.7 + t * 0.5),
        o = -0.13
      return [
        x + d * cos(a) - o * sin(a),
        TOP + Y + h,
        z + d * sin(a) + o * cos(a),
        0,
        0,
        (0.5 + 0.25 * (i % 4)) * Math.min(1, 6 * f, 6 * (1 - f)),
      ]
    },
  )
}
// ---- the wind-up table
export const TABLE = [-21.2, 34.9]

function table(b) {
  setLandMetal('clock')
  const [X, Z] = TABLE
  b.at(X, TOP, Z, 0, () => {
    const L = (p, o) => b.lathe(p, 0, 0, 0, {n: 24, ...o})
    L([[1.2, 0], [1.24, 0.1], [1.05, 0.2], [1.0, 0.6], [1.5, 0.7], [1.6, 0.74], [1.6, 0.82], [1.52, 0.84]], {c: [BR2, MID]})
    b.cyl(1.53, 0.04, 0, 0.82, 0, {c: '#2f7d58', n: 24})
    b.ring(1.57, 0.05, 0, 0.83, 0, {c: BR, rx: PI / 2, n: 32, m: 6})
    b.around(12, i => {
      b.box(0.44, 0.3, 0.03, 0, 0.38, -1.03, {c: DEEP})
      b.slab(
        Array.from({length: 16}, (_, k) => [sin((k * PI) / 8) * (k % 2 ? 0.1 : 0.14), cos((k * PI) / 8) * (k % 2 ? 0.1 : 0.14)]),
        0.04,
        0,
        0.38,
        -1.06,
        {c: i % 2 ? BR : LEAF},
      )
    })
    // track: two rails and sleepers
    for (const r of [1.15, 1.33]) b.ring(r, 0.014, 0, 0.865, 0, {c: '#dfe6ea', rx: PI / 2, n: 40, m: 4})
    for (let i = 0; i < 40; i++) {
      const a = (i * tau) / 40
      b.box(0.28, 0.015, 0.045, 1.24 * cos(a), 0.85, 1.24 * sin(a), {c: '#5a3426', ry: a})
    }
    // town in the middle: a hill, small lit houses, a clock tower
    L([[0.92, 0.84], [0.8, 0.92], [0.5, 1.0], [0.3, 1.03], [0, 1.04]], {c: ['#2f7d58', '#7cc56a'], n: 14})
    for (let i = 0; i < 9; i++) {
      const a = (i * tau) / 9 + 0.2,
        r = 0.52 + 0.18 * (i % 2),
        c = ['#e86a4a', '#f3b14a', '#7d6cf2', '#38b6c9'][i % 4],
        h = 0.16 + 0.07 * (i % 3)
      b.at(r * cos(a), 0.93, r * sin(a), a + PI / 2, () => {
        b.box(0.2, h, 0.17, 0, h / 2, 0, {c: CREAM})
        b.slab([[-0.13, 0], [0.13, 0], [0, 0.15]], 0.2, 0, h, 0, {c})
        for (const s of [-1, 1]) b.box(0.04, 0.06, 0.01, s * 0.05, h * 0.55, -0.09, {c: '#ffb54a', glow: true})
      })
    }
    b.lathe(
      [[0.16, 1.0], [0.13, 1.08], [0.1, 1.5], [0.15, 1.55], [0.13, 1.75], [0.17, 1.78], [0.02, 2.05]],
      0,
      0,
      0,
      {n: 6, c: [WINE, '#e0668a']},
    )
    b.around(3, () => {
      b.cyl(0.09, 0.02, 0, 1.65, -0.135, {c: CREAM, glow: true, n: 12, rx: PI / 2})
      b.box(0.012, 0.06, 0.01, 0, 1.67, -0.15, {c: DEEP})
      b.box(0.045, 0.012, 0.01, 0.02, 1.65, -0.15, {c: DEEP})
    })
    for (let i = 0; i < 7; i++) {
      const a = (i * tau) / 7 + 0.5
      b.lathe([[0.07, 0], [0.045, 0.1], [0.0, 0.22]], 0.86 * cos(a), 0.88, 0.86 * sin(a), {n: 6, c: ['#1f6a56', LEAF]})
    }
    // cranks at child height, each with a small step
    for (let i = 0; i < 4; i++)
      b.at(0, 0, 0, (i * PI) / 2 + PI / 4, () => {
        b.cyl(0.13, 0.05, 0, 0.55, -1.13, {c: BR, n: 12, rx: PI / 2})
        b.bar([[0, 0.55, -1.17], [0, 0.55, -1.28], [0.13, 0.63, -1.28], [0.13, 0.63, -1.38]], 0.022, {c: BR2, n: 5, smooth: false})
        b.ball(0.05, 0.13, 0.63, -1.4, {c: ROSE})
        b.chamfer(0.6, 0.14, 0.34, 0, 0.07, -1.38, {c: [WINE, '#c24a62'], r: 0.03})
      })
    // a shaded lamp on a curled arm, so the town has its own light
    b.bar([[-1.42, 0.84, 0], [-1.6, 1.4, 0], [-1.45, 2.05, 0], [-0.9, 2.45, 0], [-0.2, 2.5, 0], [0, 2.36, 0]], 0.03, {c: BR, n: 6, seg: 20})
    b.lathe([[0.34, 0], [0.22, 0.16], [0.06, 0.24]], 0, 2.1, 0, {n: 10, c: [MID, LEAF]})
    b.ball(0.13, 0, 2.1, 0, {c: WARM, glow: true})
  })
}
const car = b => {
  b.chamfer(0.26, 0.12, 0.15, 0, 0.09, 0, {c: ['#c22a5c', '#ff7f8c'], r: 0.02})
  b.box(0.27, 0.02, 0.16, 0, 0.035, 0, {c: BR})
  for (const s of [-1, 1]) for (const x of [-0.08, 0.08]) b.cyl(0.04, 0.02, x, 0.04, s * 0.08, {c: '#2a2038', n: 8, rx: PI / 2})
  b.ball(0.055, 0, 0.2, 0, {c: '#7fe08a'})
  for (const s of [-1, 1]) {
    b.ball(0.016, s * 0.02, 0.22, -0.045, {c: CREAM, glow: true, detail: 0})
    b.bar([[s * 0.02, 0.25, 0], [s * 0.045, 0.31, 0]], 0.007, {c: '#7fe08a', n: 3})
  }
}
const engine = b => {
  b.cyl(0.075, 0.24, -0.03, 0.15, 0, {c: [MID, LEAF], n: 10, rz: PI / 2})
  b.box(0.14, 0.2, 0.17, 0.12, 0.17, 0, {c: [DEEP, MID]})
  b.box(0.18, 0.025, 0.2, 0.12, 0.28, 0, {c: BR})
  b.lathe([[0.025, 0], [0.02, 0.07], [0.04, 0.11]], -0.1, 0.21, 0, {n: 7, c: BR})
  b.box(0.36, 0.03, 0.16, 0, 0.05, 0, {c: BR2})
  for (const s of [-1, 1]) for (const x of [-0.1, 0.0, 0.11]) b.cyl(0.045, 0.02, x, 0.045, s * 0.085, {c: BR, n: 8, rx: PI / 2})
  b.ball(0.028, -0.16, 0.16, 0, {c: CREAM, glow: true})
  b.ring(0.05, 0.012, 0.24, 0.2, 0, {c: BR, n: 8, m: 4, ry: PI / 2})
}

// ---- Figure Nook
function nook(b) {
  setLandMetal('collect')
  const G = ['#1f4a3b', '#3b7d57']
  // roof boards of a small house, hung under the street vault, with a lantern in the gable
  b.at(9.4, TOP, 58, 0, () => {
    for (const x of [-3.9, -1.3, 1.3, 3.9]) {
      b.bar([[x, 3.05, 1.85], [x, 3.4, 0.6], [x, 3.45, -0.6], [x, 3.2, -1.85]], 0.05, {c: BR, n: 6, seg: 10})
    }
    for (let i = 0; i < 13; i++) b.box(0.52, 0.03, 3.6, -3.9 + i * 0.65, 3.52, 0, {c: i % 2 ? WINE : '#5a1a31'})
    // back wall: arched pigeonholes, each with its own light and one small figure
    for (let r = 0; r < 2; r++)
      for (let i = 0; i < 5; i++) {
        const x = -0.42 + i * 0.66,
          y = 0.95 + r * 0.95,
          c = ['#ff9a5c', '#62d8c0', '#a48bff', '#ffd15a', '#ff7fa8'][(i + r * 2) % 5]
        b.box(0.56, 0.78, 0.05, x, y + 0.39, -1.72, {c: '#241238'})
        b.slab(
          [[-0.22, 0], [0.22, 0], [0.22, 0.42], [0.12, 0.6], [0, 0.66], [-0.12, 0.6], [-0.22, 0.42]],
          0.02,
          x,
          y + 0.03,
          -1.68,
          {c: mix(c, '#241238', 0.62), glow: true},
        )
        b.bar(
          [
            [x - 0.24, y, -1.6],
            [x - 0.24, y + 0.45, -1.6],
            [x - 0.13, y + 0.65, -1.6],
            [x, y + 0.71, -1.6],
            [x + 0.13, y + 0.65, -1.6],
            [x + 0.24, y + 0.45, -1.6],
            [x + 0.24, y, -1.6],
          ],
          0.025,
          {c: BR, n: 5, smooth: false},
        )
        b.box(0.62, 0.045, 0.3, x, y - 0.01, -1.56, {c: BR2})
        const k = sunlit(['#62d8c0', '#ffd15a', '#ff7fa8', '#a48bff', '#ff9a5c'][(i + r) % 5], 0.25)
        b.lathe(
          [[0.07, 0], [0.09, 0.05], [0.06, 0.18], [0.1, 0.26], [0.08, 0.36], [0.02, 0.4]],
          x,
          y + 0.03,
          -1.52,
          {n: 7, c: [mix(k, '#1a1030', 0.45), k]},
        )
        for (const s of [-1, 1]) {
          b.bar([[x + s * 0.04, y + 0.4, -1.52], [x + s * 0.09, y + 0.53, -1.52]], 0.012, {c: k, n: 4})
          b.ball(0.022, x + s * 0.035, y + 0.33, -1.605, {c: '#1a1030', detail: 0})
        }
      }
    // reading bay at the west end: a deep round seat, cushions, a lamp on a stalk
    b.cyl(0.95, 0.4, -3.35, 0.2, 0.75, {c: [WINE, '#b8405a'], n: 18})
    b.cyl(0.9, 0.1, -3.35, 0.45, 0.75, {c: '#d9738a', n: 18})
    b.ring(0.95, 0.03, -3.35, 0.4, 0.75, {c: BR, rx: PI / 2, n: 22, m: 5})
    for (let i = 0; i < 4; i++)
      b.chamfer(0.36, 0.34, 0.14, -3.95 + 0.12 * i, 0.66, 0.35 + 0.32 * i, {c: G[i % 2], r: 0.05, ry: 1.3 - 0.2 * i, rx: -0.25})
    b.bar([[-4.15, 0, -0.6], [-4.2, 1.4, -0.6], [-3.9, 2.0, -0.2], [-3.6, 1.95, 0.1]], 0.03, {c: BR, n: 6, seg: 14})
    b.lathe([[0.24, 0], [0.14, 0.17], [0.04, 0.22]], -3.6, 1.72, 0.1, {n: 9, c: [G[0], '#9fce62']})
    b.ball(0.1, -3.6, 1.73, 0.1, {c: WARM, glow: true})
    // painter's bench: pots and a figure half coloured
    b.box(1.5, 0.06, 0.6, 3.0, 0.82, 0.7, {c: '#b0703a', bevel: 0.02})
    for (const s of [-1, 1])
      b.bar([[3 + s * 0.62, 0, 0.7], [3 + s * 0.62, 0.8, 0.7]], 0.05, {c: BR2, n: 6})
    for (let i = 0; i < 6; i++) {
      b.cyl(0.045, 0.08, 2.5 + i * 0.12, 0.89, 0.88, {c: ['#ff6f6f', '#ffc23f', '#5fd88a', '#54b8ff', '#a77bff', '#fff'][i], n: 8})
    }
    b.lathe(
      [[0.1, 0], [0.12, 0.03], [0.07, 0.12], [0.12, 0.24], [0.09, 0.36], [0.03, 0.42]],
      3.3,
      0.86,
      0.6,
      {n: 8, c: ['#e9e2d2', '#62d8c0']},
    )
    b.bar([[3.6, 0.85, 0.75], [3.7, 1.25, 0.75], [3.45, 1.45, 0.65]], 0.016, {c: BR, n: 5})
    b.lathe([[0.1, 0], [0.03, 0.1]], 3.42, 1.36, 0.64, {n: 8, c: WINE})
    b.ball(0.05, 3.42, 1.36, 0.64, {c: WARM, glow: true})
  })
}

// ---- backstage
function backstage(b) {
  setLandMetal('midway')
  // call board on the back wall, seen through the stage door from the street
  b.at(29.4, TOP, 51.72, 0, () => {
    b.box(2.6, 1.5, 0.08, 0, 1.85, 0, {c: '#241238'})
    b.box(2.74, 0.09, 0.14, 0, 2.63, -0.02, {c: BR})
    b.box(2.74, 0.09, 0.14, 0, 1.07, -0.02, {c: BR})
    for (const s of [-1, 1]) b.box(0.09, 1.5, 0.14, s * 1.32, 1.85, -0.02, {c: BR})
    for (let r = 0; r < 4; r++) {
      b.box(0.5, 0.2, 0.02, -0.95, 2.38 - r * 0.32, -0.05, {c: ['#ff8a5c', '#ffd15a', '#62d8c0', '#a48bff'][r]})
      for (let k = 0; k < 3; k++) b.box(0.42 - 0.08 * ((r + k) % 3), 0.09, 0.02, -0.35 + k * 0.52, 2.38 - r * 0.32, -0.05, {c: CREAM})
      b.ball(0.05, 1.15, 2.38 - r * 0.32, -0.07, {c: r === 1 ? '#8dff8a' : '#5a3a4a', glow: r === 1, detail: 0})
    }
    for (let i = 0; i < 9; i++) b.ball(0.05, -1.2 + i * 0.3, 2.78, -0.08, {c: WARM, glow: true, detail: 0})
  })
  // instrument cases on wheels, in two stacks
  const box = (x, y, z, w, h, d, c) => {
    b.chamfer(w, h, d, x, TOP + y + h / 2, z, {c: [shaded(c, 0.35), c], r: 0.03})
    for (const s of [-1, 1]) {
      b.box(0.05, h + 0.02, d + 0.02, x + s * (w / 2 - 0.05), TOP + y + h / 2, z, {c: '#c9c2dd'})
      b.box(0.12, 0.07, 0.03, x + s * w * 0.2, TOP + y + h * 0.62, z - d / 2 - 0.01, {c: BR})
    }
    b.box(w, 0.03, d + 0.02, x, TOP + y + h * 0.72, z, {c: '#c9c2dd'})
  }
  box(33.6, 0.1, 50.9, 1.3, 0.7, 0.7, '#6c1f7d')
  box(33.6, 0.8, 50.9, 1.2, 0.5, 0.65, '#1f8f86')
  box(34.6, 0.1, 49.4, 0.7, 1.0, 1.2, '#c22a5c')
  box(32.2, 0.1, 51.1, 0.8, 0.95, 0.6, '#c98a3f')
  // spare drum, a horn on its stand, coils of cable
  b.at(27.2, TOP, 51.0, 0.4, () => {
    b.cyl(0.55, 0.42, 0, 0.62, 0, {c: [WINE, '#ff7f8c'], n: 18, rx: PI / 2})
    for (const s of [-1, 1]) b.ring(0.55, 0.04, 0, 0.62, s * 0.21, {c: BR, n: 20, m: 5})
    b.cyl(0.52, 0.02, 0, 0.62, -0.22, {c: CREAM, n: 18, rx: PI / 2})
    b.slab(ngon(6, 0.2), 0.02, 0, 0.62, -0.24, {c: ROSE})
  })
  b.at(34.7, TOP, 44.6, -0.6, () => {
    b.lathe([[0.05, 0], [0.07, 0.5], [0.16, 0.85], [0.45, 1.15]], 0, 0.75, 0, {n: 12, c: [BR2, BR], rx: -0.5})
    b.bar([[0, 0, 0], [0, 0.8, 0]], 0.03, {c: BR2, n: 5})
    for (let i = 0; i < 3; i++)
      b.bar([[0, 0.35, 0], [0.3 * cos(i * 2.1), 0, 0.3 * sin(i * 2.1)]], 0.02, {c: BR2, n: 4})
  })
  for (let k = 0; k < 4; k++)
    b.ring(0.24 - 0.02 * k, 0.03, 31, TOP + 0.04 + 0.05 * k, 44.0, {c: ['#ff9a52', '#3a2a52'][k % 2], rx: PI / 2, n: 16, m: 5})
  // stage-door star over the opening on the street side, with a working light
  b.at(25.72, TOP, 45.65, -PI / 2, () => {
    b.slab(
      Array.from({length: 10}, (_, i) => [sin((i * PI) / 5) * (i % 2 ? 0.2 : 0.46), cos((i * PI) / 5) * (i % 2 ? 0.2 : 0.46)]),
      0.08,
      0,
      3.0,
      0,
      {c: [BR2, '#ffd23f'], bevel: 0.02},
    )
    b.ball(0.13, 0, 3.0, -0.1, {c: CREAM, glow: true})
    for (const s of [-1, 1]) {
      b.bar([[s * 1.12, 0, 0], [s * 1.12, 2.55, 0]], 0.075, {c: BR, n: 7})
      b.ball(0.12, s * 1.12, 2.66, 0, {c: '#ff8a5c', glow: true})
    }
    b.box(2.4, 0.22, 0.16, 0, 2.5, 0, {c: ['#6c1f7d', '#a03078'], bevel: 0.03})
    for (let i = 0; i < 7; i++) b.ball(0.04, -0.9 + i * 0.3, 2.5, -0.1, {c: WARM, glow: true, detail: 0})
  })
}

function slot(b) {
  setLandMetal('market') // the leftover strip between the Canteen and the lift row is filled from floor to ceiling
  b.box(9.3, 5.5, 0.92, -30.85, TOP + 2.75, 12.5, {c: ['#3c1a2a', '#6e2838']})
  b.box(0.1, 5.5, 0.4, -26.15, TOP + 2.75, 12.2, {c: '#6e2838'})
}

export function buildSmallRooms() {
  setLandMetal('clock')
  portholes()
  gatherStillModel('Loop · nook, wind-up table, backstage', 'props1', b => {
    table(b)
    nook(b)
    backstage(b)
    slot(b)
  })
  const [X, Z] = TABLE,
    on = (a, y) => [X + 1.24 * cos(a), TOP + y, Z + 1.24 * sin(a), a + PI / 2]
  gatherMovingModel('Wind-up train · engine', 'props1', [X, TOP, Z], engine, (o, t) => {
    const [x, y, z, a] = on(-t * 0.5, 0.855)
    o.position.set(x, y, -z)
    o.rotation.y = a
  })
  // once a minute somebody looks out of the clock tower
  gatherMovingModel(
    'Wind-up town · lookout',
    'props1',
    [X, TOP + 1.72, Z],
    b => {
      b.bar([[0, -0.25, 0], [0, 0.12, 0]], 0.03, {c: BR, n: 6})
      b.ball(0.1, 0, 0.2, 0, {c: '#a46bff', s: [1, 1.1, 1]})
      for (const k of [-1, 1]) {
        b.ball(0.03, k * 0.04, 0.23, -0.085, {c: CREAM, glow: true, detail: 0})
        b.bar([[k * 0.05, 0.29, 0], [k * 0.11, 0.4, 0]], 0.012, {c: '#a46bff', n: 4})
        b.ball(0.022, k * 0.11, 0.41, 0, {c: ROSE, detail: 0})
      }
      b.lathe([[0.1, 0.28], [0.05, 0.36], [0.0, 0.46]], 0, 0, 0, {n: 8, c: [WINE, '#ff7f8c']})
    },
    (o, t) => {
      const h = hourActSeconds(X, Z, 12),
        u = h >= 0 ? h % 6 : (t + 50) % 60,
        k = u < 6 ? Math.min(1, u * 2.5, (6 - u) * 2.5) : 0
      o.position.y = TOP + 1.62 + 0.46 * k
      o.rotation.y = k * 2.4 * sin(u * 1.6)
      o.visible = k > 0
    },
  )
  gatherMovingCopies('Wind-up train · cars', 'props1', 8, car, (o, t, i) => {
    const a = -t * 0.5 + 0.31 * ((i % 4) + 1) + (i > 3 ? PI - 0.6 : 0),
      [x, y, z, r] = on(a, 0.855 + (i > 3 ? 0.02 * Math.abs(sin(t * 5 + i)) : 0))
    o.position.set(x, y, -z)
    o.rotation.y = r
  })
}
