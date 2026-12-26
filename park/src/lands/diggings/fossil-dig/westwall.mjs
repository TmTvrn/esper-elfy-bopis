// The west wall: thirteen wavy beds of colored rock behind a blue curb, with what the Giant left in them: its ear bone, a rib that forks and
// forks again, seal bones. Bell lamps hang from a brass pipe under the beam. A street runs along the wall: rock stays west of x -9.35 below 2.2 m.
import {Set3, T, block, ring, turned, tube, hull, slab, PI, TAU} from '../../../style/pbr/kit.mjs'
import {BLUE, HAZARD, BRASS, IRON, ROCK, BONE, OLD_BONE, MARROW, AMETHYST, ICE_GEM, TIMBER} from './looks.mjs'
import {boulder, touch, bed, seal, cluster, shard, random} from './rocks.mjs'
import {bell} from './lamps.mjs'
export const ready = true
const EAR_BONE = {...OLD_BONE.plain, k: [0.7, 0, 0.5, 0]}
const EAR = [-9.42, 2.42, -4.95]
/** From the foot up: color, thickness, how far the nose comes out, how much it bulges. */
const BEDS = [
  ['violet', 0.34, -9.5, 0.12],
  ['violet', 0.2, -9.55, 0.06],
  ['teal', 0.36, -9.47, 0.08],
  ['pale', 0.09, -9.53, 0.03],
  ['teal', 0.16, -9.5, 0.05],
  ['plum', 0.3, -9.49, 0.1],
  ['orange', 0.34, -9.46, 0.1],
  ['red', 0.26, -9.52, 0.06],
  ['orange', 0.38, -9.42, 0.12],
  ['red', 0.22, -9.44, 0.06],
  ['plum', 0.46, -9.34, 0.15],
  ['violet', 0.24, -9.42, 0.06],
  ['violet', 0.42, -9.47, 0.08],
]
/** One ring of the ear bone, as a skin: three broad lobes of nine pillows with deep notches between them. It looks to +x. */
function earRing(R, wide, high, shift, turn) {
  const n = 99,
    // across the ring, from its inner to its outer foot: [-1..1 of the width, height]
    P = [[-1, -0.12], [-0.92, 0.42], [-0.62, 0.84], [-0.2, 1], [0.24, 0.98], [0.64, 0.8], [0.92, 0.4], [1, -0.12]],
    p = [],
    at = (i, j) => {
      const a = (i / n) * TAU,
        [u, h] = P[j],
        c = ((i + 5) % 11) - 5,
        notch = Math.abs(c) < 1 ? 1 : Math.abs(c) < 2 ? 0.25 : 0,
        r = R * (1 + 0.115 * Math.cos(3 * (a - turn))) + u * wide * (1 + 0.16 * Math.cos(3 * (a - turn))) * (1 - 0.12 * notch),
        H = high * (h > 0 ? h * (1 - 0.6 * notch) * (1.22 - 0.02 * c * c) * (1 + 0.1 * Math.cos(3 * (a - turn))) : h)
      return [EAR[0] + H, EAR[1] + shift[0] + r * Math.cos(a), EAR[2] + shift[1] + r * Math.sin(a)]
    }
  for (let i = 0; i < n; i++) for (let j = 0; j < P.length - 1; j++) p.push(...at(i, j), ...at(i + 1, j + 1), ...at(i + 1, j), ...at(i, j), ...at(i, j + 1), ...at(i + 1, j + 1))
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(p, 3))
}
/** One arm of the rib branch, with a knuckle at its root. */
function arm(s, pts, r0, r1) {
  s.add('stone', tube(pts, t => r0 + (r1 - r0) * t ** 0.8 + 0.18 * r0 * Math.exp(-(((t - 0.02) / 0.05) ** 2)) + 0.06 * r0 * Math.sin(t * 40), {n: 6, steps: 4 * (pts.length - 1) + 1}), {smooth: 50, ...BONE})
}
export function build() {
  const s = new Set3('westwall'),
    dice = random(911)
  // ---------------------------------------------------------------- the beds
  const wave = (z, y) => 0.13 * Math.sin(z * 0.95 + 0.5 + y * 0.5) + 0.075 * Math.sin(z * 2.1 + y * 1.3) + 0.035 * Math.sin(z * 4.7 + y * 3),
    flat = y => Math.min(1, Math.max(0, (y - 0.5) / 0.7)) * Math.min(1, Math.max(0, (4.35 - y) / 0.6))
  const skins = []
  const total = BEDS.reduce((a, b) => a + b[1], 0)
  let y = 0.5
  BEDS.forEach(([color, h, x, nose], j) => {
    const a = y,
      b = y + (h * 3.68) / total,
      border = q => z => q + wave(z, q) * flat(q)
    const g = bed({z0: -0.95, z1: -9.55, lo: border(a), hi: border(b), front: z => x + 0.045 * Math.sin(z * 1.7 + j * 2.1) - 0.2 * (1 - T.MathUtils.smoothstep(Math.hypot(z - EAR[2], (y + b) / 2 + wave(z, (y + b) / 2) - EAR[1]), 1.45, 1.8)), // they stand back behind the ring around the ear bone
      back: -9.98, seed: 20 + j * 3, nose, rough: h < 0.12 ? 0.012 : 0.042, jump: h < 0.12 ? 0.015 : 0.04, long: h < 0.2 ? [0.7, 1.6] : [1.2, 2.6], step: h < 0.2 ? 0.46 : 0.42})
    skins.push(g)
    s.add('stone', g, ROCK[color])
    y = b
  })
  s.add('stone', block(0.2, 3.9, 8.3, 0.02), {at: [-9.98, 2.35, -5.25], ...ROCK.violet})
  // the split rock around the ear bone: one more bed, bent into a ring
  for (const [r0, h, x, look, seed] of [[0.99, 0.46, -9.35, 'plum', 7], [1.38, 0.3, -9.4, 'violet', 9]]) {
    const g = bed({z0: 1.25 * TAU, z1: 0, lo: () => 0, hi: z => h + 0.07 * Math.sin(z * 3.1 + seed) + 0.05 * Math.sin(z * 1.2), front: z => x + 0.02 * Math.sin(z * 2.3), back: -9.8, seed, nose: 0.12, rough: 0.035, jump: 0.03, long: [0.7, 1.5], step: 0.3})
    const P = g.attributes.position
    for (let i = 0; i < P.count; i++) {
      const a = P.getZ(i) / 1.25,
        r = r0 + P.getY(i)
      P.setXYZ(i, P.getX(i), EAR[1] + r * Math.cos(a), EAR[2] + r * Math.sin(a))
    }
    skins.push(g)
    s.add('stone', g, ROCK[look])
  }
  const front = touch(skins)
  // seams of glittering crystal in two cracks
  for (const [q, k0, n] of [[1.44, 0, 34], [2.42, 1, 22]])
    for (let i = 0; i < n; i++) {
      const z = -1.15 - (i * 8.2) / n - 0.16 * dice(),
        yy = 0.5 + q * (3.68 / total) + wave(z, 0.5 + q * (3.68 / total))
      if (Math.hypot(z - EAR[2], yy - EAR[1]) < 1.65 || (i + 2) % 7 < 2) continue
      s.add('crystal', shard(0.05 + 0.09 * dice() ** 2, 0.017 + 0.016 * dice(), i), {at: [front(yy, z, -9.5) - 0.02, yy, z], turn: [0.9 * (dice() - 0.5), 0, -0.8 - 0.6 * dice()], ...((i + k0) % 3 ? ICE_GEM : AMETHYST)})
    }

  // ---------------------------------------------------------------- the ear bone
  s.add('stone', turned([[1.16, 0], [1.1, 0.1], [0, 0.1]], 26), {at: [-9.62, EAR[1], EAR[2]], turn: [0, 0, -PI / 2], smooth: 0, ...ROCK.violet})
  s.add('bone', earRing(0.87, 0.215, 0.2, [0, 0], 0.5), {smooth: 34, ...EAR_BONE})
  s.add('bone', earRing(0.49, 0.13, 0.25, [-0.03, 0.05], 0.5), {smooth: 34, ...EAR_BONE})
  // marrow has grown through the notches between the rings
  for (let i = 0; i < 9; i++) {
    const a = ((i * 11 + 6) / 99) * TAU,
      at = r => [EAR[0] + 0.04, EAR[1] - 0.015 + r * Math.cos(a), EAR[2] + 0.025 + r * Math.sin(a)]
    s.add('crystal', shard(0.17 + 0.05 * (i % 3), 0.035, i), {at: at(0.69), turn: [a + 0.5, 0, -0.9], ...MARROW, k: [0.9, 1, 1], wear: 0})
    if (i % 3 === 1) s.add('crystal', shard(0.24, 0.045, i + 20), {at: at(0.98), turn: [a, 0, -0.5], ...MARROW, k: [0.9, 1, 1], wear: 0})
  }
  // the marrow, a cut gem as large as a head, and the splinters around it
  s.add('crystal', hull(Array.from({length: 26}, (_, i) => {
    const u = 1 - ((i + 0.5) / 26) * 2,
      a = i * 2.4,
      k = Math.sqrt(1 - u * u)
    return [0.26 * k * Math.cos(a), 0.3 * u, 0.3 * k * Math.sin(a)]
  })), {at: [EAR[0] + 0.02, EAR[1] - 0.045, EAR[2] + 0.07], ...MARROW, k: [0.9, 1, 1], wear: 0})
  // two steel straps hold it: the crew does not trust old glue
  for (const a of [0.9, 3.7]) {
    const c = [EAR[0], EAR[1] + 0.87 * Math.cos(a), EAR[2] + 0.87 * Math.sin(a)],
      M = new T.Matrix4().makeRotationX(a).setPosition(...c)
    s.add('steel', tube([[-0.1, 0.3, 0], [0.13, 0.27, 0], [0.245, 0.1, 0], [0.25, -0.1, 0], [0.15, -0.27, 0], [0.02, -0.29, 0]].map(q => q), 0.022, {n: 6, steps: 16}), {matrix: M, smooth: 60, ...IRON})
    s.add('brass', turned([[0.05, 0], [0.05, 0.02], [0.03, 0.04], [0, 0.045]], 8), {at: [0.255, 0, 0], turn: [0, 0, -PI / 2], matrix: M, smooth: 60, ...BRASS})
  }

  // ---------------------------------------------------------------- the rib branch
  const spine = [[-9.42, 1.36, -5.95], [-9.36, 1.72, -6.55], [-9.34, 2.16, -7.3], [-9.32, 2.45, -8.0], [-9.31, 2.55, -8.65], [-9.3, 2.42, -9.4]]
  arm(s, spine, 0.1, 0.02)
  const curve = new T.CatmullRomCurve3(spine.map(q => new T.Vector3(...q)), false, 'centripetal')
  const prong = (t, h, lean, r, fork) => {
    const q = curve.getPointAt(t),
      p = [q.x + 0.02, q.y, q.z],
      m = [p[0] + 0.02, p[1] + h * 0.5, p[2] - lean * 0.35],
      e = [p[0] + 0.03, p[1] + h, p[2] - lean]
    arm(s, [p, m, e], r, r * 0.42)
    if (fork) {
      arm(s, [m, [m[0] + 0.03, m[1] + h * 0.22, m[2] + 0.1], [m[0] + 0.03, m[1] + h * 0.52, m[2] + 0.13]], r * 0.7, r * 0.3)
      s.add('crystal', shard(0.09, 0.02, 3), {at: [m[0] + 0.03, m[1] + h * 0.5, m[2] + 0.13], ...MARROW, k: [0.9, 1, 1], wear: 0})
    }
    s.add('crystal', shard(0.11, r * 0.5, 5), {at: [e[0], e[1] - 0.02, e[2]], turn: [-0.3, 0, 0], ...MARROW, k: [0.9, 1, 1], wear: 0})
  }
  ;[[0.12, 0.5, 0.18, 0.05, 1], [0.24, 0.56, 0.24, 0.05, 0], [0.36, 0.58, 0.26, 0.048, 1], [0.48, 0.5, 0.26, 0.043, 0], [0.59, 0.44, 0.28, 0.038, 1], [0.69, 0.34, 0.24, 0.032, 0], [0.78, 0.27, 0.22, 0.027, 0], [0.87, 0.2, 0.18, 0.022, 0]].forEach(q => prong(...q))
  for (const t of [0.3, 0.44, 0.56, 0.67, 0.77]) {
    const q = curve.getPointAt(t)
    arm(s, [[q.x, q.y, q.z], [q.x + 0.02, q.y - 0.1, q.z - 0.06], [q.x + 0.01, q.y - 0.18 - 0.1 * (0.8 - t), q.z - 0.14]], 0.032, 0.012)
  }

  // ---------------------------------------------------------------- seal bones, half sunk in the rock
  for (const [yy, z, r, t] of [[3.56, -6.13, 0.15, 0.4], [2.72, -6.36, 0.13, 1.3], [3.16, -7.55, 0.12, 2.2], [1.72, -2.3, 0.17, 0.9], [3.05, -2.75, 0.13, 0.2]]) {
    s.add('stone', seal(r), {at: [Math.max(...[[0, 0], [0.7, 0.4], [0.7, -0.4], [-0.7, 0.4], [-0.7, -0.4]].map(([a, b]) => front(yy + a * r, z + b * r, -9.5))) - 0.02, yy, z], turn: [0, PI / 2, t], smooth: 34, ...BONE})
  }

  // ---------------------------------------------------------------- the curb and what grows on it
  s.add('enamel', block(0.24, 0.4, 8.6, 0.02), {at: [-9.65, 0.27, -5.25], ...BLUE})
  s.add('steel', block(0.3, 0.09, 8.62, 0.02), {at: [-9.655, 0.045, -5.25], along: 'z', ...IRON})
  for (let i = 0; i < 4; i++) s.add('wood', block(0.36, 0.065, 2.14, 0.014), {at: [-9.66, 0.505, -2.02 - i * 2.153], along: 'z', ...TIMBER})
  const stripe = slab([[-0.17, -0.18], [0.02, -0.18], [0.17, 0.18], [-0.02, 0.18]], 0.012, 0.003)
  for (let z = -1.6; z > -9.4; z -= 1.85) {
    s.add('enamel', stripe, {at: [-9.534, 0.275, z], turn: [0, PI / 2, 0], ...HAZARD})
    if (z > -9) s.add('brass', turned([[0.045, 0], [0.045, 0.012], [0.03, 0.03], [0, 0.036]], 10), {at: [-9.535, 0.3, z - 0.92], turn: [0, 0, -PI / 2], smooth: 60, ...BRASS})
  }
  s.add('stone', boulder(0.62, 0.42, 1.25, 5), {at: [-9.48, 0.6, -5.75], ...ROCK.pale})
  s.add('stone', boulder(0.34, 0.26, 0.5, 9), {at: [-9.46, 0.58, -6.42], turn: [0, 0.4, 0], ...ROCK.pale})
  const gems = [AMETHYST, ICE_GEM]
  cluster(s, [-9.42, 0.62, -5.72], [[0, 0.06, 0.86, 0.105, 0.05, 0.08], [0.02, 0.27, 0.55, 0.075, 0.12, 0.3], [0.04, -0.24, 0.68, 0.09, 0.12, -0.36, 1], [0.08, -0.08, 0.34, 0.07, 0.3, -0.1], [0.09, 0.14, 0.28, 0.055, 0.35, 0.3], [0.03, -0.44, 0.4, 0.06, 0.1, -0.6], [-0.03, 0.4, 0.26, 0.045, 0.1, 0.65, 1]], gems)
  cluster(s, [-9.44, 0.52, -1.95], [[0, 0, 0.42, 0.06, 0.1, 0.1, 1], [0.03, 0.15, 0.28, 0.045, 0.1, 0.4], [0.02, -0.13, 0.32, 0.05, 0.1, -0.35], [0.06, -0.24, 0.17, 0.035, 0.2, -0.6, 1]], gems)
  cluster(s, [-9.44, 0.52, -8.1], [[0, 0, 0.38, 0.06, 0.12, -0.1], [0.03, 0.14, 0.24, 0.045, 0.2, 0.4, 1], [0.03, -0.14, 0.27, 0.045, 0.1, -0.45]], gems)
  for (const [z, w, k] of [[-3.0, 0.4, 'violet'], [-3.45, 0.26, 'teal'], [-7.3, 0.34, 'plum'], [-8.65, 0.44, 'violet'], [-1.35, 0.28, 'red']]) s.add('stone', boulder(0.32, w * 0.62, w * 1.1, Math.round(z * -10)), {at: [-9.52, 0.53 + w * 0.22, z], turn: [0, 0.3, 0], ...ROCK[k]})

  // ---------------------------------------------------------------- the beam, its pipe and four bell lamps
  s.add('enamel', block(0.13, 0.28, 8.7, 0.012), {at: [-9.6, 4.25, -5.25], ...BLUE})
  for (const yy of [4.092, 4.408]) s.add('enamel', block(0.28, 0.046, 8.74, 0.012), {at: [-9.6, yy, -5.25], ...BLUE})
  for (let z = -1.4; z > -9.4; z -= 1.1) s.add('brass', turned([[0.04, 0], [0.04, 0.01], [0.026, 0.028], [0, 0.033]], 9), {at: [-9.536, 4.25, z], turn: [0, 0, -PI / 2], smooth: 60, ...BRASS})
  s.add('brass', tube([[-9.4, 4.03, -0.95], [-9.4, 4.03, -5], [-9.4, 4.03, -9.5]], 0.032, {n: 8, steps: 10}), {smooth: 60, ...BRASS})
  for (const z of [-1.0, -3.7, -5.75, -7.5, -9.45]) {
    s.add('brass', turned([[0.032, -0.06], [0.047, -0.06], [0.047, 0.06], [0.032, 0.06]], 10), {at: [-9.4, 4.03, z], turn: [PI / 2, 0, 0], smooth: 60, ...BRASS})
    s.add('steel', block(0.05, 0.1, 0.05, 0.01), {at: [-9.44, 4.07, z], ...IRON})
  }
  for (const z of [-2.6, -4.85, -6.6, -8.4]) {
    bell(s, [-8.95, 3.82, z], {R: 0.36, arm: [[-9.4, 4.03, z + 0.34], [-9.3, 4.0, z + 0.34], [-9.2, 4.1, z + 0.28], [-9.16, 4.27, z + 0.16], [-9.06, 4.31, z + 0.04], [-8.96, 4.3, z]]})
    s.add('brass', turned([[0.05, -0.03], [0.055, 0], [0.05, 0.03]], 10), {at: [-9.4, 4.03, z + 0.34], turn: [PI / 2, 0, 0], smooth: 60, ...BRASS})
  }
  // two hooks between them, with a coil of wire and a brush on a loop
  for (const z of [-3.75, -7.55]) s.add('brass', tube([[-9.4, 4.0, z], [-9.34, 3.93, z], [-9.28, 3.82, z], [-9.2, 3.8, z], [-9.16, 3.88, z]], 0.014, {n: 6, steps: 14}), {smooth: 60, ...BRASS})
  for (const o of [0, 0.02, -0.02]) s.add('steel', ring(0.13 - o, 0.009, {n: 18, m: 5}), {at: [-9.22 + o, 3.69, -3.75], turn: [0, 0.2 + o * 6, 0], smooth: 60, ...IRON})
  return {group: s.finish()}
}
