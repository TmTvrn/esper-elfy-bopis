// The reading pit: three round steps with carpet, a ring of patchwork rolls, and what readers leave behind.
import {Set3, T, V, slab, turned, tube, ball, block, hull, PI, TAU} from '../../../style/pbr/kit.mjs'
import {GOLD, RICH, ROPE, FRINGE, CREAM, PATCH, GLOW} from './looks.mjs'
import {PIT, some, stitches, tassel, book, warpBall, crescent, star, toward} from './parts.mjs'

export const ready = true
const {sin, cos} = Math, [X, , Z] = PIT
/** A place around the pit: a = 0 looks to the entrance. */
const on = (a, r, y = 0) => [X + r * sin(a), y, Z + r * cos(a)]
/** The steps: radius, height, colors. */
export const TOP = 0.34
const STEPS = [[2.36, 0, 0.1, {a: '#8a6c90', b: '#4a3850', c: '#c8acd0'}], [2.12, 0.1, 0.22, {a: '#b06878', b: '#5c2c3c', c: '#eca8b4'}], [1.78, 0.22, TOP, {a: '#947ca0', b: '#4e3e5c', c: '#d0bcd8'}]]

export function build() {
  const s = new Set3('pit')
  for (const [r, y0, y1, look] of STEPS) {
    s.add('velvet', turned([[r, y0], [r + 0.005, y1 - 0.035], [r - 0.02, y1 - 0.006], [r - 0.05, y1], [0, y1 + 0.001]], 56), {at: [X, 0, Z], smooth: 40, ...look})
    s.add('rope', tube(Array.from({length: 48}, (_, i) => on((i / 48) * TAU, r - 0.012, y1 - 0.012)), 0.017, {n: 6, steps: 150, closed: true}), {smooth: 50, ...ROPE})
  }
  for (let i = 0; i < 16; i++) { const a = -1.0 + (i / 15) * 2.0; s.add('brass', star(0.034, 0.015, 0.008), {at: on(a, 1.79, 0.275), turn: [0, a, 0], ...RICH}) }
  rolls(s)
  bell(s)
  left(s)
  shoes(s)
  sleeper(s)
  const group = s.finish(), z = group.getObjectByName('sleeper')
  return {group, tick(t) { const b = 1 + 0.02 * sin(t * 1.3); z.scale.set(1, b, 1) }}
}
/** Two arms of a stuffed ring, sewn from eight cloths, open to the front. */
const R0 = 1.9, r0 = 0.29
function rolls(s) {
  for (const d of [-1, 1]) {
    const a0 = 0.62, a1 = 2.45, n = 8, look = d < 0 ? [0, 1, 2, 3, 4, 6, 1, 5] : [5, 4, 2, 6, 3, 1, 4, 0]
    const at = a => on(d * a, R0, TOP - 0.12 + r0)
    for (let i = 0; i < n; i++) {
      const b0 = a0 + ((a1 - a0) * i) / n, b1 = a0 + ((a1 - a0) * (i + 1)) / n
      const g = tube(Array.from({length: 7}, (_, k) => at(b0 + ((b1 - b0) * k) / 6)), q => r0 * (0.93 + 0.1 * sin(q * PI) ** 0.6 + 0.012 * sin(q * 30)), {n: 20, steps: 12})
      s.add(i % 3 === 1 ? 'velvet' : 'cloth', g, {smooth: 60, ...PATCH[look[i]], ...(i % 3 === 1 ? {k: [0.8]} : {})})
      // piping and stitches where two cloths meet, sprigs on some
      const c = V(at(b0)), t = V(at(b0 + 0.02)).sub(c).normalize(), q = new T.Quaternion().setFromUnitVectors(V(0, 0, 1), t), m = new T.Matrix4().compose(c, q, V(1, 1, 1))
      s.add('rope', new T.TorusGeometry(r0 * 0.955, 0.017, 6, 30), {matrix: m, smooth: 50, ...(i % 2 ? ROPE : CREAM)})
      if (i) stitches(s, Array.from({length: 24}, (_, k) => V(r0 * 1.0 * cos((k / 24) * TAU), r0 * 1.0 * sin((k / 24) * TAU), 0.05).applyMatrix4(m).toArray()), {step: 0.055, closed: true, r: 0.005})
      if (i % 2 === 0) for (let k = 0; k < 9; k++) { const u = b0 + (b1 - b0) * (0.2 + 0.6 * some(k, i)), v = -0.4 + 2.4 * some(k + 9, i), p = V(at(u)), o = V(sin(d * u), 0, cos(d * u)), e = o.clone().multiplyScalar(cos(v)).add(V(0, sin(v), 0)); s.add('brass', star(0.022, 0.009, 0.006), {matrix: toward([0, 0, 0], e.toArray()).multiply(new T.Matrix4().makeRotationX(-PI / 2)).premultiply(new T.Matrix4().makeTranslation(...p.addScaledVector(e, r0 * 1.03).toArray())), ...RICH}) }
    }
    // the end toward the visitor: cloth wound like a cake, a gold knot in it
    const c = V(at(a0)), t = V(at(a0 - 0.02)).sub(c).normalize(), m = new T.Matrix4().compose(c, new T.Quaternion().setFromUnitVectors(V(0, 0, 1), t), V(1, 1, 1)), look0 = PATCH[look[0]]
    s.add('velvet', turned([[r0 * 0.94, -0.02], [r0 * 0.9, 0.035], [r0 * 0.6, 0.06], [0, 0.05]], 28).rotateX(PI / 2), {matrix: m, smooth: 50, ...look0, k: [0.7]})
    s.add('velvet', tube(Array.from({length: 60}, (_, i) => { const q = i / 59, a = q * TAU * 3.2, r = r0 * (0.9 - 0.8 * q); return [r * cos(a), r * sin(a), 0.045 + 0.03 * sin(q * PI)] }), 0.02, {n: 6, steps: 110}), {matrix: m, smooth: 50, ...look0, k: [0.7]})
    s.add('rope', ball(0.045, 2), {matrix: m, at: [0, 0, 0.075], smooth: 60, ...ROPE})
    // a handle, tassels, a belt of brass with a night light on it
    const h = V(at(a0 + 0.16)), o = V(sin(d * (a0 + 0.16)), 0, cos(d * (a0 + 0.16))), along = V(cos(d * (a0 + 0.16)), 0, -sin(d * (a0 + 0.16))), P = (u, k) => h.clone().addScaledVector(along, u).addScaledVector(o, r0 * 0.97 + k).add(V(0, -0.02, 0)).toArray()
    s.add('brass', tube([P(-0.15, -0.02), P(-0.14, 0.05), P(0, 0.075), P(0.14, 0.05), P(0.15, -0.02)], 0.02, {n: 8, steps: 20}), {smooth: 40, ...RICH})
    for (const u of [-0.15, 0.15]) s.add('brass', ball(0.032, 1), {at: P(u, 0.0), smooth: 40, ...GOLD})
    for (const a of [a0 + 0.62, a0 + 1.05, a0 + 1.5]) { const q = V(at(a)).addScaledVector(V(sin(d * a), 0, cos(d * a)), r0 * 1.06); tassel(s, {at: [q.x, q.y + 0.06, q.z]}, 0.26, a > 1.5 ? CREAM : FRINGE) }
    const b = a0 + 1.12, bc = V(at(b)), bm = new T.Matrix4().compose(bc, new T.Quaternion().setFromUnitVectors(V(0, 0, 1), V(at(b + 0.02)).sub(bc).normalize()), V(1, 1, 1))
    s.add('rope', new T.TorusGeometry(r0 * 1.05, 0.034, 8, 36), {matrix: bm, smooth: 50, ...ROPE})
    nightlight(s, [bc.x, bc.y + r0 * 1.07, bc.z])
  }
}
function nightlight(s, at) {
  s.add('brass', turned([[0.09, 0], [0.1, 0.012], [0.05, 0.025], [0.045, 0.03]], 18), {at, smooth: 40, ...RICH})
  s.add('lamp', turned([[0.045, 0.03], [0.06, 0.06], [0.055, 0.1], [0.04, 0.115]], 6), {at, ...GLOW, k: [1.2]})
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; s.add('brass', tube([[0.05 * cos(a), 0.03, 0.05 * sin(a)], [0.066 * cos(a), 0.065, 0.066 * sin(a)], [0.048 * cos(a), 0.115, 0.048 * sin(a)]], 0.005, {n: 4}), {at, ...RICH}) }
  s.add('ivory', turned([[0.085, 0.112], [0.09, 0.125], [0.05, 0.15], [0.015, 0.165], [0.022, 0.18], [0, 0.2]], 12), {at, smooth: 30, ...CREAM})
}
/** The golden bell in the middle: whoever wants quiet strikes it once. */
function bell(s) {
  const at = on(0.02, 0.72, TOP)
  s.add('brass', turned([[0.31, 0], [0.33, 0.012], [0.31, 0.026], [0.26, 0.03], [0.25, 0.05], [0.235, 0.1], [0.19, 0.155], [0.12, 0.19], [0.05, 0.2], [0.035, 0.21], [0.05, 0.23], [0.035, 0.25], [0.012, 0.262], [0, 0.29]], 36), {at, smooth: 34, ...RICH, a: '#ffc860'})
  for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; s.add('lamp', turned([[0.014, 0], [0, 0.006]], 10).rotateX(PI / 2), {matrix: new T.Matrix4().makeRotationY(a).setPosition(...at), at: [0, 0.075, 0.246], a: '#ffd070', c: '#fff0c0', k: [0.9]}) }
}
function left(s) {
  const pile = (x, z, list) => { let y = TOP; for (const [w, d, h, t, look] of list) { book(s, {matrix: new T.Matrix4().makeRotationY(t).setPosition(x, y, z)}, w, d, h, look); y += h + 0.002 } }
  const b = {plum: {a: '#6a3488', b: '#2c1240', c: '#a878c8'}, teal: {a: '#2e6c70', b: '#123438', c: '#70b0b0'}, red: {a: '#8a3048', b: '#3c1020', c: '#d07088'}, tan: {a: '#a86c40', b: '#50301c', c: '#e0a878'}, blue: {a: '#4a5890', b: '#20284c', c: '#8c9cd0'}}
  pile(X - 0.82, Z + 0.62, [[0.42, 0.3, 0.075, 0.2, b.teal], [0.38, 0.28, 0.06, -0.1, b.tan], [0.4, 0.28, 0.07, 0.12, b.plum]])
  pile(X + 0.98, Z + 0.5, [[0.42, 0.3, 0.07, -0.25, b.red], [0.4, 0.28, 0.06, 0.1, b.tan], [0.36, 0.27, 0.075, -0.3, b.blue]])
  pile(X - 1.12, Z + 0.2, [[0.36, 0.26, 0.06, 0.9, b.red], [0.34, 0.26, 0.07, 0.6, b.blue]])
  // a mug with a lid
  const at = [X - 0.42, TOP, Z + 0.92]
  s.add('ceramic', turned([[0, 0], [0.07, 0], [0.078, 0.012], [0.083, 0.07], [0.08, 0.14], [0.074, 0.15]], 22), {at, smooth: 40, a: '#7cbcac', b: '#2c645c', c: '#e8f0dc'})
  s.add('ivory', turned([[0.082, 0.148], [0.086, 0.158], [0.07, 0.175], [0.03, 0.185], [0.02, 0.195], [0.026, 0.21], [0, 0.222]], 20), {at, smooth: 40, ...CREAM})
  s.add('ceramic', tube([[0.074, 0.125, 0], [0.13, 0.12, 0], [0.135, 0.06, 0], [0.076, 0.035, 0]], 0.012, {n: 8}), {at, smooth: 50, a: '#7cbcac', b: '#2c645c', c: '#e8f0dc'})
  s.add('brass', star(0.034, 0.015, 0.006), {at: [at[0], at[1] + 0.078, at[2] + 0.084], ...RICH})
  // on the carpet: a button, a curl of fluff
  s.add('brass', turned([[0.06, 0], [0.065, 0.01], [0.05, 0.016], [0.045, 0.01], [0, 0.01]], 20), {at: [X + 0.42, 0.018, Z + 2.62], smooth: 30, ...RICH, a: '#e0a848'})
  for (const [x, z] of [[-0.016, -0.016], [0.016, -0.016], [0.016, 0.016], [-0.016, 0.016]]) s.add('enamel', turned([[0.007, 0], [0, 0.001]], 8), {at: [X + 0.42 + x, 0.0295, Z + 2.62 + z], a: '#3a1c10', b: '#1c0c08'})
  s.add('cloth', hull(Array.from({length: 26}, (_, i) => { const v = V(some(i) - 0.5, some(i, 2) - 0.5, some(i, 4) - 0.5).normalize().multiplyScalar(0.035 + 0.03 * some(i, 6)); return [v.x, v.y * 0.7, v.z] })), {at: [X + 0.62, 0.05, Z + 2.55], a: '#d8a8e0', b: '#8a60a0', c: '#fce8ff'})
}
/** Shoes stay on the lowest step: five pairs, five kinds of feet. */
function shoes(s) {
  const y = 0.1, kinds = [
    [{a: '#7a4826', b: '#2c160a', c: '#a86c40'}, 0.13, 'star'], [{a: '#a04824', b: '#48180a', c: '#e08850'}, 0.1, 'fur'], [{a: '#5034a0', b: '#1e1050', c: '#8c70e0'}, 0.075, 'moon'], [{a: '#c8586c', b: '#641c30', c: '#ff9cac'}, 0.08, 'bow'], [{a: '#1f7468', b: '#0a3430', c: '#5cb8a4'}, 0.09, 'flap'],
  ]
  kinds.forEach(([look, h, kind], i) => {
    const a = -0.36 + i * 0.225
    for (const d of [-1, 1]) {
      const p = on(a + d * 0.05, 2.235, y), m = new T.Matrix4().makeRotationY(a + d * 0.1).setPosition(p[0], y, p[2]).multiply(new T.Matrix4().makeScale(1.25, 1.2, 1.2)), q = {matrix: m}
      s.add('vinyl', warpBall(1, [0, 0.036, 0.03], [0.05, 0.042, 0.082], 3), {...q, smooth: 60, ...look})
      s.add('vinyl', turned([[0.046, 0.02], [0.05, 0.04], [0.045, h * 0.8 + 0.02], [0.05, h + 0.03], [0.044, h + 0.036], [0.036, h + 0.02], [0.034, 0.05]], 16), {...q, at: [0, 0, -0.028], smooth: 40, side: 'both', ...look})
      s.add('vinyl', slab(Array.from({length: 20}, (_, k) => { const t = (k / 20) * TAU; return [0.056 * cos(t), -0.02 * -1 - 0.088 * sin(t) - 0.012 + 0] }), 0.016, 0.004).rotateX(-PI / 2), {...q, a: '#c89458', b: '#6a4020', c: '#f0c890'})
      if (kind === 'fur') for (let k = 0; k < 14; k++) { const t = (k / 14) * TAU; s.add('cloth', ball(0.019, 0), {...q, at: [0.045 * cos(t), h + 0.028 + 0.006 * some(k), -0.028 + 0.045 * sin(t)], ...CREAM, a: '#f0d8d0'}) }
      const f = {...q, at: [0, 0.062, 0.062], turn: [-0.9, 0, 0], ...RICH}
      if (kind === 'star' || kind === 'flap') s.add('brass', star(0.026, 0.011, 0.007), {...f, ...(kind === 'star' ? {at: [0, h * 0.62 + 0.02, 0.022], turn: [-0.1, 0, 0]} : {})})
      if (kind === 'moon') s.add('brass', crescent(0.024, 0.008), f)
      if (kind === 'bow') for (const e of [-1, 1]) s.add('cloth', hull([[0, 0, 0], [e * 0.034, 0.016, 0.004], [e * 0.034, -0.016, 0.004], [e * 0.02, 0, 0.014]]), {...f, ...CREAM, a: '#ffd8b0'})
      if (kind === 'flap') for (const e of [-1, 1]) s.add('cloth', hull([[0, 0.02, 0], [e * 0.04, 0.03, -0.01], [e * 0.034, -0.012, -0.006], [e * 0.012, 0, 0.012]]), {...f, ...CREAM, a: '#e8c078'})
    }
  })
}
/** Somebody fell asleep at the best place of the story: a small round reader with a moss-green face and a fin for each dream, under its open book. */
function sleeper(s) {
  const B = [X + 0.78, TOP, Z + 1.02]
  s.part('sleeper', B)
  const m = (k, g, o) => s.add(k, g, {into: 'sleeper', turn: [0, 0.12, 0], smooth: 60, ...o}), SKIN = {a: '#9cc4b0', b: '#4c7a6c', c: '#dcf4e4'}
  m('skin', warpBall(0.17, [0, 0.125, 0], [1.1, 0.8, 0.95], 4), SKIN)
  m('skin', warpBall(0.06, [-0.2, 0.045, 0.1], [1.3, 0.7, 1], 3), SKIN)
  m('skin', warpBall(0.06, [0.21, 0.045, 0.1], [1.3, 0.7, 1], 3), SKIN)
  for (const d of [-1, 1]) {
    for (const k of [-1, 0, 1]) m('skin', warpBall(0.02, [d * 0.2 + k * 0.028, 0.03, 0.16], [0.9, 0.8, 1.2], 2), SKIN)
    m('enamel', tube([[d * 0.045, 0.135, 0.158], [d * 0.075, 0.12, 0.152], [d * 0.105, 0.133, 0.142]], 0.005, {n: 5}), {a: '#24443c', b: '#10201c'})
    m('enamel', turned([[0.02, 0], [0, 0.004]], 12).rotateX(PI / 2).translate(0, 0, 0), {at: [d * 0.105, 0.09, 0.146], a: '#e8948c', b: '#b86860', rough: 0.8})
  }
  m('enamel', tube([[-0.018, 0.082, 0.162], [0, 0.075, 0.164], [0.018, 0.082, 0.162]], 0.004, {n: 5}), {a: '#24443c', b: '#10201c'})
  // the book, a roof of two covers with pages under them
  for (const d of [-1, 1]) {
    const q = {into: 'sleeper', matrix: new T.Matrix4().makeRotationY(0.12).multiply(new T.Matrix4().makeTranslation(0, 0.315, 0.0)).multiply(new T.Matrix4().makeRotationZ(d * -0.62))}
    s.add('cloth', block(0.42, 0.012, 0.42, 0.004), {...q, at: [d * 0.21, 0.0, 0], a: d < 0 ? '#a83c6c' : '#5838a8', b: '#2c1048', c: '#b088e8'})
    s.add('paper', block(0.38, 0.022, 0.385, 0.004), {...q, at: [d * 0.2, -0.018, 0], a: '#f0dcb8', b: '#b89468'})
    for (const z of [-0.19, 0.19]) s.add('rope', tube([[d * 0.02, 0.008, z], [d * 0.4, 0.008, z]], 0.005, {n: 4}), {...q, ...ROPE})
    for (let i = 0; i < 6; i++) s.add('brass', star(0.02, 0.008, 0.004).rotateX(-PI / 2), {...q, at: [d * (0.08 + 0.27 * some(i, d + 2)), 0.008, -0.15 + 0.3 * some(i, d + 5)], ...RICH})
  }
  tassel(s, {into: 'sleeper', at: [0.36, 0.13, 0.2]}, 0.12, {a: '#a8a838', b: '#54541c', c: '#dcdc80'})
}
