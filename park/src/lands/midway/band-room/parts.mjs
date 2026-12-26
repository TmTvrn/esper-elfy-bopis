// Parts that come back all over the bandstand: gears, wind-up keys, limbs, gloves, bulbs, cloth and fringe.
import {T, V, block, slab, turned, tube, ring, ball, join, PI, TAU} from '../../../style/pbr/kit.mjs'
import {tracer} from '../../../style/pbr/traced.mjs'
import {GOLD, RICH, BULB, FRINGE, BONE, gemLook} from './looks.mjs'

const CAMERA = {at: [0, 1.53, 0], look: [0.56, 2.34, -4.43], fov: 72}
/** The boards of the stage, its back wall and its front edge. */
export const FLOOR = 0.435, BACK = -6.21, FRONT = -2.43
const {sin, cos, hypot, atan2, min, max} = Math

/** Reads places off an enlarged cut of the finished picture. at(u, v, z) is a place in the room, wide(px, …) a length, lathe() a turned shape from half widths. */
export function cut(left, top, scale) {
  const spot = tracer(CAMERA, {left, top, scale}),
    at = (u, v, z) => spot([u, v], z).toArray(),
    wide = (px, u, v, z) => hypot(...spot([u + px, v], z).sub(spot([u, v], z)).toArray())
  /** profile: [half width, down] from top to foot in the cut, turned about the upright line through `u` at the middle of it. */
  const lathe = (u, z, profile, n = 24) => {
    const mid = (profile[0][1] + profile.at(-1)[1]) / 2, [x] = at(u, mid, z)
    return turned(profile.map(([w, v]) => [wide(w, u, v, z), at(u, v, z)[1]]).reverse(), n).translate(x, 0, z)
  }
  return {at, wide, lathe}
}
/** A frame at `a` whose y looks to `b`, for bars, cuffs and hands. twist turns it about its own length. */
export function toward(a, b, twist = 0) {
  const y = V(b).sub(V(a)).normalize(), ref = Math.abs(y.z) > 0.92 ? V(0, 1, 0) : V(0, 0, 1),
    x = y.clone().cross(ref).normalize(), z = x.clone().cross(y)
  return new T.Matrix4().makeBasis(x, y, z).setPosition(...a).multiply(new T.Matrix4().makeRotationY(twist))
}
/** The frame whose z looks from a to b. */
export const facing = (a, b, roll = 0) => {
  const z = V(b).sub(V(a)).normalize(), x = V(0, 1, 0).cross(z).normalize(), y = z.clone().cross(x)
  return new T.Matrix4().makeBasis(x, y, z).setPosition(...a).multiply(new T.Matrix4().makeRotationZ(roll))
}
export const mixP = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)

/** A gear in the xy plane, front +z: broad cut teeth, windows between its spokes. */
export function cog(R, {teeth = 12, deep = 0.08, rim = 0.68, hub = 0.26, spokes = 6, tooth = 0.17, bevel = 0.008} = {}) {
  const r = R * (1 - tooth), out = [], holes = []
  for (let i = 0; i < teeth; i++)
    for (const [f, q] of [[0.04, r], [0.12, R], [0.46, R], [0.54, r]]) out.push([q * cos(((i + f) / teeth) * TAU), q * sin(((i + f) / teeth) * TAU)])
  if (spokes)
    for (let i = 0; i < spokes; i++) {
      const half = PI / spokes, mid = (i / spokes) * TAU, bar = 0.05 * R, hole = []
      for (const [q, n] of [[R * rim, 6], [R * hub, 3]]) {
        const a = half - Math.asin(bar / q), side = []
        for (let k = 0; k <= n; k++) side.push([q * cos(mid - a + (2 * a * k) / n), q * sin(mid - a + (2 * a * k) / n)])
        hole.push(...(q === R * rim ? side : side.reverse()))
      }
      holes.push(hole)
    }
  else if (rim) holes.push(Array.from({length: 28}, (_, i) => [R * rim * cos((i / 28) * TAU), R * rim * sin((i / 28) * TAU)]))
  return slab(out, deep, bevel, {holes})
}
/** A star with five points and a ridge along each, front +z. */
export function star(R, r = R * 0.45, deep = R * 0.3, points = 5) {
  const pos = [], p = i => [(i % 2 ? r : R) * sin((i / points) * PI), (i % 2 ? r : R) * cos((i / points) * PI), 0]
  for (let i = 0; i < 2 * points; i++) for (const s of [1, -1]) pos.push(0, 0, s * deep, ...p(s > 0 ? i + 1 : i), ...p(s > 0 ? i : i + 1))
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
}
/** A cut gem standing on its point: n sides, a belt of `waist` height. */
export const gem = (r, up, down = up, n = 6, waist = 0) => turned([[0, -down - waist / 2], [r, -waist / 2], ...(waist ? [[r, waist / 2]] : []), [0, up + waist / 2]], n, {start: PI / n})
/** A brilliant that looks along +z: flat table, crown, belt. */
export const brilliant = (r, high = r * 0.5, n = 8) => turned([[r, -high * 0.3], [r, 0], [r * 0.62, high * 0.7], [0, high]], n, {start: PI / n}).rotateX(PI / 2)
/** The butterfly of a wind-up key with its stem along y, from 0. */
export function windKey(R) {
  const eye = (s, r) => Array.from({length: 18}, (_, i) => [s * R * 0.92 + r * cos((i / 18) * TAU), r * sin((i / 18) * TAU)]),
    out = []
  for (let i = 0; i <= 16; i++) { const a = -2.3 + (4.6 * i) / 16; out.push([R * 0.92 + R * cos(a), R * sin(a)]) }
  for (let i = 0; i <= 16; i++) { const a = PI - 2.3 + (4.6 * i) / 16; out.push([-R * 0.92 + R * cos(a), R * sin(a)]) }
  return join([slab(out, R * 0.34, R * 0.08, {holes: [eye(1, R * 0.52), eye(-1, R * 0.52)]}).translate(0, R * 2.1, -R * 0.17), turned([[R * 0.24, 0], [R * 0.24, R * 0.9], [R * 0.42, R * 0.95], [R * 0.42, R * 1.2], [0, R * 1.3]], 10)])
}
export const spring = (r, long, wire, turns, n = 9) =>
  tube(Array.from({length: turns * n + 1}, (_, i) => [r * cos((i / n) * TAU), (long * i) / (turns * n), r * sin((i / n) * TAU)]), wire, {n: 6, straight: true})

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
/** A ball, pulled long and moved: head and body shapes. */
export const warpBall = (r, at, size = [1, 1, 1], detail = 3) => ball(r, detail).scale(...size).translate(...at)

/** One bone of a toy: a bar with a collar at both ends. */
export function bone(s, a, b, r, kind, look, {into, collar = RICH} = {}) {
  const long = hypot(...b.map((v, i) => v - a[i])), m = toward(a, b)
  s.add(kind, turned([[r * 0.82, 0], [r, long * 0.18], [r * 0.92, long * 0.8], [r * 0.8, long]], 12), {matrix: m, smooth: 40, into, ...look})
  if (collar) for (const y of [0.1, 0.9]) s.add('brass', turned([[r * 1.0, -r * 0.3], [r * 1.24, -r * 0.2], [r * 1.24, r * 0.2], [r * 1.0, r * 0.3]], 12).translate(0, long * y, 0), {matrix: m, smooth: 30, into, ...collar})
}
export const joint = (s, p, r, look = RICH, into) => {
  s.add('brass', ball(r, 2), {at: p, smooth: 60, into, ...look})
}
/** A screw with a domed head that looks along +z of `matrix`. */
export const rivet = r => turned([[r, 0], [r * 0.95, r * 0.35], [r * 0.5, r * 0.75], [0, r * 0.85]], 8).rotateX(PI / 2)

/** A sheet of cloth: fn(u, v) gives the place for u and v from 0 to 1. Its uv counts meters. */
export function sheet(fn, nu, nv) {
  const P = Array.from({length: nu + 1}, (_, i) => Array.from({length: nv + 1}, (_, j) => fn(i / nu, j / nv))), pos = [], uv = [],
    wide = hypot(...P[nu][0].map((v, i) => v - P[0][0][i])), high = hypot(...P[0][nv].map((v, i) => v - P[0][0][i]))
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++)
    for (const [a, b] of [[i, j], [i, j + 1], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i + 1, j]]) pos.push(...P[a][b]), uv.push((a / nu) * wide, (b / nv) * high)
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
}
/** Gold threads along a line of places: strands with gaps, each a little different, hanging `long` down. */
export function fringe(points, long, step = 0.022) {
  const c = new T.CatmullRomCurve3(points.map(p => V(p))), n = max(4, Math.round(c.getLength() / step)), at = c.getSpacedPoints(n), pos = []
  for (let i = 0; i < n; i++) {
    const [a, b] = [at[i], at[i + 1]], d = b.clone().sub(a), out = V(-d.z, 0, d.x).normalize().multiplyScalar(-step * 0.34), l = long * (0.86 + 0.2 * Math.abs(sin(i * 12.9))), sway = sin(i * 0.7) * step * 0.3
    const A = a.clone().addScaledVector(d, 0.04), B = a.clone().addScaledVector(d, 0.96), M = a.clone().addScaledVector(d, 0.5).sub(out.clone().multiplyScalar(-1)),
      low = p => p.clone().lerp(M, 0.25).add(V(sway, -l, 0)), [Al, Bl, Ml] = [low(A), low(B), low(M)], K = M.clone().addScaledVector(out, -2), Kl = low(K)
    for (const q of [[A, Al, Ml, A, Ml, M], [M, Ml, Bl, M, Bl, B], [B, Bl, Kl, B, Kl, K], [K, Kl, Al, K, Al, A], [Al, Kl, Bl, Al, Bl, Ml]]) for (const p of q) pos.push(p.x, p.y, p.z)
  }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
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
/** Cloth gathered between two places: folds that hang in bows. a, b: the upper corners. deep: how far the middle hangs, out: how far it stands off the wall. */
export function swag(a, b, {deep, out = 0.12, folds = 5, start = 0.12, lean = 0, nu = 26, nv = 30}) {
  if (a[0] > b[0]) [a, b] = [b, a] // or it would face the wall
  const fn = (u, v) => {
    const w = (4 * u * (1 - u)) ** 0.8, skew = u + lean * v * (1 - u) * u,
      fold = Math.abs(sin(v * folds * PI + 0.6 * sin(u * 5))) ** 0.7
    return [a[0] + (b[0] - a[0]) * skew, a[1] + (b[1] - a[1]) * skew - (start * v + deep * w * v), a[2] + (b[2] - a[2]) * skew + out * (0.25 + 0.75 * w) * (0.35 * fold + 0.65 * sin(v * PI * 0.62)) + 0.01]
  }
  return {geo: sheet(fn, nu, nv), hem: Array.from({length: 17}, (_, i) => fn(i / 16, 1))}
}
/** A jewel in a brass cup that looks along +z of `matrix`. */
export function jewel(s, matrix, r, color, lit = 0.8, o = {}) {
  s.add('brass', turned([[r * 1.3, 0], [r * 1.36, r * 0.25], [r * 1.08, r * 0.4], [r * 0.95, r * 0.25]], 10).rotateX(PI / 2), {matrix, smooth: 30, ...RICH, ...o})
  if (color) s.add('crystal', brilliant(r, r * 0.75, 6).translate(0, 0, r * 0.3), {matrix, ...gemLook(color, lit), ...o})
}
export {gemLook}
/** Turns a moving part about a fixed place, although everything in it was built where it stands in the room. */
export function swing(group, pivot, x = 0, y = 0, z = 0) {
  group.rotation.set(x, y, z)
  group.position.set(...pivot).sub(V(pivot).applyEuler(group.rotation))
}
