// The left edge, open to the park: the old gold wheel that once wound up the sun blinds, a rail with planters, striped lamps and a bunch of balloons.
import {Set3, tube, turned, ball, block, PI, TAU} from '../../../style/pbr/kit.mjs'
import {GOLD, RICH, OLD_GOLD, OAK, GLOW, BERRY} from './looks.mjs'
import {BAYS, sheet, vine, planter, warpBall, some} from './parts.mjs'

export const ready = true
const {sin, cos} = Math, EDGE = -3.56, HUB = [3.72, 0.52, EDGE], R = 1.72

export function build() {
  const s = new Set3('wheel')
  s.part('big', HUB); s.part('small', [5.15, 0.62, EDGE + 0.2]); s.part('balloons', [6.35, 0.9, -3.25])
  wheel(s, 'big', R, 12, 0.105); wheel(s, 'small', 0.52, 6, 0.05)
  // a housing of oak under the hub, a strap of brass over the rim
  s.add('wood', block(1.1, 0.5, 0.26, 0.03), {at: [HUB[0], 0.25, EDGE - 0.12], ...OAK, along: 'x'})
  s.add('brass', block(1.16, 0.06, 0.3, 0.012), {at: [HUB[0], 0.5, EDGE - 0.12], ...GOLD})
  const rim = (a, r = R + 0.12) => [HUB[0] + r * cos(a), HUB[1] + r * sin(a), EDGE + 0.06]
  vine(s, Array.from({length: 11}, (_, i) => { const p = rim(0.12 + i * 0.27, R + 0.1 + 0.04 * sin(i * 2)); return p }), {seed: 4, step: 0.055, size: 0.16, blooms: 6, r: 0.024})
  s.add('brass', tube(Array.from({length: 26}, (_, i) => rim(-0.2 + i * 0.14, R + 0.2)).map(([x, y, z]) => [x, y, z - 0.16]), 0.028, {n: 8, steps: 60}), {smooth: 50, ...OLD_GOLD})
  rail(s)
  BAYS.forEach((x, i) => { if (i) lamp(s, x - 1.85 + 0.2 * some(i, 71), 3.02 + 0.2 * some(i, 72), -3.3, i < 4) })
  balloons(s)
  planter(s, 2.65, -3.02, 1.05, 1); planter(s, 6.95, -2.95, 1.05, 6); planter(s, 3.4, -2.98, 0.8, 12)
  for (const i of [2, 3, 5, 7]) planter(s, BAYS[i] + 1.85, -3.3, 0.95, i * 3, true)
  const group = s.finish(), [a, b, c] = ['big', 'small', 'balloons'].map(n => group.getObjectByName(n))
  return {group, tick: t => { a.rotation.z = t * 0.045; b.rotation.z = -t * 0.15; c.rotation.z = 0.05 * sin(t * 0.8); c.rotation.x = 0.04 * sin(t * 0.63 + 1) }}
}
function wheel(s, into, R, n, w) {
  const o = {into}, ring = (r, half, deep, look) => s.add('brass', turned([[r - half, -deep], [r + half, -deep], [r + half * 1.15, -deep * 0.5], [r + half * 1.15, deep * 0.5], [r + half, deep], [r - half, deep], [r - half * 1.1, deep * 0.4], [r - half * 1.1, -deep * 0.4], [r - half, -deep]], R > 1 ? 90 : 40).rotateX(PI / 2), {...o, smooth: 30, ...look})
  ring(R, w, w * 0.7, RICH); ring(R * 0.62, w * 0.4, w * 0.45, GOLD); ring(R * 0.24, w * 0.5, w * 0.8, RICH)
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU, at = r => [r * cos(a), r * sin(a), 0]
    s.add('brass', tube([at(R * 0.2), at(R * 0.95)], t => w * (0.52 - 0.12 * sin(t * PI)), {n: 9, steps: 8}), {...o, smooth: 50, ...GOLD})
    for (const r of [0.62, 0.95]) s.add('brass', ball(w * 0.5, 2).scale(1, 1, 1.3), {...o, at: at(R * r), smooth: 50, ...RICH})
    if (R > 1) for (const e of [-1, 1]) { const b = a + (e * 0.5 * TAU) / n * 0.5; s.add('brass', ball(0.026, 1), {...o, at: [R * cos(b), R * sin(b), w * 0.72], smooth: 50, ...OLD_GOLD}) }
  }
  s.add('brass', turned([[R * 0.17, -w], [R * 0.17, w * 0.6], [R * 0.13, w], [R * 0.09, w * 1.05]], 36).rotateX(PI / 2), {...o, smooth: 34, ...GOLD})
  s.add('crystal', turned([[R * 0.12, 0], [R * 0.09, w * 0.4], [0, w * 0.55]], 12).rotateX(PI / 2), {...o, at: [0, 0, w * 0.8], ...BERRY, a: '#c02848', b: '#5c0c20'})
}
function rail(s) {
  BAYS.forEach((x, i) => {
    if (i < 1) return
    const near = i < 5, o = {smooth: 50}, a = i === 1 ? x + 0.5 : x - 0.96, b = x + 0.96
    s.add('wood', tube([[a - 0.05, 1.02, EDGE], [b + 0.05, 1.02, EDGE]], 0.045, {n: near ? 12 : 7, straight: true}), {...o, ...OAK, along: 'x'})
    for (const y of [0.12, 0.86]) s.add('brass', tube([[a, y, EDGE], [b, y, EDGE]], 0.016, {n: 6, straight: true}), {...o, ...GOLD})
    for (const p of [a, b]) { s.add('brass', turned([[0.06, 0], [0.064, 0.02], [0.034, 0.06], [0.028, 0.5], [0.04, 0.52], [0.028, 0.55], [0.028, 0.96], [0.05, 1.0], [0.056, 1.03], [0.05, 1.07], [0.02, 1.1], [0.036, 1.13], [0.036, 1.16], [0, 1.19]], near ? 16 : 8), {at: [p, 0, EDGE], smooth: 40, ...RICH}) }
    const n = Math.round((b - a) / 0.32)
    for (let k = 0; k < n; k++) { const c = a + ((k + 0.5) * (b - a)) / n, w = (b - a) / n / 2; for (const e of [-1, 1]) s.add('brass', tube([[c - e * w * 0.95, 0.13, EDGE], [c + e * w * 0.7, 0.36, EDGE], [c - e * w * 0.6, 0.62, EDGE], [c, 0.85, EDGE]], 0.0095, {n: near ? 6 : 4, steps: near ? 18 : 8}), {...o, ...OLD_GOLD}); if (near) s.add('brass', ball(0.022, 1), {at: [c, 0.49, EDGE], ...o, ...RICH}) }
    if (i % 2 === 0) vine(s, [[a - 0.1, 1.05, EDGE], [x - 0.4, 1.1, EDGE + 0.03], [x, 1.02, EDGE + 0.05], [x + 0.5, 1.1, EDGE], [b, 0.7, EDGE + 0.05]], {seed: i, step: near ? 0.09 : 0.16, size: near ? 0.1 : 0.15, blooms: 6})
  })
}
/** A striped dome like a little balloon, bulbs around its rim, light below. */
function lamp(s, x, y, z, near) {
  const n = 12, r = 0.36, m = near ? 48 : 24
  s.add('cloth', sheet((u, v) => { const a = u * TAU, q = r * sin((0.06 + 0.94 * v) * PI * 0.5) * (1 + 0.025 * Math.abs(sin(a * n / 2)) * sin(v * PI)); return [q * cos(a), 0.3 * cos((0.06 + 0.94 * v) * PI * 0.5), q * sin(a)] }, m, near ? 10 : 5), {at: [x, y, z], side: 'both', smooth: 60, tint: (a, b, c) => (Math.floor(((Math.atan2(c, a) + TAU + 0.001) / TAU) * n) % 2 ? '#a83048' : '#f0d0a8'), a: '#ffffff', b: '#8c6060', c: '#fff0e0', k: [500, 0.2]})
  s.add('brass', turned([[r - 0.02, -0.02], [r + 0.02, -0.02], [r + 0.03, 0.005], [r + 0.012, 0.025], [r - 0.02, 0.02]], m), {at: [x, y, z], smooth: 36, ...RICH})
  s.add('lamp', turned([[0, -0.16], [0.07, -0.15], [0.16, -0.1], [0.28, -0.03], [0.31, 0]], near ? 28 : 14), {at: [x, y, z], smooth: 60, ...GLOW, a: '#ffc878'})
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; if (near) s.add('brass', tube([[x + 0.03 * cos(a), y - 0.17, z + 0.03 * sin(a)], [x + 0.17 * cos(a), y - 0.105, z + 0.17 * sin(a)], [x + 0.32 * cos(a), y - 0.01, z + 0.32 * sin(a)]], 0.006, {n: 4}), {smooth: 50, ...GOLD}); s.add('lamp', ball(0.016, 1), {at: [x + (r + 0.03) * cos(a), y - 0.012, z + (r + 0.03) * sin(a)], smooth: 60, ...GLOW}) }
  s.add('brass', turned([[0.05, 0.28], [0.06, 0.3], [0.025, 0.33], [0.03, 0.37], [0.01, 0.4], [0.01, 0.75]], 14), {at: [x, y, z], smooth: 40, ...OLD_GOLD})
  s.add('brass', turned([[0, -0.21], [0.02, -0.195], [0.03, -0.175], [0.045, -0.16]], 12), {at: [x, y, z], smooth: 40, ...RICH})
}
function balloons(s) {
  for (const [x, y, z, r, c] of [[-0.18, 1.08, 0.02, 0.19, '#7c40c0'], [0.12, 0.86, 0.08, 0.17, '#f05c98'], [0.05, 1.22, -0.14, 0.16, '#40b0a8']]) {
    s.add('vinyl', warpBall(r, [0, 0, 0], [0.92, 1.1, 0.92], 3), {into: 'balloons', at: [x, y, z], smooth: 60, a: c, b: c, c: '#ffffff', rough: 0.14, coat: 0.8})
    for (let i = 0; i < 9; i++) { const a = i * 2.4, h = 0.75 - i * 0.18, q = Math.sqrt(1 - h * h); s.add('enamel', turned([[0.024, 0], [0, 0.003]], 12), {into: 'balloons', at: [x + r * 0.925 * q * cos(a), y + r * 1.105 * h, z + r * 0.925 * q * sin(a)], turn: [Math.acos(h), PI / 2 - a, 0], a: '#ffd878', b: '#c08838'}) }
    s.add('vinyl', turned([[0.02, -0.02], [0.006, 0.0], [0.012, 0.012]], 8), {into: 'balloons', at: [x, y - r * 1.12, z], smooth: 40, a: c, b: c})
    s.add('rope', tube([[x, y - r * 1.13, z], [x * 0.5 + 0.03, y * 0.5, z * 0.5], [0, 0.1, 0]], 0.0035, {n: 4, steps: 12}), {into: 'balloons', a: '#f0e0c0'})
  }
  s.add('brass', turned([[0.03, 0], [0.034, 0.03], [0.02, 0.08], [0, 0.1]], 10), {into: 'balloons', smooth: 40, ...RICH})

}
