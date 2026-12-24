// Who lives here and who lies around.
// The tenant: a tall green bean that leans, far too big for his hatch. One eye under a heavy folded lid, violet iris with a wide
// slot, one soft curl, two stubby three-fingered hands on the rim. From behind: the curl and a row of pale freckles.
// Pebble cushion: two teal shells sewn at a cream piping, nine flat dots, a loop to carry it, a dent on top.
// Star cushion: five plump arms, piping round the middle, seams to the tips, a button, leaning on the house.
// Red fellow: one round body and one face: two stalk eyes, a stitched smile, two mittens resting in front, a patch at the back.
import {T, turned, tube, ball, ring, PI, TAU} from '../../../../style/pbr/kit.mjs'
import {SKIN, WHITE, BLACK, CREAM, SEA, ORANGE, CRIMSON, frame, put, blob, AXIS} from './lib.mjs'

export function creature(s) {
  const at = [-2.625, 1.36, -3.37],
    M = frame(at, 38).scale(new T.Vector3(1.07, 1.07, 1.07))
  // what of him is squeezed into the hatch
  put(s, M, SKIN, turned([[0.17, 0.03], [0.187, 0.09], [0.18, 0.125], [0.15, 0.15], [0.1, 0.165], [0, 0.17]], 20))
  for (const [a, r] of [[-1.3, 0.05], [1.5, 0.055], [2.6, 0.045]]) put(s, M, SKIN, ball(r, 2), {at: [0.145 * Math.sin(a), 0.125, 0.145 * Math.cos(a)], size: [1, 0.8, 1]})
  // the bean, leaning to his right
  const lean = y => -0.9 * Math.max(0, y - 0.12) ** 2
  const prof = [[0.1, 0.08], [0.118, 0.15], [0.116, 0.21], [0.104, 0.27], [0.082, 0.315], [0.05, 0.34], [0, 0.35]]
  const body = turned(prof, 20),
    P = body.attributes.position
  for (let i = 0; i < P.count; i++) P.setX(i, P.getX(i) + lean(P.getY(i)))
  put(s, M, SKIN, body)
  // one soft curl
  put(s, M, SKIN, tube([[lean(0.34), 0.335, 0], [-0.075, 0.385, 0.005], [-0.04, 0.405, 0.01], [-0.012, 0.38, 0.015], [-0.035, 0.365, 0.02]], t => 0.02 - 0.014 * t, {n: 8}))
  for (const [x, y] of [[-0.05, 0.27], [0.01, 0.3], [0.045, 0.25], [0.0, 0.22]]) put(s, M, WHITE, ball(0.011, 1), {at: [x + lean(y), y, -Math.sqrt(Math.max(0, 0.0118 - x * x))], size: [1, 1, 0.5]})
  // the eye: white in a socket, the iris turns
  const e = [0.0, 0.232, 0.076],
    re = 0.082
  put(s, M, SKIN, ring(re * 0.98, 0.016, {n: 20, m: 6}), {at: [e[0], e[1], e[2] + 0.02]})
  put(s, M, WHITE, ball(re, 3), {at: e})
  const world = new T.Vector3(...e).applyMatrix4(M)
  s.part('eye', world.toArray())
  const Q = frame([0, 0, 0], 38).scale(new T.Vector3(1.07, 1.07, 1.07)),
    look = (material, g, o) => put(s, Q, material, g, {into: 'eye', ...o})
  look(['vinyl', {a: '#7a3fd0', smooth: 60}], turned([[0.043, 0.071], [0.036, 0.08], [0.025, 0.0865], [0.012, 0.09], [0, 0.091]], 20), {turn: AXIS})
  look(BLACK, ball(0.02, 2), {at: [0, 0, 0.084], size: [1.35, 0.85, 0.45]})
  put(s, M, WHITE, ball(0.007, 1), {at: [e[0] - 0.015, e[1] + 0.018, e[2] + 0.092], size: [1, 1, 0.5]})
  // the heavy lid: a cap over the eye, tipped forward, with its fold
  const cap = [[0.99, 0.4], [0.94, 0.53], [0.82, 0.69], [0.62, 0.84], [0.36, 0.95], [0, 1.0]].map(([r, y]) => [r * re * 1.1, y * re * 1.1])
  const L = frame(e, 0, 5).premultiply(M)
  put(s, L, SKIN, turned(cap, 24))
  put(s, L, SKIN, ring(re * 1.09, 0.0115, {n: 24, m: 6}), {turn: AXIS, at: [0, re * 0.44, 0]})
  // hands on the rim
  for (const a of [-52, 42]) {
    const rad = (a * PI) / 180 + (38 * PI) / 180,
      H = frame([-2.63 + 0.2 * Math.sin(rad), 1.515, -3.38 + 0.2 * Math.cos(rad)], (rad * 180) / PI)
    put(s, H, SKIN, ball(0.043, 2), {at: [0, 0, -0.012], size: [1.15, 0.6, 1]})
    for (const i of [-1, 0, 1]) {
      const x = i * 0.031
      put(s, H, SKIN, tube([[x, 0.005, -0.005], [x * 1.08, 0.014, 0.034], [x * 1.12, -0.012, 0.056], [x * 1.12, -0.036, 0.058]], 0.0155, {n: 6}))
      put(s, H, SKIN, ball(0.018, 1), {at: [x * 1.12, -0.038, 0.058]})
    }
  }
}

/** A round seam: a tube along fn(0..1), closed. */
const seam = (fn, r, n = 36) => tube(Array.from({length: n}, (_, i) => fn(i / n)), r, {n: 5, closed: true, steps: n})

function pebble(s) {
  const M = frame([-3.085, 0.616, -2.96], -14, -10, 4).scale(new T.Vector3(1.04, 1.04, 1.04))
  const P = (u, v) => {
    const a = u * TAU,
      t = (v - 0.5) * PI,
      c = Math.cos(t) ** 0.8,
      y = Math.sign(t) * Math.abs(Math.sin(t)) ** 0.9 * (t > 0 ? 0.135 : 0.115),
      dent = t > 0.5 ? 0.04 * Math.exp(-((c * Math.cos(a) - 0.1) ** 2 + (c * Math.sin(a) - 0.1) ** 2) * 9) : 0
    return [0.18 * c * Math.cos(a), y - dent, -0.145 * c * Math.sin(a)]
  }
  put(s, M, SEA, blob(24, 12, P))
  put(s, M, CREAM, seam(u => P(u, 0.47).map((c, i) => (i === 1 ? c : c * 1.015)), 0.008))
  // nine dots that follow the cloth
  for (const [u, v, r] of [[0.75, 0.72, 0.042], [0.9, 0.63, 0.031], [0.6, 0.62, 0.033], [0.7, 0.9, 0.029], [0.45, 0.77, 0.034], [0.03, 0.82, 0.03], [0.8, 0.34, 0.028], [0.62, 0.3, 0.023], [0.25, 0.7, 0.032]]) {
    const p = new T.Vector3(...P(u, v)),
      du = new T.Vector3(...P(u + 0.01, v)).sub(p).normalize(),
      dv = new T.Vector3(...P(u, v + 0.01)).sub(p).normalize(),
      nrm = du.clone().cross(dv).normalize()
    if (nrm.dot(p) < 0) nrm.negate()
    const side = nrm.clone().cross(du).normalize()
    const g = blob(12, 3, (a, b) => {
      const k = Math.sin((b * PI) / 2 + PI / 2) // 1 at the foot, 0 on top
      const q = p.clone().addScaledVector(du, r * k * Math.cos(a * TAU)).addScaledVector(side, r * k * Math.sin(a * TAU))
      // pull the rim back onto the round cloth
      return q.addScaledVector(nrm, 0.007 * (1 - k * k) - 0.011 * k * k + 0.002).toArray()
    })
    put(s, M, CREAM, g)
  }
  put(s, M, CREAM, ring(0.03, 0.008, {n: 14, m: 6, arc: PI}), {at: [-0.172, 0.02, 0], turn: [0, 0, PI / 2]})
}

function star(s) {
  const M = frame([-2.06, 0.62, -2.97], 10, -38, -6)
  const arm = a => 0.56 + 0.44 * Math.pow(0.5 + 0.5 * Math.cos(5 * (a + PI / 2 - 0.2)), 1.1)
  const P = (u, v) => {
    const a = u * TAU,
      t = (v - 0.5) * PI,
      c = Math.cos(t) ** 0.7,
      k = arm(a) * c * 0.222,
      y = Math.sign(t) * Math.abs(Math.sin(t)) * (t > 0 ? 0.122 : 0.07) * (0.72 + 0.28 * (1 - c * (1 - arm(a))))
    return [k * Math.cos(a), y, -k * Math.sin(a) * 0.86]
  }
  put(s, M, ORANGE, blob(40, 10, P))
  put(s, M, ORANGE, seam(u => P(u, 0.5).map(c => c * 1.012), 0.0075, 40))
  for (let i = 0; i < 5; i++) {
    const u = (-PI / 2 + 0.2 + (i * TAU) / 5 + TAU) % TAU / TAU
    put(s, M, ORANGE, tube([0.97, 0.9, 0.82, 0.74, 0.66, 0.57].map(v => P(u, v).map((c, k) => c * (k === 1 ? 1.03 : 1.008))), 0.004, {n: 5}))
    for (const [du, v, r] of [[0.012, 0.72, 0.023], [-0.014, 0.66, 0.016]]) if (i % 2 === 0) put(s, M, CREAM, ball(r, 2), {at: P(u + du, v), size: [1, 0.3, 1]})
  }
  put(s, M, CRIMSON, ball(0.026, 2), {at: [0, 0.106, 0], size: [1, 0.45, 1]})
}

function redFellow(s) {
  const M = frame([-1.73, 0.5, -3.17], 22)
  const P = (u, v) => {
    const a = u * TAU,
      t = (v - 0.5) * PI,
      c = Math.cos(t) ** 0.72,
      y = 0.105 + Math.sign(t) * Math.abs(Math.sin(t)) ** 0.85 * (t > 0 ? 0.135 : 0.108)
    return [0.17 * c * Math.sin(a), y - (t > 0.8 ? 0.014 * (t - 0.8) : 0), 0.13 * c * Math.cos(a)]
  }
  put(s, M, CRIMSON, blob(24, 12, P))
  put(s, M, CRIMSON, seam(u => P(u, 0.36).map((c, i) => (i === 1 ? c : c * 1.02)), 0.008))
  for (const e of [-1, 1]) {
    const x = e * 0.06
    put(s, M, CRIMSON, tube([[x, 0.19, 0.06], [x * 1.1, 0.24, 0.083], [x * 1.15, 0.27, 0.09]], t => 0.03 - 0.006 * t, {n: 8}))
    put(s, M, WHITE, ball(0.035, 2), {at: [x * 1.16, 0.288, 0.094]})
    put(s, M, BLACK, ball(0.016, 2), {at: [x * 1.16 - e * 0.005, 0.286, 0.125], size: [1, 1, 0.55]})
    put(s, M, WHITE, ball(0.005, 1), {at: [x * 1.16 - e * 0.005 - 0.006, 0.293, 0.134]})
    put(s, M, CRIMSON, turned([[0.038, 0.004], [0.034, 0.022], [0.022, 0.033], [0, 0.038]], 14), {at: [x * 1.16, 0.29, 0.092], turn: [-0.35, 0, e * -0.2]})
    // a mitten with its thumb and cuff, resting in front
    const H = frame([e * 0.14, 0.07, 0.135], e * 18, -12, e * -12).premultiply(M)
    put(s, H, CRIMSON, ball(0.05, 2), {size: [1.2, 0.8, 1], smooth: 50})
    put(s, H, CRIMSON, ball(0.024, 2), {at: [-e * 0.048, 0.026, 0.02], size: [1, 1.3, 1]})
    put(s, H, CREAM, ring(0.033, 0.0075, {n: 12, m: 5}), {at: [e * 0.01, 0.004, -0.036]})
  }
  put(s, M, CREAM, tube([[-0.036, 0.14, 0.129], [-0.014, 0.128, 0.135], [0.014, 0.128, 0.135], [0.036, 0.14, 0.129]], 0.0042, {n: 6}))
  for (const x of [-0.036, 0.036]) put(s, M, CREAM, ball(0.0065, 1), {at: [x, 0.14, 0.129]})
  put(s, M, SEA, ball(0.045, 2), {at: [0.05, 0.13, -0.119], size: [1, 1, 0.25]})
}

export function cushions(s) {
  pebble(s)
  star(s)
  redFellow(s)
}
