// Measures of the front entrance and small things that come back in it. The room's 0 is on the square under the camera, x to the right, -z to the doors.
import {T, V, turned, tube, ball, leaf, block, slab, PI, TAU} from '../../style/pbr/kit.mjs'
import {sheet, warpBall, star, gem, rivet} from '../../style/pbr/parts.mjs'
import {RICH, GOLD, OLD_GOLD, LEAF, DEEP_LEAF, GLOW, MOSS, IRON} from './looks.mjs'
const {sin, cos, abs, max} = Math
export const some = (i, j = 0) => { const v = sin(i * 127.1 + j * 311.7 + 4.7) * 43758.5; return v - Math.floor(v) }
/** The square: its half width to the kerb and its middle (the walk's axis lies at x -2). */
export const WALK = {x: -2, half: 7.64, from: -21, to: 6}
/** Height of the rails over the square. The line falls to the right. */
const RAIL = [[-35, 6.198], [-20, 5.949], [-10, 5.783], [-5, 5.7], [0, 5.7], [2, 5.66], [4, 5.562], [8, 5.286], [48, 2.524]]
export const railY = x => { const X = x + 2, k = max(1, RAIL.findIndex(p => p[0] >= X)), [[a, p], [b, q]] = [RAIL[k - 1], RAIL[k]]; return p + ((q - p) * (X - a)) / (b - a) - 0.08 }
export const BEAM = -14
/** The middle of the water channel, x for each z along it, and which way it runs there. */
const route = new T.CatmullRomCurve3([[0, 28], [-3, 19], [-3, 12], [-3, 1], [-3, -14], [-2, -26], [10, -34], [21, -40]].map(([x, z]) => V(x - 2, 0, -z - 36)))
export const channel = Array.from({length: 141}, (_, i) => route.getPoint((2.86 + (4.14 * i) / 140) / 7))
export const toChannel = (x, z) => Math.min(...channel.map(p => Math.hypot(p.x - x, p.z - z)))

/** A strip that follows the channel: from `a` to `b` meters beside its middle, `y` high at each edge. */
export function along(a, b, ya, yb = ya, from = 0, to = channel.length - 1) {
  const side = i => { const p = channel[Math.max(0, i - 1)], q = channel[Math.min(channel.length - 1, i + 1)]; return V(-(q.z - p.z), 0, q.x - p.x).normalize() }
  const pos = [], uv = []
  let run = 0
  for (let i = from; i < to; i++) {
    const [p, q] = [channel[i], channel[i + 1]], [s, t] = [side(i), side(i + 1)], d = p.distanceTo(q),
      P = (c, n, w, y) => [c.x + n.x * w, y, c.z + n.z * w]
    const [A, B, C, D] = [P(p, s, a, ya), P(p, s, b, yb), P(q, t, b, yb), P(q, t, a, ya)]
    pos.push(...A, ...B, ...C, ...A, ...C, ...D)
    uv.push(0, run, b - a, run, b - a, run + d, 0, run, b - a, run + d, 0, run + d)
    run += d
  }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
}
/** A tuft of moss or small leaves. */
export function tuft(s, at, r = 0.12, seed = 0, n = 6, look = LEAF) {
  s.add('moss', warpBall(r * 0.8, [0, 0, 0], [1, 0.4, 1], 1), {at, smooth: 60, ...MOSS})
  for (let i = 0; i < n; i++) { const a = i * 2.4 + seed; s.add('leaf', leaf(r * (1.1 + 0.8 * some(i, seed)), r * 0.5, 0.6, 3), {at: [at[0] + r * 0.3 * sin(a), at[1] + r * 0.15, at[2] + r * 0.3 * cos(a)], turn: [-0.5 - 0.5 * some(i, seed + 1), a, 0, 'YXZ'], side: 'both', ...(i % 3 ? look : DEEP_LEAF)}) }
}
/** Small leaves hanging in strings from `at`. */
export function trail(s, at, long = 0.8, n = 4, seed = 0, wide = 0.4) {
  for (let i = 0; i < n; i++) {
    const x = at[0] + (i / Math.max(1, n - 1) - 0.5) * wide, l = long * (0.55 + 0.6 * some(i, seed)), z = at[2] + 0.05 * sin(i * 3 + seed), sway = 0.08 * sin(i * 2 + seed)
    s.add('leaf', tube([[x, at[1], z], [x + sway, at[1] - l * 0.5, z + 0.05], [x + sway * 0.5, at[1] - l, z + 0.03]], 0.008, {n: 3, steps: 5}), {...DEEP_LEAF})
    for (let k = 0; k < l / 0.085; k++) { const t = (k * 0.085) / l, a = k * 2.2 + i; s.add('leaf', leaf(0.13 * (1.1 - 0.4 * t), 0.08, 0.5, 2), {at: [x + sway * sin(t * PI), at[1] - l * t, z + 0.04], turn: [1.1, a, 0, 'YXZ'], side: 'both', ...(k % 3 ? LEAF : DEEP_LEAF)}) }
  }
}
/** A lantern of forged iron with warm glass. h: height. It hangs from `at`. */
export function lantern(s, at, h = 0.5, o = {}) {
  const r = h * 0.26, add = (m, g, y, look) => s.add(m, g, {...o, at: [at[0], at[1] + y, at[2]], ...look})
  add('brass', turned([[r * 0.2, 0], [r * 1.25, -h * 0.2], [r * 1.35, -h * 0.25], [r * 1.05, -h * 0.26], [0, -h * 0.24]].reverse(), 6), 0, OLD_GOLD)
  add('brass', new T.TorusGeometry(r * 0.28, r * 0.07, 6, 12), r * 0.22, {smooth: 60, ...GOLD})
  add('lamp', turned([[r * 0.62, -h * 0.82], [r * 0.95, -h * 0.28], [0, -h * 0.27]], 6), 0, GLOW)
  add('brass', turned([[0, -h], [r * 0.3, -h * 0.94], [r * 0.85, -h * 0.87], [r * 0.85, -h * 0.82], [0, -h * 0.82]], 6), 0, GOLD)
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; s.add('brass', tube([[r * 0.99 * cos(a), -h * 0.26, -r * 0.99 * sin(a)], [r * 0.68 * cos(a), -h * 0.83, -r * 0.68 * sin(a)]], r * 0.07, {n: 4, straight: true}), {...o, at, ...OLD_GOLD}) }
}
/** Light bulbs in brass cups, looking to +z. */
export function bulb(s, at, r = 0.06, o = {}, look = GLOW) {
  s.add('brass', turned([[r * 1.35, 0], [r * 1.35, r * 0.35], [r * 1.05, r * 0.5], [r * 0.95, r * 0.3]], 10).rotateX(PI / 2), {...o, at, smooth: 40, ...GOLD})
  s.add('lamp', ball(r * 0.9, 1), {...o, at: [at[0], at[1], at[2] + r * 0.45], smooth: 60, ...look})
}
export {T, V, turned, tube, ball, leaf, block, slab, sheet, warpBall, star, gem, rivet, PI, TAU, RICH, GOLD, IRON, abs}
