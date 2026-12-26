// The wheel of keys that hangs over the guests and turns: ivory and black keys, felt hammers inside, bulbs and velvet bows outside.
import {Set3, T, block, turned, tube, PI, TAU} from '../../../style/pbr/kit.mjs'
import {GOLD, RICH, OLD_GOLD, BONE, BLACK, VELVET, FRINGE, BULB, PLUM, OAK} from './looks.mjs'
import {swag, fringe, sheet} from './parts.mjs'

export const ready = true
const {sin, cos} = Math
export const HUB = [0.61, 0, -0.84]
const Y = 4.47, IN = 2.62, OUT = 3.2, N = 84

export function build() {
  const s = new Set3('wheel'), into = 'ring', at = (a, r, y) => [r * sin(a), y, r * cos(a)]
  const ringPart = s.part('ring', HUB)
  const lathe = (p, look, n = 84, smooth = 24, kind = 'brass') => s.add(kind, turned(p, n), {into, smooth, along: 'uv', ...look})
  // the body, seen from below: a drum of dark wood, its rims cast in brass
  lathe([[OUT + 0.12, Y + 0.42], [IN - 0.2, Y + 0.42]].reverse(), PLUM, 48, 0, 'wood')
  lathe([[OUT + 0.02, Y - 0.02], [OUT + 0.1, Y - 0.03], [OUT + 0.13, Y + 0.0], [OUT + 0.13, Y + 0.07], [OUT + 0.09, Y + 0.09], [OUT + 0.09, Y + 0.33], [OUT + 0.14, Y + 0.36], [OUT + 0.14, Y + 0.42]], RICH)
  lathe([[OUT + 0.02, Y + 0.1], [OUT + 0.02, Y - 0.02]], OLD_GOLD)
  lathe([[IN - 0.075, Y + 0.12], [IN - 0.075, Y + 0.0], [IN - 0.05, Y - 0.02], [IN - 0.015, Y - 0.02], [IN, Y + 0.02], [IN, Y + 0.1]], RICH)
  lathe([[IN, Y + 0.05], [OUT + 0.03, Y + 0.05]], BLACK, 48, 0, 'enamel')
  // red felt behind the hammers
  lathe([[IN - 0.2, Y + 0.42], [IN - 0.13, Y + 0.12], [IN - 0.07, Y + 0.1]], {...VELVET, a: '#8a1230', b: '#28040c', c: '#ff5a50'}, 84, 40, 'velvet')
  // keys
  const key = (r0, r1, w0, w1, h, y) => {
    // a wedge between two radii, cut edges below
    const b = 0.006, pos = [], P = (r, w, k, q) => [k * (w - q), 0, r], v = []
    for (const [q, yy] of [[0, y + h], [0, y + b], [b, y]]) v.push([[-w0 / 2 + q, yy, r0 + q], [w0 / 2 - q, yy, r0 + q], [w1 / 2 - q, yy, r1 - q], [-w1 / 2 + q, yy, r1 - q]])
    const quad = (a, c, d, e) => pos.push(...a, ...c, ...d, ...a, ...d, ...e)
    for (let l = 0; l < 2; l++) for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(v[l][i], v[l][j], v[l + 1][j], v[l + 1][i]) }
    quad(v[2][0], v[2][1], v[2][2], v[2][3])
    return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  }
  const gap = 0.007
  for (let i = 0; i < N; i++) {
    const a = ((i + 0.5) / N) * TAU, dip = 0.006 * ((i * 37) % 5 === 0)
    s.add('ivory', key(IN + 0.005, OUT + 0.012, (IN * TAU) / N - gap, (OUT * TAU) / N - gap, 0.05, Y - dip), {into, turn: [0, a, 0], ...BONE, a: ['#efdcc0', '#ead4b4', '#f2e0c6'][i % 3], b: '#8a5a34', k: [0.75, 0.55]})
    if (![2, 6].includes(i % 7)) s.add('enamel', key(IN + 0.012, IN + 0.34, 0.09, 0.09, 0.06, Y - 0.05), {into, turn: [0, a + PI / N, 0], ...BLACK, wear: 0.35, a: '#141014'})
  }
  // hammers, each on its brass arm, some of them struck
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * TAU, up = 0.03 * ((i * 11) % 4), r = IN - 0.2
    s.add('brass', block(0.05, 0.05, 0.36, 0.01), {into, at: at(a, r + 0.02, Y + 0.12 + up * 0.5), turn: [0.2, a, 0], ...GOLD})
    s.add('brass', block(0.034, 0.12, 0.034, 0.008), {into, at: at(a, r - 0.02, Y + 0.05 + up), turn: [0, a, 0], ...RICH})
    s.add('ivory', turned([[0.05, -0.1], [0.085, -0.08], [0.1, 0], [0.09, 0.07], [0.06, 0.09]], 8, {start: PI / 8}).scale(0.82, 0.95, 0.95), {into, at: at(a, r - 0.02, Y - 0.05 + up), turn: [0, a, 0], smooth: 0, ...BONE, a: '#f4e4cc', k: [0.15, 0.3]})
    s.add('brass', block(0.012, 0.2, 0.2, 0.004), {into, at: at(a, r - 0.02, Y - 0.05 + up), turn: [0, a, 0], ...OLD_GOLD})
    const b = ((i + 0.5) / 28) * TAU
    s.add('brass', block(0.07, 0.34, 0.05, 0.012), {into, at: at(b, IN - 0.13, Y + 0.22), turn: [-0.24, b, 0], ...GOLD, along: 'y'})
  }
  // bulbs along the outer rim, velvet bows with fringe below it
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * TAU
    s.add('brass', turned([[0.05, 0.02], [0.052, -0.004], [0.036, -0.014]].reverse(), 12), {into, at: at(a, OUT + 0.075, Y - 0.03), smooth: 30, ...RICH})
    s.add('lamp', turned([[0, -0.036], [0.024, -0.028], [0.036, -0.008], [0.036, 0]], 10), {into, at: at(a, OUT + 0.075, Y - 0.032), smooth: 50, ...BULB, k: [1.25]})
  }
  for (let i = 0; i < 20; i++) {
    const w = TAU / 20, a0 = i * w, deep = 0.2 + 0.07 * (i % 2), f = (u, v) => {
      const a = a0 + u * w, k = Math.sin(u * PI) ** 0.8, fold = Math.abs(sin(v * 3.4 * PI + 0.5 * sin(u * 6))) ** 0.7
      return at(a, OUT + 0.15 + 0.07 * k * (0.3 * fold + sin(v * 2)), Y + 0.3 - (0.24 * v + deep * k * v))
    }
    s.add('velvet', sheet((u, v) => f(u, v), 14, 14), {into, smooth: 60, side: 'both', ...VELVET, a: '#841648'})
    s.add('cloth', fringe(Array.from({length: 11}, (_, k) => f(k / 10, 0.99)), 0.075, 0.026), {into, ...FRINGE})
  }
  // what carries it stands still: posts up to the loft, and beams that reach out
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * TAU + 0.05, p = (r, y) => [HUB[0] + r * sin(a), y, HUB[2] + r * cos(a)]
    s.add('brass', tube([p(OUT - 0.25, Y + 0.44), p(OUT - 0.25, 5.2)], 0.04, {n: 8, straight: true}), {...OLD_GOLD})
  }
  const group = s.finish()
  return {group, tick: t => (group.getObjectByName('ring').rotation.y = t * 0.05)}
}
