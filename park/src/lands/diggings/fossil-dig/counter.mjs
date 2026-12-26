// The back counter: a long case of plum wood with shelves full of kits, two brass ring gates, and on top what the crew brought home.
// Behind it stands the finds rack, two boards high, with everything that still waits for a name.
import {Set3, T, block, slab, tube, turned, ring, hull, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {sculpt, orb, bough, brick, fuse, carve, lumpy} from '../../../style/pbr/sculpt.mjs'
import {FIXTURE, BOARD, BRASS, IRON, BLUE, TRUSS, HAZARD, ROVER, LACQUER, LEATHER, TIMBER, DARK_WOOD, PLASTER, OLD_BONE, RIB_BONE, TUSK, ROCK, MARROW, EYE_GEM, AMETHYST, PINK_GEM, ICE_GEM, ROPE, BULB} from './looks.mjs'
import {boulder, chip, cluster, seal, shard} from './rocks.mjs'
import {bell} from './lamps.mjs'
import {vertebra} from './skeleton.mjs'
export const ready = true
const X0 = -5.5, X1 = 5.0, FRONT = -9.04, BACK = -9.62, TOP = 2.1
const POSTS = [-5.5, -2.9, -0.7, 0.74, 2.24, 3.73, 5.0]
const M = (at, turn = [0, 0, 0], size = [1, 1, 1]) => new T.Matrix4().compose(new T.Vector3(...at), new T.Quaternion().setFromEuler(new T.Euler(...turn, 'YXZ')), new T.Vector3(...size))
const circle = (n, R, start = 0) => Array.from({length: n}, (_, i) => [R * Math.cos(start + (i / n) * TAU), R * Math.sin(start + (i / n) * TAU)])
const lobes = (R, n = 24) => Array.from({length: n}, (_, i) => { const a = (i / n) * TAU, q = R * (1 + 0.34 * Math.cos(3 * (a - PI / 2))); return [q * Math.cos(a), q * Math.sin(a)] })

export function build() {
  const s = new Set3('counter'),
    knob = (x, y, z, k = 1) => s.add('brass', turned([[0.02, 0], [0.018, 0.012], [0, 0.016]].map(q => q.map(v => v * k)), 7).rotateX(PI / 2), {at: [x, y, z], smooth: 60, ...BRASS})
  const long = X1 - X0, mid = (X0 + X1) / 2

  // ------------------------------------------------ the case. Board tops at 0.10, 0.55, 1.00 and 1.45: the products stand on them
  s.add('paintedWood', block(long, 2.0, 0.04, 0.008), {at: [mid, 1.05, BACK - 0.01], along: 'x', ...FIXTURE})
  for (const x of [X0, X1]) s.add('paintedWood', block(0.08, 2.04, 0.6, 0.014), {at: [x, 1.02, (FRONT + BACK) / 2], along: 'y', ...FIXTURE})
  for (const [y, x0] of [[0.1, X0], [0.55, X0], [1.0, X0], [1.45, -3.36]]) {
    const w = X1 - x0 - 0.06
    s.add('wood', block(w, 0.036, 0.56, 0.008), {at: [x0 + 0.03 + w / 2, y - 0.018, (FRONT + BACK) / 2 - 0.004], along: 'x', ...BOARD})
    s.add('wood', block(w, 0.05, 0.022, 0.008), {at: [x0 + 0.03 + w / 2, y - 0.026, FRONT - 0.002], along: 'x', ...BOARD}) // the nosing
    // small brass label frames, one to each bay
    if (y > 0.2) for (let i = 0; i < POSTS.length - 1; i++) {
      const a = POSTS[i], b = POSTS[i + 1]
      if (b < x0 + 0.5) continue
      for (const k of b - a > 2 ? [0.28, 0.72] : [0.5]) {
        const x = a + (b - a) * k
        if (x < x0 + 0.1) continue
        s.add('brass', slab([[-0.05, -0.018], [0.05, -0.018], [0.05, 0.018], [-0.05, 0.018]], 0.007, 0.002, {holes: [[[-0.04, -0.009], [-0.04, 0.009], [0.04, 0.009], [0.04, -0.009]]]}), {at: [x, y - 0.026, FRONT + 0.009], ...BRASS})
      }
    }
  }
  s.add('paintedWood', block(0.05, 0.46, 0.5, 0.01), {at: [-3.385, 1.24, -9.36], along: 'y', ...FIXTURE}) // where the upper board begins
  // plinth, top and cornice
  s.add('paintedWood', block(long + 0.06, 0.075, 0.05, 0.012), {at: [mid, 0.0375, FRONT + 0.0], along: 'x', ...FIXTURE})
  s.add('paintedWood', block(long + 0.12, 0.07, 0.72, 0.016), {at: [mid, TOP - 0.035, -9.335], along: 'x', ...FIXTURE})
  s.add('paintedWood', block(long + 0.05, 0.12, 0.045, 0.012), {at: [mid, TOP - 0.125, FRONT + 0.012], along: 'x', ...FIXTURE})
  s.add('brass', block(long + 0.1, 0.018, 0.03, 0.005), {at: [mid, TOP - 0.078, FRONT + 0.036], ...BRASS})
  s.add('brass', block(long + 0.03, 0.012, 0.02, 0.004), {at: [mid, TOP - 0.178, FRONT + 0.03], ...BRASS})
  POSTS.forEach((x, i) => {
    s.add('paintedWood', block(0.09, 1.96, 0.05, 0.012), {at: [x, 1.0, FRONT + 0.012], along: 'y', ...FIXTURE})
    s.add('brass', block(0.115, 0.13, 0.066, 0.01), {at: [x, 0.066, FRONT + 0.012], ...BRASS}) // shoe
    s.add('brass', block(0.115, 0.05, 0.066, 0.01), {at: [x, TOP - 0.2, FRONT + 0.012], ...BRASS})
    for (const y of [0.32, 0.77, 1.22, 1.66]) knob(x, y, FRONT + 0.036)
    // arched braces under the cornice
    for (const e of [-1, 1]) {
      if ((i === 0 && e < 0) || (i === POSTS.length - 1 && e > 0)) continue
      const arc = Array.from({length: 7}, (_, k) => [0.045 + 0.2 * (1 - Math.cos((k / 6) * PI / 2)), 1.785 + 0.13 * Math.sin((k / 6) * PI / 2)])
      const shape = [[0.04, 1.78], ...arc.slice(1), [0.245, 1.93], [0.04, 1.93]].map(([a, b]) => [e * a, b])
      s.add('paintedWood', slab(e > 0 ? shape : shape.reverse(), 0.03, 0.007), {at: [x, 0, FRONT - 0.005], along: 'x', ...FIXTURE})
    }
  })
  // the back, for whoever looks out of Relay Works
  for (const x of [-4.2, -1.8, 0, 1.5, 3, 4.4]) s.add('wood', block(0.09, 1.96, 0.03, 0.008), {at: [x, 1.0, BACK - 0.045], along: 'y', ...DARK_WOOD})

  // ------------------------------------------------ two ring gates, open in the middle, bolted to the posts
  for (const cx of [1.49, 2.985]) {
    const cy = 1.06, z = FRONT + 0.0
    s.add('brass', turned([[0.56, 0], [0.56, 0.03], [0.585, 0.045], [0.61, 0.045], [0.618, 0.036], [0.636, 0.036], [0.645, 0.045], [0.665, 0.042], [0.675, 0.03], [0.675, 0], [0.56, 0]], 32).rotateX(PI / 2), {at: [cx, cy, z], smooth: 35, ...BRASS})
    for (let i = 0; i < 12; i++) { const a = ((i + 0.5) / 12) * TAU; knob(cx + 0.627 * Math.cos(a), cy + 0.627 * Math.sin(a), z + 0.036, 0.95) }
    // a hinge to the left, a catch to the right, and the giant's sign on top
    s.add('brass', block(0.05, 0.16, 0.05, 0.01), {at: [cx - 0.685, cy, z + 0.03], ...BRASS})
    s.add('steel', turned([[0.014, -0.1], [0.018, -0.095], [0.018, 0.095], [0.014, 0.1], [0, 0.1]], 8), {at: [cx - 0.685, cy, z + 0.06], smooth: 50, ...IRON})
    s.add('steel', block(0.1, 0.035, 0.03, 0.008), {at: [cx + 0.68, cy, z + 0.045], ...IRON})
    s.add('brass', slab(lobes(0.075), 0.03, 0.008, {holes: [circle(14, 0.03).reverse()]}), {at: [cx, cy + 0.625, z + 0.03], smooth: 30, ...BRASS})
    s.add('crystal', ball(0.031, 1), {at: [cx, cy + 0.625, z + 0.046], ...MARROW, wear: 0})
  }
  // behind each gate an opened geode, cut into layers by the boards: dark rock outside, a pale rind, crystals in the middle. It also covers the plain backs of cartons there
  const REAR = -9.235, gems = [{...MARROW, wear: 0}, ICE_GEM, AMETHYST]
  for (const [cx, x0, x1] of [[1.49, 0.8, 2.18], [2.985, 2.3, 3.67]])
    for (const y of [0.55, 1.0, 1.45]) {
      const n = 7, w = (x1 - x0) / n
      s.add('stone', chip(x1 - x0, 0.33, 0.03), {at: [(x0 + x1) / 2, y + 0.165, REAR], ...ROCK.violet})
      for (let i = 0; i < n; i++) {
        const x = x0 + (i + 0.5) * w, far = Math.hypot(x - cx, y + 0.17 - 1.1), seed = Math.round(x * 90 + y * 40),
          look = far > 0.52 ? (seed % 2 ? 'violet' : 'plum') : far > 0.24 ? 'pale' : 'violet',
          tall = far > 0.24 ? 0.37 + 0.03 * Math.sin(seed) : 0.13
        s.add('stone', boulder(w * 1.35, tall, 0.17, seed, 13), {at: [x, y + tall * 0.44, REAR + 0.055 + 0.015 * Math.sin(seed * 2)], ...ROCK[look]})
        if (far < 0.42) cluster(s, [x, y + (far > 0.24 ? 0.13 : 0.05), REAR + (far > 0.24 ? 0.11 : 0.06)], (far > 0.24 ? [[-0.03, 0, 0.13, 0.026, -0.25, 0.5], [0.035, 0, 0.1, 0.024, 0.35, 0.6, 1]] : [[-0.06, 0, 0.22, 0.042, -0.2, 0.1, 0], [0.01, 0.02, 0.29, 0.05, 0.02, 0.05, i % 2], [0.075, 0.0, 0.2, 0.04, 0.22, 0.12, 2], [-0.02, 0.06, 0.11, 0.03, -0.2, 0.5, 2]]), gems)
      }
    }
  // and beside them small sample drawers, each with a brass pull and one sign
  for (const [x0, x1, n, rows] of [[3.79, 4.95, 5, [0.55, 1.0, 1.45]], [0.52, 0.685, 1, [1.0, 1.45]]])
    for (const y of rows) {
      const w = (x1 - x0) / n
      s.add('paintedWood', block(x1 - x0, 0.33, 0.06, 0.008), {at: [(x0 + x1) / 2, y + 0.165, REAR + 0.02], along: 'x', ...FIXTURE})
      for (let i = 0; i < n; i++) {
        const x = x0 + (i + 0.5) * w
        s.add('wood', block(w - 0.022, 0.285, 0.03, 0.008), {at: [x, y + 0.165, REAR + 0.06], along: 'x', ...BOARD})
        s.add('brass', turned([[0.036, 0], [0.036, 0.008], [0.014, 0.012], [0.012, 0.026], [0.022, 0.032], [0, 0.04]], 9).rotateX(PI / 2), {at: [x, y + 0.11, REAR + 0.074], smooth: 45, ...BRASS})
        s.add('brass', slab(lobes(0.028, 12), 0.008, 0.002), {at: [x, y + 0.225, REAR + 0.076], ...BRASS})
      }
    }

  // ------------------------------------------------ on the counter, from the left
  // the dial board: a round window with three drops, a small gauge beside it, on one brass pipe
  {
    const [x, y, z] = [-5.2, 3.3, -9.3]
    const cup = (R, d) => turned([[0, 0], [R * 0.8, 0], [R * 0.98, d * 0.3], [R, d], [R * 1.07, d], [R * 1.09, d + 0.02], [R * 1.05, d + 0.035], [R * 0.95, d + 0.035], [R * 0.93, d + 0.01], [0, d + 0.01]], 30).rotateX(PI / 2)
    s.add('brass', cup(0.3, 0.12), {at: [x, y, z - 0.08], smooth: 40, ...BRASS})
    s.add('steel', turned([[0, 0], [0.281, 0], [0.281, 0.006], [0, 0.006]], 28).rotateX(PI / 2), {at: [x, y, z + 0.05], smooth: 40, ...IRON})
    for (const [a, b, q] of [[-0.02, 0.09, 0.075], [-0.1, -0.06, 0.088], [0.1, 0.0, 0.05]]) s.add('crystal', turned([[0, 0], [q, 0], [q * 0.8, 0.018], [0, 0.026]], 9).rotateX(PI / 2), {at: [x + a, y + b, z + 0.055], ...EYE_GEM})
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; s.add('brass', block(0.008, 0.03, 0.006, 0.002), {at: [x + 0.25 * Math.sin(a), y + 0.25 * Math.cos(a), z + 0.058], turn: [0, 0, -a], ...BRASS}) }
    s.add('brass', cup(0.13, 0.07), {at: [x + 0.47, y - 0.17, z - 0.03], smooth: 40, ...BRASS})
    s.add('ivory', turned([[0, 0], [0.121, 0], [0.121, 0.004], [0, 0.004]], 22).rotateX(PI / 2), {at: [x + 0.47, y - 0.17, z + 0.051], smooth: 40, a: '#e6cfa0', b: '#8a5a30', c: '#f6e6c4', k: [0.2, 0.3, 0]})
    for (let i = 0; i < 8; i++) { const a = -2.2 + i * 0.63; s.add('vinyl', block(0.008, 0.026, 0.004, 0.001), {at: [x + 0.47 + 0.095 * Math.sin(a), y - 0.17 + 0.095 * Math.cos(a), z + 0.057], turn: [0, 0, -a], ...LEATHER}) }
    s.add('vinyl', block(0.01, 0.1, 0.005, 0.002), {at: [x + 0.49, y - 0.14, z + 0.06], turn: [0, 0, -0.6], ...LEATHER})
    const pipe = pts => s.add('brass', tube(pts, 0.026, {n: 9, steps: 14}), {smooth: 60, ...BRASS})
    pipe([[x, TOP, z - 0.06], [x, 2.6, z - 0.06], [x, y - 0.25, z - 0.06]])
    pipe([[x, 2.55, z - 0.06], [x + 0.3, 2.56, z - 0.06], [x + 0.46, 2.66, z - 0.05], [x + 0.47, y - 0.3, z - 0.03]])
    pipe([[x + 0.05, y + 0.31, z - 0.03], [x + 0.08, y + 0.46, z - 0.05], [x + 0.28, y + 0.44, z - 0.05], [x + 0.46, y + 0.3, z - 0.03], [x + 0.47, y - 0.05, z - 0.02]])
    s.add('brass', turned([[0.075, 0], [0.075, 0.02], [0.05, 0.035], [0.04, 0.09], [0.03, 0.1], [0.03, 0.12]], 14), {at: [x, TOP, z - 0.06], smooth: 45, ...BRASS})
    // a red hand wheel
    s.add('paintedWood', ring(0.075, 0.013, {n: 18, m: 6}), {at: [x, 2.66, z + 0.01], smooth: 60, along: 'uv', ...LACQUER})
    for (const a of [0, 1.05, 2.09]) s.add('brass', block(0.012, 0.14, 0.01, 0.003), {at: [x, 2.66, z + 0.01], turn: [0, 0, a], ...BRASS})
    s.add('brass', turned([[0.018, -0.06], [0.018, 0.012], [0, 0.018]], 8).rotateX(PI / 2), {at: [x, 2.66, z + 0.01], smooth: 60, ...BRASS})
  }
  // geode eggs in straw rings; one is cracked and something looks out
  for (const [x, k, crack] of [[-4.05, 1, 0], [-3.45, 1.25, 1], [-2.8, 0.85, 0], [0.1, 0.95, 1]]) {
    const z = -9.28, R = 0.15 * k
    s.add('rope', tube(Array.from({length: 12}, (_, i) => [0.13 * k * Math.cos((i / 12) * TAU), 0.01 * Math.sin(i * 4), 0.13 * k * Math.sin((i / 12) * TAU)]), 0.032, {n: 5, steps: 16, closed: true}), {at: [x, TOP + 0.025, z], ...ROPE})
    const egg = orb([0, R * 1.18, 0], [R, R * 1.3, R])
    s.add('bone', sculpt(lumpy(0.003, 0.06, crack ? carve(0.012, egg, orb([0.03 * k, R * 1.55, R * 0.92], [R * 0.52, R * 0.6, R * 0.6]), orb([-0.05 * k, R * 1.0, R * 1.0], [R * 0.2, R * 0.3, R * 0.4])) : egg, x), {lo: [-R * 1.2, -0.05, -R * 1.2], hi: [R * 1.2, R * 2.7, R * 1.2], cell: 0.046 * k}), {at: [x, TOP + 0.02, z], smooth: 50, ...OLD_BONE.veined})
    if (crack) for (let i = 0; i < 6; i++) s.add('crystal', shard((0.06 + 0.03 * (i % 3)) * k, 0.018, i + 3), {matrix: M([x + 0.03 + (i - 2.5) * 0.022, TOP + R * 1.2, z + R * 0.42], [0.75 - 0.2 * (i % 2), (i - 2.5) * 0.22, 0]), ...(i % 2 ? AMETHYST : PINK_GEM)})
  }
  // the toy digging rover: orange and blue, two cyan eyes, a spiral drill
  {
    const o = [-1.45, TOP, -9.24], put = (x, y, z, turn) => M(o, [0, 0.55, 0]).multiply(M([x, y, z], turn))
    for (const z of [-0.13, 0.13]) {
      const tread = [[-0.2, 0.02], [-0.16, 0], [0.16, 0], [0.21, 0.03], [0.225, 0.09], [0.16, 0.14], [-0.14, 0.14], [-0.215, 0.1]]
      s.add('vinyl', slab(tread, 0.07, 0.012), {matrix: put(0, 0, z - 0.035), ...LEATHER})
      for (const x of [-0.13, 0, 0.13]) s.add('brass', turned([[0.042, 0], [0.042, 0.01], [0.02, 0.022], [0, 0.022]], 10).rotateX(z > 0 ? PI / 2 : -PI / 2), {matrix: put(x, 0.068, z + Math.sign(z) * 0.034), smooth: 40, ...BRASS})
    }
    s.add('enamel', hull([[-0.19, 0.1], [0.17, 0.1], [0.2, 0.17], [0.1, 0.25], [-0.17, 0.25], [-0.21, 0.19]].flatMap(([x, y]) => [[x, y, -0.1], [x, y, 0.1], [x * 0.96, y + 0.004, -0.108 + 0.02], [x * 0.96, y + 0.004, 0.088]])), {matrix: put(0, 0, 0), ...ROVER})
    s.add('enamel', block(0.17, 0.13, 0.16, 0.025), {matrix: put(-0.08, 0.3, 0), ...BLUE})
    s.add('enamel', block(0.2, 0.025, 0.19, 0.01), {matrix: put(-0.08, 0.375, 0), ...ROVER})
    for (const z of [-0.055, 0.055]) {
      s.add('steel', tube([[-0.02, 0.37, z], [0.01, 0.42, z], [0.03, 0.45, z]], 0.01, {n: 6, steps: 4}), {matrix: put(0, 0, 0), smooth: 60, ...IRON})
      s.add('brass', turned([[0.03, -0.03], [0.045, 0], [0.045, 0.02], [0.036, 0.022]], 12).rotateZ(-PI / 2), {matrix: put(0.045, 0.462, z), smooth: 45, ...BRASS})
      s.add('crystal', ball(0.036, 1), {matrix: put(0.058, 0.462, z), ...ICE_GEM})
    }
    s.add('steel', turned([[0, 0.24], [0.02, 0.19], [0.045, 0.1], [0.07, 0.0], [0.05, -0.03]].reverse(), 10).rotateZ(-PI / 2), {matrix: put(0.23, 0.18, 0), smooth: 0, along: 'x', ...IRON})
    s.add('brass', tube(Array.from({length: 22}, (_, i) => { const k = i / 21, R = 0.074 * (1 - k * 0.92); return [0.235 + 0.225 * k, 0.18 + R * Math.cos(k * 19), R * Math.sin(k * 19)] }), 0.008, {n: 5, steps: 44}), {matrix: put(0, 0, 0), smooth: 60, ...BRASS})
  }
  // ribs of a small giant on a stand: three arches one behind the other, each with a branch
  for (let i = 0; i < 3; i++) {
    const h = 0.66 - 0.1 * i, w = 0.36 - 0.05 * i, at = [1.13 + 0.09 * i, TOP + 0.04, -9.16 - 0.14 * i]
    s.add('bone', tube([[-w, 0, 0], [-w * 1.12, h * 0.45, 0], [-w * 0.72, h * 0.88, 0], [0, h, 0], [w * 0.72, h * 0.88, 0], [w * 1.12, h * 0.45, 0], [w, 0, 0]], k => 0.042 - 0.014 * Math.abs(2 * k - 1), {n: 7, steps: 20}), {at, smooth: 55, ...TUSK})
    s.add('bone', tube([[w * 0.95, h * 0.68, 0], [w * 1.2, h * 0.92, 0.01], [w * 1.22, h * 1.16, 0.0]], k => 0.027 - 0.016 * k, {n: 6, steps: 5}), {at, smooth: 55, ...TUSK})
    for (const e of [-1, 1]) s.add('brass', turned([[0.05, 0], [0.05, 0.02], [0.038, 0.03], [0.038, 0.06]], 10), {at: [at[0] + e * w, TOP + 0.02, at[2]], smooth: 45, ...BRASS})
  }
  s.add('wood', block(1.14, 0.03, 0.5, 0.01), {at: [1.13, TOP + 0.014, -9.3], along: 'x', ...TIMBER})
  // the round lantern: a ball of light in a brass cage with a handle
  {
    const at = [2.55, 2.32, -9.22]
    s.add('lamp', ball(0.075, 2), {at, smooth: 60, ...BULB})
    s.add('brass', turned([[0.1, -0.22], [0.1, -0.2], [0.07, -0.18], [0.05, -0.13], [0.062, -0.09], [0.04, -0.075]], 14), {at, smooth: 45, ...BRASS})
    s.add('brass', turned([[0.05, 0.08], [0.062, 0.095], [0.04, 0.12], [0.02, 0.135], [0, 0.135]], 14), {at, smooth: 45, ...BRASS})
    for (let i = 0; i < 3; i++) s.add('brass', ring(0.108, 0.0075, {n: 24, m: 5}), {at, turn: [0, (i / 3) * PI, 0], smooth: 60, ...BRASS})
    s.add('brass', tube([[-0.11, 0.0, 0], [-0.17, 0.12, 0], [-0.1, 0.24, 0], [0, 0.27, 0], [0.1, 0.24, 0], [0.17, 0.12, 0], [0.11, 0, 0]], 0.014, {n: 7, steps: 24}), {at, smooth: 60, ...BRASS})
  }
  // the great cluster: pale crystals on their rock
  for (const [x, z, w, k] of [[2.95, -9.3, 0.42, 'plum'], [3.25, -9.36, 0.3, 'violet'], [2.75, -9.4, 0.26, 'violet']]) s.add('stone', boulder(w, 0.16, 0.3, Math.round(x * 40)), {at: [x, TOP + 0.05, z], ...ROCK[k]})
  cluster(s, [2.98, TOP + 0.08, -9.32], [[-0.15, 0.0, 0.42, 0.075, -0.22, 0.05, 0], [0.02, -0.04, 0.52, 0.088, 0.08, 0, 1], [0.16, 0.0, 0.34, 0.066, 0.3, 0.05, 0], [-0.04, 0.09, 0.2, 0.05, -0.05, 0.3, 2], [0.27, -0.03, 0.24, 0.05, 0.5, 0, 1], [-0.26, -0.03, 0.24, 0.046, -0.5, 0, 1], [0.1, 0.1, 0.17, 0.04, 0.2, 0.35, 0]], [ICE_GEM, AMETHYST, PINK_GEM])
  // the large plaster cast of a print, on two brass stands: a ring with three drops
  {
    const print = fuse(0.012, (x, y, z) => Math.hypot(Math.hypot(x, y + 0.055) - 0.062, z - 0.055) - 0.026, ...[-0.75, 0, 0.75].map(a => { const c = Math.sin(a), d = Math.cos(a); return bough([[c * 0.125, -0.055 + d * 0.125, 0.06, 0.03], [c * 0.19, -0.055 + d * 0.2, 0.058, 0.038], [c * 0.235, -0.055 + d * 0.25, 0.062, 0.018]]) }))
    const edge = [[-0.26, -0.19], [-0.23, -0.23], [0.21, -0.235], [0.26, -0.2], [0.265, 0.1], [0.24, 0.21], [0.12, 0.235], [-0.2, 0.225], [-0.255, 0.17], [-0.265, 0.0]]
    const body = hull(edge.flatMap(([x, y]) => [[x, y, -0.02], [x * 0.95, y * 0.95, -0.045], [x * 0.95, y * 0.95, 0.035], [x, y, 0.01]]))
    s.add('stone', body, {matrix: M([4.2, TOP + 0.3, -9.24], [-0.14, 0, 0]), ...PLASTER})
    s.add('stone', sculpt(carve(0.012, brick([0, 0.01, 0.034], [0.238, 0.208, 0.018], 0.012), print), {lo: [-0.26, -0.22, 0.0], hi: [0.26, 0.24, 0.07], cell: 0.025}), {matrix: M([4.2, TOP + 0.3, -9.24], [-0.14, 0, 0]), smooth: 42, ...PLASTER})
    s.add('vinyl', tube([[0.04, -0.165, 0], [0.075, -0.14, 0], [0.07, -0.175, 0], [0.05, -0.17, 0], [0.105, -0.145, 0], [0.115, -0.18, 0], [0.135, -0.15, 0], [0.15, -0.178, 0], [0.17, -0.15, 0], [0.215, -0.165, 0]].map(([a, b]) => [a, b, 0.0525]), 0.0032, {n: 4, steps: 40}), {matrix: M([4.2, TOP + 0.3, -9.24], [-0.14, 0, 0]), ...LEATHER})
    for (const x of [4.05, 4.35]) {
      s.add('brass', block(0.05, 0.025, 0.24, 0.007), {at: [x, TOP + 0.014, -9.24], ...BRASS})
      s.add('brass', block(0.05, 0.11, 0.022, 0.007), {at: [x, TOP + 0.07, -9.155], ...BRASS})
      s.add('brass', block(0.05, 0.36, 0.022, 0.007), {at: [x, TOP + 0.19, -9.34], turn: [-0.14, 0, 0], ...BRASS})
    }
  }
  // a vertebra of a small giant, and a seal bone that leans on it
  s.add('bone', vertebra(7, 0.085), {matrix: M([-2.15, TOP + 0.17, -9.28], [0, 0.3, 0], [0.46, 0.42, 0.46]), smooth: 42, ...OLD_BONE.plain})
  s.add('bone', seal(0.11, 30), {matrix: M([4.72, TOP + 0.1, -9.2], [-0.3, -0.3, 0.3]), smooth: 30, ...RIB_BONE, k: [0.5, 0, 0.2, 0]})

  // ------------------------------------------------ the finds rack behind it
  const L = -4.45, R = 2.3, Z = -9.56
  for (const x of [L, -2.25, 0.02, R]) {
    s.add('wood', block(0.08, 1.92, 0.08, 0.014), {at: [x, TOP + 0.94, Z], along: 'y', ...DARK_WOOD})
    s.add('brass', block(0.1, 0.07, 0.1, 0.012), {at: [x, TOP + 0.035, Z], ...BRASS})
    s.add('brass', turned([[0.05, 0], [0.05, 0.015], [0.02, 0.03], [0.032, 0.05], [0.032, 0.07], [0, 0.095]], 10), {at: [x, 4.0, Z], smooth: 50, ...BRASS})
  }
  for (let i = 0; i < 5; i++) s.add('wood', block(R - L, 0.17, 0.025, 0.007), {at: [(L + R) / 2, 3.1 + i * 0.185, Z - 0.075], along: 'x', ...DARK_WOOD}) // its planks
  const TIERS = [2.98, 3.5]
  for (const y of TIERS) {
    s.add('wood', block(R - L + 0.12, 0.035, 0.3, 0.008), {at: [(L + R) / 2, y - 0.018, Z + 0.07], along: 'x', ...DARK_WOOD})
    s.add('brass', tube([[L, y + 0.05, Z + 0.21], [(L + R) / 2, y + 0.045, Z + 0.21], [R, y + 0.05, Z + 0.21]], 0.008, {n: 6, steps: 6}), {smooth: 60, ...BRASS})
    for (const x of [L, -2.25, 0.02, R]) s.add('brass', block(0.025, 0.09, 0.025, 0.005), {at: [x, y + 0.03, Z + 0.21], ...BRASS})
  }
  const z = Z + 0.08
  const box = (x, y, w, h, look, kind = 'enamel', sign) => {
    s.add(kind, block(w, h, 0.18, 0.016), {at: [x, y + h / 2, z], along: 'x', ...look})
    for (const e of [-1, 1]) for (const v of [0.022, h - 0.022]) s.add('brass', block(0.045, 0.045, 0.192, 0.008), {at: [x + e * (w / 2 - 0.02), y + v, z], ...BRASS})
    if (sign) s.add('brass', slab(lobes(h * 0.2, 15), 0.012, 0.003, {holes: [circle(6, h * 0.09).reverse()]}), {at: [x, y + h * 0.5, z + 0.088], smooth: 30, ...BRASS})
  }
  const jar = (x, y, h, look, kind = 'crystal') => {
    const q = h * 0.36
    s.add(kind, turned([[0, 0.02], [q * 0.85, 0.02], [q, h * 0.18], [q, h * 0.62], [q * 0.62, h * 0.8], [q * 0.62, h * 0.84], [0, h * 0.84]], 9), {at: [x, y, z], ...(kind === 'crystal' ? {...look, k: [0.8, 0, 0]} : {smooth: 40, ...look})})
    s.add('brass', turned([[q * 0.95, 0], [q * 0.98, 0.012], [q * 0.9, 0.03]], 10), {at: [x, y, z], smooth: 45, ...BRASS})
    s.add('brass', turned([[q * 0.74, h * 0.8], [q * 0.74, h * 0.94], [q * 0.2, h * 0.97], [0, h * 1.07]], 10), {at: [x, y, z], smooth: 45, ...BRASS})
  }
  const console_ = (x, y) => {
    // the bone finder: three small screens under a visor, each with one picture
    s.add('enamel', hull([[-0.36, 0], [0.36, 0]].flatMap(([a, b]) => [[a, b, 0.12], [a, b, -0.08], [a * 0.98, 0.27, -0.08], [a * 0.98, 0.25, 0.04], [a * 1.0, 0.05, 0.12]])), {at: [x, y + 0.01, z], ...BLUE})
    s.add('enamel', block(0.76, 0.03, 0.2, 0.01), {at: [x, y + 0.29, z + 0.01], turn: [0.12, 0, 0], ...TRUSS})
    for (const [i, look] of [[-1, ICE_GEM], [0, MARROW], [1, EYE_GEM]]) {
      const m = M([x + i * 0.215, y + 0.155, z + 0.088], [-0.38, 0, 0])
      s.add('brass', slab([[-0.095, -0.07], [0.095, -0.07], [0.095, 0.07], [-0.095, 0.07]], 0.02, 0.006, {holes: [[[-0.078, -0.053], [-0.078, 0.053], [0.078, 0.053], [0.078, -0.053]]]}), {matrix: m, ...BRASS})
      s.add('crystal', block(0.16, 0.11, 0.012, 0.003), {matrix: m, ...look, wear: 0})
      s.add('vinyl', slab(i ? lobes(0.028) : [[-0.008, -0.04], [0.008, -0.04], [0.009, -0.01], [0.03, 0.016], [0.034, 0.04], [0.02, 0.04], [0, 0.004], [-0.02, 0.04], [-0.034, 0.04], [-0.03, 0.016], [-0.009, -0.01]], 0.006, 0.0015), {matrix: m.clone().multiply(M([0, 0, 0.006])), ...LEATHER})
    }
    for (let i = 0; i < 6; i++) knob(x - 0.27 + 0.108 * i, y + 0.045, z + 0.12, 0.8)
    s.add('steel', tube([[x + 0.3, y + 0.29, z - 0.04], [x + 0.34, y + 0.46, z - 0.04]], 0.008, {n: 5, steps: 1}), {smooth: 60, ...IRON})
    s.add('crystal', ball(0.025, 1), {at: [x + 0.342, y + 0.475, z - 0.04], ...PINK_GEM})
  }
  const domes = (x, y) => {
    // the hatchery: three rose domes in brass collars, the middle one higher
    s.add('steel', block(0.78, 0.09, 0.2, 0.02), {at: [x, y + 0.05, z], along: 'x', ...IRON})
    for (const [i, h, q] of [[-1, 0.18, 0.11], [0, 0.24, 0.135], [1, 0.18, 0.11]]) {
      const o = [x + i * 0.255, y + h, z + 0.04]
      s.add('steel', turned([[q * 1.12, -0.11], [q * 1.24, -0.06], [q * 1.24, 0.03], [q * 1.0, 0.045]], 18).rotateX(PI / 2), {at: o, smooth: 40, ...IRON})
      s.add('brass', ring(q * 1.09, 0.018, {n: 20, m: 6}), {at: [o[0], o[1], o[2] + 0.035], smooth: 60, ...BRASS})
      s.add('crystal', ball(q, 2), {at: [o[0], o[1], o[2] + 0.0], smooth: 60, ...(i ? PINK_GEM : AMETHYST), k: [0.45, 1, 0]})
    }
  }
  const [A, B] = TIERS
  // lower board
  jar(-4.2, A, 0.34, AMETHYST)
  jar(-3.93, A, 0.27, MARROW)
  box(-3.5, A, 0.42, 0.26, LACQUER, 'paintedWood', true)
  s.add('bone', vertebra(4, 0.11), {matrix: M([-2.95, A + 0.15, z], [0, -0.35, 0], [0.4, 0.34, 0.36]), smooth: 42, ...OLD_BONE.plain})
  box(-2.55, A, 0.3, 0.2, HAZARD)
  jar(-1.95, A, 0.36, EYE_GEM)
  box(-1.55, A, 0.36, 0.3, TRUSS, 'enamel', true)
  jar(-1.15, A, 0.3, PINK_GEM)
  console_(-0.5, A)
  jar(0.26, A, 0.33, ICE_GEM)
  domes(0.93, A)
  box(1.62, A, 0.38, 0.24, ROVER, 'enamel', true)
  jar(2.02, A, 0.35, MARROW)
  // upper board
  for (let i = 0; i < 4; i++) s.add('wood', turned([[0, 0], [0.036, 0], [0.036, 0.5], [0.028, 0.5], [0.026, 0.48], [0, 0.48]], 9).rotateZ(PI / 2), {at: [-3.75 + (i % 2) * 0.03, B + 0.038 + (i === 3 ? 0.066 : 0), z - 0.06 + (i % 3) * 0.075], smooth: 40, along: 'x', ...BOARD}) // rolled maps of the dig
  jar(-3.4, B, 0.28, PINK_GEM)
  box(-2.85, B, 0.44, 0.22, BLUE, 'enamel', true)
  s.add('stone', boulder(0.36, 0.26, 0.2, 5), {at: [-1.85, B + 0.1, z - 0.02], ...ROCK.plum})
  cluster(s, [-1.85, B + 0.16, z], [[-0.09, 0, 0.17, 0.035, -0.3, 0.1, 0], [0, 0, 0.23, 0.04, 0, 0, 1], [0.09, 0, 0.16, 0.034, 0.35, 0.05, 0]], [AMETHYST, ICE_GEM])
  // two slates with the signs of today's finds
  for (const [x, look, sign] of [[-1.1, EYE_GEM, 1], [-0.55, PINK_GEM, 0]]) {
    s.add('enamel', block(0.46, 0.34, 0.04, 0.012), {at: [x, B + 0.18, z - 0.03], turn: [-0.1, 0, 0], ...TRUSS})
    s.add('vinyl', block(0.4, 0.28, 0.02, 0.005), {at: [x, B + 0.182, z - 0.012], turn: [-0.1, 0, 0], ...LEATHER})
    s.add('crystal', sign ? slab(lobes(0.07), 0.012, 0.003, {holes: [circle(12, 0.03).reverse()]}) : slab([[0, 0.1], [0.045, 0.045], [0.04, -0.07], [0, -0.1], [-0.04, -0.07], [-0.045, 0.045]], 0.012, 0.003), {at: [x, B + 0.182, z], turn: [-0.1, 0, 0], ...look})
  }
  box(0.42, B, 0.5, 0.2, HAZARD, 'enamel', true)
  s.add('bone', sculpt(lumpy(0.004, 0.07, carve(0.02, fuse(0.05, orb([0, 0.12, 0], [0.17, 0.12, 0.1]), orb([0, 0.05, 0.03], [0.12, 0.06, 0.09])), orb([-0.075, 0.14, 0.1], [0.036, 0.036, 0.06]), orb([0, 0.175, 0.1], [0.028, 0.028, 0.06]), orb([0.075, 0.14, 0.1], [0.036, 0.036, 0.06]))), {lo: [-0.21, -0.03, -0.13], hi: [0.21, 0.28, 0.16], cell: 0.028}), {at: [1.05, B, z], smooth: 42, ...OLD_BONE.plain}) // a very small head with three eyes
  jar(1.4, B, 0.3, AMETHYST)
  jar(1.65, B, 0.24, EYE_GEM)
  jar(1.98, B, 0.3, ICE_GEM)
  // two small lamps on brass arms
  for (const x of [-2.25, 0.02]) bell(s, [x, 3.76, Z + 0.4], {R: 0.14, arm: [[x, 4.05, Z + 0.03], [x, 4.11, Z + 0.2], [x, 4.1, Z + 0.36], [x, 4.0, Z + 0.4]]})

  return {group: s.finish()}
}
