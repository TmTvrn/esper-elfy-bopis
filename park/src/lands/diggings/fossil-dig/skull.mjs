// The head of the Threefold Giant. It looks down at whoever comes in: a broad brow with three eyes in double growth rings, a comb of forked crests,
// a wide friendly jaw, two tusks, and a sieve fin on each side to breathe through. It hangs in the shackles of the crew and nods a little.
import {Set3, T, turned, hull, tube, block, PI, TAU} from '../../../style/pbr/kit.mjs'
import {sculpt, orb, limb, bough, plate, hoop, fuse, carve, hewn, lumpy} from '../../../style/pbr/sculpt.mjs'
import {OLD_BONE, RIB_BONE, TOOTH, EYE_GEM, MARROW, PINK_GEM, BRASS, IRON, LEATHER, ROPE, onSkull} from './looks.mjs'
import {shard} from './rocks.mjs'
export const ready = true
/** Puts a shape made in the skull's own frame (x right, y up, z out of the face) into the room. */
export const skullFrame = () => {
  const o = onSkull(0, 0, 0),
    [u, v, d] = [onSkull(1, 0, 0), onSkull(0, 1, 0), onSkull(0, 0, 1)].map(p => p.map((c, i) => c - o[i]))
  return new T.Matrix4().set(u[0], v[0], -d[0], o[0], u[1], v[1], -d[1], o[1], u[2], v[2], -d[2], o[2], 0, 0, 0, 1)
}
const PIVOT = [2.02, 4.42, -3.24] // where the head sits on the neck
// the two jaw lines, x from -1 to 1
const UP = x => [0.68 * x, -0.13 + 0.2 * x * x, 0.27 - 0.27 * x * x],
  LOW = x => [0.7 * x, -0.42 + 0.33 * x * x, 0.27 - 0.17 * x * x]
const EYES = [[-0.45, 0.2, 0.17, 1], [0, 0.375, 0.215, 0.74], [0.45, 0.2, 0.17, 1]]
function head() {
  const both = f => [f(-1), f(1)].flat()
  const mass = fuse(
    0.12,
    orb([0, 0.26, -0.2], [0.7, 0.27, 0.4]),
    orb([0, 0.02, 0.0], [0.62, 0.15, 0.27]),
    orb([0, 0.18, -0.48], [0.36, 0.26, 0.26]),
    bough([-1, -0.6, -0.2, 0.2, 0.6, 1].map(x => [...UP(x), 0.072])), // the gum of the upper jaw
    ...both(e => [limb([e * 0.62, 0.16, -0.05], [e * 0.72, -0.05, 0.05], 0.1, 0.085), limb([e * 0.7, 0.02, -0.02], [e * 0.52, 0.12, -0.5], 0.06, 0.07)]),
  )
  const brow = fuse(0.05, mass, ...EYES.map(([x, y, z, k]) => hoop([x, y, z - 0.01], 0.2 * k, 0.052 * k)))
  const crests = fuse(
    0.07,
    ...[-2, -1, 0, 1, 2].flatMap(i => {
      const x = i * 0.19, h = 0.76 - 0.045 * i * i, z = -0.12 - 0.02 * i * i
      return [bough([[x * 0.86, 0.42 - 0.03 * i * i, z + 0.06, 0.075], [x, h - 0.12, z - 0.06, 0.056]]), bough([[x, h - 0.13, z - 0.06, 0.054], [x * 1.12 - 0.05, h, z - 0.05, 0.034]]), bough([[x, h - 0.13, z - 0.06, 0.05], [x * 1.12 + 0.055, h - 0.03, z - 0.17, 0.03]])]
    }),
  )
  const holes = [
    ...EYES.map(([x, y, z, k]) => orb([x, y, z + 0.05], [0.135 * k, 0.135 * k, 0.17])),
    ...both(e => [orb([e * 0.1, 0.09, 0.27], [0.026, 0.065, 0.12]), orb([e * 0.6, 0.27, -0.3], [0.2, 0.1, 0.11]), orb([e * 0.27, 0.06, 0.29], [0.05, 0.03, 0.05])]),
  ]
  const rings = EYES.map(([x, y, z, k]) => hoop([x, y, z + 0.0], 0.128 * k, 0.026 * k)) // the second, inner growth ring
  const whole = fuse(0.014, carve(0.03, fuse(0.05, brow, crests), ...holes), ...rings)
  return sculpt(lumpy(0.006, 0.16, hewn(0.03, whole, [[[0, 0.3, 1], 0.335], [[0.5, 0.9, 0.35], 0.66], [[-0.55, 0.9, 0.3], 0.67], [[0.8, 0.1, 0.6], 0.68], [[-0.8, 0.15, 0.6], 0.69], [[0, 0.5, -1], 0.72], [[0.7, -0.2, -0.7], 0.72], [[-0.7, -0.2, -0.7], 0.71]]), 3), {lo: [-0.92, -0.32, -0.84], hi: [0.92, 0.86, 0.42], cell: 0.045, feel: 0.09})
}
function jaw() {
  const xs = [-1, -0.75, -0.45, -0.15, 0.15, 0.45, 0.75, 1]
  return sculpt(
    lumpy(0.006, 0.14, fuse(
      0.05,
      hewn(0.02, fuse(0.05, bough(xs.map(x => [...LOW(x), 0.058 + 0.016 * (1 - x * x)])),
      orb([0, -0.45, 0.25], [0.12, 0.05, 0.07])), [[[0, -1, 0.4], 0.53], [[0, -0.2, 1], 0.4]]),
      ...[-1, 1].map(e => orb([e * 0.7, -0.09, 0.08], [0.09, 0.09, 0.075])),
      // the tusks grow out of the hinge
      ...[-1, 1].map(e => bough([[e * 0.64, -0.34, 0.12, 0.09], [e * 0.52, -0.47, 0.16, 0.088], [e * 0.32, -0.6, 0.185, 0.062], [e * 0.06, -0.7, 0.18, 0.018]])),
    ), 8),
    {lo: [-0.86, -0.8, -0.12], hi: [0.86, 0.06, 0.42], cell: 0.036, feel: 0.07})
}
// the fin, read off the picture: spots of a cut of it, laid on three corners
const fin = (px, py) => {
  const a = (px - 65) / 330, b = (py - 60) / 270 // roughly to the hinge, and down to the tip
  const q = (b - a * 0.185) / (1 - 0.318 * 0.185), p = a - 0.318 * q
  return [-1.53 + 0.86 * p + 0.25 * q, 0.31 - 0.37 * p - 0.59 * q]
}
function sieve() {
  const rim = [[52, 60], [95, 42], [170, 30], [232, 12], [262, 28], [330, 72], [402, 104], [405, 172], [330, 196], [268, 240], [205, 312], [172, 336], [146, 318], [120, 250], [84, 150]].map(p => fin(...p)),
    holes = [[97, 88, 18, 17], [170, 82, 26, 22], [250, 70, 25, 20], [316, 105, 23, 21], [143, 170, 21, 25], [235, 166, 41, 41], [172, 254, 17, 22], [368, 140, 15, 18]].map(([x, y, a, b]) => orb([...fin(x, y), 0], [a * 0.0021, b * 0.0020, 3]))
  const flat = carve(0.03, fuse(0.03, plate(rim, -0.038, 0.038, 0.03), limb([...fin(330, 120), 0], [...fin(400, 138), 0], 0.05, 0.075), limb([...fin(70, 75), 0.01], [...fin(172, 318), 0.01], 0.034, 0.03), limb([...fin(90, 62), 0.01], [...fin(330, 92), 0.01], 0.03, 0.04)), ...holes)
  // it bends back like a hand that waves
  const bent = (x, y, z) => flat(x, y, z + 0.24 * (-x - 0.65) - 0.1)
  return sculpt(lumpy(0.004, 0.12, bent, 5), {lo: [-1.62, -0.36, -0.22], hi: [-0.6, 0.42, 0.22], cell: 0.031, feel: 0.05})
}
const mirrored = g => {
  const P = g.attributes.position.array.slice(), U = g.attributes.uv.array.slice()
  for (let i = 0; i < P.length; i += 9) for (let k = 0; k < 3; k++) [P[i + 3 + k], P[i + 6 + k]] = [P[i + 6 + k], P[i + 3 + k]]
  for (let i = 0; i < P.length; i += 3) P[i] *= -1
  for (let i = 0; i < U.length; i += 6) for (let k = 0; k < 2; k++) [U[i + 2 + k], U[i + 4 + k]] = [U[i + 4 + k], U[i + 2 + k]]
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(P, 3)).setAttribute('uv', new T.Float32BufferAttribute(U, 2))
}
/** A blunt square tooth, foot at 0, h down along -y. */
export const tooth = (w, h, d) => hull([[-w, 0.02, -d], [w, 0.02, -d], [-w, 0.02, d], [w, 0.02, d], [-w, -h * 0.45, -d], [w, -h * 0.45, -d], [-w, -h * 0.45, d], [w, -h * 0.45, d], [-w * 0.62, -h * 0.94, -d * 0.6], [w * 0.62, -h * 0.94, -d * 0.6], [-w * 0.62, -h * 0.94, d * 0.62], [w * 0.62, -h * 0.94, d * 0.62], [-w * 0.35, -h, 0], [w * 0.35, -h, 0]])
export function build() {
  const s = new Set3('skull'),
    head_ = s.part('head', PIVOT),
    into = 'head',
    F = new T.Matrix4().makeTranslation(...PIVOT.map(v => -v)).multiply(skullFrame()),
    put = (x, y, z, turn) => {
      const m = F.clone().multiply(new T.Matrix4().makeTranslation(x, y, z))
      return turn ? m.multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(...turn, 'YXZ'))) : m
    }
  const bone = {matrix: F, into, smooth: 42, ...OLD_BONE.veined},
    wing = sieve()
  s.add('bone', head(), bone).add('bone', jaw(), bone).add('bone', wing, bone).add('bone', mirrored(wing), bone)
  // the dark of the mouth
  s.add('vinyl', turned([[0, -0.1], [0.3, -0.085], [0.5, -0.03], [0.52, 0.03], [0.3, 0.08], [0, 0.09]], 18), {matrix: put(0, -0.17, -0.06).multiply(new T.Matrix4().makeScale(1.12, 1, 0.5)), into, smooth: 60, ...LEATHER, coat: 0, rough: 0.8, wear: 0})
  // fourteen teeth above and fourteen below, one of them missing and one new
  for (let i = 0; i < 14; i++) {
    const x = -0.87 + (1.74 * i) / 13,
      dir = f => { const [a, b] = [f(x - 0.05), f(x + 0.05)]; return [Math.atan2(-(b[2] - a[2]), b[0] - a[0]), Math.atan2(b[1] - a[1], b[0] - a[0])] },
      k = 1 - 0.22 * x * x + 0.05 * Math.sin(i * 5)
    const [a, b] = [UP(x), LOW(x)], [ta, ra] = dir(UP), [tb, rb] = dir(LOW)
    if (i !== 9) s.add('ivory', tooth(0.031 * k, 0.082 * k, 0.026), {matrix: put(a[0], a[1] - 0.05, a[2] + 0.022, [0.05, ta, ra * 0.6]), into, ...TOOTH})
    s.add('ivory', tooth(0.029 * k, 0.074 * k, 0.024), {matrix: put(b[0] * 0.98 + 0.018, b[1] + 0.05, b[2] + 0.012, [-0.05, tb, PI + rb * 0.6]), into, ...TOOTH})
  }
  // the eyes: a cut gem deep in each double ring
  for (const [x, y, z, k] of EYES) {
    const g = []
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; g.push([0.118 * k * Math.cos(a), 0.118 * k * Math.sin(a), 0], [0.07 * k * Math.cos(a + 0.39), 0.07 * k * Math.sin(a + 0.39), 0.055 * k], [0.06 * k * Math.cos(a), 0.06 * k * Math.sin(a), -0.05]) }
    s.add('crystal', hull(g), {matrix: put(x, y, z - 0.055, [y > 0.3 ? 0 : 0.05, x * 0.35, 0]), into, ...EYE_GEM})
  }
  // hinges: stepped brass discs on the jaw joints, with the link between them
  for (const e of [-1, 1]) {
    for (const [x, y, z, k] of [[0.76, -0.045, 0.15, 1.12], [0.64, -0.33, 0.215, 1]]) {
      const m = put(e * x, y, z, [0, e * 0.2, 0]).multiply(new T.Matrix4().makeRotationX(PI / 2))
      s.add('brass', turned([[0, -0.1], [0.05, -0.1], [0.05, -0.03], [0.097, -0.03], [0.103, -0.018], [0.103, 0.008], [0.094, 0.02], [0.08, 0.022], [0.076, 0.012], [0.063, 0.012], [0.06, 0.032], [0.05, 0.04], [0.024, 0.043]].map(q => q.map(v => v * k)), 22), {matrix: m, into, smooth: 40, ...BRASS})
      s.add('steel', turned([[0.03, 0.03], [0.03, 0.05], [0.02, 0.058], [0, 0.058]].map(q => q.map(v => v * k)), 6), {matrix: m, into, ...IRON})
    }
    s.add('steel', block(0.05, 0.3, 0.026, 0.008), {matrix: put(e * 0.7, -0.19, 0.155, [0, e * 0.2, e * -0.4]), into, ...IRON})
    s.add('brass', block(0.03, 0.02, 0.16, 0.006), {matrix: put(e * 0.83, 0.03, 0.13, [0, 0, e * -0.6]), into, ...BRASS})
  }
  // a dab of plaster where a crest was glued, crystals in the brow
  ;[[-0.27, 0.42, 0.14, 0.1, 0.02], [-0.22, 0.46, 0.12, 0.14, 0.025], [-0.17, 0.44, 0.15, 0.08, 0.017]].forEach(([x, y, z, h, r], i) => s.add('crystal', shard(h, r, 40 + i), {matrix: put(x, y, z, [0.7, (i - 1) * 0.5, 0]), into, ...(i === 2 ? PINK_GEM : MARROW), wear: 0}))

  // the neck between the last vertebra and the head: two discs of cartilage and a strap
  const a = new T.Vector3(1.56, 3.93, -3.78), b = new T.Vector3(...PIVOT)
  s.add('bone', sculpt(lumpy(0.01, 0.15, fuse(0.08, bough([[1.5, 3.9, -3.78, 0.16], [1.78, 4.12, -3.58, 0.13], [2.02, 4.42, -3.24, 0.17]]), orb([1.8, 4.13, -3.56], [0.2, 0.2, 0.2])), 6), {lo: [1.2, 3.6, -4.1], hi: [2.35, 4.75, -2.95], cell: 0.07, feel: 0.09}), {smooth: 42, ...OLD_BONE.plain})
  const hold = new T.Matrix4().compose(a.clone().lerp(b, 0.45), new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize()), new T.Vector3(1, 1, 1))
  s.add('vinyl', turned([[0.21, -0.075], [0.232, -0.065], [0.232, 0.065], [0.21, 0.075]], 20), {matrix: hold, smooth: 40, ...LEATHER})
  // wires up into the tent
  for (const [x, y, z] of [[-0.42, 0.52, -0.3], [0.42, 0.52, -0.3]]) {
    const p = new T.Vector3(x, y, z).applyMatrix4(skullFrame())
    s.add('steel', turned([[0.045, -0.06], [0.045, 0.0], [0.02, 0.015], [0.02, 0.07], [0, 0.07]], 8), {at: p.toArray(), smooth: 50, ...IRON})
    s.add('rope', tube([[p.x, p.y + 0.04, p.z], [p.x + 0.02, 5.4, p.z - 0.05]], 0.016, {n: 6, steps: 3}), ROPE)
  }
  return {
    group: s.finish(),
    tick: t => {
      head_.rotation.x = 0.013 * Math.sin(t * 0.5)
      head_.rotation.y = 0.01 * Math.sin(t * 0.31)
    },
  }
}
