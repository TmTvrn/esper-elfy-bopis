// The star of the evening, traced from the finished picture (an enlarged cut, four times, from 820, 340).
// Everything is built where it stands in the room; the caller hangs it on the moving part.
import {T, tube, ball, ring, warp, PI, TAU} from '../../../../style/pbr/kit.mjs'
import {tracer, relief, spline} from '../../../../style/pbr/traced.mjs'
import {GOLD, GUM, TOOTH} from '../looks.mjs'

const spot = tracer({at: [0, 1.48, 0], look: [-1, 3.43, -11], fov: 50}, {left: 820, top: 340, scale: 4})
const Z = -10.4
const PORCELAIN = {a: '#eabfa8', b: '#a8604e', c: '#ffe6d2', k: [0.5], wear: 0.2, rough: 0.22}
const CRACK = {a: '#7a4636', b: '#3c1e16', wear: 0, rough: 0.8}
const ROSE = [{a: '#c0525c', b: '#7c2432', c: '#e08a8a'}, {a: '#dc9288', b: '#b05c58', c: '#f0b4a4'}]
const SILK = {a: '#c8942a', b: '#3e2206', c: '#ffdc80'}
const LACE = {a: '#ecd9b8', b: '#8c6c48', c: '#fff4dc'}
const LIMB = {a: '#c0665f', b: '#7c2c32', c: '#e89c8c', rough: 0.24}
const RED = {a: '#b01c1e', b: '#3c080a', c: '#7a0c12', wear: 0.3, rough: 0.14}
const DARK = {a: '#0a0305', b: '#030102', wear: 0, rough: 0.9}

const wave = (a, n, s = 0) => Math.sin(a * n + s)
/** A band of cloth along a traced line, folded lengthwise and split at its end. deep: one depth for each point. */
function strip(points, deep, wide, folds = 3) {
  const at = new T.CatmullRomCurve3(points.map((p, i) => spot(p, Z + deep[i])), false, 'centripetal'), N = 22, M = 12, pos = []
  const p = (i, j, back = 0) => {
    const t = i / N, c = at.getPointAt(t), d = at.getTangentAt(t), side = new T.Vector3(-d.y, d.x, 0).normalize(), u = (j / M) * 2 - 1,
      w = wide * (0.3 + 0.7 * Math.min(1, t * 2.2)), notch = t > 0.8 ? ((t - 0.8) / 0.2) * (1 - Math.abs(u)) * wide * 1.5 : 0
    return c.addScaledVector(side, u * w).addScaledVector(d, -notch).add(new T.Vector3(0, 0, 0.022 * Math.cos(u * folds * PI) + 0.02 * wave(t, 9, u) - back))
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
    const [a, b, c, d] = [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)]
    const [e, f, g, h] = [p(i, j, 0.007), p(i + 1, j, 0.007), p(i + 1, j + 1, 0.007), p(i, j + 1, 0.007)] // the back lies a little deeper, or the two would share their shading
    pos.push(...a, ...b, ...c, ...a, ...c, ...d, ...g, ...f, ...e, ...h, ...g, ...e)
  }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos.flatMap(v => (v.toArray ? v.toArray() : v)), 3))
}
/** A skirt that hangs in deep folds from a waist. top, low: {at, r: [across, deep]}. ruffle: small waves at the hem. */
function skirt(top, low, {folds = 11, deep = 0.075, ruffle = 0, from = 0, thick = 0, hang = 0.05}) {
  const N = folds * 10, M = 14, pos = []
  const p = (i, j, back = 0) => {
    const a = (i / N) * TAU, t = from + (j / M) * (1 - from), k = t ** 0.72, f = deep * t * wave(a, folds, 0.6 * Math.sin(a * 2)) - back,
      r = [top.r[0] + (low.r[0] - top.r[0]) * k + f + thick, top.r[1] + (low.r[1] - top.r[1]) * k + f + thick]
    return [top.at[0] + (low.at[0] - top.at[0]) * t + Math.cos(a) * r[0], top.at[1] + (low.at[1] - top.at[1]) * t + hang * t * wave(a, 3, 1) - hang * 0.36 * t * wave(a, folds) + ruffle * (j / M) * wave(a, folds * 3), Z + Math.sin(a) * r[1]]
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
    const [a, b, c, d] = [p(i, j), p(i, j + 1), p(i + 1, j + 1), p(i + 1, j)]
    const [e, f, g, h] = [p(i, j, 0.008), p(i, j + 1, 0.008), p(i + 1, j + 1, 0.008), p(i + 1, j, 0.008)]
    pos.push(...a, ...c, ...b, ...a, ...d, ...c, ...e, ...f, ...g, ...e, ...g, ...h)
  }
  return {geo: new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)), hem: Array.from({length: N}, (_, i) => p(i, M))}
}
const flat = v => v.toArray()
/** Like warp, with a vector that fn changes. */
const bend = (g, fn) => warp(g, (...p) => {
  const v = new T.Vector3(...p)
  fn(v)
  return flat(v)
})

/** add(material, shape, options) puts a part on the moving doll. purse: the checkered material. */
export function addDoll(add, own, purse) {
  // the head: one porcelain drop, split from top to chin
  const edge = [[640, 168], [664, 154], [700, 150], [770, 165], [820, 220], [836, 300], [830, 370], [800, 440], [750, 500], [690, 550], [620, 592], [560, 600], [510, 585], [460, 530], [420, 460], [395, 380], [390, 300], [405, 225], [450, 165], [510, 138], [580, 135], [622, 148]],
    lips = [[628, 176], [590, 220], [562, 300], [547, 400], [549, 480], [562, 534], [582, 490], [612, 420], [638, 330], [652, 250], [648, 192]]
  const head = relief(spot, {z: Z, high: 0.5, behind: 0.52, round: 2.1, middle: [606, 360], edge, lids: lips, sink: 0.13, around: 96, rings: 34}),
    on = (pts, up, n = 24) => spline(pts, n).map(([u, v]) => flat(head.at(u, v, up)))
  add('ceramic', head.geo, {smooth: 75, ...PORCELAIN})
  const inner = [600, 350], hole = [], lid = head.lid
  for (let i = 0; i < lid.length - 1; i++) {
    const q = (k, f) => flat(head.at(inner[0] + (lid[k][0] - inner[0]) * f, inner[1] + (lid[k][1] - inner[1]) * f, 0.004))
    for (let r = 0; r < 4; r++) {
      if (r) hole.push(...q(i, r / 4), ...q(i + 1, (r + 1) / 4), ...q(i + 1, r / 4))
      hole.push(...q(i, r / 4), ...q(i, (r + 1) / 4), ...q(i + 1, (r + 1) / 4))
    }
  }
  const dark = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(hole, 3))
  add('enamel', dark, {smooth: 80, ...DARK})
  add('enamel', tube(lid.slice(0, -1).filter((_, i) => i % 2 === 0).map(([u, v]) => flat(head.at(u, v, 0.012))), 0.026, {n: 8, steps: 90, closed: true}), {smooth: 70, ...GUM, a: '#b04450', b: '#6c1a26', c: '#8c2c38', wear: 0})
  const row = (from, to, n, side) => {
    const line = spline(lips.slice(from, to), n + 1)
    for (let i = 1; i <= n; i++) {
      const [u, v] = line[i], g = new T.ConeGeometry(0.029, 0.07, 9).translate(0, 0.024, 0).scale(1, 1, 0.8).rotateZ(side * (PI / 2 + 0.12))
      add('ivory', g, {at: flat(head.at(u + side * -4, v, 0.03)), smooth: 40, ...TOOTH, a: '#f4e2c0', c: '#fffaf0', k: [0, 0.1]})
    }
  }
  row(0, 6, 14, -1)
  row(5, 11, 13, 1)
  for (const [[u, v], r, yaw] of [[[482, 322], 0.122, -0.3], [[706, 362], 0.13, 0.28]]) {
    const at = head.at(u, v, 0.0), look = new T.Vector3(Math.sin(yaw), -0.02, Math.cos(yaw)), set = f => flat(at.clone().addScaledVector(look, f))
    for (const [i, [R, t, back]] of [[r * 1.02, 0.026, 0.03], [r * 1.22, 0.05, -0.026]].entries())
      add('skin', ring(R, t, {n: 28, m: 10}).scale(1, 1, 0.6), {at: set(back), turn: [0, yaw, 0], smooth: 80, ...ROSE[i]})
    add('eye', ball(r, 3), {at: set(0.02), smooth: 80, a: '#a9cf98', b: '#6e9c70', c: '#ffffff'})
    add('eye', new T.SphereGeometry(r * 1.012, 24, 8, 0, TAU, 0, 0.5).rotateX(PI / 2), {at: set(0.02), turn: [0.05, yaw * 0.4, 0], smooth: 80, a: '#5f9a68', b: '#2c5a3a', c: '#000000'})
    add('eye', new T.SphereGeometry(r * 1.03, 20, 6, 0, TAU, 0, 0.24).rotateX(PI / 2), {at: set(0.02), turn: [0.05, yaw * 0.4, 0], smooth: 80, a: '#0c0a0c', b: '#020202', c: '#ffffff'})
  }
  for (const c of [
    [[438, 262], [462, 216], [492, 206], [528, 236], [546, 262]], [[492, 206], [486, 176], [500, 152]], [[528, 236], [560, 206], [572, 170]], [[486, 176], [456, 186]],
    [[402, 330], [420, 372], [414, 410], [432, 450]], [[420, 372], [452, 396], [448, 440], [470, 490]], [[452, 396], [484, 404]], [[448, 440], [420, 452]],
    [[500, 420], [508, 470], [498, 520], [520, 566]], [[508, 470], [534, 500]], [[676, 266], [700, 232], [740, 246], [768, 300], [772, 350]], [[700, 232], [694, 196], [716, 164]],
    [[740, 246], [776, 226], [800, 236]], [[776, 226], [768, 190]], [[768, 300], [804, 312], [828, 300]], [[804, 312], [806, 360], [790, 400]], [[806, 360], [828, 372]],
    [[640, 430], [660, 470], [640, 520], [610, 566]], [[660, 470], [706, 480], [730, 512]], [[706, 480], [742, 440], [770, 452]],
  ]) add('enamel', tube(on(c, 0.0005), t => 0.0015 + 0.0045 * Math.sin((0.12 + t * 0.8) * PI), {n: 4, steps: 20}), CRACK)

  // two bows of straw silk
  const loop = (middle, outline, z) => add('cloth', relief(spot, {z: Z + z, high: 0.07, behind: 0.07, round: 1.6, middle, edge: outline, around: 32, rings: 8}).geo, {smooth: 50, ...SILK})
  loop([468, 104], [[526, 126], [470, 126], [418, 102], [444, 84], [488, 70], [518, 98]], 0.12)
  loop([562, 110], [[526, 126], [534, 98], [570, 84], [600, 106], [594, 130], [556, 132]], 0.14)
  loop([752, 140], [[790, 176], [742, 170], [710, 142], [726, 114], [762, 120], [788, 150]], 0.14)
  loop([828, 142], [[790, 176], [800, 142], [818, 108], [844, 128], [870, 136], [862, 158], [826, 172]], 0.12)
  for (const k of [[525, 126], [790, 178]]) add('cloth', ball(0.05, 2), {at: flat(spot(k, Z + 0.2)), smooth: 60, ...SILK})
  for (const [pts, deep, w] of [
    [[[506, 134], [420, 158], [340, 196], [276, 226]], [0.14, 0.12, 0.1, 0.08], 0.055], [[[500, 140], [430, 186], [380, 240], [344, 296]], [0.16, 0.2, 0.2, 0.16], 0.055], [[[488, 134], [400, 180], [340, 220], [300, 256]], [0.1, 0.08, 0.02, 0], 0.045],
    [[[806, 184], [890, 184], [964, 212], [1022, 254]], [0.14, 0.12, 0.1, 0.08], 0.055], [[[804, 190], [872, 230], [920, 300], [950, 376]], [0.16, 0.2, 0.2, 0.16], 0.06], [[[796, 190], [836, 240], [858, 300], [866, 350]], [0.1, 0.08, 0.04, 0], 0.045],
  ]) add('cloth', strip(pts, deep, w), {smooth: 40, ...SILK})

  // neck, shoulders and thin arms with real joints
  add('skin', tube([[560, 590], [556, 630], [554, 676]].map(p => flat(spot(p, Z))), t => 0.066 + 0.05 * Math.max(0, t - 0.55) ** 1.2 * 2.4, {n: 14, steps: 12}), {smooth: 70, ...LIMB, a: '#a85450'})
  add('skin', relief(spot, {z: Z, high: 0.13, behind: 0.12, middle: [555, 668], edge: [[430, 690], [470, 660], [530, 640], [580, 640], [640, 660], [680, 700], [640, 712], [555, 720], [470, 712]], around: 40, rings: 10}).geo, {smooth: 70, ...LIMB, a: '#a85450'})
  const bone = (a, b, r0, r1, bulge = 0.012) => add('skin', tube([a, a.clone().lerp(b, 0.5), b].map(flat), t => r0 + (r1 - r0) * t + bulge * Math.sin(t * PI), {n: 12, steps: 14}), {smooth: 70, ...LIMB})
  const joint = (p, r) => add('skin', ball(r, 3), {at: flat(p), smooth: 80, ...LIMB})
  const finger = (pts, r = 0.02) => {
    add('skin', tube(pts.map(flat), t => r * (1 - 0.25 * t), {n: 8, steps: 10}), {smooth: 70, ...LIMB})
    joint(pts.at(-1), r * 0.76)
  }
  const [s1, e1, w1] = [spot([446, 702], Z), spot([292, 818], Z + 0.05), spot([150, 690], Z + 0.08)]
  bone(s1, e1, 0.052, 0.045)
  bone(e1, w1, 0.046, 0.034, 0.02)
  joint(e1, 0.05)
  add('skin', relief(spot, {z: Z + 0.08, high: 0.09, behind: 0.08, middle: [137, 662], edge: [[104, 640], [126, 624], [156, 626], [176, 650], [174, 680], [152, 702], [118, 690], [98, 668]], around: 32, rings: 8}).geo, {smooth: 70, ...LIMB})
  finger([spot([146, 636], Z + 0.12), spot([146, 604], Z + 0.12), spot([146, 578], Z + 0.11)], 0.024)
  for (const [u, v] of [[116, 646], [110, 664], [118, 682]]) finger([spot([u, v], Z + 0.15), spot([u + 18, v - 4], Z + 0.19), spot([u + 34, v + 4], Z + 0.17)], 0.022)
  const [s2, e2, w2] = [spot([656, 704], Z), spot([780, 846], Z - 0.02), spot([1010, 912], Z - 0.2)]
  bone(s2, e2, 0.052, 0.045)
  bone(e2, w2, 0.046, 0.034, 0.02)
  joint(e2, 0.05)
  add('skin', relief(spot, {z: Z - 0.2, high: 0.045, behind: 0.045, middle: [1062, 912], edge: [[1008, 900], [1040, 884], [1080, 880], [1104, 900], [1106, 934], [1080, 956], [1040, 944], [1008, 926]], around: 32, rings: 8}).geo, {smooth: 70, ...LIMB})
  for (const f of [[[1076, 888], [1116, 866], [1156, 862]], [[1096, 904], [1140, 902], [1184, 912]], [[1096, 926], [1134, 940], [1166, 958]], [[1080, 944], [1108, 966], [1130, 986]], [[1046, 890], [1064, 866], [1092, 850]]]) finger(f.map(p => spot(p, Z - 0.19)), 0.021)

  // the dress: fitted bodice with a dark panel, puffed shoulders, a skirt in deep folds over lace
  add('cloth', relief(spot, {z: Z, high: 0.2, behind: 0.17, round: 2.4, middle: [545, 740], edge: [[452, 700], [474, 668], [545, 674], [622, 672], [644, 704], [634, 760], [628, 816], [545, 826], [462, 816], [462, 760]], around: 60, rings: 12}).geo, {smooth: 55, ...SILK})
  const cover = relief(spot, {z: Z + 0.012, high: 0.2, round: 2.4, back: 0.02, middle: [566, 712], edge: [[492, 676], [566, 682], [628, 678], [604, 722], [568, 764], [526, 722]], around: 48, rings: 8})
  add('cloth', cover.geo, {smooth: 50, ...SILK, a: '#5c4216', b: '#241404'})
  for (const [u, v] of [[568, 696], [568, 716], [568, 738]]) add('brass', ball(0.014, 2), {at: flat(cover.at(u, v, 0.01)), ...GOLD})
  for (const [u, v] of [[452, 672], [640, 672]]) {
    add('cloth', bend(ball(0.092, 3), v3 => v3.multiplyScalar(1 + 0.07 * Math.sin(Math.atan2(v3.z, v3.x) * 9))), {at: flat(spot([u, v], Z)), size: [1, 0.86, 1], smooth: 60, ...SILK})
    add('cloth', ring(0.066, 0.018, {n: 24, m: 6}), {at: flat(spot([u + (u < 500 ? -14 : 14), v + 30], Z)), turn: [PI / 2, 0, u < 500 ? -0.5 : 0.5], smooth: 60, ...LACE})
  }
  const waist = flat(spot([548, 812], Z)), hem = flat(spot([588, 1046], Z)), top = {at: waist, r: [0.225, 0.18]}, low = {at: hem, r: [0.63, 0.5]}
  const outer = skirt(top, low, {})
  add('cloth', outer.geo, {smooth: 60, ...SILK})
  const lace = skirt(top, {at: [hem[0], hem[1] - 0.06, Z], r: [0.64, 0.51]}, {from: 0.78, ruffle: 0.012, thick: -0.012})
  add('cloth', lace.geo, {smooth: 50, ...LACE})
  add('brass', tube(outer.hem.map(([x, y, z]) => [x, y + 0.05, z + 0.006]), 0.008, {n: 5, steps: 260, closed: true}), {smooth: 50, ...GOLD})
  // embroidery: curls of gold thread that lie on the front folds
  for (let i = 0; i < 9; i++) {
    const k = Math.round((0.06 + i * 0.048) * outer.hem.length), [x, y, z] = outer.hem[k], a = (k / outer.hem.length) * TAU
    add('brass', tube(Array.from({length: 14}, (_, j) => { const w = j * 0.62, r = 0.034 * (1 - j / 17); return [Math.cos(w) * r * (i % 2 ? 1 : -1), Math.sin(w) * r, 0] }), 0.005, {n: 5, steps: 26}), {at: [x - Math.cos(a) * 0.02, y + 0.1, z - Math.sin(a) * 0.02 + 0.03], turn: [-0.5, PI / 2 - a, 0], ...GOLD})
  }
  add('cloth', ring(1, 0.16, {n: 40, m: 8}).rotateX(PI / 2).scale(0.232, 0.25, 0.188), {at: [waist[0], waist[1] + 0.005, Z], smooth: 60, ...SILK, a: '#a87218'})
  // the bow at her side, with two long tails
  loop([410, 836], [[486, 834], [440, 806], [398, 788], [368, 790], [362, 846], [380, 888], [428, 872], [468, 852]], 0.14)
  loop([652, 820], [[608, 826], [636, 800], [664, 788], [682, 820], [672, 850], [640, 846]], 0.1)
  add('cloth', ball(0.055, 2), {at: flat(spot([486, 834], Z + 0.2)), smooth: 60, ...SILK})
  add('cloth', strip([[474, 850], [400, 902], [316, 956], [238, 984]], [0.16, 0.14, 0.05, 0], 0.09, 4), {smooth: 45, ...SILK})
  add('cloth', strip([[470, 860], [400, 960], [330, 1050], [240, 1118]], [0.14, 0.2, 0.18, 0.1], 0.1, 4), {smooth: 45, ...SILK})

  // the purse
  const bag = new T.Mesh(new T.SphereGeometry(1, 28, 18).scale(0.245, 0.185, 0.13), purse)
  bag.name = 'checkered_purse'
  bag.position.copy(spot([598, 905], Z + 0.44))
  own(bag)
  add('brass', tube([[508, 838], [540, 868], [600, 876], [664, 852]].map((p, i) => flat(spot(p, Z + [0.24, 0.52, 0.56, 0.3][i]))), 0.014, {n: 7, steps: 24}), {smooth: 60, ...GOLD})
  add('brass', ball(0.026, 2), {at: flat(spot([600, 874], Z + 0.58)), ...GOLD})

  // one striped leg that bends, one pink one, lace cuffs and red shoes
  const legs = [
    {way: [[520, 1040], [530, 1124], [474, 1192], [456, 1290]], deep: [0, 0.12, 0.08, 0.04], look: LACE, foot: [455, 1376], turn: -0.25},
    {way: [[622, 1040], [624, 1130], [628, 1200], [634, 1290]], deep: [0, 0.03, 0.02, 0.02], look: LIMB, foot: [640, 1376], turn: 0.12},
  ]
  for (const {way, deep, look, foot, turn} of legs) {
    const line = way.map((p, i) => spot(p, Z + deep[i])), r = t => 0.082 - 0.012 * t + 0.008 * Math.exp(-(((t - 0.34) / 0.09) ** 2)) - 0.014 * Math.max(0, t - 0.7)
    add(look === LACE ? 'cloth' : 'skin', tube(line.map(flat), r, {n: 16, steps: 24}), {smooth: 70, ...look})
    const c = new T.CatmullRomCurve3(line, false, 'centripetal')
    for (let k = 0; k < 9; k++) {
      const a = (k / 9) * TAU
      add(look === LACE ? 'cloth' : 'skin', tube(Array.from({length: 14}, (_, i) => { const t = i / 13; return flat(c.getPointAt(t).add(new T.Vector3(Math.cos(a), 0, Math.sin(a)).multiplyScalar(r(t) * 0.98))) }), 0.0075, {n: 5, steps: 18}), {smooth: 60, ...(look === LACE ? {...LACE, a: '#96785a', b: '#5c402a'} : {...LIMB, a: '#a83c50', b: '#64182a'})})
    }
    const ankle = line[3], low_ = {at: [ankle.x, ankle.y - 0.06, 0], r: [0.135, 0.135]}
    for (const up of [0.0, 0.075]) {
      const cuff = skirt({at: [ankle.x, ankle.y + 0.07 + up, 0], r: [0.075, 0.075]}, {...low_, at: [ankle.x, ankle.y - 0.03 + up, 0]}, {folds: 9, deep: 0.013, ruffle: 0.003, hang: 0.006}).geo
      add('cloth', cuff.translate(0, 0, ankle.z - Z), {smooth: 55, ...LACE})
    }
    const at = spot(foot, ankle.z + 0.1)
    at.y = 1.05
    const place = {at: flat(at), turn: [0, turn, 0]}
    const last = bend(new T.SphereGeometry(1, 28, 18), v => {
      const f = v.z
      v.x *= 0.13 * (1 + 0.16 * f)
      v.y = 0.045 + (v.y > 0 ? v.y * (0.15 - 0.035 * f) : v.y * 0.03)
      v.z *= 0.215
    })
    add('enamel', last, {...place, smooth: 70, ...RED})
    add('enamel', bend(new T.CylinderGeometry(1, 1, 0.032, 28), v => { const f = v.z; v.x *= 0.138 * (1 + 0.16 * f); v.z *= 0.225; v.y += 0.016 }), {...place, smooth: 30, ...RED, a: '#4c0a0e'})
    add('enamel', tube([[-0.127, 0.07, 0.02], [-0.09, 0.165, 0.04], [0, 0.2, 0.05], [0.09, 0.165, 0.04], [0.127, 0.07, 0.02]], 0.02, {n: 8, steps: 20}), {...place, smooth: 60, ...RED})
    add('brass', ring(0.026, 0.008, {n: 14, m: 6}), {at: flat(at.clone().add(new T.Vector3(Math.cos(turn) * 0.105, 0.17, 0.07))), turn: [-0.3, 0.7, 0], ...GOLD})
  }
}

/** Seven back teeth with two roots each, on a thin gold ring round 0. */
export function addToothRing(add) {
  add('brass', ring(0.255, 0.009, {n: 40, m: 6}), {smooth: 60, ...GOLD})
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * TAU + PI / 2, at = [Math.cos(a) * 0.255, Math.sin(a) * 0.255, 0], look = {smooth: 60, ...TOOTH, a: '#f0dcb8', c: '#fffaf0', k: [0.1, 0.15]}
    const tooth = bend(new T.SphereGeometry(1, 16, 12), v => {
      const cusp = v.y > 0.3 ? 0.16 * Math.cos(v.x * 5) : 0
      v.set(v.x * 0.05 * (1 + 0.25 * v.y), v.y * 0.044 + cusp * 0.05 + 0.02, v.z * 0.038)
    })
    add('ivory', tooth, {at, turn: [0, 0, a - PI / 2], ...look})
    for (const x of [-0.022, 0.022]) add('ivory', new T.ConeGeometry(0.022, 0.075, 9).rotateX(PI).rotateZ(-x * 6).translate(x, -0.045, 0), {at, turn: [0, 0, a - PI / 2], ...look})
  }
}
