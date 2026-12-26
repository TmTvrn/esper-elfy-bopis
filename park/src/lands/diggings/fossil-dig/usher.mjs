// The Grin usher at the west wall: violet, tail coat, pillbox cap, a caged lantern in one hand, the other one open: this way, please.
// The same person as buildUsher in people/host-bodies.mjs. His own frame: y up from the floor, z out of his face, x to his left.
import {Set3, T, V, block, ball, turned, tube, ring, slab, hull, PI, TAU} from '../../../style/pbr/kit.mjs'
import {sculpt, orb, limb, bough, brick, fuse, carve, lumpy} from '../../../style/pbr/sculpt.mjs'
import {BRASS, GOLD, HIDE, LEATHER, TOOTH, BULB, USHER, SKIN, COAT, MARROW} from './looks.mjs'
export const ready = true
const PLACE = [-8.7, 0.02, -7.0], YAW = 0.93, TALL = 1.16
const NECK = [0, 1.0, 0.005], GRIP = [-0.262, 0.575, 0.12]
const EYE_WHITE = {a: '#ffffff', smooth: 60}
const lobes = R => Array.from({length: 24}, (_, i) => { const a = (i / 24) * TAU, q = R * (1 + 0.34 * Math.cos(3 * (a - PI / 2))); return [q * Math.cos(a), q * Math.sin(a)] })

export function build() {
  const s = new Set3('usher'),
    M = new T.Matrix4().makeRotationY(YAW).scale(new T.Vector3(TALL, TALL, TALL)).setPosition(...PLACE),
    on = (mat, g, o = {}) => s.add(mat, g, {...o, matrix: M}),
    room = p => V(p).applyMatrix4(M).toArray(),
    head = s.part('usher head', room(NECK)), lantern = s.part('usher lantern', room(GRIP)), lids = new T.Group()
  head.rotation.y = lantern.rotation.y = YAW
  for (const p of [head, lantern]) p.scale.setScalar(TALL)
  lids.name = 'usher lids'
  head.add(lids)
  const at = (mat, g, o = {}) => s.add(mat, g, {...o, into: 'usher head'}),
    cloth = (put, g, color, o) => put('cloth', g, {tint: color, smooth: 55, ...COAT, ...o})
  const {coat, trim, trousers} = USHER

  // ------------------------------------------------ boots and trousers
  for (const e of [-1, 1]) {
    const x = e * 0.088, toe = e * 0.035
    on('vinyl', sculpt(fuse(0.03, orb([x, 0.052, 0.0], [0.05, 0.042, 0.062]), orb([x + toe, 0.048, 0.088], [0.05, 0.038, 0.066]), limb([x, 0.06, -0.012], [x, 0.17, -0.012], 0.05, 0.053)), {lo: [x - 0.09, 0.0, -0.09], hi: [x + 0.09, 0.19, 0.17], cell: 0.021}), {smooth: 55, ...HIDE})
    on('vinyl', hull(Array.from({length: 12}, (_, i) => { const a = (i / 12) * TAU; return [x + toe * 0.55 + 0.058 * Math.sin(a) + toe * 0.45 * Math.cos(a), 0, 0.038 + 0.115 * Math.cos(a)] }).flatMap(([a, , c]) => [[a, 0, c], [a, 0.02, c]])), LEATHER) // soles
    on('brass', ring(0.055, 0.007, {n: 16, m: 6}).rotateX(PI / 2), {at: [x, 0.168, -0.012], smooth: 60, ...BRASS})
    on('brass', block(0.03, 0.026, 0.012, 0.004), {at: [x, 0.105, 0.052], turn: [-0.5, 0, 0], ...BRASS})
    cloth(on, sculpt(lumpy(0.003, 0.09, fuse(0.03, limb([x, 0.17, -0.012], [x * 0.96, 0.32, 0.004], 0.05, 0.049), limb([x * 0.96, 0.32, 0.004], [x * 0.8, 0.52, 0], 0.052, 0.066)), e), {lo: [x - 0.08, 0.13, -0.08], hi: [x + 0.08, 0.56, 0.08], cell: 0.026}), trousers)
    on('brass', tube([[x + e * 0.05, 0.2, 0], [x + e * 0.053, 0.32, 0.004], [x * 0.8 + e * 0.066, 0.5, 0]], 0.004, {n: 4, steps: 6}), {smooth: 60, ...BRASS}) // stripe
  }

  // ------------------------------------------------ the coat: chest, waist, flared skirt that opens in front, both sleeves
  const elbowR = [0.305, 0.865, 0.07], wristR = [0.405, 1.045, 0.135], elbowL = [-0.272, 0.765, 0.0], wristL = [-0.268, 0.635, 0.095]
  const torso = fuse(0.07, orb([0, 0.865, 0.0], [0.145, 0.125, 0.1]), orb([0, 0.72, 0.004], [0.112, 0.12, 0.086]), orb([0, 0.555, -0.008], [0.165, 0.13, 0.13]), limb([-0.11, 0.935, 0], [0.11, 0.935, 0], 0.058)),
    body = fuse(0.035, carve(0.02, torso, orb([0, 0.44, 0.0], [0.13, 0.12, 0.1]), limb([0, 0.55, 0.2], [0, 0.36, 0.2], 0.05, 0.13)), limb([0.15, 0.93, 0], elbowR, 0.053, 0.044), limb(elbowR, wristR, 0.044, 0.042), limb([-0.15, 0.93, 0], elbowL, 0.053, 0.045), limb(elbowL, wristL, 0.045, 0.042))
  cloth(on, sculpt(lumpy(0.0035, 0.11, body, 2), {lo: [-0.33, 0.4, -0.16], hi: [0.5, 1.1, 0.21], cell: 0.026}), coat)
  // two tails, long, with a gold hem
  for (const e of [-1, 1]) {
    const n = 7, p = [], tail = (i, j, back) => { const t = i / n, w = 0.085 * (1 - t) ** 0.75 + 0.004, x = e * (0.012 + 0.075 * t) + e * w * j, z = -0.105 - 0.1 * t + 0.07 * t * t - 0.02 * Math.cos((j - 0.5) * 2.4) - back * 0.012; return [x, 0.6 - 0.44 * t + 0.02 * j, z] }
    const quad = (...q) => { const [a, b, c, d] = e > 0 ? q : [q[1], q[0], q[3], q[2]]; p.push(...a, ...b, ...c, ...a, ...c, ...d) }
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < 2; j++) { const [u, v] = [j / 2, (j + 1) / 2]; quad(tail(i, v, 1), tail(i, u, 1), tail(i + 1, u, 1), tail(i + 1, v, 1)); quad(tail(i, u, 0), tail(i, v, 0), tail(i + 1, v, 0), tail(i + 1, u, 0)) }
      quad(tail(i, 0, 1), tail(i, 0, 0), tail(i + 1, 0, 0), tail(i + 1, 0, 1)); quad(tail(i, 1, 0), tail(i, 1, 1), tail(i + 1, 1, 1), tail(i + 1, 1, 0))
    }
    cloth(on, new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(p, 3)), coat)
    on('brass', tube(Array.from({length: 8}, (_, i) => tail(i, 1, 0.5)), 0.006, {n: 5, steps: 10}), {smooth: 60, ...BRASS})
    on('brass', turned([[0.014, 0], [0.012, 0.006], [0, 0.01]], 9).rotateX(-PI / 2), {at: [e * 0.05, 0.6, -0.135], smooth: 60, ...BRASS})
  }
  // vest, lapels, buttons, belt, cravat, collar, shoulder boards, cuffs
  const front = (x, y) => { let z = 0.25; while (torso(x, y, z) > 0 && z > 0) z -= 0.004; return z }
  const panel = (list, thick) => { const o = [], n = list.length; for (let i = 0; i < n - 1; i++) { const [a, b, c, d] = [list[i][0], list[i + 1][0], list[i + 1][1], list[i][1]].map(([x, y]) => [x, y, front(x, y) + thick]); o.push(...a, ...c, ...d, ...a, ...b, ...c) } return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(o, 3)) }
  const strip = (l, r, thick, color) => cloth(on, panel(l.map((q, i) => [q, r[i]]), thick), color)
  strip([[-0.05, 0.94], [-0.052, 0.88], [-0.05, 0.8], [-0.044, 0.72], [-0.03, 0.64]], [[0, 0.93], [0, 0.88], [0, 0.8], [0, 0.72], [0, 0.63]], 0.013, '#c9a8ec')
  strip([[0, 0.93], [0, 0.88], [0, 0.8], [0, 0.72], [0, 0.63]], [[0.05, 0.94], [0.052, 0.88], [0.05, 0.8], [0.044, 0.72], [0.03, 0.64]], 0.013, '#c9a8ec')
  for (const e of [-1, 1]) {
    const a = [[0.045, 0.965], [0.045, 0.9], [0.042, 0.82], [0.04, 0.74], [0.03, 0.66]], b = [[0.085, 0.96], [0.1, 0.89], [0.082, 0.82], [0.058, 0.75], [0.036, 0.66]]
    const [l, r] = [a.map(([x, y]) => [e * x, y]), b.map(([x, y]) => [e * x, y])]
    strip(e > 0 ? l : r, e > 0 ? r : l, 0.02, '#7a52c8')
    on('brass', tube(r.map(([x, y]) => [x, y, front(x, y) + 0.019]), 0.004, {n: 5, steps: 10}), {smooth: 60, ...BRASS})
    on('brass', block(0.075, 0.014, 0.085, 0.006), {at: [e * 0.15, 0.992, 0], turn: [0, 0, -e * 0.32], ...BRASS})
    cloth(on, block(0.062, 0.018, 0.07, 0.006), coat, {at: [e * 0.15, 0.995, 0], turn: [0, 0, -e * 0.32], smooth: 0})
    for (let i = 0; i < 4; i++) on('brass', tube([[e * (0.182 + 0.004 * i), 0.978 - 0.002 * i, -0.036 + i * 0.024], [e * (0.2), 0.95, -0.038 + i * 0.026]], 0.006, {n: 5, steps: 2}), {smooth: 60, ...BRASS})
  }
  for (const y of [0.87, 0.81, 0.75, 0.69]) on('brass', turned([[0.012, 0], [0.01, 0.006], [0, 0.009]], 9).rotateX(PI / 2), {at: [0, y, front(0, y) + 0.013], smooth: 60, ...BRASS})
  on('vinyl', turned([[0.128, -0.02], [0.133, -0.016], [0.133, 0.016], [0.128, 0.02]], 26), {at: [0, 0.655, -0.002], size: [1, 1, 0.8], smooth: 40, ...HIDE})
  on('brass', slab([[-0.034, -0.028], [0.034, -0.028], [0.034, 0.028], [-0.034, 0.028]], 0.014, 0.004, {holes: [[[-0.02, -0.014], [-0.02, 0.014], [0.02, 0.014], [0.02, -0.014]]]}), {at: [0, 0.655, 0.1], ...BRASS})
  // a pouch on the belt, with a rolled map in it
  on('vinyl', hull([[-0.045, 0.04], [0.045, 0.04], [0.05, -0.03], [0.036, -0.055], [-0.036, -0.055], [-0.05, -0.03]].flatMap(([x, y]) => [[x, y, -0.015], [x * 0.92, y * 0.95, 0.028]])), {at: [-0.1, 0.61, 0.1], turn: [0, -0.7, 0], ...HIDE})
  on('vinyl', hull([[-0.047, 0.045], [0.047, 0.045], [0.044, 0], [0, -0.018], [-0.044, 0]].flatMap(([x, y]) => [[x, y, 0.026], [x * 0.95, y * 0.95, 0.036]])), {at: [-0.1, 0.61, 0.1], turn: [0, -0.7, 0], ...HIDE})
  cloth(on, turned([[0.075, 0], [0.083, 0.012], [0.078, 0.05], [0.068, 0.058], [0.062, 0.03], [0.06, 0.0]], 22), coat, {at: [0, 0.962, 0.002]})
  on('brass', ring(0.079, 0.0055, {n: 24, m: 6}).rotateX(PI / 2), {at: [0, 1.012, 0.002], smooth: 60, ...BRASS})
  for (const e of [-1, 1]) cloth(on, hull([[0, 0.008, 0], [0, -0.008, 0], [0.05, 0.028, 0], [0.05, -0.024, 0], [0.02, 0.01, 0.016], [0.04, 0.0, 0.02]].map(([x, y, z]) => [e * x, y, z])), '#46cfc4', {at: [0, 0.962, 0.092], smooth: 0})
  on('crystal', ball(0.014, 1), {at: [0, 0.962, 0.108], ...MARROW, wear: 0})
  const cuff = (a, b) => { const q = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), V(b).sub(V(a)).normalize()), m = new T.Matrix4().compose(V(b), q, V(1, 1, 1)); for (const [g, c] of [[turned([[0.044, -0.05], [0.052, -0.048], [0.055, 0.0], [0.05, 0.006], [0.03, 0.004]], 18), '#7a52c8']]) s.add('cloth', g, {tint: c, smooth: 45, ...COAT, matrix: M.clone().multiply(m)}); for (const y of [-0.046, 0]) s.add('brass', ring(y ? 0.05 : 0.053, 0.005, {n: 18, m: 6}).rotateX(PI / 2), {at: [0, y, 0], smooth: 60, ...BRASS, matrix: M.clone().multiply(m)}) }
  cuff(elbowR, wristR)
  cuff(elbowL, wristL)

  // ------------------------------------------------ hands: three long fingers and a thumb
  const skin = (put, g, o) => put('skin', g, {smooth: 65, ...SKIN, ...o})
  const w = wristR, finger = (...pts) => bough(pts.map(([x, y, z, r]) => [w[0] + x, w[1] + y, w[2] + z, r]))
  skin(on, sculpt(fuse(0.022, limb([w[0] - 0.01, w[1] - 0.01, w[2]], [w[0] + 0.04, w[1] + 0.035, w[2] + 0.012], 0.027, 0.034), finger([0.045, 0.045, 0.0, 0.019], [0.09, 0.085, -0.012, 0.015], [0.128, 0.095, -0.016, 0.012]), finger([0.05, 0.035, 0.018, 0.019], [0.1, 0.055, 0.02, 0.015], [0.148, 0.05, 0.024, 0.012]), finger([0.045, 0.022, 0.034, 0.018], [0.088, 0.022, 0.05, 0.014], [0.126, 0.006, 0.06, 0.011]), finger([0.02, 0.045, 0.02, 0.018], [0.025, 0.085, 0.034, 0.015], [0.03, 0.118, 0.036, 0.012])), {lo: [w[0] - 0.04, w[1] - 0.05, w[2] - 0.05], hi: [w[0] + 0.17, w[1] + 0.14, w[2] + 0.085], cell: 0.0135}))
  const g = GRIP
  skin(on, sculpt(fuse(0.018, limb(wristL, [g[0] - 0.002, g[1] + 0.03, g[2] + 0.0], 0.027, 0.034), ...[-0.028, 0, 0.028].map(d => bough([[g[0] + d * 0.4 - 0.02, g[1] + 0.022, g[2] + d + 0.004, 0.016], [g[0] - 0.032, g[1] - 0.012, g[2] + d, 0.015], [g[0] - 0.004, g[1] - 0.026, g[2] + d, 0.013], [g[0] + 0.018, g[1] - 0.01, g[2] + d, 0.012]])), bough([[g[0] + 0.02, g[1] + 0.03, g[2] - 0.01, 0.016], [g[0] + 0.036, g[1] + 0.005, g[2] + 0.004, 0.014], [g[0] + 0.03, g[1] - 0.018, g[2] + 0.016, 0.012]])), {lo: [g[0] - 0.07, g[1] - 0.05, g[2] - 0.07], hi: [g[0] + 0.07, g[1] + 0.09, g[2] + 0.07], cell: 0.0145}))

  // ------------------------------------------------ the head, from the neck up
  const EYE = [0.069, 0.19, 0.103], smile = x => 0.083 + 6.2 * x * x // the grin: how high its middle line lies
  const skull = fuse(0.05, limb([0, -0.05, 0], [0, 0.05, 0.005], 0.045, 0.05), orb([0, 0.2, -0.008], [0.158, 0.14, 0.142]), orb([0, 0.105, 0.03], [0.122, 0.085, 0.108]), orb([0, 0.05, 0.058], [0.05, 0.035, 0.05]), orb([0.088, 0.112, 0.062], [0.046, 0.04, 0.046]), orb([-0.088, 0.112, 0.062], [0.046, 0.04, 0.046]))
  const mouth = (x, y, z) => { const half = 0.028 * Math.sqrt(Math.max(0, 1 - (x / 0.102) ** 2)), low = smile(x) - half * 1.15, up = smile(x) + half * 0.75; return Math.max(low - y, y - up, Math.abs(x) - 0.102, 0.05 - z) }
  const ear = e => bough([[e * 0.135, 0.17, -0.01, 0.034], [e * 0.2, 0.21, -0.03, 0.025], [e * 0.27, 0.215, -0.05, 0.016], [e * 0.33, 0.17, -0.055, 0.012], [e * 0.355, 0.115, -0.045, 0.011]])
  const face = carve(0.012, fuse(0.03, skull, orb([0, 0.142, 0.15], [0.017, 0.013, 0.02]), limb([-0.1, 0.247, 0.105], [-0.035, 0.236, 0.127], 0.016), limb([0.1, 0.247, 0.105], [0.035, 0.236, 0.127], 0.016), ear(1), ear(-1)), mouth, ...[-1, 1].map(e => orb([e * EYE[0], EYE[1], EYE[2] + 0.012], [0.05, 0.05, 0.05])))
  skin(at, sculpt(face, {lo: [-0.37, -0.07, -0.16], hi: [0.37, 0.35, 0.18], cell: 0.0175}))
  for (const e of [-1, 1]) skin(at, ball(0.024, 2), {at: [e * 0.357, 0.1, -0.042], a: '#e8709c', b: '#a04080', c: '#ffc0e0'}) // the tips glow a little in the lantern light
  // eyes that stay awake for everybody
  for (const e of [-1, 1]) {
    const [x, y, z] = [e * EYE[0], EYE[1], EYE[2]], look = new T.Matrix4().makeRotationFromEuler(new T.Euler(0, e * 0.26, 0)).setPosition(x, y, z)
    at('eye', ball(0.049, 2), {at: [x, y, z], ...EYE_WHITE, tint: '#fbf6ea'})
    const cap = (R, r, from = 0) => turned(Array.from({length: 5}, (_, i) => { const k = from + ((r - from) * (4 - i)) / 4; return [k, Math.sqrt(R * R - k * k)] }), 20).rotateX(PI / 2)
    const m = look.clone().multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(0.04, -e * 0.16, 0)))
    for (const [R, r, a] of [[0.0496, 0.0325, '#0e3c40'], [0.0502, 0.0295, '#38b8a0'], [0.0507, 0.0185, '#0c0814']]) s.add('eye', cap(R, r), {matrix: m, into: 'usher head', ...EYE_WHITE, tint: a})
    s.add('eye', cap(0.0516, 0.007), {matrix: m.clone().multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(-0.2, 0.2, 0))), into: 'usher head', ...EYE_WHITE, tint: '#fbf6ea'})
    // lids: the upper one hangs a little, and comes down when he blinks
    const lid = (from, to) => { const p = [], R = 0.0535, q = (a, b) => [x + R * Math.cos(a) * Math.cos(b), y + R * Math.sin(b), z + R * Math.sin(a) * Math.cos(b)], n = 12, k = 4; for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const [a0, a1, b0, b1] = [(i / n) * PI, ((i + 1) / n) * PI, from + ((to - from) * j) / k, from + ((to - from) * (j + 1)) / k]; p.push(...q(a1, b0), ...q(a0, b0), ...q(a0, b1), ...q(a1, b0), ...q(a0, b1), ...q(a1, b1)) } return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(p, 3)) }
    skin(at, lid(0.46, 1.5))
    skin(at, lid(-1.4, -0.62))
    s.add('skin', lid(-0.75, 1.4), {into: 'usher lids', smooth: 65, ...SKIN})
    at('vinyl', tube([[e * 0.026, 0.268 - 0.012, 0.138], [e * 0.07, 0.278, 0.128], [e * 0.118, 0.262, 0.092]], h => 0.004 + 0.0055 * Math.sin(Math.min(1, h * 1.2) * PI * 0.8), {n: 6, steps: 10}), {smooth: 60, ...LEATHER})
  }
  // the grin with its one tooth
  at('vinyl', sculpt((x, y, z) => Math.max(skull(x, y, z) + 0.016, Math.abs(y - smile(x)) - 0.034, Math.abs(x) - 0.1, 0.03 - z), {lo: [-0.11, 0.03, 0.03], hi: [0.11, 0.18, 0.15], cell: 0.014}), {smooth: 60, ...LEATHER})
  skin(at, orb && new T.IcosahedronGeometry(1, 2), {at: [0.012, 0.062, 0.108], size: [0.04, 0.013, 0.03], a: '#e8709c', b: '#a04080', c: '#ffc0e0'})
  at('ivory', hull([[-0.014, 0.014], [0.014, 0.014], [0.0125, -0.014], [-0.0115, -0.012]].flatMap(([x, y]) => [[x, y, -0.006], [x, y, 0.006], [x * 0.7, y * 1.12, 0]])), {at: [0.028, 0.094, 0.136], turn: [0, 0.18, 0], ...TOOTH})

  // ------------------------------------------------ the cap, a little to one side
  const hat = new T.Matrix4().compose(V(0.012, 0.272, -0.01), new T.Quaternion().setFromEuler(new T.Euler(-0.1, 0, -0.1)), V(1, 1, 1)), top = (mat, g, o) => at(mat, g, {...o, matrix: hat})
  cloth(top, turned([[0.0, -0.01], [0.142, 0.0], [0.146, 0.03], [0.15, 0.09], [0.163, 0.125], [0.158, 0.138], [0.12, 0.148], [0, 0.152]], 30), '#5a35a8')
  top('brass', turned([[0.143, 0.0], [0.151, 0.004], [0.153, 0.024], [0.147, 0.03]], 30), {smooth: 35, ...GOLD})
  top('brass', ring(0.1615, 0.005, {n: 30, m: 6}).rotateX(PI / 2), {at: [0, 0.127, 0], smooth: 60, ...BRASS})
  top('vinyl', turned([[0.14, 0.004], [0.145, 0.006], [0.2, -0.012], [0.206, -0.018], [0.198, -0.02], [0.14, -0.006]], 16, {arc: 2.1, start: -1.05}), {size: [1, 1, 1.02], smooth: 40, ...LEATHER, a: '#3a2450', c: '#6a4a88'})
  top('brass', tube(Array.from({length: 9}, (_, i) => { const a = -1.05 + (i / 8) * 2.1; return [0.203 * Math.sin(a), -0.016, 0.207 * Math.cos(a)] }), 0.0045, {n: 5, steps: 16}), {smooth: 60, ...BRASS})
  top('brass', slab(Array.from({length: 18}, (_, i) => [0.034 * Math.cos((i / 18) * TAU), 0.034 * Math.sin((i / 18) * TAU)]), 0.01, 0.003), {at: [0, 0.076, 0.144], turn: [0.06, 0, 0], ...GOLD})
  top('brass', slab(lobes(0.019), 0.012, 0.004), {at: [0, 0.075, 0.15], turn: [0.06, 0, 0], ...BRASS})
  top('rope', tube([[0.0, 0.152, 0], [0.09, 0.158, 0.02], [0.165, 0.13, 0.05], [0.178, 0.07, 0.06]], 0.006, {n: 6, steps: 12}), {smooth: 60, a: '#46cfc4', b: '#14605c', c: '#b0fff0'})
  top('rope', turned([[0, 0.012], [0.012, 0.004], [0.014, -0.006], [0.02, -0.045], [0, -0.045]], 10), {at: [0.179, 0.062, 0.06], smooth: 40, a: '#46cfc4', b: '#14605c', c: '#b0fff0'})
  top('brass', ball(0.011, 1), {at: [0, 0.154, 0], smooth: 60, ...BRASS})

  // ------------------------------------------------ his lantern: a ring, a hood, a cage with a warm bulb
  const lamp = (mat, g, o) => s.add(mat, g, {...o, into: 'usher lantern'})
  lamp('brass', tube(Array.from({length: 12}, (_, i) => [0.0, -0.05 + 0.046 * Math.cos((i / 12) * TAU), 0.046 * Math.sin((i / 12) * TAU)]), 0.006, {n: 6, closed: true, steps: 24}), {smooth: 60, ...BRASS})
  lamp('brass', turned([[0, -0.09], [0.02, -0.092], [0.024, -0.106], [0.034, -0.112], [0.05, -0.125], [0.078, -0.145], [0.08, -0.155], [0.066, -0.156], [0, -0.15]].reverse(), 18), {smooth: 40, ...GOLD})
  lamp('lamp', turned([[0, -0.285], [0.024, -0.278], [0.036, -0.245], [0.034, -0.205], [0.018, -0.17], [0, -0.165]], 14), {smooth: 60, ...BULB})
  lamp('glass', turned([[0.056, -0.31], [0.062, -0.235], [0.056, -0.155]], 18), {smooth: 60, a: '#ffe8b0', k: [0.1]})
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; lamp('brass', tube([[0.064 * Math.sin(a), -0.15, 0.064 * Math.cos(a)], [0.071 * Math.sin(a), -0.235, 0.071 * Math.cos(a)], [0.064 * Math.sin(a), -0.315, 0.064 * Math.cos(a)]], 0.0045, {n: 5, steps: 6}), {smooth: 60, ...BRASS}) }
  lamp('brass', ring(0.071, 0.005, {n: 20, m: 6}).rotateX(PI / 2), {at: [0, -0.235, 0], smooth: 60, ...BRASS})
  lamp('brass', turned([[0, -0.355], [0.05, -0.352], [0.074, -0.342], [0.078, -0.325], [0.07, -0.31], [0, -0.306]], 18), {smooth: 40, ...GOLD})

  const group = s.finish()
  lids.scale.setScalar(0.001)
  return {
    group,
    tick: t => {
      head.position.y = room(NECK)[1] + 0.0025 * Math.sin(t * 1.5)
      const way = Math.sin(t * 0.31) * Math.sin(t * 0.13) // he looks after people, then back to you
      head.rotation.set(0.025 * Math.sin(t * 0.7), YAW + 0.38 * way, 0.05 * Math.sin(t * 0.43))
      lantern.rotation.set(0.07 * Math.sin(t * 1.3), YAW, 0.05 * Math.sin(t * 1.07))
      lids.scale.setScalar(t > 0.5 && (t % 4.3 < 0.13 || t % 11.7 < 0.12) ? 1 : 0.001)
    },
  }
}
