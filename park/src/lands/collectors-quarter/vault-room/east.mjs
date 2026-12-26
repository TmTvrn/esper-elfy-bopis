// East wall: two arches with the giants, the unpainted first moulds of the cast. Never deeper than 0.25 m at the floor.
import {Set3, block, turned, tube, slab, hull, ball, warp, T, PI, TAU} from '../../../style/pbr/kit.mjs'
import * as looks from './looks.mjs'
import {sweep, mold, arch, folds, stud, spark, keyhole, lantern, banner} from './parts.mjs'
export const ready = true
const {WINE, PLUM, MOULD} = looks,
  BRASS = {smooth: 35, ...looks.BRASS},
  OLD_BRASS = {smooth: 35, ...looks.OLD_BRASS},
  GREEN = {smooth: 35, ...looks.BOTTLE},
  MOULD2 = {...MOULD, a: '#46585a', b: '#121c22', c: '#6a7f7c'},
  HOLLOW = {a: '#1a0e1e', b: '#08040c', c: '#120816', wear: 0, rough: 0.8, gloss: 0.1}, // enamel: the inside of a cast mouth
  THREAD = {a: '#d9a04a', b: '#7a4a1c', c: '#ffdc94', k: [160], wear: 0.1}, // cloth
  VIOLET = {a: '#a83cff', c: '#eac8ff', k: [1.1]} // lamp
export const COLUMNS = [-3.12, -5.3, -7.45]
const X = 6.88,
  WALL = 6.965

function column(s, z) {
  s.add('enamel', block(0.26, 0.3, 0.34, 0.02), {at: [X, 0.235, z], ...GREEN})
  s.add('enamel', turned([[0.17, 0.38], [0.165, 0.42], [0.125, 0.47], [0.118, 0.52], [0.112, 4.22], [0.12, 4.28]], 10), {at: [X, 0, z], ...GREEN, smooth: 0})
  s.add('brass', turned([[0.15, 0.36], [0.178, 0.375], [0.18, 0.4], [0.165, 0.42], [0.135, 0.47], [0.14, 0.48], [0.128, 0.5], [0.11, 0.5]], 14), {at: [X, 0, z], ...OLD_BRASS})
  s.add('brass', turned([[0.112, 2.66], [0.135, 2.67], [0.138, 2.7], [0.122, 2.715], [0.122, 2.755], [0.15, 2.78], [0.17, 2.805], [0.17, 2.84], [0.14, 2.86], [0.11, 2.87]], 14), {at: [X, 0, z], ...BRASS})
  s.add('brass', turned([[0.11, 4.18], [0.13, 4.185], [0.132, 4.21], [0.12, 4.22], [0.12, 4.28], [0.15, 4.34], [0.172, 4.38], [0.172, 4.41], [0, 4.41]], 14), {at: [X, 0, z], ...BRASS})
  s.add('brass', block(0.24, 0.2, 0.37, 0.016), {at: [X - 0.02, 4.51, z], ...OLD_BRASS})
}
/** Closes the joint between the last column and the house next door (it begins at x 7.31): a narrow pilaster before the end of the outer wall. */
function pier(s) {
  const x = 7.155,
    z = -2.905,
    lie = (y, out = 0.032) => ({at: [x, y, z + out]}),
    band = (y, h, wide, deep) => s.add('brass', block(wide, h, deep, Math.min(0.012, h * 0.35)), {at: [x, y, z + (deep - 0.08) / 2], ...OLD_BRASS})
  s.add('enamel', block(0.31, 4.62, 0.08, 0.008), {at: [x, 2.4, z], along: 'y', ...GREEN})
  s.add('enamel', block(0.33, 0.3, 0.13, 0.014), {at: [x, 0.235, z + 0.02], ...GREEN})
  s.add('enamel', block(0.36, 4.62, 0.12, 0.008), {at: [7.47, 2.4, -2.88], along: 'y', ...GREEN}) // a plain return behind the corner of the house next door
  band(0.4, 0.05, 0.33, 0.135)
  band(2.715, 0.035, 0.32, 0.11)
  band(2.82, 0.07, 0.335, 0.14)
  band(4.2, 0.035, 0.32, 0.11)
  band(4.36, 0.1, 0.335, 0.14)
  for (const [y0, y1] of [[0.52, 2.62], [2.93, 4.12]]) {
    const line = e => [[-0.115 + e, e], [0.115 - e, e], [0.115 - e, y1 - y0 - e - 0.04], [0.075 - e * 0.6, y1 - y0 - e], [-0.075 + e * 0.6, y1 - y0 - e], [-0.115 + e, y1 - y0 - e - 0.04]]
    s.add('brass', slab(line(0), 0.02, 0.006, {holes: [line(0.016).reverse()]}), {...lie(y0, 0.042), ...OLD_BRASS})
    s.add('enamel', slab(line(0.012), 0.008, 0.002), {...lie(y0, 0.04), ...WINE, smooth: 35})
    s.add('brass', spark(0.08, 0.018), {...lie((y0 + y1) / 2, 0.05), ...BRASS})
  }
}
/** An arch of green and brass between two columns. */
function bow(s, z0, z1, y, ry) {
  const m = [X - 0.02, y, (z0 + z1) / 2],
    rx = (z0 - z1) / 2 - 0.16,
    side = [0, 0, 1],
    front = [-1, 0, 0]
  s.add('enamel', arch([[0.02, -0.08], [0.17, -0.08], [0.17, 0.03], [0.02, 0.03]], m, rx, ry, side, front, {n: 18}), GREEN)
  s.add('brass', arch([[-0.01, -0.09], [0.03, -0.09], [0.035, 0.045], [0.02, 0.055], [-0.01, 0.045]], m, rx, ry, side, front, {n: 18}), BRASS)
  s.add('brass', arch([[0.155, -0.08], [0.19, -0.08], [0.19, 0.045], [0.17, 0.055], [0.155, 0.045]], m, rx, ry, side, front, {n: 18}), OLD_BRASS)
}
/** A drum cut in half by the wall: wine enamel between brass bands, with staves, and a ledge on a corbel. top: height of the ledge, out: how deep it is. */
function drum(s, z, r, top, out) {
  const o = {at: [WALL, 0, z]},
    half = (profile, n = 18) => turned(profile, n, {arc: PI, start: PI}), // the half that looks into the room
    flat = (g, k) => warp(g, (a, b, c) => [a * k, b, c]),
    k = 0.23 / r
  s.add('enamel', flat(half([[r * 0.96, 0.09], [r * 0.96, 0.3], [r * 0.9, 0.34], [r * 0.9, top - 0.42], [r * 0.94, top - 0.38], [r * 0.94, top - 0.3], [r * 0.7, top - 0.285]]), k), {...o, ...WINE, smooth: 35})
  for (const [y, h, e] of [[0.09, 0.09, 0.05], [0.31, 0.05, 0.04], [top * 0.52, 0.06, 0.02], [top - 0.44, 0.06, 0.05]]) s.add('brass', flat(half([[r * 0.9, y], [r * (0.93 + e), y], [r * (0.95 + e), y + h * 0.3], [r * (0.95 + e), y + h * 0.7], [r * (0.93 + e), y + h], [r * 0.9, y + h]]), k), {...o, ...OLD_BRASS})
  // corbel and ledge reach further out than the drum
  s.add('brass', turned([[0, top - 0.33], [0.7, top - 0.32], [0.72, top - 0.28], [0.74, top - 0.22], [0.86, top - 0.13], [0.95, top - 0.1], [0.95, top - 0.085]], 20, {arc: PI, start: PI}), {...o, size: [out * 0.98, 1, r * 1.08], ...OLD_BRASS})
  s.add('enamel', turned([[0.93, top - 0.09], [0.95, top - 0.05], [0.95, top - 0.03]], 20, {arc: PI, start: PI}), {...o, size: [out, 1, r * 1.1], ...WINE, smooth: 35})
  s.add('brass', turned([[0.92, top - 0.04], [0.99, top - 0.036], [1, top - 0.022], [0.99, top - 0.006], [0.96, top], [0, top]], 20, {arc: PI, start: PI}), {...o, size: [out, 1, r * 1.12], ...BRASS})
  // a plate with a keyhole on its front, as on every drum of the house, and two hoops of wire round its belly
  const face = [WALL - 0.232 * 0.98, top * 0.36, z]
  s.add('brass', slab([[-0.085, -0.13], [0.085, -0.13], [0.11, -0.09], [0.11, 0.09], [0.085, 0.13], [-0.085, 0.13], [-0.11, 0.09], [-0.11, -0.09]], 0.024, 0.008), {at: [face[0] + 0.012, face[1], z], turn: [0, -PI / 2, 0], ...BRASS})
  s.add('brass', turned([[0.075, 0], [0.075, 0.01], [0.055, 0.016], [0.05, 0.006], [0, 0.006]], 14).rotateX(PI / 2), {at: [face[0] - 0.01, face[1], z], turn: [0, -PI / 2, 0], ...OLD_BRASS})
  s.add('enamel', slab(keyhole(0.08), 0.006, 0.002), {at: [face[0] - 0.016, face[1] - 0.005, z], turn: [0, -PI / 2, 0], ...HOLLOW})
  for (const y of [top * 0.6, top * 0.7]) s.add('brass', flat(half([[r * 0.89, y], [r * 0.945, y + 0.008], [r * 0.945, y + 0.02], [r * 0.89, y + 0.028]]), k), {...o, ...BRASS})
  for (let i = 1; i < 6; i++) {
    const a = PI + (i / 6) * PI,
      p = y => [WALL + 0.23 * 0.93 * Math.sin(a), y, z + r * 0.93 * Math.cos(a)]
    s.add('brass', tube([p(0.35), p(top - 0.43)], 0.014, {n: 5, straight: true}), OLD_BRASS)
    if (i % 2) s.add('brass', stud(0.02, 0.014), {at: [WALL + 0.236 * Math.sin(a), top * 0.52 + 0.03, z + r * 1.0 * Math.cos(a)], turn: [PI / 2, a, 0], ...BRASS})
  }
}
/** Puts the parts of a giant where it sits. They are made looking along +z around 0; whatever would reach through the wall is pressed flat against it. */
function sitter(s, at, turn) {
  const M = new T.Matrix4().compose(new T.Vector3(...at), new T.Quaternion().setFromEuler(new T.Euler(0, turn, 0)), new T.Vector3(1, 1, 1)),
    m = new T.Matrix4()
  return (material, g, look, {at: p = [0, 0, 0], turn: r = [0, 0, 0], size = [1, 1, 1]} = {}) => {
    g = g.clone()
    m.compose(new T.Vector3(...p), new T.Quaternion().setFromEuler(new T.Euler(...r, 'YXZ')), new T.Vector3(...size)).premultiply(M)
    g.applyMatrix4(m)
    s.add(material, warp(g, (x, y, z) => [Math.min(x, WALL), y, z]), look)
  }
}
const horn = (r, h, bend = 0.3, n = 6) => tube(Array.from({length: 5}, (_, i) => [0, (h * i) / 4, bend * h * (i / 4) ** 2]), t => r * (1 - 0.94 * t) + 0.002, {n, straight: true}),
  fang = (r, h) => hull([[r, 0, 0], [-r, 0, 0], [0, 0, r * 0.8], [0, 0, -r * 0.8], [0, -h, r * 0.2]])

/** First mould 1: Zippermaw, cast raw. One eye, five horns, and the roar that made him famous. */
function roarer(s) {
  const put = sitter(s, [6.76, 2.17, -4.7], -0.95),
    look = {...MOULD, smooth: 40}
  // sitting body, legs over the edge
  put('stone', turned([[0, 0], [0.33, 0.01], [0.37, 0.12], [0.35, 0.28], [0.27, 0.44], [0.2, 0.55], [0, 0.57]], 14), look, {size: [1, 1, 0.8]})
  for (const q of [-1, 1]) {
    put('stone', tube([[q * 0.2, 0.13, 0.12], [q * 0.25, 0.15, 0.3], [q * 0.27, 0.1, 0.4]], t => 0.125 - 0.02 * t, {n: 9, straight: true}), look)
    put('stone', turned([[0, -0.05], [0.12, -0.045], [0.14, 0], [0.12, 0.07], [0.06, 0.1], [0, 0.1]], 10), look, {at: [q * 0.27, 0.05, 0.44], size: [1, 1, 1.25]})
    for (const u of [-1, 0, 1]) put('stone', ball(0.04, 1), look, {at: [q * 0.27 + u * 0.07, 0.03, 0.6 - Math.abs(u) * 0.02]})
    // arms: one hand on the knee, one lifted a little
    const e = q < 0 ? [[-0.24, 0.42, 0.02], [-0.4, 0.33, 0.1], [-0.42, 0.24, 0.27]] : [[0.24, 0.42, 0.02], [0.42, 0.38, 0.1], [0.5, 0.5, 0.24]]
    put('stone', tube(e, t => 0.095 - 0.012 * t, {n: 8, steps: 4}), look)
    put('stone', ball(0.1, 1), look, {at: e[2], size: [1, 0.85, 1.1]})
    for (const u of [-1, 0, 1]) put('stone', horn(0.028, 0.08, 0.3, 5), {...MOULD}, {at: [e[2][0] + u * 0.055, e[2][1] + 0.01, e[2][2] + 0.075], turn: [1.4, 0, 0]})
  }
  // sun on the belly, unpainted
  put('stone', turned([[0.115, 0], [0.1, 0.03], [0, 0.045]], 14).rotateX(PI / 2), look, {at: [0, 0.29, 0.265], turn: [-0.15, 0, 0]})
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU
    put('stone', hull([[-0.03, 0, 0], [0.03, 0, 0], [0, 0.07, 0], [0, 0.02, 0.02], [0, 0.02, -0.03]]), {...MOULD}, {at: [0.125 * Math.sin(a), 0.29 + 0.125 * Math.cos(a), 0.27 - 0.1 * Math.max(0, Math.cos(a)) * 0.4], turn: [-0.15, 0, -a]})
  }
  // head: a skull and a jaw around a dark hollow
  const H = [0, 0.78, 0.04],
    up = -0.32
  put('stone', turned([[0.3, 0.05], [0.395, 0.0], [0.42, 0.02], [0.43, 0.08], [0.42, 0.2], [0.35, 0.33], [0.2, 0.42], [0, 0.445]], 18), look, {at: [H[0], H[1] + 0.03, H[2]], turn: [up, 0, 0], size: [1, 1, 0.92]})
  put('stone', turned([[0, -0.24], [0.2, -0.22], [0.33, -0.13], [0.39, -0.02], [0.4, 0.03], [0.37, 0.05], [0.28, 0.02]], 18), look, {at: [H[0], H[1] - 0.14, H[2] + 0.04], turn: [0.26, 0, 0], size: [1, 1, 0.95]})
  put('enamel', ball(0.365, 2), {...HOLLOW, smooth: 60}, {at: [H[0], H[1] - 0.05, H[2] - 0.045], size: [1, 0.86, 0.92]})
  put('stone', warp(ball(0.15, 1), (x, y, z) => [x, y * 0.35 + 0.05 * z, z * 1.5]), look, {at: [0, H[1] - 0.15, 0.25], turn: [0.26, 0, 0]}) // tongue
  for (let i = 0; i < 4; i++) {
    const a = (i - 1.5) * 0.52,
      p = (r, y, z0) => [r * Math.sin(a), y, z0 + r * 0.92 * Math.cos(a)]
    put('stone', fang(0.062, 0.15), {...MOULD}, {at: p(0.385, H[1] + 0.055 + 0.12 * Math.cos(a), H[2] + 0.01), turn: [-0.1, a, 0]})
    put('stone', fang(0.052, 0.12), {...MOULD}, {at: p(0.365, H[1] - 0.11 - 0.1 * Math.cos(a), H[2] + 0.05), turn: [0.1, a, PI]})
  }
  // the one eye
  const E = [0, H[1] + 0.335, H[2] + 0.31]
  put('stone', turned([[0.155, -0.04], [0.16, 0.01], [0.135, 0.045], [0.115, 0.03]], 16).rotateX(PI / 2), look, {at: E, turn: [-0.35, 0, 0]})
  put('stone', ball(0.125, 2), {...look, a: '#94707c'}, {at: E})
  put('enamel', turned([[0.055, 0], [0.045, 0.012], [0, 0.016]], 12).rotateX(PI / 2), {...HOLLOW, smooth: 60}, {at: [E[0], E[1] + 0.035, E[2] + 0.118], turn: [-0.28, 0, 0]})
  for (const [a, h, b] of [[-1.15, 0.24, -0.2], [-0.6, 0.27, -0.15], [0, 0.22, -0.4], [0.6, 0.27, -0.15], [1.15, 0.24, -0.2]]) put('stone', horn(0.08, h, b), {...MOULD, smooth: 0}, {at: [0.35 * Math.sin(a), H[1] + 0.13 + 0.3 * Math.cos(a), H[2] - 0.05 - 0.08 * Math.cos(a)], turn: [0, 0, -a * 0.9]})
  // what the mould left behind: the seam over the skull, casting plugs, a chip
  put('stone', sweep([[-0.008, 0], [0.008, 0], [0, 0.014]], Array.from({length: 9}, (_, i) => {
    const a = -0.1 + (i / 8) * 1.7
    return {at: [0.0, H[1] + 0.05 + 0.44 * Math.cos(a) * 0.98, H[2] + 0.05 - 0.4 * Math.sin(a)], u: [1, 0, 0], v: [0, Math.cos(a), -Math.sin(a)]}
  })), {...MOULD})
  for (const [x, y, z, a] of [[0.3, 0.5, 0.0, 1.2], [-0.33, 0.95, 0.16, -1.1], [0.36, 0.96, 0.1, 1.2]]) put('stone', turned([[0.035, -0.02], [0.035, 0.03], [0.028, 0.036], [0, 0.036]], 8).rotateX(PI / 2), look, {at: [x, y, z], turn: [0, a, 0]})
}
/** First mould 2: Thumbsquish. Three eyes, two teeth, and sorry for the noise his neighbor makes. */
function shy(s) {
  const put = sitter(s, [6.77, 2.17, -3.72], -0.85),
    look = {...MOULD2, smooth: 40}
  put('stone', turned([[0, 0], [0.27, 0.01], [0.32, 0.08], [0.33, 0.2], [0.3, 0.34], [0.27, 0.42], [0.29, 0.52], [0.3, 0.62], [0.25, 0.74], [0.14, 0.81], [0, 0.83]], 16), look, {size: [1, 1, 0.82]})
  for (const q of [-1, 1]) {
    put('stone', turned([[0, -0.05], [0.1, -0.045], [0.125, 0], [0.1, 0.07], [0, 0.1]], 10), look, {at: [q * 0.19, 0.05, 0.26], size: [1, 1, 1.4]})
    // hands wrung before the chest
    put('stone', tube([[q * 0.29, 0.42, 0.0], [q * 0.36, 0.3, 0.14], [q * 0.2, 0.27, 0.29], [q * 0.06, 0.31, 0.33]], t => 0.07 - 0.012 * t, {n: 8, steps: 7}), look)
    for (const u of [0, 1, 2]) put('stone', tube([[q * 0.07, 0.35 - u * 0.045, 0.34], [q * -0.01, 0.355 - u * 0.045, 0.385], [q * -0.06, 0.34 - u * 0.045, 0.36]], 0.024, {n: 6, steps: 4}), look)
  }
  // three stalks, one for looking, one for looking away, one for hoping
  for (const [x, h, lean, r, gaze] of [[0, 0.3, 0.02, 0.125, 0], [-0.17, 0.17, 0.42, 0.105, -0.5], [0.18, 0.2, -0.4, 0.11, 0.35]]) {
    const top = [x - Math.sin(lean) * h, 0.76 + Math.cos(lean) * h, 0.03]
    put('stone', tube([[x * 0.8, 0.68, 0], [(x * 0.8 + top[0]) / 2, (0.7 + top[1]) / 2, -0.02], top], t => 0.062 - 0.01 * t, {n: 8, steps: 4}), look)
    put('stone', ball(r, 2), {...look, a: '#66808a'}, {at: top})
    put('stone', turned([[r * 1.09, 0], [r * 1.06, 0.03], [r * 0.8, r * 0.78], [0, r * 1.08]], 12), look, {at: top, turn: [-0.35, gaze, 0]})
    put('enamel', turned([[r * 0.42, 0], [r * 0.34, 0.012], [0, 0.018]], 12).rotateX(PI / 2), {...HOLLOW, smooth: 60}, {at: [top[0] + Math.sin(gaze) * r * 0.93, top[1] - r * 0.12, top[2] + Math.cos(gaze) * r * 0.93], turn: [0.1, gaze, 0]})
  }
  // a crooked little mouth with two square teeth
  put('enamel', slab([[-0.12, 0.012], [-0.06, 0.028], [0.05, 0.022], [0.12, 0.04], [0.08, -0.03], [0, -0.05], [-0.08, -0.035]], 0.03, 0.006), {...HOLLOW, smooth: 60}, {at: [0, 0.565, 0.225], turn: [0.02, 0, 0]})
  for (const q of [-1, 1]) put('stone', block(0.045, 0.05, 0.03, 0.008), {...MOULD2, a: '#66808a'}, {at: [q * 0.027, 0.572, 0.25]})
  for (const [x, y, z, r] of [[0.23, 0.64, 0.14, 0.035], [-0.25, 0.5, 0.12, 0.03], [0.27, 0.16, 0.16, 0.04], [-0.24, 0.22, 0.17, 0.03]]) put('stone', ball(r, 1), look, {at: [x, y, z], size: [1, 1, 0.6]})
  for (const [x, y, a] of [[0.29, 0.3, 1.4], [-0.29, 0.62, -1.3]]) put('stone', turned([[0.03, -0.02], [0.03, 0.035], [0.024, 0.04], [0, 0.04]], 8).rotateX(PI / 2), look, {at: [x, y, 0.02], turn: [0, a, 0]})
}
/** The covered ladle they were poured from. It is still warm. */
function ladle(s, [x, y, z]) {
  const o = {at: [x, y, z]},
    wide = (p, n = 14) => warp(turned(p, n), (a, b, c) => [a * 0.62, b, c])
  s.add('stone', wide([[0.27, 0], [0.28, 0.06], [0.2, 0.1], [0.17, 0.16]]), {...o, ...MOULD, smooth: 40})
  s.add('brass', wide([[0.12, 0.14], [0.2, 0.18], [0.27, 0.28], [0.29, 0.42], [0.27, 0.5], [0.28, 0.515], [0.28, 0.54], [0.25, 0.545]]), {...o, ...OLD_BRASS})
  s.add('lamp', wide([[0.235, 0.535], [0.23, 0.575]]), {...o, ...looks.BULB})
  s.add('brass', wide([[0.27, 0.572], [0.285, 0.58], [0.28, 0.61], [0.22, 0.7], [0.11, 0.78], [0.05, 0.8], [0.035, 0.83], [0.06, 0.86], [0.06, 0.89], [0.03, 0.92], [0.012, 0.98], [0, 0.98]]), {...o, ...OLD_BRASS})
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + 0.26
    s.add('brass', block(0.03, 0.06, 0.03, 0.006), {at: [x + 0.165 * Math.sin(a), y + 0.556, z + 0.265 * Math.cos(a)], ...BRASS})
  }
  for (const q of [-1, 1]) s.add('brass', tube([[x, y + 0.36, z + q * 0.27], [x - 0.02, y + 0.4, z + q * 0.36], [x - 0.02, y + 0.52, z + q * 0.37], [x, y + 0.6, z + q * 0.29]], 0.02, {n: 7}), BRASS)
  s.add('brass', tube([[x - 0.12, y + 0.4, z], [x - 0.2, y + 0.43, z], [x - 0.24, y + 0.5, z]], t => 0.045 - 0.018 * t, {n: 8}), BRASS)
}

export function build() {
  const s = new Set3('east')
  for (const z of COLUMNS) column(s, z)
  pier(s)
  // hangings in dark folds behind everything
  s.add('velvet', folds(0, 4.5, 0.1, 4.62, {seed: 21, rows: 7, wide: [0.14, 0.24], deep: 0.06}), {at: [6.985, 0, -7.55], turn: [0, -PI / 2, 0], smooth: 170, along: 'y', ...PLUM, a: '#200b20', c: '#40203c'})
  s.add('brass', tube([[6.9, 4.4, -3.2], [6.9, 4.4, -7.4]], 0.018, {n: 7, straight: true}), BRASS)
  bow(s, COLUMNS[0], COLUMNS[1], 3.78, 0.5)
  bow(s, COLUMNS[1], COLUMNS[2], 2.86, 0.72)
  // bay one: two drums, two giants
  drum(s, -4.72, 0.5, 2.17, 0.5)
  drum(s, -3.74, 0.44, 2.17, 0.46)
  roarer(s)
  shy(s)
  // bay two: the ladle on a lower drum
  drum(s, -6.32, 0.48, 1.5, 0.38)
  ladle(s, [6.77, 1.5, -6.32])
  s.add('brass', mold([[0, 0], [0.04, 0], [0.04, 0.06], [0.02, 0.1], [0, 0.1]], [6.94, 0.088, -7.4], [6.94, 0.088, -3.0], [-1, 0, 0]), OLD_BRASS)
  // banner with three sparks on a hook of the middle column
  const o = banner(s, {at: [6.66, 4.46, -5.62], turn: [0, -0.8, 0], wide: 0.54, high: 1.1, point: 0.2, look: PLUM, thread: THREAD})
  for (const [u, v, r] of [[0.03, -0.42, 0.15], [-0.12, -0.22, 0.085], [-0.1, -0.68, 0.075]]) s.add('brass', spark(r, 0.014), {...o, at: [u, v, 0.03], ...BRASS})
  s.add('brass', tube([[6.86, 4.34, -5.5], [6.76, 4.33, -5.56], [6.68, 4.4, -5.61], [6.66, 4.47, -5.62]], 0.014, {n: 6}), BRASS)
  // over the giants: a bent rail with a violet lantern and three sparks
  s.add('brass', tube([[6.88, 4.3, -3.2], [6.6, 4.42, -3.5], [6.52, 4.45, -4.1], [6.6, 4.42, -4.8], [6.88, 4.3, -5.2]], 0.014, {n: 7}), OLD_BRASS)
  lantern(s, [6.55, 3.75, -3.75], {size: 0.72, chain: 0.44, light: VIOLET})
  for (const [z, y, r, x] of [[-4.18, 3.72, 0.1, 6.52], [-4.5, 3.95, 0.075, 6.55], [-3.42, 3.95, 0.07, 6.62]]) {
    s.add('brass', tube([[x, y + r, z], [x, 4.44, z]], 0.004, {n: 4, straight: true}), OLD_BRASS)
    s.add('brass', spark(r, 0.03, 0.34), {at: [x, y, z], turn: [0, -0.85, 0], ...BRASS})
  }
  return {group: s.finish()}
}
