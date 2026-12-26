// Eighteen round-cornered tables of oak on a stem like a tulip, and four velvet chairs at each. The chairs stand where the park lets you sit down.
import {Set3, T, turned, slab, tube, ball, leaf, PI, TAU} from '../../../style/pbr/kit.mjs'
import {OAK, GOLD, RICH, OLD_GOLD, PLUM, VELVET} from './looks.mjs'
import {BAYS, SIDE, DESK, some, sheet} from './parts.mjs'

export const ready = true
const {sin, cos, sign, abs} = Math
/** The outline of a top: a box with very round ends. */
const top = (w, d, n = 40, p = 3.2) => Array.from({length: n}, (_, i) => { const a = (i / n) * TAU, c = cos(a), q = sin(a); return [w * sign(c) * abs(c) ** (2 / p), d * sign(q) * abs(q) ** (2 / p)] })

export function build() {
  const s = new Set3('tables')
  BAYS.forEach((x, i) => { for (const e of [-1, 1]) table(s, x, e * SIDE, i, e) })
  return {group: s.finish()}
}
function table(s, x, z, i, e) {
  const near = i < 2, mid = i < 5
  s.add('wood', slab(top(0.82, 0.43, near ? 48 : 20), 0.05, near ? 0.014 : 0.006).rotateX(-PI / 2), {at: [x, DESK - 0.05, z], smooth: 30, ...OAK, a: some(i, e) > 0.5 ? '#b0703e' : '#9c6034', along: 'x', coat: 0.5})
  s.add('wood', slab(top(0.74, 0.36, near ? 40 : 16), 0.05, 0.004).rotateX(-PI / 2), {at: [x, DESK - 0.1, z], smooth: 30, ...OAK, a: '#8c5430', along: 'x'})
  if (mid) s.add('brass', tube(top(0.825, 0.435, near ? 48 : 24).map(([u, v]) => [u, 0, v]), 0.007, {n: 5, closed: true, steps: near ? 90 : 40}), {at: [x, DESK - 0.034, z], smooth: 50, ...GOLD})
  // the stem: five ribs that part like a tulip
  const n = near ? 6 : 5
  for (let k = 0; k < n; k++) { const a = (k / n) * TAU + 0.3, p = (r, y) => [x + r * cos(a) * 1.25, y, z + r * sin(a)]; s.add('wood', tube([p(0.27, 0.03), p(0.13, 0.12), p(0.075, 0.34), p(0.15, 0.55), p(0.27, DESK - 0.09)], t => 0.05 + 0.022 * cos((t - 0.5) * PI * 2) * -1 + 0.01, {n: near ? 10 : 6, steps: near ? 22 : 9}), {smooth: 50, ...OAK, a: '#a4663a', along: 'y'}); if (mid) s.add('brass', turned([[0.05, 0], [0.054, 0.02], [0.03, 0.045], [0, 0.05]], 10), {at: p(0.27, 0), smooth: 40, ...RICH}) }
  s.add('brass', turned([[0.1, -0.02], [0.115, 0], [0.1, 0.02]], near ? 24 : 10), {at: [x, 0.33, z], smooth: 40, ...RICH})
  if (!mid && i % 2) s.add('lamp', ball(0.05, 1), {at: [x, DESK + 0.05, z], smooth: 60, a: '#ffb050', c: '#ffe8b0', k: [0.8]})
  for (const a of [-1, 1]) for (const b of [-1, 1]) chair(s, x + 0.4 * a, z + 0.76 * b, b > 0 ? 0 : PI, i, (some(i * 4 + a, e + b) - 0.5) * 0.16)
}
/** A chair with its back toward +z before the turn. */
function chair(s, x, z, turn, i, askew) {
  const near = i < 3, o = {at: [x, 0, z], turn: [0, turn + askew, 0]}, A = 0.225, B = 0.225
  // the back: a shield of velvet in a frame of brass, a little hollow, leaning away
  const half = v => A * (0.80 + 0.42 * sin((v * 0.72 + 0.1) * PI) ** 1) * (v > 0.82 ? Math.sqrt(Math.max(0, 1 - ((v - 0.82) / 0.18) ** 2 * 0.86)) : 1)
  const Y = v => 0.47 + 0.54 * v, Z = (u, v) => 0.2 + 0.1 * v - 0.05 * u * u, nu = near ? 12 : 6, nv = near ? 14 : 6
  for (const [f, puff, look] of [[-1, 0.034, VELVET], [1, 0.024, {...VELVET, a: '#408458'}]]) {
    const g = sheet((q, v) => { const u = 1 - 2 * q, e = Math.min(1, (1 - abs(u)) * 5) * Math.min(1, v * 7, (1 - v) * 7); return [f * -u * half(v), Y(v), Z(u, v) + f * (0.012 + puff * Math.sqrt(Math.max(0, e)))] }, nu, nv)
    s.add('velvet', g, {...o, smooth: 80, ...look})
  }
  const rim = near ? 26 : 12, edge = Array.from({length: rim + 1}, (_, k) => { const t = k / rim, v = t < 0.5 ? t * 2 : 2 - t * 2, u = t < 0.5 ? -1 : 1; return [u * half(v) * (t === 0.5 ? 0 : 1), Y(v) + (t === 0.5 ? 0.006 : 0), Z(u, v)] })
  s.add('brass', tube(edge, near ? 0.013 : 0.015, {n: near ? 7 : 4, steps: near ? 50 : 16}), {...o, smooth: 50, ...GOLD})
  if (i < 6) {
    // the medallion with a seed leaf in relief, front and back
    for (const f of near ? [1, -1] : [1]) {
      const zz = Z(0, 0.5) + f * 0.053, ov = r => Array.from({length: near ? 22 : 10}, (_, k) => { const a = (k / (near ? 22 : 10)) * TAU; return [0.062 * r * cos(a), 0.108 * r * sin(a) * (sin(a) > 0 ? 1.12 : 0.95)] })
      s.add('brass', slab(ov(1), 0.012, 0.004), {...o, ...place(o, [0, Y(0.5), zz], f), smooth: 30, ...RICH})
      if (near) { s.add('brass', slab(ov(0.8), 0.006, 0.002), {...place(o, [0, Y(0.5), zz + f * 0.007], f), smooth: 30, ...OLD_GOLD}); for (const r of [-0.55, 0, 0.55]) s.add('brass', leaf(0.12, 0.036, 0.1, 5), {...place(o, [0, Y(0.5) - 0.055, zz + f * 0.012], f, r), side: 'both', smooth: 60, ...RICH}) }
    }
  }
  // seat, brass band, legs with brass shoes
  s.add('velvet', sheet((q, v) => { const a = q * TAU, r = Math.sin(v * PI * 0.5), c = cos(a), d = sin(a), h = 0.075 * Math.sqrt(Math.max(0, 1 - r ** 5)); return [A * 1.06 * r * sign(c) * abs(c) ** 0.55, 0.425 + h, B * r * sign(d) * abs(d) ** 0.55] }, near ? 28 : 12, near ? 8 : 4), {...o, smooth: 80, side: 'both', ...VELVET})
  s.add('brass', slab(top(A * 1.08, B * 1.03, near ? 28 : 12, 3.6), 0.055, 0.006).rotateX(-PI / 2), {...o, at: [x, 0.375, z], smooth: 34, ...GOLD})
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
    const foot = [a * 0.2, 0, b * 0.2], up = [a * 0.175, 0.38, b * 0.17]
    s.add('wood', tube([[foot[0], 0.07, foot[2]], up], t => 0.017 + 0.012 * t, {n: near ? 8 : 4, straight: true}), {...o, smooth: 50, ...PLUM, along: 'y'})
    s.add('brass', turned([[0.017, 0], [0.021, 0.01], [0.023, 0.07], [0.027, 0.076], [0.024, 0.088], [0, 0.088]], near ? 12 : 5), {...o, at: undefined, ...place(o, foot, 1), smooth: 40, ...RICH})
  }
}
/** Puts a small thing at p in the frame of a chair. */
function place(o, p, f, roll = 0, tilt = p[1] > 0.5) {
  const m = new T.Matrix4().makeRotationY(o.turn[1]).setPosition(...o.at).multiply(new T.Matrix4().makeTranslation(...p))
  if (tilt) m.multiply(new T.Matrix4().makeRotationX(0.18))
  if (f < 0) m.multiply(new T.Matrix4().makeRotationY(PI))
  if (roll) m.multiply(new T.Matrix4().makeRotationZ(roll))
  return {matrix: m, at: undefined, turn: undefined}
}
