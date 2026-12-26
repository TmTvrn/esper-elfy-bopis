// The yellow lamps of the hall, and the great vat in the roof where all the goo comes from. Old enamel, brass collars, a bulb in each, and goo that finds its way over every rim.
import {Set3, block, hull, turned, tube, ball, warp, T, V, PI, TAU} from '../../../style/pbr/kit.mjs'
import {YELLOW, GOLD, DARK_IRON, SOOT, BULB, SLOT, CLARET, PLUM, COPPER, GOO, GOO_TANK, CABLE} from './looks.mjs'
import {aim, band, bolt, rivet, put, join, dice, pipe, flange} from './parts.mjs'
import {melt, string} from './sculpt.mjs'
export const ready = true
// middle of the rim, its radius, where the rod is fixed, how far round (sides), goo that hangs from the rim [angle, length, radius]
const LAMPS = [
  {at: [2.15, 3.29, -3.9], R: 0.392, top: 5.24, n: 34, drops: [[-1.35, 0.1, 0.019], [-0.45, 0.13, 0.021], [0.95, 0.15, 0.024], [2.4, 0.09, 0.018], [3.9, 0.12, 0.02]], dents: 0.012},
  {at: [1.855, 3.61, -6.4], R: 0.45, top: 5.24, n: 28, drops: [[-0.7, 0.2, 0.022], [0.75, 0.13, 0.022], [2.9, 0.12, 0.02]], dents: 0.016},
  {at: [1.66, 3.42, -8.9], R: 0.33, top: 5.2, n: 18, drops: [[0.3, 0.13, 0.02]], dents: 0.01},
  {at: [1.53, 3.52, -11.4], R: 0.34, top: 5.2, n: 18, drops: [], dents: 0.016},
  {at: [-1.11, 5.06, -8.3], R: 0.35, top: 7, n: 18, drops: [[-0.4, 0.14, 0.02]], dents: 0.01},
  {at: [-1.2, 4.05, -11.05], R: 0.33, top: 7, n: 18, drops: [], dents: 0.014},
  {at: [-1.6, 3.65, -15.2], R: 0.3, top: 5, n: 16, drops: [], dents: 0.01},
]
const WARM = {a: '#d8e02a', b: '#8a6a10', c: '#fff2a0', k: [0.8, 0.2, 0], smooth: 60}, INSIDE = {a: '#4a3408', b: '#1e1202', c: '#543c0a', wear: 0.15, rough: 0.6, coat: 0, smooth: 46}, STAVE = {...CLARET, a: '#96224c', along: 'y'}

function lamp(s, {at: [x, y, z], R, top, n, drops, dents}, i) {
  const o = i ? {at: [x, y, z]} : {into: 'swing', at: [0, y - top, 0]}, put0 = (m, g, look) => s.add(m, g, {...o, ...look})
  const bent = g => warp(put(g), (a, b, c) => { const t = Math.atan2(a, c), k = 1 + (dents * (Math.cos(2 * t + i) + 0.6 * Math.cos(5 * t + 2 * i))) * Math.min(1, Math.max(0, (0.62 - b / R) * 2)), q = Math.exp(-(((Math.sin((t - 0.5 - i) / 2) * 2) / 0.3) ** 2) - ((b / R - 0.3) / 0.16) ** 2); return [a * k * (1 - 0.05 * q), b + dents * R * Math.cos(t * 2 + 1), c * k * (1 - 0.05 * q)] })
  put0('enamel', bent(turned([[1.0, 0.035], [0.985, 0.1], [0.93, 0.22], [0.83, 0.35], [0.68, 0.47], [0.5, 0.555], [0.36, 0.59]].map(p => p.map(v => v * R)), n)), {...YELLOW, wear: 0.75, smooth: 46})
  put0('enamel', bent(turned([[0.36, 0.56], [0.5, 0.52], [0.67, 0.43], [0.81, 0.31], [0.91, 0.18], [0.965, 0.04]].map(p => p.map(v => v * R)), n)), INSIDE)
  put0('brass', bent(turned([[0.955, 0.03], [0.96, -0.005], [0.99, -0.022], [1.025, -0.015], [1.04, 0.012], [1.03, 0.04], [0.995, 0.05]].map(p => p.map(v => v * R)), n)), {...COPPER, a: '#4a2814', smooth: 40})
  // brass neck with two rolls, socket and bulb
  const u = R, m = Math.min(24, n)
  put0('brass', turned([[0.37, 0.565], [0.375, 0.62], [0.33, 0.64], [0.3, 0.7], [0.3, 0.76], [0.35, 0.775], [0.365, 0.81], [0.35, 0.85], [0.27, 0.87], [0.2, 0.9], [0.15, 0.93]].map(p => p.map(v => v * u)), m), {...GOLD, smooth: 40})
  if (i < 3) put0('brass', join([0, 1, 2, 3, 4, 5].map(k => put(rivet(0.013), [Math.sin((k * TAU) / 6) * 0.335 * u, 0.7 * u, Math.cos((k * TAU) / 6) * 0.335 * u], [PI / 2, 0, 0]))), {...GOLD, smooth: 40})
  put0('brass', turned([[0, 0.3], [0.17, 0.3], [0.19, 0.36], [0.19, 0.56], [0, 0.56]].map(p => p.map(v => v * u)), 14), {...COPPER, a: '#8a4a24', smooth: 40})
  put0('lamp', ball(0.092 * (0.4 + 1.5 * R), i < 2 ? 2 : 1), {...o, at: [o.at[0], o.at[1] + 0.17 * R + 0.015, o.at[2]], size: [1, 1.1, 1], ...BULB, k: [2], c: '#fff6dc', smooth: 60})
  // the rod: a pipe with two grooves, a joint half way, a rosette in the roof
  const h = top - y, a = 0.87 * u, r = 0.125 * u
  put0('enamel', turned([[r, a], [r, h * 0.62 - 0.05], [r * 1.02, h * 0.62], [r, h - 0.05]], 14), {...SOOT, a: '#2a2126', rough: 0.16, smooth: 40})
  if (i < 3) for (const q of [0.9, 2.6, 4.7]) put0('enamel', tube([[Math.sin(q) * r, a, Math.cos(q) * r], [Math.sin(q) * r, h - 0.05, Math.cos(q) * r]], r * 0.2, {n: 5, straight: true}), {...SOOT, a: '#2a2126', rough: 0.16, smooth: 40})
  const ringed = (at, k) => put0('brass', put(turned([[0.9, -0.55], [1.6, -0.5], [1.85, -0.4], [1.85, -0.12], [1.62, 0], [1.62, 0.2], [2.05, 0.3], [2.05, 0.62], [1.7, 0.72], [0.9, 0.75]].map(p => p.map(v => v * k)), m), [0, at, 0]), {...GOLD, smooth: 40})
  ringed(i ? a + (h - a) * 0.5 : 4.5 - y, r)
  put0('brass', turned([[r, h - 0.13], [r * 2.2, h - 0.12], [r * 2.6, h - 0.06], [r * 3.4, h - 0.045], [r * 3.5, h + 0.03]], m), {...COPPER, smooth: 40})
  for (const [q, long, b] of drops) { const P = [Math.sin(q) * R * 1.02, 0.02, Math.cos(q) * R * 1.02], side = [Math.cos(q), -Math.sin(q)], one = [string(P, long, b, {top: b * 0.9, neck: b * 0.45}), [[[P[0] - side[0] * b * 2.4, 0.03, P[2] - side[1] * b * 2.4], b * 0.35], [P, b * 0.8], [[P[0] + side[0] * b * 2, 0.03, P[2] + side[1] * b * 2], b * 0.35]]]; put0('ooze', melt(one, {cell: b * 0.72, blend: b * 1.1}), WARM) }
}

/** The vat. Staves of claret wood in the round, held by two hoops, a cast bottom, two windows and the goo that boils over. */
function vat(s) {
  const X = 0.92, Y = 3.52, Z = -3.18, N = 20, at = {at: [X, Y, Z]}, d = dice(8), brass = (g, o) => s.add('brass', g, {...at, ...GOLD, smooth: 40, ...o}), dark = (g, o) => s.add('brass', g, {...at, ...COPPER, a: '#8a4a24', smooth: 40, ...o})
  const SIDE = [[0.375, 0.03], [0.655, 0.45], [0.7, 0.66], [0.705, 1.06]]
  for (let i = 0; i < N; i++) {
    const w = (TAU / N) * 0.476, mid = ((i + 0.5) / N) * TAU, out = d(-0.006, 0.008), tone = [STAVE, STAVE, {...STAVE, a: '#7c1a3e'}][Math.floor(d(0, 3))]
    for (let k = 0; k < SIDE.length - 1; k++) {
      const pts = []
      for (const [r, y] of [SIDE[k], SIDE[k + 1]]) for (const e of [-1, 1]) pts.push([Math.sin(mid + e * w) * (r - 0.05), y, Math.cos(mid + e * w) * (r - 0.05)], [Math.sin(mid + e * w) * (r - 0.012), y, Math.cos(mid + e * w) * (r - 0.012)], [Math.sin(mid + e * w * 0.8) * (r + out), y, Math.cos(mid + e * w * 0.8) * (r + out)])
      s.add('paintedWood', hull(pts), {...at, a: tone.a, b: '#3a1712', c: '#8a2a5a', wear: 0.5, coat: 0.6, rough: 0.3, k: [0], along: 'y'})
    }
  }
  s.add('enamel', turned([[0.33, 0.06], [0.61, 0.46], [0.66, 0.66], [0.66, 1.04]], 24), {...at, ...SOOT, smooth: 40}) // what shows between the staves
  // cast bottom with its ring, bolts and an amber eye; the return pipe comes out of its middle
  dark(turned([[0, -0.02], [0.3, -0.02], [0.315, 0.0], [0.33, -0.03], [0.375, -0.035], [0.405, -0.01], [0.41, 0.03], [0.39, 0.055], [0.36, 0.06]], 34))
  brass(turned([[0.29, -0.024], [0.3, -0.034], [0.312, -0.02]], 30))
  for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; brass(bolt(0.012), {at: [X + Math.sin(a) * 0.352, Y - 0.032, Z + Math.cos(a) * 0.352], turn: [PI, 0, 0]}) }
  const eye = (q, r, y, up) => { const R = SIDE.reduce((a, p, i) => (i && y >= SIDE[i - 1][1] && y <= p[1] ? SIDE[i - 1][0] + ((p[0] - SIDE[i - 1][0]) * (y - SIDE[i - 1][1])) / (p[1] - SIDE[i - 1][1]) : a), 0.7); return aim([X + Math.sin(q) * R, Y + y, Z + Math.cos(q) * R], [Math.sin(q), up, Math.cos(q)]) }
  for (const [m, r] of [[aim([X + 0.17, Y - 0.018, Z + 0.1], [0, -1, 0]), 0.045], [eye(-0.62, 0, 0.36, -0.62), 0.034], [eye(0.75, 0, 0.36, -0.62), 0.034], [eye(2.2, 0, 0.36, -0.62), 0.034]]) {
    s.add('brass', turned([[r * 1.6, 0], [r * 1.55, r * 0.35], [r * 1.1, r * 0.5], [r * 0.95, r * 0.2]], 18), {matrix: m, ...GOLD, smooth: 40})
    s.add('lamp', turned([[r, 0.004], [r * 0.7, r * 0.3], [0, r * 0.4]], 14), {matrix: m, ...SLOT, k: [1.3, 0, 0, 1], smooth: 60})
  }
  // hoops
  for (const [y, r, w] of [[0.47, 0.672, 0.05], [0.98, 0.712, 0.07]]) dark(turned([[r - 0.02, y - w], [r + 0.012, y - w], [r + 0.024, y - w * 0.6], [r + 0.026, y + w * 0.6], [r + 0.014, y + w], [r - 0.02, y + w]], 34))
  for (let i = 0; i < 20; i++) for (const [y, r] of [[0.47, 0.697], [0.98, 0.737]]) { const a = ((i + (y > 0.6 ? 0.5 : 0)) / 20) * TAU; brass(rivet(0.013), {at: [0, 0, 0], matrix: aim([X + Math.sin(a) * r, Y + y, Z + Math.cos(a) * r], [Math.sin(a), 0, Math.cos(a)])}) }
  // windows full of goo
  for (const [q, r] of [[-0.95, 0.155], [0.95, 0.12]]) {
    const m = eye(q, r, 0.72, 0)
    s.add('brass', turned([[r * 1.36, -0.05], [r * 1.38, 0.03], [r * 1.28, 0.06], [r * 1.12, 0.066], [r * 0.98, 0.04]], 30), {matrix: m, ...GOLD, smooth: 40})
    s.add('ooze', turned([[r, 0.02], [r * 0.7, 0.05], [0, 0.066]], 22), {matrix: m, ...GOO_TANK})
    s.add('brass', join(Array.from({length: 8}, (_, i) => put(bolt(0.012), [Math.sin((i / 8) * TAU) * r * 1.23, 0.058, Math.cos((i / 8) * TAU) * r * 1.23]))), {matrix: m, ...COPPER, a: '#8a4a24', smooth: 40})
  }
  // it boils over: a thick lip all round, long runs down the front, strings from the foot of the staves
  const run = (q, down, r) => { const p = [], S = SIDE.map(([a, b]) => [a, b]).reverse(); let left = down, last = [0.72, 1.1]; p.push([[Math.sin(q) * 0.69, 1.09, Math.cos(q) * 0.69], r * 1.5]); for (const [R, y] of S) { const l = Math.hypot(R - last[0], y - last[1]), k = Math.min(1, left / l), R1 = last[0] + (R - last[0]) * k, y1 = last[1] + (y - last[1]) * k; p.push([[Math.sin(q) * (R1 + 0.02), y1, Math.cos(q) * (R1 + 0.02)], r * (0.7 + 0.3 * k)]); left -= l; last = [R, y]; if (left <= 0) break } const e = p.at(-1); e[1] = r * 1.25; return p }
  const lip = Array.from({length: 19}, (_, i) => { const a = (i / 18) * TAU; return [[Math.sin(a) * 0.69, 1.09 + 0.015 * Math.sin(i * 5), Math.cos(a) * 0.69], 0.045 + 0.016 * Math.sin(i * 7)] })
  s.add('ooze', melt([lip, ...[[-1.5, 0.35, 0.034], [-0.55, 0.62, 0.036], [-0.3, 0.95, 0.04], [-0.05, 0.7, 0.03], [0.18, 1.08, 0.036], [0.5, 0.5, 0.034], [1.3, 0.75, 0.034], [2.2, 0.6, 0.036], [3.3, 0.8, 0.036], [4.2, 0.5, 0.034]].map(p => run(...p))], {cell: 0.05, blend: 0.05}), {...at, ...GOO})
  s.add('ooze', turned([[0.68, 1.05], [0.5, 1.09], [0, 1.1]], 24), {...at, ...GOO})
  s.add('ooze', melt([string([-0.08, 0.27, 0.56], 0.3, 0.03, {top: 0.024}), string([0.11, 0.3, 0.57], 0.21, 0.021, {top: 0.018})], {cell: 0.02, blend: 0.03}), {...at, ...GOO})
  // the string that sags from the hoop, with drops along it
  const sag = Array.from({length: 12}, (_, i) => { const t = i / 11; return [[1.63 - 0.4 * t, 3.9 - 0.66 * t ** 0.62 + 0.14 * t * t, -2.98 + 0.02 * t], 0.013 + 0.012 * (1 - t) ** 3] })
  s.add('ooze', melt([sag, [[[1.62, 3.88, -2.98], 0.036]], string(sag[5][0], 0.12, 0.024, {top: 0.014}), string(sag[8][0], 0.08, 0.016, {top: 0.012}), string(sag[11][0], 0.22, 0.03, {top: 0.02})], {cell: 0.022, blend: 0.028}), GOO)
}

/** A second kettle, ribbed and warm from below, half hidden in the roof at the right. */
function kettle(s) {
  const m = aim([3.27, 4.5, -4.75], [-0.16, 1, -0.1]), f = {matrix: m, smooth: 40}, ribs = [[0, -0.01], [0.2, -0.02], [0.27, 0.0], [0.33, 0.035]]
  for (let i = 0; i < 4; i++) { const y = 0.05 + i * 0.13, r = 0.4 + 0.045 * i; ribs.push([r, y], [r + 0.05, y + 0.03], [r + 0.055, y + 0.075], [r + 0.02, y + 0.11]) }
  s.add('enamel', turned([...ribs, [0.5, 0.75]], 34), {...f, ...PLUM, a: '#64184e'})
  s.add('brass', turned([[0.2, -0.02], [0.21, -0.045], [0.26, -0.045], [0.35, 0.0], [0.4, 0.04], [0.37, 0.06]], 34), {...f, ...GOLD})
  s.add('lamp', turned([[0, -0.05], [0.12, -0.045], [0.2, -0.03]], 20), {...f, ...SLOT, k: [1.4, 0, 0, 1], smooth: 60})
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; s.add('brass', bolt(0.012), {matrix: m.clone().multiply(aim([Math.sin(a) * 0.31, -0.03, Math.cos(a) * 0.31], [0, -1, 0])), ...COPPER, a: '#8a4a24', smooth: 40}) }
  const sag = [[2.5, 4.62, -4.3], [2.62, 4.38, -4.32], [2.82, 4.3, -4.35], [3.04, 4.31, -4.38], [3.3, 4.45, -4.4], [3.5, 4.8, -4.42]]
  s.add('brass', tube(sag, 0.02, {n: 7, steps: 30}), {...CABLE, smooth: 40})
  s.add('ooze', melt([[[[2.99, 4.31, -4.36], 0.034], [[3.05, 4.33, -4.36], 0.04], [[3.1, 4.33, -4.37], 0.028]], string([3.03, 4.31, -4.34], 0.26, 0.032, {top: 0.03})], {cell: 0.021, blend: 0.03}), GOO)
}

export function build() {
  const s = new Set3('lamps')
  s.part('swing', [LAMPS[0].at[0], LAMPS[0].top, LAMPS[0].at[2]])
  LAMPS.forEach((l, i) => lamp(s, l, i))
  vat(s)
  kettle(s)
  const group = s.finish(), swing = group.getObjectByName('swing')
  return {group, tick: t => { swing.rotation.z = 0.012 * Math.sin(t * 0.9), swing.rotation.x = 0.007 * Math.sin(t * 0.7) }}
}
