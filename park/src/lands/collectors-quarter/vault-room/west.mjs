// West wall: a green arcade with the bottle collection. Never deeper than 0.25 m at the floor, 0.40 above the counter.
import {Set3, block, turned, tube, rope, ring, slab, hull, leaf, ball, warp, T, PI, TAU} from '../../../style/pbr/kit.mjs'
import * as looks from './looks.mjs'
import {mold, arch, stud, keyhole, spark, almond, lantern, banner} from './parts.mjs'
export const ready = true
const {WINE, PLUM, CRIMSON, CLEAR, TIMBER} = looks,
  BRASS = {smooth: 35, ...looks.BRASS},
  OLD_BRASS = {smooth: 35, ...looks.OLD_BRASS},
  GREEN = {smooth: 35, ...looks.BOTTLE},
  NIGHT = {smooth: 35, ...looks.NIGHT},
  DARK = {smooth: 35, ...looks.NIGHT, a: '#134038', b: '#04100f', c: '#0c2c28', wear: 0, rough: 0.95, coat: 0, gloss: 0.05}, // the back of the bays
  THREAD = {a: '#d9a04a', b: '#7a4a1c', c: '#ffdc94', k: [160], wear: 0.1},
  BREW = {a: '#10b48c', b: '#043c36', c: '#8affdc', k: [0.7, 0.6, 0, 0.7], smooth: 70}, // goo: what glows green in the bottles
  FERN = {a: '#e42c70', b: '#7a1040', c: '#ff8ab0', wear: 0}, // leaf
  AMETHYST = {a: '#a04cf4', b: '#4a14a0', c: '#ffb8ff', k: [7, 1, 1], wear: 0} // crystal: cut violet stones
export const COLUMNS = [0.15, -1.97, -4.1, -6.22]
const BACK = -3.985, // the dark behind the glass
  FACE = -3.86, // the front of the arcade
  east = {turn: [0, PI / 2, 0]} // makes a flat shape look into the room: its x runs toward -z

/** A shape drawn in the wall: u to the north (-z), v up, standing out from x. */
const onWall = (s, m, shape, x, y, z, look) => s.add(m, shape, {at: [x, y, z], ...east, ...look})

function column(s, z, near) {
  s.add('enamel', block(0.26, 0.3, 0.34, 0.02), {at: [-3.88, 0.235, z], ...GREEN})
  s.add('enamel', turned([[0.17, 0.38], [0.165, 0.42], [0.125, 0.47], [0.118, 0.52], [0.112, 2.58], [0.12, 2.64]], 10), {at: [-3.9, 0, z], ...GREEN, smooth: 0})
  s.add('brass', turned([[0.15, 0.36], [0.178, 0.375], [0.18, 0.4], [0.165, 0.42], [0.135, 0.47], [0.14, 0.48], [0.128, 0.5], [0.11, 0.5]], 14), {at: [-3.9, 0, z], ...OLD_BRASS})
  s.add('brass', turned([[0.11, 2.56], [0.13, 2.565], [0.132, 2.585], [0.12, 2.6], [0.12, 2.66], [0.15, 2.7], [0.172, 2.735], [0.172, 2.76], [0, 2.76]], 14), {at: [-3.9, 0, z], ...BRASS})
  s.add('brass', block(0.22, 0.06, 0.37, 0.014), {at: [-3.86, 2.79, z], ...BRASS})
  s.add('brass', block(0.03, 0.09, 0.4, 0.01), {at: [-3.9, 0.12, z], ...OLD_BRASS})
  // above the capital the column goes on as a flat pier
  s.add('enamel', block(0.16, 1.78, 0.2, 0.018), {at: [-3.9, 3.71, z], ...GREEN})
  onWall(s, 'brass', slab([[-0.055, 0], [0.055, 0], [0.055, 0.62], [0, 0.7], [-0.055, 0.62]], 0.012, 0.004, {holes: [[[-0.042, 0.013], [-0.042, 0.612], [0, 0.674], [0.042, 0.612], [0.042, 0.013]]]}), -3.822, 2.88, z, OLD_BRASS)
  if (near) return
  for (const y of [2.95, 3.42]) onWall(s, 'brass', stud(0.013, 0.008).rotateX(PI / 2), -3.82, y, z, BRASS)
}
/** The wall of one bay between two columns, with its arch and the row of slanted panes above. */
function bay(s, z0, z1, n) {
  const mid = (z0 + z1) / 2,
    half = (z0 - z1) / 2 - 0.1,
    rx = half - 0.06,
    ry = 0.74,
    y0 = 2.82,
    hole = Array.from({length: 17}, (_, i) => [rx * Math.cos((i / 16) * PI), ry * Math.sin((i / 16) * PI)])
  onWall(s, 'enamel', slab([[half, 0], [half, 0.86], [-half, 0.86], [-half, 0], ...hole.reverse()], 0.1, 0.004), FACE - 0.1, y0, mid, GREEN)
  const side = [0, 0, -1],
    front = [1, 0, 0],
    m = [FACE, y0, mid]
  s.add('brass', arch([[-0.012, -0.11], [0.03, -0.11], [0.035, 0.02], [0.02, 0.032], [0, 0.028], [-0.012, 0.012]], m, rx, ry, side, front, {n: 18}), BRASS)
  s.add('brass', arch([[0.09, -0.01], [0.13, -0.01], [0.125, 0.022], [0.108, 0.03], [0.095, 0.018]], m, rx, ry, side, front, {n: 18}), OLD_BRASS)
  for (let i = 1; i < 12; i++) {
    const a = (i / 12) * PI
    onWall(s, 'brass', stud(0.012, 0.008).rotateX(PI / 2), FACE, y0 + (ry + 0.065) * Math.sin(a), mid - (rx + 0.065) * Math.cos(a), OLD_BRASS)
  }
  // keystone
  onWall(s, 'brass', slab([[-0.05, -0.06], [0.05, -0.06], [0.075, 0.13], [0, 0.17], [-0.075, 0.13]], 0.09, 0.012), FACE - 0.02, y0 + ry, mid, BRASS)
  onWall(s, 'enamel', slab(keyhole(0.09), 0.006, 0.002), FACE + 0.068, y0 + ry + 0.045, mid, NIGHT)
  // band with panes, leaning like the fan of a hand of cards
  s.add('brass', mold([[0, 0], [0.05, 0], [0.075, 0.02], [0.075, 0.045], [0.055, 0.06], [0.06, 0.085], [0, 0.09]], [FACE - 0.03, 3.68, z0 - 0.1], [FACE - 0.03, 3.68, z1 + 0.1], front), OLD_BRASS)
  s.add('enamel', block(0.03, 0.86, 2 * half, 0.004), {at: [FACE - 0.06, 4.2, mid], ...NIGHT})
  const p = (2 * half) / 4
  for (let i = 0; i < 4; i++) {
    const u = -half + p * (i + 0.5),
      lean = (i - 1.5) * 0.055,
      q = (w, h) => [[-w - lean, -h], [w - lean, -h], [w + lean, h], [-w + lean, h]]
    onWall(s, 'enamel', slab(q(p / 2 - 0.02, 0.375), 0.045, 0.01, {holes: [q(p / 2 - 0.075, 0.32).reverse()]}), FACE - 0.045, 4.18, mid - u, GREEN)
    onWall(s, 'brass', slab(q(p / 2 - 0.055, 0.34), 0.03, 0.01, {holes: [q(p / 2 - 0.088, 0.307).reverse()]}), FACE - 0.012, 4.18, mid - u, OLD_BRASS)
    onWall(s, 'enamel', slab(q(p / 2 - 0.1, 0.29), 0.013, 0.005), FACE - 0.047, 4.18, mid - u, DARK)
    for (const [a, b] of [[-1, -1], [1, 1]]) onWall(s, 'brass', stud(0.014, 0.009).rotateX(PI / 2), FACE, 4.18 + b * 0.348, mid - u - (a * (p / 2 - 0.05) + b * lean), BRASS)
  }
  // back
  s.add('enamel', block(0.02, 2.36, 2 * half, 0.003), {at: [BACK, 2.42, mid], ...DARK})
  if (n) for (let i = 1; i < 9; i++) s.add('enamel', mold([[-0.014, 0], [0.014, 0], [0.008, 0.012], [-0.008, 0.012]], [BACK + 0.01, 1.25, z0 - 0.1 - (2 * half * i) / 9], [BACK + 0.01, 3.56, z0 - 0.1 - (2 * half * i) / 9], [0, 0, 1], front), DARK) // boards side by side, not one empty sheet
  // counter: wine panels between brass stiles, a thick brass-edged board
  const deep = n ? 0.38 : 0.24
  s.add('enamel', block(0.16, 0.98, 2 * half, 0.01), {at: [-3.905, 0.69, mid], ...WINE, smooth: 35})
  s.add('wood', block(deep - 0.03, 0.04, 2 * half + 0.04, 0.008), {at: [-4 + deep / 2, 1.215, mid], along: 'z', ...TIMBER})
  s.add('brass', mold([[-0.03, -0.035], [0, -0.035], [0.012, -0.02], [0.014, 0.012], [0, 0.026], [-0.03, 0.028]], [-4 + deep - 0.02, 1.214, z0 - 0.09], [-4 + deep - 0.02, 1.214, z1 + 0.09], front), BRASS)
  s.add('brass', mold([[0, 0], [0.04, 0], [0.04, 0.05], [0.025, 0.075], [0, 0.08]], [-3.825, 0.12, z0 - 0.1], [-3.825, 0.12, z1 + 0.1], front), OLD_BRASS)
  for (let i = 0; i <= 4; i++) {
    const z = z0 - 0.13 - ((2 * half - 0.06) * i) / 4
    s.add('brass', block(0.05, 1.1, 0.055, 0.012), {at: [-3.812, 0.64, z], ...OLD_BRASS})
    if (n) s.add('brass', slab([[0, 0], [0.13, 0], [0.12, -0.025], [0.05, -0.05], [0.025, -0.14], [0, -0.16]], 0.03, 0.008), {at: [-3.79, 1.18, z + 0.015], ...OLD_BRASS}) // bracket under the board
    if (i < 4) onWall(s, 'brass', slab([[-0.17, -0.36], [0.17, -0.36], [0.17, 0.36], [-0.17, 0.36]], 0.012, 0.004, {holes: [[[-0.157, -0.347], [-0.157, 0.347], [0.157, 0.347], [0.157, -0.347]]]}), -3.828, 0.68, z - (2 * half - 0.06) / 8, OLD_BRASS)
  }
}
/** Glass: turned, but pressed flat toward the wall where it is wide. */
const FLAT = 0.165
function bottle(s, material, profile, [x, y, z], look, {k = 1, n = 16, flat = FLAT} = {}) {
  const g = turned(profile.map(([r, h]) => [r * k, h * k]), n)
  s.add(material, warp(g, (a, b, c) => {
    const r = Math.hypot(a, c)
    return [r > flat ? (a * flat) / r + (a - (a * flat) / r) * 0.12 : a, b, c]
  }), {at: [x, y, z], smooth: 50, ...look})
}
const stopper = (s, [x, y, z], k) => s.add('brass', turned([[0.05, -0.05], [0.062, -0.045], [0.062, -0.02], [0.05, -0.012], [0.05, 0.02], [0.09, 0.05], [0.1, 0.075], [0.075, 0.1], [0.045, 0.115], [0.03, 0.14], [0.036, 0.16], [0.03, 0.185], [0, 0.195]].map(p => p.map(v => v * k)), 12), {at: [x, y, z], ...BRASS})

function bigFlask(s) {
  const at = [-3.79, 1.24, -4.95]
  s.add('brass', warp(turned([[0.43, 0], [0.435, 0.02], [0.4, 0.05], [0.37, 0.06], [0.35, 0.085], [0.26, 0.09]], 20), (a, b, c) => [a * 0.44, b, c]), {at, ...BRASS})
  bottle(s, 'glass', [[0, 0.07], [0.2, 0.075], [0.32, 0.14], [0.395, 0.26], [0.415, 0.38], [0.385, 0.51], [0.295, 0.63], [0.17, 0.71], [0.108, 0.78], [0.096, 0.98], [0.13, 1.0], [0.13, 1.03], [0.1, 1.04]], at, {...CLEAR, k: [0.07]}, {n: 20})
  bottle(s, 'goo', [[0, 0.085], [0.19, 0.09], [0.305, 0.152], [0.378, 0.265], [0.398, 0.38], [0.394, 0.42], [0, 0.43]], at, BREW, {n: 28, flat: FLAT - 0.014})
  stopper(s, [at[0], 2.28, at[2]], 1.35)
  // the corkroot: a seedling that winds itself upward. Square stem, seeds along its edge, two first leaves, a bud that glows
  const g = s.part('corkroot', [at[0], at[1], at[2]]),
    o = {into: 'corkroot'},
    P = t => {
      const a = -0.6 + t * 1.75 * TAU,
        r = t < 0.62 ? 0.05 + 0.125 * Math.cos((t / 0.62) * (PI / 2)) : 0.05
      return [Math.min(r, 0.062) * Math.cos(a), 0.17 + 0.74 * t, r * Math.sin(a)]
    },
    N = 46
  s.add('vinyl', tube(Array.from({length: N}, (_, i) => P(i / (N - 1))), t => 0.084 - 0.045 * t ** 0.8, {n: 8, straight: true}), {...o, a: '#e8628c', b: '#9c2450', c: '#ffc4d4', rough: 0.25, coat: 0.8, wear: 0, smooth: 50})
  for (let i = 4; i < 26; i += 1.5) {
    const t = i / 30,
      [x, y, z] = P(t),
      l = Math.hypot(x, z),
      out = 1 + (0.068 - 0.038 * t ** 0.8) / l
    s.add('brass', ball(0.0085 - 0.003 * t, 0), {...o, at: [x * out, y, z * out], ...BRASS})
  }
  const tip = P(1)
  s.add('crystal', hull([[0, 0.075, 0], [0, -0.02, 0], [0.026, 0.02, 0], [-0.013, 0.02, 0.022], [-0.013, 0.02, -0.022]]), {...o, at: tip, ...AMETHYST})
  for (const [t, a] of [[0.62, 0.4], [0.8, 2.6]]) s.add('leaf', leaf(0.1, 0.05, 0.5, 3), {...o, at: P(t), turn: [0.9, a, 0], ...FERN})
  // bubbles stand along the glass
  for (const [y, z, r] of [[0.42, 0.2, 0.012], [0.47, 0.16, 0.009], [0.4, -0.24, 0.014], [0.53, -0.12, 0.008], [0.61, 0.05, 0.007]]) s.add('glass', ball(r, 1), {at: [at[0] + 0.1, at[1] + y, at[2] + z], smooth: 50, ...CLEAR, k: [0.07]})
  return g
}
function globe(s) {
  const [x, y, z] = [-3.79, 1.24, -5.74]
  // a drawer box of brass and black enamel
  s.add('enamel', block(0.26, 0.2, 0.34, 0.02), {at: [x, y + 0.11, z], ...NIGHT})
  for (const q of [-1, 1]) s.add('brass', block(0.28, 0.21, 0.03, 0.008), {at: [x, y + 0.11, z + q * 0.17], ...OLD_BRASS})
  onWall(s, 'brass', slab([[-0.07, -0.06], [0.07, -0.06], [0.07, 0.06], [-0.07, 0.06]], 0.014, 0.004, {holes: [[[-0.055, -0.045], [-0.055, 0.045], [0.055, 0.045], [0.055, -0.045]]]}), x + 0.13, y + 0.11, z - 0.06, BRASS)
  s.add('brass', stud(0.018, 0.02), {at: [x + 0.13, y + 0.11, z + 0.09], turn: [0, 0, -PI / 2], ...BRASS})
  s.add('brass', turned([[0.13, 0], [0.13, 0.02], [0.09, 0.035], [0.08, 0.06], [0.12, 0.085], [0.17, 0.095], [0.17, 0.115], [0, 0.115]], 14), {at: [x, y + 0.21, z], ...BRASS})
  bottle(s, 'glass', [[0.12, 0], [0.19, 0.06], [0.235, 0.16], [0.24, 0.24], [0.21, 0.35], [0.14, 0.43], [0.06, 0.47], [0.05, 0.48]], [x, y + 0.32, z], {...CLEAR, k: [0.07]}, {n: 18})
  stopper(s, [x, y + 0.83, z], 0.7)
  for (const [u, h, w, lean, d] of [[0, 0.32, 0.055, 0.03, 0], [-0.07, 0.24, 0.045, -0.42, 0.02], [0.07, 0.25, 0.045, 0.45, -0.02], [-0.03, 0.15, 0.036, -0.2, 0.07], [0.05, 0.14, 0.034, 0.28, 0.07], [0.1, 0.17, 0.036, 0.85, 0.03], [-0.1, 0.16, 0.036, -0.85, 0.03]])
    s.add('crystal', hull([0, 1, 2, 3, 4].flatMap(i => {
      const a = (i / 5) * TAU + u * 9
      return [[w * 0.6 * Math.cos(a), 0, w * 0.6 * Math.sin(a)], [w * Math.cos(a), h * 0.66, w * Math.sin(a)]]
    }).concat([[0, h, 0]])), {at: [x + d, y + 0.33, z - u], turn: [lean, 0, 0], ...AMETHYST})
}
const FORMS = [
  [[0, 0], [0.1, 0.01], [0.15, 0.08], [0.16, 0.16], [0.12, 0.26], [0.06, 0.31], [0.05, 0.36], [0.062, 0.37], [0.05, 0.38]],
  [[0, 0], [0.12, 0.005], [0.14, 0.06], [0.1, 0.18], [0.07, 0.24], [0.1, 0.3], [0.1, 0.36], [0.05, 0.4], [0.05, 0.43]],
  [[0, 0], [0.13, 0.01], [0.17, 0.1], [0.17, 0.15], [0.12, 0.24], [0.05, 0.27], [0.05, 0.31]],
]
function small(s, z, y, form, fill, k = 1, x = -3.88) {
  const f = FORMS[form],
    top = f.at(-1)[1] * k
  bottle(s, 'glass', f, [x, y + 0.012, z], {...CLEAR, k: [0.07]}, {k, n: 12, flat: 0.1})
  s.add('brass', turned([[0.09, 0], [0.095, 0.01], [0.07, 0.02], [0, 0.02]].map(p => p.map(v => v * k)), 12), {at: [x, y, z], ...OLD_BRASS})
  stopper(s, [x, y + 0.012 + top, z], 0.6 * k)
  if (fill === 'gem') for (const [u, h] of [[0, 0.2], [0.05, 0.13], [-0.05, 0.12]]) s.add('crystal', hull([[0, h, 0], [0, 0, 0.025], [0.025, 0, 0], [-0.025, 0, 0], [0, 0, -0.025], [0.04, h * 0.6, 0], [-0.04, h * 0.6, 0], [0, h * 0.6, 0.04], [0, h * 0.6, -0.04]]), {at: [x + 0.02, y + 0.035, z - u * k], size: k, turn: [u * 5, 0, 0], ...AMETHYST})
  if (fill === 'brew') bottle(s, 'goo', f.slice(0, 4).map(([r, h]) => [r * 0.9, h * 0.9 + 0.01]).concat([[0, f[3][1] * 0.9 + 0.012]]), [x, y + 0.012, z], BREW, {k, n: 10, flat: 0.088})
}
function shelf(s, z0, z1, y) {
  const mid = (z0 + z1) / 2,
    l = Math.abs(z1 - z0)
  s.add('wood', block(0.2, 0.03, l, 0.006), {at: [-3.885, y - 0.02, mid], along: 'z', ...TIMBER})
  s.add('brass', mold([[0, -0.02], [0.014, -0.018], [0.018, 0], [0.012, 0.02], [0, 0.022]], [-3.79, y - 0.02, z0], [-3.79, y - 0.02, z1], [1, 0, 0]), BRASS)
  for (const z of [z0 - 0.08, z1 + 0.08]) s.add('brass', slab([[0, 0], [0.16, 0], [0.15, -0.02], [0.05, -0.035], [0.02, -0.12], [0, -0.13]], 0.02, 0.005), {at: [-3.975, y - 0.035, z + 0.01], ...OLD_BRASS})
}
/** A ribbon fern in a pot on the wall: nine folded straps with a bead at each tip. */
export function fern(s, [x, y, z]) {
  const look = FERN
  s.add('enamel', turned([[0.05, -0.02], [0.08, 0], [0.12, 0.12], [0.14, 0.24], [0.145, 0.3]], 12), {at: [x, y, z], ...NIGHT})
  s.add('brass', turned([[0.14, 0.27], [0.155, 0.28], [0.165, 0.3], [0.16, 0.325], [0.145, 0.33], [0.13, 0.32], [0.128, 0.28]], 12), {at: [x, y, z], ...BRASS})
  s.add('brass', turned([[0, -0.03], [0.1, -0.03], [0.105, -0.015], [0.09, 0], [0.095, 0.02], [0.082, 0.03]], 12), {at: [x, y, z], ...BRASS})
  s.add('wood', turned([[0.13, 0], [0.08, 0.02], [0, 0.03]], 10), {at: [x, y + 0.29, z], along: 'z', ...TIMBER})
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU,
      b = ((i + 1) / 12) * TAU,
      p = (t, h, r) => [x + r * Math.sin(t), y + h, z + r * Math.cos(t)]
    s.add('brass', tube([p(a, 0.09, 0.115), p((a + b) / 2, 0.17, 0.134), p(b, 0.09, 0.115)], 0.004, {n: 4, straight: true}), BRASS)
  }
  const all = [[0.15, 0.6, 0.8], [0.95, 0.66, 0.95], [-0.85, 0.7, 0.9], [1.7, 0.6, 1.1], [-1.6, 0.64, 1.05], [0.5, 0.5, 0.62], [-0.4, 0.54, 0.7], [2.3, 0.5, 0.9], [-2.3, 0.52, 0.85]]
  all.forEach(([a, l0, bend], i) => {
    const l = l0 * 1.12
    // a strap: folded along its middle, rising, then falling over
    const n = 7,
      at = (t, q) => {
        const w = 0.066 * Math.sin(PI * Math.min(1, 0.12 + 0.86 * t)) ** 0.7 * (1 + 0.15 * (i % 3)),
          out = l * (0.5 * bend + 0.18) * t ** 1.35,
          up = l * (1.75 * t - bend * 1.2 * t * t)
        return [q * w, up + Math.abs(q) * w * 0.5, out]
      },
      pos = [],
      uv = []
    for (let k = 0; k < n; k++) for (const q of [-1, 1]) for (const back of [0, 1]) {
      const [t0, t1] = [k / n, (k + 1) / n],
        A = [at(t0, 0), 0, t0], B = [at(t0, q), q, t0], C = [at(t1, q), q, t1], D = [at(t1, 0), 0, t1],
        list = (q > 0) !== !!back ? [A, B, C, A, C, D] : [A, C, B, A, D, C]
      for (const e of list) pos.push(...e[0]), uv.push(e[1], e[2])
    }
    const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('uv', new T.Float32BufferAttribute(uv, 2)),
      o = {at: [x, y + 0.29, z], turn: [0, PI / 2 + a * 0.82, 0]}
    s.add('leaf', g, {...o, smooth: 25, ...look})
    s.add('brass', ball(0.013, 1), {...o, matrix: undefined, at: (([u, v, w]) => {
      const b = PI / 2 + a * 0.82
      return [x + w * Math.sin(b) + u * Math.cos(b), y + 0.285 + v, z + w * Math.cos(b) - u * Math.sin(b)]
    })(at(1, 0)), ...BRASS})
  })
}
/** The eye of the house: brass lids, dark iris, keyhole under it, one spike above. */
function eye(s, o, y, k) {
  const put = (m, g, z, look, dy = 0) => s.add(m, g, {...o, at: [0, y + dy * k, z], ...look})
  put('brass', slab(almond(0.5 * k, 0.27 * k, 9), 0.014, 0.004, {holes: [almond(0.43 * k, 0.2 * k, 9).reverse()]}), 0.03, BRASS)
  put('brass', turned([[0.098 * k, 0], [0.1 * k, 0.012], [0.08 * k, 0.018], [0.074 * k, 0.01], [0, 0.01]], 16).rotateX(PI / 2), 0.028, BRASS)
  put('enamel', turned([[0.074 * k, 0.01], [0.05 * k, 0.026], [0, 0.032]], 14).rotateX(PI / 2), 0.028, NIGHT)
  put('brass', slab([[-0.035 * k, 0], [0.035 * k, 0], [0.06 * k, -0.17 * k], [-0.06 * k, -0.17 * k]], 0.014, 0.004), 0.03, BRASS, -0.12)
  put('brass', slab([[-0.03 * k, 0], [0.03 * k, 0], [0, 0.17 * k]], 0.014, 0.004), 0.03, BRASS, 0.15)
}

export function build() {
  const s = new Set3('west')
  COLUMNS.forEach((z, i) => column(s, z, i < 2))
  for (let i = 0; i < 3; i++) bay(s, COLUMNS[i], COLUMNS[i + 1], i)
  // the last piece of wall behind the banner, and the narrow one at the street
  s.add('enamel', block(0.06, 3.4, 1.2, 0.01), {at: [-3.96, 2.89, -6.9], ...GREEN})
  s.add('enamel', block(0.06, 1.1, 1.2, 0.01), {at: [-3.96, 0.64, -6.9], ...WINE, smooth: 35})
  s.add('enamel', block(0.12, 1.75, 1.2, 0.01), {at: [-3.92, 3.72, -6.9], ...GREEN})
  s.add('brass', mold([[0, 0], [0.03, 0], [0.04, 0.02], [0.04, 0.05], [0, 0.06]], [-3.93, 1.18, -6.3], [-3.93, 1.18, -7.45], [1, 0, 0]), OLD_BRASS)
  s.add('enamel', block(0.12, 4.5, 0.12, 0.01), {at: [-3.94, 2.34, 0.29], ...GREEN})
  // bay one, where guests try figures: only the sign of the house on dark panels
  const m0 = -0.91
  onWall(s, 'brass', slab(Array.from({length: 24}, (_, i) => [0.46 * Math.cos((i / 24) * TAU), 0.6 * Math.sin((i / 24) * TAU)]), 0.03, 0.01, {holes: [Array.from({length: 24}, (_, i) => [0.41 * Math.cos((-i / 24) * TAU), 0.55 * Math.sin((-i / 24) * TAU)])]}), BACK + 0.01, 2.35, m0, BRASS)
  onWall(s, 'enamel', slab(Array.from({length: 24}, (_, i) => [0.4 * Math.cos((i / 24) * TAU), 0.54 * Math.sin((i / 24) * TAU)]), 0.02, 0.006), BACK + 0.01, 2.35, m0, {...WINE, smooth: 35})
  const M = new T.Matrix4().compose(new T.Vector3(BACK + 0.02, 2.4, m0), new T.Quaternion().setFromEuler(new T.Euler(0, PI / 2, 0)), new T.Vector3(1, 1, 1))
  eye(s, {matrix: M}, 0, 1.15)
  // bay two: two shelves of small bottles
  for (const y of [1.76, 2.24]) shelf(s, -2.2, -3.88, y)
  small(s, -2.5, 1.76, 0, 'gem'), small(s, -3.0, 1.76, 1, 'brew'), small(s, -3.5, 1.76, 2, 'brew', 1.05)
  small(s, -2.45, 2.24, 2, 'brew'), small(s, -3.05, 2.24, 1, 'gem', 1.1), small(s, -3.6, 2.24, 0, 'gem', 1.15)
  // bay three: a round-topped cabinet, the flask, the globe
  const mid = -5.16
  s.add('brass', arch([[0, 0], [0.05, 0], [0.045, 0.03], [0.02, 0.045], [0, 0.03]], [BACK + 0.01, 2.2, mid], 0.72, 0.62, [0, 0, -1], [1, 0, 0], {n: 18}), BRASS)
  for (const q of [-1, 1]) s.add('brass', mold([[-0.025, 0], [0.025, 0], [0.02, 0.035], [-0.02, 0.035]], [BACK + 0.01, 1.24, mid + q * 0.745], [BACK + 0.01, 2.2, mid + q * 0.745], [0, 0, 1], [1, 0, 0]), BRASS)
  shelf(s, -5.35, -5.9, 2.2)
  shelf(s, -4.42, -4.78, 2.2)
  small(s, -4.6, 2.2, 0, 'brew', 0.8)
  small(s, -5.47, 2.2, 2, 'gem', 0.62), small(s, -5.63, 2.2, 1, '', 0.85), small(s, -5.79, 2.2, 0, 'gem', 0.68)
  const root = bigFlask(s)
  globe(s)
  // lanterns: one on a bracket of the column, one from the keystone
  s.add('brass', tube([[-3.83, 4.1, -4.1], [-3.7, 4.2, -4.1], [-3.52, 4.16, -4.1], [-3.45, 4.02, -4.1]], 0.016, {n: 7}), BRASS)
  s.add('brass', tube([[-3.83, 3.8, -4.1], [-3.74, 3.86, -4.1], [-3.7, 4.0, -4.1], [-3.66, 4.17, -4.1]], 0.01, {n: 6}), BRASS)
  onWall(s, 'brass', slab([[-0.05, -0.36], [0.05, -0.36], [0.05, 0.12], [0, 0.18], [-0.05, 0.12]], 0.025, 0.008), -3.825, 4.0, -4.1, OLD_BRASS)
  lantern(s, [-3.45, 3.45, -4.1], {size: 1.12, chain: 0.24})
  s.add('brass', tube([[-3.86, 3.55, mid], [-3.72, 3.56, mid], [-3.62, 3.5, mid]], 0.014, {n: 6}), BRASS)
  lantern(s, [-3.62, 2.7, mid], {size: 0.78, chain: 0.56})
  // banner
  const flag = s.part('banner', [-3.6, 4.5, -6.36]),
    o = banner(s, {at: [0, 0, 0], turn: [0, 0.78, 0], wide: 1.04, high: 1.46, into: 'banner', look: PLUM, thread: THREAD})
  eye(s, o, -0.54, 1.3)
  for (const [u, v, r] of [[-0.28, -0.24, 0.075], [0.27, -0.3, 0.07], [-0.27, -0.72, 0.06], [0.22, -0.82, 0.065]]) s.add('brass', spark(r, 0.012), {...o, at: [u, v, 0.03], ...BRASS})
  s.add('brass', tube([[-3.86, 4.36, -6.4], [-3.78, 4.36, -6.4], [-3.68, 4.42, -6.38], [-3.6, 4.5, -6.36]], 0.014, {n: 6}), BRASS)
  for (const [y0, y1] of [[1.34, 2.72], [0.3, 1.08]]) onWall(s, 'brass', slab([[-0.4, y0], [0.4, y0], [0.4, y1], [-0.4, y1]], 0.012, 0.004, {holes: [[[-0.385, y0 + 0.015], [-0.385, y1 - 0.015], [0.385, y1 - 0.015], [0.385, y0 + 0.015]]]}), -3.932, 0, -6.88, OLD_BRASS)
  // velvet ropes in the two bays that hold glass, on hooks of the columns
  const X = -3.758,
    Y = 0.97
  for (const z of COLUMNS.slice(1)) s.add('brass', turned([[0.11, Y - 0.035], [0.13, Y - 0.028], [0.134, Y], [0.13, Y + 0.028], [0.11, Y + 0.035]], 14), {at: [-3.9, 0, z], ...BRASS})
  for (const [a, b] of [[-1.97, -4.1], [-4.1, -6.22]]) {
    s.add('velvet', rope([X, Y - 0.03, a - 0.2], [X, Y - 0.03, b + 0.2], 0.22, 0.026, {n: 8, steps: 18}), {smooth: 50, ...CRIMSON})
    for (const [z, d] of [[a, -1], [b, 1]]) {
      s.add('brass', tube([[-3.8, Y, z + d * 0.07], [-3.755, Y + 0.01, z + d * 0.1], [X, Y + 0.02, z + d * 0.13], [X, Y - 0.005, z + d * 0.145]], 0.009, {n: 6}), BRASS)
      s.add('brass', turned([[0, 0], [0.012, 0], [0.018, 0.012], [0.032, 0.022], [0.034, 0.07], [0.028, 0.076]].map(([r, h]) => [r, h]), 10), {at: [X, Y - 0.002, z + d * 0.138], turn: [d * 1.95, 0, 0], ...BRASS})
    }
  }
  fern(s, [-3.8, 1.268, -3.58])
  return {
    group: s.finish(),
    tick: t => {
      root.rotation.y = 0.6 + t * 0.09
      flag.rotation.z = 0.012 * Math.sin(t * 0.7)
    },
  }
}
