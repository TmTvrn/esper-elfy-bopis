// The workshop below the crew wing: where the park gets mended. A Skyway cabin hangs open on the lift, two benches hold what
// is half repaired, every tool has its painted outline, and the shelf by the door shows what goes home today.
import * as T from 'three'
import {ctx, V} from '../../core/scene-context.mjs'
import {fit} from '../../style/walls.mjs'
import {mix, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {board} from '../../style/signage.mjs'
import {every} from '../../core/clock.mjs'
import {drawText} from '../../core/canvas.mjs'
const NAVY = '#2c4560',
  BLUE = '#5d7f9a',
  INK = '#1c1826',
  ORANGE = '#ff9a52',
  POP = '#ffd54a',
  PALE = '#c9dde0',
  STEEL = '#b7bfc7',
  STEEL2 = '#77818e',
  WARM = '#ffe4a6',
  CREAM = '#fff4da',
  WOOD = '#e0a868',
  WOOD2 = '#a8703f',
  TEAL = '#4cb6b0',
  TEAL2 = '#1f6a6f',
  PINK = '#ff7583',
  LILAC = '#8b6fd6',
  BRASS = '#e2b45c',
  MINT = '#7dffc0',
  ROSE = '#a8446a',
  RED = '#e2453f',
  COPPER = '#c9763f'
const SET = [TEAL, PINK, POP, LILAC, ORANGE, '#86c95d', CREAM, '#5a7af0'],
  W_ = -PI / 2,
  E_ = PI / 2
const rnd = n => {
  const s = sin(n * 127.1 + 31.7) * 43758.5453
  return s - Math.floor(s)
}

const F = 0.075,
  CX = -53.5,
  CZ = 33.95,
  NZ = 40.84
const circle = (r, n = 12, sx = 1) => Array.from({length: n}, (_, i) => [r * sx * cos((i * tau) / n), r * sin((i * tau) / n)])
// Tools as flat shapes, hung head up. The outline is the same shape, a finger wider, in yellow.
const TOOL = {
  wrench: [
    [
      [-0.035, -0.26],
      [0.035, -0.26],
      [0.035, 0.12],
      [0.1, 0.18],
      [0.09, 0.28],
      [0.035, 0.22],
      [-0.035, 0.22],
      [-0.09, 0.28],
      [-0.1, 0.18],
      [-0.035, 0.12],
    ],
  ],
  hammer: [
    [[-0.028, -0.28], [0.028, -0.28], [0.028, 0.16], [-0.028, 0.16]],
    [[-0.15, 0.14], [0.1, 0.14], [0.16, 0.2], [0.1, 0.27], [-0.15, 0.27]],
  ],
  saw: [[[-0.06, -0.28], [0.06, -0.28], [0.09, -0.12], [-0.09, -0.12]], [[-0.09, -0.12], [0.09, -0.12], [0.03, 0.3], [-0.05, 0.3]]],
  driver: [
    [[-0.045, -0.28], [0.045, -0.28], [0.045, -0.06], [-0.045, -0.06]],
    [[-0.015, -0.06], [0.015, -0.06], [0.015, 0.24], [-0.015, 0.24]],
  ],
  pliers: [
    [[-0.1, -0.28], [-0.05, -0.28], [0.0, 0.05], [-0.05, 0.06]],
    [[0.1, -0.28], [0.05, -0.28], [0, 0.05], [0.05, 0.06]],
    [[-0.055, 0.04], [0.055, 0.04], [0.03, 0.26], [-0.03, 0.26]],
  ],
  mallet: [[[-0.025, -0.28], [0.025, -0.28], [0.025, 0.1], [-0.025, 0.1]], [[-0.13, 0.08], [0.13, 0.08], [0.13, 0.27], [-0.13, 0.27]]],
  spool: [circle(0.15, 12)],
  square: [[[-0.14, -0.2], [-0.06, -0.2], [-0.06, 0.14], [0.2, 0.14], [0.2, 0.22], [-0.14, 0.22]]],
}
const wide = (p, m) => {
  const cx = p.reduce((s, q) => s + q[0], 0) / p.length,
    cy = p.reduce((s, q) => s + q[1], 0) / p.length,
    X = Math.max(...p.map(q => Math.abs(q[0] - cx))),
    Y = Math.max(...p.map(q => Math.abs(q[1] - cy)))
  return p.map(([x, y]) => [cx + (x - cx) * (1 + m / X), cy + (y - cy) * (1 + m / Y)])
}
const HUE = {
  wrench: [STEEL2, STEEL],
  hammer: [WOOD2, STEEL],
  saw: [RED, PALE],
  driver: [ORANGE, STEEL],
  pliers: [TEAL, STEEL],
  mallet: [WOOD, PINK],
  spool: [LILAC, LILAC],
  square: [BRASS, BRASS],
}
const tool = (b, k, u, h, out) => {
  TOOL[k].forEach((p, i) => {
    b.slab(wide(p, 0.028), 0.01, u, h, -0.045, {c: POP})
    b.slab(wide(p, 0.012), 0.012, u, h, -0.049, {c: NAVY})
    if (!out) b.slab(p, 0.035, u, h, -0.08, {c: HUE[k][Math.min(i, 1)]})
  })
  if (!out && k === 'spool') {
    b.ring(0.1, 0.03, u, h, -0.11, {c: POP, n: 12, m: 4})
    b.cyl(0.05, 0.06, u, h, -0.1, {c: INK, rx: PI / 2, n: 8})
  }
}
const lamp = (b, x, y, z, c) => {
  b.cyl(0.1, 0.04, x, y + 0.02, z, {c: INK, n: 10})
  b.bar([[x, y + 0.03, z], [x - 0.08, y + 0.42, z + 0.08], [x + 0.06, y + 0.72, z - 0.14]], 0.018, {c: STEEL2, n: 5, smooth: false})
  b.ball(0.035, x - 0.08, y + 0.42, z + 0.08, {c: POP})
  b.lathe([[0.15, -0.02], [0.12, 0.07], [0.04, 0.14]], x + 0.08, y + 0.63, z - 0.17, {c, n: 12})
  b.lathe([[0.001, -0.05], [0.09, -0.03], [0.12, 0.0]], x + 0.08, y + 0.64, z - 0.17, {c: WARM, n: 10, glow: true})
}

function bench(b, L, c) {
  b.chamfer(L, 0.09, 0.9, 0, 0.95, -0.0, {c: [WOOD2, WOOD], r: 0.03})
  b.box(L - 0.06, 0.012, 0.82, 0, 1.0, 0, {c: '#c98f55'})
  for (const s of [-1, 1]) b.chamfer(0.8, 0.9, 0.72, s * (L / 2 - 0.48), 0.46, 0.02, {c: [INK, c], r: 0.03})
  for (const s of [-1, 1])
    for (let k = 0; k < 4; k++) {
      b.box(0.7, 0.18, 0.03, s * (L / 2 - 0.48), 0.16 + k * 0.205, -0.345, {c: [mix(c, INK, 0.25), mix(c, '#ffffff', 0.1)], bevel: 0.01})
      b.box(0.22, 0.025, 0.04, s * (L / 2 - 0.48), 0.2 + k * 0.205, -0.37, {c: POP})
    }
  b.box(L - 1.9, 0.05, 0.6, 0, 0.3, 0.05, {c: STEEL2})
  b.box(L - 1.9, 0.62, 0.04, 0, 0.6, 0.34, {c: INK})
}
const lid = (b, x, y, z, r, o) => {
  b.at(x, y, z, o?.ry || 0, () => {
    b.lathe(
      [[r, 0], [r, 0.05], [r * 0.8, 0.13], [r * 0.3, 0.18], [0.001, 0.19]],
      0,
      0,
      0,
      {c: o?.c || [TEAL2, TEAL], n: 16, rx: o?.rx || 0},
    )
    b.ring(r, 0.02, 0, 0.02, 0, {c: ORANGE, rx: PI / 2 + (o?.rx || 0), n: 18, m: 4})
  })
}

export function buildRepairWorkshop({level = 'B', y = 0}) {
  fit(
    'shop|floor',
    b => {
      b.box(11.4, 0.05, 10, -53.7, F - 0.025, 36, {c: '#4a5470'})
      for (let i = 0; i < 9; i++)
        for (let j = 0; j < 8; j++)
          if ((i + j) % 2)
            b.box(1.25, 0.006, 1.23, -58.77 + i * 1.267, F + 0.004, 31.63 + j * 1.25, {c: (i * 5 + j) % 4 ? '#535e7c' : '#5c6886'})
      // yellow line round the lift, walkway past the benches, a pale ring where the mechanic stands
      for (const s of [-1, 1]) {
        b.box(4.9, 0.006, 0.09, CX, F + 0.014, CZ + s * 1.7, {c: POP})
        b.box(0.09, 0.006, 3.49, CX + s * 2.45, F + 0.014, CZ, {c: POP})
      }
      b.slab(circle(0.75, 20), 0.006, CX, F + 0.014, CZ - 0.25, {c: '#7a86a6', rx: -PI / 2})
      for (let i = 0; i < 9; i++) b.box(0.46, 0.006, 0.08, -58.2 + i * 0.72, F + 0.014, 38.7, {c: CREAM})
      for (const [x, z, w, d] of [[-53.7, 31.05, 11.4, 0.12], [-48.06, 33.2, 0.12, 4.3]])
        for (let k = 0, n = Math.round(Math.max(w, d) / 0.5); k < n; k++)
          b.box(
            w > d ? 0.25 : 0.12,
            0.007,
            w > d ? 0.12 : 0.25,
            w > d ? x - w / 2 + (k + 0.25) * 0.5 : x,
            F + 0.01,
            w > d ? z : z - d / 2 + (k + 0.25) * 0.5,
            {c: POP},
          )
      for (let i = 0; i < 7; i++)
        b.slab(circle(0.08 + 0.13 * rnd(i), 9), 0.006, -54.6 + 2.3 * rnd(i * 3), F + 0.02, 32.6 + 0.5 * rnd(i * 5), {
          c: '#2a3048',
          rx: -PI / 2,
        })
    },
    'under',
    level,
    0,
    y,
    0,
    0,
    false,
  )
  // ---- the lift and the cabin
  fit(
    'shop|cabin',
    b => {
      b.at(CX, F, CZ, 0, () => {
        for (const s of [-1, 1])
          for (const t of [-1, 1]) {
            b.chamfer(0.5, 0.08, 0.5, s * 1.85, 0.04, t * 1.05, {c: INK, r: 0.03})
            b.chamfer(0.22, 2.7, 0.22, s * 1.85, 1.38, t * 1.05, {c: ['#c97a2a', POP], r: 0.04})
            for (let k = 0; k < 4; k++) b.box(0.23, 0.1, 0.23, s * 1.85, 0.3 + k * 0.34, t * 1.05, {c: INK})
            b.box(0.08, 2.4, 0.03, s * 1.72, 1.4, t * 1.05, {c: STEEL2})
            b.ball(0.07, s * 1.85, 2.8, t * 1.05, {c: ORANGE, glow: true})
          }
        for (const t of [-1, 1]) b.chamfer(3.6, 0.16, 0.2, 0, 1.78, t * 1.05, {c: [STEEL2, STEEL], r: 0.03})
        for (const s of [-1, 1]) {
          b.chamfer(0.18, 0.14, 2.3, s * 1.85, 1.78, 0, {c: [STEEL2, STEEL], r: 0.03})
          b.chamfer(0.16, 0.12, 2.1, s * 0.75, 1.9, 0, {c: INK, r: 0.03})
        }
        // the cabin: a lantern of teal shell, rose window band and a brass crown; its south side is open
        b.at(0, 1.98, 0, 0, () => {
          const Q = [1.28, 1, 0.92],
            g = 1.5,
            A = tau - g,
            O = {ry: g / 2, arc: A, s: Q, n: 22}
          b.lathe([[0.5, 0], [0.86, 0.08], [1.04, 0.36], [1.08, 0.52]], 0, 0, 0, {...O, c: [TEAL2, TEAL]})
          b.lathe([[1.06, 0.52], [0.84, 0.38], [0.8, 0.12]], 0, 0, 0, {...O, c: ['#3a2350', '#7a4a86']})
          b.lathe([[0.001, 0.05], [0.92, 0.12]], 0, 0, 0, {c: INK, s: Q, n: 20})
          b.lathe([[0.86, 0.08], [0.5, -0.01], [0.001, -0.03]], 0, 0, 0, {c: [INK, TEAL2], s: Q, n: 20})
          b.lathe([[1.02, 0.56], [1.0, 0.98]], 0, 0, 0, {c: '#ffc9d8', glass: true, s: Q, n: 22})
          for (let k = 0; k < 9; k++) {
            const a = (k * tau) / 9 + 0.35
            b.bar([[1.28 * 1.03 * sin(a), 0.52, -0.92 * 1.03 * cos(a)], [1.28 * sin(a), 1.02, -0.92 * cos(a)]], 0.035, {c: CREAM, n: 5})
          }
          for (const [r, h, c] of [[1.09, 0.54, ORANGE], [1.02, 1.0, ORANGE]])
            b.ring(r, 0.05, 0, h, 0, {c, rx: PI / 2, n: 28, m: 6, s: [1.28, 0.92, 1]})
          b.lathe([[1.06, 1.0], [0.98, 1.14], [0.62, 1.32], [0.2, 1.4], [0.001, 1.41]], 0, 0, 0, {c: [ROSE, PINK], s: Q, n: 22})
          for (let k = 0; k < 11; k++) {
            const a = (k * tau) / 11
            b.ball(0.045, 1.28 * 1.03 * sin(a), 1.1, -0.92 * 1.03 * cos(a), {c: WARM, glow: true, gem: 1})
          }
          // what is inside: a coil, a drum of cable, two gears, a tangle of wire with one end loose
          b.cyl(0.2, 0.5, -0.42, 0.3, -0.5, {c: COPPER, rz: PI / 2, n: 14})
          for (let k = 0; k < 6; k++) b.ring(0.21, 0.025, -0.62 + k * 0.08, 0.3, -0.5, {c: '#ffb27a', ry: PI / 2, n: 14, m: 4})
          b.ring(0.17, 0.06, 0.2, 0.32, -0.62, {c: BRASS, n: 12, m: 4})
          for (let k = 0; k < 8; k++)
            b.box(0.07, 0.07, 0.08, 0.2 + 0.25 * cos((k * PI) / 4), 0.32 + 0.25 * sin((k * PI) / 4), -0.62, {c: BRASS, rz: (k * PI) / 4})
          b.ring(0.1, 0.045, 0.52, 0.46, -0.6, {c: STEEL, n: 10, m: 4})
          b.ball(0.1, 0.2, 0.32, -0.68, {c: MINT, glow: true})
          ;[[PINK, -0.1, 0.1], [POP, 0.05, 0.24], ['#5a7af0', 0.3, 0.36]].forEach(([c, u, v]) =>
            b.bar([[u, 0.4, -0.6], [u + 0.08, 0.2, -0.85], [v, -0.12, -0.95], [v + 0.1, -0.34 + 0.1 * u, -0.86]], 0.018, {c, n: 5}),
          )
          b.ball(0.03, 0.34, -0.36, -0.86, {c: POP, glow: true})
          // the panel that came off hangs on its strap; seats and a lap bar show over the sill
          b.at(-0.86, -0.12, -0.95, 0.5, () => {
            b.bar([[-0.1, 0.56, 0.2], [0, 0.3, 0.02]], 0.014, {c: INK, n: 4})
            b.chamfer(0.62, 0.5, 0.05, 0, 0.05, 0, {c: [TEAL2, TEAL], r: 0.02, rz: 0.16})
            b.ring(0.13, 0.02, 0, 0.05, -0.04, {c: CREAM, n: 14, m: 4})
            b.ball(0.05, 0, 0.05, -0.05, {c: POP, gem: 1})
          })
          b.chamfer(1.4, 0.42, 0.12, 0, 0.7, 0.5, {c: [ROSE, PINK], r: 0.05})
          b.bar([[-0.7, 0.72, 0.0], [0, 0.78, -0.1], [0.7, 0.72, 0]], 0.03, {c: BRASS, n: 6})
          b.chamfer(0.34, 0.14, 0.3, 0, 1.44, 0, {c: INK, r: 0.03})
          for (const s of [-1, 1]) b.box(0.06, 0.2, 0.24, s * 0.12, 1.52, 0, {c: STEEL2, bevel: 0.02})
        })
        // work lights on the two south posts, aimed up into the open side
        for (const s of [-1, 1]) {
          b.bar([[s * 1.74, 1.3, -1.05], [s * 1.4, 1.36, -1.2]], 0.02, {c: INK, n: 4})
          b.at(s * 1.36, 1.42, -1.2, s * 0.7, () => {
            b.lathe([[0.05, -0.12], [0.13, 0.04]], 0, 0, 0, {c: ORANGE, n: 10, rx: 0.6})
            b.ball(0.1, 0, 0.05, 0.03, {c: WARM, glow: true, s: [1, 0.5, 1]})
          })
        }
        // the pan with bolts, a rolling chest with its top drawer out, a creeper board leaning on the post
        b.lathe([[0.3, 0], [0.36, 0.07], [0.33, 0.07], [0.28, 0.02], [0.001, 0.02]], 0.95, 0, -0.6, {c: STEEL, n: 14})
        for (let i = 0; i < 7; i++) b.ball(0.03, 0.95 + 0.2 * rnd(i) - 0.1, 0.05, -0.6 + 0.2 * rnd(i * 3) - 0.1, {c: BRASS, gem: 1})
        b.at(-2.75, 0, -0.5, 0.25, () => {
          b.chamfer(0.8, 0.86, 0.5, 0, 0.55, 0, {c: ['#a82f3a', RED], r: 0.04})
          for (let k = 0; k < 4; k++) {
            const d = k === 3 ? 0.2 : 0
            b.box(0.72, 0.16, 0.03 + d, 0, 0.24 + k * 0.19, -0.25 - d / 2, {c: ['#c23a42', '#ff6a5c']})
            b.box(0.3, 0.025, 0.03, 0, 0.28 + k * 0.19, -0.28 - d, {c: CREAM})
          }
          for (const s of [-1, 1]) for (const t of [-1, 1]) b.ball(0.07, s * 0.3, 0.07, t * 0.17, {c: INK, detail: 1})
          b.box(0.7, 0.02, 0.4, 0, 0.99, 0.03, {c: INK})
          b.box(0.05, 0.04, 0.34, -0.2, 1.02, 0.02, {c: STEEL, ry: 0.3})
          b.box(0.05, 0.04, 0.3, -0.05, 1.02, 0.02, {c: TEAL, ry: -0.2})
          b.ring(0.08, 0.02, 0.2, 1.02, 0.04, {c: POP, rx: PI / 2, n: 12, m: 4})
        })
        b.at(2.12, 0, 1.0, W_, () => {
          b.chamfer(0.46, 1.25, 0.07, 0, 0.72, 0.05, {c: [TEAL2, TEAL], r: 0.03, rx: 0.1})
          b.chamfer(0.36, 0.24, 0.05, 0, 1.2, 0.06, {c: ROSE, r: 0.02, rx: 0.1})
          for (const s of [-1, 1]) for (const h of [0.2, 1.12]) b.ball(0.05, s * 0.19, h, 0.13, {c: INK, detail: 1})
        })
      })
    },
    'under',
    level,
    0,
    y,
    0,
    0,
    false,
  )
  // ---- next in line: a swing boat on two trestles, one side already painted
  fit(
    'shop|boat',
    b =>
      b.at(-53.5, F, 36.95, 0, () => {
        for (const s of [-1, 1]) {
          for (const t of [-1, 1])
            b.bar(
              [[s * 0.62 + t * 0.16, 0, -0.3], [s * 0.62, 0.48, -0.2], [s * 0.62, 0.48, 0.2], [s * 0.62 + t * 0.16, 0, 0.3]],
              0.03,
              {c: WOOD2, n: 5, smooth: false},
            )
          b.box(0.12, 0.07, 0.7, s * 0.62, 0.5, 0, {c: WOOD})
        }
        const P = []
        for (let i = 0; i <= 12; i++) {
          const u = -1 + i / 6
          P.push([u * 1.12, 0.5 + 0.42 * u * u * u * u + 0.1 * u * u])
        }
        for (let i = 12; i >= 0; i--) {
          const u = -1 + i / 6
          P.push([u * (0.98 + 0.14 * u * u), 0.86 + 0.32 * u * u * u * u])
        }
        b.slab(P, 0.07, 0, 0.04, -0.36, {c: ['#3a5ac0', '#5a7af0'], bevel: 0.02})
        b.at(0, 0.04, 0.36, PI, () => b.slab(P.map(([x, h]) => [-x, h]).reverse(), 0.07, 0, 0, 0, {c: ['#a88c66', CREAM], bevel: 0.02}))
        b.box(1.7, 0.07, 0.68, 0, 0.58, 0, {c: INK})
        for (const s of [-1, 1]) {
          b.box(0.3, 0.07, 0.68, s * 0.5, 0.8, 0, {c: [ROSE, PINK]})
          b.box(0.07, 0.36, 0.7, s * 1.02, 1.06, 0, {c: ORANGE, rz: -s * 0.2})
          b.bar([[s * 1.05, 1.2, -0.36], [s * 1.2, 1.34, -0.36], [s * 1.16, 1.47, -0.36], [s * 1.06, 1.42, -0.36]], 0.035, {c: POP, n: 6})
          b.bar([[s * 1.05, 1.2, 0.36], [s * 1.2, 1.34, 0.36], [s * 1.16, 1.47, 0.36], [s * 1.06, 1.42, 0.36]], 0.035, {c: CREAM, n: 6})
        }
        for (let i = 0; i < 5; i++) b.ball(0.055, -0.64 + i * 0.32, 0.84 + 0.03 * Math.abs(i - 2), -0.42, {c: i < 3 ? POP : CREAM, gem: 1})
        b.lathe([[0.08, 0], [0.09, 0.14], [0.07, 0.14], [0.001, 0.12]], -0.2, 0.62, 0, {c: STEEL, n: 10})
      }),
    'under',
    level,
    0,
    y,
    0,
    0,
    false,
  )
  // ---- hoist over the east bay: rail, trolley, chain, and the wheel arm of the same cabin on its hook
  fit(
    'shop|hoist',
    b => {
      const x = -50.0
      b.box(0.2, 0.24, 6.2, x, 3.45, 34.5, {c: ['#c97a2a', POP]})
      for (const z of [31.6, 34.5, 37.4])
        b.bar([[x, 3.5, z], [x, 3.95, z]], 0.04, {c: INK, n: 5})
      for (let k = 0; k < 9; k++) b.box(0.21, 0.25, 0.22, x, 3.45, 31.7 + k * 0.7, {c: k % 2 ? INK : POP})
      b.chamfer(0.42, 0.3, 0.5, x, 3.2, 33.0, {c: [INK, NAVY], r: 0.05})
      b.ball(0.045, x - 0.22, 3.2, 33.0, {c: MINT, glow: true})
      for (let k = 0; k < 11; k++) b.ring(0.045, 0.014, x, 3.02 - k * 0.085, 33.0, {c: STEEL, ry: k % 2 ? 0 : PI / 2, n: 8, m: 3})
      b.bar([[x, 2.1, 33], [x + 0.1, 2.0, 33], [x + 0.08, 1.88, 33], [x - 0.03, 1.87, 33], [x - 0.07, 1.95, 33]], 0.03, {c: ORANGE, n: 6})
      b.bar([[x + 0.26, 3.1, 33.1], [x + 0.3, 2.2, 33.15], [x + 0.28, 1.5, 33.1]], 0.012, {c: INK, n: 4})
      b.chamfer(0.1, 0.24, 0.08, x + 0.28, 1.42, 33.1, {c: POP, r: 0.02})
      b.ball(0.025, x + 0.28, 1.46, 33.05, {c: RED, gem: 1})
      b.at(x, F, 33.0, E_, () => {
        b.bar([[0, 1.86, 0], [0, 1.5, 0], [0, 1.1, 0]], 0.05, {c: STEEL2, n: 6})
        b.chamfer(1.1, 0.2, 0.18, 0, 1.52, 0, {c: ['#a8502a', ORANGE], r: 0.05})
        for (const s of [-1, 1]) {
          b.cyl(0.23, 0.12, s * 0.42, 1.52, -0.14, {c: INK, rx: PI / 2, n: 16})
          b.cyl(0.1, 0.14, s * 0.42, 1.52, -0.15, {c: BRASS, rx: PI / 2, n: 10})
        }
        b.chamfer(0.3, 0.5, 0.16, 0, 1.16, 0, {c: [TEAL2, TEAL], r: 0.04})
        // the dolly waiting under it
        b.chamfer(1.3, 0.12, 0.8, 0, 0.3, 0, {c: [WOOD2, WOOD], r: 0.03})
        for (const s of [-1, 1]) {
          b.box(0.12, 0.3, 0.6, s * 0.36, 0.5, 0, {c: NAVY})
          for (const t of [-1, 1]) b.cyl(0.12, 0.07, s * 0.5, 0.12, t * 0.3, {c: INK, rx: PI / 2, n: 12})
        }
        b.bar([[0.62, 0.34, -0.28], [0.92, 1.0, -0.28], [0.92, 1.0, 0.28], [0.62, 0.34, 0.28]], 0.025, {c: STEEL2, n: 5, smooth: false})
      })
    },
    'under',
    level,
    0,
    y,
    0,
    0,
    false,
  )
  // ---- north wall: tools, two benches, a hundred small drawers, the spray corner
  const K = Object.keys(TOOL)
  fit(
    'shop|north',
    b => {
      for (const [u, L, sd] of [[-56.55, 3.7, 0], [-51.55, 3.3, 7]]) {
        b.at(u, 0, NZ, 0, () => {
          b.box(L, 1.5, 0.05, 0, 2.1, 0, {c: ['#23344a', '#36506e']})
          for (const h of [1.33, 2.87]) b.box(L + 0.08, 0.08, 0.12, 0, h, -0.02, {c: ORANGE})
          const n = Math.floor(L / 0.4)
          for (let r = 0; r < 2; r++)
            for (let i = 0; i < n; i++) {
              // the air units hang in the upper row
              const v = -L / 2 + 0.24 + ((i * (L - 0.4)) / (n - 1 || 1)) * 0.98
              if (!r && Math.min(Math.abs(u + v + 57), Math.abs(u + v + 51.05)) < 0.78) continue
              tool(b, K[(i * 3 + r * 5 + sd) % 8], v, 2.48 - r * 0.68, (i + r * n + sd) % 9 === 4)
            }
          b.box(L - 0.3, 0.05, 0.12, 0, 3.0, -0.2, {c: INK})
          b.box(L - 0.36, 0.03, 0.08, 0, 2.965, -0.2, {c: WARM, glow: true})
          for (const s of [-1, 1]) b.box(0.05, 0.05, 0.22, s * (L / 2 - 0.3), 3.0, -0.1, {c: INK})
        })
        b.at(u, F, 40.3, 0, () => bench(b, L, sd ? TEAL2 : '#5a4a86'))
      }
      // bench 1: the music box creature from the Midway, lid up, spring out
      b.at(-56.75, F + 1.005, 40.2, 0, () => {
        b.chamfer(0.92, 0.02, 0.66, 0, 0.01, -0.02, {c: TEAL2, r: 0.005})
        b.chamfer(0.56, 0.42, 0.46, 0, 0.25, 0.04, {c: [ROSE, PINK], r: 0.06})
        b.box(0.58, 0.05, 0.48, 0, 0.3, 0.04, {c: BRASS})
        for (let k = 0; k < 3; k++) {
          b.ball(0.065, -0.15 + k * 0.15, 0.17, -0.2, {c: CREAM, detail: 1})
          b.ball(0.03, -0.15 + k * 0.15, 0.17, -0.255, {c: INK, detail: 0})
        }
        b.at(0, 0.46, 0.27, 0, () => {
          b.chamfer(0.56, 0.06, 0.46, 0, 0.2, 0.06, {c: [ROSE, PINK], r: 0.03, rx: 1.25})
          b.box(0.42, 0.3, 0.01, 0, 0.22, -0.0, {c: '#ffe9c0', rx: -0.32})
        })
        b.cyl(0.08, 0.42, 0, 0.47, 0.04, {c: BRASS, rz: PI / 2, n: 14})
        for (let k = 0; k < 16; k++)
          b.ball(0.014, -0.18 + 0.024 * k, 0.47 + 0.08 * cos(k * 2.4), 0.04 - 0.08 * Math.abs(sin(k * 2.4)), {c: CREAM, gem: 1})
        b.bar(
          Array.from({length: 26}, (_, k) => [0.34 + 0.07 * cos(k * 1.1) + k * 0.006, 0.38 - k * 0.013, -0.1 + 0.07 * sin(k * 1.1)]),
          0.011,
          {c: STEEL, n: 4, seg: 60},
        )
        b.bar([[-0.28, 0.28, 0.04], [-0.42, 0.28, 0.04], [-0.42, 0.42, 0.04]], 0.02, {c: BRASS, n: 5, smooth: false})
        b.ball(0.04, -0.42, 0.45, 0.04, {c: RED})
        for (const s of [-1, 1])
          b.lathe([[0.05, 0], [0.07, 0.03], [0.001, 0.05]], s * 0.2, 0, -0.24, {c: INK, n: 8})
        for (let k = 0; k < 5; k++) b.ball(0.022, -0.42 + k * 0.07, 0.03, -0.26 + 0.02 * (k % 2), {c: [BRASS, POP, STEEL][k % 3], gem: 1})
        b.chamfer(0.3, 0.05, 0.2, 0.66, 0.03, -0.1, {c: CREAM, r: 0.01})
      })
      lamp(b, -57.55, F + 1.0, 40.35, ORANGE)
      b.at(-55.5, F + 1.005, 40.25, 0, () => {
        b.chamfer(0.34, 0.18, 0.26, 0, 0.1, 0, {c: [STEEL2, STEEL], r: 0.03})
        b.box(0.12, 0.16, 0.1, -0.06, 0.26, 0, {c: STEEL2, bevel: 0.02})
        b.box(0.12, 0.16, 0.1, 0.12, 0.26, 0, {c: STEEL2, bevel: 0.02})
        b.bar([[-0.1, 0.24, 0], [-0.32, 0.24, 0]], 0.02, {c: BRASS, n: 5})
        b.bar([[-0.32, 0.14, 0], [-0.32, 0.34, 0]], 0.014, {c: INK, n: 4})
      })
      // bench 2: a small arcade cabinet with its side off, and the trash can lid with the dent
      b.at(-51.9, F + 1.005, 40.24, -0.35, () => {
        b.slab(
          [[-0.3, 0], [0.32, 0], [0.32, 0.86], [0.1, 0.94], [0.02, 0.6], [-0.3, 0.42]],
          0.03,
          0.33,
          0,
          0,
          {c: [LILAC, '#c9b4ff'], ry: PI / 2},
        )
        b.box(0.66, 0.05, 0.6, 0, 0.03, 0, {c: NAVY})
        b.box(0.66, 0.86, 0.04, 0, 0.44, 0.3, {c: [INK, NAVY]})
        b.box(0.66, 0.05, 0.24, 0, 0.92, 0.2, {c: ORANGE})
        b.box(0.6, 0.14, 0.04, 0, 0.83, 0.03, {c: POP})
        b.box(0.56, 0.4, 0.03, 0.0, 0.58, 0.04, {c: INK, rx: -0.2})
        b.box(0.48, 0.32, 0.02, 0.0, 0.58, 0.015, {c: '#3fd8ff', rx: -0.2, glow: true})
        for (const [u, v, c] of [[-0.1, 0.52, PINK], [0.0, 0.6, POP], [0.12, 0.66, MINT], [0.14, 0.52, PINK]])
          b.box(0.07, 0.07, 0.02, u, v, -0.005, {c, rx: -0.2, glow: true})
        b.box(0.64, 0.04, 0.3, 0, 0.4, -0.15, {c: [LILAC, '#c9b4ff'], rx: -0.15})
        b.bar([[-0.16, 0.42, -0.16], [-0.16, 0.55, -0.17]], 0.014, {c: INK, n: 5})
        b.ball(0.04, -0.16, 0.57, -0.17, {c: RED})
        for (let k = 0; k < 3; k++) b.cyl(0.03, 0.03, 0.04 + k * 0.09, 0.44, -0.15, {c: [POP, TEAL, PINK][k], n: 8})
        b.box(0.2, 0.02, 0.2, -0.42, 0.02, -0.12, {c: '#2f8a5a'})
        for (let k = 0; k < 4; k++) b.box(0.04, 0.03, 0.04, -0.48 + k * 0.04, 0.04, -0.17 + 0.05 * (k % 2), {c: INK})
        for (let k = 0; k < 3; k++)
          b.bar(
            [[-0.32, 0.2 + k * 0.07, 0.1], [-0.44, 0.24, -0.02 + k * 0.04], [-0.42, 0.04, -0.1 + k * 0.03]],
            0.01,
            {c: [PINK, POP, '#5a7af0'][k], n: 4},
          )
      })
      b.at(-50.75, F + 1.005, 40.15, 0, () => {
        lid(b, 0, 0.24, 0, 0.32, {rx: 0.9})
        b.bar([[-0.02, 0.0, 0.16], [0, 0.3, 0.14]], 0.03, {c: STEEL2, n: 5})
        b.ball(0.06, 0.1, 0.36, -0.06, {c: INK, detail: 1, s: [1, 1, 0.4]})
      })
      lamp(b, -52.75, F + 1.0, 40.4, TEAL)
      // small drawers, ten wide and eleven high, a few pulled out
      b.at(-53.95, F, 40.62, 0, () => {
        b.chamfer(1.44, 2.5, 0.44, 0, 1.3, 0, {c: [INK, NAVY], r: 0.03})
        b.chamfer(1.5, 0.1, 0.5, 0, 2.58, 0, {c: ORANGE, r: 0.03})
        for (let r = 0; r < 11; r++)
          for (let k = 0; k < 8; k++) {
            const n = r * 8 + k,
              d = n % 17 === 5 ? 0.13 : 0
            b.box(0.152, 0.182, 0.03 + d, -0.595 + k * 0.17, 0.26 + r * 0.204, -0.225 - d / 2, {
              c: [SET[(k + r * 3) % 8], mix(SET[(k + r * 3) % 8], '#ffffff', 0.25)],
            })
            b.ball(0.017, -0.595 + k * 0.17, 0.25 + r * 0.204, -0.25 - d, {c: INK, gem: 1})
          }
        b.at(0, 2.63, 0, 0, () => {
          lid(b, -0.4, 0, 0, 0.22, {c: [ROSE, PINK]})
          b.lathe([[0.1, 0], [0.13, 0.2], [0.08, 0.3]], 0.1, 0, 0, {c: CREAM, n: 10})
          b.box(0.3, 0.2, 0.26, 0.48, 0.1, 0, {c: ['#a87c4e', '#e6c08a'], bevel: 0.02})
        })
      })
      // spray corner: a booth with a hood, a turntable and a star half painted, four guns, tins
      b.at(-48.85, F, 40.15, 0, () => {
        b.box(1.5, 2.5, 0.06, 0, 1.25, 0.66, {c: ['#3a3f58', '#7a86a0']})
        for (const s of [-1, 1]) b.box(0.06, 2.5, 1.0, s * 0.75, 1.25, 0.2, {c: [NAVY, BLUE]})
        b.chamfer(1.7, 0.3, 1.2, 0, 2.62, 0.14, {c: [STEEL2, STEEL], r: 0.06})
        b.box(1.3, 0.03, 0.7, 0, 2.46, 0.1, {c: WARM, glow: true})
        b.cyl(0.2, 0.7, 0, 3.1, 0.3, {c: STEEL, n: 12})
        for (let i = 0; i < 13; i++)
          b.slab(circle(0.05 + 0.13 * rnd(i), 9), 0.01, -0.55 + 1.1 * rnd(i * 3), 0.75 + 1.4 * rnd(i * 7), 0.62, {
            c: [PINK, POP, TEAL, LILAC][i % 4],
          })
        b.cyl(0.05, 0.7, 0, 0.35, 0.15, {c: STEEL2, n: 8})
        b.cyl(0.36, 0.06, 0, 0.72, 0.15, {c: INK, n: 16})
        b.slab(
          Array.from({length: 10}, (_, i) => {
            const r = i % 2 ? 0.2 : 0.46,
              a = PI / 2 + (i * PI) / 5
            return [r * cos(a), r * sin(a)]
          }),
          0.1,
          0,
          1.24,
          0.15,
          {c: [CREAM, POP], bevel: 0.03},
        )
        for (let i = 0; i < 5; i++) {
          b.lathe([[0.09, 0], [0.09, 0.16], [0.075, 0.17]], -0.55 + i * 0.17, 0, -0.35 - 0.05 * (i % 2), {c: STEEL, n: 9})
          b.cyl(0.075, 0.02, -0.55 + i * 0.17, 0.17, -0.35 - 0.05 * (i % 2), {c: SET[i], n: 9})
        }
        for (let k = 0; k < 3; k++) {
          b.box(0.05, 0.16, 0.05, -0.79, 1.5 + k * 0.28, -0.05 - 0.0, {c: INK})
          b.box(0.05, 0.06, 0.2, -0.8, 1.6 + k * 0.28, -0.1, {c: [PINK, TEAL, POP][k]})
        }
      })
    },
    'under',
    level,
    0,
    y,
    0,
    0,
    false,
  )
  // ---- west: the parts rack's frame, and the shelf of what is mended
  fit(
    'shop|west',
    b => {
      for (let s = 0; s < 4; s++) b.box(0.62, 0.05, 4.85, -59.1, F + 0.33 + s * 0.7, 38.4, {c: STEEL2})
      for (const z of [36, 37.6, 39.2, 40.77])
        for (const s of [-1, 1]) b.box(0.06, 2.75, 0.06, -59.1 + s * 0.29, F + 1.37, z, {c: [NAVY, BLUE]})
      b.chamfer(0.72, 0.12, 5.0, -59.1, F + 2.78, 38.4, {c: ORANGE, r: 0.03})
      b.at(-59.2, F, 32.95, E_, () => {
        const L = 2.7
        b.box(L, 2.3, 0.14, 0, 1.25, 0.21, {c: ['#4a2f5a', '#7a4f86']})
        for (const s of [-1, 1]) b.box(0.08, 2.4, 0.56, (s * L) / 2, 1.2, 0, {c: [WOOD2, WOOD]})
        for (const h of [0.16, 0.86, 1.56]) b.box(L, 0.06, 0.56, 0, h, 0, {c: [WOOD2, WOOD]})
        b.chamfer(L + 0.2, 0.34, 0.64, 0, 2.48, 0, {c: [TEAL2, TEAL], r: 0.05})
        for (const h of [0.79, 1.49, 2.27]) b.box(L - 0.2, 0.02, 0.05, 0, h, -0.2, {c: WARM, glow: true})
        // top: a lantern, a wind-up snail shell, a bell; middle: a lid, a wheel, a mask; bottom: big things
        b.lathe([[0.12, 0], [0.16, 0.1], [0.16, 0.3], [0.06, 0.4], [0.001, 0.42]], -0.95, 1.59, 0, {c: POP, n: 10, glow: true})
        for (let k = 0; k < 5; k++)
          b.bar(
            [[-0.95 + 0.165 * cos(k * 1.256), 1.62, 0.165 * sin(k * 1.256)], [-0.95 + 0.165 * cos(k * 1.256), 1.9, 0.165 * sin(k * 1.256)]],
            0.013,
            {c: INK, n: 4},
          )
        b.lathe([[0.2, 0], [0.19, 0.03], [0.12, 0.22], [0.03, 0.28]], -0.2, 1.59, 0, {c: BRASS, n: 14})
        b.at(0.62, 1.78, 0, 0, () => {
          b.ring(0.14, 0.05, 0, 0, 0, {c: LILAC, n: 16})
          b.ring(0.06, 0.045, 0, 0, -0.03, {c: PINK, n: 10})
          b.bar([[0.1, -0.13, 0], [0.3, -0.16, 0], [0.34, -0.02, 0]], 0.035, {c: TEAL, n: 6})
          b.ball(0.03, 0.34, 0.02, 0, {c: CREAM})
        })
        lid(b, -0.9, 1.0, -0.02, 0.24, {rx: 1.15, c: [TEAL2, TEAL]})
        b.ring(0.2, 0.05, -0.1, 1.14, 0, {c: INK, n: 18})
        b.cyl(0.08, 0.12, -0.1, 1.14, 0, {c: ORANGE, rx: PI / 2, n: 10})
        for (let k = 0; k < 5; k++)
          b.bar([[-0.1, 1.14, 0], [-0.1 + 0.18 * cos(k * 1.256), 1.14 + 0.18 * sin(k * 1.256), 0]], 0.015, {c: STEEL, n: 4})
        b.at(0.75, 1.12, -0.02, 0, () => {
          b.ball(0.2, 0, 0, 0, {c: ['#86c95d', '#c9f0a0'], detail: 1, s: [1.1, 1, 0.4]})
          for (const s of [-1, 0, 1]) b.ball(0.045, s * 0.1, 0.05, -0.09, {c: CREAM})
          b.bar([[-0.1, -0.08, -0.08], [0, -0.12, -0.09], [0.1, -0.08, -0.08]], 0.015, {c: INK, n: 4})
          for (const s of [-1, 1])
            b.bar([[s * 0.08, 0.18, 0], [s * 0.14, 0.3, 0]], 0.014, {c: '#86c95d', n: 4})
        })
        b.chamfer(0.7, 0.46, 0.42, -0.8, 0.43, 0, {c: [ROSE, PINK], r: 0.05})
        b.ring(0.11, 0.02, -0.8, 0.45, -0.23, {c: CREAM, n: 12, m: 4})
        b.chamfer(0.5, 0.32, 0.4, 0.05, 0.36, 0, {c: ['#a87c4e', '#d6a970'], r: 0.02})
        b.lathe([[0.12, 0], [0.24, 0.18], [0.2, 0.42], [0.1, 0.5]], 0.85, 0.2, 0, {c: ['#5a7af0', '#a9c4ff'], n: 12})
        // a tag on each
        for (const [u, h, k] of [
          [-0.75, 1.68, 0],
          [0.0, 1.68, 1],
          [0.85, 1.66, 2],
          [-0.62, 0.98, 3],
          [0.14, 1.0, 4],
          [1.0, 0.96, 5],
          [-0.42, 0.3, 6],
          [1.08, 0.3, 7],
        ]) {
          b.slab([[-0.05, 0], [0.05, 0], [0.05, 0.11], [0, 0.15], [-0.05, 0.11]], 0.008, u, h, -0.29, {c: CREAM, rz: 0.1 * ((k % 3) - 1)})
          b.box(0.06, 0.012, 0.01, u, h + 0.05, -0.296, {c: SET[k]})
          b.ball(0.01, u, h + 0.12, -0.296, {c: RED, gem: 1})
        }
      })
    },
    'under',
    level,
    0,
    y,
    0,
    0,
    false,
  )
  board({
    key: 'shopmended',
    level,
    x: -59.2,
    y: y + F,
    z: 32.95,
    ang: E_,
    p: {x: 0, y: 2.48, w: 2.5, h: 0.24, z: -0.32},
    bg: TEAL2,
    px: 220,
    draw: (g, W, H) => drawText(g, 'Mended this week · 8 go home', W / 2, H * 0.54, H * 0.66, CREAM, 'center'),
  })
  board({
    key: 'shoptools1',
    level,
    x: -56.55,
    y,
    z: NZ,
    ang: 0,
    p: {x: 0, y: 3.16, w: 2.6, h: 0.22, z: -0.05},
    bg: ORANGE,
    px: 220,
    draw: (g, W, H) => drawText(g, 'Take it. Bring it back.', W / 2, H * 0.54, H * 0.7, INK, 'center'),
  })
  board({
    key: 'shoptools2',
    level,
    x: -51.55,
    y,
    z: NZ,
    ang: 0,
    p: {x: 0, y: 3.16, w: 2.6, h: 0.22, z: -0.05},
    bg: ORANGE,
    px: 220,
    draw: (g, W, H) => drawText(g, 'Yellow shape? Someone has it.', W / 2, H * 0.54, H * 0.64, INK, 'center'),
  })
  // ---- east edge: safety things on one stand, back to back with the drinking water outside
  fit(
    'shop|safety',
    b =>
      b.at(-48.3, F, 37.75, W_, () => {
        b.chamfer(1.8, 2.2, 0.12, 0, 1.15, 0.08, {c: ['#1f5a48', '#3f9a78'], r: 0.04})
        b.box(1.9, 0.1, 0.4, 0, 0.05, 0, {c: INK})
        b.chamfer(1.9, 0.3, 0.2, 0, 2.32, 0.06, {c: [NAVY, BLUE], r: 0.04})
        for (let i = 0; i < 4; i++)
          b.at(-0.66 + (i % 2) * 0.42, 1.86 - (i >> 1) * 0.36, -0.05, 0, () => {
            b.ball(0.02, 0, 0.1, 0, {c: POP})
            b.bar([[-0.14, 0.02, 0.02], [0, 0.1, 0.0], [0.14, 0.02, 0.02]], 0.012, {c: INK, n: 4})
            for (let k = 0; k < (i % 3 === 1 ? 3 : 2); k++) {
              const n = i % 3 === 1 ? 3 : 2,
                u = (k - (n - 1) / 2) * (n === 3 ? 0.1 : 0.14)
              b.ring(n === 3 ? 0.045 : 0.062, 0.016, u, -0.02, -0.02, {c: SET[i], n: 12, m: 4})
              b.cyl(n === 3 ? 0.04 : 0.056, 0.01, u, -0.02, -0.02, {c: '#bff5ff', rx: PI / 2, n: 10})
            }
          })
        b.lathe([[0.05, 0], [0.24, 0.1], [0.27, 0.16], [0.24, 0.16], [0.06, 0.06]], -0.42, 0.92, -0.2, {c: [STEEL, CREAM], n: 14})
        b.bar([[-0.42, 0.92, -0.2], [-0.42, 0.5, -0.1], [-0.42, 0.3, 0.02]], 0.035, {c: STEEL2, n: 6})
        for (const s of [-1, 1]) {
          b.bar([[-0.42 + s * 0.12, 1.04, -0.12], [-0.42 + s * 0.12, 1.2, -0.14], [-0.42 + s * 0.07, 1.22, -0.2]], 0.02, {c: MINT, n: 5})
          b.ball(0.035, -0.42 + s * 0.06, 1.22, -0.21, {c: MINT})
        }
        b.chamfer(0.3, 0.05, 0.12, -0.42, 0.86, -0.42, {c: MINT, r: 0.01})
        b.lathe([[0.1, 0], [0.11, 0.03], [0.11, 0.5], [0.05, 0.6], [0.04, 0.66]], 0.5, 0.62, -0.1, {c: ['#a82f3a', RED], n: 12})
        b.box(0.12, 0.05, 0.06, 0.5, 1.3, -0.1, {c: INK})
        b.bar([[0.52, 1.27, -0.1], [0.68, 1.2, -0.12], [0.68, 0.8, -0.12]], 0.022, {c: INK, n: 5})
        b.cyl(0.112, 0.12, 0.5, 0.92, -0.1, {c: CREAM, n: 12})
        b.box(0.4, 0.05, 0.24, 0.5, 0.58, -0.08, {c: INK})
        for (const u of [0.28, 0.72])
          b.slab([[-0.07, 0], [0.07, 0], [0.1, 0.2], [0.05, 0.32], [-0.05, 0.32], [-0.1, 0.2]], 0.05, u, 1.55, -0.03, {c: [ORANGE, POP]})
      }),
    'under',
    level,
    0,
    y,
    0,
    0,
    false,
  )
  board({
    key: 'shopsafe',
    level,
    x: -48.3,
    y: y + F,
    z: 37.75,
    ang: W_,
    p: {x: 0, y: 2.32, w: 1.75, h: 0.2, z: -0.06},
    bg: NAVY,
    px: 240,
    draw: (g, W, H) => drawText(g, 'All your eyes. Then start.', W / 2, H * 0.54, H * 0.68, POP, 'center'),
  })
  for (const [a, x, z] of [[0, -56.9, 31.05], [PI, -56.9, 31.05]])
    board({
      key: 'shopsign' + (a ? 1 : 0),
      level,
      x,
      y,
      z,
      ang: a,
      p: {x: 0, y: 3.05, w: 2.6, h: 0.42, z: -0.04},
      bg: '#a8502a',
      px: 200,
      draw: (g, W, H) => drawText(g, a ? 'Test it twice' : 'Workshop', W / 2, H * 0.54, H * 0.64, CREAM, 'center'),
    })
  fit(
    'shop|sign',
    b => {
      for (const x of [-58.1, -55.7])
        b.bar([[x, 3.25, 31.05], [x, 3.85, 31.05]], 0.015, {c: INK, n: 4})
      for (const h of [2.81, 3.29]) b.box(2.7, 0.06, 0.08, -56.9, h, 31.05, {c: POP})
      for (const x of [-56.55, -51.55]) {
        for (const s of [-1, 1]) {
          b.bar([[x + s * 0.9, 3.85, 39.4], [x + s * 0.9, 2.75, 39.4]], 0.012, {c: INK, n: 4})
          b.lathe([[0.26, 0], [0.22, 0.1], [0.08, 0.2], [0.04, 0.26]], x + s * 0.9, 2.52, 39.4, {c: ['#a8502a', ORANGE], n: 12})
          b.lathe([[0.001, -0.05], [0.15, -0.02], [0.21, 0.03]], x + s * 0.9, 2.54, 39.4, {c: WARM, n: 10, glow: true})
        }
      }
    },
    'under',
    level,
    0,
    y,
    0,
    0,
    false,
  )
  // ---- sparks from the loose wire, now and then
  const o = new T.Object3D(),
    sp = new T.InstancedMesh(new T.OctahedronGeometry(1, 0), new T.MeshBasicMaterial({color: '#ffe27a'}), 12)
  sp.name = 'loose wire'
  sp.userData.moving = sp.userData.plan = true
  sp.frustumCulled = false
  ctx.group('movesB').add(sp)
  every((t, dt, view) => {
    const c = view?.cam?.position
    if (c && dt && (c.y > 1 || Math.hypot(c.x + 53.7, -c.z - 36) > 34)) return
    const u = t % 7
    for (let i = 0; i < 12; i++) {
      const s = u - 0.12 * (i % 3),
        a = i * 2.4,
        k = s > 0 && s < 0.7 && t > 1 ? 1 - s / 0.7 : 0
      o.position.copy(V(CX + 0.34 + 0.5 * cos(a) * s * 0.8, y + F + 1.6 + 0.5 * s - 2.6 * s * s, CZ - 0.86 + 0.4 * sin(a) * s))
      o.scale.setScalar(Math.max(0.0001, 0.03 * k))
      o.updateMatrix()
      sp.setMatrixAt(i, o.matrix)
    }
    sp.instanceMatrix.needsUpdate = true
  })(0)
}
