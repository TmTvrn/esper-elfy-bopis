// What stands on the roof of the wall shelf and hangs on the wall above it: the stacking-cup tower, the spiral sign, two glass floats
// in nets, two pots with hollow arms, and the chain of brass rings behind them all. Far from the guest, so big cut edges and no fine work.
import {T, V, turned, slab, tube, ring, ball, block, warp, PI, TAU} from '../../../../style/pbr/kit.mjs'
import {plip} from '../plip.mjs'
import {LOOK} from './looks.mjs'

const ROOF = 2.095,
  Z = -11.31
const CORAL = {a: '#e8743f', b: '#8f4228', c: '#c4582c', wear: 0.18},
  RED = {a: '#d8472f', b: '#80281c', c: '#ac3020', wear: 0.18},
  TEAL = {a: '#52c4bc', b: '#24808a', c: '#c4efe6', wear: 0.15},
  ARM = {a: '#f4705c', smooth: 40, wear: 0, scale: 0.45}, // the same as the coral Plip, so they are one mesh
  GLOW = {a: '#ff7a58', b: '#a83c30', c: '#ffc9a0', k: [0.45]}

function tower(s) {
  const x = -1.35,
    put = (material, look, profile, n = 16) => s.add(material, turned(profile, n), {at: [x, 0, Z - 0.02], size: [1, 1, 0.42], ...look})
  put('enamel', CORAL, [[0, ROOF], [0.55, ROOF], [0.6, 2.135], [0.6, 2.23], [0.56, 2.275], [0, 2.28]])
  put('ceramic', TEAL, [[0, 2.27], [0.38, 2.275], [0.42, 2.31], [0.39, 2.34], [0.49, 2.43], [0.515, 2.52], [0.5, 2.6], [0.43, 2.71], [0.37, 2.745], [0.31, 2.75], [0.31, 2.785], [0, 2.785]])
  put('enamel', CORAL, [[0, 2.78], [0.5, 2.78], [0.565, 2.825], [0.565, 2.905], [0.515, 2.955], [0, 2.955]])
  put('enamel', RED, [[0, 2.945], [0.33, 2.95], [0.37, 2.99], [0.34, 3.02], [0.385, 3.07], [0.385, 3.18], [0.34, 3.23], [0.37, 3.255], [0.29, 3.265], [0.29, 3.3], [0, 3.3]])
  put('enamel', CORAL, [[0, 3.295], [0.4, 3.295], [0.45, 3.34], [0.45, 3.4], [0.405, 3.445], [0, 3.445]])
  put('ceramic', TEAL, [[0, 3.435], [0.23, 3.44], [0.27, 3.475], [0.245, 3.505], [0.27, 3.535], [0.27, 3.615], [0.23, 3.66], [0, 3.66]], 12)
  // the maker's mark on the big cup: one drop
  s.add('vinyl', slab([[0, 0.12], [0.035, 0.05], [0.068, -0.015], [0.052, -0.065], [0, -0.09], [-0.052, -0.065], [-0.068, -0.015], [-0.035, 0.05]], 0.03, 0.01), {at: [x, 2.52, Z - 0.02 + 0.21 - 0.012], ...LOOK.pale})
  // the tip is not a tip
  plip(s, [x, 3.655, Z - 0.02], {high: 0.36, color: ARM.a})
}

function sign(s) {
  const c = [0.29, 2.74, Z],
    face = [PI / 2, 0, 0]
  s.add('ceramic', turned([[0, 0], [0.6, 0], [0.62, 0.03], [0.6, 0.06], [0, 0.066]], 28), {at: [c[0], c[1], Z - 0.07], turn: face, ...LOOK.field})
  // a flat band with two cut edges, so one shines while the other stays dark
  s.add('brass', turned([[0.66, 0], [0.66, 0.072], [0.635, 0.1], [0.545, 0.1], [0.52, 0.072], [0.52, 0]], 28), {at: [c[0], c[1], Z - 0.05], turn: face, ...LOOK.brass})
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * TAU
    s.add('brass', turned([[0.028, 0], [0.022, 0.018], [0, 0.026]], 8), {at: [c[0] + 0.59 * Math.cos(a), c[1] + 0.59 * Math.sin(a), Z + 0.052], turn: face, ...LOOK.brass})
  }
  const out = [],
    back = []
  for (let i = 0; i <= 56; i++) {
    const t = i / 56,
      a = 0.6 * PI - t * 2 * TAU,
      r = 0.03 + 0.48 * t,
      w = 0.02 + 0.075 * t,
      wide = Math.min(0.55, r + w), // the outer end runs in under the rim
      near = Math.max(0.004, r - w)
    out.push([wide * Math.cos(a), wide * Math.sin(a)])
    back.push([near * Math.cos(a), near * Math.sin(a)])
  }
  s.add('ceramic', slab([...out, ...back.reverse()], 0.055, 0.016), {at: [c[0], c[1], Z - 0.015], a: '#efd29c', b: '#b08a54', c: '#fff0d0', k: [0.3], rough: 0.35, wear: 0.2})
  // its cradle: a foot plank, two chocks cut to the curve, and a strap back to the wall
  s.add('wood', block(1.06, 0.035, 0.3, 0.01), {at: [c[0], ROOF + 0.012, Z - 0.03], ...LOOK.woodDark})
  for (const e of [-1, 1]) {
    const arc = [-84, -72, -60, -48].map(d => [e * 0.668 * Math.cos((d * PI) / 180), 0.668 * Math.sin((d * PI) / 180)])
    const chock = [...arc, [e * 0.52, -0.5], [e * 0.54, ROOF + 0.02 - c[1]], [e * 0.07, ROOF + 0.02 - c[1]]]
    s.add('wood', slab(e > 0 ? chock : chock.reverse(), 0.24, 0.014), {at: [c[0], c[1], Z - 0.14], ...LOOK.woodDark})
  }
  s.add('brass', tube([[c[0], 3.38, Z - 0.05], [c[0], 3.44, -11.45], [c[0], 3.46, -11.55]], 0.02, {n: 6}), LOOK.brass)
}

function float(s, x, y, glass) {
  const Z = -11.13, // forward of the other things, so the ball clears the wall
    R = 0.38,
    c = [x, y, Z],
    on = (up, around, r = R + 0.012) => [x + r * Math.sin(up) * Math.sin(around), y + r * Math.cos(up), Z + r * Math.sin(up) * Math.cos(around)]
  s.add('glass', ball(R - 0.004, 3), {at: c, smooth: 60, a: glass, b: '#1c6c80', k: [0.85]})
  // seven cords each way; they cross on six rows, with a knot at every crossing
  const first = 0.17 * PI,
    row = 0.14 * PI,
    twist = PI / 7 / row
  for (let j = 0; j < 7; j++)
    for (const way of [-1, 1]) {
      const line = Array.from({length: 12}, (_, i) => {
        const up = first + (i / 11) * 5.7 * row
        return on(up, (j / 7) * TAU + way * (up - first) * twist)
      })
      s.add('rope', tube(line, 0.013, {n: 4, steps: 11, straight: true}), LOOK.rope)
    }
  for (let n = 0; n < 6; n++)
    for (let j = 0; j < 7; j++) s.add('rope', new T.OctahedronGeometry(0.027), {at: on(first + n * row, (j / 7) * TAU + (n * PI) / 7, R + 0.016), ...LOOK.rope})
  s.add('rope', tube(Array.from({length: 14}, (_, i) => on(first, (i / 14) * TAU)), 0.019, {n: 5, steps: 21, closed: true}), LOOK.rope)
  s.add('rope', ball(0.045, 1), {at: on(PI, 0, R + 0.02), ...LOOK.rope})
  // two ropes from the collar, drawn together and up to the hook
  const top = 3.79,
    half = R * Math.sin(first),
    neck = y + R * Math.cos(first)
  for (const e of [-1, 1])
    s.add('rope', tube([[x + e * half, neck, Z], [x + e * half * 0.45, y + R + 0.07, Z], [x + e * 0.018, y + R + 0.15, Z], [x + e * 0.018, top, Z]], 0.017, {n: 5, straight: true}), LOOK.rope)
  s.add('rope', tube([[x, y + R + 0.14, Z], [x, y + R + 0.2, Z]], 0.045, {n: 6, straight: true}), LOOK.rope)
  s.add('brass', tube([[x, top + 0.07, -11.55], [x, top + 0.08, -11.26], [x, top + 0.04, Z + 0.04], [x, top - 0.02, Z + 0.04], [x, top - 0.03, Z]], 0.016, {n: 6}), LOOK.brass)
  s.add('brass', turned([[0.07, 0], [0.06, 0.015], [0.03, 0.025], [0, 0.027]], 10), {at: [x, top + 0.07, -11.55], turn: [PI / 2, 0, 0], ...LOOK.brass})
}

/** A hollow arm from a to b by way of m, ending in a flared cup with a little light in it. */
function arm(s, a, m, b, r) {
  s.add('vinyl', tube([a, m, b], t => r * (1.4 - 0.55 * t), {n: 7, steps: 7}), ARM)
  const dir = V(b).sub(V(m)).normalize(),
    q = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), dir),
    k = r / 0.04,
    cup = (profile, material, look) => {
      const g = turned(profile.map(([u, v]) => [u * k, v * k]), 9)
      g.applyQuaternion(q)
      s.add(material, g, {at: b, ...look})
    }
  cup([[0.03, -0.025], [0.052, 0.012], [0.074, 0.058], [0.068, 0.075], [0.052, 0.068], [0.034, 0.022], [0, 0.016]], 'vinyl', ARM)
  cup([[0.037, 0.028], [0, 0.036]], 'lamp', GLOW)
}

/** A squat jar of bath salts with a knobbed lid. */
function jar(s, x, z, k) {
  const put = (material, look, profile) => s.add(material, turned(profile.map(([r, y]) => [r * k, y * k]), 12), {at: [x, ROOF, z], ...look})
  put('ceramic', TEAL, [[0, 0], [0.13, 0], [0.17, 0.04], [0.175, 0.15], [0.14, 0.2], [0, 0.2]])
  put('enamel', CORAL, [[0, 0.195], [0.155, 0.2], [0.16, 0.235], [0.11, 0.27], [0, 0.275]])
  put('brass', LOOK.brass, [[0.025, 0.27], [0.05, 0.305], [0.035, 0.34], [0, 0.35]])
}

function pots(s) {
  const pot = (x, z, profile, look) => {
    s.add('ceramic', turned(profile, 16), {at: [x, 0, z], size: [1, 1, 0.55], ...look})
  }
  pot(-3.8, Z - 0.03, [[0, ROOF], [0.2, ROOF], [0.23, 2.125], [0.21, 2.14], [0.29, 2.18], [0.305, 2.24], [0.285, 2.252], [0.305, 2.265], [0.27, 2.34], [0.3, 2.365], [0.285, 2.39], [0.23, 2.39], [0.21, 2.36], [0, 2.36]], TEAL)
  pot(3.25, Z - 0.02, [[0, ROOF], [0.25, ROOF], [0.29, 2.135], [0.26, 2.165], [0.37, 2.23], [0.415, 2.33], [0.39, 2.35], [0.415, 2.375], [0.4, 2.47], [0.33, 2.54], [0.365, 2.57], [0.35, 2.6], [0.29, 2.6], [0.27, 2.565], [0, 2.565]], LOOK.field)
  // left: seven mouths
  let x = -3.8,
    z = Z - 0.03
  const L = (dx, y, dz = 0) => [x + dx, y, z + dz]
  arm(s, L(0, 2.33), L(0.03, 2.75), L(0, 3.18), 0.055)
  arm(s, L(-0.02, 2.45), L(-0.2, 2.62, 0.05), L(-0.34, 2.82, 0.07), 0.042)
  arm(s, L(0.02, 2.5), L(0.2, 2.66, 0.04), L(0.33, 2.9, 0.05), 0.042)
  arm(s, L(0, 2.7), L(-0.16, 2.9, -0.04), L(-0.24, 3.12, -0.05), 0.037)
  arm(s, L(0.02, 2.8), L(0.17, 2.95), L(0.21, 3.14, 0.02), 0.035)
  arm(s, L(-0.03, 2.36), L(-0.15, 2.45, 0.1), L(-0.2, 2.54, 0.14), 0.033)
  arm(s, L(0.03, 2.36), L(0.12, 2.48, 0.09), L(0.13, 2.62, 0.12), 0.032)
  // right: nine mouths
  x = 3.25
  z = Z - 0.02
  arm(s, L(0, 2.52), L(-0.04, 3.05), L(0.02, 3.54), 0.072)
  arm(s, L(-0.03, 2.65), L(-0.27, 2.82, 0.06), L(-0.47, 3.04, 0.08), 0.054)
  arm(s, L(0.03, 2.7), L(0.28, 2.86, 0.05), L(0.46, 3.1, 0.07), 0.054)
  arm(s, L(-0.02, 2.95), L(-0.22, 3.13, -0.05), L(-0.36, 3.38, -0.06), 0.048)
  arm(s, L(0, 3.05), L(0.2, 3.22, -0.03), L(0.32, 3.45, -0.03), 0.047)
  arm(s, L(0, 3.2), L(-0.11, 3.36, 0.06), L(-0.15, 3.55, 0.1), 0.038)
  arm(s, L(-0.05, 2.54), L(-0.23, 2.64, 0.1), L(-0.35, 2.72, 0.13), 0.042)
  arm(s, L(0.05, 2.54), L(0.21, 2.66, 0.1), L(0.32, 2.77, 0.14), 0.04)
  arm(s, L(0.01, 2.86), L(0.06, 2.98, 0.14), L(0.1, 3.08, 0.2), 0.042)
}

// middle and radius of each hoop of the chain, left to right
const HOOPS = [[-3.58, 3.18, 0.65], [-2.64, 3.57, 0.75], [-1.62, 3.3, 0.47], [-0.86, 3.03, 0.46], [-0.05, 3.07, 0.65], [0.8, 3.05, 0.55], [1.57, 3.26, 0.56], [2.44, 3.42, 0.61], [3.15, 3.57, 0.53]]
function chain(s) {
  // where neighbors cross, one hoop steps forward and the other back, the other way round at the second crossing
  const bumps = HOOPS.map(() => [])
  for (let i = 0; i < HOOPS.length - 1; i++) {
    const [ax, ay, ar] = HOOPS[i],
      [bx, by, br] = HOOPS[i + 1],
      d = Math.hypot(bx - ax, by - ay),
      u = (d * d + ar * ar - br * br) / (2 * d),
      h = Math.sqrt(Math.max(0, ar * ar - u * u))
    for (const side of [-1, 1]) {
      const px = ax + ((bx - ax) * u - side * (by - ay) * h) / d,
        py = ay + ((by - ay) * u + side * (bx - ax) * h) / d
      bumps[i].push([Math.atan2(py - ay, px - ax), side])
      bumps[i + 1].push([Math.atan2(py - by, px - bx), -side])
    }
  }
  HOOPS.forEach(([x, y, r], i) => {
    const g = warp(ring(r, 0.036, {n: 48, m: 6}), (px, py, pz) => {
      const a = Math.atan2(py, px)
      let dz = 0
      for (const [at, way] of bumps[i]) dz += way * 0.038 * Math.exp(-((Math.atan2(Math.sin(a - at), Math.cos(a - at)) / 0.17) ** 2))
      return [px, py, pz + dz]
    })
    s.add('brass', g, {at: [x, y, -11.5], smooth: 50, ...LOOK.brass})
  })
  for (const i of [0, 1, 4, 6, 8]) {
    const [x, y, r] = HOOPS[i]
    s.add('brass', tube([[x, y + r - 0.02, -11.55], [x, y + r - 0.035, -11.47], [x, y + r + 0.03, -11.455]], 0.02, {n: 6}), LOOK.brass)
    s.add('brass', turned([[0.05, 0], [0.04, 0.012], [0, 0.018]], 8), {at: [x, y + r - 0.02, -11.55], turn: [PI / 2, 0, 0], ...LOOK.brass})
  }
}

export function dress(s) {
  tower(s)
  sign(s)
  float(s, -2.42, 2.7, '#22b6d8')
  float(s, 1.78, 2.62, '#48ac62')
  pots(s)
  jar(s, -3.14, -11.22, 1.15)
  jar(s, -2.9, -11.14, 0.7)
  chain(s)
  // where the picture has ducks: two Plips who look down at whoever comes by
  plip(s, [2.5, ROOF, -11.22], {high: 0.34, turn: -0.35})
  plip(s, [2.78, ROOF, -11.14], {high: 0.2, turn: 0.45})
}
