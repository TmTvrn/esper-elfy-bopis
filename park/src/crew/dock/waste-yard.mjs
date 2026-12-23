// The waste yard behind the dock hall: a walled court with a compactor, a baler and six sorting chutes under one low roof.
// Everything the park throws away ends here, so each stream has its own colour from the hatch rooms to the truck.
import {fit} from '../../style/walls.mjs'
import {mix, sunlit, PI} from '../../core/prop-kit.mjs'
import {board} from '../../style/signage.mjs'
const NAVY = '#2c4560',
  BLUE = '#5d7f9a',
  PALE = '#c9dde0',
  ORANGE = '#ff9a52',
  INK = '#1c1826',
  POP = '#ffd54a',
  GO = '#7dff9a',
  STEEL = '#b7bfc7',
  STEEL2 = '#77818e',
  GREEN = '#34564a',
  GREEN2 = '#4a6e5a'
const STREAMS = [
  ['Card', '#c79a66'],
  ['Film', '#7ef3ff'],
  ['Food', '#86c95d'],
  ['Glass', '#4cb6b0'],
  ['Goo', '#b4f53a'],
  ['Broken toys', '#ff7583'],
]

export function buildWasteYard({level = '0', x = -70, z = 85, y = 0}) {
  // origin at the south-west corner; x right to 13, z back to 5.4
  fit(
    'yard|waste',
    b => {
      const W = 13,
        D = 5.4,
        H = 3.5
      b.box(W, 0.06, D, W / 2, 0.03, D / 2, {c: '#4b5f70'})
      b.box(W - 1, 0.012, 0.22, W / 2, 0.066, 3.75, {c: INK})
      for (let i = 0; i < 16; i++) b.box(0.4, 0.012, 0.16, 0.7 + i * 0.76, 0.068, 3.52, {c: i % 2 ? POP : INK, ry: 0.5})
      // north and east walls with buttresses; the west side is a gate to the waste berth
      b.box(W, H, 0.3, W / 2, H / 2, D - 0.15, {c: [GREEN, GREEN2]})
      b.box(0.3, H, D, W - 0.15, H / 2, D / 2, {c: [GREEN, GREEN2]})
      for (let i = 0; i <= 6; i++) b.box(0.34, H, 0.3, 0.2 + i * 2.1, H / 2, D - 0.42, {c: NAVY, bevel: 0.04})
      b.box(W, 0.28, 0.2, W / 2, 0.9, D - 0.36, {c: ORANGE, bevel: 0.04})
      // roof: a shallow fold with a lit gutter, held under the rail
      for (const s of [0, 1])
        b.box(W + 0.8, 0.12, D / 2 + 0.5, W / 2, H + 0.24 + (s ? 0.02 : 0.02), D * (s ? 0.74 : 0.26), {
          c: s ? GREEN2 : NAVY,
          rx: s ? 0.07 : -0.07,
        })
      b.box(W + 0.8, 0.14, 0.12, W / 2, H + 0.05, -0.1, {c: ORANGE})
      b.box(W - 0.6, 0.04, 0.16, W / 2, H - 0.02, 1.2, {c: '#fff0c8', glow: true})
      b.box(W - 0.6, 0.04, 0.16, W / 2, H - 0.02, 4, {c: '#fff0c8', glow: true})
      for (const u of [0.15, 4.6, 8.1, 12.7]) b.box(0.22, H, 0.22, u, H / 2, 0.2, {c: NAVY, bevel: 0.03})
      // ---- compactor: a fat round-backed eater of cardboard. Its feed mouth has teeth, its work lamps are its eyes.
      b.at(4, 0, 2.05, 0, () => {
        const RED = '#c4633f',
          DRK = '#7a3f22'
        for (let i = 0; i < 6; i++) {
          const u = -3.2 + i * 0.86,
            g = i % 2
          b.cyl(1.22 + g * 0.09, g ? 0.34 : 0.6, u, 1.42, 0, {c: g ? [DRK, '#a8502f'] : [RED, '#ee8a55'], rz: PI / 2, n: 14})
        }
        b.lathe([[1.22, 0], [1.05, 0.3], [0.6, 0.52], [0.001, 0.6]], -3.55, 1.42, 0, {c: [DRK, RED], n: 14, rz: PI / 2})
        b.chamfer(5.6, 0.32, 2.2, -1.0, 0.2, 0, {c: INK, r: 0.06})
        for (const u of [-3, -1.2, 0.6]) b.chamfer(0.5, 0.5, 2.3, u, 0.42, 0, {c: [INK, NAVY], r: 0.05})
        for (let i = 0; i < 9; i++) b.box(0.3, 0.09, 0.03, -3.3 + i * 0.5, 0.28, -1.13, {c: i % 2 ? POP : INK})
        // the round end is what the yard sees: a wheel of three arrows chasing each other
        b.at(-4.05, 1.42, 0, -PI / 2, () => {
          b.cyl(0.86, 0.1, 0, 0, 0, {c: INK, rx: PI / 2, n: 18})
          b.ring(0.86, 0.06, 0, 0, -0.03, {c: POP, n: 20})
          for (let k = 0; k < 3; k++) {
            const a = (k * PI * 2) / 3,
              c = ['#86c95d', '#7ef3ff', '#ff9a52'][k],
              q = (r, t) => [r * Math.sin(a + t), r * Math.cos(a + t)]
            b.slab(
              [q(0.38, 0), q(0.66, 0), q(0.68, 0.5), q(0.66, 1.0), q(0.8, 1.0), q(0.52, 1.55), q(0.24, 1.0), q(0.38, 1.0), q(0.4, 0.5)],
              0.05,
              0,
              0,
              -0.07,
              {c, glow: true},
            )
          }
        })
        // head
        b.chamfer(2.3, 2.5, 2.4, 2.5, 1.4, 0, {c: [NAVY, '#4c7ea0'], r: 0.28})
        b.chamfer(1.86, 1.16, 0.16, 2.5, 1.38, -1.2, {c: ORANGE, r: 0.1})
        b.chamfer(1.62, 0.92, 0.18, 2.5, 1.38, -1.22, {c: '#120d1a', r: 0.08})
        for (let i = 0; i < 5; i++) {
          const u = 1.86 + i * 0.32
          b.tri([u - 0.15, 1.84, -1.33], [u, 1.54, -1.33], [u + 0.15, 1.84, -1.33], {c: '#fff4da'})
          b.tri([u + 0.15, 1.84, -1.33], [u, 1.54, -1.33], [u - 0.15, 1.84, -1.33], {c: '#fff4da'})
        }
        for (let i = 0; i < 4; i++) {
          const u = 2.02 + i * 0.32
          b.tri([u - 0.15, 0.92, -1.33], [u + 0.15, 0.92, -1.33], [u, 1.2, -1.33], {c: '#fff4da'})
          b.tri([u + 0.15, 0.92, -1.33], [u - 0.15, 0.92, -1.33], [u, 1.2, -1.33], {c: '#fff4da'})
        }
        b.chamfer(1.9, 0.1, 0.62, 2.5, 0.86, -1.5, {c: POP, r: 0.03})
        for (const [u, r, q] of [[2.1, 0.1, 0.3], [2.62, 0.14, -0.2], [2.95, 0.08, 0.5]])
          b.box(0.42, 0.32, 0.36, u, 0.95 + r, -1.45, {c: ['#a87c4e', '#c79a66'], ry: q, rz: q * 0.4})
        for (const s of [-1, 1]) {
          b.cyl(0.3, 0.34, 2.5 + s * 0.55, 2.72, -0.95, {c: [INK, NAVY], rx: PI / 2, n: 12})
          b.ring(0.3, 0.05, 2.5 + s * 0.55, 2.72, -1.13, {c: ORANGE, n: 14})
          b.ball(0.22, 2.5 + s * 0.55, 2.72, -1.08, {c: '#ffe9a8', glow: true, detail: 1})
          b.ball(0.09, 2.5 + s * 0.5, 2.68, -1.29, {c: INK, detail: 0})
          b.box(0.62, 0.1, 0.3, 2.5 + s * 0.55, 3.02, -1.02, {c: RED, rz: s * -0.22})
        }
        b.cyl(0.13, 0.75, 3.3, 2.95, 0.5, {c: STEEL2, n: 8})
        b.lathe([[0.13, 0], [0.24, 0.2]], 3.3, 3.3, 0.5, {c: ORANGE, n: 8})
        b.chamfer(0.44, 0.62, 0.14, 3.42, 1.55, -1.24, {c: PALE, r: 0.04})
        b.ball(0.07, 3.34, 1.7, -1.33, {c: GO, glow: true, gem: 1})
        b.ball(0.07, 3.52, 1.7, -1.33, {c: '#ff6a5c', glow: true, gem: 1})
        b.box(0.06, 0.26, 0.06, 3.42, 1.44, -1.36, {c: POP, rx: -0.5})
      })
      // ---- baler with a bale half out, and strapped bales beside it
      b.at(11.4, 0, 2.2, 0, () => {
        b.box(2.2, 2.5, 1.7, 0, 1.28, 0.5, {c: ['#1f5a56', '#14878c'], bevel: 0.1})
        b.box(1.5, 1.0, 0.08, 0, 1.75, -0.38, {c: INK})
        b.box(1.36, 0.86, 0.05, 0, 1.75, -0.41, {c: STEEL2})
        for (let i = 0; i < 4; i++) b.box(1.36, 0.04, 0.03, 0, 1.42 + i * 0.22, -0.45, {c: INK})
        b.box(1.36, 0.8, 0.9, 0, 0.5, -0.5, {c: ['#a87c4e', '#c79a66'], bevel: 0.03})
        for (const q of [-0.4, 0, 0.4]) b.box(0.05, 0.84, 0.94, q, 0.5, -0.5, {c: INK})
        b.cyl(0.2, 0.5, 0, 2.75, 0.5, {c: STEEL, n: 8})
        b.box(0.3, 0.5, 0.1, 0.95, 1.4, -0.4, {c: POP})
        b.ball(0.05, 0.95, 1.5, -0.48, {c: GO, glow: true, gem: 1})
      })
      // the way in from the dock stays 1.6 m clear, so finished bales wait by the hose at the west end
      for (const [u, v, h] of [[4.2, 4.75, 0], [4.2, 4.75, 0.82], [3.0, 4.75, 0]]) {
        b.box(1.1, 0.78, 0.85, u, 0.46 + h, v, {c: ['#a87c4e', '#c79a66'], bevel: 0.03})
        for (const q of [-0.3, 0.3]) b.box(0.05, 0.82, 0.89, u + q, 0.46 + h, v, {c: INK})
      }
      // ---- six sorting chutes on the back wall
      // each stream comes down its own fat pipe and has its own colour, picture and bin shape
      const mark = [
        b => {
          b.box(0.26, 0.2, 0.04, 0, 0, 0, {c: '#fff4da'})
          b.box(0.05, 0.2, 0.05, 0, 0, 0, {c: INK})
        },
        b => {
          for (const k of [-1, 0, 1])
            b.bar(
              [[-0.14, k * 0.08, 0], [-0.04, k * 0.08 + 0.04, 0], [0.05, k * 0.08 - 0.04, 0], [0.14, k * 0.08, 0]],
              0.018,
              {c: '#0f2a34', n: 5},
            )
        },
        b => {
          b.ball(0.11, 0, -0.02, 0, {c: '#fff4da', detail: 1, s: [1, 1, 0.4]})
          b.box(0.03, 0.12, 0.04, 0.03, 0.12, 0, {c: INK, rz: -0.4})
        },
        b =>
          b.lathe([[0.08, -0.15], [0.09, 0.02], [0.035, 0.08], [0.035, 0.16]], 0, 0, 0, {c: '#eafffb', n: 8, s: [1, 1, 0.4]}),
        b =>
          b.lathe([[0.001, 0.17], [0.09, -0.02], [0.06, -0.1], [0.001, -0.13]], 0, 0, 0, {c: '#26450f', n: 8, s: [1, 1, 0.4]}),
        b => {
          b.ball(0.1, 0, 0, 0, {c: '#fff4da', detail: 0, s: [1, 1, 0.4]})
          for (const k of [-1, 1]) b.ball(0.05, k * 0.09, 0.09, 0, {c: '#fff4da', gem: 1, s: [1, 1, 0.5]})
          b.box(0.02, 0.2, 0.09, 0.01, 0, 0, {c: INK, rz: 0.5})
        },
      ]
      STREAMS.forEach(([, c], i) =>
        b.at(8.15 + i * 0.78, 0, D - 0.75, 0, () => {
          const L = sunlit(c, 0.22),
            Q = mix(c, INK, 0.45)
          b.lathe([[0.27, 0], [0.35, 0.12], [0.36, 0.86], [0.3, 1.02]], 0, 0.02, 0, {c: [Q, c], n: i % 2 ? 6 : 12, s: [1, 1, 0.94]})
          b.cyl(0.36, 0.07, 0, 1.02, 0, {c: INK, n: i % 2 ? 6 : 12})
          b.lathe([[0.32, 0], [0.22, 0.13], [0.2, 0.13]], 0, 1.05, 0, {c: L, n: 12})
          b.cyl(0.2, 0.03, 0, 1.165, 0, {c: '#120d1a', n: 12})
          b.bar([[0, 3.3, 0.3], [0, 2.6, 0.3], [0, 2.3, 0.16]], 0.17, {c: [Q, c], n: 9})
          b.ring(0.19, 0.045, 0, 2.72, 0.3, {c: ORANGE, rx: PI / 2, n: 12})
          b.ring(0.19, 0.05, 0, 2.31, 0.17, {c: L, rx: PI / 2 - 0.5, n: 12})
          b.cyl(0.31, 0.06, 0, 1.72, 0.24, {c: INK, rx: PI / 2, n: 16})
          b.cyl(0.27, 0.09, 0, 1.72, 0.24, {c, rx: PI / 2, n: 16})
          b.at(0, 1.72, 0.17, 0, () => mark[i](b))
          b.box(0.5, 0.04, 0.05, 0, 0.62, -0.35, {c: L})
        }),
      )
      b.box(4.7, 0.05, 0.1, 10.1, 2.12, D - 0.5, {c: '#fff0c8', glow: true})
      // hose reel and drain, because somebody has to wash the goo off
      b.cyl(0.34, 0.16, 5.6, 1.5, D - 0.42, {c: ORANGE, rx: PI / 2, n: 12})
      b.cyl(0.2, 0.2, 5.6, 1.5, D - 0.44, {c: INK, rx: PI / 2, n: 10})
      b.bar([[5.85, 1.35, D - 0.5], [6.1, 0.6, D - 0.55], [6.6, 0.1, D - 0.8], [7.1, 0.09, D - 1.1]], 0.035, {c: ORANGE, n: 5})
    },
    'crew',
    level,
    x,
    y,
    z,
    0,
    false,
  )
}

// Dock office: a glazed box for the dock lead, with a hatch for drivers, a kettle, a window seat and a washroom door.
export function buildDockOffice({level = '0', x, z, y = 0}) {
  fit(
    'yard|office',
    b => {
      const W = 4.4,
        D = 3.3,
        H = 2.9
      b.box(W, 0.1, D, W / 2, 0.05, D / 2, {c: '#6f8796'})
      b.box(W + 0.3, 0.22, D + 0.3, W / 2, H + 0.1, D / 2, {c: NAVY, bevel: 0.06})
      b.box(W + 0.34, 0.07, D + 0.34, W / 2, H + 0.02, D / 2, {c: ORANGE})
      b.box(W - 0.4, 0.04, 0.24, W / 2, H - 0.04, D / 2, {c: '#fff0c8', glow: true})
      b.box(W, H, 0.1, W / 2, H / 2, D - 0.05, {c: [NAVY, BLUE]})
      b.box(0.1, H, D, W - 0.05, H / 2, D / 2, {c: [NAVY, BLUE]})
      for (const [u, v, w, d] of [[1.3, 0.06, 2.6, 0.12], [0.06, D / 2, 0.12, D]]) {
        b.box(w, 1.0, d, u, 0.5, v, {c: [NAVY, '#3f6a86']})
        b.box(w + 0.02, 0.08, d + 0.12, u, 1.02, v, {c: ORANGE})
        b.box(w - 0.1, 1.6, 0.04 + (w > d ? 0 : d - 0.1), u, 1.9, v, {c: '#bfeef0', glass: true})
      }
      for (const [u, v] of [[0.08, 0.08], [1.35, 0.08], [2.6, 0.08], [3.7, 0.08], [0.08, 1.65], [0.08, D - 0.1], [W - 0.1, 0.08]])
        b.box(0.13, H, 0.13, u, H / 2, v, {c: NAVY, bevel: 0.02})
      b.box(1.6, 0.85, 0.6, 1.35, 0.42, 0.75, {c: ['#8a6440', '#c4935c'], bevel: 0.04})
      b.box(0.5, 0.36, 0.05, 1.1, 1.12, 0.9, {c: INK})
      b.box(0.44, 0.3, 0.03, 1.1, 1.12, 0.86, {c: '#9eeee4', glow: true})
      b.box(1.9, 0.42, 0.6, 1.3, 0.31, D - 0.45, {c: [mix(ORANGE, INK, 0.35), ORANGE], bevel: 0.07})
      b.box(1.9, 0.5, 0.16, 1.3, 0.78, D - 0.2, {c: ORANGE, bevel: 0.06})
      b.box(0.9, 0.9, 0.5, 3.7, 0.45, D - 0.4, {c: PALE, bevel: 0.04})
      b.lathe([[0.1, 0], [0.13, 0.12], [0.07, 0.24], [0.02, 0.27]], 3.55, 0.9, D - 0.4, {c: '#d2363c', n: 8})
      for (const k of [0, 1, 2]) b.cyl(0.045, 0.1, 3.85 + k * 0.1, 0.95, D - 0.45, {c: ['#ff7583', '#ffd54a', '#4cb6b0'][k], n: 7})
      b.box(1.2, 0.7, 0.05, 2.2, 1.85, D - 0.13, {c: '#e9e1d0', bevel: 0.02})
      for (let k = 0; k < 7; k++)
        b.box(0.26, 0.2, 0.02, 1.78 + 0.29 * (k % 4), 2.0 - 0.28 * (k > 3), D - 0.17, {
          c: ['#ffd54a', '#7ef3ff', '#ff9a52', '#7fc58a'][k % 4],
        })
    },
    'crew',
    level,
    x,
    y,
    z,
    0,
    false,
  )
}

// ---- Everything that tells a driver where to go hangs from the canopy, so nothing stands between the gate and the doors.
// Berth boards on the front edge, the two steps of the job between them, and a lamp on each bracket.
const UP = (b, w, h, c, top) => {
  for (const s of [-1, 1]) {
    b.box(0.1, top - h / 2, 0.1, s * w * 0.36, (top + h / 2) / 2, 0, {c: NAVY})
    b.box(0.34, 0.1, 0.3, s * w * 0.36, top - 0.05, 0, {c: ORANGE, bevel: 0.03})
  }
  b.chamfer(w + 0.3, h + 0.24, 0.2, 0, 0, 0, {c: [INK, NAVY], r: 0.05})
  for (const s of [-1, 1]) b.box(w + 0.1, 0.05, 0.24, 0, s * (h / 2 + 0.05), 0, {c, glow: true})
}

export function buildYardSigns({level = '0', y = 0}) {
  const hang = (key, text, x, z, h, w, t, top, c, deep, {num, px = 130} = {}) => {
    fit('ys|' + key, b => UP(b, w, t, c, top), 'crew', level, x, y + h, z, -PI / 2, false)
    for (const a of [-PI / 2, PI / 2])
      board({
        key: 'ys' + key,
        level,
        x,
        y: y + h,
        z,
        ang: a,
        p: {x: 0, y: 0, w, h: t, z: -0.11},
        bg: deep,
        px,
        draw: (g, W, H, L) => {
          if (num) {
            g.fillStyle = c
            g.beginPath()
            g.arc(H * 0.55, H / 2, H * 0.42, 0, 7)
            g.fill()
            L(g, num, H * 0.55, H / 2, H * 0.62, H * 0.7, INK, c, c)
            L(g, text, H * 1.12, H / 2, H * 0.52, W - H * 1.3, '#fff4da', deep, deep, 'left')
          } else L(g, text, W / 2, H / 2, H * 0.62, W * 0.92, '#fff4da', deep, deep)
        },
      })
  }
  // the canopy's underside runs from 7.75 m at the front edge to 7.0 m over the columns
  hang('b1', 'Returns', -84.3, 65, 6.55, 3.7, 0.86, 1.1, '#ff5fa8', '#6e1040', {num: '1'})
  hang('b2', 'Inbound', -84.3, 73.5, 6.55, 3.7, 0.86, 1.1, '#2fc4b2', '#103e47', {num: '2'})
  hang('b3', 'Inbound', -84.3, 80.5, 6.55, 3.7, 0.86, 1.1, '#2fc4b2', '#103e47', {num: '3'})
  hang('un', 'Unload', -84.3, 69.25, 6.55, 2.5, 0.62, 1.1, '#ffc93f', '#1d3550')
  hang('ct', 'Count and check', -44.9, 65.4, 3.55, 3.1, 0.62, 0.95, '#7dff9a', '#123a34')
  hang('sc', 'Scan', -77.6, 73.5, 6.05, 2.3, 0.6, 0.95, '#7ef3ff', '#1d3550')
  hang('af', 'Air freight', -73.2, 77, 6.75, 4.6, 0.8, 0.85, '#ffc93f', '#251e40', {px: 110})
  // berth 4 has its board on the waste yard's own gable
  fit(
    'ys|b4',
    b => {
      b.chamfer(3.6, 1.0, 0.14, 0, 0, 0, {c: [INK, NAVY], r: 0.05})
      for (const s of [-1, 1]) b.box(3.4, 0.05, 0.18, 0, s * 0.45, 0, {c: '#c79a66', glow: true})
      for (const s of [-1, 1]) b.box(0.12, 1.1, 0.4, s * 1.5, -0.2, 0.2, {c: ORANGE})
    },
    'crew',
    level,
    -70.45,
    y + 4.25,
    87.7,
    -PI / 2,
    false,
  )
  board({
    key: 'ysb4',
    level,
    x: -70.45,
    y: y + 4.25,
    z: 87.7,
    ang: -PI / 2,
    p: {x: 0, y: 0, w: 3.3, h: 0.78, z: -0.08},
    bg: '#4a2f1c',
    px: 130,
    draw: (g, W, H, L) => {
      g.fillStyle = '#e0a868'
      g.beginPath()
      g.arc(H * 0.55, H / 2, H * 0.42, 0, 7)
      g.fill()
      L(g, '4', H * 0.55, H / 2, H * 0.62, H * 0.7, INK, '#e0a868', '#e0a868')
      L(g, 'Waste', H * 1.12, H / 2, H * 0.56, W - H * 1.3, '#fff4da', '#4a2f1c', '#4a2f1c', 'left')
    },
  })
  fit(
    'ys|scan',
    b => {
      // the scan bar over the pallet road: a lit rib under the canopy and two knee-high eyes beside the road
      b.at(-77.6, 0, 73.5, -PI / 2, () => {
        b.box(2.9, 0.2, 0.34, 0, 5.45, 0, {c: [NAVY, '#4c7ea0'], bevel: 0.05})
        b.box(2.7, 0.05, 0.2, 0, 5.34, 0, {c: '#7ef3ff', glow: true})
        for (const s of [-1, 1]) {
          b.chamfer(0.36, 0.8, 0.36, s * 1.5, 0.42, 0, {c: [NAVY, '#4c7ea0'], r: 0.06})
          b.chamfer(0.42, 0.1, 0.42, s * 1.5, 0.86, 0, {c: POP, r: 0.03})
          b.ball(0.13, s * 1.32, 0.6, 0, {c: '#7ef3ff', glow: true, detail: 1})
        }
      })
      for (const s of [-1, 1]) b.box(0.46, 0.07, 23, -78.6, 6.75 + s * 0.47, 72.5, {c: ORANGE})
      b.box(0.05, 0.05, 22, -78.84, 6.75, 72.5, {c: WARM2, glow: true})
      for (const z of [61, 84])
        for (const s of [-1, 1])
          b.bar([[-78.6, 5.0, z], [-78.6, 6.4, z + (z < 70 ? 1 : -1) * 1.7]], 0.09, {c: ORANGE, n: 5})
      // bell lamps between the boards, where three masts used to stand
      for (const [x, z] of [[-82.2, 62.6], [-82.2, 69.25], [-82.2, 82.8], [-74.6, 67.6], [-74.6, 82.4]]) {
        b.cyl(0.03, 1.0, x, 7.0, z, {c: INK, n: 5})
        b.lathe([[0.08, 0.5], [0.2, 0.42], [0.5, 0.06], [0.54, 0]], x, 6.05, z, {c: [NAVY, ORANGE], n: 12})
        b.cyl(0.4, 0.05, x, 6.07, z, {c: WARM2, glow: true, n: 12})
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
}
const WARM2 = '#ffe4a6'
// ---- Drive Up: two bell lamps over every bay, each with a ring in the colour of its number.
const BAY = ['#3fd0c0', '#ffb845', '#ff7f6e', '#6fb6ff']

export function buildBayLamps({level = '0', y = 0}) {
  const lamp = (c, x, h, z, s = 1) =>
    fit(
      'bl|' + c + s,
      b => {
        b.cyl(0.025, 0.5, 0, 0.62, 0, {c: INK, n: 5})
        b.cyl(0.13, 0.05, 0, 0.86, 0, {c: ORANGE, n: 8})
        b.lathe(
          [[0.06, 0.42], [0.17, 0.36], [0.24, 0.2], [0.46 * s, 0.02], [0.5 * s, 0]],
          0,
          0,
          0,
          {c: [mix(NAVY, INK, 0.3), '#3f6a86'], n: 9},
        )
        b.ring(0.5 * s, 0.055, 0, 0.0, 0, {c, glow: true, rx: PI / 2, n: 12, m: 3})
        b.lathe([[0.001, -0.1], [0.2 * s, -0.05], [0.33 * s, 0.05]], 0, 0, 0, {c: WARM2, glow: true, n: 8})
      },
      'crew',
      level,
      x,
      y + h,
      z,
      0,
      false,
    )
  fit(
    'bl|ribs',
    b => {
      for (let k = 0; k < 4; k++) {
        const y0 = 3.7 - (k % 2) * 0.35 - 0.13,
          z = k * 8 + 4
        for (const x of [-81.6, -76.5, -71.6]) {
          b.box(0.22, 0.12, 7.6, x, y0 - 0.06, z, {c: ['#3f6a86', '#6fa0b4'], bevel: 0.02})
          b.box(0.07, 0.03, 7.0, x, y0 - 0.13, z, {c: '#ffd9a0', glow: true})
        }
        for (const q of [-3.7, 0, 3.7]) b.box(11.6, 0.09, 0.16, -76.65, y0 - 0.04, z + q, {c: mix(BAY[k], INK, 0.35)})
      }
      for (let i = 0; i < 5; i++) b.box(5.2, 0.1, 0.18, -92.6, 3.4, 8.7 + i * 3.4, {c: mix(BAY[i % 4], INK, 0.35)})
    },
    'crew',
    level,
    0,
    y,
    0,
    0,
    false,
  )
  for (let k = 0; k < 4; k++) {
    const h = 3.7 - (k % 2) * 0.35 - 1.02
    for (const j of [0, 1]) for (const x of [-79.4, -73.6]) lamp(BAY[k], x, h, k * 8 + 2 + j * 4)
  }
  for (let i = 0; i < 4; i++) for (const x of [-91.4]) lamp(BAY[(i + 1) % 4], x, 2.44, 10.25 + i * 3.5, 1.15)
}
