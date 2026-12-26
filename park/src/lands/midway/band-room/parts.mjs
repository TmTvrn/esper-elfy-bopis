// Parts that come back all over the bandstand: gears, wind-up keys, limbs, gloves, bulbs, cloth and fringe.
import {T, V, block, slab, turned, tube, ring, ball, join, PI, TAU} from '../../../style/pbr/kit.mjs'
import {cut as cutOf, toward, brilliant, warpBall} from '../../../style/pbr/parts.mjs'
import {GOLD, RICH, BULB, FRINGE, BONE, gemLook} from './looks.mjs'

const CAMERA = {at: [0, 1.53, 0], look: [0.56, 2.34, -4.43], fov: 72}
/** The boards of the stage, its back wall and its front edge. */
export const FLOOR = 0.435, BACK = -6.21, FRONT = -2.43
const {sin, cos, hypot} = Math
export const cut = (left, top, scale) => cutOf(CAMERA, left, top, scale)
export {toward, facing, mixP, cog, star, gem, brilliant, spring, warpBall, rivet, sheet, fringe, swag, swing} from '../../../style/pbr/parts.mjs'

/** The butterfly of a wind-up key with its stem along y, from 0. */
export function windKey(R) {
  const eye = (s, r) => Array.from({length: 18}, (_, i) => [s * R * 0.92 + r * cos((i / 18) * TAU), r * sin((i / 18) * TAU)]),
    out = []
  for (let i = 0; i <= 16; i++) { const a = -2.3 + (4.6 * i) / 16; out.push([R * 0.92 + R * cos(a), R * sin(a)]) }
  for (let i = 0; i <= 16; i++) { const a = PI - 2.3 + (4.6 * i) / 16; out.push([-R * 0.92 + R * cos(a), R * sin(a)]) }
  return join([slab(out, R * 0.34, R * 0.08, {holes: [eye(1, R * 0.52), eye(-1, R * 0.52)]}).translate(0, R * 2.1, -R * 0.17), turned([[R * 0.24, 0], [R * 0.24, R * 0.9], [R * 0.42, R * 0.95], [R * 0.42, R * 1.2], [0, R * 1.3]], 10)])
}
const FINGERS = {
  open: [[-0.42, 0.75, -0.5, 0.05], [-0.15, 0.95, -0.16, 0.0], [0.14, 0.95, 0.12, 0.02], [0.4, 0.78, 0.42, 0.1]],
  fist: [[-0.42, 0.7, -0.02, 2.3], [-0.14, 0.76, 0, 2.4], [0.14, 0.76, 0, 2.4], [0.42, 0.7, 0.02, 2.3]],
  rest: [[-0.4, 0.72, -0.2, 0.75], [-0.14, 0.84, -0.06, 0.65], [0.14, 0.84, 0.06, 0.7], [0.4, 0.72, 0.18, 0.8]],
}
/** A gloved hand: the wrist at 0, fingers along +y, the palm to +z, the thumb at +x (side -1 mirrors). size: length of the palm. pose: open, fist or rest. */
export function hand(s, name, matrix, size, {pose = 'rest', side = 1, look = BONE, joints = RICH, into} = {}) {
  const m = matrix.clone().multiply(new T.Matrix4().makeScale(size * side, size, size)),
    put = (kind, g, o) => {
      g.applyMatrix4(m)
      if (side < 0) flip(g)
      s.add(kind, g, {smooth: 50, into, ...o})
    }
  put(name, warpBall(0.62, [0, 0.52, 0], [0.9, 0.95, 0.46]), look)
  put(name, turned([[0.36, -0.1], [0.4, 0.06], [0.42, 0.3]], 12), look)
  const finger = (root, dir, long, curl, r) => {
    // three bones, each bent a little more toward the palm
    let p = V(root), pts = [p.toArray()], d = V(dir).normalize(), axis = d.clone().cross(V(0, 0, 1)).normalize()
    for (const k of [0.42, 0.33, 0.28]) {
      d = d.clone().applyAxisAngle(axis, curl * k)
      p = p.clone().addScaledVector(d, long * k)
      pts.push(p.toArray())
    }
    put(name, tube(pts, t => r * (t > 0.93 ? 0.62 : t < 0.05 ? 0.9 : 1.02 - 0.16 * t), {n: 8, steps: 12}), look)
    put(name, ball(r * 0.86, 1).translate(...pts[3]), look)
    if (joints) put('brass', ball(r * 0.6, 0).translate(pts[1][0], pts[1][1], pts[1][2] - r * 0.62), joints)
  }
  for (const [x, long, lean, curl] of FINGERS[pose]) finger([x, 0.92 - 0.12 * Math.abs(x), 0], [lean * 0.9, 1, 0.05], long, curl, 0.185)
  finger([0.42, 0.42, 0.08], pose === 'open' ? [1, 0.85, 0.15] : [0.7, 0.8, 0.6], 0.72, pose === 'open' ? 0.35 : 1.3, 0.2)
}
const flip = g => {
  const P = g.attributes.position.array, U = g.attributes.uv?.array
  for (let i = 0; i < P.length; i += 9) for (let k = 0; k < 3; k++) [P[i + 3 + k], P[i + 6 + k]] = [P[i + 6 + k], P[i + 3 + k]]
  if (U) for (let i = 0; i < U.length; i += 6) for (let k = 0; k < 2; k++) [U[i + 2 + k], U[i + 4 + k]] = [U[i + 4 + k], U[i + 2 + k]]
}
/** One bone of a toy: a bar with a collar at both ends. */
export function bone(s, a, b, r, kind, look, {into, collar = RICH} = {}) {
  const long = hypot(...b.map((v, i) => v - a[i])), m = toward(a, b)
  s.add(kind, turned([[r * 0.82, 0], [r, long * 0.18], [r * 0.92, long * 0.8], [r * 0.8, long]], 12), {matrix: m, smooth: 40, into, ...look})
  if (collar) for (const y of [0.1, 0.9]) s.add('brass', turned([[r * 1.0, -r * 0.3], [r * 1.24, -r * 0.2], [r * 1.24, r * 0.2], [r * 1.0, r * 0.3]], 12).translate(0, long * y, 0), {matrix: m, smooth: 30, into, ...collar})
}
export const joint = (s, p, r, look = RICH, into) => {
  s.add('brass', ball(r, 2), {at: p, smooth: 60, into, ...look})
}
/** A gold tassel hanging from `p`, `long` in all. */
export function tassel(s, p, long, into) {
  const r = long * 0.17
  s.add('brass', turned([[0, 0], [r * 0.45, -long * 0.02], [r * 0.75, -long * 0.1], [r * 0.4, -long * 0.19], [r * 0.95, -long * 0.27], [r * 0.95, -long * 0.33], [r * 0.7, -long * 0.38], [r * 0.95, -long * 0.42]].reverse(), 14), {at: p, smooth: 40, into, ...RICH})
  const n = 16, pos = []
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU, b = ((i + 1) / n) * TAU, m = (a + b) / 2, f = (q, t, y) => [q * cos(t), -long * y, q * sin(t)],
      [A, B, C] = [f(r * 0.85, a, 0.4), f(r * 0.85, b, 0.4), f(r * 1.02, m, 0.4)], [D, E, F] = [f(r * 1.12, a, 0.97), f(r * 1.12, b, 0.97), f(r * 1.36, m, 1 - 0.03 * (i % 2))]
    for (const q of [[A, C, F, A, F, D], [C, B, E, C, E, F], [D, F, E, D, E, [0, -long * 0.9, 0]]]) for (const v of q) pos.push(...v)
  }
  s.add('cloth', new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)), {at: p, into, ...FRINGE})
}
/** A lamp globe in a brass cage on a turned neck. p: the middle of the globe. */
export function globe(s, p, r, power = 1.2) {
  s.add('lamp', ball(r * 0.94, 2), {at: p, smooth: 60, ...BULB, k: [power]})
  for (let i = 0; i < 4; i++) s.add('brass', ring(r, r * 0.055, {n: 24, m: 6}), {at: p, turn: [0, (i / 4) * PI, 0], smooth: 40, ...RICH})
  s.add('brass', turned([[r * 0.93, -r * 0.06], [r * 1.02, -r * 0.05], [r * 1.02, r * 0.05], [r * 0.93, r * 0.06]], 20), {at: [p[0], p[1] + r * 0.18, p[2]], smooth: 30, ...RICH})
  s.add('brass', turned([[r * 0.36, r * 0.92], [r * 0.3, r * 1.04], [r * 0.12, r * 1.08], [r * 0.12, r * 1.18], [0, r * 1.26]], 12), {at: p, smooth: 40, ...RICH})
}
/** A small lantern: roof, four panes, foot. p: its middle, h: its height. */
export function lantern(s, p, h, {hook = true} = {}) {
  const w = h * 0.26, o = {at: p, smooth: 24}
  s.add('lamp', turned([[w * 0.62, -h * 0.26], [w * 0.98, h * 0.2]], 6), {at: p, ...BULB, k: [1.1]})
  s.add('brass', turned([[0, -h * 0.46], [w * 0.2, -h * 0.42], [w * 0.28, -h * 0.33], [w * 0.8, -h * 0.3], [w * 0.8, -h * 0.25], [w * 0.5, -h * 0.25]], 6), {...o, ...GOLD})
  s.add('brass', turned([[w * 0.8, h * 0.18], [w * 1.25, h * 0.19], [w * 1.2, h * 0.24], [w * 0.55, h * 0.36], [w * 0.5, h * 0.42], [w * 0.16, h * 0.46], [0, h * 0.52]], 6), {...o, ...GOLD})
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU
    s.add('brass', tube([[w * 0.7 * sin(a), -h * 0.27, w * 0.7 * cos(a)], [w * 1.05 * sin(a), h * 0.2, w * 1.05 * cos(a)]], h * 0.018, {n: 4, straight: true}), {at: p, ...GOLD})
  }
  if (hook) s.add('brass', ring(h * 0.06, h * 0.014, {n: 10, m: 5}), {at: [p[0], p[1] + h * 0.56, p[2]], ...GOLD})
}
/** A jewel in a brass cup that looks along +z of `matrix`. */
export function jewel(s, matrix, r, color, lit = 0.8, o = {}) {
  s.add('brass', turned([[r * 1.3, 0], [r * 1.36, r * 0.25], [r * 1.08, r * 0.4], [r * 0.95, r * 0.25]], 10).rotateX(PI / 2), {matrix, smooth: 30, ...RICH, ...o})
  if (color) s.add('crystal', brilliant(r, r * 0.75, 6).translate(0, 0, r * 0.3), {matrix, ...gemLook(color, lit), ...o})
}
export {gemLook}
