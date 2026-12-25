// The two hosts at the table: the long blue keeper who leans on the rim, and his round teal partner who holds a Plip up for him to see.
// They breathe, blink and turn their heads; arms, eyelids and feelers are parts of their own.
import {Set3} from '../../../style/pbr/kit.mjs'
import {plip} from './plip.mjs'
import {Bag, loft, col} from './crew/shapes.mjs'
import {T, V, TAU, limb, tube, ball, turned, shell, ribbon, warp, blend, smooth01, trunk, facing, eye, lid, hand, foot, badge, apron, skirt, sleeve, creases, collar, skinTone} from './crew/hosts.mjs'

export const ready = true

const LOOKS = {
  skin: ['skin', {a: '#ffffff', b: '#bcc6da', c: '#eadcff', rough: 0.44, coat: 0.28}, 13],
  cloth: ['cloth', {a: '#ffffff', b: '#a59d90', c: '#ffffff', k: [430, 0.72, 0, 0]}, 40],
  gloss: ['vinyl', {a: '#ffffff', b: '#8d8794', c: '#ffffff', rough: 0.16, coat: 0.9, wear: 0.2}, 50],
  metal: ['brass', {rough: 0.31, wear: 0.45}, 45],
  eye: ['eye', {a: '#ffffff', b: '#ece6ee', c: '#ffffff'}, 50],
}
const SHIRT = '#c4ab80',
  SHIRT_DARK = '#b29872',
  GREEN = '#1d5456',
  WET = '#0f3038',
  STRAP = '#143c40',
  LEATHER = '#6a4327'

/** A leg from the hip down to a foot that stands on the floor. hip and ankle are drawn at the far depth, the floor stays the floor. */
function legs(b, tone, hip0, ankle0, yaw, L, F, radii) {
  const hip = b.near(hip0),
    ankle = b.near(ankle0).setY(0.07),
    knee = hip.clone().lerp(ankle, 0.48).addScaledVector(F, 0.02)
  b.add(null, 'skin', limb([hip.toArray(), knee.toArray(), ankle.toArray()], radii, {n: 9, steps: 12, side: L.toArray()}), tone, {raw: true})
  foot(b, ankle.toArray(), yaw, tone)
}

/** A head: a ball pulled into shape by R(x, y, z) over directions. front(x, y) finds its face. */
function skull(radius) {
  const g = new T.IcosahedronGeometry(1, 4)
  const out = warp(g, (x, y, z) => {
    const r = radius(x, y, z)
    return [x * r, y * r, z * r]
  })
  const front = (x, y) => {
    let a = 0,
      b = 0.6
    for (let i = 0; i < 22; i++) {
      const z = (a + b) / 2,
        d = Math.hypot(x, y, z)
      if (d < radius(x / d, y / d, z / d)) a = z
      else b = z
    }
    return a
  }
  return {geometry: out, front}
}
const egg = (x, y, z, a, b, c) => 1 / Math.hypot(x / a, y / b, z / c)

function keeper(b) {
  const tone = skinTone('#6c8cb4', '#4f6e98'),
    face = skinTone('#7093bc', '#5577a2'),
    yaw = 0.7
  b.zoom = 4.25 / 4.6
  // trunk: pelvis to the top of the shoulders, leaning toward the table
  const body = trunk(
    [
      [0.55, -1.8, -4.6, 0.11, 0.09],
      [0.64, -1.79, -4.6, 0.14, 0.11],
      [0.76, -1.735, -4.6, 0.11, 0.09],
      [0.92, -1.66, -4.6, 0.145, 0.108],
      [1.06, -1.595, -4.6, 0.178, 0.12],
      [1.15, -1.545, -4.6, 0.175, 0.105],
      [1.205, -1.515, -4.6, 0.115, 0.08],
      [1.235, -1.49, -4.6, 0.055, 0.05],
    ],
    yaw,
  )
  const {L, F, surf, normal} = body
  b.add(null, 'cloth', body.skin(2), (x, y, z) => blend(SHIRT_DARK, SHIRT, smooth01(0.72, 0.92, y + 0.02 * Math.sin(x * 50 + z * 30))))
  b.add(null, 'cloth', body.skin(0, 3), GREEN)
  collar(b, body, 1.205, 1.085, face, SHIRT)
  creases(b, body, 1.085, 0.775, SHIRT)

  apron(b, body, {from: 0.66, to: 1.055, wide: 1.45, narrow: 0.68, green: GREEN, strap: STRAP, leather: LEATHER})
  // stitched front pocket on the keeper's apron
  b.add(null, 'cloth', shell((u, v) => surf(0.73 + 0.11 * v, -0.35 + 0.8 * u, 0.044 + 0.01 * Math.sin(Math.PI * u) * v).toArray(), 6, 3, 0.01), '#246064')
  badge(b, null, surf(0.905, 0.04, 0.043), normal(0.905, 0.04), 0.052)
  skirt(
    b,
    [
      [0.33, -1.82, -4.6, 0.2, 0.185],
      [0.46, -1.81, -4.6, 0.18, 0.162],
      [0.6, -1.79, -4.6, 0.155, 0.122],
      [0.7, -1.767, -4.6, 0.13, 0.108],
    ],
    yaw,
    GREEN,
    WET,
  )
  // apron ties at the back
  for (const e of [-1, 1]) {
    const k = surf(0.685, Math.PI, 0.05)
    b.add(null, 'cloth', ribbon([k, k.clone().addScaledVector(L, e * 0.07).add(V(0, 0.03, 0)), k.clone().addScaledVector(L, e * 0.03).add(V(0, -0.015, 0))], [F.clone().negate(), F.clone().negate(), F.clone().negate()], 0.03, 0.009, {nu: 2, nv: 10}), STRAP)
    b.add(null, 'cloth', ribbon([k, k.clone().addScaledVector(L, e * 0.04).add(V(0, -0.08, 0)).addScaledVector(F, -0.03), k.clone().addScaledVector(L, e * 0.05).add(V(0, -0.18, 0)).addScaledVector(F, -0.06)], [F.clone().negate(), F.clone().negate(), F.clone().negate()], 0.03, 0.009, {nu: 2, nv: 10}), STRAP)
  }
  // legs and feet, the one nearer to the guest half a step ahead
  for (const [e, ahead] of [[-1, 0.09], [1, -0.05]]) legs(b, tone, V(-1.8, 0.58, -4.6).addScaledVector(L, e * 0.075), V(-1.8, 0.07, -4.6).addScaledVector(L, e * 0.095).addScaledVector(F, ahead), yaw + e * 0.12, L, F, [0.062, 0.044, 0.048, 0.036, 0.031])
  // a towel over the belt
  const n = V(-0.3, 0, 0.954),
    hang = (y, out) => V(-1.72, y, -4.05).addScaledVector(n, out)
  b.add(
    null,
    'cloth',
    ribbon(
      [hang(0.64, -0.075), hang(0.74, -0.045), hang(0.765, -0.012), hang(0.72, 0.012), hang(0.56, 0.015), hang(0.385, 0.02)],
      [n.clone().negate(), n.clone().negate(), V(0, 1, 0), n, n, n],
      0.16,
      0.016,
      {nu: 10, nv: 44, wave: (u, v) => 0.01 * Math.sin(u * 11) * v},
    ),
    '#c4ad86',
    {raw: true},
  )
  // its border: one wave between two lines, as bands of their own so the edges stay clean
  const across = V(0.954, 0, 0.3)
  for (const [y, wide, wave] of [[0.485, 0.008, 0], [0.45, 0.015, 0.012], [0.415, 0.008, 0]]) {
    const line = Array.from({length: 17}, (_, i) => hang(y + wave * Math.sin((i / 16) * 3 * TAU), 0.036).addScaledVector(across, (i / 16 - 0.5) * 0.15))
    b.add(null, 'cloth', ribbon(line, line.map(() => n), wide, 0.004, {nu: 1, nv: 24}), '#3f6ea8', {raw: true})
  }
  // the loop of belt it hangs from
  b.add(null, 'cloth', ribbon([b.near(surf(0.69, -0.75, 0.045)), hang(0.775, -0.03)], [normal(0.69, -0.75), V(0, 1, 0.3)], 0.07, 0.012, {nu: 2, nv: 6}), LEATHER, {raw: true})
  // pouch at the hip, with a Plip riding in it
  const P = V(-1.885, 0.655, -4.47),
    PM = facing(P, V(-0.35, 0, 1))
  const rows = [[-0.085, 0.03, 0.025], [-0.07, 0.058, 0.042], [0, 0.068, 0.05], [0.065, 0.072, 0.056]]
  const sack = rows.map(([y, rx, rz]) => ({p: [0, y, 0], rx, rz}))
  b.add(null, 'cloth', loftRows(sack), LEATHER, {matrix: PM})
  b.add(null, 'cloth', tube(Array.from({length: 16}, (_, i) => [0.075 * Math.cos((i / 16) * TAU), 0.065, 0.059 * Math.sin((i / 16) * TAU)]), 0.012, {closed: true, n: 6, steps: 32}), '#8a5a34', {matrix: PM})
  b.add(null, 'metal', turned([[0.015, 0], [0.012, 0.008], [0, 0.01]], 10).rotateX(Math.PI / 2), '#ffffff', {matrix: PM.clone().multiply(new T.Matrix4().makeTranslation(0, 0.01, 0.05))})
  b.add(null, 'cloth', ribbon([surf(0.69, -1.6, 0.04), P.clone().add(V(0.01, 0.07, -0.03))], [normal(0.69, -1.6), V(-1, 0, 0.3)], 0.045, 0.012, {nu: 2, nv: 6}), LEATHER)
  // a scrub brush pushed under the belt
  const BM = facing(surf(0.71, 0.85, 0.07), normal(0.71, 0.85)).multiply(new T.Matrix4().makeRotationZ(-0.35))
  b.add(null, 'cloth', limb([[0, -0.09, 0], [0, 0, 0.008], [0, 0.085, 0]], [0.016, 0.02, 0.015], {n: 7, steps: 6}), '#b98a52', {matrix: BM})
  b.add(null, 'cloth', limb([[0, 0.07, 0], [0, 0.13, 0]], [0.03, 0.036], {n: 8, steps: 3, squash: 0.55, side: [1, 0, 0]}), '#efe3c0', {matrix: BM})
  plip({add: (m, g, {at, turn, size, a}) => b.add(null, 'gloss', g, a, {matrix: new T.Matrix4().compose(V(at), new T.Quaternion().setFromEuler(new T.Euler(...turn, 'YXZ')), V(size, size, size))})}, [P.x, P.y + 0.025, P.z], {high: 0.14, turn: 0.95})

  // --- head, on its own joint: long soft head with cheekbones, narrow nose bump, and recessed sockets
  const pivot = [-1.46, 1.19, -4.6]
  b.part('kHead', pivot)
  b.add(null, 'skin', limb([[-1.525, 1.17, -4.6], [-1.445, 1.245, -4.58], [-1.37, 1.31, -4.56]], [0.056, 0.044, 0.054], {n: 10, steps: 8}), tone)
  const center = V(-1.335, 1.385, -4.545),
    M = new T.Matrix4().compose(center, new T.Quaternion().setFromEuler(new T.Euler(0.05, 0.3, -0.02, 'YXZ')), V(1, 1, 1))
  const head = skull((x, y, z) => {
    let r = egg(x, y, z, 0.156, 0.186, 0.146)
    r *= 1 - 0.18 * smooth01(0.12, 0.92, -y) * (1 - 0.35 * Math.max(0, z)) // narrow gentle chin
    r *= 1 + 0.07 * Math.max(0, z) * Math.exp(-(((Math.abs(x) - 0.58) / 0.26) ** 2)) * Math.exp(-(((y + 0.16) / 0.25) ** 2)) // soft cheekbones
    r *= 1 + 0.1 * Math.max(0, z) * Math.exp(-((x / 0.15) ** 2)) * Math.exp(-(((y + 0.06) / 0.22) ** 2)) // narrow nose bump
    r *= 1 - 0.07 * Math.max(0, z) * Math.exp(-(((Math.abs(x) - 0.38) / 0.24) ** 2)) * Math.exp(-(((y - 0.22) / 0.22) ** 2)) // recessed eye sockets
    r *= 1 + 0.06 * Math.max(0, z) * Math.exp(-(((y + 0.45) / 0.26) ** 2)) // soft muzzle
    return r
  })
  b.add('kHead', 'skin', head.geometry, face, {matrix: M})
  // large round eyes set close together in sculpted sockets, big dark pupils looking down at the small blue boat, thin dark round glasses frames
  const inv = M.clone().invert()
  const R = 0.07,
    eyes = [-1, 1].map(e => {
      const x = e * 0.067,
        y = 0.036
      return V(x, y, head.front(x, y) + R * 0.16)
    })
  const zz = (eyes[0].z + eyes[1].z) / 2
  for (const c of eyes) {
    c.z = zz
    const to = V(-0.69, 0.85, -3.57).applyMatrix4(inv).sub(c).normalize(),
      gaze = V(0, -0.05, 1).addScaledVector(to, 0.52).normalize()
    eye(b, 'kHead', M, c.toArray(), R, gaze.toArray(), {
      iris: '#c98e3a', edge: '#5a3818', irisAngle: 0.65, pupilAngle: 0.49,
      thick: 0.11, wide: 1.04, back: -0.22, tone: '#141f38', lowerLid: '#698ab0',
    })
  }
  // glasses nose bridge and thin temple arms resting on the head
  const fz = zz + R * 0.22
  b.add('kHead', 'skin', tube([[-0.015, 0.044, fz], [0, 0.052, fz + 0.012], [0.015, 0.044, fz]], 0.0065, {n: 5, straight: true}), '#141f38', {matrix: M})
  for (const e of [-1, 1]) {
    b.add('kHead', 'skin', tube([[e * 0.138, 0.04, fz - 0.004], [e * 0.145, 0.042, 0.02], [e * 0.132, 0.032, -0.07]], 0.0055, {n: 4, straight: true}), '#141f38', {matrix: M})
  }
  b.part('kLids', V(0, 0.036, zz).applyMatrix4(M).toArray(), 'kHead')
  eyes.forEach((c, i) => lid(b, 'kLids', M, c.toArray(), R, 1.15, '#7290b2', i ? -0.06 : 0.06))
  // small, kind, slightly crooked smile with a soft lower lip
  const on = (x, y, o = 0.003) => [x, y, head.front(x, y) + o]
  const mouth = (dy, k) => Array.from({length: 13}, (_, i) => {
    const u = i / 6 - 1
    return on(u * 0.066 * k, -0.092 + dy + 0.034 * u * u + 0.013 * u)
  })
  b.add('kHead', 'gloss', tube(mouth(0, 1), k => 0.0024 + 0.0055 * Math.sin(Math.PI * k), {n: 6, steps: 20}), '#3d2444', {matrix: M})
  // soft lower lip cushion under the smile
  b.add('kHead', 'skin', tube(mouth(-0.012, 0.72), k => 0.003 + 0.006 * Math.sin(Math.PI * k), {n: 5, straight: true}), '#7d9ec4', {matrix: M})
  for (const e of [-1, 1]) {
    const p = (dx, dy) => on(e * (0.066 + dx), -0.058 + 0.013 * e + dy, 0.002)
    b.add('kHead', 'skin', tube([p(-0.006, 0.016), p(0.006, 0.001), p(0.004, -0.014)], k => 0.001 + 0.004 * Math.sin(Math.PI * k), {n: 5, steps: 8}), '#4a6584', {matrix: M})
  }
  // two small breathing slits on the narrow nose bump
  for (const e of [-1, 1]) b.add('kHead', 'gloss', tube([on(e * 0.011, -0.034, 0.002), on(e * 0.016, -0.044, 0.002)], 0.0032, {n: 5}), '#3d587c', {matrix: M})
  hat(b)

  // --- arms: real elbow joint, tapering to a narrow wrist, four-finger hand resting its weight on the rim
  const arms = [
    ['kArmR', [-1.655, 1.14, -4.49], b.far([-1.62, 1.0, -3.9]), b.far([-1.31, 0.864, -3.78]), [0.97, -0.02, 0.1]],
    ['kArmL', [-1.41, 1.135, -4.7], b.far([-1.08, 1.035, -4.37]), b.far([-0.975, 0.864, -4.165]), [0.95, -0.02, 0.3]],
  ]
  for (const [name, s, e, w, along] of arms) {
    b.part(name, s)
    b.add(name, 'skin', limb([s, e, w], [0.048, 0.038, 0.033, 0.044, 0.035, 0.027, 0.022], {n: 9, steps: 22}), tone)
    sleeve(b, name, s, e, SHIRT)
    hand(b, name, w, along, [0, 1, 0], tone, {curl: -0.038})
  }
  return {center, eyeAxis: V(1, 0, 0).applyEuler(new T.Euler(0.05, 0.3, -0.02, 'YXZ'))}
}
const loftRows = rows => loft(rows, {n: 9})

/** The keeper's woven straw hat: soft uneven brim dipping in front, dark green band with a fold, a few loose straw fibers. */
function hat(b) {
  const M = new T.Matrix4().compose(V(-1.385, 1.482, -4.585), new T.Quaternion().setFromEuler(new T.Euler(-0.14, 0.3, 0.2, 'YXZ')), V(1, 1, 1))
  const wave = g => warp(g, (x, y, z) => {
    const r = Math.hypot(x, z),
      a = Math.atan2(x, z),
      k = smooth01(0.18, 0.34, r)
    // uneven soft brim that dips in front (cos(a) > 0) and gently at the sides
    return [x, y + k * (-0.026 * Math.sin(a) ** 2 - 0.024 * Math.max(0, Math.cos(a)) + 0.008 * Math.sin(3 * a + 1)), z]
  })
  const put = (kind, g, c) => b.add('kHead', kind, g, c, {matrix: M})
  // underside, rolled edge, top in two woven straws
  put('cloth', wave(turned([[0.1, -0.008], [0.2, -0.008], [0.28, -0.009], [0.335, -0.008]], 20)), '#6e6236')
  put('cloth', wave(turned([[0.335, -0.008], [0.35, 0.002], [0.338, 0.014]], 20)), '#d6be7a')
  put('cloth', wave(turned([[0.338, 0.014], [0.3, 0.015], [0.262, 0.016]], 20)), '#b89f62')
  put('cloth', wave(turned([[0.262, 0.016], [0.22, 0.019], [0.17, 0.024]], 20)), '#c6ac6a')
  for (const r of [0.262, 0.305]) put('cloth', wave(tube(Array.from({length: 24}, (_, i) => [r * Math.sin((i / 24) * TAU), 0.019, r * Math.cos((i / 24) * TAU)]), 0.004, {closed: true, n: 4, steps: 36})), '#d8c280')
  // a few loose straw fibers along the uneven brim edge
  for (const [ang, len, dy] of [[0.35, 0.036, 0.005], [1.25, 0.042, -0.004], [2.1, 0.032, 0.006], [-0.55, 0.038, -0.003], [-1.45, 0.04, 0.004], [-2.35, 0.034, -0.002]]) {
    const r0 = 0.335,
      r1 = r0 + len
    put('cloth', wave(tube([[r0 * Math.sin(ang), 0.004, r0 * Math.cos(ang)], [r1 * Math.sin(ang + 0.04), 0.004 + dy, r1 * Math.cos(ang + 0.04)]], 0.0028, {n: 4, straight: true})), '#dcc682')
  }
  const crown = warp(turned([[0.19, 0.015], [0.184, 0.085], [0.17, 0.15], [0.142, 0.188], [0.095, 0.2], [0.04, 0.182], [0, 0.178]], 18), (x, y, z) => [x * (1 - 0.1 * smooth01(0.1, 0.2, y) * Math.max(0, z / 0.19)), y - 0.014 * Math.exp(-((x / 0.04) ** 2)) * smooth01(0.15, 0.19, y), z])
  put('cloth', crown, (x, y, z) => blend('#b39a5c', '#cbb276', Math.sin(y * 210) * 0.5 + 0.5))
  // dark green band with an overlapping side fold
  put('cloth', turned([[0.192, 0.022], [0.2, 0.028], [0.194, 0.078], [0.184, 0.084]], 18), '#145e54')
  put('cloth', turned([[0.198, 0.04], [0.201, 0.046], [0.197, 0.053]], 18), '#267b6d')
  // folded ribbon pleat on the side of the band
  const fa = 0.48
  put('cloth', tube([[0.201 * Math.sin(fa - 0.12), 0.028, 0.201 * Math.cos(fa - 0.12)], [0.208 * Math.sin(fa), 0.055, 0.208 * Math.cos(fa)], [0.198 * Math.sin(fa + 0.12), 0.082, 0.198 * Math.cos(fa + 0.12)]], 0.01, {n: 5, straight: true}), '#1c6d62')
  // a little brass drop pinned to the band
  const a = 0.55,
    at = new T.Matrix4().compose(V(0.204 * Math.sin(a), 0.053, 0.204 * Math.cos(a)), new T.Quaternion().setFromEuler(new T.Euler(0, a, 0)), V(1, 1, 1))
  b.add('kHead', 'metal', turned([[0, -0.028], [0.018, -0.016], [0.018, 0], [0.006, 0.022], [0, 0.03]], 10).scale(1, 1, 0.5), '#ffffff', {matrix: M.clone().multiply(at)})
}

function partner(b) {
  const tone = skinTone('#23687c', '#154359'),
    yaw = -0.25
  b.zoom = 4.6 / 5.4
  const body = trunk(
    [
      [0.55, 1.45, -5.4, 0.11, 0.09],
      [0.66, 1.45, -5.4, 0.14, 0.11],
      [0.76, 1.45, -5.4, 0.12, 0.098],
      [0.89, 1.45, -5.4, 0.17, 0.12],
      [1.0, 1.45, -5.4, 0.205, 0.128],
      [1.065, 1.455, -5.4, 0.195, 0.11],
      [1.11, 1.46, -5.4, 0.13, 0.085],
      [1.14, 1.46, -5.4, 0.06, 0.055],
    ],
    yaw,
  )
  const {L, F, surf, normal} = body
  b.add(null, 'cloth', body.skin(2), (x, y, z) => blend(SHIRT_DARK, SHIRT, smooth01(0.72, 0.92, y + 0.02 * Math.sin(x * 50 + z * 30))))
  b.add(null, 'cloth', body.skin(0, 3), GREEN)
  collar(b, body, 1.11, 1.035, tone, SHIRT)
  creases(b, body, 1.0, 0.775, SHIRT)
  apron(b, body, {from: 0.68, to: 1.01, wide: 1.35, narrow: 0.62, green: GREEN, strap: STRAP, leather: LEATHER})
  badge(b, null, surf(0.945, 0.03, 0.043), normal(0.945, 0.03), 0.052)
  skirt(
    b,
    [
      [0.34, 1.45, -5.4, 0.19, 0.155],
      [0.5, 1.45, -5.4, 0.17, 0.14],
      [0.72, 1.45, -5.4, 0.13, 0.108],
    ],
    yaw,
    GREEN,
    WET,
  )
  // a pocket on the belly with a sponge and a bottle brush
  b.add(null, 'cloth', shell((u, v) => surf(0.73 + 0.11 * v, -0.2 + 0.95 * u, 0.045 + 0.012 * Math.sin(Math.PI * u) * v).toArray(), 7, 3, 0.011), '#27686a')
  const B = surf(0.85, 0.42, 0.045)
  b.add(null, 'cloth', limb([B.toArray(), B.clone().add(V(0.015, 0.05, 0)).toArray()], [0.012, 0.012], {n: 7, steps: 2}), '#b98a52')
  b.add(null, 'cloth', limb([B.clone().add(V(0.014, 0.045, 0)).toArray(), B.clone().add(V(0.022, 0.07, 0)).toArray(), B.clone().add(V(0.033, 0.11, 0)).toArray()], [0.016, 0.028, 0.02], {n: 9, steps: 5}), '#efe3c0')
  for (const e of [-1, 1]) legs(b, tone, V(1.45, 0.58, -5.4).addScaledVector(L, e * 0.085), V(1.45, 0.07, -5.4).addScaledVector(L, e * 0.11), yaw + e * 0.2, L, F, [0.068, 0.05, 0.036])

  // --- head: round shiny dark blue with fine paler dappled spots on top, beaming amber eyes, wide happy smile
  const pivot = [1.47, 1.1, -5.4]
  b.part('hHead', pivot)
  b.add(null, 'skin', limb([[1.455, 1.09, -5.4], [1.468, 1.16, -5.4]], [0.072, 0.066], {n: 10, steps: 3}), tone)
  const center = V(1.488, 1.338, -5.4),
    turn = new T.Euler(0.02, -0.36, -0.27, 'YXZ'),
    M = new T.Matrix4().compose(center, new T.Quaternion().setFromEuler(turn), V(1, 1, 1))
  const head = skull((x, y, z) => {
    let r = egg(x, y, z, 0.262, 0.238, 0.222)
    r *= 1 + 0.075 * Math.exp(-(((y - 0.4) / 0.35) ** 2)) * Math.abs(x) // widest above the eyes
    r *= 1 - 0.24 * smooth01(0.05, 0.85, -y) * Math.abs(x) // toward a narrow chin
    r *= 1 - 0.05 * smooth01(0.55, 1, -y)
    r *= 1 - 0.05 * Math.max(0, z) * Math.exp(-(((Math.abs(x) - 0.42) / 0.25) ** 2)) * Math.exp(-(((y - 0.18) / 0.24) ** 2)) // eye sockets
    return r
  })
  // fine paler dappled spots across the crown of the dark blue head
  const crownPaint = (x, y, z) => {
    const base = blend(tone(x, y, z), '#10364f', smooth01(1.45, 1.56, y) * 0.45),
      crown = smooth01(1.41, 1.51, y),
      dapple = smooth01(0.68, 0.88, Math.sin(x * 78 + z * 42) * Math.cos(z * 84 - x * 36) + 0.5)
    return blend(base, '#4ca2b6', crown * dapple * 0.65)
  }
  b.add('hHead', 'skin', head.geometry, crownPaint, {matrix: M})
  const inv = M.clone().invert(),
    R = 0.095,
    eyes = [-1, 1].map(e => V(e * 0.108, 0.044, head.front(e * 0.108, 0.044) + R * 0.1))
  const zz = (eyes[0].z + eyes[1].z) / 2
  for (const c of eyes) {
    c.z = zz
    const to = V(-1.33, 1.42, -4.45).applyMatrix4(inv).sub(c).normalize(),
      gaze = V(0, -0.02, 1).addScaledVector(to, 0.24).normalize()
    eye(b, 'hHead', M, c.toArray(), R, gaze.toArray(), {
      iris: '#f09c14', edge: '#561b04', irisAngle: 1.42, pupilAngle: 0.58,
      thick: 0.12, wide: 1.07, back: 0.15, tone: '#0f3346', lowerLid: '#1f5e72', happy: 0.18,
    })
  }
  b.part('hLids', V(0, 0.044, zz).applyMatrix4(M).toArray(), 'hHead')
  eyes.forEach((c, i) => lid(b, 'hLids', M, c.toArray(), R, 1.18, '#1d5a70', i ? -0.02 : 0.12))
  // wide open beaming happy mouth: dark inside, soft curved upper lip, rosy tongue below, lifted smile corners
  const W = 0.114,
    top = u => -0.078 + 0.032 * u * u,
    low = u => top(u) - 0.102 * Math.max(0, 1 - u * u) ** 0.58
  const patch = (from, to, a, z, nu = 14, nv = 5) =>
    shell(
      (s, t) => {
        const u = (s * 2 - 1) * a,
          x = u * W,
          y = from(u) + (to(u) - from(u)) * t
        return [x, y, head.front(x, y) + z]
      },
      nu,
      nv,
      0.006,
    )
  b.add('hHead', 'gloss', patch(low, top, 0.995, 0.004), '#3a0a14', {matrix: M})
  b.add('hHead', 'gloss', patch(u => low(u) + 0.004, u => low(u) + 0.044 * (1 - u * u * 0.55) - 0.007 * Math.exp(-u * u * 30), 0.72, 0.009, 10, 4), '#d25468', {matrix: M})
  b.add('hHead', 'gloss', patch(u => top(u) - 0.018 * (1 - u * u), u => top(u) - 0.002, 0.72, 0.009, 10, 2), '#efe6d0', {matrix: M})
  const lip = (f, o, n = 15) => Array.from({length: n}, (_, i) => {
    const u = i / ((n - 1) / 2) - 1
    return [u * W, f(u), head.front(u * W, f(u)) + o]
  })
  // soft fuller upper lip & lower lip rim
  b.add('hHead', 'skin', tube(lip(top, 0.008), k => 0.008 + 0.008 * Math.sin(Math.PI * k), {n: 7, steps: 26}), '#256c82', {matrix: M})
  b.add('hHead', 'skin', tube(lip(low, 0.006), k => 0.006 + 0.007 * Math.sin(Math.PI * k), {n: 7, steps: 26}), '#1b556c', {matrix: M})
  for (const e of [-1, 1]) {
    const p = (dx, dy) => [e * (W + dx), top(1) + dy, head.front(e * (W + dx), top(1) + dy) + 0.004]
    b.add('hHead', 'skin', tube([p(-0.008, 0.022), p(0.008, 0.002), p(0.004, -0.022)], k => 0.002 + 0.008 * Math.sin(Math.PI * k), {n: 6}), '#1b556c', {matrix: M})
    b.add('hHead', 'gloss', tube([p(-0.0, 0.004), p(-0.008, 0.0)], 0.008, {n: 6}), '#3a0a14', {matrix: M})
  }

  // feelers
  const feelers = [['feelerL', [1.5, 1.545, -5.41], [1.515, 1.69, -5.4], [1.565, 1.79, -5.38]], ['feelerR', [1.655, 1.495, -5.43], [1.72, 1.61, -5.42], [1.805, 1.655, -5.4]]]
  for (const [name, a, m, z] of feelers) {
    b.part(name, a, 'hHead')
    b.add(name, 'skin', turned([[0.034, -0.01], [0.028, 0.012], [0.016, 0.03], [0.012, 0.038]], 10), '#1a5268', {matrix: facing(a, V(...m).sub(V(...a))).multiply(new T.Matrix4().makeRotationX(Math.PI / 2))})
    b.add(name, 'skin', tube([a, m, z], k => 0.018 - 0.006 * k, {n: 8, steps: 14}), (x, y) => blend('#8a3f4c', '#d2524a', smooth01(a[1], a[1] + 0.12, y)))
    b.add(name, 'gloss', new T.IcosahedronGeometry(0.049, 2), '#e04a40', {matrix: new T.Matrix4().setPosition(V(...z))})
    b.add(name, 'skin', new T.TorusGeometry(0.018, 0.007, 6, 12), '#b4434a', {matrix: facing(V(...z).addScaledVector(V(...z).sub(V(...m)).normalize(), -0.045), V(...z).sub(V(...m)))})
  }

  // --- arms: real elbow joint, narrow wrist, four-finger hands
  const up = ['hArmR', [1.25, 1.045, -5.42], [1.08, 0.985, -5.33], [0.975, 1.165, -5.3]]
  b.part(up[0], up[1])
  b.add(up[0], 'skin', limb([up[1], up[2], up[3]], [0.05, 0.039, 0.033, 0.044, 0.032, 0.025, 0.021], {n: 9, steps: 20}), tone)
  sleeve(b, up[0], up[1], up[2], SHIRT, {till: 0.7})
  hand(b, up[0], up[3], [-0.85, 0.25, 0.3], [0.2, -1, 0], tone, {curl: -0.015, spread: 0.32})
  plip({add: (m, g, {at, turn, size, a}) => b.add(up[0], 'gloss', g, a, {matrix: new T.Matrix4().compose(V(at), new T.Quaternion().setFromEuler(new T.Euler(...turn, 'YXZ')), V(size, size, size))})}, [0.915, 1.205, -5.29], {high: 0.235, turn: -0.2})
  const rest = ['hArmL', [1.66, 1.02, -5.37], b.far([1.66, 0.93, -4.4]), b.far([1.47, 0.862, -4.16])]
  b.part(rest[0], rest[1])
  b.add(rest[0], 'skin', limb([rest[1], rest[2], rest[3]], [0.05, 0.039, 0.032, 0.043, 0.031, 0.024, 0.021], {n: 9, steps: 18}), tone)
  sleeve(b, rest[0], rest[1], rest[2], SHIRT, {till: 0.45})
  hand(b, rest[0], rest[3], [-0.4, -0.05, 0.9], [0, 1, 0], tone, {curl: -0.012})
  return {eyeAxis: V(1, 0, 0).applyEuler(turn)}
}

export function build() {
  const s = new Set3('crew'),
    b = new Bag(s, LOOKS),
    k = keeper(b),
    h = partner(b)
  const group = b.finish()
  const get = n => b.parts.get(n).g
  const heads = [get('kHead'), get('hHead')],
    rest = heads.map(o => o.position.y),
    lids = [[get('kLids'), k.eyeAxis], [get('hLids'), h.eyeAxis]],
    feelers = [get('feelerL'), get('feelerR')],
    raised = get('hArmR')
  const tick = t => {
    heads.forEach((o, i) => {
      o.position.y = rest[i] + 0.006 * Math.sin(t * 1.7 + i * 2) - 0.006 * Math.sin(i * 2)
      o.rotation.y = 0.1 * Math.sin(t * (0.37 + 0.08 * i))
      o.rotation.z = 0.03 * Math.sin(t * 0.53 + i) - 0.03 * Math.sin(i)
    })
    lids.forEach(([o, axis], i) => {
      const p = (t + i * 1.9) % 4.3
      o.quaternion.setFromAxisAngle(axis, p > 4 ? Math.sin((Math.PI * (p - 4)) / 0.3) * 1.95 : 0)
    })
    feelers.forEach((o, i) => o.rotation.set(0.05 * Math.sin(t * 1.9 + i) - 0.05 * Math.sin(i), 0, 0.07 * Math.sin(t * (2.3 + i * 0.4))))
    raised.rotation.z = 0.025 * Math.sin(t * 1.4)
  }
  return {group, tick}
}
