// The viaduct: a riveted girder on two grown trees, with bulbs, moss, cables and lanterns.
import {Set3, warp} from '../../style/pbr/kit.mjs'
import {sculpt, bough, fuse} from '../../style/pbr/sculpt.mjs'
import {T, some, railY, BEAM, block, tube, turned, ball, rivet, tuft, trail, lantern, bulb, star, PI, TAU} from './places.mjs'
import {PLUM, TEAL, TRUNK, GOLD, OLD_GOLD, RICH, IRON, ROCK, PALE, DARK, MOSS, LEAF, DARK_OAK} from './looks.mjs'
export const ready = true
const {sin, cos, atan2, abs, hypot} = Math
const FROM = -34.5, TO = 35.5

/** The girder's section, [height over the rail, how far out], from its top to its foot. */
const SECTION = [[-0.2, 0], [-0.2, 0.62], [-0.3, 0.64], [-0.33, 0.52], [-0.4, 0.5], [-0.76, 0.5], [-0.82, 0.53], [-0.86, 0.62], [-0.97, 0.6], [-1.02, 0.46], [-1.02, 0]]
function girder(x0, x1) {
  const pos = [], P = (x, [y, z], e) => [x, railY(x) + y, BEAM + e * z]
  for (const e of [1, -1]) for (let i = 0; i < SECTION.length - 1; i++) {
    const [a, b, c, d] = [P(x0, SECTION[i], e), P(x0, SECTION[i + 1], e), P(x1, SECTION[i + 1], e), P(x1, SECTION[i], e)]
    pos.push(...(e > 0 ? [a, b, c, a, c, d] : [a, c, b, a, d, c]).flat())
  }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
}
const front = (x, y, z = 0.5) => [x, railY(x) + y, BEAM + z]
function beam(s) {
  for (let i = 0, x = FROM; x < TO; i++, x += 1.25) {
    const mid = x + 0.625, near = mid > -19 && mid < 15, c = (i % 2 ? 0.03 : 0) // one plate laps over the next
    s.add('wood', girder(x + 0.004, x + 1.246), {...PLUM, tint: ['#ffffff', '#dccce0', '#f4e4ec', '#cfc0d8'][i % 4], a: '#5c3664', b: '#20101f', c: '#94605c', rough: 0.5, along: 'x', at: [0, -c * 0.2, 0]})
    if (!near) continue
    for (const u of [x + 0.05, x + 1.2]) for (const y of [-0.25, -0.91]) s.add('brass', rivet(0.024), {at: front(u, y, 0.63), smooth: 40, ...OLD_GOLD})
    for (const y of [-0.47, -0.58, -0.7]) s.add('steel', rivet(0.018), {at: front(x + 0.06, y, 0.5), smooth: 40, ...IRON})
  }
  // sleepers and two bright rails on top
  for (const e of [-1, 1]) s.add('steel', tube([FROM, -7, -2, 2, 6, TO].map(x => [x, railY(x) - 0.12, BEAM + e * 0.36]), 0.045, {n: 5, straight: true}), {...IRON, a: '#9c94a4', wear: 0.2})
  // collars of teal iron, bulbs between them
  const slope = x => atan2(railY(x + 0.5) - railY(x - 0.5), 1)
  for (let i = 0; i < 15; i++) {
    const x = -34.5 + 5 * i, t = slope(x), o = {at: [x, railY(x), BEAM], turn: [0, 0, t]}
    const plate = (w, h, d, p) => s.add('paintedWood', block(w, h, d, 0.015).translate(...p), {...o, ...TEAL, k: [0], coat: 0.2, rough: 0.55})
    for (const e of [-1, 1]) {
      plate(0.42, 0.88, 0.05, [0, -0.6, e * 0.665]); plate(0.42, 0.05, 0.3, [0, -0.165, e * 0.56])
      s.add('paintedWood', block(0.4, 0.42, 0.05, 0.012).rotateX(e * 0.75).translate(0, -1.14, e * 0.51), {...o, ...TEAL, k: [0], coat: 0.2, rough: 0.55})
      if (abs(x) < 17 && e > 0) {
        for (const u of [-0.15, 0.15]) for (const y of [-0.24, -0.96]) s.add('brass', rivet(0.032).translate(u, y, 0.69), {...o, smooth: 40, ...GOLD})
        s.add('brass', star(0.11, 0.035, 0.022, 4).translate(0, -0.6, 0.69), {...o, ...OLD_GOLD})
      }
    }
    plate(0.42, 0.05, 0.75, [0, -1.27, 0])
  }
  for (let x = FROM + 0.8; x < TO; x += 1.0) { const c = (((x + 34.5) % 5) + 5) % 5; if (c < 0.4 || c > 4.6) continue; bulb(s, front(x, -0.58, 0.505), 0.075); if (abs(x) < 18) bulb(s, [x, railY(x) - 0.58, BEAM - 0.505], 0.075, {turn: [0, PI, 0]}) }
}
/** A tree that was asked to carry the line. */
function tree(s, X, seed) {
  const top = railY(X) - 1.0, L = (dx, dz, h0, r0, r1, bend = 0.5) => bough([[0, h0, 0, r0], [dx * 0.28, h0 + (top - h0) * 0.42, dz * 0.4, (r0 + r1) / 2 + 0.03], [dx * (0.55 + 0.1 * bend), top - 0.42, dz * 0.8, r1 + 0.04], [dx, top - 0.02 + (railY(X + dx) - railY(X)), dz, r1]])
  const trunk = bough([[0, 0.3, 0, 1.28], [0.02, 0.9, 0, 1.02], [0, 1.6, 0, 0.84], [0, 2.4, 0, 0.74], [0, 3.1, 0, 0.72], [0.02, 3.6, 0, 0.6]]),
    f = fuse(0.16, trunk, L(-2.9, 0.05, 2.7, 0.52, 0.34), L(3.0, -0.05, 2.7, 0.52, 0.34), L(-0.75, 0.2, 2.9, 0.44, 0.32), L(0.62, 0.16, 2.9, 0.46, 0.34), L(-0.2, -0.3, 2.9, 0.4, 0.3)),
    bark = (x, y, z) => { const a = atan2(z, x - 0), up = Math.min(1, Math.max(0, (3.6 - y) / 1.4)); return f(x, y, z) - 0.05 * up * abs(sin(a * 6 + 0.7 * sin(y * 1.7 + seed) + seed)) - 0.024 * sin(a * 17 + 1.8 * sin(y * 2.3)) * up - 0.012 * (1 - up) * sin((y + abs(x)) * 5 + z * 22) }
  s.add('wood', sculpt(bark, {lo: [-3.3, 0.25, -1.4], hi: [3.4, top + 0.1, 1.4], cell: 0.085}), {at: [X, 0, BEAM], smooth: 42, along: 'y', ...TRUNK, a: '#643a80', b: '#24102f', c: '#a878a4', rough: 0.6})
  // the iron band and its foot of timber and stone
  s.add('brass', turned([[0.86, -0.15], [0.92, -0.13], [0.92, 0.13], [0.86, 0.15]], 28), {at: [X, 2.93, BEAM], smooth: 30, ...OLD_GOLD, a: '#8c7058'})
  for (const y of [-0.16, 0.16]) s.add('brass', turned([[0.88, -0.03], [0.96, -0.02], [0.96, 0.02], [0.88, 0.03]], 28), {at: [X, 2.93 + y, BEAM], smooth: 30, ...GOLD})
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; s.add('brass', rivet(0.04), {at: [X + 0.915 * sin(a), 2.93, BEAM + 0.915 * cos(a)], turn: [0, a, 0], smooth: 40, ...RICH}) }
  for (let k = 0; k < 2; k++) for (let i = 0; i < 9; i++) { const a = ((i + k / 2) / 9) * TAU, r = 1.42 - 0.12 * k; s.add('wood', block(1.05 - 0.06 * k, 0.3, 0.2, 0.04), {at: [X + r * sin(a), 0.62 + 0.29 * k, BEAM + r * cos(a)], turn: [-0.12, a, 0, 'YXZ'], along: 'x', a: '#74505c', b: '#2c1a24', c: '#a88478'}) }
  for (let k = 0; k < 2; k++) for (let i = 0; i < 11; i++) { const a = ((i + k / 2) / 11) * TAU, r = 1.86 - 0.07 * k; s.add('stone', block(1.12 - 0.04 * k, 0.25, 0.34, 0.035), {at: [X + r * sin(a), 0.13 + 0.25 * k, BEAM + r * cos(a)], turn: [0, a + 0.03 * (some(i, seed + k) - 0.5), 0], ...PALE, a: ['#8c7478', '#7c6870', '#9c8480'][i % 3]}) }
  s.add('moss', turned([[1.75, 0], [1.6, 0.09], [1.2, 0.12], [0, 0.12]], 24), {at: [X, 0.44, BEAM], ...MOSS})
  for (let i = 0; i < 22; i++) { const a = i * 0.93 + seed, r = 1.58 + 0.12 * some(i, seed); if (cos(a) < -0.5) continue; tuft(s, [X + r * sin(a), 0.52, BEAM + r * cos(a)], 0.13 + 0.07 * some(i, 2), i, 6) }
  for (const a of [0.5, -0.7, 0.05]) trail(s, [X + 1.8 * sin(a), 0.5, BEAM + 1.98 * cos(a)], 0.36, 5, a * 9 + seed, 0.5)
  // moss in the forks
  for (const [dx, y, r] of [[-0.75, 3.95, 0.2], [0.62, 3.75, 0.22], [1.05, 4.05, 0.18], [1.4, 4.3, 0.15], [-1.3, 4.32, 0.14], [0.8, 3.45, 0.13]]) for (let k = 0; k < 3; k++) tuft(s, [X + dx + 0.14 * (k - 1), y + 0.07 * k, BEAM + 0.28 + 0.05 * k], r, k + dx * 9, 7)
  trail(s, [X + 0.5, 3.6, BEAM + 0.66], 0.6, 4, seed, 0.3)
}
export function build() {
  const s = new Set3('viaduct')
  beam(s)
  for (const [x, k] of [[-12, 1], [8, 5]]) tree(s, x, k)
  // moss on top, hanging down here and there
  for (const [x, w, n] of [[-10.9, 1.4, 6], [-6.1, 1.6, 8], [-15.6, 1, 3], [4.6, 1.2, 3], [6.8, 0.8, 2], [11.8, 1.2, 3], [-1.4, 0.7, 0], [2.6, 0.6, 0], [15, 1, 4], [-22, 1.5, 5], [22, 1.5, 5]]) {
    for (let i = 0; i < w * 6; i++) { const u = x + (i / (w * 6) - 0.5) * w; tuft(s, [u, railY(u) - 0.18, BEAM + 0.45 + 0.12 * some(i, x)], 0.1 + 0.07 * some(i, x + 1), i + x, 5) }
    for (let i = 0; i < n; i++) trail(s, front(x + (some(i, x + 3) - 0.5) * w, -0.22, 0.68), 0.35 + 0.75 * some(i, x + 4), 2, i * 3 + x, 0.16)
  }
  // cables that somebody tied up long ago
  for (let i = 0; i < 9; i++) { const a = -17 + i * 3.7, b = a + 2.4 + 1.6 * some(i, 3); for (let k = 0; k < 2 + (i % 2); k++) { const u = a + k * 0.3, v = b - k * 0.5, sag = 0.35 + 0.3 * some(i, k + 7); s.add('rope', tube(Array.from({length: 9}, (_, j) => { const t = j / 8, x = u + (v - u) * t; return [x, railY(x) - 1.02 - 4 * sag * t * (1 - t), BEAM + 0.46 - 0.12 * k] }), 0.019, {n: 5, steps: 14}), {a: '#2c1c28', b: '#120a14', c: '#4c3440'}) } }
  for (const [x, long, h] of [[-13.4, 0.5, 0.62], [2.98, 0.32, 0.62], [9.3, 1.1, 0.62], [-7.2, 0.4, 0.42], [-1, 0.2, 0.4], [14, 0.6, 0.62], [-18.5, 0.6, 0.62]]) {
    const y = railY(x) - 1.02 - long
    s.add('brass', tube([[x, y + long, BEAM + 0.5], [x, y + 0.02, BEAM + 0.5]], 0.012, {n: 5, straight: true}), {...OLD_GOLD})
    lantern(s, [x, y, BEAM + 0.5], h)
  }
  return {group: s.finish()}
}
