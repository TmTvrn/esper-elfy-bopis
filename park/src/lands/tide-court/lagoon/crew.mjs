// The two hosts at the table: the long blue keeper who leans on the rim, and his round teal partner who holds a Plip up for him to see.
// They breathe, blink and turn their heads; arms, eyelids and feelers are parts of their own.
import {Set3} from '../../../style/pbr/kit.mjs'
import {plip} from './plip.mjs'
import {Bag, loft, col} from './crew/shapes.mjs'
import {T, V, TAU, limb, tube, ball, turned, shell, ribbon, warp, blend, smooth01, trunk, facing, eye, lid, hand, foot, badge, apron, skirt, sleeve, skinTone} from './crew/hosts.mjs'

export const ready = true

const LOOKS = {
  skin: ['skin', {a: '#ffffff', b: '#bcc6da', c: '#eadcff', rough: 0.48, coat: 0.22}, 13],
  cloth: ['cloth', {a: '#ffffff', b: '#a9a297', c: '#ffffff', k: [430, 0.45, 0, 0]}, 40],
  gloss: ['vinyl', {a: '#ffffff', b: '#8d8794', c: '#ffffff', rough: 0.16, coat: 0.9, wear: 0.2}, 50],
  metal: ['brass', {rough: 0.31, wear: 0.45}, 45],
}
const SHIRT = '#d8c29a',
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
  const tone = skinTone('#66839f', '#455d7a'),
    face = skinTone('#6e8ca9', '#546f8d'),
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
  // one fold at the neck opening, one at the waist
  b.add(null, 'cloth', tube(Array.from({length: 14}, (_, i) => surf(1.19 - 0.05 * Math.max(0, Math.cos((i / 14) * TAU)) ** 3, (i / 14) * TAU, 0.003).toArray()), 0.012, {closed: true, n: 6, steps: 28}), SHIRT)
  for (const [y, from, to] of [[0.775, 0.9, 2.9], [0.8, -2.8, -1.0]]) b.add(null, 'cloth', tube(Array.from({length: 7}, (_, i) => surf(y + 0.025 * Math.sin(i), from + ((to - from) * i) / 6, 0.004).toArray()), k => 0.004 + 0.012 * Math.sin(Math.PI * k), {n: 6}), SHIRT)

  apron(b, body, {from: 0.66, to: 1.055, wide: 1.45, narrow: 0.68, green: GREEN, strap: STRAP, leather: LEATHER})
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
  // the towel over the near shoulder
  const towel = [
    [0.8, -2.25, 0.055],
    [1.0, -2.1, 0.05],
    [1.19, -1.62, 0.062],
    [1.21, -1.2, 0.06],
    [1.09, -0.92, 0.058],
    [0.93, -0.95, 0.062],
    [0.82, -0.95, 0.075],
  ]
  const ends = [surf(0.82, -0.95, 0.075), surf(0.8, -2.25, 0.055)],
    stripes = (x, y, z) => {
      const d = Math.min(...ends.map(e => e.distanceTo(V(x, y, z))))
      return col((d > 0.04 && d < 0.085) || (d > 0.105 && d < 0.125) ? '#23879a' : '#e9e4d8')
    }
  b.add(
    null,
    'cloth',
    ribbon(
      towel.map(([y, f, o]) => surf(y, f, o)),
      towel.map(([y, f]) => normal(y, f).add(V(0, y > 1.15 ? 1.4 : 0, 0))),
      0.165,
      0.024,
      {nu: 8, nv: 40, wave: (u, v) => 0.006 * Math.sin(u * 13 + v * 3)},
    ),
    stripes,
  )
  // its fringe
  for (let i = 0; i < 7; i++) {
    const p = ends[0].clone().addScaledVector(L, (i / 6 - 0.5) * 0.14)
    b.add(null, 'cloth', tube([p.toArray(), p.clone().add(V(0, -0.04, 0.004)).toArray()], 0.006, {n: 4, steps: 2}), '#e9e4d8')
  }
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
  const BM = facing(surf(0.71, -0.95, 0.075), normal(0.71, -0.95)).multiply(new T.Matrix4().makeRotationZ(-0.35))
  b.add(null, 'cloth', limb([[0, -0.09, 0], [0, 0, 0.008], [0, 0.085, 0]], [0.016, 0.02, 0.015], {n: 7, steps: 6}), '#b98a52', {matrix: BM})
  b.add(null, 'cloth', limb([[0, 0.07, 0], [0, 0.13, 0]], [0.03, 0.036], {n: 8, steps: 3, squash: 0.55, side: [1, 0, 0]}), '#efe3c0', {matrix: BM})
  plip({add: (m, g, {at, turn, size, a}) => b.add(null, 'gloss', g, a, {matrix: new T.Matrix4().compose(V(at), new T.Quaternion().setFromEuler(new T.Euler(...turn, 'YXZ')), V(size, size, size))})}, [P.x, P.y + 0.025, P.z], {high: 0.14, turn: 0.95})

  // --- head, on its own joint
  const pivot = [-1.46, 1.19, -4.6]
  b.part('kHead', pivot)
  b.add(null, 'skin', limb([[-1.525, 1.17, -4.6], [-1.445, 1.245, -4.58], [-1.37, 1.31, -4.56]], [0.062, 0.05, 0.062], {n: 10, steps: 8}), tone)
  const center = V(-1.335, 1.385, -4.545),
    M = new T.Matrix4().compose(center, new T.Quaternion().setFromEuler(new T.Euler(0.04, 0.3, -0.02, 'YXZ')), V(1, 1, 1))
  const head = skull((x, y, z) => {
    let r = egg(x, y, z, 0.162, 0.178, 0.145)
    r *= 1 - 0.14 * smooth01(0.1, 0.9, -y) * (1 - 0.4 * Math.max(0, z)) // a narrow chin
    r *= 1 + 0.07 * Math.max(0, z) * Math.exp(-(((y + 0.45) / 0.28) ** 2)) // a soft muzzle
    return r
  })
  b.add('kHead', 'skin', head.geometry, face, {matrix: M})
  // wide-set eyes, looking past the guest toward the Plip
  const inv = M.clone().invert()
  const R = 0.074,
    eyes = [-1, 1].map(e => {
      const x = e * 0.082,
        y = 0.038
      return V(x, y, head.front(x, y) + R * 0.3)
    })
  const zz = (eyes[0].z + eyes[1].z) / 2
  for (const c of eyes) {
    c.z = zz
    const to = V(0.93, 1.3, -5.3).applyMatrix4(inv).sub(c).normalize(),
      gaze = V(0, 0, 1).addScaledVector(to, 0.62).normalize()
    eye(b, 'kHead', M, c.toArray(), R, gaze.toArray(), {iris: '#d0953a', edge: '#7a4a1c', irisAngle: 0.55, pupilAngle: 0.3, tone: blend('#5f7b98', '#4b647f', 0.4)})
  }
  b.part('kLids', V(0, 0.038, zz).applyMatrix4(M).toArray(), 'kHead')
  eyes.forEach((c, i) => lid(b, 'kLids', M, c.toArray(), R, 0.74, '#587594', i ? -0.07 : 0.07))
  // a small mouth that lifts at one end, with a lower lip
  const on = (x, y, o = 0.003) => [x, y, head.front(x, y) + o]
  const mouth = (dy, k) => Array.from({length: 13}, (_, i) => {
    const u = i / 6 - 1
    return on(u * 0.068 * k, -0.09 + dy + 0.032 * u * u + 0.009 * u)
  })
  b.add('kHead', 'gloss', tube(mouth(0, 1), k => 0.0025 + 0.006 * Math.sin(Math.PI * k), {n: 6, steps: 24}), '#43284a', {matrix: M})
    for (const e of [-1, 1]) {
    const p = (dx, dy) => on(e * (0.068 + dx), -0.058 + 0.009 * e + dy, 0.002)
    b.add('kHead', 'skin', tube([p(-0.006, 0.017), p(0.007, 0.001), p(0.004, -0.015)], k => 0.001 + 0.004 * Math.sin(Math.PI * k), {n: 5, steps: 8}), '#435a77', {matrix: M})
  }
  // two small breathing slits
  for (const e of [-1, 1]) b.add('kHead', 'gloss', tube([on(e * 0.011, -0.038, 0.001), on(e * 0.017, -0.048, 0.001)], 0.0035, {n: 5}), '#3d587c', {matrix: M})
  hat(b)

  // --- arms: both hands lie on the rim of the table (its left edge is x -1.30, its back z -4.16, its top y 0.83)
  const arms = [
    ['kArmR', [-1.655, 1.14, -4.49], b.far([-1.66, 0.98, -3.95]), b.far([-1.33, 0.862, -3.82]), [0.95, -0.05, 0.2]],
    ['kArmL', [-1.41, 1.135, -4.7], b.far([-1.43, 0.975, -4.34]), b.far([-1.3, 0.862, -4.12]), [0.8, -0.05, 0.5]],
  ]
  for (const [name, s, e, w, along] of arms) {
    b.part(name, s)
    b.add(name, 'skin', limb([s, e, w], [0.05, 0.039, 0.033, 0.043, 0.033, 0.026], {n: 9, steps: 22}), tone)
    sleeve(b, name, s, e, SHIRT, {r: 0.068})
    hand(b, name, w, along, [0, 1, 0], tone, {curl: -0.016})
  }
  return {center, eyeAxis: V(1, 0, 0).applyEuler(new T.Euler(0.04, 0.3, -0.02, 'YXZ'))}
}
const loftRows = rows => loft(rows, {n: 9})

/** The keeper's straw hat: a wide brim that droops at the sides, a dented crown, a teal band. */
function hat(b) {
  const M = new T.Matrix4().compose(V(-1.385, 1.532, -4.585), new T.Quaternion().setFromEuler(new T.Euler(-0.14, 0.3, 0.2, 'YXZ')), V(1, 1, 1))
  const wave = g => warp(g, (x, y, z) => {
    const r = Math.hypot(x, z),
      a = Math.atan2(x, z),
      k = smooth01(0.18, 0.34, r)
    return [x, y + k * (-0.034 * Math.sin(a) ** 2 + 0.012 * Math.cos(a) + 0.007 * Math.sin(3 * a + 1)), z]
  })
  const put = (kind, g, c) => b.add('kHead', kind, g, c, {matrix: M})
  // underside, rolled edge, top in two straws
  put('cloth', wave(turned([[0.1, -0.008], [0.2, -0.008], [0.28, -0.009], [0.335, -0.008]], 20)), '#6e6236')
  put('cloth', wave(turned([[0.335, -0.008], [0.35, 0.002], [0.338, 0.014]], 20)), '#d2b873')
  put('cloth', wave(turned([[0.338, 0.014], [0.3, 0.015], [0.262, 0.016]], 20)), '#b39a5e')
  put('cloth', wave(turned([[0.262, 0.016], [0.22, 0.019], [0.17, 0.024]], 20)), '#c2a866')
  for (const r of [0.262, 0.305]) put('cloth', wave(tube(Array.from({length: 24}, (_, i) => [r * Math.sin((i / 24) * TAU), 0.019, r * Math.cos((i / 24) * TAU)]), 0.004, {closed: true, n: 4, steps: 48})), '#d6bf7c')
  const crown = warp(turned([[0.19, 0.015], [0.184, 0.085], [0.17, 0.15], [0.142, 0.188], [0.095, 0.2], [0.04, 0.182], [0, 0.178]], 18), (x, y, z) => [x * (1 - 0.1 * smooth01(0.1, 0.2, y) * Math.max(0, z / 0.19)), y - 0.014 * Math.exp(-((x / 0.04) ** 2)) * smooth01(0.15, 0.19, y), z])
  put('cloth', crown, (x, y, z) => blend('#b39a5c', '#cbb276', Math.sin(y * 210) * 0.5 + 0.5))
  put('cloth', turned([[0.192, 0.022], [0.2, 0.028], [0.194, 0.078], [0.184, 0.084]], 18), '#146a62')
  put('cloth', turned([[0.198, 0.04], [0.201, 0.046], [0.197, 0.053]], 18), '#2f8f7f')
  // a little brass drop pinned to the band, and a knot
  const a = 0.55,
    at = new T.Matrix4().compose(V(0.202 * Math.sin(a), 0.053, 0.202 * Math.cos(a)), new T.Quaternion().setFromEuler(new T.Euler(0, a, 0)), V(1, 1, 1))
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
  b.add(null, 'cloth', tube(Array.from({length: 14}, (_, i) => surf(1.105 - 0.055 * Math.max(0, Math.cos((i / 14) * TAU)) ** 3, (i / 14) * TAU, 0.004).toArray()), 0.014, {closed: true, n: 6, steps: 28}), SHIRT)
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

  // --- head
  const pivot = [1.47, 1.1, -5.4]
  b.part('hHead', pivot)
  b.add(null, 'skin', limb([[1.455, 1.09, -5.4], [1.468, 1.16, -5.4]], [0.075, 0.07], {n: 10, steps: 3}), tone)
  const center = V(1.488, 1.338, -5.4),
    turn = new T.Euler(0.02, -0.36, -0.27, 'YXZ'),
    M = new T.Matrix4().compose(center, new T.Quaternion().setFromEuler(turn), V(1, 1, 1))
  const head = skull((x, y, z) => {
    let r = egg(x, y, z, 0.262, 0.238, 0.222)
    r *= 1 + 0.045 * Math.exp(-(((y + 0.3) / 0.35) ** 2)) * Math.abs(x) // cheeks
    r *= 1 - 0.07 * smooth01(0.55, 1, -y)
    return r
  })
  b.add('hHead', 'skin', head.geometry, (x, y, z) => blend(tone(x, y, z), '#10364f', smooth01(1.47, 1.57, y) * 0.55), {matrix: M})
  const inv = M.clone().invert(),
    R = 0.092,
    eyes = [-1, 1].map(e => V(e * 0.112, 0.045, head.front(e * 0.112, 0.045) + R * 0.18))
  const zz = (eyes[0].z + eyes[1].z) / 2
  for (const c of eyes) {
    c.z = zz
    const to = V(-1.33, 1.42, -4.45).applyMatrix4(inv).sub(c).normalize(),
      gaze = V(0, -0.03, 1).addScaledVector(to, 0.5).normalize()
    eye(b, 'hHead', M, c.toArray(), R, gaze.toArray(), {iris: '#f59a1e', edge: '#c4451a', irisAngle: 0.92, pupilAngle: 0.43, tone: '#1c566c'})
  }
  b.part('hLids', V(0, 0.045, zz).applyMatrix4(M).toArray(), 'hHead')
  eyes.forEach((c, i) => lid(b, 'hLids', M, c.toArray(), R, 0.8, '#1d5a70', i ? -0.02 : 0.12))
  // the open grin: the dark inside, a ridge of gum above, the tongue below, lips around
  const W = 0.108,
    top = u => -0.082 + 0.028 * u * u,
    low = u => top(u) - 0.098 * Math.max(0, 1 - u * u) ** 0.6
  const patch = (from, to, a, z, nu = 16, nv = 6) =>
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
  b.add('hHead', 'gloss', patch(u => low(u) + 0.004, u => low(u) + 0.038 * (1 - u * u * 0.6) - 0.007 * Math.exp(-u * u * 30), 0.7, 0.009, 12, 4), '#c2485c', {matrix: M})
  b.add('hHead', 'gloss', patch(u => top(u) - 0.02 * (1 - u * u), u => top(u) - 0.002, 0.72, 0.009, 12, 2), '#e9e0c8', {matrix: M})
  const lip = (f, o, n = 17) => Array.from({length: n}, (_, i) => {
    const u = i / ((n - 1) / 2) - 1
    return [u * W, f(u), head.front(u * W, f(u)) + o]
  })
  for (const f of [top, low]) b.add('hHead', 'skin', tube(lip(f, 0.006), k => 0.006 + 0.007 * Math.sin(Math.PI * k), {n: 7, steps: 34}), '#1b556c', {matrix: M})
  for (const e of [-1, 1]) {
    const p = (dx, dy) => [e * (W + dx), top(1) + dy, head.front(e * (W + dx), top(1) + dy) + 0.004]
    b.add('hHead', 'skin', tube([p(-0.008, 0.022), p(0.008, 0.002), p(0.004, -0.022)], k => 0.002 + 0.008 * Math.sin(Math.PI * k), {n: 6}), '#1b556c', {matrix: M})
    b.add('hHead', 'gloss', tube([p(-0.0, 0.004), p(-0.008, 0.0)], 0.008, {n: 6}), '#3a0a14', {matrix: M})
  }
  // pale freckles over the brow
  for (const [x, y, r] of [[-0.02, 0.165, 0.014], [0.028, 0.185, 0.009], [0.012, 0.135, 0.007], [-0.2, -0.05, 0.01], [0.2, -0.045, 0.012], [0.182, -0.085, 0.007]]) b.add('hHead', 'skin', ball(r, 0), '#3f8c99', {matrix: M.clone().multiply(new T.Matrix4().compose(V(x, y, head.front(x, y) - r * 0.45), new T.Quaternion(), V(1, 1, 0.7)))})

  // feelers
  const feelers = [['feelerL', [1.5, 1.545, -5.41], [1.515, 1.69, -5.4], [1.565, 1.79, -5.38]], ['feelerR', [1.655, 1.495, -5.43], [1.72, 1.61, -5.42], [1.805, 1.655, -5.4]]]
  for (const [name, a, m, z] of feelers) {
    b.part(name, a, 'hHead')
    b.add(name, 'skin', turned([[0.034, -0.01], [0.028, 0.012], [0.016, 0.03], [0.012, 0.038]], 10), '#1a5268', {matrix: facing(a, V(...m).sub(V(...a))).multiply(new T.Matrix4().makeRotationX(Math.PI / 2))})
    b.add(name, 'skin', tube([a, m, z], k => 0.018 - 0.006 * k, {n: 8, steps: 14}), (x, y) => blend('#8a3f4c', '#d2524a', smooth01(a[1], a[1] + 0.12, y)))
    b.add(name, 'gloss', new T.IcosahedronGeometry(0.049, 2), '#e04a40', {matrix: new T.Matrix4().setPosition(V(...z))})
    b.add(name, 'skin', new T.TorusGeometry(0.018, 0.007, 6, 12), '#b4434a', {matrix: facing(V(...z).addScaledVector(V(...z).sub(V(...m)).normalize(), -0.045), V(...z).sub(V(...m)))})
  }

  // --- arms: one holds the Plip up, one rests on the back rim
  const up = ['hArmR', [1.25, 1.045, -5.42], [1.08, 0.985, -5.33], [0.975, 1.165, -5.3]]
  b.part(up[0], up[1])
  b.add(up[0], 'skin', limb([up[1], up[2], up[3]], [0.053, 0.042, 0.036, 0.045, 0.033, 0.027], {n: 9, steps: 22}), tone)
  sleeve(b, up[0], up[1], up[2], SHIRT, {r: 0.072, till: 0.62})
  hand(b, up[0], up[3], [-0.85, 0.25, 0.3], [0.2, -1, 0], tone, {curl: -0.055, spread: 0.6})
  plip({add: (m, g, {at, turn, size, a}) => b.add(up[0], 'gloss', g, a, {matrix: new T.Matrix4().compose(V(at), new T.Quaternion().setFromEuler(new T.Euler(...turn, 'YXZ')), V(size, size, size))})}, [0.915, 1.205, -5.29], {high: 0.235, turn: -0.5})
  const rest = ['hArmL', [1.66, 1.02, -5.37], b.far([1.66, 0.93, -4.4]), b.far([1.47, 0.862, -4.16])]
  b.part(rest[0], rest[1])
  b.add(rest[0], 'skin', limb([rest[1], rest[2], rest[3]], [0.053, 0.042, 0.034, 0.043, 0.033, 0.027], {n: 9, steps: 18}), tone)
  sleeve(b, rest[0], rest[1], rest[2], SHIRT, {r: 0.072, till: 0.7})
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
      o.quaternion.setFromAxisAngle(axis, p > 4 ? Math.sin((Math.PI * (p - 4)) / 0.3) * (i ? 1.75 : 1.5) : 0)
    })
    feelers.forEach((o, i) => o.rotation.set(0.05 * Math.sin(t * 1.9 + i) - 0.05 * Math.sin(i), 0, 0.07 * Math.sin(t * (2.3 + i * 0.4))))
    raised.rotation.z = 0.025 * Math.sin(t * 1.4)
  }
  return {group, tick}
}
