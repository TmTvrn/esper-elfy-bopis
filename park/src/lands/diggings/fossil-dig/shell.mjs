// Floor, cart track, muddy tracks and the gantry to the Relay Works.
// The floor is eight by eight burnished slabs with thin brass seams, a diamond plate at every crossing. All of it is flush: carts drive here.
import {Set3, T, block, tube, turned, ring, slab, hull, PI, TAU} from '../../../style/pbr/kit.mjs'
import {BLUE, HAZARD, TRUSS, BRASS, IRON, FLOOR, FLOOR_B, TIMBER, BONE, LEATHER, AMETHYST, ICE_GEM, DARK_WOOD, CASE, GOO, TOOTH} from './looks.mjs'
import {plaque, random} from './rocks.mjs'
import {bell, HOOD} from './lamps.mjs'
export const ready = true
/** The middle of the ore-cart track: [how far from x -1.4 to either side, z]. */
const RAILS = [[3.17, 1.64], [3.17, -3.9], [3.3, -4.5], [3.64, -5.02], [5.3, -6.2], [5.66, -6.64], [5.84, -7.2], [5.84, -8.8]]
const MUD = {a: '#42211e', b: '#241014', c: '#5c3228', rough: 0.6, wear: 0} // stone: wet clay in the prints
const MUD_RIM = {a: '#74443e', b: '#4a2824', c: '#8c5a4c', rough: 0.6, wear: 0} // stone: what the foot pushed up
const flat = list => new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(list, 3))

/** A flat band beside a path on the floor: d0 and d1 are its edges to the right of the path, y its top. */
function band(path, d0, d1, y) {
  const p = [],
    side = path.map(([x, z], i) => {
      const [a, b] = [path[Math.max(0, i - 1)], path[Math.min(path.length - 1, i + 1)]],
        l = Math.hypot(b[0] - a[0], b[1] - a[1])
      return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]
    }),
    at = (i, d, h) => [path[i][0] + side[i][0] * d, h, path[i][1] + side[i][1] * d]
  for (let i = 0; i < path.length - 1; i++)
    for (const [a, b, ya, yb] of [[d0, d0 + 0.003, 0, y], [d0 + 0.003, d1 - 0.003, y, y], [d1 - 0.003, d1, y, 0]]) {
      const [A, B, C, D] = [at(i, a, ya), at(i, b, yb), at(i + 1, b, yb), at(i + 1, a, ya)]
      p.push(...A, ...B, ...C, ...A, ...C, ...D)
    }
  const g = flat(p)
  // make sure the top looks up
  const up = new T.Vector3().fromArray(p, 21).sub(new T.Vector3().fromArray(p, 18)).cross(new T.Vector3().fromArray(p, 24).sub(new T.Vector3().fromArray(p, 18))).y
  if (up < 0) {
    const P = g.attributes.position.array
    for (let i = 0; i < P.length; i += 9) for (let k = 0; k < 3; k++) [P[i + 3 + k], P[i + 6 + k]] = [P[i + 6 + k], P[i + 3 + k]]
  }
  return g
}
/** One dent of a print in wet clay: a sunk dark drop with a raised lip. It lies at y 0.0125 to 0.0165. */
function dent(s, x, z, w, d, turn, tip = 0) {
  const n = 8,
    out = Array.from({length: n}, (_, i) => {
      const a = (i / n) * TAU,
        u = Math.cos(a) * w * (1 - tip * 0.45 * Math.sin(a)) * (1 + 0.05 * Math.sin(a * 5 + x * 30)),
        v = Math.sin(a) * d
      return [x + u * Math.cos(turn) + v * Math.sin(turn), z - u * Math.sin(turn) + v * Math.cos(turn), u, v]
    }),
    at = (i, k, y) => {
      const [px, pz] = out[i % n]
      return [x + (px - x) * k, y, z + (pz - z) * k]
    },
    mud = [],
    lip = []
  for (let i = 0; i < n; i++) {
    mud.push(...[x, 0.0128, z], ...at(i + 1, 1, 0.0135), ...at(i, 1, 0.0135))
    const k = 1 + 0.012 / Math.max(w, d)
    lip.push(...at(i, 0.97, 0.0135), ...at(i + 1, 0.97, 0.0135), ...at(i + 1, k, 0.017), ...at(i, 0.97, 0.0135), ...at(i + 1, k, 0.017), ...at(i, k, 0.017))
    lip.push(...at(i, k, 0.017), ...at(i + 1, k, 0.017), ...at(i + 1, k + 0.18, 0.0122), ...at(i, k, 0.017), ...at(i + 1, k + 0.18, 0.0122), ...at(i, k + 0.18, 0.0122))
  }
  s.add('stone', flat(mud), {smooth: 60, ...MUD})
  s.add('stone', flat(lip), {smooth: 70, ...MUD_RIM})
}
/** The middle of both tracks as points, to keep feet off the sleepers. */
const TRACK = [-1, 1].flatMap(side => new T.CatmullRomCurve3(RAILS.map(([w, z]) => new T.Vector3(-1.4 + side * w, 0, z)), false, 'centripetal').getSpacedPoints(60))
/** Six kinds of guests who walked here before you. Each is a list of dents [x, z, wide, deep, turn, tip] for a foot of size 1. */
const FEET = {
  // a round pad with three drops that run around it, one after the other like a wheel: no paw and no claw has that
  drops: [[0, 0, 0.22, 0.22, 0], ...[0, 1, 2].map(i => { const a = 0.5 + (i * TAU) / 3; return [0.56 * Math.sin(a), 0.56 * Math.cos(a), 0.15, 0.3, a + PI / 2 - 0.25, 0.9] })],
  crescents: [[-0.26, 0, 0.16, 0.5, 0.18, 0.6], [0.26, 0, 0.16, 0.5, -0.18, 0.6]],
  dots: [[-0.72, 0.16, 0.13, 0.15, 0], [-0.37, -0.06, 0.15, 0.17, 0], [0, -0.14, 0.17, 0.19, 0], [0.37, -0.06, 0.15, 0.17, 0], [0.72, 0.16, 0.13, 0.15, 0]],
  slit: [[-0.24, 0.1, 0.2, 0.46, 0.35, 1], [0.24, 0.1, 0.2, 0.46, -0.35, 1]],
  comb: [[-0.5, 0, 0.1, 0.34, 0], [-0.25, 0, 0.1, 0.42, 0], [0, 0, 0.1, 0.46, 0], [0.25, 0, 0.1, 0.42, 0], [0.5, 0, 0.1, 0.34, 0]],
  pairs: [[-0.2, -0.1, 0.16, 0.24, 0.1], [0.2, 0.1, 0.16, 0.24, 0.1]],
}
/** A trail along points: left and right foot in turn. */
function trail(s, kind, points, step, size, wide) {
  const c = new T.CatmullRomCurve3(points.map(([x, z]) => new T.Vector3(x, 0, z))),
    n = Math.round(c.getLength() / step)
  for (let i = 0; i <= n; i++) {
    const p = c.getPointAt(i / n),
      t = c.getTangentAt(i / n),
      a = Math.atan2(-t.x, -t.z),
      o = (i % 2 ? 1 : -1) * wide,
      [x, z] = [p.x + o * Math.cos(a), p.z - o * Math.sin(a)]
    if (TRACK.some(q => Math.hypot(q.x - x, q.z - z) < 0.24 + size * 0.75)) continue
    for (const [u, v, w, d, r, tip] of FEET[kind]) dent(s, x + size * (u * Math.cos(a) + v * Math.sin(a)), z + size * (-u * Math.sin(a) + v * Math.cos(a)), w * size, d * size, a + r, -(tip || 0))
  }
}
const RIVET = turned([[0.034, 0], [0.034, 0.008], [0.02, 0.024], [0, 0.028]], 9)
/** A rivet with its washer on a face that looks to +z. */
const rivet = (s, at, size = 1) => s.add('brass', RIVET, {at, turn: [PI / 2, 0, 0], size, smooth: 60, ...BRASS})

/** A helmet for a head with three lobes: three domes that run into each other, three ribs, a brim, a lamp in front. */
function helmet(s, [x, y, z], look, turn) {
  const n = 24,
    rows = [[1, 0], [1.0, 0.18], [0.93, 0.44], [0.76, 0.72], [0.45, 0.92], [0, 1]],
    p = [],
    R = 0.18,
    at = (i, j) => {
      const a = (i / n) * TAU,
        [k, h] = rows[j],
        lobe = 1 + 0.16 * Math.pow(Math.abs(Math.cos(1.5 * a)), 1.5) - 0.06
      return [Math.sin(a) * R * k * lobe, h * 0.25 * (0.94 + 0.1 * lobe * k), Math.cos(a) * R * k * lobe]
    }
  for (let i = 0; i < n; i++)
    for (let j = 0; j < rows.length - 1; j++) {
      p.push(...at(i, j), ...at(i + 1, j), ...at(i + 1, j + 1))
      if (j < rows.length - 2) p.push(...at(i, j), ...at(i + 1, j + 1), ...at(i, j + 1))
    }
  const o = {at: [x, y, z], turn: [0.12, turn, 0], smooth: 60, ...look}
  s.add('enamel', flat(p), o)
  const brim = Array.from({length: 20}, (_, i) => {
    const a = (i / 20) * TAU,
      r = R * (1.16 + 0.16 * Math.pow(Math.abs(Math.cos(1.5 * a)), 1.5) + 0.12 * Math.max(0, Math.cos(a)))
    return [Math.sin(a) * r, Math.cos(a) * r]
  })
  s.add('enamel', slab(brim, 0.016, 0.005), {...o, turn: [0.12 - PI / 2, turn, 0], smooth: 0})
  const M = new T.Matrix4().makeRotationFromEuler(new T.Euler(0.12, turn, 0, 'YXZ')).setPosition(x, y, z)
  for (const k of [0, 1, 2]) {
    const a = (k / 3) * TAU
    s.add('enamel', tube([1, 2, 3, 4, 5].map(j => {
      const q = at((a / TAU) * n, j)
      return [q[0] * 1.02, q[1] + 0.004, q[2] * 1.02]
    }), 0.012, {n: 5, steps: 8}), {matrix: M, smooth: 60, ...look})
  }
  s.add('brass', turned([[0.05, 0], [0.05, 0.03], [0.042, 0.038], [0.03, 0.03], [0, 0.03]], 12), {at: [0, 0.075, R * 1.07], turn: [PI / 2, 0, 0], matrix: M, smooth: 60, ...BRASS})
  s.add('glass', turned([[0.034, 0.03], [0.02, 0.045], [0, 0.05]], 10), {at: [0, 0.075, R * 1.07], turn: [PI / 2, 0, 0], matrix: M, smooth: 60, a: '#ffe9b0', k: [0.4]})
  // strap and the hook it hangs from
  s.add('vinyl', tube([[-R * 0.95, 0.0, 0], [-R * 0.6, -0.1, 0.02], [0, -0.135, 0.03], [R * 0.6, -0.1, 0.02], [R * 0.95, 0.0, 0]], 0.009, {n: 5, steps: 10}), {matrix: M, smooth: 60, ...LEATHER})
  s.add('brass', tube([[x, y + 0.24, z], [x, y + 0.36, z], [x + 0.045, y + 0.43, z], [x, y + 0.5, z], [x, y + 0.7, z]], 0.011, {n: 6, steps: 14}), {smooth: 60, ...BRASS})
}
export function build() {
  const s = new Set3('shell'),
    dice = random(431)
  // ---------------------------------------------------------------- floor
  const X0 = -8.4,
    Z0 = 3,
    W = 1.75,
    D = 1.625
  for (let j = 1; j < 8; j++) s.add('stone', block(1.08, 0.03, D - 0.02, 0.007), {at: [X0 - 0.55, -0.0045, Z0 - (j + 0.5) * D], ...(j % 3 ? FLOOR : FLOOR_B)}) // the narrow row along the west curb
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 8; j++) {
      const lift = 0.0025 * dice()
      s.add('stone', plaque(W - 0.02, 0.03, D - 0.02, 0.007), {at: [X0 + (i + 0.5) * W, -0.0055 + lift, Z0 - (j + 0.5) * D], ...((i * 3 + j * 7) % 4 === 2 ? FLOOR_B : FLOOR)})
    }
  // seams, a piece for each slab: one bar right through the room is so thin and long that its mirror picture breaks
  const seam = (x0, z0, x1, z1) => {
    const o = 0.0055,
      [a, b] = x0 === x1 ? [o, 0] : [0, o]
    s.add('brass', flat([[x0 - a, 0.007, z0 - b], [x0 - a, 0.007, z1 + b], [x1 + a, 0.007, z1 + b], [x0 - a, 0.007, z0 - b], [x1 + a, 0.007, z1 + b], [x1 + a, 0.007, z0 - b]].flat()), {...BRASS, rough: 0.42})
  }
  for (let i = 0; i <= 8; i++)
    for (let j = 0; j < 8; j++) {
      seam(X0 + i * W, Z0 - (j + 1) * D, X0 + i * W, Z0 - j * D)
      seam(X0 + j * W, Z0 - i * D, X0 + (j + 1) * W, Z0 - i * D)
    }
  for (let i = 1; i < 8; i++)
    for (let j = 1; j < 8; j++) {
      const at = [X0 + i * W, 0.004, Z0 - j * D]
      s.add('brass', turned([[0.075, 0], [0.07, 0.0105], [0, 0.0105]], 4), {at, ...BRASS, rough: 0.42})
      s.add('steel', turned([[0.024, 0.009], [0.018, 0.0135], [0, 0.0145]], 8), {at, smooth: 60, ...IRON})
    }

  // ---------------------------------------------------------------- the ore-cart track, let into the floor
  for (const side of [-1, 1]) {
    const mid = new T.CatmullRomCurve3(RAILS.map(([w, z]) => new T.Vector3(-1.4 + side * w, 0, z)), false, 'centripetal'),
      long = mid.getLength(),
      path = mid.getSpacedPoints(44).map(p => [p.x, p.z])
    for (const o of [-1, 1]) {
      s.add('steel', band(path, o * 0.19 - 0.02, o * 0.19 + 0.02, 0.0185), {...IRON, a: '#8a8494', rough: 0.3})
      s.add('brass', band(path, o * 0.215 - 0.008, o * 0.215 + 0.008, 0.017), {...BRASS, rough: 0.36})
    }
    s.add('wood', band(path, -0.17, 0.17, 0.0125), {a: '#3a2024', b: '#1c1014', c: '#4a3030', wear: 0.2}) // the dark bed under the sleepers
    const n = Math.floor(long / 0.215)
    for (let i = 0; i < n; i++) {
      const p = mid.getPointAt((i + 0.5) / n),
        t = mid.getTangentAt((i + 0.5) / n)
      s.add('wood', plaque(0.33 + 0.012 * dice(), 0.014, 0.19, 0.004), {at: [p.x, 0.0078 + 0.0015 * dice(), p.z], turn: [0, Math.atan2(t.x, t.z) + 0.02 * (dice() - 0.5), 0], a: '#6a4038', b: '#301a1c', c: '#8a6a60', wear: 0.4})
    }
    // the turntable where the carts are swung about
    const c = [-1.4 + side * 3.17, 0, 2.2]
    s.add('steel', turned([[0.56, 0.006], [0.55, 0.0165], [0, 0.0168]], 28), {at: c, along: 'uv', ...IRON, a: '#6c6674'})
    s.add('brass', turned([[0.6, 0.004], [0.595, 0.0175], [0.558, 0.0175], [0.55, 0.012]], 28), {at: c, ...BRASS, rough: 0.36})
    for (const o of [-0.19, 0.19]) s.add('brass', block(0.03, 0.012, 1.0, 0.003), {at: [c[0] + o, 0.0145, c[2]], along: 'z', ...BRASS, rough: 0.36})
    for (let k = 0; k < 8; k++) s.add('brass', turned([[0.02, 0], [0.014, 0.004], [0, 0.005]], 8), {at: [c[0] + 0.46 * Math.sin((k + 0.5) * TAU / 8), 0.0165, c[2] + 0.46 * Math.cos((k + 0.5) * TAU / 8)], smooth: 60, ...BRASS})
  }

  // ---------------------------------------------------------------- who came by: six kinds of tracks
  trail(s, 'drops', [[1.1, -4.6], [1.05, -3.4], [1.1, -2.2]], 0.7, 0.3, 0.1)
  // the freshest ones, on the way to the slide
  for (const [x, z, size, a] of [[1.62, -5.75, 0.4, 0.3], [1.9, -6.65, 0.36, -0.2], [1.62, -7.3, 0.36, 0.2], [1.95, -8.2, 0.36, -0.1], [-6.7, -5.9, 0.36, 2.6]])
    for (const [u, v, w, d, r, tip] of FEET.drops) dent(s, x + size * (u * Math.cos(a) + v * Math.sin(a)), z + size * (-u * Math.sin(a) + v * Math.cos(a)), w * size, d * size, a + r, -(tip || 0))
  trail(s, 'dots', [[0.6, -8.4], [0.75, -7.3], [0.9, -6.4], [0.98, -5.6]], 0.56, 0.2, 0.13)
  trail(s, 'crescents', [[-6.9, -7.0], [-6.1, -5.2], [-5.7, -3.8], [-5.6, -2.4]], 0.8, 0.36, 0.13)
  trail(s, 'pairs', [[-4.4, -7.4], [-4.9, -5.6], [-5.6, -4.2], [-5.7, -2.6]], 0.5, 0.21, 0.1)
  trail(s, 'comb', [[-7.6, -4.4], [-7.4, -3.2], [-7.7, -2.2]], 0.56, 0.24, 0.16)
  trail(s, 'slit', [[2.35, -4.2], [2.2, -3.4], [2.0, -2.6]], 0.5, 0.21, 0.11)

  // ---------------------------------------------------------------- the gantry
  const Z = -9.95,
    FACE = Z + 0.075
  s.add('enamel', block(15.1, 0.3, 0.13, 0.012), {at: [-2.01, 4.97, Z], ...BLUE})
  for (const y of [4.803, 5.137]) s.add('enamel', block(15.14, 0.046, 0.25, 0.012), {at: [-2.01, y, Z], ...BLUE})
  for (const x of [-7.75, -7.0, -5.5, -4.6, -3.7, -2.8, -1.9, -1.0, -0.1, 0.8, 1.7, 2.45, 3.8, 4.6]) rivet(s, [x, 4.97, FACE - 0.01])
  for (const x of [-7.22, -5.35, -2.9, -0.7, 1.4, 2.55, 3.84, 4.9]) s.add('enamel', block(0.07, 0.29, 0.22, 0.01), {at: [x, 4.97, Z], ...BLUE})
  // hazard stripes: painted plates, bent over the lower flange
  const stripe = slab([[-0.14, -0.14], [0.02, -0.14], [0.14, 0.14], [-0.02, 0.14]], 0.012, 0.003)
  for (const x of [-6.6, -6.25, -5.9, 2.8, 3.12, 3.44]) s.add('enamel', stripe, {at: [x, 4.97, FACE - 0.011], ...HAZARD})
  // teal truss
  for (const y of [4.4, 4.735]) s.add('enamel', block(15.1, 0.045, 0.07, 0.01), {at: [-2.01, y, Z - 0.02], ...TRUSS})
  for (let i = -3; i < 34; i++) {
    const x = -8.3 + i * 0.408
    for (const [a, b] of [[4.41, 4.725], [4.725, 4.41]]) {
      const x0 = x + (a > b ? 0.204 : 0)
      s.add('enamel', tube([[x0, a, Z - 0.02], [x0 + 0.204, b, Z - 0.02]], 0.016, {n: 4, straight: true}), TRUSS)
    }
  }
  // posts: a core between two flanges, with foot, brass cuff and head plate
  for (const x of [-7.22, -5.35, 2.55, 3.84, 4.9]) {
    const z = -9.9
    s.add('enamel', block(0.12, 4.75, 0.16, 0.01), {at: [x, 2.4, z], along: 'y', ...BLUE})
    for (const o of [-0.08, 0.08]) s.add('enamel', block(0.045, 4.72, 0.22, 0.01), {at: [x + o, 2.42, z], along: 'y', ...BLUE})
    s.add('steel', block(0.38, 0.03, 0.34, 0.008), {at: [x, 0.027, z], ...IRON})
    s.add('enamel', block(0.27, 0.16, 0.28, 0.02), {at: [x, 0.12, z], ...BLUE})
    for (const y of [2.3, 4.16]) {
      s.add('brass', block(0.262, 0.1, 0.278, 0.014), {at: [x, y, z], ...BRASS})
      for (const o of [-0.075, 0.075]) rivet(s, [x + o, y, z + 0.137], 0.55)
    }
    s.add('enamel', block(0.32, 0.05, 0.3, 0.012), {at: [x, 4.765, z], ...BLUE})
    // a knee to either side
    for (const k of [-1, 1]) s.add('enamel', hull([[0, 0, -0.02], [0, 0, 0.02], [0.34 * k, 0, -0.02], [0.34 * k, 0, 0.02], [0, -0.34, -0.02], [0, -0.34, 0.02], [0.34 * k, -0.05, -0.02], [0.34 * k, -0.05, 0.02], [0.05 * k, -0.34, -0.02], [0.05 * k, -0.34, 0.02]]), {at: [x + 0.09 * k, 4.38, z], ...TRUSS})
  }
  // a copper pipe under the truss with the crew's things on it, and two hooded lamps
  s.add('brass', tube([[-8.3, 4.18, -9.86], [-1.5, 4.2, -9.86], [5.4, 4.18, -9.86]], 0.028, {n: 8, steps: 8}), {smooth: 60, ...BRASS, a: '#c07848', wear: 0.5})
  for (const x of [-7.12, 2.32]) bell(s, [x, 3.38, Z], {R: 0.22, arm: [[x, 3.73, Z], [x, 4.0, Z], [x, 4.4, Z]]})
  helmet(s, [2.86, 3.5, -9.66], HAZARD, -0.35)
  helmet(s, [3.39, 3.48, -9.66], HAZARD, 0.25)
  helmet(s, [4.16, 3.48, -9.66], {...BONE, wear: 0.4, coat: 0.6, a: '#e6d2bc', b: '#6a5048', c: '#c8ac94', rough: 0.3}, -0.3)
  // small things on hooks: a crystal plumb, a trowel, a sieve, a coil
  const hook = (x, y1) => s.add('steel', tube([[x, 4.2, -9.83], [x, (4.2 + y1) / 2, -9.82], [x, y1, -9.82]], 0.006, {n: 4, steps: 4}), {smooth: 60, ...IRON})
  const plumb = hull([[0, -0.17, 0], ...[0, 1, 2, 3, 4].flatMap(k => [[0.035 * Math.sin(k * 1.257), 0.0, 0.035 * Math.cos(k * 1.257)], [0.024 * Math.sin(k * 1.257), 0.06, 0.024 * Math.cos(k * 1.257)]])])
  for (const [x, y, look] of [[-4.6, 3.92, AMETHYST], [-3.1, 3.98, ICE_GEM], [-0.2, 3.9, AMETHYST], [1.75, 3.96, ICE_GEM]]) {
    hook(x, y + 0.06)
    s.add('crystal', plumb, {at: [x, y, -9.82], ...look})
    s.add('brass', turned([[0.03, 0], [0.03, 0.018], [0.01, 0.034], [0, 0.034]], 8), {at: [x, y + 0.055, -9.82], smooth: 60, ...BRASS})
  }
  const trowel = slab([[0, -0.15], [0.05, -0.05], [0.055, 0.03], [0.02, 0.05], [-0.02, 0.05], [-0.055, 0.03], [-0.05, -0.05]], 0.012, 0.004)
  for (const [x, a] of [[-3.75, 0.1], [0.55, -0.12]]) {
    hook(x, 4.0)
    s.add('steel', trowel, {at: [x, 3.76, -9.825], turn: [0, 0, a], ...HOOD})
    s.add('wood', turned([[0.012, 0], [0.02, 0.03], [0.016, 0.1], [0.022, 0.13], [0, 0.14]], 8), {at: [x - 0.05 * a, 3.81, -9.82], turn: [0, 0, a], smooth: 60, ...TIMBER, along: 'y'})
  }
  for (const [x, R] of [[-1.9, 0.13], [-1.05, 0.1]]) {
    hook(x, 4.05)
    s.add('brass', ring(R, 0.016, {n: 18, m: 5}), {at: [x, 4.05 - R, -9.82], turn: [0, 0.2, 0], smooth: 60, ...BRASS})
    for (let k = -2; k <= 2; k++) s.add('steel', tube([[x + k * R * 0.38, 4.05 - R - Math.sqrt(1 - (k * 0.38) ** 2) * R, -9.82], [x + k * R * 0.38, 4.05 - R + Math.sqrt(1 - (k * 0.38) ** 2) * R, -9.82]], 0.004, {n: 4, straight: true}), IRON)
  }

  // the crew's wall over the way out to the Relay Works, from head height up: dark boards, two shelves of old finds, pipes with their gauges
  {
    const [x0, x1, y0, y1] = [-9.9, -4.5, 2.36, 4.78], n = 9, h = (y1 - y0) / n
    for (let i = 0; i < n; i++) s.add('wood', block(x1 - x0 + 0.05 * dice(), h + 0.012, 0.035, 0.008), {at: [(x0 + x1) / 2, y0 + (i + 0.5) * h, -10.07 + 0.016 * (i % 2)], ...DARK_WOOD})
    // and the same boards on behind the finds rack and the helmets, so that lamplight has something to fall on
    for (const [a, b, from] of [[-4.5, 2.42, -1], [2.42, 5.3, 0]]) for (let i = from; i < n; i++) s.add('wood', block(b - a + 0.05 * dice(), h + 0.012, 0.035, 0.008), {at: [(a + b) / 2, y0 + (i + 0.5) * h, -10.075 + 0.016 * (i % 2)], ...DARK_WOOD})
    for (const [y, a, b] of [[2.52, -7.1, -5.45], [3.12, -6.95, -5.45], [3.12, -9.2, -7.4], [2.52, -9.0, -7.4]]) {
      s.add('wood', block(b - a, 0.04, 0.26, 0.01), {at: [(a + b) / 2, y, -9.92], ...TIMBER})
      s.add('brass', block(b - a, 0.02, 0.012, 0.004), {at: [(a + b) / 2, y, -9.784], ...BRASS})
      for (const x of [a + 0.12, b - 0.12]) s.add('brass', tube([[x, y - 0.02, -9.82], [x, y - 0.1, -9.9], [x, y - 0.2, -10.03]], 0.012, {n: 5, steps: 5}), {smooth: 60, ...BRASS})
      for (let x = a + 0.13, k = Math.round(y * 10 - a); x < b - 0.1; k++) {
        const w = 0.1 + 0.05 * dice(), at = [x + w / 2, y + 0.02, -9.91]
        if (k % 3 === 0) {
          const H = 0.17 + 0.1 * dice()
          s.add('enamel', block(w * 1.2, H, 0.17, 0.012), {at: [at[0], at[1] + H / 2, at[2]], tint: ['#2f8a86', '#b8482e', '#6a4aa8', '#c08024'][k % 4], ...CASE})
          s.add('brass', block(w * 1.24, 0.018, 0.18, 0.004), {at: [at[0], at[1] + H * 0.72, at[2]], ...BRASS})
        } else {
          s.add('goo', turned([[0, 0.004], [w * 0.48, 0.004], [w * 0.5, 0.03], [w * 0.5, 0.15], [w * 0.34, 0.19], [0, 0.19]], 14), {at, smooth: 50, ...GOO[k % 4]})
          s.add('brass', turned([[w * 0.36, 0.18], [w * 0.4, 0.19], [w * 0.4, 0.225], [w * 0.3, 0.235], [0, 0.235]], 12), {at, smooth: 40, ...BRASS})
        }
        x += w * 1.25 + 0.06 + 0.05 * dice()
      }
    }
    const COPPER = {...BRASS, a: '#c07848', wear: 0.5}
    for (const [y, r] of [[3.72, 0.04], [3.9, 0.026], [2.84, 0.022]]) s.add('brass', tube([[x0, y, -9.97], [-6.4, y, -9.97], [x1, y, -9.97]], r, {n: 8, steps: 6}), {smooth: 60, ...COPPER})
    for (const x of [-7.9, -6.55, -5.75, -4.8]) {
      s.add('brass', turned([[0.04, -0.05], [0.062, -0.045], [0.062, 0.045], [0.04, 0.05]], 12), {at: [x, 3.72, -9.97], turn: [0, 0, PI / 2], smooth: 40, ...BRASS})
      s.add('brass', tube([[x, 3.72, -9.97], [x, 4.4, -9.98]], 0.02, {n: 6, straight: true}), {smooth: 60, ...COPPER})
    }
    // a hand wheel and two dials without a word on them
    s.add('brass', ring(0.12, 0.016, {n: 22, m: 6}), {at: [-7.62, 3.72, -9.84], smooth: 60, ...BRASS})
    for (let k = 0; k < 5; k++) s.add('brass', tube([[-7.62, 3.72, -9.86], [-7.62 + 0.12 * Math.sin(k * 1.257), 3.72 + 0.12 * Math.cos(k * 1.257), -9.84]], 0.009, {n: 5, straight: true}), BRASS)
    for (const [x, y, R] of [[-6.15, 3.98, 0.17], [-5.0, 3.35, 0.2]]) {
      s.add('brass', turned([[0, 0], [R, 0], [R * 1.08, 0.02], [R * 1.08, 0.06], [R * 0.94, 0.075], [R * 0.9, 0.05], [0, 0.05]], 26).rotateX(PI / 2), {at: [x, y, -9.98], smooth: 40, ...BRASS})
      s.add('ivory', turned([[R * 0.88, 0], [R * 0.86, 0.006], [0, 0.006]], 24).rotateX(PI / 2), {at: [x, y, -9.93], ...TOOTH, smooth: 30})
      for (let k = 0; k < 7; k++) s.add('vinyl', block(0.012, R * 0.16, 0.006, 0.002), {at: [x + R * 0.68 * Math.sin(k * 0.7 - 2.1), y + R * 0.68 * Math.cos(k * 0.7 - 2.1), -9.921], turn: [0, 0, 2.1 - k * 0.7], ...LEATHER})
      s.add('vinyl', block(0.016, R * 0.7, 0.008, 0.003), {at: [x + 0.03, y + 0.03, -9.917], turn: [0, 0, -0.8], ...LEATHER})
    }
  }

  // ---------------------------------------------------------------- the golden spot rail under the tent
  s.add('brass', tube([[-5.6, 5.0, -5.25], [-1.6, 4.985, -5.25], [2.4, 5.0, -5.25]], 0.022, {n: 6, steps: 4}), {smooth: 60, ...BRASS})
  for (const x of [-5.5, -2.9, -0.2, 2.3]) s.add('steel', tube([[x, 5.0, -5.25], [x, 5.5, -5.25]], 0.008, {n: 5, straight: true}), {smooth: 60, ...IRON})
  for (const [x, a] of [[-4.8, 0.5], [-3.1, 0.2], [-0.9, -0.3], [0.8, -0.6]]) {
    s.add('brass', block(0.06, 0.07, 0.06, 0.012), {at: [x, 4.99, -5.25], ...BRASS})
    s.add('steel', turned([[0.03, 0.12], [0.05, 0.1], [0.055, 0], [0.066, -0.05], [0.058, -0.05], [0.045, 0.02], [0, 0.03]], 12), {at: [x + 0.03 * a, 4.89, -5.2], turn: [-0.5, a, 0], smooth: 60, ...HOOD})
  }
  return {group: s.finish()}
}
