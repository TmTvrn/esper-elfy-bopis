// The five clerks at desks 2 to 6. They are half figures that rise out of a brass rim in the counter: soft round heads, midnight blue uniforms.
//   Quillow (3 lemon, 5 coral)  a pleated paper rosette with a gold seal on each side of the head      Curlo (4)  two spiral tubes and a rope of soft beads
//   Tealo (2 and 6)             a small closed letter on each side of the head, and one curled feeler
// Every clerk has a frame of its own: 0 on the counter, x to the right of whoever looks at the clerk, y up, z toward the guest.
// All five share one mesh for each material and move by bones.
import {Set3, T, turned, tube, block, slab, hull, ring, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {GILT, PAPER, SKIN} from './looks.mjs'
import {star, stud, gift, bare, ridge} from './works.mjs'
export const ready = true
const SOFT = {smooth: 70},
  FLESH = {a: '#ffffff', b: '#bfa6b4', c: '#ffe2d4', rough: 0.4, ...SOFT}, // skin, takes a tint
  GLOSS = {a: '#ffffff', b: '#8c7078', c: '#ffffff', ...SOFT}, // eye: eyes, mouths, teeth, lacquered peaks and stamps
  WOOL = {a: '#ffffff', b: '#70708c', c: '#ffffff', k: [320, 0.2], ...SOFT}, // cloth
  GOLD = {...GILT, ...SOFT},
  NAVY = '#282a42',
  DARK = '#15131f',
  LAPEL = '#e8a62c',
  sgn = (v, e) => Math.sign(v) * Math.abs(v) ** e

/** A soft body: shape(t) for t from -1 (below) to 1 gives {y, w, d, z, p}: height, half width, half depth, how far forward, how square. */
function soft(shape, n = 24, rows = 12, from = -1, to = 1) {
  const pos = [],
    uvless = (t, a) => {
      const {y, w, d, x = 0, z = 0, p = 2} = shape(t)
      return [x + w * sgn(Math.sin(a), 2 / p), y, z + d * sgn(Math.cos(a), 2 / p)]
    }
  for (let i = 0; i < rows; i++)
    for (let k = 0; k < n; k++) {
      const [t, u] = [from + ((to - from) * i) / rows, from + ((to - from) * (i + 1)) / rows],
        [a, b] = [(k / n) * TAU, ((k + 1) / n) * TAU],
        [A, B, C, D] = [uvless(t, a), uvless(t, b), uvless(u, b), uvless(u, a)]
      if (shape(t).w > 1e-5) pos.push(...A, ...B, ...C)
      if (shape(u).w > 1e-5) pos.push(...A, ...C, ...D)
    }
  const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)),
    // t for a height, found by halving
    t = y => {
      let [a, b] = [-1, 1]
      for (let i = 0; i < 24; i++) shape((a + b) / 2).y < y ? (a = (a + b) / 2) : (b = (a + b) / 2)
      return (a + b) / 2
    },
    front = (x, y) => {
      const {w, d, x: x0 = 0, z = 0, p = 2} = shape(t(y))
      return z + d * Math.max(0, 1 - Math.min(1, Math.abs((x - x0) / (w || 1e-5))) ** p) ** (1 / p)
    }
  /** The spot [x, y] on the front, `up` above the skin. */
  const at = (x, y, up = 0) => {
    const e = 0.004,
      z = front(x, y),
      n = new T.Vector3(-(front(x + e, y) - front(x - e, y)) / (2 * e), -(front(x, y + e) - front(x, y - e)) / (2 * e), 1).normalize()
    return [x + n.x * up, y + n.y * up, z + n.z * up]
  }
  return {geo: g, at}
}
/** Lays a shape with the outline [[x, y], …] (against the clock) on a soft body. up(t): height over the skin from the middle, t 0, to its edge, t 1. */
function patch(body, line, up, rings = 3, mid) {
  const m = mid ?? [0, 1].map(k => line.reduce((a, p) => a + p[k], 0) / line.length),
    P = Array.from({length: rings + 1}, (_, r) => line.map(p => body.at(m[0] + ((p[0] - m[0]) * r) / rings, m[1] + ((p[1] - m[1]) * r) / rings, typeof up === 'function' ? up(r / rings) : r === rings ? -0.003 : up))),
    pos = []
  for (let r = 0; r < rings; r++)
    line.forEach((_, i) => {
      const j = (i + 1) % line.length
      pos.push(...P[r][i], ...P[r + 1][i], ...P[r + 1][j])
      if (r) pos.push(...P[r][i], ...P[r + 1][j], ...P[r][j])
    })
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
}
const oval = (x, y, a, b = a, n = 16, turn = 0) => Array.from({length: n}, (_, i) => {
    const q = (i / n) * TAU,
      [u, v] = [a * Math.cos(q), b * Math.sin(q)]
    return [x + u * Math.cos(turn) - v * Math.sin(turn), y + u * Math.sin(turn) + v * Math.cos(turn)]
  }),
  /** A line on the skin, thick in the middle. */
  stroke = (body, pts, r, steps = 10, up = 0.001) => tube(pts.map(([x, y]) => body.at(x, y, up)), t => r * (0.35 + 0.65 * Math.sin(PI * t) ** 0.6), {n: 4, steps}),
  /** The frame at p that looks along d, with its z toward n. */
  frame = (p, d, n = [0, 0, 1]) => {
    const y = new T.Vector3(...d).normalize(),
      x = y.clone().cross(new T.Vector3(...n)).normalize(),
      z = x.clone().cross(y)
    return new T.Matrix4().makeBasis(x, y, z).setPosition(...p)
  }

const headShape = ({chin = 0, wide = 1}) => t => {
  const u = t < -0.14 ? (t + 0.14) / 0.86 : (t + 0.14) / 1.14,
    k = Math.max(0, 1 - Math.abs(u) ** 2.4) ** (1 / 2.2),
    w = 0.236 * wide * k * (1 - chin * Math.max(0, -t) ** 1.5)
  return {y: 0.176 * t, w, d: 0.198 * k * (1 - 0.6 * chin * Math.max(0, -t)), z: 0.022 * Math.exp(-(((t + 0.3) / 0.42) ** 2)), p: 2.15}
}
const torso = t => {
  const y = 0.2 + 0.2 * t,
    LIST = [[0, 0.168, 0.118], [0.12, 0.166, 0.12], [0.22, 0.186, 0.126], [0.29, 0.2, 0.124], [0.33, 0.188, 0.112], [0.36, 0.15, 0.096], [0.385, 0.095, 0.078], [0.4, 0.07, 0.07]],
    i = Math.max(0, Math.min(LIST.length - 2, LIST.findIndex((r, i) => i && r[0] >= y - 1e-6) - 1)),
    [a, b] = [LIST[i], LIST[i + 1]],
    f = (y - a[0]) / (b[0] - a[0])
  return {y, w: a[1] + (b[1] - a[1]) * f, d: a[2] + (b[2] - a[2]) * f, p: 2.35}
}
const capShape = t => {
  // a stiff band, then a crown that flares, leans back and closes with a soft dome
  const LIST = [[0.084, 0.194, 0.184], [0.14, 0.193, 0.181], [0.147, 0.199, 0.187], [0.226, 0.234, 0.212], [0.243, 0.232, 0.209], [0.258, 0.203, 0.183], [0.268, 0.1, 0.09], [0.27, 0, 0]],
    q = ((t + 1) / 2) * (LIST.length - 1),
    i = Math.min(LIST.length - 2, Math.floor(q)),
    f = q - i,
    [a, b] = [LIST[i], LIST[i + 1]],
    m = k => a[k] + (b[k] - a[k]) * f
  return {y: m(0), w: m(1), d: m(2), z: -0.012, p: 2.05}
}
/** A band of a paper rosette, from radius r0 to r1: one long strip folded to and fro, so its edge is a zigzag. It faces +z, both sides show. */
function pleats(r0, r1, folds = 16) {
  const pos = [],
    at = (r, k, back) => {
      const a = (k / (2 * folds)) * TAU,
        q = r + (k % 2 ? 0.05 : -0.05) * r * (r > 0.1 ? 1 : 0)
      return [q * Math.sin(a), q * Math.cos(a), (k % 2 ? 0.1 : -0.1) * r + 0.012 - (back ? 0.004 : 0)]
    }
  for (let k = 0; k < 2 * folds; k++)
    for (const back of [false, true]) {
      const q = [at(r0, k, back), at(r1, k, back), at(r1, k + 1, back), at(r0, k + 1, back)]
      if (!back) q.reverse()
      pos.push(...q[0], ...q[1], ...q[2], ...q[0], ...q[2], ...q[3])
    }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
}
const ROSETTE = {heart: pleats(0.022, 0.066), band: pleats(0.066, 0.106), rim: pleats(0.106, 0.124), seal: turned([[0.036, 0.012], [0.037, 0.022], [0.031, 0.028], [0.026, 0.025], [0, 0.026]], 14).rotateX(PI / 2), knob: turned([[0.034, 0], [0.03, 0.006], [0, 0.008]], 10).rotateX(-PI / 2)}
/** A letter seen from its back: the flap is closed with a seal. */
const LETTER = {sheet: block(0.176, 0.116, 0.018, 0.005), flap: hull([[-0.084, 0.056], [0.084, 0.056], [0.008, -0.016], [-0.008, -0.016]].flatMap(([x, y]) => [[x, y, 0.006], [x * 0.95, y * 0.95, 0.0165]])), folds: [1, -1].map(e => ridge(e > 0 ? [[-0.082, -0.05], [-0.014, 0]] : [[0.014, 0], [0.082, -0.05]], 0.006, 0.004)), edge: ridge([[-0.084, 0.055], [-0.008, -0.016], [0.008, -0.016], [0.084, 0.055]], 0.008, 0.005)}
const mix = (a, b, t) => new T.Color(a).lerp(new T.Color(b), Math.min(1, Math.max(0, t)))
const STAMP = {handle: turned([[0.03, 0.028], [0.022, 0.036], [0.014, 0.052], [0.013, 0.07], [0.022, 0.088], [0.03, 0.106], [0.028, 0.126], [0.016, 0.139], [0, 0.143]], 12), foot: turned([[0.038, 0], [0.04, 0.004], [0.04, 0.024], [0.034, 0.03], [0, 0.03]], 12)}

/** Who sits where. at: x and z in the room. body, look: how far the figure and then the head turn to the guest's right, tip: head to the side, nod: head down.
 * arms: shoulder is given; elbow, wrist, where the fingers point, where the palm looks, how much the fingers curl. */
const CREW = [
  {kind: 'tealo', skin: 'mint', at: [-2.85, 4.48], body: -0.35, look: -0.12, tip: -0.07, mouth: 'smile', arms: [[[-0.27, 0.13, 0.08], [-0.13, 0.055, 0.2], [0.75, 0, 0.5], [0, -1, 0], 0.35], [[0.28, 0.14, 0.08], [0.16, 0.17, 0.2], [-0.7, 0.1, 0.4], [0, -0.6, 0.4], 0.8]], stamp: [0.1, 0.045, 0.235]},
  {kind: 'quillow', skin: 'lemon', fans: ['#6c20b0', '#9a48dc'], at: [-0.45, 4.48], body: 0.04, look: 0.26, tip: 0.1, mouth: 'happy', arms: [[[-0.17, 0.12, 0.13], [0.065, 0.17, 0.25], [0.95, 0.25, 0.1], [0.1, 0.25, -1], 0.12], [[0.33, 0.15, 0.03], [0.455, 0.235, 0.12], [0, 0.45, 0.8], [-1, 0, 0.2], 0.25]], gift: [0.29, 0.165, 0.18]},
  {kind: 'curlo', skin: 'lilac', at: [1.95, 4.48], body: 0.3, look: 0.1, tip: 0.13, nod: 0.05, mouth: 'smirk', arms: [[[-0.27, 0.14, 0.07], [-0.15, 0.155, 0.2], [0.55, -0.35, 0.6], [0.3, -0.8, 0], 0.9], [[0.27, 0.12, 0.07], [0.15, 0.13, 0.22], [-0.9, 0, 0.3], [0, -1, 0], 0.2]], pen: true},
  {kind: 'quillow', skin: 'coral', fans: ['#14707c', '#1c9a98'], at: [4.35, 4.48], body: 0.5, look: 0.14, tip: -0.07, nod: -0.05, mouth: 'laugh', arms: [[[-0.27, 0.12, 0.08], [-0.13, 0.05, 0.2], [0.8, 0, 0.5], [0, -1, 0], 0.4], [[0.365, 0.33, 0.05], [0.405, 0.52, 0.1], [0, 1, 0.1], [0.1, 0, 1], 1.1]], waves: true},
  {kind: 'tealo', skin: 'mint', at: [6.75, 5.1], body: 0.95, look: 0.02, tip: -0.06, mouth: 'smile', arms: [[[-0.27, 0.13, 0.08], [-0.13, 0.06, 0.2], [0.75, 0, 0.6], [0, -1, 0], 0.3], [[0.27, 0.13, 0.08], [0.13, 0.06, 0.2], [-0.75, 0, 0.6], [0, -1, 0], 0.3]]},
]
const COUNTER = 1.12,
  NECK = [0, 0.44, 0],
  HEAD = 0.605,
  SHOULDER = 0.305

export function build() {
  const s = new Set3('clerks'),
    turn = (x, y, z) => new T.Matrix4().makeRotationFromEuler(new T.Euler(x, y, z, 'YXZ')),
    move = (x, y, z) => new T.Matrix4().makeTranslation(x, y, z),
    places = CREW.map(c => move(c.at[0], COUNTER, c.at[1]).multiply(turn(0, PI + c.body, 0))),
    heads = CREW.map(({look, tip = 0, nod = 0}, i) => places[i].clone().multiply(move(...NECK)).multiply(turn(nod, look, tip)).multiply(move(0, HEAD - NECK[1], 0))),
    spot = (m, p) => new T.Vector3(...p).applyMatrix4(m).toArray()
  // four bones each: the figure, its head, its eyes, its busy arm (the second one)
  const bones = s.bones(CREW.flatMap((c, i) => [{at: spot(places[i], [0, 0, 0])}, {at: spot(places[i], NECK), on: 4 * i}, {at: spot(heads[i], [0, -0.004, 0.15]), on: 4 * i + 1}, {at: spot(places[i], c.pen ? c.arms[0][1] : [0.17, SHOULDER, 0]), on: 4 * i}]))

  const BODY = soft(torso, 20, 9),
    CAP = soft(capShape, 24, 7),
    NECKS = turned([[0.062, 0.37], [0.054, 0.41], [0.056, 0.47], [0.08, 0.5]], 12),
    FACES = {quillow: soft(headShape({}), 24, 12), curlo: soft(headShape({chin: 0.12, wide: 0.96}), 24, 12), tealo: soft(headShape({chin: 0.3, wide: 0.95}), 24, 12)}

  CREW.forEach((c, i) => {
    const tone = SKIN[c.skin],
      [root, headBone, eyeBone, armBone] = [0, 1, 2, 3].map(k => 4 * i + k),
      on = (m, bone) => (mat, g, look, tint, local) => s.add(mat, g, {...look, tint, bone, matrix: local ? m.clone().multiply(local) : m}),
      body = on(places[i], root),
      head = on(heads[i], headBone),
      skin = (x, y, z) => mix(tone.b, tone.a, 0.72 + 2.4 * y + 0.8 * z) // a little deeper under the chin and at the back
    // ---------------- uniform
    body('cloth', BODY.geo, WOOL, NAVY)
    body('enamel', turned([[0.19, 0], [0.232, 0.002], [0.228, 0.014], [0.2, 0.018], [0.186, 0.01]], 20), GOLD, undefined, new T.Matrix4().makeScale(1, 1, 0.76))
    body('skin', NECKS, FLESH, tone.b)
    body('cloth', patch(BODY, [[0, 0.13], [0.03, 0.2], [0.062, 0.3], [0.066, 0.372], [-0.066, 0.372], [-0.062, 0.3], [-0.03, 0.2]], 0.004, 2, [0, 0.27]), WOOL, '#191628')
    for (const e of [-1, 1]) {
      const lapel = [[0.004, 0.118], [0.05, 0.19], [0.118, 0.262], [0.09, 0.28], [0.126, 0.303], [0.075, 0.375], [0.05, 0.38], [0.052, 0.3], [0.03, 0.215]].map(([x, y]) => [e * x, y])
      if (e < 0) lapel.reverse()
      body('cloth', patch(BODY, lapel, 0.013, 2, [e * 0.062, 0.27]), WOOL, LAPEL)
      for (const y of [0.092, 0.05]) body('enamel', stud(0.0125, 7), GOLD, undefined, frame(BODY.at(e * 0.045, y, 0.002), [0, 0, 1], [0, 1, 0]))
      // shoulder boards
      const slope = new T.Matrix4().compose(new T.Vector3(e * 0.142, 0.362, 0), new T.Quaternion().setFromEuler(new T.Euler(0, 0, -e * 0.5)), new T.Vector3(1, 1, 1))
      body('cloth', block(0.105, 0.014, 0.07, 0.005), WOOL, '#1a1b34', slope)
      body('enamel', block(0.014, 0.018, 0.076, 0.004), GOLD, undefined, slope.clone().multiply(move(e * 0.048, 0, 0)))
      body('enamel', star(0.022, {n: 4, high: 0.006, waist: 0.4}).rotateX(-PI / 2), GOLD, undefined, slope.clone().multiply(move(e * 0.012, 0.007, 0)))
    }
    body('enamel', tube([[0.004, 0.118], [0.004, 0.06], [0.004, 0.014]].map(([x, y]) => BODY.at(x, y, 0.001)), 0.0035, {n: 5, steps: 3}), GOLD)
    body('enamel', star(0.024, {n: 4, high: 0.008, waist: 0.38, rays: [1.2, 0.8]}), GOLD, undefined, frame(BODY.at(0.118, 0.215, 0.002), [0, 1, 0]))
    body('eye', ball(0.017, 1), GLOSS, '#2fc0b0', frame(BODY.at(0, 0.345, 0.008), [0, 1, 0]))
    // ---------------- arms and hands
    c.arms.forEach(([elbow, wrist, along, palm, curl], a) => {
      const e = a ? 1 : -1,
        busy = c.waves && a ? armBone : c.pen && !a ? armBone : root,
        arm = on(places[i], c.waves && a ? armBone : root),
        hand = on(places[i], busy),
        way = new T.Vector3(...wrist).sub(new T.Vector3(...elbow)).normalize().toArray()
      arm('cloth', tube([[e * 0.135, SHOULDER + 0.02, 0], [e * 0.178, SHOULDER - 0.012, 0.004], elbow, wrist], t => 0.05 + 0.012 * Math.sin(PI * Math.min(1, t * 1.3)) - 0.008 * t, {n: 9, steps: 7}), WOOL, NAVY)
      const cuff = frame(wrist, way, [0.01, 1, 0.3])
      hand('cloth', turned([[0.04, -0.056], [0.054, -0.052], [0.056, 0.0], [0.05, 0.006], [0.03, 0.002]], 12), WOOL, '#1b1c38', cuff)
      for (const y of [-0.05, -0.006]) hand('enamel', ring(0.0545, 0.0042, {n: 12, m: 3}).rotateX(PI / 2), GOLD, undefined, cuff.clone().multiply(move(0, y, 0)))
      const m = frame(wrist, along, palm)
      hand('skin', soft(t => ({y: 0.034 + 0.044 * t, w: 0.036 * Math.sqrt(Math.max(0, 1 - t * t * 0.98)) * (1 + 0.12 * t), d: 0.021 * Math.sqrt(Math.max(0, 1 - t * t * 0.98)), p: 2.3}), 10, 5).geo, FLESH, tone.a, m)
      for (let f = 0; f < 4; f++) {
        const thumb = f === 3,
          x = (f - 1) * 0.024,
          l = [0.056, 0.064, 0.054, 0.05][f],
          bend = curl * (thumb ? 0.5 : 1),
          P = thumb ? [[-e * 0.02, 0.018, 0.004], [-e * 0.045, 0.034, 0.012 + 0.012 * bend], [-e * 0.056, 0.058, 0.018 + 0.026 * bend]] : [[x, 0.052, 0], [x * 1.12, 0.052 + l * 0.6, 0.012 * bend], [x * 1.08, 0.052 + l * Math.cos(bend * 1.1), 0.004 + l * 0.75 * Math.sin(bend * 1.2)]]
        hand('skin', tube(P, t => 0.0132 * Math.sqrt(Math.max(0.02, 1 - t ** 5)), {n: 6, steps: 4}), FLESH, tone.a, m)
      }
    })
    // ---------------- head
    const F = FACES[c.kind]
    head('skin', F.geo, FLESH, skin)
    const laugh = c.mouth === 'laugh'
    for (const e of [-1, 1]) {
      const [x, y] = [e * 0.098, -0.002],
        eye = on(heads[i], eyeBone)
      if (laugh) eye('eye', stroke(F, [[x - 0.044, y - 0.012], [x - 0.028, y + 0.02], [x, y + 0.032], [x + 0.028, y + 0.02], [x + 0.044, y - 0.012]], 0.0085, 10, 0.002), GLOSS, '#4a1622')
      else {
        eye('eye', patch(F, oval(x, y, 0.05, 0.056, 20), t => 0.002 + 0.019 * Math.sqrt(1 - Math.min(1, t * t)) - (t === 1 ? 0.004 : 0), 5), GLOSS, (u, v) => {
          const q = Math.hypot((u - x) / 0.05, (v - y) / 0.056)
          return q > 0.86 ? '#120810' : mix('#1c0c16', tone.eye ?? '#8a5a40', 0.95 * Math.max(0, (y - v) / 0.045))
        })
        eye('eye', patch(F, oval(x - 0.017, y + 0.021, 0.0155, 0.017, 10), t => (t === 1 ? 0.012 : 0.0215), 2), GLOSS, new T.Color(1.7, 1.7, 1.7))
        eye('eye', patch(F, oval(x + 0.018, y - 0.022, 0.0075, 0.0075, 8), t => (t === 1 ? 0.012 : 0.0195), 1), GLOSS, new T.Color(1.4, 1.3, 1.4))
        // a lash line, and a small brow
        head('eye', stroke(F, [[x - 0.05, y + 0.02], [x - 0.03, y + 0.053], [x, y + 0.062], [x + 0.03, y + 0.053], [x + 0.05, y + 0.02]], 0.0042), GLOSS, mix(tone.b, '#200a18', 0.6))
      }
      head('eye', patch(F, oval(e * 0.142, -0.057, 0.027, 0.016, 12, e * 0.2), 0.0022, 2), GLOSS, mix(tone.a, '#ff3f5a', 0.62))
      head('eye', patch(F, oval(e * 0.0135, -0.03, 0.004, 0.0032, 6), 0.0015, 1), GLOSS, mix(tone.b, '#301018', 0.5))
    }
    if (c.mouth === 'happy' || laugh) {
      const k = laugh ? 1.12 : 1,
        lip = [[0.082, -0.046], [0.05, -0.052], [0, -0.058], [-0.05, -0.052], [-0.082, -0.046], [-0.074, -0.075], [-0.048, -0.102], [0, -0.115], [0.048, -0.102], [0.074, -0.075]].map(([x, y]) => [x * k, -0.046 + (y + 0.046) * k])
      const line = new T.CatmullRomCurve3(lip.map(([x, y]) => new T.Vector3(x, y, 0)), true, 'centripetal').getPoints(24).slice(0, -1).map(p => [p.x, p.y])
      head('eye', patch(F, line, 0.0025, 3, [0, -0.077]), GLOSS, (x, y) => mix('#8c1430', '#3a0614', (y + 0.1) / 0.05))
      head('eye', patch(F, oval(0, -0.098, 0.042 * k, 0.0155, 14), t => 0.004 + 0.007 * (1 - t * t), 2), GLOSS, '#ff7a92')
      head('skin', tube([...line, line[0]].map(([x, y]) => F.at(x, y, 0.0015)), 0.0055, {n: 4, steps: 26}), FLESH, mix(tone.b, tone.a, 0.35))
      for (const e of [-1, 1]) head('eye', block(0.02, 0.019, 0.009, 0.005), GLOSS, '#fffaf0', frame(F.at(e * 0.0125, -0.066, 0.005), [0, 1, 0.1]))
    } else {
      const sly = c.mouth === 'smirk' ? 0.012 : 0
      head('eye', stroke(F, [[-0.052, -0.056], [-0.03, -0.074], [0, -0.079], [0.03, -0.074 + sly * 0.4], [0.054, -0.054 + sly]], 0.0055, 12, 0.0015), GLOSS, '#4a1026')
      head('eye', patch(F, oval(0.008, -0.081, 0.023, 0.0085, 12), 0.003, 2), GLOSS, '#e8607c')
    }
    // ---------------- cap
    head('cloth', CAP.geo, WOOL, NAVY)
    const rim = (a, y, out) => {
      const t = capShape(y)
      return [(t.w + out) * Math.sin(a), t.y, t.z + (t.d + out) * Math.cos(a)]
    }
    {
      const N = 14,
        pos = [],
        at = (k, u, up) => {
          const a = -1.25 + (2.5 * k) / N,
            [x, , z] = rim(a, -1, -0.006),
            out = 0.078 * Math.max(0, Math.cos(a * 1.2)) ** 0.6 * u
          return [x + Math.sin(a) * out, 0.1 - 0.16 * out - 1.6 * out * out + up, z + Math.cos(a) * out]
        }
      for (let k = 0; k < N; k++)
        for (const [u, v, p, q] of [[0, 0.5, 0.006, 0.007], [0.5, 1, 0.007, 0.001], [1, 0, 0.001, -0.004]]) {
          const Q = [at(k, u, p), at(k, v, q), at(k + 1, v, q), at(k + 1, u, p)]
          pos.push(...Q[0], ...Q[1], ...Q[2], ...Q[0], ...Q[2], ...Q[3])
        }
      head('eye', new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)), GLOSS, DARK)
      head('enamel', tube(Array.from({length: 11}, (_, k) => { const a = -1.25 + k * 0.25; return at(((a + 1.25) / 2.5) * N, 1, 0.002) }), 0.0032, {n: 4, steps: 14}), GOLD)
    }
    head('enamel', tube(Array.from({length: 9}, (_, k) => rim(-1.3 + k * 0.325, -0.86, 0.007)).map(([x, y, z]) => [x, y + 0.004, z]), t => 0.0075 + 0.0022 * Math.sin(t * 95), {n: 4, steps: 30}), GOLD)
    for (const e of [-1, 1]) head('enamel', stud(0.015, 8), GOLD, undefined, frame(rim(e * 1.32, -0.86, 0.004), [Math.sin(e * 1.32), 0, Math.cos(e * 1.32)], [0, 1, 0]))
    head('enamel', tube(Array.from({length: 20}, (_, k) => { const [x, y, z] = rim((k / 20) * TAU, -1 + (2 * 3.3) / 7, 0.001); return [x, y, z] }), 0.0042, {n: 4, steps: 20, closed: true}), GOLD)
    head('enamel', star(0.05, {n: 4, high: 0.016, waist: 0.36, rays: [1.12, 0.82]}), GOLD, undefined, frame([0, 0.189, capShape(-1 + (2 * 2.5) / 7).d - 0.012 + 0.003], [0, 1, 0.24]))
    head('enamel', star(0.026, {n: 4, high: 0.012, waist: 0.5, turn: PI / 4}), GOLD, undefined, frame([0, 0.189, capShape(-1 + (2 * 2.5) / 7).d - 0.012 + 0.003], [0, 1, 0.24]))
    // ---------------- what makes each kind
    // rosette and letter sit where others have ears: a little off the head, turned half to the front and half to the side
    const ear = (e, roll) => move(e * 0.266, -0.004, 0.05).multiply(turn(0, e * 0.82, 0)).multiply(turn(0, 0, roll))
    if (c.kind === 'quillow')
      for (const e of [-1, 1]) {
        const m = ear(e, e * 0.1)
        for (const [g, tint] of [[ROSETTE.heart, '#fff3da'], [ROSETTE.band, c.fans[0]]]) head('paper', g, {...PAPER, smooth: 0}, tint, m)
        head('enamel', ROSETTE.rim, GOLD, undefined, m)
        head('enamel', ROSETTE.seal, GOLD, undefined, m)
        head('enamel', ROSETTE.knob, GOLD, undefined, m)
        head('eye', star(0.025, {n: 4, high: 0.008, waist: 0.4}), GLOSS, c.fans[1], m.clone().multiply(move(0, 0, 0.026)))
        // two ends of ribbon, cut like a swallow's flight, hang out below
        for (const u of [-1, 1]) head('paper', slab([[-0.017, 0], [-0.017, -0.17], [0, -0.155], [0.017, -0.17], [0.017, 0]], 0.004, 0.001), {...PAPER, smooth: 0}, c.fans[u > 0 ? 1 : 0], m.clone().multiply(move(0, 0, -0.006 - 0.003 * u)).multiply(turn(0, 0, u * 0.2)))
        head('skin', soft(t => ({y: 0.04 * t, w: 0.028 * Math.sqrt(1 - t * t), d: 0.05 * Math.sqrt(1 - t * t)}), 8, 4).geo, FLESH, tone.a, m.clone().multiply(move(0, 0, -0.045)))
      }
    if (c.kind === 'curlo') {
      for (const e of [-1, 1]) {
        const P = [[0.185, 0.075, 0.03], [0.243, 0.13, 0.05], [0.264, 0.22, 0.06], [0.226, 0.305, 0.065], [0.15, 0.325, 0.075], [0.105, 0.28, 0.085], [0.128, 0.236, 0.092], [0.166, 0.25, 0.098]].map(([x, y, z]) => [e * x, y, z])
        head('enamel', tube(P, t => 0.0125 + 0.0095 * Math.sin(PI * Math.min(1, t * 1.1 + 0.16)) + 0.0012 * Math.sin(t * 90), {n: 8, steps: 26}), GOLD)
        const end = frame(P[7], [e * 0.6, 0.55, 0.5])
        head('enamel', turned([[0.012, -0.02], [0.0135, -0.004], [0.0225, 0.01], [0.0205, 0.013], [0.014, 0.004]], 10), GOLD, undefined, end)
        head('eye', stud(0.0165, 8), GLOSS, new T.Color(2.6, 1.3, 0.35), end)
        head('enamel', turned([[0.034, -0.012], [0.036, 0.004], [0.026, 0.016]], 10), GOLD, undefined, frame(P[0], [e * 0.7, 0.6, 0.15]))
      }
      // the rope of beads: pairs that lie over each other, then a gold tie
      const way = [[0.205, 0.0, -0.05], [0.222, -0.065, -0.01], [0.21, -0.13, 0.05], [0.178, -0.19, 0.1], [0.146, -0.248, 0.128], [0.126, -0.302, 0.138]]
      way.forEach(([x, y, z], k) => {
        const r = 0.052 - 0.0045 * k,
          q = k % 2 ? 1 : -1
        for (const u of [-1, 1]) head('skin', ball(1, 1), FLESH, u * q > 0 ? '#d9c6f4' : '#c2a8ec', move(x + u * r * 0.42, y + u * q * 0.008, z + (u * q > 0 ? 0.012 : 0)).multiply(turn(0, 0, u * 0.6)).multiply(new T.Matrix4().makeScale(r * 0.72, r * 0.98, r * 0.72)))
      })
      head('enamel', turned([[0.018, -0.014], [0.026, -0.006], [0.026, 0.006], [0.018, 0.014]], 10), GOLD, undefined, move(0.118, -0.342, 0.142))
      head('skin', ball(1, 1), FLESH, '#d9c6f4', move(0.114, -0.374, 0.144).multiply(new T.Matrix4().makeScale(0.02, 0.03, 0.02)))
    }
    if (c.kind === 'tealo') {
      for (const e of [-1, 1]) {
        const m = ear(e, e * 0.2),
          paper = (g, tint) => head('paper', bare(g), {...PAPER, smooth: 0}, tint, m)
        paper(LETTER.sheet, '#c4f0da')
        paper(LETTER.flap, '#8fdcbe')
        for (const g of LETTER.folds) head('enamel', g, GOLD, undefined, m.clone().multiply(move(0, 0, 0.0085)))
        head('enamel', LETTER.edge, GOLD, undefined, m.clone().multiply(move(0, 0, 0.0145)))
        head('eye', turned([[0.021, 0], [0.02, 0.006], [0, 0.008]], 10).rotateX(PI / 2), GLOSS, '#c81e2a', m.clone().multiply(move(0, -0.004, 0.016)))
        head('enamel', star(0.013, {n: 4, high: 0.004, waist: 0.4}), GOLD, undefined, m.clone().multiply(move(0, -0.004, 0.0235)))
        head('skin', soft(t => ({y: 0.034 * t, w: 0.028 * Math.sqrt(1 - t * t), d: 0.05 * Math.sqrt(1 - t * t)}), 8, 4).geo, FLESH, tone.a, m.clone().multiply(move(0, 0, -0.05)))
      }
      head('skin', tube([[-0.02, 0.26, -0.03], [0.05, 0.325, -0.02], [0.15, 0.33, 0.0], [0.225, 0.275, 0.02], [0.225, 0.215, 0.035], [0.18, 0.21, 0.045], [0.186, 0.25, 0.05]].map(([x, y, z]) => [x, y, z]), t => 0.013 - 0.004 * t, {n: 6, steps: 18}), FLESH, mix(tone.a, tone.b, 0.35))
      head('skin', ball(0.019, 1), FLESH, tone.c, move(0.19, 0.253, 0.052))
    }
    // ---------------- what they hold
    if (c.gift) for (const [g, what] of gift(0.24, 0.185, 0.2, {bow: 1.15})) body('paper', what === 'band' ? bare(g) : g, {...PAPER, smooth: what === 'band' ? 40 : 0}, what === 'band' ? '#e8b23e' : '#7e48c0', move(...c.gift).multiply(turn(0.05, 0.42, -0.04)))
    const stamp = (m, bone) => {
      on(places[i], bone)('eye', STAMP.handle, GLOSS, '#c41e2c', m)
      on(places[i], bone)('enamel', STAMP.foot, GOLD, undefined, m)
    }
    if (c.stamp) stamp(move(...c.stamp), root)
    if (c.waves) stamp(frame([0.387, 0.585, 0.175], [-0.12, 1, 0.12]), armBone)
    if (c.pen) {
      const m = frame([-0.055, 0.105, 0.29], [-0.45, 1, -0.1])
      on(places[i], armBone)('enamel', turned([[0, 0], [0.005, 0.02], [0.0068, 0.026], [0.0068, 0.13], [0.004, 0.15], [0, 0.153]], 8), GOLD, undefined, m)
    }
  })
  const group = s.finish(),
    home = CREW.map((_, i) => bones[4 * i + 3].position.toArray()),
    waver = CREW.findIndex(c => c.waves),
    [side, , front] = [0, 1, 2].map(k => new T.Vector3().setFromMatrixColumn(places[waver], k)),
    lean = new T.Quaternion(),
    ease = x => x * x * (3 - 2 * x)
  return {
    group,
    tick(t) {
      CREW.forEach((c, i) => {
        const [root, head, eyes, arm] = bones.slice(4 * i, 4 * i + 4),
          p = i * 1.9,
          sway = (a, b) => Math.sin(t * a + b) - Math.sin(b)
        root.scale.y = 1 + 0.006 * sway(1.5 + 0.1 * i, p)
        head.rotation.z = 0.035 * sway(0.55, p)
        head.rotation.y = 0.07 * sway(0.37 + 0.05 * i, p * 2)
        const blink = (t + p) % (3.4 + 0.5 * i)
        if (c.mouth !== 'laugh') eyes.scale.y = t > 1 && blink < 0.18 ? Math.max(0.08, Math.abs(blink / 0.09 - 1)) : 1
        if (c.waves) {
          // up in the air, a quick stamp, up again
          const q = (t % 4.2) / 4.2,
            down = q > 0.55 && q < 0.8 ? ease(1 - Math.abs((q - 0.675) / 0.125)) : 0
          arm.quaternion.setFromAxisAngle(side, 0.95 * down).multiply(lean.setFromAxisAngle(front, -0.28 * down + 0.04 * sway(1.7, 0))) // forward and a little outward, past the face
          root.scale.y = 1 + 0.008 * Math.abs(Math.sin(t * 5)) * (Math.sin(t * 0.9) > 0 ? 1 : 0)
        }
        if (c.pen) {
          arm.position.x = home[i][0] + 0.012 * Math.sin(t * 2.1) * Math.max(0, Math.sin(t * 0.45))
          arm.position.y = home[i][1] + 0.004 * Math.abs(Math.sin(t * 6.3)) * Math.max(0, Math.sin(t * 0.45))
        }
      })
    },
  }
}
