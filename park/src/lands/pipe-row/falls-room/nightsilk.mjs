// The Nightsilk trough: a wave of liquid night that is about to break and never does, the drop at its lip, the black pool, the riveted trough and its three crossing plates.
// The wave is one body swept along its own flow. Its sides are read off a cut of the picture that starts at (1010, 430) and is three times enlarged.
import {Set3, block, hull, turned, T, V, PI, TAU} from '../../../style/pbr/kit.mjs'
import {tracer} from '../../../style/pbr/traced.mjs'
import {SILK, DARK_IRON, COPPER, GOLD, TEAL_LAMP, SLOT, SOOT} from './looks.mjs'
import {aim, bolt, rivet, put, join} from './parts.mjs'
export const ready = true
const BRONZE = {a: '#8a5230', b: '#22120b', c: '#4a6a60', wear: 0.55, rough: 0.3}, RIM = put(turned([[1.02, 0], [1.0, 0.8], [0.84, 1], [0.66, 0.2]], 14), [0, 0, 0], [PI / 2, 0, 0], [0.054, 0.034, 0.106]), PORT = put(turned([[1, 0], [0.75, 0.65], [0, 1]], 14), [0, 0, 0], [PI / 2, 0, 0], [0.037, 0.034, 0.09])
const CAMERA = {at: [0, 1.6, 0], look: [-2, 3, -8.4], fov: 66}, seen = tracer(CAMERA, {left: 1010, top: 430, scale: 3})
// back of the wave, its hollow, the depth of its middle and how far it swells to both sides of it. From the pool up, over the crest and down to the neck of the drop.
const FLOW = [
  [[0.6, 0.34, -5.45], [2.0, 0.33, -5.45], -5.45, 1.46], [[0.5, 0.52, -5.45], [1.9, 0.46, -5.45], -5.45, 1.28], [[262, 830], [850, 925], -5.45, 1.16], [[292, 690], [712, 792], -5.45, 1.02], [[318, 545], [664, 650], -5.42, 0.95], [[342, 410], [672, 530], -5.38, 0.92],
  [[390, 262], [715, 432], -5.32, 0.88], [[490, 140], [768, 372], -5.25, 0.82], [[640, 62], [812, 348], -5.16, 0.74], [[790, 52], [846, 352], -5.06, 0.64], [[925, 112], [880, 382], -4.94, 0.52],
  [[1003, 200], [902, 414], -4.82, 0.39], [[1022, 290], [916, 438], -4.72, 0.25], [[985, 385], [926, 460], -4.64, 0.11], [[958, 452], [932, 484], -4.6, 0.036],
]
const smooth = (a, b, x) => T.MathUtils.smoothstep(x, a, b)

/** The skin of the wave. around, along: how fine. Gives the shape and at(angle, t, out), a place on it. */
function wave(around = 54, along = 60) {
  const line = i => new T.CatmullRomCurve3(FLOW.map(f => (i < 2 ? f[i].length > 2 ? V(f[i]) : seen(f[i], f[2]) : V(f[3], 0, 0))), false, 'centripetal'), back = line(0), hollow = line(1), n = FLOW.length - 1
  const swell = line(2), wide = t => swell.getPoint(t).x
  const at = (a, t, out = 0) => {
    const A = back.getPoint(t), B = hollow.getPoint(t), mid = A.clone().lerp(B, 0.5), u = A.clone().sub(B).multiplyScalar(0.5), D = wide(t), c = Math.cos(a), s = Math.sin(a), far = u.length(), foot = 1 - smooth(0, 0.16, t)
    // rounder than an ellipse at the back, scooped where it is hollow, with folds that run along the flow
    const fold = (0.022 * Math.sin(a * 7 + t * 5) + 0.014 * Math.sin(a * 13 - t * 7)) * smooth(0.0, 0.12, t) * (1 - smooth(0.45, 0.72, t)) + 0.02 * foot * Math.sin(a * 9 + 1)
    const k = 1 + fold / Math.max(far, 0.12) + out / far, x = c * (c < 0 ? 1 - 0.13 * smooth(0.1, 0.4, t) * (1 - smooth(0.7, 0.95, t)) * c * c : 1)
    return mid.addScaledVector(u, x * k * (1 + 0.05 * smooth(0.25, 0.5, t))).add(V(0.03 * smooth(0.2, 0.5, t), 0.02 * smooth(0.3, 0.5, t) * (1 - smooth(0.8, 1, t)), 0)).add(V(0, 0, s * D * k))
  }
  const pos = [], uv = [], grid = [], len = [0]
  for (let j = 0; j <= along; j++) { grid.push(Array.from({length: around + 1}, (_, i) => at((i / around) * TAU, 1 - (1 - j / along) ** 1.3))); if (j) len.push(len[j - 1] + grid[j][0].distanceTo(grid[j - 1][0]) * 0.6 + grid[j][around / 2].distanceTo(grid[j - 1][around / 2]) * 0.4) }
  for (let j = 0; j < along; j++) for (let i = 0; i < around; i++)
    for (const [a, b] of [[i, j], [i + 1, j], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i, j + 1]]) pos.push(...grid[b][a].toArray()), uv.push(a / around, len[b])
  return {geo: new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('uv', new T.Float32BufferAttribute(uv, 2)), at}
}
/** The pool: nearly flat, with rings where something stands or falls into it. */
function pool(x0, x1, z0, z1, y) {
  const n = 14, m = Math.round((z0 - z1) / 0.075), pos = [], uv = [], rings = [[1.76, -4.6, 0.33, 0.011], [1.3, -5.4, 1.35, 0.016], [1.45, -10.1, 0.8, 0.012]]
  const spot = (i, j) => {
    const x = x0 + ((x1 - x0) * i) / n, z = z0 + ((z1 - z0) * j) / m
    let h = 0.005 * Math.sin(z * 3.1 + x * 2.2) + 0.003 * Math.sin(z * 7.3 - x * 5)
    for (const [a, b, r, k] of rings) { const d = Math.hypot(x - a, (z - b) * (r > 1 ? 0.95 : 1)) - r; h += k * Math.cos(d * 26) * Math.exp(-Math.abs(d) * 3.4) }
    return [x, y + h * Math.min(1, 6 * Math.min(i, n - i) / n), z]
  }
  // the oil lies in long slow curls round the scout's stand and the foot of the wave
  const film = (x, y, z) => { const a = Math.hypot(x - 1.76, (z + 4.6) * 0.8), b = Math.hypot(x - 1.2, (z + 5.5) * 0.7), k = Math.exp(-a * 0.9); return [0.17 + 0.13 * Math.sin((a * k + b * (1 - k)) * 2.6 + 0.5 * Math.sin(z * 1.7 + x)), z * 0.8 + x * 0.6] }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) for (const q of [[i, j], [i + 1, j], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i, j + 1]]) pos.push(...spot(...q)), uv.push(...film(...spot(...q)))
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
}

const WET = {a: '#34302f', b: '#141214', c: '#5a3420', rough: 0.36, coat: 0.3, wet: true}
export function build() {
  const s = new Set3('nightsilk'), FILM = {...SILK, k: [0.8, 1, 0.4, 1]}
  const iron = (g, o) => s.add('steel', g, {...DARK_IRON, smooth: 40, ...o}), copper = (g, o) => s.add('brass', g, {...BRONZE, smooth: 40, ...o})
  // ---- the wave and a small one behind it
  const {geo, at} = wave()
  s.add('silk', geo, FILM)
  const C = V(1.35, 0.4, -5.45), small = new T.Matrix4().compose(V(1.38, 0.4, -10.15), new T.Quaternion(), V(0.72, 0.6, 0.66)).multiply(new T.Matrix4().makeTranslation(-C.x, -C.y, -C.z))
  s.add('silk', wave(26, 28).geo, {matrix: small, ...FILM})
  // the drop, on a neck that thins out. It is a part of its own, because it swells
  const neck = at(0, 1).lerp(at(PI, 1), 0.5), tip = seen([946, 664], -4.6), long = neck.y - tip.y, R = 0.104
  s.part('drop', neck.toArray())
  const shape = new T.SplineCurve([[0, -long], [R * 0.6, -long + R * 0.18], [R, -long + R * 0.95], [R * 0.72, -long + R * 1.9], [R * 0.34, -long + R * 2.8], [0.026, -long * 0.18], [0.034, 0.03]].map(p => new T.Vector2(...p))).getPoints(26).map(p => [Math.max(0, p.x), p.y])
  const drop = turned(shape, 30)
  drop.setAttribute('uv', new T.Float32BufferAttribute(Array.from({length: drop.attributes.position.count}, (_, i) => [0.37 + 0.12 * Math.sin(Math.atan2(drop.attributes.position.getX(i), drop.attributes.position.getZ(i)) + 4 * drop.attributes.position.getY(i)), drop.attributes.position.getY(i)]).flat(), 2))
  s.add('silk', drop, {into: 'drop', ...SILK, k: [1, 0.9, 0.4, 0.9]})
  // the lamp that looks out of the wave
  {
    const p = seen([450, 388], -4.62), z = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => at(PI / 2 - 0.5 + i * 0.2, 0.36)).reduce((a, b) => (Math.abs(a.x - p.x) < Math.abs(b.x - p.x) ? a : b)).z, m = aim([p.x, p.y, z - 0.03], [-0.26, 0.02, 1], [0, 1, 0])
    s.add('brass', turned([[0.15, -0.06], [0.155, 0.02], [0.15, 0.05], [0.132, 0.066], [0.118, 0.058], [0.112, 0.03]], 30), {matrix: m, ...GOLD, smooth: 40})
    s.add('brass', turned([[0.114, 0.03], [0.106, 0.05], [0.098, 0.046], [0.092, 0.02]], 26), {matrix: m, ...COPPER, smooth: 40})
    s.add('lamp', turned([[0.096, 0.02], [0.08, 0.05], [0.04, 0.07], [0, 0.076]], 20), {matrix: m, ...SLOT, a: '#e8d24a', c: '#fdffd0', smooth: 60})
    s.add('brass', join(Array.from({length: 8}, (_, i) => put(rivet(0.009), [Math.sin((i / 8) * TAU) * 0.141, 0.058, Math.cos((i / 8) * TAU) * 0.141]))), {matrix: m, ...GOLD, smooth: 40})
  }
  // ---- the pool and its trough
  s.add('silk', pool(0.79, 1.91, -0.72, -13.6, 0.4), {...FILM, k: [0.8, 1, 0.4, 0.7], gloss: 0.55})
  const Z0 = -0.65, Z1 = -13.65, joints = Array.from({length: 14}, (_, i) => Z0 - i)
  for (const e of [-1, 1]) {
    const X = 1.35 + e * 0.6, side = (z, y, o = 0) => new T.Matrix4().compose(V(X + e * (0.05 + o), y, z), new T.Quaternion().setFromEuler(new T.Euler(0, (e * PI) / 2, 0)), V(1, 1, 1))
    iron(block(0.1, 0.37, 13, 0.02), {at: [X, 0.2, -7.15]})
    iron(block(0.17, 0.06, 13.04, 0.02), {at: [X + e * 0.01, 0.045, -7.15]}) // foot rail
    s.add('brass', block(0.13, 0.075, 13, 0.026), {at: [X, 0.418, -7.15], ...BRONZE, smooth: 40})
    copper(block(0.022, 0.022, 13, 0.008), {at: [X + e * 0.058, 0.352, -7.15]})
    joints.forEach((z, i) => { // caps over the joints, bolted down
      copper(block(0.165, 0.1, i % 13 ? 0.1 : 0.16, 0.022), {at: [X, 0.417, z]})
      iron(block(0.05, 0.33, 0.09, 0.014), {at: [X + e * 0.045, 0.19, z]})
      for (const y of [0.3, 0.1]) s.add('brass', bolt(0.014), {matrix: aim([X + e * 0.07, y, z], [e, 0, 0]), ...GOLD, smooth: 40})
      s.add('brass', bolt(0.015), {at: [X - e * 0.03, 0.466, z], size: [1, 0.4, 1], ...GOLD, smooth: 40})
      if (i === 13) return
      for (const q of [0.27, 0.73]) { // two oval ports in each bay
        const m = side(z - q, 0.215), amber = i % 4 === 2 && q > 0.5
        copper(RIM, {matrix: m})
        s.add('lamp', PORT, {matrix: m, ...(amber ? {...SLOT, k: [1.7, 0, 0, 1]} : {...TEAL_LAMP, a: '#5ff0e4', c: '#eafffb', k: [2, 0, 0, 1]}), smooth: 60})
      }
    })
  }
  for (const z of [Z0, Z1]) iron(block(1.1, 0.37, 0.09, 0.02), {at: [1.35, 0.2, z]}), copper(block(1.1, 0.075, 0.13, 0.026), {at: [1.35, 0.418, z]})
  // ---- crossing plates: worn tread, copper edges. They carry guests, so the top stays flat
  for (const z of [-2.7, -8.3, -12.0]) {
    iron(block(1.72, 0.045, 0.84, 0.012), {at: [1.35, 0.445, z], ...WET})
    for (const e of [-1, 1]) copper(block(1.8, 0.052, 0.05, 0.012), {at: [1.35, 0.444, z + e * 0.425]}), copper(block(0.05, 0.05, 0.86, 0.012), {at: [1.35 + e * 0.875, 0.444, z]})
    const tread = []
    for (let i = 0; i < 13; i++) for (let j = 0; j < 6; j++) tread.push(put(hull([[-0.045, 0, 0], [0.045, 0, 0], [0, 0, 0.012], [0, 0, -0.012], [-0.025, 0.004, 0], [0.025, 0.004, 0]]), [1.35 + (i - 6) * 0.128, 0.467, z + (j - 2.5) * 0.128], [0, (i + j) % 2 ? 0.8 : -0.8, 0]))
    iron(join(tread), {...WET, a: '#6e6964'})
  }
  const group = s.finish(), bead = group.getObjectByName('drop')
  return {group, tick: t => { const k = 0.5 - 0.5 * Math.cos(t * 0.7); bead.scale.set(1 + 0.035 * k, 1 + 0.07 * k, 1 + 0.035 * k) }}
}
