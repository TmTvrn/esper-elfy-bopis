// Four wind-up players: the teal one keeps the fountain, the red one plays the pad, the one with the green visor the drums, the dark blue one the horn.
import {Set3, T, V, block, turned, tube, hull, ball, slab, PI, TAU} from '../../../style/pbr/kit.mjs'
import {GOLD, RICH, OLD_GOLD, IRON, TEAL, RED, NAVY, ORCHID, BLACK, BONE, BULB, gemLook} from './looks.mjs'
import {FLOOR, cut, cog, star, hand, toward, bone, joint, rivet, warpBall, windKey, spring, swing, sheet} from './parts.mjs'

export const ready = true
const {sin, cos} = Math
const B = cut(60, 400, 3), C = cut(900, 440, 3)

/** Places on the front of a round head: c its middle, r its half sizes, p steps to the side and up from -1 to 1. */
const onHead = (c, r, [x, y], out = 0) => { const far = Math.hypot(x, y) / 0.94; if (far > 1) (x /= far), (y /= far); const k = Math.sqrt(Math.max(0.02, 1 - x * x - y * y)); return new T.Matrix4().compose(V(c[0] + r[0] * x, c[1] + r[1] * y, c[2] + r[2] * k + out), new T.Quaternion().setFromEuler(new T.Euler(-Math.asin(y) * 0.75, Math.asin(x) * 0.8, 0, 'YXZ')), V(1, 1, 1)) }

/** A button eye with a cross stitched into it. */
function buttonEye(s, m, r, into, cross = 0.785) {
  s.add('brass', turned([[r * 0.7, -r * 0.5], [r, -r * 0.3], [r * 1.02, r * 0.1], [r * 0.9, r * 0.26], [r * 0.74, r * 0.22], [r * 0.7, r * 0.06]], 24).rotateX(PI / 2), {matrix: m, into, smooth: 40, ...RICH})
  s.add('enamel', turned([[r * 0.72, r * 0.06], [r * 0.4, r * 0.14], [0, r * 0.16]], 20).rotateX(PI / 2), {matrix: m, into, smooth: 50, ...BLACK, a: '#1c120c'})
  for (const d of [-1, 1]) s.add('lamp', block(r * 0.92, r * 0.16, r * 0.1, r * 0.03), {matrix: m.clone().multiply(new T.Matrix4().makeRotationZ(d * cross).setPosition(0, 0, r * 0.17)), into, a: '#ffc040', c: '#ffe9a0', k: [0.7]})
}
/** A grin: a dark slot with a brass lip and a row of ivory pegs. spots: its middle line on the head, from left to right. f(x, y) gives the frame there. */
function grin(s, f, line, h, into, teeth = 7) {
  const c = new T.CatmullRomCurve3(line.map(([x, y]) => V(x, y, 0))), N = 18, P = (t, k, out) => { const p = c.getPointAt(t), w = h * Math.sin(PI * (0.08 + 0.84 * t)) ** 0.55; return V(0, 0, out).applyMatrix4(f(p.x, p.y + k * w)).toArray() }
  s.add('enamel', sheet((u, v) => P(u, 1 - 2 * v, 0.004), N, 4), {into, ...BLACK, a: '#180408', side: 'both'})
  const loop = [...Array.from({length: 13}, (_, i) => P(i / 12, 1, 0.006)), ...Array.from({length: 13}, (_, i) => P(1 - i / 12, -1, 0.006))]
  s.add('brass', tube(loop, 0.0055, {n: 6, steps: 60, closed: true}), {into, smooth: 50, ...RICH})
  for (let i = 0; i < teeth; i++) {
    const t = (i + 0.5) / teeth, p = c.getPointAt(t), q = P(t, 0, 0.007), m = f(p.x, p.y).setPosition(...q)
    const a = V(P(Math.min(1, t + 0.4 / teeth), 0, 0)), b = V(P(Math.max(0, t - 0.4 / teeth), 0, 0)), w = a.distanceTo(b)
    const top = V(P(t, 0.62, 0)), low = V(P(t, -0.62, 0))
    s.add('ivory', block(w * 0.9, top.distanceTo(low), 0.012, 0.003), {matrix: m, into, turn: [0, 0, Math.atan2(a.y - b.y, a.x - b.x)], ...BONE, k: [0.3, 0.4]})

  }
}
const boot = (s, p, look, turn = 0, k = 1) => {
  const m = new T.Matrix4().compose(V(p), new T.Quaternion().setFromEuler(new T.Euler(0, turn, 0)), V(k, k, k))
  const shoe = warpBall(0.1, [0, 0.062, 0.05], [0.95, 0.78, 1.45], 3), P = shoe.attributes.position
  for (let i = 0; i < P.count; i++) if (P.getY(i) < 0.02) P.setY(i, 0.02)
  s.add('enamel', shoe, {matrix: m, smooth: 40, ...look, wear: 0.5})
  s.add('enamel', turned([[0.062, 0.06], [0.066, 0.13], [0.058, 0.15]], 14), {matrix: m, smooth: 40, ...look})
  s.add('brass', turned([[0.056, 0.145], [0.072, 0.15], [0.072, 0.172], [0.05, 0.178]], 14), {matrix: m, smooth: 30, ...RICH})
  s.add('enamel', block(0.175, 0.026, 0.28, 0.008), {matrix: m, at: [0, 0.013, 0.045], ...BLACK})
}
/** The pieces every player shares. head, body: parts that move. */
function neck(s, a, b, r = 0.035) {
  const m = toward(a, b), L = V(b).distanceTo(V(a))
  s.add('steel', spring(r, L, r * 0.2, 5), {matrix: m, smooth: 60, ...IRON, a: '#8a7a70'})
  s.add('brass', tube([a, b], r * 0.45, {n: 8, straight: true}), {...OLD_GOLD})
}
const cap = (s, p, r, dir, into) => s.add('brass', turned([[r * 0.8, -r * 0.35], [r, -r * 0.2], [r * 0.98, r * 0.15], [r * 0.7, r * 0.62], [r * 0.3, r * 0.8], [0, r * 0.84]], 16), {into, matrix: toward(p, p.map((v, i) => v + dir[i])), smooth: 50, ...RICH})
/** A flared coat of enamel. rows: [half width, height], from the foot up; deep: how thick it is against its width. */
const coat = (s, x, z, rows, deep, look, wider = 1.14, n = 22) => s.add('enamel', turned(rows.map(([r, y]) => [r * wider, y]), n).scale(1, 1, deep), {at: [x, 0, z], smooth: 34, ...look, wear: 0.5})
const stand = (s, x, z, R, turn = 0) => {
  s.add('brass', cog(R, {teeth: 16, deep: 0.05, spokes: 0, rim: 0, tooth: 0.12}).rotateX(-PI / 2), {at: [x, FLOOR, z], turn: [0, turn, 0], ...OLD_GOLD, a: '#a87038'})
  s.add('brass', turned([[R * 0.7, 0.05], [R * 0.68, 0.064], [0, 0.064]], 28), {at: [x, FLOOR, z], ...OLD_GOLD, a: '#7a4c2a'})
}
/** Two bones with joints, from the shoulder over the elbow to the wrist. */
function limb(s, pts, r, look, into, kind = 'enamel') {
  for (let i = 0; i < pts.length - 1; i++) bone(s, pts[i], pts[i + 1], i ? r * 0.94 : r, kind, look, {into})
  for (const p of pts.slice(1, -1)) joint(s, p, r * 1.42, RICH, into)
}

function teal(s) {
  const Z = -5.25, {at, wide} = B, into = 'tealHead', c = at(1275, 396, Z), r = [122, 106, 112].map(n => wide(n, 1275, 396, Z)), y = v => at(1230, v, Z)[1], q = (u, v, d = 0) => at(u, v, Z + d)
  s.part(into)
  s.add('enamel', warpBall(1, [0, 0, 0], r, 3), {into, at: c, smooth: 60, ...TEAL})
  const f = (x, yy) => onHead(c, r, [x, yy]), h = (u, v) => [(q(u, v)[0] - c[0]) / r[0], (q(u, v)[1] - c[1]) / r[1]]
  buttonEye(s, f(...h(1216, 364)), 0.086, into, 0.785)
  buttonEye(s, f(...h(1326, 384)), 0.084, into)
  grin(s, f, [[1186, 424], [1220, 442], [1270, 452], [1326, 440]].map(p => h(...p)), 0.16, into, 8)
  for (const [u, v, d] of [[1158, 366, -1], [1398, 420, 1]]) cap(s, q(u, v), 0.055, [d, 0, 0.1], into)
  s.add('brass', turned([[0.085, -0.02], [0.08, 0.02], [0.055, 0.04], [0.02, 0.05], [0.014, 0.09], [0.022, 0.1]], 16), {into, at: q(1296, 294), smooth: 34, ...RICH})
  s.add('lamp', warpBall(0.06, [0, 0, 0], [1.1, 0.8, 1], 2), {into, at: q(1294, 218), smooth: 60, a: '#ffae2c', c: '#ffe39a', k: [0.8]})
  for (const [a, b] of [[-0.5, 0.55], [0.5, 0.5], [0.72, -0.1]]) s.add('brass', rivet(0.011), {into, matrix: f(a, b), ...RICH})
  neck(s, q(1258, 545), q(1262, 495))
  coat(s, q(1218, 640)[0], Z, [[0.0, y(728)], [0.2, y(728)], [0.215, y(722)], [0.205, y(700)], [0.17, y(640)], [0.13, y(570)], [0.11, y(548)], [0, y(544)]], 0.72, TEAL)
  s.add('brass', turned([[0.23, y(735)], [0.253, y(732)], [0.253, y(718)], [0.23, y(712)]], 22).scale(1, 1, 0.74), {at: [q(1218, 640)[0], 0, Z], smooth: 30, ...GOLD})
  s.add('brass', star(0.075, 0.034, 0.016), {at: q(1196, 645, 0.155), turn: [-0.18, -0.1, 0.1], ...RICH, a: '#ffd890'})
  // one arm hangs, the other holds the long mallet
  s.part('tealArm')
  cap(s, q(1168, 556), 0.066, [-0.5, 0.9, 0.2])
  limb(s, [q(1168, 566), q(1112, 636, 0.03), q(1078, 696, 0.08)], 0.026, TEAL)
  hand(s, 'brass', toward(q(1080, 694, 0.08), q(1066, 740, 0.1), 0.6), 0.075, {pose: 'rest', side: 1, look: GOLD, joints: null})
  const ta = 'tealArm'
  cap(s, q(1352, 572), 0.066, [0.5, 0.9, 0.2], ta)
  limb(s, [q(1352, 582), q(1360, 660, 0.06), q(1358, 712, 0.16)], 0.026, TEAL, ta)
  hand(s, 'brass', toward(q(1358, 712, 0.16), q(1350, 768, 0.2), -0.6), 0.08, {pose: 'fist', side: -1, look: GOLD, joints: null, into: ta})
  s.add('brass', tube([q(1372, 700, 0.18), q(1122, 1036, 0.4)], 0.017, {n: 10, straight: true}), {smooth: 40, into: ta, along: 'uv', ...GOLD})
  s.add('brass', ball(0.066, 2), {at: q(1118, 1040, 0.4), smooth: 60, into: ta, ...RICH})
  // legs, one put forward
  limb(s, [q(1156, 726), q(1064, 815, 0.1), q(1074, 912, 0.02)], 0.03, {...TEAL, a: '#2a7a96'})
  limb(s, [q(1262, 728), q(1268, 818, 0.12), q(1292, 912, 0.02)], 0.03, {...TEAL, a: '#2a7a96'})
  const floor = FLOOR + 0.062
  boot(s, [q(1068, 960)[0], floor, Z - 0.02], NAVY, -0.35)
  boot(s, [q(1302, 960)[0], floor, Z - 0.02], NAVY, 0.3)
  stand(s, q(1190, 960)[0], Z, 0.52)
  const km = toward(q(1140, 560, -0.12), q(1010, 556, -0.16), 0)
  s.part('tealKey')
  s.add('brass', windKey(0.085), {into: 'tealKey', matrix: km, ...RICH})
  return {head: q(1258, 520), key: [q(1140, 560, -0.12), V(q(1010, 556, -0.16)).sub(V(q(1140, 560, -0.12))).normalize()], arm: q(1352, 572)}
}

function red(s) {
  const Z = -5.3, {at, wide} = B, into = 'redHead', c = at(1578, 340, Z), r = [118, 102, 110].map(n => wide(n, 1578, 340, Z)), q = (u, v, d = 0) => at(u, v, Z + d), y = v => q(1580, v)[1]
  s.part(into)
  s.add('enamel', warpBall(1, [0, 0, 0], r, 3), {into, at: c, smooth: 60, ...RED})
  const f = (x, yy) => onHead(c, r, [x, yy]), h = (u, v) => [(q(u, v)[0] - c[0]) / r[0], (q(u, v)[1] - c[1]) / r[1]]
  buttonEye(s, f(...h(1546, 322)), 0.08, into)
  buttonEye(s, f(...h(1642, 298)), 0.08, into)
  grin(s, f, [[1546, 392], [1590, 397], [1636, 386], [1676, 362]].map(p => h(...p)), 0.13, into, 8)
  for (const [u, v, d] of [[1458, 374, -1], [1698, 290, 1]]) cap(s, q(u, v), 0.056, [d, 0, 0.1], into)
  s.add('enamel', turned([[0.09, -0.03], [0.085, 0.02], [0.05, 0.045], [0, 0.05]], 14), {into, at: q(1555, 240), smooth: 40, ...RED, a: '#8a1c22'})
  s.add('brass', turned([[0.095, -0.03], [0.1, -0.015], [0.09, 0]], 16), {into, at: q(1555, 240), smooth: 30, ...RICH})
  neck(s, q(1590, 485), q(1588, 438))
  coat(s, q(1590, 600)[0], Z, [[0, y(740)], [0.19, y(740)], [0.2, y(730)], [0.17, y(640)], [0.13, y(530)], [0.11, y(490)], [0, y(484)]], 0.7, RED)
  s.add('brass', turned([[0.215, y(748)], [0.24, y(744)], [0.24, y(728)], [0.215, y(722)]], 22).scale(1, 1, 0.72), {at: [q(1590, 600)[0], 0, Z], smooth: 30, ...GOLD})
  cap(s, q(1500, 510), 0.062, [-0.6, 0.8, 0.2])
  limb(s, [q(1496, 520), q(1512, 566, 0.2), q(1640, 500, 0.36)], 0.027, RED)
  hand(s, 'brass', toward(q(1642, 498, 0.38), q(1664, 470, 0.46), 0.2), 0.074, {pose: 'fist', side: 1, look: GOLD, joints: null})
  s.part('redArm')
  cap(s, q(1690, 492), 0.062, [0.6, 0.8, 0.2])
  limb(s, [q(1694, 486), q(1782, 452, 0.2), q(1862, 452, 0.4)], 0.027, RED)
  joint(s, q(1862, 450, 0.42), 0.078, {...RED, metal: 0})
  // the forearm goes on to the stick of the pad
  limb(s, [q(1866, 452, 0.44), q(1960, 520, 0.62), q(1850, 652, 0.88)], 0.03, RED, 'redArm')
  const legs = [[1530, 1490], [1660, 1690]]
  for (const [a, b] of legs) {
    limb(s, [q(a, 740), q((a + b) / 2, 830, 0.1), q(b, 915, 0.02)], 0.03, RED)
    boot(s, [q(b, 960)[0], FLOOR + 0.062, Z - 0.02], {...RED, a: '#8a1c22'}, a < 1600 ? -0.3 : 0.3)
  }
  stand(s, q(1590, 960)[0], Z, 0.5, 0.2)
  s.part('redKey')
  const a = q(1480, 560, -0.14), b = q(1300, 520, -0.2)
  s.add('brass', windKey(0.08), {into: 'redKey', matrix: toward(a, b), ...RICH})
  return {head: q(1590, 462), key: [a, V(b).sub(V(a)).normalize()], arm: q(1866, 452, 0.44)}
}

function visor(s) {
  const Z = -5.05, {at} = C, into = 'visorHead', q = (u, v, d = 0) => at(u, v, Z + d), c = q(320, 272), y = v => q(320, v)[1]
  s.part(into)
  const w = C.wide(118, 320, 272, Z), d = 0.24, box = (y0, y1, a, b, e = 0.03) => hull([[-a, y0], [a, y0], [-b, y1], [b, y1]].flatMap(([x, yy]) => [[x, yy, d - e], [x * 0.88, yy, d], [x, yy, -d + e], [x * 0.88, yy, -d]]))
  s.add('enamel', box(-0.19, -0.005, w * 0.95, w * 1.02), {into, at: c, ...ORCHID})
  s.add('enamel', box(-0.005, 0.18, w * 1.02, w * 0.96), {into, at: c, ...TEAL, a: '#2a5a50', wear: 0.6})
  s.add('brass', box(-0.018, 0.012, w * 1.05, w * 1.05), {into, at: c, ...GOLD})
  s.add('brass', box(0.175, 0.195, w * 0.86, w * 0.84), {into, at: c, ...GOLD})
  s.add('enamel', block(w * 1.84, 0.15, 0.02, 0.006), {into, at: [c[0], c[1] + 0.09, c[2] + d - 0.002], ...BLACK})
  for (const e of [-1, 1]) {
    s.add('lamp', slab([[0.03, -0.045], [0.25, -0.02], [0.25, 0.066], [0.03, 0.022]].map(([a, b]) => [a * e, b]), 0.016, 0.004), {into, at: [c[0], c[1] + 0.085, c[2] + d + 0.004], a: '#7ae01c', c: '#d8ff6a', k: [0.95]})
    s.add('brass', turned([[0.03, -0.01], [0.034, 0.01], [0.022, 0.024], [0, 0.028]], 12).rotateX(PI / 2), {into, at: [c[0] + e * w * 0.84, c[1] - 0.085, c[2] + d], smooth: 40, ...RICH})
  }
  const flat = (a, b) => new T.Matrix4().makeTranslation(c[0] + a, c[1] + b, c[2] + d + 0.002)
  grin(s, flat, [[-0.19, -0.055], [-0.1, -0.084], [0.02, -0.096], [0.19, -0.082]], 0.036, into, 9)
  s.add('lamp', ball(0.045, 2), {into, at: [c[0], c[1] + 0.21, c[2]], smooth: 60, a: '#ffc030', c: '#ffe9a0', k: [0.5]})
  neck(s, q(300, 432), q(300, 345), 0.062)
  coat(s, q(300, 500)[0], Z, [[0, FLOOR + 0.42], [0.2, FLOOR + 0.42], [0.17, y(520)], [0.17, y(440)], [0.13, y(428)], [0, y(425)]], 0.74, ORCHID, 1.35)
  cap(s, q(222, 384), 0.066, [-0.6, 0.8, 0.2])
  cap(s, q(368, 392), 0.066, [0.6, 0.8, 0.2])
  s.part('stickL')
  s.part('stickR')
  limb(s, [q(222, 394), q(176, 412, 0.1), q(146, 372, 0.2)], 0.028, TEAL, 'stickL')
  hand(s, 'brass', toward(q(148, 376, 0.2), q(128, 318, 0.24), 0.2), 0.105, {pose: 'fist', side: -1, look: GOLD, joints: null, into: 'stickL'})
  s.add('wood', tube([q(150, 330, 0.28), q(196, 215, 0.4)], 0.009, {n: 8, straight: true}), {into: 'stickL', a: '#e0b070', b: '#8a5828', c: '#fff0c8', along: 'uv'})
  s.add('vinyl', ball(0.045, 2), {into: 'stickL', at: q(198, 208, 0.4), smooth: 60, a: '#c84a50', b: '#6a1a20'})
  limb(s, [q(370, 402), q(452, 446, 0.14), q(500, 366, 0.24)], 0.028, NAVY, 'stickR')
  hand(s, 'brass', toward(q(500, 368, 0.24), q(520, 300, 0.28), -0.2), 0.105, {pose: 'fist', side: 1, look: GOLD, joints: null, into: 'stickR'})
  s.add('wood', tube([q(520, 330, 0.33), q(456, 196, 0.36)], 0.009, {n: 8, straight: true}), {into: 'stickR', a: '#e0b070', b: '#8a5828', c: '#fff0c8', along: 'uv'})
  s.add('vinyl', ball(0.052, 2), {into: 'stickR', at: q(454, 188, 0.36), smooth: 60, a: '#c84a50', b: '#6a1a20'})
  const a = q(420, 470, -0.14), b = q(560, 440, -0.2)
  s.part('visorKey')
  s.add('brass', windKey(0.08), {into: 'visorKey', matrix: toward(a, b), ...RICH})
  return {head: q(300, 400), key: [a, V(b).sub(V(a)).normalize()], left: q(222, 394), right: q(370, 402)}
}

function navy(s) {
  const Z = -4.95, {at, wide} = C, into = 'navyHead', c = at(710, 246, Z), r = [112, 91, 104].map(n => wide(n, 710, 246, Z)), q = (u, v, d = 0) => at(u, v, Z + d), y = v => q(720, v)[1]
  s.part(into)
  s.add('enamel', warpBall(1, [0, 0, 0], r, 3), {into, at: c, smooth: 60, ...NAVY, a: '#1c2650'})
  const f = (x, yy) => onHead(c, r, [x, yy]), h = (u, v) => [(q(u, v)[0] - c[0]) / r[0], (q(u, v)[1] - c[1]) / r[1]]
  buttonEye(s, f(...h(712, 222)), 0.092, into)
  buttonEye(s, f(...h(784, 218)), 0.086, into)
  grin(s, f, [[704, 268], [740, 284], [776, 282], [800, 264]].map(p => h(...p)), 0.13, into, 8)
  cap(s, q(618, 252), 0.045, [-1, 0, 0.3], into)
  s.add('crystal', turned([[0.05, 0], [0.066, 0.03], [0.058, 0.09], [0.024, 0.112], [0, 0.114]], 8), {into, at: q(640, 188), turn: [0, 0, 0.35], ...gemLook('blue', 0.9)})
  s.add('brass', turned([[0.05, -0.02], [0.066, -0.01], [0.066, 0.012], [0.05, 0.02]], 14), {into, at: q(642, 190), turn: [0, 0, 0.35], ...RICH})
  neck(s, q(708, 398), q(708, 338), 0.036)
  coat(s, q(722, 500)[0], Z, [[0, y(520)], [0.165, y(520)], [0.158, y(480)], [0.145, y(400)], [0.12, y(390)], [0, y(386)]], 0.74, NAVY, 1.4)
  coat(s, q(722, 500)[0], Z, [[0, y(602)], [0.2, y(602)], [0.206, y(594)], [0.17, y(530)], [0.1, y(526)]], 0.78, {...NAVY, a: '#1f3a8c'}, 1.4)
  s.add('brass', turned([[0.22, y(534)], [0.25, y(531)], [0.25, y(520)], [0.22, y(516)]], 22).scale(1, 1, 0.78), {at: [q(722, 500)[0], 0, Z], smooth: 30, ...RICH})
  for (const v of [420, 455, 490]) s.add('brass', rivet(0.014), {at: q(722, v, 0.155), ...RICH})
  cap(s, q(610, 386), 0.072, [-0.5, 0.9, 0.2])
  cap(s, q(790, 386), 0.066, [0.6, 0.8, 0.2])
  limb(s, [q(622, 398), q(752, 452, 0.2), q(828, 466, 0.32)], 0.027, NAVY)
  hand(s, 'brass', toward(q(826, 466, 0.32), q(890, 482, 0.4), -0.5), 0.105, {pose: 'rest', side: -1, look: GOLD, joints: null})
  limb(s, [q(800, 398), q(868, 420, 0.14), q(930, 455, 0.3)], 0.026, {...NAVY, a: '#5a1c28'})
  limb(s, [q(776, 604), q(822, 690, 0.1), q(798, 780, 0.02)], 0.03, NAVY)
  limb(s, [q(680, 604), q(660, 690, 0.1), q(670, 780, 0.02)], 0.03, NAVY)
  boot(s, [q(798, 780)[0], FLOOR + 0.062, Z - 0.02], NAVY, 0.3)
  boot(s, [q(670, 780)[0], FLOOR + 0.062, Z - 0.02], NAVY, -0.3)
  stand(s, q(735, 780)[0], Z, 0.44, 0.1)
  const a = q(640, 470, -0.14), b = q(560, 460, -0.4)
  s.part('navyKey')
  s.add('brass', windKey(0.08), {into: 'navyKey', matrix: toward(a, b), ...RICH})
  return {head: q(708, 370), key: [a, V(b).sub(V(a)).normalize()]}
}

export function build() {
  const s = new Set3('players'), P = {teal: teal(s), red: red(s), visor: visor(s), navy: navy(s)}
  const group = s.finish(), g = n => group.getObjectByName(n), names = Object.keys(P), rot = new T.Quaternion()
  return {
    group,
    tick(t) {
      const b = t * 3.8
      names.forEach((n, i) => {
        swing(g(n + 'Head'), P[n].head, 0.04 * sin(b + i), 0.1 * sin(b * 0.25 + i * 1.7), 0.07 * sin(b * 0.5 + i * 0.9))
        // keys unwind by small steps
        const k = g(n + 'Key'), [p, axis] = P[n].key
        k.quaternion.copy(rot.setFromAxisAngle(axis, t * (0.5 + i * 0.12)))
        k.position.set(...p).sub(V(p).applyQuaternion(k.quaternion))
      })
      swing(g('stickL'), P.visor.left, 0.16 * (1 - cos(b)) , 0, 0)
      swing(g('stickR'), P.visor.right, 0.16 * (1 + cos(b)) * (t > 0 ? 1 : 0), 0, 0)
      swing(g('redArm'), P.red.arm, 0.02 * sin(b), 0.03 * sin(b * 0.5), 0)
      swing(g('tealArm'), P.teal.arm, 0.05 * sin(b * 0.5), 0, 0.02 * sin(b * 0.5))
    },
  }
}
