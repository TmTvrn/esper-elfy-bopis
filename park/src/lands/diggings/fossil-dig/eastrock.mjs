// The outcrop in the east: nine thick beds that rise toward the guest, broken into big blocks, with crystals in a crack and the Giant's seal bones.
// Above it runs a blue beam with a knee block. Its south end is what everybody sees who comes out of Understone.
import {Set3, block, turned, tube, slab, PI} from '../../../style/pbr/kit.mjs'
import {SLIDE, BLUE, HAZARD, ROCK, BRASS, BONE, AMETHYST, ICE_GEM, PINK_GEM, IRON, TIMBER, ROPE, DARK_WOOD, TUSK} from './looks.mjs'
import {bed, split, boulder, seal, cluster, shard, touch, random} from './rocks.mjs'
export const ready = true
/** From the foot up: color, height of its upper border at z -6, x of its nose, bulge, length of the blocks. */
const BEDS = [
  ['red', 0.52, 4.02, 0.16, [0.6, 1.1]],
  ['plum', 0.8, 4.1, 0.1, [0.9, 1.5]],
  ['teal', 1.2, 4.0, 0.14, [0.8, 1.5]],
  ['pale', 1.36, 4.06, 0.06, [0.4, 0.95]],
  ['orange', 2.0, 3.92, 0.22, [1.0, 1.7]],
  ['plum', 2.72, 3.74, 0.3, [1.3, 2.2]],
  ['violet', 3.02, 4.08, 0.14, [1.2, 2.0]],
  ['plum', 3.42, 3.98, 0.2, [1.2, 2.2]],
  ['orange', 3.84, 4.1, 0.24, [1.1, 1.9]],
]
export function build() {
  const s = new Set3('eastrock'),
    dice = random(77),
    skins = []
  // the slant: up toward the guest, level at the floor and under the beam
  const lie = (z, y) => (0.115 * (z + 6) + 0.1 * Math.sin(z * 1.4 + y * 1.1) + 0.05 * Math.sin(z * 3.3 + y * 2.3)) * Math.min(1, y / 0.8) * (y > 3 ? 1 - 0.55 * Math.min(1, Math.max(0, (z + 6.3) / 1.5)) : 1),
    border = q => z => q + lie(z, q)
  let low = -0.02
  BEDS.forEach(([color, top, x, nose, long], j) => {
    const g = bed({z0: j === 3 ? -3.82 : -3.35 - 0.12 * ((j * 7) % 3), z1: -8.92 + 0.1 * ((j * 5) % 3), lo: border(low), hi: border(top), front: z => -x - 0.09 * Math.sin(z * 1.9 + j * 1.7), back: -5.55, side: -1, seed: 41 + j * 5, nose, rough: nose < 0.1 ? 0.035 : 0.075, jump: 0.07, long, step: 0.46})
    skins.push(g)
    s.add('stone', g, ROCK[color])
    low = top
  })
  s.add('stone', block(0.24, 3.7, 5.3, 0.02), {at: [5.42, 1.85, -6.1], ...ROCK.violet})
  // dark boards behind the beam, up to the tent, and on to the gantry over head height: the pale hall behind showed through there
  for (let i = 0; i < 12; i++) s.add('wood', block(0.05, 0.28, i < 5 ? 1.45 : 6.8, 0.008), {at: [5.42 + 0.014 * (i % 2), 2.42 + i * 0.27, i < 5 ? -9.4 : -6.72], along: 'z', ...DARK_WOOD})
  const face = touch(skins, -1),
    at = (y, z, sink = 0) => [face(y, z, 4.1) + sink, y, z]
  // what broke off: blocks at the foot, close to the wall, and a stepped south end
  for (const [x, y, z, w, h, d, k, n] of [[4.16, 0.14, -3.5, 0.5, 0.42, 0.42, 'red', 3], [4.72, 0.22, -3.45, 0.6, 0.5, 0.4, 'plum', 4], [4.22, 0.14, -4.9, 0.6, 0.42, 0.62, 'plum', 8], [4.24, 0.13, -6.35, 0.62, 0.4, 0.7, 'red', 9], [4.2, 0.1, -7.6, 0.5, 0.32, 0.5, 'plum', 10], [4.25, 0.12, -8.45, 0.6, 0.36, 0.5, 'violet', 11]])
    s.add('stone', boulder(w, h, d, n * 3, 19), {at: [x, y, z], turn: [0, n, 0], ...ROCK[k]})

  // the south end: blocks split off the beds and wedged before their ends, for whoever comes out of Understone. A large one and a small one to each bed
  for (const [x, y, z, w, h, d, k, n, turn] of [
    [4.98, 0.42, -3.7, 1.2, 0.98, 0.66, 'red', 5, 0.1], [4.24, 0.32, -3.66, 0.46, 0.66, 0.56, 'red', 15, -0.2],
    [4.7, 1.22, -3.74, 1.16, 0.8, 0.6, 'teal', 6, -0.12], [5.28, 1.12, -3.6, 0.5, 0.54, 0.6, 'plum', 16, 0.2],
    [5.08, 1.94, -3.68, 1.12, 0.82, 0.64, 'orange', 7, 0.1], [4.36, 1.88, -3.66, 0.6, 0.62, 0.6, 'orange', 17, -0.18],
    [4.44, 2.74, -3.68, 1.12, 0.92, 0.66, 'plum', 8, -0.12], [5.18, 2.6, -3.62, 0.76, 0.72, 0.68, 'violet', 18, 0.16], [4.98, 3.08, -3.56, 0.66, 0.34, 0.6, 'pale', 28, 0.1],
    [5.0, 3.5, -3.64, 1.2, 0.74, 0.66, 'violet', 9, 0.08], [4.36, 3.42, -3.7, 0.56, 0.52, 0.56, 'plum', 19, -0.2]])
    s.add('stone', split(w, h, d, n), {at: [x, y, z], turn: [0.05 * (n % 3) - 0.05, turn, 0.06 * (n % 2 ? 1 : -1)], ...ROCK[k]})

  // the way into Understone: the same beds run on over the bare side of its wall, thin as a skin, and end behind the foot of its arch
  for (const [color, lo, hi, x, nose, end, long] of [
    ['red', -0.02, 0.56, 4.44, 0.1, -2.62, [0.7, 1.0]], ['plum', 0.56, 0.98, 4.34, 0.1, -2.62, [0.9, 1.2]], ['teal', 0.98, 1.44, 4.25, 0.1, -2.62, [0.7, 1.1]],
    ['pale', 1.44, 1.58, 4.2, 0.05, -2.62, [0.4, 0.8]], ['orange', 1.58, 2.2, 4.08, 0.14, -2.62, [0.8, 1.2]], ['plum', 2.2, 2.8, 4.3, 0.16, -2.62, [0.9, 1.3]], ['violet', 2.8, 3.36, 4.5, 0.14, -2.62, [0.8, 1.1]]]) {
    const wave = q => z => q + (q < 0 ? 0 : 0.05 * Math.sin(z * 2.6 + q * 2) + 0.03 * (z + 3.4))
    s.add('stone', bed({z0: end, z1: -3.72, lo: wave(lo), hi: wave(hi), front: z => -x - 0.05 * Math.sin(z * 2.3 + lo * 5), back: -5.0, side: -1, seed: 90 + Math.round(hi * 10), nose, rough: nose < 0.06 ? 0.03 : 0.075, jump: 0.05, long, step: 0.3}), ROCK[color])
  }

  // ---------------------------------------------------------------- crystals: the great cluster in the crack, small ones along the seams
  const gems = [ICE_GEM, AMETHYST, PINK_GEM]
  const c = at(2.86, -5.15, 0.08)
  s.add('stone', boulder(0.4, 0.2, 0.75, 12), {at: [c[0], c[1] - 0.04, c[2]], ...ROCK.violet})
  cluster(s, c, [[0, 0, 0.42, 0.075, -0.25, 0.05, 1], [-0.03, 0.16, 0.36, 0.07, -0.3, 0.35], [-0.02, -0.17, 0.33, 0.065, -0.25, -0.3], [-0.08, 0.06, 0.22, 0.05, -0.6, 0.15, 2], [-0.07, -0.08, 0.2, 0.045, -0.6, -0.2], [0.02, 0.3, 0.2, 0.045, -0.2, 0.7, 1], [0.02, -0.3, 0.2, 0.045, -0.2, -0.7, 1]], gems)
  const d = at(1.38, -7.7, 0.06)
  cluster(s, d, [[0, 0, 0.26, 0.05, -0.6, 0.1], [0, 0.1, 0.18, 0.04, -0.7, 0.4, 1], [0, -0.1, 0.2, 0.04, -0.6, -0.4, 1]], gems)
  for (let i = 0; i < 30; i++) {
    const z = -3.6 - i * 0.175,
      q = i % 2 ? 1.36 : 3.02,
      y = q + lie(z, q)
    if (i % 5 < 1) continue
    const p = at(y - 0.02, z, 0.03)
    s.add('crystal', shard(0.05 + 0.1 * dice() ** 2, 0.018 + 0.016 * dice(), i), {at: p, turn: [0.9 * (dice() - 0.5), 0, 0.8 + 0.6 * dice()], ...gems[i % 3 ? 0 : 1]})
  }

  // ---------------------------------------------------------------- bones: seals, and a rib branch that forks and forks again
  for (const [y, z, r, t] of [[3.3, -5.75, 0.19, 0.3], [2.3, -6.35, 0.17, 1.4], [1.62, -4.45, 0.15, 2.4], [3.14, -7.7, 0.13, 1.0]]) {
    const x = Math.min(...[[0, 0], [0.7, 0.4], [0.7, -0.4], [-0.7, 0.4], [-0.7, -0.4]].map(([a, b]) => face(y + a * r, z + b * r, 4.2)))
    const tilt = Math.atan2(face(y + r * 0.8, z, x) - face(y - r * 0.8, z, x), 1.6 * r)
    s.add('stone', seal(r), {at: [x + 0.035, y, z], turn: [0.6 * Math.min(0.5, Math.max(-0.5, -tilt)), -PI / 2, t], smooth: 34, ...BONE})
  }
  const bough = (r0, r1, ...pts) => {
    // it lies on the stone: every spot of it is laid against the wall, and none jumps far from its neighbor
    let x = 0
    const line = pts.map(([y, z], i) => { const q = face(y, z, x || 4.0); x = i ? Math.min(x + 0.07, Math.max(x - 0.07, q)) : q; return [x - r0 * 0.5, y, z] })
    s.add('bone', tube(line, k => r0 + (r1 - r0) * k + (k > 0.94 ? -r1 * 0.35 : 0) + 0.007 * Math.exp(-(((k - 0.03) / 0.05) ** 2)), {n: 7, steps: 3 * pts.length}), {smooth: 55, ...TUSK})
  }
  bough(0.036, 0.022, [1.84, -5.3], [1.98, -5.05], [2.06, -4.78], [2.1, -4.5], [2.08, -4.22])
  bough(0.027, 0.013, [1.99, -5.03], [2.14, -4.92], [2.25, -4.72])
  bough(0.025, 0.012, [2.08, -4.7], [2.2, -4.56], [2.27, -4.36])
  bough(0.022, 0.011, [2.06, -4.76], [1.95, -4.62], [1.88, -4.44])
  bough(0.02, 0.01, [2.1, -4.46], [2.0, -4.32], [1.95, -4.14])
  // the crew at work: a chisel in the crack, and a string between brass pins that marks the next bed
  const w = at(2.02 + lie(-6.9, 2.0), -6.9, 0.05)
  s.add('steel', block(0.26, 0.028, 0.04, 0.006), {at: [w[0] - 0.1, w[1], w[2]], turn: [0, 0.2, 0.12], ...SLIDE})
  s.add('wood', turned([[0.02, 0], [0.03, 0.03], [0.026, 0.12], [0.032, 0.16], [0, 0.17]], 9), {at: [w[0] - 0.22, w[1] - 0.014, w[2] + 0.024], turn: [0, 0.2, PI / 2 + 0.12], smooth: 60, ...TIMBER, along: 'y'})
  const pins = [-3.8, -4.7, -5.6, -6.5, -7.4].map(z => at(1.72 + lie(z, 1.7), z))
  for (const p of pins) {
    s.add('brass', turned([[0.009, -0.05], [0.009, 0.06], [0.024, 0.065], [0.024, 0.08], [0, 0.09]], 8), {at: p, turn: [0, 0, PI / 2], smooth: 60, ...BRASS})
  }
  for (let i = 0; i < pins.length - 1; i++) {
    const [a, b] = [pins[i], pins[i + 1]].map(p => [p[0] - 0.058, p[1], p[2]])
    s.add('rope', tube([a, [face((a[1] + b[1]) / 2 - 0.05, (a[2] + b[2]) / 2, a[0]) - 0.03, (a[1] + b[1]) / 2 - 0.05, (a[2] + b[2]) / 2], b], 0.006, {n: 5, steps: 8}), ROPE)
  }

  // ---------------------------------------------------------------- the beam over it
  const X = 4.42
  s.add('enamel', block(0.13, 0.28, 6.5, 0.012), {at: [X, 4.22, -6.55], ...BLUE})
  for (const y of [4.062, 4.378]) s.add('enamel', block(0.28, 0.046, 6.54, 0.012), {at: [X, y, -6.55], ...BLUE})
  for (const z of [-3.9, -4.9, -5.9, -6.9, -7.9]) s.add('brass', turned([[0.05, 0], [0.05, 0.012], [0.032, 0.034], [0, 0.04]], 10), {at: [X - 0.064, 4.22, z], turn: [0, 0, PI / 2], smooth: 60, ...BRASS})
  const stripe = slab([[-0.14, -0.13], [0.02, -0.13], [0.14, 0.13], [-0.02, 0.13]], 0.012, 0.003)
  for (const z of [-8.45, -8.78, -9.11]) s.add('enamel', stripe, {at: [X - 0.062, 4.22, z], turn: [0, -PI / 2, 0], ...HAZARD})
  s.add('enamel', block(0.4, 0.5, 0.32, 0.03), {at: [X, 4.2, -9.7], ...BLUE})
  s.add('enamel', block(0.46, 0.06, 0.38, 0.015), {at: [X, 3.95, -9.7], ...BLUE})
  s.add('brass', turned([[0.07, 0], [0.07, 0.014], [0.045, 0.04], [0, 0.048]], 12), {at: [X, 4.22, -9.542], turn: [PI / 2, 0, 0], smooth: 60, ...BRASS})
  s.add('brass', turned([[0.07, 0], [0.07, 0.014], [0.045, 0.04], [0, 0.048]], 12), {at: [X - 0.198, 4.22, -9.7], turn: [0, 0, PI / 2], smooth: 60, ...BRASS})
  // its near end: a cap with a ring, where the arch of Understone begins
  s.add('enamel', block(0.34, 0.42, 0.06, 0.015), {at: [X, 4.22, -3.28], ...BLUE})
  s.add('brass', turned([[0.1, 0], [0.1, 0.012], [0.07, 0.03], [0.045, 0.03], [0, 0.05]], 14), {at: [X, 4.22, -3.25], turn: [PI / 2, 0, 0], smooth: 60, ...BRASS})
  // two props under the beam that stand on the rock
  for (const z of [-4.05, -7.45]) {
    const g = 3.62 + lie(z, 3.84)
    s.add('wood', block(0.16, 4.05 - g, 0.16, 0.02), {at: [X + 0.02, (4.05 + g) / 2, z], along: 'y', ...TIMBER})
    s.add('steel', block(0.19, 0.05, 0.19, 0.01), {at: [X + 0.02, 3.98, z], ...IRON})
  }
  return {group: s.finish()}
}
