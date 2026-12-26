// The spine of the Threefold Giant: sixteen three-lobed vertebrae, each round a window full of marrow crystal, with ribs that fork like branches,
// in the straps and shackles of the crew. Upper left hang three baskets of older ribs that nobody has found a place for yet.
import {Set3, T, tube, turned, ring, block, slab, PI, TAU} from '../../../style/pbr/kit.mjs'
import {sculpt, orb, limb, bough, fuse, carve, hewn, lumpy} from '../../../style/pbr/sculpt.mjs'
import {OLD_BONE, RIB_BONE, TUSK, MARROW, PINK_GEM, BRASS, IRON, LEATHER, ROPE, BULB, joint} from './looks.mjs'
import {random, shard} from './rocks.mjs'
export const ready = true
const V3 = p => new T.Vector3(...p)
/** The middle of the spine at t (0 tail, 12 neck), and the frame that runs with it: x toward the skull, y up, z to the guest. */
const at = t => V3(joint(t).at)
const frame = (t, size = [1, 1, 1], lean = 0) => {
  const x = at(t + 0.2).sub(at(t - 0.2)).normalize(),
    z = x.clone().cross(new T.Vector3(0, 1, 0)).normalize(),
    y = z.clone().cross(x)
  return new T.Matrix4().makeBasis(x, y, z).setPosition(at(t)).multiply(new T.Matrix4().makeRotationX(lean)).scale(V3(size))
}
// where the vertebrae hang along the spine, and how big they are against the joint's r
const LIST = [[-0.42, 0.42], [0.02, 0.6], [0.5, 0.7], [1.05, 0.78], [1.7, 0.84], [2.5, 0.88], [3.42, 0.9], [4.38, 0.92], [5.4, 0.92], [6.5, 0.95], [7.7, 0.95], [8.88, 0.97], [9.98, 0.97], [11.04, 0.98], [12.05, 1.0]]
/** One vertebra around 0: about 0.95 high, 1 long. */
export function vertebra(n, cell = n < 5 ? 0.082 : 0.065) {
  const r = random(n * 131 + 9),
    j = (a, b = 0) => b + (r() - 0.5) * 2 * a
  r()
  const kind = n % 3,
    tall = [0.43, 0.39, 0.45][kind] + j(0.02),
    short = [0.35, 0.36, 0.3][kind] + j(0.02),
    belly = [-0.2, -0.18, -0.21][kind]
  const body = fuse(
    0.1,
    orb([j(0.03), belly, 0], [0.25, 0.19 + j(0.02), 0.21]),
    orb([0.02 + j(0.07), belly - 0.13, 0.02], [0.17, 0.13, 0.17]), // the belly, the heaviest of the three lobes
    limb([-0.44, -0.1, 0], [0.44, -0.1, 0], 0.135),
    orb([-0.45, -0.1, 0], [0.07, 0.185, 0.185]),
    orb([0.45, -0.1, 0], [0.07, 0.185, 0.185]),
    orb([0, 0.08, 0], [0.38, 0.27, 0.11]),
  )
  const horns = fuse(
    0.07,
    orb([-0.02, 0.29, 0], [0.24, 0.1, 0.085]), // the crest, and on it the two upper lobes, never the same height
    limb([-0.13, 0.28, 0], [-0.19, tall, 0.0], 0.1, 0.075),
    orb([-0.2, tall + 0.015, 0], [0.115, 0.06, 0.12]),
    limb([0.13, 0.26, 0], [0.17, short, 0], 0.095, 0.07),
    orb([0.185, short + 0.01, 0], [0.12, 0.055, 0.095]),
  )
  const prongs = [1, -1].map(e => bough([[0.14, -0.16, e * 0.13, 0.08], [0.34, -0.09, e * 0.21, 0.07], [0.52, -0.05 + j(0.02), e * 0.23, 0.058], [0.7, -0.09, e * 0.2, 0.026]]))
  const whole = carve(0.035, fuse(0.06, body, horns, ...prongs), orb([0.0, 0.075, 0], [0.25, 0.155, 4]), orb([-0.13, -0.24, 0.27], [0.07, 0.045, 0.07]), orb([0.2, -0.27, 0.22], [0.04, 0.05, 0.06]))
  const cuts = [[[j(0.2), -1, 0.1], 0.43], [[0.7, -0.75, j(0.3)], 0.36 + j(0.02)], [[-0.7, -0.75, j(0.3)], 0.36 + j(0.02)], [[j(0.3), -0.55, 0.85], 0.33 + j(0.015)], [[j(0.3), -0.55, -0.85], 0.33 + j(0.015)], [[0.75, -0.1, 0.7], 0.42], [[-0.75, -0.2, 0.7], 0.32 + j(0.02)], [[-0.3, 1, j(0.3)], tall + 0.09], [[0.3, 1, j(0.3)], short + 0.1], [[0, 0.2, 1], 0.24], [[0, 0.2, -1], 0.24]]
  return sculpt(lumpy(0.007, 0.13, hewn(0.025, whole, cuts), n), {lo: [-0.55, -0.62, -0.34], hi: [0.76, 0.62, 0.34], cell, feel: 0.1})
}
/** A rib that forks: it leaves the belly, bends back and down, and splits in two tines with knuckles. */
function rib(n) {
  const j = Math.sin(n * 7.3) * 0.03,
    end = [0.36 + j, -0.84, -0.98],
    tine = [0.2 - j, -0.83 - j, -0.5]
  return sculpt(
    lumpy(0.006, 0.12, fuse(
      0.05,
      bough([[0.02, -0.24, -0.08, 0.1], [0.06, -0.42, -0.36, 0.075], [0.16, -0.62, -0.68, 0.062], [...end, 0.058]]),
      orb([end[0] - 0.035, end[1] - 0.02, end[2]], 0.078), orb([end[0] + 0.045, end[1], end[2] - 0.02], 0.074),
      bough([[0.09, -0.46, -0.44, 0.066], [0.13, -0.62, -0.5, 0.052], [...tine, 0.046]]),
      orb([tine[0] - 0.02, tine[1] - 0.01, tine[2]], 0.062), orb([tine[0] + 0.035, tine[1], tine[2]], 0.055),
    ), n),
    {lo: [-0.14, -1.02, -1.16], hi: [0.56, -0.08, 0.1], cell: 0.064, feel: 0.08})
}
/** A strap laid round an oval of half axes a (up) and b (deep), w wide, with cut edges. It runs around x. */
function strap(a, b, w, thick = 0.02, n = 26) {
  const g = turned([[1 - thick, -w / 2], [1, -w / 2 + thick * 0.35], [1, w / 2 - thick * 0.35], [1 - thick, w / 2]].map(([r, y]) => [r, y]), n)
  const P = g.attributes.position
  for (let i = 0; i < P.count; i++) P.setXYZ(i, -P.getY(i), P.getX(i) * a, P.getZ(i) * b)
  return g
}
/** A shackle: brass foot, steel fork with its pin, and the wire it hangs from. y0 is where it stands on the bone. */
function shackle(s, p, up, k = 1) {
  s.add('brass', block(0.1 * k, 0.05 * k, 0.09 * k, 0.014 * k), {at: [p.x, p.y + 0.015 * k, p.z], ...BRASS})
  s.add('steel', turned([[0.02, 0], [0.02, 0.07], [0, 0.07]].map(q => q.map(v => v * k)), 8), {at: [p.x, p.y + 0.03 * k, p.z], smooth: 60, ...IRON})
  for (const e of [-1, 1]) s.add('steel', block(0.022 * k, 0.12 * k, 0.055 * k, 0.007 * k), {at: [p.x + e * 0.034 * k, p.y + 0.12 * k, p.z], ...IRON})
  s.add('steel', block(0.095 * k, 0.026 * k, 0.055 * k, 0.008 * k), {at: [p.x, p.y + 0.185 * k, p.z], ...IRON})
  s.add('brass', turned([[0, -0.062], [0.021, -0.06], [0.021, 0.06], [0, 0.062]].map(q => q.map(v => v * k)), 8), {at: [p.x, p.y + 0.09 * k, p.z], turn: [0, 0, PI / 2], smooth: 60, ...BRASS})
  if (up) for (const e of [-1, 1]) s.add('rope', tube([[p.x + e * 0.03 * k, p.y + 0.18 * k, p.z], [p.x + e * 0.008, p.y + 0.4 * k, p.z], up], 0.0085, {n: 5, steps: 5}), ROPE)
}
/** What stands on a tag: 0 the giant's sign, 1 a forked rib, 2 a crystal. */
const SIGNS = [
  [slab(Array.from({length: 24}, (_, i) => { const a = (i / 24) * TAU, q = 0.036 * (1 + 0.36 * Math.cos(3 * a - PI / 2 * 3)); return [q * Math.cos(a), q * Math.sin(a)] }), 0.006, 0.0015, {holes: [Array.from({length: 12}, (_, i) => [0.015 * Math.cos((i / 12) * TAU), 0.015 * Math.sin((i / 12) * TAU)])]})],
  [slab([[-0.008, -0.045], [0.008, -0.045], [0.009, -0.012], [0.03, 0.016], [0.034, 0.042], [0.02, 0.043], [0.016, 0.022], [0, 0.004], [-0.016, 0.022], [-0.02, 0.043], [-0.034, 0.042], [-0.03, 0.016], [-0.009, -0.012]], 0.006, 0.0015)],
  [slab([[0, 0.048], [0.02, 0.02], [0.018, -0.036], [0, -0.046], [-0.018, -0.036], [-0.02, 0.02]], 0.006, 0.0015)],
]
export function build() {
  const s = new Set3('skeleton'),
    N = LIST.length
  LIST.forEach(([t, f], n) => {
    f *= 1.06
    const {r} = joint(t),
      S = r * f,
      gap = n < N - 1 ? at(LIST[n + 1][0]).distanceTo(at(t)) : 0.66,
      gap0 = n ? at(LIST[n - 1][0]).distanceTo(at(t)) : gap,
      long = Math.min(1.08 * S, (gap + gap0) / 2 / 0.96),
      lean = 0.1 * Math.sin(n * 2.3),
      m = frame(t, [long, S, S], lean)
    s.add('bone', vertebra(n), {matrix: m, smooth: 42, ...(n > 11 ? OLD_BONE.veined : OLD_BONE.plain)})
    // the marrow: a cut lens deep in the window
    if (n) {
      // a bed of crystals that fills the window from below
      const count = n < 5 ? 4 : 6
      for (let i = 0; i < count; i++) {
        const x = -0.17 + (0.34 * (i + 0.5)) / count,
          h = [0.12, 0.2, 0.15, 0.23, 0.13, 0.17][(i + n) % 6]
        s.add('crystal', shard(h, 0.042, n * 9 + i), {matrix: m.clone().multiply(new T.Matrix4().makeTranslation(x, 0.075 - 0.15 * Math.sqrt(1 - (x / 0.27) ** 2) - 0.02, 0.05 * Math.sin(i * 2.6 + n))).multiply(new T.Matrix4().makeRotationZ(-x * 2.2)), ...MARROW, wear: 0})
      }
    }
    if (n > 2 && n < 13) s.add('bone', rib(n), {matrix: frame(t, [r * 0.98, r * (n < 6 ? 0.86 : 0.98), r * 0.98]), smooth: 42, ...RIB_BONE})
    if (n === N - 1) return
    // cartilage in the gap, and around most gaps a strap
    const q = (t + LIST[n + 1][0]) / 2,
      k = joint(q).r * f,
      c = frame(q, [k, k, k]),
      put = (x, y, z) => c.clone().multiply(new T.Matrix4().makeTranslation(x, y, z))
    s.add('bone', turned([[0, -0.07], [0.13, -0.07], [0.172, -0.03], [0.172, 0.03], [0.13, 0.07], [0, 0.07]], 14).rotateZ(-PI / 2), {matrix: put(0, -0.1, 0), smooth: 60, ...RIB_BONE, k: [0.2, 0, 0, 0]})
    if (n < 3) return
    const wide = n % 2 ? 0.14 : 0.105,
      A = 0.215, B = 0.222
    s.add('vinyl', strap(A, B, wide, 0.09), {matrix: put(0.02, -0.1, 0), smooth: 40, ...LEATHER})
    for (const [y, z] of [[0.62, 0.78], [-0.2, 0.98], [-0.85, 0.5]]) s.add('brass', turned([[0.017, 0], [0.013, 0.009], [0, 0.012]], 8).rotateX(PI / 2), {matrix: put(0.02, -0.1 + y * A, z * B - 0.002).multiply(new T.Matrix4().makeRotationX(-Math.atan2(y, z))), smooth: 60, ...BRASS})
    if (n % 2 === 0) {
      // the buckle: a frame with a tongue
      const b = put(0.02, -0.1 + 0.22 * A, 0.985 * B).multiply(new T.Matrix4().makeRotationX(-0.22))
      const fr = (w, h) => [[-w, -h], [w, -h], [w, h], [-w, h]]
      s.add('brass', slab(fr(wide * 0.68, 0.05), 0.022, 0.005, {holes: [fr(wide * 0.68 - 0.02, 0.031).reverse()]}), {matrix: b, ...BRASS})
      s.add('brass', block(0.012, 0.075, 0.012, 0.003), {matrix: b.clone().multiply(new T.Matrix4().makeTranslation(0, 0, 0.022)), ...BRASS})
    }
  })
  // the cartilage end toward the skull is covered by its jaw; the wires go up into the tent
  const top = (n, dx = 0) => {
    const [t, f] = LIST[n], S = joint(t).r * f
    return V3([dx, 0.36, 0]).applyMatrix4(frame(t, [S, S, S], 0.1 * Math.sin(n * 2.3)))
  }
  shackle(s, top(3), null, 0.8)
  shackle(s, top(6), null, 0.85)
  for (const [n, k] of [[5, 0.85], [8, 0.95], [10, 1.05], [12, 1.15]]) {
    const p = top(n)
    shackle(s, p, [p.x + 0.02, 5.36, p.z - 0.05], k)
  }
  // a brass spindle to turn one joint by hand
  const w = top(9)
  s.add('brass', turned([[0.05, 0], [0.05, 0.03], [0.022, 0.045], [0.022, 0.1], [0.03, 0.105], [0.03, 0.135], [0.017, 0.14], [0.017, 0.24], [0.027, 0.245], [0.027, 0.285], [0, 0.295]], 10), {at: [w.x, w.y - 0.02, w.z], smooth: 50, ...BRASS})

  // crystals that grew out of the cracks of the neck
  for (const [n, list] of [[12, [[0.02, -0.33, 0.19, 0.1, 0.02, 0], [0.07, -0.35, 0.17, 0.09, 0.017, 1]]], [13, [[-0.14, -0.08, 0.2, 0.09, 0.02, 1], [-0.08, -0.12, 0.23, 0.13, 0.025, 0], [-0.03, -0.17, 0.23, 0.11, 0.018, 0], [-0.17, -0.13, 0.19, 0.08, 0.015, 1]]], [14, [[0.12, -0.22, 0.2, 0.12, 0.02, 0], [0.16, -0.17, 0.19, 0.09, 0.016, 0]]]]) {
    const [t, f] = LIST[n], S = joint(t).r * f
    list.forEach(([x, y, z, h, rr, pink], i) => s.add('crystal', shard(h * 1.35, rr * 1.25, n * 5 + i).rotateX(1.15).rotateY((i - 1) * 0.45), {matrix: frame(t, [S, S, S]).multiply(new T.Matrix4().makeTranslation(x, y, z)), ...(pink ? PINK_GEM : MARROW), wear: 0}))
  }

  // the caged bulb
  const L = [0.5, 3.6, -3.6], K = 0.78
  s.add('rope', tube([[L[0], L[1] + 0.24, L[2]], [L[0] - 0.01, L[1] + 0.4, L[2] + 0.02]], 0.009, {n: 5, steps: 2}), ROPE)
  s.add('brass', turned([[0.104, 0.03], [0.112, 0.045], [0.104, 0.062], [0.07, 0.09], [0.062, 0.095], [0.062, 0.115], [0.05, 0.12], [0.044, 0.19], [0.055, 0.195], [0.055, 0.215], [0.03, 0.235], [0.014, 0.26], [0, 0.26]].map(q => q.map(v => v * 1)), 14), {at: L, smooth: 45, ...BRASS})
  s.add('lamp', turned([[0, -0.085], [0.045, -0.075], [0.076, -0.035], [0.08, 0.01], [0.06, 0.05], [0, 0.06]], 12), {at: L, smooth: 60, ...BULB})
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * PI + 0.3, c = Math.cos(a) * K, d = Math.sin(a) * K
    s.add('brass', tube([[c * 0.125, 0.045, d * 0.125], [c * 0.125, -0.04, d * 0.125], [c * 0.075, -0.105, d * 0.075], [0, -0.12, 0], [-c * 0.075, -0.105, -d * 0.075], [-c * 0.125, -0.04, -d * 0.125], [-c * 0.125, 0.045, -d * 0.125]], 0.0062, {n: 5, steps: 14}), {at: L, smooth: 60, ...BRASS})
  }
  s.add('brass', ring(0.099, 0.0065, {n: 16, m: 5}), {at: [L[0], L[1] - 0.032, L[2]], turn: [PI / 2, 0, 0], smooth: 60, ...BRASS})

  // tags on cords, one picture each
  const tags = [[-3.53, 3.69, -4.6, 1.55, 1], [-1.17, 3.61, -3.9, 1.36, 0], [-0.34, 4.22, -4.4, 1.5, 2]].map(([x, y, z, k, sign], i) => {
    const up = 0.3 + 0.05 * i, name = 'tag' + i, part = s.part(name, [x, y + up, z])
    const w = 0.082, c = 0.022
    s.add('ivory', slab([[-w + c, -w], [w - c, -w], [w, -w + c], [w, w - c * 1.4], [w - c * 1.4, w], [-w + c * 1.4, w], [-w, w - c * 1.4], [-w, -w + c]], 0.02, 0.006, {holes: [Array.from({length: 8}, (_, q) => [0.013 * Math.cos((q / 8) * TAU), 0.058 - 0.013 * Math.sin((q / 8) * TAU)])]}), {at: [0, -up, -0.01], size: k, into: name, a: '#e6cfa0', b: '#8a5a30', c: '#f6e6c4', k: [0.2, 0.3, 0], rough: 0.5, coat: 0.2, smooth: 0})
    for (const g of SIGNS[sign]) s.add('vinyl', g, {at: [0, -up - 0.02, 0.02], size: k, into: name, a: '#6a2444', b: '#2c0e1e', c: '#8a3a56', wear: 0.2})
    s.add('vinyl', tube([[0, -up + 0.052 * k, 0.012], [0.004, -up + 0.12, 0], [0, 0.02, 0]], 0.006, {n: 5, steps: 5}), {into: name, a: '#6a2444', b: '#2c0e1e', c: '#8a3a56', wear: 0.2})
    return part
  })
  // where the cords are tied to the straps
  for (const [x, y, z] of tags.map(p => p.position.toArray())) s.add('rope', tube([[x, y, z], [x + 0.01, y + 0.12, z + 0.05], [x + 0.02, y + 0.26, z + 0.14]], 0.009, {n: 5, steps: 3}), ROPE)

  // the three hanging baskets of ribs, upper left: tusk-like half rings, every other one with a branch
  ;[[-6.27, -1.12, 1.08], [-3.32, -1.04, 0.91], [-0.39, -1.18, 0.77]].forEach(([x, z, w], b) => {
    const M = 5, spot = (i, a, out = 0) => {
      const R = w - 0.05 * i + out, D = 0.96 - 0.05 * i + out
      return [x + 0.082 * i - R * Math.cos(a), 4.84 - 0.045 * i - D * Math.sin(a), z - 0.235 * i + 0.05 * Math.sin(a * 2 + i)]
    }
    for (let i = 0; i < M; i++) {
      const a0 = -0.06, a1 = PI + 0.08 - 0.12 * (i % 2)
      s.add('bone', tube(Array.from({length: 11}, (_, j) => spot(i, a0 + ((a1 - a0) * j) / 10)), k => (0.056 + 0.034 * Math.sin(PI * k) + 0.012 * Math.sin(k * 23 + i * 2)) * (k > 0.97 ? 0.8 : 1), {n: 9, steps: 16}), {smooth: 50, ...TUSK})
      if (i % 2 === 0) s.add('bone', tube([spot(i, 2.2), spot(i, 2.42, 0.1), spot(i, 2.68, 0.16)].map((p, q) => [p[0], p[1], p[2] - 0.03 * q]), k => 0.055 - 0.035 * k, {n: 7, steps: 6}), {smooth: 50, ...TUSK})
    }
    for (const a of [0.85, 2.05]) {
      const line = Array.from({length: M}, (_, i) => spot(i, a, i % 2 ? 0.095 : -0.095))
      s.add('rope', tube([[line[0][0], 5.3, line[0][2] + 0.25], [line[0][0], line[0][1] + 0.2, line[0][2] + 0.12], ...line, [line[M - 1][0] + 0.05, 5.35, line[M - 1][2] - 0.35]], 0.021, {n: 6, steps: 26}), ROPE)
      for (const i of [0, 2, 4]) {
        // a brass clamp around the rib where the rope passes
        const p = V3(spot(i, a)), dir = V3(spot(i, a + 0.05)).sub(V3(spot(i, a - 0.05))).normalize(),
          m = new T.Matrix4().compose(p, new T.Quaternion().setFromUnitVectors(new T.Vector3(1, 0, 0), dir), new T.Vector3(1, 1, 1))
        s.add('brass', strap(0.102, 0.102, 0.085, 0.14, 16), {matrix: m, smooth: 40, ...BRASS})
      }
    }
  })
  return {
    group: s.finish(),
    tick: t => tags.forEach((p, i) => (p.rotation.z = 0.035 * Math.sin(t * (0.9 + 0.13 * i)) * Math.min(1, t))),
  }
}
