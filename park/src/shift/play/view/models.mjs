// The small things a break puts out, drawn with the park's own prop kit.
import {define, defined, PI} from '../../../core/prop-kit.mjs'

const CREAM = '#fff8e8',
  INK = '#142039',
  CORAL = '#ff7a59',
  MINT = '#53e0c4',
  GOLD = '#ffd45a',
  BRASS = '#d9a94b'

function once(name, build) {
  if (!defined().includes(name)) define(name, build)
}

export function definePlayModels() {
  // A gate post: a weighted foot, a candy stem and a lamp on a collar.
  once('play_post', b => {
    b.lathe([[0.2, 0], [0.21, 0.05], [0.12, 0.11], [0.05, 0.13]], 0, 0, 0, {c: INK, n: 14})
    for (let i = 0; i < 6; i++) b.cyl(0.042, 0.19, 0, 0.21 + i * 0.19, 0, {c: i % 2 ? CREAM : CORAL, n: 10})
    b.cyl(0.075, 0.05, 0, 1.29, 0, {c: BRASS, n: 12})
    b.ball(0.1, 0, 1.4, 0, {c: GOLD, glow: true})
    b.ring(0.135, 0.012, 0, 1.4, 0, {c: BRASS, n: 20})
  })
  // A board at rest, for when nothing else has drawn one.
  once('play_board', b => {
    b.chamfer(0.32, 0.07, 1.05, 0, 0.2, 0, {c: [INK, '#2c3d6b'], r: 0.03, top: [0.9, 0.96]})
    b.chamfer(0.27, 0.02, 0.9, 0, 0.245, 0, {c: MINT, r: 0.008})
    b.box(0.06, 0.012, 0.8, 0, 0.262, 0, {c: CREAM})
    for (const z of [-0.34, 0.34]) {
      b.cyl(0.13, 0.05, 0, 0.14, z, {c: BRASS, n: 14})
      b.cyl(0.095, 0.02, 0, 0.11, z, {c: '#8ff4ff', n: 14, glow: true})
    }
  })
  once('play_dock', b => {
    b.lathe([[0.72, 0], [0.74, 0.04], [0.66, 0.08], [0.0, 0.08]], 0, 0, 0, {c: INK, n: 28})
    b.ring(0.6, 0.025, 0, 0.082, 0, {c: MINT, glow: true, rx: PI / 2, n: 40, m: 4})
    b.ring(0.38, 0.014, 0, 0.082, 0, {c: GOLD, glow: true, rx: PI / 2, n: 32, m: 4})
  })
  // The pointer that hangs over the gate to make for.
  once('play_arrow', b => {
    b.slab([[-0.2, 0.14], [0, -0.06], [0.2, 0.14], [0.2, 0.26], [0, 0.07], [-0.2, 0.26]], 0.05, 0, 0, 0, {c: GOLD, glow: true})
  })
  once('play_token', b => {
    b.cyl(0.3, 0.07, 0, 0, 0, {c: BRASS, n: 24, rx: PI / 2})
    b.cyl(0.245, 0.085, 0, 0, 0, {c: CREAM, n: 24, rx: PI / 2, glow: true})
    const star = Array.from({length: 10}, (_, i) => {
      const a = (i * PI) / 5,
        r = i % 2 ? 0.07 : 0.17
      return [Math.sin(a) * r, Math.cos(a) * r]
    })
    b.slab(star, 0.1, 0, 0, 0, {c: CORAL, glow: true})
  })
  // A trophy too big for what was won.
  once('play_trophy', b => {
    b.box(0.34, 0.12, 0.34, 0, 0.06, 0, {c: INK, bevel: 0.02})
    b.cyl(0.05, 0.16, 0, 0.2, 0, {c: BRASS, n: 10})
    b.lathe(
      [[0.04, 0.27], [0.17, 0.34], [0.23, 0.52], [0.25, 0.62], [0.21, 0.62], [0.17, 0.46], [0.0, 0.4]],
      0,
      0,
      0,
      {c: ['#c98a1d', GOLD], n: 16},
    )
    for (const s of [-1, 1]) b.ring(0.11, 0.022, s * 0.27, 0.48, 0, {c: BRASS, n: 16})
    b.ball(0.11, 0, 0.7, 0, {c: '#ff8a3d', n: 12})
    for (const s of [-1, 1]) {
      b.ball(0.035, s * 0.045, 0.73, -0.085, {c: CREAM, glow: true})
      b.ball(0.015, s * 0.045, 0.73, -0.118, {c: INK})
      b.bar([[s * 0.04, 0.79, 0], [s * 0.1, 0.9, 0]], 0.012, {c: '#ff8a3d', n: 4})
      b.ball(0.028, s * 0.1, 0.9, 0, {c: GOLD, glow: true})
    }
  })
}
