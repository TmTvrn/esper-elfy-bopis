// The long cabinet: two rows of fifteen windows. The boxes in them are the piece `editions`. Its back is a stocked shelf (shelves.mjs).
// On top of it stand the vault wheel, a forgotten glove, and what the tiny collectors need: a rope and a ladder.
import {Set3, block, turned, tube, rope, ring, slab, ball, T, PI, TAU} from '../../../style/pbr/kit.mjs'
import * as looks from './looks.mjs'
import {sweep, mold, stud, keyhole, spark, almond} from './parts.mjs'
export const ready = true
const AMBER = {a: '#8a5424', b: '#3a1e0c', c: '#a0662e', wear: 0.1, rough: 0.4, gloss: 0.5} // enamel: warm sides of the windows, which throw the light back
const BRONZE = {smooth: 35, ...looks.BRONZE}
const {NIGHT, RED, CRIMSON, STEEL, TIMBER, BULB} = looks,
  BRASS = {smooth: 35, ...looks.BRASS},
  OLD_BRASS = {smooth: 35, ...looks.OLD_BRASS}
/** Bottom middle of the front of window (column 0..14, row 0 below, 1 above). A window is 0.36 wide, 0.5 high, 0.24 deep. */
export const cell = (column, row) => [-1.3 + 0.4 * column, row ? 1.03 : 0.43, -3.2]

const dim = (c, k) => new T.Color(c).multiplyScalar(k).getStyle()
const PIN = {a: '#ffffff', b: '#8a8088', c: '#ffffff', wear: 0, coat: 0.8, rough: 0.25, tinted: true} // vinyl: enamel pins of all colors in one mesh
const [L, R] = [-1.5, 4.5] // between the two ends

function body(s) {
  const a = [L, 0, 0],
    b = [R, 0, 0]
  // kick plate: foot molding, a scuffed plate in five fields, a rolled cap
  s.add('brass', mold([[-3.4, 0.09], [-3.155, 0.09], [-3.15, 0.1], [-3.152, 0.125], [-3.165, 0.14], [-3.172, 0.15], [-3.172, 0.355], [-3.4, 0.355]], a, b), BRONZE)
  s.add('brass', mold([[-3.4, 0.35], [-3.168, 0.35], [-3.156, 0.362], [-3.15, 0.38], [-3.156, 0.398], [-3.17, 0.41], [-3.2, 0.416], [-3.45, 0.42]], a, b), BRASS)
  // a step along its foot and a bright bead below the cap
  s.add('brass', mold([[-3.2, 0.14], [-3.158, 0.14], [-3.152, 0.15], [-3.152, 0.172], [-3.164, 0.182], [-3.18, 0.186]], a, b), OLD_BRASS)
  s.add('brass', mold([[-3.18, 0.322], [-3.166, 0.324], [-3.16, 0.332], [-3.166, 0.34], [-3.18, 0.342]], a, b), BRASS)
  for (let i = 0; i <= 5; i++) {
    const x = L + 0.03 + (5.94 * i) / 5
    s.add('brass', slab([[-0.032, 0], [0.032, 0], [0.032, 0.21], [-0.032, 0.21]], 0.016, 0.005), {at: [x, 0.145, -3.176], ...OLD_BRASS})
    for (const y of [0.215, 0.295]) s.add('brass', stud(0.011, 0.007), {at: [x, y, -3.161], turn: [PI / 2, 0, 0], ...BRASS})
    if (i < 5 && i % 2) for (const [u, v, l, w] of [[0.2, 0.05, 0.16, 0.05], [0.7, 0.09, 0.22, -0.12]]) s.add('steel', slab([[-l / 2, 0], [0, -0.0016], [l / 2, 0], [0, 0.0016]], 0.0008, 0.0002), {at: [x + u, 0.17 + v, -3.1715], turn: [0, 0, w], ...STEEL}) // where carts have scraped it
  }
  // rails: a dark brass body with a bright lip above and below
  for (const [y, h] of [[0.925, 0.1], [1.53, 0.085]]) {
    s.add('brass', mold([[-3.43, y], [-3.19, y], [-3.176, y + 0.012], [-3.176, y + h - 0.012], [-3.19, y + h], [-3.43, y + h]], a, b), BRONZE)
    s.add('brass', mold([[-3.18, y + h / 2 - 0.004], [-3.172, y + h / 2 - 0.003], [-3.172, y + h / 2 + 0.003], [-3.18, y + h / 2 + 0.004]], a, b), OLD_BRASS)
    for (const q of [y + 0.012, y + h - 0.012]) s.add('brass', mold([[-3.18, q - 0.008], [-3.17, q - 0.007], [-3.165, q], [-3.17, q + 0.007], [-3.18, q + 0.008]], a, b), BRASS)
  }
  // the top: a black board with a round nose, brass under it and a brass line let into it
  s.add('enamel', mold([[-4.1, 1.612], [-3.172, 1.612], [-3.158, 1.622], [-3.149, 1.642], [-3.149, 1.668], [-3.158, 1.688], [-3.172, 1.698], [-4.1, 1.7]], a, b), {smooth: 35, ...NIGHT})
  s.add('brass', mold([[-3.2, 1.604], [-3.162, 1.604], [-3.152, 1.612], [-3.162, 1.622], [-3.2, 1.622]], a, b), BRASS)
  for (const z of [-3.24, -4.02]) s.add('brass', mold([[-0.006, -0.01], [0.006, -0.01], [0.006, 0.0012], [-0.006, 0.0012]], [L + 0.1, 1.7, z], [R - 0.1, 1.7, z]), BRASS)
  // windows: lining, posts, floor, a brass frame with cut corners, a strip of light
  s.add('enamel', block(6, 1.2, 0.01, 0.002), {at: [1.5, 1.0, -3.434], ...NIGHT, rough: 0.62, coat: 0.2})
  s.add('enamel', block(6, 0.02, 0.24, 0.003), {at: [1.5, 0.42, -3.31], ...AMBER})
  for (let c = 0; c <= 15; c++) for (const y of [0.675, 1.28]) s.add('enamel', block(0.036, 0.51, 0.235, 0.006), {at: [-1.5 + 0.4 * c + (c ? (c > 14 ? -0.018 : 0) : 0.018), y, -3.312], ...NIGHT})
  for (let c = 0; c < 15; c++) for (const r of [0, 1]) {
    const [x, y, z] = cell(c, r),
      [w, h, k] = [0.183, 0.497, 0.035]
    s.add('brass', slab([[-w, 0], [w, 0], [w, h], [-w, h]], 0.012, 0.003, {holes: [[[-w + 0.009, 0.008], [-w + 0.009, h - 0.009 - k], [-w + 0.009 + k, h - 0.009], [w - 0.009 - k, h - 0.009], [w - 0.009, h - 0.009 - k], [w - 0.009, 0.008]]]}), {at: [x, y, z + 0.008], ...BRASS})
    s.add('brass', block(0.17, 0.012, 0.05, 0.004), {at: [x, y + h - 0.008, z - 0.03], ...OLD_BRASS})
    s.add('lamp', block(0.17, 0.016, 0.03, 0.005), {at: [x, y + h - 0.016, z - 0.03], ...BULB, k: [0.7]})
  }
}
/** One end: a cheek that leans out toward the foot, a cast shoulder over the top corner, a foot, and a panel with a keyhole. */
function end(s, q) {
  const X = q < 0 ? L : R,
    x = v => X + q * v,
    frames = (z0, z1) => [z0, z1].map(z => ({at: [0, 0, z], u: [1, 0, 0], v: [0, 1, 0]})),
    lean = y => 0.165 - (0.055 * (y - 0.09)) / 1.6,
    arc = (e, y0) => Array.from({length: 6}, (_, i) => [x(lean(1.6) + e - 0.1 + 0.1 * Math.cos((i / 5) * (PI / 2))), y0 + 0.1 * Math.sin((i / 5) * (PI / 2))])
  s.add('brass', sweep([[x(-0.004), 0.09], [x(lean(0.09)), 0.09], [x(lean(1.6)), 1.6], ...arc(0, 1.6).slice(1), [x(-0.004), 1.7]], frames(-3.146, -4.11)), BRONZE)
  // shoulder: thicker, in front and behind
  for (const [z0, z1] of [[-3.128, -3.36], [-3.93, -4.125]]) {
    s.add('brass', sweep([[x(-0.03), 1.44], [x(lean(1.44) + 0.012), 1.42], [x(lean(1.6) + 0.018), 1.61], ...arc(0.018, 1.618).slice(1), [x(-0.03), 1.718]], frames(z0, z1)), OLD_BRASS)
    s.add('brass', sweep([[x(-0.036), 1.425], [x(lean(1.4) + 0.02), 1.4], [x(lean(1.4) + 0.026), 1.412], [x(lean(1.44) + 0.022), 1.44], [x(-0.036), 1.452]], frames(z0 + 0.006, z1 - 0.006)), BRASS)
  }
  // a raised field with a spark on the front of the shoulder
  s.add('brass', slab([[-0.052, 0], [0.052, 0], [0.052, 0.15], [0.02, 0.19], [-0.052, 0.19]].map(([u, v]) => [q * u, v]), 0.012, 0.005, {holes: [[[-0.04, 0.012], [0.04, 0.012], [0.04, 0.145], [0.014, 0.177], [-0.04, 0.177]].map(([u, v]) => [q * u, v])]}), {at: [x(0.062), 1.475, -3.13], ...BRASS})
  s.add('brass', spark(0.045, 0.012), {at: [x(0.058), 1.565, -3.128], ...BRASS})
  s.add('brass', sweep([[x(-0.02), 0.088], [x(0.188), 0.088], [x(0.188), 0.13], [x(0.18), 0.36], [x(0.172), 0.385], [x(-0.02), 0.385]], frames(-3.132, -4.12)), BRONZE)
  s.add('brass', sweep([[x(-0.024), 0.375], [x(0.186), 0.375], [x(0.192), 0.39], [x(0.18), 0.408], [x(-0.024), 0.41]], frames(-3.126, -4.122)), BRASS)
  // a groove and rivets on the front of the cheek
  const lie = {at: [x(0.068), 0.46, -3.15], turn: [0, 0, q * 0.034]}
  s.add('brass', slab([[-0.052, 0], [0.052, 0], [0.052, 0.92], [-0.052, 0.92]], 0.022, 0.007, {holes: [[[-0.03, 0.026], [-0.03, 0.894], [0.03, 0.894], [0.03, 0.026]]]}), {...lie, ...BRASS})
  s.add('enamel', slab([[-0.031, 0.025], [0.031, 0.025], [0.031, 0.895], [-0.031, 0.895]], 0.006, 0.001), {...lie, ...NIGHT})
  for (const y of [0.5, 0.91, 1.32]) s.add('brass', spark(0.026, 0.01), {at: [x(0.068 - (y - 0.91) * 0.034), y, -3.143], ...BRASS})
  for (const [y, z] of [[1.47, -3.124], [0.2, -3.13], [0.3, -3.13]]) for (const u of [0.02, 0.12]) s.add('brass', stud(0.01, 0.006), {at: [x(u), y, z], turn: [PI / 2, 0, 0], ...OLD_BRASS})
  // the side panel
  const face = {turn: [0, (q * PI) / 2, 0]},
    side = (v, y, z) => [x(lean(y) + v), y, z]
  s.add('enamel', slab([[-0.36, -0.42], [0.36, -0.42], [0.36, 0.34], [0.28, 0.42], [-0.28, 0.42], [-0.36, 0.34]], 0.02, 0.006), {at: side(-0.01, 0.9, -3.63), ...face, ...NIGHT})
  s.add('brass', slab([[-0.38, -0.44], [0.38, -0.44], [0.38, 0.35], [0.29, 0.44], [-0.29, 0.44], [-0.38, 0.35]], 0.022, 0.007, {holes: [[[-0.35, -0.41], [-0.35, 0.335], [-0.275, 0.41], [0.275, 0.41], [0.35, 0.335], [0.35, -0.41]]]}), {at: side(-0.004, 0.9, -3.63), ...face, ...BRASS})
  s.add('brass', spark(0.2, 0.014), {at: side(0.008, 0.9, -3.63), ...face, ...OLD_BRASS})
  s.add('enamel', slab(keyhole(0.09), 0.006, 0.002), {at: side(0.02, 0.9, -3.63), ...face, ...NIGHT})
}
function medal(s, x, y, i) {
  const front = y > 1.4 ? 0.026 : 0, // the upper ones ride on the nose of the board
    at = z => [x, y, z + front]
  if (front) s.add('brass', turned([[0.05, -0.03], [0.05, 0.002], [0, 0.002]], 12), {at: at(-3.176), turn: [PI / 2, 0, 0], ...OLD_BRASS})
  s.add('brass', turned([[0.076, 0], [0.078, 0.014], [0.07, 0.026], [0.062, 0.022], [0.058, 0.012], [0, 0.012]], 20), {at: at(-3.176), turn: [PI / 2, 0, 0], ...BRASS})
  s.add('enamel', turned([[0.057, 0.013], [0.054, 0.017], [0, 0.017]], 16), {at: at(-3.176), turn: [PI / 2, 0, 0], smooth: 35, ...NIGHT})
  // a key bow over a keyhole, and where keys have missed it
  s.add('brass', ring(0.0165, 0.0055, {n: 12, m: 5}), {at: [x, y + 0.017, -3.157 + front], ...BRASS})
  s.add('brass', slab([[-0.006, 0.004], [0.006, 0.004], [0.007, -0.022], [0.016, -0.04], [-0.016, -0.04], [-0.007, -0.022]], 0.008, 0.002), {at: at(-3.161), ...BRASS})
  for (const [u, v, a] of [[0.028, -0.012, 0.7], [-0.03, -0.004, -0.5 - 0.3 * (i % 3)]]) s.add('steel', slab([[-0.012, 0], [0, -0.0009], [0.012, 0], [0, 0.0009]], 0.0008, 0.0002), {at: [x + u, y + v, -3.1584 + front], turn: [0, 0, a + i], ...STEEL})
}
function wheel(s) {
  const [X, Y, Z] = [1.6, 2.15, -3.55]
  // the bearing on the board
  s.add('brass', block(0.62, 0.05, 0.3, 0.014), {at: [X, 1.722, Z - 0.1], ...OLD_BRASS})
  s.add('brass', slab([[-0.24, 0], [0.24, 0], [0.2, 0.06], [0.12, 0.14], [0.1, 0.36], [0.13, 0.42], [0.09, 0.53], [-0.09, 0.53], [-0.13, 0.42], [-0.1, 0.36], [-0.12, 0.14], [-0.2, 0.06]], 0.11, 0.02), {at: [X, 1.74, Z - 0.2], ...OLD_BRASS})
  for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) s.add('brass', stud(0.022, 0.016), {at: [X + i * 0.27, 1.747, Z - 0.1 + j * 0.11], ...BRASS})
  s.add('brass', turned([[0.06, 0], [0.06, 0.06], [0.07, 0.07], [0.07, 0.1], [0, 0.1]], 14), {at: [X, Y, Z - 0.17], turn: [-PI / 2, 0, 0], smooth: 35, ...BRASS})
  s.add('enamel', turned([[0.29, 0], [0.3, 0.012], [0.28, 0.024], [0, 0.03]], 28), {at: [X, Y, Z - 0.075], turn: [PI / 2, 0, 0], smooth: 35, ...NIGHT})
  s.add('brass', turned([[0.29, 0], [0.3, 0.012], [0.12, 0.03], [0.1, 0.05], [0, 0.05]].map(([r, y]) => [r, y]), 28), {at: [X, Y, Z - 0.07], turn: [-PI / 2, 0, 0], ...OLD_BRASS})
  // the lock seen from the shopping aisle: a red cover under eight ribs, bolts round the edge
  s.add('enamel', turned([[0.262, 0], [0.262, 0.022], [0.12, 0.05], [0, 0.052]], 28), {at: [X, Y, Z - 0.072], turn: [-PI / 2, 0, 0], smooth: 35, ...RED})
  s.add('brass', ring(0.27, 0.014, {n: 28, m: 6}), {at: [X, Y, Z - 0.088], ...BRASS})
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + PI / 8,
      p = (r, z) => [X + r * Math.cos(a), Y + r * Math.sin(a), Z - z]
    s.add('brass', tube([p(0.1, 0.126), p(0.262, 0.094)], 0.013, {n: 6, straight: true}), BRASS)
    s.add('brass', stud(0.016, 0.012), {at: p(0.285, 0.086), turn: [-PI / 2, 0, 0], ...BRASS})
  }
  // the wheel itself
  const g = s.part('wheel', [X, Y, Z]),
    o = {into: 'wheel'},
    front = {...o, turn: [PI / 2, 0, 0]},
    hoop = (outline, n = 40) => sweep(outline, Array.from({length: n}, (_, i) => {
      const a = (i / n) * TAU
      return {at: [0, 0, 0], u: [Math.cos(a), Math.sin(a), 0], v: [0, 0, 1]}
    }), {closed: true})
  s.add('brass', hoop([[0.268, -0.03], [0.285, -0.045], [0.35, -0.045], [0.375, -0.02], [0.378, 0.02], [0.36, 0.04], [0.345, 0.046], [0.335, 0.034], [0.29, 0.034], [0.282, 0.048], [0.27, 0.046], [0.262, 0.03]]), {...o, ...OLD_BRASS})
  for (const [r, d] of [[0.279, 0.047], [0.35, 0.044]]) s.add('brass', ring(r, 0.009, {n: 40, m: 5}), {...o, at: [0, 0, d], ...BRASS})
  s.add('enamel', hoop([[0.222, -0.02], [0.268, -0.02], [0.268, 0.026], [0.258, 0.034], [0.232, 0.034], [0.222, 0.024]], 32), {...o, smooth: 35, ...RED})
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + PI / 8,
      along = {...o, turn: [0, 0, a - PI / 2]}
    s.add('enamel', tube([[0, 0.07, 0.01], [0, 0.23, 0.005]], t => 0.021 - 0.006 * t, {n: 7, straight: true}), {...along, smooth: 50, ...RED})
    s.add('brass', turned([[0.034, 0.366], [0.034, 0.382], [0.02, 0.39], [0.017, 0.402], [0.026, 0.41], [0.037, 0.428], [0.038, 0.444], [0.028, 0.462], [0.012, 0.471], [0, 0.472]], 9), {...along, ...BRASS})
  }
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * TAU,
      long = i % 4 ? 0.011 : 0.02
    s.add('enamel', slab([[-0.0025, -long], [0.0025, -long], [0.0025, long], [-0.0025, long]], 0.002, 0.0004), {...o, at: [0.312 * Math.cos(a), 0.312 * Math.sin(a), 0.0335], turn: [0, 0, a - PI / 2], ...NIGHT})
  }
  s.add('brass', turned([[0.105, -0.03], [0.112, 0.01], [0.105, 0.032], [0.086, 0.036], [0.08, 0.05], [0.066, 0.06], [0, 0.062]], 20), {...front, ...BRASS})
  s.add('enamel', slab(keyhole(0.075), 0.004, 0.001), {...o, at: [0, 0, 0.061], ...NIGHT})
  return g
}
/** The glove of a collector: three fingers and a thumb, laid over the edge and forgotten. */
function glove(s, x) {
  const look = {a: '#f1ebdf', b: '#a89c94', c: '#ffffff', k: [420], wear: 0.1, smooth: 60},
    oval = (w, h, n = 10) => Array.from({length: n}, (_, i) => [w * Math.cos((i / n) * TAU), h * Math.sin((i / n) * TAU)]),
    // the palm: over the board, round the nose, down
    spine = [[1.712, -3.44, 0.052, 0.02], [1.728, -3.4, 0.066, 0.026], [1.73, -3.33, 0.062, 0.022], [1.735, -3.26, 0.078, 0.026], [1.732, -3.19, 0.084, 0.027], [1.712, -3.14, 0.084, 0.026], [1.672, -3.115, 0.08, 0.024], [1.635, -3.112, 0.074, 0.02]],
    frames = spine.map(([y, z, w, h], i) => {
      const p = spine[Math.max(0, i - 1)],
        q = spine[Math.min(spine.length - 1, i + 1)],
        l = Math.hypot(q[0] - p[0], q[1] - p[1])
      return {at: [x + 0.012 * i - 0.03, y, z], u: [w, 0, 0], v: [0, ((q[1] - p[1]) / l) * h, (-(q[0] - p[0]) / l) * h]}
    })
  s.add('cloth', sweep(oval(1, 1, 12), frames), look)
  const finger = (pts, r) => s.add('cloth', tube(pts, t => r * (t > 0.99 ? 0.35 : t > 0.88 ? 0.8 : 1 - 0.12 * t), {n: 8, steps: 8}), look)
  finger([[x - 0.002, 1.68, -3.112], [x - 0.004, 1.61, -3.1], [x - 0.012, 1.55, -3.098], [x - 0.012, 1.507, -3.108]], 0.0235)
  finger([[x + 0.052, 1.68, -3.112], [x + 0.056, 1.6, -3.098], [x + 0.058, 1.54, -3.095], [x + 0.062, 1.488, -3.104]], 0.0245)
  finger([[x + 0.1, 1.68, -3.115], [x + 0.108, 1.61, -3.102], [x + 0.116, 1.55, -3.1], [x + 0.126, 1.512, -3.11]], 0.0225)
  finger([[x - 0.05, 1.732, -3.24], [x - 0.095, 1.73, -3.18], [x - 0.112, 1.705, -3.135], [x - 0.112, 1.655, -3.118]], 0.0225)
  s.add('cloth', sweep(oval(0.011, 0.011, 6), Array.from({length: 18}, (_, i) => {
    const a = (i / 18) * TAU,
      [c, d] = [Math.cos(a), Math.sin(a)]
    return {at: [x - 0.03 + 0.056 * c, 1.7225 + 0.0165 * d, -3.44], u: [c * 0.8, d, 0], v: [0, 0, 1]}
  }), {closed: true}), look)
  s.add('brass', spark(0.036, 0.004), {at: [x + 0.018, 1.7595, -3.215], turn: [-PI / 2, 0.3, 0], ...BRASS})
  for (const q of [-1, 0, 1]) s.add('cloth', tube([[x + 0.02 + q * 0.034, 1.7605 - Math.abs(q) * 0.004, -3.27], [x + 0.026 + q * 0.036, 1.7595 - Math.abs(q) * 0.004, -3.17]], 0.0035, {n: 4, straight: true}), look)
}
/** The ladder in the picture, for a collector of thirty centimeters. */
function ladder(s, [x, y, z], k) {
  const at = (u, v, w) => [x + u * k, y + v * k, z + w * k],
    leg = (pts, r = 0.02) => s.add('brass', tube(pts.map(p => at(...p)), r * k, {n: 7}), {...BRASS, smooth: 50}),
    front = v => 0.34 - 0.36 * v // how far toward the guest the front legs stand at this height
  leg([[-0.27, 0.06, front(0.06)], [-0.25, 0.5, front(0.5)], [-0.23, 0.9, front(0.9)], [-0.2, 1.0, front(1.0) - 0.01], [0, 1.02, front(1.02)], [0.2, 1.0, front(1.0) - 0.01], [0.23, 0.9, front(0.9)], [0.25, 0.5, front(0.5)], [0.27, 0.06, front(0.06)]], 0.024)
  for (const q of [-1, 1]) {
    leg([[q * 0.26, 0.06, -0.36], [q * 0.235, 0.5, -0.2], [q * 0.22, 0.8, -0.06]], 0.02)
    s.add('brass', tube([at(q * 0.255, 0.24, front(0.24)), at(q * 0.25, 0.24, -0.29)], 0.012 * k, {n: 5, straight: true}), {...BRASS, smooth: 50})
    for (const w of [front(0.06), -0.36]) {
      s.add('steel', turned([[0, -0.02], [0.046, -0.02], [0.056, -0.012], [0.056, 0.012], [0.046, 0.02], [0, 0.02]].map(p => p.map(c => c * k)), 12), {at: at(q * 0.27, 0.056, w), turn: [0, 0, PI / 2], ...STEEL, smooth: 35})
      s.add('brass', block(0.06 * k, 0.07 * k, 0.09 * k, 0.006), {at: at(q * 0.27, 0.11, w), ...OLD_BRASS})
    }
  }
  ;[[0.28, 0.56, 0.2], [0.54, 0.52, 0.18], [0.8, 0.46, 0.2]].forEach(([h, w, d]) => {
    s.add('brass', block(w * k, 0.04 * k, d * k, 0.005), {at: at(0, h - 0.02, front(h) - d / 2 + 0.03), ...OLD_BRASS})
    s.add('velvet', block((w - 0.05) * k, 0.035 * k, (d - 0.02) * k, 0.006), {at: at(0, h + 0.015, front(h) - d / 2 + 0.03), ...CRIMSON})
  })
  s.add('brass', spark(0.05 * k, 0.006), {at: at(0, 1.02, front(1.02) + 0.03), ...BRASS})
}
function littleRope(s) {
  const z = -3.36,
    xs = [-1.2, -0.62, -0.02, 0.6]
  xs.forEach((x, i) => {
    s.add('brass', turned([[0.034, 0], [0.034, 0.006], [0.026, 0.012], [0.01, 0.02], [0.007, 0.026], [0.007, 0.094], [0.012, 0.098], [0.012, 0.103], [0.006, 0.106], [0.013, 0.115], [0.0135, 0.121], [0.008, 0.13], [0, 0.132]], 12), {at: [x, 1.7, z], ...BRASS})
    if (i) s.add('velvet', rope([xs[i - 1] + 0.012, 1.798, z], [x - 0.012, 1.798, z], 0.055, 0.0075, {n: 6, steps: 12}), {...CRIMSON, smooth: 50})
  })
}
/** The pins of the collection, small enamel plates on a low rail along the back of the board. From the front they stand right below the gallery. */
function pins(s) {
  const z = -4.035,
    y = 1.7,
    colors = ['#c82838', '#1c9c8c', '#7a3cc8', '#e0962c', '#2c50c0', '#7ca41c', '#c84a9c'],
    signs = [
      Array.from({length: 8}, (_, i) => [(i % 2 ? 0.012 : 0.03) * Math.sin((i / 8) * TAU), (i % 2 ? 0.012 : 0.03) * Math.cos((i / 8) * TAU)]),
      almond(0.056, 0.036, 5),
      keyhole(0.05, 8),
      [[-0.024, -0.02], [0.024, -0.02], [0, 0.026]],
    ]
  s.add('brass', mold([[-0.03, 0], [0.03, 0], [0.034, 0.006], [0.028, 0.018], [-0.03, 0.02]], [L - 0.1, y, z], [R + 0.1, y, z]), OLD_BRASS)
  s.add('enamel', block(R - L + 0.2, 0.205, 0.012, 0.003), {at: [1.5, y + 0.1175, z - 0.012], ...NIGHT})
  s.add('brass', mold([[-0.024, 0], [0.012, 0], [0.018, 0.007], [0.012, 0.014], [-0.024, 0.014]], [L - 0.1, y + 0.215, z], [R + 0.1, y + 0.215, z]), BRASS)
  s.add('brass', mold([[-0.02, 0], [0.008, 0], [0.013, 0.006], [0.008, 0.012], [-0.02, 0.012]], [L - 0.1, y + 0.05, z], [R + 0.1, y + 0.05, z]), OLD_BRASS)
  let i = 0
  for (let x = L - 0.03; x < R + 0.06; x += 0.1165, i++) {
    if (i % 8 === 7) {
      s.add('brass', block(0.03, 0.215, 0.03, 0.005), {at: [x, y + 0.1175, z], ...BRASS})
      continue
    }
    if (i === 20 || i % 8 === 3 + ((i >> 3) % 3)) continue // one is on loan
    const lean = i === 11 ? 0.2 : 0,
      o = {turn: [0, 0, lean]},
      c = (i * 5 + (i >> 2)) % 7,
      frame = [[-0.052, -0.052], [0.052, -0.052], [0.052, 0.052], [-0.052, 0.052]]
    s.add('brass', slab(frame, 0.01, 0.003), {at: [x, y + 0.137, z - 0.004], ...o, ...BRASS})
    s.add('vinyl', slab(frame.map(p => p.map(v => v * 0.84)), 0.003, 0.0008), {at: [x, y + 0.137, z + 0.0055], ...o, ...PIN, tint: dim(colors[c], 0.26)})
    s.add('vinyl', slab(signs[(i * 3 + (i >> 1)) % 4], 0.003, 0.0008), {at: [x, y + 0.137, z + 0.0082], ...o, size: [1.08, 1.08, 1], ...PIN, tint: dim('#e8b45c', 0.45)})
  }
}
function sticker(s, [x, y, z]) {
  const star = (r, thin = 0.5) => Array.from({length: 10}, (_, i) => [(i % 2 ? r * thin : r) * Math.sin((i / 10) * TAU), (i % 2 ? r * thin : r) * Math.cos((i / 10) * TAU)]),
    tail = (y0, y1, l) => [[0.03, y0], [0.09, y0 + 0.02], [l, y0 + 0.03], [l - 0.012, (y0 + y1) / 2 + 0.031], [l + 0.004, y1 + 0.03], [0.09, y1 + 0.02], [0.03, y1]],
    o = {turn: [0, 0, 0.12], size: [1.45, 1.45, 1], wear: 0.15}
  s.add('paper', slab(star(0.068, 0.56), 0.0012, 0.0003), {at: [x, y, z], ...o, a: '#fff8e8'})
  s.add('paper', slab(tail(-0.036, 0.04, 0.186), 0.0012, 0.0003), {at: [x, y, z], ...o, a: '#fff8e8'})
  s.add('paper', slab(star(0.054), 0.0012, 0.0003), {at: [x, y, z + 0.0014], ...o, a: '#ffa030'})
  ;[['#ffa030', -0.027], ['#6f86f0', -0.007], ['#ffa030', 0.013]].forEach(([a, v]) => s.add('paper', slab(tail(v, v + 0.015, 0.172), 0.001, 0.0002), {at: [x, y, z + 0.0012], ...o, a}))
}

export function build() {
  const s = new Set3('case')
  body(s)
  for (const q of [-1, 1]) end(s, q)
  for (let n = -3; n <= 3; n++) medal(s, 1.5 + 0.823 * n, 1.562, n + 3)
  for (let n = -3; n < 3; n++) medal(s, 1.5 + 0.823 * (n + 0.5), 0.975, n + 10)
  const turning = wheel(s)
  glove(s, 2.9)
  ladder(s, [3.9, 1.7, -3.62], 0.48)
  littleRope(s)
  pins(s)
  sticker(s, [2.94, 0.265, -3.1715])
  return {
    group: s.finish(),
    // every twenty seconds somebody inside tries the lock: three degrees, and it settles
    tick: t => {
      const u = (t + 17) % 20
      turning.rotation.z = u < 4 ? 0.052 * Math.exp(-u * 1.1) * Math.sin(u * 5.2) : 0
    },
  }
}
