// The Post Office and Collect: the self-pay ring, the helper's post, the send-home desk, the guest care hatch, wall bodies.
import {starPlate} from '../../core/star-plate.mjs'
import * as T from 'three'
import {builder, solid, lit, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {every} from '../../core/clock.mjs'
import {ctx} from '../../core/scene-context.mjs'
import {INK, TEAL, DEEP, CREAM, WARM, GOLD, DIM} from './palette.mjs'
import {addStillModel} from '../../core/place-model.mjs'
const Y = 0.08,
  MINT = '#5cf0e4',
  ROSE = '#ff5c8a'

function payPoint(b, low) {
  const h = low ? 0.78 : 0.98
  b.chamfer(0.5, 0.12, 0.44, 0, 0.06, 0, {c: INK, r: 0.03})
  b.chamfer(0.4, h - 0.12, 0.34, 0, 0.12 + (h - 0.12) / 2, 0.02, {c: [DEEP, TEAL], r: 0.05, top: [0.86, 0.9]})
  b.box(0.02, h - 0.4, 0.02, -0.14, h / 2 + 0.02, -0.17, {c: GOLD})
  b.box(0.02, h - 0.4, 0.02, 0.14, h / 2 + 0.02, -0.17, {c: GOLD})
  starPlate(b, 0.09, 0, h * 0.55, -0.175, {c: GOLD})
  b.chamfer(0.6, 0.07, 0.52, 0, h + 0.02, -0.04, {c: GOLD, r: 0.02})
  b.chamfer(0.54, 0.05, 0.46, 0, h + 0.065, -0.04, {c: INK, r: 0.015})
  b.box(0.2, 0.012, 0.24, -0.13, h + 0.096, -0.08, {c: MINT, glow: true})
  b.box(0.17, 0.02, 0.2, 0.15, h + 0.1, -0.08, {c: '#3a3358'})
  b.chamfer(0.12, 0.2, 0.1, 0.15, h + 0.19, 0.06, {c: ROSE, r: 0.02})
  b.box(0.07, 0.03, 0.01, 0.15, h + 0.22, 0.005, {c: '#fff', glow: true})
  b.at(0, h + 0.42, 0.17, 0, () => {
    b.chamfer(0.52, 0.4, 0.07, 0, 0, 0, {c: GOLD, r: 0.03, rx: 0.28})
    b.box(0.45, 0.33, 0.012, 0, 0.012, -0.042, {c: '#123a5e', glow: true, rx: 0.28})
    for (let i = 0; i < 3; i++) {
      b.box(0.2, 0.03, 0.008, -0.09, 0.1 - 0.07 * i, -0.058 + 0.02 * i - 0.015, {c: [WARM, CREAM, MINT][i], glow: true, rx: 0.28})
      b.box(0.07, 0.03, 0.008, 0.15, 0.1 - 0.07 * i, -0.073 + 0.02 * i, {c: CREAM, glow: true, rx: 0.28})
    }
    b.box(0.36, 0.06, 0.01, 0, -0.115, -0.015, {c: '#3fd07a', glow: true, rx: 0.28})
  })
  b.box(0.05, 0.3, 0.05, 0, h + 0.2, 0.2, {c: DIM})
  b.cyl(0.015, 0.5, 0.24, h + 0.32, 0.2, {c: DIM, n: 5})
  b.ball(0.045, 0.24, h + 0.6, 0.2, {c: '#7bff9a', glow: true})
  b.box(0.1, 0.05, 0.03, -0.2, h * 0.82, -0.18, {c: CREAM})
  b.box(0.08, 0.11, 0.004, -0.2, h * 0.82 - 0.07, -0.2, {c: '#fffaf0'})
}

function ring(b) {
  b.at(-17.3, Y, 6.2, 0, () => {
    b.lathe([[1.06, 0], [1.06, 0.05], [1.0, 0.09], [0.4, 0.09]], 0, 0, 0, {c: DIM, n: 16})
    b.ring(1.02, 0.022, 0, 0.09, 0, {c: WARM, glow: true, rx: PI / 2, n: 24, m: 4})
    b.lathe(
      [[0.36, 0.05], [0.36, 0.3], [0.26, 0.4], [0.22, 1.6], [0.3, 1.75], [0.24, 1.85], [0.2, 2.55], [0.34, 2.7]],
      0,
      0,
      0,
      {c: [DEEP, TEAL], n: 8},
    )
    for (let i = 0; i < 8; i++) {
      const a = (i * tau) / 8 + PI / 8
      b.box(0.03, 1.05, 0.03, 0.25 * cos(a), 1.0, 0.25 * sin(a), {c: GOLD})
    }
    for (const y of [0.42, 1.68, 1.86, 2.6]) b.ring(y === 1.68 ? 0.3 : 0.25, 0.03, 0, y, 0, {c: GOLD, rx: PI / 2, n: 12, m: 4})
    b.around(4, i => b.at(0, 0, -0.62, 0, () => payPoint(b, i === 1)))
    // canopy: a lit eight-point star under a brass disc
    b.lathe([[0.3, 2.68], [1.12, 2.78], [1.16, 2.86], [1.1, 2.94], [0.2, 3.06]], 0, 0, 0, {c: TEAL, n: 16})
    b.ring(1.14, 0.035, 0, 2.86, 0, {c: GOLD, rx: PI / 2, n: 24, m: 5})
    for (let i = 0; i < 8; i++) {
      const a = (i * tau) / 8
      b.ball(0.06, 0.78 * cos(a), 2.71, 0.78 * sin(a), {c: WARM, glow: true})
      b.box(0.5, 0.02, 0.05, 0.55 * cos(a + PI / 8), 2.735, 0.55 * sin(a + PI / 8), {c: GOLD, ry: -(a + PI / 8) * -1})
    }
    b.ball(0.17, 0, 3.17, 0, {c: WARM, glow: true})
    b.ring(0.3, 0.018, 0, 3.17, 0, {c: GOLD, rx: 1.2, n: 18, m: 4})
  })
  // Helper's post.
  b.at(-20.15, Y, 5.6, 0, () => {
    b.chamfer(0.5, 0.08, 0.5, 0, 0.04, 0, {c: DIM, r: 0.02})
    b.chamfer(0.4, 0.9, 0.36, 0, 0.5, 0, {c: [DEEP, TEAL], r: 0.05})
    b.chamfer(0.54, 0.06, 0.48, 0, 1, 0, {c: GOLD, r: 0.02, rx: 0.12})
    starPlate(b, 0.12, 0, 0.6, -0.19, {c: GOLD})
    b.box(0.24, 0.02, 0.17, 0.04, 1.05, 0, {c: '#123a5e', glow: true, rx: 0.12})
    b.cyl(0.02, 0.75, -0.2, 1.4, 0.15, {c: DIM, n: 6})
    b.ball(0.1, -0.2, 1.84, 0.15, {c: '#7bff9a', glow: true})
  })
}

function sendHome(b) {
  // Counter to the south, pigeonholes behind it, a glass tube that takes the parcel up and away.
  b.at(-15.5, Y, 14.65, 0, () => {
    b.box(5, 3.25, 0.34, 0, 1.63, 0.45, {c: [DEEP, '#0f5a64'], bevel: 0.04})
    b.box(5.1, 0.12, 0.44, 0, 3.28, 0.44, {c: GOLD, bevel: 0.03})
    b.box(5.1, 0.1, 0.44, 0, 0.05, 0.44, {c: INK})
    b.chamfer(4.9, 0.85, 0.55, 0, 0.5, -0.33, {c: [DEEP, TEAL], r: 0.05})
    b.box(4.9, 0.08, 0.5, 0, 0.05, -0.3, {c: INK})
    b.chamfer(5, 0.07, 0.68, 0, 0.96, -0.32, {c: GOLD, r: 0.02})
    b.chamfer(4.9, 0.04, 0.6, 0, 1.01, -0.32, {c: '#3b2554', r: 0.015})
    for (let i = 0; i < 9; i++) {
      b.box(0.02, 0.62, 0.02, -2.2 + i * 0.55, 0.5, -0.615, {c: GOLD})
      if (i < 8) starPlate(b, 0.12, -1.925 + i * 0.55, 0.52, -0.615, {c: i % 2 ? ROSE : GOLD})
    }
    b.box(4.8, 0.025, 0.02, 0, 0.88, -0.62, {c: WARM, glow: true})
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 3; j++) {
        const x = -2.05 + i * 0.5,
          y = 1.42 + j * 0.42
        if (i > 5) continue
        b.box(0.45, 0.37, 0.02, x, y, 0.265, {c: INK})
        b.box(0.47, 0.03, 0.06, x, y - 0.2, 0.25, {c: GOLD})
        b.box(0.025, 0.42, 0.06, x - 0.25, y, 0.25, {c: DIM})
        const k = (i * 7 + j * 5) % 6,
          c = [ROSE, '#2fd6c4', '#ffcf3a', '#7a5cff', '#ff8a3a', '#4aa8ff'][k]
        if ((i + j * 3) % 5) {
          b.chamfer(0.3, 0.18 + 0.03 * (k % 3), 0.1, x, y - 0.08, 0.23, {c, r: 0.015})
          b.box(0.035, 0.2 + 0.03 * (k % 3), 0.11, x, y - 0.075, 0.225, {c: CREAM})
        }
      }
    b.box(3.1, 0.34, 0.06, -0.8, 2.8, 0.24, {c: INK})
    for (let i = 0; i < 5; i++)
      b.cyl(0.06, 0.6, 1.1, 1.42 + i * 0.16, 0.18, {c: [ROSE, '#2fd6c4', '#ffcf3a', '#7a5cff', '#ff8a3a'][i], n: 8, rz: PI / 2})
    b.at(1.95, 0, 0.02, 0, () => {
      b.cyl(0.3, 0.2, 0, 1.12, -0.2, {c: GOLD, n: 14})
      b.cyl(0.25, 3.4, 0, 2.9, -0.2, {c: '#a8f4ff', glass: true, n: 14, open: true})
      for (const y of [1.25, 2.2, 3.2]) b.ring(0.27, 0.035, 0, y, -0.2, {c: GOLD, rx: PI / 2, n: 16, m: 5})
      b.chamfer(0.26, 0.2, 0.26, 0, 1.9, -0.2, {c: ROSE, r: 0.02})
      b.box(0.27, 0.03, 0.27, 0, 1.9, -0.2, {c: CREAM})
      b.ball(0.05, 0, 1.18, -0.2, {c: MINT, glow: true})
    })
    b.chamfer(0.4, 0.1, 0.32, -1.7, 1.08, -0.35, {c: DIM, r: 0.02})
    b.box(0.34, 0.02, 0.28, -1.7, 1.14, -0.35, {c: CREAM})
    b.chamfer(0.3, 0.22, 0.24, -1.7, 1.27, -0.35, {c: '#c98b56', r: 0.01})
    b.box(0.05, 0.225, 0.245, -1.7, 1.27, -0.35, {c: MINT})
    b.chamfer(0.5, 0.12, 0.3, -0.4, 1.09, -0.35, {c: '#7a5cff', r: 0.02})
    for (let i = 0; i < 3; i++) b.ring(0.05, 0.022, 0.35 + i * 0.14, 1.055, -0.4, {c: [ROSE, GOLD, MINT][i], rx: PI / 2, n: 10, m: 4})
    for (const s of [-1, 1]) {
      b.cyl(0.03, 0.3, s * 2.3, 3.45, 0.3, {c: GOLD, n: 6})
      starPlate(b, 0.22, s * 2.3, 3.6, 0.3, {c: WARM, glow: true})
    }
  })
}

function collect(b) {
  // Wall bodies behind the shop windows of the Keel and round Collect.
  b.box(3.2, 5, 4.9, -5.33, 2.55, 8.9, {c: ['#2f2350', '#3d2e66']})
  b.box(3, 1.4, 4.7, -5.33, 0.75, 8.9, {c: '#1a1430'}) // solid all through: the works of the parcel lift, nobody walks in there
  b.box(0.5, 5, 5.2, 3.95, 2.55, 8.75, {c: ['#0d4a54', '#157a80']})
  b.box(4.1, 5, 0.14, 6.3, 2.55, 7.8, {c: DEEP})
  b.box(0.1, 5, 1.4, 12.06, 2.55, 7.2, {c: [DEEP, TEAL]})
  for (const z of [6.5, 7.85]) b.box(0.2, 5, 0.12, 12.06, 2.55, z, {c: GOLD})
  // Behind Comet Capsules: the comet itself flies over the shelf and points the way in. The shelf gets a finished end.
  b.at(-6.93, Y, 8.9, -PI / 2, () => {
    const W = 4.84,
      NIGHT = ['#1c1d50', '#43338f']
    b.box(W, 0.32, 0.07, 0, 0.16, -0.02, {c: INK})
    b.box(W, 0.05, 0.1, 0, 0.345, -0.03, {c: GOLD, bevel: 0.012})
    b.box(W, 2.3, 0.03, 0, 3.54, -0.01, {c: NIGHT})
    for (const y of [2.4, 4.68]) b.box(W, 0.07, 0.1, 0, y, -0.03, {c: GOLD, bevel: 0.016})
    for (const s of [-1, 1]) b.box(0.07, 2.3, 0.1, s * (W / 2 - 0.035), 3.54, -0.03, {c: GOLD, bevel: 0.016})
    const tail = (len, amp, turn, w, dy, c, z, glow) => {
      const top = [],
        low = []
      for (let i = 0; i <= 14; i++) {
        const t = i / 14,
          x = -1.4 + len * t,
          y = 3.72 + dy * t + amp * sin(turn + t * 4.2) * t,
          h = w * (1 - t) * (0.55 + 0.45 * sin(PI * Math.min(1, 0.35 + t)))
        top.push([x, y + h])
        low.unshift([x, y - h])
      }
      b.slab(top.concat(low), 0.03, 0, 0, z, {c, glow})
    }
    tail(3.55, 0.3, 0.4, 0.36, 0.42, ROSE, -0.03)
    tail(3.62, 0.26, 2.2, 0.3, -0.5, '#1fb3ad', -0.045)
    tail(3.3, 0.2, 1.2, 0.25, 0.05, GOLD, -0.06)
    tail(2.7, 0.16, 1.2, 0.1, 0.05, CREAM, -0.078, true)
    starPlate(b, 0.66, -1.42, 3.72, -0.09, {c: GOLD, d: 0.05})
    b.at(-1.42, 3.72, -0.1, 0, () => starPlate(b, 0.46, 0, 0, 0, {c: MINT, d: 0.05, rz: PI / 8}))
    b.ball(0.25, -1.42, 3.72, -0.13, {c: CREAM, glow: true, detail: 1, s: [1, 1, 0.5]})
    for (const [x, y, r] of [
      [-2.1, 4.38, 0.09],
      [-0.75, 4.42, 0.13],
      [0.1, 4.3, 0.06],
      [0.75, 4.44, 0.09],
      [1.95, 2.72, 0.08],
      [-2.12, 2.95, 0.12],
      [-0.55, 2.78, 0.07],
      [0.35, 2.7, 0.11],
      [-1.35, 2.66, 0.06],
      [2.18, 3.75, 0.07],
    ])
      starPlate(b, r, x, y, -0.045, {c: r > 0.1 ? GOLD : CREAM, glow: r < 0.08})
    b.ball(0.2, 1.62, 4.3, -0.05, {c: ['#7a5cff', '#ff8fb0'], detail: 1, s: [1, 1, 0.4]})
    b.ring(0.32, 0.022, 1.62, 4.3, -0.07, {c: GOLD, rx: 1.15, rz: 0.3, n: 20, m: 4})
    b.box(0.62, 1.56, 0.04, -1.99, 1.32, -0.015, {c: GOLD, bevel: 0.012})
    b.box(0.54, 1.48, 0.03, -1.99, 1.32, -0.035, {c: NIGHT})
    ;[0.12, 0.17, 0.24].forEach((r, i) => starPlate(b, r, -1.99, 0.88 + i * 0.44, -0.06, {c: [MINT, ROSE, GOLD][i]}))
  })
  b.at(-7.41, Y, 10.52, PI, () => {
    b.box(0.9, 2.14, 0.05, 0, 1.07, 0, {c: [DEEP, TEAL]})
    b.box(0.9, 0.14, 0.07, 0, 0.07, -0.005, {c: INK})
    for (const y of [0.17, 2.12]) b.box(0.92, 0.05, 0.08, 0, y, -0.01, {c: GOLD, bevel: 0.012})
    for (const s of [-1, 1]) b.box(0.05, 1.95, 0.07, s * 0.435, 1.14, -0.01, {c: GOLD, bevel: 0.012})
    b.ring(0.3, 0.02, 0, 1.35, -0.035, {c: GOLD, n: 20, m: 4})
    starPlate(b, 0.27, 0, 1.35, -0.04, {c: MINT})
    b.ball(0.075, 0, 1.35, -0.06, {c: CREAM, glow: true, s: [1, 1, 0.5]})
    for (const [x, y] of [[-0.24, 1.86], [0.24, 1.86], [-0.24, 0.7], [0.24, 0.7]])
      starPlate(b, 0.06, x, y, -0.03, {c: GOLD})
  })
  // Over that door, two of the Keel's portholes look out to the front hall.
  b.at(-5.33, Y, 6.45, 0, () => {
    b.box(3.2, 0.1, 0.14, 0, 2.98, -0.04, {c: GOLD, bevel: 0.02})
    b.box(3.2, 0.1, 0.14, 0, 4.82, -0.04, {c: GOLD, bevel: 0.02})
    b.box(3.1, 0.02, 0.03, 0, 4.74, -0.09, {c: WARM, glow: true})
    for (const [x, c] of [[-0.85, MINT], [0.85, WARM]]) {
      b.cyl(0.52, 0.05, x, 3.9, -0.02, {c: GOLD, n: 18, rx: PI / 2})
      b.cyl(0.43, 0.06, x, 3.9, -0.03, {c, n: 18, rx: PI / 2, glow: true})
      b.ring(0.47, 0.05, x, 3.9, -0.05, {c: GOLD, n: 20, m: 5})
      for (const r of [0, PI / 2]) b.box(0.86, 0.045, 0.04, x, 3.9, -0.07, {c: GOLD, rz: r})
      for (let i = 0; i < 6; i++)
        b.ball(0.035, x + 0.47 * cos((i * PI) / 3 + 0.5), 3.9 + 0.47 * sin((i * PI) / 3 + 0.5), -0.1, {c: CREAM, detail: 0})
    }
    b.slab(
      [[0, 0.42], [0.17, 0.05], [0.14, -0.16], [0, -0.26], [-0.14, -0.16], [-0.17, 0.05]],
      0.05,
      0,
      3.88,
      -0.04,
      {c: ['#1fb3ad', '#8ff5ea']},
    )
    for (const s of [-1, 1])
      b.slab([[0, -0.12], [s * 0.34, 0.2], [s * 0.2, -0.16], [0, -0.3]], 0.04, 0, 3.72, -0.03, {c: ROSE})
  })
  // The pier beside the Keel holds the parcel lift's works. A closed crew door in its south face says so.
  b.at(-4.42, Y, 6.03, 0, () => {
    for (const s of [-1, 1]) b.box(0.1, 2.3, 0.1, s * 0.56, 1.15, -0.04, {c: GOLD, bevel: 0.02})
    b.box(1.22, 0.1, 0.12, 0, 2.33, -0.04, {c: GOLD, bevel: 0.02})
    b.box(1.02, 2.24, 0.04, 0, 1.14, -0.02, {c: [DEEP, TEAL]})
    b.box(0.8, 0.5, 0.02, 0, 0.42, -0.045, {c: GOLD})
    b.box(0.74, 0.44, 0.02, 0, 0.42, -0.055, {c: DEEP})
    for (let i = 0; i < 4; i++) b.box(0.62, 0.025, 0.03, 0, 0.29 + i * 0.09, -0.065, {c: DIM, rx: 0.4})
    b.cyl(0.19, 0.05, 0, 1.62, -0.045, {c: GOLD, n: 14, rx: PI / 2})
    b.cyl(0.15, 0.055, 0, 1.62, -0.05, {c: '#ffd98f', n: 14, rx: PI / 2, glow: true})
    starPlate(b, 0.12, 0, 1.62, -0.085, {c: DEEP})
    b.bar([[0.38, 0.92, -0.05], [0.38, 0.92, -0.12], [0.38, 1.22, -0.12], [0.38, 1.22, -0.05]], 0.018, {c: GOLD, n: 7})
    b.box(0.1, 0.15, 0.03, -0.4, 1.12, -0.05, {c: INK})
    b.box(0.05, 0.05, 0.012, -0.4, 1.14, -0.07, {c: MINT, glow: true})
    b.box(1.1, 0.02, 0.3, 0, 0.012, -0.2, {c: INK})
  })
  // Front of the Collect counter and the lit header over it, both facing the door.
  b.at(8.4, Y, 3.7, -PI / 2, () => {
    b.box(5, 0.1, 0.06, 0, 0.06, -0.04, {c: INK})
    b.box(5.06, 0.06, 0.12, 0, 1.0, -0.04, {c: GOLD, bevel: 0.02})
    b.box(4.9, 0.025, 0.02, 0, 0.93, -0.05, {c: WARM, glow: true})
    b.box(4.9, 0.03, 0.03, 0, 0.17, -0.03, {c: GOLD})
    for (const x of [-2.4, -0.62, 0.62, 2.4]) {
      b.box(0.07, 0.86, 0.05, x, 0.52, -0.03, {c: GOLD})
      b.ball(0.05, x, 0.98, -0.09, {c: CREAM, detail: 0})
    }
    for (const x of [-2.1, 0, 2.1]) starPlate(b, 0.2, x, 0.32, -0.03, {c: x ? MINT : GOLD})
    b.box(5, 0.95, 0.24, 0, 3.72, 0.3, {c: [DEEP, TEAL], bevel: 0.05})
    b.box(5.1, 0.08, 0.36, 0, 3.22, 0.28, {c: GOLD, bevel: 0.02})
    b.box(5.1, 0.08, 0.36, 0, 4.2, 0.28, {c: GOLD, bevel: 0.02})
    b.box(4.8, 0.03, 0.04, 0, 3.16, 0.14, {c: WARM, glow: true})
    for (const s of [-1, 1]) {
      b.bar([[s * 2.3, 4.24, 0.3], [s * 2.3, 5.1, 0.3]], 0.03, {c: DIM, n: 6})
      starPlate(b, 0.3, s * 2.05, 3.72, 0.15, {c: GOLD})
      starPlate(b, 0.3, s * 1.55, 3.72, 0.15, {c: MINT})
    }
  })
  // Late post on the first aid side wall: pigeonholes for late, wrong and cancelled orders, with a label rail and a lamp bar.
  b.at(13.96, Y, 3.52, -PI / 2, () => {
    b.box(2, 2.5, 0.05, 0, 1.5, -0.03, {c: INK})
    for (let i = 0; i <= 4; i++) b.box(0.05, 2.5, 0.3, -1 + i * 0.5, 1.5, -0.16, {c: GOLD, bevel: 0.015})
    for (let j = 0; j <= 5; j++) b.box(2.04, 0.045, 0.32, 0, 0.27 + j * 0.49, -0.17, {c: j % 5 ? DEEP : GOLD, bevel: 0.012})
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 5; j++) {
        const v = (i * 7 + j * 11 + i * j) % 9,
          x = -0.75 + i * 0.5,
          y = 0.3 + j * 0.49
        b.box(0.24, 0.06, 0.012, x, y + 0.4, -0.33, {c: v % 3 ? CREAM : MINT})
        if (v < 2) continue
        const w = 0.2 + 0.03 * (v % 4),
          h = 0.14 + 0.035 * (v % 5),
          c = [ROSE, '#ffcf3a', '#2fd6c4', '#7a5cff', '#ff8a3a', '#5b7cff'][v % 6]
        b.box(w, h, 0.22, x, y + h / 2, -0.17, {c, bevel: 0.015})
        b.box(0.035, h + 0.006, 0.226, x, y + h / 2, -0.17, {c: CREAM})
        b.box(w + 0.005, 0.03, 0.226, x, y + h * 0.55, -0.17, {c: CREAM})
      }
    b.box(2.1, 0.24, 0.34, 0, 2.92, -0.17, {c: TEAL, bevel: 0.04})
    starPlate(b, 0.17, 0, 2.92, -0.35, {c: GOLD})
    b.box(1.85, 0.025, 0.05, 0, 2.78, -0.3, {c: WARM, glow: true})
  })
  b.at(13.96, Y, 5.75, -PI / 2, () => {
    // coats and a trolley hook board by the switch
    b.box(1.3, 0.18, 0.05, 0, 1.75, -0.03, {c: GOLD, bevel: 0.02})
    for (let i = 0; i < 4; i++)
      b.bar([[-0.45 + i * 0.3, 1.75, -0.05], [-0.45 + i * 0.3, 1.7, -0.14], [-0.45 + i * 0.3, 1.77, -0.17]], 0.014, {c: INK, n: 5})
    for (const [x, c] of [[-0.45, TEAL], [0.15, ROSE]]) {
      b.lathe([[0.05, 0.62], [0.13, 0.5], [0.17, 0.05], [0.19, 0], [0.01, 0]], x, 1.08, -0.16, {c, n: 8, s: [1, 1, 0.55]})
      b.box(0.05, 0.4, 0.02, x, 1.35, -0.27, {c: GOLD})
    }
  })
  // The rest of that wall: a poster over the coats, a chart to measure children against, and the bandage shelf round the corner.
  b.at(13.985, Y, 6.13, -PI / 2, () => {
    b.box(3.16, 2.92, 0.03, 0, 1.5, 0, {c: [DEEP, TEAL]})
    b.box(3.16, 0.07, 0.05, 0, 2.96, -0.01, {c: GOLD, bevel: 0.012})
  })
  b.at(13.96, Y, 5.75, -PI / 2, () => {
    b.box(1.16, 0.82, 0.04, 0, 2.42, -0.02, {c: GOLD, bevel: 0.015})
    b.box(1.06, 0.72, 0.02, 0, 2.42, -0.05, {c: '#3a1f66'})
    for (let i = 0; i < 9; i++) {
      const a = (PI * i) / 8,
        p = [0.3 * cos(a), 2.2 + 0.3 * sin(a)]
      b.slab([[0, -0.05], [0.26, 0], [0, 0.05]], 0.012, p[0] * 0.9, p[1] - 0.0, -0.065, {c: i % 2 ? '#ffb84a' : '#ff7f8f', rz: a})
    }
    b.ball(0.2, 0, 2.2, -0.06, {c: '#ffe39a', glow: true, detail: 1, s: [1, 1, 0.25]})
    b.box(1.06, 0.14, 0.03, 0, 2.13, -0.075, {c: TEAL})
    b.ball(0.15, 0.0, 2.28, -0.1, {c: '#7a4fd0', detail: 1, s: [1, 1.05, 0.4]})
    for (const s of [-1, 1]) {
      b.cyl(0.052, 0.02, s * 0.065, 2.32, -0.165, {c: CREAM, n: 10, rx: PI / 2})
      b.cyl(0.024, 0.02, s * 0.06, 2.315, -0.175, {c: INK, n: 8, rx: PI / 2})
      b.slab([[0, 0], [0.12, 0.13], [0.14, -0.02]], 0.02, s > 0 ? 0.1 : -0.24, 2.36, -0.09, {c: '#ff8fb0'})
    }
    b.box(0.13, 0.045, 0.02, 0.08, 2.42, -0.16, {c: CREAM, rz: 0.5})
    for (const s of [-1, 1]) b.box(0.022, 0.05, 0.012, 0.08 + s * 0.02, 2.42, -0.172, {c: ROSE, rz: 0.5})
  })
  b.at(13.96, Y, 6.78, -PI / 2, () => {
    b.box(0.44, 1.9, 0.03, 0, 1.0, -0.015, {c: CREAM, bevel: 0.012})
    b.box(0.5, 0.05, 0.05, 0, 1.97, -0.025, {c: GOLD})
    b.box(0.5, 0.05, 0.05, 0, 0.05, -0.025, {c: GOLD})
    for (let i = 0; i <= 17; i++) {
      const y = 0.1 + i * 0.1
      b.box(i % 5 ? 0.09 : 0.2, 0.014, 0.01, -0.2 + (i % 5 ? 0.045 : 0.1), y, -0.035, {c: i % 5 ? TEAL : ROSE})
    }
    // A reed that grows up the chart, with a face for every half metre.
    b.bar(
      [[0.1, 0.06, -0.04], [0.14, 0.5, -0.045], [0.06, 1, -0.045], [0.13, 1.5, -0.045], [0.1, 1.8, -0.045]],
      0.014,
      {c: '#3fa86a', n: 5, seg: 14},
    )
    for (let i = 0; i < 4; i++) {
      const y = 0.5 + i * 0.42,
        x = [0.13, 0.06, 0.12, 0.1][i]
      b.ball(0.075, x, y, -0.06, {c: ['#7ff0e4', '#ffcf3a', '#ff8fb0', '#b88aff'][i], detail: 1, s: [1, 0.95, 0.45]})
      for (const s of [-1, 1]) b.cyl(0.014, 0.012, x + s * 0.028, y + 0.015, -0.098, {c: INK, n: 7, rx: PI / 2})
      b.slab([[0, 0], [0.1, 0.05], [0.03, -0.03]], 0.012, x, y - 0.17, -0.045, {c: '#5cc07a', rz: i % 2 ? PI - 0.5 : 0})
    }
  })
  b.at(15.5, Y, 2.5, 0, () => {
    b.box(2.3, 1.5, 0.04, 0, 1.65, -0.02, {c: DEEP, bevel: 0.02})
    for (const y of [1.15, 1.6, 2.05]) {
      b.box(2.2, 0.04, 0.24, 0, y, -0.13, {c: GOLD, bevel: 0.012})
      b.box(2.2, 0.05, 0.012, 0, y + 0.04, -0.25, {c: DIM})
    }
    b.box(2.3, 0.14, 0.28, 0, 2.46, -0.13, {c: TEAL, bevel: 0.03})
    b.box(2.1, 0.022, 0.04, 0, 2.37, -0.2, {c: MINT, glow: true})
    for (let i = 0; i < 8; i++)
      b.cyl(0.075 + 0.012 * (i % 3), 0.11, -0.98 + i * 0.2, 1.225, -0.13, {
        c: i % 3 ? CREAM : '#ffd3dc',
        n: 10,
        ...(i % 2 ? {} : {rx: PI / 2}),
      })
    for (let i = 0; i < 5; i++)
      b.box(0.24, 0.16 + 0.03 * (i % 2), 0.18, -0.92 + i * 0.31, 1.71, -0.13, {c: [CREAM, MINT, ROSE][i % 3], bevel: 0.012})
    for (let i = 0; i < 5; i++) b.box(0.12, 0.035, 0.01, -0.92 + i * 0.31, 1.71, -0.226, {c: i % 3 === 2 ? CREAM : TEAL})
    for (let i = 0; i < 6; i++) {
      b.cyl(0.05, 0.18, -0.95 + i * 0.2, 2.16, -0.13, {c: ['#7ff0e4', '#ffb45a', '#b88aff'][i % 3], n: 8, glass: false})
      b.cyl(0.035, 0.05, -0.95 + i * 0.2, 2.27, -0.13, {c: CREAM, n: 8})
    }
    b.box(0.42, 0.3, 0.2, 0.82, 1.77, -0.13, {c: '#e8482f', bevel: 0.03})
    b.box(0.2, 0.05, 0.012, 0.82, 1.78, -0.236, {c: CREAM})
    b.box(0.05, 0.2, 0.012, 0.82, 1.78, -0.237, {c: CREAM})
    b.bar([[0.7, 1.93, -0.13], [0.82, 2.0, -0.13], [0.94, 1.93, -0.13]], 0.012, {c: INK, n: 5})
  })
  // Guest care hatch: counter, folded shutter, awning light.
  b.at(
    10.2,
    Y,
    7.66,
    PI,
    () => {
      b.chamfer(4.2, 0.9, 0.55, 0, 0.47, 0.02, {c: [DEEP, TEAL], r: 0.05})
      b.box(4.2, 0.09, 0.6, 0, 0.05, 0, {c: INK})
      b.chamfer(4.3, 0.07, 0.76, 0, 0.98, -0.02, {c: GOLD, r: 0.02})
      b.chamfer(4.2, 0.04, 0.68, 0, 1.03, -0.02, {c: '#3b2554', r: 0.015})
      for (let i = 0; i < 7; i++) starPlate(b, 0.13, -1.8 + i * 0.6, 0.52, -0.27, {c: i % 2 ? MINT : GOLD})
      b.box(4.1, 0.025, 0.02, 0, 0.89, -0.28, {c: WARM, glow: true})
      b.box(4.3, 2.75, 0.34, 0, 3.65, 0.1, {c: [TEAL, DEEP], bevel: 0.05})
      b.box(4.4, 0.09, 0.44, 0, 3.62, 0.06, {c: GOLD, bevel: 0.02})
      for (let i = 0; i < 5; i++) starPlate(b, 0.32, -1.64 + i * 0.82, 4.3, -0.09, {c: i % 2 ? MINT : GOLD})
      b.box(4.4, 0.07, 0.5, 0, 2.28, 0.02, {c: GOLD, bevel: 0.02})
      b.box(4.1, 0.03, 0.05, 0, 2.23, -0.12, {c: WARM, glow: true})
      for (let i = 0; i < 9; i++)
        b.slab(
          [[-0.24, 0], [0.24, 0], [0.24, -0.18], [0.12, -0.28], [-0.12, -0.28], [-0.24, -0.18]],
          0.04,
          -1.96 + i * 0.49,
          2.28,
          -0.3,
          {c: i % 2 ? CREAM : ROSE, rx: -0.25},
        )
      for (const s of [-1, 1]) b.chamfer(0.16, 4.9, 0.4, s * 2.1, 2.45, 0.05, {c: [DIM, GOLD], r: 0.03})
      b.chamfer(0.4, 0.28, 0.2, -1.3, 1.19, 0, {c: INK, r: 0.03})
      b.box(0.33, 0.2, 0.01, -1.3, 1.2, -0.105, {c: '#123a5e', glow: true})
      b.lathe([[0.1, 0], [0.1, 0.03], [0.07, 0.08], [0.02, 0.1]], 0.4, 1.05, -0.15, {c: GOLD, n: 10})
      b.chamfer(0.5, 0.2, 0.35, 1.35, 1.15, 0, {c: '#ff8a3a', r: 0.03})
    },
    [0.857, 1, 1],
  )
  // Half door between the two counters: the crew step through here to serve. It stands folded back along the hatch.
  b.at(8.8, Y, 6.72, -PI / 2, () => {
    for (const s of [-1, 1]) {
      b.box(0.1, 1.08, 0.16, s * 0.58, 0.54, -0.3, {c: GOLD, bevel: 0.02})
      b.ball(0.08, s * 0.58, 1.15, -0.3, {c: CREAM, detail: 1})
    }
    b.box(1.05, 0.012, 0.5, 0, 0.012, -0.1, {c: '#ff9a3a'})
    for (let i = 0; i < 3; i++)
      b.slab([[-0.12, 0], [0, -0.1], [0.12, 0], [0, -0.05]], 0.01, 0, 0.026, 0.02 - 0.14 * i, {c: CREAM, rx: PI / 2})
  })
  b.at(9.75, Y, 7.18, 0, () => {
    b.box(0.96, 0.82, 0.05, 0, 0.56, 0, {c: [DEEP, TEAL], bevel: 0.02})
    b.box(0.98, 0.06, 0.09, 0, 0.99, 0, {c: GOLD, bevel: 0.015})
    starPlate(b, 0.16, 0, 0.6, -0.03, {c: GOLD})
    for (const y of [0.3, 0.85]) b.cyl(0.03, 0.09, -0.49, y, 0, {c: DIM, n: 7})
  })
}
// Parcels really travel in two of the glass tubes; the curves are the ones art-starpost.mjs draws the glass along.
const TUBES = [
  [
    [
      [-19.72, 4.12, 7.62],
      [-18.4, 4.08, 7.75],
      [-16.6, 4, 8.5],
      [-14.6, 4.02, 8.15],
      [-12.6, 4.08, 7.1],
      [-11.2, 4.2, 7],
      [-10.2, 4.4, 7.3],
      [-10.1, 4.6, 7.4],
    ],
    0.13,
    3,
    0.055,
  ],
  [[[-20.84, 4.1, 6.78], [-21.55, 3.914, 6.63], [-22.16, 3.81, 6.98], [-22.76, 4.077, 7.19], [-23.38, 4.16, 7.21]], 0.1, 2, 0.11],
]

function parcels() {
  const g = ctx.group('props0')
  TUBES.forEach(([pts, r, n, speed], k) => {
    const curve = new T.CatmullRomCurve3(pts.map(([x, y, z]) => new T.Vector3(x, y, -z))),
      at = new T.Vector3(),
      to = new T.Vector3()
    for (let i = 0; i < n; i++) {
      const b = builder(),
        c = [ROSE, '#ffcf3a', '#2fd6c4', '#7a5cff', '#ff8a3a'][k * 3 + i]
      b.lathe([[0.01, -r * 1.7], [r, -r * 1.3], [r, r * 1.3], [0.01, r * 1.7]], 0, 0, 0, {c, n: 8, rx: PI / 2})
      for (const s of [-1, 1]) b.cyl(r * 1.05, r * 0.3, 0, 0, s * r * 0.9, {c: GOLD, n: 8, rx: PI / 2})
      b.box(r * 0.9, r * 0.1, r * 0.8, 0, r * 0.98, 0, {c: CREAM, glow: true})
      const out = b.done(false),
        o = new T.Group()
      for (const [q, m] of [['solid', solid], ['glow', lit]])
        o.add(new T.Mesh(out[q], m))
      o.name = 'Post Office · parcel in the tube'
      o.userData.plan = true
      g.add(o)
      const pose = t => {
        const u = (t * speed + i / n) % 1
        curve.getPointAt(u, at)
        curve.getPointAt(Math.min(1, u + 0.01), to)
        o.position.copy(at)
        if (u < 0.985) o.lookAt(to)
      }
      pose(0)
      every(pose)
    }
  })
}

export function buildPostOffice() {
  addStillModel('Post Office · self pay', 'props0', ring)
  addStillModel('Post Office · send home', 'props0', sendHome)
  addStillModel('Collect · walls and hatch', 'props0', collect)
  parcels()
  ctx.group('props0')
  const {sign} = ctx
  sign('SEND IT HOME', -16.3, Y + 2.8, 14.85, 2.9, 0.28, '#1b1633', 0, '#ffe39a')
  sign('YOUR ORDERS', 8.53, Y + 3.72, 3.7, 2.5, 0.5, '#0a3138', -PI / 2, '#ffe39a')
  sign('GUEST CARE', 10.2, Y + 3.0, 7.84, 2.9, 0.5, '#0d4a54', PI, '#ffe39a')
  for (const [x, z, a] of [[-17.3, 5.02, 0], [-17.3, 7.38, PI], [-18.48, 6.2, -PI / 2], [-16.12, 6.2, PI / 2]])
    sign('PAY HERE', x, Y + 2.86, z, 1.05, 0.2, '#1b1633', a, '#7bffb0')
  sign('CREW', 9.75, Y + 0.33, 7.15, 0.5, 0.11, '#1b1633', 0, '#ffe39a')
  sign('LOCKERS 1 TO 30', 4.24, 2.75, 9.7, 2.6, 0.4, '#1b1633', PI / 2, '#ffe39a')
}
