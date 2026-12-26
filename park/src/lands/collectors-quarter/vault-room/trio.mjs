// The three on the left: Chalkfiend with his chalk still in his head, Honeyknuckle who plays the great key, and Spiral Reef who would rather not be looked at.
import {Set3, turned, tube, block, hull, ring, warp, slab, ball, T, PI, TAU} from '../../../style/pbr/kit.mjs'
import {orb, limb, fuse, carve, sculpt} from '../../../style/pbr/sculpt.mjs'
import {CAST, BRASS as POLISHED, OLD_BRASS as OLD} from './looks.mjs'
import {stand} from './gallery.mjs'
import {STAR, stage, sides, bean, horn, cap, hit, print, stroke, cuff, eye, loop, oval, ribbed, pointing} from './cast.mjs'
import {stud, spark} from './parts.mjs'
export const ready = true
const BRASS = {smooth: 40, stuck: true, ...POLISHED},
  OLD_BRASS = {smooth: 40, stuck: true, ...OLD},
  pair = fn => [-1, 1].forEach(fn)

// ---------------------------------------------------------------- Chalkfiend
const SLATE = '#14141f',
  SLATE2 = '#25263a',
  CHALK = CAST.chalk
const W = y => 0.54 - (y - 0.2) * 0.4,
  D = y => 0.25 - (y - 0.2) * 0.13,
  wedge = (x, y, z) => Math.max((Math.abs(x) - W(y)) * 0.92, (Math.abs(z) - D(y)) * 0.98, y - 1.16, 0.2 - y)
/** A block hewn from slate between two ends: eight sides, uneven like split stone. */
const hewnBar = (a, b, ra, rb, seed = 1, flat = 0.85) => {
  const d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(),
    u = new T.Vector3(0, 0, 1).cross(d).normalize(),
    v = d.clone().cross(u),
    P = []
  for (const [p, r] of [[a, ra], [b, rb]]) for (let i = 0; i < 8; i++) {
    const k = (Math.floor(i / 2) / 4) * TAU + (i % 2 ? 0.3 : -0.3) + PI / 4,
      q = r * (1 + 0.07 * Math.sin(seed * 7 + i * 2.4 + r * 90))
    P.push([0, 1, 2].map(j => p[j] + u.getComponent(j) * q * Math.cos(k) + v.getComponent(j) * q * flat * Math.sin(k)))
  }
  return hull(P)
}
export function chalkfiend(put, q = 1) {
  const fine = q < 1.6
  // the wedge: split slate with cut and chipped corners
  const P = []
  for (const [y, out, cut] of [[0.2, -0.05, 0.05], [0.25, 0, 0.045], [1.1, 0.0, 0.035], [1.16, -0.05, 0.03]]) for (const e of [-1, 1]) for (const f of [-1, 1]) {
    const [w, d] = [W(y) + out * 0.8, D(y) + out * 0.7],
      chip = 0.022 * Math.sin(y * 31 + e * 2 + f * 5)
    P.push([e * (w - cut + chip * 0.5), y, f * d], [e * w, y + (y > 1 ? chip : 0), f * (d - cut)])
  }
  put('matte', hull(P), (x, y, z) => (y > 1.1 ? SLATE2 : SLATE), {smooth: 24})
  // a stub of chalk, worn down to one side, in a collar of dust
  put('matte', pointing([[0.075, -0.05], [0.078, 0.13], [0.07, 0.165], [0.045, 0.18], [0, 0.182]], [0.05, 1.14, 0], [0.12, 1.4, 0.03], sides(11, q)), CHALK, {smooth: 30})
  put('matte', turned([[0.13, 0], [0.125, 0.016], [0.09, 0.03], [0.05, 0.03]], sides(11, q)), '#b9b4c4', {at: [0.05, 1.152, 0], size: [1, 1, 0.8]})
  // two rings of chalk with eyes in them that never agree
  for (const [x, y, r, g] of [[-0.135, 0.865, 0.118, [0.1, -0.25]], [0.13, 0.85, 0.088, [-0.35, -0.1]]]) {
    const z = D(y)
    put('gloss', ring(r, 0.019, {n: sides(24, q), m: sides(6, q)}), CHALK, {at: [x, y, z + 0.008], turn: [-0.13, 0, 0]})
    eye(put, [x, y, z - r * 0.18], r * 0.68, {q, wide: 0, black: 0.52, gaze: g})
  }
  // the grin: one line that could not stop
  const grin = [[-0.24, 0.735], [-0.13, 0.645], [-0.03, 0.73], [0.075, 0.625], [0.17, 0.725], [0.27, 0.7], [0.15, 0.45], [0.06, 0.545], [-0.03, 0.42]],
    g = stroke(grin, 0.021, true),
    from = [0, 0, 1]
  put('matte', print(wedge, grin.slice().reverse(), {up: 0.003, cell: 0.4, from}), '#120e1a')
  put('gloss', print(wedge, g.outline, {holes: g.holes, up: 0.024, cell: 0.4, from}), CHALK)
  // doodles: three strokes of a brow, a rainbow, a star; a cross and a spiral that somebody else added
  const mark = (points, w, color, up = 0.012) => { const l = stroke(points, w); put('gloss', print(wedge, l.outline, {up, cell: 0.4, from}), color) }
  mark([[-0.15, 1.075], [-0.1, 1.02]], 0.016, '#e0289a')
  mark([[0.0, 1.085], [0.005, 1.02]], 0.016, '#ffb21c')
  mark([[0.12, 1.08], [0.1, 1.02]], 0.016, '#28bcc8')
  for (const [c, r, w] of [['#d8309c', 0.15, 0.019], ['#ffa41c', 0.108, 0.018], ['#20b4bc', 0.067, 0.018]]) mark(Array.from({length: 10}, (_, i) => { const a = -1.35 + i * 0.3 + 0.16; return [-0.3 + r * Math.sin(a), 0.33 + r * Math.cos(a)] }), w, c, 0.013)
  const star = Array.from({length: 10}, (_, i) => { const a = (i / 10) * TAU + 0.15, r = i % 2 ? 0.036 : 0.085; return [0.3 + r * Math.sin(a), 0.36 + r * Math.cos(a)] })
  put('gloss', print(wedge, star, {up: 0.02, cell: 0.4, from}), '#f8d81c')
  if (fine) {
    mark([[0.13, 0.32], [0.18, 0.26]], 0.01, '#d85aa0')
    mark([[0.185, 0.315], [0.125, 0.265]], 0.01, '#d85aa0', 0.015)
    mark(Array.from({length: 16}, (_, i) => { const a = i * 0.72, r = 0.008 + i * 0.0032; return [-0.03 + r * Math.sin(a), 0.31 + r * Math.cos(a)] }), 0.006, '#9ade3c')
    for (const [x, y, l, a] of [[-0.2, 0.28, 0.07, 0.5], [0.14, 0.27, 0.09, -0.3], [0.36, 0.52, 0.06, 1.1], [-0.36, 0.33, 0.05, 1.2]]) mark([[x, y], [x + l * Math.cos(a), y + l * Math.sin(a)]], 0.0035, '#6a6880', 0.004)
  }
  pair(e => {
    // blocky arms up in the air, sleeves turned over
    const S = [e * 0.3, 0.76, 0],
      A = [e * 0.52, 1.0, 0.03],
      H = [e * 0.62, 1.15, 0.05]
    put('matte', hewnBar(S, A, 0.125, 0.14, 1 + e), SLATE, {smooth: 24})
    put('matte', hewnBar([e * 0.485, 0.96, 0.027], [e * 0.555, 1.035, 0.035], 0.162, 0.17, 2 + e), SLATE2, {smooth: 24})
    put('matte', hewnBar([e * 0.545, 1.03, 0.035], [e * 0.635, 1.17, 0.055], 0.12, 0.135, 3 + e), SLATE, {smooth: 24})
    for (const i of [-1, 0, 1]) {
      const b = [H[0] + i * 0.078 + e * 0.02, 1.21 - Math.abs(i) * 0.014, 0.07]
      put('matte', hewnBar(b, [b[0] + i * 0.02 + e * 0.01, b[1] + 0.09, b[2] + 0.02], 0.05, 0.042, i, 1), SLATE, {smooth: 24})
      if (fine) put('matte', hewnBar([b[0] + i * 0.019 + e * 0.01, b[1] + 0.082, b[2] + 0.02], [b[0] + i * 0.024 + e * 0.01, b[1] + 0.112, b[2] + 0.027], 0.043, 0.03, i, 1), '#8c889c', {smooth: 24})
    }
    put('matte', hewnBar([H[0] - e * 0.12, 1.12, 0.09], [H[0] - e * 0.19, 1.2, 0.12], 0.045, 0.04, 5, 1), SLATE, {smooth: 24})
    // short legs in black boots
    put('matte', turned([[0.13, 0.06], [0.125, 0.22]], sides(12, q)), '#1c1a26', {at: [e * 0.25, 0, 0]})
    put('gloss', turned([[0.15, 0], [0.175, 0.03], [0.17, 0.09], [0.13, 0.14], [0.06, 0.165], [0, 0.17]], sides(16, q)), '#1a1722', {at: [e * 0.27, 0, 0.05], size: [1, 1, 1.18]})
    if (fine) put('gloss', turned([[0.177, 0.012], [0.187, 0.02], [0.187, 0.034], [0.175, 0.042]], 16), CHALK, {at: [e * 0.27, 0, 0.05], size: [1, 1, 1.18]})
  })
}

// ---------------------------------------------------------------- Honeyknuckle
const AMBER = '#ffa01c',
  RUBBER = '#1c1822',
  BONE = CAST.bone
const belly = orb([0, 0.44, 0], [0.37, 0.32, 0.31])
export function honeyknuckle(put, q = 1, {key = true} = {}) {
  const fine = q < 1.6,
    c = 0.05 * q ** 0.75
  put('gloss', sculpt(fuse(0.05, belly, orb([0, 0.66, 0.02], [0.25, 0.12, 0.22])), {lo: [-0.45, 0.05, -0.4], hi: [0.45, 0.86, 0.4], cell: c}), AMBER)
  // the hatch on the belly, and a black gaiter for the neck
  if (fine) {
    const l = stroke([[-0.16, 0.3], [-0.12, 0.2], [0.12, 0.2], [0.17, 0.32], [0.05, 0.37], [-0.02, 0.33]], 0.007, true)
    put('matte', print(belly, l.outline, {holes: l.holes, up: 0.003, cell: 0.09}), '#6a2c08')
    for (const [x, y] of [[-0.11, 0.26], [0.115, 0.25]]) { const h = hit(belly, [x, y, 1], [0, 0, -1]).at; put('brass', stud(0.014, 0.01), BRASS, {at: h, turn: [PI / 2 + 0.4, 0, 0]}) }
  }
  put('matte', turned([[0.24, 0.66], [0.27, 0.68], [0.24, 0.7], [0.27, 0.72], [0.24, 0.74]], sides(18, q)), RUBBER, {size: [1, 1, 0.92]})
  // head: a dark face in an amber helmet
  const up = put.turned([0, 0.75, 0], [0.1, 0, 0])
  up('matte', turned(Array.from({length: 8}, (_, i) => [0.325 * Math.sin((i / 7) * PI), 0.98 - 0.29 * Math.cos((i / 7) * PI)]).map(([x, y]) => [Math.max(0, x), y]), sides(18, q)), RUBBER, {size: [1, 1, 0.86]})
  const shell = carve(0.03, orb([0, 0.98, -0.02], [0.375, 0.345, 0.34]), orb([0, 0.96, 0.4], [0.31, 0.265, 0.4]))
  up('gloss', sculpt(shell, {lo: [-0.45, 0.55, -0.42], hi: [0.45, 1.4, 0.4], cell: c}), AMBER)
  up('gloss', loop(Array.from({length: fine ? 26 : 12}, (_, i) => { const a = (i / (fine ? 26 : 12)) * TAU, h = hit(orb([0, 0.98, -0.02], [0.375, 0.345, 0.34]), [0.315 * Math.sin(a), 0.965 + 0.27 * Math.cos(a), 1], [0, 0, -1]).at; return h }), 0.03, sides(7, q)), '#ffa428')
  const jaw = orb([0, 0.77, 0.08], [0.27, 0.13, 0.25])
  up('gloss', turned(Array.from({length: 7}, (_, i) => [0.27 * Math.sin((i / 6) * PI), -0.13 * Math.cos((i / 6) * PI)]).map(([x, y]) => [Math.max(0, x), y]), sides(20, q)), AMBER, {at: [0, 0.77, 0.08], size: [1, 1, 0.93]})
  if (fine) { const l = stroke([[-0.06, 0.79], [-0.02, 0.775], [0.03, 0.776], [0.075, 0.8]], 0.007); up('matte', print(jaw, l.outline, {up: 0.003, cell: 0.05}), '#4a1c06') }
  // crest: a cast handle with three slots
  up('gloss', block(0.16, 0.05, 0.3, 0.02), '#ffa428', {at: [0, 1.325, 0.02], turn: [0.16, 0, 0]})
  if (fine) for (const i of [-1, 0, 1]) up('matte', block(0.018, 0.012, 0.07, 0.004), RUBBER, {at: [i * 0.036, 1.338, 0.13], turn: [0.16, 0, 0]})
  // goggles he never takes off
  pair(e => {
    const at = [e * 0.162, 0.965, 0.275],
      turn = [0.02, e * 0.2, 0],
      n = sides(26, q)
    up('brass', turned([[0.135, -0.05], [0.165, -0.04], [0.17, 0.0], [0.166, 0.03], [0.152, 0.042], [0.138, 0.036], [0.134, 0.01]], n).rotateX(PI / 2), OLD_BRASS, {at, turn})
    up('eye', turned([[0.138, 0], [0.122, 0.03], [0.088, 0.052], [0.045, 0.063], [0, 0.066]], n).rotateX(PI / 2), '#17b0a6', {at, turn})
    const spot = (x, y, r, tone) => up('eye', cap(0.05, r, sides(10, q), 1), tone, {at: [at[0] + x, at[1] + y, at[2] + 0.018], turn: [-0.3, 0, 0]})
    spot(-0.045, 0.05, 0.42, '#e8fffa')
    if (fine) spot(0.04, -0.045, 0.24, '#7af0e0')
    if (fine) for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.3; up('brass', stud(0.009, 0.007), BRASS, {at: [at[0] + 0.152 * Math.sin(a) * 0.98, at[1] + 0.152 * Math.cos(a), at[2] + 0.04 - e * 0.03 * Math.sin(a)], turn: [PI / 2, 0, 0]}) }
    up('brass', turned([[0.1, 0], [0.105, 0.03], [0.09, 0.055], [0.055, 0.065], [0.045, 0.085], [0, 0.09]], sides(16, q)), BRASS, {at: [e * 0.35, 0.95, 0], turn: [0, 0, -e * PI / 2]})
    // legs and boots of bone, soled in brass
    put('matte', tube([[e * 0.17, 0.26, 0.0], [e * 0.2, 0.08, 0.02]], fine ? ribbed(0.095, 0.1, 4, 0.016) : 0.098, {n: sides(12, q), steps: fine ? 14 : 1}), RUBBER)
    put('gloss', turned([[0.14, 0.015], [0.155, 0.05], [0.148, 0.1], [0.11, 0.145], [0.05, 0.168], [0, 0.17]], sides(16, q)), BONE, {at: [e * 0.22, 0, 0.06], size: [1, 1, 1.15]})
    put('brass', turned([[0.13, 0], [0.156, 0.002], [0.16, 0.018], [0.15, 0.026]], sides(16, q)), OLD_BRASS, {at: [e * 0.22, 0, 0.06], size: [1, 1, 1.15]})
  })
  up('brass', block(0.07, 0.036, 0.03, 0.01), BRASS, {at: [0, 0.985, 0.31]})
  if (!key) return
  // the great key across his belly, held like something to play
  const K = put.turned([0, 0.44, 0.4], [0, -0.04, 0.42]),
    y = 0.44,
    z = 0.4
  const bar = (x0, x1, r, look = BRASS) => K('brass', pointing([[r * 0.86, 0], [r, 0.008], [r, x1 - x0 - 0.008], [r * 0.86, x1 - x0]], [x0, y, z], [x1, y, z], sides(12, q)), look)
  bar(-0.46, 0.27, 0.038)
  for (const [x, r, w] of [[-0.49, 0.05, 0.04], [-0.24, 0.054, 0.035], [0.02, 0.06, 0.05], [0.2, 0.054, 0.03], [0.245, 0.066, 0.035]]) bar(x, x + w, r, x === 0.02 ? BRASS : OLD_BRASS)
  // its bit: a comb with a notch nobody has a lock for
  K('brass', slab([[-0.11, 0.02], [0.11, 0.02], [0.11, -0.2], [0.05, -0.2], [0.05, -0.12], [0.02, -0.12], [0.02, -0.17], [-0.03, -0.17], [-0.03, -0.1], [-0.06, -0.1], [-0.06, -0.2], [-0.11, -0.2]], 0.045, 0.01, fine ? {holes: [[[-0.035, -0.05], [0, -0.022], [0.035, -0.05], [0, -0.078]]]} : {}), BRASS, {at: [-0.35, y - 0.03, z - 0.022]})
  // its bow: three rings around a spark
  for (const [a, R, r] of [[0, 0.1, 0.028], [2.1, 0.066, 0.022], [-2.1, 0.066, 0.022]]) K('brass', ring(R, r, {n: sides(18, q), m: sides(8, q)}), BRASS, {at: [0.4 + (a ? 0.0 : 0.02) + 0.13 * Math.cos(a) * (a ? 0.35 : 0), y + 0.13 * Math.sin(a) * 1.08, z]})
  if (fine) K('brass', spark(0.085, 0.02, 0.36), OLD_BRASS, {at: [0.42, y, z - 0.01]})
  // arms and the knuckles he is named for
  const hand = (e, S, E, H, dir) => {
    put('gloss', orbShape(0.095, q), AMBER, {at: S})
    put('matte', tube([S, E, H], fine ? ribbed(0.07, 0.066, 6, 0.012) : 0.07, {n: sides(10, q), steps: fine ? 18 : 3}), RUBBER)
    put('gloss', pointing([[0.07, -0.05], [0.1, -0.045], [0.108, 0], [0.09, 0.03]], [H[0] + (E[0] - H[0]) * 0.42, H[1] + (E[1] - H[1]) * 0.42, H[2] + (E[2] - H[2]) * 0.42], H, sides(12, q)), BONE)
    put('gloss', orbShape(0.098, q), BONE, {at: H, size: [1, 0.95, 0.8]})
    for (let i = 0; i < 4; i++) {
      const u = (i - 1.5) * 0.052,
        a = [H[0] + dir[0] * u + 0.0, H[1] + dir[1] * u, H[2] + 0.055],
        out = [-dir[1] * e, dir[0] * e]
      put('gloss', bean([a[0] - out[0] * 0.05, a[1] - out[1] * 0.05, a[2]], [a[0] + out[0] * 0.05, a[1] + out[1] * 0.05, a[2] + 0.024], 0.032, 0.029, sides(8, q), 2), BONE)
    }
  }
  hand(-1, [-0.33, 0.62, 0.06], [-0.42, 0.5, 0.2], [-0.22, 0.51, 0.43], [0.9, 0.42])
  hand(1, [0.33, 0.62, 0.06], [0.45, 0.46, 0.22], [0.24, 0.55, 0.43], [0.9, 0.42])
}
const orbShape = (r, q) => new T.IcosahedronGeometry(r, q < 1.6 ? 2 : 1)

// ---------------------------------------------------------------- Spiral Reef
const ICE = '#7cc4e4',
  ICE2 = '#a8dcf0',
  COBALT = '#3a3fae',
  LILAC = '#8a4fd0',
  mix = (a, b, t) => '#' + new T.Color(a).lerp(new T.Color(b), Math.min(1, Math.max(0, t))).getHexString()
const HEAD = orb([0, 0.86, 0.02], [0.31, 0.275, 0.26]),
  SLIM = above(fuse(0.1, limb([0, 0.56, 0], [0, 0.3, 0], 0.17, 0.2), limb([-0.12, 0.24, 0], [-0.16, 0.1, 0.02], 0.13, 0.12), limb([0.12, 0.24, 0], [0.16, 0.1, 0.02], 0.13, 0.12), orb([-0.18, 0.085, 0.07], [0.135, 0.105, 0.17]), orb([0.18, 0.085, 0.07], [0.135, 0.105, 0.17]), limb([-0.12, 0.6, 0], [-0.25, 0.53, 0.02], 0.085, 0.075), limb([0.12, 0.6, 0], [0.25, 0.5, 0.02], 0.085, 0.075)))
function above(f) { return (x, y, z) => Math.max(f(x, y, z), -y + 0.004) }
/** One loop of lace: an open petal of a bar as thick as a finger, with a drop hanging in its hole. a: angle on the crown, lean: forward or back. */
function lace(put, a, long, lean, q, z0) {
  const c = [Math.sin(a), Math.cos(a)],
    n = q < 1.6 ? 13 : 8,
    r0 = 0.235,
    P = Array.from({length: n}, (_, i) => {
      const t = (i / n) * TAU,
        u = (long * (1 - Math.cos(t))) / 2,
        w = 0.08 * Math.sin(t) * (0.62 + 0.55 * (u / long)),
        curl = 0.9 * (u / long) ** 2 * long * 0.35 * Math.sign(a || 0.3)
      return [c[0] * (r0 + u) + c[1] * (w + curl), 0.9 + c[1] * (r0 + u) * 0.98 - c[0] * (w + curl), z0 + lean * u]
    }),
    tone = (x, y) => { const d = Math.hypot(x, y - 0.9); return d < 0.38 ? mix(ICE, '#4a78d0', (d - 0.24) / 0.14) : mix('#4a78d0', '#b06ae0', (d - 0.38) / 0.2) }
  put('gloss', loop(P, 0.027, sides(7, q)), tone)
  const k = r0 + long * 0.55
  if (q < 1.6) put('gloss', turned([[0, -0.05], [0.02, -0.03], [0.026, 0], [0.014, 0.04], [0, 0.06]], 7), '#d0a8ff', {at: [c[0] * k + c[1] * 0.03 * Math.sign(a || 0.3), 0.9 + c[1] * k * 0.98 - c[0] * 0.03 * Math.sign(a || 0.3), z0 + lean * long * 0.55], turn: [0, 0, -a]})
}
export function spiralReef(put, q = 1) {
  const fine = q < 1.6,
    c = 0.043 * q ** 0.75
  put('gloss', sculpt(SLIM, {lo: [-0.42, -0.08, -0.3], hi: [0.42, 0.8, 0.34], cell: c}), (x, y) => mix('#5aa6d8', ICE2, (y - 0.05) / 0.5))
  const up = put.turned([0, 0.66, 0], [0.06, 0, -0.05])
  up('gloss', turned(Array.from({length: 10}, (_, i) => [0.31 * Math.sin((i / 9) * PI), -0.275 * Math.cos((i / 9) * PI)]).map(([x, y]) => [Math.max(0, x), y]), sides(24, q)), (x, y) => mix(ICE2, '#6ab4e0', (y + 0.05) / 0.3), {at: [0, 0.86, 0.02], size: [1, 1, 0.84]})
  // eleven loops from ice to lilac, and a second row behind them
  for (let i = 0; i < 11; i++) {
    const a = (i - 5) * 0.4
    lace(up, a, 0.265 + 0.035 * Math.cos(i * 2.2), i % 2 ? 0.28 : -0.12, q, i % 2 ? 0.05 : -0.03)
  }
  if (fine) for (let i = 0; i < 10; i++) lace(up, (i - 4.5) * 0.42, 0.2, -0.5, 1.7, -0.1)
  // eyes as large as his doubts, a small smile, blushing cheeks
  pair(e => {
    const h = hit(HEAD, [e * 0.125, 0.87, 1], [0, 0, -1])
    up('eye', orbShape(0.084, q), '#120e1c', {at: [h.at[0], h.at[1], h.at[2] - 0.034], size: [0.88, 1.16, 0.62], turn: [0, e * 0.42, 0]})
    const spot = (x, y, r) => up('eye', orbShape(r, 2), '#ffffff', {at: [h.at[0] + x, h.at[1] + y, h.at[2] + 0.0135 - (e * x > 0 ? 0.012 : 0)], size: [1, 1.1, 0.4], turn: [0, e * 0.4, 0]})
    spot(-0.022, 0.04, 0.024)
    if (fine) spot(0.024, -0.04, 0.011)
    if (fine) up('gloss', print(HEAD, Array.from({length: 12}, (_, i) => [e * 0.215 + 0.034 * Math.sin((i / 12) * TAU), 0.775 + 0.02 * Math.cos((i / 12) * TAU)]).reverse(), {up: 0.004, cell: 0.05}), '#b48ce0')
  })
  const l = stroke([[-0.04, 0.752], [-0.015, 0.737], [0.015, 0.737], [0.04, 0.752]], 0.0065)
  up('gloss', print(HEAD, l.outline, {up: 0.003, cell: 0.05}), '#26406a')
  // a burst of cobalt on the chest, a spiral in it, a green stone in the middle
  const y = 0.49,
    burst = Array.from({length: 22}, (_, i) => { const a = (i / 22) * TAU, r = i % 2 ? 0.095 : i % 4 ? 0.16 : 0.185; return [r * Math.sin(a), y + r * Math.cos(a)] })
  put('gloss', print(SLIM, burst, {up: 0.009, cell: 0.06 * q}), COBALT)
  const g = hit(SLIM, [0, y, 1], [0, 0, -1]).at
  if (fine) { const sp = stroke(Array.from({length: 22}, (_, i) => { const a = i * 0.5, r = 0.066 + i * 0.0021; return [r * Math.sin(a), y + r * Math.cos(a)] }), 0.0055); put('gloss', print(SLIM, sp.outline, {up: 0.015, cell: 0.05}), ICE2) }
  put('brass', ring(0.062, 0.012, {n: sides(18, q), m: 6}), BRASS, {at: [0, y, g[2] + 0.012]})
  put('eye', turned([[0.058, 0], [0.05, 0.026], [0.03, 0.042], [0, 0.047]], sides(14, q)).rotateX(PI / 2), '#16c878', {at: [0, y, g[2] + 0.008]})
  put('eye', cap(0.03, 0.5, 8, 1), '#d8ffe8', {at: [-0.014, y + 0.016, g[2] + 0.026], turn: [-0.3, -0.2, 0]})
  // diamonds on hips and shins
  pair(e => {
    for (const [x, yy, r] of [[0.165, 0.33, 0.045], [0.215, 0.24, 0.05], [0.14, 0.2, 0.036]]) put('gloss', print(SLIM, [[e * x - r * 0.8, yy], [e * x, yy - r], [e * x + r * 0.8, yy], [e * x, yy + r]], {up: 0.007, cell: 0.06 * q}), e > 0 ? COBALT : LILAC)
    for (const i of [-1, 0, 1]) put('gloss', bean([e * 0.185 + i * 0.075, 0.05, 0.19 - Math.abs(i) * 0.03], [e * 0.185 + i * 0.08, 0.045, 0.225 - Math.abs(i) * 0.035], 0.045, 0.034, sides(8, q), 2), ICE2)
  })
  // one hand waves, the other does not know where to go
  const glove = (P, dirs, thumb) => {
    const [a, b, h] = P
    put('gloss', tube(P, t => 0.074 - 0.012 * t, {n: sides(10, q), steps: 5}), ICE)
    put('gloss', pointing([[0.05, -0.03], [0.088, -0.024], [0.094, 0], [0.084, 0.02], [0.06, 0.028]], [h[0] + (b[0] - h[0]) * 0.32, h[1] + (b[1] - h[1]) * 0.32, h[2] + (b[2] - h[2]) * 0.32], h, sides(12, q)), LILAC)
    put('gloss', orbShape(0.085, q), COBALT, {at: h, size: [1, 1.06, 0.7]})
    for (const [x, y, r = 0.031] of [...dirs, thumb]) put('gloss', bean([h[0] + x * 0.5, h[1] + y * 0.5, h[2] + 0.014], [h[0] + x, h[1] + y, h[2] + 0.034], r, r * 0.88, sides(8, q), 2), COBALT)
  }
  glove([[-0.22, 0.55, 0.02], [-0.37, 0.6, 0.08], [-0.41, 0.78, 0.13]], [[-0.085, 0.11], [-0.01, 0.145], [0.065, 0.115]], [0.1, 0.0])
  glove([[0.22, 0.53, 0.02], [0.35, 0.44, 0.07], [0.42, 0.32, 0.13]], [[0.085, -0.06], [0.05, -0.115], [-0.02, -0.12]], [0.05, 0.085])
}
export function build() {
  const s = new Set3('trio')
  ;[chalkfiend, honeyknuckle, spiralReef].forEach((fn, i) => fn(stage(s, {at: [stand(i).at[0], stand(i).at[1], stand(i).at[2] + 0.02], turn: [0, 0.16 - 0.08 * i, 0]}), STAR))
  return {group: s.finish()}
}
