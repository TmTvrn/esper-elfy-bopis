// Who eats here: seventeen diners of six peoples, and the waiter with four arms, who has never yet dropped a tray.
// The diners sit exactly on the chairs that canopy-dining.mjs keeps taken. A body has its own frame: y up from the floor, z out of its face, x to its left.
import {Set3, T, tube, turned, ball, leaf, hull, slab, PI, TAU} from '../../../style/pbr/kit.mjs'
import {sculpt, orb, limb, fuse, carve, lumpy} from '../../../style/pbr/sculpt.mjs'
import {GOLD, RICH, LINEN, WHITE} from './looks.mjs'
import {BAYS, SIDE, warpBall} from './parts.mjs'
import {burger, shake, cake, buns} from './food.mjs'

export const ready = true
const {sin, cos} = Math
const FLESH = {a: '#ffffff', b: '#a88cb0', c: '#ffe8f0', smooth: 70, rough: 0.42}, COAT = {a: '#ffffff', b: '#6c5470', c: '#ffffff', k: [420, 0.2], smooth: 60}, SHINE = {a: '#ffffff', b: '#a090a0', c: '#ffffff', smooth: 60}
// skin, the second color (crest, ears), what the light finds, eyes, vest, scarf
const FOLK = [
  {skin: '#4fae62', crest: '#8cd86c', belly: '#a4dc8c', iris: '#2c7c4c', vest: '#7c2844', scarf: '#d8a040'},
  {skin: '#3cb4bc', crest: '#1f7ca0', belly: '#a0e4dc', iris: '#1c6c8c', vest: '#4c2c64', scarf: '#e0a850'},
  {skin: '#f088b4', crest: '#38b0b0', belly: '#ffc8dc', iris: '#8c3c94', vest: '#8c2450', scarf: '#f0c060'},
  {skin: '#7c6cd4', crest: '#b49cf0', belly: '#b8b0f4', iris: '#4c38a8', vest: '#2c3c74', scarf: '#e8b84c'},
  {skin: '#f0a848', crest: '#e0603c', belly: '#ffdc9c', iris: '#9c4c1c', vest: '#28645c', scarf: '#f0e0b8'},
  {skin: '#5c94e0', crest: '#e878a4', belly: '#b4d4ff', iris: '#24549c', vest: '#743058', scarf: '#f0c868'},
]
const HEAD = [0, 1.14, 0.03]

export function build() {
  const s = new Set3('cast'), nod = []
  for (const [e, taken] of [[-1, [1, 3, 4, 6, 8]], [1, [1, 2, 4, 5, 7]]]) for (const i of taken) for (const side of [-1, 1]) {
    // as in canopy-dining.mjs: who sits where
    const list = i === 1 ? [-side] : [1, -1].filter(q => (i === 4 && q === 1 && side === 1) || (i !== 4 && q === (e < 0 ? 1 : -1) && !(side === 1 && i === 5)))
    for (const q of list) {
      const x = BAYS[i] + 0.4 * side, z = e * SIDE - q * 0.66, face = q > 0 ? 0 : PI, hero = i === 1
      const kind = hero ? (e < 0 ? (side < 0 ? 0 : 1) : side < 0 ? 2 : 3) : (2 * i + side + (e < 0 ? 1 : 2)) % 6
      const look = hero ? [[-1.1, 0, 0], [1.15, 0, 0.08], [-1.35, 0, 0.1], [0.9, 0, -0.12]][kind] : [(0.45 + 0.4 * (side > 0)) * -q, 0, 0.08 * side]
      const turn = look[0] * 0.4, name = `diner ${i} ${e} ${side}`
      diner(s, new T.Matrix4().makeRotationY(face + turn).setPosition(x, 0, z), kind, hero ? ['burger', 'napkin', 'talk', 'chin'][kind] : ['fork', 'talk', 'cup', 'chin'][(i + side + 1) % 4], look, name, hero, i < 5)
      nod.push([name, i * 1.7 + side, face + look[0], hero ? 0.05 : 0.09])
    }
  }
  waiter(s)
  const group = s.finish(), heads = nod.map(([n, p, y, a]) => [group.getObjectByName(n), p, y, a]), all = group.getObjectByName('waiter')
  return {group, tick: t => {
    for (const [g, p, y, a] of heads) { g.rotation.y = y + a * sin(t * 0.6 + p) * sin(t * 0.23 + p); g.rotation.x = a * 0.7 * sin(t * 1.1 + p * 2) }
    all.position.y = 0.012 * Math.abs(sin(t * 1.4)); all.rotation.z = 0.02 * sin(t * 0.7)
  }}
}
/** The face of everyone here, in the frame of the head: big eyes set into soft skin, a snub snout, cheeks. mood: open, shut (eyes laughing), smile. */
function face(put, F, mood, near, k = 1) {
  const cell = near ? 0.021 : 0.036, mouth = mood !== 'smile'
  const skull = fuse(0.07 * k, orb([0, 0.02, -0.01], [0.215 * k, 0.185 * k, 0.185 * k]), orb([0.1 * k, -0.075 * k, 0.05 * k], 0.115 * k), orb([-0.1 * k, -0.075 * k, 0.05 * k], 0.115 * k), orb([0, -0.045 * k, 0.15 * k], [0.085 * k, 0.05 * k, 0.05 * k]))
  const holes = [orb([0.1 * k, 0.03 * k, 0.21 * k], [0.062 * k, 0.078 * k, 0.045 * k]), orb([-0.1 * k, 0.03 * k, 0.21 * k], [0.062 * k, 0.078 * k, 0.045 * k])]
  if (mouth) holes.push(orb([0, -0.115 * k, 0.2 * k], [0.058 * k, 0.045 * k, 0.07 * k]))
  put('skin', sculpt(carve(0.018, skull, ...holes), {lo: [-0.27 * k, -0.22 * k, -0.24 * k], hi: [0.27 * k, 0.24 * k, 0.25 * k], cell}), {...FLESH, tint: (x, y, z) => (z > 0.1 * k && y < -0.02 * k ? F.belly : F.skin)})
  for (const d of [-1, 1]) {
    const at = [d * 0.098 * k, 0.028 * k, 0.158 * k], turn = [0, d * 0.42, 0]
    if (mood === 'shut') { put('skin', ball(0.062 * k, near ? 3 : 2).scale(1, 1.1, 0.6), {at: [at[0], at[1], at[2] - 0.006], turn, ...FLESH, tint: F.skin}); put('eye', tube([-1, -0.5, 0, 0.5, 1].map(u => [d * 0.098 * k + 0.05 * k * u, (0.035 - 0.032 * u * u) * k, (0.202 - 0.012 * u * u - 0.02 * u * d) * k]), 0.0075 * k, {n: 6}), {...SHINE, tint: '#1c1028'}); continue }
    put('eye', ball(0.068 * k, near ? 3 : 2).scale(0.9, 1.14, 0.5), {at, turn, ...SHINE, tint: '#fff8f0'})
    put('eye', ball(0.056 * k, near ? 3 : 2).scale(0.9, 1.14, 0.42), {at: [at[0] - d * 0.003 * k, at[1], at[2] + 0.014 * k], turn, ...SHINE, tint: F.iris})
    put('eye', ball(0.043 * k, near ? 3 : 2).scale(0.9, 1.16, 0.4), {at: [at[0] - d * 0.002 * k, at[1] + 0.004 * k, at[2] + 0.024 * k], turn, ...SHINE, tint: '#120a1c'})
    for (const [u, v, r] of [[-0.018, 0.026, 0.0145], [0.016, -0.02, 0.008]]) put('eye', ball(r * k, 1).scale(1, 1, 0.5), {at: [at[0] + u * k, at[1] + v * k, at[2] + 0.041 * k], turn, ...SHINE, tint: '#ffffff'})
  }
  for (const d of [-1, 1]) for (let i = 0; i < (near ? 3 : 0); i++) put('skin', ball(0.009 * k, 1).scale(1.3, 1, 0.4), {at: [d * (0.15 + 0.016 * (i % 2)) * k, (-0.05 - 0.02 * i) * k, (0.142 - 0.006 * i) * k], turn: [0, d * 0.8, 0], ...FLESH, tint: F.crest})
  if (mouth) { put('eye', ball(0.056 * k, 2).scale(1, 0.75, 0.5), {at: [0, -0.115 * k, 0.142 * k], ...SHINE, tint: '#5c1430'}); put('eye', ball(0.036 * k, 2).scale(1, 0.5, 0.7), {at: [0, -0.137 * k, 0.158 * k], ...SHINE, tint: '#f07c94'}) }
  else put('eye', tube([-1, -0.5, 0, 0.5, 1].map(u => [0.046 * k * u, (-0.098 + 0.02 * u * u) * k, (0.192 - 0.02 * u * u) * k]), 0.006 * k, {n: 5}), {...SHINE, tint: '#3c1830'})
}
/** What tells the six peoples apart. */
function crown(put, F, kind, near) {
  const fin = (l, w, t, at, turn, c = F.crest) => put('skin', hull([[-w, 0, 0], [w, 0, 0], [0, 0, t], [0, 0, -t], [-w * 0.9, l * 0.45, 0], [w * 0.9, l * 0.45, 0], [0, l * 0.45, t * 0.8], [0, l * 0.45, -t * 0.8], [0, l, 0]]), {...FLESH, at, turn, tint: c, smooth: 40})
  if (kind === 0) { // long ears like leaves, two horns between them
    for (const d of [-1, 1]) { put('skin', leaf(0.3, 0.14, 0.35, 7), {...FLESH, side: 'both', at: [d * 0.17, 0.07, 0], turn: [-0.2, 0, -d * 1.25], tint: F.skin}); put('skin', leaf(0.24, 0.08, 0.38, 6), {...FLESH, side: 'both', at: [d * 0.18, 0.075, 0.012], turn: [-0.2, 0, -d * 1.25], tint: F.crest}); put('skin', tube([[d * 0.06, 0.17, 0], [d * 0.1, 0.27, -0.01], [d * 0.17, 0.33, -0.05]], t => 0.034 * (1 - 0.75 * t), {n: 8, steps: 10}), {...FLESH, tint: F.crest}) }
  } else if (kind === 1 || kind === 2) { // a crest of quills
    const n = near ? 11 : 7, l = kind === 1 ? 0.2 : 0.15
    for (let i = 0; i < n; i++) { const a = -1.45 + (2.9 * i) / (n - 1); fin(l * (1.1 - 0.12 * Math.abs(a)), 0.042, 0.022, [0.175 * sin(a), 0.03 + 0.155 * cos(a), -0.02], [-0.25, 0, -a]); if (near) fin(l * 0.85, 0.036, 0.02, [0.16 * sin(a + 0.13), 0.02 + 0.15 * cos(a + 0.13), -0.09], [-0.7, 0, -a - 0.13], kind === 1 ? '#58ccd0' : '#6cd8cc') }
    if (kind === 2) for (const d of [-1, 1]) fin(0.17, 0.05, 0.025, [d * 0.12, 0.13, 0.03], [0.2, 0, -d * 0.6], F.skin)
  } else if (kind === 3) { // two horns that curl like young ferns, a row of soft plates between them
    for (const d of [-1, 1]) put('skin', tube(Array.from({length: 15}, (_, k) => { const a = k * 0.42, q = 0.085 * (1 - k * 0.052); return [d * (0.15 + q * sin(a) * 1.05), 0.11 + 0.018 * k * (k < 6) + 0.1 * (k >= 6) + q * (1 - cos(a)) * 0.9 - 0.02, -0.02 + 0.004 * k] }), t => 0.036 * (1 - 0.72 * t), {n: near ? 10 : 6, steps: near ? 34 : 16}), {...FLESH, tint: F.crest})
    for (let i = 0; i < 5; i++) fin(0.085 - 0.008 * i, 0.034, 0.018, [0, 0.2 - 0.012 * i * i, 0.07 - 0.055 * i], [0.35 - 0.4 * i, 0, 0])
    for (const d of [-1, 1]) fin(0.12, 0.045, 0.02, [d * 0.19, -0.01, -0.03], [0, 0, -d * 1.8], F.skin)
  } else if (kind === 4) { // two feelers with suns
    for (const d of [-1, 1]) { put('skin', tube([[d * 0.07, 0.17, 0], [d * 0.1, 0.3, 0.02], [d * 0.18, 0.37, 0.05]], 0.012, {n: 6, steps: 10}), {...FLESH, tint: F.skin}); put('skin', ball(0.035, 2), {...FLESH, at: [d * 0.185, 0.385, 0.055], tint: F.crest}); fin(0.13, 0.05, 0.02, [d * 0.19, 0.0, -0.02], [0, 0, -d * 1.7]) }
  } else for (let i = 0; i < 5; i++) { const a = -1.1 + i * 0.55; put('skin', tube([[0.14 * sin(a), 0.03 + 0.14 * cos(a), -0.02], [0.24 * sin(a), 0.04 + 0.26 * cos(a), -0.04], [0.27 * sin(a) + 0.04, 0.04 + 0.33 * cos(a), 0.0]], t => 0.034 * (1 - 0.35 * t), {n: 8, steps: 10}), {...FLESH, tint: i % 2 ? F.crest : F.skin}); put('skin', ball(0.03, 1), {...FLESH, at: [0.27 * sin(a) + 0.04, 0.04 + 0.33 * cos(a), 0], tint: F.crest}) }
}
function diner(s, M, kind, act, look, name, hero, near) {
  const F = FOLK[kind], body = (m, g, o) => s.add(m, g, {...o, matrix: M}), cell = hero ? 0.026 : near ? 0.036 : 0.046
  const head = s.part(name, new T.Vector3(...HEAD).applyMatrix4(M).toArray())
  head.rotation.order = 'YXZ'; head.rotation.z = look[2]
  const put = (m, g, o) => s.add(m, g, {...o, into: name})
  face(put, F, {burger: 'open', napkin: 'shut', talk: 'open', cup: 'smile', fork: 'open', chin: 'smile'}[act], near)
  crown(put, F, kind, near)
  // body: a vest over a soft belly, legs over the edge of the chair
  const hands = {burger: [[0.1, 0.95, 0.27], [-0.1, 0.95, 0.27]], napkin: [[0.09, 0.98, 0.25], [-0.2, 0.8, 0.3]], talk: [[0.3, 0.98, 0.26], [-0.16, 0.8, 0.32]], chin: [[0.1, 0.96, 0.2], [-0.14, 0.8, 0.32]], cup: [[0.12, 0.86, 0.32], [-0.14, 0.8, 0.32]], fork: [[0.13, 0.9, 0.33], [-0.18, 0.8, 0.33]]}[act]
  const lo = [-0.36, 0.42, -0.2], hi = [0.36, 1.08, 0.42], elbows = [[0.23, 0.76, 0.12], [-0.23, 0.76, 0.12]]
  body('cloth', sculpt(lumpy(0.003, 0.1, fuse(0.05, orb([0, 0.62, 0.0], [0.165, 0.15, 0.145]), orb([0, 0.8, 0.0], [0.135, 0.14, 0.115]), ...elbows.map(e => limb([Math.sign(e[0]) * 0.12, 0.88, 0], e, 0.055, 0.05)))), {lo, hi, cell}), {...COAT, tint: (x, y, z) => (Math.abs(x) < 0.05 && z > 0.05 ? '#f0e4d0' : F.vest)})
  body('skin', sculpt(fuse(0.025, ...hands.flatMap((h, i) => [limb(elbows[i], h, 0.038, 0.034), orb(h, 0.048), orb([h[0] - Math.sign(h[0]) * 0.012, h[1] + 0.035, h[2] + 0.02], 0.026), orb([h[0] + Math.sign(h[0]) * 0.02, h[1] + 0.03, h[2] + 0.02], 0.024)])), {lo, hi: [0.4, 1.1, 0.42], cell: cell * 0.85}), {...FLESH, tint: F.skin})
  for (const d of [-1, 1]) { body('cloth', tube([[d * 0.08, 0.55, 0.03], [d * 0.1, 0.55, 0.22], [d * 0.1, 0.46, 0.3], [d * 0.1, 0.24, 0.31]], t => 0.07 - 0.02 * t, {n: near ? 10 : 6, steps: near ? 16 : 8}), {...COAT, tint: '#3c2c54'}); body('skin', warpBall(0.062, [0, 0, 0], [0.9, 0.62, 1.35], near ? 2 : 1), {at: [d * 0.1, 0.19, 0.345], ...FLESH, tint: hero ? '#6c3c24' : F.crest}) }
  body('cloth', tube(Array.from({length: 12}, (_, i) => { const a = (i / 12) * TAU; return [0.115 * sin(a), 0.945 + 0.018 * cos(a * 2) - 0.02 * cos(a), 0.105 * cos(a)] }), 0.032, {n: 7, closed: true, steps: near ? 28 : 14}), {...COAT, tint: F.scarf})
  if (near) for (const y of [0.72, 0.8]) body('brass', ball(0.011, 1), {at: [0, y, 0.135], smooth: 60, ...RICH})
  if (act === 'burger') burger((m, g, o = {}) => body(m, g, {...o, at: (o.at ?? [0, 0, 0]).map((v, i) => v * 0.62 + [0, 0.94, 0.33][i]), size: (o.size ?? 1) * 0.62}))
  if (act === 'napkin') body('cloth', hull([[0.02, 1.06, 0.26], [0.16, 1.05, 0.25], [0.18, 0.9, 0.27], [0.08, 0.84, 0.3], [0.0, 0.92, 0.29], [0.09, 0.97, 0.32]]), {...LINEN})
  if (act === 'cup') body('ceramic', turned([[0.02, 0], [0.034, 0.02], [0.038, 0.07], [0.032, 0.07], [0, 0.05]], 14), {at: [0.02, 0.86, 0.33], smooth: 40, ...WHITE})
  if (act === 'fork') body('brass', tube([[0.13, 0.94, 0.33], [0.08, 0.98, 0.3], [0.03, 1.0, 0.27]], 0.006, {n: 5}), {smooth: 50, ...RICH})
  if (hero && kind < 2) body('cloth', slab([[-0.08, 0.66], [0.08, 0.66], [0.1, 0.86], [0, 0.92], [-0.1, 0.86]], 0.006, 0.002), {at: [0, 0, 0.14], ...LINEN})
}
/** Mid-step between two tables, out of the walking lane, one foot in the air, trays on all four hands. */
function waiter(s) {
  const at = [6.95, 0, 0.95], name = 'waiter', F = {skin: '#6c60d0', crest: '#a898f4', belly: '#a49cf0', iris: '#4030a0'}
  s.part(name, at)
  const M = new T.Matrix4().makeRotationY(-PI / 2 - 0.12), on = (m, g, o) => s.add(m, g, {...o, matrix: M, into: name}), W = [0, 1.36, 0.02], k = 0.72
  const H = new T.Matrix4().copy(M).multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(-0.14, 0.12, 0.1)).setPosition(...W)), put = (m, g, o) => s.add(m, g, {...o, matrix: H, into: name})
  face(put, F, 'shut', true, k)
  for (const d of [-1, 1]) { put('skin', leaf(0.2, 0.1, 0.3, 6), {...FLESH, side: 'both', at: [d * 0.12, 0.05, 0], turn: [-0.2, 0, -d * 1.15], tint: F.skin}); put('skin', tube([[d * 0.05, 0.12, 0], [d * 0.08, 0.22, 0.02], [d * 0.16, 0.25, 0.05], [d * 0.18, 0.2, 0.07]], t => 0.017 * (1 - 0.4 * t), {n: 7, steps: 12}), {...FLESH, tint: F.crest}) }
  // hips, long legs in dark trousers, one knee up
  on('cloth', sculpt(fuse(0.04, orb([0, 0.74, 0], [0.1, 0.09, 0.08]), limb([0.05, 0.7, 0], [0.055, 0.4, 0.02], 0.065, 0.048), limb([0.055, 0.4, 0.02], [0.05, 0.1, -0.02], 0.046, 0.034), limb([-0.05, 0.7, 0], [-0.07, 0.44, 0.13], 0.065, 0.05), limb([-0.07, 0.44, 0.13], [-0.07, 0.2, -0.07], 0.046, 0.034)), {lo: [-0.17, 0.05, -0.16], hi: [0.17, 0.86, 0.24], cell: 0.026}), {...COAT, tint: '#2c2844'})
  for (const [x, y, z, t] of [[0.05, 0.045, 0.02, 0], [-0.07, 0.15, -0.08, 0.7]]) on('vinyl', warpBall(0.062, [0, 0, 0], [0.75, 0.62, 1.5], 3), {at: [x, y, z], turn: [t, 0, 0], smooth: 60, a: '#5c3020', b: '#24100c', c: '#b07850', rough: 0.2, coat: 0.7})
  // vest and shirt; four sleeves
  const S = [[0.1, 1.12, 0], [-0.1, 1.12, 0], [0.1, 0.98, 0], [-0.1, 0.98, 0]], E = [[0.28, 1.0, 0.03], [-0.28, 1.0, 0.03], [0.24, 0.83, 0.05], [-0.24, 0.83, 0.05]], P = [[0.5, 1.13, 0.1], [-0.5, 1.13, 0.1], [0.52, 0.83, 0.12], [-0.52, 0.83, 0.12]]
  on('cloth', sculpt(fuse(0.035, orb([0, 1.05, 0], [0.105, 0.135, 0.08]), orb([0, 0.86, 0], [0.085, 0.1, 0.07])), {lo: [-0.16, 0.74, -0.12], hi: [0.16, 1.22, 0.12], cell: 0.024}), {...COAT, tint: '#8c2440'})
  on('cloth', warpBall(0.05, [0, 0, 0], [0.72, 1.7, 0.5], 3), {at: [0, 1.11, 0.062], ...COAT, tint: '#fbf2e2'})
  for (const y of [1.0, 0.95, 0.9]) on('brass', ball(0.009, 1), {at: [0, y, 0.084], smooth: 60, ...RICH})
  S.forEach((a, i) => { const m = E[i].map((v, j) => a[j] + (v - a[j]) * 0.55); on('cloth', tube([a, m], t => 0.045 - 0.004 * t, {n: 10, straight: true}), {...COAT, tint: '#f8efe0'}); on('skin', tube([m, E[i], P[i]], t => 0.036 - 0.008 * t, {n: 9, steps: 18}), {...FLESH, tint: F.skin}); on('skin', warpBall(0.04, [0, 0, 0], [1.15, 0.6, 1.15], 2), {at: [P[i][0], P[i][1] + 0.012, P[i][2]], ...FLESH, tint: F.skin}) })
  for (const d of [-1, 1]) on('cloth', hull([[0, 0, 0.012], [0, 0, -0.012], [d * 0.05, 0.026, 0], [d * 0.05, -0.026, 0], [d * 0.03, 0, 0.018]]), {at: [0, 1.205, 0.095], ...COAT, tint: '#c03048'})
  // the apron, a pen in its pocket
  const skirt = (w, y0, y1, lift) => { const pos = [], P2 = (u, v) => { const a = (u - 0.5) * 2.7, r = 0.1 + 0.07 * v + 0.012 * sin(u * 26) * v; return [r * w * sin(a), y0 + (y1 - y0) * v, r * cos(a) + lift * v * (u < 0.5 ? 1 : 0.3)] }, n = 22, m = 7; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) for (const [c, d] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) pos.push(...P2((i + c) / n, (j + d) / m)); return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)) }
  on('cloth', skirt(1.15, 0.86, 0.45, 0.07), {...LINEN, side: 'both', smooth: 60, k: [420, 0.2]})
  on('cloth', turned([[0.098, 0], [0.104, 0.014], [0.098, 0.03]], 26).scale(1.05, 1, 0.9), {at: [0, 0.845, 0], side: 'both', smooth: 40, ...LINEN})
  on('cloth', slab([[-0.05, -0.04], [0.05, -0.04], [0.05, 0.04], [-0.05, 0.04]], 0.008, 0.003), {at: [0.05, 0.72, 0.145], turn: [-0.2, 0.2, 0], ...LINEN, a: '#e4d4b8'})
  for (const [x, c] of [[0.03, '#2c7c9c'], [0.055, '#c03c50']]) on('vinyl', tube([[x, 0.72, 0.15], [x + 0.005, 0.8, 0.14]], 0.006, {n: 6, straight: true}), {smooth: 50, a: c, b: '#1c1020'})
  for (let i = 0; i < 5; i++) on('leaf', leaf(0.05, 0.026, 0.2, 3), {at: [-0.05 + 0.03 * i, 0.52 + 0.012 * sin(i * 2), 0.185 + 0.02 * (i < 3)], turn: [-0.2, 0, i % 2 ? 1 : -1], side: 'both', a: '#4c9c58', b: '#28643c', c: '#c4e07c'})
  // the trays and what is on them
  P.forEach((p, i) => {
    const c = [p[0], p[1] + 0.045, p[2]]
    on('brass', turned([[0, 0], [0.15, 0.0], [0.185, 0.012], [0.19, 0.022], [0.18, 0.02], [0.15, 0.008], [0, 0.008]], 34), {at: c, smooth: 34, ...GOLD, wear: 0.15})
    const o = (m, g, q = {}) => on(m, g, {...q, at: (q.at ?? [0, 0, 0]).map((v, j) => v * [0.85, 0.75, 0.6, 0.8][i] + c[j] + (j === 1 ? 0.01 : 0)), size: (q.size ?? 1) * [0.85, 0.75, 0.6, 0.8][i]});
    [buns, cake, shake, cake][i](o, i)
  })
}
