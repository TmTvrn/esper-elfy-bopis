// The post where the lagoon begins. Its face toward the lagoon (-x) is what a guest sees. Turnaround, as built:
//   front  upright tarred-blue boards with cut edges, a pale worn batten down the far corner, held by brass nails. Top down: the thick
//          rope that crosses into one knot, goes once round the post and ends in a bound tail; an oval brass porthole, a drum with two
//          steps, 12 rivets and 6 turned handles, behind its glass a little tank with sand, two branching growths and bubbles; two brass
//          eyes with a slack line; a swim ring of 4 red and 4 cream parts in two rope loops with a knotted tail; a green glass float in
//          a net on a braided strop; cup growths with warm hearts; a heavy teal plinth with moss on its ledge.
//   sides  the drum stands 9 cm off the boards, the ring 9 cm, the float at most 18 cm. Ends and back are boards like the front.
import {T, block, hull, turned, tube, ring, ball, TAU} from '../../../../style/pbr/kit.mjs'
import {TEAL} from './shared.mjs'

const FACE = 2.35, // the boards
  FAR = -2.04,
  NEAR = -0.2
const BOARD = {b: '#9a7a5e', k: [0], along: 'y', wear: 0.5},
  DARK = {a: '#726e86', c: '#646078', ...BOARD},
  LIGHT = {a: '#9c98aa', c: '#88849a', ...BOARD},
  PLINTH = {a: '#3c6e6c', b: '#b89070', c: '#30585a', k: [0], along: 'z', wear: 0.6},
  BRASS = {smooth: 40},
  ROPE = {a: '#b88248', b: '#5a3218', c: '#d8ae70', smooth: 70},
  CREAM = {a: '#dcc4a0', b: '#8a6a4c', c: '#f6e8cc', rough: 0.34, smooth: 50},
  RED = {a: '#c63c06', b: '#6a1808', c: '#f4a060', rough: 0.3},
  GROWTH = {a: '#f26a74', b: '#a8323c', c: '#ffd0c8', k: [0], wear: 0.1, smooth: 70}

export function post(s) {
  boards(s)
  porthole(s)
  ropes(s)
  swimRing(s)
  float(s)
  growths(s)
}

function boards(s) {
  s.add('paintedWood', block(0.3, 4.9, 1.8, 0.01), {at: [2.52, 2.45, -1.12], ...PLINTH})
  const tone = i => ((i * 5) % 7 < 3 ? LIGHT : DARK)
  const wide = (NEAR - FAR) / 13
  for (const [x, lean] of [[FACE + 0.012, 0], [2.678, 5]])
    for (let i = 0; i < 13; i++) s.add('paintedWood', block(0.026, 4.9 - ((i * 3) % 4) * 0.01, wide - 0.012, 0.011), {at: [x + ((i * 7) % 3) * 0.004, 2.45, FAR + (i + 0.5) * wide], ...tone(i + lean)})
  for (const z of [FAR + 0.012, NEAR - 0.012]) for (let i = 0; i < 2; i++) s.add('paintedWood', block(0.147, 4.9, 0.026, 0.007), {at: [2.4455 + i * 0.149, 2.45, z], ...tone(i)})
  // the batten on the far corner, pale where hands and water have been, nailed on
  s.add('wood', block(0.05, 4.9, 0.052, 0.012), {at: [FACE - 0.002, 2.45, FAR + 0.02], a: '#b7a794', b: '#5e4a44', c: '#8c90a0', along: 'y', wear: 0.6})
  for (let y = 0.4; y < 4.6; y += 0.55) s.add('brass', turned([[0.011, 0], [0.01, 0.004], [0.005, 0.008], [0, 0.009]], 6), {at: [FACE - 0.026, y, FAR + 0.02], turn: [0, 0, TAU / 4], ...BRASS})
  // plinth and its ledge
  s.add('paintedWood', block(0.38, 0.19, 1.88, 0.022), {at: [2.5, 0.095, -1.12], ...PLINTH})
  s.add('paintedWood', block(0.41, 0.05, 1.9, 0.016), {at: [2.497, 0.212, -1.12], ...PLINTH})
  const moss = {a: '#6d7a28', b: '#38441a', c: '#a4a84a', wear: 0.1}
  for (let i = 0; i < 40; i++) {
    const z = FAR + 0.025 + ((i * 0.618) % 1) ** 2 * 1.1,
      r = 0.008 + 0.01 * ((i * 0.377) % 1),
      under = i % 3 === 0, // some of it hangs over the edge
      [x, y] = under ? [2.291, 0.215 - r] : [2.305 + 0.04 * ((i * 0.23) % 1), 0.236]
    s.add('stone', hull([[-r * 0.4, 0, -r * 1.5], [r * 0.5, 0, -r], [-r * 0.6, 0, r * 1.3], [r * 0.4, 0, r], [0, r * 0.55, 0], [-r * 0.2, r * 0.35, -r * 0.8]].map(([a, b, c]) => (under ? [a * 0.3 - b * 0.4, a * 2.6, c * 0.45] : [a, b, c]))), {at: [x, y, z], ...moss})
  }
}

/** A cross-section carried round an upright oval on the face. profile: [inset from the oval, height off the boards]. */
function oval(cy, cz, high, wide, profile, n = 36) {
  const at = ([inset, out], a) => [FACE - out, cy + (high - inset) * Math.sin(a), cz + (wide - inset) * Math.cos(a)],
    p = []
  for (let i = 0; i < n; i++) {
    const [a, b] = [(i / n) * TAU, ((i + 1) / n) * TAU]
    for (let k = 0; k + 1 < profile.length; k++) {
      const [A, B, C, D] = [at(profile[k], a), at(profile[k], b), at(profile[k + 1], b), at(profile[k + 1], a)]
      p.push(...A, ...B, ...C, ...A, ...C, ...D)
    }
  }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(p, 3))
}
const GLASS = {k: [0.05], wear: 0.25, smooth: 70}
const EYE = {y: 1.73, z: -1.825, high: 0.31, wide: 0.205}

function porthole(s) {
  const {y, z, high, wide} = EYE
  // flange, drum, then the second step that holds the glass
  s.add('brass', oval(y, z, high, wide, [[0, 0], [0, 0.04], [0.012, 0.056], [0.05, 0.058], [0.058, 0.05], [0.058, 0.076], [0.066, 0.094], [0.08, 0.096], [0.09, 0.084], [0.094, 0.056], [0.094, 0.01]]), BRASS)
  for (let i = 0; i < 12; i++) {
    const a = ((i + 0.5) / 12) * TAU
    s.add('brass', turned([[0.015, 0], [0.015, 0.006], [0.01, 0.013], [0, 0.016]], 6), {at: [FACE - 0.056, y + (high - 0.03) * Math.sin(a), z + (wide - 0.03) * Math.cos(a)], turn: [0, 0, TAU / 4], ...BRASS})
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + TAU / 4,
      [dy, dz] = [Math.sin(a), Math.cos(a)]
    // a turned grip: neck, collar, knob
    s.add('brass', turned([[0.02, 0], [0.013, 0.012], [0.013, 0.032], [0.02, 0.038], [0.02, 0.044], [0.012, 0.048], [0.022, 0.064], [0.022, 0.076], [0.012, 0.088], [0, 0.09]], 8), {at: [FACE - 0.028, y + (high - 0.008) * dy, z + (wide - 0.008) * dz], turn: [Math.atan2(dz, dy), 0, 0], ...BRASS})
  }
  // the little tank behind the glass
  s.add('ceramic', oval(y, z, high - 0.085, wide - 0.085, [[0, 0.006], [0.06, 0.009], [0.12, 0.01]]), TEAL)
  const low = y - high + 0.094
  for (let i = 0; i < 9; i++) {
    const r = 0.018 + 0.012 * ((i * 0.618) % 1)
    s.add('stone', hull([[0, -r, -r], [-r, -r, 0], [0, -r, r], [0, r * 0.4, 0], [-r * 0.7, 0, r * 0.3], [0, 0, -r * 0.8]]), {at: [FACE - 0.012, low + 0.018 + Math.abs(i - 4) * 0.008, z + (i - 4) * 0.022], a: '#e2c8ae', b: '#80604e', c: '#f6e2ca', wear: 0.35})
  }
  // two branching growths: a thick foot that forks twice, round buds at every tip. [from dy, dz, to dy, dz]
  const LIMBS = [[0, 0, 0.055, 0.002], [0.055, 0.002, 0.115, -0.028], [0.115, -0.028, 0.17, -0.034], [0.115, -0.028, 0.14, -0.064], [0.055, 0.002, 0.11, 0.03], [0.11, 0.03, 0.165, 0.024], [0.11, 0.03, 0.13, 0.064], [0.03, 0.001, 0.07, -0.05], [0.04, 0.001, 0.068, 0.048], [0.085, -0.012, 0.135, 0]]
  for (const [bz, size, x] of [[z - 0.035, 1.12, FACE - 0.04], [z + 0.062, 0.82, FACE - 0.056]]) {
    const at = (dy, dz, dx) => [x + dx, low + 0.02 + dy * size, bz + dz * size]
    LIMBS.forEach(([y0, z0, y1, z1], i) => {
      const thick = (i ? 0.0085 : 0.013) * size,
        to = at(y1, z1, ((i % 3) - 1) * 0.008)
      s.add('ceramic', tube([at(y0, z0, ((i % 2) - 0.5) * 0.004), at((y0 + y1) / 2 - 0.006, (z0 + z1) / 2 + (z1 - z0) * 0.2, 0), to], k => thick * (1 - 0.3 * k), {n: 5, steps: 4}), GROWTH)
      if (i > 1) s.add('ceramic', ball(thick * 1.15, 0), {at: to, ...GROWTH})
    })
  }
  for (const [dy, dz, r] of [[0.14, -0.05, 0.016], [0.17, -0.035, 0.008], [0.09, -0.065, 0.007], [0.19, 0.035, 0.006], [0.05, 0.07, 0.008]])
    s.add('glass', ball(r, 1), {at: [FACE - 0.05, y + dy, z + dz], ...GLASS})
  s.add('glass', oval(y, z, high - 0.088, wide - 0.088, [[0, 0.07], [0.04, 0.084], [0.085, 0.09], [0.116, 0.092]]), GLASS)
}

const rope = (s, points, r = 0.022, steps = 0) => s.add('rope', tube(points, r, {n: 6, steps: steps || (points.length - 1) * 4}), ROPE)
/** Turns of line round a thing: a short coil along an axis. */
function whip(s, [x, y, z], axis, R, r, turns = 3) {
  const pts = []
  for (let i = 0; i <= turns * 7; i++) {
    const a = (i / 7) * TAU,
      d = (i / (turns * 7) - 0.5) * turns * r * 2,
      p = [Math.cos(a) * R, Math.sin(a) * R]
    pts.push(axis === 'y' ? [x + p[0], y + d, z + p[1]] : axis === 'z' ? [x + p[0], y + p[1], z + d] : [x + d, y + p[0], z + p[1]])
  }
  rope(s, pts, r, turns * 7)
}
/** A brass eye screwed into the boards, its ring standing off them. */
function eye(s, y, z) {
  s.add('brass', turned([[0.028, 0], [0.028, 0.008], [0.014, 0.014], [0.011, 0.03], [0, 0.031]], 8), {at: [FACE, y, z], turn: [0, 0, TAU / 4], ...BRASS})
  s.add('brass', ring(0.024, 0.0075, {n: 12, m: 5}), {at: [FACE - 0.045, y - 0.008, z], turn: [0, TAU / 4, 0], ...BRASS})
}

function ropes(s) {
  const x = FACE - 0.022
  // two thick falls from above cross into one knot
  eye(s, 3.42, -1.7)
  eye(s, 3.25, -1.4)
  rope(s, [[x, 3.41, -1.7], [x - 0.004, 2.98, -1.87], [x, 2.66, -1.95], [x - 0.012, 2.42, -1.985]])
  rope(s, [[x, 3.24, -1.4], [x - 0.004, 2.78, -1.63], [x - 0.008, 2.55, -1.84], [x - 0.012, 2.39, -1.985]])
  whip(s, [x - 0.012, 2.39, -1.975], 'y', 0.034, 0.014, 3)
  rope(s, [[x - 0.01, 2.39, -1.98], [x - 0.02, 2.33, -2.03], [x - 0.004, 2.27, -2.01]], 0.02)
  // on down, once round the post, and a bound end lying on the boards
  rope(s, [[x - 0.008, 2.39, -1.95], [x, 2.22, -1.94], [x - 0.004, 2.12, -1.99], [x + 0.02, 2.11, -2.07], [2.53, 2.11, -2.072], [2.705, 2.11, -2.065], [2.712, 2.11, -1.6], [2.712, 2.11, -0.7], [2.712, 2.11, -0.19], [2.53, 2.11, -0.172], [x - 0.004, 2.11, -0.19], [x, 2.115, -0.8], [x - 0.004, 2.13, -1.5], [x - 0.012, 2.14, -1.92], [x - 0.006, 2.06, -1.985], [x, 1.94, -1.99]], 0.019, 56)
  whip(s, [x, 1.955, -1.99], 'y', 0.021, 0.0065, 4)
  // the slack line below the porthole
  eye(s, 1.385, -1.9)
  eye(s, 1.45, -1.3)
  rope(s, [[x - 0.022, 1.36, -1.9], [x - 0.024, 1.275, -1.78], [x - 0.02, 1.27, -1.64], [x - 0.024, 1.32, -1.46], [x - 0.022, 1.425, -1.3]], 0.015)
  for (const [y, z] of [[1.345, -1.89], [1.41, -1.315]]) whip(s, [x - 0.022, y, z], 'y', 0.015, 0.006, 3)
}

const RING3 = {x: FACE - 0.058, y: 1.07, z: -1.855, R: 0.142, r: 0.043}
function swimRing(s) {
  const {x, y, z, R, r} = RING3,
    at = (a, dx = 0, out = 0) => [x + dx, y + (R + out) * Math.sin(a), z - (R + out) * Math.cos(a)]
  for (let i = 0; i < 8; i++) {
    const red = i % 2 === 0,
      a0 = (i / 8) * TAU + 0.3,
      span = TAU / 8,
      pts = Array.from({length: 7}, (_, k) => at(a0 + (k / 6) * span))
    s.add('vinyl', tube(pts, red ? r : r * 0.95, {n: 10, steps: 5}), red ? {...RED, smooth: 50} : CREAM)
    // the raised hem where two parts are welded
    s.add('vinyl', tube([at(a0 - 0.035), at(a0 + 0.035)], r * 1.07, {n: 10, steps: 1, straight: false}), CREAM)
  }
  // two loops of line round it, hung from the eye above, and a knotted tail below
  for (const a of [1.22, 1.95]) {
    whip(s, at(a), 'z', r + 0.004, 0.009, 2)
    rope(s, [at(a, -0.006, r + 0.006), [x - 0.004, 1.335, -1.875 + (a - 1.55) * 0.05], [FACE - 0.045, 1.378, -1.9]], 0.011)
  }
  const [bx, by, bz] = at(-TAU / 4, 0, r)
  rope(s, [[bx, by + 0.01, bz], [bx + 0.004, by - 0.05, bz + 0.006], [bx + 0.01, by - 0.09, bz]], 0.011)
  s.add('rope', ball(0.022, 1), {at: [bx + 0.01, by - 0.095, bz], size: [1, 1.3, 1], ...ROPE})
  rope(s, [[bx + 0.01, by - 0.11, bz], [bx + 0.012, by - 0.15, bz - 0.008]], 0.007)
}

function float(s) {
  const c = [FACE - 0.098, 0.71, -1.69],
    R = 0.092
  s.add('ceramic', ball(R, 3), {at: c, ...TEAL})
  const at = (lat, lon, k = 1.045) => [c[0] + R * k * Math.cos(lat) * Math.sin(lon), c[1] + R * k * Math.sin(lat), c[2] + R * k * Math.cos(lat) * Math.cos(lon)]
  for (let i = 0; i < 6; i++)
    for (const way of [-1, 1])
      rope(s, Array.from({length: 7}, (_, k) => {
        const lat = -1.25 + (k / 6) * 2.5
        return at(lat, (i / 6) * TAU + way * lat * 0.82)
      }), 0.0055, 9)
  for (const lat of [-1.25, 1.25]) whip(s, at(lat, 0, 0).map((v, i) => (i === 1 ? c[1] + R * 1.01 * Math.sin(lat) : c[i])), 'y', R * 1.02 * Math.cos(lat), 0.007, 2)
  // a braided strop up to the slack line, with an eye splice at the top
  const top = [c[0], c[1] + R * 1.04, c[2]],
    end = [FACE - 0.044, 1.28, -1.68]
  for (let strand = 0; strand < 3; strand++)
    rope(s, Array.from({length: 17}, (_, i) => {
      const t = i / 16,
        a = t * TAU * 3.5 + (strand / 3) * TAU
      return [top[0] + (end[0] - top[0]) * t + 0.009 * Math.cos(a), top[1] + (end[1] - 0.035 - top[1]) * t, top[2] + (end[2] - top[2]) * t + 0.009 * Math.sin(a)]
    }), 0.0085, 24)
  whip(s, [end[0], end[1] - 0.04, end[2]], 'y', 0.016, 0.0055, 3)
  whip(s, [end[0], end[1], end[2]], 'z', 0.022, 0.0075, 2)
}

function growths(s) {
  // little cups that live on wet wood, heaped on the ledge, each with a warm heart: [out, y, z, radius, lean]
  const cups = [[0.03, 0.262, -1.955, 0.036, 0.5], [0.04, 0.275, -1.885, 0.052, 0.55], [0.036, 0.265, -1.805, 0.038, 0.4], [0.03, 0.258, -1.745, 0.027, 0.3], [0.008, 0.335, -1.955, 0.032, 1.2], [0.016, 0.345, -1.897, 0.04, 0.95], [0.012, 0.32, -1.832, 0.03, 1.05], [0.006, 0.4, -1.94, 0.036, 1.3], [0.006, 0.462, -1.952, 0.022, 1.25], [0.004, 0.66, -1.95, 0.026, 1.5]]
  cups.forEach(([out, y, z, r, lean], i) => {
    const at = [FACE - out + 0.004, y - r * 0.5, z],
      tip = [((i % 3) - 1) * 0.3, 0, lean]
    // a knobbly wall, a rolled lip and a dark throat
    const cup = turned([[r * 0.7, 0], [r * 1.02, r * 0.45], [r * 0.82, r * 0.8], [r * 0.9, r * 1.15], [r * 0.6, r * 1.6], [r * 0.4, r * 1.55], [r * 0.3, r * 0.9], [0, r * 0.85]], 8)
    s.add('vinyl', cup, {at, turn: tip, ...CREAM})
    const up = new T.Vector3(0, r, 0).applyEuler(new T.Euler(...tip, 'YXZ'))
    s.add('lamp', ball(r * 0.27, 0), {at: [at[0] + up.x, at[1] + up.y, at[2] + up.z], a: '#ff8a2a', b: '#c96a1c', c: '#ffc870', k: [0.8], smooth: 60})
  })
}
