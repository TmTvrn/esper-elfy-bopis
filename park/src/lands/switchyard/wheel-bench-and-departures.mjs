// Walls that used to be blank: the wheel bench in Crawler Canyon, the departures wall of Relay Works, the lit passage by
// the freight lift, and the big wheel at the back of Cycles.
import {mix, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {hero} from '../../core/lean-builder-flat.mjs'
import {mover} from '../../motion/plan-mover.mjs'
import {strata} from '../../building/rock-strata.mjs'
import {every} from '../../core/clock.mjs'
import {ctx} from '../../core/scene-context.mjs'
import {starOutline} from '../../core/outlines.mjs'
import {LANDS} from '../../core/lands.mjs'
import {buildWallLining} from '../../style/shopfronts.mjs'
const TE = '#1a9196',
  TE1 = '#0d5257',
  [GO, GO2] = LANDS.yard.metal,
  WARM = '#ffe39a',
  CREAM = '#fff0d0',
  PINK = '#f0469c',
  OR = '#ff8a3c',
  OR2 = '#a8431f',
  DARK = '#2a2440',
  WOOD = '#8a5434',
  WOOD2 = '#54301f'

// A race wheel seen from the front: fat tyre, bright rim, spokes that sweep.
function wheel(b, x, y, z, r, c, turn = 0) {
  b.ring(r, r * 0.24, x, y, z, {c: ['#221c36', '#4a3f66'], n: 18, m: 6})
  for (let i = 0; i < 10; i++) {
    const t = (i * tau) / 10
    b.box(r * 0.16, r * 0.26, r * 0.5, x + r * 1.2 * cos(t), y + r * 1.2 * sin(t), z, {c: '#3a3052', rz: t})
  }
  b.ring(r * 0.76, r * 0.07, x, y, z - r * 0.12, {c: [mix(c, '#1a1230', 0.3), c], n: 18, m: 5})
  for (let i = 0; i < 5; i++) {
    const t = turn + (i * tau) / 5
    b.bar(
      [
        [x + r * 0.12 * cos(t), y + r * 0.12 * sin(t), z - r * 0.18],
        [x + r * 0.45 * cos(t + 0.35), y + r * 0.45 * sin(t + 0.35), z - r * 0.2],
        [x + r * 0.74 * cos(t + 0.2), y + r * 0.74 * sin(t + 0.2), z - r * 0.12],
      ],
      r * 0.07,
      {c: [mix(c, '#1a1230', 0.2), mix(c, '#ffffff', 0.2)], n: 5},
    )
  }
  b.cyl(r * 0.2, r * 0.3, x, y, z - r * 0.12, {c: [GO2, GO], n: 10, rx: PI / 2})
  b.slab(starOutline(r * 0.13), 0.03, x, y, z - r * 0.3, {c: WARM, glow: true})
}
const lantern = (b, x, y, z) => {
  b.bar([[x, y + 0.2, z + 0.3], [x, y + 0.32, z + 0.1], [x, y + 0.2, z]], 0.03, {c: GO2, n: 5})
  b.lathe([[0.05, 0.2], [0.17, 0.1], [0.15, 0.05]], x, y, z, {c: [GO2, GO], n: 8})
  b.lathe([[0.14, 0.05], [0.12, -0.2], [0.05, -0.26]], x, y, z, {c: '#ffd27a', n: 8, glow: true})
  b.ring(0.13, 0.02, x, y - 0.2, z, {c: GO, n: 8, rx: PI / 2})
}

// ---------- Crawler Canyon, on the back of the Cycles wall: rock, a stunt track in relief, a bench and spare wheels ----------
function bench(b) {
  b.at(23.3, 0, 0, PI / 2, () => {
    strata(b, {u0: 75.3, u1: 86.2, y0: 0, y1: 5.3, depth: 0.5, seed: 12, rough: 0.34, step: 1.05, thin: 0.7, edge: 0.35})
    // the track: up the ledge, once round, and off the end past the flag
    const loop = o => {
      const P = [[75.9, 1.0], [76.6, 1.15], [77.5, 2.0]]
      for (let i = 0; i <= 12; i++) {
        const t = -PI * 0.62 + (i * tau) / 12
        P.push([78.9 + (1.12 + o) * cos(t) + i * 0.075, 3.5 + (1.12 + o) * sin(t)])
      }
      P.push([81.2, 2.75], [82.3, 3.05], [83.4, 3.9], [84.3, 4.15], [85.4, 3.6])
      return P
    }
    b.bar(
      loop(0).map(([u, y], i) => [u, y, -0.62 - 0.012 * i]),
      0.1,
      {c: [OR2, OR], n: 6, seg: 34},
    )
    b.bar(
      loop(0.17).map(([u, y], i) => [u, y + (i < 3 || i > 15 ? 0.16 : 0), -0.66 - 0.012 * i]),
      0.035,
      {c: CREAM, n: 4, seg: 34},
    )
    for (const [u, y] of [[76.6, 1.15], [77.5, 2], [81.2, 2.75], [82.3, 3.05], [83.4, 3.9], [85.2, 3.65]]) {
      b.bar([[u, y - 0.05, -0.6], [u - 0.12, y - 0.5, -0.36]], 0.045, {c: [TE1, TE], n: 5})
      b.bar([[u, y - 0.05, -0.6], [u + 0.14, y - 0.42, -0.36]], 0.045, {c: [TE1, TE], n: 5})
    }
    // a small crawler at the top of the loop's way out, all four wheels off the ground
    b.at(84.25, 4.55, -0.78, 0, () => {
      b.chamfer(0.7, 0.2, 0.3, 0, 0.1, 0, {c: ['#7a2468', PINK], r: 0.05, rz: 0.12})
      b.chamfer(0.34, 0.2, 0.26, -0.04, 0.29, 0, {c: ['#0d5257', '#8effe6'], r: 0.05, rz: 0.12})
      for (const s of [-1, 1])
        for (const q of [-1, 1]) {
          b.cyl(0.17, 0.12, s * 0.32, -0.02 + s * 0.04, q * 0.17, {c: '#2a2440', n: 9, rx: PI / 2})
          b.cyl(0.08, 0.14, s * 0.32, -0.02 + s * 0.04, q * 0.17, {c: GO, n: 7, rx: PI / 2})
        }
    })
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 3; j++)
        b.box(0.15, 0.13, 0.03, 85.55 + i * 0.15, 4.1 + j * 0.13 + 0.03 * sin(i * 1.4), -0.62, {c: (i + j) % 2 ? CREAM : DARK})
    b.bar([[85.46, 3.3, -0.62], [85.46, 4.55, -0.62]], 0.028, {c: GO, n: 5})
    // the bench: thick top, two drawer stacks, a vice, a tray of nuts
    const x = 82.3,
      z = -0.88
    b.chamfer(3.3, 0.13, 0.66, x, 0.93, z, {c: [WOOD2, WOOD], r: 0.03})
    b.box(3.34, 0.05, 0.05, x, 0.93, z - 0.34, {c: GO})
    for (const s of [-1, 1]) {
      b.chamfer(0.86, 0.82, 0.56, x + s * 1.1, 0.45, z, {c: [TE1, TE], r: 0.03})
      for (let k = 0; k < 3; k++) {
        b.box(0.74, 0.2, 0.04, x + s * 1.1, 0.2 + k * 0.25, z - 0.29, {c: k === 1 ? [OR2, OR] : ['#146a70', '#2bb0ae'], bevel: 0.015})
        b.bar([[x + s * 1.1 - 0.12, 0.2 + k * 0.25, z - 0.33], [x + s * 1.1 + 0.12, 0.2 + k * 0.25, z - 0.33]], 0.018, {c: GO, n: 5})
      }
    }
    b.box(1.2, 0.05, 0.5, x, 0.22, z, {c: WOOD})
    wheel(b, x - 0.05, 0.55, z - 0.02, 0.25, GO, 0.4)
    b.chamfer(0.18, 0.2, 0.26, x + 1.2, 1.1, z - 0.12, {c: ['#7a2468', PINK], r: 0.03})
    b.box(0.34, 0.12, 0.1, x + 1.2, 1.24, z - 0.2, {c: '#a89cc8'})
    b.box(0.34, 0.12, 0.08, x + 1.2, 1.24, z - 0.03, {c: '#a89cc8'})
    b.bar([[x + 1.0, 1.12, z - 0.32], [x + 1.4, 1.12, z - 0.32]], 0.018, {c: GO, n: 5})
    b.box(0.46, 0.05, 0.3, x - 0.55, 1.02, z, {c: DARK})
    for (let i = 0; i < 7; i++)
      b.cyl(0.035, 0.03, x - 0.72 + 0.06 * (i % 4) + 0.03 * (i > 3), 1.06, z - 0.08 + 0.12 * (i > 3), {c: i % 2 ? GO : '#c9c2d8', n: 6})
    b.lathe([[0.07, 0], [0.08, 0.12], [0.03, 0.17], [0.02, 0.26]], x - 1.2, 1, z + 0.05, {c: ['#8a2c1c', '#ff6a4a'], n: 8})
    // spare wheels on pegs, a rail of spanners, two lamps
    b.box(3.4, 0.1, 0.12, x, 2.42, -0.62, {c: [WOOD2, WOOD]})
    ;[[80.95, 0.33, PINK], [81.85, 0.37, TE], [82.8, 0.33, GO], [83.65, 0.29, OR]].forEach(([u, r, c], i) => {
      b.bar([[u, 2.42, -0.62], [u, 2.42, -0.8], [u, 2.36, -0.84]], 0.03, {c: GO, n: 5})
      wheel(b, u, 2.36 - r * 0.62, -0.78, r, c, i)
    })
    for (const u of [76.4, 80.2, 85.6]) lantern(b, u, u > 80 && u < 81 ? 3.05 : 2.75, -0.95)
    // tyre stack and a cone at the open end, where the wall meets the lane
    for (let i = 0; i < 3; i++)
      b.ring(0.3, 0.12, 76.5 + 0.04 * i, 0.14 + i * 0.23, -0.98, {c: i === 1 ? [OR2, OR] : ['#221c36', '#4a3f66'], n: 14, m: 6, rx: PI / 2})
    for (let i = 0; i < 6; i++) {
      const t = i
      b.bar(
        [[77.3, 0.0, -0.8], [77.3 + 0.3 * cos(t), 0.35 + 0.2 * (i % 2), -0.8 + 0.24 * sin(t) - 0.05]],
        q => 0.05 * (1 - q * 0.8),
        {c: ['#1d6a4a', '#ff9a5a'], n: 5},
      )
    }
  })
}

// ---------- Relay Works, west end: the departures board over a wall of left luggage, on a boarded platform ----------
function departures(b) {
  buildWallLining(b, [-19.95, 72.35], [-19.95, 82], 5.2, ['#23326a', '#3a55a8', '#ff8a2e'], 0.08)
  // boards laid over the gap in the floor, with a yellow edge
  for (let i = 0; i < 9; i++)
    b.box(0.36, 0.05, 12, -19.7 + i * 0.375, 0.095, 80.4, {c: [WOOD2, i % 3 ? '#7c4a34' : '#94603e'], bevel: 0.01})
  b.box(0.12, 0.06, 12, -16.42, 0.1, 80.4, {c: GO})
  for (const z of [75.4, 78.4, 81.4, 84.4])
    for (let i = 0; i < 9; i++) b.cyl(0.02, 0.012, -19.7 + i * 0.375, 0.125, z, {c: '#d8b080', n: 6})
  b.at(-19.84, 0, 0, PI / 2, () => {
    const X = 76.7
    b.chamfer(5.6, 2.35, 0.2, X, 3.45, -0.1, {c: ['#141a3c', '#23326a'], r: 0.06})
    b.box(5.75, 0.12, 0.3, X, 4.65, -0.14, {c: [GO2, GO]})
    b.box(5.75, 0.12, 0.3, X, 2.24, -0.14, {c: [GO2, GO]})
    for (const s of [-1, 1]) {
      b.box(0.14, 2.5, 0.3, X + s * 2.84, 3.45, -0.14, {c: [GO2, GO]})
      b.ball(0.12, X + s * 2.84, 4.8, -0.14, {c: WARM, glow: true, detail: 1})
    }
    for (let r = 0; r < 4; r++)
      for (let k = 0; k < 13; k++) {
        const u = X - 2.5 + k * 0.417,
          y = 4.02 - r * 0.46
        b.box(0.38, 0.36, 0.05, u, y, -0.22, {c: k < 8 ? '#1c2450' : k < 10 ? '#7a2c3a' : '#174a4e'})
        b.box(0.38, 0.012, 0.02, u, y, -0.252, {c: '#0a0e24'})
      }
    b.slab([[-1.2, 0], [1.2, 0], [0.9, 0.42], [-0.9, 0.42]], 0.12, X, 4.72, -0.12, {c: [TE1, TE], bevel: 0.02})
    // shelves of left luggage
    for (const y of [0.35, 1.12, 1.86]) b.box(5.7, 0.07, 0.62, X, y, -0.36, {c: [WOOD2, WOOD]})
    for (let i = 0; i < 5; i++) b.box(0.09, 1.86, 0.62, X - 2.82 + i * 1.41, 0.95, -0.36, {c: [TE1, TE]})
    const C = ['#c23a5c', '#1a9196', '#e0a030', '#6d4ab0', '#e0662e', '#3a78c8']
    for (let r = 0; r < 2; r++)
      for (let i = 0; i < 4; i++) {
        let u = X - 2.7 + i * 1.41
        const y = [0.39, 1.16][r]
        for (let k = 0; k < 3; k++) {
          const n = (i * 3 + k * 2 + r * 5) % 6,
            w = 0.3 + (0.13 * ((n * 7 + k) % 3)) / 2,
            h = 0.3 + 0.08 * ((n + k + r) % 4)
          if ((i + r * 2 + k) % 7 === 5) {
            b.ball(0.17, u + 0.2, y + 0.17, -0.42, {c: [mix(C[n], '#1a1230', 0.3), C[n]], detail: 1})
            u += 0.42
            continue
          }
          b.chamfer(w, h, 0.42, u + w / 2, y + h / 2, -0.4, {c: [mix(C[n], '#1a1230', 0.35), C[n]], r: 0.04})
          for (const s of [-1, 1]) b.box(0.035, h + 0.01, 0.44, u + w / 2 + s * w * 0.27, y + h / 2, -0.4, {c: GO2})
          b.bar(
            [
              [u + w / 2 - 0.06, y + h, -0.42],
              [u + w / 2 - 0.05, y + h + 0.05, -0.42],
              [u + w / 2 + 0.05, y + h + 0.05, -0.42],
              [u + w / 2 + 0.06, y + h, -0.42],
            ],
            0.014,
            {c: GO, n: 5},
          )
          b.cyl(0.05, 0.02, u + w * 0.5, y + h * 0.5, -0.62, {c: k % 2 ? CREAM : WARM, n: 6, rx: PI / 2})
          u += w + 0.05
        }
      }
    // a hat box, a rolled map and a sleeping satchel on top
    b.cyl(0.24, 0.26, X - 2.2, 2.03, -0.36, {c: ['#7a2468', PINK], n: 12})
    b.cyl(0.255, 0.05, X - 2.2, 2.15, -0.36, {c: CREAM, n: 12})
    // four signal levers by the steps
    b.chamfer(1.1, 0.5, 0.5, 73.05, 0.34, -0.4, {c: ['#5a1f2c', '#a8431f'], r: 0.04})
    for (let i = 0; i < 4; i++) {
      const u = 72.7 + i * 0.235,
        a = [0.25, -0.2, 0.25, 0.1][i]
      b.bar([[u, 0.55, -0.4], [u, 1.35, -0.4 - a]], 0.028, {c: '#c9c2d8', n: 6})
      b.bar([[u, 1.35, -0.4 - a], [u, 1.55, -0.4 - a * 1.25]], 0.045, {c: [PINK, GO, TE, OR][i], n: 7})
    }
  })
}

// ---------- the passage behind the lift: light boxes, a boarded dado, two lanterns ----------
function lightbox(b, w, h, k) {
  b.chamfer(w + 0.22, h + 0.22, 0.12, 0, 0, 0, {c: [GO2, GO], r: 0.03})
  b.box(w, h, 0.05, 0, 0, -0.05, {c: ['#1c1446', '#3a2a86'][k % 2]})
  b.slab(
    [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, -h * 0.12], [w * 0.1, 0.02], [-w * 0.2, -h * 0.1], [-w / 2, 0.03]],
    0.03,
    0,
    0,
    -0.08,
    {c: [OR, '#1a9196', '#c23a7c'][k % 3], glow: true},
  )
  if (k % 3 === 0) {
    b.cyl(0.3, 0.03, w * 0.18, h * 0.22, -0.08, {c: '#ffd58a', glow: true, n: 18, rx: PI / 2})
    b.chamfer(0.62, 0.2, 0.05, -0.08, -h * 0.22, -0.11, {c: TE1, r: 0.03})
    b.cyl(0.13, 0.4, 0.02, -h * 0.15, -0.12, {c: TE, n: 9, rz: PI / 2})
    b.box(0.2, 0.32, 0.05, -0.3, -h * 0.13, -0.12, {c: TE1})
    b.lathe([[0.05, 0], [0.09, 0.16]], 0.16, -h * 0.11, -0.12, {c: GO, n: 7})
    for (const x of [-0.3, -0.02, 0.2]) b.cyl(0.08, 0.04, x, -h * 0.29, -0.14, {c: CREAM, n: 9, rx: PI / 2})
  } else if (k % 3 === 1) {
    for (let i = 0; i < 5; i++) {
      const a = -0.6 + i * 0.3
      b.bar(
        [[0, -h * 0.3, -0.1], [0.75 * sin(a), -h * 0.3 + 0.95 * cos(a), -0.13]],
        q => 0.11 * (1 - q * 0.85),
        {c: i % 2 ? '#d9b0ff' : '#8effe6', glow: true, n: 5, smooth: false},
      )
    }
  } else {
    b.slab(starOutline(0.4), 0.04, 0, 0.12, -0.1, {c: WARM, glow: true})
    b.ring(0.55, 0.03, 0, 0.12, -0.1, {c: CREAM, n: 22})
    for (let i = 0; i < 6; i++)
      b.slab(starOutline(0.07), 0.03, 0.55 * cos((i * tau) / 6), 0.12 + 0.55 * sin((i * tau) / 6), -0.13, {c: CREAM})
  }
  b.box(w * 0.5, 0.05, 0.12, 0, h / 2 + 0.16, -0.1, {c: WARM, glow: true})
}

function passage(b) {
  const boards = (x0, x1, z) => {
    for (let i = 0, n = Math.round((x1 - x0) / 0.42); i < n; i++)
      b.box(0.4, 1.05, 0.06, x0 + ((i + 0.5) * (x1 - x0)) / n, 0.62, z, {
        c: i % 2 ? ['#5a2430', '#a04a34'] : ['#64283a', '#b8583a'],
        bevel: 0.015,
      })
    b.box(x1 - x0, 0.09, 0.12, (x0 + x1) / 2, 1.19, z - 0.02, {c: [TE1, TE]})
    b.box(x1 - x0, 0.14, 0.1, (x0 + x1) / 2, 0.14, z - 0.02, {c: TE1})
  }
  boards(5, 15, 86.16)
  b.at(4.95, 0, 0, PI / 2, () => {
    boards(81.35, 84.12, -0.02)
  })
  b.at(6.5, 2.6, 86.12, 0, () => lightbox(b, 1.4, 2, 0))
  b.at(10.4, 2.6, 86.12, 0, () => lightbox(b, 1.4, 2, 1))
  b.at(13.85, 2.6, 86.12, 0, () => lightbox(b, 1.4, 2, 2))
  b.at(11.95, 2.55, 86.12, 0, () => lightbox(b, 0.8, 1.3, 0))
  for (const [x0, x1] of [[5.3, 14.9]]) {
    b.box(x1 - x0, 0.07, 0.07, (x0 + x1) / 2, 4.02, 86.1, {c: [GO2, GO]})
    b.box(x1 - x0, 0.07, 0.07, (x0 + x1) / 2, 4.62, 86.1, {c: [GO2, GO]})
    for (let i = 0, n = 16; i < n; i++)
      b.slab(starOutline(i % 2 ? 0.13 : 0.2), 0.04, x0 + ((i + 0.5) * (x1 - x0)) / n, 4.32, 86.08, {c: i % 2 ? TE : CREAM})
  }
  b.at(4.96, 2.6, 83.1, PI / 2, () => lightbox(b, 1.5, 2, 2))
  for (const x of [8.4, 12.6]) lantern(b, x, 2.75, 85.8)
  for (const z of [82]) b.at(5.0, 0, z, PI / 2, () => lantern(b, 0, 2.75, -0.34))
}

// ---------- Cycles, north wall: half a giant wheel rolling along a kerb ----------
function bigwheel(b) {
  b.at(16.75, 0, 86.16, 0, () => {
    b.chamfer(3.2, 4.1, 0.1, 0, 2.5, 0.04, {c: ['#5a1c3a', '#a8325c'], r: 0.05})
    for (const s of [-1, 1]) b.box(0.12, 4.2, 0.16, s * 1.62, 2.5, 0, {c: [TE1, TE]})
    b.box(3.36, 0.14, 0.18, 0, 4.6, 0, {c: [TE1, TE]})
    for (let i = 0; i < 6; i++)
      b.slab(
        [[-0.22, -0.4], [0.05, -0.4], [0.3, 0], [0.05, 0.4], [-0.22, 0.4], [0.03, 0]],
        0.04,
        -1.2 + i * 0.48,
        4.2,
        -0.05,
        {c: i % 2 ? GO : CREAM, s: 0.6},
      )
    wheel(b, 0.1, 2.35, -0.16, 0.98, '#ffb02e', 0.3)
    for (let i = 0; i < 8; i++) b.box(0.4, 0.3, 0.2, -1.4 + i * 0.4, 0.62, -0.06, {c: i % 2 ? CREAM : '#e04a3c'})
    for (let i = 0; i < 4; i++)
      b.bar([[-1.5, 1.6 + i * 0.42, -0.06], [-1.15 + 0.1 * (i % 2), 1.6 + i * 0.42, -0.06]], 0.03, {c: CREAM, n: 4})
    b.bar([[-0.9, 4.62, 0.0], [-0.9, 4.75, -0.42]], 0.03, {c: GO, n: 5})
    b.bar([[0.9, 4.62, 0.0], [0.9, 4.75, -0.42]], 0.03, {c: GO, n: 5})
    b.box(2.3, 0.08, 0.12, 0, 4.76, -0.46, {c: GO2})
    b.box(2.2, 0.03, 0.08, 0, 4.71, -0.46, {c: WARM, glow: true})
  })
}

// ---------- the Bright Bypass stands on something: painted pilasters, dark panels with star vents, a lamp line under the lip ----------
function skirt(b) {
  const run = n => {
    for (let i = 0; i < n; i++) {
      const u = 0.5 + i
      b.box(0.9, 0.92, 0.08, u, 0.62, 0.05, {c: i % 2 ? ['#3a1c5c', '#6a3a9a'] : ['#1c3a5c', '#2f6d8e'], bevel: 0.02})
      b.box(0.7, 0.7, 0.03, u, 0.62, -0.005, {c: i % 2 ? '#4a2676' : '#245676'})
      for (let k = 0; k < 3; k++)
        b.slab(starOutline(k === 1 ? 0.13 : 0.07), 0.03, u - 0.22 + k * 0.22, 0.62 + (k === 1 ? 0.05 : -0.1), -0.02, {
          c: k === 1 ? WARM : GO,
          glow: k === 1,
        })
    }
    for (let i = 0; i <= n; i++) {
      b.chamfer(0.16, 1.0, 0.2, i, 0.62, 0, {c: ['#c8a878', '#fff0d0'], r: 0.03})
      b.box(0.24, 0.1, 0.26, i, 0.14, 0, {c: [GO2, GO]})
      b.box(0.24, 0.08, 0.26, i, 1.08, 0, {c: [GO2, GO]})
    }
    b.box(n, 0.05, 0.06, n / 2, 1.1, -0.04, {c: WARM, glow: true})
    b.box(n, 0.12, 0.14, n / 2, 0.13, 0, {c: '#2a1440'})
  }
  b.at(-28, 0, 56.2, 0, () => run(8))
  b.at(-20.16, 0, 56, -PI / 2 + PI, () => run(4))
}

export function buildWheelBenchAndDepartures() {
  hero('Bright Bypass · skirt', 'shell0', skirt)
  hero('Canyon · wheel bench', 'shell0', bench)
  hero('Relay Works · departures', 'shell0', departures)
  hero('Yard · lit passage', 'shell0', passage)
  hero('Cycles · big wheel', 'shell0', bigwheel)
  ctx.group('signs0')
  const E = PI / 2
  ctx.sign('Next departures', -19.62, 4.86, 76.7, 2.2, 0.36, '#146a70', E, '#ffe9b0')
  ;[
    ['Skiff Works', '2', 'On time'],
    ['Crawler Canyon', '3', 'On time'],
    ['Diggings', '1', 'Boarding'],
    ['The Moon', '9', 'A bit late'],
  ].forEach(([a, n, s], i) => {
    const y = 4.02 - i * 0.46
    ctx.sign(a, -19.565, y, 75.85, 3.0, 0.3, '#1c2450', E, '#ffe9b0')
    ctx.sign(n, -19.565, y, 77.95, 0.6, 0.3, '#7a2c3a', E, '#ffe9b0')
    ctx.sign(s, -19.565, y, 78.75, 1.1, 0.26, '#174a4e', E, '#b8ffe8')
  })
  ctx.sign('Wheels mended while you wait', 24.02, 3.2, 82.35, 2.7, 0.3, '#5a1f2c', E, '#ffe39a')
  // the call lamp over the board blinks for the train that is boarding
  const call = mover('Relay Works · call lamp', 'shell0', -19.52, 3.1, 79.45, E, b =>
    b.ball(0.075, 0, 0, 0, {c: '#8effb0', glow: true, detail: 1}),
  )
  every(t => {
    call.scale.setScalar(t % 1.4 < 0.8 ? 1 : 0.55)
  })
}
