// Geyser on his tower of paper cups. He is a cup himself, with a face, an old waistcoat and a jet of blue water for hair, and he toasts everyone who walks in.
// Spots of cups are [across, down, out] in a cut of the picture that starts at (270, 500) and is three times enlarged.
import {Set3, block, turned, tube, ring, ball, slab, hull, warp, T, V, PI, TAU} from '../../../style/pbr/kit.mjs'
import {CARD, STRIPE, IRON, DARK_IRON, COPPER, GOLD, GOO, PLUM, SOOT} from './looks.mjs'
import {aim, bolt, rivet, portLamp, splat, puddle, put, join, dice, roundRect} from './parts.mjs'
import {board, melt} from './sculpt.mjs'
export const ready = true
const FOOT = [-3.145, -3.4], TOP = 0.54,
  seen = board([-3.18, 1, -3.36], 0.76, {left: 270, top: 500, scale: 3}), low = seen([296, 893, 0]),
  spot = p => seen(p).map((v, i) => v + [FOOT[0] + 0.05, TOP + 0.0, FOOT[1] + 0.06][i] - low[i]), // the whole tower moved onto the middle of the drum
  PX = 0.0021, // meters for one step of the cut
  RED = {...STRIPE, smooth: 40}, PAPER = {...CARD, a: '#e0ccaa', b: '#94744e', smooth: 40}, MARK = {a: '#5a2452', b: '#2a1028', c: '#7a3a70', wear: 0.3, smooth: 40},
  ORANGE = {a: '#d8622a', b: '#7a2c12', c: '#f0915a', wear: 0.3, smooth: 40}, VEST = {a: '#a8701c', b: '#4a2c0c', c: '#d8a040', smooth: 40},
  WATER = {a: '#22a6cc', b: '#0c4a70', c: '#0f7fb0', wear: 0, rough: 0.08, smooth: 60}, FROTH = {a: '#b8f0f6', b: '#5ab0c8', c: '#ffffff', wear: 0, rough: 0.12, smooth: 60}, DARK = {a: '#12202a', b: '#060a10', c: '#1c3240', wear: 0, rough: 0.2, smooth: 60}

/** Lays a flat shape (xy plane, its back at z 0) round a cone: radius r at height 0, growing by `flare` for each meter up. turn: where on the cone. */
const wrap = (g, r, flare, turn = 0) => {
  const tilt = 1 / Math.hypot(1, flare)
  return warp(put(g), (x, y, z) => { const R = r + flare * y, a = turn + x / R, q = R + z * tilt; return [Math.sin(a) * q, y - z * flare * tilt, Math.cos(a) * q] })
}
/** A slanted stripe round a cone, from height y0 to y1, `wide` radians wide. */
const stripe = (r, flare, y0, y1, from, wide, twist, up = 0.0018) => {
  const pos = [], at = (t, k) => { const y = y0 + (y1 - y0) * t, R = (r + flare * y) * 1.007 + up, a = from + twist * t + wide * k; return [Math.sin(a) * R, y, Math.cos(a) * R] }
  for (let j = 0; j < 3; j++) for (let k = 0; k < 5; k++) { const q = [at(j / 3, k / 5), at(j / 3, (k + 1) / 5), at((j + 1) / 3, (k + 1) / 5), at((j + 1) / 3, k / 5)]; pos.push(...q[0], ...q[1], ...q[2], ...q[0], ...q[2], ...q[3]) }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
}
/** One paper cup, foot at 0, opening up. */
function cup(s, h, rb, rr, f, {n = rr > 0.3 ? 34 : 22, stripes = 5, turn = 0, mark, dents = 0, seed = 1} = {}) {
  const q = Math.min(0.02, rr * 0.075), flare = (rr - rb) / (h - q * 1.6), D = dice(seed), at = [D(0, TAU), D(0, TAU)]
  const bad = g => (dents ? warp(put(g), (x, y, z) => { const a = Math.atan2(x, z), k = 1 - dents * (Math.exp(-(((Math.sin((a - at[0]) / 2) * 2) / 0.5) ** 2)) * 0.6 + 0.35 * Math.cos(2 * a + at[1])) * (y / h) ** 2; return [x * k, y + dents * 0.12 * rr * Math.cos(a * 2 + at[1]) * (y / h) ** 3, z * k] }) : g)
  s.add('paper', bad(turned([[0, 0.006], [rb * 0.9, 0.006], [rb * 0.92, 0], [rb, 0], [rb + flare * 0.012, 0.012], [rb + flare * h * 0.5, h * 0.5], [rr, h - q * 1.6], [rr + q * 0.6, h - q * 1.5], [rr + q, h - q * 0.8], [rr + q * 0.8, h - q * 0.15], [rr + q * 0.2, h], [rr - q * 0.6, h - q * 0.4], [rb + flare * h * 0.7 - 0.006, h * 0.7], [rb + flare * h * 0.38 - 0.006, h * 0.38], [0, h * 0.36]], n)), {...f, ...PAPER})
  for (let i = 0; i < stripes; i++) s.add('paper', bad(stripe(rb, flare, h * 0.03, h - q * 1.7, turn + (i / stripes) * TAU, (TAU / stripes) * 0.36, 0.32)), {...f, ...RED})
  if (mark) s.add('paper', bad(warp(wrap(splat(mark.size, 0.004), (rb + flare * h * mark.up) * 1.006, flare, mark.turn), (x, y, z) => [x, y + h * mark.up, z])), {...f, ...MARK})
}
/** A cup whose foot and opening stand at spots of the picture. */
function stacked(s, foot, open, rb, rr, o) {
  const a = V(spot(foot)), b = V(spot(open)), way = b.clone().sub(a)
  cup(s, way.length(), rb * PX, rr * PX, {matrix: aim(a.toArray(), way.toArray())}, {turn: 0.4, ...o})
}

function geyser(s) {
  const f = {into: 'geyser'}, card = (g, o) => s.add('paper', g, {...f, ...PAPER, ...o}), dark = (g, o) => s.add('enamel', g, {...f, ...DARK, ...o})
  const R0 = 0.165, FL = 0.3, on = (g, y, turn, o = 0) => warp(wrap(o ? put(g, [0, 0, o]) : g, R0 + FL * (y - 0.285), FL, turn), (a, b, c) => [a, b + y, c])
  // body: a cup turned over, with a waistcoat that has seen better days
  card(turned([[0.0, -0.1], [0.15, -0.1], [0.155, 0], [0.135, 0.2], [0.1, 0.26], [0.09, 0.3], [0, 0.3]], 26))
  s.add('cloth', turned([[0.157, -0.06], [0.176, -0.055], [0.172, 0.02], [0.152, 0.2], [0.122, 0.262], [0.106, 0.268], [0.106, 0.25], [0.134, 0.19], [0.157, -0.06]], 26, {arc: TAU - 0.8, start: 0.4}), {...f, ...VEST, side: 'both'})
  for (const e of [-1, 1]) {
    s.add('cloth', wrap(slab(e > 0 ? [[0, 0.1], [0.075, 0.09], [0.06, 0.12], [0.085, 0.15], [0.05, 0.205]] : [[-0.05, 0.205], [-0.085, 0.15], [-0.06, 0.12], [-0.075, 0.09], [0, 0.1]], 0.012, 0.003), 0.172, -0.13, 0.42 * e), {...f, ...VEST})
    s.add('brass', rivet(0.012), {...f, matrix: aim([Math.sin(0.55 * e) * 0.172, 0.05, Math.cos(0.55 * e) * 0.172], [Math.sin(0.55 * e), 0.1, Math.cos(0.55 * e)]), ...GOLD, smooth: 40})
  }
  for (const y of [0.0, 0.06]) for (const e of [-1, 1]) s.add('cloth', tube([[-0.06 * e, y, 0.158], [0, y + 0.03, 0.172 - y * 0.12], [0.06 * e, y + 0.06, 0.148]], 0.006, {n: 5, steps: 6}), {...f, ...VEST})
  s.add('enamel', wrap(slab([[-0.018, 0.2], [-0.026, 0.1], [0, 0.07], [0.026, 0.1], [0.018, 0.2]].reverse(), 0.014, 0.004), 0.16, -0.13), {...f, ...WATER})
  // head: a wide cup with a rolled rim, orange panels and water inside
  card(turned([[0, 0.268], [0.15, 0.268], [0.163, 0.275], [0.166, 0.29], [0.2, 0.4], [0.236, 0.52], [0.25, 0.523], [0.258, 0.54], [0.254, 0.557], [0.24, 0.562], [0.227, 0.55], [0.215, 0.5], [0, 0.49]], 34))
  for (const a of [1.25, 2.35, 3.5, 4.55]) s.add('paper', stripe(R0 - 0.285 * FL, FL, 0.29, 0.519, a, 0.5, 0.12), {...f, ...ORANGE})
  s.add('enamel', turned([[0.22, 0.512], [0.2, 0.522], [0.17, 0.514], [0.13, 0.522], [0.1, 0.518], [0.085, 0.545], [0.06, 0.55], [0, 0.55]], 30), {...f, ...WATER})
  // face
  for (const e of [-1, 1]) {
    const a = 0.43 * e, y = 0.44, lay = (r, size, o, dx = 0) => on(put(ball(r, 2), [dx, 0, 0], [0, 0, 0], size), y, a, o)
    s.add('eye', lay(0.05, [0.98, 1.16, 0.34], 0.002), {...f, smooth: 60})
    s.add('eye', lay(0.042, [1, 1.14, 0.28], 0.012, 0.008), {...f, a: '#2aa4e8', b: '#0a4a8a', smooth: 60})
    s.add('eye', lay(0.024, [1, 1.2, 0.33], 0.019, 0.01), {...f, a: '#07101a', b: '#020408', smooth: 60})
    s.add('eye', lay(0.009, [1, 1, 0.5], 0.027, 0), {...f, smooth: 60})
    card(on(warp(put(turned([[0.054, 0], [0.05, 0.02], [0.035, 0.04], [0, 0.052]], 14), [0, 0, 0], [0.25, 0, -0.06 * e], [1, 1.12, 0.42]), (x, y, z) => [x, y + 0.036, Math.max(0, z)]), y, a, 0.004), {smooth: 60})
    card(on(put(block(0.095, 0.03, 0.028, 0.009), [0, 0, 0], [0, 0, 0.24 * -e]), 0.515 + (e > 0 ? 0.012 : 0), 0.46 * e, 0.012))
    dark(on(hull([[0.009, 0, 0], [-0.009, 0, 0], [0, 0.013, 0], [0, -0.013, 0], [0, 0, 0.007]]), 0.395, 0.055 * e))
    s.add('paper', on(slab([[0, 0.032], [-0.032, 0], [0, -0.032], [0.032, 0]], 0.005, 0.0015), 0.36, 0.78 * e), {...f, ...ORANGE})
  }
  const grin = Array.from({length: 13}, (_, i) => { const t = i / 6 - 1; return [t * 0.088, 0.018 * t * t + 0.004] }), low = Array.from({length: 11}, (_, i) => { const t = 0.9 - (i / 10) * 1.8; return [t * 0.088, -0.062 * Math.sqrt(1 - t * t) + 0.012 * t * t] })
  dark(on(slab([...low.reverse(), ...grin.reverse()], 0.009, 0.003), 0.345, 0.03))
  s.add('paper', on(slab(Array.from({length: 12}, (_, i) => [0.034 * Math.cos((i / 12) * TAU), -0.038 + 0.015 * Math.sin((i / 12) * TAU)]), 0.006, 0.002), 0.345, 0.03, 0.007), {...f, ...ORANGE})
  for (const x of [-0.018, 0.018]) card(on(put(block(0.03, 0.02, 0.008, 0.003), [x, -0.008, 0]), 0.345, 0.03, 0.01))
  // arms and thick gloves
  const glove = ([x, y, z], k = 1, bend = 0) => { card(ball(0.056 * k, 2), {at: [x, y, z], size: [1, 1.08, 0.9], smooth: 60}); for (let i = 0; i < 3; i++) card(ball(0.03 * k, 1), {at: [x + bend * 0.02 + (i - 1) * 0.034, y + 0.03 + 0.008 * (i === 1), z + 0.044], size: [0.95, 1.3, 1], smooth: 60}); card(ball(0.026 * k, 1), {at: [x - 0.052 * (x > 0 ? 1 : -1), y + 0.018, z + 0.024], size: [1.1, 1.3, 1], smooth: 60}) }
  const arm = p => { card(tube(p, t => 0.036 - 0.006 * t, {n: 10, steps: 14}), {smooth: 60}); const a = p.at(-2), b = p.at(-1); s.add('cloth', turned([[0.036, -0.03], [0.05, -0.026], [0.054, 0.01], [0.046, 0.024], [0.03, 0.026]], 16), {...f, matrix: aim(b, b.map((v, i) => v - a[i])), ...VEST}) }
  arm([[0.1, 0.19, 0.02], [0.2, 0.17, 0.05], [0.28, 0.23, 0.08], [0.305, 0.315, 0.09]]), glove([0.318, 0.375, 0.09])
  arm([[-0.1, 0.19, 0.03], [-0.17, 0.14, 0.07], [-0.235, 0.17, 0.1], [-0.25, 0.225, 0.1]]), glove([-0.255, 0.275, 0.1])
  cup(s, 0.235, 0.072, 0.105, {...f, matrix: aim([0.325, 0.4, 0.125], [0.27, 1, 0.1])}, {n: 22, stripes: 4, turn: 0.5, mark: {size: 0.09, up: 0.5, turn: 0.0}})
  // his hair: a jet that never quite gets away
  const hair = s.part('crest', [0, 0.53, 0]), c = {into: 'crest'}
  const bow = [[0, 0, 0], [-0.012, 0.13, 0], [0.03, 0.26, 0.0], [0.13, 0.33, 0.01], [0.24, 0.3, 0.02], [0.3, 0.2, 0.03], [0.305, 0.15, 0.03]], fat = t => 0.05 + 0.03 * Math.sin(Math.min(1, t * 1.3) * PI) - 0.055 * t ** 3
  s.add('enamel', tube(bow, fat, {n: 12, steps: 34}), {...c, ...WATER})
  const curve = new T.CatmullRomCurve3(bow.map(p => V(p)), false, 'centripetal')
  for (const [a, from, to, w] of [[0.3, 0.05, 0.97, 0.014], [1.35, 0.12, 0.8, 0.01], [-0.8, 0.0, 0.7, 0.011], [2.2, 0.1, 0.9, 0.009]]) {
    const line = Array.from({length: 11}, (_, i) => { const t = from + ((to - from) * i) / 10, p = curve.getPoint(t), d = curve.getTangent(t), u = V(-d.y, d.x, 0).normalize(); return p.addScaledVector(u, Math.cos(a) * fat(t)).addScaledVector(V(0, 0, 1), Math.sin(a) * fat(t)).toArray() })
    s.add('enamel', tube(line, t => w * Math.sin(PI * (0.08 + 0.84 * t)) ** 0.7, {n: 6, steps: 24}), {...c, ...FROTH})
  }
  for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; s.add('enamel', ball(0.024 + 0.008 * Math.sin(i * 5), 1), {...c, at: [Math.sin(a) * 0.068, 0.02 + 0.012 * Math.sin(i * 3), Math.cos(a) * 0.068], ...FROTH}) }
  for (const [x, y, r] of [[0.325, 0.07, 0.03], [0.375, 0.02, 0.022], [0.3, -0.03, 0.02]]) s.add('enamel', turned([[0, -r], [r * 0.6, -r * 0.8], [r, -r * 0.1], [r * 0.75, r * 0.6], [r * 0.25, r * 1.4], [0, r * 1.9]], 10), {...c, at: [x, y, 0.03], ...WATER})
  return hair
}

export function build() {
  const s = new Set3('cups'), [X, Z] = FOOT, d = dice(3)
  // ---- the drum he stands on
  const iron = (g, o) => s.add('enamel', g, {...IRON, smooth: 40, ...o}), copper = (g, o) => s.add('brass', g, {...COPPER, smooth: 40, ...o}), dark = (g, o) => s.add('steel', g, {...DARK_IRON, smooth: 40, ...o})
  iron(turned([[0.46, 0.05], [0.465, 0.1], [0.465, 0.4], [0.45, 0.42]], 36), {at: [X, 0, Z]})
  copper(turned([[0.46, 0.04], [0.5, 0.04], [0.505, 0.055], [0.5, 0.085], [0.484, 0.095], [0.462, 0.1]], 36), {at: [X, 0, Z]})
  copper(turned([[0.45, 0.385], [0.488, 0.39], [0.5, 0.4], [0.5, 0.505], [0.508, 0.512], [0.508, 0.535], [0.5, 0.545], [0.462, 0.545], [0.455, 0.525]], 40), {at: [X, 0, Z]})
  dark(turned([[0.458, 0.527], [0, 0.53]], 30), {at: [X, 0, Z]})
  const round = (a, y, r = 0.466) => new T.Matrix4().compose(V(X + Math.sin(a) * r, y, Z + Math.cos(a) * r), new T.Quaternion().setFromEuler(new T.Euler(0, a, 0)), V(1, 1, 1))
  const studs = []
  for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU; studs.push(rivet(0.012).applyMatrix4(aim([X + Math.sin(a) * 0.499, 0.452, Z + Math.cos(a) * 0.499], [Math.sin(a), 0, Math.cos(a)]))) }
  copper(join(studs), GOLD)
  portLamp(s, 0.12, round(0.3, 0.245), {bars: 3})
  for (const a of [0.62, 1.75, 2.9, 4.1, 5.4]) dark(block(0.03, 0.29, 0.018, 0.006), {matrix: round(a, 0.24)}) // straps
  // a hatch with slots, a handle, two clasps and a card holder
  for (const a of [1.02, 3.5]) { copper(slab(roundRect(0.17, 0.2, 0.03), 0.02, 0.006, {holes: [roundRect(0.12, 0.15, 0.02).reverse()]}), {matrix: round(a, 0.235)}); for (const x of [-0.036, 0, 0.036]) dark(block(0.018, 0.14, 0.02, 0.004), {at: [x, 0, 0.004], matrix: round(a, 0.235)}) }
  copper(tube([[-0.055, 0, 0], [-0.05, 0.0, 0.035], [0.05, 0, 0.035], [0.055, 0, 0]], 0.009, {n: 7, steps: 16}), {matrix: round(0.72, 0.33)})
  for (const a of [-0.3, 1.62, 3.9]) { copper(block(0.07, 0.15, 0.03, 0.01), {matrix: round(a, 0.37, 0.485)}); copper(put(bolt(0.014), [0, 0.03, 0.014], [PI / 2, 0, 0]), {matrix: round(a, 0.37, 0.485), ...GOLD}) }
  // ---- the tower
  stacked(s, [296, 893, 0.0], [286, 758, 0.02], 188, 216, {stripes: 7, turn: 1.0, dents: 0.02}) // the cup everything stands in
  stacked(s, [298, 850, 0.05], [288, 602, 0.02], 186, 226, {stripes: 7, turn: 0.62, mark: {size: 0.27, up: 0.42, turn: 1.2}})
  stacked(s, [172, 640, 0.0], [160, 505, 0.0], 86, 110, {stripes: 5, turn: 0.75, dents: 0.05, seed: 2})
  stacked(s, [368, 592, 0.2], [356, 420, 0.2], 80, 109, {stripes: 5, turn: 0.1, mark: {size: 0.165, up: 0.48, turn: 1.1}, dents: 0.02, seed: 3})
  stacked(s, [196, 540, -0.06], [190, 455, -0.06], 56, 70, {stripes: 4})
  stacked(s, [242, 480, 0.04], [234, 350, 0.04], 77, 100, {stripes: 5, turn: 0.55, dents: 0.05, seed: 5})
  stacked(s, [258, 362, 0.06], [254, 226, 0.06], 64, 86, {stripes: 4, turn: 0.95, mark: {size: 0.12, up: 0.5, turn: 0.35}, seed: 6})
  stacked(s, [480, 540, 0.02], [488, 414, 0.02], 48, 62, {stripes: 4, turn: 0.4})
  stacked(s, [536, 600, -0.02], [538, 514, -0.02], 40, 53, {stripes: 3, turn: 1, dents: 0.05, seed: 8})
  stacked(s, [504, 730, 0.0], [512, 586, 0.0], 54, 71, {stripes: 5, turn: 0.4})
  stacked(s, [505, 850, 0.12], [545, 758, 0.14], 40, 55, {stripes: 3, turn: 0.7, mark: {size: 0.07, up: 0.5, turn: 0.4}})
  stacked(s, [400, 610, -0.14], [404, 470, -0.14], 80, 100, {stripes: 5}) // the one he stands in
  // one that fell and spilled
  const lay = new T.Matrix4().compose(V(-2.72, 0.133, -3.12), new T.Quaternion().setFromEuler(new T.Euler(PI / 2 - 0.12, 0.95, 0, 'YXZ')), V(1, 1, 1))
  cup(s, 0.27, 0.07, 0.1, {matrix: lay}, {stripes: 4, turn: 2.2, dents: 0.16, seed: 9, n: 24})
  s.add('ooze', puddle(0.09, 4), {at: [-2.5, 0.041, -2.9], ...GOO})
  s.add('ooze', turned([[0.0, 0.2], [0.07, 0.2], [0.084, 0.255], [0.05, 0.262], [0, 0.262]], 16), {matrix: lay, ...GOO})
  // goo that slops over the rim of the large cup, and what is left in the little one on the left
  {
    const a = V(spot([298, 850, 0.05])), way = V(spot([288, 602, 0.02])).sub(a), h = way.length(), m = aim(a.toArray(), way.toArray()), RB = 186 * PX, RR = 226 * PX
    const at = (turn, y, o = 0.012) => { const r = RB + ((RR - RB) * y) / h + o; return [Math.sin(turn) * r, y, Math.cos(turn) * r] }
    const down = (turn, long, r) => [[at(turn, h + 0.012, 0.016), r * 1.2], [at(turn, h - 0.05, 0.02), r], [at(turn + 0.02, h - long * 0.6), r * 0.8], [at(turn + 0.02, h - long + r, 0.014), r]]
    s.add('ooze', melt([
      [-0.32, -0.18, 0, 0.17, 0.3].map((t, i) => [at(t, h + 0.01, -0.01), 0.016 + 0.009 * (i % 2)]), [-0.2, 0, 0.18].map(t => [at(t, h - 0.03, 0.012), 0.02]), [-0.25, 0.02, 0.22].map(t => [at(t, h - 0.02, -0.06), 0.022]),
      down(-0.27, 0.16, 0.019), down(-0.1, 0.36, 0.028), down(0.07, 0.22, 0.02), down(0.23, 0.29, 0.024),
    ], {cell: 0.015, blend: 0.03}), {matrix: m, ...GOO})
  }
  s.add('ooze', turned([[0, 0.0], [0.175, 0.0], [0.178, 0.012], [0.1, 0.03], [0, 0.034]], 20), {matrix: aim(spot([162, 520, 0]), V(spot([160, 505, 0])).sub(V(spot([172, 640, 0]))).toArray()), ...GOO})
  // ---- Geyser, a part of his own
  const him = s.part('geyser', spot([432, 392, -0.1]))
  him.rotation.y = 0.66
  const hair = geyser(s)
  him.add(hair)
  // finish() looks for parts by name, and 'crest' now hangs on Geyser
  return {
    group: s.finish(),
    tick: t => {
      him.rotation.z = 0.035 * Math.sin(t * 1.1), him.position.y = him.userData.y ??= him.position.y
      him.position.y += 0.012 * Math.abs(Math.sin(t * 1.1))
      hair.scale.set(1, 1 + 0.05 * Math.sin(t * 2.3), 1), (hair.rotation.z = 0.05 * Math.sin(t * 1.7))
    },
  }
}
