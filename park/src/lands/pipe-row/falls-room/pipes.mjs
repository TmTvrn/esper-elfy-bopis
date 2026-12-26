// Everything overhead that holds the hall together: claret beams in brass straps, the return pipe with its dial, loops of cable, banners with the mark of the house and the gate at the end.
import {Set3} from '../../../style/pbr/kit.mjs'
import {CLARET, PLUM, COPPER, GOLD, BANNER, GOO, DARK_IRON, CABLE} from './looks.mjs'
import {T, V, PI, block, slab, tube, turned, ring, join, put, aim, band, flange, bolt, pipe, rounded, drip, sagging, smear, chain, dial, splat, dice} from './parts.mjs'
export const ready = true
/** A cloth that hangs down from 0 with a swallow tail, w wide, h long, in slow folds. `inset` leaves room for a hem. */
function cloth(w, h, inset = 0, lift = 0) {
  const n = 8, m = 9, pos = [], tail = h * 0.17
  const at = (i, j) => {
    const u = (i / n) * 2 - 1, v = j / m, x = u * (w / 2 - inset), end = h - tail * (1 - Math.abs(u)) - inset * 1.5
    return [x * (1 - 0.05 * Math.sin(v * PI)), -v * end, 0.02 * Math.sin(u * 5 + v * 2.2) * v + 0.012 * Math.sin(v * 7 + u) * v + lift]
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const [a, b, c, d] = [at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i + 1, j)]; pos.push(...a, ...b, ...c, ...a, ...c, ...d) }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
}
export function build() {
  const s = new Set3('pipes'), d = dice(4)
  const claret = (g, o) => s.add('enamel', g, {...CLARET, ...o}), gold = (g, o) => s.add('brass', g, {...GOLD, smooth: 40, ...o}), copper = (g, o) => s.add('brass', g, {...COPPER, smooth: 40, ...o}), dark = (g, o) => s.add('steel', g, {...DARK_IRON, ...o}), goo = (g, o) => s.add('goo', g, {...GOO, ...o})
  /** An eight-sided beam from a to b. Straps sit where `at` says, 0..1; under some of them goo has found a way. */
  const beam = (a, b, r, at, look = CLARET, drops = []) => {
    const A = V(a), B = V(b), dir = B.clone().sub(A), on = t => A.clone().addScaledVector(dir, t).toArray(), n = 7, long = dir.length() / n
    // the beam is made of lengths that meet in a dark seam, each a little out of true
    for (let i = 0; i < n; i++) s.add('enamel', turned([[0, 0], [r * 0.95, 0], [r, r * 0.05], [r, long - r * 0.05], [r * 0.95, long], [0, long]], 8, {start: PI / 8}), {matrix: aim(on(i / n).map((v, k) => v + (k ? d(-0.008, 0.008) : 0)), dir.toArray()), ...look, ...(i % 3 === 1 ? {a: '#651138'} : {}), along: 'x'})
    for (const t of at) {
      const o = dir.toArray()
      copper(turned([[r * 0.9, -0.085], [r + 0.028, -0.085], [r + 0.036, -0.077], [r + 0.036, 0.077], [r + 0.028, 0.085], [r * 0.9, 0.085]], 8, {start: PI / 8}), {matrix: aim(on(t), o), smooth: 0})
      dark(turned([[r, -0.05], [r + 0.05, -0.05], [r + 0.05, 0.05], [r, 0.05]], 8, {start: PI / 8}), {matrix: aim(on(t), o)})
      for (let k = 0; k < 8; k++) { const q = (k / 8) * 2 * PI + PI / 4; if (k % 2) continue; const m1 = aim(on(t), o); gold(bolt(0.019), {matrix: m1.multiply(aim([Math.sin(q) * (r * 0.924 + 0.046), 0, Math.cos(q) * (r * 0.924 + 0.046)], [Math.sin(q), 0, Math.cos(q)])), smooth: 30}) }
    }
    for (const [t, l, q] of drops) goo(drip(l, q, {n: 8, wide: 2}), {at: on(t).map((v, k) => (k === 1 ? v - r * 0.9 : v))})
  }
  beam([-4.5, 5.29, -5.57], [4.25, 3.93, -5.57], 0.25, [0.12, 0.49, 0.765, 0.97], CLARET, [[0.6, 0.3, 0.032], [0.63, 0.16, 0.02], [0.9, 0.34, 0.03]])
  beam([-4.7, 4.72, -8.7], [4.25, 4.55, -8.7], 0.19, [0.1, 0.42, 0.7, 0.93], CLARET, [[0.3, 0.3, 0.034], [0.55, 0.2, 0.026]])
  beam([-4.9, 4.5, -11.3], [4.25, 4.5, -11.3], 0.17, [0.14, 0.5, 0.8], {...PLUM}, [[0.38, 0.26, 0.03], [0.74, 0.32, 0.034]])
  beam([-4.9, 4.55, -13.9], [4.25, 4.5, -13.9], 0.16, [0.2, 0.46, 0.76], CLARET, [[0.56, 0.3, 0.036]])
  // the post for the tally board, held by the great beam
  claret(block(0.4, 1.6, 0.34, 0.05), {at: [2.67, 3.28, -6.02], along: 'y'})
  for (const [y, h] of [[2.52, 0.14], [4.0, 0.12]]) { copper(block(0.46, h, 0.4, 0.02), {at: [2.67, y, -6.02], smooth: 0}); for (const x of [-0.14, 0.14]) gold(bolt(0.02), {matrix: aim([2.67 + x, y, -5.82], [0, 0, 1])}) }
  gold(turned([[0, -0.2], [0.05, -0.18], [0.07, -0.12], [0.04, -0.07], [0.12, -0.03], [0.13, 0]], 12), {at: [2.67, 2.45, -6.02]})

  // ---- the return pipe from the vat over the walkway to the tank, square-shouldered like the beams
  const back = rounded([[0.94, 3.62, -3.2], [0.9, 3.7, -4.7], [0.5, 3.8, -7.3], [-0.3, 3.86, -7.8], [-4.9, 3.86, -7.82], [-5.25, 3.6, -7.82], [-5.25, 1.6, -7.82]], 0.42, 4)
  s.add('enamel', tube(back, 0.155, {n: 8, straight: true}), {...CLARET, smooth: 0})
  const c = new T.CatmullRomCurve3(back.map(p => V(p)), false, 'centripetal')
  for (const t of [0.13, 0.33, 0.46, 0.6, 0.72, 0.86]) copper(band(0.165, 0.11, 0.026, 18), {matrix: aim(c.getPointAt(t).toArray(), c.getTangentAt(t).toArray())})
  copper(flange(0.165, {n: 20, bolts: 8, wide: 0.1, out: 0.06}), {matrix: aim(c.getPointAt(0.02).toArray(), c.getTangentAt(0.02).toArray())})
  goo(smear(0.6, 0.35, 0.05, 5, {gap: 0.2, drop: 0.03}), {at: [-1.35, 3.76, -7.7]})
  goo(drip(0.42, 0.04), {at: [-3.45, 3.74, -7.8]})
  goo(drip(0.26, 0.03), {at: [0.2, 3.7, -7.55]})
  // the dial stands on it, with a small valve beside
  gold(tube([[0.06, 3.95, -7.62], [0.06, 4.1, -7.5]], 0.035, {n: 8, straight: true}))
  dial(s, 0.235, [0.06, 4.24, -7.38], [0, 0.02, 0], {name: 'pipe hand', angle: 0.6, deep: 0.13})
  s.add('enamel', join([put(ring(0.09, 0.013, {n: 18, m: 7})), ...[0, 1, 2].map(k => put(block(0.17, 0.018, 0.014, 0.004), [0, 0, 0], [0, 0, (k * PI) / 3]))]), {at: [-0.85, 4.12, -7.76], turn: [-PI / 2 + 0.35, 0, 0], a: '#a8301c', b: '#3a1410', c: '#7a1c12', wear: 0.6, smooth: 40})
  gold(tube([[-0.85, 3.98, -7.82], [-0.85, 4.12, -7.77]], 0.022, {n: 8, straight: true}))

  // ---- smaller pipes: the violet arc behind the dial, the pair that feeds the trough, elbows out of the rock
  pipe(s, rounded([[-1.6, 4.5, -8.95], [-1.6, 4.95, -8.95], [-0.2, 4.95, -8.95], [-0.2, 4.55, -8.95]], 0.34, 6), 0.085, PLUM, {bands: [0.35, 0.5, 0.65], metal: GOLD, n: 12, wide: 0.05})
  pipe(s, rounded([[1.42, 4.4, -7.2], [1.42, 0.5, -7.2]], 0.1), 0.055, DARK_IRON, {material: 'steel', bands: [0.35, 0.62], flanges: [0.13, 0.985], n: 12, wide: 0.07})
  pipe(s, rounded([[1.27, 4.4, -7.24], [1.27, 2.95, -7.24], [1.42, 2.75, -7.2]], 0.1), 0.036, COPPER, {material: 'brass', bands: [0.5], n: 10, wide: 0.05})
  pipe(s, rounded([[4.25, 4.86, -4.95], [3.72, 4.86, -4.95], [3.72, 4.1, -5.45]], 0.24, 5), 0.085, COPPER, {material: 'brass', bands: [0.35], flanges: [0.6], n: 14, wide: 0.09})
  pipe(s, rounded([[4.25, 4.95, -9.6], [2.6, 4.95, -9.6], [2.6, 5.3, -9.6]], 0.24, 5), 0.1, PLUM, {bands: [0.3, 0.6], metal: GOLD, n: 12, wide: 0.06})
  pipe(s, [[-4.4, 4.98, -10.0], [-1.8, 4.86, -10.05], [1.4, 5.0, -10.0]], 0.05, COPPER, {material: 'brass', bands: [0.2, 0.5, 0.8], n: 8, wide: 0.07})
  // cable that somebody only meant to hang up for a day
  const cable = (a, b, sag, q = 0.018) => s.add('brass', tube(Array.from({length: 9}, (_, i) => [0, 1, 2].map(k => a[k] + ((b[k] - a[k]) * i) / 8 - (k === 1 ? sag * Math.sin((i / 8) * PI) : 0))), q, {n: 6, steps: 22}), {...CABLE, along: 'uv', smooth: 40})
  cable([0.98, 4.28, -5.3], [0.7, 3.9, -6.2], 0.35, 0.022)
  cable([1.02, 4.28, -5.3], [0.72, 3.62, -6.0], 0.12, 0.016)
  cable([-2.95, 4.62, -7.6], [-2.02, 4.62, -7.6], 0.06)
  cable([-1.95, 3.72, -7.86], [-0.55, 3.72, -7.86], 0.42)
  cable([2.95, 3.9, -5.4], [4.2, 4.3, -5.2], 0.4)
  cable([-1.2, 4.36, -11.2], [1.4, 4.4, -11.2], 0.55, 0.02)
  goo(sagging([-0.3, 3.75, -7.95], [0.95, 4.42, -8.6], 0.55, 0.04), {})
  goo(sagging([0.2, 4.4, -11.2], [1.5, 4.42, -11.2], 0.5, 0.045), {})
  for (const [x, y, z, l] of [[0.25, 3.55, -8.25, 0.24], [0.6, 3.7, -8.42, 0.18], [0.75, 3.92, -11.2, 0.3], [1.05, 3.95, -11.2, 0.2]]) goo(drip(l, 0.028, {n: 7}), {at: [x, y, z]})

  // ---- banners on rods, sewn by the same hand as the flag of the scout
  const sway = []
  for (const [i, x, y, z, w, h] of [[0, -2.28, 4.62, -7.5, 0.55, 1.26], [1, 0.68, 4.1, -9.9, 0.36, 0.9]]) {
    const name = 'banner ' + i, p = s.part(name, [x, y, z]), f = {into: name}
    copper(tube([[-w / 2 - 0.08, 0.02, 0], [w / 2 + 0.08, 0.02, 0]], 0.018, {n: 8, straight: true}), f)
    for (const e of [-1, 1]) gold(turned([[0, -0.03], [0.03, 0], [0.02, 0.025], [0, 0.045]], 10), {matrix: aim([e * (w / 2 + 0.08), 0.02, 0], [e, 0, 0]), ...f})
    s.add('cloth', cloth(w, h), {...f, ...BANNER, a: '#d09432', b: '#5a3410', c: '#ffd070', k: [200], side: 'both', smooth: 60})
    for (const e of [-1, 1]) s.add('cloth', cloth(w, h, w * 0.055, 0.005), {...f, turn: [0, e < 0 ? PI : 0, 0], ...(e < 0 ? {at: [0, 0, 0], size: [-1, 1, 1]} : {}), ...BANNER, a: '#6a2298', side: 'both', smooth: 60})
    s.add('enamel', splat(w * 0.72, 0.012), {...f, at: [0, -h * 0.42, 0.012], a: '#b6d83a', b: '#4a5a18', c: '#d8f070', wear: 0.2})
    sway.push([p, i])
  }
  for (const x of [-2.52, -2.04]) dark(chain([x, 4.62, -7.5], [x, 5.3, -7.5], 0, 0.075), {smooth: 40})
  for (const x of [0.52, 0.84]) dark(chain([x, 4.1, -9.9], [x, 4.9, -10], 0, 0.075), {smooth: 40})

  // ---- the gate: two posts and a flat arch in claret, copper on every edge
  const arch = (out, inn, y0) => {
    const side = (w, top, r) => { const p = [[-w, y0], [-w, top - r]]; for (let k = 1; k <= 7; k++) { const a = (k / 7) * (PI / 2); p.push([-w + r - r * Math.cos(a), top - r + r * Math.sin(a)]) } return [...p, ...p.map(([x, y]) => [-x, y]).reverse()] }
    return [...side(2.53 + out, 4.42 + out, 1.05 + out * 0.6), ...side(2.53 + inn, 4.42 + inn, 1.05 + inn * 0.6).reverse()].reverse()
  }
  const G = [-1.54, 0, -16.42]
  claret(slab(arch(0.3, 0.02, 0.35), 0.34, 0.03), {at: [G[0], 0, G[2] - 0.17], along: 'y'})
  copper(slab(arch(0.06, 0, 0.3), 0.44, 0.02), {at: [G[0], 0, G[2] - 0.22], smooth: 30})
  copper(slab(arch(0.34, 0.27, 0.3), 0.4, 0.02), {at: [G[0], 0, G[2] - 0.2], smooth: 30})
  for (const e of [-1, 1]) {
    copper(block(0.5, 0.36, 0.56, 0.04), {at: [G[0] + e * 2.7, 0.18, G[2]], smooth: 0})
    dark(block(0.44, 0.1, 0.5, 0.02), {at: [G[0] + e * 2.7, 0.44, G[2]]})
    for (const y of [0.9, 1.7, 2.5]) { copper(block(0.4, 0.09, 0.46, 0.014), {at: [G[0] + e * 2.7, y, G[2]], smooth: 0}); for (const k of [-0.1, 0.1]) gold(bolt(0.02), {matrix: aim([G[0] + e * 2.7 + k, y, G[2] + 0.23], [0, 0, 1])}) }
  }
  for (const x of [-1.3, -0.65, 0.65, 1.3]) copper(block(0.09, 0.4, 0.46, 0.014), {at: [G[0] + x, 4.59, G[2]], smooth: 0})
  // the mark in a brass wreath on the crown
  dark(turned([[0, 0], [0.36, 0], [0.36, 0.06], [0.3, 0.09], [0, 0.09]], 20), {at: [G[0], 4.6, G[2] + 0.16], turn: [PI / 2, 0, 0], smooth: 30})
  gold(ring(0.34, 0.035, {n: 28, m: 8}), {at: [G[0], 4.6, G[2] + 0.25]})
  s.add('enamel', splat(0.52, 0.03), {at: [G[0], 4.6, G[2] + 0.25], a: '#b6d83a', b: '#4a5a18', c: '#d8f070', wear: 0.3})
  goo(smear(0.8, 0.5, 0.05, 6, {gap: 0.26}), {at: [G[0] + 1.5, 4.62, G[2] + 0.2]})
  const hand = s.group.getObjectByName('pipe hand')
  return {
    group: s.finish(),
    tick: t => {
      for (const [p, i] of sway) p.rotation.set(0.034 * Math.sin(t * 0.9 + i * 2), 0, 0.02 * Math.sin(t * 0.6 + i))
      hand.children.forEach(m => (m.rotation.z = -0.6 + 0.07 * Math.sin(t * 5.3) * Math.sin(t * 0.9)))
    },
  }
}
