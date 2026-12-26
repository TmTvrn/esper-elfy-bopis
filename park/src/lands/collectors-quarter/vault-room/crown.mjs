// The crown under the ceiling: a lacquered clockwork of three plates with light grooves, a faceted lamp and seven pipes, one to each figure.
// Machine from end to end: flanges with bolts, straps, a valve or gauge on every pipe, two pairs of small cogs that turn.
import {Set3, turned, tube, block, slab, ring, T, PI, TAU} from '../../../style/pbr/kit.mjs'
import * as looks from './looks.mjs'
import {sweep, stud} from './parts.mjs'
export const ready = true
const {NIGHT, LACQUER, STEEL, RED, CREAM, MINT, JEWELS, BAYS} = looks,
  BRASS = {smooth: 35, ...looks.BRASS},
  OLD_BRASS = {smooth: 35, ...looks.OLD_BRASS},
  DARK = {smooth: 35, ...NIGHT, gloss: 0.2}, // seen flat from below: with less shine it stays black
  GLASS = {a: '#ffac38', b: '#b8641c', c: '#fff0b4', k: [1.2]}
export const MIDDLE = [1.5, -4.15] // x and z of the crown
/** The mouth of the hood over figure i. */
export const mouth = i => [BAYS[i], i === 3 ? 4.26 : 3.86, -6.42]
/** The pipe to bay i: from the lamp to the top of its sleeve. The second point is where its jewel sits. */
export function pipe(i) {
  const at = [[-1.4, -5.18], [-0.55, -5.36], [0.24, -5.5], [1.44, -5.62], [2.58, -5.54], [3.3, -5.45], [4.3, -5.6]][i],
    x = BAYS[i],
    y = i === 3 ? 4.33 : 4.35
  return [[1.5 + (at[0] - 1.5) * 0.14, 4.27, -4.15 + (at[1] + 4.15) * 0.28], [at[0], y, at[1]], [x, i === 3 ? 4.35 : 4.46, -6.42], [x, i === 3 ? 4.3 : 4.14, -6.42]]
}
const v = (...p) => new T.Vector3(...p)
/** A line with rounded corners. */
function bend(points, r, n = 7) {
  const P = points.map(p => v(...p)),
    out = [P[0]]
  for (let i = 1; i < P.length - 1; i++) {
    const a = P[i - 1].clone().sub(P[i]),
      b = P[i + 1].clone().sub(P[i]),
      k = Math.min(r, a.length() * 0.45, b.length() * 0.9),
      p = P[i].clone().addScaledVector(a.normalize(), k),
      q = P[i].clone().addScaledVector(b.normalize(), k)
    for (let j = 0; j <= n; j++) {
      const t = j / n
      out.push(p.clone().multiplyScalar((1 - t) ** 2).addScaledVector(P[i], 2 * t * (1 - t)).addScaledVector(q, t * t))
    }
  }
  return [...out, P.at(-1)].map(p => p.toArray())
}
/** Sets a turned shape so that its axis runs along `dir` through `at`. */
const onto = (at, dir) => new T.Matrix4().compose(v(...at), new T.Quaternion().setFromUnitVectors(v(0, 1, 0), v(...dir).normalize()), v(1, 1, 1))

/** A round plate that hangs under the ceiling. `rim` is the look of its outer wall. */
function plate(s, [x, z], [rx, rz], y, rim, yaw = 0, n = 40) {
  const o = {at: [x, y, z], size: [rx, 1, rz], turn: [0, yaw, 0]},
    put = (a, k, more, h) => {
      const [u, w] = [(rx * k + more) * Math.cos(a), (rz * k + more) * Math.sin(a)]
      return [x + u * Math.cos(yaw) + w * Math.sin(yaw), h, z - u * Math.sin(yaw) + w * Math.cos(yaw)]
    }
  s.add('enamel', turned([[0, 0.012], [0.3, 0.012], [0.31, 0], [0.72, 0], [0.73, 0.014], [0.915, 0.014], [0.93, 0.002], [0.97, 0.004]], n), {...o, ...DARK})
  s.add('enamel', turned([[0.985, 0.02], [0.992, 0.05], [0.985, 0.1], [0.95, 0.125], [0.2, 0.13]], n), {...o, smooth: 35, ...rim})
  const line = (r, h, k) => s.add('brass', sweep([[-k, 0.006], [-k * 0.6, -0.008], [k * 0.6, -0.008], [k, 0.006]], Array.from({length: n}, (_, i) => {
    const a = (i / n) * TAU
    return {at: put(a, r, 0, y + h), u: [Math.cos(a - yaw), 0, Math.sin(a - yaw)], v: [0, 1, 0]}
  }), {closed: true, open: true}), BRASS)
  line(0.725, 0, 0.011)
  line(0.92, 0, 0.008)
  for (const [h, r] of [[0.006, 0.022], [0.106, 0.018]]) s.add('brass', tube(Array.from({length: n + 1}, (_, i) => put((i / n) * TAU, 0.985, 0.004, y + h)), r, {n: 5, straight: true}), BRASS)
}
/** A groove of green light: a crescent let into the plate, between two brass lips. */
function groove(s, points, y, wide) {
  const line = new T.CatmullRomCurve3(points.map(([x, z]) => v(x, y, z)), false, 'centripetal').getSpacedPoints(22),
    frames = f => line.map((p, i) => {
      const d = line[Math.min(22, i + 1)].clone().sub(line[Math.max(0, i - 1)]).normalize(),
        w = wide * Math.sin(PI * Math.min(1, 0.02 + (0.96 * i) / 22)) ** 0.7
      return f(p.toArray(), [d.z, 0, -d.x], w)
    })
  s.add('lamp', sweep([[-0.5, 0.01], [-0.4, -0.012], [-0.16, -0.026], [0.16, -0.026], [0.4, -0.012], [0.5, 0.01]], frames((at, n, w) => ({at, u: n.map(c => c * w), v: [0, w / wide, 0]}))), {smooth: 60, ...MINT})
  for (const q of [-1, 1]) s.add('brass', sweep([[-0.008, 0.01], [-0.007, -0.01], [0.007, -0.01], [0.008, 0.01]], frames((at, n, w) => ({at: at.map((c, k) => c + n[k] * q * (w / 2 + 0.005)), u: n, v: [0, 1, 0]}))), BRASS)
}
function lamp(s) {
  const [x, z] = MIDDLE,
    o = {at: [x, 0, z]}
  // two rolled dishes
  s.add('brass', turned([[0.6, 4.4], [0.66, 4.352], [0.74, 4.334], [0.8, 4.34], [0.826, 4.366], [0.82, 4.4], [0.79, 4.42], [0.8, 4.445], [0.76, 4.47]], 40), {...o, ...BRASS})
  s.add('brass', turned([[0.52, 4.38], [0.56, 4.33], [0.62, 4.35], [0.62, 4.4]], 30), {...o, ...OLD_BRASS})
  s.add('brass', turned([[0.44, 4.29], [0.465, 4.262], [0.5, 4.245], [0.55, 4.246], [0.582, 4.266], [0.586, 4.292], [0.565, 4.31], [0.572, 4.33], [0.55, 4.36]], 34), {...o, ...BRASS})
  for (let i = 0; i < 12; i++) s.add('brass', stud(0.02, 0.014), {at: [x + 0.74 * Math.sin((i / 12) * TAU), 4.337, z + 0.74 * Math.cos((i / 12) * TAU)], turn: [PI, 0, 0], ...OLD_BRASS})
  // glass: ten folded panes in two rows
  const N = 10,
    p = (r, y, i) => [x + r * Math.sin(((i + 0.5) / N) * TAU), y, z + r * Math.cos(((i + 0.5) / N) * TAU)],
    rows = [[0.475, 4.27], [0.415, 4.085], [0.17, 3.925]],
    pos = [], // the lower row, close to the flame
    dim = [] // the upper one
  for (let i = 0; i < N; i++) {
    for (let k = 0; k < 2; k++) {
      const [[r1, y1], [r0, y0]] = [rows[k], rows[k + 1]],
        [A, B, C, D] = [p(r0, y0, i), p(r0, y0, i + 1), p(r1, y1, i + 1), p(r1, y1, i)],
        m = k ? null : p((r0 * 0.62 + r1 * 0.38) * 0.925, y0 * 0.62 + y1 * 0.38, i + 0.5) // the upper row is folded inward
      if (m) for (const [a, b] of [[A, B], [B, C], [C, D], [D, A]]) dim.push(...a, ...b, ...m)
      else pos.push(...A, ...B, ...C, ...A, ...C, ...D)
    }
    for (const [r, y] of rows.slice(1, 2)) s.add('brass', tube([p(r, y, i), p(r, y, i + 1)], 0.007, {n: 5, straight: true}), BRASS)
    s.add('brass', tube(rows.map(([r, y]) => p(r + 0.003, y, i)), 0.0095, {n: 5, straight: true}), BRASS)
  }
  s.add('lamp', new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)), GLASS)
  s.add('lamp', new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(dim, 3)), {...GLASS, a: '#f49a28', c: '#ffd880'})
  s.add('brass', turned([[0.1, 3.9], [0.125, 3.872], [0.16, 3.872], [0.192, 3.895], [0.196, 3.92], [0.178, 3.945], [0.15, 3.95]], 24), {...o, ...BRASS})
  s.add('lamp', turned([[0.028, 3.77], [0.118, 3.875], [0.118, 3.89]], 8), {...o, ...GLASS})
  s.add('brass', turned([[0, 3.712], [0.034, 3.772], [0.028, 3.782], [0, 3.79]], 8), {...o, ...BRASS})
}
/** What is screwed onto each pipe: all different, because every star has its own wishes. Local: +y stands off the pipe. */
const EXTRA = [
  (s, o) => { // hand wheel
    s.add('steel', turned([[0.018, 0], [0.018, 0.1], [0, 0.1]], 8), {...o, smooth: 35, ...STEEL})
    s.add('enamel', ring(0.07, 0.013, {n: 18, m: 6}), {...o, at: [0, 0.09, 0], turn: [PI / 2, 0, 0], smooth: 35, ...RED})
    for (let i = 0; i < 2; i++) s.add('enamel', block(0.13, 0.014, 0.018, 0.004), {...o, at: [0, 0.09, 0], turn: [0, (i * PI) / 2, 0], smooth: 35, ...RED})
    s.add('brass', stud(0.022, 0.016), {...o, at: [0, 0.096, 0], ...BRASS})
  },
  (s, o) => gauge(s, o, 0.075),
  (s, o) => { // lever
    s.add('brass', turned([[0.034, 0], [0.034, 0.05], [0.022, 0.062], [0, 0.062]], 12), {...o, ...BRASS})
    s.add('steel', tube([[0, 0.045, 0], [0.05, 0.06, 0], [0.13, 0.1, 0]], 0.009, {n: 6}), {...o, smooth: 35, ...STEEL})
    s.add('enamel', turned([[0, -0.026], [0.02, -0.018], [0.026, 0], [0.02, 0.018], [0, 0.026]], 10), {...o, at: [0.142, 0.107, 0], smooth: 35, ...RED})
  },
  (s, o) => s.add('brass', turned([[0.026, 0], [0.026, 0.04], [0.036, 0.046], [0.036, 0.06], [0.014, 0.07], [0, 0.07]], 6), {...o, ...BRASS}),
  (s, o) => { // two little steam whistles
    for (const [q, h] of [[-1, 0.09], [1, 0.12]]) s.add('brass', turned([[0.014, 0], [0.014, 0.03], [0.022, 0.036], [0.022, h], [0.015, h + 0.012], [0, h + 0.012]], 10), {...o, at: [q * 0.028, 0, 0], ...BRASS})
  },
  (s, o) => { // butterfly screw
    s.add('steel', turned([[0.016, 0], [0.016, 0.075], [0, 0.075]], 8), {...o, smooth: 35, ...STEEL})
    for (const q of [-1, 1]) s.add('brass', slab([[0, 0], [0.07, 0.02], [0.082, 0.05], [0.06, 0.066], [0.02, 0.05], [0, 0.03]].map(([a, b]) => [q * a, b]), 0.016, 0.005), {...o, at: [0, 0.055, -0.008], ...BRASS})
  },
  (s, o) => gauge(s, o, 0.06),
]
function gauge(s, o, r) {
  s.add('brass', turned([[0.02, 0], [0.02, 0.03], [r * 0.9, 0.036], [r * 1.1, 0.046], [r * 1.12, 0.07], [r, 0.08], [r * 0.9, 0.07]], 18), {...o, ...BRASS})
  s.add('enamel', turned([[r * 0.92, 0.066], [0, 0.066]], 18), {...o, smooth: 35, ...CREAM})
  for (let i = 0; i < 7; i++) s.add('enamel', block(0.004, 0.003, r * 0.2, 0.001), {...o, at: [r * 0.72 * Math.sin(-2 + i * 0.66), 0.067, r * 0.72 * Math.cos(-2 + i * 0.66)], turn: [0, -2 + i * 0.66, 0], ...DARK})
  s.add('enamel', slab([[-0.005, -r * 0.2], [0.005, -r * 0.2], [0.001, r * 0.66], [-0.001, r * 0.66]], 0.004, 0.001), {...o, at: [0, 0.067, 0], turn: [-PI / 2, 0, 0.7], smooth: 35, ...RED})
}
function pipework(s, i) {
  const r = 0.09,
    P = pipe(i),
    line = bend(P, 0.2, 5),
    [a, b, c] = P.map(p => v(...p)),
    dir = b.clone().sub(a).normalize(),
    span = a.distanceTo(b),
    on = (t, d = dir, from = a) => onto(from.clone().addScaledVector(d, t).toArray(), d.toArray()),
    flange = (w, h) => turned([[r, -h - 0.012], [w * 0.9, -h - 0.006], [w, -h + 0.002], [w, h - 0.002], [w * 0.9, h + 0.006], [r, h + 0.012]], 12)
  s.add('brass', tube(line, r, {n: 12, straight: true}), {along: 'uv', ...BRASS})
  // the jewel: a barrel of colored glass between two rolled collars
  const mid = b.clone().addScaledVector(dir, i === 3 ? -0.12 : -0.02),
    J = onto(mid.toArray(), dir.toArray()),
    l = i === 3 ? 0.085 : 0.185
  s.add('crystal', turned([[r * 0.9, -l], [r * 1.24, -l * 0.84], [r * 1.36, 0], [r * 1.24, l * 0.84], [r * 0.9, l]], 10), {matrix: J, a: [JEWELS[0], JEWELS[1], JEWELS[2], JEWELS[6], JEWELS[0], JEWELS[5], JEWELS[6]][i], b: ['#6a0612', '#04443a', '#2c0a6a', '#a85a04', '#6a0612', '#0c1a78', '#a85a04'][i], c: ['#ff4a38', '#4ae8c0', '#a85cff', '#ffdc50', '#ff4a38', '#5c8cff', '#ffdc50'][i], k: [10, 1, 1], wear: 0, gloss: 0.5})
  for (const q of [-1, 1]) {
    s.add('brass', turned([[r, -0.03], [r * 1.42, -0.024], [r * 1.5, -0.01], [r * 1.38, 0.002], [r * 1.5, 0.014], [r * 1.42, 0.026], [r, 0.032]], 14), {matrix: J, at: [0, q * (l + 0.012), 0], ...BRASS})
    s.add('brass', tube([[r * 1.37 * Math.cos(q), -l, r * 1.37 * Math.sin(q)], [r * 1.37 * Math.cos(q), l, r * 1.37 * Math.sin(q)]], 0.007, {n: 5, straight: true}), {matrix: J, ...OLD_BRASS}) // tie rods
  }
  // a flange at the lamp, a joint with bolts on the way, a strap that holds it to the plate
  s.add('brass', flange(r * 1.4, 0.016), {matrix: on(0.1), ...OLD_BRASS})
  if (i !== 3) {
    const t = span * 0.52
    s.add('brass', flange(r * 1.45, 0.014), {matrix: on(t), ...OLD_BRASS})
    for (let k = 0; k < 6; k++) s.add('brass', stud(0.011, 0.01), {matrix: on(t + 0.026), at: [r * 1.24 * Math.cos((k / 6) * TAU), 0, r * 1.24 * Math.sin((k / 6) * TAU)], ...BRASS})
    const h = a.clone().addScaledVector(dir, span * 0.68),
      yaw = Math.atan2(dir.x, dir.z)
    s.add('brass', block(r * 2.5, 0.09, 0.05, 0.008), {at: [h.x, h.y + 0.085, h.z], turn: [0, yaw, 0], ...OLD_BRASS})
    s.add('brass', turned([[r * 1.0, -0.025], [r * 1.16, -0.02], [r * 1.16, 0.02], [r * 1.0, 0.025]], 12), {matrix: on(span * 0.68), ...OLD_BRASS})
  }
  // the thing on the pipe: stands off toward the guest and a little down
  const spot = a.clone().addScaledVector(dir, span * (i === 3 ? 0.42 : [0.84, 0.42, 0.8, 0, 0.4, 0.42, 0.82][i])),
    out = v(0, 0, 1).addScaledVector(dir, -dir.z).normalize().multiplyScalar(0.85).add(v(0, -0.45, 0)).normalize(),
    side = dir.clone(),
    M = new T.Matrix4().makeBasis(side, out, side.clone().cross(out).normalize()).setPosition(spot.addScaledVector(out, r * 0.94))
  EXTRA[i](s, {matrix: M})
  // knee, sleeve and hood
  const [x, y, z] = mouth(i),
    top = P[3][1],
    o = {at: [x, 0, z]}
  if (i !== 3) {
    const knee = c.clone().sub(b).normalize()
    s.add('brass', turned([[r, -0.02], [r * 1.2, -0.014], [r * 1.24, 0], [r * 1.2, 0.014], [r, 0.02]], 12), {matrix: onto(c.clone().addScaledVector(knee, -0.2).toArray(), knee.toArray()), ...OLD_BRASS})
    s.add('steel', turned([[0.094, y + 0.14], [0.1, y + 0.15], [0.1, top - 0.012], [0.094, top]], 14), {...o, smooth: 35, along: 'y', ...STEEL, a: '#7c6c98', b: '#2a2038'})
    s.add('brass', turned([[0.094, top - 0.014], [0.126, top - 0.008], [0.132, top + 0.012], [0.116, top + 0.022], [0.126, top + 0.034], [0.118, top + 0.046], [r, top + 0.052]], 14), {...o, ...BRASS})
  }
  const w = i === 3 ? 0.95 : 1.08
  s.add('brass', turned([[0.17, 0.028], [0.186, 0.006], [0.212, 0], [0.234, 0.01], [0.238, 0.028], [0.222, 0.046], [0.2, 0.07], [0.16, 0.096], [0.124, 0.112], [0.112, 0.122], [0.124, 0.13], [0.128, 0.148], [0.112, 0.16], [0.09, 0.164]].map(([q, h]) => [q * w, h]), 20), {at: [x, y, z], ...BRASS})
  s.add('lamp', turned([[0, 0.012], [0.09, 0.016], [0.175, 0.03]].map(([q, h]) => [q * w, h]), 18), {at: [x, y, z], ...GLASS, a: '#ffc060', k: [1.3]})
}
/** A pinion under the plates. It turns around its own middle. */
function cog(s, name, [x, z], y, r, teeth) {
  s.part(name, [x, y, z])
  const o = {into: name},
    outline = Array.from({length: teeth * 4}, (_, i) => {
      const a = (i / (teeth * 4)) * TAU,
        q = i % 4 < 2 ? r : r * 0.84
      return [q * Math.cos(a), q * Math.sin(a)]
    }),
    holes = Array.from({length: 5}, (_, k) => Array.from({length: 6}, (_, i) => [r * 0.5 * Math.cos((k / 5) * TAU) + r * 0.15 * Math.cos((i / 6) * TAU), r * 0.5 * Math.sin((k / 5) * TAU) + r * 0.15 * Math.sin((i / 6) * TAU)]))
  s.add('brass', slab(outline, 0.03, 0.006, {holes}), {...o, at: [0, 0.015, 0], turn: [PI / 2, 0, 0], ...OLD_BRASS})
  s.add('brass', turned([[r * 0.28, 0], [r * 0.26, 0.014], [r * 0.14, 0.022], [0, 0.022]], 10), {...o, at: [0, -0.014, 0], turn: [PI, 0, 0], ...OLD_BRASS})
}
export function build() {
  const s = new Set3('crown'),
    low = 4.45,
    high = 4.49
  plate(s, [0, -4.3], [1.4, 1.12], high, LACQUER)
  plate(s, [3.02, -4.4], [1.4, 1.18], high, LACQUER)
  plate(s, [1.55, -4.12], [2.1, 1.52], low, NIGHT, -0.12, 56)
  groove(s, [[-0.45, -3.75], [-0.85, -3.98], [-1.06, -4.3], [-1.02, -4.66], [-0.8, -4.98], [-0.5, -5.2]], high - 0.008, 0.085)
  groove(s, [[0.4, -3.98], [0.08, -4.14], [-0.1, -4.4], [-0.02, -4.7], [0.24, -4.95], [0.55, -5.1]], low - 0.012, 0.11)
  groove(s, [[2.45, -3.22], [2.95, -3.42], [3.25, -3.7], [3.28, -4.1], [3.0, -4.55], [2.55, -4.9]], low - 0.012, 0.13)
  groove(s, [[3.75, -4.1], [4.05, -4.38], [4.13, -4.72], [3.95, -5.02], [3.5, -5.3]], high - 0.008, 0.1)
  lamp(s)
  for (let i = 0; i < 7; i++) pipework(s, i)
  cog(s, 'cog0', [0.62, -5.0], low - 0.03, 0.17, 16)
  cog(s, 'cog1', [0.36, -4.82], low - 0.03, 0.11, 10)
  cog(s, 'cog2', [2.42, -5.02], low - 0.03, 0.17, 16)
  const group = s.finish(),
    part = n => group.getObjectByName(n)
  return {
    group,
    // the clockwork ticks: a tooth every second and a half
    tick: t => {
      const u = t / 1.5,
        k = Math.floor(u) + Math.min(1, (u % 1) * 7) - 0
      part('cog0').rotation.y = (k * TAU) / 16
      part('cog1').rotation.y = 0.25 - (k * TAU) / 10
      part('cog2').rotation.y = (-k * TAU) / 16
    },
  }
}
