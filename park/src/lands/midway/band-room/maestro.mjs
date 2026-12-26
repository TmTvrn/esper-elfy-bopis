// The maestro: a brass music box that conducts. A pink gem for a face, a wizard's hat, a cape with gold thread, a baton with a star.
import {Set3, T, V, block, turned, tube, hull, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {GOLD, RICH, OLD_GOLD, CAPE, TEAL, BONE, BLACK, FRINGE, gemLook, RED} from './looks.mjs'
import {FLOOR, cut, cog, star, hand, toward, bone, joint, sheet, fringe, rivet, brilliant, warpBall, mixP, swing} from './parts.mjs'

export const ready = true
const {sin, cos} = Math
const Z = -3.36
const {at, wide, lathe} = cut(640, 300, 3)
const px = 0.00166 // meters for one step of the cut, about where the maestro stands

export function build() {
  const s = new Set3('maestro'), X = at(640, 1000, Z)[0]
  s.part('head')
  s.part('right')
  s.part('left')

  // the great gear it stands on, and the well in its middle
  s.add('brass', cog(0.77, {teeth: 16, deep: 0.2, rim: 0.62, spokes: 0, tooth: 0.15, bevel: 0.014}).rotateX(-PI / 2), {at: [X, FLOOR, Z], turn: [0, 0.196, 0], ...GOLD})
  s.add('brass', turned([[0.53, 0.19], [0.53, 0.215], [0.5, 0.225], [0.465, 0.2], [0.465, 0.02]], 36), {at: [X, FLOOR, Z], smooth: 30, ...RICH})
  s.add('enamel', turned([[0.47, 0.03], [0, 0.03]], 24), {at: [X, FLOOR, Z], ...BLACK})
  for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; s.add('brass', rivet(0.016).rotateX(-PI / 2), {at: [X + 0.585 * sin(a), FLOOR + 0.2, Z + 0.585 * cos(a)], ...OLD_GOLD}) }

  // the bell of its foot, ribbed and riveted
  const f = FLOOR + 0.03
  s.add('brass', turned([[0.44, f], [0.45, f + 0.02], [0.45, f + 0.17], [0.47, f + 0.19], [0.47, f + 0.22], [0.445, f + 0.235], [0.435, f + 0.33], [0.42, f + 0.345], [0.42, f + 0.365], [0.375, f + 0.385]], 32), {at: [X, 0, Z], smooth: 28, ...GOLD})
  const y0 = f + 0.38, y1 = at(630, 1105, Z)[1]
  s.add('brass', turned([[0.368, y0], [0.3, y0 + 0.14], [0.205, y1]], 32), {at: [X, 0, Z], smooth: 28, ...GOLD, a: '#b87a40'})
  for (let i = 0; i < 12; i++) {
    const a = ((i + 0.5) / 12) * TAU, p = (r, y) => [X + r * sin(a), y, Z + r * cos(a)]
    s.add('brass', tube([p(0.376, y0 - 0.005), p(0.306, y0 + 0.14), p(0.21, y1)], 0.014, {n: 6, steps: 6}), {smooth: 40, ...RICH})
    const b = (i / 12) * TAU
    for (const [r, y] of [[0.36, y0 + 0.035], [0.448, f + 0.285]]) s.add('brass', rivet(0.013).rotateY(b), {at: [X + r * sin(b), y, Z + r * cos(b)], ...RICH})
  }
  s.add('brass', turned([[0.2, y1 - 0.01], [0.215, y1], [0.215, y1 + 0.03], [0.19, y1 + 0.045], [0.19, y1 + 0.1], [0.205, y1 + 0.115], [0.205, y1 + 0.135], [0.17, y1 + 0.15], [0.1, y1 + 0.155]], 28), {at: [X, 0, Z], smooth: 28, ...GOLD})
  for (let i = 0; i < 14; i++) { const b = (i / 14) * TAU; s.add('brass', rivet(0.011).rotateY(b), {at: [X + 0.19 * sin(b), y1 + 0.072, Z + 0.19 * cos(b)], ...RICH}) }
  // the waist: eight thin columns round a dark shaft
  const w0 = y1 + 0.15, w1 = at(640, 955, Z)[1]
  s.add('brass', turned([[0.075, w0], [0.075, w1]], 14), {at: [X, 0, Z], smooth: 40, ...OLD_GOLD, a: '#4a2c1c'})
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; s.add('brass', tube([[X + 0.1 * sin(a), w0, Z + 0.1 * cos(a)], [X + 0.115 * sin(a), (w0 + w1) / 2, Z + 0.115 * cos(a)], [X + 0.14 * sin(a), w1, Z + 0.14 * cos(a)]], 0.017, {n: 6, steps: 6}), {smooth: 40, ...GOLD}) }

  // the chest, one swelling pot of brass
  const cx = at(650, 800, Z)[0], y = v => at(650, v, Z)[1]
  s.add('brass', turned([[0.13, y(962)], [0.2, y(958)], [0.235, y(912)], [0.24, y(900)], [0.2, y(896)], [0.232, y(860)], [0.262, y(810)], [0.262, y(765)], [0.236, y(715)], [0.19, y(680)], [0.14, y(662)], [0.13, y(655)], [0.142, y(650)], [0.142, y(622)], [0.125, y(615)], [0.1, y(600)]], 32), {at: [cx, 0, Z], smooth: 28, ...GOLD})
  for (let i = 0; i < 18; i++) { const b = (i / 18) * TAU; s.add('brass', rivet(0.013).rotateY(b), {at: [cx + 0.222 * sin(b), y(930), Z + 0.222 * cos(b)], ...RICH, a: '#ffd89a'}) }
  for (let i = 0; i < 9; i++) { const b = (i / 9) * TAU; s.add('brass', star(0.022, 0.012, 0.012, 3).rotateY(b), {at: [cx + 0.14 * sin(b), y(637), Z + 0.14 * cos(b)], ...RICH, a: '#ffe0a0'}) }
  // engraved curls and pins on the pot
  const skin = (u, v, out = 0) => { const r = (v < 765 ? 0.262 - ((765 - v) / 85) ** 2 * 0.06 : v > 810 ? 0.262 - ((v - 810) / 86) ** 2 * 0.062 : 0.262) + out, d = (u - 650) * px, a = Math.asin(Math.max(-0.97, Math.min(0.97, d / r))); return [cx + r * sin(a), y(v), Z + r * cos(a)] }
  for (const [u, v, r, way] of [[538, 848, 27, 1], [775, 838, 25, -1], [560, 703, 20, -1], [760, 712, 14, 1]])
    s.add('brass', tube(Array.from({length: 13}, (_, i) => { const a = way * i * 0.62, q = r * (1 - i * 0.055); return skin(u + q * cos(a), v + q * sin(a), 0.002) }), 0.0055, {n: 5, steps: 26}), {smooth: 40, ...RICH})
  for (const [u, v] of [[518, 770], [600, 868], [700, 872], [790, 775], [590, 690], [716, 690]]) s.add('brass', rivet(0.011), {matrix: new T.Matrix4().makeRotationY((u - 650) * px * 3.6).setPosition(...skin(u, v)), ...RICH})
  // its heart
  const h = skin(660, 770)
  s.add('brass', turned([[0.12, -0.05], [0.146, 0], [0.146, 0.025], [0.13, 0.042], [0.108, 0.036], [0.102, 0.0]], 8, {start: PI / 8}).rotateX(PI / 2), {at: h, ...RICH})
  for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * TAU; s.add('brass', rivet(0.012), {at: [h[0] + 0.132 * cos(a), h[1] + 0.132 * sin(a), h[2] + 0.036], ...RICH, a: '#ffdf9a'}) }
  s.add('crystal', turned([[0.104, 0], [0.104, 0.012], [0.055, 0.052], [0, 0.066]], 8).rotateX(PI / 2), {at: [h[0], h[1], h[2] + 0.014], ...gemLook('pink', 0.85)})

  helmet(s)
  cape(s, cx, y)
  arms(s)
  const group = s.finish(), [head, right, left] = ['head', 'right', 'left'].map(n => group.getObjectByName(n)),
    neck = at(630, 610, Z), sr = at(850, 640, Z), sl = at(400, 645, Z)
  return {
    group,
    tick(t) {
      // four beats: down, in, out, up
      const b = t * 1.9
      swing(head, neck, 0.03 * sin(b), 0.09 * sin(b * 0.25), 0.035 * sin(b * 0.5))
      swing(right, sr, 0.05 * sin(b), 0.1 * sin(b * 0.5), 0.11 * sin(b))
      swing(left, sl, 0.04 * sin(b * 0.5), 0, -0.07 * sin(b * 0.5))
    },
  }
}

function helmet(s) {
  const into = 'head', c = at(618, 484, Z), o = {into, smooth: 34, ...GOLD}, zf = Z + 0.17
  s.add('brass', warpBall(0.262, [0, 0, -0.045], [1.02, 0.86, 0.74], 3), {...o, at: c, smooth: 60})
  s.add('brass', turned([[0.15, -0.05], [0.135, 0], [0.12, 0.05]], 20), {...o, at: at(632, 606, Z)})
  // the window: eight-sided, a rolled frame, and in it one large cut gem
  const edge = [[498, 440], [560, 372], [672, 366], [742, 424], [745, 505], [690, 572], [560, 580], [490, 510]], mid = [618, 478],
    P = (k, z) => edge.map(([u, v]) => at(mid[0] + (u - mid[0]) * k, mid[1] + (v - mid[1]) * k, z)),
    quads = (A, B) => { const q = []; for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; q.push(...A[i], ...B[j], ...B[i], ...A[i], ...A[j], ...B[j]) } return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(q, 3)) }
  s.add('brass', quads(P(1.3, zf - 0.13), P(1.2, zf + 0.012)), {into, ...GOLD})
  s.add('brass', quads(P(1.2, zf + 0.012), P(1.07, zf + 0.026)), {into, ...RICH})
  s.add('brass', quads(P(1.07, zf + 0.026), P(0.99, zf - 0.01)), {into, ...RICH})
  const face = [], rim = P(1.0, zf - 0.008), tip = P(0.55, zf + 0.055).map((p, i) => (i % 2 ? p : mixP(p, at(...mid, zf + 0.05), 0.12))), nose = at(612, 462, zf + 0.086)
  for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; face.push(...rim[i], ...tip[i], ...tip[j], ...rim[i], ...tip[j], ...rim[j], ...tip[i], ...nose, ...tip[j]) }
  for (let i = 0; i < face.length; i += 9) for (let k = 0; k < 3; k++) [face[i + 3 + k], face[i + 6 + k]] = [face[i + 6 + k], face[i + 3 + k]]
  s.add('crystal', orient(face), {into, ...gemLook('pink', 0.75), a: '#ff3c8e'})
  // two happy eyes of light
  for (const [u, v, a] of [[560, 470, -0.14], [686, 456, 0.08]])
    s.add('lamp', tube([[-39, 14], [-28, -7], [0, -17], [28, -9], [40, 10]].map(([x, y]) => at(u + x * cos(a) - y * sin(a), v + x * sin(a) + y * cos(a), zf + 0.082)), 0.0105, {n: 8, steps: 18}), {into, smooth: 60, a: '#ffd8f0', c: '#ffffff', k: [1.6]})
  for (const [u, v, d] of [[436, 505, -1], [772, 472, 1]]) {
    const p = at(u, v, Z + 0.02), m = toward(p, [p[0] + d, p[1] + 0.05, p[2] + 0.25])
    s.add('brass', turned([[0.075, -0.05], [0.082, 0], [0.07, 0.02], [0.045, 0.025], [0.04, 0.045], [0, 0.05]], 14), {into, matrix: m, smooth: 34, ...RICH})
  }
  // the hat: leans to the left, its brim lifted in front
  const b = at(586, 402, Z + 0.02), hat = new T.Matrix4().compose(V(b), new T.Quaternion().setFromEuler(new T.Euler(0.13, 0, 0.31)), V(1, 1, 1)), H = {into, matrix: hat}
  s.add('brass', turned([[0.2, -0.012], [0.33, -0.036], [0.392, -0.03], [0.408, -0.008], [0.398, 0.016], [0.36, 0.02], [0.25, 0.03], [0.225, 0.045]], 40), {...H, smooth: 40, ...RICH})
  const cone = turned([[0.234, 0.02], [0.228, 0.05], [0.196, 0.13], [0.155, 0.23], [0.108, 0.33], [0.06, 0.42], [0.02, 0.485], [0, 0.5]], 26)
  const P2 = cone.attributes.position
  for (let i = 0; i < P2.count; i++) { const Y = P2.getY(i), a = Math.atan2(P2.getX(i), P2.getZ(i)), q = 1 + 0.03 * sin(Y * 38 + a * 2) * (Y > 0.06 ? 1 : 0); P2.setXYZ(i, P2.getX(i) * q - 0.16 * Y * Y, Y, P2.getZ(i) * q) }
  s.add('velvet', cone, {...H, smooth: 60, ...CAPE})
  s.add('rope', tube(Array.from({length: 17}, (_, i) => [0.238 * sin((i / 16) * TAU), 0.05, 0.238 * cos((i / 16) * TAU)]), 0.014, {n: 7, steps: 40}), {...H, a: '#d09a40', b: '#5a3008', c: '#ffdf90'})
  s.add('brass', star(0.098, 0.042, 0.03).rotateX(-0.4), {...H, matrix: hat.clone().multiply(new T.Matrix4().makeTranslation(0.012, 0.2, 0.17)), ...RICH})
}
/** Turns every triangle to the front (+z). */
function orient(pos) {
  for (let i = 0; i < pos.length; i += 9) {
    const [a, b, c] = [0, 3, 6].map(k => pos.slice(i + k, i + k + 3)), z = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    if (z < 0) for (let k = 0; k < 3; k++) [pos[i + 3 + k], pos[i + 6 + k]] = [pos[i + 6 + k], pos[i + 3 + k]]
  }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
}

function cape(s, cx, y) {
  const top = y(745), low = y(1180), EDGE = v => 0.86 - 0.22 * v
  // it goes round the back from one front edge to the other
  const p = (u, v, out = 0) => {
    const a = EDGE(v) + u * (TAU - 2 * EDGE(v)), r = 0.42 + 0.37 * v + out + 0.034 * v * cos(u * 11 * TAU) * sin(Math.min(1, u * 9, (1 - u) * 9) * 1.57), lift = 0.1 * Math.max(0, cos(a)) * v
    return [cx + r * sin(-a) * 1.0, top - v * (top - low) + lift * 0.4, Z - 0.05 + r * cos(a) * 0.62]
  }
  s.add('velvet', sheet((u, v) => p(u, v), 120, 14), {smooth: 60, side: 'both', ...CAPE})
  s.add('cloth', fringe(Array.from({length: 49}, (_, i) => p(i / 48, 0.985, 0.004)), 0.085, 0.024), {...FRINGE})
  s.add('rope', tube(Array.from({length: 49}, (_, i) => p(i / 48, 0.985, 0.006)), 0.012, {n: 6, steps: 96}), {a: '#d09a40', b: '#5a3008', c: '#ffdf90'})
  for (const u of [0.004, 0.996]) s.add('brass', tube(Array.from({length: 9}, (_, i) => p(u, i / 8, 0.004)), 0.011, {n: 6, steps: 16}), {smooth: 40, ...RICH})
  for (const u of [0.018, 0.982]) s.add('brass', tube(Array.from({length: 9}, (_, i) => p(u, 0.04 + (i / 8) * 0.92, 0.006)), 0.0045, {n: 5, steps: 16}), {smooth: 40, ...RICH})
  // gold thread: a rising stem with curling fronds, a small star below it
  const thread = (pts, r) => s.add('brass', tube(pts, q => r * (0.35 + 0.65 * sin(PI * Math.min(1, 0.15 + q * 0.85))), {n: 5, steps: pts.length * 4}), {smooth: 50, ...RICH, a: '#f0b450'})
  for (const m of [0, 1]) {
    const q = (u, v) => p(m ? 1 - u : u, v, 0.008)
    thread([q(0.075, 0.88), q(0.068, 0.72), q(0.06, 0.55), q(0.058, 0.38), q(0.05, 0.24)], 0.008)
    for (let i = 0; i < 7; i++) {
      const v = 0.8 - i * 0.082, l = 0.024 - i * 0.0014
      for (const d of [-1, 1]) thread([q(0.068 - i * 0.002, v), q(0.068 + d * l * 0.5 - i * 0.002, v - 0.02), q(0.068 + d * l * 1.2 - i * 0.002, v - 0.075)], 0.013)
    }
    s.add('brass', star(0.034, 0.014, 0.008), {at: q(0.036, 0.9), turn: [0, m ? 0.5 : -0.5, 0.2], ...RICH})
  }
  s.add('brass', turned([[0.2, y(700)], [0.225, y(690)], [0.2, y(676)]], 28), {at: [cx, 0, Z], smooth: 40, ...RICH})
  // shoulders: velvet cushions with a gold welt, and below them a fan of enamel scales with ivory tips
  for (const [u, v, d, tilt] of [[442, 636, -1, 0.12], [790, 624, 1, 0.24]]) {
    const c = at(u, v, Z + 0.04), M = new T.Matrix4().compose(V(c), new T.Quaternion().setFromEuler(new T.Euler(0.24, 0, d * tilt)), V(1, 1, 1))
    s.add('velvet', warpBall(1, [0, 0, 0], [0.168, 0.052, 0.13], 3), {matrix: M, smooth: 60, ...CAPE})
    s.add('brass', tube(Array.from({length: 24}, (_, i) => [0.172 * cos((i / 24) * TAU), -0.012, 0.134 * sin((i / 24) * TAU)]), 0.016, {n: 8, steps: 48, closed: true}), {matrix: M, smooth: 50, ...RICH})
    for (let i = 0; i < 6; i++) {
      const a = -0.5 + i * 0.34, lx = d * (0.13 - i * 0.052), m = M.clone().multiply(new T.Matrix4().compose(V(lx, -0.03, 0.065 + 0.055 * sin((i / 5) * PI)), new T.Quaternion().setFromEuler(new T.Euler(-0.32 + 0.05 * i, 0, d * (0.95 - i * 0.2))), V(1, 1, 1)))
      const L = 0.2 - 0.012 * Math.abs(i - 2)
      s.add('enamel', scale(0.046, L, 0.014), {matrix: m, smooth: 40, ...TEAL, a: '#15585a'})
      s.add('ivory', scale(0.05, L * 0.5, 0.02).translate(0, -L * 0.62, -0.003), {matrix: m, smooth: 40, ...BONE, k: [0.1, 0.35]})
      s.add('brass', tube([[0, -0.01, 0.016], [0, -L * 0.75, 0.02]], 0.0045, {n: 5, straight: true}), {matrix: m, ...RICH})
    }
  }
}
/** A long rounded scale that hangs from 0 down, a little domed. */
function scale(w, long, deep) {
  const f = (u, v) => { const q = v * (1 - 0) , half = w * (v < 0.7 ? 0.72 + 0.4 * v : Math.sqrt(Math.max(0, 1 - ((v - 0.7) / 0.3) ** 2))); return [(u * 2 - 1) * half, -long * q, deep * (1 - (u * 2 - 1) ** 2) + 0.02 * v * v] }
  const front = sheet((u, v) => f(1 - u, v), 8, 10), P = front.attributes.position.array.slice()
  // the same once more from behind
  const back = []
  for (let i = 0; i < P.length; i += 9) for (const k of [0, 6, 3]) back.push(P[i + k], P[i + k + 1], P[i + k + 2] - 0.006)
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([...P, ...back], 3))
}

function arms(s) {
  // left: open, asking for more
  {
    const into = 'left', a = at(400, 648, Z), b = at(318, 648, Z + 0.1), c = at(238, 616, Z + 0.17), d = at(150, 585, Z + 0.24)
    bone(s, a, b, 0.036, 'enamel', TEAL, {into})
    joint(s, b, 0.042, RICH, into)
    cuff(s, b, c, into)
    const palm = toward(c, d, 0).multiply(new T.Matrix4().makeRotationY(-0.35))
    hand(s, 'ivory', palm, 0.145, {pose: 'open', side: -1, into})
  }
  {
    const into = 'right', a = at(848, 634, Z), b = at(930, 575, Z + 0.12), c = at(1022, 487, Z + 0.24), d = at(1062, 432, Z + 0.28)
    bone(s, a, b, 0.036, 'enamel', TEAL, {into})
    joint(s, b, 0.042, RICH, into)
    cuff(s, b, c, into)
    hand(s, 'ivory', toward(c, d, 0.5), 0.125, {pose: 'fist', side: -1, into})
    const e = at(1050, 468, Z + 0.36), f = at(1290, 188, Z + 0.42)
    s.add('wood', tube([e, f], q => 0.016 - 0.006 * q, {n: 10, straight: false, steps: 6}), {into, smooth: 50, a: '#e0b070', b: '#8a5828', c: '#fff0c8', along: 'uv', coat: 0.4})
    const m = toward(e, f)
    s.add('brass', turned([[0.017, 0.12], [0.022, 0.13], [0.022, 0.15], [0.016, 0.16]], 12), {into, matrix: m, ...RICH})
    const q = at(1315, 140, Z + 0.43)
    s.add('lamp', star(0.156, 0.066, 0.045), {into, at: q, turn: [0, -0.15, -0.12], a: '#ffb028', c: '#ffe07a', k: [0.62]})
    s.add('brass', star(0.163, 0.068, 0.03), {into, at: [q[0], q[1], q[2] - 0.012], turn: [0, -0.15, -0.12], ...RICH})
  }
}
/** The red cuff between brass rings, with a pearl button. */
function cuff(s, a, b, into) {
  const m = toward(a, b), L = V(b).distanceTo(V(a))
  s.add('brass', turned([[0.03, 0], [0.034, L * 0.3], [0.05, L * 0.34], [0.05, L * 0.4]], 14), {into, matrix: m, smooth: 34, ...OLD_GOLD})
  s.add('velvet', turned([[0.06, L * 0.36], [0.066, L * 0.42], [0.072, L * 0.86], [0.066, L * 0.9]], 18), {into, matrix: m, smooth: 50, ...CAPE})
  for (const [y, r] of [[0.38, 0.066], [0.9, 0.077]]) s.add('brass', turned([[r * 0.8, L * y - 0.014], [r, L * y - 0.012], [r, L * y + 0.012], [r * 0.6, L * y + 0.016]], 18), {into, matrix: m, smooth: 34, ...RICH})
  s.add('ivory', ball(0.012, 1), {into, matrix: m.clone().multiply(new T.Matrix4().makeTranslation(0.0, L * 0.64, 0.07)), smooth: 60, ...BONE})
  s.add('ivory', turned([[0.05, L * 0.9], [0.046, L * 1.04]], 14), {into, matrix: m, smooth: 40, ...BONE})
}
